export function withPhoneMaxConsent(values, offeredVersion, hasPhone, settings, now = () => new Date()) {
  const { field, versionField, atField, version } = settings
  const fields = [field, versionField, atField]
  if (!hasPhone || !version || offeredVersion !== version || values['31'] !== true ||
      new Set(fields).size !== fields.length ||
      fields.some((id) => !id || !/^[a-zA-Z0-9_]+$/.test(id) || Object.hasOwn(values, id))) {
    return values
  }
  return { ...values, [field]: true, [versionField]: version, [atField]: now().toISOString() }
}
