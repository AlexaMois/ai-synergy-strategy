import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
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
  assert.ok(html.includes('property="og:title" content="'+escaped(v.title)+'"'),r+' og:title');
}
for(const [r,to] of Object.entries(m.redirects)){
  const html=read(r);
  assert.ok(html.includes('http-equiv="refresh" content="0; url='+escaped(to)+'"'),r+' redirect');
  assert.ok(html.includes('noindex,follow'),r);
}
const hermes = read('/materials/hermes-guide');
const hermesContent = fs.readFileSync('src/pages/materials/hermes-guide-content.html', 'utf8');
assert.ok(hermes.includes('<div id="root">' + hermesContent + '</div>'), 'Hermes: full content before JavaScript');
assert.equal((hermesContent.match(/<section id=/g) || []).length, 14);
assert.equal((hermesContent.match(/<details>/g) || []).length, 18);
assert.ok(hermes.includes('"@type":"Article"') && hermes.includes('"@type":"BreadcrumbList"'));
assert.ok(fs.readFileSync('dist/404.html','utf8').includes('noindex,nofollow'));
console.log('SEO static contract passed: '+expected.length+' indexable; '+Object.keys(m.pages).length+' content/service routes; '+Object.keys(m.redirects).length+' redirects.');
