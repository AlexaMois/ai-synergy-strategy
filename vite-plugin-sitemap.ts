// Sitemap generation is owned by scripts/generate-static-routes.mjs.
// Keep this module as a compatibility export for external Vite configurations.
import type { Plugin } from "vite";
export default function sitemapPlugin(): Plugin { return { name: "seo-sitemap-managed-by-build" }; }
