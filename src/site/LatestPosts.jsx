import { useBlogs } from "../services/blogService";
import PostCard from "./PostCard";
import { Btn } from "./Bits";

export default function LatestPosts() {
  const posts = (useBlogs()[0] || []).slice(0, 3);
  if (!posts.length) return null;
  return (
    <section className="paper sec"><div className="wrap">
      <h2 className="h2">From the blog</h2>
      <div className="posts" style={{ margin: "32px 0" }}>{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
      <Btn to="/blog" className="wide">Read all articles</Btn>
    </div></section>
  );
}
