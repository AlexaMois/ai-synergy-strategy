import { Children, isValidElement, type ReactNode } from "react";
import { Helmet as OriginalHelmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import manifest from "@/data/seoRoutes.json";

type Meta = { title: string; description: string; ogType: string; robots: string; structuredData?: object; shareImage?: string; searchImage?: string };
const pages: Record<string, Meta> = manifest.pages;
const normalize = (p: string) => p.replace(/\/+$/, "") || "/";
const canonical = (p: string) => manifest.origin + (p === "/" ? "/" : p + "/");
const controlledNames = new Set(["description", "robots", "twitter:card", "twitter:title", "twitter:description", "twitter:url", "twitter:image"]);
const controlledProperties = new Set(["og:title", "og:description", "og:url", "og:type", "og:image", "og:image:type", "og:image:width", "og:image:height", "og:locale", "og:site_name"]);


// Commercial destinations: use only existing indexed headings and URLs.
// Keep the full schema in the manifest and attach page-local facts by identity.
const commercialPaths = new Set([
  "/services/vnedrenie-ii-v-biznes",
  "/services/avtomatizaciya-biznes-processov",
  "/ai-agents/custom",
  "/services/avtomatizaciya-proizvodstva",
  "/services/avtomatizaciya-otdela-prodazh",
  "/mini-agents/management-dashboards",
  "/services/avtomatizaciya-stroitelstva",
  "/services/avtomatizaciya-snabzheniya",
  "/services/avtomatizaciya-transportnoy-kompanii",
  "/mini-agents/fleet-docs-maintenance",
  "/products/knowledge-management",
  "/services/neurotenderolog",
  "/services/digital-tools-program",
  "/materials/blog/rag-dlya-biznesa",
  "/services/automation",
]);
const localDetails = new Set([
  "/services/vnedrenie-ii-v-biznes",
  "/services/avtomatizaciya-biznes-processov",
  "/services/neurotenderolog",
]);
function commercialGraph(path: string, meta: Meta, url: string) {
  if (!commercialPaths.has(path)) return null;
  const section = path.slice(0, path.lastIndexOf("/"));
  const pathList = ["", section, path];
  const entity = meta.structuredData as Record<string, unknown> | undefined;
  const trail = {
    "@type": "BreadcrumbList",
    "@id": url + "#breadcrumbs",
    itemListElement: pathList.map((route, i) => ({
      "@type": "ListItem", position: i + 1,
      name: pages[route || "/"].title.split(" | ")[0], item: canonical(route || "/"),
    })),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage", "@id": url + "#webpage", url,
        name: meta.title, description: meta.description, inLanguage: "ru-RU",
        isPartOf: { "@id": manifest.origin + "/#website" },
        ...(path === "/services/neurotenderolog" ? {} : { breadcrumb: { "@id": trail["@id"] } }),
        ...(entity?.["@id"] ? { mainEntity: { "@id": entity["@id"] } } : {}),
        ...(meta.searchImage ? { primaryImageOfPage: manifest.origin + meta.searchImage } : {}),
      },
      ...(path === "/services/neurotenderolog" ? [] : [trail]),
    ],
  };
}

function PageHead({ meta, path, children }: { meta: Meta; path: string; children?: ReactNode }) {
  const url = canonical(path);
  const shareImage = meta.shareImage ?? manifest.defaultImage;
  const imageSchema = commercialGraph(path, meta, url) ?? (meta.searchImage && {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url,
    primaryImageOfPage: manifest.origin + meta.searchImage,
  });
  return <OriginalHelmet defer={false}>
    <title>{meta.title}</title>
    <meta name="description" content={meta.description} />
    <meta name="robots" content={meta.robots} />
    <link rel="canonical" href={url} />
    <meta property="og:title" content={meta.title} />
    <meta property="og:description" content={meta.description} />
    <meta property="og:url" content={url} />
    <meta property="og:type" content={meta.ogType} />
    <meta property="og:locale" content="ru_RU" />
    <meta property="og:site_name" content={manifest.siteName} />
    <meta property="og:image" content={shareImage} />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={meta.title} />
    <meta name="twitter:description" content={meta.description} />
    <meta name="twitter:url" content={url} />
    <meta name="twitter:image" content={shareImage} />
    {imageSchema && <script type="application/ld+json">{JSON.stringify(imageSchema).replace(/</g, "\\u003c")}</script>}
    {meta.structuredData && <script type="application/ld+json">{JSON.stringify(meta.structuredData).replace(/</g, "\\u003c")}</script>}
    {children}
  </OriginalHelmet>;
}

// Common route metadata, including protected routes that have no page Helmet.
export default function RouteSeo() {
  const path = normalize(useLocation().pathname);
  const meta = pages[path];
  return meta ? <PageHead meta={meta} path={path} /> : <OriginalHelmet defer={false}><meta name="robots" content="noindex,nofollow" /></OriginalHelmet>;
}

// Existing page Helmet calls preserve page-specific structured data and other tags.
// Controlled SEO tags are sourced exclusively from the shared route manifest.
export function RouteHelmet({ children }: { children?: ReactNode }) {
  const path = normalize(useLocation().pathname);
  if (!pages[path]) return <OriginalHelmet>{children}</OriginalHelmet>;
  const remaining = Children.toArray(children).filter(child => {
    if (!isValidElement<{name?: string; property?: string; rel?: string}>(child)) return false;
    if (child.type === "title") return false;
    if (child.type === "link" && child.props.rel === "canonical") return false;
    if (child.type === "meta" && (controlledNames.has(child.props.name || "") || controlledProperties.has(child.props.property || ""))) return false;
    return true;
  });
  const additions = remaining.map(child => {
    if (!localDetails.has(path) || !isValidElement<{ type?: string; children?: unknown }>(child)
      || child.type !== "script" || child.props.type !== "application/ld+json" || typeof child.props.children !== "string") return child;
    const entity = pages[path].structuredData as Record<string, unknown> | undefined;
    if (!entity?.["@id"]) return child;
    try {
      const raw = JSON.parse(child.props.children);
      const rows = Array.isArray(raw) ? raw : [raw];
      let matched = false;
      const normalized = rows.map(row => {
        if (row?.["@type"] !== entity["@type"] || row.url !== entity.url || row["@id"]) return row;
        matched = true;
        const details = { ...row };
        // Name, URL and public summary already belong to this ID in the manifest.
        for (const key of ["@type", "name", "description", "url"]) delete details[key];
        return { ...details, "@id": entity["@id"] };
      });
      if (!matched) return child;
      const result = Array.isArray(raw) ? normalized : normalized[0];
      return <script key={child.key} type="application/ld+json">{JSON.stringify(result).replace(/</g, "\\u003c")}</script>;
    } catch { return child; }
  });
  return <OriginalHelmet defer={false}>{additions}</OriginalHelmet>;
}
