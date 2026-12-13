import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const manifest = JSON.parse(await readFile('src/data/seoRoutes.json', 'utf8'));
const exceptions = JSON.parse(await readFile('tests/editorial-exceptions.json', 'utf8'));
const base = process.env.TEST_BASE_URL ?? 'http://127.0.0.1:4173';
const origin = new URL(base).origin;
const report = [];
const seen = new Set();
const languageRules = [
  ['частица «не»', /(?<![\p{L}\p{N}])не(?![\p{L}\p{N}])/iu],
  ['длинное тире', /—/u],
  ['название «Грузовой Экспресс»', /\bCargo\s+Express\b/iu],
  ['латиница', /[A-Za-z]/u],
  ['заимствования', /(?<![\p{L}\p{N}])(?:лендинг|онбординг|фидб[эе]к|дедлайн|кастомизаци|бенчмарк|дашборд|оффер|прайс)[а-яё]*(?![\p{L}\p{N}])/iu],
];

function check(page, state, field, value) {
  const text = value?.replace(/\s+/gu, ' ').trim();
  if (!text || /^https?:\/\/\S+$/u.test(text) && field.startsWith('json-ld:')) return;
  const rules = languageRules.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
  if (!rules.length) return;
  const key = JSON.stringify([page, field, text]);
  if (seen.has(key)) return;
  seen.add(key);
  const approval = exceptions.find(item => item.page === page && item.field === field && item.text === text && item.approvedBy && item.approvedOn);
  report.push({ page, state, field, text, rules, approved: Boolean(approval) });
}

const browser = await chromium.launch();
const staticContext = await browser.newContext({ javaScriptEnabled: false });
const staticPage = await staticContext.newPage();
await staticPage.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
await context.route('**/*', route => {
  const request = route.request();
  if (new URL(request.url()).origin === origin && ['GET', 'HEAD'].includes(request.method())) return route.continue();
  return route.abort();
});
const page = await context.newPage();
const visited = [];

async function collect(route, state, surface = page) {
  const entries = await surface.evaluate(() => {
    // Expanded text can start with zero opacity during a transition.
    const entries = [];
    function visibleTextNodes(root) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (parent && !parent.closest('script,style,noscript,template,svg,[aria-hidden="true"]') &&
            parent.checkVisibility({ checkVisibilityCSS: true })) {
          entries.push(['текст', node.nodeValue]);
        }
      }
    }
    visibleTextNodes(document.body);
    for (const element of document.querySelectorAll('[alt],[aria-label],[placeholder],[title]')) {
      if (!element.checkVisibility({ checkVisibilityCSS: true })) continue;
      for (const name of ['alt', 'aria-label', 'placeholder', 'title']) {
        const value = element.getAttribute(name);
        if (value) entries.push([name, value]);
      }
    }
    entries.push(['title', document.title]);
    for (const meta of document.querySelectorAll('meta[name="description"], meta[name="keywords"], meta[property="og:title"], meta[property="og:description"], meta[property="og:image:alt"], meta[name="twitter:title"], meta[name="twitter:description"], meta[name="twitter:image:alt"]')) {
      entries.push([meta.name || meta.getAttribute('property'), meta.content]);
    }
    function schema(value, key) {
      if (Array.isArray(value)) value.forEach(item => schema(item, key));
      else if (value && typeof value === 'object') Object.entries(value).forEach(([name, item]) => schema(item, name));
      else if (typeof value === 'string' && ['name', 'headline', 'description', 'text', 'alternateName', 'keywords'].includes(key)) entries.push([`json-ld:${key}`, value]);
    }
    for (const element of document.querySelectorAll('script[type="application/ld+json"]')) schema(JSON.parse(element.textContent));
    return entries;
  });
  entries.forEach(([field, value]) => check(route, state, field, value));
}

try {
  for (const route of [...Object.keys(manifest.pages), '/max/', '/adres-dlya-proverki-404']) {
    const pathname = route.endsWith('/') ? route : route + '/';
    const url = new URL(pathname, base);
    if (route === '/max/') {
      const html = await readFile('dist/max/index.html', 'utf8');
      // Preserve the fallback text while preventing this particular static document from leaving the site during inspection.
      const fallback = html.replace(/<meta[^>]*http-equiv="refresh"[^>]*>/i, '');
      await staticPage.route(url.href, request => request.fulfill({ contentType: 'text/html', body: fallback }));
      await staticPage.goto(url.href, { waitUntil: 'domcontentloaded' });
      await collect(route, 'страница перехода', staticPage);
      visited.push(route);
      continue;
    }
    await page.goto(url.href, { waitUntil: 'domcontentloaded' });
    await page.locator('#root > *').first().waitFor({ state: 'attached', timeout: 10000 });
    await page.locator('#root [data-static-content]').waitFor({ state: 'detached', timeout: 15000 });
    if (!manifest.pages[route]?.robots.includes('noindex') && manifest.pages[route]) {
      await staticPage.goto(url.href, { waitUntil: 'domcontentloaded' });
      await collect(route, 'готовый HTML', staticPage);
    }
    // Route components are code-split. Wait for the shared route loading indicator to clear.
    await page.locator('#root .animate-spin').first().waitFor({ state: 'hidden', timeout: 10000 }).catch(error => {
      if (!['/portal', '/portal/admin', '/.lovable/oauth/consent'].includes(route)) throw error;
    });
    await collect(route, 'при открытии');
    visited.push(route);
    if (route === '/') {
      const industry = page.locator('#industry-questions');
      for (const tab of await industry.locator('button[aria-pressed]').all()) {
        await tab.click();
        await collect(route, 'вопросы отрасли');
        for (const question of await industry.locator('button[aria-controls="industry-question-answer"]').all()) {
          await question.click();
          await collect(route, 'ответ на вопрос отрасли');
        }
      }
      const contact = page.locator('header').getByRole('button', { name: /Обсудить задачу/ }).first();
      if (await contact.isVisible()) {
        await contact.click();
        await collect(route, 'форма в окне');
        await page.keyboard.press('Escape');
      }
    }
    const toggles = page.locator('button[aria-expanded="false"][aria-controls]:visible');
    for (const summary of await page.locator('details > summary:visible').all()) {
      if (await summary.evaluate(element => element.parentElement.open)) continue;
      await summary.evaluate(element => { element.parentElement.open = true; });
      await collect(route, 'раскрытое содержимое');
      await summary.evaluate(element => { element.parentElement.open = false; });
    }
    const ids = await toggles.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-controls')));
    for (const id of new Set(ids)) {
      const toggle = page.locator(`button[aria-controls=${JSON.stringify(id)}]`).first();
      if (await toggle.isVisible() && await toggle.isEnabled() && await toggle.getAttribute('aria-expanded') === 'false') {
        await toggle.click();
        await collect(route, 'раскрытое содержимое');
        if (await toggle.getAttribute('aria-expanded') === 'true') {
          if (await toggle.getAttribute('aria-haspopup') === 'dialog') {
            // Modal overlays block clicks on the trigger while the dialog is open.
            await page.keyboard.press('Escape');
            await page.locator(`[id=${JSON.stringify(id)}]`).waitFor({ state: 'hidden' });
          } else {
            await toggle.click();
          }
        }
      }
    }
  }
} finally {
  await browser.close();
  const output = process.env.EDITORIAL_REPORT ?? 'artifacts/editorial-report.json';
  const { mkdir } = await import('node:fs/promises');
  const { dirname } = await import('node:path');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify({ visited, findings: report }, null, 2) + '\n');
  console.log(`Проверено страниц: ${visited.length}. Замечаний: ${report.filter(item => !item.approved).length}. ${output}`);
}
if (process.env.EDITORIAL_REPORT_ONLY !== '1') {
  assert.equal(report.filter(item => !item.approved).length, 0, 'Публичный текст требует редактуры или утверждённого исключения');
}
