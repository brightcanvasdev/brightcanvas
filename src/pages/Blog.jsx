import { useBlogs } from "../services/blogService";
import Art from "../site/Art";
import PostCard from "../site/PostCard";

export default function Blog() {
  const [posts, failed] = useBlogs();
  return (
    <>
      <section className="dark top"><div className="wrap duet"><div className="duo"><p className="display">Things we'd tell you over chai</p><h1 className="h1">Design, branding and website tips</h1></div><Art id="chai" eager /></div></section>
      <section className="paper sec" style={{ minHeight: "50svh" }}><div className="wrap">
        {import.meta.env.VITE_PREVIEW && <p className="note">Preview: the live site shows the articles and pictures from your admin panel.</p>}
        {posts === null ? <p role="status">{failed ? "The articles could not load. Please check your connection and refresh the page." : "Loading articles"}</p> : posts.length ? <div className="posts">{posts.map((p) => <PostCard key={p.id} post={p} as="h2" />)}</div> : <p>No articles yet. Come back soon.</p>}
      </div></section>
    </>
  );
}
