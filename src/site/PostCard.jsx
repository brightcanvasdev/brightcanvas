import { Link } from "react-router-dom";
import { drawBulb } from "../lib/bulb";

const minutes = (b) => b.mins || Math.max(1, Math.ceil((b.blogContent || "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).length / 200));
// The admin panel saves dates as "December 30, 2026 - 3 min read"
export const byline = (b) => [(b.datePosted || "").split(" - ")[0], `${minutes(b)} min read`].filter(Boolean).join(", ");

export default function PostCard({ post, as: H = "h3" }) {
  return (
    <Link className="post" to={`/blog/blogpage/${post.routeName}`}>
      <div className="im">{post.imgLink
        ? <img src={post.imgLink} alt="" width="640" height="400" loading="lazy" />
        : <svg viewBox="85 62 250 340" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawBulb("#101010") }} />}</div>
      <div><H className="h3">{post.blogTitle}</H><small>{byline(post)}</small></div>
    </Link>
  );
}
