/* Orbit benchmark math: two-body RK4 propagation, natural cubic spline,
   and least-squares polynomial reconstruction from sparse samples.
   Initial state and time span match the Julia coursework model. */
(function (root) {
    const MU = 398600;                      // km^3/s^2, Earth
    const Q0 = [-5312.7, 9201.9, 0, -5.7533, -1.3287, 0];
    const T_END = 9841;                     // s, about one orbital period

    function f(q) {
        const r3 = Math.pow(Math.hypot(q[0], q[1], q[2]), 3);
        return [q[3], q[4], q[5], -MU * q[0] / r3, -MU * q[1] / r3, -MU * q[2] / r3];
    }
    const add = (a, b, s) => a.map((v, i) => v + s * b[i]);

    function rk4(q0, t0, t1, n) {
        const h = (t1 - t0) / n, t = [t0], u = [q0.slice()];
        for (let i = 0; i < n; i++) {
            const q = u[i];
            const k1 = f(q), k2 = f(add(q, k1, h / 2)), k3 = f(add(q, k2, h / 2)), k4 = f(add(q, k3, h));
            u.push(q.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])));
            t.push(t0 + (i + 1) * h);
        }
        return { t, u };
    }

    // Natural cubic spline through (xs, ys); returns evaluator.
    function spline(xs, ys) {
        const n = xs.length - 1, h = [], al = [0], l = [1], mu = [0], z = [0], c = new Array(n + 1).fill(0), b = [], d = [];
        for (let i = 0; i < n; i++) h.push(xs[i + 1] - xs[i]);
        for (let i = 1; i < n; i++) al.push(3 / h[i] * (ys[i + 1] - ys[i]) - 3 / h[i - 1] * (ys[i] - ys[i - 1]));
        for (let i = 1; i < n; i++) {
            l.push(2 * (xs[i + 1] - xs[i - 1]) - h[i - 1] * mu[i - 1]);
            mu.push(h[i] / l[i]);
            z.push((al[i] - h[i - 1] * z[i - 1]) / l[i]);
        }
        for (let j = n - 1; j >= 0; j--) {
            c[j] = z[j] - mu[j] * c[j + 1];
            b[j] = (ys[j + 1] - ys[j]) / h[j] - h[j] * (c[j + 1] + 2 * c[j]) / 3;
            d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
        }
        return x => {
            let j = Math.min(n - 1, Math.max(0, xs.findIndex((v, i) => i < n && x >= v && x <= xs[i + 1])));
            const dx = x - xs[j];
            return ys[j] + b[j] * dx + c[j] * dx * dx + d[j] * dx * dx * dx;
        };
    }

    // Least-squares polynomial of degree deg (normal equations on scaled t).
    function lsq(xs, ys, deg) {
        const s = xs[xs.length - 1] || 1, m = deg + 1;
        const A = Array.from({ length: m }, () => new Array(m + 1).fill(0));
        xs.forEach((x, k) => {
            const p = []; for (let i = 0; i < m; i++) p.push(Math.pow(x / s, i));
            for (let i = 0; i < m; i++) { for (let j = 0; j < m; j++) A[i][j] += p[i] * p[j]; A[i][m] += p[i] * ys[k]; }
        });
        for (let i = 0; i < m; i++) {           // Gaussian elimination with pivoting
            let piv = i; for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[piv][i])) piv = r;
            [A[i], A[piv]] = [A[piv], A[i]];
            for (let r = 0; r < m; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let c = i; c <= m; c++) A[r][c] -= k * A[i][c]; }
        }
        const co = A.map((row, i) => row[m] / row[i]);
        return x => co.reduce((acc, c, i) => acc + c * Math.pow(x / s, i), 0);
    }

    // Run the benchmark for a given share of telemetry kept (0.1 to 1).
    // 100% = 101 evenly spaced observation nodes over one orbit.
    function benchmark(keep, fine) {
        fine = fine || 1000;
        const truth = rk4(Q0, 0, T_END, fine);
        const nodes = Math.max(2, Math.round(100 * keep));       // intervals
        const obs = rk4(Q0, 0, T_END, 2000);                      // dense reference to sample from
        const ts = [], xs = [], ys = [];
        for (let i = 0; i <= nodes; i++) {
            const k = Math.round(i * 2000 / nodes);
            ts.push(obs.t[k]); xs.push(obs.u[k][0]); ys.push(obs.u[k][1]);
        }
        const sx = spline(ts, xs), sy = spline(ts, ys);
        const deg = Math.min(7, nodes);
        const lx = lsq(ts, xs, deg), ly = lsq(ts, ys, deg);
        const coarse = rk4(Q0, 0, T_END, nodes);                  // one RK4 step per observation gap
        const cx = spline(coarse.t, coarse.u.map(q => q[0])), cy = spline(coarse.t, coarse.u.map(q => q[1]));
        const out = { truth: [], spline: [], lsq: [], rk4: [], nodes: ts.map((t, i) => [xs[i], ys[i]]), err: {} };
        let e = { spline: 0, lsq: 0, rk4: 0 };
        truth.t.forEach((t, i) => {
            const tx = truth.u[i][0], ty = truth.u[i][1];
            out.truth.push([tx, ty]);
            const S = [sx(t), sy(t)], L = [lx(t), ly(t)], R = [cx(t), cy(t)];
            out.spline.push(S); out.lsq.push(L); out.rk4.push(R);
            e.spline += (S[0] - tx) ** 2 + (S[1] - ty) ** 2;
            e.lsq += (L[0] - tx) ** 2 + (L[1] - ty) ** 2;
            e.rk4 += (R[0] - tx) ** 2 + (R[1] - ty) ** 2;
        });
        for (const k in e) out.err[k] = Math.sqrt(e[k] / truth.t.length);
        out.coarseNodes = coarse.u.map(q => [q[0], q[1]]);
        out.nodesCount = nodes + 1;
        return out;
    }

    root.OrbitMath = { MU, Q0, T_END, rk4, spline, lsq, benchmark };
})(typeof window !== 'undefined' ? window : globalThis);
