import { Suspense, useEffect, useState, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import logo from "../assets/brand/logo-white.webp";
import logoLarge from "../assets/brand/logo-white-large.webp";
import { EMAIL, PHONE, WHATSAPP } from "../lib/contact";
import { useSiteContent } from "../services/siteContentService";
import { useServicePages } from "../services/servicePageService";
import { homeLine, servicePath } from "../seo/site";

const PAGES = [["/", "Home"], ["/about", "About"], ["/design", "Design"], ["/tech", "Tech"], ["/blog", "Blog"], ["/contact", "Contact"]];

function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);
  const close = () => setOpen(false);
  return (
    <header className="hd">
      <Link className="logo" to="/" onClick={close} aria-label="Bright Canvas home"><img src={logo} alt="Bright Canvas" width="660" height="317" /></Link>
      <nav id="menu" className={open ? "on" : ""} aria-label="Main">
        <ul>{PAGES.map(([to, name]) => <li key={to}><NavLink to={to} end={to === "/"} onClick={close}>{name}</NavLink></li>)}</ul>
      </nav>
      <Link className="cta" to="/contact" onClick={close}>Let's talk</Link>
      <button className="burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="#f1f1f1" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 8h16M4 16h11"} /></svg>
      </button>
    </header>
  );
}

function Footer() {
  const [lit, setLit] = useState(false);
  const { business = {} } = useSiteContent();
  const services = useServicePages() || [];
  // Filled in on the admin panel, under Site Content
  const details = [business.legalName, business.address, business.phone, business.gstin && `GSTIN ${business.gstin}`].filter(Boolean);
  return (
    <footer className="ft"><div className="wrap">
      <button className={`big ${lit ? "lit" : ""}`} aria-pressed={lit} aria-label="Bright Canvas. Switch the light on or off" onClick={() => setLit(!lit)}>
        <img src={logoLarge} alt="" width="1440" height="691" loading="lazy" />
      </button>
      <div className="cols">
        <p>{homeLine({})}.</p>
        <nav aria-label="Footer"><h2>Pages</h2><ul>{PAGES.map(([to, n]) => <li key={to}><Link to={to}>{n}</Link></li>)}</ul></nav>
        <div><h2>Follow</h2><ul><li><a href="https://www.instagram.com/brightcanvas.in" rel="noopener">Instagram</a></li><li><a href="https://www.linkedin.com/company/brightcanvas-in/" rel="noopener">LinkedIn</a></li></ul></div>
        <div><h2>Contact</h2><a href={`mailto:${EMAIL}`}>{EMAIL}</a><br /><a href={WHATSAPP} target="_blank" rel="noopener">WhatsApp {PHONE}</a></div>
      </div>
      {services.length > 0 && <nav className="more" aria-label="Services by area"><h2>Services</h2><ul>{services.map((s) => <li key={s.slug}><Link to={servicePath(s)}>{s.label}</Link></li>)}</ul></nav>}
      <p className="legal">© {new Date().getFullYear()} Bright Canvas. All rights reserved.{details.length > 0 && <><br />{details.join(", ")}</>}</p>
    </div></footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const first = useRef(true), main = useRef(null);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    scrollTo({ top: 0, behavior: "instant" });
    main.current?.focus({ preventScroll: true }); // keyboard and screen reader users start at the new page
  }, [pathname]);
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} key={pathname}><Suspense fallback={<div className="pg dark" />}><Outlet /></Suspense></main>
      <Footer />
    </div>
  );
}
