// Yandex.Metrika event tracking utility.
// Google Analytics 4 и Google Tag Manager отключены — события в Google не отправляются.

declare global {
  interface Window {
    loadAnalytics?: () => void;
    disableAnalytics?: () => void;
    trackMetrikaPage?: () => void;
    trackAcquisition?: () => void;
    ym?: (counterId: number, action: string, goalName?: string | object, params?: object) => void;
  }
}

const YANDEX_COUNTER_ID = 106050098;

// ─── Yandex.Metrika goals ───────────────────────────────────────────────────

const ymGoal = (counterId: number, goal: string) => {
  if (hasAnalyticsConsent() && typeof window.ym === 'function') {
    window.ym(counterId, 'reachGoal', goal, acquisitionParams());
  }
};

// Аналитические события отправляются только при согласии на аналитику.
export const getAnalyticsChoice = (): boolean | null => {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("cookie_consent");
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    const savedAt = Date.parse(parsed?.savedAt);
    const expiresAt = Date.parse(parsed?.expiresAt);
    const now = Date.now();
    const withinTtl = Number.isFinite(savedAt) && now >= savedAt && now - savedAt <= 365 * 86400000;
    if (parsed?.version !== "v3" || (!withinTtl && !(expiresAt > now))) return null;
    return typeof parsed?.consent?.analytics === "boolean" ? parsed.consent.analytics : null;
  } catch {
    return null;
  }
};

export const hasAnalyticsConsent = () => getAnalyticsChoice() === true;

export const trackZakazatZvonok = () => {
  ymGoal(YANDEX_COUNTER_ID, 'click_zakazat_zvonok');
};

export const trackCaseFilter = (filterId: string) => {
  if (!hasAnalyticsConsent()) return;
  if (typeof window !== 'undefined' && window.ym) {
    window.ym(YANDEX_COUNTER_ID, 'reachGoal', 'case_filter', { filter: filterId });
  }
};

export const trackCaseOpen = (caseId: string) => {
  if (!hasAnalyticsConsent()) return;
  if (typeof window !== 'undefined' && window.ym) {
    window.ym(YANDEX_COUNTER_ID, 'reachGoal', 'case_open', { case_id: caseId });
  }
};

export const trackCtaPillar = () => {
  ymGoal(YANDEX_COUNTER_ID, 'click_cta_pillar');
};

export const trackPillarToService = () => {
  ymGoal(YANDEX_COUNTER_ID, 'click_pillar_to_service');
};

// ─── UTM Tracking ───────────────────────────────────────────────────────────

const UTM_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

export const captureUTMParams = () => {
  if (typeof window === 'undefined') return;
  
  const params = new URLSearchParams(window.location.search);
  let hasUTM = false;
  
  UTM_PARAMS.forEach(key => {
    const value = params.get(key);
    if (value) {
      sessionStorage.setItem(key, value);
      hasUTM = true;
    }
  });
  
  // Also store referrer if no UTM and no existing referrer saved
  if (!hasUTM && !sessionStorage.getItem('traffic_referrer') && document.referrer) {
    try {
      const referrerHost = new URL(document.referrer).hostname;
      if (referrerHost !== window.location.hostname) {
        sessionStorage.setItem('traffic_referrer', referrerHost);
      }
    } catch {
      // Invalid referrer URL, skip
    }
  }
};

const getUTMData = (): Record<string, string> => {
  const data: Record<string, string> = {};
  
  UTM_PARAMS.forEach(key => {
    const value = sessionStorage.getItem(key);
    if (value) data[key] = value;
  });
  
  const referrer = sessionStorage.getItem('traffic_referrer');
  if (referrer) data['traffic_referrer'] = referrer;
  
  return data;
};

// ─── CTA Tracking ───────────────────────────────────────────────────────────

type CTALocation = 
  | 'hero'
  | 'floating_cta'
  | 'exit_intent'
  | 'contact_form'
  | 'blog_post'
  | 'blog_inline_start'
  | 'blog_inline_hermes'
  | 'plaud_guide_intro'
  | 'plaud_guide_end'
  | 'how_i_work'
  | 'services'
  | 'cases'
  | 'faq'
  | 'pricing'
  | 'navigation'
  | 'footer'
  | 'other';

interface TrackCTAClickParams {
  location: CTALocation;
  buttonText?: string;
  pageUrl?: string;
}

export const trackCTAClick = ({ location, buttonText = 'Заказать звонок', pageUrl }: TrackCTAClickParams) => {
  if (!hasAnalyticsConsent()) return;
  const utmData = getUTMData();

  // Yandex.Metrika goal
  if (typeof window !== 'undefined' && window.ym) {
    window.ym(YANDEX_COUNTER_ID, 'reachGoal', 'cta_click', {
      cta_location: location,
      button_text: buttonText,
      ...utmData,
    });
  }
};

export type ExitPopupGoal =
  | "exit_popup_show"
  | "exit_popup_cta"
  | "exit_popup_dismiss"
  | "diagnostic_start"
  | "diagnostic_complete"
  | "diagnostic_pdf_download"
  | "exit_popup_meeting_click";

export const trackExitPopupEvent = (goal: ExitPopupGoal, source: "exit_popup" | "direct" = "exit_popup") => {
  if (!hasAnalyticsConsent()) return;
  if (typeof window !== "undefined" && window.ym) {
    window.ym(YANDEX_COUNTER_ID, "reachGoal", goal, {
      source,
      page: window.location.pathname,
    });
  }
};

export type FormType = 'contact' | 'diagnostic' | 'checklist' | 'callback' | 'task';

export const trackFormSubmission = (formType: FormType) => {
  if (!hasAnalyticsConsent()) return;
  const utmData = getUTMData();

  // Yandex.Metrika goal
  if (typeof window !== 'undefined' && window.ym) {
    window.ym(YANDEX_COUNTER_ID, 'reachGoal', 'form_submit', {
      form_type: formType,
      ...utmData,
    });
  }
};

export const trackDownload = (documentName: string) => {
  if (!hasAnalyticsConsent()) return;
  const utmData = getUTMData();

  // Yandex.Metrika goal
  if (typeof window !== 'undefined' && window.ym) {
    window.ym(YANDEX_COUNTER_ID, 'reachGoal', 'download', {
      document_name: documentName,
      ...utmData,
    });
  }
};

// ─── Scroll Depth Tracking ──────────────────────────────────────────────────

const scrollDepthsTracked = new Set<number>();

const trackScrollDepth = (depth: number) => {
  if (!hasAnalyticsConsent() || scrollDepthsTracked.has(depth)) return;
  
  scrollDepthsTracked.add(depth);
  const utmData = getUTMData();
  
  // Send to Yandex.Metrika
  if (typeof window !== 'undefined' && window.ym) {
    window.ym(YANDEX_COUNTER_ID, 'reachGoal', `scroll_${depth}`, utmData);
  }
};

export const initScrollTracking = () => {
  if (typeof window === 'undefined') return;
  
  // Reset tracked depths on page change
  scrollDepthsTracked.clear();
  
  const handleScroll = () => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollHeight <= 0) return;
    
    const scrollPercent = Math.round((window.scrollY / scrollHeight) * 100);
    
    if (scrollPercent >= 25 && !scrollDepthsTracked.has(25)) {
      trackScrollDepth(25);
    }
    if (scrollPercent >= 50 && !scrollDepthsTracked.has(50)) {
      trackScrollDepth(50);
    }
    if (scrollPercent >= 75 && !scrollDepthsTracked.has(75)) {
      trackScrollDepth(75);
    }
    if (scrollPercent >= 100 && !scrollDepthsTracked.has(100)) {
      trackScrollDepth(100);
    }
  };
  
  window.addEventListener('scroll', handleScroll, { passive: true });
  
  return () => {
    window.removeEventListener('scroll', handleScroll);
  };
};

// ─── Engagement Time Tracking ───────────────────────────────────────────────

export const initEngagementTracking = () => {
  if (typeof window === 'undefined') return;
  
  const engagementTimer = setTimeout(() => {
    if (!hasAnalyticsConsent()) return;
    const utmData = getUTMData();

    if (window.ym) {
      window.ym(YANDEX_COUNTER_ID, 'reachGoal', 'engaged_visit', {
        duration: '30s',
        ...utmData,
      });
    }
  }, 30000);
  
  return () => {
    clearTimeout(engagementTimer);
  };
};

export const trackCommercialGoal = (goal: "offer_view" | "click_max" | "click_telegram" | "click_phone" | "lead_recorded" | "lead_recorded_test") => {
  ymGoal(YANDEX_COUNTER_ID, goal);
};

export const AI_TRAFFIC_SOURCES = ["chatgpt", "perplexity", "gemini", "claude", "copilot", "deepseek", "grok", "qwen", "mistral", "alice"] as const;
type TrafficSource = typeof AI_TRAFFIC_SOURCES[number] | "yandex" | "google" | "referral" | "direct" | "paid";
const assistantHosts: Record<string, typeof AI_TRAFFIC_SOURCES[number]> = {
  "chatgpt.com": "chatgpt", "chat.openai.com": "chatgpt", "perplexity.ai": "perplexity",
  "gemini.google.com": "gemini", "bard.google.com": "gemini", "claude.ai": "claude",
  "copilot.microsoft.com": "copilot", "deepseek.com": "deepseek", "grok.com": "grok",
  "qwen.ai": "qwen", "chat.mistral.ai": "mistral", "alice.yandex.ru": "alice",
};
const matchesDomain = (host: string, domain: string) => host === domain || host.endsWith("." + domain);

export function classifyTrafficSource(referrer: string, search: string, ownHost: string): TrafficSource {
  const params = new URLSearchParams(search);
  const medium = (params.get("utm_medium") || "").trim().toLowerCase();
  if (params.has("yclid") || params.has("gclid") || /^(cpc|ppc|cpm|paid|paid_search|paid_social|display|retargeting|cpa)$/.test(medium)) return "paid";
  let host = "";
  try { host = new URL(referrer).hostname.toLowerCase(); } catch { /* empty or malformed referrer */ }
  const tag = (params.get("utm_source") || "").trim().toLowerCase();
  if (/^(max|telegram|tg|vk|vkontakte|tenchat|2gis|2gis\.ru|dk\.ru|promportal|promportal\.su)$/.test(tag)) return "referral";
  const normalizedTag = tag.replace(/^www\./, "");
  // Без Referer переходы из приложений иначе попадут в прямые.
  if (/^(yandex|ya\.ru|yandex\.ru|yandex\.com)$/.test(normalizedTag)) return "yandex";
  if (/^(google|google\.com|google\.ru)$/.test(normalizedTag)) return "google";
  if (normalizedTag === "openai") return "chatgpt";
  for (const [domain, source] of Object.entries(assistantHosts)) {
    if (normalizedTag === domain || normalizedTag === source) return source;
  }
  for (const [domain, source] of Object.entries(assistantHosts)) {
    if (matchesDomain(host, domain)) return source;
  }

  if (/(^|\.)yandex\.(ru|com|by|kz)$|^ya\.ru$/.test(host)) return "yandex";
  if (/(^|\.)google\.(com|ru|lv|de|co\.uk)$/.test(host)) return "google";
  if (!host && medium === "referral" && tag) return "referral";
  return host && host !== ownHost ? "referral" : "direct";
}
let initialEntry: {entryPath: string; trafficSource: TrafficSource} | undefined;
export function captureEntryPage() {
  try {
    initialEntry ??= { entryPath: location.pathname, trafficSource: classifyTrafficSource(document.referrer, location.search, location.hostname) };
    if (!hasAnalyticsConsent() || sessionStorage.getItem("lead_entry_path")) return;
    sessionStorage.setItem("lead_entry_path", initialEntry.entryPath);
    sessionStorage.setItem("lead_traffic_source", initialEntry.trafficSource);
  } catch {
    // Storage can be disabled. Submission still works.
  }
}
export function getLeadAttribution() {
  if (!hasAnalyticsConsent()) return {};
  try {
    captureEntryPage();
    const path = sessionStorage.getItem("lead_entry_path") || initialEntry?.entryPath;
    const source = sessionStorage.getItem("lead_traffic_source") || initialEntry?.trafficSource;
    return {
      entryPath: path && /^\/[a-z0-9/._-]{0,299}$/.test(path) ? path : undefined,
      trafficSource: source || undefined,
    };
  } catch {
    return {};
  }
}
function acquisitionParams(): { traffic_source?: string; ai_assistant?: string } {
  const source = getLeadAttribution().trafficSource;
  return source ? { traffic_source: source, ...(AI_TRAFFIC_SOURCES.some(item => item === source) ? { ai_assistant: source } : {}) } : {};
}
let acquisitionReported = false;
export function trackAcquisition() {
  if (acquisitionReported || !hasAnalyticsConsent() || typeof window.ym !== "function") return;
  const params = acquisitionParams();
  if (!params.traffic_source) return;
  window.ym(YANDEX_COUNTER_ID, "params", params);
  acquisitionReported = true;
}
