import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Hero from "../site/Hero";
import Stroke from "../site/Stroke";
import Art from "../site/Art";
import Chat from "../site/Chat";
import Contact from "../site/Contact";
import LatestPosts from "../site/LatestPosts";
import { Btn, Marquee, Say } from "../site/Bits";
import brandIcon from "../assets/icons/brand.webp";
import webIcon from "../assets/icons/web.webp";
import contentIcon from "../assets/icons/content.webp";
import { pick } from "../lib/work";
import { SERVICES } from "../seo/copy";

// The three supplied icons are image masks; the other two are drawn as paths.
const PICTURES = [
  brandIcon,
  webIcon,
  contentIcon,
  "M190 408H323Q349 404 350 378C350 262 422 290 422 178A166 166 0 0 0 90 178C90 290 163 262 163 378Q165 404 190 408M190 410V430Q192 455 216 455H298Q321 455 323 430V410M220 457V478Q222 502 244 502H270Q292 500 293 478V457M176 300V262M230 300V226M284 300V246M338 300V196M170 196 226 150 280 176 342 112M298 110H344V156",
  "M382 210A172 172 0 1 1 38 210 172 172 0 0 1 382 210ZM332 332 366 366M352 380 384 348 468 432Q482 450 466 466 450 482 432 468ZM196 122A102 102 0 1 0 298 224H196ZM228 100A92 92 0 0 1 318 190H228Z",
];

function Services() {
  const list = useRef(null);
  useEffect(() => {
    if (!matchMedia("(hover:none)").matches) return;
    // no hover on touch screens, so the icon in view lights up instead
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("on", e.isIntersecting)), { rootMargin: "-28% 0px -36%" });
    for (const li of list.current.children) io.observe(li);
    return () => io.disconnect();
  }, []);
  return (
    <section className="paper sec" id="services" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="duo" data-s=".97,.95" data-sm=".97,1.06"><p className="display">Pick a problem. We'll paint over it.</p><h2 className="h2">Design, website and marketing services</h2></div>
      <ul className="sv" ref={list}>
        {SERVICES.map(([t, d], i) => { const path = PICTURES[i]; return (
          <li key={t}>
            <span className="ic" data-s={i % 2 ? ".5,.5;.36,1.28" : ".85,-.32;.5,.5;.64,1.3"} data-sm={i === 4 ? ".5,.5;.66,1.36" : i ? ".5,.5" : ".9,-.36;.5,.5"}>{path.startsWith("M") ? <svg viewBox="0 0 512 512" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={path} strokeWidth="18" fill="none" /></svg> : <i style={{ "--i": `url("${path}")` }} />}</span>
            <div><h3 className="h3">{t}</h3><p>{d}</p></div>
          </li>
        ); })}
      </ul>
    </div></section>
  );
}

const reel = pick("4", "1", "nature", "2", "holly", "5", "3", "Sub");

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee lines={["Ideas that sell", "Your logo called. It wants a raise", "Make it pop, but professionally", "Blank canvas? Our favourite kind"]} />
      <div className="pg">
        <Stroke />
        <section className="paper sec" data-s=".8,-.01;.93,.45;.95,.99" data-sm=".8,-.01;.985,.3;.985,.62;.95,.985"><div className="wrap duet"><div>
          <Say>Your logo, your website and your Instagram should sound like the same person. We design them that way.</Say>
          <div className="tags"><span className="tag">One team, start to finish</span><span className="tag y">Design that works</span><span className="tag">Systems that think</span></div></div>
          <Art id="band" />
        </div></section>
        <Services />
        <section className="dark sec" data-s=".9,-.06;.988,.22;.975,.8;.86,1.0" data-sm=".84,-.07;.985,.2;.985,.75;.9,.985">
          <div className="wrap"><div className="duo"><p className="display">Fresh paint. Mind your fingers.</p><h2 className="h2">Graphic design and campaign work</h2></div></div>
          <div className="reel" tabIndex={0} aria-label="Design work, scroll sideways">
            {reel.map((r) => <Link key={r.id} to="/design" aria-label={`${r.alt}. See the design page`}><img src={r.src} srcSet={r.small ? `${r.small} 480w, ${r.src} ${r.w}w` : undefined} sizes="(min-width:1024px) 400px, 160px" alt="" width={r.w} height={r.h} loading="lazy" /></Link>)}
          </div>
          <div className="wrap" style={{ marginTop: 32 }}><Btn to="/design" className="wide">See all design work</Btn></div>
        </section>
        <Chat />
        <Contact />
      </div>
      <LatestPosts />
    </>
  );
}
