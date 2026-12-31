import { useEffect, useState } from "react";
import { firestore } from "./firestore";
import { seed, whenIdle } from "./seed";

// Text edited on the admin panel's "Site Content" page.
let request;
export const loadSiteContent = () => {
  if (import.meta.env.VITE_PREVIEW) return Promise.resolve({});
  request ??= whenIdle().then(firestore)
    .then(({ doc, getDoc, db }) => getDoc(doc(db, "siteContent", "site")))
    .then((snap) => (snap.exists() ? snap.data() : {}))
    .catch((error) => {
      console.warn("Using built-in site text:", error.message);
      return seed().site || {};
    });
  return request;
};

export const useSiteContent = () => {
  const [content, setContent] = useState(() => seed().site || {});
  useEffect(() => {
    let active = true;
    loadSiteContent().then((data) => active && setContent(data));
    return () => { active = false; };
  }, []);
  return content;
};
