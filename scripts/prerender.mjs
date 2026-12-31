// Runs after `vite build`. Renders every page to its own HTML file, exactly as
// visitors see it, with its title, description and address, and writes sitemap.xml.
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build, loadEnv } from "vite";
import * as S from "../src/seo/site.js";

const DIST = "dist";
const env = { ...loadEnv("production", process.cwd(), "VITE_"), ...process.env };

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ld = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

/* ---- Firestore over plain HTTPS ---- */
const decode = (v) => {
  if ("mapValue" in v) return fields(v.mapValue.fields);
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decode);
  if ("integerValue" in v) return Number(v.integerValue);
  if ("nullValue" in v) return null;
  return Object.values(v)[0];
};
const fields = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, decode(v)]));

const base = `https://firestore.googleapis.com/v1/projects/${env.VITE_FIREBASE_PROJECT_ID}/databases/(default)/documents`;
const call = async (url, options) => {
  const sep = url.includes("?") ? "&" : "?";
  const res = await fetch(`${url}${sep}key=${env.VITE_FIREBASE_API_KEY}`, options);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore answered ${res.status}`);
  return res.json();
};
const published = async (collectionId) => {
  const rows = await call(`${base}:runQuery`, {
    method: "POST",
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: { fieldFilter: { field: { fieldPath: "status" }, op: "EQUAL", value: { stringValue: "published" } } },
      },
    }),
  });
  return (rows || []).filter((r) => r.document).map((r) => fields(r.document.fields));
};

let data = { blogs: [], services: [], content: {} };
if (env.PRERENDER_FIXTURE) {
  data = { ...data, ...JSON.parse(await readFile(env.PRERENDER_FIXTURE, "utf8")) };
} else if (!env.VITE_FIREBASE_PROJECT_ID) {
  console.warn("[prerender] Firebase settings are missing: blog pages were NOT prerendered.");
} else {
  const get = async (name, job, fallback) => {
    try { return await job(); } catch (e) {
      console.warn(`[prerender] Could not read ${name}: ${e.message}`);
      return fallback;
    }
  };
  data.blogs = await get("blogs", () => published("blogs"), []);
  data.services = await get("service pages", () => published("servicePages"), []);
  data.content = await get("site content", async () => fields((await call(`${base}/siteContent/site`))?.fields), {});
}
const { content } = data;
const blogs = data.blogs
  .filter((b) => b.blogTitle && S.blogSlug(b))
  .sort((a, b) => (S.blogDate(b)?.getTime() || 0) - (S.blogDate(a)?.getTime() || 0));

/* ---- the site itself, built to run here ---- */
const SSR = path.resolve("node_modules/.bc-prerender");
await build({ logLevel: "error", build: { ssr: "src/entry-server.jsx", outDir: SSR, emptyOutDir: true, copyPublicDir: false } });
const { render } = await import(pathToFileURL(path.join(SSR, "entry-server.js")).href);

/* ---- HTML ---- */
const template = await readFile(path.join(DIST, "index.html"), "utf8");
const manifest = JSON.parse(await readFile(path.join(DIST, ".vite/manifest.json"), "utf8"));
await rm(path.join(DIST, ".vite"), { recursive: true });
// Ask for the page's own code and the main fonts straight away.
const FONTS = ["Black", "Bold", "Regular"].map((w) => manifest[`src/assets/fonts/woff2/Gilroy-${w}.woff2`]?.file).filter(Boolean)
  .map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`).join("\n    ");
const codeFor = (name) => {
  const entry = manifest[`src/pages/${name}.jsx`];
  if (!entry) return "";
  return [entry.file, ...(entry.imports || []).map((i) => manifest[i]).filter((m) => m && !m.isEntry).map((m) => m.file)]
    .map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`).join("\n    ");
};

const page = ({ url, title, description, image = S.DEFAULT_IMAGE, type = "website", name, seed, data: extra = [], noindex }) => {
  const abs = `${S.SITE_URL}${url === "/" ? "/" : url}`;
  const head = `
    <title>${esc(title)}</title>
    <meta name="title" content="${esc(title)}" />
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="${noindex ? "noindex" : "index, follow, max-image-preview:large"}" />${noindex ? "" : `
    <link rel="canonical" href="${esc(abs)}" />`}
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${esc(abs)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${esc(image)}" />
    <meta property="og:site_name" content="${S.SITE_NAME}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${esc(image)}" />
    ${[S.organizationLd(content), ...extra].map(ld).join("\n    ")}
    ${FONTS}
    ${codeFor(name)}`;
const all = { site, services: serviceList, ...seed };
  const root = `<div id="root" data-page="${name}">${render(url, all)}</div><script>window.__BC__=${JSON.stringify(all).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ")}</script>`;
  return template
    .replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, () => head)
    .replace('<div id="root"></div>', () => root);
};
if (!/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/.test(template) || !template.includes('<div id="root"></div>'))
  throw new Error("index.html lost its SEO markers or root element");

const save = async (url, html) => {
  const file = path.join(DIST, url === "/" ? "index.html" : `${url}.html`);
  if (!path.resolve(file).startsWith(path.resolve(DIST) + path.sep)) throw new Error(`Bad page address: ${url}`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
};

const words = (html) => S.stripHtml(html).split(/\s+/).length;
const card = (b) => ({ id: S.blogSlug(b), routeName: S.blogSlug(b), blogTitle: b.blogTitle, datePosted: b.datePosted, imgLink: b.imgLink, imgAlt: b.imgAlt, mins: Math.max(1, Math.ceil(words(b.blogContent) / 200)) });
const full = (b) => ({ ...card(b), seoTitle: b.seoTitle, seoDescription: b.seoDescription, blogContent: b.blogContent || "" });
const cards = blogs.map(card);
const services = data.services.filter((p) => p.slug && p.heading).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
// Only what the pages use: never the alert link or anything else from the panel.
const site = { tagline: content.tagline || "", business: content.business || {}, pages: content.pages || {}, gaId: content.gaId || "" };
const serviceList = services.map(({ slug, label, order }) => ({ slug, label, order }));
const NAMES = { "/": "Home", "/about": "About", "/design": "Design", "/tech": "Tech", "/blog": "Blog", "/contact": "ContactPage" };
const sitemap = [];

for (const url of Object.keys(S.PAGES)) {
  const seed = url === "/" ? { blogs: cards.slice(0, 3) } : url === "/blog" ? { blogs: cards } : {};
  await save(url, page({ url, ...S.pageMeta(url, content), name: NAMES[url], seed }));
  sitemap.push({ url });
}
// Real "not found" page, and a plain shell for posts published after this build.
await save("/404", page({ url: "/404", title: `Page not found | ${S.SITE_NAME}`, description: "This page does not exist.", name: "NotFound", noindex: true }));
await writeFile(path.join(DIST, "app.html"), template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, () => `<title>${S.SITE_NAME}</title>\n    ${FONTS}`));
const seen = new Set();
for (const blog of blogs) {
  const url = S.blogPath(blog);
  if (seen.has(url)) { console.warn(`[prerender] Two posts share the address ${url}; only the newest is live.`); continue; }
  seen.add(url);
  await save(url, page({ url, ...S.blogMeta(blog), type: "article", name: "BlogPage", seed: { blogs: [full(blog), ...cards.filter((c) => c.routeName !== S.blogSlug(blog)).slice(0, 3)] }, data: [S.blogLd(blog)] }));
  sitemap.push({ url, lastmod: S.toDate(blog.updatedAt) || S.blogDate(blog) });
}
// Old title-based addresses still open, and name the new one as canonical.
for (const blog of blogs) {
  const url = `/blog/blogpage/${S.titleSlug(blog)}`;
  if (!S.titleSlug(blog) || seen.has(url)) continue;
  seen.add(url);
  const html = await readFile(path.join(DIST, `${S.blogPath(blog)}.html`), "utf8");
  await save(url, html);
}
for (const p of services) {
  const url = S.servicePath(p);
  await save(url, page({ url, ...S.serviceMeta(p), name: "ServicePage", seed: { services: services.map((o) => (o === p ? p : { slug: o.slug, label: o.label, order: o.order })) }, data: [S.serviceLd(p)] }));
  sitemap.push({ url, lastmod: S.toDate(p.updatedAt) });
}
await writeFile(path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
    .map(({ url, lastmod }) => `  <url><loc>${esc(S.SITE_URL + url)}</loc>${lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`);
console.log(`[prerender] ${sitemap.length} pages, including ${blogs.length} blog posts and ${services.length} service pages. sitemap.xml written.`);
