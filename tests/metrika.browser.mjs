import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { chromium, devices, webkit } from "playwright";

const checkWebKit = process.env.TEST_WEBKIT === "1";
const browser = checkWebKit ? await webkit.launch() : await chromium.launch({ executablePath: process.env.TEST_CHROMIUM || undefined });
const base = "https://aleksamois.ru";
const preview = "https://preview.invalid";
const types = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".webp": "image/webp" };
try {
  for (const width of checkWebKit ? [390] : [320, 390, 768, 1024, 1440]) {
    const height = width === 320 ? 568 : 900;
    const options = {
      ...(checkWebKit ? devices["iPhone 13"] : { viewport: { width, height } }),
      reducedMotion: "reduce",
    };
    // The production-shaped visitor fixture uses local build files and synthetic counters.
    const visitor = async () => {
      const tab = await browser.newPage(options);
      await tab.addInitScript(() => Object.defineProperty(navigator, "webdriver", {
        get: () => location.search.includes("automated-test"),
      }));
      await tab.route("**/*", intercept);
      return tab;
    };
    let requests = 0;
    let cloudflareRequests = 0;
    const intercept = async route => {
      const url = new URL(route.request().url());
      if (url.hostname === "mc.yandex.ru" && url.pathname === "/metrika/tag.js") {
        requests++;
        return route.fulfill({ contentType: "application/javascript", body: `
          window.metrikaCalls = (ym.a || []).map(x => Array.from(x));
          window.ym = (...args) => window.metrikaCalls.push(args);
        ` });
      }
      if (url.hostname === "static.cloudflareinsights.com" && url.pathname === "/beacon.min.js") {
        cloudflareRequests++;
        return route.fulfill({ contentType: "application/javascript", body: "" });
      }
      if (![base, preview].includes(url.origin)) return route.abort();
      const path = extname(url.pathname) ? url.pathname : url.pathname.replace(/\/$/, "") + "/index.html";
      const file = new URL("../dist" + path, import.meta.url);
      try {
        return route.fulfill({ contentType: types[extname(path)], body: await readFile(file) });
      } catch {
        return route.fulfill({ status: 404 });
      }
    };
    let page = await visitor();
    const commands = () => page.evaluate(() => (window.metrikaCalls || []).map(call => call[1]));
    for (const url of [preview + "/", base + "/?automated-test=1", base + "/?nr_internal_test=1", base + "/"]) {
      await page.goto(url);
      await page.locator("footer details").filter({ hasText: "Настройки файлов браузера" }).waitFor();
      const testNotice = page.getByRole("complementary", { name: "Аналитика сайта" });
      if (url === base + "/") {
        await page.locator("footer").getByRole("link", { name: "Цены", exact: true }).click();
        await page.waitForURL("**/pricing*");
        await page.reload();
        await page.waitForLoadState("networkidle");
        assert.equal(await page.evaluate(() => JSON.parse(localStorage.cookie_consent).consent.analytics), true);
        assert.equal(await page.evaluate(() => sessionStorage.nr_internal_test), "1");
        await page.evaluate(() => window.loadAnalytics());
        assert.equal(await page.evaluate(() => window.ym), undefined);
      } else {
        await testNotice.getByRole("button", { name: "Разрешить аналитику Яндекса" }).click();
      }
      assert.equal(cloudflareRequests, 0);
      assert.equal(requests, 0);
      if (!url.includes("nr_internal_test")) await page.evaluate(() => localStorage.removeItem("cookie_consent"));
    }
    // Install the simulated clock in a fresh visitor context, away from SPA timers.
    await page.close();
    assert.equal(requests, 0);
    assert.equal(cloudflareRequests, 0);
    page = await visitor();
    await page.clock.install();
    await page.goto(base + "/?utm_source=synthetic&utm_medium=qa&utm_content=qa%40example.invalid&offer=private&yclid=123456");
    await page.waitForFunction(() => document.querySelector("script[data-cf-beacon]") !== null);
    assert.equal(cloudflareRequests, 1);
    const portrait = page.locator("#brand-hero picture img");
    await portrait.evaluate(image => image.decode());
    const portraitUrl = await portrait.evaluate(image => image.currentSrc);
    assert(portraitUrl.includes("alexandra-hero-"));
    assert.equal(portraitUrl.includes("alexandra-hero-mobile-"), width < 768);
    const settings = page.locator("footer details").filter({ hasText: "Настройки файлов браузера" });
    await settings.waitFor();
    const notice = page.getByRole("complementary", { name: "Аналитика сайта" });
    await notice.waitFor();
    assert.equal(await page.getByRole("dialog").count(), 0);
    assert.equal(await notice.getByRole("button").count(), 2);
    assert.equal(requests, 0);
    const box = await notice.boundingBox();
    assert(box && box.x >= 0 && box.x + box.width <= width && box.y + box.height <= height);
    await page.clock.fastForward(13000);
    await notice.waitFor({ state: "visible" });
    assert.equal(requests, 0);
    assert.equal(await page.evaluate(() => localStorage.getItem("cookie_consent")), null);

    await notice.getByRole("button", { name: "Продолжить без аналитики Яндекса" }).click();
    await notice.waitFor({ state: "hidden" });
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("cookie_consent")).consent.analytics), false);
    await page.locator("footer").getByRole("link", { name: "Цены", exact: true }).click();
    await page.waitForURL(/\/pricing$/);
    assert.equal(requests, 0);

    await page.evaluate(() => localStorage.removeItem("cookie_consent"));
    await page.goto(base + "/?utm_source=synthetic&utm_medium=qa&utm_content=qa%40example.invalid&offer=private&yclid=123456");
    await notice.getByRole("button", { name: "Разрешить аналитику Яндекса" }).click();
    await page.waitForFunction(() => window.metrikaCalls?.some(call => call[1] === "hit"));
    assert.equal(requests, 1);
    await notice.waitFor({ state: "hidden" });
    assert.deepEqual((await commands()).filter(x => ["init", "hit"].includes(x)), ["init", "hit"]);
    assert.equal(await page.evaluate(() => window.metrikaCalls.find(call => call[1] === "hit")[2]), base + "/?utm_source=synthetic&utm_medium=qa&yclid=123456");
    await page.locator("footer").getByRole("link", { name: "Цены", exact: true }).click();
    await page.waitForFunction(() => window.metrikaCalls?.some(call => call[1] === "hit" && call[2].endsWith("/pricing")));
    assert.equal(requests, 1);
    await page.reload();
    await page.waitForFunction(() => window.metrikaCalls?.some(call => call[1] === "hit"));
    assert.equal(requests, 2);
    assert.equal(await page.evaluate(() => window.metrikaCalls.filter(call => call[1] === "reachGoal" && call[2] === "offer_view").length), 1);
    await settings.locator("summary").click();
    await page.getByRole("button", { name: "Отключить аналитику" }).click();
    assert((await commands()).includes("destruct"));
    await page.locator("footer").getByRole("link", { name: "С чего начать", exact: true }).click();
    await page.waitForURL(/\/start$/);
    await page.getByRole("heading", { name: /С чего начать цифровизацию бизнеса/ }).waitFor();
    assert.equal((await commands()).filter(x => x === "hit").length, 1);
    if (await settings.getAttribute("open") === null) await settings.locator("summary").click();
    await page.getByRole("button", { name: "Разрешить аналитику" }).click();
    await page.waitForFunction(() => window.metrikaCalls?.some(call => call[1] === "hit" && call[2].endsWith("/start")));
    assert.equal(requests, 2);
    const telephone = page.locator('footer a[href^="tel:"]').first();
    await telephone.evaluate(link => link.addEventListener("click", event => event.preventDefault(), { once: true }));
    await telephone.click();
    await page.waitForFunction(() => window.metrikaCalls.some(call => call[1] === "reachGoal" && call[2] === "click_phone"));
    assert.deepEqual(await page.evaluate(() => [...new Set(window.metrikaCalls.map(call => call[0]))]), [106050098]);
    if (!checkWebKit) {
      await page.goto(base + "/materials/plaud-guide/");
      const webLogin = page.getByRole("link", { name: "Открыть PLAUD Web", exact: true });
      await webLogin.waitFor({ state: "visible" });
      assert.equal(await webLogin.getAttribute("href"), "https://web.plaud.ai/");
      await page.getByRole("link", { name: "ИИ-агент для протоколов из PLAUD" }).click();
      await page.waitForURL(/\/mini-agents\/plaud-meetings\/$/);
      await page.getByRole("heading", { level: 1, name: /протоколы и поручения из PLAUD/i }).waitFor();
      await page.goto(base + "/services/digital-solution-design/");
      await page.getByRole("heading", { level: 1 }).waitFor();
      assert.equal(await page.locator('main img[src*="blueprint-plant-sketch"]').count(), 0);
    }
    console.log(checkWebKit
      ? "WebKit iPhone 13: mobile portrait and analytics consent passed"
      : "Chromium: analytics, portrait, PLAUD journey and design hero passed at " + width);
    await page.close();
  }
} finally {
  await browser.close();
}
