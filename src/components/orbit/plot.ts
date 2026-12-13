// Tiny SVG line-chart helper for the orbital sim mock-ups. Every plotted value
// comes from src/data/orbit-sim.json, regenerated from the project's Julia code.
import data from '../../data/orbit-sim.json';
export { data };
const NS = 'http://www.w3.org/2000/svg';
export type Series = { x: number[]; y: number[]; color?: string; width?: number; dash?: string; dots?: boolean; label?: string; cls?: string };
export type Opts = { w?: number; h?: number; xd?: [number, number]; yd?: [number, number]; xlab?: string; ylab?: string; logx?: boolean; logy?: boolean; xticks?: number[]; yticks?: number[]; equal?: boolean; axes?: boolean; pad?: number[]; ink?: string; grid?: string };
const el = (n: string, a: Record<string, any> = {}, p?: Element) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, String(a[k])); p?.appendChild(e); return e; };
const nice = (a: number, b: number, n = 5) => { const s = (b - a) / n, m = 10 ** Math.floor(Math.log10(s)); const st = [1, 2, 2.5, 5, 10].map((k) => k * m).find((k) => k >= s)!; const out = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(+v.toFixed(6)); return out; };
const fmt = (v: number) => Math.abs(v) >= 1000 ? v.toLocaleString('en-US') : String(+v.toPrecision(3));

export function chart(svg: SVGSVGElement, series: Series[], o: Opts = {}) {
  const w = o.w ?? 640, h = o.h ?? 400, [pt, pr, pb, pl] = o.pad ?? [16, 16, 46, 84];
  const ink = o.ink ?? 'var(--ink)', grid = o.grid ?? 'var(--rule)';
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = '';
  const tx = (v: number) => (o.logx ? Math.log10(v) : v), ty = (v: number) => (o.logy ? Math.log10(v) : v);
  const all = (k: 'x' | 'y') => series.flatMap((s) => s[k]);
  let [x0, x1] = o.xd ?? [Math.min(...all('x')), Math.max(...all('x'))];
  let [y0, y1] = o.yd ?? [Math.min(...all('y')), Math.max(...all('y'))];
  let X0 = tx(x0), X1 = tx(x1), Y0 = ty(y0), Y1 = ty(y1);
  let iw = w - pl - pr, ih = h - pt - pb;
  if (o.equal) { const s = Math.max((X1 - X0) / iw, (Y1 - Y0) / ih); const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2; X0 = cx - s * iw / 2; X1 = cx + s * iw / 2; Y0 = cy - s * ih / 2; Y1 = cy + s * ih / 2; }
  const sx = (v: number) => pl + ((tx(v) - X0) / (X1 - X0)) * iw, sy = (v: number) => pt + ih - ((ty(v) - Y0) / (Y1 - Y0)) * ih;
  const g = el('g', { 'font-family': 'Roboto Mono, monospace', 'font-size': 11, fill: 'var(--steel)' }, svg);
  if (o.axes !== false) {
    const xt = o.xticks ?? (o.logx ? [] : nice(x0, x1)), yt = o.yticks ?? (o.logy ? [] : nice(y0, y1));
    xt.forEach((v) => { el('line', { x1: sx(v), x2: sx(v), y1: pt, y2: pt + ih, stroke: grid, 'stroke-width': 1 }, g); const t = el('text', { x: sx(v), y: pt + ih + 18, 'text-anchor': 'middle' }, g); t.textContent = o.logx ? `${v}` : fmt(v); });
    yt.forEach((v) => { el('line', { x1: pl, x2: pl + iw, y1: sy(v), y2: sy(v), stroke: grid, 'stroke-width': 1 }, g); const t = el('text', { x: pl - 8, y: sy(v) + 4, 'text-anchor': 'end' }, g); t.textContent = o.logy ? `${v}` : fmt(v); });
    el('rect', { x: pl, y: pt, width: iw, height: ih, fill: 'none', stroke: ink, 'stroke-width': 1 }, g);
    if (o.xlab) { const t = el('text', { x: pl + iw / 2, y: h - 6, 'text-anchor': 'middle', fill: ink }, g); t.textContent = o.xlab; }
    if (o.ylab) { const t = el('text', { x: 16, y: pt + ih / 2, 'text-anchor': 'middle', fill: ink, transform: `rotate(-90 16 ${pt + ih / 2})` }, g); t.textContent = o.ylab; }
  }
  const clip = 'c' + Math.random().toString(36).slice(2);
  const defs = el('defs', {}, svg);
  const cp = el('clipPath', { id: clip }, defs); el('rect', { x: pl, y: pt, width: iw, height: ih }, cp);
  // Page gradient for accent lines: --o-deep -> --accent -> --o-bright, mirrored so it loops,
  // drifting slowly sideways like the gradients elsewhere on the site.
  const gid = 'g' + clip;
  const lg = el('linearGradient', { id: gid, gradientUnits: 'userSpaceOnUse', x1: pl, x2: pl + iw, y1: 0, y2: 0, spreadMethod: 'repeat' }, defs);
  [['0', '--o-deep'], ['.25', '--accent'], ['.5', '--o-bright'], ['.75', '--accent'], ['1', '--o-deep']].forEach(([o, v]) => el('stop', { offset: o, style: `stop-color: var(${v}, var(--accent))` }, lg));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el('animateTransform', { attributeName: 'gradientTransform', type: 'translate', from: '0 0', to: `${iw} 0`, dur: '14s', repeatCount: 'indefinite' }, lg);
  const paint = (c?: string) => (c === 'var(--accent)' ? `url(#${gid})` : c);
  const lines = el('g', { 'clip-path': `url(#${clip})` }, svg);
  const paths: SVGPathElement[] = [];
  series.forEach((s) => {
    const d = s.x.map((v, i) => `${i ? 'L' : 'M'}${sx(v).toFixed(1)},${sy(s.y[i]).toFixed(1)}`).join('');
    const p = el('path', { d, fill: 'none', stroke: paint(s.color) ?? ink, 'stroke-width': s.width ?? 1.5, 'stroke-dasharray': s.dash ?? '', 'stroke-linejoin': 'round', class: s.cls ?? '' }, lines) as SVGPathElement;
    paths.push(p);
    if (s.dots) s.x.forEach((v, i) => el('circle', { cx: sx(v), cy: sy(s.y[i]), r: 3.2, fill: 'var(--paper)', stroke: paint(s.color) ?? ink, 'stroke-width': 1.5 }, lines));
  });
  return { sx, sy, svg, paths, layer: lines };
}

// Ready-made figures shared by every mock-up.
const T = data.rk1000.t, Rr = data.rk1000.r;
const A = 'var(--accent)', INK = 'var(--ink)', GREY = 'var(--steel)';
export const figs: Record<string, (svg: SVGSVGElement, o?: Opts) => any> = {
  path: (svg, o) => {
    const c = chart(svg, [{ x: data.path.x, y: data.path.y, color: A, width: 2 }], { equal: true, xd: [-14000, 14000], yd: [-14000, 14000], xlab: 'x (km)', ylab: 'y (km)', ...o });
    el('circle', { cx: c.sx(0), cy: c.sy(0), r: Math.abs(c.sx(6378) - c.sx(0)), fill: 'var(--sheet)', stroke: INK, 'stroke-width': 1 }, c.layer);
    return c;
  },
  rk4: (svg, o) => chart(svg, [
    { x: data.rk10.t, y: data.rk10.r, color: GREY, width: 1, dots: true },
    { x: data.rk100.t, y: data.rk100.r, color: INK, width: 1 },
    { x: T, y: Rr, color: A, width: 2 },
  ], { xlab: 'time (s)', ylab: 'radius (km)', yd: [6500, 13500], ...o }),
  kepler: (svg, o) => { const t = data.kepler.t, th = data.kepler.theta; const k = th.findIndex((v, i) => i > 0 && v < th[i - 1] - 180); return chart(svg, [{ x: t.slice(0, k), y: th.slice(0, k), color: A, width: 2 }, { x: t.slice(k), y: th.slice(k), color: A, width: 2 }], { xlab: 'time (s)', ylab: 'true anomaly (deg)', yd: [-180, 180], yticks: [-180, -90, 0, 90, 180], ...o }); },
  spline: (svg, o) => { const c = (data.spline.cases as any)['8']; return chart(svg, [
    { x: T, y: Rr, color: INK, width: 1 },
    { x: T.filter((_, i) => i % 5 === 0), y: c.s, color: A, width: 2, dash: '6 4' },
    { x: c.pts_t, y: c.pts_r, color: A, width: 0, dots: true },
  ], { xlab: 'time (s)', ylab: 'radius (km)', yd: [6500, 13500], ...o }); },
  conv: (svg, o) => chart(svg, [{ x: data.spline.conv.map((c) => c[0]), y: data.spline.conv.map((c) => c[1]), color: A, width: 2 }],
    { logx: true, logy: true, xd: [6, 100], yd: [0.001, 1000], xticks: [], yticks: [], xlab: 'spline points', ylab: 'max error (km)', ...o }),
  ls: (svg, o) => { const L = (data.ls as any)['1000']; const tt = [0, 9841]; return chart(svg, [
    { x: T, y: Rr, color: INK, width: 1 },
    { x: tt, y: tt.map((t) => L.c1 * t + L.c2), color: GREY, width: 1, dash: '4 4' },
    { x: [L.t0, L.t1], y: [L.t0, L.t1].map((t) => L.c1 * t + L.c2), color: A, width: 3 },
  ], { xlab: 'time (s)', ylab: 'radius (km)', yd: [6500, 13500], ...o }); },
};
// Log axes get decade labels drawn by hand.
export function logLabels(svg: SVGSVGElement, c: any, xs: number[], ys: number[]) {
  const g = el('g', { 'font-family': 'Roboto Mono, monospace', 'font-size': 11, fill: 'var(--steel)' }, svg);
  xs.forEach((v) => { const t = el('text', { x: c.sx(v), y: c.sy(0.001) + 18, 'text-anchor': 'middle' }, g); t.textContent = String(v); });
  ys.forEach((v) => { const t = el('text', { x: c.sx(6) - 8, y: c.sy(v) + 4, 'text-anchor': 'end' }, g); t.textContent = v >= 1 ? String(v) : v.toString(); });
}
export function drawAll(root: ParentNode = document, o: Opts = {}) {
  root.querySelectorAll<SVGSVGElement>('svg[data-fig]').forEach((svg) => {
    const k = svg.dataset.fig!; const c = figs[k](svg, { ...o, ...(svg.dataset.opts ? JSON.parse(svg.dataset.opts) : {}) });
    if (k === 'conv') logLabels(svg, c, [10, 25, 50, 100], [0.001, 0.1, 10, 1000]);
  });
}
