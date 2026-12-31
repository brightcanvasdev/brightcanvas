import { useEffect, useRef } from "react";
import { LAYERS } from "./artLayers";
import { calm } from "./Bits";

const files = import.meta.glob("../assets/art/*.webp", { eager: true, query: "?url", import: "default" });
const ALT = {
  web: "A shop at night built like a browser window, with a phone-sized version beside it and a cat asleep outside",
  flow: "A calm yellow octopus in a headset and tie, handling an envelope, calendar, coffee, phone, stamp and paper plane at once",
  leads: "A person fishing from a boat with a glowing light bulb as bait, while fish swim in from every side",
  seo: "A climber with a number 1 flag on a sunny peak, far above a Page 2 sign lost in the clouds",
  crm: "A switchboard operator plugging email, chat, calls, orders, web and location into one board",
  call: "Someone fast asleep at night while a cheerful yellow telephone books a meeting for 10:30 am",
  band: "A light bulb, a website and a phone singing together into one microphone on stage",
  flip: "A person on a stack of books reaching up to press a giant light switch",
  easel: "An artist painting a landscape as the birds fly off her canvas",
  nap: "Someone asleep in a hammock while pipes carry their emails into a box marked Done",
  chai: "Two glasses of chai and biscuits on a tray, their steam turning into a conversation",
  vision: "A person on stacked paint tins looking through a telescope at a bright bulb",
  mission: "A person watering a plant that blooms into a light bulb",
  vibe: "A woman curled up on her sofa, laughing at something on her phone, with a cat dozing beside her",
};

// Scenes that are not 4:3, and scenes that sit straight on the page without a card
const RATIO = { vision: "800/440", mission: "800/440" };
const BARE = ["flip", "vision", "mission", "step1", "step2", "step3", "step4", "step5"];

// Small touches drawn straight on top: twinkling stars, bubbles, birds, notifications
const star = (x, y, r, i) => <path key={x} className="tw" style={{ animationDelay: `${-i * 0.7}s` }} fill="#fbf1e7" d={`M${x} ${y - r}q${r * 0.15} ${r * 0.85} ${r} ${r}q${-r * 0.85} ${r * 0.15} ${-r} ${r}q${-r * 0.15} ${-r * 0.85} ${-r} ${-r}q${r * 0.85} ${-r * 0.15} ${r} ${-r}Z`} />;
const EXTRAS = {
  web: [[60, 80, 13], [430, 46, 11], [616, 240, 10], [250, 52, 12], [96, 250, 11]].map((s, i) => star(...s, i)).concat(<path key="shoot" className="shoot" d="M560 34 500 58" stroke="#fbf1e7" strokeWidth="5" strokeLinecap="round" />),
  leads: [[386, 380, 6], [420, 372, 4], [404, 350, 7], [394, 330, 4]].map(([x, y, r], i) => <circle key={x} className="bub" style={{ animationDelay: `${-i * 0.8}s` }} cx={x} cy={y} r={r} fill="none" stroke="#fbf1e7" strokeWidth="3" />),
  seo: [[130, 110, 1], [180, 140, 0.7], [90, 160, 0.6]].map(([x, y, k], i) => <path key={x} className="fly" style={{ animationDelay: `${-i * 0.6}s` }} d={`M${x - 20 * k} ${y - 6 * k}q${10 * k} ${-12 * k} ${20 * k} ${4 * k}q${10 * k} ${-16 * k} ${20 * k} ${-4 * k}`} fill="none" stroke="#14110f" strokeWidth={5 * k + 1} strokeLinecap="round" />),
  crm: [...[166, 260, 542, 636].map((cx) => <circle key={cx} className="lamp-on" cx={cx} cy="160" r="9" fill="#ffc414" />), ...[[200, 74, 0], [294, 74, 1.4], [576, 74, 0.7], [670, 74, 2.1]].map(([x, y, t]) => <g key={"n" + x} className="note1" style={{ animationDelay: `${-t}s` }}><circle cx={x} cy={y} r="14" fill="#a8370f" stroke="#fbf1e7" strokeWidth="4" /></g>)],
  call: [[116, 96, 10], [148, 150, 8], [238, 206, 10]].map((s, i) => star(...s, i)),
};

/** One illustrated scene made of layers that move on their own and follow the cursor. */
export default function Art({ id, className = "", style, eager, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    // only animate the scenes that are on screen
    const io = new IntersectionObserver(([e]) => el.classList.toggle("go", e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const move = (e) => {
    if (e.pointerType !== "mouse" || calm()) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    ref.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const rest0 = () => { ref.current.style.setProperty("--px", 0); ref.current.style.setProperty("--py", 0); };
  return (
    <div className={`ill a-${id} ${BARE.includes(id) ? "bare" : ""} ${className}`} style={{ aspectRatio: RATIO[id] || (id.startsWith("step") ? "300/250" : undefined), ...style }} ref={ref} {...(ALT[id] ? { role: "img", "aria-label": ALT[id] } : { "aria-hidden": true })} onPointerMove={move} onPointerLeave={rest0} {...rest}>
      {/* 62vw asks phones for the 800px picture: at that size nobody can see the difference */}
      {LAYERS[id].map(([name, x, y, w, pw, ph], i) => (
        <img key={name} className={`l-${name}`} src={files[`../assets/art/${id}-${name}.webp`]} {...(name === "base" ? { srcSet: `${files[`../assets/art/${id}-base-s.webp`]} 800w, ${files[`../assets/art/${id}-base.webp`]} 1200w`, sizes: "(min-width:1536px) 760px, (min-width:1024px) 52vw, 62vw", fetchPriority: eager ? "high" : "auto" } : {})} alt="" width={pw} height={ph} loading={eager ? "eager" : "lazy"} decoding="async" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, "--d": i }} />
      ))}
      {EXTRAS[id] && <svg viewBox="0 0 800 600" aria-hidden="true">{EXTRAS[id]}</svg>}
    </div>
  );
}
