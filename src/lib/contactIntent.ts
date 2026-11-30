export type IndustryContext = { industry: string; question: string; topic: string; scenarioId?: string };
export type ContactIntent = { kind: "implementation" | "meeting" | "onsite"; offerId?: string; offerLabel?: string; format?: string; licensePlan?: string; sourcePath?: string; assessment?: string; process?: string; source?: "exit_popup"; context?: IndustryContext | null };
const KEY = "aleksamois.contactIntent";
export const INTENT_EVENT = "aleksamois:contact-intent";
export function readContactIntent(): ContactIntent | null {
  try {
    const data = JSON.parse(sessionStorage.getItem(KEY) || "null");
    return data && ["implementation", "onsite"].includes(data.kind) ? data : null;
  } catch { return null; }
}
export function setContactIntent(intent: ContactIntent | null) {
  try {
    if (intent) sessionStorage.setItem(KEY, JSON.stringify(intent));
    else sessionStorage.removeItem(KEY);
  } catch { /* private mode */ }
  window.dispatchEvent(new Event(INTENT_EVENT));
}
export function readIndustryContext(): IndustryContext | null {
  try {
    const value = JSON.parse(sessionStorage.getItem("aleksamois.contactContext") || "null");
    if (!value) return null;
    return { industry: String(value.industry || ""), question: String(value.question || ""), topic: String(value.topic || ""), scenarioId: typeof value.scenarioId === "string" ? value.scenarioId : undefined };
  } catch { return null; }
}

export function setIndustryContext(context: IndustryContext | null) {
  try {
    if (context) sessionStorage.setItem("aleksamois.contactContext", JSON.stringify(context));
    else sessionStorage.removeItem("aleksamois.contactContext");
  } catch { /* storage may be unavailable */ }
  window.dispatchEvent(new CustomEvent("aleksamois:contact-context"));
}

export function intentTask(intent: ContactIntent | null) {
  if (!intent) return "";
  return [
    intent.offerLabel ? `Выбранная услуга: ${intent.offerLabel} (${intent.offerId || ""}).` : intent.kind === "onsite" ? "Экспертная консультация по цифровому развитию бизнеса, 8 000 ₽, один процесс, до 1 часа." : "Запрос на внедрение цифрового решения.",
    intent.format ? `Формат: ${({ online: "Онлайн", onsite: "Выезд в Красноярске", consultation: "Консультация" } as Record<string, string>)[intent.format] ?? intent.format}` : "",
    intent.licensePlan ? `Лицензия: ${intent.licensePlan}` : "",
    intent.sourcePath ? `Источник: ${intent.sourcePath}` : "",
    intent.source === "exit_popup" ? "Источник обращения: всплывающее приглашение к самостоятельной проверке (exit_popup)." : "",
    intent.process ? `Выбранный процесс: ${intent.process}` : "",
    intent.assessment ? `Результат бесплатной проверки:\n${intent.assessment}` : "",
  ].filter(Boolean).join("\n\n");
}