import { useRef, useEffect, useCallback,useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import Button from "../components/Button";

/* ─────────────────────────────────────────────
   MAGNETIC CHAR
   One instance per letter — each calculates its
   own distance from the cursor and moves with an
   independent spring, creating a ripple wave
   through the text.
───────────────────────────────────────────── */
const SPRING = { stiffness: 140, damping: 16, mass: 0.5 };
const MAX_DIST = 180; // px radius of influence per character
const STRENGTH = 0.28; // push magnitude

const MagneticChar = ({ char, mouseX, mouseY, className, style, isSpace }) => {
  const ref  = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x    = useSpring(rawX, SPRING);
  const y    = useSpring(rawY, SPRING);

  useEffect(() => {
    // Subscribe once — no re-render on every mouse move
    const unsub = [
      mouseX.on("change", () => update()),
      mouseY.on("change", () => update()),
    ];

    function update() {
      if (!ref.current) return;
      const mx = mouseX.get();
      const my = mouseY.get();
      if (mx === -9999) { rawX.set(0); rawY.set(0); return; }

      const rect = ref.current.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = mx - cx;
      const dy   = my - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > 0 && dist < MAX_DIST) {
        // Inverse distance — closer = stronger push
        const force = (1 - dist / MAX_DIST) * STRENGTH;
        // Push AWAY from cursor for a repulsion feel
        rawX.set(-(dx / dist) * force * MAX_DIST * 0.5);
        rawY.set(-(dy / dist) * force * MAX_DIST * 0.5);
      } else {
        rawX.set(0);
        rawY.set(0);
      }
    }

    return () => unsub.forEach(u => u());
  }, [mouseX, mouseY, rawX, rawY]);

  // Spaces: invisible spacer, no transform
  if (isSpace) {
    return <span style={{ display: "inline-block", width: "0.3em" }} />;
  }

  return (
    <motion.span
      ref={ref}
      style={{
        ...style,
        x,
        y,
        display: "inline-block",
        willChange: "transform",
      }}
      className={className}
    >
      {char}
    </motion.span>
  );
};

/* ─────────────────────────────────────────────
   MAGNETIC TEXT
   Splits a string into MagneticChar instances.
   className / style applied per character.
───────────────────────────────────────────── */
const MagneticText = ({ text, mouseX, mouseY, className, style, trailingSpace }) => (
  <>
    {text.split("").map((char, i) => (
      <MagneticChar
        key={i}
        char={char}
        mouseX={mouseX}
        mouseY={mouseY}
        className={className}
        style={style}
        isSpace={char === " "}
      />
    ))}
    {trailingSpace && (
      <span style={{ display: "inline-block", width: "0.3em" }} />
    )}
  </>
);

/* ─────────────────────────────────────────────
   HERO
───────────────────────────────────────────── */
const Hero = () => {
  const sectionRef = useRef(null);
  const filterRef  = useRef(null);
  const rafRef     = useRef(null);
  const targetRef  = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  
  const mouseX = useMotionValue(-9999);
  const mouseY = useMotionValue(-9999);

  const glowX = useSpring(useMotionValue(50), { stiffness: 60, damping: 20 });
  const glowY = useSpring(useMotionValue(50), { stiffness: 60, damping: 20 });

  const handleMouseMove = useCallback((e) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;

    mouseX.set(e.clientX);
    mouseY.set(e.clientY);

    

    glowX.set(((e.clientX - rect.left) / rect.width) * 100);
    glowY.set(((e.clientY - rect.top) / rect.height) * 100);

    targetRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  },[mouseX, mouseY, glowX, glowY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(-9999);
    mouseY.set(-9999);
    targetRef.current = { x: 0.5, y: 0.5 };
  }, [mouseX, mouseY]);

  /* SVG turbulence loop — unchanged */
  useEffect(() => {
    const loop = () => {
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.06;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.06;
      const { x, y } = currentRef.current;
      const dist = Math.hypot(x - 0.5, y - 0.5) * 2;
      const freq = 0.001 + dist * 0.007;
      filterRef.current?.setAttribute("baseFrequency", `${freq} ${freq * 0.7}`);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const glowLeft = useTransform(glowX, v => `${v}%`);
  const glowTop  = useTransform(glowY, v => `${v}%`);

  /* Shared per-char style */
  const charStyle = { fontFamily: "Gilroy, sans-serif", fontWeight: 900 };
  /* Per-char className — gradient via Tailwind */
  const charCls = "bg-[linear-gradient(180deg,#E95E1E_0%,#E95E1E_70%,#FACE10_100%)] bg-clip-text text-transparent";

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hero section w-full h-[80vh] lg:h-screen flex flex-col justify-center items-center gap-14 lg:gap-6 lg:pt-36 text-center"
      style={{ position: "relative", overflow: "hidden" }}
    >
      {/* SVG filter — unchanged */}
      <svg aria-hidden="true" style={{ position: "absolute", width: 0, height: 0 }}>
        <defs>
          <filter id="liquid-distort" x="-20%" y="-20%" width="140%" height="140%"
            colorInterpolationFilters="sRGB">
            <feTurbulence ref={filterRef} type="turbulence"
              baseFrequency="0.001 0.001" numOctaves="3" seed="5" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise"
              scale="18" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Ambient orbs — unchanged */}
      <motion.div aria-hidden="true" style={{
        position:"absolute", top:"10%", left:"-10%",
        width:"70vw", height:"70vw", maxWidth:800, maxHeight:800,
        borderRadius:"50%",
        background:"radial-gradient(ellipse at center,rgba(233,94,30,0.12) 0%,rgba(250,206,16,0.04) 50%,transparent 75%)",
        filter:"blur(80px)", pointerEvents:"none", zIndex:0,
      }} animate={{ x:["0%","30%","0%"] }} transition={{ duration:18, repeat:Infinity, ease:"easeInOut" }} />

      <motion.div aria-hidden="true" style={{
        position:"absolute", bottom:"5%", right:"-15%",
        width:"55vw", height:"55vw", maxWidth:640, maxHeight:640,
        borderRadius:"50%",
        background:"radial-gradient(ellipse at center,rgba(250,206,16,0.07) 0%,rgba(233,94,30,0.03) 55%,transparent 75%)",
        filter:"blur(100px)", pointerEvents:"none", zIndex:0,
      }} animate={{ x:["0%","-25%","0%"] }} transition={{ duration:22, repeat:Infinity, ease:"easeInOut" }} />

      {/*<motion.div aria-hidden="true" style={{
        position:"absolute", 
        left:glowLeft, 
        top:glowTop,
        width:"55vw", 
        height:"55vw", 
        maxWidth:440, 
        maxHeight:440,
        borderRadius:"50%",
        background:"radial-gradient(ellipse at center,rgba(233,94,30,0.09) 0%,rgba(250,206,16,0.03) 50%,transparent 75%)",
        filter:"blur(110px)", 
        pointerEvents:"none", 
        zIndex:0, 
        translate:"-50% -50%",
        opacity: 0.95,
        mixBlendMode: "screen",
      }} />*/}
      

      {/* Grain — unchanged */}
      <div aria-hidden="true" style={{
        position:"absolute", inset:0, zIndex:1, pointerEvents:"none", opacity:0.035,
        backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        backgroundRepeat:"repeat", backgroundSize:"128px 128px",
      }} />

      {/* Depth — unchanged */}
      <div aria-hidden="true" style={{
        position:"absolute", inset:0, zIndex:0, pointerEvents:"none",
        background:"radial-gradient(ellipse 60% 40% at 20% 60%,rgba(233,94,30,0.07) 0%,transparent 70%),radial-gradient(ellipse 40% 50% at 80% 20%,rgba(250,206,16,0.06) 0%,transparent 70%)",
      }} />

      {/* ════════════════════════ CONTENT ════════════════════════ */}
      <div className="container relative tracking-wider" style={{ zIndex: 2,isolation: "isolate", }}>
        <h1
          className="Hero-Heading text-4xl lg:text-8xl lg:leading-30 mt-16"
          style={{ fontFamily: "Gilroy, sans-serif", fontWeight: 900 }}
        >
          {/*
            The outer gradient span sets bg-clip-text so every child
            character inherits the gradient colour through the className.
          */}
          <span
              className="block p-0 whitespace-nowrap
                         text-[2.3rem]
                         sm:text-[3.2rem]
                         md:text-6xl
                         lg:text-8xl"
              style={{
                fontFamily: "Gilroy, sans-serif",
                fontWeight: 900,
                display: "block",
              }}
            >

            {/* ── "I" with star decoration ── */}
            <span className="relative inline-block">
              <MagneticChar
                char="I"
                mouseX={mouseX}
                mouseY={mouseY}
                className={charCls}
                style={charStyle}
              />
              {/* Star — positioned on the "I" wrapper, not the char */}
              <motion.span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "-0.2em",
                  top: "0.1em",
                  fontSize: "0.3em",
                  lineHeight: 1,
                  color: "#ffffff",
                  WebkitTextFillColor: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transformOrigin: "center center",
                  pointerEvents: "none",
                }}
                animate={{
                  rotate: 360,
                  scale: [1, 1.15, 1],
                }}
                transition={{
                  rotate: {
                    duration: 6,
                    repeat: Infinity,
                    ease: "linear",
                  },
                  scale: {
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  },
                }}
              >
                ✦
              </motion.span>
            </span>

            {/* ── "deas " ── */}
            <MagneticText
              text="deas"
              mouseX={mouseX}
              mouseY={mouseY}
              className={charCls}
              style={charStyle}
              trailingSpace
            />

            {/* ── "That " ── */}
            <MagneticText
              text="That"
              mouseX={mouseX}
              mouseY={mouseY}
              className={charCls}
              style={charStyle}
              trailingSpace
            />

            {/* ── "Sell" with flower ── */}
            <span className="relative inline-block">
              <MagneticText
                text="Sell"
                mouseX={mouseX}
                mouseY={mouseY}
                className={charCls}
                style={charStyle}
              />
              {/* Flower — on the wrapper span after all "Sell" chars */}
              <motion.span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "2.3em",
                  left: "5.2em",
                  fontSize: "0.3em", 
                  lineHeight: 1,
                  color: "#ffffff", 
                  WebkitTextFillColor: "#ffffff",
                  display: "inline-flex", 
                  alignItems: "center",
                  justifyContent: "center", 
                  transformOrigin: "center center",
                  pointerEvents: "none",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              >✿</motion.span>
            </span>

          </span>
        </h1>

        {/* Stroke underline — unchanged */}
        <motion.img
  src="./Images/Stroke.webp"
  alt=""
  className="
    absolute
    left-1/2
    -translate-x-1/2

    w-[65%]
    sm:w-[58%]
    md:w-[50%]
    lg:w-[50%]
  "
  style={{ filter: "drop-shadow(0 0 12px rgba(233,94,30,0.45))" }}
  animate={{ y: [0, -4, 0] }}
  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
/>
      </div>

      {/* Tagline — unchanged */}
      <div className="mt-10 w-4/5 lg:w-2/3"
        style={{ fontFamily: "Gilroy, sans-serif", fontWeight: 400, zIndex: 2, position: "relative" }}
      >
        <span className="cabinetMedium text-base lg:text-lg text-project-gray"
          style={{ fontFamily: "Gilroy, sans-serif", fontWeight: 400 }}
        >
          Where ideas awaken with creativity, we craft designs that inspire,
          tell stories,{" "}
          <span className="lg:block" style={{ fontFamily: "Gilroy, sans-serif", fontWeight: 400 }}>
            and bring visions to life. Let's create something extraordinary together.
          </span>
        </span>
      </div>

      {/* CTA — unchanged */}
      <div className="flex justify-center mt-24" style={{ zIndex: 2, position: "relative" }}>
        <Button Content={"LET'S TALK"} />
      </div>

    </section>
  );
};

export default Hero;
