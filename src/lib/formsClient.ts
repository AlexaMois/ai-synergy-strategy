import { getLeadAttribution, trackCommercialGoal } from "@/utils/analytics";

// Единая точка отправки всех форм сайта.
//
// Этап 2 (постоянная схема): все формы уходят только на обработчик в Yandex Cloud
// (ru-central1, https://forms.aleksamois.ru) → Bpium → MAX (бот «НейроСекретарь», только номер записи).
// Автоматического возврата к иностранному маршруту нет: если VITE_FORMS_BASE_URL не задан,
// отправка завершается безопасной ошибкой и данные никуда не уходят.

export type FormsEndpoint = "short-lead" | "diagnostic" | "stylist-lead";

const BASE = (import.meta.env.VITE_FORMS_BASE_URL as string | undefined)?.replace(/\/+$/, "") || "";

export const isRuFormsRouteEnabled = () => BASE.length > 0;

export interface FormsResult<T = Record<string, unknown>> {
  ok: boolean;
  recordId?: string;
  duplicate?: boolean;
  error?: string;
  fields?: Record<string, string[]>;
  data?: T;
}

const GENERIC_ERROR =
  "Повторите отправку заявки или напишите на ai@aleksamois.ru";

const NOT_CONFIGURED_ERROR =
  "Отправка форм временно недоступна. Напишите на ai@aleksamois.ru или в MAX.";

export async function submitForm(
  endpoint: FormsEndpoint,
  body: Record<string, unknown>,
): Promise<FormsResult> {
  if (!BASE) return { ok: false, error: NOT_CONFIGURED_ERROR };
  // Сервер повторяет проверку. До fetch не создаём запись и не отправляем цель.
  const contact = endpoint === "stylist-lead" ? body.contact : body.phone;
  const raw = typeof contact === "string" ? contact.trim() : "";
  const digits = raw.replace(/\D/g, "");
  const phoneRequired = endpoint !== "stylist-lead" || body.contact_type === "phone" ||
    (/^\+?[\d ()-]+$/.test(raw) && body.contact_type !== "email");
  if (phoneRequired && (!/^\+?[\d ()\u00a0.-]+$/.test(raw) || !(raw.startsWith("+")
    ? /^[1-9]\d{9,14}$/.test(digits) && (!digits.startsWith("7") || digits.length === 11)
    : /^(?:[78]\d{10}|[1-9]\d{9})$/.test(digits)))) {
    const field = endpoint === "stylist-lead" ? "contact" : "phone";
    const error = "Некорректный номер телефона";
    return { ok: false, error, fields: { [field]: [error] } };
  }
  if (endpoint === "stylist-lead") {
    const answered = Array.isArray(body.answers) && body.answers.some((answer: unknown) => {
      if (!answer || typeof answer !== "object") return false;
      const item = answer as Record<string, unknown>;
      return typeof item.question === "string" && item.question.trim().length >= 3 &&
        typeof item.value === "string" && !!item.value.trim();
    });
    if (!answered) return { ok: false, error: "Проверьте заполнение полей", fields: { answers: ["Проверьте заполнение полей"] } };
  }
  if (endpoint === "short-lead" && !body.offerId) {
    const task = typeof body.task === "string" ? body.task.trim() : "";
    if (!task && body.formName === "Заказать звонок") {
      body = { ...body, task: "Заказ обратного звонка" };
    } else if (!/\p{L}/u.test(task) || !/[\p{L}\d]{2}/u.test(task) || task === "Заявка с сайта: запрос не указан") {
      const error = "Опишите задачу";
      return { ok: false, error, fields: { task: [error] } };
    }
  }
  try {
    // Страница отправки — единственное дополнительное поле для уведомления в MAX (без ПДн).
    const pageUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}`
        : "";
    const res = await fetch(`${BASE}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageUrl, ...body, ...(endpoint === "short-lead" || endpoint === "diagnostic" ? getLeadAttribution() : {}) }),
    });
    const payload = (await res.json().catch(() => null)) as FormsResult | null;
    if (!res.ok || !payload?.ok) {
      return { ok: false, error: payload?.error || GENERIC_ERROR, fields: payload?.fields };
    }
    if (payload.recordId && !payload.duplicate) {
      trackCommercialGoal(body.test_mode === true ? "lead_recorded_test" : "lead_recorded");
    }
    return payload;
  } catch {
    return { ok: false, error: "Сервис временно недоступен. Попробуйте позже." };
  }
}

export async function checkPhotoUploads(signal: AbortSignal): Promise<boolean> {
  if (!BASE) return false;
  const response = await fetch(BASE + "/upload-status", {
    method: "POST",
    signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
  });
  return response.ok && (await response.json()).enabled === true;
}

export interface UploadResult {
  ok: boolean;
  path?: string;
  error?: string;
}

/** Загрузка фото анкеты в Object Storage (ru-central1) по предподписанной ссылке. */
export async function uploadFormFile(file: File, contentType: string): Promise<UploadResult> {
  if (!BASE) return { ok: false, error: NOT_CONFIGURED_ERROR };
  try {
    const signRes = await fetch(`${BASE}/upload-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName: file.name || "photo.jpg", contentType, size: file.size }),
    });
    const signed = (await signRes.json().catch(() => null)) as
      | { ok?: boolean; url?: string; key?: string; error?: string }
      | null;
    if (!signRes.ok || !signed?.url || !signed?.key) {
      return { ok: false, error: signed?.error || "Ошибка подготовки загрузки фото" };
    }
    const put = await fetch(signed.url, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      body: file,
    });
    if (!put.ok) return { ok: false, error: "Ошибка загрузки фото. Повторите попытку." };
    return { ok: true, path: signed.key };
  } catch {
    return { ok: false, error: "Проверьте подключение к интернету и повторите загрузку фото." };
  }
}
