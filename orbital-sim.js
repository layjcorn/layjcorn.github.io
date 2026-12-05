/* Orbital sim page: hero drawing + live sparse-telemetry benchmark */
(() => {
    const M = window.OrbitMath;
    if (!M) return;
    const NS = 'http://www.w3.org/2000/svg';
    const R_EARTH = 6378;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Hero: reference orbit, sample fixes, moving craft ---------- */
    const ref = M.rk4(M.Q0, 0, M.T_END, 600);
    const pts = ref.u.map(q => [q[0], -q[1]]);          // flip y for screen space
    const hero = document.getElementById('hero-orbit');
    if (hero) {
        const d = 'M' + pts.map(p => p[0].toFixed(0) + ' ' + p[1].toFixed(0)).join('L') + 'Z';
        hero.innerHTML =
            `<circle class="earth" cx="0" cy="0" r="${R_EARTH}"/>` +
            `<path class="path" d="${d}"/>` +
            pts.filter((_, i) => i % 30 === 0).map(p => `<circle class="fix" cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="160"/>`).join('') +
            `<circle class="craft" id="craft" r="340" cx="${pts[0][0]}" cy="${pts[0][1]}"/>`;
        const craft = document.getElementById('craft');
        if (!reduceMotion && window.Motion) {
            // Time-accurate motion: the craft speeds up through periapsis.
            const p = { i: 0 };
            window.Motion.animate(p, { i: pts.length - 1 }, {
                duration: 14, repeat: Infinity, ease: 'linear',
                onUpdate: () => {
                    const k = Math.floor(p.i), q = pts[k];
                    craft.setAttribute('cx', q[0]); craft.setAttribute('cy', q[1]);
                }
            });
        }
    }

    // Eccentricity from the initial state (shown in the stat strip)
    {
        const [x, y, , vx, vy] = M.Q0, r = Math.hypot(x, y), v2 = vx * vx + vy * vy;
        const a = 1 / (2 / r - v2 / M.MU), h = x * vy - y * vx, e = Math.sqrt(1 - (h * h) / (M.MU * a));
        const el = document.getElementById('stat-ecc');
        if (el) el.textContent = e.toFixed(2);
    }

    /* ---------- Benchmark ---------- */
    const svg = document.getElementById('plot');
    const keep = document.getElementById('keep');
    if (!svg || !keep) return;
    const rows = [...document.querySelectorAll('.err-row')];
    const shown = { spline: true, rk4: true, lsq: true };
    const cache = {};
    let data;

    const fmt = v => v < 10 ? v.toFixed(1) + ' km' : Math.round(v).toLocaleString() + ' km';

    function compute() {
        const k = +keep.value;
        data = cache[k] || (cache[k] = M.benchmark(k / 100, 600));
        document.getElementById('keep-val').textContent = k + '%';
        document.getElementById('node-count').textContent = data.nodesCount;
        const max = Math.max(...Object.values(data.err));
        // Log scale so 0.2 km and 300 km are both visible
        const lg = v => Math.max(0.04, Math.log10(1 + v) / Math.log10(1 + Math.max(max, 400)));
        rows.forEach(r => {
            const v = data.err[r.dataset.m];
            r.querySelector('.err-val').textContent = fmt(v);
            r.querySelector('.err-bar b').style.width = (lg(v) * 100).toFixed(1) + '%';
        });
        draw();
    }

    function draw() {
        if (!data) return;
        const W = svg.clientWidth, H = svg.clientHeight, pad = 28;
        const all = data.truth.concat(data.lsq);
        let x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0]));
        let y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1]));
        x0 = Math.min(x0, -R_EARTH); x1 = Math.max(x1, R_EARTH); y0 = Math.min(y0, -R_EARTH); y1 = Math.max(y1, R_EARTH);
        const s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad - 20) / (y1 - y0));
        const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - 20 + (y1 - y0) * s) / 2 + y0 * s;
        const X = x => (ox + x * s).toFixed(1), Y = y => (oy - y * s).toFixed(1);
        const path = arr => 'M' + arr.map(p => X(p[0]) + ' ' + Y(p[1])).join('L');

        let g = '';
        const step = 5000;
        for (let v = Math.ceil(x0 / step) * step; v <= x1; v += step) g += `<line class="grid" x1="${X(v)}" x2="${X(v)}" y1="${pad / 2}" y2="${H - 20}"/>`;
        for (let v = Math.ceil(y0 / step) * step; v <= y1; v += step) g += `<line class="grid" y1="${Y(v)}" y2="${Y(v)}" x1="0" x2="${W}"/>`;
        g += `<circle class="earth" cx="${X(0)}" cy="${Y(0)}" r="${(R_EARTH * s).toFixed(1)}"/>`;
        g += `<text x="${X(0)}" y="${Y(0)}" text-anchor="middle" dy="4">Earth</text>`;
        g += `<path class="truth" d="${path(data.truth)}"/>`;
        ['lsq', 'rk4', 'spline'].forEach(m => { if (shown[m]) g += `<path class="m m-${m}" d="${path(data[m])}"/>`; });
        g += data.nodes.map(p => `<circle class="fix" cx="${X(p[0])}" cy="${Y(p[1])}" r="2.5"/>`).join('');
        g += `<text x="${pad / 2}" y="${H - 6}">${W < 520 ? 'dashed: reference · dots: fixes' : 'dashed: reference orbit · dots: kept fixes · grid 5,000 km'}</text>`;
        svg.innerHTML = g;
    }

    keep.addEventListener('input', compute);
    rows.forEach(r => r.addEventListener('click', () => {
        const m = r.dataset.m;
        shown[m] = !shown[m];
        r.setAttribute('aria-pressed', String(shown[m]));
        draw();
    }));
    const plotObserver = new ResizeObserver(draw);
    plotObserver.observe(svg);
    compute();
})();
