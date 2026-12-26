// Phong choi, anh sang, trung, khoi chu, hieu ung chuyen dong dung chung
import { T, M, plastic, mesh, rbox, sph, cyl, tor, geo, model, hasModel, canvasTex, shadow, clamp, ease, rnd, pick, TAU, mergeGroup } from './core.js';
import { VEHICLES, slab, starPts, goldify } from './vehicles.js';
import { FONT } from './hud.js';
import { COLORS } from './data.js';

// ---- chuyen dong
export class Tweens {
  constructor() { this.l = []; }
  to(d, f, { e = ease.out, delay = 0, done } = {}) { const o = { t: -delay, d, f, e, done }; this.l.push(o); return new Promise(r => o.r = r); }
  wait(d) { return this.to(d, () => { }); }
  update(dt) { const l = this.l; this.l = []; for (const o of l) { o.t += dt; if (o.t < 0) { this.l.push(o); continue; } const k = clamp(o.t / o.d, 0, 1); o.f(o.e(k), k); if (k >= 1) { o.done?.(); o.r?.(); } else this.l.push(o); } }
}
// ---- do vat don gian cho phan tieng Anh va dem so
export function simple(id, color) {
  const g = new T.Group(), add = (...a) => { const m = mesh(...a); g.add(m); return m; };
  if (id === 'ball') { const c = color || '#e8322e'; add(sph(.36, 32), plastic(c), 0, .36); if (!color) { const b = add(tor(.352, .03, 10, 48), '#ffffff', 0, .36); b.rotation.x = 1.25; const s = add(slab('bst', starPts(.13, .06), .01, .006, .01), '#ffd23f', 0, .52, .325); s.rotation.x = -.45; } }
  else if (id === 'star') { const m = add(slab('stt', starPts(.42, .22), .14, .06, .07), '#ffc928', 0, .42); m.rotation.y = 0; for (const s of [-1, 1]) add(sph(.034, 12), '#2b1a10', s * .085, .45, .135); }
  else if (id === 'tree') { add(cyl(.07, .1, .32), plastic('#8a5a2b', { roughness: .7 }), 0, .16); for (const [r, y, x, z] of [[.3, .55, 0, 0], [.22, .5, .2, .06], [.22, .5, -.2, .04], [.2, .76, .03, 0], [.18, .5, 0, .2]]) add(sph(r), '#4cb84a', x, y, z); for (const [x, y, z] of [[.16, .62, .24], [-.2, .55, .22], [.02, .82, .19], [-.05, .5, .37], [.3, .45, .22]]) add(sph(.04, 12), '#e8322e', x, y, z); }
  else if (id === 'house') { add(rbox(.62, .44, .5, .04), '#fff1cf', 0, .22); const r = add(geo('roof', () => { const s = new T.Shape(); s.moveTo(-.42, 0); s.lineTo(0, .36); s.lineTo(.42, 0); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: .52, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }); e.translate(0, 0, -.26); return e; }), '#e2502a', 0, .44); add(rbox(.1, .22, .1, .02), '#c23f1f', .2, .68, -.05); add(rbox(.16, .27, .04, .02), '#2f7fd6', 0, .135, .25); add(sph(.015, 10), '#ffd23f', .05, .14, .275); for (const s of [-1, 1]) { add(rbox(.13, .13, .03, .012), '#ffffff', s * .2, .27, .25); add(rbox(.1, .1, .03, .008), M.glass(), s * .2, .27, .256); } }
  else if (id === 'boat') { add(slab('hull', [[-.46, .2], [.46, .2], [.3, 0], [-.3, 0]], .2, .06, .05), '#2f7fd6', 0, .06); add(slab('hull2', [[-.45, .06], [.45, .06], [.44, 0], [-.44, 0]], .22, .05, .02), '#ffffff', 0, .25); add(cyl(.018, .018, .6), '#8a5a2b', 0, .6); add(slab('sail', [[.04, 0], [.36, 0], [.04, .48]], .02, .012, .03), '#ff5a3c', 0, .38); add(slab('sail2', [[-.04, 0], [-.28, 0], [-.04, .38]], .02, .012, .03), '#ffffff', 0, .38); add(slab('flg', [[0, 0], [.14, .045], [0, .09]], .01, .006, .01), '#ffd23f', .01, .88); }
  else if (id === 'hat') { const b = add(cyl(.42, .44, .05, 40), '#8a4bd6', 0, .04); const c = add(cyl(.22, .27, .42, 36), '#8a4bd6', 0, .26); add(cyl(.255, .268, .1, 36), '#ffd23f', 0, .12); add(tor(.21, .02), '#8a4bd6', 0, .465).rotation.x = Math.PI / 2; add(tor(.425, .03), '#8a4bd6', 0, .04).rotation.x = Math.PI / 2; add(slab('hst', starPts(.09, .042), .01, .008, .01), '#ffffff', 0, .3, .24).rotation.x = -.12; }
  else if (id === 'flower') { add(cyl(.025, .03, .5), '#3f9e3c', 0, .25); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, m = add(sph(.12), '#ff6fae', Math.cos(a) * .19, .66 + Math.sin(a) * .19, 0); m.scale.set(1, 1, .4); } const c = add(sph(.13), '#ffcf1f', 0, .66, .03); c.scale.z = .6; for (const s of [-1, 1]) { const l = add(sph(.12), '#4cb84a', s * .12, .2, 0); l.scale.set(1, .35, .5); l.rotation.z = s * .5; add(sph(.018, 10), '#2b1a10', s * .045, .68, .105); } }
  else if (id === 'egg') { const e = eggMesh('#ff5a8a'); e.position.y = .4; e.scale.setScalar(.4); g.add(e); }
  return g;
}
// ban goc dung mot lan, cac lan sau nhan ban (dung chung luoi va vat lieu)
const protos = new Map();
export function proto(key, make) { if (!protos.has(key)) { const g = make(); g.traverse(o => { if (o.isMesh) { o.geometry.keep = true; if (o.material.map) o.material.map.keep = true; } }); protos.set(key, g); } return protos.get(key).clone(true); }
export function makeToy(id, gold = false, color) {
  const key = id + (gold ? '*' : '') + (color || ''); let parts = null;
  const o = proto(key, () => { const g = VEHICLES[id] ? VEHICLES[id](gold) : hasModel(id) ? model(id, { gold }) : simple(id, color); shadow(g); const u = g.userData, ix = c => g.children.indexOf(c); const q = { w: (u.wheels || []).map(ix), p: (u.props || []).map(([a, b]) => [ix(a), b]) }; g.traverse(c => c.userData = {}); g.userData = { parts: q }; return g; });
  parts = o.userData.parts; o.userData = { id, gold, wheels: parts.w.map(i => o.children[i]), props: parts.p.map(([i, a]) => [o.children[i], a]) }; return o;
}
// lam banh xe, canh quat quay
export function spin(o, dt, speed = 8, prop = 18) { for (const w of o.userData.wheels || []) w.rotation.x += dt * speed; for (const [p, ax] of o.userData.props || []) p.rotation[ax] += dt * prop; }
export const fitScale = { balloon: .88, rocket: .92, giraffe: .9, elephant: 1.05, ankylosaurus: 1.12, crocodile: .9, raptor: 1.08, tractor: .95 };

// ---- trung: hai nua vo nhua
const eggPts = (() => { const P = []; for (let i = 0; i <= 28; i++) { const a = -Math.PI / 2 + i / 28 * Math.PI, y = Math.sin(a), r = Math.cos(a); P.push(new T.Vector2(r * (.84 - .07 * y), y > 0 ? y * 1.16 : y)); } return P; })();
export const EGG_COLORS = ['#ff5a8a', '#35b6e8', '#ff8a1f', '#7bc93f', '#9a5fd6', '#ffcf1f'];
export function eggMesh(color) {
  const g = new T.Group(), half = (k, a, b) => geo('egg' + k, () => new T.LatheGeometry(eggPts.slice(a, b), 36)); const lo = new T.Group(), hi = new T.Group();
  lo.add(mesh(half('lo', 0, 15), plastic(color, { side: 2, roughness: .2 }))); hi.add(mesh(half('hi', 14, 29), plastic('#fffdf6', { side: 2, roughness: .18 }))); const r = mesh(tor(.845, .045, 10, 40), plastic(color, { roughness: .2 }), 0, .01); r.rotation.x = Math.PI / 2; lo.add(r);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, y = .42 + (i % 2) * .22, e = Math.sqrt(1 - (y / 1.16) ** 2) * (.84 - .07 * y / 1.16), d = mesh(sph(.12, 16), color, Math.cos(a) * e, y, Math.sin(a) * e); d.scale.setScalar(1); d.scale.y = .9; d.lookAt(0, y * .4, 0); d.scale.z = .18; hi.add(d); }
  g.add(lo, hi); g.userData = { lo, hi, color }; return shadow(g);
}
// trung lien khoi, ve nhanh, dung de bay trong may va tren ke
export const eggStatic = color => proto('eggS' + color, () => { const g = eggMesh(color); g.userData = {}; return shadow(mergeGroup(g)); });
// ---- khoi go in so / chu
export const block = (txt, color, size = .6) => proto(['blk', txt, color, size].join(), () => makeBlock(txt, color, size));
function makeBlock(txt, color, size) {
  const g = new T.Group(), m = mesh(rbox(size, size, size, size * .12, 5), plastic(color)); g.add(m);
  const tx = canvasTex(192, 192, (c, w) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(w / 2, w / 2, w * .47, 0, 7); c.fill(); let s = w * (txt.length > 1 ? .56 : .76); c.font = `700 ${s}px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#2b2540'; const q = c.measureText(txt); const a = q.actualBoundingBoxAscent || s * .62, d = q.actualBoundingBoxDescent || 0; c.fillText(txt, w / 2, w / 2 + (a - d) / 2 - (txt === '6' || txt === '9' ? 9 : 0)); if (txt === '6' || txt === '9') { c.fillRect(w * .34, w * .8, w * .32, 8); } });
  const mt = new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .45, polygonOffset: true, polygonOffsetFactor: -2 }), pg = geo('plane1', () => new T.PlaneGeometry(1, 1));
  for (const [x, z, r] of [[0, 1, 0], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2], [0, -1, Math.PI]]) { const p = new T.Mesh(pg, mt); p.scale.setScalar(size * .76); p.position.set(x * size * .502, 0, z * size * .502); p.rotation.y = r; g.add(p); } const top = new T.Mesh(pg, mt); top.scale.setScalar(size * .76); top.position.y = size * .502; top.rotation.x = -Math.PI / 2; g.add(top);
  m.castShadow = m.receiveShadow = true; return g;
}
// ---- san go, tuong
const wood = () => geo2('wood', () => canvasTex(1024, 1024, (c, w, h) => { const n = 8, bw = w / n, cs = ['#d99a5b', '#e0a566', '#d29150', '#dda062', '#e5ad70']; for (let i = 0; i < n; i++) { const off = (i * 397) % h; for (const [y, l] of [[off - h, h * .62], [off - h * .38, h * .55], [off + h * .17, h * .83]]) { c.fillStyle = cs[(i * 3 + Math.round(y / 200)) % 5 < 0 ? 0 : Math.abs((i * 3 + Math.round(y / 200)) % 5)]; c.fillRect(i * bw, y, bw, l); c.fillStyle = 'rgba(110,62,20,.55)'; c.fillRect(i * bw, y, bw, 3); c.globalAlpha = .10; c.strokeStyle = '#7a431a'; for (let k = 0; k < 9; k++) { c.lineWidth = 1 + (k % 3); c.beginPath(); const x0 = i * bw + (k + .5) * bw / 9; c.moveTo(x0, y); for (let q = 0; q <= 8; q++) c.lineTo(x0 + Math.sin(q * 1.3 + i * 2 + k) * 5, y + l * q / 8); c.stroke(); } c.globalAlpha = 1; } c.fillStyle = 'rgba(110,62,20,.55)'; c.fillRect(i * bw, 0, 3, h); } }, [3, 3]));
const texs = new Map(); const geo2 = (k, f) => { if (!texs.has(k)) { const t = f(); t.keep = true; texs.set(k, t); } return texs.get(k); };
const wall = (a, b, dot) => geo2('wall' + a + b, () => canvasTex(512, 512, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } c.fillStyle = dot; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i * 2 + 1.5) * w / 8, y = (j + (i % 2 ? .25 : .75)) * h / 4; c.beginPath(); for (let k = 0; k < 10; k++) { const an = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 6 : 13; c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } c.fill(); } }, [5, 2]));
export const THEMES = { peach: ['#ffc98a', '#ffd39c', '#fff0d2'], mint: ['#9fdcc4', '#abe3cd', '#e9fff6'], sky: ['#9ad0f2', '#a7d8f6', '#eefaff'], lilac: ['#cdb6f0', '#d5c1f4', '#f7f0ff'], lemon: ['#ffe07a', '#ffe68f', '#fffbe0'] };
export function room({ theme = 'peach', rug = '#37b3a6', back = -3.2, windowed = true, props = true } = {}) {
  const g = new T.Group(), th = THEMES[theme]; const f = mesh(new T.PlaneGeometry(26, 20), new T.MeshStandardMaterial({ map: wood(), roughness: .5 })); f.rotation.x = -Math.PI / 2; f.position.z = 4; f.receiveShadow = true; g.add(f);
  const w = mesh(new T.PlaneGeometry(26, 12), new T.MeshStandardMaterial({ map: wall(...th), roughness: .85 }), 0, 6, back); w.receiveShadow = true; g.add(w); const wh = plastic('#fffaf0', { roughness: .5 });
  g.add(shadow(mesh(rbox(26, .34, .12, .03), wh, 0, .17, back + .06))); g.add(shadow(mesh(rbox(26, .07, .16, .03), wh, 0, .36, back + .08)));
  if (rug) { const R = mesh(cyl(2.5, 2.5, .035, 64), plastic(rug, { roughness: .95 }), 0, .017, .3); R.receiveShadow = true; g.add(R); for (const [r, c] of [[2.32, '#fff3d6'], [1.5, '#ffcf5a']]) { const t = mesh(tor(r, .035, 8, 72), plastic(c, { roughness: .95 }), 0, .03, .3); t.rotation.x = Math.PI / 2; t.scale.z = .25; t.receiveShadow = true; g.add(t); } }
  if (windowed) { const q = new T.Group(); q.position.set(-2.35, 2.75, back + .05); q.add(mesh(new T.PlaneGeometry(1.7, 1.9), new T.MeshBasicMaterial({ map: geo2('sky', () => canvasTex(256, 256, (c, w, h) => { const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#7cc4f5'); G.addColorStop(1, '#e4f6ff'); c.fillStyle = G; c.fillRect(0, 0, w, h); c.fillStyle = '#8fd07a'; c.beginPath(); c.ellipse(80, 270, 150, 70, 0, 0, 7); c.fill(); c.fillStyle = '#6fbf63'; c.beginPath(); c.ellipse(220, 275, 120, 60, 0, 0, 7); c.fill(); c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(190, 60, 26, 0, 7); c.fill(); })) }))); for (const [x, y, a, b] of [[0, 1, 1.95, .13], [0, -1, 2.15, .16], [-.9, 0, .13, 2.1], [.9, 0, .13, 2.1], [0, 0, .07, 1.9], [0, .05, 1.7, .07]]) q.add(shadow(mesh(rbox(a, b, .12, .03), wh, x, y, .05))); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const c = mesh(cyl(.085, .1, 2.35, 14), plastic(i % 2 ? '#ff7a59' : '#ff8d6e', { roughness: .8 }), s * (1.02 + i * .13), -.05, .13); q.add(c); } const rod = mesh(cyl(.035, .035, 3.2), M.gold(), 0, 1.2, .16); rod.rotation.z = Math.PI / 2; q.add(rod); g.add(q); }
  if (props) { const P = (o, x, z, s = 1, r = 0) => { o.position.set(x, o.position.y, z); o.scale.setScalar(s); o.rotation.y = r; g.add(o); return o; }; const b = (t, c, s, x, y, z, r) => { const o = block(t, c, s); o.position.set(x, y, z); o.rotation.y = r; g.add(o); }; b('A', '#e8453c', .5, 2.75, .25, -2.35, -.3); b('B', '#2f8dd6', .5, 3.3, .25, -2.5, .25); b('3', '#47b84b', .5, 3.0, .75, -2.42, .1); const c = shadow(simple('ball', '#ffcf1f')); P(c, 3.9, -1.7, 1.15); for (const [i, cc] of [['#ff5a3c', -.05], ['#35b6e8', .06], ['#47b84b', .16]].entries()) { const p = new T.Group(), L = .95; p.add(mesh(cyl(.05, .05, L, 6), cc[0], 0, L / 2)); const t = mesh(cyl(.0, .05, .14, 6), '#f3d2a2', 0, L + .07); p.add(t); p.add(mesh(cyl(.016, 0.0, .0, 6), cc[0])); p.rotation.set(-.1, 0, cc[1]); p.position.set(-3.2 + i * .1, .25, -2.5); g.add(shadow(p)); } g.add(shadow(mesh(cyl(.21, .18, .5), '#8a4bd6', -3.1, .25, -2.5))); }
  return g;
}
export function lights(scene, { x = -3.2, y = 6.2, z = 4.6, area = 4.2, i = 2.35, res = 2048, tx = 0, ty = 0, tz = 0 } = {}) { const L = new T.DirectionalLight('#fff0d8', i); L.position.set(x + tx, y + ty, z + tz); L.target.position.set(tx, ty, tz); scene.add(L, L.target); L.castShadow = true; L.shadow.mapSize.set(res, res); Object.assign(L.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: .5, far: 22 }); L.shadow.bias = -.0004; L.shadow.normalBias = .02; L.shadow.radius = 4; return L; }
// phao giay 3D
export class Confetti {
  constructor(scene, n = 90) { this.n = n; this.m = new T.InstancedMesh(new T.PlaneGeometry(.09, .055), new T.MeshStandardMaterial({ side: 2, roughness: .5 }), n); this.m.frustumCulled = false; this.p = []; const c = new T.Color(), cs = ['#ffcf1f', '#ff5a3c', '#35b6e8', '#47b84b', '#ff7eb6', '#9a5fd6']; for (let i = 0; i < n; i++) { this.p.push({ t: 9 }); this.m.setColorAt(i, c.set(cs[i % 6])); } this.o = new T.Object3D(); this.m.visible = false; scene.add(this.m); }
  burst(x, y, z, v = 3.2, k = this.n) { for (let i = 0; i < k; i++) { const a = rnd(TAU), s = rnd(.2, 1) * v * .55; Object.assign(this.p[i], { x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s * .7, vy: rnd(.55, 1.15) * v, t: 0, r: rnd(TAU), w: rnd(-9, 9), life: rnd(1.4, 2.4) }); } this.m.visible = true; }
  update(dt) { if (!this.m.visible) return; let on = 0; this.p.forEach((p, i) => { p.t += dt; const a = p.t < p.life; if (a) { on++; p.vy -= 5.2 * dt; p.vy = Math.max(p.vy, -1.6); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt; p.vz *= 1 - dt; if (p.y < .03) { p.y = .03; p.vx = p.vz = 0; } this.o.position.set(p.x, p.y, p.z); this.o.rotation.set(p.r + p.t * p.w, p.r, p.t * p.w * .6); this.o.scale.setScalar(clamp((p.life - p.t) * 4, 0, 1)); } else this.o.scale.setScalar(0); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); this.m.instanceMatrix.needsUpdate = true; if (!on) this.m.visible = false; }
}
// may quay vua khung: dam bao vung rong w, cao h quanh diem nhin luon nam trong man hinh
export function frame(cam, W, H, { at = [0, 1, 0], w = 4, h = 3, dir = [0, .35, 1], top = 0, bottom = 0 }) {
  cam.aspect = W / H; const fv = cam.fov * Math.PI / 360, usable = Math.max(.3, 1 - (top + bottom) / H), dh = h / 2 / (Math.tan(fv) * usable), dw = w / 2 / (Math.tan(fv) * cam.aspect), d = Math.max(dh, dw); const v = new T.Vector3(...dir).normalize(); cam.position.set(...at).addScaledVector(v, d); cam.lookAt(...at); cam.setViewOffset(W, H, 0, (bottom - top) / 2, W, H); cam.updateProjectionMatrix(); return d;
}
export function blobShadow(r = .5) { const m = new T.Mesh(geo('plane1', () => new T.PlaneGeometry(1, 1)), geo('blobm', () => new T.MeshBasicMaterial({ map: canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(40,20,5,.5)'); g.addColorStop(1, 'rgba(40,20,5,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.scale.set(r * 2, r * 2, 1); return m; }
export { goldify };
