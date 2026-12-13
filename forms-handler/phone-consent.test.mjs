import assert from 'node:assert/strict'
import test from 'node:test'
import { withPhoneMaxConsent } from './phone-consent.mjs'

const settings = { field: 'max_phone', versionField: 'max_phone_revision', atField: 'max_phone_time', version: 'v1' }
const source = { '4': [{ contact: '+70000000000' }], '31': true }
const now = () => new Date('2026-12-07T10:17:00.000Z')

test('one CRM write contains all consent fields and a server timestamp', () => {
  assert.deepEqual(withPhoneMaxConsent(source, 'v1', true, settings, now), {
    ...source, max_phone: true, max_phone_revision: 'v1', max_phone_time: '2026-12-07T10:17:00.000Z',
  })
})

test('optional consent and unsupported versions leave the original submission unchanged', () => {
  for (const [version, hasPhone, config] of [
    [undefined, true, settings], ['v0', true, settings], ['v1', false, settings],
    ['v1', true, { ...settings, field: '31' }], ['v1', true, { ...settings, atField: undefined }],
  ]) {
    assert.equal(withPhoneMaxConsent(source, version, hasPhone, config, now), source)
  }
})
