// Competition-day chart, drawn from the measured data (cup-run.json, 1 s samples of dT).
// Echo is the accent line; the prediction is the report's straight 4.89 °C over 120 s.
import run from '../../data/cup-run.json';
import { predicted } from '../../data/cup-copy';

type Opts = { w: number; h: number; upTo?: number; others?: boolean; predict?: boolean; grad?: string[] | null };
const NS = 'http://www.w3.org/2000/svg';
const T = run.t as number[];
const teams = run.teams as Record<string, (number | null)[]>;
// Richard (Dec 6): groups whose temperature trended down were measurement mistakes; leave them out.
// "Trended down" = below zero at the end of the run (Lima, Kilo, Juliette, India, Quebec). OPEN is not a group.
const last = (v: (number | null)[]) => [...v].reverse().find((x) => x != null) ?? 0;
export const dropped = Object.keys(teams).filter((k) => k === 'OPEN' || last(teams[k]) < 0);

export function drawRun(svg: SVGSVGElement, o: Opts) {
  const { w, h } = o, upTo = o.upTo ?? 200, pad = { l: 46, r: 120, t: 34, b: 34 };
  const y0 = o.others ? -0.25 : 0, y1 = o.predict === false ? 1.3 : 5.2;
  const X = (t: number) => pad.l + (t / 200) * (w - pad.l - pad.r);
  const Y = (v: number) => pad.t + (1 - (v - y0) / (y1 - y0)) * (h - pad.t - pad.b);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const el = (n: string, a: Record<string, string | number>, txt?: string) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, String(a[k])); if (txt) e.textContent = txt; svg.appendChild(e); return e; };
  svg.replaceChildren();
  const ink = 'var(--ink)', steel = 'var(--steel)', rule = 'var(--rule)', acc = 'var(--accent)';
  const step = y1 > 2 ? 1 : 0.25;
  for (let v = Math.ceil(y0 / step) * step; v <= y1 + 1e-9; v += step) {
    el('line', { x1: pad.l, x2: w - pad.r, y1: Y(v), y2: Y(v), stroke: rule, 'stroke-width': v === 0 ? 1.2 : 0.6 });
    el('text', { x: pad.l - 8, y: Y(v) + 4, 'text-anchor': 'end', fill: steel, 'font-size': 11, 'font-family': 'Roboto Mono, monospace' }, `${+v.toFixed(2)}`);
  }
  for (let t = 0; t <= 200; t += 40) el('text', { x: X(t), y: h - 12, 'text-anchor': 'middle', fill: steel, 'font-size': 11, 'font-family': 'Roboto Mono, monospace' }, `${t} s`);
  el('text', { x: pad.l - 8, y: pad.t - 2 + 0, 'text-anchor': 'end', fill: steel, 'font-size': 10, 'font-family': 'Roboto Mono, monospace', dy: -2 }, '');
  const path = (vals: (number | null)[]) => vals.map((v, i) => (v == null || T[i] > upTo ? '' : `${i ? 'L' : 'M'}${X(T[i]).toFixed(1)},${Y(v).toFixed(1)}`)).join('');
  if (o.others) for (const k in teams) if (k !== 'Echo' && !dropped.includes(k)) el('path', { d: path(teams[k]), fill: 'none', stroke: steel, 'stroke-opacity': 0.35, 'stroke-width': 1 });
  if (o.predict !== false) {
    const tp = Math.min(upTo, 120);
    el('line', { x1: X(0), y1: Y(0), x2: X(tp), y2: Y((predicted * tp) / 120), stroke: ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' });
    if (upTo >= 120) el('text', { x: X(120) + 8, y: Y(predicted) + 4, fill: ink, 'font-size': 12, 'font-family': 'Roboto Mono, monospace' }, `Predicted ${predicted} °C`);
  }
  const e = teams.Echo;
  // Prediction is for 120 s: mark Echo's measured rise at that moment too.
  if (o.predict !== false && upTo >= 120 && e[120] != null) {
    el('line', { x1: X(120), x2: X(120), y1: Y(y0), y2: Y(predicted), stroke: rule, 'stroke-width': 1 });
  }
  if (o.others) {
    el('line', { x1: w - pad.r + 10, x2: w - pad.r + 26, y1: pad.t + 30, y2: pad.t + 30, stroke: steel, 'stroke-opacity': .6 });
    el('text', { x: w - pad.r + 32, y: pad.t + 34, fill: steel, 'font-size': 11, 'font-family': 'Roboto Mono, monospace' }, 'Other teams');
  }
  // Heat palette: Echo's line is coloured by its own value (cool low, hot high).
  let line = acc;
  if (o.grad) {
    const defs = el('defs', {}); const g = document.createElementNS(NS, 'linearGradient');
    g.setAttribute('id', 'echoHeat'); g.setAttribute('gradientUnits', 'userSpaceOnUse'); g.setAttribute('x1', '0'); g.setAttribute('x2', '0'); g.setAttribute('y1', String(Y(0))); g.setAttribute('y2', String(Y(0.75)));
    [...o.grad].reverse().forEach((c, k, a) => { const st = document.createElementNS(NS, 'stop'); st.setAttribute('offset', String(k / (a.length - 1))); st.setAttribute('stop-color', c); g.appendChild(st); });
    defs.appendChild(g); line = 'url(#echoHeat)';
  }
  el('path', { d: path(e), fill: 'none', stroke: line, 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
  if (o.predict !== false && upTo >= 120 && upTo < 200 + 1 && e[120] != null && Math.round(upTo) !== 120) {
    el('circle', { cx: X(120), cy: Y(e[120]!), r: 3.5, fill: acc });
    el('text', { x: X(120) + 8, y: Y(e[120]!) - 22, fill: acc, 'font-size': 12, 'font-family': 'Roboto Mono, monospace' }, `${e[120]!.toFixed(2)} °C at 120 s`);
  }
  const i = Math.min(T.length - 1, Math.max(0, Math.round(upTo)));
  if (e[i] != null) {
    el('circle', { cx: X(T[i]), cy: Y(e[i]!), r: 4, fill: o.grad ? o.grad[0] : acc, stroke: o.grad ? ink : 'none', 'stroke-width': 1 });
    el('text', { x: X(T[i]) + 8, y: Y(e[i]!) - 8, fill: o.grad ? ink : acc, 'font-size': 12, 'font-family': 'Roboto Mono, monospace' }, `Echo ${e[i]!.toFixed(2)} °C`);
  }
  el('text', { x: 0, y: 12, fill: steel, 'font-size': 11, 'font-family': 'Roboto Mono, monospace' }, 'ΔT (°C)');
}
export const echoAt = (t: number) => teams.Echo[Math.min(200, Math.max(0, Math.round(t)))] ?? 0;
