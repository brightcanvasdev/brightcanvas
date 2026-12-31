// Shared by the website and by scripts/prerender.mjs, so both always agree.
export const SITE_URL = "https://brightcanvas.in";
export const SITE_NAME = "Bright Canvas";
export const DEFAULT_IMAGE = `${SITE_URL}/BrightCanvas.webp`;
export const SOCIAL_LINKS = [
  "https://www.linkedin.com/company/brightcanvas-in/",
  "https://www.instagram.com/brightcanvas.in",
];

// Defaults. The admin panel's "Site Content" page can override title,
// description and the homepage tagline without a code change.
export const PAGES = {
  "/": {
    title: "Bright Canvas | Website Design, Branding & Ad Creatives",
    description:
      "Bright Canvas designs websites, branding and ad creatives for growing businesses in India, with CRM and automation support when you need it.",
    heading: "Ideas That Sell",
    text: [],
  },
  "/about": {
    title: "About Bright Canvas | Branding & Web Design Studio",
    description:
      "Bright Canvas is a branding and web design studio blending strategy, design, digital storytelling and technology for startups and growing companies.",
    heading: "About Bright Canvas",
    text: [
      "At Bright Canvas, we don’t just build brands, we paint them into existence. Every company has a story, a vision, and a spark waiting to ignite.",
      "Our palette? Strategy, design, digital storytelling, and technology.",
    ],
  },
  "/design": {
    title: "Graphic Design & Ad Creatives | Bright Canvas",
    description:
      "Graphic design, branding and social media creatives by Bright Canvas. See our design work and tell us about your project.",
    heading: "Let’s paint it bright. Let’s build it right.",
    text: [
      "At Bright Canvas, we believe that every brand holds a story worth painting. It just needs the right canvas, and the right hands.",
    ],
  },
  "/tech": {
    title: "AI Automation, CRM Integration & SEO | Bright Canvas",
    description:
      "AI automation, lead generation systems, SEO, CRM integration and AI calling agents built by Bright Canvas for growing businesses.",
    heading: "AI Intelligent Systems Division",
    text: [
      "AI automation, AI lead generation, SEO, CRM integration and AI calling agents.",
      "We automate your internal workflows using tools like n8n, Zapier and custom APIs, and connect your CRM with your marketing and sales tools.",
    ],
  },
  "/blog": {
    title: "Blog | Branding, Design & AI Tips from Bright Canvas",
    description:
      "Practical articles on branding, design, websites and AI tools for small businesses, from the Bright Canvas team.",
    heading: "Blogs",
    text: [],
  },
  "/contact": {
    title: "Contact Bright Canvas | Start Your Project",
    description:
      "Tell Bright Canvas about your website, branding or ad creative project. Send us a message or email info@brightcanvas.in.",
    heading: "Let’s Start Something Meaningful",
    text: ["Tell us where you are and where you want to go. Email info@brightcanvas.in."],
  },
  "/work": {
    title: "Our Services & Work | Bright Canvas",
    description:
      "Branding, tech, content, growth and data solutions from Bright Canvas.",
    heading: "Our Work",
    text: [
      "Crafting impactful designs, engaging videos, and unique branding solutions that bring ideas to life.",
    ],
  },
};

export const DEFAULT_TAGLINE =
  "Where ideas awaken with creativity, we craft designs that inspire, tell stories, and bring visions to life. Let's create something extraordinary together.";

export const normalisePath = (path) =>
  (path || "/").toLowerCase().replace(/\/+$/, "") || "/";

export const pageMeta = (path, content) => {
  const base = PAGES[path];
  if (!base) return null;
  const custom = content?.pages?.[path] || {};
  return {
    ...base,
    title: custom.title || base.title,
    description: custom.description || base.description,
  };
};

// The website used to build every address from the title. Those links are
// already shared and indexed, so they must keep working.
export const titleSlug = (blog) =>
  (blog.blogTitle || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "_");

export const blogSlug = (blog) => blog.slug || titleSlug(blog);

export const workSlug = (work) =>
  (work.title || "").toLowerCase().replace(/[^a-z0-9]/g, "");

export const blogPath = (blog) => `/blog/blogpage/${blogSlug(blog)}`;

export const stripHtml = (html) =>
  (html || "")
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

export const shorten = (text, max = 155) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : max - 1)}…`;
};

export const toDate = (value) => {
  if (!value) return null;
  const d = value.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const postedText = (blog) => {
  const day = (blog.datePosted || "").split(" - ")[0];
  return /\d{4}/.test(day) ? `${day} UTC` : null;
};

export const blogDate = (blog) =>
  toDate(blog.publishedAt) ||
  toDate(postedText(blog)) ||
  toDate(blog.createdAt);

export const blogMeta = (blog) => ({
  title: blog.seoTitle || `${blog.blogTitle} | ${SITE_NAME}`,
  description: blog.seoDescription || shorten(stripHtml(blog.blogContent)),
  image: blog.imgLink || DEFAULT_IMAGE,
});

export const organizationLd = (content) => {
  const b = content?.business || {};
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: DEFAULT_IMAGE,
    image: DEFAULT_IMAGE,
    description: PAGES["/"].description,
    email: "info@brightcanvas.in",
    sameAs: SOCIAL_LINKS,
    ...(b.legalName && { legalName: b.legalName }),
    ...(b.phone && { telephone: b.phone }),
    ...(b.gstin && { taxID: b.gstin }),
    ...(b.address && { address: b.address }),
  };
};

export const blogLd = (blog) => {
  const meta = blogMeta(blog);
  const published = blogDate(blog);
  const modified = toDate(blog.updatedAt);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.blogTitle,
    description: meta.description,
    image: [meta.image],
    mainEntityOfPage: `${SITE_URL}${blogPath(blog)}`,
    author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    ...(published && { datePublished: published.toISOString() }),
    ...(modified && { dateModified: modified.toISOString() }),
  };
};

/* ---- Service pages from the admin panel ---- */
export const servicePath = (page) => `/services/${page.slug}`;
export const serviceItems = (option) => (option.items || "").split("\n").map((s) => s.trim()).filter(Boolean);
export const serviceMeta = (page) => ({
  title: page.seoTitle || `${page.heading} | ${SITE_NAME}`,
  description: page.seoDescription || shorten(page.intro || ""),
});
export const serviceLd = (page) => {
  const offers = (page.prices || [])
    .map((p) => ({ name: p.name, price: (p.price || "").replace(/[^0-9]/g, "") }))
    .filter((p) => p.price)
    .map((p) => ({ "@type": "Offer", name: p.name, price: p.price, priceCurrency: "INR" }));
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: page.heading,
    description: serviceMeta(page).description,
    url: `${SITE_URL}${servicePath(page)}`,
    provider: { "@id": `${SITE_URL}/#organization` },
    ...(page.area && { areaServed: page.area }),
    ...(offers.length && { offers }),
  };
};
