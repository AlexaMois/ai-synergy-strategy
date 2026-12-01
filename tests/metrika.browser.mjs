import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { chromium } from "playwright";

const browser = await chromium.launch({ executablePath: process.env.TEST_CHROMIUM || undefined });
const base = "https://aleksamois.ru";
const types = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css" };
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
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
      const path = extname(url.pathname) ? url.pathname : url.pathname.replace(/\/$/, "") + "/index.html";
      const file = new URL("../dist" + path, import.meta.url);
      try {
        return route.fulfill({ contentType: types[extname(path)], body: await readFile(file) });
      } catch {
        return route.fulfill({ status: 404 });
      }
    });
    const commands = () => page.evaluate(() => (window.metrikaCalls || []).map(call => call[1]));
    await page.goto(base + "/?utm_source=synthetic");
    const settings = page.locator("footer details").filter({ hasText: "Настройки cookies" });
    await settings.waitFor();
    assert.equal(await page.getByRole("dialog").count(), 0);
    assert.equal(await settings.getByRole("button", { name: "Отключить аналитику" }).isVisible(), false);
    await page.waitForFunction(() => window.metrikaCalls?.some(call => call[1] === "hit"));
    assert.equal(requests, 1);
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
    await page.reload();
    await settings.waitFor();
    assert.equal(requests, 2);
    assert.equal(await page.evaluate(() => window.isMetrikaEnabled()), false);
    await settings.locator("summary").click();
    await page.getByRole("button", { name: "Включить аналитику", exact: true }).click();
    await page.waitForFunction(() => window.metrikaCalls?.some(call => call[1] === "hit" && call[2].endsWith("/start")));
    assert.equal(requests, 3);

    const telephone = page.locator('footer a[href^="tel:"]').first();
    await telephone.evaluate(link => link.addEventListener("click", event => event.preventDefault(), { once: true }));
    await telephone.click();
    await page.waitForFunction(() => window.metrikaCalls.some(call => call[1] === "reachGoal" && call[2] === "click_phone"));
    assert.deepEqual(await page.evaluate(() => [...new Set(window.metrikaCalls.map(call => call[0]))]), [106050098]);
    await page.addInitScript(() => {
      localStorage.removeItem("metrika_opt_out");
      localStorage.setItem("cookie_consent", JSON.stringify({ version: "v3", consent: { analytics: false } }));
    });
    await page.reload();
    await settings.waitFor();
    assert.equal(await page.evaluate(() => window.isMetrikaEnabled()), false);
    assert.equal(requests, 3);

    console.log("Metrika automatic hit, SPA, opt-out, reload, restart and prior refusal:", width);
    await page.close();
  }
} finally {
  await browser.close();
}
