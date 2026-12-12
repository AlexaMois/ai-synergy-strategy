import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
const m=JSON.parse(fs.readFileSync('src/data/seoRoutes.json','utf8'));
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
await context.route('**/*',route=>['GET','HEAD'].includes(route.request().method())?route.continue():route.abort('blockedbyclient'));
const page=await context.newPage();
try {
 for (const [route,meta] of Object.entries(m.pages)) {
   if (meta.robots.includes('noindex')) continue;
   const pathname=route==='/'?'/':route+'/';
   const response=await page.goto(base+pathname,{waitUntil:'domcontentloaded'});
   assert.equal(response.status(),200,route);
   await page.locator('h1').first().waitFor({state:'visible',timeout:15000});
   await page.waitForFunction(expected=>document.title===expected,meta.title,{timeout:10000});
   const actual=await page.evaluate(()=>({
     canonical:[...document.querySelectorAll('link[rel="canonical"]')].map(x=>x.href),
     description:[...document.querySelectorAll('meta[name="description"]')].map(x=>x.content),
     robots:[...document.querySelectorAll('meta[name="robots"]')].map(x=>x.content),
     ogTitle:[...document.querySelectorAll('meta[property="og:title"]')].map(x=>x.content),
     ogUrl:[...document.querySelectorAll('meta[property="og:url"]')].map(x=>x.content),
     ogSiteName:[...document.querySelectorAll('meta[property="og:site_name"]')].map(x=>x.content),
     twitterTitle:[...document.querySelectorAll('meta[name="twitter:title"]')].map(x=>x.content),
     jsonLd:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>x.textContent),
     h1:document.querySelectorAll('h1').length
   }));
   assert.deepEqual(actual.canonical,[m.origin+pathname],route+' canonical');
   assert.deepEqual(actual.description,[meta.description],route+' description');
   assert.deepEqual(actual.robots,[meta.robots],route+' robots');
   assert.deepEqual(actual.ogTitle,[meta.title],route+' og:title');
   assert.deepEqual(actual.ogUrl,[m.origin+pathname],route+' og:url');
   assert.deepEqual(actual.ogSiteName,[m.siteName],route+' og:site_name');
   assert.equal(actual.h1,1,route+' H1');
   assert.deepEqual(actual.twitterTitle,[meta.title],route+' twitter:title');
   for(const item of actual.jsonLd) assert.doesNotThrow(()=>JSON.parse(item),route+' JSON-LD syntax');
 }
} finally { await browser.close(); }
console.log('SEO browser contract: all indexable routes');
