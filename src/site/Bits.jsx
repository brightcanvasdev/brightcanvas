import { useEffect, useRef, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";

// False while pages are being prerendered, where there is no screen to ask.
export const screenIs = (q) => typeof matchMedia === "function" && matchMedia(q).matches;
/** The same question for rendering: starts as "no", like the prerendered page, then updates itself. */
export const useScreen = (q) =>
  useSyncExternalStore(
    (tell) => { const m = matchMedia(q); m.addEventListener("change", tell); return () => m.removeEventListener("change", tell); },
    () => screenIs(q), () => false);
export const calm = () => screenIs("(prefers-reduced-motion:reduce)");

export const Arrow = () => (
  <i><svg viewBox="0 0 24 24" fill="none" stroke="#101010" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" /></svg></i>
);

export const Btn = ({ to, href, children, className = "", ...rest }) =>
  to ? <Link className={`btn ${className}`} to={to} {...rest}>{children}<Arrow /></Link>
     : <a className={`btn ${className}`} href={href} {...rest}>{children}<Arrow /></a>;

const Star = () => (
  <svg viewBox="0 0 24 24"><path fill="#101010" d="M12 0c1 7 4 11 12 12-8 1-11 5-12 12C11 17 8 13 0 12 8 11 11 7 12 0Z" /></svg>
);
export const Marquee = ({ lines }) => (
  <div className="mq" aria-hidden="true"><div>
    {[...lines, ...lines].map((l, i) => <span key={i}>{l}<Star /></span>)}
  </div></div>
);

/** A statement whose words get painted in as you scroll. */
export function Say({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current, words = [...el.children];
    const read = () => {
      const r = el.getBoundingClientRect();
      const q = calm() ? 1 : (innerHeight * 0.84 - r.top) / (r.height + innerHeight * 0.12);
      words.forEach((w, i) => w.classList.toggle("on", i / words.length < q));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);
  return <p className="say" ref={ref}>{children.split(" ").flatMap((w, i) => [<span key={i}>{w}</span>, " "])}</p>;
}
