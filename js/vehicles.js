// Xe va may bay do choi: dung bang khoi nhua bo tron. Huong mui xe la +Z, dung tren y=0.
import { T, M, plastic, mesh, rbox, sph, cyl, tor, capg, profile, geo, smoothNormals, mergeGroup } from './core.js';
const G = () => { const g = new T.Group(); g.userData.wheels = []; g.userData.props = []; return g; };
function wheel(g, x, y, z, r, w, hub = '#f4f4f4', both = true) {
  for (const s of both ? [-1, 1] : [Math.sign(x) || 1]) {
    const a = new T.Group(); a.position.set(Math.abs(x) * s, y, z);
    const t = mesh(geo('ty' + [r, w], () => { const b = Math.min(w * .42, r * .3), P = []; const add = (cx, cy, a0, a1) => { for (let i = 0; i <= 5; i++) { const q = a0 + (a1 - a0) * i / 5; P.push(new T.Vector2(cx + Math.cos(q) * b, cy + Math.sin(q) * b)); } }; P.push(new T.Vector2(r * .5, -w / 2)); add(r - b, -w / 2 + b, -Math.PI / 2, 0); add(r - b, w / 2 - b, 0, Math.PI / 2); P.push(new T.Vector2(r * .5, w / 2)); const L = new T.LatheGeometry(P, 30); L.rotateZ(Math.PI / 2); return L; }), M.rubber()); a.add(t);
    if (r > .1) for (let i = 0; i < 14; i++) { const n = i / 14 * 6.283, k = mesh(rbox(w * .8, r * .06, r * .16, r * .025), M.rubber(), 0, Math.cos(n) * r * .995, Math.sin(n) * r * .995); k.rotation.x = n; a.add(k); }
    const h = mesh(cyl(r * .56, r * .5, w * 1.06), hub); h.rotation.z = Math.PI / 2 * -s; a.add(h);
    const c = mesh(sph(r * .2), M.chrome(), s * w * .53); c.scale.x = .6; a.add(c);
    for (let i = 0; i < 5; i++) { const n = i / 5 * 6.283; a.add(mesh(sph(r * .075, 10), plastic('#8c949c'), s * w * .53, Math.cos(n) * r * .37, Math.sin(n) * r * .37)); }
    g.add(a); g.userData.wheels.push(a);
  }
}
const lights = (g, x, y, z, r = .045, back) => { for (const s of [-1, 1]) { g.add(mesh(tor(r, r * .28), M.chrome(), s * x, y, z)); const l = mesh(sph(r), plastic(back ? '#ff3b30' : '#fff6c9', { roughness: .1, emissive: back ? '#5a0a05' : '#6b5a20' }), s * x, y, z); l.scale.z = .5; g.add(l); } };
const at = (m, rx = 0, ry = 0, rz = 0) => { m.rotation.set(rx, ry, rz); return m; };
const box = (g, w, h, d, r, c, x, y, z) => { const m = mesh(rbox(w, h, d, r), c, x, y, z); g.add(m); return m; };
// hinh phang day (sao, canh...) nam trong mat phang XY
export function slab(key, pts, depth, bevel = .02, round = .03) {
  return geo('sl' + key, () => {
    const s = new T.Shape(), P = pts.map(p => new T.Vector2(...p)), n = P.length;
    for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], r = Math.min(round, a.distanceTo(b) * .45, b.distanceTo(c) * .45), p = b.clone().add(a.clone().sub(b).setLength(r)), q = b.clone().add(c.clone().sub(b).setLength(r)); i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y); s.quadraticCurveTo(b.x, b.y, q.x, q.y); }
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -depth / 2); return smoothNormals(g, 40);
  });
}
export const starPts = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, q = i % 2 ? r : R; return [Math.sin(a) * q, Math.cos(a) * q]; });

function race() {
  const g = G(), red = '#e8302a';
  g.add(mesh(profile('race', [[-.56, .12], [-.58, .30], [-.40, .36], [-.12, .33], [.18, .27], [.56, .18], [.60, .10]], .34, .06, .1), red, 0, .02));
  box(g, .5, .07, .62, .035, red, 0, .13, -.05); g.add(mesh(sph(.13), M.dark(), 0, .33, -.02)).children.at(-1).scale.set(.95, .8, 1.35);
  const hel = mesh(sph(.085), '#ffd23f', 0, .43, -.05); g.add(hel); const vis = mesh(sph(.07), M.dark(), 0, .435, -.012); vis.scale.set(1, .5, .9); g.add(vis);
  box(g, .60, .035, .15, .017, '#ffffff', 0, .52, -.53); for (const s of [-1, 1]) { box(g, .03, .16, .1, .012, '#ffffff', s * .2, .43, -.52); box(g, .025, .12, .19, .012, red, s * .3, .52, -.53); }
  box(g, .70, .04, .16, .02, '#ffffff', 0, .10, .60);
  const st = mesh(profile('race2', [[-.56, .12], [-.58, .305], [-.40, .365], [-.12, .335], [.18, .275], [.56, .185], [.60, .10]], .10, .02, .1), '#ffffff', 0, .024); g.add(st);
  const d = mesh(cyl(.085, .085, .02), '#ffffff', 0, .262, .28); d.rotation.x = .2; g.add(d); box(g, .022, .012, .1, .005, '#1d2430', 0, .278, .28).rotation.x = .2;
  for (const s of [-1, 1]) g.add(at(mesh(cyl(.028, .034, .12), M.chrome(), s * .1, .2, -.62), Math.PI / 2));
  wheel(g, .31, .155, -.36, .155, .17, '#ffd23f'); wheel(g, .31, .135, .38, .135, .13, '#ffd23f'); return g;
}
const window_ = (g, prof, key, w) => g.add(mesh(profile(key, prof, w, .02, .05), M.dark()));
function police() {
  const g = G(), b = '#2467d6';
  g.add(mesh(profile('pol', [[-.56, .13], [-.57, .34], [-.50, .37], [.24, .37], [.52, .32], [.57, .13]], .46, .05, .09), '#ffffff'));
  g.add(mesh(profile('pol2', [[-.42, .34], [-.32, .56], [.06, .56], [.26, .34]], .42, .05, .09), '#ffffff'));
  window_(g, [[-.36, .37], [-.285, .52], [-.13, .52], [-.13, .37]], 'pw1', .445); window_(g, [[-.09, .37], [-.09, .52], [.035, .52], [.18, .37]], 'pw2', .445);
  const ws = box(g, .33, .19, .02, .01, M.dark(), 0, .455, .172); ws.rotation.x = -.74; const rw = box(g, .33, .19, .02, .01, M.dark(), 0, .455, -.40); rw.rotation.x = .43;
  for (const s of [-1, 1]) { box(g, .015, .12, .62, .007, b, s * .231, .25, -.02); g.add(at(mesh(slab('st5', starPts(.05, .023), .006, .004, .004), '#ffd23f', s * .242, .25, -.02), 0, Math.PI / 2 * s)); }
  box(g, .40, .02, .26, .01, b, 0, .372, .37).rotation.x = .16;
  box(g, .30, .03, .09, .012, '#2c3440', 0, .585, -.12); const r = mesh(rbox(.13, .07, .08, .03), plastic('#ff3b30', { roughness: .1, emissive: '#7a0b05' }), -.08, .63, -.12), bl = mesh(rbox(.13, .07, .08, .03), plastic('#2f8dff', { roughness: .1, emissive: '#04307a' }), .08, .63, -.12); g.add(r, bl);
  box(g, .5, .07, .06, .03, '#2c3440', 0, .15, .58); box(g, .5, .07, .06, .03, '#2c3440', 0, .15, -.58); lights(g, .16, .26, .575); lights(g, .17, .27, -.585, .032, 1);
  wheel(g, .225, .13, .33, .13, .1, '#e6ebf0'); wheel(g, .225, .13, -.33, .13, .1, '#e6ebf0'); return g;
}
function fire() {
  const g = G(), r = '#e3261f';
  box(g, .46, .10, 1.16, .04, '#3a3f49', 0, .17, 0); box(g, .5, .44, .36, .09, r, 0, .42, .40); box(g, .5, .30, .72, .05, r, 0, .36, -.18);
  box(g, .40, .17, .03, .015, M.dark(), 0, .50, .575); for (const s of [-1, 1]) { box(g, .03, .17, .19, .015, M.dark(), s * .243, .50, .42); box(g, .02, .05, .68, .01, '#ffffff', s * .25, .30, -.18); box(g, .02, .15, .26, .01, '#cfd6dd', s * .25, .42, -.34); box(g, .02, .15, .26, .01, '#cfd6dd', s * .25, .42, -.04); for (let i = 0; i < 3; i++) box(g, .012, .012, .24, .004, '#8c949c', s * .262, .38 + i * .04, -.04); g.add(at(mesh(tor(.055, .02), '#ffd23f', s * .262, .42, -.34), 0, Math.PI / 2)); }
  box(g, .22, .045, .08, .02, '#3a3f49', 0, .655, .42); g.add(mesh(rbox(.17, .07, .07, .03), plastic('#2f8dff', { roughness: .1, emissive: '#04307a' }), 0, .69, .42));
  const lad = new T.Group(); lad.position.set(0, .56, -.42); g.add(mesh(cyl(.13, .14, .07), '#ffd23f', 0, .54, -.40));
  for (const s of [-1, 1]) { const m = mesh(rbox(.035, .045, .92, .015), '#f1f4f7', s * .09, .05, .42); lad.add(m); } for (let i = 0; i < 8; i++) lad.add(at(mesh(cyl(.013, .013, .18, 10), '#f1f4f7', 0, .05, .02 + i * .115), 0, 0, Math.PI / 2)); lad.rotation.x = -.13; g.add(lad);
  box(g, .52, .08, .07, .03, '#f1f4f7', 0, .19, .58); lights(g, .16, .29, .578, .042); lights(g, .18, .28, -.545, .032, 1); box(g, .2, .06, .02, .01, '#ffd23f', 0, .29, .585);
  wheel(g, .235, .14, .36, .14, .11, '#f4f4f4'); wheel(g, .235, .14, -.18, .14, .11, '#f4f4f4'); wheel(g, .235, .14, -.44, .14, .11, '#f4f4f4'); return g;
}
function bus() {
  const g = G(), y = '#ffb51f';
  box(g, .48, .50, 1.16, .11, y, 0, .44, 0); box(g, .44, .03, .96, .015, '#ffffff', 0, .70, -.02); box(g, .46, .1, 1.1, .04, '#3a3f49', 0, .17, 0);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) box(g, .02, .17, .185, .01, M.dark(), s * .238, .53, .27 - i * .225 - .0); box(g, .02, .045, 1.02, .01, '#e2502a', s * .24, .36, 0); }
  box(g, .02, .36, .15, .01, M.dark(), .238, .42, .46);
  box(g, .39, .22, .02, .01, M.dark(), 0, .53, .578); box(g, .33, .15, .02, .01, M.dark(), 0, .54, -.578); box(g, .28, .055, .03, .015, '#ffffff', 0, .665, .565); box(g, .5, .07, .07, .03, '#3a3f49', 0, .2, .57); lights(g, .17, .33, .582, .042); lights(g, .18, .33, -.585, .034, 1);
  for (const s of [-1, 1]) { const e = box(g, .035, .1, .05, .015, '#3a3f49', s * .285, .58, .55); e.rotation.z = s * .1; }
  wheel(g, .225, .145, .34, .145, .1, '#f4f4f4'); wheel(g, .225, .145, -.34, .145, .1, '#f4f4f4'); return g;
}
function dump() {
  const g = G(), y = '#ffc51f', o = '#f0701e';
  box(g, .40, .11, 1.12, .04, '#3a3f49', 0, .24, 0); box(g, .46, .24, .30, .06, o, 0, .38, .42); box(g, .44, .26, .26, .06, o, 0, .58, .30);
  box(g, .36, .16, .02, .01, M.dark(), 0, .60, .435); for (const s of [-1, 1]) box(g, .02, .15, .17, .01, M.dark(), s * .222, .60, .30);
  const bed = new T.Group(); bed.position.set(0, .34, -.56); g.add(bed); g.userData.bed = bed; bed.rotation.x = -.10;
  bed.add(mesh(rbox(.54, .06, .74, .025), y, 0, .03, .37)); for (const s of [-1, 1]) { bed.add(mesh(rbox(.05, .28, .74, .02), y, s * .25, .16, .37)); for (let i = 0; i < 3; i++) bed.add(mesh(rbox(.03, .25, .045, .012), o, s * .282, .15, .14 + i * .22)); }
  bed.add(mesh(rbox(.54, .36, .05, .02), y, 0, .2, .735)); bed.add(mesh(rbox(.5, .045, .26, .02), y, 0, .38, .84));
  const rk = [[-.12, .14, .2, .1], [.1, .15, .24, .12], [-.02, .17, .46, .13], [.14, .13, .52, .09], [-.15, .14, .58, .1], [.03, .24, .33, .1]]; for (const [x, yy, z, r] of rk) { const m = mesh(geo('ico', () => new T.DodecahedronGeometry(1, 1)), plastic('#a9764a', { roughness: .8 }), x, yy, z); m.scale.setScalar(r); m.rotation.set(x * 9, z * 7, 1); bed.add(m); }
  box(g, .48, .09, .07, .03, '#3a3f49', 0, .27, .57); lights(g, .15, .39, .575, .045); box(g, .14, .07, .02, .01, '#3a3f49', 0, .39, .575);
  wheel(g, .235, .17, .36, .17, .13, y); wheel(g, .235, .17, -.10, .17, .13, y); wheel(g, .235, .17, -.42, .17, .13, y); return g;
}
function monster() {
  const g = G(), c = '#7b3fd6', l = '#8bea3a';
  g.add(mesh(profile('mon', [[-.50, .36], [-.52, .54], [-.10, .56], [.20, .55], [.48, .50], [.50, .36]], .40, .05, .08), c)); g.add(mesh(profile('mon2', [[-.14, .53], [-.09, .75], [.12, .75], [.26, .53]], .36, .045, .08), c));
  window_(g, [[-.09, .56], [-.055, .71], [.10, .71], [.19, .56]], 'mw', .38); const ws = box(g, .28, .18, .02, .01, M.dark(), 0, .645, .195); ws.rotation.x = -.56;
  for (const s of [-1, 1]) { const p = []; const n = 9; for (let i = 0; i < n; i++) p.push([.40 - i * .085, i % 2 ? .10 : -.0 + .02]); for (let i = n - 1; i >= 0; i--) p.push([.40 - i * .085, i % 2 ? .05 : -.045]); const f = mesh(slab('flame', p, .006, .004, .01), l, s * .206, .43, -.02); f.rotation.y = -Math.PI / 2; g.add(f); }
  box(g, .30, .05, .34, .02, '#2c3440', 0, .57, -.32); box(g, .22, .09, .16, .03, M.chrome(), 0, .575, .34); for (const s of [-1, 1]) g.add(at(mesh(cyl(.026, .026, .2), M.chrome(), s * .15, .66, -.18), -.25));
  box(g, .24, .1, .8, .04, '#2c3440', 0, .30, 0); for (const z of [-.33, .33]) { g.add(at(mesh(cyl(.035, .035, .6), M.chrome(), 0, .24, z), 0, 0, Math.PI / 2)); for (const s of [-1, 1]) { const q = mesh(cyl(.028, .028, .2), l, s * .17, .33, z); q.rotation.z = s * .35; g.add(q); } }
  lights(g, .13, .45, .515, .04); for (let i = -1; i < 2; i++) { const b = mesh(sph(.032), plastic('#fff6c9', { emissive: '#6b5a20' }), i * .1, .795, .1); g.add(b); }
  wheel(g, .32, .24, .34, .24, .2, l); wheel(g, .32, .24, -.34, .24, .2, l); return g;
}
// ---- may bay
const fuse = (key, pts, seg = 32) => geo('fu' + key, () => { const c = new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(40).map(p => new T.Vector2(Math.max(p.x, 0), p.y)); const g = new T.LatheGeometry(c, seg); g.rotateX(Math.PI / 2); return g; });
const wing = (key, pts, th, col) => { const m = mesh(slab('w' + key, pts, th, .014, .05), col); m.rotation.x = Math.PI / 2; return m; }; // pts: [x, z]
function prop(own, g, x, y, z, R, col, n = 3) { const p = new T.Group(); p.position.set(x, y, z); for (let i = 0; i < n; i++) { const b = mesh(rbox(.06, R, .016, .008), col, 0, R / 2); const h = new T.Group(); h.rotation.z = i / n * 6.283; h.add(b); p.add(h); } const c = mesh(sph(.05), '#ffd23f'); c.scale.z = 1.3; p.add(c); g.add(p); own.userData.props.push([p, 'z']); return p; }
function liner() {
  const g = G(), w = '#ffffff', b = '#1f8fe8'; const q = new T.Group(); q.position.y = .34; g.add(q);
  q.add(mesh(fuse('lin', [[0, -.62], [.05, -.58], [.115, -.36], [.15, -.1], [.155, .2], [.13, .44], [.07, .57], [0, .61]]), w));
  const belt = mesh(geo('belt', () => { const m = new T.CylinderGeometry(.158, .152, .56, 32, 1, true); m.rotateX(Math.PI / 2); return m; }), plastic(b, { side: 2 }), 0, 0, .06); belt.scale.y = .22; belt.position.y = -.035; q.add(belt);
  for (const s of [-1, 1]) { const a = wing('lin' + s, [[s * .08, -.14], [s * .08, .16], [s * .62, -.16], [s * .62, -.27]], .02, w); a.position.y = -.05; a.rotation.y = -s * .07; q.add(a); const tip = mesh(rbox(.03, .13, .1, .012), b, s * .60, .075, -.215); q.add(tip); const t = wing('lt' + s, [[s * .02, -.60], [s * .02, -.45], [s * .25, -.57], [s * .25, -.64]], .015, b); t.position.y = .03; q.add(t); const e = mesh(cyl(.062, .05, .2), b, s * .29, -.12, .02); e.rotation.x = Math.PI / 2; q.add(e); q.add(mesh(tor(.055, .014), M.chrome(), s * .29, -.12, .12)); q.add(at(mesh(cyl(.05, .05, .02), M.dark(), s * .29, -.12, .112), Math.PI / 2)); for (let i = 0; i < 7; i++) { const o = mesh(sph(.022, 12), M.dark(), s * .147, .045, .30 - i * .085); o.scale.x = .5; q.add(o); } }
  const f = mesh(slab('fin', [[-.60, .06], [-.40, .06], [-.56, .34], [-.68, .34]], .02, .012, .03), b); f.rotation.y = -Math.PI / 2; q.add(f); const cp = mesh(sph(.1), M.dark(), 0, .055, .485); cp.scale.set(.95, .5, .7); q.add(cp);
  g.add(mesh(cyl(.014, .014, .14), M.chrome(), 0, .14, .38)); wheel(g, .001, .055, .38, .055, .05, '#f4f4f4', false); for (const s of [-1, 1]) { g.add(mesh(cyl(.014, .014, .14), M.chrome(), s * .13, .15, -.08)); } wheel(g, .13, .055, -.08, .055, .06); g.userData.body = q; return g;
}
function heli() {
  const g = G(), c = '#ff7a1a'; const q = new T.Group(); g.add(q);
  const b = mesh(sph(.25), c, 0, .38, .10); b.scale.set(.9, .9, 1.15); q.add(b); const w = mesh(sph(.22), M.glass(), 0, .41, .215); w.scale.set(.92, .82, .9); q.add(w);
  const t = mesh(cyl(.035, .085, .62), c, 0, .43, -.40); t.rotation.x = -Math.PI / 2; q.add(t); const f = mesh(slab('hf', [[-.76, .36], [-.64, .42], [-.70, .64], [-.80, .64]], .02, .012, .03), '#ffffff'); f.rotation.y = -Math.PI / 2; q.add(f); box(q, .26, .02, .09, .01, '#ffffff', 0, .44, -.62);
  const tr = new T.Group(); tr.position.set(.05, .52, -.71); for (let i = 0; i < 2; i++) { const m = mesh(rbox(.012, .24, .035, .005), '#2c3440'); m.rotation.x = i * Math.PI / 2; tr.add(m); } tr.add(mesh(sph(.024, 12), '#ffd23f')); q.add(tr); g.userData.props.push([tr, 'x']);
  q.add(mesh(cyl(.035, .06, .12), '#3a3f49', 0, .64, .04)); box(q, .2, .07, .3, .03, '#ffffff', 0, .59, .02); const r = new T.Group(); r.position.set(0, .71, .04); for (let i = 0; i < 4; i++) { const h = new T.Group(); h.rotation.y = i * Math.PI / 2; h.add(mesh(rbox(.56, .016, .075, .007), i % 2 ? '#ffd23f' : '#2c3440', .3)); r.add(h); } r.add(mesh(sph(.05), M.chrome())); q.add(r); g.userData.props.push([r, 'y']);
  for (const s of [-1, 1]) { const k = mesh(capg(.022, .56), '#3a3f49', s * .17, .03, .08); k.rotation.x = Math.PI / 2; g.add(k); for (const z of [-.06, .22]) { const l = mesh(cyl(.016, .016, .18), M.chrome(), s * .145, .11, z); l.rotation.z = s * .28; g.add(l); } const d = mesh(cyl(.075, .075, .02), '#ffffff', s * .222, .33, .02); d.rotation.z = Math.PI / 2; q.add(d); }
  g.userData.body = q; return g;
}
function biplane() {
  const g = G(), c = '#f2c200', r = '#e23b2e'; const q = new T.Group(); q.position.y = .32; q.rotation.x = -.06; g.add(q);
  q.add(mesh(fuse('bi', [[0, -.58], [.03, -.56], [.075, -.3], [.13, 0], [.145, .22], [.13, .38], [0, .40]]), r)); const nose = mesh(cyl(.135, .135, .1), M.chrome(), 0, 0, .36); nose.rotation.x = Math.PI / 2; q.add(nose);
  box(q, 1.16, .03, .24, .015, c, 0, .30, .14); box(q, 1.02, .03, .22, .015, c, 0, -.07, .12); for (const s of [-1, 1]) { for (const x of [.42, .16]) for (const z of [.06, .20]) q.add(mesh(cyl(.011, .011, .36, 10), '#f4f4f4', s * x, .12, z)); const m = mesh(cyl(.07, .07, .006), '#ffffff', s * .43, .318, .14); q.add(m); const m2 = mesh(cyl(.04, .04, .008), r, s * .43, .32, .14); q.add(m2); }
  box(q, .42, .022, .13, .01, c, 0, .03, -.52); const f = mesh(slab('bf', [[-.62, .02], [-.44, .02], [-.5, .22], [-.6, .22]], .02, .012, .04), c); f.rotation.y = -Math.PI / 2; q.add(f);
  q.add(mesh(tor(.07, .02), '#5b3a1e', 0, .125, -.06)).children.at(-1).rotation.x = Math.PI / 2; const h = mesh(sph(.075), '#8a5a2b', 0, .175, -.06); q.add(h); const gg = mesh(sph(.05), M.glass(), 0, .18, -.015); gg.scale.set(1.2, .6, .7); q.add(gg);
  prop(g, q, 0, 0, .43, .24, '#8a5a2b', 2); for (const s of [-1, 1]) { const l = mesh(cyl(.014, .014, .2), M.chrome(), s * .11, .16, .16); l.rotation.z = s * .4; g.add(l); } wheel(g, .15, .085, .16, .085, .05, c); g.userData.body = q; return g;
}
function jet() {
  const g = G(), c = '#2f6fd6', w = '#f4f7fa'; const q = new T.Group(); q.position.y = .28; g.add(q);
  q.add(mesh(fuse('jet', [[.075, -.56], [.10, -.5], [.125, -.2], [.12, .1], [.08, .4], [.02, .66], [0, .68]]), c)); const n = mesh(fuse('jn', [[.075, .42], [.045, .56], [.015, .67], [0, .69]]), '#ff5a36'); n.scale.set(1.04, 1.04, 1.01); q.add(n);
  const cp = mesh(sph(.1), M.glass(), 0, .10, .20); cp.scale.set(.75, .75, 1.9); q.add(cp);
  for (const s of [-1, 1]) { const a = wing('jet' + s, [[s * .07, -.40], [s * .07, .18], [s * .52, -.30], [s * .52, -.42]], .018, w); a.position.y = -.02; q.add(a); const t = wing('jtt' + s, [[s * .05, -.62], [s * .05, -.46], [s * .27, -.60], [s * .27, -.68]], .014, w); q.add(t); const f = mesh(slab('jf', [[-.62, .03], [-.36, .03], [-.56, .28], [-.66, .28]], .015, .01, .03), '#ff5a36', s * .08, .05); f.rotation.set(0, -Math.PI / 2, 0); f.rotation.x = 0; const h = new T.Group(); h.rotation.z = -s * .22; h.add(f); q.add(h); const e = mesh(rbox(.09, .12, .34, .03), w, s * .13, -.03, .02); q.add(e); const st = mesh(slab('st6', starPts(.07, .032), .004, .003, .004), '#ffd23f', s * .30, .012, -.24); st.rotation.x = -Math.PI / 2; q.add(st); const mi = mesh(capg(.022, .2), '#ff5a36', s * .53, -.02, -.32); mi.rotation.x = Math.PI / 2; q.add(mi); }
  const ex = mesh(cyl(.085, .07, .1), M.chrome(), 0, 0, -.58); ex.rotation.x = Math.PI / 2; q.add(ex); q.add(at(mesh(cyl(.06, .06, .02), plastic('#ffb01f', { emissive: '#ff7a00', emissiveIntensity: .8 }), 0, 0, -.63), Math.PI / 2));
  g.add(mesh(cyl(.012, .012, .14), M.chrome(), 0, .11, .30)); wheel(g, .001, .05, .30, .05, .045, '#f4f4f4', false); for (const s of [-1, 1]) g.add(mesh(cyl(.012, .012, .14), M.chrome(), s * .13, .11, -.16)); wheel(g, .13, .05, -.16, .05, .05); g.userData.body = q; return g;
}
function rocket() {
  const g = G(), r = '#f0402f'; const q = new T.Group(); g.add(q); const up = m => { m.rotation.x = -Math.PI / 2; return m; };
  q.add(up(mesh(fuse('rk', [[.11, .12], [.155, .2], [.20, .42], [.195, .66], [.13, .90], [.0, 1.06]]), '#ffffff'))); const n = up(mesh(fuse('rn', [[.158, .82], [.12, .92], [.05, 1.03], [0, 1.07]]), r)); n.scale.setScalar(1.012); n.scale.z = 1; q.add(n); q.add(mesh(sph(.03, 14), '#ffd23f', 0, 1.08));
  for (const [y, R] of [[.70, .185], [.30, .182]]) q.add(at(mesh(tor(R, .016), r, 0, y), Math.PI / 2)); q.add(mesh(tor(.075, .02), M.gold(), 0, .56, .195)); const w = mesh(sph(.07), M.glass(), 0, .56, .185); w.scale.z = .5; q.add(w); q.add(mesh(tor(.04, .012), M.gold(), 0, .40, .198)); const w2 = mesh(sph(.036), M.glass(), 0, .40, .195); w2.scale.z = .4; q.add(w2);
  for (let i = 0; i < 4; i++) { const h = new T.Group(); h.rotation.y = i * Math.PI / 2 + Math.PI / 4; h.add(mesh(slab('rf', [[.13, .42], [.13, .16], [.34, .02], [.35, .14], [.26, .32]], .03, .014, .06), r)); q.add(h); } q.add(mesh(cyl(.11, .14, .1), M.chrome(), 0, .10)); const f = mesh(sph(.09), plastic('#ffb01f', { emissive: '#ff7a00', emissiveIntensity: .7 }), 0, .05); f.scale.y = .7; q.add(f); g.userData.body = q; return g;
}
function balloon() {
  const g = G(), cs = ['#ff4d4d', '#ffd23f', '#35b6e8', '#ffffff']; const q = new T.Group(); g.add(q);
  const pts = new T.SplineCurve([[.07, .42], [.15, .50], [.30, .68], [.335, .86], [.25, 1.05], [.10, 1.13], [0, 1.145]].map(p => new T.Vector2(...p))).getPoints(24);
  for (let i = 0; i < 12; i++) { const m = mesh(geo('bl' + i, () => { const L = new T.LatheGeometry(pts, 5, i / 12 * 6.2832, 6.2832 / 12); const p = L.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), a = Math.atan2(x, z), u = ((a / 6.2832 * 12) % 1 + 1) % 1, s = 1 + .055 * Math.sin(u * Math.PI); p.setX(k, x * s); p.setZ(k, z * s); } L.computeVertexNormals(); return L; }), plastic(cs[i % 4], { side: 2 })); q.add(m); }
  q.add(mesh(tor(.075, .014), '#a86a35', 0, .42)).children.at(-1).rotation.x = Math.PI / 2; for (const a of [0, 1, 2, 3]) { const t = a * Math.PI / 2 + Math.PI / 4; const l = mesh(cyl(.006, .006, .22, 6), '#7a4a20', Math.cos(t) * .085, .31, Math.sin(t) * .085); q.add(l); }
  const bk = plastic('#c98a4b', { roughness: .7 }); q.add(mesh(cyl(.13, .10, .19), bk, 0, .12)); for (const y of [.05, .10, .15]) q.add(at(mesh(tor(.11 + y * .1, .012), plastic('#a86a35', { roughness: .7 }), 0, y), Math.PI / 2)); q.add(at(mesh(tor(.13, .022), '#7a4a20', 0, .215), Math.PI / 2)); const f = mesh(sph(.03), plastic('#ffb01f', { emissive: '#ff7a00' }), 0, .36); f.scale.y = 1.6; q.add(f); g.userData.body = q; return g;
}
// ---- xe dot 2
function taxi() {
  const g = G(), y = '#ffc81f', k = '#23262e';
  g.add(mesh(profile('tx', [[-.56, .13], [-.57, .33], [-.50, .37], [.24, .37], [.52, .32], [.57, .13]], .46, .05, .09), y)); g.add(mesh(profile('tx2', [[-.42, .34], [-.33, .58], [.05, .58], [.25, .34]], .42, .05, .09), y));
  window_(g, [[-.36, .37], [-.29, .54], [-.13, .54], [-.13, .37]], 'tw1', .445); window_(g, [[-.09, .37], [-.09, .54], [.03, .54], [.17, .37]], 'tw2', .445);
  const ws = box(g, .33, .20, .02, .01, M.dark(), 0, .465, .168); ws.rotation.x = -.72; const rw = box(g, .33, .20, .02, .01, M.dark(), 0, .465, -.40); rw.rotation.x = .40;
  for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) box(g, .012, .032, .034, .003, (i + j) % 2 ? k : '#ffffff', s * .234, .285 - j * .032, .19 - i * .034); box(g, .035, .06, .05, .015, y, s * .25, .40, .16); }
  box(g, .20, .02, .12, .008, k, 0, .60, -.14); const sg = mesh(rbox(.22, .09, .09, .025), plastic('#fff4c4', { emissive: '#7a5a10' }), 0, .645, -.14); g.add(sg); for (let i = 0; i < 6; i++) for (const z of [-.187, -.093]) box(g, .028, .028, .008, .003, i % 2 ? '#ffffff' : k, -.07 + i * .028, .645, z);
  box(g, .5, .07, .06, .03, k, 0, .15, .58); box(g, .5, .07, .06, .03, k, 0, .15, -.58); box(g, .2, .06, .02, .008, k, 0, .245, .572); lights(g, .17, .26, .575); lights(g, .17, .27, -.585, .032, 1);
  wheel(g, .225, .13, .33, .13, .1, '#e6ebf0'); wheel(g, .225, .13, -.33, .13, .1, '#e6ebf0'); return g;
}
// trai tim do thay cho dau chu thap do (bieu tuong chu thap do duoc bao ho)
const heart = (g, x, y, z, s, ry) => { const m = mesh(geo('heart' + s, () => { const h = new T.Shape(); h.moveTo(0, -s * .48); h.bezierCurveTo(-s * .75, -s * .02, -s * .5, s * .5, -s * .2, s * .46); h.bezierCurveTo(-s * .06, s * .44, 0, s * .32, 0, s * .24); h.bezierCurveTo(0, s * .32, s * .06, s * .44, s * .2, s * .46); h.bezierCurveTo(s * .5, s * .5, s * .75, -s * .02, 0, -s * .48); const e = new T.ExtrudeGeometry(h, { depth: .01, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 14 }); e.translate(0, 0, -.005); return smoothNormals(e, 40); }), '#ef3b33', x, y, z); m.rotation.y = ry; g.add(m); };
function ambulance() {
  const g = G(), w = '#ffffff', r = '#ef3b33';
  box(g, .46, .1, 1.12, .04, '#3a3f49', 0, .17, 0); box(g, .5, .52, .72, .07, w, 0, .46, -.20); g.add(mesh(profile('am', [[.10, .16], [.10, .58], [.24, .58], [.40, .40], [.56, .36], [.58, .16]], .46, .05, .08), w));
  const ws = box(g, .36, .20, .02, .01, M.dark(), 0, .50, .345); ws.rotation.x = -.72; for (const s of [-1, 1]) { box(g, .02, .14, .15, .01, M.dark(), s * .228, .47, .215); box(g, .015, .07, .70, .006, r, s * .252, .33, -.20); box(g, .015, .07, .40, .006, r, s * .232, .29, .36); heart(g, s * .254, .54, -.22, .19, Math.PI / 2 * s); }
  box(g, .16, .10, .08, .03, w, 0, .73, .06); for (const [x, c, e] of [[-.13, '#ff3b30', '#7a0b05'], [.13, '#2f8dff', '#04307a']]) g.add(mesh(rbox(.12, .075, .09, .03), plastic(c, { roughness: .1, emissive: e }), x, .755, .06));
  heart(g, 0, .50, -.566, .19, Math.PI); box(g, .5, .07, .06, .03, '#3a3f49', 0, .17, .585); box(g, .5, .07, .06, .03, '#3a3f49', 0, .17, -.57); lights(g, .16, .29, .585, .042); lights(g, .18, .28, -.565, .034, 1); box(g, .18, .05, .02, .01, '#3a3f49', 0, .28, .59);
  wheel(g, .225, .14, .35, .14, .1, '#f4f4f4'); wheel(g, .225, .14, -.36, .14, .1, '#f4f4f4'); return g;
}
function garbage() {
  const g = G(), c = '#35a852', d = '#1f7a3a';
  box(g, .42, .1, 1.14, .04, '#3a3f49', 0, .19, 0); box(g, .48, .42, .32, .07, '#ffffff', 0, .44, .40); box(g, .40, .17, .02, .01, M.dark(), 0, .52, .562); for (const s of [-1, 1]) box(g, .02, .16, .17, .01, M.dark(), s * .238, .52, .41); box(g, .46, .05, .30, .02, c, 0, .665, .40);
  g.add(mesh(profile('gb', [[.20, .24], [.20, .66], [.10, .72], [-.30, .72], [-.38, .66], [-.38, .24]], .52, .04, .08), c)); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) box(g, .025, .40, .04, .012, d, s * .262, .46, .12 - i * .13); }
  g.add(mesh(profile('gb2', [[-.36, .22], [-.36, .74], [-.52, .70], [-.62, .46], [-.58, .22]], .50, .04, .08), d)); box(g, .40, .20, .05, .015, '#2c3440', 0, .40, -.605).rotation.x = -.16; box(g, .46, .04, .10, .015, '#ffd23f', 0, .25, -.61); const bag = mesh(sph(.10), '#2c3440', .06, .40, -.60); bag.scale.set(1, .8, .7); g.add(bag); const b2 = mesh(sph(.075), '#5b6472', -.10, .38, -.60); b2.scale.set(1, .85, .7); g.add(b2);
  g.add(mesh(rbox(.1, .05, .06, .02), plastic('#ff9a1f', { emissive: '#7a3a00' }), 0, .71, .40)); box(g, .5, .08, .06, .03, '#3a3f49', 0, .22, .57); lights(g, .17, .33, .565, .042); wheel(g, .225, .145, .38, .145, .11, '#ffd23f'); wheel(g, .225, .145, -.10, .145, .11, '#ffd23f'); wheel(g, .225, .145, -.42, .145, .11, '#ffd23f'); return g;
}
function mixer() {
  const g = G(), c = '#2f8fe0', o = '#ff8a1f';
  box(g, .40, .11, 1.14, .04, '#3a3f49', 0, .22, 0); box(g, .46, .44, .30, .08, c, 0, .47, .42); box(g, .38, .18, .02, .01, M.dark(), 0, .56, .572); for (const s of [-1, 1]) box(g, .02, .16, .16, .01, M.dark(), s * .228, .56, .43); box(g, .34, .20, .10, .03, '#ffffff', 0, .36, .20); box(g, .30, .26, .10, .03, '#ffffff', 0, .40, -.42);
  const dr = new T.Group(); dr.position.set(0, .57, -.12); dr.rotation.x = .28; g.add(dr); const drum = mesh(fuse('mx', [[.0, -.44], [.10, -.43], [.13, -.36], [.24, -.06], [.255, .06], [.20, .26], [.08, .33], [0, .335]]), '#ffffff'); dr.add(drum);
  // soc cam xoan quanh bon
  dr.add(mesh(geo('mxs', () => { const P = [], prof = z => { const K = [[-.42, .105], [-.36, .135], [-.06, .245], [.06, .26], [.26, .205], [.32, .10]]; for (let i = 0; i < K.length - 1; i++) if (z <= K[i + 1][0]) { const t = (z - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i][1] + (K[i + 1][1] - K[i][1]) * t; } return .1; }; for (let i = 0; i <= 80; i++) { const z = -.38 + i / 80 * .66, a = i / 80 * Math.PI * 4, r = prof(z); P.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, z)); } return new T.TubeGeometry(new T.CatmullRomCurve3(P), 130, .022, 8); }), o)); dr.add(at(mesh(tor(.115, .022), o, 0, 0, -.43)), at(mesh(cyl(.09, .09, .02), M.dark(), 0, 0, -.437), Math.PI / 2));
  const ch = box(g, .14, .03, .24, .012, o, 0, .47, -.66); ch.rotation.x = -.75; box(g, .46, .08, .06, .03, '#3a3f49', 0, .24, .57); lights(g, .16, .36, .572, .042); box(g, .15, .05, .02, .01, '#ffffff', 0, .36, .575);
  wheel(g, .225, .145, .40, .145, .11, o); wheel(g, .225, .145, -.12, .145, .11, o); wheel(g, .225, .145, -.44, .145, .11, o); return g;
}
function excavator() {
  const g = G(), y = '#ffb61f', k = '#3a3f49';
  for (const s of [-1, 1]) { g.add(mesh(profile('ex', [[-.40, .02, .1], [-.46, .13, .1], [-.38, .24, .1], [.34, .24, .1], [.42, .13, .1], [.36, .02, .1]], .15, .025, .1), M.rubber(), s * .215)); for (let i = 0; i < 13; i++) { box(g, .165, .016, .032, .006, '#4a4e58', s * .215, .245, -.36 + i * .058); } for (let i = 0; i < 4; i++) g.add(at(mesh(cyl(.062, .062, .172), i % 3 ? '#aab2bb' : y, s * .215, .125, -.29 + i * .18), 0, 0, Math.PI / 2)); }
  box(g, .30, .12, .46, .04, k, 0, .20, 0); g.add(mesh(cyl(.17, .19, .07), k, 0, .28, 0)); box(g, .50, .13, .62, .05, y, 0, .37, -.06); box(g, .46, .19, .24, .06, y, 0, .49, -.25); for (let i = 0; i < 4; i++) box(g, .30, .015, .012, .004, k, 0, .45 + i * .032, -.374); g.add(mesh(cyl(.024, .024, .12), M.chrome(), .15, .63, -.27));
  box(g, .22, .34, .28, .05, y, -.125, .58, .07); box(g, .17, .19, .02, .01, M.dark(), -.125, .62, .212); box(g, .02, .19, .18, .01, M.dark(), -.238, .62, .07); box(g, .02, .19, .18, .01, M.dark(), -.012, .62, .07);
  const bm = (a, b, w, h, c) => { const A = new T.Vector3(.10, ...a), B = new T.Vector3(.10, ...b), m = mesh(rbox(w, h, +A.distanceTo(B).toFixed(3), .02), c); m.position.copy(A).add(B).multiplyScalar(.5); m.lookAt(B); g.add(m); return m; }; bm([.42, .16], [.80, .36], .085, .10, y); bm([.82, .32], [.72, .60], .08, .095, y); bm([.76, .58], [.36, .66], .07, .085, y); bm([.52, .24], [.70, .42], .04, .04, M.chrome()); bm([.84, .42], [.76, .56], .035, .035, M.chrome());
  for (const [yy, z] of [[.81, .34], [.74, .60], [.37, .66]]) g.add(at(mesh(cyl(.035, .035, .11), k, .10, yy, z), 0, 0, Math.PI / 2)); g.add(mesh(profile('bk', [[.62, .38], [.48, .32], [.44, .20], [.52, .11], [.64, .14], [.56, .22], [.60, .30], [.70, .32]], .22, .02, .04), k, .10)); for (let i = 0; i < 4; i++) { const t = mesh(cyl(.004, .018, .06, 8), '#e6ebf0', .025 + i * .05, .135, .66); t.rotation.x = 1.3; g.add(t); }
  const l = mesh(sph(.032), plastic('#fff6c9', { emissive: '#6b5a20' }), -.19, .77, .17), l2 = mesh(sph(.032), plastic('#fff6c9', { emissive: '#6b5a20' }), -.06, .77, .17); g.add(l, l2); return g;
}
function tractor() {
  const g = G(), r = '#e5392f', y = '#ffd23f', k = '#3a3f49';
  box(g, .20, .14, .92, .04, k, 0, .26, .06); box(g, .28, .24, .52, .07, r, 0, .42, .30); box(g, .22, .20, .02, .01, k, 0, .41, .562); for (let i = 0; i < 4; i++) box(g, .20, .012, .01, .004, '#aab2bb', 0, .35 + i * .04, .576); lights(g, .085, .50, .565, .034); for (const s of [-1, 1]) { box(g, .012, .04, .40, .005, y, s * .142, .45, .30); for (let i = 0; i < 3; i++) box(g, .012, .012, .16, .004, k, s * .143, .36 + i * .028, .36); }
  g.add(mesh(cyl(.022, .022, .26), M.chrome(), .07, .66, .38)); g.add(mesh(cyl(.03, .03, .04), k, .07, .74, .38)); box(g, .34, .07, .40, .03, r, 0, .33, -.20); box(g, .24, .07, .20, .03, k, 0, .44, -.24); box(g, .24, .20, .06, .03, k, 0, .54, -.33);
  for (const x of [-.18, .18]) for (const z of [-.40, .02]) g.add(mesh(cyl(.015, .015, .50), k, x, .62, z)); box(g, .46, .05, .54, .025, r, 0, .885, -.19); const st = mesh(tor(.075, .013), k, 0, .60, -.02); st.rotation.x = -.7; g.add(st); const sc = mesh(cyl(.012, .012, .16), k, 0, .55, .03); sc.rotation.x = -.6; g.add(sc);
  for (const s of [-1, 1]) { const f = mesh(geo('fend', () => { const c = new T.CylinderGeometry(.275, .275, .17, 24, 1, true, .2, 2.5); c.rotateZ(Math.PI / 2); return c; }), plastic(r, { side: 2 }), s * .265, .26, -.24); g.add(f); }
  wheel(g, .275, .235, -.24, .235, .15, y); wheel(g, .20, .135, .40, .135, .10, y); box(g, .06, .05, .12, .02, k, 0, .26, -.45); return g;
}
const RAW = { racecar: race, policecar: police, firetruck: fire, bus, dumptruck: dump, monstertruck: monster, airplane: liner, helicopter: heli, biplane, jet, rocket, balloon, taxi, ambulance, garbagetruck: garbage, mixer, excavator, tractor };
export const VEHICLES = Object.fromEntries(Object.entries(RAW).map(([k, f]) => [k, (gold) => { const g = f(); const u = g.userData, keep = new Set([...u.wheels, ...u.props.map(p => p[0]), ...(u.bed ? [u.bed] : [])]); if (gold) goldify(g); mergeGroup(g, keep); return g; }]));
export const goldify = g => { g.traverse(m => { if (m.isMesh && !['#25262b', '#2c3440', '#9fd8f5'].includes('#' + m.material.color.getHexString())) m.material = M.gold(); }); return g; };
