import alexandraHero from "@/assets/alexandra-hero.webp";
import alexandraHeroMobile from "@/assets/alexandra-hero-mobile.webp";

export const preloadCriticalImages = () => {
  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "image";
  link.href = matchMedia("(max-width: 767px)").matches ? alexandraHeroMobile : alexandraHero;
  link.type = "image/webp";
  link.fetchPriority = "high";
  document.head.appendChild(link);
};

/**
 * Check if WebP is supported by the browser
 */
export const checkWebPSupport = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const webP = new Image();
    webP.onload = webP.onerror = () => {
      resolve(webP.height === 2);
    };
    webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
  });
};

/**
 * Lazy load images with Intersection Observer
 */
export const setupLazyLoading = () => {
  if ('IntersectionObserver' in window) {
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          imageObserver.unobserve(img);
        }
      });
    }, {
      rootMargin: '50px 0px',
      threshold: 0.01
    });

    lazyImages.forEach((img) => imageObserver.observe(img));
  }
};
