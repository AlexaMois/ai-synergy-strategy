import { readFile, writeFile } from 'node:fs/promises';
import postcss from 'postcss';

const mobile = '(max-width:767px)';
const desktop = '(min-width:768px)';
const globalStyle = /<link rel="stylesheet"[^>]+href="(\/assets\/index-[^"]+\.css)"[^>]*>/;
const appEntry = /<script type="module" crossorigin src="(\/assets\/[^"<>]+)"><\/script>/;

async function collectMobileStyles(browser, serveBuild, origin, stylesheet) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const ranges = [];
  let stylesheetText;
  try {
    await page.route('**/*', route => route.request().resourceType() === 'script' ? route.abort() : serveBuild(route));
    for (const width of [320, 390, 540, 767]) {
      await page.setViewportSize({ width, height: 900 });
      await page.coverage.startCSSCoverage();
      await page.goto(origin + '/');
      const coverage = (await page.coverage.stopCSSCoverage()).find(entry => entry.url === origin + stylesheet);
      if (!coverage) throw new Error('Missing stylesheet coverage for mobile homepage');
      stylesheetText = coverage.text;
      ranges.push(...coverage.ranges);
    }
  } finally {
    await page.close();
  }
  const rules = postcss.parse(stylesheetText);
  rules.walkRules(rule => {
    const offset = rule.source.start.offset;
    if (!ranges.some(range => offset >= range.start && offset < range.end)) rule.remove();
  });
  const nested = [];
  rules.walkAtRules(rule => nested.push(rule));
  for (const rule of nested.reverse()) {
    if (rule.nodes?.length === 0 || rule.name === 'font-face' && rule.toString().includes('/fonts/iriskafree.woff2')) rule.remove();
  }
  return rules.toString();
}

export async function optimizeMobileHomepage({ browser, serveBuild, origin, dist }) {
  const homepage = dist + '/index.html';
  let html = await readFile(homepage, 'utf8');
  const [wholeStyle, stylesheet] = html.match(globalStyle) ?? [];
  const [wholeEntry, entry] = html.match(appEntry) ?? [];
  if (!stylesheet || !entry) throw new Error('Missing stylesheet or module entry in homepage build');

  const css = await collectMobileStyles(browser, serveBuild, origin, stylesheet);
  const font = await readFile(dist + '/fonts/iriska-first-screen.woff');
  // The subset is made from the same font. All other glyphs fall back to the full font when the main stylesheet loads.
  const subset = `@font-face{font-family:Iriska;src:url(data:font/woff;base64,${font.toString('base64')}) format('woff');font-weight:400;font-display:swap}`;
  const boot = `<script data-home-entry=${JSON.stringify(entry)}>(()=>{function start(){const entry=document.createElement('script');entry.type='module';entry.crossOrigin='anonymous';entry.src=${JSON.stringify(entry)};document.head.append(entry)}function boot(){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start()}if(!matchMedia(${JSON.stringify(mobile)}).matches){boot();return}const style=document.createElement('link');style.rel='stylesheet';style.href=${JSON.stringify(stylesheet)};style.media='print';style.onload=()=>{style.media='all';boot()};style.onerror=boot;document.head.append(style)})()</script>`;
  html = html.replace(wholeEntry, '')
    .replace(/<link[^>]*rel="modulepreload"[^>]*>/g, '')
    .replace(/<link[^>]*rel="preload"[^>]*fonts\.googleapis\.com[^>]*>/g, '')
    .replace(wholeStyle, () => `<style media="${mobile}">${css}${subset}</style><link rel="stylesheet" href="${stylesheet}" media="${desktop}"><noscript>${wholeStyle}</noscript>${boot}`)
    .replace(/<img\b[^>]*>/g, tag => tag.includes('alexandra-hero')
      ? tag
      : tag.replace(/ loading="[^"]*"| fetchpriority="[^"]*"/g, '').replace('<img ', '<img loading="lazy" fetchpriority="low" '));
  await writeFile(homepage, html);
}
