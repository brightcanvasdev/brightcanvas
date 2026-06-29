import { useEffect, useRef } from "react";
import bulbImage from "../assets/Bulb.png";

/**
 * HangingBulb
 *
 * Pure SVG pendulum — no framer-motion, no CSS transform on the swing.
 * The ONLY animation: groupRef.current.setAttribute("transform", `rotate(${theta}, 400, 0)`)
 *
 * viewBox is kept SHORT (0 0 800 340) so the SVG only takes up the
 * bulb + upper cone area. The logo/tagline below overlap the cone via
 * negative margin-top applied in the parent (Design.jsx).
 *
 * Physics: theta(t) = 28 * exp(-0.03 * t) * cos(2.2 * t)
 * Damping coefficient: 0.03 (4x slower decay than original 0.12)
 * Triggered once by IntersectionObserver (threshold 0.2).
 */
export default function HangingBulb() {
  const wrapRef  = useRef(null);
  const groupRef = useRef(null);
  const rafRef   = useRef(null);
  const startRef = useRef(null);
  const firedRef = useRef(false);
  const dropStartRef = useRef(null);
  const dropCompleteRef = useRef(false);

  useEffect(() => {
    const startAnimation = () => {
      if (firedRef.current) return;
      firedRef.current = true;

      // Drop animation parameters
      const DROP_DURATION = 1200; // milliseconds (1.2 seconds)
      const DROP_DISTANCE = 220; // pixels to drop from above
      const SETTLE_FACTOR = 0.08; // slight bounce/settle at end

      const animate = (timestamp) => {
        if (!dropStartRef.current) dropStartRef.current = timestamp;
        const elapsed = timestamp - dropStartRef.current;

        if (!dropCompleteRef.current) {
          // DROP PHASE: Bulb falls from above
          if (elapsed < DROP_DURATION) {
            // Easing function: ease-out quad with slight settle
            let progress = elapsed / DROP_DURATION;
            const eased = 1 - Math.pow(1 - progress, 2);
            
            // Add slight overshoot and settle at the end
            let yOffset;
            if (progress < 0.85) {
              yOffset = -DROP_DISTANCE * (1 - eased);
            } else {
              // Settle phase: slight bounce back
              const settleProgress = (progress - 0.85) / 0.15;
              const overshoot = DROP_DISTANCE * SETTLE_FACTOR * Math.sin(settleProgress * Math.PI);
              yOffset = -overshoot;
            }

            if (groupRef.current) {
              groupRef.current.setAttribute("transform", `translate(0, ${yOffset})`);
            }

            rafRef.current = requestAnimationFrame(animate);
          } else {
            // Drop complete, start pendulum
            dropCompleteRef.current = true;
            startRef.current = timestamp;
            rafRef.current = requestAnimationFrame(animate);
          }
        } else {
          // PENDULUM PHASE: Existing physics-based swing
          const t = (timestamp - startRef.current) / 1000;
          const theta = 28 * Math.exp(-0.03 * t) * Math.cos(2.2 * t);

          if (groupRef.current) {
            groupRef.current.setAttribute("transform", `rotate(${theta}, 400, 0)`);
          }

          if (Math.abs(theta) > 0.05) {
            rafRef.current = requestAnimationFrame(animate);
          } else {
            if (groupRef.current) {
              groupRef.current.setAttribute("transform", "rotate(0, 400, 0)");
            }
          }
        }
      };

      rafRef.current = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      (entries) => { 
        entries.forEach((e) => { 
          if (e.isIntersecting) {
            startAnimation();
          }
        }); 
      },
      { threshold: 0.2 }
    );

    if (wrapRef.current) observer.observe(wrapRef.current);

    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{ 
        position: "relative", 
        width: "100%", 
        pointerEvents: "none", 
        userSelect: "none",
        // Allow bulb to be visible when falling from above
        paddingTop: "220px",
        marginTop: "-220px"
      }}
    >
      {/*
        viewBox height = 340 — just enough for the wire + bulb + top of cone.
        The cone polygon extends to y=1200 (outside viewBox) so it bleeds
        down over the logo/form below via overflow:visible.
      */}
      <svg
        viewBox="0 0 800 220"
        width="100%"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: "visible", display: "block", maxHeight: "180px" }}
        aria-hidden="true"
      >
        <defs>
          {/* Globe — warm lit glass */}
          <radialGradient id="hb-globe" cx="38%" cy="32%" r="65%">
            <stop offset="0%"   stopColor="#ffffff" stopOpacity="1"   />
            <stop offset="18%"  stopColor="#fff9c4" stopOpacity="1"   />
            <stop offset="45%"  stopColor="#ffcc44" stopOpacity="0.95"/>
            <stop offset="72%"  stopColor="#ff8c00" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#3e1a00" stopOpacity="0.85"/>
          </radialGradient>

          {/* Filament core glow */}
          <radialGradient id="hb-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#ffffff"     stopOpacity="0.95"/>
            <stop offset="50%"  stopColor="#fff176"     stopOpacity="0.5" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0"   />
          </radialGradient>

          {/*
            Light cone — Figma style: tight dark triangle, soft fade.
            Apex at bulb, narrows to ~600px wide at bottom.
            Dark gray (not orange) matching the Figma reference.
          */}
          <linearGradient id="hb-cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="rgba(32,32,32,0.92)"/>
            <stop offset="40%"  stopColor="rgba(24,24,24,0.70)"/>
            <stop offset="75%"  stopColor="rgba(16,16,16,0.35)"/>
            <stop offset="100%" stopColor="rgba(0,0,0,0)"       />
          </linearGradient>

          {/* Socket metal */}
          <linearGradient id="hb-socket" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#555"/>
            <stop offset="45%"  stopColor="#ccc"/>
            <stop offset="100%" stopColor="#777"/>
          </linearGradient>

          {/* Tiny warm glow — only right around the bulb, not a big circle */}
          <filter id="hb-glow-inner" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="5" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>

        {/* ══════════════════════════════════════════════
            ALL PARTS in ONE <g> — rotates around (400, 0)
            Physics untouched — only visual geometry changed.
            ══════════════════════════════════════════════ */}
        <g ref={groupRef} transform="rotate(0, 400, 0)">

          {/*
            Cone — tight triangle matching Figma.
            Apex at globe center (400, 148).
            Base: 160px either side of center = 240 to 560 at y=800,
            expanding further to ~100 to 700 at y=1600.
          */}
          <polygon
            points="400,148  -2000,2400  2800,2400"
            fill="url(#hb-cone)"
          />

          

          

          <image
            href={bulbImage}
            x="355"
            y="70"
            width="90"
            height="130"
            preserveAspectRatio="xMidYMid meet"
          />

        </g>
      </svg>
    </div>
  );
}
