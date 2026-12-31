import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useBlogs, findBlog } from "../services/blogService";
import { applySeo } from "../seo/Seo";
import { blogMeta, blogPath } from "../seo/site";
import PostCard, { byline } from "../site/PostCard";
import { Btn } from "../site/Bits";

function Article({ post, others }) {
  useEffect(() => { applySeo({ ...blogMeta(post), path: blogPath(post), type: "article" }); }, [post]);
  return (
    <>
      <section className="dark top" style={{ paddingBottom: 48 }}><div className="wrap"><div className="art"><h1 className="h1">{post.blogTitle}</h1><p className="lead" style={{ marginTop: 16 }}>Bright Canvas, {byline(post)}</p></div></div></section>
      <section className="paper sec" style={{ paddingTop: 32 }}><div className="wrap">
        <article className="art">
          {post.imgLink && <img src={post.imgLink} alt={post.imgAlt || post.blogTitle} width="1200" height="675" fetchPriority="high" />}
          <div className="blog-content" dangerouslySetInnerHTML={{ __html: post.blogContent }} />
          <div style={{ marginTop: 40 }}><Btn to="/contact" className="wide">Work with us</Btn></div>
        </article>
        {others.length > 0 && <div style={{ marginTop: "var(--sec)" }}><h2 className="h2">Read next</h2><div className="posts" style={{ marginTop: 32 }}>{others.map((p) => <PostCard key={p.id} post={p} />)}</div></div>}
      </div></section>
    </>
  );
}

export default function BlogPage() {
  const { routeName } = useParams();
  const [posts, failed] = useBlogs();
  const found = posts && findBlog(posts, routeName);
  // The list on other pages carries no article text, so wait for the full one.
  const post = found && found.blogContent !== undefined ? found : null;
  const missing = posts !== null && !found;
  useEffect(() => {
    if (missing) applySeo({ title: "Page not found | Bright Canvas", description: "This article does not exist.", path: `/blog/blogpage/${routeName}`, noindex: true });
  }, [missing, routeName]);
  if (post) return <Article key={routeName} post={post} others={posts.filter((p) => p !== post).slice(0, 3)} />;
  return (
    <section className="dark top" style={{ minHeight: "80svh" }}><div className="wrap">
      {!missing ? <p role="status">{failed ? "This article could not load. Please check your connection and refresh the page." : "Loading article"}</p> : <><h1 className="h1" style={{ marginBottom: 24 }}>We couldn't find that article</h1><Btn to="/blog">All articles</Btn></>}
    </div></section>
  );
}
