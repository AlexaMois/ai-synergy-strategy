import { useState } from "react";
import { hasAnalyticsConsent } from "@/utils/analytics";

const CONSENT_TTL_MS = 365 * 86400000;

const CookieConsent = () => {
  const [analytics, setAnalytics] = useState(hasAnalyticsConsent);

  const saveConsent = (allowed: boolean) => {
    const now = Date.now();
    localStorage.setItem("cookie_consent", JSON.stringify({
      version: "v3",
      consent: { necessary: true, analytics: allowed },
      savedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + CONSENT_TTL_MS).toISOString(),
    }));
    setAnalytics(allowed);
    if (allowed) window.loadAnalytics?.();
    else window.disableAnalytics?.();
  };

  return (
    <details className="mt-2">
      <summary className="cursor-pointer hover:text-primary transition-colors">
        Настройки cookies
      </summary>
      <p className="mt-2">Яндекс.Метрика включается с вашего согласия.</p>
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
    </details>
  );
};

export default CookieConsent;
