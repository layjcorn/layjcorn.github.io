// 3D scroll-through orbit: NASA models in a three.js scene. The satellite rides
// the RK4 path from orbit-sim.json; Earth turns by its real sidereal rate over t.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { data } from './plot';

const K = 1 / 1000; // scene units = 1000 km
const RE = 6378 * K;
const SIDEREAL = 86164; // s per Earth turn

export type Scene3D = { set: (p: number) => void; screen: (i: number) => { x: number; y: number } | null; resize: () => void; setAccent: (c: string) => void; setStars: (on: boolean) => void };

export function makeScene(host: HTMLElement, opts: { earth?: string; sat: string; satSize?: number; models?: Record<string, string>; stars?: string; shift?: number; dark?: boolean }): Scene3D {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 500);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb0b4bb, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(30, 20, 25); scene.add(sun);

  // Orbit plane is x-y in the data; show it in three's x-z plane.
  const P = data.path.x.map((x, i) => new THREE.Vector3(x * K, 0, -data.path.y[i] * K));
  const geo = (pts: THREE.Vector3[]) => new THREE.BufferGeometry().setFromPoints(pts);
  const ghost = new THREE.Line(geo(P), new THREE.LineDashedMaterial({ color: opts.dark ? 0x8f98a8 : 0x9aa0a6, dashSize: 0.25, gapSize: 0.25 }));
  ghost.computeLineDistances(); scene.add(ghost);
  // Flown path: a thin tube so it reads at any screen size, revealed by draw range.
  const SEG = P.length - 1, RAD = 6;
  const trailGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), SEG, 0.07, RAD, false);
  // The tube is built at equal arc length but the path points are equal in time,
  // so convert each time index to its share of the arc before cutting the tube.
  const cum = [0]; for (let k = 1; k < P.length; k++) cum.push(cum[k - 1] + P[k].distanceTo(P[k - 1]));
  const arc = (k: number) => cum[k] / cum[cum.length - 1];
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#fc035d';
  const trail = new THREE.Mesh(trailGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(accent) }));
  scene.add(trail);

  // Sky: a real NASA star map on the inside of a big sphere, turning slowly.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 64, 32), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: 0x9a9a9a }));
  if (opts.stars) new THREE.TextureLoader().load(opts.stars, (t) => { t.colorSpace = THREE.SRGBColorSpace; (sky.material as THREE.MeshBasicMaterial).map = t; (sky.material as THREE.MeshBasicMaterial).needsUpdate = true; scene.add(sky); });
  sky.rotation.z = 0.5;
  const earth = new THREE.Group(); scene.add(earth);
  const sat = new THREE.Group(); scene.add(sat);
  const loader = new GLTFLoader();
  const url = (u: string) => opts.models?.[u] ?? u;
  const fit = (obj: THREE.Object3D, size: number) => {
    const b = new THREE.Box3().setFromObject(obj), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    obj.position.sub(c); const g = new THREE.Group(); g.add(obj); g.scale.setScalar(size / Math.max(s.x, s.y, s.z)); return g;
  };
  if (opts.earth) loader.load(url(opts.earth), (g) => earth.add(fit(g.scene, 2 * RE)));
  else {
    // No Earth model yet: mark its true size with a ring only.
    const ring = new THREE.Line(geo(Array.from({ length: 129 }, (_, k) => new THREE.Vector3(Math.cos(k / 64 * Math.PI) * RE, 0, Math.sin(k / 64 * Math.PI) * RE))), new THREE.LineDashedMaterial({ color: 0x111111, dashSize: 0.18, gapSize: 0.14 }));
    ring.computeLineDistances(); earth.add(ring);
  }
  loader.load(url(opts.sat), (g) => sat.add(fit(g.scene, opts.satSize ?? 1.6)));

  let W = 1, H = 1, idx = 0, earthT = 0;
  const resize = () => { W = host.clientWidth; H = host.clientHeight; renderer.setSize(W, H, false); cam.aspect = W / H; if (opts.shift) cam.setViewOffset(W, H, -W * opts.shift, 0, W, H); cam.updateProjectionMatrix(); draw(); };
  const draw = () => renderer.render(scene, cam);
  const set = (p: number) => {
    idx = Math.round(Math.min(1, Math.max(0, p)) * (P.length - 1));
    trailGeo.setDrawRange(0, Math.round(arc(idx) * SEG) * RAD * 6);
    sat.position.copy(P[idx]);
    const nxt = P[Math.min(P.length - 1, idx + 1)], prv = P[Math.max(0, idx - 1)];
    sat.rotation.y = Math.atan2(-(nxt.z - prv.z), nxt.x - prv.x);
    
    earthT = (data.rk1000.t[idx] / SIDEREAL) * Math.PI * 2;
    // Camera drifts a little around the orbit as you scroll.
    const az = -0.5 + p * 0.9, el = 0.62 - p * 0.12, d = 52;
    cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
    cam.lookAt(-1.2, 0, 0);
    draw();
  };
  const screen = (i: number) => {
    const v = P[i].clone().project(cam); if (v.z > 1) return null;
    return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H };
  };
  new ResizeObserver(resize).observe(host);
  resize(); set(0);
  // Continuous loop: the sky drifts and late-loading models appear.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = (now: number) => {
    // Earth: real sidereal turn for the scrolled time, plus a slow idle spin.
    earth.rotation.y = earthT + (still ? 0 : now / 1000 * 0.06);
    if (!still) sky.rotation.y = now / 1000 * 0.012; sat.rotation.z = now / 1000 * 0.25; draw(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  const setAccent = (c: string) => (trail.material as THREE.MeshBasicMaterial).color.set(c);
  const setStars = (on: boolean) => { sky.visible = on; };
  return { set, screen, resize, setAccent, setStars };
}
