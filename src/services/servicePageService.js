import { useEffect, useState } from "react";
import { firestore } from "./firestore";
import { seed, whenIdle } from "./seed";

// Pages written in the admin panel under "Service Pages". Loaded once and
// shared by the page itself and the footer links.
let request;
const load = () => {
  if (import.meta.env.VITE_PREVIEW) return Promise.resolve([]);
  request ??= (seed().services ? whenIdle() : Promise.resolve()).then(firestore)
    .then(({ collection, getDocs, query, where, db }) => getDocs(query(collection(db, "servicePages"), where("status", "==", "published"))))
    .then((snap) => snap.docs.map((d) => ({ ...d.data(), slug: d.id })).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)))
    .catch((error) => {
      console.warn("Service pages not loaded:", error.message);
      request = null;
      return null;
    });
  return request;
};

// undefined while loading, null when loading failed and nothing was built in.
export const useServicePages = () => {
  const [pages, setPages] = useState(() => seed().services);
  useEffect(() => {
    let active = true;
    load().then((data) => active && setPages((had) => data || had || null));
    return () => { active = false; };
  }, []);
  return pages;
};
