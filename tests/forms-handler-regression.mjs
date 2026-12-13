import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.STYLIST_PHOTOS_ENABLED = 'false'
process.env.BPIUM_BASE_URL = 'https://bpium.invalid'
process.env.BPIUM_CATALOG_ID = '81'
process.env.BPIUM_LOGIN = 'mock'
process.env.BPIUM_PASSWORD = 'mock'
process.env.NEUROSECRETARY_NOTIFY_URL = 'https://notify.invalid'
process.env.NEUROSECRETARY_NOTIFY_SECRET = 'mock'
process.env.STATE_DIR = mkdtempSync(join(tmpdir(), 'forms-handler-ci-'))
process.on('exit', () => rmSync(process.env.STATE_DIR, { recursive: true, force: true }))

Object.assign(process.env, {
  SITE_LEAD_PHONE_CONSENT_FIELD: 'test_max',
  SITE_LEAD_PHONE_CONSENT_VERSION_FIELD: 'test_version',
  SITE_LEAD_PHONE_CONSENT_AT_FIELD: 'test_at',
  SITE_LEAD_PHONE_CONSENT_VERSION: 'max-phone-2026-12-13-v3',
})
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
const legacy = await send({ name: 'Синтетическая проверка', phone: '+79990000000', consent: true }, '192.0.2.100')
assert.equal(legacy.statusCode, 200)
assert.equal(records.at(-1)['14'], 'Заявка с сайта: запрос не указан')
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
assert.match(records.at(-1)['28'], /версия отсутствует/)
const current = await send({ name: 'Синтетическая проверка', phone: '+79990000001', consent: true, consentVersion: '2026-12-06' }, '192.0.2.103')
assert.equal(current.statusCode, 200)
assert.match(records.at(-1)['28'], /Документ: 2026-12-06/)
assert.match(records.at(-1)['28'], /Время получения сервером \(UTC\):/)
const sendStylist = (body, ip) => handleRequest({ path: '/stylist-lead', rawBody: JSON.stringify(body), headers: { origin: 'https://aleksamois.ru', 'x-forwarded-for': ip } })
const stylist = { name: 'Синтетический тест', contact: '+79990000000', answers: [{ section: 'Данные клиентки', question: 'Возраст', value: '32' }, { section: 'Стиль', question: 'Предпочтения', value: ['Синтетический вариант A','Синтетический вариант B'] }], photos: [] }
const before = records.length
assert.equal((await sendStylist(stylist, '192.0.2.104')).statusCode, 400)
assert.equal(records.length, before)
const approved = { ...stylist, consent: true, consentVersion: 'stylist-2026-12-06', adult: true, photoConsent: false }
assert.equal((await sendStylist(approved, '192.0.2.105')).statusCode, 200)
assert.equal(records.at(-1)['31'], true)
assert.match(records.at(-1)['28'], /stylist-2026-12-06/)
assert.match(records.at(-1)['28'], /Синтетический вариант A, Синтетический вариант B/)
assert.equal((await sendStylist({ ...approved, answers: [{ section: 'Данные клиентки', question: 'Возраст', value: '17' }] }, '192.0.2.106')).statusCode, 400)
assert.equal((await sendStylist({ ...approved, photos: [{ slotId: 'face', slotLabel: 'synthetic', path: 'synthetic.jpg' }] }, '192.0.2.107')).statusCode, 400)
const upload = await handleRequest({ path: '/upload-url', rawBody: JSON.stringify({ fileName: 'synthetic.jpg', contentType: 'image/jpeg', size: 10 }), headers: { origin: 'https://aleksamois.ru', 'x-forwarded-for': '192.0.2.108' } })
assert.equal(upload.statusCode, 400)
assert.equal(records[0].test_max, undefined)
const consentTest = {
  name: 'Проверка', phone: '+79990000005', consent: true, consentVersion: '2026-12-06',
  phoneMaxConsentVersion: 'max-phone-2026-12-13-v3',
  formName: 'Телефон +79990000005', pageUrl: 'https://aleksamois.ru/start/?tel=79990000005#contact',
}
const countBefore = records.length
assert.equal((await send(consentTest, '192.0.2.160')).statusCode, 200)
assert.equal(records.length, countBefore + 1)
const recorded = records.at(-1)
assert.equal(recorded.test_max, true)
assert.equal(recorded.test_version, consentTest.phoneMaxConsentVersion)
assert.ok(Date.parse(recorded.test_at))
assert.match(recorded['28'], /2026-12-06/)
assert.match(recorded['28'], /aleksamois\.ru\/start\//)
assert.equal(notices.at(-1).pageUrl, 'https://aleksamois.ru/start/')
assert.equal(JSON.stringify(notices.at(-1)).includes('79990000005'), false)
console.log('PASS: commercial routes, legacy and versioned consent, stylist consent and age, upload gate; no live requests')
