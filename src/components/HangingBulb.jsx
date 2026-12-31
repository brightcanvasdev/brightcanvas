import { useLayoutEffect, useRef } from "react";
import lit from "../assets/brand/hanging-bulb.webp";
import unlit from "../assets/brand/hanging-bulb-off.webp";

/**
 * A small bulb that drops out from behind the last artwork on a loose cord.
 * The cord is hooked well above this section, and the artwork covers the hook.
 *
 * Real forces, stepped 240 times a second:
 *  - gravity pulls the socket down, so it speeds up as it falls
 *  - the cord only pulls when it is stretched, like a stiff spring. That makes
 *    the jerk and the small hops when it catches the bulb
 *  - it is let go slightly off centre, so gravity turns the fall into a swing
 *  - air drag slowly takes the energy out until it hangs still
 *  - the heavy glass follows the cord's angle with a little lag
 * The bulb flickers on when the cord snaps tight. Touch it to push it.
 */
const GRAVITY = 2600;      // px/s²
const CORD_STIFF = 950;    // pull per px of stretch
const CORD_DAMP = 24;      // energy lost in the jerk
const AIR = 0.45;          // drag
const TWIST_STIFF = 260;   // glass lining up with the cord
const TWIST_DAMP = 14;
const STEP = 1 / 240;

export default function HangingBulb() {
  const wrap = useRef(null), cord = useRef(null), body = useRef(null), on = useRef(null), beam = useRef(null), hit = useRef(null);

  // Layout effect: it stops before the page is removed, so nothing draws on a page that is gone.
  useLayoutEffect(() => {
    const el = wrap.current, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let W, L, size, ax, raf = 0, prev = 0, acc = 0, time = 0, started = false, taut = -1, awake = 0;
    let ay = 0;
    const s = { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 };

    const measure = () => {
      const old = ax;
      W = el.clientWidth; ax = W / 2;
      const wide = W >= 768;
      size = wide ? 92 : 78;      // bulb height
      ay = wide ? -190 : -150;    // the hook, hidden behind the artwork
      L = -ay + (wide ? 92 : 76); // cord length: hidden part + the part you see
      if (old !== undefined) s.x += ax - old;
      const w = (size * 316) / 618;
      for (const n of body.current.querySelectorAll("image")) { n.setAttribute("x", -w / 2); n.setAttribute("width", w); n.setAttribute("height", size); }
      // a wide 90 degree cone that reaches the end of the section
      const top = size * 0.72, long = el.parentElement.offsetHeight;
      beam.current.setAttribute("points", `0,${top} ${long},${top + long} ${-long},${top + long}`);
      hit.current.setAttribute("cy", size * 0.72); hit.current.setAttribute("r", 28);
    };
    const step = () => {
      const dx = s.x - ax, dy = s.y - ay, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, stretch = d - L;
      let fx = -AIR * s.vx, fy = GRAVITY - AIR * s.vy, twist = -1.5 * s.va;
      if (stretch > 0 && dy > 0) { // above the hook the cord is just a loose coil
        if (taut < 0) taut = time;
        const pull = Math.max(0, CORD_STIFF * stretch + CORD_DAMP * (s.vx * ux + s.vy * uy)); // a cord can pull, never push
        fx -= pull * ux; fy -= pull * uy;
        twist = TWIST_STIFF * (Math.atan2(-dx, dy) - s.a) - TWIST_DAMP * s.va;
      }
      s.vx += fx * STEP; s.vy += fy * STEP; s.va += twist * STEP;
      s.x += s.vx * STEP; s.y += s.vy * STEP; s.a += s.va * STEP;
      time += STEP;
    };
    const glow = () => {
      if (still) return 1;
      if (taut < 0) return 0;
      const t = time - taut;                       // two quick flickers, then steady
      if (t < 0.06) return 0.8;
      if (t < 0.16) return 0.08;
      if (t < 0.24) return 0.6;
      if (t < 0.42) return 0.12;
      return Math.min(1, 0.4 + (t - 0.42) * 2.2);
    };
    const draw = () => {
      const dx = s.x - ax, dy = s.y - ay, d = Math.hypot(dx, dy), slack = Math.max(0, L - d);
      const bow = Math.min(L * 0.5, Math.sqrt(slack * Math.max(d, 1) * 1.5)) * (1 + 0.18 * Math.sin(time * 15)) * (dx < 0 ? 1 : -1);
      cord.current.setAttribute("d", `M${ax} ${ay}Q${(ax + s.x) / 2 + bow} ${(ay + s.y) / 2 + slack * 0.3} ${s.x} ${s.y + 4}`);
      body.current.setAttribute("transform", `translate(${s.x} ${s.y}) rotate(${(s.a * 180) / Math.PI})`);
      const g = glow();
      on.current.style.opacity = g; beam.current.style.opacity = g;
    };
    const frame = (now) => {
      acc += Math.min(0.05, (now - prev) / 1000); prev = now;
      while (acc >= STEP) { step(); acc -= STEP; }
      draw();
      const calm = Math.abs(s.x - ax) < 0.4 && Math.hypot(s.vx, s.vy) < 2 && Math.abs(s.va) < 0.02 && time - taut > 1.2;
      awake = calm ? awake - 1 : 30;
      raf = awake > 0 ? requestAnimationFrame(frame) : 0;
    };
    const run = () => { if (!raf && !still) { prev = performance.now(); awake = 30; raf = requestAnimationFrame(frame); } };
    const rest = () => { s.x = ax; s.y = ay + L + GRAVITY / CORD_STIFF; s.vx = s.vy = s.a = s.va = 0; };

    measure();
    if (still) { rest(); draw(); }
    else { s.x = ax + L * 0.2; s.y = -size * 1.15; s.vx = -20; s.a = 0.08; s.va = -0.12; draw(); }

    const push = (e) => {
      if (!started || still) return;
      const r = el.getBoundingClientRect(), side = e.clientX - r.left < s.x ? 1 : -1;
      s.vx += side * (e.type === "click" ? 340 : 200); run();
    };
    const target = hit.current;
    target.addEventListener("pointerenter", push); target.addEventListener("click", push);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; run(); } }, { threshold: 0.45 });
    io.observe(el);
    const ro = new ResizeObserver(() => { measure(); if (started && !raf) rest(); draw(); });
    ro.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); target.removeEventListener("pointerenter", push); target.removeEventListener("click", push); };
  }, []);

  return (
    <div className="lamp" ref={wrap} aria-hidden="true">
      <svg>
        <defs>
          <linearGradient id="lamp-beam" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff8e6" stopOpacity=".1" /><stop offset=".4" stopColor="#fff8e6" stopOpacity=".055" /><stop offset="1" stopColor="#fff8e6" stopOpacity=".012" /></linearGradient>
        </defs>
        <path ref={cord} fill="none" stroke="#4a4643" strokeWidth="3" strokeLinecap="round" />
        <g ref={body}>
          <polygon ref={beam} fill="url(#lamp-beam)" />
          <image href={unlit} />
          <image ref={on} href={lit} />
          <circle ref={hit} className="hit" fill="transparent" />
        </g>
      </svg>
    </div>
  );
}
