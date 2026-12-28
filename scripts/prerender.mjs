// Post-build step: prerender the public landing page so "/" is served as complete HTML
// (readable by crawlers and link previews, painted before JavaScript runs).
//
// The server is unchanged: it serves this same index.html for "/" and, as its SPA fallback, for
// every app route. A small inline script in <head> therefore tells the two apart: on app routes it
// hides the landing markup (the app replaces it when it mounts) and marks the page noindex; only
// on "/" does it preload the landing chunk, font and hero image.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const pub = path.join(root, "dist/public");
const ssrDir = path.join(root, "dist/ssr");
const indexPath = path.join(pub, "index.html");
const manifestPath = path.join(pub, ".vite/manifest.json");

const template = fs.readFileSync(indexPath, "utf8");
const START = "<!--landing-head-->";
const END = "<!--/landing-head-->";
if (!template.includes(START) || !template.includes(END) || !template.includes('<div id="root"></div>')) {
  throw new Error("prerender: index.html is missing the landing-head markers or the root element");
}

// 2) Render the landing page.
const { render } = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);
const markup = await render("/");
if (!markup.includes('id="hero-title"')) throw new Error("prerender: rendered markup does not contain the landing hero");

// 3) Preload the landing chunk, its CSS and shared imports so hydration starts immediately.
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const entryKey = Object.keys(manifest).find((k) => k.endsWith("src/landing/LandingPage.tsx"));
if (!entryKey) throw new Error("prerender: landing chunk not found in the Vite manifest");
const css = new Set();
const js = new Set();
const visit = (key, isEntry) => {
  const chunk = manifest[key];
  if (!chunk) return;
  if (!isEntry && js.has(chunk.file)) return;
  js.add(chunk.file);
  (chunk.css ?? []).forEach((c) => css.add(c));
  (chunk.imports ?? []).forEach((k) => visit(k, false));
};
visit(entryKey, true);
const mainEntry = Object.values(manifest).find((c) => c.isEntry);
if (mainEntry) js.delete(mainEntry.file);

const preloads = [
  ...[...js].map((f) => ({ rel: "modulepreload", crossorigin: "", href: `/${f}` })),
  { rel: "preload", href: "/landing/fonts/geist-latin-wght-normal.woff2", as: "font", type: "font/woff2", crossorigin: "" },
  { rel: "preload", href: "/landing/core-poster.webp", imagesrcset: "/landing/core-small.webp 560w, /landing/core-poster.webp 1200w", imagesizes: "(max-width: 767px) 260px, 630px", as: "image", type: "image/webp", fetchpriority: "high" },
];
const routeScript = `(function(){var d=document,h=d.head;if(location.pathname!=="/"){d.documentElement.setAttribute("data-app","");return}${JSON.stringify(preloads)}.forEach(function(a){var l=d.createElement("link");for(var k in a)l.setAttribute(k,a[k]);h.appendChild(l)})})();`;
const head = [
  `<script>${routeScript}</script>`,
  "<style>html:not([data-app]),html:not([data-app]) body{background:#09090b}html[data-app] #root>*{display:none!important}</style>",
  ...[...css].map((f) => `<link rel="stylesheet" crossorigin href="/${f}">`),
].join("\n    ");

let html = template
  .replace(START, "")
  .replace(END, "")
  .replace("</head>", `    ${head}\n  </head>`)
  .replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
fs.writeFileSync(indexPath, html);

// 4) Clean up build-only artifacts so they are never served.
fs.rmSync(path.join(pub, ".vite"), { recursive: true, force: true });
fs.rmSync(ssrDir, { recursive: true, force: true });

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`prerender: index.html ${kb(html.length)} (landing + app routes), ${css.size} css, ${js.size} js preloads on "/" only`);
