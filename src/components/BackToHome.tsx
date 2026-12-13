import { Home } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const BackToHome = () => {
  const location = useLocation();
  // В мобильной шапке на главную ведёт логотип.
  // Скрываем на главной, на standalone-лендинге /neurostylist и на страницах кейсов
  // (там уже есть хлебные крошки со ссылкой «Главная»)
  if (
    location.pathname === '/' ||
    location.pathname.startsWith('/neurostylist') ||
    location.pathname === '/cases' ||
    location.pathname.startsWith('/cases/')
  ) return null;
  
  const commercialPath = /^(\/products|\/mini-agents|\/ai-agents|\/expert|\/services|\/pricing|\/start|\/faq|\/about|\/materials|\/blog|\/legal)(\/|$)/.test(location.pathname);
  return (
    <Link
      to="/"
      className={"fixed bottom-20 right-6 z-40 bg-accent text-accent-foreground rounded-xl px-4 py-3 shadow-card hover:shadow-hover transition-all duration-300 hidden lg:flex items-center gap-2"+(commercialPath?" bt-floating-home":"")}
      data-floating-home
      aria-label="На главную"
    >
      <Home className="w-5 h-5" />
      <span className="text-sm font-medium">На главную</span>
    </Link>
  );
};

export default BackToHome;
