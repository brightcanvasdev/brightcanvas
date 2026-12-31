// Used by scripts/prerender.mjs at build time, never sent to visitors.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import Home from "./pages/Home";
import About from "./pages/About";
import Design from "./pages/Design";
import Tech from "./pages/Tech";
import Blog from "./pages/Blog";
import BlogPage from "./pages/BlogPage";
import ServicePage from "./pages/ServicePage";
import ContactPage from "./pages/ContactPage";
import NotFound from "./pages/NotFound";

const pages = { Home, About, Design, Tech, Blog, BlogPage, ServicePage, ContactPage, NotFound };

export const render = (url, data) => {
  globalThis.__BC__ = data;
  return renderToString(<App Router={StaticRouter} routerProps={{ location: url }} pages={pages} />);
};
