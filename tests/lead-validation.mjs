import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const source = path => file(path,'utf8').replace(/^\uFEFF/,'')
const contact=source('src/components/Contact.tsx')
const code=source('src/utils/analytics.ts')
const llms=source('public/llms.txt')
const seo=JSON.parse(source('src/data/seoRoutes.json'))
const start=code.indexOf('export const AI_TRAFFIC_SOURCES')
const end=code.indexOf('let initialEntry',start)
assert.ok(start>=0 && end>start)
const moduleText=stripTypeScriptTypes(code.slice(start,end))
const {classifyTrafficSource:channel}=await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))
for (const tag of ['max','Telegram','tenchat','vk','tg','vkontakte']) {
  assert.equal(channel('', '?utm_source='+tag, 'example.org'), 'referral')
  assert.equal(channel('', '?utm_source='+tag+'&utm_medium=cpc','example.org'),'paid')
}
assert.equal(channel('','','example.org'),'direct')
assert.equal(channel('https://chatgpt.com/','','example.org'),'chatgpt')
assert.equal(channel('https://yandex.ru/','','example.org'),'yandex')
const line=contact.split('\n').filter(l=>l.includes("trackFormSubmission('contact')"))
assert.equal(line.length,1)
assert.match(line[0],/^\s*if \(result\.recordId && !result\.duplicate\) trackFormSubmission\('contact'\);$/)
const fire=new Function('result','trackFormSubmission',line[0])
const emitted=[]
for (const result of [{ok:true,recordId:'17'},{ok:true,recordId:'17',duplicate:true},{ok:true}]) fire(result,x=>emitted.push(x))
assert.deepEqual(emitted,['contact'])
const targets=[...llms.matchAll(/\]\((https:\/\/[^/]+)(\/[^)#?]*)\)/g)].filter(([,host,url])=>host===seo.origin && seo.pages[url.replace(/\/$/,'')])
assert.ok(targets.length>10)
assert.ok(targets.every(([,host,url])=>url.endsWith('/')))
console.log('PASS',targets.length,'canonical paths; 15 traffic cases; contact new/duplicate/no ID')