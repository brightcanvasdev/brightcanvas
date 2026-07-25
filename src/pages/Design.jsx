import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ScrollToTop } from "../utils/ScrollToTop";
import HangingBulb from "../components/HangingBulb";
import Footer from "../components/Footer";
import Form from "../components/Form";

/* ─────────────────────────────────────────────
    IMAGES — GitHub DesignPageAssets
───────────────────────────────────────────── */
const BASE =
  "https://raw.githubusercontent.com/brightcanvasdev/imagehosting/main/DesignPageAssets";

const initialImages = [
  { id: "1", src: `${BASE}/1.webp`, alt: "Design Work 1" },
  { id: "2", src: `${BASE}/2.webp`, alt: "Design Work 2" },
  { id: "3", src: `${BASE}/3.webp`, alt: "Design Work 3" },
  { id: "4", src: `${BASE}/4.webp`, alt: "Design Work 4" },
  { id: "5", src: `${BASE}/5.webp`, alt: "Design Work 5" },
  { id: "6", src: `${BASE}/6.webp`, alt: "Design Work 6" },
  { id: "Aspiro", src: `${BASE}/Aspiro.webp`, alt: "Aspiro" },
  { id: "FlashDeal", src: `${BASE}/FlashDealBanner.webp`, alt: "Flash Deal Banner" },
  { id: "FoodDay", src: `${BASE}/FoodDay.webp`, alt: "Food Day" },
  { id: "GLASS", src: `${BASE}/GLASS.webp`, alt: "Glass" },
  { id: "Investo", src: `${BASE}/Investo.webp`, alt: "Investo" },
  { id: "Lakme", src: `${BASE}/Lakme.webp`, alt: "Lakme" },
  { id: "Philips", src: `${BASE}/Philips.webp`, alt: "Philips" },
  { id: "Sub", src: `${BASE}/Sub.webp`, alt: "Sub" },
  { id: "c4", src: `${BASE}/c4.webp`, alt: "Creative 4" },
  { id: "c6", src: `${BASE}/c6.webp`, alt: "Creative 6" },
  { id: "e2", src: `${BASE}/e2.webp`, alt: "Editorial 2" },
  { id: "goldPlus", src: `${BASE}/goldPlus.webp`, alt: "Gold Plus" },
  { id: "holly", src: `${BASE}/holly.webp`, alt: "Holly" },
  { id: "hollyFAMILY", src: `${BASE}/hollyFAMILY.webp`, alt: "Holly Family" },
  { id: "nature", src: `${BASE}/nature.webp`, alt: "Nature" },
  { id: "redChilli", src: `${BASE}/redChilli.webp`, alt: "Red Chilli" },
  { id: "volumeDown", src: `${BASE}/volumeDown.webp`, alt: "Volume Down" },
];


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
  const [isDragging, setIsDragging] = useState(false);
  const [zIndex, setZIndex] = useState(1);
  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0.06}
      onDragStart={() => {
        setIsDragging(true);
        setZIndex(Date.now());
      }}
      onDragEnd={() => setTimeout(() => setIsDragging(false), 80)}
      onClick={() => { if (!isDragging) onOpen(img); }}
      className="absolute cursor-grab active:cursor-grabbing select-none group"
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
        filter: "drop-shadow(0 20px 48px rgba(233,94,30,0.5))",
      }}
      whileHover={{ scale: 1.05, zIndex: 10 }}
    >
      <img
        src={img.src}
        alt={img.alt}
        loading="lazy"
        draggable={false}
        className="w-full h-auto block pointer-events-none"
      />
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100
                   transition-opacity duration-300 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, rgba(233,94,30,0.2) 0%, transparent 70%)",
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
//const Lightbox = ({ image, onClose }) => {
  const Lightbox = ({ image, onClose, onPrev, onNext }) => {
  useEffect(() => {
    if (!image) return;
    //const handler = (e) => e.key === "Escape" && onClose();
    const handler = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  //}, [image, onClose]);
  }, [image, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/92 backdrop-blur-md p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
        >
          <motion.div
            className="relative max-w-4xl w-full"
            initial={{ scale: 0.88, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.88, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={image.src}
              alt={image.alt}
              className="w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
            <button
              onClick={(e) => { e.stopPropagation(); onPrev(); }}
              className="absolute top-1/2 -left-5 -translate-y-1/2 w-11 h-11 rounded-full bg-zinc-800 hover:bg-project-orange border border-white/10 flex items-center justify-center text-white text-lg transition-all duration-200"
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onNext(); }}
              className="absolute top-1/2 -right-5 -translate-y-1/2 w-11 h-11 rounded-full bg-zinc-800 hover:bg-project-orange border border-white/10 flex items-center justify-center text-white text-lg transition-all duration-200"
              aria-label="Next image"
            >
              ›
            </button>
            <button
              onClick={onClose}
              className="absolute -top-5 -right-5 w-11 h-11 rounded-full bg-zinc-800 hover:bg-project-orange border border-white/10 flex items-center justify-center text-white text-lg transition-all duration-200"
              aria-label="Close lightbox"
            >
              ✕
            </button>
            <p className="text-center text-white/40 text-xs cabinetRegular mt-3 tracking-wider">
              {image.alt} · ESC to close
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};


/* ─────────────────────────────────────────────
    MAIN PAGE
───────────────────────────────────────────── */
const Design = () => {
  ScrollToTop();
  const [images] = useState(initialImages);
  //const [lightboxImg, setLightboxImg] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const CANVAS_W = 1450;
  // const CANVAS_H = 3065;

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

  const [scale, setScale] = useState(() =>
    typeof window !== "undefined"
      ? window.innerWidth < 768
        ? window.innerWidth / 1400
        : Math.min(window.innerWidth / CANVAS_W, 1)
      : 1
  );
  useEffect(() => {
    const onResize = () => {
      const vw = window.innerWidth;

      if (vw <= 768) {
        setScale(vw / 1400);
      } else if (vw <= 1024) {
        setScale(vw / 1600);
      } else if (vw <= 1366) {
        setScale(vw / 1450);
      } else {
        setScale(Math.min(vw / 1200, 1));
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  //const openLightbox = useCallback((img) => setLightboxImg(img), []);
  //const closeLightbox = useCallback(() => setLightboxImg(null), []);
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
    <motion.div
      className="w-full min-h-screen bg-black text-white overflow-x-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >

      {/* ══════════════════════════════════════
          HERO — Dynamic Line Scaling for Screen-wide Fit
          ══════════════════════════════════════ */}
      <section className="relative w-full min-h-[58vh] md:min-h-[70vh] lg:min-h-screen pt-[95px] sm:pt-[110px] lg:pt-[110px] overflow-x-hidden overflow-y-hidden flex flex-col justify-start">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(233,94,30,0.05)_0%,transparent_55%)] pointer-events-none" />

        {/* Text container configured to stretch perfectly edge-to-edge */}
        <div className="relative z-10 w-full flex flex-col justify-center pl-3 pr-5 select-none overflow-hidden">
          <div className="flex flex-col tracking-tighter">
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

          {/* Tagline positioning */}
          <motion.p
            className="text-project-gray text-[12px] sm:text-[14px] md:text-[18px] lg:text-[22px] px-1 md:px-0 md:ml-[12px] mt-3 md:mt-6 mb-1 md:mb-2"
            style={{
              fontFamily: "Gilroy",
              width: "100%",
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.75, ease: "easeOut" }}
          >
            At Bright Canvas, we believe that every brand holds a story worth
            painting{" "}
            <span className="cabinetBold text-white">
              it just needs the right canvas, and the right hands.
            </span>
          </motion.p>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="flex flex-col items-center gap-2 mt-12 mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
        >
          <span className="text-white/25 text-[10px] cabinetRegular tracking-[0.2em] uppercase">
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
      <section className="w-full bg-black pt-0 pb-0 md:pt-2 md:pb-0 overflow-hidden">

        {/* ── Desktop canvas (md+) ── */}
        <div
          className="block mx-auto overflow-visible"
          style={{
            width: CANVAS_W * scale,   /* visible width after scaling  */
            height: CANVAS_H * scale,   /* visible height after scaling */
          }}
        >
          {/* Inner canvas: scaled from top-left */}
          {/* <div
            className="relative"
            style={{
              width:           CANVAS_W,
              height:          CANVAS_H,
              transform:       `scale(${scale})`,
              transformOrigin: "top left",
              border: "3px solid blue",
            }}
          > */}

          <div
            className="relative"
            style={{
              width: CANVAS_W,
              height: CANVAS_H,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >

            {images.map((img, index) => {
              const layout = canvasLayout.find((l) => l.id === img.id)
                ?? canvasLayout[index % canvasLayout.length];
              return (
                <CanvasImage
                  key={img.id}
                  img={img}
                  layout={layout}
                  index={index}
                  onOpen={openLightbox}
                />
              );
            })}
          </div>  {/* end inner canvas */}
      </div>  {/* end scaled wrapper */}

      {/* ── Mobile fallback (< md): simple flex-wrap of bare images ── */}

    </section>
 
      {/* ══════════════════════════════════════
          CONTACT / CONNECT SECTION
          ══════════════════════════════════════ */}
  <section className="relative w-full bg-black flex flex-col items-center px-4 sm:px-6 lg:px-20 pt-0 pb-0 overflow-hidden">

    {/* ── Hanging light bulb ── */}
    <HangingBulb />

    {/* ── Logo + tagline ── */}
    <motion.div
      className="flex flex-col items-center gap-4 mb-8 lg:mb-12 z-10"
      style={{ marginTop: "0", paddingTop: "clamp(80px, 15vw, 200px)" }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: 0.1 }}
    >
      <img
        src="https://raw.githubusercontent.com/brightcanvasdev/imagehosting/refs/heads/main/MainAssets/Bright_Canvas_logo.webp"
        alt="Bright Canvas"
        className="h-14 sm:h-20 lg:h-32"
      />
      <p className="cabinetRegular text-white/80 text-sm sm:text-base lg:text-lg text-center max-w-lg leading-relaxed mt-2 px-4">
        Because your brand deserves more than visibility.
        <br />
        It deserves to be{" "}
        <span className="cabinetBold text-white">
          felt, remembered, and chosen.
        </span>
      </p>
    </motion.div>

    {/* ── Contact form card ── */}
    <motion.div
      className="w-full flex justify-center z-10 mb-16 lg:mb-24"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: 0.2 }}
    >
      <Form />
    </motion.div>
  </section>

  {/* ══════════════════════════════════════
          FOOTER
          ══════════════════════════════════════ */}
  <div className="w-full bg-black flex justify-center py-10 px-6">
    <Footer />
  </div>

  {/* ══════════════════════════════════════
          LIGHTBOX
          ══════════════════════════════════════ */}
  {/*<Lightbox image={lightboxImg} onClose={closeLightbox} />*/}
  <Lightbox image={lightboxImg} onClose={closeLightbox} onPrev={showPrev} onNext={showNext} />
    </motion.div >
  );
};

export default Design;