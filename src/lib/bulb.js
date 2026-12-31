// The logo bulb as stroke paths, so it can be redrawn in different art styles.
export const RING = "M211 257H157A67 67 0 1 1 252 262";
export const BASE = "M145 303H277Q278 340 250 345H172Q144 340 145 303Z";
export const CAP = "M171 347Q174 387 196 387H227Q248 387 251 347";
export const RAYS = ["M202 82V95", "M112 120 122 130", "M291 120 281 130", "M89 200 101 198", "M303 198 315 200"];
export const PARTS = [[RING, 30], [BASE, 21], [CAP, 21], ...RAYS.map((r) => [r, 22, 1])];

const K = "#101010", W = "#f1f1f1", O = "#e8571e", Y = "#ffc414", P = "#f8d2c0";
export const drawBulb = (c, d = 0) =>
  `<g fill="none" stroke="${c}"><path d="${RING}" stroke-width="${30 + d}"/><path d="${BASE}" stroke-width="${21 + d}" stroke-linejoin="round"/><path d="${CAP}" stroke-width="${21 + d}"/>${RAYS.map((r) => `<path class="ray" d="${r}" stroke-width="${22 + d}" stroke-linecap="round"/>`).join("")}</g>`;

export function paintBulb(ctx, colour) {
  ctx.strokeStyle = colour;
  for (const [d, w, round] of PARTS) {
    ctx.lineWidth = w;
    ctx.lineCap = round ? "round" : "butt";
    ctx.stroke(new Path2D(d));
  }
}
const thin = (t, w, op) =>
  `<g fill="none" stroke="${W}" stroke-width="${w}" opacity="${op}" stroke-linecap="round" transform="${t}">${PARTS.map(([d]) => `<path d="${d}"/>`).join("")}</g>`;
function pixels() {
  if (typeof document === "undefined") return "";
  const s = 11, c = document.createElement("canvas");
  c.width = 27; c.height = 34;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.scale(1 / s, 1 / s); x.translate(-60, -60);
  paintBulb(x, "#fff");
  const a = x.getImageData(0, 0, 27, 34).data;
  let r = "";
  for (let j = 0; j < 34; j++) for (let i = 0; i < 27; i++)
    if (a[(j * 27 + i) * 4 + 3] > 120)
      r += `<rect x="${60 + i * s}" y="${60 + j * s}" width="9.6" height="9.6" fill="${(i * 7 + j * 3) % 11 === 0 ? W : j < 10 ? Y : j < 22 ? "#f58f1a" : O}"/>`;
  return r;
}
const node = ([x, y]) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${K}" stroke="${Y}" stroke-width="3"/>`;

// [caption, svg]; "logo" shows the real logo file
export const bulbStyles = () => [
  ["Every idea starts as a scribble", thin("", 3, 1) + thin("rotate(1.6 208 230) translate(4 -3)", 2.2, 0.8) + thin("rotate(-2 208 230) translate(-6 4)", 2, 0.6) + `<g fill="none" stroke="${P}" stroke-width="1.6" opacity=".7"><circle cx="208" cy="208" r="96"/><path d="M208 58V410M84 208H332" stroke-dasharray="7 7"/></g>`],
  ["Then it gets a face", "logo"],
  ["Then a proper drawing", drawBulb(P) + drawBulb(K, -5) + `<path d="M72 141H345M72 275H345" stroke="${Y}" stroke-width="2"/>` + [[208, 141], [141, 208], [275, 208], [72, 141], [345, 141], [72, 275], [345, 275]].map(node).join("")],
  ["Then we code it", pixels()],
  ["Then we show off a bit", Array.from({ length: 17 }, (_, i) => `<g transform="translate(${(17 - i) * 1.7 - 12} ${(17 - i) * 1.5 - 10})">${drawBulb(i < 3 ? "#5d1c06" : "#a83a10")}</g>`).join("") + `<g transform="translate(-12 -10)">${drawBulb("#fbae17")}<g transform="translate(-4 -4)" opacity=".55">${drawBulb("#fff3c4", -19)}</g></g>`],
  ["And stick it everywhere", `<g transform="rotate(7 208 230)"><g transform="translate(7 9)" opacity=".55">${drawBulb("#000", 26)}</g>${drawBulb(W, 24)}${drawBulb(O)}</g>`],
];
