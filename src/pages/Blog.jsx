import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { NavLink } from "react-router";
import Footer from "../components/Footer";
import { fetchPublishedBlogs } from "../services/blogService";
import { ScrollToTop } from "../utils/ScrollToTop";

/* ─── Blog card ─────────────────────────────────────────── */
const BlogCard = ({ blog, index }) => {
  const wordCount = blog.blogContent?.replace(/<[^>]+>/g, "").split(/\s+/).length || 0;
  const readMin   = Math.max(1, Math.ceil(wordCount / 200));
  const slug      = blog.routeName || blog.slug;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.12, ease: "easeOut" }}
      className="relative"
    >
      {/* Individual card glow - matches Home Page */}
      
      <NavLink to={`/blog/blogPage/${slug}`} className="block h-full group">
        <div
          className="h-full flex flex-col bg-[#151515] rounded-[20px] overflow-hidden
                     hover:drop-shadow-glow
                     hover:scale-105
                     transition-all
                     ease-out
                     duration-500"
        >
          {/* Thumbnail */}
          <div className="overflow-hidden aspect-[16/10] w-full flex-shrink-0">
            <img
              src={blog.ImageUrl || blog.imgLink}
              alt={blog.title || blog.blogTitle}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          {/* Content */}
          <div className="flex flex-col gap-3 p-5 flex-1">
            <h2 className="cabinetBold text-white text-base lg:text-lg leading-snug line-clamp-2">
              {blog.title || blog.blogTitle}
            </h2>
            <p className="cabinetRegular text-project-gray text-xs lg:text-sm line-clamp-2 flex-1">
              {blog.excerpt || ""}
            </p>
            <div className="flex items-center gap-2 mt-auto pt-1">
              <span className="cabinetRegular text-project-gray text-xs">
                {blog.date || blog.datePosted}
              </span>
              <span className="text-project-gray/40 text-xs">•</span>
              <span className="cabinetRegular text-project-gray text-xs">
                {readMin} min read
              </span>
            </div>
          </div>
        </div>
      </NavLink>
    </motion.div>
  );
};

/* ─── Skeleton loader card ───────────────────────────────── */
const SkeletonCard = () => (
  <div className="bg-[#151515] rounded-[20px] overflow-hidden animate-pulse">
    <div className="aspect-[16/10] bg-zinc-800 w-full" />
    <div className="p-5 flex flex-col gap-3">
      <div className="h-4 bg-zinc-800 rounded w-full" />
      <div className="h-4 bg-zinc-800 rounded w-3/4" />
      <div className="h-3 bg-zinc-800 rounded w-1/3 mt-2" />
    </div>
  </div>
);

/* ─── Main Blog page ─────────────────────────────────────── */
const Blog = () => {
  ScrollToTop();
  const [blogs, setBlogs]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublishedBlogs()
      .then(setBlogs)
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  return (
    <motion.div
      className="w-full min-h-screen bg-black text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* ── Page content ── */}
      <div className="w-full flex flex-col items-center pt-32 pb-0">

        {/* ── Title ── */}
        <motion.div
          className="flex flex-col items-center mb-12"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-4xl md:text-5xl cabinetMedium text-white">
            Blogs
          </span>
          <img
            src="./Images/Title Stroke.webp"
            alt=""
            className="w-28 lg:w-40 mt-1"
          />
        </motion.div>

        {/* ── Grid ── */}
        <div className="w-full max-w-7xl px-6 lg:px-12 pb-16 relative">

  {/* Background Glow */}
  <div
    className="
      absolute
      inset-0
      bg-[#e95e1e]/20
      blur-[220px]
      rounded-full
      pointer-events-none
      -z-10
    "
  />
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 relative z-10">
              {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-20 text-zinc-500 cabinetRegular text-lg">
              No blogs published yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {blogs.map((blog, i) => (
                <BlogCard key={blog.id} blog={blog} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="w-full flex justify-center pb-10 px-6">
        <Footer />
      </div>
    </motion.div>
  );
};

export default Blog;
