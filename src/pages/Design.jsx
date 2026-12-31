import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import { MotionConfig, motion } from "motion/react";
import HangingBulb from "../components/HangingBulb";
import { ContactForm } from "../site/Contact";
import { work as initialImages } from "../lib/work";
import logo from "../assets/brand/logo-white.webp";
import { useScreen } from "../site/Bits";

const LAST = "c4"; // closes the wall on phones too, so the lamp has something to hang behind
const onResize = (tell) => { addEventListener("resize", tell); return () => removeEventListener("resize", tell); };

/* ─────────────────────────────────────────────
    CURATED CANVAS LAYOUT — pixel-based positions
───────────────────────────────────────────── */
const canvasLayout = [
  // ── Row 1  ──
  { id: "1", left: 72, top: 8, w: 374, rotate: 0 },
  { id: "2", left: 553, top: 8, w: 374, rotate: 0 },
  { id: "4", left: 1008, top: 8, w: 374, rotate: 0 },

  // ── Row 2  ──
  { id: "6", left: 20, top: 414, w: 374, rotate: 0 },
  { id: "goldPlus", left: 388, top: 414, w: 310, rotate: 0 },
  { id: "3", left: 719, top: 414, w: 249, rotate: 0 },
  { id: "5", left: 1008, top: 414, w: 249, rotate: 0 },

  // ── Row 3  ──
  { id: "redChilli", left: 80, top: 831, w: 144, rotate: 0 },
  { id: "Aspiro", left: 237, top: 831, w: 144, rotate: 0 },
  { id: "FlashDeal", left: 394, top: 753, w: 394, rotate: 0 },
  { id: "Philips", left: 815, top: 696, w: 566, rotate: 0 },

  // ── Row 4  ──
  { id: "Investo", left: 72, top: 1067, w: 374, rotate: 0 },
  { id: "Lakme", left: 526, top: 1067, w: 158, rotate: 0 },
  { id: "e2", left: 490, top: 1240, w: 230, rotate: 0 },
  { id: "nature", left: 736, top: 1161, w: 200, rotate: 0 },
  { id: "Sub", left: 987, top: 1067, w: 395, rotate: 0 },


  // ── Row 5  ──
  { id: "GLASS", left: 72, top: 1557, w: 374, rotate: 0 },
  { id: "holly", left: 485, top: 1520, w: 470, rotate: 0 },
  { id: "hollyFAMILY", left: 987, top: 1557, w: 395, rotate: 0 },

  //--Row 6 --
  { id: "c6", left: 73, top: 2031, w: 341, rotate: 0 },
  { id: "volumeDown", left: 73, top: 2372, w: 341, rotate: 0 },
  { id: "FoodDay", left: 73, top: 2713, w: 341, rotate: 0 },
  { id: "c4", left: 485, top: 2152, w: 902, rotate: 0 },
];

/* ─────────────────────────────────────────────
    CANVAS IMAGE
───────────────────────────────────────────── */
const CanvasImage = ({ img, layout, index, onOpen }) => {
  // On a touch screen a drag must scroll the page, so only a mouse can move the artwork.
  const movable = useScreen("(hover:hover) and (pointer:fine)");
  const [isDragging, setIsDragging] = useState(false);
  const [zIndex, setZIndex] = useState(1);
  return (
    <motion.div
      drag={movable}
      dragMomentum={false}
      dragElastic={0.06}
      onDragStart={() => {
        setIsDragging(true);
        setZIndex(Date.now());
      }}
      onDragEnd={() => setTimeout(() => setIsDragging(false), 80)}
      onClick={() => { if (!isDragging) onOpen(img); }}
      role="button"
      tabIndex={0}
      aria-label={`Open: ${img.alt}${movable ? ". Drag to move." : ""}`}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(img); } }}
      className={`absolute select-none group ${movable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"}`}
      style={{
        left: layout.left,
        top: layout.top,
        width: layout.w,
        rotate: layout.rotate,
        zIndex,
      }}
      initial={{ opacity: 0, y: index % 2 === 0 ? 70 : -70, scale: 0.85 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: 0.65 + (index % 5) * 0.07,
        delay: (index % 8) * 0.06,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      whileDrag={{
        scale: 1.08,
        rotate: 0,
        filter: "drop-shadow(0 20px 48px rgba(232,87,30,0.5))",
      }}
      whileHover={{ scale: 1.05, zIndex: 10 }}
    >
      <img
        src={img.src}
        srcSet={img.small ? `${img.small} 480w, ${img.src} ${img.w}w` : undefined}
        sizes={`${layout.w}px`}
        alt=""
        width={img.w}
        height={img.h}
        loading="lazy"
        draggable={false}
        className="w-full h-auto block pointer-events-none"
      />
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100
                   transition-opacity duration-300 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, rgba(232,87,30,0.2) 0%, transparent 70%)",
          transform: "scale(1.25)",
        }}
      />
    </motion.div>
  );
};

/* Modifying font sizes per line to precisely match Image 2's edge-to-edge screen scaling */
const heroLines = [
  { words: ["LET'S ", "\u00A0PAINT"], colors: ["text-[#4d837e]", "text-[#e95e1e]"], align: "left", size: "20vw" },
  { words: ["IT ", "\u00A0BRIGHT."], colors: ["text-[#3a3a3a]", "text-[#ffff00]"], align: "right", size: "22vw" },
  { words: ["LET'S ", "\u00A0BUILD"], colors: ["text-[#4d837e]", "text-[#00aeef]"], align: "left", size: "20vw" },
  { words: ["IT ", "\u00A0RIGHT."], colors: ["text-[#3a3a3a]", "text-[#0fa651]"], align: "right", size: "25vw" },
];

/* ─────────────────────────────────────────────
    LIGHTBOX
───────────────────────────────────────────── */
const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const Lightbox = ({ image, onClose, onPrev, onNext }) => {
  const closeBtn = useRef(null), box = useRef(null);
  const open = !!image;
  useEffect(() => {
    if (!open) return;
    const from = document.activeElement;
    closeBtn.current?.focus();
    const bar = innerWidth - document.documentElement.clientWidth; // stop the page jumping as its scrollbar goes
    Object.assign(document.body.style, { overflow: "hidden", paddingRight: `${bar}px` });
    return () => { Object.assign(document.body.style, { overflow: "", paddingRight: "" }); from?.focus?.(); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "Tab") { // keep keyboard focus inside while the artwork is open
        const b = [...box.current.querySelectorAll("button")], i = b.indexOf(document.activeElement);
        e.preventDefault();
        b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose, onPrev, onNext]);
  if (!image) return null;
  return (
    <div className="lb" ref={box} role="dialog" aria-modal="true" aria-label={image.alt} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <img src={image.src} alt={image.alt} width={image.w} height={image.h} />
      <nav aria-label="Artwork">
        <button onClick={onPrev} aria-label="Previous artwork"><Icon d="M15 5l-7 7 7 7" /></button>
        <p>{image.alt}</p>
        <button onClick={onNext} aria-label="Next artwork"><Icon d="M9 5l7 7-7 7" /></button>
      </nav>
      <button className="x" ref={closeBtn} onClick={onClose} aria-label="Close"><Icon d="M6 6l12 12M18 6 6 18" /></button>
    </div>
  );
};

/* ─────────────────────────────────────────────
    MAIN PAGE
───────────────────────────────────────────── */
const Design = () => {
  const [images] = useState(initialImages);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const CANVAS_W = 1450;
  const IMAGE_HEIGHTS = {
    374: 374,
    341: 341,
    310: 310,
    249: 249,
    230: 230,
    200: 200,
    158: 158,
    144: 144,
    395: 395,
    470: 470,
    566: 566,
    902: 902,
  };

  const CANVAS_H =
    Math.max(
      ...canvasLayout.map(item => {
        const h = IMAGE_HEIGHTS[item.w] || item.w;
        return item.top + h;
      })
    ) + 10;

  // Phones get a simple two-column wall; from 768px up, the draggable canvas.
  const vw = useSyncExternalStore(onResize, () => document.documentElement.clientWidth, () => 1440);
  const phone = vw < 768;
  const scale = Math.min(vw / CANVAS_W, 1);

  const openLightbox = useCallback(
    (img) => {
      const idx = images.findIndex((i) => i.id === img.id);
      setLightboxIndex(idx);
    },
    [images]
  );
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const showPrev = useCallback(() => {
    setLightboxIndex((i) => (i === null ? i : (i - 1 + images.length) % images.length));
  }, [images.length]);
  const showNext = useCallback(() => {
    setLightboxIndex((i) => (i === null ? i : (i + 1) % images.length));
  }, [images.length]);
  const lightboxImg = lightboxIndex !== null ? images[lightboxIndex] : null;
  return (
    <MotionConfig reducedMotion="user">
    <div className="w-full min-h-screen dark overflow-x-clip">

      {/* ══════════════════════════════════════
          HERO — Dynamic Line Scaling for Screen-wide Fit
          ══════════════════════════════════════ */}
      <section className="relative w-full min-h-[58vh] md:min-h-[70vh] lg:min-h-screen pt-[104px] lg:pt-[112px] overflow-x-hidden overflow-y-hidden flex flex-col justify-start">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(232,87,30,0.05)_0%,transparent_55%)] pointer-events-none" />

        {/* Text container configured to stretch perfectly edge-to-edge */}
        <div className="relative z-10 w-full flex flex-col justify-center pl-3 pr-5 select-none overflow-hidden">
          <div className="flex flex-col tracking-tighter pt-[1.5vw]" aria-hidden="true">
            {heroLines.map((line, i) => (
              <motion.div
                key={i}
                className={`flex items-center w-full whitespace-nowrap overflow-visible ${line.align === "left"
                    ? "justify-start"
                    : "justify-start lg:justify-end"
                  }`}
                initial={{ opacity: 0, x: line.align === "left" ? -500 : 500 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1, delay: i * 0.15, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <span
                  className={`${line.colors[0]}`}
                  style={{
                    fontFamily: "Gilroy, sans-serif",
                    fontSize: line.size,
                    fontWeight: 900,
                    lineHeight: 0.79,
                    letterSpacing: "-0.045em",
                  }}
                >
                  {line.words[0]}
                </span>
                <span
                  className={`${line.colors[1]}`}
                  style={{
                    fontFamily: "Gilroy, sans-serif",
                    fontSize: line.size,
                    fontWeight: 900,
                    lineHeight: 0.79,
                    letterSpacing: "-0.045em",
                  }}
                >
                  {line.words[1]}
                </span>
              </motion.div>
            ))}
          </div>

          <motion.div className="px-1 md:ml-[12px] mt-8" initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}>
            <h1 className="h2">Graphic design, posters and campaigns</h1>
            <p className="lead" style={{ marginTop: 8 }}>
              At Bright Canvas, we believe that every brand holds a story worth painting. It just needs the right canvas, and the right hands.
            </p>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="flex flex-col items-center gap-2 mt-12 mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
        >
          <span className="text-project-gray text-sm font-bold">
            Scroll
          </span>
          <motion.div
            className="w-px h-10 bg-gradient-to-b from-project-orange to-transparent"
            animate={{ scaleY: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          />
        </motion.div>
      </section>

      {/* ══════════════════════════════════════
          FREEFORM CANVAS GALLERY
          ══════════════════════════════════════ */}
      {/* sits above the next section, so the lamp cord comes out from behind the artwork */}
      <section className="relative z-[1] w-full pt-0 pb-0 md:pt-2 md:pb-0 overflow-hidden">

        {phone ? (
          [images.filter((i) => i.id !== LAST), images.filter((i) => i.id === LAST)].map((group, n) => (
            <div key={n} className={n ? "dg one" : "dg"}>
              {group.map((img) => (
                <button key={img.id} onClick={() => openLightbox(img)} aria-label={`Open: ${img.alt}`}>
                  <img src={img.src} srcSet={img.small ? `${img.small} 480w, ${img.src} ${img.w}w` : undefined} sizes={n ? "92vw" : "45vw"} alt="" width={img.w} height={img.h} loading="lazy" />
                </button>
              ))}
            </div>
          ))
        ) : (
          <div className="mx-auto overflow-visible" style={{ width: CANVAS_W * scale, height: CANVAS_H * scale }}>
            <div className="relative" style={{ width: CANVAS_W, height: CANVAS_H, transform: `scale(${scale})`, transformOrigin: "top left" }}>
              {images.map((img, index) => (
                <CanvasImage key={img.id} img={img} layout={canvasLayout.find((l) => l.id === img.id)} index={index} onOpen={openLightbox} />
              ))}
            </div>
          </div>
        )}
    </section>
 
      {/* ══════════════════════════════════════
          CONTACT / CONNECT SECTION
          ══════════════════════════════════════ */}
  <section className="relative z-0 w-full flex flex-col items-center pt-0 pb-0">

    {/* ── Hanging light bulb ── */}
    <HangingBulb />

    {/* ── Logo + tagline ── */}
    <div className="wrap relative z-[1] flex flex-col items-center gap-4 mb-8 lg:mb-12 text-center">
      <img src={logo} alt="Bright Canvas" width="660" height="317" className="h-20 lg:h-28 w-auto" />
      <p className="lead">
        Because your brand deserves more than visibility. <br className="hidden md:block" />It deserves to be <strong style={{ color: "#fff" }}>felt, remembered, and chosen.</strong>
      </p>
    </div>
    <div className="wrap relative z-[1] design-form" style={{ paddingBottom: "var(--sec)" }}>
      <h2 className="h2 text-center" style={{ marginBottom: 32 }}>Tell us about your design project</h2>
      <ContactForm />
    </div>
  </section>

  <Lightbox image={lightboxImg} onClose={closeLightbox} onPrev={showPrev} onNext={showNext} />
    </div>
    </MotionConfig>
  );
};

export default Design;