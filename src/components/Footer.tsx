import { Link, useNavigate, useLocation } from "react-router-dom";
import { Phone, Mail, MapPin, GraduationCap } from "lucide-react";
const MaxIcon = ({ className }: { className?: string }) => (
  <img src="/max-icon.svg" alt="" aria-hidden="true" width={16} height={16} className={className} loading="lazy" />
);
import DisabledLink from "@/components/DisabledLink";
import Contact from "@/components/Contact";
import Partners from "@/components/Partners";
const Footer = ({ showContact = true }: { showContact?: boolean }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const hash = href.includes('#') ? href.split('#')[1] : '';
    if (!hash) return;
    if (location.pathname !== '/') {
      navigate(`/#${hash}`);
      return;
    }
    const element = document.querySelector(`#${hash}`);
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  };
  return <>
    {showContact && <Contact />}
    {location.pathname !== '/' && <Partners placement="after-contact" />}
    <footer className="bg-dark-bg text-background py-12">
      <div className="container mx-auto px-4">
        {/* Основная информация */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-8">
          {/* Колонка 1: О компании */}
          <div>
            <p className="text-xl font-bold mb-2">Александра Моисеева</p>
            <p className="text-background/80 text-base leading-relaxed">
              Независимый инженер и архитектор цифрового развития бизнеса<br />
              Даю честную оценку, считаю экономику и заранее определяю критерии результата<br />
            </p>
          </div>

          {/* Колонка 2: Навигация */}
          <div>
            <p className="text-lg font-semibold mb-4">Навигация</p>
            <div className="flex flex-col gap-2 text-background/80 text-sm">
              <DisabledLink to="/start" className="hover:text-primary transition-colors">С чего начать</DisabledLink>
              <DisabledLink to="/services" className="hover:text-primary transition-colors">Все решения</DisabledLink>
              <DisabledLink to="/products" className="hover:text-primary transition-colors">Продукты</DisabledLink>
              <DisabledLink to="/mini-agents" className="hover:text-primary transition-colors">Готовые мини-агенты</DisabledLink>
              <DisabledLink to="/ai-agents" className="hover:text-primary transition-colors">ИИ-агенты для бизнеса</DisabledLink>
              <DisabledLink to="/services/automation" className="hover:text-primary transition-colors">Автоматизация</DisabledLink>
              <DisabledLink to="/expert" className="hover:text-primary transition-colors">Экспертная работа</DisabledLink>
              <DisabledLink to="/cases" className="hover:text-primary transition-colors">Кейсы</DisabledLink>
              <DisabledLink to="/about" className="hover:text-primary transition-colors">Об Александре</DisabledLink>
              <DisabledLink to="/materials" className="hover:text-primary transition-colors">Материалы</DisabledLink>
              <DisabledLink to="/materials/blog" className="hover:text-primary transition-colors">Блог</DisabledLink>
              <DisabledLink to="/pricing" className="hover:text-primary transition-colors">Цены</DisabledLink>
              <DisabledLink to="/faq" className="hover:text-primary transition-colors">FAQ</DisabledLink>
              <a href="#contact" className="hover:text-primary transition-colors">Контакты</a>
            </div>
          </div>

          {/* Колонка 3: Контакты */}
          <div>
            <p className="text-lg font-semibold mb-4">Контакты</p>
            <div className="flex flex-col gap-3 text-background/80">
              <a href="tel:+79950788837" className="flex items-center gap-2 text-base hover:text-primary transition-colors">
                <Phone className="w-4 h-4 text-primary" strokeWidth={1.5} />
                +7 995 078 88 37
              </a>
              <a href="mailto:ai@aleksamois.ru" className="flex items-center gap-2 text-sm hover:text-primary transition-colors">
                <Mail className="w-4 h-4 text-primary" strokeWidth={1.5} />
                ai@aleksamois.ru
              </a>
              <a href="https://max.ru/id245906802500_biz" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm hover:text-primary transition-colors">
                <MaxIcon className="w-4 h-4 flex-shrink-0" />
                Канал в MAX
              </a>
              <a href="https://aleksamois.ru/max" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm hover:text-primary transition-colors">
                <MaxIcon className="w-4 h-4 flex-shrink-0" />
                Написать в MAX
              </a>
              <a href="https://yandex.ru/maps/org/neyroresheniya/57044710830/reviews/?ll=92.837947%2C56.021930&z=16" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-background/60 text-sm pt-2 hover:text-primary transition-colors">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0" strokeWidth={1.5} />
                <span>
                  Красноярск, ул. Красной Гвардии, 24, офис 224<br />
                  <span className="text-background/50">(работаю очно и дистанционно по России)</span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Сертификаты и документы */}
        <div className="border-t border-background/20 pt-6 mb-6">
          <div className="grid sm:grid-cols-2 gap-6 text-sm text-background/70">
            {/* Сертификаты */}
            <div>
              <p className="text-background/90 font-medium mb-2">Сертификаты</p>
              <p><Link to="/about#qualifications" className="inline-flex items-center gap-1 text-primary hover:text-primary/80 transition-colors"><GraduationCap className="w-4 h-4" />Дипломированный специалист по ИИ →</Link> / Член ОПОРА РОССИИ / Резидент КРИТБИ</p>
            </div>

            {/* Юридические документы */}
            <div>
              <p className="text-background/90 font-medium mb-2">Юридические документы</p>
              <div className="flex flex-col gap-1">
                <Link to="/legal/consent" className="hover:text-primary transition-colors">
                  Согласие на обработку персональных данных
                </Link>
                <Link to="/legal/privacy-policy" className="hover:text-primary transition-colors">
                  Политика в отношении обработки персональных данных
                </Link>
                <Link to="/legal/cookies" className="hover:text-primary transition-colors">
                  Политика использования cookies
                </Link>
                <Link to="/legal/terms" className="hover:text-primary transition-colors">
                  Договор-оферта
                </Link>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}
                  className="text-left hover:text-primary transition-colors"
                >
                  Настройки cookies
                </button>
              </div>
              <p className="mt-3 text-background/50 text-xs">
                ИП Моисеева А.А. / ИНН 245906802500 / ОГРНИП 323246800027635
              </p>
            </div>
          </div>
        </div>

        {/* Копирайт */}
        <div className="border-t border-background/20 pt-6 text-center text-background/60 text-sm">
          <p>© ИП Моисеева Александра Алексеевна, 2023–2026. Все права защищены.</p>
        </div>
      </div>
    </footer>
  </>;
};
export default Footer;