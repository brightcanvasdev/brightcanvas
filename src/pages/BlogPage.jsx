import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useParams, NavLink } from "react-router";
import { fetchBlogByRouteName, fetchPublishedBlogs } from "../services/blogService";
import Footer from "../components/Footer";
import { applySeo } from "../seo/Seo";
import { blogMeta, blogPath, stripHtml } from "../seo/site";
import { ScrollToTop } from "../utils/ScrollToTop";

/* ─────────────────────────────────────────────
   FADE-UP WRAPPER — reusable scroll animation
───────────────────────────────────────────── */
const FadeUp = ({ children, delay = 0, className = "" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 32 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-40px" }}
    transition={{ duration: 0.7, delay, ease: "easeOut" }}
  >
    {children}
  </motion.div>
);

/* ─────────────────────────────────────────────
   RELATED BLOG CARD
───────────────────────────────────────────── */
const RelatedCard = ({ blog, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay: index * 0.12, ease: "easeOut" }}
    whileHover={{ y: -4, transition: { duration: 0.2 } }}
  >
    <NavLink to={`/blog/blogPage/${blog.routeName}`} className="block h-full">
      <div className="bg-zinc-900 rounded-2xl overflow-hidden border border-white/5 hover:border-project-orange/40 transition-all duration-300 h-full flex flex-col">
        <div className="overflow-hidden">
          <img
            src={blog.ImageUrl || blog.imgLink}
            alt={blog.title || blog.blogTitle}
            loading="lazy"
            className="w-full h-48 object-cover transition-transform duration-500 hover:scale-105"
          />
        </div>
        <div className="p-5 flex flex-col gap-3 flex-1">
          <h3 className="cabinetBold text-white text-base leading-snug line-clamp-2">
            {blog.title || blog.blogTitle}
          </h3>
          <span className="cabinetRegular text-project-gray text-xs">
            {blog.date || blog.datePosted}
          </span>
          <div className="mt-auto pt-3">
            <span className="text-project-orange cabinetBold text-xs tracking-wider uppercase hover:underline">
              Read More →
            </span>
          </div>
        </div>
      </div>
    </NavLink>
  </motion.div>
);

/* ─────────────────────────────────────────────
   LOADING SKELETON
───────────────────────────────────────────── */
const LoadingSkeleton = () => (
  <div className="w-full max-w-3xl mx-auto px-6 pt-32 pb-20 animate-pulse">
    <div className="h-4 bg-zinc-800 rounded w-48 mb-6" />
    <div className="h-10 bg-zinc-800 rounded w-full mb-3" />
    <div className="h-10 bg-zinc-800 rounded w-3/4 mb-8" />
    <div className="h-80 bg-zinc-800 rounded-2xl mb-10" />
    {[1, 2, 3].map((i) => (
      <div key={i} className="h-5 bg-zinc-800 rounded w-full mb-3" />
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN BLOG PAGE
───────────────────────────────────────────── */
const BlogPage = () => {
  ScrollToTop();

  const { routeName } = useParams();
  const [blogData, setBlogData]       = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [blog, allBlogs] = await Promise.all([
          fetchBlogByRouteName(routeName),
          fetchPublishedBlogs(),
        ]);

        if (blog) {
          setBlogData(blog);
          setError(null);
          applySeo({ ...blogMeta(blog), path: blogPath(blog), type: "article" });
          // Related = other blogs, max 3
          setRelatedBlogs(
            allBlogs.filter((b) => b.routeName !== routeName).slice(0, 3)
          );
        } else {
          setError("Blog not found");
          applySeo({ title: "Page not found | Bright Canvas", description: "", path: `/blog/blogPage/${routeName}`, noindex: true });
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load blog");
      } finally {
        setLoading(false);
      }
    };

    if (routeName) load();
  }, [routeName]);

  /* ── Loading ── */
  if (loading) {
    return (
      <motion.div
        className="w-full min-h-screen bg-black text-white"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      >
        <LoadingSkeleton />
      </motion.div>
    );
  }

  /* ── Error ── */
  if (error || !blogData) {
    return (
      <motion.div
        className="w-full min-h-screen bg-black text-white flex flex-col items-center justify-center gap-6 pt-32"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      >
        <p className="cabinetBold text-2xl text-white/60">Blog not found</p>
        <NavLink to="/blog"
          className="text-project-orange cabinetBold text-sm tracking-wider uppercase hover:underline">
          ← Back to Blog
        </NavLink>
      </motion.div>
    );
  }

  /* ── Estimate reading time ── */
  const wordCount  = stripHtml(blogData.blogContent).split(/\s+/).length || 0;
  const readingMin = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <motion.div
      className="w-full min-h-screen bg-black text-white overflow-x-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >

      {/* ══════════════════════════════════════
          HERO — title, meta, featured image
      ══════════════════════════════════════ */}
      <section className="w-full pt-32 pb-0">
        <div className="max-w-3xl mx-auto px-6">

          {/* Breadcrumb */}
          <motion.div
            className="flex items-center gap-2 mb-8"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <NavLink to="/blog"
              className="text-project-orange cabinetBold text-xs tracking-[0.15em] uppercase hover:underline">
              Blog
            </NavLink>
            <span className="text-white/30 text-xs">/</span>
            <span className="text-white/40 text-xs cabinetRegular truncate max-w-xs">
              {blogData.blogTitle}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="cabinetBold text-3xl sm:text-4xl lg:text-5xl text-white leading-tight mb-6"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            {blogData.blogTitle}
          </motion.h1>

          {/* Meta row */}
          <motion.div
            className="flex flex-wrap items-center gap-4 mb-10"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            {/* Author avatar placeholder */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-project-orange to-project-grad-yellow flex items-center justify-center text-black text-xs cabinetBold">
                BC
              </div>
              <span className="cabinetMedium text-white/80 text-sm">Bright Canvas</span>
            </div>
            <span className="text-white/20">·</span>
            <span className="cabinetRegular text-project-gray text-sm">
              {blogData.datePosted}
            </span>
            <span className="text-white/20">·</span>
            <span className="cabinetRegular text-project-gray text-sm">
              {readingMin} min read
            </span>
          </motion.div>
        </div>

        {/* Featured image — full width inside max container */}
        <motion.div
          className="max-w-4xl mx-auto px-6"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
        >
          <div className="rounded-2xl lg:rounded-3xl overflow-hidden">
            <img
              src={blogData.imgLink}
              alt={blogData.imgAlt || blogData.blogTitle}
              className="w-full max-h-[520px] object-cover"
            />
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════
          BLOG CONTENT
      ══════════════════════════════════════ */}
      <section className="w-full py-16">
        <FadeUp className="max-w-3xl mx-auto px-6">
          <div
            className="blog-content"
            dangerouslySetInnerHTML={{ __html: blogData.blogContent }}
          />
        </FadeUp>
      </section>

      {/* ══════════════════════════════════════
          PREV / NEXT NAVIGATION
      ══════════════════════════════════════ */}
      <section className="max-w-3xl mx-auto px-6 py-10 border-t border-white/8">
        <div className="flex justify-between items-center gap-4">
          <NavLink to="/blog"
            className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-project-orange/40 text-white cabinetMedium text-sm px-5 py-3 rounded-xl transition-all duration-200">
            ← All Articles
          </NavLink>
          <NavLink to="/contact"
            className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-project-orange/40 text-white cabinetMedium text-sm px-5 py-3 rounded-xl transition-all duration-200">
            Work With Us →
          </NavLink>
        </div>
      </section>

      {/* ══════════════════════════════════════
          RELATED ARTICLES
      ══════════════════════════════════════ */}
      {relatedBlogs.length > 0 && (
        <section className="w-full px-6 py-16 bg-zinc-950">
          <div className="max-w-5xl mx-auto">
            {/* Section heading */}
            <FadeUp className="mb-10">
              <span className="text-project-orange cabinetBold text-xs tracking-[0.2em] uppercase block mb-2">
                Keep Reading
              </span>
              <h2 className="cabinetBold text-2xl lg:text-3xl bg-gradient-to-r from-white to-project-grad-yellow bg-clip-text text-transparent">
                Related Articles
              </h2>
            </FadeUp>

            {/* Cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedBlogs.map((blog, i) => (
                <RelatedCard key={blog.id || i} blog={blog} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════
          FOOTER
      ══════════════════════════════════════ */}
      <div className="w-full bg-black flex justify-center py-10 px-6">
        <Footer />
      </div>

    </motion.div>
  );
};

export default BlogPage;
