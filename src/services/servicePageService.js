import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase/firebase-config";

// Pages written in the admin panel under "Service Pages". Loaded once and
// shared by the page itself and the footer links.
let request;
const load = () => {
  request ??= getDocs(query(collection(db, "servicePages"), where("status", "==", "published")))
    .then((snap) => snap.docs.map((d) => ({ ...d.data(), slug: d.id })).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)))
    .catch((error) => {
      console.warn("Service pages not loaded:", error.message);
      request = null;
      return null;
    });
  return request;
};

// undefined while loading, null when loading failed.
export const useServicePages = () => {
  const [pages, setPages] = useState();
  useEffect(() => {
    let active = true;
    load().then((data) => active && setPages(data));
    return () => { active = false; };
  }, []);
  return pages;
};
