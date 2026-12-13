import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, X, Phone, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DisabledLink from "@/components/DisabledLink";
import logoHorizontal from "@/assets/logo-horizontal.png";
import { trackCTAClick } from "@/utils/analytics";
import { setContactIntent } from "@/lib/contactIntent";

// Preload page on hover for instant navigation
const preloadPage = (path: string) => {
  switch (path) {
    case '/start':
      import('../pages/start/StartPage');
      break;
    case '/services':
      import('../pages/ServicesPage');
      break;
    case '/cases':
      import('../pages/CasesPage');
      break;
    case '/about':
      import('../pages/About');
      break;
    case '/materials/resources':
      import('../pages/ResourcesPage');
      break;
    case '/materials/blog':
      import('../pages/Blog');
      break;
    case '/portal':
      import('../pages/portal/PortalPage');
      break;
  }
};
interface NavLink {
  href: string;
  label: string;
  isScroll: boolean;
  submenu?: {
    href: string;
    label: string;
  }[];
}
const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [mobileOpenSubmenu, setMobileOpenSubmenu] = useState<string | null>(null);
  const submenuTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const phoneNumber = "+7 995 078 88 37";
  const phoneLink = "tel:+79950788837";
  const isNeurostylist = location.pathname.startsWith("/neurostylist");
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 50);
          const sections = ["services", "how", "cases", "about", "methodology", "interviews", "contact"];
          const scrollPosition = window.scrollY + 100;
          for (const section of sections) {
            const element = document.getElementById(section);
            if (element) {
              const offsetTop = element.offsetTop;
              const offsetBottom = offsetTop + element.offsetHeight;
              if (scrollPosition >= offsetTop && scrollPosition < offsetBottom) {
                setActiveSection(`#${section}`);
                break;
              }
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, {
      passive: true
    });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const trigger = document.activeElement as HTMLElement | null;
    const drawer = document.getElementById("mobile-navigation");
    document.body.style.overflow = "hidden";
    const closeIfModal = () => {
      if (document.querySelector("[role='dialog'][data-state='open'], [role='alertdialog'][data-state='open'], dialog[open]")) setIsMobileMenuOpen(false);
    };
    const observer = new MutationObserver(closeIfModal);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state", "open"] });
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setIsMobileMenuOpen(false); return; }
      if (event.key !== "Tab") return;
      const items = [trigger, ...Array.from(drawer?.querySelectorAll<HTMLElement>("a[href],button:not([disabled])") ?? [])].filter((node): node is HTMLElement => !!node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden");
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", keys);
    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", keys);
      document.body.style.overflow = previousOverflow;
      if (!document.querySelector("[role='dialog'][data-state='open'],dialog[open]")) trigger?.focus({ preventScroll: true });
    };
  }, [isMobileMenuOpen]);
  const navLinks: NavLink[] = [
    {"href":"/start","label":"С чего начать","isScroll":false},
    {"href":"/services","label":"Продукты и автоматизация","isScroll":false,"submenu":[{"href":"/services/neurotenderolog","label":"НейроТендеролог"},{"href":"/products/knowledge-management","label":"Корпоративный портал знаний"},{"href":"/ai-agents","label":"ИИ-агенты для бизнеса"},{"href":"/services/automation","label":"Комплексная автоматизация"},{"href":"/services/automation#adaptation","label":"Адаптация действующих систем"}]},
    {"href":"/expert","label":"Экспертная работа","isScroll":false,"submenu":[{"href":"/expert#onsite","label":"Экспертная консультация"},{"href":"/services/digital-audit","label":"Комплексный аудит"},{"href":"/services/digital-tools-program","label":"Корпоративное обучение"},{"href":"/expert#dpo","label":"ДПО"}]},
    {"href":"/cases","label":"Кейсы","isScroll":false},
    {"href":"/about","label":"Об Александре","isScroll":false}
  ];
  const scrollToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    setContactIntent(null);
    trackCTAClick({ location: 'navigation' });
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${href}`);
      return;
    }
    const element = document.querySelector(href);
    if (element) {
      const navHeight = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navHeight;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const handleTouchEnd = () => {
    if (touchStart - touchEnd < -75) {
      setIsMobileMenuOpen(false);
    }
  };
  const handleMouseEnter = (label: string, href?: string) => {
    if (submenuTimeoutRef.current) {
      clearTimeout(submenuTimeoutRef.current);
    }
    setOpenSubmenu(label);
    // Preload main page if available
    if (href && href !== '#') {
      preloadPage(href);
    }
  };
  const handleMouseLeave = () => {
    submenuTimeoutRef.current = setTimeout(() => {
      setOpenSubmenu(null);
    }, 150);
  };
  const handleLinkHover = useCallback((href: string) => {
    preloadPage(href);
  }, []);
  const toggleMobileSubmenu = (label: string) => {
    setMobileOpenSubmenu(mobileOpenSubmenu === label ? null : label);
  };
  const tenderHeader = /^\/(services|cases)\/neurotenderolog\/?$/.test(location.pathname);
  const mobileMenuButton = (
    <button className={`lg:hidden ${tenderHeader ? "shrink-0" : "fixed top-3 right-4 z-[70]"} text-foreground
                   pointer-events-auto touch-manipulation
                   w-10 h-10 flex items-center justify-center
                   bg-card rounded-full shadow-soft border border-border
                   transition-colors duration-200`} onClick={() => { if (isMobileMenuOpen || !document.querySelector("[role='dialog'][data-state='open'], [role='alertdialog'][data-state='open'], dialog[open]")) setIsMobileMenuOpen(!isMobileMenuOpen); }} aria-label="Открыть или закрыть меню" aria-expanded={isMobileMenuOpen} aria-controls="mobile-navigation">
      {isMobileMenuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
    </button>
  );

  return <>
    {isNeurostylist && (
      <style>{`
        header.ns-dark-nav .text-foreground { color: #F7EDE3 !important; }
        header.ns-dark-nav .hover\\:text-primary:hover { color: #D4956A !important; }
        header.ns-dark-nav .text-primary { color: #D4956A !important; }
        header.ns-dark-nav img[alt="Нейрорешения"] { filter: brightness(0) invert(1); opacity: 0.95; }
        header.ns-dark-nav .bg-card { background-color: #1f0d1a !important; }
        header.ns-dark-nav .border-border { border-color: rgba(247,237,227,0.12) !important; }
        header.ns-dark-nav .bg-muted { background-color: rgba(247,237,227,0.08) !important; }
        header.ns-dark-nav button.bg-primary,
        header.ns-dark-nav a.bg-primary {
          background-color: #D4956A !important;
          color: #1f0d1a !important;
        }
        header.ns-dark-nav button.bg-primary:hover,
        header.ns-dark-nav a.bg-primary:hover { background-color: #C07040 !important; }
        header.ns-dark-nav .after\\:bg-primary::after { background-color: #D4956A !important; }
      `}</style>
    )}
    {/* Desktop Header */}
    <header
      data-site-header
      className={`fixed top-0 left-0 right-0 ${tenderHeader && isMobileMenuOpen ? "z-[65]" : "z-50"} transition-all duration-300 border-b ${
        isNeurostylist
          ? "ns-dark-nav bg-[#1a0a16]/90 backdrop-blur-md border-white/10 text-[#F7EDE3]"
          : "bg-card border-border"
      } ${isScrolled ? "shadow-soft" : ""}`}
    >
      {/* Row 1: Navigation */}
      <div className="container mx-auto px-4">
        <div className="hidden lg:flex items-center justify-between h-20">
          <div className="flex min-w-0 items-center gap-3 xl:gap-5">
            <Link to="/" className="flex items-center overflow-visible">
              <img src={logoHorizontal} alt="Нейрорешения" className="h-40 xl:h-48 w-auto object-contain shrink-0" width={320} height={160} />
            </Link>

            <nav aria-label="Основное меню" className="flex min-w-0 flex-nowrap items-center gap-x-3 whitespace-nowrap xl:gap-x-4">
              {navLinks.map(link => {
                if (link.submenu) {
                  return <div key={link.href} className="relative" onMouseEnter={() => handleMouseEnter(link.label, link.href)} onMouseLeave={handleMouseLeave} onFocus={() => handleMouseEnter(link.label, link.href)} onBlur={e => { if (!e.currentTarget.matches(":hover") && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenSubmenu(null); }}>
                      <DisabledLink to={link.href} onMouseEnter={() => handleLinkHover(link.href)} className={`flex items-center gap-1 transition-colors duration-200 text-base font-medium relative py-2 ${location.pathname === link.href || link.submenu.some(s => location.pathname === s.href.split("#")[0]) ? "text-primary font-semibold" : "text-foreground hover:text-primary"}`}>
                        {link.label}
                        <ChevronDown size={16} className={`transition-transform duration-200 ${openSubmenu === link.label ? 'rotate-180' : ''}`} />
                      </DisabledLink>
                      
                      {/* Dropdown */}
                      <div className={`absolute top-full left-0 bg-card border border-border rounded-xl shadow-card py-2 min-w-[300px] max-h-[calc(100dvh-6rem)] overflow-y-auto whitespace-normal ${openSubmenu === link.label ? 'visible' : 'invisible'}`}>
                        {link.submenu.map(subItem => <DisabledLink key={subItem.label} to={subItem.href} className={`block px-4 py-2 text-sm font-medium transition-colors duration-200 ${location.pathname + location.hash === subItem.href ? "text-primary bg-muted" : "text-foreground hover:text-primary hover:bg-muted"}`} onClick={() => setOpenSubmenu(null)} onMouseEnter={() => handleLinkHover(subItem.href)}>
                            {subItem.label}
                          </DisabledLink>)}
                      </div>
                    </div>;
                }
                return link.isScroll ? <a key={link.href} href={link.href} onClick={e => scrollToSection(e, link.href)} className={`transition-colors duration-200 text-base font-medium relative py-2 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 after:ease-out after:rounded-full ${activeSection === link.href ? "text-primary after:w-full after:opacity-100 font-semibold" : "text-foreground hover:text-primary after:w-0 after:opacity-0 hover:after:w-full hover:after:opacity-50"}`}>
                    {link.label}
                  </a> : <DisabledLink key={link.href} to={link.href} className={`transition-colors duration-200 text-base font-medium relative py-2 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 after:ease-out after:rounded-full ${location.pathname === link.href || location.pathname.startsWith(link.href + '/') ? "text-primary after:w-full after:opacity-100 font-semibold" : "text-foreground hover:text-primary after:w-0 after:opacity-0 hover:after:w-full hover:after:opacity-50"}`}>
                    {link.label}
                  </DisabledLink>;
              })}
            </nav>
          </div>
          
          {/* Phone number and CTA button on the right */}
          <div className="flex shrink-0 items-center gap-2 xl:gap-3">
            <a href={phoneLink} className="flex shrink-0 items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors">
              <Phone className="h-4 w-4" strokeWidth={1.5} />
              <span className="sr-only 2xl:not-sr-only">{phoneNumber}</span>
            </a>
            <Button size="sm" className="bt-header-cta" onClick={scrollToContact}>
              Обсудить задачу
            </Button>
          </div>
        </div>
      </div>


      {/* Mobile Header Row */}
      <div className="lg:hidden">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <Link to="/" aria-label="На главную" className="flex h-14 items-center overflow-hidden">
              <img src={logoHorizontal} alt="Нейрорешения" className="h-32 w-auto" width={256} height={128} />
            </Link>
            {tenderHeader && mobileMenuButton}
          </div>
        </div>
      </div>
    </header>

    {!tenderHeader && mobileMenuButton}

    {/* Mobile Menu Backdrop */}
    {isMobileMenuOpen && <div className="fixed inset-0 bg-foreground/20 z-[55] lg:hidden animate-fade-in" onClick={() => setIsMobileMenuOpen(false)} />}

    {/* Mobile Navigation Drawer */}
    <div id="mobile-navigation" data-bt-menu-open={isMobileMenuOpen} className={`${isNeurostylist ? "" : "bt-global-ui"} fixed top-0 right-0 h-full w-[280px] bg-card shadow-card z-[60] lg:hidden transition-transform duration-300 ease-out border-l border-border ${isMobileMenuOpen ? "translate-x-0 visible" : "translate-x-full invisible"}`} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      <div className="flex flex-col h-full pt-20 p-6 overflow-y-auto">
        <nav aria-label="Мобильное меню" className="space-y-1 flex-1">
          {navLinks.map((link, index) => {
            if (link.submenu) {
              return <div key={link.href} className={`${isMobileMenuOpen ? 'animate-fade-in-up' : ''}`} style={{
                animationDelay: `${index * 50}ms`
              }}>
                  <button onClick={() => toggleMobileSubmenu(link.label)} aria-expanded={mobileOpenSubmenu === link.label} className={`flex items-center justify-between w-full py-3 px-4 rounded-xl transition-colors duration-200 font-medium ${link.submenu.some(s => location.pathname === s.href.split("#")[0]) ? "text-primary bg-muted" : "text-foreground hover:text-primary hover:bg-muted"}`}>
                    {link.label}
                    <ChevronDown size={18} className={`transition-transform duration-200 ${mobileOpenSubmenu === link.label ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {/* Mobile submenu */}
                  <div className={`overflow-hidden transition-all duration-300 ${mobileOpenSubmenu === link.label ? 'max-h-[800px]' : 'max-h-0 invisible'}`}>
                    <div className="pl-4 pt-1 space-y-1">
                      {link.submenu.map(subItem => <DisabledLink key={subItem.label} to={subItem.href} onClick={() => setIsMobileMenuOpen(false)} className={`block py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200 ${location.pathname + location.hash === subItem.href ? "text-primary bg-muted" : "text-foreground hover:text-primary hover:bg-muted"}`}>
                          {subItem.label}
                        </DisabledLink>)}
                    </div>
                  </div>
                </div>;
            }
            return link.isScroll ? <a key={link.href} href={link.href} onClick={e => scrollToSection(e, link.href)} className={`block py-3 px-4 rounded-xl transition-colors duration-200 font-medium ${activeSection === link.href ? (isNeurostylist ? "text-[#212121] bg-primary" : "text-white bg-[#212121]") : "text-foreground hover:text-primary hover:bg-muted"} ${isMobileMenuOpen ? 'animate-fade-in-up' : ''}`} style={{
              animationDelay: `${index * 50}ms`
            }}>
                {link.label}
              </a> : <DisabledLink key={link.href} to={link.href} onClick={() => setIsMobileMenuOpen(false)} className={`block py-3 px-4 rounded-xl transition-colors duration-200 font-medium ${location.pathname === link.href || location.pathname.startsWith(link.href + '/') ? (isNeurostylist ? "text-[#212121] bg-primary" : "text-white bg-[#212121]") : "text-foreground hover:text-primary hover:bg-muted"} ${isMobileMenuOpen ? 'animate-fade-in-up' : ''}`} style={{
              animationDelay: `${index * 50}ms`
            }}>
                {link.label}
              </DisabledLink>;
          })}
        </nav>
        
        {/* Phone number and CTA in mobile menu */}
        <div className="border-t border-border mt-4 pt-4 space-y-3">
          <a href={phoneLink} className="flex items-center gap-2 py-3 px-4 rounded-xl text-foreground hover:text-primary hover:bg-muted transition-colors duration-200 font-medium">
            <Phone className="h-5 w-5" strokeWidth={1.5} />
            {phoneNumber}
          </a>
          <Button size="sm" className="w-full bt-header-cta" onClick={scrollToContact}>
            Обсудить задачу
          </Button>
        </div>
      </div>
    </div>
  </>;
};
export default Navigation;