import { useLayoutEffect, useRef } from "react";
import { calm } from "./Bits";

/**
 * One brushstroke that paints itself down the page as you scroll.
 * It runs through every element inside the page that has a data-s attribute:
 *   data-s="x,y;x,y"  points as fractions of that element's box
 *   data-sm="..."     the same for screens under 768px (optional; "-" skips it)
 */
export default function Stroke() {
  const ref = useRef(null);
  // Layout effect: it stops before the page is removed, so nothing draws on a page that is gone.
  useLayoutEffect(() => {
    const svg = ref.current, page = svg.parentNode;
    let table = [], len = 0, cur = 0, raf = 0, paths = [], timer;

    const route = () => {
      const box = page.getBoundingClientRect(), small = box.width < 768;
      const pts = [...page.querySelectorAll("[data-s],[data-sm]")].flatMap((el) => {
        const r = el.getBoundingClientRect();
        const spec = (small && el.dataset.sm) || el.dataset.s;
        if (!spec || (!small && !el.dataset.s)) return [];
        if (spec === "-") return [];
        return spec.split(";").map((p) => {
          const [x, y] = p.split(",").map(Number);
          return [r.left - box.left + r.width * x, r.top - box.top + r.height * y];
        });
      });
      if (pts.length < 2) return;
      let d = `M${pts[0]}`, run = 0, max = pts[0][1], last = pts[0];
      const seen = [[0, max]]; // [length so far, lowest point so far]
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c, t = 0.19;
        const p = [b, [b[0] + (c[0] - a[0]) * t, b[1] + (c[1] - a[1]) * t], [c[0] - (e[0] - b[0]) * t, c[1] - (e[1] - b[1]) * t], c];
        d += `C${p[1]} ${p[2]} ${p[3]}`;
        for (let k = 1; k <= 32; k++) {
          const u = k / 32, v = 1 - u, at = (n) => v * v * v * p[0][n] + 3 * v * v * u * p[1][n] + 3 * v * u * u * p[2][n] + u * u * u * p[3][n];
          const now = [at(0), at(1)];
          run += Math.hypot(now[0] - last[0], now[1] - last[1]); last = now;
          seen.push([run, (max = Math.max(max, now[1]))]);
        }
      }
      const T = small ? 16 : 32;
      const line = (c, k, x, y) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${T * k}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${T * x} ${T * y})"/>`;
      svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      // main stroke plus loose bristles
      svg.innerHTML = line("#e8571e", 1, 0, 0) + line("#e8571e", 0.16, 0.56, 0.5) + line("#e8571e", 0.1, -0.62, -0.5) + line("#c9430f", 0.09, 0.2, 0.2) + line("#ff8a52", 0.07, -0.24, -0.2) + line("#c9430f", 0.05, -0.05, 0.36);
      paths = [...svg.children];
      len = run + 4;
      table = seen;
      paths.forEach((p) => (p.style.strokeDasharray = `${len} ${len + 200}`));
      draw();
    };
    const draw = () => paths.forEach((p, i) => (p.style.strokeDashoffset = calm() ? 0 : Math.min(len + 80, len - cur + i * 14)));
    const goal = () => {
      const y = innerHeight * 0.72 - page.getBoundingClientRect().top;
      const next = table.find((v) => v[1] > y);
      return next ? next[0] : len;
    };
    const tick = () => {
      const diff = goal() - cur;
      if (Math.abs(diff) < 1) { cur += diff; raf = 0; draw(); return; }
      cur += diff * 0.12;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && !calm()) raf = requestAnimationFrame(tick); };
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { route(); wake(); }, 100); });
    ro.observe(page);
    addEventListener("scroll", wake, { passive: true });
    return () => { ro.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf); removeEventListener("scroll", wake); };
  }, []);
  return <svg className="stroke" ref={ref} aria-hidden="true" />;
}
