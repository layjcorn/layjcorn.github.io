// Team Echo cup (Richard's Blender model) in a three.js scene.
// state(): turn, section cut (clipping plane + true section caps hatched like a drawing),
// exploded view (lid up, steel cup up) and per-part focus (others ghosted).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { buildSection, type Section } from './section';

export type PartKey = 'shell' | 'lid' | 'steel' | 'plugs';
export type CupState = { turn?: number; tilt?: number; cut?: number; explode?: number; focus?: PartKey | null; zoom?: number };
export type CupScene = { set: (s: CupState) => void; resize: () => void; setAccent: (c: string) => void; anchor: (k: PartKey) => { x: number; y: number } | null; ready: Promise<void> };

const keyOf = (name: string): PartKey | null =>
  /cap/i.test(name) ? 'lid' : /outershell/i.test(name) ? 'shell' : /innermetal/i.test(name) ? 'steel' : /plug/i.test(name) ? 'plugs' : null;

export function makeCup(host: HTMLElement, opts: { src: string; dark?: boolean; shift?: number; models?: Record<string, string>; drawing?: boolean }): CupScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled = true;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
  scene.add(new THREE.HemisphereLight(0xffffff, opts.dark ? 0x30343c : 0xb7bcc4, opts.dark ? 1.6 : 2.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(2, 3, 2.5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, opts.dark ? 1.4 : 0.6); rim.position.set(-3, 1, -2); scene.add(rim);

  // Cut plane faces the camera side; constant slides it from outside the cup (no cut) to the axis.
  // Cut plane lives in the model's own frame (through its axis), so it turns with the cup.
  const local = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1);
  const accent = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#fc035d');
  const capMats: THREE.MeshBasicMaterial[] = [];
  const edgeMats: { m: THREE.LineBasicMaterial; k: PartKey }[] = [];
  const sections: Partial<Record<PartKey, Section>> = {};
  let center: { g: THREE.BufferGeometry; ys: number[] } | null = null;
  let clObj: THREE.Object3D | null = null;

  const outlines: THREE.ShaderMaterial[] = [];
  const outlineMat = () => {
    const m = new THREE.ShaderMaterial({
      uniforms: { px: { value: 0.75 }, res: { value: new THREE.Vector2(1, 1) } },
      vertexShader: `#include <common>
        #include <clipping_planes_pars_vertex>
        uniform float px; uniform vec2 res;
        void main() {
          #include <begin_vertex>
          #include <project_vertex>
          vec4 cn = projectionMatrix * vec4(normalize(normalMatrix * normal), 0.0);
          gl_Position.xy += normalize(cn.xy + 1e-6) * px * 2.0 / res * gl_Position.w;
          #include <clipping_planes_vertex>
        }`,
      fragmentShader: `#include <clipping_planes_pars_fragment>
        void main() {
          #include <clipping_planes_fragment>
          gl_FragColor = vec4(0.067, 0.067, 0.067, 1.0);
        }`,
      side: THREE.BackSide, clipping: true, clippingPlanes: [plane],
    });
    outlines.push(m); return m;
  };
  const root = new THREE.Group(); scene.add(root);
  const parts: Record<PartKey, THREE.Object3D[]> = { shell: [], lid: [], steel: [], plugs: [] };
  const base = new Map<THREE.Object3D, THREE.Vector3>();
  const mats: { m: THREE.MeshStandardMaterial; k: PartKey }[] = [];
  let H = 0.18;

  const ready = new Promise<void>((res) => {
    new GLTFLoader().load(opts.models?.[opts.src] ?? opts.src, (g) => {
      const model = g.scene;
      const box = new THREE.Box3().setFromObject(model), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
      model.position.sub(c); H = s.y;
      root.add(model);
      const meshes: THREE.Object3D[] = []; model.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o); });
      meshes.forEach((o) => {
        let k: PartKey | null = null; for (let p: THREE.Object3D | null = o; p && !k; p = p.parent) k = keyOf(p.name);
        if (!k) return;
        const mesh = o as THREE.Mesh;
        const src = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.MeshStandardMaterial[];
        const fresh = src.map((m) => { const n = m.clone(); n.clippingPlanes = [plane]; n.side = THREE.FrontSide; n.transparent = true; mats.push({ m: n, k: k! }); return n; });
        mesh.material = Array.isArray(mesh.material) ? fresh : fresh[0];
        if (opts.drawing) {
          // Drawing style: flat white faces (no shading) and a black outline hull for silhouettes.
          const flat = new THREE.MeshBasicMaterial({ color: 0xffffff, clippingPlanes: [plane], polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
          mesh.material = flat;
          const hull = new THREE.Mesh(mesh.geometry, outlineMat()); hull.userData.helper = true; mesh.add(hull);
        }
        // Drawing linework: feature edges in black, cut with the part.
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, opts.drawing ? 28 : 35), new THREE.LineBasicMaterial({ color: 0x111111, clippingPlanes: [plane], transparent: true }));
        edgeMats.push({ m: edges.material as THREE.LineBasicMaterial, k: k! }); mesh.add(edges);
        // Steel cup shows its brushed side even without a texture.
        if (k === 'steel') fresh.forEach((m) => { m.metalness = 0.9; m.roughness = 0.35; m.color.set(0xb9bec4); });
        // On white pages the white lid would vanish into the page: tone it a shade down.
        if (k === 'lid' && !opts.dark) fresh.forEach((m) => m.color.multiplyScalar(0.85));
        const top = mesh.parent && keyOf(mesh.parent.name) ? mesh.parent : mesh;
        if (!parts[k].includes(top)) { parts[k].push(top); base.set(top, top.position.clone()); }
      });
      // Section caps, built once in the cup's own frame at rest; they ride with their part when it lifts.
      root.rotation.set(0, 0, 0); root.updateMatrixWorld(true);
      const style: Record<PartKey, { angle: number; pitch: number }> = {
        shell: { angle: 45, pitch: 0.0018 }, steel: { angle: -45, pitch: 0.0011 }, lid: { angle: 45, pitch: 0.0022 }, plugs: { angle: -45, pitch: 0.0014 },
      };
      (Object.keys(parts) as PartKey[]).forEach((k) => {
        const ms: THREE.Mesh[] = []; parts[k].forEach((o) => o.traverse((x) => { if ((x as THREE.Mesh).isMesh && !(x as any).isLineSegments && !x.userData.helper) ms.push(x as THREE.Mesh); }));
        if (!ms.length) return;
        const sec = buildSection(ms, root, { ...style[k], outline: k === 'steel' ? 0.9 : 1.2 });
        root.add(sec.group); sections[k] = sec;
      });
      if (opts.drawing) {
        // Centerline: dash-dot chain line on the cup's axis, as on a section drawing.
        const top = H * 0.62 + H * 0.38, bot = -H * 0.6, pts: number[] = [];
        for (let y = bot; y < top; y += 0.018) { pts.push(0, y, 6e-5, 0, Math.min(y + 0.012, top), 6e-5); if (y + 0.015 < top) pts.push(0, y + 0.0145, 6e-5, 0, y + 0.0155, 6e-5); }
        const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const cl = new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: 0x111111 })); cl.renderOrder = 4; clObj = cl;
        center = { g: cg, ys: pts.filter((_, i) => i % 3 === 1) };
      }
      const env = new THREE.PMREMGenerator(renderer);
      scene.environment = env.fromScene(new (class extends THREE.Scene { constructor() { super(); this.background = new THREE.Color(opts.dark ? 0x3a3f48 : 0xe9ecef); const l = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff })); l.position.set(0, 2, 0); l.scale.set(6, .1, 6); this.add(l); } })(), 0.04).texture;
      // Fitting envelope: the cup at rest and fully pulled apart, so the camera never has to move in.
      const env0 = new THREE.Box3().setFromObject(root);
      st.explode = 1; place(); root.updateMatrixWorld(true);
      const env1 = new THREE.Box3().setFromObject(root);
      st.explode = 0; place();
      if (clObj) root.add(clObj); // centerline joins after fitting so it never counts toward the cup's size
      fitRest.copy(env0); fitBox.copy(env0).union(env1); c0.copy(env0.getCenter(new THREE.Vector3())); c1.copy(env1.getCenter(new THREE.Vector3()));
      resize(); res();
    });
  });

  const fitRest = new THREE.Box3(), fitBox = new THREE.Box3(), c0 = new THREE.Vector3(), c1 = new THREE.Vector3();
  let W = 1, Hh = 1, st: Required<CupState> = { turn: 0, tilt: 0.18, cut: 0, explode: 0, focus: null, zoom: 1 };
  const resize = () => {
    W = host.clientWidth; Hh = host.clientHeight; renderer.setSize(W, Hh, false); cam.aspect = W / Hh;
    if (opts.shift) cam.setViewOffset(W, Hh, -W * opts.shift, 0, W, Hh); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    Object.values(sections).forEach((sec) => sec!.lines.forEach((m) => m.resolution.set(W, Hh)));
    outlines.forEach((m) => m.uniforms.res.value.set(W, Hh));
    draw();
  };
  function place() {
    // Explode: lid lifts, steel cup rises out of the shell, plugs push out along their own direction.
    const e = st.explode;
    parts.lid.forEach((o) => o.position.copy(base.get(o)!).add(new THREE.Vector3(0, e * H * 0.38, 0)));
    parts.steel.forEach((o) => o.position.copy(base.get(o)!).add(new THREE.Vector3(0, e * H * 0.22, 0)));
    parts.plugs.forEach((o) => { const b = base.get(o)!; const d = new THREE.Vector3(b.x, 0, b.z); if (d.lengthSq() < 1e-8) d.set(1, 0, 0); d.normalize(); o.position.copy(b).addScaledVector(d, 0); });
  }
  function draw() {
    root.rotation.set(0, st.turn, 0);
    place();
    root.updateMatrixWorld(true);
    // cut = 1: exact half section through the axis; below 1 the plane sits outside the cup.
    local.constant = (1 - st.cut) * 0.3;
    plane.copy(local).applyMatrix4(root.matrixWorld);
    mats.forEach(({ m, k }) => { const a = st.focus && st.focus !== k ? 0.12 : 1; m.opacity = a; m.depthWrite = a > 0.5; });
    (Object.keys(sections) as PartKey[]).forEach((k) => {
      const g = sections[k]!.group; g.visible = st.cut > 0.98;
      g.position.y = k === 'lid' ? st.explode * H * 0.38 : k === 'steel' ? st.explode * H * 0.22 : 0;
    });
    // Centerline runs a little past the parts: grows with the lid as it lifts (whole segments only).
    if (center) { const lim = H * 0.62 + st.explode * H * 0.38; let n = 0; while (n + 1 < center.ys.length && center.ys[n + 1] <= lim) n += 2; center.g.setDrawRange(0, n); }
    edgeMats.forEach(({ m, k }) => { m.opacity = st.focus && st.focus !== k ? 0.12 : 1; });
    // Fit to the cup as it is now (rest box, grown upward by the lid's lift) and aim at its centre,
    // so the cup always sits in the vertical middle and fills the view before it expands.
    const r0 = fitRest.isEmpty() ? new THREE.Box3(new THREE.Vector3(-.055, -H / 2, -.055), new THREE.Vector3(.055, H / 2, .055)) : fitRest;
    // Distance is fixed for the fully opened cup, so the scale never changes while it opens;
    // only the aim follows the current envelope so the cup stays vertically centred.
    const size = r0.getSize(new THREE.Vector3()); const lift = st.explode * H * 0.38; size.y += H * 0.38;
    const rad = Math.hypot(size.x, size.z) / 2, half = size.y / 2 + rad * Math.sin(st.tilt);
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), th = tv * cam.aspect;
    const R = (Math.max(half / tv, rad / th) * 1.24 + rad * 0.5) / st.zoom;
    const aim = r0.getCenter(new THREE.Vector3()); aim.y += lift / 2;
    cam.position.set(aim.x, aim.y + Math.sin(st.tilt) * R, aim.z + Math.cos(st.tilt) * R);
    cam.lookAt(aim);
    // Optical centring: project the current envelope and pan so its screen extent is centred vertically.
    cam.updateMatrixWorld(); 
    const bx = r0.clone(); bx.max.y += lift; let lo = Infinity, hi = -Infinity;
    for (const x of [bx.min.x, bx.max.x]) for (const y of [bx.min.y, bx.max.y]) for (const z of [bx.min.z, bx.max.z]) { const q = new THREE.Vector3(x, y, z).project(cam); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion).multiplyScalar(((lo + hi) / 2) * R * tv);
    cam.position.add(up); aim.add(up); cam.lookAt(aim);
    renderer.render(scene, cam);
  }
  addEventListener('resize', resize); resize();
  return {
    ready,
    resize,
    set: (s) => { st = { ...st, ...s }; draw(); },
    setAccent: (c) => { accent.set(c); draw(); },
    anchor: (k) => {
      const o = parts[k][0]; if (!o) return null;
      const b = new THREE.Box3().setFromObject(o), p = new THREE.Vector3((b.max.x + b.min.x) / 2, b.max.y, (b.max.z + b.min.z) / 2);
      if (k === 'shell') p.set(b.max.x, (b.min.y + b.max.y) / 2, 0);
      if (k === 'steel') p.set(b.max.x * 0.8, b.max.y - (b.max.y - b.min.y) * 0.3, 0);
      p.project(cam); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * Hh };
    },
  };
}
