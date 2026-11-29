import assert from "node:assert/strict";
import { chromium } from "playwright";
const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:8080";
const browser = await chromium.launch({headless:true});
try {
  for (const viewport of [{width:1440,height:900},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:568}]) {
    const context=await browser.newContext({viewport,reducedMotion:"reduce"});
    await context.addInitScript(()=>{
      localStorage.setItem("cookie_consent", JSON.stringify({
        version:"v3",savedAt:new Date().toISOString(),consent:{necessary:true,analytics:false}
      }));
      localStorage.setItem("self-start-popup-suppressed-until-v1", String(Date.now()+86400000));
    });
    const page=await context.newPage();
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.goto(BASE+"/cases/neurotenderolog");
    const section=page.locator("section[aria-labelledby='tender-evidence']");
    await section.waitFor({state:"visible"});
    const main=page.locator("main.ntc-page");
    assert.equal(await main.locator(":scope > section").count(),9);
    assert.equal(await main.getByRole("heading",{level:1}).count(),1);
    assert.match(await main.locator(".ntc-opportunity").innerText(),/10\s123\s866,58/);
    const rows=section.locator("article");
    assert.equal(await rows.count(),6);
    const images=section.getByRole("button",{name:/Увеличить изображение/});
    assert.equal(await images.count(),6);
    for(let i=0;i<6;i++){
      const row=rows.nth(i), figure=row.locator("figure");
      const img=figure.locator("img");
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(el => el.decode());
      assert(await img.evaluate(el=>el.complete&&el.naturalWidth>0),"image loaded");
      if(viewport.width>=1024){
        const t=await row.locator("h3").boundingBox(), p=await figure.boundingBox();
        assert(t&&p&&t.x<t.x+t.width&&p.x>t.x,"copy left of image");
      }
      const file=await figure.getByRole("link",{name:"Открыть файл в полном размере"}).getAttribute("href");
      assert.equal(file,await img.getAttribute("src"));
      const href=page.url();
      await images.nth(i).click();
      const dialog=page.locator("dialog[open]");
      await dialog.waitFor({state:"visible"});
      assert.equal(page.url(),href);
      assert(await dialog.getByRole("button",{name:"Закрыть просмотр"}).isVisible());
      await page.keyboard.press("Escape");
      await dialog.waitFor({state:"hidden"});
      assert.equal(page.url(),href);
    }
    const estimate=key=>main.locator(`[data-case-result="${key}"]`).innerText();
    assert.equal(await estimate("time"),"11 ч 22 мин");
    assert.match(await estimate("value"),/6\s820/);
    await main.locator("input[name=minutes]").fill("1");
    await main.locator("input[name=hourly]").fill("1200");
    assert.equal(await estimate("time"),"5 ч 41 мин");
    assert.match(await estimate("value"),/6\s820/);
    await main.locator("input[name=minutes]").fill("-1");
    assert.equal(await main.locator("[data-case-result]").count(),0);
    const schema=await page.locator('script[type="application/ld+json"]').allTextContents();
    assert.equal(schema.filter(x=>x.includes("temporalCoverage")&&x.includes("2026-11-20/2026-11-27")).length,1);
    assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"),"https://aleksamois.ru/cases/neurotenderolog/");
    assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"),await page.title());
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.equal(errors.length,0,"console errors");
    const evidenceOverflow=await section.evaluate(el => {
      const width=el.clientWidth;
      return [...el.querySelectorAll("article, figure, img")].some(child => child.getBoundingClientRect().width > window.innerWidth + 2);
    });
    assert.equal(evidenceOverflow,false,"evidence area fits viewport");
    const start=main.getByRole("link",{name:/Попробовать за 1\s590/});
    assert.equal(await start.getAttribute("href"),"/services/neurotenderolog/#contact");
    await start.click();
    await page.waitForURL(url=>url.pathname==="/services/neurotenderolog/"&&url.hash==="#contact");
    await page.locator("#contact form").waitFor({state:"visible"});
    await page.getByRole("link",{name:"Открыть полный кейс"}).click();
    await page.waitForURL(url=>url.pathname==="/cases/neurotenderolog");
    console.log("PASS tender layout "+viewport.width+"x"+viewport.height);
    await context.close();
  }
}finally{await browser.close();}
