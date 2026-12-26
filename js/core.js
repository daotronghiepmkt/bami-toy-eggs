// Nen tang 3D: vat lieu nhua, nap mo hinh, mat bup be, hinh khoi bo tron
import * as T from '../vendor/three.module.min.js';
import MODELS from '../assets/models.js';
export { T };
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const rint = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rint(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const ease = {
  out: t => 1 - (1 - t) ** 3, inOut: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
  back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  bounce: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; },
};

// ---- vat lieu
const mats = new Map();
export function plastic(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) mats.set(key, new T.MeshStandardMaterial({ color, roughness: .28, metalness: 0, ...o }));
  return mats.get(key);
}
export const M = {
  chrome: () => plastic('#dfe5ea', { metalness: .85, roughness: .18 }),
  gold: () => plastic('#ffc83a', { metalness: .75, roughness: .22 }),
  rubber: () => plastic('#25262b', { roughness: .75 }),
  glass: () => plastic('#9fd8f5', { roughness: .08, metalness: .1 }),
  dark: () => plastic('#2c3440', { roughness: .2 }),
};
const vinyl = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3 });
const vinylGold = new T.MeshStandardMaterial({ color: '#ffbf2e', metalness: .82, roughness: .2 });

// ---- hinh khoi
export function shadow(o, cast = true, recv = true) { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = recv; } }); return o; }
const geos = new Map();
export function geo(key, make) { if (!geos.has(key)) { const g = make(); g.keep = true; geos.set(key, g); } return geos.get(key); }
export function mesh(g, m, x = 0, y = 0, z = 0) { const o = new T.Mesh(g, typeof m === 'string' ? plastic(m) : m); o.position.set(x, y, z); return o; }
// hop bo tron: chia luoi hop roi keo dinh ve goc tron
export function rbox(w, h, d, r = .05, seg = Math.max(w, h, d) < .2 ? 1 : Math.max(w, h, d) < .45 ? 2 : 4) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  return geo(`rb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)},${seg}`, () => {
    const n = seg * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, N = g.attributes.normal;
    const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, v = new T.Vector3();
    const map = (u, H) => { const s = Math.sign(u) || 1, a = Math.abs(u) * 2, e = 1 / n; return a <= e + 1e-6 ? [s * H * (a / e), 0] : [s * H, s * (a - e) / (1 - e)]; };
    for (let i = 0; i < p.count; i++) {
      const [ax, bx] = map(p.getX(i), hx), [ay, by] = map(p.getY(i), hy), [az, bz] = map(p.getZ(i), hz);
      const f = t => Math.tan(t * Math.PI / 4); v.set(f(bx), f(by), f(bz)).normalize();
      p.setXYZ(i, ax + v.x * r, ay + v.y * r, az + v.z * r); N.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeBoundingSphere(); return g;
  });
}
export const sph = (r, s = r < .05 ? 12 : r < .12 ? 18 : 26) => geo('s' + r + ',' + s, () => new T.SphereGeometry(r, s, Math.round(s * .7)));
export const cyl = (a, b, h, s = Math.max(a, b) < .05 ? 10 : 28) => geo('c' + [a, b, h, s], () => new T.CylinderGeometry(a, b, h, s));
export const tor = (R, r, s = R < .1 ? 7 : 10, n = R < .1 ? 18 : 34, arc = TAU) => geo('t' + [R, r, s, n, arc], () => new T.TorusGeometry(R, r, s, n, arc));
export const capg = (r, l) => geo('k' + [r, l], () => new T.CapsuleGeometry(r, l, 6, 16));
// than xe: hinh nhin ngang duoc keo day va vat canh. pts = [z,y]
export function profile(key, pts, width, bevel = .05, curve = 0) {
  return geo('pf' + key, () => {
    const s = new T.Shape(), P = pts.map(p => new T.Vector2(p[0], p[1])), n = P.length, R = curve || .08;
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], r = Math.min(pts[i][2] ?? R, a.distanceTo(b) * .48, b.distanceTo(c) * .48);
      const p = b.clone().add(a.clone().sub(b).setLength(r)), q = b.clone().add(c.clone().sub(b).setLength(r));
      i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y); s.quadraticCurveTo(b.x, b.y, q.x, q.y);
    }
    const g = new T.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .8, bevelOffset: -bevel * .8, bevelSegments: 4, curveSegments: 6 });
    g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return smoothNormals(g, 42);
  });
}
// gop dinh theo goc de canh vat trong muot
export function smoothNormals(g, deg) {
  const p = g.attributes.position, n = p.count, cos = Math.cos(deg * Math.PI / 180), m = new Map(), F = [];
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const f = b.sub(a).cross(c.sub(a)).clone(); f.u = f.clone().normalize(); F.push(f); }
  const key = i => (p.getX(i) * 1e4 | 0) + '_' + (p.getY(i) * 1e4 | 0) + '_' + (p.getZ(i) * 1e4 | 0);
  for (let i = 0; i < n; i++) { const k = key(i); (m.get(k) || m.set(k, []).get(k)).push(i / 3 | 0); }
  const N = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const f = F[i / 3 | 0]; a.set(0, 0, 0); for (const j of m.get(key(i))) if (F[j].u.dot(f.u) > cos) a.add(F[j]); a.normalize(); N.set([a.x, a.y, a.z], i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
}
// gop cac khoi cung vat lieu trong mot nhom de ve nhanh tren may yeu (giu rieng banh xe, canh quat)
export function mergeGroup(g, keep = new Set()) {
  const by = new Map(), kill = [];
  const walk = (o, mx) => { for (const c of o.children) { c.updateMatrix(); const m = mx.clone().multiply(c.matrix); if (keep.has(c)) { c.userData._m = m; continue; } if (c.isMesh) { (by.get(c.material) || by.set(c.material, []).get(c.material)).push([c.geometry, m]); } walk(c, m); } };
  walk(g, new T.Matrix4()); const kept = [...keep]; for (const k of kept) { k.removeFromParent(); k.userData._m && k.userData._m.decompose(k.position, k.quaternion, k.scale); } g.clear();
  const v = new T.Vector3(), nm = new T.Matrix3();
  for (const [mat, L] of by) {
    let n = 0; const parts = L.map(([ge, m]) => { const e = ge.index ? ge.toNonIndexed() : ge; n += e.attributes.position.count; return [e, m]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let k = 0;
    for (const [e, m] of parts) { nm.getNormalMatrix(m); const p = e.attributes.position, q = e.attributes.normal, flip = m.determinant() < 0; for (let i = 0; i < p.count; i++) { const j = flip ? i - i % 3 + [0, 2, 1][i % 3] : i; v.fromBufferAttribute(p, j).applyMatrix4(m).toArray(P, k); v.fromBufferAttribute(q, j).applyMatrix3(nm).normalize().toArray(N, k); k += 3; } }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(P, 3)); o.setAttribute('normal', new T.BufferAttribute(N, 3)); g.add(new T.Mesh(o, mat));
  }
  for (const k of kept) { mergeGroup(k); g.add(k); } return g;
}
// ---- mo hinh nhua mem
const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
function load(name) {
  return geo('model:' + name, () => {
    const m = MODELS[name], q = new Uint16Array(b64(m.p).buffer), P = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) P[i] = m.o[i % 3] + q[i] / 65535 * m.s;
    const col = b64(m.c), C = new Float32Array(col.length); for (let i = 0; i < col.length; i++) { const c = col[i] / 255; C[i] = c < .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }
    const nb = new Int8Array(b64(m.r).buffer), Nf = new Float32Array(nb.length); for (let i = 0; i < nb.length; i++) Nf[i] = nb[i] / 127;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('normal', new T.BufferAttribute(Nf, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3));
    g.setIndex(new T.BufferAttribute(new Uint16Array(b64(m.i).buffer), 1)); g.computeBoundingSphere(); return g;
  });
}
const white = () => plastic('#ffffff', { roughness: .12 }), black = () => plastic('#17130f', { roughness: .08 });
const glow = new T.MeshBasicMaterial({ color: '#ffffff' });
export function eye(e, gold) {
  const g = new T.Group(); g.position.fromArray(e.p); const L = new T.Vector3().fromArray(e.look).normalize(); g.lookAt(g.position.clone().add(L));
  const S = sph(1, 20), add = (m, r, z, x = 0, y = 0, fl = 1) => { const o = new T.Mesh(S, m); o.scale.set(r, r, r * fl); o.position.set(x, y, z); g.add(o); };
  const r = e.r;
  if (e.white !== false) { add(gold ? M.gold() : white(), r, 0); add(plastic(e.iris, { roughness: .1 }), r * .80, r * .36, 0, 0, .85); add(black(), r * .58, r * .78, 0, 0, .5); add(glow, r * .19, r * 1.0, -r * .2, r * .26, .5); add(glow, r * .09, r * 1.03, r * .2, -r * .2, .5); g.scale.z = .72; g.position.addScaledVector(L, -r * .12); }
  else { add(black(), r, 0, 0, 0, .7); add(glow, r * .3, r * .6, -r * .3, r * .38, .5); add(glow, r * .14, r * .62, r * .32, -r * .3, .5); }
  g.userData.eye = true; return g;
}
export function model(name, { gold = false } = {}) {
  const g = new T.Group(); g.add(new T.Mesh(load(name), gold ? vinylGold : vinyl)); for (const e of MODELS[name].eyes) g.add(eye(e, false));
  if (name === 'bami') { const s = new T.Group(), a = 2.1, m = mesh(tor(.066, .0085, 10, 28, a), '#8c2b25'); m.rotation.z = -Math.PI / 2 - a / 2; s.add(m); for (const k of [-1, 1]) s.add(mesh(sph(.0087, 12), '#8c2b25', Math.sin(k * a / 2) * .066, -Math.cos(a / 2) * .066, 0)); s.position.set(0, .655, .2135); s.rotation.x = .36; g.add(s); }
  return g;
}
export const hasModel = n => !!MODELS[n];
// tra bo nho do hoa khi roi man; giu lai nhung luoi, anh dung chung (keep)
export function freeScene(s) { s.traverse(o => { if (o.isLight) { o.shadow?.dispose?.(); o.dispose?.(); } if (o.isMesh) { if (!o.geometry.keep) o.geometry.dispose(); for (const m of [].concat(o.material)) if (m.map && !m.map.keep) m.map.dispose(); } }); }
// canvas -> texture
export function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t;
}
