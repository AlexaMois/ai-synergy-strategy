import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.UPLOADS_BUCKET = ''
process.env.BPIUM_BASE_URL = 'https://bpium.invalid'
process.env.BPIUM_CATALOG_ID = '81'
process.env.BPIUM_LOGIN = 'mock'
process.env.BPIUM_PASSWORD = 'mock'
process.env.NEUROSECRETARY_NOTIFY_URL = 'https://notify.invalid'
process.env.NEUROSECRETARY_NOTIFY_SECRET = 'mock'
process.env.STATE_DIR = mkdtempSync(join(tmpdir(), 'forms-handler-ci-'))
process.on('exit', () => rmSync(process.env.STATE_DIR, { recursive: true, force: true }))

const records = []
const notices = []
globalThis.fetch = async (url, init) => {
  const target = new URL(url)
  if (target.origin === 'https://bpium.invalid') {
    records.push(JSON.parse(init.body).values)
    return new Response(JSON.stringify({ id: `mock-${records.length}` }), { status: 200 })
  }
  if (target.origin === 'https://notify.invalid') {
    notices.push(JSON.parse(init.body))
    return new Response('{"ok":true}', { status: 200 })
  }
  throw new Error(`Unexpected outbound request: ${target.origin}`)
}

const { handleRequest } = await import('../forms-handler/index.mjs')
const offers = [
  ...Array.from({ length: 15 }, (_, i) => `mini-${String(i + 1).padStart(2, '0')}`),
  'product-neurotenderolog', 'product-knowledge-management',
  'hermes-basic', 'hermes-advanced', 'custom-agent',
  'automation-process', 'automation-corporate-system', 'automation-integration',
  'automation-custom-software', 'expert-onsite', 'expert-training', 'expert-audit',
]
const send = (body, ip) => handleRequest({
  path: '/short-lead', rawBody: JSON.stringify(body),
  headers: { origin: 'https://aleksamois.ru', 'x-forwarded-for': ip },
})
for (const [i, offerId] of offers.entries()) {
  const body = {
    name: 'Синтетическая проверка', phone: '+79990000000', task: 'Тест маршрута',
    consent: true, offerId, format: 'connect', licensePlan: 'plus',
    sourcePath: '/start', test_mode: true,
  }
  const response = await send(body, `192.0.2.${i + 1}`)
  assert.equal(response.statusCode, 200, offerId)
  const values = records.at(-1)
  assert.equal(values['52'], true, offerId)
  assert.equal(values.intake_next_action, values['47'], offerId)
  assert.match(values['14'], new RegExp(offerId))
  assert.equal(values['45'], offerId.startsWith('product-') ? '6' : offerId === 'expert-onsite' || offerId === 'expert-audit' ? '2' : offerId === 'expert-training' ? '3' : '5')
  assert.equal(values['14'].includes('Лицензия: plus'), offerId.startsWith('mini-') && offerId !== 'mini-15')
  if (i === 0) {
    const again = await send(body, '192.0.2.1')
    assert.equal(again.statusCode, 200)
    assert.equal(JSON.parse(again.body).duplicate, true)
    assert.equal(records.length, 1)
    assert.equal(notices.length, 1)
  }
}
assert.equal(records.length, 27)
assert.equal(notices.length, 27)
assert.deepEqual(Object.keys(notices[0]).sort(), ['createdAt', 'formName', 'pageUrl', 'recordId'])
const legacy = await send({ formName: 'Заказать звонок', name: 'Синтетическая проверка', phone: '+79990000000', consent: true }, '192.0.2.100')
assert.equal(legacy.statusCode, 200)
assert.equal(records.at(-1)['14'], 'Заказ обратного звонка')
assert.equal(records.at(-1)['45'], '6')
assert.equal(records.at(-1)['52'], undefined)
const invalid = await send({ name: 'Синтетическая проверка', phone: '+79990000000', consent: true, offerId: 'unknown' }, '192.0.2.101')
assert.equal(invalid.statusCode, 400)
assert.equal(records.length, 28)
const tenderTrial = await send({
  name: 'Синтетическая проверка подписки', company: 'Учебная компания', phone: '+79990000000',
  task: 'Тестирование НейроТендеролога: 7 дней за 1 590 ₽. Предпочтительный мессенджер: Telegram.',
  offerId: 'product-neurotenderolog', format: 'connect', sourcePath: '/services/neurotenderolog',
  formName: 'НейроТендеролог · заявка на тестирование', consent: true,
}, '192.0.2.102')
assert.equal(tenderTrial.statusCode, 200)
assert.equal(records.at(-1)['8'], 'Учебная компания')
assert.match(records.at(-1)['14'], /Предпочтительный мессенджер: Telegram/)
assert.equal(records.at(-1)['45'], '6')
assert.equal(notices.at(-1).formName, 'НейроТендеролог · заявка на тестирование')
console.log('PASS: 27 commercial routes, duplicate, test_mode, legacy, invalid offer and tender trial; no live requests')

const diagnostic = {
  process: 'GEO', manualActions: ['1'], processDescription: 'Manual input', participants: 1,
  frequency: '1', hoursPerWeek: 1, losses: ['1'], consequences: 'Delay', systems: ['1'],
  aiUsage: '1', dataStorage: '1', goal: 'Reduce delay', successCriteria: 'One hour',
  urgency: '1', budget: '1', decisionMaker: '1', readyForCall: '1', companyName: 'CI',
  industry: 'Test', city: 'Test', teamSize: '1', name: 'CI Mock', position: 'QA',
  phone: '+70000000000', wantsDraft: '1', consent: true, trafficSource: 'perplexity',
}
for (const test_mode of [true, false]) {
  const result = await handleRequest({
    path: '/diagnostic', rawBody: JSON.stringify({ ...diagnostic, test_mode }),
    headers: { 'x-forwarded-for': '192.0.2.111' },
  })
  assert.equal(result.statusCode, 200)
  assert.equal(records.at(-1)['52'], test_mode || undefined)
  assert.equal(records.at(-1)['41'], '1')
  assert.deepEqual(records.at(-1)['51'], ['2'])
}
console.log('PASS diagnostic: test flag, source and type')

const localPost = (path, body) => handleRequest({ path, rawBody: JSON.stringify(body), headers: {} })
assert.equal(JSON.parse((await localPost('/upload-status', {})).body).enabled, false)
const noUpload = await localPost('/upload-url', { fileName: 'test.jpg', contentType: 'image/jpeg', size: 1024 })
assert.equal(noUpload.statusCode, 409)
assert.equal(JSON.parse(noUpload.body).code, 'uploads_disabled')
assert.equal((await localPost('/upload-url', { fileName: 'test.exe', contentType: 'application/octet-stream', size: 1 })).statusCode, 400)
const stylistBody = { name: 'CI', contact: '+70000000000', contact_type: 'phone', answers: [{ section: 'CI', question: 'Формат', value: 'Съёмка' }], photos: [], test_mode: true }
const priorCount = records.length
for (const consent of [undefined, false]) {
  const denied = await localPost('/stylist-lead', { ...stylistBody, consent })
  assert.equal(denied.statusCode, 400)
  assert.equal(records.length, priorCount)
}
const stylist = await localPost('/stylist-lead', { ...stylistBody, consent: true })
assert.equal(records.at(-1)['31'], true)
assert.equal(stylist.statusCode, 200)
assert.equal(records.at(-1)['52'], true)
console.log('PASS photo availability, file validation, stylist without attachments')


const beforeGuard = records.length
const beforeAlerts = notices.length
const logs = []
const originalLog = console.log
console.log = entry => logs.push(JSON.parse(entry))
try {
  const valid = { consent: true, phone: '+7 (999) 555-23-44', name: 'CI local', task: 'Сверить данные отдела' }
  for (const [j, bad] of ['+79990001', '123456', '      ', '123456789012', 'abc79995552344', '+7 (999) 555-23-4'].entries()) {
    const failure = await send({ ...valid, phone: bad }, '192.0.2.' + (134+j))
    assert.equal(failure.statusCode, 400)
    assert.ok(JSON.parse(failure.body).fields.phone)
  }
  for (const [j, task] of ['', ' ', 'a\'b', 'Заявка с сайта: запрос не указан'].entries()) {
    assert.equal((await send({ ...valid, task }, '192.0.2.' + (145+j))).statusCode, 400)
  }
  assert.equal((await localPost('/diagnostic',{ ...diagnostic, phone: '79990001' })).statusCode,400)
  assert.equal((await localPost('/stylist-lead',{ ...stylistBody, answers: [], consent: true })).statusCode,400)
  assert.equal((await localPost('/stylist-lead',{ ...stylistBody, contact: '79990001', consent: true })).statusCode,400)
  assert.equal((await handleRequest({ path: '/stylist-lead', headers: { 'x-forwarded-for': '192.0.2.165' }, rawBody: JSON.stringify({ ...stylistBody, contact_type:'telegram', contact:'79990001', consent:true }) })).statusCode,400)
  assert.equal((await handleRequest({ path: '/stylist-lead', headers: { 'x-forwarded-for': '192.0.2.166' }, rawBody: JSON.stringify({ ...stylistBody, answers:[{ section:'S', question:'Q', value:'V' }], consent:true, test_mode:false }) })).statusCode,400)
  assert.equal(records.length, beforeGuard)
  assert.equal(notices.length, beforeAlerts)
  const [a,b] = await Promise.all([send(valid,'192.0.2.162'),send({...valid,phone:'89995552344'},'192.0.2.163')])
  assert.equal(a.statusCode,200)
  assert.equal(b.statusCode,200)
  assert.equal(records.length,beforeGuard+1)
  assert.equal(notices.length,beforeAlerts+1)
  assert.equal(records.at(-1)['4'][0].contact,'+79995552344')
  const created = logs.find(x=>x.event==='record_created')
  assert.equal(created.recordId,JSON.parse(a.body).recordId)
  assert.ok(records.at(-1)['28'].includes(created.requestId))
  assert.ok(logs.some(x=>x.event==='bpium_submit' && x.requestId===created.requestId))
  assert.ok(logs.some(x=>x.event==='duplicate' && x.recordId===created.recordId))
  assert.ok(!JSON.stringify(logs).includes('999555') && !JSON.stringify(logs).includes(valid.name))
  assert.equal((await send({...valid, task:'Другая задача на том же номере'},'192.0.2.164')).statusCode,200)
  assert.equal(records.length,beforeGuard+2)
} finally { console.log = originalLog }
console.log('PASS intake integrity: phone, task, form evidence, retry, privacy, different task')

process.env.UPLOADS_BUCKET = 'geo-ci-bucket'
process.env.STORAGE_ACCESS_KEY_ID = 'mock-only'
process.env.STORAGE_SECRET_ACCESS_KEY = 'mock-only'
process.env.STORAGE_ENDPOINT = 'https://storage.invalid'
const configuredForms = await import('../forms-handler/index.mjs?configured-storage')
const configured = await configuredForms.handleRequest({ path: '/upload-status', rawBody: '{}' })
assert.deepEqual(JSON.parse(configured.body), { enabled: true })
const signed = await configuredForms.handleRequest({
  path: '/upload-url', rawBody: JSON.stringify({ fileName: 'ci.jpg', contentType: 'image/jpeg', size: 1024 }),
})
assert.equal(signed.statusCode, 200)
assert.equal(new URL(JSON.parse(signed.body).url).hostname, 'storage.invalid')
console.log('PASS mock storage configured: signed URL generated locally, zero uploads')

const tracePage = 'https://aleksamois.ru/services/demo/'
const traceInput = { ...stylistBody, consent: true, entryPath:'/start', trafficSource:'yandex', pageUrl:tracePage+'?tag=ignored' }
const recoverable = await handleRequest({ path:'/stylist-lead', headers:{ 'x-forwarded-for':'192.0.2.183' },rawBody:JSON.stringify(traceInput) })
assert.equal(recoverable.statusCode, 200)
const saved = records.at(-1)['28']
for (const part of ['requestId: ', 'UTC: ', '/services/demo/', '/start', 'yandex']) assert.ok(saved.includes(part))
assert.ok(!saved.includes('tag=ignored'))
assert.equal(notices.at(-1).pageUrl,tracePage)
assert.equal(notices.at(-1).recordId, JSON.parse(recoverable.body).recordId)
const callback = await send({ consent:true, name:'CI', formName:'Заказать звонок', phone:'+70000001234', test_mode:true, pageUrl:tracePage },'192.0.2.184')
assert.equal(callback.statusCode,200)
assert.equal(records.at(-1)['14'],'Заказ обратного звонка')
assert.ok(records.at(-1)['28'].includes('/services/demo/'))
console.log('PASS page, first landing, channel, no-photo stylist, callback without task')
