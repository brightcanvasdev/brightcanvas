import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { bulbStyles, paintBulb } from "../lib/bulb";
import bulbMark from "../assets/brand/bulb-mark.webp";
import { Btn, calm, useScreen } from "./Bits";
import { useSiteContent } from "../services/siteContentService";
import { homeLine } from "../seo/site";

const LINES = ["Be the", "Bright", "One"];

function Bulb() {
  const [styles] = useState(bulbStyles);
  const [i, setI] = useState(0);
  const held = useRef(0);
  useEffect(() => {
    if (calm()) return;
    const id = setInterval(() => {
      if (Date.now() - held.current > 4500 && !document.hidden && scrollY < innerHeight) setI((v) => (v + 1) % styles.length);
    }, 1500);
    return () => clearInterval(id);
  }, [styles]);
  const [caption, art] = styles[i];
  return (
    <button className="bulbbtn" onClick={() => { held.current = Date.now(); setI((i + 1) % styles.length); }}>
      {art === "logo"
        ? <img key={i} className="pop" src={bulbMark} alt="" width="601" height="700" />
        : <svg key={i} className="pop" viewBox="60 50 290 366" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />}
      <span className="tag y">{caption}</span>
      <span className="sr">. Change the art style</span>
    </button>
  );
}

export default function Hero() {
  const content = useSiteContent();
  const hero = useRef(null), canvas = useRef(null), slogan = useRef(null), api = useRef({});
  const [dirty, setDirty] = useState(false);
  const [won, setWon] = useState(false);
  const touch = useScreen("(hover:none)");

  // Layout effect: it stops before the page is removed, so nothing draws on a page that is gone.
  useLayoutEffect(() => {
    const el = hero.current, cv = canvas.current, cx = cv.getContext("2d");
    const letters = [...slogan.current.querySelectorAll("b")];
    let VW, VH, D, pattern, last = null, user = false, p0 = null, done = false, raf = 0;
    const seen = new Set();

    const setup = () => {
      const r = el.getBoundingClientRect();
      if (VW === r.width && Math.abs(VH - r.height) < 120) return;
      VW = r.width; VH = r.height; D = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = VW * D; cv.height = VH * D;
      const a = document.createElement("canvas"); a.width = cv.width; a.height = cv.height;
      const c = a.getContext("2d"); c.scale(D, D);
      c.fillStyle = "#e8571e"; c.fillRect(0, 0, VW, VH);
      const fs = Math.max(74, VW * 0.1);
      c.font = `900 ${fs}px Gilroy,sans-serif`; c.textBaseline = "top";
      const words = ["logos websites reels ", "posters packaging ads ", "branding apps campaigns "];
      for (let y = -fs * 0.2, i = 0; y < VH; y += fs * 0.92, i++) {
        c.fillStyle = i % 2 ? "#d64a13" : "#cf4610";
        c.fillText(words[i % 3].repeat(5), -((i * 173) % 400), y);
      }
      for (let i = 0; i < Math.max(9, VW / 90); i++) {
        c.save();
        c.translate(((i * 0.618) % 1) * VW, ((i * 0.367 + 0.12) % 1) * VH);
        c.rotate(((i % 5) - 2) * 0.25);
        const s = 0.13 + (i % 3) * 0.05; c.scale(s, s); c.translate(-208, -230);
        paintBulb(c, ["#ffc414", "#101010", "#f8d2c0"][i % 3]);
        c.restore();
      }
      pattern = cx.createPattern(a, "no-repeat");
      seen.clear();
    };

    const N = 22, bristles = Array.from({ length: N }, (_, i) => ({ o: i / (N - 1) - 0.5, w: 0.5 + ((i * 37) % 10) / 10, s: ((i * 53) % 17) / 17 }));
    const dab = (x, y, first) => {
      const R = VW < 768 ? 58 : 92;
      if (first || !last) { last = { x, y }; return; }
      const dx = x - last.x, dy = y - last.y;
      if (Math.hypot(dx, dy) < 3) return;
      const a = Math.atan2(dy, dx), nx = -Math.sin(a), ny = Math.cos(a);
      cx.strokeStyle = pattern; cx.lineCap = "round";
      for (const b of bristles) {
        if (Math.abs(b.o) > 0.36 && Math.sin((x + y) * 0.02 + b.s * 20) > 0.35) continue;
        const k = b.o * R * 1.15;
        cx.lineWidth = (R / N) * (1.1 + b.w) * D;
        cx.beginPath(); cx.moveTo((last.x + nx * k) * D, (last.y + ny * k) * D); cx.lineTo((x + nx * k) * D, (y + ny * k) * D); cx.stroke();
      }
      for (let t = 0; t <= 1; t += 0.25) for (const s of [-0.4, 0, 0.4])
        seen.add(`${Math.floor(((last.x + dx * t + nx * R * s) / VW) * 16)}_${Math.floor(((last.y + dy * t + ny * R * s) / VH) * 12)}`);
      last = { x, y };
    };
    const dodge = (x, y) => {
      if (calm()) return;
      for (const b of letters) {
        const line = b.parentNode.getBoundingClientRect();
        const dx = line.left + b.offsetLeft - b.parentNode.offsetLeft + b.offsetWidth / 2 - x, dy = line.top + line.height / 2 - y;
        const d = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - d / 230);
        b.style.transform = k ? `translate(${(dx / d) * k * 26}px,${(dy / d) * k * 26}px) rotate(${(dx / 14) * k}deg)` : "";
      }
    };
    const move = (e) => {
      // browsers send a fake mouse move on load, so wait for a real one
      if (!user && e.pointerType === "mouse") { p0 ??= [e.clientX, e.clientY]; if (Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 6) return; }
      const r = el.getBoundingClientRect();
      dodge(e.clientX, e.clientY);
      if (!user) { user = true; last = null; }
      const list = e.getCoalescedEvents?.() ?? [];
      for (const v of list.length ? list : [e]) dab(v.clientX - r.left, v.clientY - r.top);
      if (seen.size > 14) setDirty(true);
      if (!done && seen.size > 92) { done = true; setWon(true); }
    };
    const down = (e) => { if (e.pointerType === "mouse") return; const r = el.getBoundingClientRect(); user = true; dab(e.clientX - r.left, e.clientY - r.top, true); };
    const stop = () => { last = null; letters.forEach((b) => (b.style.transform = "")); };

    const intro = () => {
      if (user) return;
      last = null;
      const h = slogan.current.getBoundingClientRect(), r = el.getBoundingClientRect(), y = h.bottom - r.top - h.height * 0.15, t0 = performance.now();
      const at = (q) => dab(-60 + q * (h.width * 0.62 + h.left + 130), y + Math.sin(q * 5.2) * h.height * 0.1 - q * h.height * 0.13, q === 0);
      at(0);
      if (calm()) { for (let q = 0.02; q <= 1; q += 0.02) at(q); last = null; return; }
      const go = (t) => {
        if (user) return;
        const q = Math.min(1, Math.max(0, (t - t0) / 950));
        at(Math.max(0.001, 1 - (1 - q) ** 3));
        if (q < 1) raf = requestAnimationFrame(go); else last = null;
      };
      raf = requestAnimationFrame(go);
    };
    api.current.wipe = () => { cx.clearRect(0, 0, cv.width, cv.height); seen.clear(); setDirty(false); };

    let timer, live = true;
    const ro = new ResizeObserver(setup);
    document.fonts.load("900 40px Gilroy").catch(() => {}).then(() => { if (!live) return; setup(); ro.observe(el); timer = setTimeout(intro, 300); });
    el.addEventListener("pointermove", move); el.addEventListener("pointerdown", down);
    for (const n of ["pointerleave", "pointerup", "pointercancel"]) el.addEventListener(n, stop);
    return () => {
      live = false; clearTimeout(timer); cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", down);
      for (const n of ["pointerleave", "pointerup", "pointercancel"]) el.removeEventListener(n, stop);
    };
  }, []);

  return (
    <section className="hero dark" ref={hero}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="wrap">
        <div>
          <p className="slogan" ref={slogan}>
            <span className="sr">Be the Bright One</span>
            {LINES.map((l) => <span key={l} aria-hidden="true">{[...l].map((c, i) => <b key={i}>{c === " " ? "\u00a0" : c}</b>)}</span>)}
          </p>
          <h1 className="h1">{homeLine(content)}</h1>
          <Btn to="/contact">Let's talk</Btn>
        </div>
        <Bulb />
      </div>
      <div className="hint">
        <span>{touch ? "Swipe sideways. You're the brush." : "Move your cursor. It's a brush."}</span>
        {dirty && <button onClick={() => api.current.wipe()}>Wipe clean</button>}
      </div>
      {won && (
        <div className="won" role="status">
          <p className="h2">You're good at this.</p>
          <p>Imagine what we could do with your brand.</p>
          <div><Btn to="/contact">Hire the pros</Btn><button className="no" onClick={() => setWon(false)}>Keep painting</button></div>
        </div>
      )}
    </section>
  );
}
