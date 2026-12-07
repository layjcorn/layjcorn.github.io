// True section caps: intersect each part with the cut plane (z = 0 in the cup's own frame),
// chain the cut segments into closed outlines, and fill them like a drafting section view:
// white ground, anti-aliased hatch at the part's own angle and pitch, heavy black outline.
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';

type V2 = [number, number];

/** Cut segments of every triangle of `mesh` with the plane z = z0, in `frame` coordinates. */
function cutSegments(mesh: THREE.Mesh, frame: THREE.Object3D, z0: number): [V2, V2][] {
  const g = mesh.geometry as THREE.BufferGeometry;
  const pos = g.attributes.position, idx = g.index;
  const m = new THREE.Matrix4().copy(frame.matrixWorld).invert().multiply(mesh.matrixWorld);
  const P = Array.from({ length: pos.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m));
  const n = idx ? idx.count : pos.count;
  const out: [V2, V2][] = [];
  const hit = (a: THREE.Vector3, b: THREE.Vector3): V2 => {
    // Order the edge so both triangles sharing it compute the identical point.
    if (a.x > b.x || (a.x === b.x && (a.y > b.y || (a.y === b.y && a.z > b.z)))) [a, b] = [b, a];
    const t = (z0 - a.z) / (b.z - a.z);
    return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
  };
  for (let f = 0; f < n; f += 3) {
    const v = [0, 1, 2].map((k) => P[idx ? idx.getX(f + k) : f + k]);
    const s = v.map((p) => p.z - z0 > 0);
    const pts: V2[] = [];
    for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3]; if (s[k] !== s[(k + 1) % 3]) pts.push(hit(a, b)); }
    if (pts.length === 2) out.push([pts[0], pts[1]]);
  }
  return out;
}

/** Chain loose segments into closed loops by matching endpoints. */
function chain(segs: [V2, V2][]): V2[][] {
  const key = (p: V2) => `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)}`;
  const adj = new Map<string, { p: V2; nb: number[] }>();
  segs.forEach(([a, b], i) => {
    for (const p of [a, b]) { const k = key(p); if (!adj.has(k)) adj.set(k, { p, nb: [] }); adj.get(k)!.nb.push(i); }
  });
  const used = new Uint8Array(segs.length), loops: V2[][] = [];
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    const loop: V2[] = [segs[i][0], segs[i][1]];
    let cur = segs[i][1];
    for (let guard = 0; guard < segs.length; guard++) {
      const node = adj.get(key(cur)); if (!node) break;
      const j = node.nb.find((x) => !used[x]); if (j === undefined) break;
      used[j] = 1;
      const [a, b] = segs[j]; cur = key(a) === key(cur) ? b : a;
      if (key(cur) === key(loop[0])) break;
      loop.push(cur);
    }
    if (loop.length > 3) loops.push(loop);
  }
  return loops;
}

const area = (l: V2[]) => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const inside = (pt: V2, l: V2[]) => {
  let c = false;
  for (let i = 0, j = l.length - 1; i < l.length; j = i++) {
    const [xi, yi] = l[i], [xj, yj] = l[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/** Outlines -> shapes with holes, using nesting depth (even = solid, odd = hole). */
function shapes(loops: V2[][]): THREE.Shape[] {
  const L = loops.map((l) => ({ l, a: Math.abs(area(l)) })).filter((x) => x.a > 1e-9).sort((a, b) => b.a - a.a);
  const depth = L.map((x, i) => L.slice(0, i).filter((y) => inside(x.l[0], y.l)).length);
  const out: { s: THREE.Shape; l: V2[] }[] = [];
  L.forEach((x, i) => {
    const pts = x.l.map(([a, b]) => new THREE.Vector2(a, b));
    if (depth[i] % 2 === 0) out.push({ s: new THREE.Shape(pts), l: x.l });
    else {
      const parent = [...out].reverse().find((o) => inside(x.l[0], o.l));
      parent?.s.holes.push(new THREE.Path(pts));
    }
  });
  return out.map((o) => o.s);
}

const hatchMat = (angleDeg: number, pitch: number) => new THREE.ShaderMaterial({
  uniforms: { ang: { value: THREE.MathUtils.degToRad(angleDeg) }, pitch: { value: pitch }, ink: { value: new THREE.Color(0x111111) } },
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float ang; uniform float pitch; uniform vec3 ink; varying vec2 vP;
    void main(){
      float s = dot(vP, vec2(cos(ang), sin(ang))) / pitch;
      float d = min(fract(s), 1.0 - fract(s));   // 0 on a line, .5 between lines
      float w = fwidth(s);                      // one pixel in hatch units
      float line = 0.85 * (1.0 - smoothstep(w * 0.35, w * 1.1, d));  // ~1 px line, anti-aliased
      gl_FragColor = vec4(mix(vec3(1.0), ink, line), 1.0);
    }`,
  transparent: true,
  side: THREE.DoubleSide,
  extensions: { derivatives: true } as any,
});

export type Section = { group: THREE.Group; lines: LineMaterial[] };

/** Builds the section cap for one part. Hatch angle and pitch differ per part, as on an assembly drawing. */
export function buildSection(meshes: THREE.Mesh[], frame: THREE.Object3D, opts: { angle: number; pitch: number; outline: number }): Section {
  frame.updateMatrixWorld(true);
  const segs = meshes.flatMap((m) => cutSegments(m, frame, 1e-7));
  const loops = chain(segs);
  const group = new THREE.Group();
  const mat = hatchMat(opts.angle, opts.pitch);
  for (const s of shapes(loops)) {
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(s), mat);
    mesh.position.z = 2e-5; mesh.renderOrder = 2; group.add(mesh);
  }
  const lines: LineMaterial[] = [];
  for (const l of loops) {
    const g = new LineGeometry(); g.setPositions([...l, l[0]].flatMap(([x, y]) => [x, y, 4e-5]));
    const lm = new LineMaterial({ color: 0x111111, linewidth: opts.outline, worldUnits: false });
    lines.push(lm);
    const line = new Line2(g, lm); line.renderOrder = 3; group.add(line);
  }
  return { group, lines };
}
