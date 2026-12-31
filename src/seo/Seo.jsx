import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { PAGES, SITE_URL, DEFAULT_IMAGE, normalisePath, pageMeta } from "./site";
import { rememberVisit, startAnalytics } from "../services/tracking";
import { useSiteContent } from "../services/siteContentService";

const setTag = (selector, create, attr, value) => {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement(create.tag);
    Object.entries(create.attrs).forEach(([k, v]) => tag.setAttribute(k, v));
    document.head.appendChild(tag);
  }
  tag.setAttribute(attr, value);
};
const setMeta = (key, name, value) =>
  setTag(`meta[${key}="${name}"]`, { tag: "meta", attrs: { [key]: name } }, "content", value);

export const applySeo = ({ title, description, path, image, type = "website", noindex }) => {
  const url = `${SITE_URL}${path}`;
  document.title = title;
  setMeta("name", "title", title);
  setMeta("name", "description", description);
  setMeta("name", "robots", noindex ? "noindex" : "index, follow, max-image-preview:large");
  setTag('link[rel="canonical"]', { tag: "link", attrs: { rel: "canonical" } }, "href", url);
  setMeta("property", "og:type", type);
  setMeta("property", "og:url", url);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:image", image || DEFAULT_IMAGE);
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  setMeta("name", "twitter:image", image || DEFAULT_IMAGE);
};

// Keeps the tab title and search tags right as people move between pages.
const RouteSeo = () => {
  const { pathname } = useLocation();
  const content = useSiteContent();
  useEffect(() => { rememberVisit(); }, []);
  useEffect(() => { startAnalytics(content.gaId); }, [content.gaId]);
  useEffect(() => {
    const path = normalisePath(pathname);
    if (PAGES[path]) applySeo({ ...pageMeta(path, content), path });
  }, [pathname, content]);
  return null;
};
export default RouteSeo;
