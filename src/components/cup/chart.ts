// Competition-day chart, drawn from the measured data (cup-run.json, 1 s samples of dT).
// Echo is the accent line; the prediction is the report's straight 4.89 °C over 120 s.
import run from '../../data/cup-run.json';
import { predicted } from '../../data/cup-copy';

type Opts = { w: number; h: number; upTo?: number; others?: boolean; predict?: boolean };
const NS = 'http://www.w3.org/2000/svg';
const T = run.t as number[];
const teams = run.teams as Record<string, (number | null)[]>;

export function drawRun(svg: SVGSVGElement, o: Opts) {
  const { w, h } = o, upTo = o.upTo ?? 200, pad = { l: 46, r: 120, t: 14, b: 34 };
  const y0 = o.others ? -0.5 : 0, y1 = o.predict === false ? 1.4 : 5.2;
  const X = (t: number) => pad.l + (t / 200) * (w - pad.l - pad.r);
  const Y = (v: number) => pad.t + (1 - (v - y0) / (y1 - y0)) * (h - pad.t - pad.b);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const el = (n: string, a: Record<string, string | number>, txt?: string) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, String(a[k])); if (txt) e.textContent = txt; svg.appendChild(e); return e; };
  svg.replaceChildren();
  const ink = 'var(--ink)', steel = 'var(--steel)', rule = 'var(--rule)', acc = 'var(--accent)';
  const step = y1 > 2 ? 1 : 0.5;
  for (let v = Math.ceil(y0 / step) * step; v <= y1 + 1e-9; v += step) {
    el('line', { x1: pad.l, x2: w - pad.r, y1: Y(v), y2: Y(v), stroke: rule, 'stroke-width': v === 0 ? 1.2 : 0.6 });
    el('text', { x: pad.l - 8, y: Y(v) + 4, 'text-anchor': 'end', fill: steel, 'font-size': 11, 'font-family': 'B612 Mono, monospace' }, `${+v.toFixed(1)}`);
  }
  for (let t = 0; t <= 200; t += 40) el('text', { x: X(t), y: h - 12, 'text-anchor': 'middle', fill: steel, 'font-size': 11, 'font-family': 'B612 Mono, monospace' }, `${t} s`);
  el('text', { x: pad.l - 8, y: pad.t - 2 + 0, 'text-anchor': 'end', fill: steel, 'font-size': 10, 'font-family': 'B612 Mono, monospace', dy: -2 }, '');
  const path = (vals: (number | null)[]) => vals.map((v, i) => (v == null || T[i] > upTo ? '' : `${i ? 'L' : 'M'}${X(T[i]).toFixed(1)},${Y(v).toFixed(1)}`)).join('');
  if (o.others) for (const k in teams) if (k !== 'Echo' && k !== 'OPEN') el('path', { d: path(teams[k]), fill: 'none', stroke: steel, 'stroke-opacity': 0.35, 'stroke-width': 1 });
  if (o.predict !== false) {
    const tp = Math.min(upTo, 120);
    el('line', { x1: X(0), y1: Y(0), x2: X(tp), y2: Y((predicted * tp) / 120), stroke: ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' });
    if (upTo >= 120) el('text', { x: X(120) + 8, y: Y(predicted) + 4, fill: ink, 'font-size': 12, 'font-family': 'B612 Mono, monospace' }, `Predicted ${predicted} °C`);
  }
  const e = teams.Echo;
  el('path', { d: path(e), fill: 'none', stroke: acc, 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
  const i = Math.min(T.length - 1, Math.max(0, Math.round(upTo)));
  if (e[i] != null) {
    el('circle', { cx: X(T[i]), cy: Y(e[i]!), r: 4, fill: acc });
    el('text', { x: X(T[i]) + 8, y: Y(e[i]!) - 8, fill: acc, 'font-size': 12, 'font-family': 'B612 Mono, monospace' }, `Echo ${e[i]!.toFixed(2)} °C`);
  }
  el('text', { x: 4, y: pad.t + 4, fill: steel, 'font-size': 11, 'font-family': 'B612 Mono, monospace', transform: `rotate(-90 4 ${pad.t + 4})`, 'text-anchor': 'end', dy: 10 }, 'ΔT °C');
}
export const echoAt = (t: number) => teams.Echo[Math.min(200, Math.max(0, Math.round(t)))] ?? 0;
