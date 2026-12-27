import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { gzipSync } from 'node:zlib';
const m=JSON.parse(fs.readFileSync('src/data/seoRoutes.json','utf8'));
const canonical=r=>m.origin+(r==='/'?'/':r+'/');
const escaped=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const read=r=>fs.readFileSync(path.join('dist',r.slice(1),'index.html'),'utf8');
const xml=fs.readFileSync('dist/sitemap.xml','utf8');
const slugs = file => {
  const source=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true);
  const values=new Set();
  const visit=node=>{
    if(ts.isPropertyAssignment(node)&&node.name.getText(source)==='slug'&&ts.isStringLiteral(node.initializer)) values.add(node.initializer.text);
    ts.forEachChild(node,visit);
  };
  visit(source); return values;
};
for (const [file,prefix] of [['src/data/blogPosts.ts','/materials/blog/'],['src/data/pillarPages.ts','/services/'],['src/data/services.ts','/services/']]) {
  for (const slug of slugs(file)) assert.ok(m.pages[prefix+slug] || m.redirects[prefix+slug], 'Missing data route '+prefix+slug);
}
for (const item of JSON.parse(fs.readFileSync('src/data/commercialCatalog.json','utf8')).mini) assert.ok(m.pages['/mini-agents/'+item.slug], 'Missing mini agent '+item.slug);

const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
const expected=Object.entries(m.pages).filter(([,v])=>!v.robots.includes('noindex')).map(([r])=>canonical(r));
assert.deepEqual(urls,expected);
for(const [r,v] of Object.entries(m.pages)){
  const html=read(r);
  assert.equal((html.match(/<link\s+rel="canonical"/g)||[]).length,1,r);
  assert.ok(html.includes('<title>'+escaped(v.title)+'</title>'),r+' title');
  assert.ok(html.includes('name="description" content="'+escaped(v.description)+'"'),r+' description');
  assert.ok(html.includes('name="robots" content="'+escaped(v.robots)+'"'),r+' robots');
  assert.ok(html.includes('rel="canonical" href="'+canonical(r)+'"'),r+' canonical');
  assert.ok(html.includes('property="og:url" content="'+canonical(r)+'"'),r+' og:url');
  assert.equal((html.match(/<meta\s+property="og:site_name"/g)||[]).length,1,r+' single og:site_name');
  assert.ok(html.includes('property="og:site_name" content="'+escaped(m.siteName)+'"'),r+' og:site_name');
  assert.ok(html.includes('property="og:title" content="'+escaped(v.title)+'"'),r+' og:title');
  const shareImage = v.shareImage ?? m.defaultImage;
  assert.deepEqual([...html.matchAll(/property="og:image" content="([^"]+)"/g)].map(match=>match[1]),[shareImage],r+' Open Graph image');
  assert.deepEqual([...html.matchAll(/name="twitter:image" content="([^"]+)"/g)].map(match=>match[1]),[shareImage],r+' share image');
  assert.ok(fs.existsSync(path.join('dist',new URL(shareImage).pathname.slice(1))),r+' share asset');
  if (v.searchImage) {
    assert.ok(html.includes('"primaryImageOfPage":"'+m.origin+v.searchImage+'"'),r+' preferred search image');
    assert.ok(fs.existsSync(path.join('dist',v.searchImage.slice(1))),r+' search asset');
  }
}
for(const [r,to] of Object.entries(m.redirects)){
  const html=read(r);
  assert.ok(html.includes('http-equiv="refresh" content="0; url='+escaped(to)+'"'),r+' redirect');
  assert.ok(html.includes('noindex,follow'),r);
}
assert.ok(fs.readFileSync('dist/404.html','utf8').includes('noindex,nofollow'));
console.log('SEO static contract passed: '+expected.length+' indexable; '+Object.keys(m.pages).length+' content/service routes; '+Object.keys(m.redirects).length+' redirects.');

if (process.argv.includes("--prerendered")) {
  const incoming = new Set();
  for (const [route, meta] of Object.entries(m.pages)) {
    const html = read(route);
    if (meta.robots.includes("noindex")) {
      assert(!html.includes("data-static-content"), route);
      continue;
    }
    assert(html.includes("data-static-content"), route);
    assert.equal((html.match(/<h1(?:\s[^>]*)?>/gi) || []).length, 1, route + " single static H1");
    assert(/<a\s[^>]*href="/i.test(html), route + " static links");
    for (const [, href] of html.matchAll(/<a\s[^>]*href="([^"]+)"/gi)) {
      if (!href.startsWith("/") && !href.startsWith(m.origin + "/")) continue;
      const link = new URL(href.replace(/&amp;/g, "&"), m.origin);
      if (link.origin !== m.origin) continue;
      const destination = link.pathname.replace(/\/+$/, "") || "/";
      assert(m.pages[destination] || m.redirects[destination] || fs.existsSync(path.join("dist", destination.slice(1))), route + " broken link " + href);
      if (destination !== "/" && m.pages[destination] && !m.pages[destination].robots.includes("noindex")) {
        assert.equal(link.pathname, destination + "/", route + " noncanonical content link " + href);
      }
      if (route !== destination) incoming.add(destination);
    }
    for (const schema of html.matchAll(/<script type="application\/ld\+json" data-static-schema>([\s\S]*?)<\/script>/g)) {
      const parsed = JSON.parse(schema[1]);
      assert((Array.isArray(parsed) ? parsed : [parsed]).every(entry => entry["@context"] || entry["@type"]), route + " structured data");
    }
  }
  for (const url of expected) {
    const route = new URL(url).pathname.replace(/\/+$/, "") || "/";
    assert(incoming.has(route), route + " missing inbound content link");
  }
  const guideRoute = "/materials/hermes-guide";
  const guide = read(guideRoute);
  assert.equal((guide.match(/<h2>/g) || []).length, 14);
  assert.equal((guide.match(/<details[ >]/g) || []).length, 18);
  for (const source of ["/materials", "/ai-agents/hermes", "/materials/blog/hermes-agent-dlya-biznesa", "/materials/blog/openclaw-ili-hermes-agent"]) {
    assert.ok(read(source).includes(`href="${guideRoute}/"`), source + " guide link");
  }
  for (const target of ["/ai-agents/hermes/#hermes-formats", "/materials/blog/hermes-agent-dlya-biznesa/", "/materials/blog/openclaw-ili-hermes-agent/"]) {
    assert.ok(guide.includes(`href="${target}"`), target);
  }
  const digital = read("/services/cifrovizaciya-biznesa");
  for (const source of ["/", "/services"]) {
    const main = read(source).match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
    for (const slug of ["avtomatizaciya-biznes-processov", "cifrovizaciya-biznesa"]) {
      assert.ok(main?.includes(`href="/services/${slug}/"`), `${source} links directly to ${slug}`);
    }
  }
  assert.ok(digital.includes('href="/cases/aktransservice/"') && digital.includes("1,7 млн ₽"));
  const homeGraph = [...read("/").matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(([, value]) => { const data = JSON.parse(value); return data["@graph"] ?? [data]; });
  const businesses = homeGraph.filter(item => ["Organization", "LocalBusiness"].includes(item["@type"]));
  for (const [route, meta] of Object.entries(m.pages)) {
    if (meta.robots.includes("noindex")) continue;
    const html = read(route);
    const nodes = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .flatMap(([, value]) => {
        const data = JSON.parse(value);
        return data["@graph"] ?? [data];
      });
    for (const type of ["Organization", "Person", "WebSite"]) {
      assert.equal(nodes.filter(node => node["@type"] === type).length, 1, route + " " + type);
    }
    for (const post of nodes.filter(node => node["@type"] === "BlogPosting")) {
      assert.equal(post.publisher["@id"], m.origin + "/#organization", route);
      assert.equal(post.author["@id"], m.origin + "/#person", route);
    }
    if (route === "/services/ai-practice") {
      assert.ok(html.includes("Открыта предварительная запись на следующий поток."));
      assert.doesNotMatch(html, /14–22 декабря|12 мест/);
    }
    if (route === "/mini-agents") assert.ok(html.includes("Как купить"));
  }
  assert.equal(businesses.length, 1, "single company on homepage");
  assert.equal(businesses[0].name, "НейроРешения");
  assert.equal(businesses[0].address.addressLocality, "Красноярск");
  assert.ok(homeGraph.some(item => item["@type"] === "Person" && item["@id"] === businesses[0].founder["@id"]));
  assert.ok(read("/mini-agents").includes("Внедрение от 25 000 ₽"), "catalog starting price");
  const automation = read("/services/avtomatizaciya-biznes-processov");
  assert.match(automation, /<h1(?:\s[^>]*)?>Автоматизация бизнес-процессов в Красноярске<\/h1>/);
  const automationHero = automation.match(/<main[^>]*>\s*<section\b[\s\S]*?<\/section>/)?.[0];
  assert.ok(automationHero, "automation hero in static HTML");
  assert.ok(automationHero.includes("/start/?offer=expert-onsite&amp;format=onsite#contact"), "onsite consultation in automation hero");
  assert.ok(automationHero.includes("/cases/cargo-express/#cargo-results"), "case results in automation hero");
  assert.ok(automationHero.includes("8 000 ₽"), "consultation price in automation hero");
  assert.ok(automation.includes("Грузовой Экспресс"), "automation case in static HTML");
  assert.ok(automation.includes("9–12 часов в неделю"), "automation case outcome in static HTML");
  assert.match(automation, /href="\/cases\/cargo-express\/"[^>]*>Посмотреть кейс «Грузовой Экспресс»<\/a>/);
  assert.match(automation, /href="\/start\/\?offer=expert-onsite&amp;format=onsite#contact"[^>]*>Записаться на выездную консультацию в Красноярске<\/a>/);
  const implementationPath = "/services/vnedrenie-ii-v-biznes";
  const implementation = read(implementationPath);
  const implementationHero = implementation.match(/<main[^>]*>\s*<section\b[\s\S]*?<\/section>/)?.[0];
  assert.ok(implementationHero, "AI implementation hero in static HTML");
  assert.ok(implementationHero.includes("8 000 ₽"), "AI consultation price in hero");
  assert.ok(implementationHero.includes("/start/?offer=expert-onsite&amp;format=consultation#contact"), "AI consultation in hero");
  assert.ok(implementationHero.includes("/cases/production-doc-search/#case-outcomes"), "AI case in hero");
  assert.ok(implementation.includes('id="pilot-acceptance"') && implementation.includes("Критерии приёмки пилота"), "pilot acceptance criteria in static HTML");
  for (const source of ["/", "/services"]) {
    assert.ok(read(source).includes(`href="${implementationPath}/"`), `${source} links to the AI implementation page`);
  }
  for (const route of ["/", "/start", "/pricing", "/services/automation", "/ai-agents/hermes"]) {
    const html = read(route);
    const entry = (route === "/" ? html.match(/<script data-home-entry="([^"]+)"/) : null)?.[1]
      ?? html.match(/<script type="module"[^>]+src="([^"]+)"/)?.[1];
    assert(entry, route + " entry module missing");
    const asset = fs.readFileSync(path.join("dist", entry.slice(1)));
    assert(gzipSync(asset).length <= 235 * 1024, route + " entry JS exceeds 235 KiB gzip");
    assert(gzipSync(html).length <= 48 * 1024, route + " HTML exceeds 48 KiB gzip");
  }
  for (const [slug, example, result, offer] of [
    ["transportnoy-kompanii", "cargo-express", "9–12 часов", "automation-process"],
    ["proizvodstva", "production-doc-search", "Поиск по технической документации", "product-knowledge-management"],
  ]) {
    const route = "/services/avtomatizaciya-" + slug;
    const html = read(route);
    for (const source of ["/services/automation", "/cases/" + example]) {
      assert.ok(read(source).includes(`href="${route}/"`), source + " industry link");
    }
    assert.ok(html.includes(`href="/cases/${example}/#`) && html.includes(result), route + " case evidence");
    assert.ok(html.includes(`href="/start/?offer=${offer}&amp;format=project#contact"`), route + " project action");
    for (const format of ["online", "onsite"]) {
      assert.ok(html.includes(`href="/start/?offer=expert-onsite&amp;format=${format}#contact"`), route + " " + format);
    }
    assert.ok(html.includes("8 000 ₽"), route + " consultation price");
  }
  const solutions = JSON.parse(fs.readFileSync("src/data/commercialCatalog.json", "utf8")).mini;
  for (const [sector, product] of [
    ["stroitelstva", "construction-purchase-calculator"],
    ["snabzheniya", "market-price-analyst"],
    ["otdela-prodazh", "website-crm-leads"],
  ]) {
    const route = "/services/avtomatizaciya-" + sector;
    const card = "/mini-agents/" + product;
    const html = read(route).replaceAll("&nbsp;", " ").replace(/\s+/gu, " ");
    const agent = solutions.find(entry => entry.slug === product);
    assert.ok(agent, product);
    const price = agent.price.toLocaleString("ru-RU").replace(/\s/g, " ");
    assert.ok(html.includes(`от ${price} ₽`), route + " catalog price");
    assert.ok(html.includes(agent.license === "standard" ? "Ежемесячная лицензия" : "условия эксплуатации рассчитываются индивидуально"), route + " licensing");
    assert.ok(html.includes(`href="${card}/"`), route + " product link");
    for (const source of [card, "/services/automation"]) {
      assert.ok(read(source).includes(`href="${route}/"`), source + " industry link");
    }
    for (const [offer, format] of [["automation-process", "project"], ["expert-onsite", "online"], ["expert-onsite", "onsite"]]) {
      assert.ok(html.includes(`href="/start/?offer=${offer}&amp;format=${format}#contact"`), route + " " + format);
    }
  }
  const industries = Object.entries(m.pages).filter(([route, meta]) =>
    route.startsWith("/services/avtomatizaciya-") && meta.structuredData?.["@type"] === "Service");
  assert.ok(industries.length >= 5, "industry service routes");
  for (const [route, meta] of industries) {
    assert.equal(meta.structuredData.url, canonical(route), route + " service URL");
    assert.equal(meta.structuredData.provider["@id"], m.origin + "/#organization", route + " service provider");
    assert.ok(read(route).includes(JSON.stringify(meta.structuredData)), route + " service schema in HTML");
  }
  console.log("Verified accessible static content on every indexable route");
}

// GEO coverage and catalog synchronization.
const geoCatalog=JSON.parse(fs.readFileSync('src/data/commercialCatalog.json','utf8'));
const bots=fs.readFileSync('dist/robots.txt','utf8');
assert.match(bots,/User-agent: OAI-SearchBot\r?\nAllow: \//);
for (const item of geoCatalog.mini) {
  const route='/mini-agents/'+item.slug;
  const schema=m.pages[route].structuredData;
  assert.equal(schema['@type'],'Service');
  assert.equal(schema.offers.priceSpecification.minPrice,item.price);
  assert.ok(read(route).includes(JSON.stringify(schema)),route+' GEO schema');
  for(const file of ['llms.txt','llms-full.txt']) assert.ok(fs.readFileSync('dist/'+file,'utf8').includes(canonical(route)),file+' '+route);
}
for (const route of ['/products/knowledge-management','/services/neurotenderolog']) assert.equal(m.pages[route].structuredData['@type'],'SoftwareApplication');
for(const [route,meta] of Object.entries(m.pages).filter(([route])=>route.startsWith('/cases/'))) assert.ok(meta.structuredData,route+' article schema');
const analyticsSource=fs.readFileSync('src/utils/analytics.ts','utf8');
const analyticsJs=ts.transpileModule(analyticsSource,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {classifyTrafficSource}=await import('data:text/javascript;base64,'+Buffer.from(analyticsJs).toString('base64'));
for(const [ref,query,want] of [['https://chatgpt.com/','','chatgpt'],['','?utm_source=chatgpt.com','chatgpt'],['https://www.perplexity.ai/','','perplexity'],['https://gemini.google.com/','','gemini'],['https://claude.ai/','','claude'],['https://copilot.microsoft.com/','','copilot'],['https://chat.deepseek.com/','','deepseek'],['https://grok.com/','','grok'],['https://chat.qwen.ai/','','qwen'],['https://chat.mistral.ai/','','mistral'],['https://alice.yandex.ru/','','alice'],['https://google.com/','','google'],['https://yandex.ru/','','yandex'],['https://fakechatgpt.com/','','referral'],['https://chatgpt.com/','?utm_medium=cpc','paid'],['','?yclid=1','paid'],['','','direct']]) assert.equal(classifyTrafficSource(ref,query,'aleksamois.ru'),want,ref+query);
console.log('PASS GEO robots, catalog, case schemas and assistant attribution');
