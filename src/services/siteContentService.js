import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase-config";

// Text edited on the admin panel's "Site Content" page.
let request;
const load = () => {
  request ??= getDoc(doc(db, "siteContent", "site"))
    .then((snap) => (snap.exists() ? snap.data() : {}))
    .catch((error) => {
      console.warn("Using built-in site text:", error.message);
      return {};
    });
  return request;
};

export const useSiteContent = () => {
  const [content, setContent] = useState({});
  useEffect(() => {
    let active = true;
    load().then((data) => active && setContent(data));
    return () => { active = false; };
  }, []);
  return content;
};
