import CookieConsent from "@/components/CookieConsent";
import { trackCommercialGoal } from "@/utils/analytics";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./black-titanium.css";
import { lazy, Suspense, useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import RouteSeo from "@/components/RouteSeo";
import seoManifest from "@/data/seoRoutes.json";
import ScrollToTop from "@/components/ScrollToTop";
import BackToHome from "@/components/BackToHome";
import Navigation from "@/components/Navigation";
import CallbackModal from "@/components/CallbackModal";
import ExitIntentPopup from "@/components/ExitIntentPopup";

import Index from "./pages/NewHome";
const HomePreview = lazy(() => import("./pages/HomePreview"));
const CommercialSolutions = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.SolutionsPage})));
const ProductsPage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.ProductsPage})));
const KnowledgePage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.KnowledgePage})));
const MiniAgentsPage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.MiniAgentsPage})));
const MiniAgentDetailPage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.MiniAgentDetailPage})));
const AgentsPage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.AgentsPage})));
const HermesPage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.HermesPage})));
const CustomAgentsPage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.CustomAgentsPage})));
const ExpertPage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.ExpertPage})));
const CommercialPricingPage = lazy(() => import("./pages/commercial/CommercialPages").then(m => ({default:m.CommercialPricingPage})));

// Lazy load pages
const StartPage = lazy(() => import("./pages/start/StartPage"));
const IndustryAutomationPage = lazy(() => import("./pages/services/IndustryAutomationPage"));
const AutomationHubPage = lazy(() => import("./pages/services/AutomationHubPage"));
const TenderServicePage = lazy(() => import("./pages/services/TenderServicePage"));
const AiPracticePage = lazy(() => import("./pages/services/AiPracticePage"));
const ServiceDetailPage = lazy(() => import("./pages/services/ServiceDetailPage"));
const PillarPage = lazy(() => import("./pages/services/PillarPage"));
const CasesPage = lazy(() => import("./pages/CasesPage"));
const CaseDetailPage = lazy(() => import("./pages/cases/CaseDetailPage"));
const MaterialsPage = lazy(() => import("./pages/materials/MaterialsPage"));
const Checklist30Page = lazy(() => import("./pages/materials/Checklist30Page"));
const HermesGuidePage = lazy(() => import("./pages/materials/HermesGuidePage"));
const PlaudGuidePage = lazy(() => import("./pages/materials/PlaudGuidePage"));

const LegalPage = lazy(() => import("./pages/legal/LegalPage"));
const About = lazy(() => import("./pages/About"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const ResourcesPage = lazy(() => import("./pages/ResourcesPage"));
const CaseStudyKraypotrebsoyuz = lazy(() => import("./pages/CaseStudyKraypotrebsoyuz"));
const CaseStudyCargoExpress = lazy(() => import("./pages/CaseStudyCargoExpress"));
const Consent = lazy(() => import("./pages/Consent"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const CookiesPolicy = lazy(() => import("./pages/CookiesPolicy"));
const Terms = lazy(() => import("./pages/Terms"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const NewYearGreeting = lazy(() => import("./pages/NewYearGreeting"));
const Redirect = lazy(() => import("./pages/Redirect"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PortalPage = lazy(() => import("./pages/portal/PortalPage"));
const PortalAdminPage = lazy(() => import("./pages/portal/PortalAdminPage"));
const NeurostylistPage = lazy(() => import("./pages/neurostylist/NeurostylistPage"));
const OAuthConsent = lazy(() => import("./pages/OAuthConsent"));

const PortalQueryScope = lazy(() => import("./pages/portal/PortalQueryScope"));

// Minimal spinner loader
const PageLoader = () => (
  <div className="min-h-[50vh] flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const blackTitaniumTemplate = (pathname: string) => {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/services/digital-tools-program") return "commercial";
  if (["/services", "/products", "/mini-agents", "/ai-agents"].includes(path)) return "catalog";
  if (path === "/expert" || path === "/about") return "expert";
  if (path === "/pricing") return "pricing";
  if (path === "/legal" || path.startsWith("/legal/")) return "legal";
  if (path === "/faq" || path === "/materials" || path.startsWith("/materials/") || path === "/blog" || path.startsWith("/blog/")) return "information";
  if (path === "/cases" || path.startsWith("/cases/")) return "case";
  if (["/services/", "/products/", "/mini-agents/", "/ai-agents/"].some(prefix => path.startsWith(prefix))) return "commercial";
  return "";
};
const AppContent = () => {
  const pathname = useLocation().pathname;
  const knownPath = Object.prototype.hasOwnProperty.call(seoManifest.pages, pathname.replace(/\/+$/, "") || "/");
  useEffect(() => {
    window.trackMetrikaPage?.();
  }, [pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href);
      if (url.protocol === "tel:") trackCommercialGoal("click_phone");
      else if (url.hostname === "t.me" || url.hostname === "telegram.me") trackCommercialGoal("click_telegram");
      else if (url.hostname === "max.ru" || (url.origin === location.origin && /^\/max\/?$/.test(url.pathname))) trackCommercialGoal("click_max");
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);
  const template = blackTitaniumTemplate(pathname);
  const framed = Boolean(template) || pathname.replace(/\/+$/, "") === "/start" || pathname.replace(/\/+$/, "") === "/services/digital-tools-program";
  
  return (
    <>
      <Navigation />
      <Suspense fallback={<PageLoader />}>
        <div className={[template ? "bt-site bt-"+template : "", framed ? "site-route-frame" : ""].filter(Boolean).join(" ")} data-bt-template={template || undefined} style={framed ? undefined : {display:"contents"}}>
        <RouteSeo />
        <Routes>
          {/* Main */}
          <Route path="/" element={<Index />} />
          <Route path="/home-preview" element={<HomePreview />} />
          <Route path="/faq" element={<FAQPage />} />
          
          {/* Start */}
          <Route path="/start" element={<StartPage />} />
          <Route path="/start/" element={<StartPage />} />
          
          {/* Services */}
          <Route path="/services" element={<CommercialSolutions />} />
          <Route path="/services/avtomatizaciya-transportnoy-kompanii" element={<IndustryAutomationPage industry="transport" />} />
          <Route path="/services/avtomatizaciya-proizvodstva" element={<IndustryAutomationPage industry="production" />} />
          <Route path="/services/avtomatizaciya-stroitelstva" element={<IndustryAutomationPage industry="construction" />} />
          <Route path="/services/avtomatizaciya-snabzheniya" element={<IndustryAutomationPage industry="supply" />} />
          <Route path="/services/avtomatizaciya-otdela-prodazh" element={<IndustryAutomationPage industry="sales" />} />
          <Route path="/services/automation" element={<AutomationHubPage />} />
          <Route path="/services/ai-practice" element={<AiPracticePage />} />
          <Route path="/services/neurotenderolog" element={<TenderServicePage />} />
          <Route path="/services/neurotenderolog/" element={<TenderServicePage />} />
          {/* Legacy slugs → 301-style redirects to current service pages */}
          {/* Demo legacy slugs */}
          {/* Pillar SEO pages (поддержка URL с/без trailing slash) */}
          <Route path="/services/avtomatizaciya-biznes-processov" element={<PillarPage />} />
          <Route path="/services/avtomatizaciya-biznes-processov/" element={<PillarPage />} />
          <Route path="/services/cifrovizaciya-biznesa" element={<PillarPage />} />
          <Route path="/services/cifrovizaciya-biznesa/" element={<PillarPage />} />
          <Route path="/services/vnedrenie-ii-v-biznes" element={<PillarPage />} />
          <Route path="/services/vnedrenie-ii-v-biznes/" element={<PillarPage />} />
          <Route path="/services/:slug" element={knownPath ? <ServiceDetailPage /> : <NotFound />} />
          
          {/* Products */}
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/knowledge-management" element={<KnowledgePage />} />
          <Route path="/mini-agents" element={<MiniAgentsPage />} />
          <Route path="/mini-agents/:slug" element={knownPath ? <MiniAgentDetailPage /> : <NotFound />} />
          <Route path="/ai-agents" element={<AgentsPage />} />
          <Route path="/ai-agents/hermes" element={<HermesPage />} />
          <Route path="/ai-agents/custom" element={<CustomAgentsPage />} />
          <Route path="/expert" element={<ExpertPage />} />
          
          {/* Cases */}
          <Route path="/cases" element={<CasesPage />} />
          <Route path="/cases/kraypotrebsoyuz" element={<CaseStudyKraypotrebsoyuz />} />
          <Route path="/cases/cargo-express" element={<CaseStudyCargoExpress />} />
          <Route path="/cases/:slug" element={knownPath ? <CaseDetailPage /> : <NotFound />} />
          
          {/* Materials */}
          <Route path="/materials" element={<MaterialsPage />} />
          <Route path="/materials/blog" element={<Blog />} />
          <Route path="/materials/blog/:slug" element={knownPath ? <BlogPost /> : <NotFound />} />
          <Route path="/materials/checklist-30" element={<Checklist30Page />} />
          <Route path="/materials/hermes-guide" element={<HermesGuidePage />} />
          <Route path="/materials/plaud-guide" element={<PlaudGuidePage />} />
          
          {/* About */}
          <Route path="/about" element={<About />} />
          
          {/* Pricing */}
          <Route path="/pricing" element={<CommercialPricingPage />} />
          
          {/* Legal */}
          <Route path="/legal/consent" element={<Consent />} />
          <Route path="/legal/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/legal/cookies" element={<CookiesPolicy />} />
          <Route path="/legal/terms" element={<Terms />} />
          
          {/* Redirects for old URLs */}
          
          <Route path="/newyear-greeting" element={<NewYearGreeting />} />
          <Route path="/redirect" element={<Redirect />} />
          
          {/* Portal */}
          <Route element={<PortalQueryScope />}>
            <Route path="/portal" element={<PortalPage />} />
            <Route path="/portal/admin" element={<PortalAdminPage />} />
          </Route>

          {/* Neurostylist — продуктовая страница */}
          <Route path="/neurostylist" element={<NeurostylistPage />} />
          <Route path="/neurostylist/" element={<NeurostylistPage />} />

          {/* OAuth consent (managed Supabase OAuth server) */}
          <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />

          {Object.entries(seoManifest.redirects).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </div>
      </Suspense>
      <ExitIntentPopup />
    </>
  );
};

const App = () => (
  <HelmetProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <ScrollToTop />
        <BackToHome />
        <AppContent />
        <CallbackModal />
        <CookieConsent banner />
      </BrowserRouter>
    </TooltipProvider>
  </HelmetProvider>
);

export default App;
