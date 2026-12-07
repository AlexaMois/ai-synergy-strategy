import { useRef, useState, type FormEvent } from "react";
import PhoneMaxConsent from "@/components/PhoneMaxConsent";
import { phoneMaxConsentInput, phoneMaxConsentPayload } from "@/lib/phoneMaxConsent";
import { Link } from "react-router-dom";
import PillButton from "@/components/PillButton";
import { submitForm } from "@/lib/formsClient";
import { rubles, tenderTrial } from "@/data/tenderCommercial";

export const tenderTrialAction = `Попробовать за ${rubles(tenderTrial.price)}`;

export default function TenderTrialForm() {
  const active = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current || status === "sent") return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const messenger = data.get("messenger");
    const digits = phone.replace(/\D/g, "");

    if (!name || !company || !/^[+\d()\s-]+$/.test(phone) || digits.length < 10 || digits.length > 15
      || (messenger !== "MAX" && messenger !== "Telegram") || data.get("consent") !== "on") {
      setError("Проверьте имя, название компании, телефон, мессенджер и согласие.");
      return;
    }

    active.current = true;
    setError("");
    setStatus("sending");
    const result = await submitForm("short-lead", {
      name, company, phone,
      offerId: "product-neurotenderolog",
      format: "connect",
      sourcePath: "/services/neurotenderolog",
      formName: "НейроТендеролог · заявка на тестирование",
      task: `Тестирование НейроТендеролога: ${tenderTrial.days} дней за ${rubles(tenderTrial.price)}. Предпочтительный мессенджер: ${messenger}.`,
      consent: true,
      ...phoneMaxConsentPayload(data.get(phoneMaxConsentInput) === "on"),
      website: String(data.get("website") ?? ""),
    });
    active.current = false;
    setStatus(result.ok ? "sent" : "idle");
    if (!result.ok) setError(result.error ?? "Отправка временно недоступна. Попробуйте снова.");
  }

  return (
    <section className="nt-section nt-contact" id="contact" aria-labelledby="nt-contact-title">
      <div>
        <h2 id="nt-contact-title">Проверьте НейроТендеролога на закупках вашей компании</h2>
        <p>Индивидуально настроим поиск, согласуем список получателей и запустим семь дней тестирования.</p>
        <strong className="bt-display-number nt-price">{rubles(tenderTrial.price)}</strong>
        <p>Настройка и тестирование</p>
      </div>
      {status === "sent" ? (
        <div className="nt-order" role="status">
          <h3>Заявка отправлена</h3>
          <p>Свяжемся с вами, чтобы согласовать профиль поиска и порядок оплаты тестирования.</p>
        </div>
      ) : (
        <form className="nt-order" onSubmit={submit} aria-busy={status === "sending"}>
          <label>Ваше имя<input name="name" autoComplete="name" maxLength={150} required /></label>
          <label>Название компании<input name="company" autoComplete="organization" maxLength={200} required /></label>
          <label>Телефон<input name="phone" type="tel" autoComplete="tel" maxLength={30} required /></label>
          <label>Удобный мессенджер
            <select name="messenger" defaultValue="" required>
              <option value="" disabled>Выберите мессенджер</option>
              <option>MAX</option>
              <option>Telegram</option>
            </select>
          </label>
          <div className="nt-trap" aria-hidden="true">
            <label>Сайт<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <div className="nt-consent">
            <input type="checkbox" name="consent" id="nt-consent" required aria-labelledby="nt-consent-text" />
            <label id="nt-consent-text" htmlFor="nt-consent">
              Согласие на обработку персональных данных
            </label>
          </div>
          <Link to="/legal/consent" target="_blank" className="bt-cta-text nt-consent-link">Текст согласия</Link>
          <PhoneMaxConsent />
          {error && <p role="alert" className="nt-error">{error}</p>}
          <PillButton type="submit" disabled={status === "sending"} size="md">
            {status === "sending" ? "Отправляем заявку…" : tenderTrialAction}
          </PillButton>
          <p className="nt-note">Форма отправляет заявку. Анкету и условия оплаты направим после обращения.</p>
        </form>
      )}
    </section>
  );
}
