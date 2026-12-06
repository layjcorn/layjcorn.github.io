// "Bloom Field" mesh gradient from 21st.dev (community gradients), with Richard's exact parameters:
// four radial blobs over a black backdrop; each blob drifts with a static per-blob phase.
// Every modulation is exactly 0 at t = 0 so nothing snaps when the motion starts.
const BLOBS = [
  { x: 65.34, y: 44.62, r: 34.1, c: '52, 52, 50' },
  // Richard's page accent (the title's pink), darkened, in place of the second blob's Midnight.
  { x: 28.07, y: 74.48, r: 44.6, c: '118, 6, 46' },
  { x: 52.42, y: 19.94, r: 56.5, c: '52, 52, 50' },
  { x: 80.31, y: 84.47, r: 69.1, c: '0, 0, 0' },
];
const SEED = 1, AMT = 1, DIR = 1, SPEED = 0.77;
const hash = (n: number) => { const s = Math.sin(n * 12.9898 + SEED * 78.233) * 43758.5453; return (s - Math.floor(s)) * Math.PI * 2; };
const phases = BLOBS.map((_, i) => [hash(i + 1), hash(i + 101)]);

const layer = (b: (typeof BLOBS)[number], x: number, y: number) => {
  const st = (f: number) => `${(b.r * f).toFixed(3)}%`;
  return `radial-gradient(circle at ${x.toFixed(3)}% ${y.toFixed(3)}%, rgba(${b.c}, 1) 0%, rgba(${b.c}, 0.844) ${st(0.25)}, rgba(${b.c}, 0.5) ${st(0.5)}, rgba(${b.c}, 0.156) ${st(0.75)}, rgba(${b.c}, 0) ${st(1)})`;
};
const frame = (t: number) => BLOBS.map((b, i) => {
  const ph = t * SPEED * DIR, [p, p2] = phases[i];
  const x = b.x + (Math.sin(ph * 0.55 + p) - Math.sin(p)) * 14 * AMT;
  const y = b.y + (Math.sin(ph * 0.43 + p2) - Math.sin(p2)) * 14 * AMT;
  return layer(b, x, y);
}).join(', ');

export function startBloom(root: HTMLElement = document.documentElement) {
  root.style.setProperty('--bloom', frame(0));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let t0 = 0;
  const tick = (now: number) => { t0 ||= now; root.style.setProperty('--bloom', frame((now - t0) / 1000)); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
