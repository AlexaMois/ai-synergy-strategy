import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
const base = new URL(process.env.TEST_BASE_URL || "http://127.0.0.1:4173");
assert(["localhost","127.0.0.1"].includes(base.hostname));
const parseRoutes = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>new URL(x[1]).pathname);
const committed = parseRoutes(execFileSync("git",["show","HEAD:public/sitemap.xml"],{encoding:"utf8"}));
const generated = parseRoutes(await readFile(new URL("../dist/sitemap.xml",import.meta.url),"utf8"));
const indexed = [...new Set(generated)];
assert.equal(indexed.length,generated.length,"generated sitemap must have unique URLs");
const normalize = route => route.replace(/\/+$/,"") || "/";
const normalized = new Set(indexed.map(normalize));
assert(indexed.length>=60,"all 60 public indexable content routes must be covered");
for(const route of [...committed,"/services/neurotenderolog"]) assert(normalized.has(normalize(route)),"missing from generated sitemap: "+route);
const legalRoutes = ["/legal/cookies","/legal/privacy-policy","/legal/consent","/legal/terms"];
const routes = [...new Set([...indexed.map(normalize),...legalRoutes])];
assert(routes.length>=64,"preserve all 64 public content and legal route checks");
for(const route of legalRoutes) assert(!normalized.has(route),"legal noindex route in sitemap: "+route);
const catalog=JSON.parse(await readFile(new URL("../src/data/commercialCatalog.json",import.meta.url),"utf8"));
const folder="artifacts/site-pr/bt-hidden-states";
await mkdir(folder,{recursive:true});
const browser=await chromium.launch();
const report=[], failures=[];
const sizes=[{width:1440,height:900},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:568}];
const visit=async(page,path)=>{const response=await page.goto(new URL(path,base).href,{waitUntil:"domcontentloaded"});assert(response?.ok(),path+" HTTP");await page.locator("[data-static-content]").waitFor({state:"detached",timeout:15000});await page.locator("h1").first().waitFor({state:"visible",timeout:15000});};
const screenshot=async(page,name,width)=>page.screenshot({path:folder+"/"+name+"-"+width+".png",animations:"disabled"});
const assertDialog=async(dialog,width)=>{
 await dialog.waitFor({state:"visible"});
 const evidence=await dialog.evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {x:r.x,y:r.y,w:r.width,h:r.height,viewport:innerHeight,background:s.backgroundColor,font:s.fontFamily,scroll:el.scrollWidth-el.clientWidth}});
 assert(evidence.x>=-2&&evidence.x+evidence.w<=width+2,JSON.stringify(evidence));
 assert(evidence.h<=evidence.viewport+2,JSON.stringify(evidence));
 assert(evidence.scroll<=2,JSON.stringify(evidence));
 assert(evidence.font.includes("Raleway"),JSON.stringify(evidence));
 return evidence;
};
const assertCTA=async(locator,primary=true)=>{
 const s=await locator.evaluate(el=>({bg:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color,height:el.getBoundingClientRect().height}));
 assert.equal(s.bg,primary?"rgb(33, 33, 33)":"rgb(217, 217, 217)");
 assert.equal(s.color,primary?"rgb(255, 255, 255)":"rgb(33, 33, 33)");
 assert(s.height>=47,JSON.stringify(s));
};
const closeInside=async(dialog,close)=>{
 await close.waitFor({state:"visible"});
 const target=await close.elementHandle();
 const result=await dialog.evaluate(async(el,button)=>{
  // Decode images and settle finite opening animations before measuring both boxes in the same frame.
  await Promise.all([...el.querySelectorAll("img")].map(img=>img.decode().catch(()=>{})));
  await Promise.all(el.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{})));
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
  return {dialog:rect(el),close:rect(button),scrollTop:el.scrollTop,viewport:{width:innerWidth,height:innerHeight},state:el.getAttribute("data-state"),className:el.className};
 },target);
 const a=result.dialog,b=result.close;
 assert(a.width>0&&a.height>0&&b.width>0&&b.height>0&&b.x>=a.x-1&&b.y>=a.y-1&&b.x+b.width<=a.x+a.width+1&&b.y+b.height<=a.y+a.height+1,"close button inside modal: "+JSON.stringify(result));
};
const record=async(width,name,page,action)=>{try{await action();report.push({width,state:name,status:"pass"});}catch(error){failures.push({width,state:name,error:String(error)});await screenshot(page,name+"-failure",width).catch(()=>{});}};
try{
 for(const viewport of sizes){
  const {width}=viewport;
  const context=await browser.newContext({viewport,reducedMotion:"reduce",serviceWorkers:"block"});
  let mockSuccess=false;
  await context.route("**/*",route=>{const req=route.request();if(!["GET","HEAD"].includes(req.method()))return route.abort("blockedbyclient");return route.continue()});
  await context.route("https://forms.ci.invalid/short-lead",route=>{
   const headers={"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"};
   if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers});
   assert.equal(route.request().method(),"POST");
   return route.fulfill({status:mockSuccess?200:400,headers,contentType:"application/json",body:JSON.stringify(mockSuccess?{ok:true,recordId:"ci-only"}:{ok:false,error:"Тестовая ошибка отправки"})});
  });
  const page=await context.newPage();
  try{
   await record(width,"cookies",page,async()=>{
    await visit(page,"/");
    const cookies=page.locator("footer details").filter({hasText:"Настройки файлов браузера"});
    await cookies.waitFor();
    const notice=page.getByRole("complementary",{name:"Аналитика сайта"});
    await notice.waitFor();
    assert.equal(await notice.getByRole("button").count(),2);
    assert.equal(await page.getByRole("dialog").count(),0);
    await cookies.locator("summary").click();
    await cookies.getByRole("button",{name:"Разрешить аналитику"}).waitFor();
    await screenshot(page,"cookies",width);
   });
   // Isolate the following scenarios even if the cookie test found a defect.
   await page.evaluate(()=>{localStorage.setItem("cookie_consent",JSON.stringify({version:"v3",savedAt:new Date().toISOString(),consent:{necessary:true,analytics:false}}));localStorage.setItem("self-start-popup-suppressed-until-v1",String(Date.now()+86400000));});
   await record(width,"callback",page,async()=>{
    await visit(page,"/");
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent("openCallbackModal",{detail:{variant:"callback"}})));
    const callback=page.locator(".bt-callback-dialog");
    await assertDialog(callback,width);
    await callback.locator("#cb-name").fill("CI Test");
    await callback.locator("#cb-phone").fill("+7 (999) 000-00-00");
    if(width<=390){
      await page.setViewportSize({width,height:360});
      await page.waitForFunction(()=>{const el=document.querySelector(".bt-callback-dialog");if(!el)return false;const r=el.getBoundingClientRect();return r.top>=-2&&r.bottom<=innerHeight+2&&r.height<=innerHeight-22;});
      await assertDialog(callback,width);await screenshot(page,"callback-reduced-viewport",width);
      await page.setViewportSize(viewport);
      await page.waitForFunction(()=>{const el=document.querySelector(".bt-callback-dialog");if(!el)return false;const r=el.getBoundingClientRect();return r.top>=-2&&r.bottom<=innerHeight+2;});
    }
    await callback.locator("#cb-consent").click();
    await assertCTA(callback.locator("button[type=submit]"));
    await screenshot(page,"callback",width);
    mockSuccess=false;
    await callback.locator("button[type=submit]").click();
    const error=page.locator("[data-sonner-toast]").filter({hasText:"Тестовая ошибка отправки"}).first();
    await error.waitFor({state:"visible"});
    assert.equal(await error.evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(255, 255, 255)");
    await screenshot(page,"notification-error",width);
    mockSuccess=true;
    await callback.locator("button[type=submit]").click();
    await callback.getByText("Спасибо. Заявка отправлена").waitFor({state:"visible"});
    await screenshot(page,"callback-success",width);
    await page.keyboard.press("Escape");await callback.waitFor({state:"hidden"});
    assert(await page.evaluate(()=>document.body.style.overflow!=="hidden"),"callback scroll restored");
   });
   await record(width,"exit",page,async()=>{
    await visit(page,"/cases?popup_preview=1");
    const popup=page.locator(".bt-exit-dialog");
    await assertDialog(popup,width);
    const accent=await popup.locator("h2 span").first().evaluate(el=>({font:getComputedStyle(el).fontFamily,style:getComputedStyle(el).fontStyle,color:getComputedStyle(el).color}));
    assert(accent.font.includes("Georgia")&&accent.style==="italic"&&accent.color==="rgb(33, 33, 33)",JSON.stringify(accent));
    await assertCTA(popup.getByRole("button",{name:/Проверить процесс/}));
    await closeInside(popup,popup.getByRole("button",{name:"Закрыть приглашение"}));
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent("openCallbackModal",{detail:{variant:"callback"}})));
    assert.equal(await page.locator(".bt-callback-dialog").count(),0,"callback must not overlap exit");
    await screenshot(page,"exit",width);
    await popup.getByRole("button",{name:"Продолжить просмотр"}).click();await popup.waitFor({state:"hidden"});
   });
   for(const path of routes){
    await record(width,path,page,async()=>{
     await visit(page,path);
     const evidence=await page.evaluate(()=>{const h=document.querySelector("h1"),style=h?getComputedStyle(h):null;return {title:document.title,h1:h?.textContent?.trim(),font:style?.fontFamily,color:style?.color,viewport:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth}});
     assert(evidence.h1&&!/^404\b/.test(evidence.title),path+" route");
     report.push({width,path,...evidence});
     assert(evidence.overflow<=2,path+" horizontal overflow "+JSON.stringify(evidence));
     const item=catalog.mini.find(x=>path==="/mini-agents/"+x.slug);
     if(item?.license==="standard"){
      const radios=page.locator(".nr-license input[type=radio]");assert.equal(await radios.count(),3);
      for(let i=0;i<3;i++){
       await radios.nth(i).check();const selected=page.locator(".nr-license.nr-selected");
       assert.equal(await selected.count(),1);
       const color=await selected.evaluate(el=>getComputedStyle(el).backgroundColor);
       assert(["rgb(242, 242, 242)","rgb(52, 57, 59)","rgb(217, 217, 217)"].includes(color),item.slug+" "+color);
       if(item.id==="mini-01")await screenshot(page,"license-"+i,width);
      }
     }
    });
   }
   await record(width,"bt-sketch-blocks",page,async()=>{
    for(const [path,selector,name,count] of [["/","#commercial-directions","home-sketches",4],["/expert",".nr-hero","expert-sketch",1],["/ai-agents",".nr-hero","routing-sketch",1],["/mini-agents",".nr-hero","task-sketch",1],["/services/digital-audit","[data-bt-audit-hero]","audit-sketch",1]]){
     await visit(page,path);
     const block=page.locator(selector).first();await block.waitFor({state:"visible"});
     const art=block.locator("img[data-bt-sketch]");assert.equal(await art.count(),count,name+" artwork count");
     for(const node of await art.all()){
      await node.evaluate(img=>img.decode());
      const evidence=await node.evaluate(img=>{const r=img.getBoundingClientRect();return {loaded:img.complete&&img.naturalWidth>0,w:r.width,h:r.height,fit:getComputedStyle(img).objectFit};});
      assert(evidence.loaded&&evidence.w>0&&evidence.h>0&&evidence.fit==="contain",name+" "+JSON.stringify(evidence));
     }
     if(path==="/"){
      assert.deepEqual(await art.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("data-bt-sketch"))),["automation","products","routing","audit"]);
      const geometry=await block.evaluate(el=>{const cards=[...el.querySelectorAll(".nr-dir")].map(n=>{const r=n.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};});return {height:el.getBoundingClientRect().height,cards};});
      if(width>=1024){const [a,b,c,d]=geometry.cards;assert(geometry.height<=650,"one-screen home artwork "+JSON.stringify(geometry));assert(Math.abs(a.top-b.top)<3&&Math.abs(a.bottom-c.bottom)<3&&c.top>b.top&&Math.abs(b.left-c.left)<3&&d.top>=a.bottom,"approved card geometry");}
     }
     if(path==="/expert"){
      const surface=await art.first().evaluate(el=>{const s=getComputedStyle(el);return {background:s.backgroundColor,image:s.backgroundImage,shadow:s.boxShadow,radius:s.borderRadius,padding:s.padding};});
      assert.equal(surface.background,"rgba(0, 0, 0, 0)");assert.equal(surface.image,"none");assert.equal(surface.shadow,"none");assert.equal(surface.radius,"0px");assert.equal(surface.padding,"0px");
     }
     if(path.includes("digital-audit")){assert(await block.evaluate(el=>getComputedStyle(el).backgroundImage!=="none"),"steel surface retained");assert.equal(await block.getByRole("link").count(),2);}
     await block.screenshot({path:folder+"/"+name+"-"+width+".png",animations:"disabled",style:"[data-site-header], [data-floating-home], button.fixed {visibility:hidden!important}"});
    }
   });
   await record(width,"approved-unique-sketches",page,async()=>{
    const approved = [
     ["/services/neurotenderolog","tenderSieve"],
     ["/services/automation","automationCables"],
     ["/products/knowledge-management","knowledgeBookKey"],
     ["/mini-agents","readyAgentsMultitool"],
     ["/services/digital-audit","auditLeakingPipe"],
    ];
    for(const [path,sketch] of approved){
     await visit(page,path);
     const art=page.locator(`img[data-bt-sketch="${sketch}"]`);
     assert.equal(await art.count(),1,path);
     const metrics=await art.evaluate(async img=>{
      await img.decode();
      const rect=img.getBoundingClientRect(), style=getComputedStyle(img);
      return {loaded:img.naturalWidth>0,width:rect.width,height:rect.height,left:rect.left,right:rect.right,screen:innerWidth,filter:style.filter,fit:style.objectFit};
     });
     assert(metrics.loaded&&metrics.width>0&&metrics.height>0&&metrics.left>=-1&&metrics.right<=metrics.screen+1,JSON.stringify(metrics));
     assert.equal(metrics.filter,"none",path);
     assert.equal(metrics.fit,"contain",path);
    }
   });
   await record(width,"industry-without-sketch",page,async()=>{
    await visit(page,"/");
    const industry=page.locator("#industry-questions");
    assert.equal(await industry.locator("img[data-bt-sketch]").count(),0);
    assert.equal(await industry.locator(".bt-industry-row").count(),6);
    await industry.locator(".bt-industry-row").first().click();
    await industry.locator("#industry-question-answer").waitFor({state:"visible"});
    assert.equal(await industry.locator(".bt-industry-row").first().getAttribute("aria-expanded"),"true");
   });
   await record(width,"faq-and-training-materials",page,async()=>{
    await visit(page,"/faq/#technical-obligations");
    const categories=page.locator(".bt-faq-categories");
    const active=categories.getByRole("button",{pressed:true});
    assert.match(await active.innerText(),/Эксплуатация и результат/);
    const colors=await active.evaluate(button=>{
      const style=getComputedStyle(button);
      return [style.color,style.backgroundColor];
    });
    assert.deepEqual(colors,["rgb(33, 33, 33)","rgb(61, 220, 232)"]);
    assert(await categories.evaluate(el=>el.scrollWidth<=el.clientWidth+1),"FAQ categories fit without clipping");
    await categories.screenshot({path:folder+"/faq-categories-"+width+".png",animations:"disabled",style:"[data-site-header], [data-floating-home], button.fixed {visibility:hidden!important}"});
    await visit(page,"/services/digital-tools-program/");
    const artwork=page.locator('img[src*="training-workshop"]');
    await artwork.evaluate(img=>img.decode());
    assert.equal(await artwork.evaluate(img=>getComputedStyle(img).filter),"none");
    const cards=page.locator("#training-formats [data-training-format]");
    const surfaces=await cards.evaluateAll(items=>items.map(card=>{
      const style=getComputedStyle(card);
      return {color:style.color,background:style.backgroundColor,image:style.backgroundImage};
    }));
    assert.deepEqual(surfaces.map(x=>x.background),["rgb(255, 255, 255)","rgb(198, 233, 237)","rgb(217, 217, 217)"]);
    assert(surfaces.every(x=>x.color==="rgb(33, 33, 33)"));
    assert(surfaces.slice(1).every(x=>x.image!=="none"));
    await artwork.locator("xpath=../..").screenshot({path:folder+"/training-hero-"+width+".png",animations:"disabled",style:"[data-site-header], [data-floating-home], button.fixed {visibility:hidden!important}"});
    await page.locator("#training-formats").screenshot({path:folder+"/training-formats-"+width+".png",animations:"disabled",style:"[data-site-header], [data-floating-home], button.fixed {visibility:hidden!important}"});
   });
   await record(width,"commercial-add01",page,async()=>{
    await visit(page,"/ai-agents/hermes/");
    const advanced=page.locator("#hermes-advanced");
    const corporate=page.locator("#hermes-corporate");
    assert.equal(await advanced.locator("dd ul li").count(),9);
    assert.match(await advanced.innerText(),/До двух согласованных источников/);
    assert.match(await advanced.innerText(),/До трёх индивидуальных навыков/);
    assert.equal(await corporate.locator("dd ul li").count(),7);
    assert.match(await corporate.innerText(),/Индивидуальный расчёт по модульной смете/);
    assert.match(await advanced.locator("a.nr-cta").getAttribute("href"),/offer=hermes-advanced&format=adaptation/);
    assert.match(await corporate.locator("a.nr-cta").getAttribute("href"),/offer=hermes-corporate&format=project/);
    await page.locator("#hermes-formats").screenshot({path:folder+"/add01-hermes-"+width+".png",animations:"disabled",style:"[data-site-header], [data-floating-home], button.fixed {visibility:hidden!important}"});
    for(const path of ["/mini-agents/","/mini-agents/max-files/","/pricing/"]){
     await visit(page,path);
     const licenses=page.locator(".nr-license-grid");
     assert.equal(await licenses.locator("[data-license]").count(),3);
     const text=(await licenses.innerText()).replace(/\s+/g," ");
     for(const price of ["11 880 ₽","17 880 ₽","47 880 ₽"]) assert(text.includes(price),path+" "+price);
    }
    await page.locator(".nr-license-grid").screenshot({path:folder+"/add01-licenses-"+width+".png",animations:"disabled",style:"[data-site-header], [data-floating-home], button.fixed {visibility:hidden!important}"});
    await visit(page,"/mini-agents/market-price-analyst/");
    assert.equal(await page.locator(".nr-license-grid").count(),0);
   });
   await record(width,"catalog-filters",page,async()=>{
    await visit(page,"/mini-agents");const filters=page.locator(".nr-filters button");
    assert(await filters.count()>1);
    for(let i=0;i<await filters.count();i++){
     const group=(await filters.nth(i).innerText()).trim();
     await filters.nth(i).click();
     await page.waitForFunction(label=>[...document.querySelectorAll(".nr-filters button")].some(el=>el.textContent.trim()===label&&el.getAttribute("aria-pressed")==="true"),group);
     const cards=page.locator("#catalog .nr-mini-grid .nr-mini-card");
     const expected=catalog.mini.filter(item=>group==="Все"||item.group===group);
     assert(expected.length>0);assert.equal(await cards.count(),expected.length);
     assert.deepEqual(await cards.evaluateAll(nodes=>nodes.map(el=>el.getAttribute("href"))),expected.map(item=>"/mini-agents/"+item.slug));
     const palette=["rgb(255, 255, 255)","rgb(198, 233, 237)","rgb(255, 255, 255)","rgb(217, 217, 217)","rgb(255, 255, 255)","rgb(52, 57, 59)"];
     for(const [index,card] of (await cards.all()).entries()){
      const evidence=await card.evaluate(el=>({bg:getComputedStyle(el).backgroundColor,texture:getComputedStyle(el).backgroundImage,title:getComputedStyle(el.querySelector("h3")).color}));
      assert.equal(evidence.bg,palette[index%6],group+" material "+index);
      assert.equal(evidence.title,index%6===5?"rgb(255, 255, 255)":"rgb(33, 33, 33)",group+" title contrast "+index);
      assert.equal(evidence.texture==="none",index%2===0,group+" texture "+index);
     }
     assert.equal(await filters.nth(i).evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(33, 33, 33)");
     await screenshot(page,"catalog-filter-"+i,width);
    }
   });
   await record(width,"diploma-photo",page,async()=>{
    await visit(page,"/about");
    const credential=page.locator("button.bt-credential").first();await credential.click();
    const diploma=page.locator(".bt-credential-dialog");await assertDialog(diploma,width);await closeInside(diploma,diploma.getByRole("button",{name:"Закрыть"}));
    await screenshot(page,"diploma",width);await page.keyboard.press("Escape");await diploma.waitFor({state:"hidden"});
    const opener=page.locator("[data-bt-gallery-trigger]").first();await opener.click();
    const photo=page.locator(".bt-photo-dialog");await assertDialog(photo,width);await closeInside(photo,photo.getByRole("button",{name:"Закрыть"}));
    assert.equal(await photo.locator("img.ae-original-photo-inset").count(),1,"original forum photograph cropped in viewer");
    const trim=await photo.locator("img").evaluate(img=>{
      const style=getComputedStyle(img);
      return style.objectViewBox || style.clipPath;
    });
    assert.match(trim,/8%/);
    await screenshot(page,"photo",width);await page.keyboard.press("Escape");await photo.waitFor({state:"hidden"});
    await page.waitForFunction(el=>el===document.activeElement,await opener.elementHandle(),{timeout:3000});
    assert(await opener.evaluate(el=>el===document.activeElement),"gallery focus restored");
   });
   await record(width,"reviews",page,async()=>{
    await visit(page,"/");const trigger=page.locator("[data-bt-review-trigger]").first();await trigger.focus();await page.keyboard.press("Enter");
    const review=page.locator(".bt-review-dialog");await assertDialog(review,width);await closeInside(review,review.getByRole("button",{name:"Закрыть"}));
    await screenshot(page,"review",width);await page.keyboard.press("Escape");await review.waitFor({state:"hidden"});
   });
   await record(width,"tender-commercial",page,async()=>{
    await visit(page,"/services/neurotenderolog");
    const main=page.locator("main.nt-page");
    assert.equal(await main.locator(":scope > section").count(),13);
    assert.equal(await main.getByRole("heading",{name:/Вы занимаетесь бизнесом/,level:1}).count(),1);
    assert.equal(await page.locator("#contact").count(),1);
    assert.equal(await main.locator("#nt-contact-title").evaluate(el=>getComputedStyle(el).color),"rgb(255, 255, 255)");
    assert.equal(await main.locator("#tender-economics input").count(),2);
    assert.equal(await main.locator("[data-result=minutes]").innerText(),"17 ч 30 мин");
    assert.equal(await main.locator("[data-result=days]").innerText(),"2,2");
    await main.locator("[name=minutes]").fill("5");
    assert.equal(await main.locator("[data-result=minutes]").innerText(),"29 ч 10 мин");
    await main.locator("[name=count]").fill("-1");
    assert.equal(await main.locator("[data-result=minutes]").count(),0);
    assert.equal(await main.locator(".bt-faq-trigger:visible").count(),10);
    assert.match(await main.locator(".nt-platforms").innerText(),/РТС-тендер/);
    assert.match(await main.locator("#tender-evidence").innerText(),/350[\s\S]*20–27 ноября 2026[\s\S]*341/);
    const examples=main.locator(".nt-example");
    assert.equal(await examples.count(),5);
    for(const image of await examples.locator("img").all()){
      assert(await image.evaluate(async node=>{node.loading="eager";await node.decode();return node.naturalWidth>0;}));
    }

    const usage=main.locator(".nt-faq-group").filter({has:page.getByRole("heading",{name:"Использование сервиса",exact:true})});
    await usage.getByRole("button",{name:/Показать ещё/}).click();
    const retention=main.getByRole("button",{name:"Как долго хранятся результаты поиска?",exact:true});
    await retention.click();
    assert.match(await main.locator(".bt-faq-answer").filter({hasText:"История отсева"}).innerText(),/60 дней.*90 дней/);
    await usage.getByRole("button",{name:"Свернуть дополнительные вопросы"}).click();
    assert.equal(await retention.count(),0);
    const question=main.getByRole("button",{name:"Что такое НейроТендеролог?",exact:true});
    await question.click();
    assert.equal(await question.getAttribute("aria-expanded"),"true");
    const heroCta=main.locator(".nt-hero a.bt-cta-primary");
    assert.equal(await heroCta.getAttribute("href"),"#contact");
    await heroCta.click();
    await page.waitForURL(url=>url.hash==="#contact");
    const form=main.locator("#contact form");
    await form.getByLabel("Ваше имя").fill("Тестовый клиент");
    await form.getByLabel("Название компании").fill("Тестовая компания");
    await form.getByLabel("Телефон").fill("+79990000000");
    await form.getByLabel("Удобный мессенджер").selectOption(width<768?"Telegram":"MAX");
    await form.getByRole("checkbox").check();
    const request=page.waitForRequest(req=>req.url()==="https://forms.ci.invalid/short-lead"&&req.method()==="POST");
    mockSuccess=true;
    await form.locator("button[type=submit]").click();
    const payload=(await request).postDataJSON();
    assert.equal(payload.offerId,"product-neurotenderolog");
    assert.equal(payload.consent,true);
    assert.match(payload.task,width<768?/Telegram/:/MAX/);
    await main.getByText("Заявка отправлена",{exact:true}).waitFor();
    mockSuccess=false;
   });
   await record(width,"ai-practice-booking",page,async()=>{
    await page.clock.setFixedTime(new Date("2026-12-07T10:00:00+07:00"));
    try {
      await visit(page,"/services/ai-practice?utm_source=max");
      const main=page.locator("main.ai-practice");
      assert.equal(await main.locator("h1").count(),1);
      assert.match(await main.innerText(),/19 990 ₽/);
      assert.doesNotMatch(await main.innerText(),/Татьяна Матчина|14–22 декабря/);
      assert.match(await main.innerText(),/Открыта предварительная запись на следующий поток/);
      assert.equal(await main.locator(".ap-lessons li").count(),5);
      assert(await main.evaluate(el=>el.scrollWidth<=el.clientWidth+2),"course page horizontal overflow");
      // Regression: global heading and paragraph colors must not override dark course panels.
      const contrastEvidence = await main.evaluate(el => {
        const selectors = [
          ".ap-hero h1", ".ap-hero .ap-intro", ".ap-hero .ap-hero-note",
          "#ap-program", '[aria-labelledby="ap-program"] > div:first-child > p',
          "#ap-booking-title", ".ap-booking > div:first-child > p:not(.ap-price)",
          ".ap-booking > div:first-child > p.ap-note"
        ];
        return selectors.flatMap(selector => Array.from(el.querySelectorAll(selector), node => ({
          selector, text: node.textContent, color: getComputedStyle(node).color
        })));
      });
      assert(contrastEvidence.length >= 9, JSON.stringify(contrastEvidence));
      for (const item of contrastEvidence) assert.equal(item.color, "rgb(255, 255, 255)", JSON.stringify(item));
      assert.equal(await main.locator(".ap-price").evaluate(el=>getComputedStyle(el).color),"rgb(61, 220, 232)");
      assert.equal(await main.locator(".ap-form .ap-field input").first().evaluate(el=>getComputedStyle(el).color),"rgb(33, 33, 33)");
      assert.equal(await main.locator(".ap-hero").evaluate(el=>getComputedStyle(el,"::after").pointerEvents),"none");
      // Match the exact canonical blue titanium surface, not the cyan accent.
      const blueSurfaces = await main.evaluate(el => {
        const probe = document.createElement("div");
        probe.style.backgroundImage = "repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0px,rgba(255,255,255,.04) 1px,transparent 1px,transparent 2px),linear-gradient(115deg,#9CCBD1,#E0F8FA 30%,#A5D4DA 58%,#C6E9ED 80%,#9CCBD1)";
        el.appendChild(probe);
        const expected = getComputedStyle(probe).backgroundImage;
        probe.remove();
        return Array.from(el.querySelectorAll(".ap-items > div:nth-child(6), .ap-lessons li:nth-child(5)"), node => ({
          expected, actual: getComputedStyle(node).backgroundImage, base: getComputedStyle(node).backgroundColor, color: getComputedStyle(node).color
        }));
      });
      assert.equal(blueSurfaces.length, 2);
      for (const surface of blueSurfaces) {
        assert.equal(surface.actual, surface.expected, JSON.stringify(surface));
        assert.equal(surface.base, "rgb(198, 233, 237)", JSON.stringify(surface));
        assert.equal(surface.color, "rgb(33, 33, 33)", JSON.stringify(surface));
      }

      // Owner-approved winter composition: typography-mounted hats, decorative crystal and flat hero metrics.
      assert.equal(await main.locator(".ap-hatted").count(),2);
      assert.equal(await main.locator(".ap-crystal").count(),1);
      assert.equal(await main.locator(".ap-snow span").count(),28);
      assert.equal(await main.locator(".ap-snow").evaluate(el=>getComputedStyle(el).pointerEvents),"none");
      for (const hat of await main.locator(".ap-hatted").all()) {
        assert.match(await hat.evaluate(el=>getComputedStyle(el,"::before").backgroundImage),/data:image\/svg\+xml/);
        assert.equal(await hat.evaluate(el=>getComputedStyle(el,"::before").pointerEvents),"none");
      }
      assert.equal(await main.locator(".ap-facts > div:first-child b").evaluate(el=>getComputedStyle(el).color),"rgb(61, 220, 232)");
      assert.equal(await main.locator(".ap-facts > div:first-child").evaluate(el=>getComputedStyle(el).backgroundImage),"none");
      await page.screenshot({path:folder+"/ai-practice-full-"+width+".png",fullPage:true,animations:"disabled"});

      const hero=main.locator(".ap-hero a.bt-cta-primary");
      await assertCTA(hero);
      await screenshot(page,"ai-practice-hero",width);
      await hero.click();
      const form=main.locator("form.ap-form");
      await form.getByLabel("Фамилия, имя, отчество").fill("Тестовый участник");
      await form.getByLabel("Телефон").fill("+7 (999) 000-00-00");
      await form.getByLabel("Профессия или должность").fill("Тестовая профессия");
      await form.getByLabel("Какую задачу хотите решать с ИИ?").fill("Тестовая задача");
      await form.getByRole("checkbox").check();
      const submit=form.locator("button[type=submit]");
      await assertCTA(submit);
      mockSuccess=false;
      await submit.click();
      await form.getByRole("alert").waitFor();
      assert.equal(await main.getByText("Заявка на следующий поток принята").count(),0);
      await screenshot(page,"ai-practice-error",width);
      const request=page.waitForRequest(req=>req.url()==="https://forms.ci.invalid/short-lead"&&req.method()==="POST");
      mockSuccess=true;
      await submit.click();
      const payload=(await request).postDataJSON();
      assert.equal(payload.offerId,"expert-training");
      assert.equal(payload.format,"training");
      assert.equal(payload.phone,"+79990000000");
      assert.equal(payload.consent,true);
      assert.equal(payload.sourcePath,"/services/ai-practice");
      assert.match(payload.task,/NR-COURSE-NEXT/);
      assert.match(payload.task,/Интерес к следующему потоку/);
      assert.doesNotMatch(payload.task,/2026-12-14|14 декабря/);
      assert.match(payload.task,/Рекламный канал: MAX/);
      assert.match(payload.task,/Тестовая профессия/);
      assert.match(payload.task,/Тестовая задача/);
      assert.equal(payload.formName,"Обучение · предварительная запись на следующий поток");
      const confirmation = main.getByRole("heading", { name: "Заявка на следующий поток принята" });
      await confirmation.waitFor();
      await page.waitForFunction(() => {
        const heading = document.querySelector(".ap-confirmation h3");
        if (!heading || document.activeElement !== heading) return false;
        const rect = heading.getBoundingClientRect();
        return rect.top >= 85 && rect.bottom <= window.innerHeight;
      });
      assert.match(await main.locator(".ap-confirmation").innerText(),/ci-only/);
      await screenshot(page,"ai-practice-success",width);
      await page.clock.setFixedTime(new Date("2026-12-15T10:00:00+07:00"));
      await visit(page,"/services/ai-practice/");
      assert.equal(await main.locator("form.ap-form").count(),1);
      assert.equal(await main.locator("form.ap-form button[type=submit]").isEnabled(),true);
      assert.equal(await main.getByText("Набор завершён",{exact:true}).count(),0);
    } finally { mockSuccess=false; await page.clock.setFixedTime(new Date()); }
   });
   await record(width,"tender-viewer",page,async()=>{
    await visit(page,"/cases/neurotenderolog");await page.getByRole("button",{name:/Увеличить изображение:/}).first().click();
    const viewer=page.locator("dialog.bt-tender-viewer");await assertDialog(viewer,width);await closeInside(viewer,viewer.getByRole("button",{name:"Закрыть просмотр"}));
    await screenshot(page,"tender-viewer",width);await viewer.getByRole("button",{name:"Увеличить изображение в два раза"}).click();
    await screenshot(page,"tender-zoom",width);await page.keyboard.press("Escape");await viewer.waitFor({state:"hidden"});
   });
   await record(width,"blog-viewer",page,async()=>{
    let opener;
    for(const path of indexed.filter(p=>p.startsWith("/materials/blog/"))){await visit(page,path);const candidate=page.locator("[data-bt-gallery-trigger]").first();if(await candidate.count()){opener=candidate;break;}}
    assert(opener,"at least one published article has a gallery");await opener.click();
    const viewer=page.locator(".bt-photo-dialog");await assertDialog(viewer,width);await closeInside(viewer,viewer.getByRole("button",{name:"Закрыть"}));
    await screenshot(page,"blog-viewer",width);await page.keyboard.press("Escape");await viewer.waitFor({state:"hidden"});
   });
   if(width<1024)await record(width,"mobile-menu",page,async()=>{
    await visit(page,"/start");const toggle=page.getByRole("button",{name:"Открыть или закрыть меню"});await toggle.click();
    const drawer=page.locator("#mobile-navigation");await page.waitForFunction(()=>document.querySelector("#mobile-navigation")?.getAttribute("data-bt-menu-open")==="true");await drawer.waitFor({state:"visible"});assert.equal(await drawer.getAttribute("data-bt-menu-open"),"true");
    const active=drawer.getByRole("link",{name:"С чего начать"});assert.equal(await active.evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(33, 33, 33)");
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent("openCallbackModal",{detail:{variant:"callback"}})));
    assert.equal(await page.locator(".bt-callback-dialog").count(),0,"callback must not overlap menu");
    await screenshot(page,"menu",width);await page.keyboard.press("Escape");await page.waitForFunction(()=>document.querySelector("#mobile-navigation")?.getAttribute("data-bt-menu-open")==="false");assert.equal(await drawer.getAttribute("data-bt-menu-open"),"false");
   });
  }finally{await context.close();}
 }
}finally{await writeFile(folder+"/report.json",JSON.stringify({indexed: indexed.length,routes:routes.length,viewports:sizes,report,failures},null,2));await browser.close();}
assert.equal(failures.length,0,JSON.stringify(failures,null,2));
console.log("BT hidden-state checks: "+indexed.length+" generated sitemap URLs × "+sizes.length+" viewports; overlays, filters, licenses and mocked forms.");
