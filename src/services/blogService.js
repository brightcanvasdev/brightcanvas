import { useEffect, useState } from "react";
import { firestore } from "./firestore";
import { seed, whenIdle } from "./seed";
import { blogDate, blogSlug, titleSlug } from "../seo/site";

const sample = () => [
  ["Top 5 AI Tools Small Businesses Should Use in 2025 (No Tech Skills Needed)", "June 15, 2026"],
  ["Why a Good Logo is Important for Your Brand", "September 26, 2025"],
].map(([blogTitle, datePosted], id) => ({ id, blogTitle, datePosted, routeName: titleSlug({ blogTitle }), blogContent: "<p>In this preview the article text is left out. The live site shows the full article from your admin panel.</p>" }));

let cache;
const load = () =>
  (cache ??= (async () => {
    if (import.meta.env.VITE_PREVIEW) return sample();
    try {
      if (seed().blogs) await whenIdle();
      const { collection, query, where, getDocs, db } = await firestore();
      const snap = await getDocs(query(collection(db, "blogs"), where("status", "==", "published")));
      // Sorted here, not by the database, which leaves out any post that has no "createdAt".
      const day = (b) => blogDate(b)?.getTime() || 0;
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data(), routeName: blogSlug(doc.data()) }))
        .filter((b) => b.blogTitle && b.routeName).sort((a, b) => day(b) - day(a));
    } catch (error) {
      console.warn("Could not load the newest articles:", error.message);
      cache = undefined;
      return null;
    }
  })());

/** [posts, failed]. Starts with the posts built into the page, then the newest ones. */
export const useBlogs = () => {
  const [state, setState] = useState(() => [seed().blogs || null, false]);
  useEffect(() => {
    let live = true;
    load().then((fresh) => live && setState(([had]) => (fresh ? [fresh, false] : [had, true])));
    return () => { live = false; };
  }, []);
  return state;
};

/** Finds a post by its web address. Older title-based addresses still work. */
export const findBlog = (posts, routeName) =>
  posts.find((b) => b.routeName === routeName) || posts.find((b) => titleSlug(b) === routeName);
