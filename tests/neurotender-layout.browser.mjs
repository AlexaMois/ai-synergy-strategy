import assert from "node:assert/strict";
import { chromium } from "playwright";
const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:8080";
const browser = await chromium.launch({headless:true});
async function checkMenu(page, width) {
  const header = page.locator("[data-site-header]");
  const toggle = page.getByRole("button", {name:"Открыть или закрыть меню"});
  if (width >= 1024) {
    assert.equal(await toggle.isVisible(), false);
    return;
  }
  assert.equal(await header.getByRole("button", {name:"Открыть или закрыть меню"}).count(), 1);
  await page.evaluate(() => window.scrollTo({top:innerHeight,behavior:"instant"}));
  const [button, bar] = await Promise.all([toggle.boundingBox(), header.boundingBox()]);
  assert(button.y >= bar.y && button.y + button.height <= bar.y + bar.height);
  await toggle.click();
  await page.locator("#mobile-navigation[data-bt-menu-open='true']").waitFor({state:"visible"});
  await page.keyboard.press("Escape");
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
}

async function checkParallelFlow(flow) {
  await flow.locator("[data-flow-to='register']").first().waitFor({state:"attached"});
  for (const [output, expected] of [["decision", ["selected","pending"]],["register", ["selected","pending","excluded"]]]) {
    assert.deepEqual(await flow.locator(`[data-flow-to="${output}"]`).evaluateAll(edges=>edges.map(edge=>edge.dataset.flowFrom)),expected);
  }
}

try {
  for (const viewport of [{width:1440,height:900},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:568}]) {
    const context=await browser.newContext({viewport,reducedMotion:"reduce"});
    await context.addInitScript(()=>{
      localStorage.setItem("cookie_consent", JSON.stringify({
        version: "v3", policyVersion: "2026-12-06", savedAt: new Date().toISOString(), expiresAt: new Date(Date.now()+86400000).toISOString(),consent:{necessary:true,analytics:false}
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
    assert.equal(await rows.count(),8);
    assert.equal(await section.locator(".ntc-evidence-group").count(),3);
    const firstGroup=section.locator(".ntc-evidence-group").first().locator("article");
    const [first, second]=await Promise.all([firstGroup.nth(0).boundingBox(),firstGroup.nth(1).boundingBox()]);
    assert(viewport.width>=768 ? second.x>first.x && second.y===first.y : second.x===first.x && second.y>first.y);
    const flow=main.locator(".process-flow");
    await flow.locator(".process-flow-chart > svg > path").first().waitFor({state:"attached"});
    assert.equal(await flow.locator("[data-flow-node]").count(),9);
    assert.equal(await flow.locator(".process-flow-chart > svg > path").count(),11);
    await checkParallelFlow(flow);
    await checkMenu(page, viewport.width);
    const secondaryLink=main.getByRole("link",{name:"Подробнее о продукте и тарифах",exact:true});
    assert(await secondaryLink.locator(".ntc-cta-link-end").evaluate(el=>{
      const icon=el.querySelector("svg").getBoundingClientRect();
      const range=document.createRange();
      range.selectNodeContents(el.firstChild);
      const word=range.getBoundingClientRect();
      return icon.left>=word.right-1 && Math.abs((icon.top+icon.bottom-word.top-word.bottom)/2)<5;
    }));
    for(const count of [350,341,6,3]) assert.match(await flow.innerText(),new RegExp("\\b"+count+"\\b"));
    assert.equal(await page.locator("#contact").getAttribute("open"),null);
    await page.locator("#contact summary").click();
    assert(await page.locator("#contact").getAttribute("open")!==null);
    await page.locator("#contact summary").click();
    const images=section.getByRole("button",{name:/Увеличить изображение/});
    assert.equal(await images.count(),8);
    for(let i=0;i<8;i++){
      const row=rows.nth(i), figure=row.locator("figure");
      const img=figure.locator("img");
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(el => el.decode());
      assert(await img.evaluate(el=>el.complete&&el.naturalWidth>0),"image loaded");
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
    assert.equal(await estimate("3"),"17 ч 3 мин");
    assert.equal(await estimate("5"),"28 ч 25 мин");
    const schema=await page.locator('script[type="application/ld+json"]').allTextContents();
    assert.equal(schema.filter(x=>x.includes("temporalCoverage")&&x.includes("2026-11-20/2026-11-27")).length,1);
    assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"),"https://aleksamois.ru/cases/neurotenderolog/");
    assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"),await page.title());
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.equal(errors.length,0,"console errors");
    const evidenceOverflow=await section.evaluate(el => {
      return [...el.querySelectorAll("article, figure, img")].some(child => child.getBoundingClientRect().width > window.innerWidth + 2);
    });
    assert.equal(evidenceOverflow,false,"evidence area fits viewport");
    const start=main.getByRole("link",{name:/Попробовать за 1\s590/});
    assert.equal(await start.getAttribute("href"),"/services/neurotenderolog/#contact");
    await start.click();
    await page.waitForURL(url=>url.pathname==="/services/neurotenderolog/"&&url.hash==="#contact");
    await page.locator("#contact form").waitFor({state:"visible"});
    await checkMenu(page, viewport.width);
    await checkParallelFlow(page.locator("#tender-process .process-flow"));
    const plans=page.locator(".nt-plans article");
    assert.equal(await plans.count(),3);
    for(const [i,price] of ["3 590","3 190","2 990"].entries()) {
      assert((await plans.nth(i).innerText()).replace(/\s/g," ").includes(price));
    }
    assert(await plans.last().evaluate(el=>getComputedStyle(el).backgroundImage.includes("repeating-linear-gradient")));
    assert.equal(await page.locator("#contact select option").allTextContents().then(options=>options.filter(x=>x==="MAX"||x==="Telegram").length),2);
    assert.equal(await page.locator("#tender-audience img").count(),0);
    assert.equal(await page.locator(".nt-journey ol > li").count(),5);
    assert.equal(await page.locator("#tender-evidence .process-flow .process-flow-chart > svg > path").count(),6);
    assert.equal(await page.locator("#tender-economics input").count(),2);
    const faq=page.locator("#tender-faq");
    assert.equal(await faq.locator(".bt-faq-trigger:visible").count(),10);
    assert.equal(await faq.locator(".nt-faq-answer:visible").count(),0);
    const group=faq.locator(".nt-faq-group").first();
    const more=group.getByRole("button",{name:/Показать ещё/});
    await more.click();
    assert(await group.locator(".bt-faq-trigger:visible").count()>2);
    await group.locator(".bt-faq-trigger:visible").last().click();
    await group.locator(".nt-faq-answer:visible").waitFor();
    await group.getByRole("button",{name:/Свернуть дополнительные/}).click();
    assert.equal(await group.locator(".nt-faq-answer:visible").count(),0);
    const geometry=await page.evaluate(()=>{
      window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"});
      const header=document.querySelector("[data-site-header]").getBoundingClientRect();
      const footer=document.querySelector("footer").getBoundingClientRect();
      return {header:header.top,tail:innerHeight-footer.bottom,overflow:document.documentElement.scrollWidth-innerWidth};
    });
    assert(Math.abs(geometry.header)<=1&&Math.abs(geometry.tail)<=2&&geometry.overflow<=2,JSON.stringify(geometry));
    await page.getByRole("link",{name:"Открыть полный кейс"}).click();
    await page.waitForURL(url=>url.pathname==="/cases/neurotenderolog");
    console.log("PASS tender layout "+viewport.width+"x"+viewport.height);
    await context.close();
  }
}finally{await browser.close();}
