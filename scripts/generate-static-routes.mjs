import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const manifest = JSON.parse(fs.readFileSync(path.join(root,'src/data/seoRoutes.json'),'utf8'));
const { origin, defaultImage, pages, redirects } = manifest;
const indexPath = path.join(dist,'index.html');
const shell = fs.readFileSync(indexPath,'utf8');
const escape = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const canonical = route => origin + (route === '/' ? '/' : route + '/');
const normalize = route => route.replace(/\/+$/,'') || '/';
const output = (route,html) => {
  if (!/^\/(?:[a-z0-9._-]+(?:\/[a-z0-9._-]+)*)?$/.test(route) || route.split('/').includes('..')) throw new Error('Invalid route: '+route);
  const dir = path.join(dist,route.slice(1));
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'index.html'),html);
};
const indexed = Object.entries(pages).filter(([,meta]) => !meta.robots.includes('noindex'));
if (!pages['/'] || !indexed.length) throw new Error('Missing homepage or indexable routes');
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+indexed.map(([route])=>'  <url><loc>'+escape(canonical(route))+'</loc></url>').join('\n')+'\n</urlset>\n';
const committed = fs.readFileSync(path.join(root,'public/sitemap.xml'),'utf8').replace(/\r\n/g,'\n');
if (committed !== sitemap) throw new Error('public/sitemap.xml differs from SEO manifest; update the committed map');
fs.writeFileSync(path.join(dist,'sitemap.xml'),sitemap);
fs.writeFileSync(path.join(dist,'.nojekyll'),'');
const titleSet = new Set();
for (const [route,meta] of Object.entries(pages)) {
  if (!meta.title || !meta.description || !meta.robots || !meta.ogType || normalize(route)!==route) throw new Error('Invalid metadata: '+route);
  if (!meta.robots.includes('noindex')) {
    if (titleSet.has(meta.title)) throw new Error('Duplicate indexable title: '+meta.title);
    titleSet.add(meta.title);
  }
  const url = canonical(route);
  let html = shell.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+escape(meta.title)+'</title>');
  // Remove existing controlled head tags to avoid competing values.
  html = html.replace(/<meta\s+(?:name="(?:description|robots|twitter:(?:card|title|description|url|image))"|property="og:(?:title|description|url|type|locale|image(?::(?:type|width|height))?)")[^>]*>/gi,'');
  html = html.replace(/<link\s+rel="canonical"[^>]*>/gi,'');
  const tag = (key,value,prop='name') => '<meta '+prop+'="'+key+'" content="'+escape(value)+'" data-rh="true">';
  const entries = [
    '<link rel="canonical" href="'+escape(url)+'" data-rh="true">',
    tag('description',meta.description), tag('robots',meta.robots),
    ...Object.entries({'og:title':meta.title,'og:description':meta.description,'og:url':url,'og:type':meta.ogType,'og:locale':'ru_RU','og:image':defaultImage,'og:image:type':'image/png','og:image:width':'1200','og:image:height':'630'}).map(([k,v])=>tag(k,v,'property')),
    ...Object.entries({'twitter:card':'summary_large_image','twitter:title':meta.title,'twitter:description':meta.description,'twitter:url':url,'twitter:image':defaultImage}).map(([k,v])=>tag(k,v))
  ];
  html = html.replace('</head>',entries.join('\n')+'\n</head>');
  if (route === '/materials/hermes-guide') {
    const guideDir = path.join(root, 'src/pages/materials');
    const content = fs.readFileSync(path.join(guideDir, 'hermes-guide-content.html'), 'utf8');
    const css = fs.readFileSync(path.join(guideDir, 'hermes-guide.css'), 'utf8');
    const schema = JSON.parse(fs.readFileSync(path.join(guideDir, 'hermes-guide-schema.json'), 'utf8'));
    const mount = '<div id="root"></div>';
    if (!html.includes(mount)) throw new Error('Hermes guide mount element is missing');
    html = html.replace(mount, () => '<div id="root">' + content + '</div>');
    const head = '<style>' + css + '</style><script type="application/ld+json" data-rh="true">' + JSON.stringify(schema) + '</script>';
    html = html.replace('</head>', () => head + '</head>');
  }
  output(route,html);
}
for (const [from,to] of Object.entries(redirects)) {
  const targetRoute = normalize(to.split('#')[0]);
  if (!pages[targetRoute] || pages[from] || !to.startsWith('/') || to.startsWith('//')) throw new Error('Invalid redirect: '+from+' → '+to);
  const target = origin+to;
  output(from,'<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Страница переехала</title><link rel="canonical" href="'+escape(canonical(targetRoute))+'"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0; url='+escape(to)+'"></head><body><p>Страница переехала: <a href="'+escape(target)+'">'+escape(target)+'</a></p></body></html>');
}
console.log('[seo] '+indexed.length+' indexable, '+(Object.keys(pages).length-indexed.length)+' noindex, '+Object.keys(redirects).length+' legacy redirects');
