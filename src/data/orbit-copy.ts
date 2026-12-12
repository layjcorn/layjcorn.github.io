// Orbital sim mock-ups: every sentence below is quoted verbatim from the team's
// final report (April 29, 2025). Draft selection; needs Richard's OK before shipping.
export const problem = 'We will be numerically solving a special case of the two-body Kepler problem wherein a satellite is moving with respect to a central body given an initial radius, mass(es), and initial velocity for a possible bounded orbit (circular or elliptical).';
export const assumptions = [
  'The central body is significantly more massive than the satellite.',
  'No other forces are acting on the bodies — e.g., no drag or solar radiation.',
  'The orbit is planar, i.e., can be analyzed in two dimensions.',
  'The phase offset is zero.',
  'The orbit is elliptical and does not follow a parabolic or hyperbolic path, i.e., does not diverge.',
];
export const model = { eq: 'r̈ = −μ r / |r|³', mu: 'μ = G(mE + mbody) ≈ 398600 km³/s²', r0: 'r₀ = (−5312.7, 9201.9, 0) km', v0: 'v₀ = (−5.7533, −1.3287, 0) km/s', t: 't: [0, 9841] s' };
export type M = { id: string; title: string; fig: string; eq: string; tex: string; text: string[]; cap: string; code: string };
export const methods: M[] = [
  { id: 'rk4', title: 'Runge-Kutta', fig: 'rk4', eq: 'q = [x, y, z, ẋ, ẏ, ż],  q̇₄ = −μ q₁ / |q₁…₃|³', tex: String.raw`q = [x,\ y,\ z,\ \dot x,\ \dot y,\ \dot z], \qquad \dot q_4 = -\frac{\mu\, q_1}{\lvert q_{1\ldots3}\rvert^{3}}`,
    text: ['When evaluated over the time span approximately equal to the orbital period, Runge-Kutta accurately predicts the full orbital radial position over time.',
      'Increasing the vector size used in the Runge-Kutta method smoothens the radial position’s graph as more intermediate points are used in temporally integrating over the time span; however, this increases runtime.'],
    cap: 'Radius vs. time, RK4 with 10, 100 and 1000 steps',
    code: `for i in 1:n
    k₁ = h*ivp.f( u[i],      ivp.p, t[i]     )
    k₂ = h*ivp.f( u[i]+k₁/2, ivp.p, t[i]+h/2 )
    k₃ = h*ivp.f( u[i]+k₂/2, ivp.p, t[i]+h/2 )
    k₄ = h*ivp.f( u[i]+k₃,   ivp.p, t[i]+h   )
    u[i+1] = u[i] + (k₁ + 2(k₂+k₃) + k₄)/6
end` },
  { id: 'newton', title: 'Newton’s method', fig: 'kepler', eq: 'M = E − e sin E,   θ = 2 tan⁻¹( √((1+e)/(1−e)) tan(E/2) )', tex: String.raw`M = E - e\sin E, \qquad \theta = 2\tan^{-1}\!\left(\sqrt{\frac{1+e}{1-e}}\,\tan\frac{E}{2}\right)`,
    text: ['Given a specific amount of time since perigee (smallest radius value), find the corresponding eccentric anomaly or the angle swept out by the orbit from perigee.',
      'We will then use Newton’s method to find the eccentric anomaly (E), which is an intermediate value to find true anomaly (θ) but is related to M with a transcendental equation, requiring root finding.'],
    cap: 'True anomaly vs. time, from Newton’s method on Kepler’s equation',
    code: `while (abs(Δx) > xtol) && (abs(y) > ftol)
    dydx = dfdx(x[k])
    Δx = -y/dydx            # Newton step
    push!(x,x[k]+Δx)        # append new estimate
    k += 1
    y = f(x[k])
end` },
  { id: 'spline', title: 'Cubic spline', fig: 'spline', eq: 'Sₖ(t) = aₖ + bₖ(t−tₖ) + cₖ(t−tₖ)² + dₖ(t−tₖ)³', tex: String.raw`S_k(t) = a_k + b_k(t-t_k) + c_k(t-t_k)^2 + d_k(t-t_k)^3`,
    text: ['A cubic spline proved to be an incredibly effective method for interpolating the value of radius.',
      'The n⁻⁴ error trend is consistent with the expected cubic spline error, as there is greater convergence with more points.'],
    cap: 'Cubic spline through 8 points vs. the RK4 orbit',
    code: `# Not-a-knot conditions:
nakL = [ zeros(1,3*n) [1 -1 zeros(1,n-2)] ]
nakR = [ zeros(1,3*n) [zeros(1,n-2) 1 -1] ]

A = [ AL; AR; A1; A2; nakL; nakR ]
v = [ vL; vR; v1; v2; 0; 0 ]
z = A\\v` },
  { id: 'ls', title: 'Least squares', fig: 'ls', eq: 'r(t) = c₁t + c₂', tex: String.raw`r(t) = c_1 t + c_2`,
    text: ['Regardless of the step size, least-squares provides a relatively accurate approximation for a linear stretch of an orbit; however, as it is a linear fit, it poorly captures the orbital curvature.'],
    cap: 'Linear least-squares fit over 5,000 to 7,000 s vs. the full orbit',
    code: `function least_squares(t, r, order=3)
    A = [t.^n for n in order:-1:0]
    A = hcat(A...)
    coeffs = A \\ r
    return t -> sum(coeffs[i]*t.^(order+1-i) for i in 1:order+1)
end` },
];
export const splineErr = [[8, '116'], [9, '35'], [15, '9.2'], [25, '0.70']];
