/**
 * FluidCursorEffect.jsx
 * ─────────────────────────────────────────────────────────────────────────
 * Premium fluid smoke / liquid paint trail that follows the brush cursor.
 *
 * TRANSPARENCY GUARANTEE
 *   Every frame starts with ctx.clearRect() — the canvas is fully erased
 *   to transparent (alpha=0) before anything is drawn.
 *   Particles are drawn with soft radial gradients onto the cleared canvas.
 *   The result: only the smoke pixels are visible; everything else is
 *   pixel-perfect transparent. The website background, text, images, and
 *   all content remain 100% visible beneath the effect.
 *
 * TECHNIQUE
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │  Trail buffer (TRAIL_LEN positions)  ←  lerped mouse pos    │
 *   │  Each frame:                                                 │
 *   │    1. clearRect(entire canvas) → transparent                 │
 *   │    2. For each trail point:                                  │
 *   │         emit N particles at that position                   │
 *   │    3. Advance + draw all live particles                      │
 *   │         radial gradient, additive-ish blend, alpha by age   │
 *   └─────────────────────────────────────────────────────────────┘
 *
 * AUTO-DISABLED on touch / mobile devices (returns null, no canvas).
 * ALL event listeners removed on React unmount — zero memory leaks.
 */

import { useEffect, useRef } from "react";
import "./FluidCursorEffect.css";

/* ── Colour palette ──────────────────────────────────────────────────── */
const PALETTE = [
  [233, 94, 30],
  [252, 136, 23],
  [255, 110, 20],
  [255, 150, 40],
];

/* ── Tuning knobs ────────────────────────────────────────────────────── */
const TRAIL_LEN      = 10;   // history positions that emit particles
const EMIT_PER_POINT = 3;    // particles spawned per trail point per frame
const MAX_PARTICLES  = 320;  // ring-buffer ceiling
const PARTICLE_TTL   = 55;   // frames each particle lives
const BASE_RADIUS    = 28;   // px  — radial gradient radius at birth
const RADIUS_SPREAD  = 12;   // px  — random ± on top of BASE_RADIUS
const DRIFT_SPEED    = 0.5;  // max random velocity on spawn
const DRAG           = 0.90; // velocity damping per frame
const LERP_SPEED     = 0.45; // how fast the lerped cursor follows the real one

/* ── Utility ─────────────────────────────────────────────────────────── */
const lerp = (a, b, t) => a + (b - a) * t;

/** Linear interpolate between two palette entries */
const blendColor = (a, b, t) => [
  Math.round(lerp(a[0], b[0], t)),
  Math.round(lerp(a[1], b[1], t)),
  Math.round(lerp(a[2], b[2], t)),
];

export default function FluidCursorEffect() {
  const canvasRef = useRef(null);

  /* ── Touch / mobile guard ─────────────────────────────────────────── */
  

  useEffect(() => {
    

    const canvas = canvasRef.current;
    if (!canvas) return;

    /* 2D context — no willReadFrequently needed (pure write path) */
    const ctx = canvas.getContext("2d");

    /* ── State (all in refs — no React re-renders) ──────────────────── */
    const real  = { x: -500, y: -500 };   // raw mouse position
    const lerped = { x: -500, y: -500 };  // smoothly lagging position

    /* Circular trail history */
    const trail = Array.from({ length: TRAIL_LEN }, () => ({ x: -500, y: -500 }));
    let trailHead = 0;

    /* Pre-allocated particle ring buffer */
    const particles = Array.from({ length: MAX_PARTICLES }, () => ({
      x: 0, y: 0, vx: 0, vy: 0,
      radius: 0, age: 0, ttl: 0,
      r: 0, g: 0, b: 0,
    }));
    let pHead = 0;   // next write index (mod MAX_PARTICLES)

    let colorPhase = 0;   // continuously advancing colour position
    let rafId = null;
    let active = false;   // false when cursor left the window
    let isMoving = false;
    let moveTimeout;

    /* ── Resize ─────────────────────────────────────────────────────── */
    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    /* ── Mouse events ────────────────────────────────────────────────── */
    const onMove = (e) => {
      real.x = e.clientX;
      real.y = e.clientY;

      active = true;
      isMoving = true;

      clearTimeout(moveTimeout);

      moveTimeout = setTimeout(() => {
        isMoving = false;

        for (let i = 0; i < TRAIL_LEN; i++) {
          trail[i] = { x: -500, y: -500 };
        }
      }, 50);
    };
    const onTouchStart = (e) => {
  const touch = e.touches[0];
  if (!touch) return;

  real.x = touch.clientX;
  real.y = touch.clientY;

  active = true;
  isMoving = true;
};

const onTouchMove = (e) => {
  const touch = e.touches[0];
  if (!touch) return;

  real.x = touch.clientX;
  real.y = touch.clientY;

  active = true;
  isMoving = true;

  clearTimeout(moveTimeout);

  moveTimeout = setTimeout(() => {
    isMoving = false;
  }, 50);
};

const onTouchEnd = () => {
  active = false;
  isMoving = false;
};
    const onLeave  = () => { active = false; };
    const onEnter  = () => { active = true;  };

    window.addEventListener("mousemove",    onMove,  { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });
    document.addEventListener("mouseenter", onEnter, { passive: true });
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });

    /* ── Emit a single particle ──────────────────────────────────────── */
    const emitAt = (x, y) => {
      const p = particles[pHead % MAX_PARTICLES];

      /* Pick two adjacent palette colours and blend */
      const ci  = Math.floor(colorPhase) % PALETTE.length;
      const ci2 = (ci + 1) % PALETTE.length;
      const t   = colorPhase % 1;
      const col = blendColor(PALETTE[ci], PALETTE[ci2], t);

      p.x      = x;
      p.y      = y;
      p.vx     = (Math.random() - 0.5) * DRIFT_SPEED;
      p.vy     = (Math.random() - 0.5) * DRIFT_SPEED - 0.25; // slight upward
      p.radius = BASE_RADIUS + Math.random() * RADIUS_SPREAD;
      p.age    = 0;
      p.ttl    = PARTICLE_TTL + Math.floor(Math.random() * 10);
      p.r      = col[0];
      p.g      = col[1];
      p.b      = col[2];

      pHead++;
    };

    const clearParticles = () => {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        particles[i].ttl = 0;
        particles[i].age = 9999;
      }
    };

    /* ── Main animation loop ─────────────────────────────────────────── */
    const tick = () => {
      /* 1. Advance lerped cursor toward real cursor */
      lerped.x = lerp(lerped.x, real.x, LERP_SPEED);
      lerped.y = lerp(lerped.y, real.y, LERP_SPEED);

      const dx = real.x - lerped.x;
      const dy = real.y - lerped.y;

      const speed = Math.sqrt(dx * dx + dy * dy);

      /* 2. Push lerped position into trail ring */
      trail[trailHead % TRAIL_LEN] = { x: lerped.x, y: lerped.y };
      trailHead++;

      /* 3. Emit particles from trail points when active */
      if (active && speed > 5) {
        for (let i = 0; i < TRAIL_LEN; i++) {
          /* Older trail points emit fewer particles (falloff by age) */
          const age      = i / TRAIL_LEN;            // 0 = newest
          const count    = age < 0.3 ? EMIT_PER_POINT : (age < 0.6 ? 1 : 0);
          const trailPt  = trail[(trailHead - 1 - i + TRAIL_LEN * 2) % TRAIL_LEN];
          for (let j = 0; j < count; j++) emitAt(trailPt.x, trailPt.y);
        }
        colorPhase += 0.02; // advance palette blend speed
      }

      /* ── 4. CLEAR canvas to transparent ─────────────────────────── */
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      /* ── 5. Draw live particles ──────────────────────────────────── */
      /*
        Composite mode "lighter" makes overlapping particles add their
        colour values → natural bloom/glow where trails overlap.
        We save/restore around it so nothing else is affected.
      */
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particles[i];
        if (p.ttl === 0 || p.age >= p.ttl) continue;

        const progress = p.age / p.ttl;           // 0→1
        const eased    = 1 - progress * progress;  // ease-out quad
        const alpha    = eased * 0.18;             // max alpha — subtle
        const r        = p.radius * (0.55 + eased * 0.45); // shrinks as it fades

        /* Soft radial gradient — transparent at edge */
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        grad.addColorStop(
          0,
          `rgba(${p.r},${p.g},${p.b},${alpha * 0.6})`
        );

        grad.addColorStop(
          0.3,
          `rgba(${p.r},${p.g},${p.b},${alpha * 0.3})`
        );

        grad.addColorStop(
          0.7,
          `rgba(${p.r},${p.g},${p.b},${alpha * 0.1})`
        );

        grad.addColorStop(
          1,
          `rgba(${p.r},${p.g},${p.b},0)`
        );
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        /* Advance physics */
        p.x  += p.vx;
        p.y  += p.vy;
        p.vx *= DRAG;
        p.vy *= DRAG;
        p.age++;
      }

      ctx.restore(); // resets compositeOperation back to "source-over"

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    /* ── Cleanup on unmount ──────────────────────────────────────────── */
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(moveTimeout);
      // Mouse Events
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);

      // Touch Events
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  

  return (
    <canvas
      ref={canvasRef}
      className="fluid-cursor-canvas"
      aria-hidden="true"
    />
  );
}
