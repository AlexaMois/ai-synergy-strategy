const consentTextVersion = "max-phone-2026-12-07-v1";
const enabledVersion = (import.meta.env.VITE_PHONE_MAX_CONSENT_VERSION as string | undefined)?.trim();
export const phoneMaxConsentVersion = enabledVersion === consentTextVersion ? consentTextVersion : "";

export const phoneMaxConsentInput = "phone-max-consent";

export function phoneMaxConsentPayload(selected: boolean) {
  return selected && phoneMaxConsentVersion
    ? { phoneMaxConsentVersion }
    : {};
}
