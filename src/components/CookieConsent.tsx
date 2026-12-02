import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAnalyticsChoice } from "@/utils/analytics";

const CONSENT_TTL_MS = 365 * 86400000;

const CONSENT_CHANGE_EVENT = "website-cookie-choice";

const CookieConsent = ({ banner = false }: { banner?: boolean }) => {
  const [choice, setChoice] = useState(getAnalyticsChoice);
  const [dismissed, setDismissed] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const analytics = choice === true;

  useEffect(() => {
    const sync = () => setChoice(getAnalyticsChoice());
    window.addEventListener(CONSENT_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!banner || choice !== null) return;
    try {
      if (sessionStorage.getItem("metrika_notice_seen")) {
        setDismissed(true);
        return;
      }
    } catch { /* The notice can still close for this page. */ }
    const timer = window.setTimeout(() => {
      setDismissed(true);
      try { sessionStorage.setItem("metrika_notice_seen", "1"); }
      catch { /* Continue without session storage. */ }
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [banner, choice]);

  const saveConsent = (allowed: boolean) => {
    const now = Date.now();
    try {
      localStorage.setItem("cookie_consent", JSON.stringify({
        version: "v3",
        policyVersion: "2026-12-01",
        consent: { necessary: true, analytics: allowed },
        savedAt: new Date(now).toISOString(),
        expiresAt: new Date(now + CONSENT_TTL_MS).toISOString(),
      }));
    } catch {
      setStorageError(true);
      return;
    }
    setStorageError(false);
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
    if (allowed) window.loadAnalytics?.();
    else window.disableAnalytics?.();
  };

  if (banner) {
    if (choice !== null || dismissed) return null;
    return (
      <aside
        aria-label="Аналитика сайта"
        className="fixed inset-x-3 bottom-28 z-40 rounded-2xl border border-[#d9d9d9] bg-white p-4 text-[#212121] shadow-plate-lg sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-96"
      >
        <p className="text-sm leading-5">
          Яндекс Метрика помогает оценить, какие страницы полезны посетителям.{" "}
          <Link to="/legal/cookies#metrika" className="underline underline-offset-2">Условия аналитики</Link>
        </p>
        <button
          type="button"
          className="mt-3 min-h-11 rounded-full bg-[#212121] px-4 text-sm font-semibold text-white hover:bg-[#363636] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#212121]"
          onClick={() => saveConsent(true)}
        >
          Разрешить аналитику Яндекса
        </button>
        {storageError && <p role="status" className="mt-2 text-sm">Браузер заблокировал сохранение выбора.</p>}
      </aside>
    );
  }

  return (
    <details className="mt-2">
      <summary className="cursor-pointer hover:text-primary transition-colors">
        Настройки файлов браузера
      </summary>
      <p className="mt-2">Яндекс Метрика включается после вашего выбора. <Link to="/legal/cookies#metrika" className="underline">Условия аналитики</Link></p>
      <p role="status" className="mt-1">
        Аналитика: {analytics ? "включена" : "выключена"}
      </p>
      <button
        type="button"
        className="mt-1 underline underline-offset-4 hover:text-primary"
        onClick={() => saveConsent(!analytics)}
      >
        {analytics ? "Отключить аналитику" : "Разрешить аналитику"}
      </button>
      {storageError && <p role="status">Браузер заблокировал сохранение выбора.</p>}
    </details>
  );
};

export default CookieConsent;
