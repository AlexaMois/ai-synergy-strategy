import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash, search, key } = useLocation();
  const previous = useRef({ pathname, hash, search });

  useLayoutEffect(() => {
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = restoration; };
  }, []);

  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = { pathname, hash, search };
    // Query-only updates keep the reader in the current tool or filtered view.
    if (last.pathname === pathname && last.hash === hash && last.search !== search && !hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (!hash) return;

    let id: string;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }

    const reveal = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      const header = document.querySelector("[data-site-header]");
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const clearance = Math.max(margin, (header?.getBoundingClientRect().bottom ?? 0) + 12);
      window.scrollTo({
        top: window.scrollY + target.getBoundingClientRect().top - clearance,
        behavior: "instant",
      });
      return true;
    };

    if (reveal()) return;
    // Route modules render lazily, so their anchors may appear after navigation.
    const observer = new MutationObserver(() => { if (reveal()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["id"] });
    const timeout = window.setTimeout(() => observer.disconnect(), 5000);
    return () => { observer.disconnect(); window.clearTimeout(timeout); };
  }, [pathname, hash, search, key]);

  return null;
};

export default ScrollToTop;
