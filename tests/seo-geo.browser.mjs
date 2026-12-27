import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:4173";
assert.equal(new URL(base).hostname, "127.0.0.1");
const { pages } = JSON.parse(readFileSync("src/data/seoRoutes.json", "utf8"));
const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, serviceWorkers: "block" });
    const requests = [];
    await page.route("**/*", route => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() === "POST" && url.pathname.endsWith("/short-lead")) {
        requests.push(request.postDataJSON());
        return route.fulfill({ json: { ok: true, recordId: "mock-course" } });
      }
      return url.origin === base && request.method() === "GET" ? route.continue() : route.abort();
    });
    for (const path of ["/services/vnedrenie-ii-v-biznes", "/mini-agents", "/ai-agents/custom", "/products/knowledge-management", "/services/digital-tools-program", "/materials/blog/team-ai-training", "/services/ai-practice"]) {
      await page.goto(base + path + "/", { waitUntil: "networkidle" });
      assert.equal(await page.title(), pages[path].title, path);
      assert.equal(await page.locator("h1").count(), 1, path);
      const body = await page.locator("body").innerText();
      assert.doesNotMatch(body, /14–22 декабря|12 мест|3 секунды|68 документов|4 раунда/);
      if (path === "/mini-agents") assert.match(body, /Как купить/i);
      if (path === "/services/ai-practice") {
        assert.match(body, /19\s990/);
        assert.match(body, /Открыта предварительная запись на следующий поток/i);
      }
      await page.screenshot({path: 'artifacts/' + path.split('/').pop() + '-' + width + '.png', fullPage: true});
    }
    const form = page.locator("form.ap-form");
    await form.locator('[name=name]').fill("Тест");
    await form.locator('[name=phone]').fill("123");
    const submit = form.locator('[type=submit]');
    await submit.click();
    assert.equal(requests.length, 0);
    await form.locator('[name=consent]').check();
    await submit.click();
    assert.equal(requests.length, 0);
    await form.locator('[name=phone]').fill("+79990000000");
    await form.evaluate(el => { el.requestSubmit(); el.requestSubmit(); });
    await page.getByText(/Номер заявки: mock-course/).waitFor({timeout: 5000});
    assert.equal(requests.length, 1);
    assert.equal(requests[0].consent, true);
    assert.equal(requests[0].offerId, "expert-training");
    assert.match(requests[0].task, /Интерес к следующему потоку/);
    await page.close();
    console.log("PASS", width);
  }
} finally {
  await browser.close();
}
