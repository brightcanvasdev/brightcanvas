// What scripts/prerender.mjs wrote into this page from the admin panel, so the
// first screen is complete before the database is asked for anything newer.
export const seed = () => globalThis.__BC__ || {};

// Newer data can wait until the page has finished loading.
export const whenIdle = () =>
  new Promise((go) => {
    const soon = () => ("requestIdleCallback" in window ? requestIdleCallback(() => go(), { timeout: 3000 }) : setTimeout(go, 800));
    if (document.readyState === "complete") soon();
    else addEventListener("load", soon, { once: true });
  });
