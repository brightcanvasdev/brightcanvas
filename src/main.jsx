import { Component, StrictMode, lazy } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import App from "./App.jsx";

// If something breaks, visitors see a friendly message, not code.
class Safety extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch(error) { console.error(error); }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="site dark" style={{ minHeight: "100svh", display: "grid", placeContent: "center", padding: 24, gap: 16 }}>
        <h1 className="h1">Something went wrong</h1>
        <p>Please refresh the page, or email info@brightcanvas.in.</p>
      </div>
    );
  }
}

const LOAD = {
  Home: () => import("./pages/Home"),
  About: () => import("./pages/About"),
  Design: () => import("./pages/Design"),
  Tech: () => import("./pages/Tech"),
  Blog: () => import("./pages/Blog"),
  BlogPage: () => import("./pages/BlogPage"),
  ServicePage: () => import("./pages/ServicePage"),
  ContactPage: () => import("./pages/ContactPage"),
  NotFound: () => import("./pages/NotFound"),
};
const pageFor = (path) => {
  const p = path.toLowerCase().replace(/\/+$/, "");
  if (p.startsWith("/blog/blogpage/")) return "BlogPage";
  if (p.startsWith("/services/")) return "ServicePage";
  return { "": "Home", "/about": "About", "/design": "Design", "/tech": "Tech", "/blog": "Blog", "/contact": "ContactPage" }[p] || "NotFound";
};

// After a new version goes live, a tab left open may ask for a file that is gone. Reload once.
addEventListener("vite:preloadError", (e) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem("bc-reload") || 0) < 60000) return;
    sessionStorage.setItem("bc-reload", String(Date.now()));
  } catch { return; }
  e.preventDefault();
  location.reload();
});

// The private preview runs inside another page, so it keeps addresses in memory.
const preview = import.meta.env.VITE_PREVIEW;
const pages = Object.fromEntries(Object.entries(LOAD).map(([name, load]) => [name, lazy(load)]));
const now = pageFor(preview ? "/" : location.pathname);
const start = () => {
  const root = document.getElementById("root");
  const app = <StrictMode><Safety><App Router={preview ? MemoryRouter : BrowserRouter} pages={pages} /></Safety></StrictMode>;
  // The HTML matches unless the host answered an unusual address with the "not found" page.
  if (root.firstElementChild && root.dataset.page === now) hydrateRoot(root, app);
  else createRoot(root).render(app);
};
// The page is already readable as HTML. Load its code first, then bring it to life in place.
LOAD[now]().then((m) => { pages[now] = m.default; }).catch(console.error).finally(start);
