import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { optimizeMobileHomepage } from "./home-critical-css.mjs";

const dist = path.resolve("dist");
const manifest = JSON.parse(await fs.readFile("src/data/seoRoutes.json", "utf8"));
const paths = Object.keys(manifest.pages).filter(route => !manifest.pages[route].robots.includes("noindex"));
const origin = new URL(manifest.origin).origin;
const canonicalPaths = paths.filter(route => route !== "/");
const browser = await chromium.launch({ executablePath: process.env.TEST_CHROMIUM || undefined });
const mime = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".webp":"image/webp", ".woff2":"font/woff2" };
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("cookie_consent", JSON.stringify({
      version: "v3", policyVersion: "2026-12-06", savedAt: new Date().toISOString(), expiresAt: new Date(Date.now()+86400000).toISOString(), consent: { necessary: true, analytics: false },
    }));
  });
  const serveBuild = async request => {
    const url = new URL(request.request().url());
    const file = path.resolve(dist, "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""));
    if (url.origin !== origin || request.request().method() !== "GET" || !file.startsWith(dist + path.sep)) return request.abort();
    const type = mime[path.extname(file)];
    if (!type) return request.abort();
    await request.fulfill({ path: file, contentType: type }).catch(() => request.abort());
  };
  await page.route("**/*", serveBuild);

  // Capture before writing: an already generated page cannot contaminate a later capture.
  const snapshots = new Map();
  for (const route of paths) {
    const pathname = route === "/" ? "/" : route + "/";
    await page.goto(origin + pathname, { waitUntil: "domcontentloaded" });
    await page.locator("#root h1").first().waitFor({ state: "visible", timeout: 15000 });
    const data = await page.evaluate(({ origin, canonicalPaths }) => {
      const area = document.querySelector("#root main") ?? document.querySelector("#root");
      const clone = area.cloneNode(true);
      clone.querySelectorAll("script, iframe, form, [role=dialog], [data-site-header], footer, header nav").forEach(node => node.remove());
      for (const el of clone.querySelectorAll("*")) {
        if (el.style.opacity === "0") el.style.removeProperty("opacity");
        if (el.matches("button")) el.setAttribute("type", "button");
      }
      const indexable = new Set(canonicalPaths);
      for (const link of clone.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href");
        if (!href.startsWith("/") && !href.startsWith(origin + "/")) continue;
        const url = new URL(href, origin);
        if (url.origin !== origin || !indexable.has(url.pathname)) continue;
        url.pathname += "/";
        link.setAttribute("href", href.startsWith(origin) ? url.href : url.pathname + url.search + url.hash);
      }
      const text = clone.textContent.trim();
      const heading = clone.querySelector("h1")?.textContent.trim();
      const markup = clone.tagName === "MAIN" ? clone.outerHTML : "<main>" + clone.innerHTML + "</main>";
      const schema = [...document.querySelectorAll('script[type="application/ld+json"]')].map(node => JSON.parse(node.textContent));
      return { markup, textLength: text.length, heading, schema };
    }, { origin, canonicalPaths });
    if (!data.heading || data.textLength < 100) throw new Error("Missing rendered content: " + route);
    snapshots.set(route, data);
  }

  for (const [route, data] of snapshots) {
    const target = path.join(dist, route.slice(1), "index.html");
    let html = await fs.readFile(target, "utf8");
    const slot = '<div id="root"></div>';
    if (!html.includes(slot)) throw new Error("Missing root slot: " + route);
    if (route === "/") {
      // The first screen matches the React layout and can paint while JS loads.
      // Keep the remaining static page for browsers without JavaScript.
      html = html.replace(slot, () => '<div id="root"><div id="home-black-titanium" data-static-content>' + data.markup + '</div></div>');
      html = html.replace("</head>", '<style>@media (scripting:enabled){[data-static-content]>main>:not(#brand-hero){display:none}[data-static-content] button{visibility:hidden}}</style>\n</head>');
    } else {
      html = html.replace(slot, () => '<div id="root"><div data-static-content>' + data.markup + '</div></div>');
      html = html.replace("</head>", '<style>@media (scripting:enabled){[data-static-content]{display:none}}</style>\n</head>');
    }
    // Only the React renderer owns JSON-LD after boot. Remove this static copy before
    // React runs to keep route changes from inheriting another page's schema.
    const allSchema = [...new Map(data.schema.map(value => [JSON.stringify(value), value])).values()];
    if (allSchema.length) {
      html = html.replace(/<script type="application\/ld\+json" data-rh="true">[\s\S]*?<\/script>/g, "");
      html = html.replace("</head>", () => allSchema.map(value =>
        '<script type="application/ld+json" data-static-schema>' + JSON.stringify(value).replace(/</g,"\\u003c") + "</script>"
      ).join("\n") + "\n</head>");
    }
    await fs.writeFile(target, html);
  }
  await optimizeMobileHomepage({ browser, serveBuild, origin, dist });
  console.log("Pre-rendered", snapshots.size, "indexable routes with the same React content");
} finally {
  await browser.close();
}
