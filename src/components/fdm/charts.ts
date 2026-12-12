// @ts-nocheck
// Charts and bar rows for the FDM Testing page.
// Tensile strengths are the values labelled on the team's stress-strain plot (nominal area).
// Torsion curves are the twelve raw Instron MT2-E1 logs (angle, torque), trimmed just after
// failure and thinned for the page (src/data/fdm-torsion.json). Speeds are measured from the logs.
import T from '../../data/fdm-torsion.json';

export function initFdm() {
  const uts = [[15, 2.24], [30, 2.49], [50, 2.83], [75, 3.42], [90, 4.26]];
  document.getElementById('uts')!.innerHTML =
    `<div class="row hd"><span>Infill</span><span></span><span>UTS</span></div>` +
    uts.map(([p, v]) => `<div class="row"><span>${p}%</span><span class="bar"><i class="melt" style="width:${(v / 4.26) * 100}%"></i></span><span class="v">${v.toFixed(2)} ksi</span></div>`).join('');

  const pats = [['square', 'Cross-hatch'], ['hex', 'Honeycomb'], ['spiral', 'Spiral'], ['lightning', 'Lightning']];
  const spd = [
    ['fast', '~6 rpm', 'stroke="#fa6831" stroke-width="2.2"'],
    ['mid', '~3 rpm', 'stroke="#111" stroke-width="1.6"'],
    ['slow', '0.5 rpm', 'stroke="#111" stroke-width="1.4" stroke-dasharray="1.5 3.5"'],
  ];
  const F = 'font-family="Roboto Mono" font-size="12"';
  const XM = 80, YM = 6;

  function draw(s) {
    const W = s.clientWidth, H = s.clientHeight; if (!W) return;
    const narrow = W < 340;
    const m = { l: 44, r: 10, t: 10, b: 40 };
    const X = (a) => m.l + (a / XM) * (W - m.l - m.r), Y = (t) => H - m.b - (t / YM) * (H - m.t - m.b);
    let g = `<rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="#fff" stroke="#111"/>`;
    for (let a = 10; a < XM; a += 10) g += `<line x1="${X(a)}" x2="${X(a)}" y1="${m.t}" y2="${H - m.b}" stroke="#f3e2dd" stroke-dasharray="2 3"/>`;
    for (let t = 1; t < YM; t++) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="#f3e2dd" stroke-dasharray="2 3"/>`;
    for (let a = 0; a <= XM; a += narrow ? 40 : 20) g += `<text x="${X(a)}" y="${H - m.b + 16}" text-anchor="middle" ${F} fill="#111">${a}</text>`;
    for (let t = 0; t <= YM; t += 2) g += `<text x="${m.l - 6}" y="${Y(t) + 4}" text-anchor="end" ${F} fill="#111">${t}</text>`;
    const d = T[s.dataset.k];
    for (const [k, , st] of [...spd].reverse()) {
      const pts = d[k]; if (!pts) continue;
      g += `<polyline fill="none" stroke-linejoin="round" ${st} points="${pts.map(([a, t]) => X(Math.min(a, XM)).toFixed(1) + ',' + Y(Math.max(t, 0)).toFixed(1)).join(' ')}"/>`;
    }
    g += `<text x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle" ${F} fill="#111">Twist angle (deg)</text>`;
    g += `<text transform="translate(12 ${(H - m.b) / 2}) rotate(-90)" text-anchor="middle" ${F} fill="#111">Torque (N·m)</text>`;
    s.innerHTML = g;
  }
  const ro = new ResizeObserver((es) => es.forEach((e) => draw(e.target)));
  document.querySelectorAll('.fd .tq svg').forEach((s) => ro.observe(s));

  const pk = (k, sp) => Math.max(...T[k][sp].map((p) => p[1]));
  const top = Math.max(...pats.flatMap(([k]) => spd.map(([sp]) => pk(k, sp))));
  document.getElementById('peak')!.innerHTML = pats.map(([k, n]) => `<tr><td>${n}</td>${spd.map(([sp]) => { const v = pk(k, sp); return `<td${v === top ? ' class="hi"' : ''}>${v.toFixed(2)}</td>`; }).join('')}</tr>`).join('');
}
