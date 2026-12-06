// The game page's "Bloom Field" mesh gradient (21st.dev), recoloured for space:
// deep navy and indigo blobs over black, with the page accent darkened as one blob.
const hash = (n: number) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return (s - Math.floor(s)) * Math.PI * 2; };
let blobs = [
  { x: 65.34, y: 44.62, r: 34.1, c: '14, 26, 64' },
  { x: 28.07, y: 74.48, r: 44.6, c: '60, 10, 40' },
  { x: 52.42, y: 19.94, r: 56.5, c: '24, 18, 60' },
  { x: 80.31, y: 84.47, r: 69.1, c: '0, 0, 0' },
];
const phases = blobs.map((_, i) => [hash(i + 1), hash(i + 101)]);
const layer = (b: (typeof blobs)[number], x: number, y: number) => {
  const st = (f: number) => `${(b.r * f).toFixed(3)}%`;
  return `radial-gradient(circle at ${x.toFixed(3)}% ${y.toFixed(3)}%, rgba(${b.c}, 1) 0%, rgba(${b.c}, .844) ${st(.25)}, rgba(${b.c}, .5) ${st(.5)}, rgba(${b.c}, .156) ${st(.75)}, rgba(${b.c}, 0) ${st(1)})`;
};
const frame = (t: number) => blobs.map((b, i) => {
  const ph = t * 0.77, [p, p2] = phases[i];
  return layer(b, b.x + (Math.sin(ph * .55 + p) - Math.sin(p)) * 14, b.y + (Math.sin(ph * .43 + p2) - Math.sin(p2)) * 14);
}).join(', ');
/** Accent as #rrggbb; its blob is the accent at ~35% brightness. */
export function bloomAccent(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16), k = 0.35;
  blobs[1].c = `${Math.round((n >> 16 & 255) * k)}, ${Math.round((n >> 8 & 255) * k)}, ${Math.round((n & 255) * k)}`;
}
export function startSpaceBloom(root: HTMLElement = document.documentElement) {
  root.style.setProperty('--bloom', frame(0));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let t0 = 0;
  const tick = (now: number) => { t0 ||= now; root.style.setProperty('--bloom', frame((now - t0) / 1000)); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
