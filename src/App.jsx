import { Navigate, Route, Routes } from "react-router-dom";
import RouteSeo from "./seo/Seo";
import Layout from "./site/Layout";

/** Router and pages come from main.jsx in the browser and entry-server.jsx at build time. */
export default function App({ Router, routerProps, pages: P }) {
  return (
    <Router {...routerProps}>
      <RouteSeo />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<P.Home />} />
          <Route path="/about" element={<P.About />} />
          <Route path="/design" element={<P.Design />} />
          <Route path="/tech" element={<P.Tech />} />
          <Route path="/blog" element={<P.Blog />} />
          <Route path="/blog/blogpage/:routeName" element={<P.BlogPage />} />
          <Route path="/services/:slug" element={<P.ServicePage />} />
          <Route path="/contact" element={<P.ContactPage />} />
          {/* Project pages are switched off for now */}
          <Route path="/work/*" element={<Navigate to="/design" replace />} />
          <Route path="*" element={<P.NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
}
