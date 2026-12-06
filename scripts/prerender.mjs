// After `vite build`: write one real HTML file per route (dist/work/<slug>/index.html etc.).
// Each file is the built index.html with its own title, description, canonical and a static, crawlable
// copy of that page's text (visually hidden; React replaces it on load). Text comes from the same data files the site renders.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { caseFilesEn } from "../src/data/caseFilesEn.js";
import { servicesContent } from "../src/data/innerContent.js";
import { caseSlugs } from "../src/routes.js";

const SITE = (process.env.SITE_URL || "https://asad-allah.com").replace(/\/$/, "");
const BASE = process.env.SITE_BASE || "/";
const NOINDEX = process.env.PREVIEW === "1";
const shell = readFileSync("dist/index.html", "utf8");

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
const nav = `<nav aria-label="Main"><a href="${BASE}">Home</a> <a href="${BASE}services/">Services</a> <a href="${BASE}work/">Work</a> <a href="${BASE}about/">About</a> <a href="${BASE}#contact">Contact</a></nav>`;

const caseHtml = (c) => `<main><article>
<h1>${esc(c.title)}</h1><p>${esc(c.status)}. ${esc(c.summary)}</p><p>${esc(c.tags.join(", "))}</p>
${c.sections.map((s) => `<section><h2>${esc(s.label)}: ${esc(s.heading)}</h2>${s.blocks.map((b) => (b.p ? `<p>${inline(b.p)}</p>` : b.li ? `<ul><li>${inline(b.li)}</li></ul>` : "")).join("")}</section>`).join("\n")}
</article></main>`;

const S = servicesContent.en;
const servicesHtml = `<main><h1>Services: business analysis, full system builds and growth</h1><p>${esc(S.intro)}</p>
<h2>${esc(S.helpTitle)}</h2><ul>${S.help.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<h2>${esc(S.valueTitle)}</h2><ul>${S.value.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<h2>${esc(S.phasesTitle)}</h2><p>${S.phases.map(esc).join(", ")}</p>
<h2>${esc(S.listTitle)}</h2><ul>${S.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></main>`;
const workHtml = `<main><h1>Work: case files</h1><p>Real projects, real problems.</p><ul>${caseFilesEn.map((c) => `<li><a href="${BASE}work/${caseSlugs[c.id]}/">${esc(c.title)}</a>: ${esc(c.summary)}</li>`).join("")}</ul></main>`;
const aboutHtml = `<main><h1>About Assad Allah Alebrahim</h1><p>Product Owner and Business Analyst based in Damascus, Syria. I turn business problems into working systems, from requirements to a built product.</p></main>`;

const routes = [
  { path: "services", title: "Services | Assad Allah - Product Owner & Business Analyst", desc: S.intro, html: servicesHtml },
  { path: "work", title: "Work: case files | Assad Allah - Product Owner & Business Analyst", desc: "Case files: POS, clinic SaaS, e-commerce, government migration, telecom. Real projects, real problems.", html: workHtml },
  { path: "about", title: "About | Assad Allah - Product Owner & Business Analyst", desc: "Assad Allah Alebrahim, Product Owner and Business Analyst based in Damascus, Syria.", html: aboutHtml },
  ...caseFilesEn.map((c) => ({ path: `work/${caseSlugs[c.id]}`, title: `${c.title} | Assad Allah`, desc: c.summary, html: caseHtml(c) })),
];

const sub = (html, re, to) => { if (!re.test(html)) throw new Error("pattern missing: " + re); return html.replace(re, to); };

for (const r of routes) {
  const url = `${SITE}${BASE}${r.path}/`;
  let h = shell;
  h = sub(h, /<title>[\s\S]*?<\/title>/, `<title>${esc(r.title)}</title>`);
  h = sub(h, /(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(r.desc)}$2`);
  h = sub(h, /(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  h = sub(h, /(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`);
  h = sub(h, /(<meta property="og:title" content=")[^"]*(")/, `$1${esc(r.title)}$2`);
  h = sub(h, /(<meta property="og:description" content=")[^"]*(")/, `$1${esc(r.desc)}$2`);
  h = sub(h, /<div class="static-content">[\s\S]*?<\/div>\s*<\/div>/, `<div class="static-content">${nav}${r.html}</div></div>`);
  if (NOINDEX) h = h.replace("<head>", '<head>\n    <meta name="robots" content="noindex, nofollow" />');
  mkdirSync(`dist/${r.path}`, { recursive: true });
  writeFileSync(`dist/${r.path}/index.html`, h);
}

// sitemap with the real URLs
const urls = ["", ...routes.map((r) => r.path + "/")].map((p) => `  <url><loc>${SITE}${BASE}${p}</loc></url>`).join("\n");
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
console.log(`prerendered ${routes.length} routes`);
