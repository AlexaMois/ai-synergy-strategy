import { useEffect, useState } from "react";

const readMetrikaState = () => window.isMetrikaEnabled?.() === true;

const CookieConsent = () => {
  const [analytics, setAnalytics] = useState(readMetrikaState);

  useEffect(() => {
    const sync = () => setAnalytics(readMetrikaState());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <details className="mt-2">
      <summary className="cursor-pointer hover:text-primary transition-colors">
        Настройки cookies
      </summary>
      <p className="mt-2">Яндекс Метрика измеряет посещаемость сайта.</p>
      <p role="status" className="mt-1">
        Аналитика: {analytics ? "включена" : "выключена"}
      </p>
      <button
        type="button"
        className="mt-1 underline underline-offset-4 hover:text-primary"
        onClick={() => {
          if (window.setMetrikaEnabled?.(!analytics)) setAnalytics(!analytics);
        }}
      >
        {analytics ? "Отключить аналитику" : "Включить аналитику"}
      </button>
    </details>
  );
};

export default CookieConsent;
