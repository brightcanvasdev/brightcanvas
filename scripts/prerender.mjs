// Runs after `vite build`. Gives every page its own HTML file with real text,
// title, description and canonical address, and writes sitemap.xml.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { loadEnv } from "vite";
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

let data = { blogs: [], works: [], services: [], content: {} };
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
  data.works = await get("works", () => published("works"), []);
  data.services = await get("service pages", () => published("servicePages"), []);
  data.content = await get("site content", async () => fields((await call(`${base}/siteContent/site`))?.fields), {});
}
const { works, content } = data;
const blogs = data.blogs
  .filter((b) => b.blogTitle && S.blogSlug(b))
  .sort((a, b) => (S.blogDate(b)?.getTime() || 0) - (S.blogDate(a)?.getTime() || 0));

/* ---- HTML ---- */
const template = await readFile(path.join(DIST, "index.html"), "utf8");
const NAV = [["/", "Home"], ["/about", "About"], ["/design", "Design"], ["/tech", "Tech"], ["/blog", "Blog"], ["/contact", "Contact"]]
  .map(([href, name]) => `<a href="${href}" style="color:#fff;margin-right:16px">${name}</a>`).join("");

const page = ({ url, title, description, image = S.DEFAULT_IMAGE, type = "website", body, data: extra = [] }) => {
  const abs = `${S.SITE_URL}${url === "/" ? "/" : url}`;
  const head = `
    <title>${esc(title)}</title>
    <meta name="title" content="${esc(title)}" />
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${esc(abs)}" />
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
    ${[S.organizationLd(content), ...extra].map(ld).join("\n    ")}`;
  const root = `<div id="root"><div style="background:#000;color:#fff;min-height:100vh;padding:24px;font-family:sans-serif"><nav>${NAV}</nav><main style="max-width:768px;margin:48px auto">${body}</main></div></div>`;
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

const blogLinks = blogs.map((b) => `<li><a style="color:#fff" href="${esc(S.blogPath(b))}">${esc(b.blogTitle)}</a></li>`).join("");
const workLinks = works.map((w) => `<li><a style="color:#fff" href="/work/workpage/${esc(S.workSlug(w))}">${esc(w.title)}</a></li>`).join("");
const services = data.services.filter((p) => p.slug && p.heading).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
const serviceLinks = services.map((p) => `<li><a style="color:#fff" href="${esc(S.servicePath(p))}">${esc(p.label)}</a></li>`).join("");
const sitemap = [];

for (const [url, info] of Object.entries(S.PAGES)) {
  const meta = S.pageMeta(url, content);
  const text = url === "/" ? [content.tagline || S.DEFAULT_TAGLINE] : info.text;
  const list = { "/": serviceLinks + workLinks + blogLinks, "/blog": blogLinks, "/work": workLinks }[url] || "";
  const body = `<h1>${esc(info.heading)}</h1>${text.map((t) => `<p>${esc(t)}</p>`).join("")}${list && `<ul>${list}</ul>`}`;
  let html = page({ url, ...meta, body });
  // Hosts send this file for any address without a file of its own, so there
  // it must not claim to be the homepage.
  if (url === "/")
    html = html.replace(/<div id="root">/, () => `<script>if(location.pathname!=="/"){document.querySelector('link[rel="canonical"]').remove();document.addEventListener("DOMContentLoaded",function(){var r=document.querySelector("#root>div>main");if(r)r.remove()})}</script><div id="root">`);
  await save(url, html);
  sitemap.push({ url });
}
const seen = new Set();
for (const blog of blogs) {
  const url = S.blogPath(blog);
  if (seen.has(url)) { console.warn(`[prerender] Two posts share the address ${url}; only the newest is live.`); continue; }
  seen.add(url);
  const body = `<article><h1>${esc(blog.blogTitle)}</h1><p>${esc(blog.datePosted)}</p>${blog.imgLink ? `<img src="${esc(blog.imgLink)}" alt="${esc(blog.imgAlt || blog.blogTitle)}" style="max-width:100%" />` : ""}${blog.blogContent || ""}</article>`;
  await save(url, page({ url, ...S.blogMeta(blog), type: "article", body, data: [S.blogLd(blog)] }));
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
for (const work of works) {
  const url = `/work/workpage/${S.workSlug(work)}`;
  if (!S.workSlug(work) || seen.has(url)) continue;
  seen.add(url);
  await save(url, page({ url, title: `${work.title} | ${S.SITE_NAME}`, description: S.shorten(S.stripHtml(work.description)) || S.PAGES["/work"].description, body: `<h1>${esc(work.title)}</h1>${work.description || ""}` }));
  sitemap.push({ url });
}
for (const p of services) {
  const url = S.servicePath(p);
  const prices = (p.prices || []).map((o) => `<h3>${esc(o.name)}${o.price ? `: ${esc(o.price)}` : ""}</h3>${o.yearly ? `<p>Then ${esc(o.yearly)}</p>` : ""}<ul>${S.serviceItems(o).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`).join("");
  const faqs = (p.faqs || []).map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("");
  const body = `<h1>${esc(p.heading)}</h1><p>${esc(p.intro)}</p>${prices && `<h2>${esc(p.pricesTitle)}</h2>${prices}<p>${esc(p.priceNote)}</p>`}${p.body || ""}${faqs && `<h2>Questions people ask</h2>${faqs}`}<ul>${serviceLinks}</ul>`;
  await save(url, page({ url, ...S.serviceMeta(p), body, data: [S.serviceLd(p)] }));
  sitemap.push({ url, lastmod: S.toDate(p.updatedAt) });
}
await writeFile(path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
    .map(({ url, lastmod }) => `  <url><loc>${esc(S.SITE_URL + url)}</loc>${lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`);
console.log(`[prerender] ${sitemap.length} pages, including ${blogs.length} blog posts and ${services.length} service pages. sitemap.xml written.`);
