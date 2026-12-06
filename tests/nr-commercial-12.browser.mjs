import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:4183";
const artifacts = process.env.TEST_ARTIFACTS_DIR;
if (artifacts) await mkdir(artifacts, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.TEST_CHROMIUM, headless: true });

const routes = [
  ["/", "#home-start", "Экспертная консультация по цифровому развитию бизнеса"],
  ["/start", ".bt-start-choices", "Комплексный аудит бизнес-процессов"],
  ["/expert", ".nr-expert-grid", "Дополнительное профессиональное образование"],
  ["/ai-agents/hermes", "#hermes-formats", "Корпоративный «Гермес»"],
  ["/services/digital-audit", "section:has(#audit-roadmap)", "Дорожная карта на 90 дней"],
  ["/services/digital-tools-program", "#training-formats", "Персонализированная"],
  ["/services/automation", "#adaptation", "Адаптация и развитие действующих цифровых систем"],
  ["/pricing", "main", "160 000 ₽"],
  ["/faq", "main", "Частые вопросы"],
];
const cases = [
  ["/start?offer=expert-onsite&format=consultation#contact", "expert-onsite", "online"],
  ["/start?offer=expert-onsite&format=consultation#contact", "expert-onsite", "onsite"],
  ["/start?offer=hermes-corporate&format=project#contact", "hermes-corporate", "project"],
  ["/start?offer=automation-adaptation&format=adaptation#contact", "automation-adaptation", "adaptation"],
  ["/start?offer=expert-training-personalized&format=training#contact", "expert-training-personalized", "training"],
];
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await context.addInitScript(() => localStorage.setItem("cookie_consent", JSON.stringify({
      version: "v3", policyVersion: "2026-12-06", savedAt: new Date().toISOString(), expiresAt: new Date(Date.now()+86400000).toISOString(), consent: { necessary: true, analytics: false },
    })));
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const posts = [];
    await page.route("**/short-lead", route => {
      posts.push(route.request().postDataJSON());
      return route.fulfill({ status: 200, json: { ok: true, recordId: "mock" } });
    });
    for (const [path, selector, expected] of routes) {
      await page.goto(base + path);
      const block = page.locator(selector);
      await block.waitFor();
      const body = (await block.innerText()).replace(/\s+/g, " ");
      assert(body.toLocaleLowerCase("ru").includes(expected.toLocaleLowerCase("ru")), path + " " + body.slice(0, 900));
      await page.evaluate(() => document.fonts.ready);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path + " overflow at " + width);
      assert.equal(await page.locator("main h1").count(), 1, path);
      if (artifacts && (width === 390 || width === 1440)) {
        await block.screenshot({ path: artifacts + "/" + width + "-" + (path.slice(1).replaceAll("/", "-") || "home") + ".png" });
      }
    }
    const faq = page.getByRole("button", { name: "Можно начать с короткого разбора?" });
    await faq.click();
    assert.equal(await faq.getAttribute("aria-expanded"), "true");
    assert(await page.getByText(/Для других городов доступен онлайн-формат/).isVisible());
    await faq.click();
    assert.equal(await faq.getAttribute("aria-expanded"), "false");

    for (const [path, offerId, format] of (width === 320 || width === 1440 ? cases : cases.slice(0, 1))) {
      if (page.url() === base + path) await page.reload();
      else await page.goto(base + path);
      await page.locator('[data-commercial-intent="' + offerId + '"]').waitFor();
      const form = page.locator("#contact form");
      await form.locator("#name").fill("Тестовая заявка");
      await form.locator("#phone").fill("9990000000");
      await form.locator("#comment").fill("Проверка формы на тестовых данных.");
      await form.locator("#consent").click();
      if (offerId === "expert-onsite") {
        const select = form.locator("#contact-consultation-format");
        assert.equal(await select.inputValue(), "");
        assert.equal(await select.evaluate(element => element.validity.valueMissing), true);
        await select.selectOption(format);
      }
      const count = posts.length;
      const posted = page.waitForResponse(response => response.url().endsWith("/short-lead") && response.request().method() === "POST");
      await form.locator('button[type="submit"]').click();
      await posted;
      assert.equal(posts.length, count + 1);
      assert.equal(posts.at(-1).offerId, offerId);
      assert.equal(posts.at(-1).format, format);
    }
    assert.deepEqual(errors, [], String(width));
    await context.close();
    console.log("PASS", width, "px", routes.length, "routes, FAQ, test forms");
  }
} finally {
  await browser.close();
}
