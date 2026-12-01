import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { chromium } from "playwright";

const browser = await chromium.launch({ executablePath: process.env.TEST_CHROMIUM || undefined });
const localDist = process.env.TEST_LOCAL_DIST === "1";
const base = localDist ? "https://preview.invalid" : process.env.TEST_BASE_URL || "http://127.0.0.1:4173";
const types = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css" };
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const height = width === 320 ? 568 : 900;
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    let requests = 0;
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.hostname === "mc.yandex.ru" && url.pathname === "/metrika/tag.js") {
        requests++;
        return route.fulfill({ contentType: "application/javascript", body: `
          window.metrikaCalls = (ym.a || []).map(x => Array.from(x));
          window.ym = (...args) => window.metrikaCalls.push(args);
        ` });
      }
      if (url.origin !== new URL(base).origin) return route.abort();
      if (!localDist) return route.continue();
      const path = extname(url.pathname) ? url.pathname : url.pathname.replace(/\/$/, "") + "/index.html";
      const file = new URL("../dist" + path, import.meta.url);
      try {
        return route.fulfill({ contentType: types[extname(path)], body: await readFile(file) });
      } catch {
        return route.fulfill({ status: 404 });
      }
    });
    const commands = () => page.evaluate(() => (window.metrikaCalls || []).map(call => call[1]));
    await page.clock.install();
    await page.goto(base + "/?utm_source=synthetic");
    const settings = page.locator("footer details").filter({ hasText: "Настройки cookies" });
    await settings.waitFor();
    const notice = page.getByRole("complementary", { name: "Аналитика сайта" });
    await notice.waitFor();
    assert.equal(await page.getByRole("dialog").count(), 0);
    assert.equal(await notice.getByRole("button").count(), 1);
    assert.equal(requests, 0);
    const box = await notice.boundingBox();
    assert(box && box.x >= 0 && box.x + box.width <= width && box.y + box.height <= height);
    await page.clock.fastForward(13000);
    await notice.waitFor({ state: "hidden" });
    assert.equal(requests, 0);
    assert.equal(await page.evaluate(() => localStorage.getItem("cookie_consent")), null);

    await page.locator("footer").getByRole("link", { name: "Цены", exact: true }).click();
    await page.waitForURL(/\/pricing$/);
    assert.equal(requests, 0);

    await page.evaluate(() => sessionStorage.removeItem("metrika_notice_seen"));
    await page.goto(base + "/?utm_source=synthetic");
    await notice.getByRole("button", { name: "Разрешить аналитику Яндекса" }).click();
    await page.waitForFunction(() => window.metrikaCalls?.some(call => call[1] === "hit"));
    assert.equal(requests, 1);
    await notice.waitFor({ state: "hidden" });
    assert.deepEqual((await commands()).filter(x => ["init", "hit"].includes(x)), ["init", "hit"]);
    assert.equal(await page.evaluate(() => window.metrikaCalls.find(call => call[1] === "hit")[2]), base + "/");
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
    console.log("Metrika consent, first hit, SPA navigation, repeat visit and revival:", width);
    await page.close();
  }
} finally {
  await browser.close();
}
