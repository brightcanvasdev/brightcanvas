// Shared by the website and by scripts/prerender.mjs, so both always agree.
export const SITE_URL = "https://brightcanvas.in";
export const SITE_NAME = "Bright Canvas";
export const DEFAULT_IMAGE = `${SITE_URL}/share.jpg`;
export const SOCIAL_LINKS = [
  "https://www.linkedin.com/company/brightcanvas-in/",
  "https://www.instagram.com/brightcanvas.in",
];

const LINE =
  "Graphic design, website design and development for businesses in Gurgaon, Delhi NCR and wherever the internet reaches";

// Defaults. The admin panel's "Site Content" page can override title,
// description and the homepage line without a code change.
export const PAGES = {
  "/": {
    title: "Graphic & Website Design, Gurgaon & NCR | Bright Canvas",
    description: `${LINE}.`,
  },
  "/about": {
    title: "About Us | Bright Canvas, Design Agency in Delhi NCR",
    description:
      "Bright Canvas is a design and technology agency in Delhi NCR. We blend strategy, graphic design, storytelling and code into brands people remember.",
  },
  "/design": {
    title: "Graphic Design Portfolio | Bright Canvas",
    description:
      "Posters, social media posts, invitations and ad campaigns designed by Bright Canvas for businesses in Gurgaon, Delhi NCR and beyond.",
  },
  "/tech": {
    title: "Website Development, SEO & AI Automation | Bright Canvas",
    description:
      "Website design and development, SEO, CRM integration, lead generation and AI automation for businesses in Gurgaon and Delhi NCR.",
  },
  "/blog": {
    title: "Blog | Design, Branding & Website Tips by Bright Canvas",
    description:
      "Plain-language advice on logos, branding, websites and AI tools for small businesses, from the team at Bright Canvas.",
  },
  "/contact": {
    title: "Contact Bright Canvas | Design & Websites, Delhi NCR",
    description:
      "Start a graphic design, branding or website project with Bright Canvas. Email info@brightcanvas.in or WhatsApp +91 96600 40051.",
  },
};

// The homepage line can be changed in the admin panel. Text saved for the old
// "Ideas That Sell" design is ignored, so it cannot replace the new line.
export const homeLine = (content) => {
  const own = (content?.tagline || "").trim();
  return !own || own.startsWith("Where ideas awaken") ? LINE : own.replace(/\.$/, "");
};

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
    logo: `${SITE_URL}/favicon.png`,
    image: DEFAULT_IMAGE,
    description: PAGES["/"].description,
    email: "info@brightcanvas.in",
    sameAs: SOCIAL_LINKS,
    ...(b.legalName && { legalName: b.legalName }),
    telephone: b.phone || "+91 96600 40051",
    areaServed: ["Gurgaon", "Noida", "Greater Noida", "Delhi"],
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
