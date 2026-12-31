import "./App.css";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

// Components
import RouteSeo from "./seo/Seo";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import CustomCursor from "./components/CustomCursor1";
//import FluidCursorEffect from "./components/FluidCursorEffect";

// Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Blog from "./pages/Blog";
import Work from "./pages/Work";
import BlogPage from "./pages/BlogPage";
import WorkPage from "./pages/WorkPage";
import ContactPage from "./pages/ContactPage";
import NotFound from "./pages/NotFound";
import Tech from "./pages/Tech";
import Design from "./pages/Design";
import ServicePage from "./pages/ServicePage";

/* Layout wrapper — adds NavBar to all public pages */
const PublicLayout = () => (
  <div className="flex flex-col items-center w-full min-h-screen">
    <NavBar />
    <Outlet />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      {/* Fluid smoke trail — transparent overlay, behind cursor, above bg */}
      {/*<FluidCursorEffect />/}
      {/* Custom Brush Cursor */}
      <RouteSeo />
      <CustomCursor />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/tech" element={<Tech />} />
          <Route path="/design" element={<Design />} />
          <Route path="/blog/blogpage/:routeName" element={<BlogPage />} />
          <Route path="/work/workpage/:routeName" element={<WorkPage />} />
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;