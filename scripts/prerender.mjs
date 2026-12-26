// Post-build step: prerender the public landing page so "/" is served as complete HTML
// (readable by crawlers and link previews, painted before JavaScript runs), and write a
// separate empty app shell for every other route.
//
//   dist/public/index.html → landing page markup + preloads (served for "/")
//   dist/public/app.html   → original SPA shell, noindex (served for /login, /dashboard, …)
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

// 1) App shell: same assets, landing-only head removed, not indexable.
const shell = template.replace(
  new RegExp(`${START}[\\s\\S]*?${END}`),
  '<meta name="robots" content="noindex, nofollow" />',
);
fs.writeFileSync(path.join(pub, "app.html"), shell);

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

const head = [
  "<style>html,body{background:#060807}</style>",
  ...[...css].map((f) => `<link rel="stylesheet" crossorigin href="/${f}">`),
  ...[...js].map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`),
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
console.log(`prerender: index.html ${kb(html.length)} (landing), app.html ${kb(shell.length)} (app shell), ${css.size} css + ${js.size} js preloads`);
