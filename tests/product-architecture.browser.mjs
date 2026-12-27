import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
const BASE=new URL(process.env.TEST_BASE_URL || "http://127.0.0.1:4173");
assert(["localhost","127.0.0.1"].includes(BASE.hostname));
const catalog=JSON.parse(await readFile(new URL("../src/data/commercialCatalog.json",import.meta.url),"utf8"));
assert.deepEqual(catalog.mini.map(x=>x.price),[35000,50000,25000,45000,40000,65000,65000,75000,45000,40000,60000,95000,145000,45000,95000]);
assert.deepEqual(catalog.licenses.map(x=>x.price),[990,1490,3990]);
assert.deepEqual(catalog.hermes.map(x=>x.price),[36000,126000,null]);
const folder="artifacts/site-pr/product-architecture";
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({headless:true});
const report=[];
const routes=["/","/services","/products","/services/neurotenderolog","/products/knowledge-management","/mini-agents","/ai-agents","/ai-agents/hermes","/ai-agents/custom","/services/automation","/expert","/pricing","/start","/faq","/services/digital-audit","/services/digital-tools-program","/about",...catalog.mini.map(x=>"/mini-agents/"+x.slug)];
const digits=s=>s.replace(/[^0-9]/g,"");
// Element-only evidence excludes fixed site chrome; full-page screenshots above retain it.
const blockStyle="header, button.fixed, [data-floating-home] { visibility: hidden !important; }";
try {
  for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
    const context=await browser.newContext({viewport,isMobile:viewport.width<600,hasTouch:viewport.width<600,deviceScaleFactor:1,reducedMotion:"reduce",serviceWorkers:"block"});
    await context.addInitScript(()=>{localStorage.setItem("cookie_consent",JSON.stringify({version:"v3",savedAt:new Date().toISOString(),consent:{necessary:true,analytics:false}}));localStorage.setItem("self-start-popup-suppressed-until-v1",String(Date.now()+86400000));});
    await context.route("**/*",route=>{const req=route.request();const url=new URL(req.url());return (url.origin===BASE.origin||["fonts.googleapis.com","fonts.gstatic.com"].includes(url.hostname))&&["GET","HEAD"].includes(req.method())?route.continue():route.abort("blockedbyclient");});
    const page=await context.newPage();const errors=[];let fontEvidence;page.on("pageerror",e=>errors.push(e.message));
    for(const path of routes){
      try {
        const response=await page.goto(new URL(path,BASE).href,{waitUntil:"domcontentloaded"});
        assert(response?.ok(),"HTTP "+path);
        await page.locator("[data-static-content]").waitFor({state:"detached",timeout:20000});
        await page.locator("main h1").first().waitFor({state:"visible",timeout:20000});
        await page.evaluate(()=>document.fonts.ready);
        if(["/start","/services/automation","/faq"].includes(path)){
          const faq=page.locator(".bt-faq").first();
          await faq.waitFor({state:"visible"});
          const trigger=faq.locator(".bt-faq-trigger").first();
          const style=await faq.evaluate(el=>{const h=el.querySelector(".bt-faq-heading"),t=el.querySelector(".bt-faq-trigger"),i=el.querySelector(".bt-faq-item"),l=el.querySelector(".bt-faq-layout");return {heading:getComputedStyle(h).fontSize,question:getComputedStyle(t).fontSize,radius:getComputedStyle(i).borderRadius,border:getComputedStyle(i).borderBottomWidth,columns:getComputedStyle(l).gridTemplateColumns.split(" ").length};});
          assert.equal(style.heading,viewport.width>=768?"28px":"24px","FAQ heading "+path);
          assert.equal(style.question,"16px","FAQ question "+path);
          assert.equal(style.radius,"0px");assert.equal(style.border,"1px");assert.equal(style.columns,viewport.width>=768?2:1);
          await trigger.click();assert.equal(await trigger.getAttribute("data-state"),"open");await trigger.click();assert.equal(await trigger.getAttribute("data-state"),"closed");
          await page.evaluate(()=>window.scrollTo({top:0,left:0,behavior:"instant"}));
          await page.waitForFunction(()=>window.scrollY===0);
        }
        {
          const type=await page.evaluate(()=>{const root=document.querySelector(".bt-site,#start-brand-page,#home-black-titanium");return root?[...root.querySelectorAll("h1,h2,h3")].filter(e=>e.getClientRects().length>0).map(e=>({tag:e.tagName,text:e.textContent.slice(0,100),size:parseFloat(getComputedStyle(e).fontSize),contact:!!e.closest("#contact")&&e.classList.contains("section-title")})):[];});
          const desktop=viewport.width>=768;const expected={H1:desktop?36:28,H2:desktop?28:24,H3:desktop?22:20};
          for(const h of type)assert.equal(h.size,h.contact?(desktop?26:22):expected[h.tag],"Unified heading "+path+" "+JSON.stringify(h));
        }
        if(path!=="/"){
          await page.locator(".breadcrumb-nav").first().waitFor({state:"visible",timeout:20000});
          const nav=await page.evaluate(()=>{const h=document.querySelector("[data-site-header]"),b=document.querySelector(".breadcrumb-nav");return {count:document.querySelectorAll(".breadcrumb-nav").length,headerBottom:h?.getBoundingClientRect().bottom,breadcrumbTop:b?.getBoundingClientRect().top,current:b?.querySelectorAll("[aria-current=page]").length};});
          assert.equal(nav.count,1,"One shared breadcrumb "+path);
          assert.equal(nav.current,1,"One current page "+path);
          assert(nav.breadcrumbTop>=nav.headerBottom-1&&nav.breadcrumbTop<=nav.headerBottom+2,"Breadcrumb immediately below header "+JSON.stringify(nav));
        }

        // Trigger existing on-scroll animations and lazy assets before recording a full page.
        await page.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,65));}window.scrollTo(0,0);await new Promise(r=>setTimeout(r,300));});
        if(path==="/"){
          // Deferred stylesheet is initially media=print. Wait for actual font-face registration.
          await page.waitForFunction(()=>["Golos Text","Raleway","Iriska"].every(name=>[...document.fonts].some(f=>f.family.replace(/["']/g,"")===name)),null,{timeout:15000}).catch(()=>{});
          fontEvidence=await page.evaluate(async()=>{
            const faces=[];
            for(const name of ["Golos Text","Raleway","Iriska"]){
              try{const loaded=await document.fonts.load(`600 18px "${name}"`,"НейроРешения");faces.push({name,loaded:loaded.some(f=>f.status==="loaded"),count:loaded.length});}
              catch(e){faces.push({name,loaded:false,error:String(e)});}
            }
            const imgs=[...document.querySelectorAll("header img,main img")].filter(x=>/Александра Моисеева|Нейрорешения/i.test(x.alt));
            await Promise.all(imgs.map(x=>x.decode().catch(()=>{})));
            return {faces,images:imgs.map(x=>({alt:x.alt,loaded:x.complete&&x.naturalWidth>0,width:x.naturalWidth})),fontStyles:[...document.querySelectorAll('link[rel="stylesheet"]')].filter(x=>x.href.includes("fonts.googleapis.com")).map(x=>({media:x.media,loaded:!!x.sheet}))};
          });
          report.push({width:viewport.width,path:"brand-assets",status:fontEvidence.faces.every(f=>f.loaded)&&fontEvidence.images.length>0&&fontEvidence.images.every(x=>x.loaded)?"pass":"fail",evidence:fontEvidence});
        }
        if(path==="/"){
          const hero=page.locator("#brand-hero");
          const signature=hero.locator("[data-brand-signature]");
          await signature.waitFor({state:"visible"});
          assert.equal((await signature.innerText()).trim(),"Моисеева");
          const evidence=await hero.evaluate(async el=>{
            const sig=el.querySelector("[data-brand-signature]");
            const title=el.querySelector("h1");
            const panel=el.querySelector("[data-brand-panel]");
            const accent=title.querySelector(".bt-hero-accent");
            const loaded=await document.fonts.load('400 24px "Iriska"',"автоматизация бизнеса");
            const accentStyle=getComputedStyle(accent);
            const signatureStyle=getComputedStyle(sig);
            const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number);
            const lum=v=>rgb(v).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
            const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
            const bg=getComputedStyle(panel).backgroundColor;
            const text=[...el.querySelectorAll("h1,p,[data-brand-signature]")].map(n=>({text:n.textContent.trim().slice(0,60),color:getComputedStyle(n).color,ratio:ratio(getComputedStyle(n).color,bg)}));
            const ctas=[...el.querySelectorAll("button,a")].map(n=>{const style=getComputedStyle(n);const transparent=style.backgroundColor==="rgba(0, 0, 0, 0)";return {text:n.textContent.trim(),color:style.color,background:transparent?bg:style.backgroundColor,transparent,ratio:ratio(style.color,transparent?bg:style.backgroundColor)}});
            const bounds=panel.getBoundingClientRect();
            const fit=[...el.querySelectorAll("h1,p,[data-brand-signature],button,a")].every(n=>{const r=n.getBoundingClientRect();return r.left>=bounds.left-1&&r.right<=bounds.right+1&&n.scrollWidth<=n.clientWidth+1;});
            return {font:signatureStyle.fontFamily,signatureStyle:signatureStyle.fontStyle,accentFont:accentStyle.fontFamily,accentWeight:accentStyle.fontWeight,accentColor:accentStyle.color,accentRatio:ratio(accentStyle.color,bg),titleFont:getComputedStyle(title).fontFamily,titleFit:title.scrollWidth<=title.clientWidth+1,background:bg,nameFont:getComputedStyle(el.querySelector("[data-brand-name]")).fontFamily,signatureColor:getComputedStyle(sig).color,loaded:loaded.some(f=>f.status==="loaded"),text,ctas,fit};
          });
          assert(evidence.font.includes("Georgia")&&evidence.signatureStyle==="italic","Georgia signature style "+JSON.stringify(evidence));
          assert(evidence.accentFont.includes("Iriska")&&evidence.loaded&&evidence.accentWeight==="400"&&evidence.accentColor==="rgb(61, 220, 232)"&&evidence.accentRatio>=7,"Iriska cyan hero accent "+JSON.stringify(evidence));
          assert(evidence.titleFont.includes("Golos Text"),"Hero title font");
          assert(evidence.titleFit,"Hero title must fit "+JSON.stringify(evidence));
          assert.equal(evidence.background,"rgb(33, 33, 33)","Black Titanium graphite hero");
          assert.equal(evidence.signatureColor,"rgb(255, 255, 255)","White Georgia signature");
          assert(evidence.nameFont.includes("Golos Text"),"Name font");
          assert.equal(await page.locator("header img[alt=\"Нейрорешения\"]").first().getAttribute("src")!==null,true);
          // Black Titanium supersedes the historical low-contrast cyan hero exception.
          assert(evidence.text.every(x=>["rgb(255, 255, 255)","rgb(242, 242, 242)"].includes(x.color)&&x.ratio>=7),"Graphite hero text contrast "+JSON.stringify(evidence));
          const [primary, secondary, textAction] = evidence.ctas;
          assert.equal(evidence.ctas.length,3);
          assert(primary.background==="rgb(33, 33, 33)"&&primary.color==="rgb(255, 255, 255)"&&primary.ratio>=7,"Gloss hero CTA contrast "+JSON.stringify(primary));
          assert(secondary.background==="rgb(217, 217, 217)"&&secondary.color==="rgb(33, 33, 33)"&&secondary.ratio>=7,"Steel hero CTA contrast "+JSON.stringify(secondary));
          assert(textAction.transparent&&textAction.color==="rgb(255, 255, 255)"&&textAction.ratio>=7,"Hero text CTA contrast "+JSON.stringify(textAction));
          const heroCircles=await hero.locator(".bt-cta-primary > span:last-child, .bt-cta-secondary > span:last-child").evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).backgroundColor));
          assert.deepEqual(heroCircles,["rgb(61, 220, 232)","rgb(33, 33, 33)"],"Hero capsule arrow circle colors");
          assert(evidence.fit,"Hero text or CTA overflow "+JSON.stringify(evidence));
          assert.equal(await hero.getByRole("link",{name:"Выбрать решение",exact:true}).getAttribute("href"),"/services");
          await hero.getByRole("button",{name:"Узнать свою задачу",exact:true}).waitFor();
          await hero.getByRole("button",{name:"Обсудить задачу",exact:true}).waitFor();
          await hero.screenshot({path:folder+"/"+viewport.width+"-brand-hero.png",animations:"disabled"});
          await page.screenshot({path:folder+"/"+viewport.width+"-first-screen.png",animations:"disabled"});
          report.push({width:viewport.width,path:"brand-hero",status:"pass",evidence});
        }
        await page.screenshot({path:folder+"/"+viewport.width+"-"+(path==="/"?"home":path.slice(1).replaceAll("/","-"))+".png",fullPage:true,animations:"disabled"});
        if(viewport.width===1440 && ["/","/start","/services","/expert"].includes(path)){
          const compact=await page.evaluate(()=>({h1:parseFloat(getComputedStyle(document.querySelector("main h1")).fontSize),blocks:Object.fromEntries(["brand-hero","home-metrics","commercial-directions","home-start"].map(id=>[id,Math.round(document.getElementById(id)?.getBoundingClientRect().height||0)]))}));
          assert(compact.h1<=36,"Compact H1 "+path+" "+JSON.stringify(compact));
          if(path==="/"){for(const id of ["brand-hero","home-metrics","commercial-directions","home-start"])assert(compact.blocks[id]>0&&compact.blocks[id]<=820,"Compact section "+id+" "+JSON.stringify(compact));}
          report.push({width:viewport.width,path:path+" compact dimensions",status:"pass",evidence:compact});
        }
        const geometry=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));
        assert(geometry.width<=geometry.viewport+3,"overflow "+JSON.stringify(geometry));
        await page.waitForFunction(()=>document.querySelectorAll('link[rel="canonical"]').length===1,{},{timeout:10000});
        const canonical=await page.locator('link[rel="canonical"]').getAttribute("href");
        assert.equal(new URL(canonical).pathname.replace(/\/$/,""),path.replace(/\/$/,""),"canonical path "+path);
        assert.equal(await page.locator("main h1").count(),1);
        assert.equal(await page.locator("body").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(255, 255, 255)","White page canvas");
        if(path==="/"){assert.equal(await page.locator("#industry-questions").count(),1);assert.equal(await page.locator("#commercial-directions .nr-dir").count(),4);
          const typography=await page.locator(".nr-home-commerce").evaluate(async el=>{
            const accents=[...el.querySelectorAll("h2 em")];
            const headings=[...el.querySelectorAll("h2,h3")];
            const text=[...el.querySelectorAll(".nr-dir p,.nr-mini-card p:not(.nr-eyebrow)")];
            const faces=await Promise.all([document.fonts.load('400 30px "Iriska"',"360 автоматизация бизнеса"),document.fonts.load('600 22px "Golos Text"',"Решения для бизнеса"),document.fonts.load('400 16px "Raleway"',"Выберите решение")]);
            return {accents:accents.map(n=>({text:n.textContent,font:getComputedStyle(n).fontFamily,weight:getComputedStyle(n).fontWeight,style:getComputedStyle(n).fontStyle,color:getComputedStyle(n).color})),headings:headings.map(n=>({tag:n.tagName,text:n.textContent,font:getComputedStyle(n).fontFamily,weight:getComputedStyle(n).fontWeight,wrap:getComputedStyle(n).overflowWrap,fit:n.scrollWidth<=n.clientWidth+1})),text:text.map(n=>({font:getComputedStyle(n).fontFamily,weight:getComputedStyle(n).fontWeight})),fonts:faces.map(f=>f.some(x=>x.status==="loaded"))};
          });
          assert.equal(await page.locator(".nr-home-commerce .nr-section-head").evaluateAll(ns=>ns.every(n=>getComputedStyle(n).backgroundColor==="rgba(0, 0, 0, 0)")),true,"Light editorial section headers");
          assert(typography.accents.length===2&&typography.accents.every(x=>x.font.includes("Georgia")&&x.weight==="400"&&x.style==="italic"&&x.color==="rgb(33, 33, 33)"),"Georgia editorial accents "+JSON.stringify(typography));
          assert(typography.headings.every(x=>x.font.includes("Golos Text")&&x.weight===(x.tag==="H2"?"700":"600")&&x.wrap==="normal"&&x.fit),"Home heading typography "+JSON.stringify(typography));
          assert(typography.text.every(x=>x.font.includes("Raleway")&&x.weight==="400")&&typography.fonts.every(Boolean),"Home body and loaded Cyrillic fonts "+JSON.stringify(typography));
          const homePalette=await page.evaluate(()=>{
            const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number);
            const lum=v=>v.map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
            const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
            const bg=n=>getComputedStyle(n).backgroundColor;
            // Measure the worst declared opaque gradient stop, including translucent steel overlays.
            const surface=n=>{
              const s=getComputedStyle(n),image=s.backgroundImage;
              const stops=[...image.matchAll(/rgba?\(([^)]+)\)/g)].map(m=>m[1].match(/[\d.]+/g).map(Number));
              const opaque=stops.filter(a=>a.length===3||a[3]===1).map(a=>a.slice(0,3));
              const base=[rgb(s.backgroundColor),...opaque];
              const overlays=stops.filter(a=>a.length===4&&a[3]>0&&a[3]<1);
              const candidates=[...base,...base.flatMap(b=>overlays.map(a=>b.map((c,i)=>c*(1-a[3])+a[i]*a[3])))];
              return {background:s.backgroundColor,image,minimum:fg=>Math.min(...candidates.map(b=>ratio(rgb(fg),b)))};
            };
            const card=n=>{const s=surface(n);return {href:n.getAttribute("href"),background:s.background,image:s.image,text:[...n.querySelectorAll("h3,p,strong,small")].map(t=>s.minimum(getComputedStyle(t).color)),title:s.minimum(getComputedStyle(n.querySelector("h3")).color)};};
            const directions=[...document.querySelectorAll("#commercial-directions .nr-dir")].map(card);
            const minis=[...document.querySelectorAll(".nr-home-commerce .nr-mini-card")].map(card);
            const brandNumbers=[...document.querySelectorAll("#home-cases .brand-large-number")].map(n=>({color:getComputedStyle(n).color,font:getComputedStyle(n).fontFamily,ratio:surface(n.closest("a")).minimum(getComputedStyle(n).color)}));
            const stats=document.querySelector("#home-metrics");
            const big=stats.querySelector('[class~="md:col-span-5"]>.font-iriska');
            const ordinary=[...stats.querySelectorAll('[class~="md:col-span-7"]>div:not(:last-child) .font-iriska')];
            return {hero:bg(document.querySelector("#brand-hero [data-brand-panel]")),directions,minis,brandNumbers,stats:{bg:bg(stats),font:getComputedStyle(big).fontFamily,color:getComputedStyle(big).color,ratio:surface(stats).minimum(getComputedStyle(big).color),ordinary:ordinary.map(n=>{const v=n.querySelector(".brand-large-number");const style=getComputedStyle(v);const stops=[...style.backgroundImage.matchAll(/rgb\(([^)]+)\)/g)].map(m=>m[1].match(/[\d.]+/g).map(Number));return {font:style.fontFamily,color:style.color,image:style.backgroundImage,ratio:Math.min(surface(stats).minimum(style.color),...stops.map(stop=>ratio(stop,rgb(bg(stats)))))}})},cases:[...document.querySelectorAll("#home-cases a.rounded-2xl")].map(card),process:bg(document.querySelector("#home-process .rounded-\\[32px\\]")),reviews:bg(document.querySelector("#home-testimonials"))};
          });
          assert.equal(homePalette.hero,"rgb(33, 33, 33)","Graphite hero");
          assert.deepEqual(homePalette.minis.map(x=>x.background),["rgb(255, 255, 255)","rgb(198, 233, 237)","rgb(52, 57, 59)","rgb(217, 217, 217)"],"Premium mini-agent materials");
          assert(homePalette.minis[1].image.includes("linear-gradient")&&homePalette.minis[2].image.includes("linear-gradient")&&homePalette.minis[3].image.includes("repeating-linear-gradient"),"Premium material textures");
          assert.equal(await page.locator("#industry-questions .bt-industry-row").count(),6);
          if(viewport.width>=1024){const geometry=await page.locator("#commercial-directions").evaluate(el=>{const cards=[...el.querySelectorAll(".nr-dir")].map(n=>{const r=n.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};});return {height:el.getBoundingClientRect().height,cards};});const [a,b,c,d]=geometry.cards;assert(geometry.height<=650,"One-screen directions "+JSON.stringify(geometry));assert(Math.abs(a.top-b.top)<3&&Math.abs(a.bottom-c.bottom)<3&&c.top>b.top&&Math.abs(b.left-c.left)<3&&d.top>=a.bottom,"Asymmetric grid "+JSON.stringify(geometry));}
          assert.deepEqual(homePalette.directions.map(x=>x.href),["/services/automation","/products","/ai-agents","/expert"],"Homepage visual and reading order");
          assert.deepEqual(homePalette.directions.map(x=>x.background),["rgb(33, 33, 33)","rgb(52, 57, 59)","rgb(255, 255, 255)","rgb(217, 217, 217)"],"Black Titanium direction fallback palette");
          assert(homePalette.directions[0].image.includes("rgb(67, 67, 67)")&&homePalette.directions[1].image.includes("rgb(80, 86, 89)")&&homePalette.directions[2].image==="none"&&homePalette.directions[3].image.includes("repeating-linear-gradient"),"Gloss, titanium, white, steel materials "+JSON.stringify(homePalette));
          assert(homePalette.directions.every(x=>x.title>=7&&x.text.every(r=>r>=4.5))&&homePalette.minis.every(x=>x.title>=7&&x.text.every(r=>r>=4.5)),"Home commercial contrast "+JSON.stringify(homePalette));
          assert.deepEqual(homePalette.cases.map(x=>x.background),["rgb(33, 33, 33)","rgb(217, 217, 217)","rgb(255, 255, 255)"],"Homepage case palette");
          assert(homePalette.cases[0].image.includes("rgb(67, 67, 67)")&&homePalette.cases[1].image.includes("repeating-linear-gradient")&&homePalette.cases[2].image==="none","Case materials");
          assert(homePalette.cases.every(x=>x.title>=7&&x.text.every(r=>r>=4.5)),"Case text contrast");
          assert.deepEqual(homePalette.brandNumbers.map(x=>x.color),["rgb(255, 255, 255)","rgb(33, 33, 33)","rgb(33, 33, 33)"],"Case numbers palette");
          assert(homePalette.brandNumbers.every(x=>x.font.includes("Golos Text")&&x.ratio>=7),"Case number font and contrast");
          assert(homePalette.stats.bg==="rgb(33, 33, 33)"&&homePalette.stats.font.includes("Iriska")&&homePalette.stats.color==="rgb(61, 220, 232)"&&homePalette.stats.ratio>=7&&homePalette.stats.ordinary.length===7&&homePalette.stats.ordinary.every(x=>x.font.includes("Georgia")&&x.color==="rgb(217, 217, 217)"&&x.image.includes("linear-gradient")&&x.ratio>=7),"Statistics font roles and contrast");
          assert.equal(homePalette.process,"rgb(33, 33, 33)");
          const refinements=await page.evaluate(()=>{
            const price=document.querySelector("#home-start .bt-start-price .brand-large-number");
            const title=document.querySelector("#home-start h2 .font-iriska");
            const steps=[...document.querySelectorAll("#home-process .bt-process-step")];
            const arrow=document.querySelector("#home-start .bt-start-card button>span:last-child");
            const accent=document.querySelector("#home-process .bt-process-accent");
            const sample=n=>{const s=getComputedStyle(n);return {font:s.fontFamily,style:s.fontStyle,color:s.color,background:s.backgroundColor}};
            return {price:sample(price),title:sample(title),arrow:sample(arrow),accent:sample(accent),processTitle:sample(accent.closest("h2")),steps:steps.map(n=>n.querySelector(".bt-process-label").textContent),form:getComputedStyle(document.querySelector("#contact")).backgroundImage};
          });
          assert(refinements.price.font.includes("Georgia")&&refinements.price.style==="italic"&&refinements.price.color==="rgb(33, 33, 33)","Graphite editorial consultation price");
          assert(refinements.title.font.includes("Georgia")&&refinements.title.style==="italic"&&refinements.title.color==="rgb(33, 33, 33)","Graphite editorial consultation title");
          assert.equal(refinements.arrow.background,"rgb(61, 220, 232)","Brand cyan capsule arrow on the consultation card");
          assert.deepEqual(refinements.steps,["Смотрим, как устроена работа","Находим, где теряется время","Считаем, что даст изменение","Внедряем и проверяем результат"],"Four actions in order");
          assert.equal(refinements.processTitle.color,"rgb(255, 255, 255)","White process heading");
          assert(refinements.accent.font.includes("Georgia")&&refinements.accent.style==="italic"&&refinements.accent.color==="rgb(255, 255, 255)","White editorial process title");
          assert(refinements.form.includes("linear-gradient"),"Preserve dark contact surface");
          for(const id of ["home-metrics","home-start","home-process","contact"]){await page.locator("#"+id).screenshot({path:folder+"/"+viewport.width+"-block-"+id+".png",style:blockStyle});}

          assert.equal(homePalette.reviews,"rgb(255, 255, 255)");
          const marquees=page.locator("#home-black-titanium .marquee-content");
          assert.equal(await marquees.count(),3,"Three original marquees");
          assert(await marquees.evaluateAll(ns=>ns.every(n=>getComputedStyle(n).animationName==="none")),"Reduced motion");
          await page.emulateMedia({reducedMotion:"no-preference"});
          assert(await marquees.evaluateAll(ns=>ns.every(n=>getComputedStyle(n).animationName!=="none"&&parseFloat(getComputedStyle(n).animationDuration)>0)),"Original running marquee animations");
          await page.emulateMedia({reducedMotion:"reduce"});
          report.push({width:viewport.width,path:"homepage-palette",status:"pass",evidence:homePalette});
          report.push({width:viewport.width,path:"homepage-typography",status:"pass",evidence:typography});await page.locator("#commercial-directions").screenshot({path:folder+"/"+viewport.width+"-block-home-directions.png",style:blockStyle});await page.locator("#commercial-directions + section").screenshot({path:folder+"/"+viewport.width+"-block-home-mini.png",style:blockStyle});}
        if(path==="/ai-agents"){const formats=page.locator(".nr-agent-formats > a");assert.deepEqual(await formats.evaluateAll(nodes=>nodes.map(x=>x.getAttribute("href"))),["/mini-agents","/ai-agents/hermes","/ai-agents/custom"]);assert.equal(await formats.count(),3);assert.equal(await page.getByRole("heading",{name:"ИИ-агенты для бизнеса",exact:true}).count(),1);await page.locator(".nr-agent-formats").screenshot({path:folder+"/"+viewport.width+"-agent-formats.png",style:blockStyle});}
        if(path==="/start"){
          const startVisual=await page.evaluate(()=>{const paid=document.querySelector(".bt-start-paid");const form=document.querySelector("#contact form");const copy=document.querySelector("#contact .grid:has(>form)>div:first-child");return {steel:getComputedStyle(paid).backgroundImage,formOpacity:getComputedStyle(form).opacity,copyOpacity:getComputedStyle(copy).opacity,price:paid.querySelector(".bt-start-price").textContent};});
          assert(startVisual.steel.includes("repeating-linear-gradient")&&startVisual.steel.includes("linear-gradient"),"Start brushed steel material "+JSON.stringify(startVisual));
          assert.equal(startVisual.formOpacity,"1","Start contact form visible");assert.equal(startVisual.copyOpacity,"1","Start contact copy visible");assert.equal(startVisual.price,"8 000 ₽");
          await page.locator(".bt-start-paid").screenshot({path:folder+"/"+viewport.width+"-block-start-paid.png",style:blockStyle});await page.locator("#contact").screenshot({path:folder+"/"+viewport.width+"-block-start-contact.png",style:blockStyle});
        }
        if(path!=="/"&&path!=="/start"&&path!=="/services/digital-tools-program"){
          const scope=page.locator("[data-bt-template]");assert.equal(await scope.count(),1,"Scoped Black Titanium template: "+path);
          assert.equal(await scope.evaluate(el=>getComputedStyle(el).getPropertyValue("--bt-cyan").trim().toLowerCase()),"#3ddce8","Shared design tokens");
          const contact=page.locator("#contact form");if(await contact.count()){assert.equal(await contact.evaluate(el=>getComputedStyle(el).opacity),"1","Visible contact "+path);}
        }
        if(path==="/services"){
          const visual=await page.evaluate(()=>({steel:getComputedStyle(document.querySelector(".bt-sol-expert")).backgroundImage,font:getComputedStyle(document.querySelector(".bt-solutions h1 em")).fontFamily,accent:getComputedStyle(document.querySelector(".bt-solutions h1 em")).color}));
          assert(visual.steel.includes("repeating-linear-gradient"),"Solutions steel");assert(visual.font.includes("Georgia")&&visual.accent==="rgb(33, 33, 33)","Solutions editorial typography "+JSON.stringify(visual));
          assert.deepEqual(await page.locator(".bt-sol-card").evaluateAll(ns=>ns.map(n=>n.getAttribute("href"))),["/products","/ai-agents","/services/automation","/expert"]);
        }
        if(path==="/expert"){assert.equal(await page.locator("#onsite h2").innerText(),"Экспертная консультация по цифровому развитию бизнеса");assert.match(await page.locator("#onsite").innerText(),/8\s*000\s*₽/);assert.equal(await page.locator("#dpo").count(),1);}
        if(path==="/about"){const block=page.locator("#company-directions");assert.equal(await block.locator("ul a").count(),4);assert(!/сопровождение цифрового внедрения|стратегия цифрового развития/i.test(await block.innerText()));const contrast=await block.evaluate(el=>{const lum=c=>c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);const bg=lum(getComputedStyle(el).backgroundColor);return [...el.querySelectorAll("p, h2, ul a")].map(n=>{const fg=lum(getComputedStyle(n).color);return {text:n.textContent.slice(0,70),ratio:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)};});});assert(contrast.every(x=>x.ratio>=7),"About commercial block contrast "+JSON.stringify(contrast));await block.screenshot({path:folder+"/"+viewport.width+"-block-about-directions.png",style:blockStyle});}
        if(path==="/mini-agents"){
          assert.equal(await page.locator("#catalog .nr-mini-card").count(),15);
          for(const item of catalog.mini){const card=page.locator('#catalog a[href="/mini-agents/'+item.slug+'"]');assert.equal(await card.count(),1);assert(digits(await card.locator(".nr-card-bottom").innerText()).includes(String(item.price)));}
          await page.locator(".nr-filters button").filter({hasText:catalog.mini[0].group}).click();assert.equal(await page.locator("#catalog .nr-mini-card").count(),catalog.mini.filter(x=>x.group===catalog.mini[0].group).length);
          await page.getByRole("button",{name:"Все",exact:true}).click();assert.equal(await page.locator("#catalog .nr-mini-card").count(),15);
        }
        const item=catalog.mini.find(x=>path==="/mini-agents/"+x.slug);
        if(item){assert(digits(await page.locator(".nr-hero .nr-price").innerText()).includes(String(item.price)));
          if(item.license==="standard"){for(const license of catalog.licenses){await page.locator('input[name="license"][value="'+license.id+'"]').check();assert.equal(await page.locator("[data-year-total]").getAttribute("data-year-total"),String(item.price+12*license.price));}
            const link=page.locator("main a.nr-cta").first();assert((await link.getAttribute("href")).includes("license=managed"));
          }else assert.equal(await page.locator("[data-year-total]").count(),0);
        }
        report.push({width:viewport.width,path,status:"pass"});
      }catch(e){report.push({width:viewport.width,path,status:"fail",message:String(e)});}
    }
    // The compact navigation must preserve every approved destination on desktop and mobile.
    try {
      await page.goto(new URL("/",BASE).href,{waitUntil:"domcontentloaded"});
      await page.locator("main h1").first().waitFor({state:"visible"});
      const desktop=viewport.width>=1024;
      const nav=page.getByRole("navigation",{name:desktop?"Основное меню":"Мобильное меню",exact:true});
      if(!desktop){
        const toggle=page.getByRole("button",{name:"Открыть или закрыть меню"});
        await toggle.click();
        await page.waitForFunction(()=>document.querySelector('[aria-controls="mobile-navigation"]')?.getAttribute("aria-expanded")==="true");
        await nav.waitFor({state:"visible"});
        await nav.getByRole("link",{name:"С чего начать",exact:true}).waitFor({state:"visible"});
      }
      await nav.getByRole("link",{name:"С чего начать",exact:true}).waitFor({state:"visible"});
      const topLabels=await nav.locator(":scope > div > a, :scope > div > button, :scope > a").allTextContents();
      assert.deepEqual(topLabels.map(x=>x.trim()),["С чего начать","Продукты и автоматизация","Экспертная работа","Кейсы","Об Александре"]);
      for(const [label,expected] of [
        ["Продукты и автоматизация",["/services/neurotenderolog","/products/knowledge-management","/ai-agents","/services/automation","/services/automation#adaptation"]],
        ["Экспертная работа",["/expert#onsite","/services/digital-audit","/services/digital-tools-program","/expert#dpo"]]
      ]){
        const trigger=nav.getByRole(desktop?"link":"button",{name:label,exact:true});
        if(desktop) await trigger.hover(); else await trigger.click();
        const group=trigger.locator("..");
        for(const href of expected) await group.locator('a[href="'+href+'"]').last().waitFor({state:"visible"});
        const links=await group.locator("div a").evaluateAll(nodes=>nodes.map(x=>x.getAttribute("href")));
        assert.deepEqual(links,expected);
        if(!desktop) assert.equal(await trigger.getAttribute("aria-expanded"),"true");
        const dims=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));
        assert(dims.width<=dims.viewport+3,"navigation overflow");
        await page.screenshot({path:folder+"/"+viewport.width+"-menu-"+(label==="Продукты и автоматизация"?"solutions":"expert")+".png",animations:"disabled"});
      }
      await nav.getByRole("link",{name:"Корпоративное обучение",exact:true}).click();
      await page.waitForURL(url=>url.pathname.replace(/\/$/,"")==="/services/digital-tools-program");
      if(!desktop){
        await page.waitForFunction(()=>document.querySelector('[aria-controls="mobile-navigation"]')?.getAttribute("aria-expanded")==="false");
        assert.equal(await page.getByRole("button",{name:"Открыть или закрыть меню"}).getAttribute("aria-expanded"),"false");
        await page.getByRole("button",{name:"Открыть или закрыть меню"}).click();
        await page.waitForFunction(()=>document.querySelector('[aria-controls="mobile-navigation"]')?.getAttribute("aria-expanded")==="true");
        await nav.waitFor({state:"visible"});
      }
      await page.getByRole("button",{name:"Обсудить задачу",exact:true}).first().waitFor({state:"visible"});
      if(!desktop) await page.getByRole("button",{name:"Открыть или закрыть меню"}).click();
      report.push({width:viewport.width,path:"compact navigation and approved destinations",status:"pass"});
    }catch(e){report.push({width:viewport.width,path:"compact navigation and approved destinations",status:"fail",message:String(e)});await page.screenshot({path:folder+"/"+viewport.width+"-menu-failure.png"}).catch(()=>{});}
    let stage="open product";let payload;
    try{
      await page.goto(new URL("/mini-agents/"+catalog.mini[0].slug,BASE).href);
      await page.locator('input[name="license"][value="plus"]').check();
      stage="select license and navigate";await page.locator("main a.nr-cta").first().click();
      await page.waitForURL(/offer=mini-01/);
      await page.locator("#contact form").waitFor();
      stage="wait for selected context";await page.waitForFunction(()=>JSON.parse(sessionStorage.getItem("aleksamois.contactIntent")||"null")?.licensePlan==="plus",null,{timeout:10000});
      await page.locator('[data-commercial-intent="mini-01"]').waitFor();
      const intent=await page.evaluate(()=>JSON.parse(sessionStorage.getItem("aleksamois.contactIntent")));
      assert.equal(intent.offerId,"mini-01");assert.equal(intent.sourcePath,"/mini-agents/"+catalog.mini[0].slug);
      stage="register mocked server";
      await context.route("https://forms.ci.invalid/short-lead",async route=>{
        const headers={"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"};
        if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers});
        payload=route.request().postDataJSON();
        return route.fulfill({status:200,headers,contentType:"application/json",body:JSON.stringify({ok:true,recordId:"ci-test-only"})});
      });
      const form=page.locator("#contact form");
      await form.locator("#name").fill("CI Test");
      await form.locator("#phone").fill("+7 (999) 000-00-00");
      await form.locator("#comment").fill("Синтетическая проверка заявки, без отправки в CRM");
      stage="confirm form inputs";assert.equal(await form.locator("#phone").inputValue(),"+7 (999) 000-00-00");
      await form.locator("#consent").scrollIntoViewIfNeeded();await form.locator("#consent").click();assert.equal(await form.locator("#consent").getAttribute("aria-checked"),"true");
      const submit=form.locator('button[type="submit"]');await submit.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
      stage="submit and receive mocked response";const received=page.waitForResponse(r=>r.url()==="https://forms.ci.invalid/short-lead"&&r.request().method()==="POST",{timeout:10000});await submit.click();await received;
      stage="verify confirmation";await page.waitForFunction(()=>document.querySelector("#contact")?.textContent.includes("Спасибо"),null,{timeout:10000});
      assert.equal(payload?.offerId,"mini-01");assert.equal(payload?.licensePlan,"plus");assert.equal(payload?.format,"connect");assert.equal(payload?.sourcePath,"/mini-agents/"+catalog.mini[0].slug);
      assert(payload.task.includes("mini-01"));
      // A successful submit clears the intent and shows confirmation. A same-document navigation to the identical hash URL is not a fresh visit.
      stage="restore context from URL";assert.equal(await page.evaluate(()=>sessionStorage.getItem("aleksamois.contactIntent")),null);
      await page.goto(new URL("/mini-agents/"+catalog.mini[0].slug,BASE).href);
      await page.goto(new URL("/start?offer=mini-01&format=connect&license=plus#contact",BASE).href);
      await page.locator('[data-commercial-intent="mini-01"]').waitFor({timeout:10000});
      await page.reload();await page.locator('[data-commercial-intent="mini-01"]').waitFor({timeout:10000});
      const restored=await page.evaluate(()=>JSON.parse(sessionStorage.getItem("aleksamois.contactIntent")));assert.equal(restored.sourcePath,"/mini-agents/max-files");assert.equal(restored.licensePlan,"plus");
      stage="reset commercial context";
      const resetIntent = page.getByRole("button",{name:"Обычное обращение",exact:true});
      await resetIntent.evaluate(button=>button.scrollIntoView({block:"center",behavior:"instant"}));
      await resetIntent.click();
      await page.waitForURL(url=>!url.searchParams.has("offer")&&url.hash==="#contact");
      assert.equal(await page.locator("[data-commercial-intent]").count(),0);
      for(const [route,id] of [["/services/digital-audit","expert-audit"],["/services/digital-solution-design","automation-custom-software"],["/services/digital-tools-program","expert-training"]]){stage="service route "+id;await page.goto(new URL(route,BASE).href);await page.locator('[data-static-content]').waitFor({state:'detached'});await page.locator('main a[href*="offer='+id+'"]').first().click();await page.waitForURL(url=>url.searchParams.get("offer")===id);await page.locator('[data-commercial-intent="'+id+'"]').waitFor();assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("aleksamois.contactIntent")).offerId),id);}
      report.push({width:viewport.width,path:"commercial CTA and form intent",status:"pass"});
    }catch(e){report.push({width:viewport.width,path:"commercial CTA and form intent",status:"fail",stage,message:String(e),payloadReceived:!!payload,visibleErrors:await page.locator("#contact .text-destructive").allTextContents().catch(()=>[])});await page.screenshot({path:folder+"/"+viewport.width+"-form-failure.png",fullPage:true}).catch(()=>{});}
    if(errors.length)report.push({width:viewport.width,path:"runtime errors",status:"fail",message:errors.join("; ")});
    await context.close();
  }
}finally{await browser.close();await writeFile(folder+"/report.json",JSON.stringify(report,null,2));}
const failures=report.filter(x=>x.status==="fail");console.log(JSON.stringify({total:report.length,failures},null,2));assert.equal(failures.length,0,"Commercial architecture browser checks");
