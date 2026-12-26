// Tieng Anh: nghe, xem do vat 3D, nhac lai, roi tim dung vat
import { T, plastic, mesh, rbox, cyl, tor, M, shadow, lerp, rint, pick, shuffle, ease, TAU } from '../core.js';
import { Screen } from '../app.js';
import { room, lights, frame, makeToy, spin, fitScale } from '../world.js';
import { card, label, rr } from '../hud.js';
import { EN_LESSONS, TOYS, THINGS, COLORS } from '../data.js';
import { Count } from './count.js';
const PC = ['#ff5a3c', '#2f9be8', '#47b84b', '#ff9d1f'];
export const itemsOf = L => L.colors ? L.colors.map(c => ({ k: 'c_' + c, en: c, vi: COLORS[c][0], make: () => makeToy('ball', false, COLORS[c][1]) })) : L.words.map(w => ({ k: w, en: (TOYS[w] || THINGS[w])[1], vi: (TOYS[w] || THINGS[w])[0], make: () => makeToy(w) }));
export class English extends Screen {
  enter() {
    const s = this.scene; s.background = new T.Color('#9fdcc4'); s.add(room({ theme: 'mint', rug: '#ff9d5c' })); lights(s, { area: 3.8 }); this.g = new T.Group(); s.add(this.g); this.au.play('learn'); const P = this.app.P, L = this.L = EN_LESSONS[P.lesson % EN_LESSONS.length], W = this.W4 = itemsOf(L), seen = w => (P.en[w.k] || 0) >= 3; this.q = 0;
    this.plan = []; const intro = w => seen(w) ? [] : [['intro', w]]; this.plan.push(...intro(W[0]), ...intro(W[1]), ['quiz', pick(W.slice(0, 2)), W.slice(0, 2)], ...intro(W[2]), ...intro(W[3])); const a = pick(W.slice(2)); this.plan.push(['quiz', a, shuffle([a, ...shuffle(W.filter(x => x !== a)).slice(0, 2)])]); const b = pick(W.filter(x => x !== a)); this.plan.push(['quiz', b, shuffle([b, ...shuffle(W.filter(x => x !== b)).slice(0, 2)])]); this.i = -1; this.wait(.2).then(() => this.next());
  }
  layout(W, H, h, u) {
    const S = h.safe, land = W > H * 1.15; frame(this.cam, W, H, { at: [0, .68, .5], w: this.mode === 'intro' ? 1.65 : land ? 3.7 : 2.7, h: this.mode === 'intro' ? 1.7 : land ? 1.9 : 3.0, dir: [0, this.mode === 'intro' || land ? .24 : .62, 1], top: S.t + 62 * u, bottom: S.b + (land ? 120 : 210) * u }); this.app.topbar(); if (this.over) return Count.prototype.endBtns.call(this, W, H, h, u);
    const yb = H - S.b - 50 * u; h.round('say', 'speaker', S.l + 46 * u, yb, 30 * u, '#35b6e8', () => this.ask()); const w = this.cur; if (!w) return; const cw = Math.min(W - 40 * u, 430 * u), ch = (land ? 92 : 104) * u;
    if (this.mode === 'intro') { h.custom('word', W / 2 - cw / 2, yb - (land ? 48 : 158) * u, cw, ch, (c, ww, hh, o) => { card(c, ww, hh, 26 * u, '#ffffff', o.press); label(c, w.en, 0, -hh * .13, 42 * u, { color: '#1f6fc4', max: ww * .9 }); label(c, w.vi, 0, hh * .29, 20 * u, { color: '#a08050', max: ww * .9 }); }, () => { this.au.fx('tap'); this.say('en:' + w.k); }); h.round('next', 'next', W - S.r - 56 * u, yb, 38 * u, '#49b34e', () => { this.au.fx('tap'); this.next(); }, { pulse: !!this.ready, anim: true, dim: !this.ready, off: !this.ready }); }
    else h.custom('word', W / 2 - cw / 2, yb - (land ? 40 : 158) * u, cw, 76 * u, (c, ww, hh, o) => { card(c, ww, hh, 24 * u, '#ffffff', o.press); label(c, w.en + ' ?', 0, 0, 36 * u, { color: '#1f6fc4', max: ww * .9 }); }, () => this.ask());
  }
  ped(x, i, r = .52, z = .5) { const p = mesh(cyl(r, r * 1.08, .12, 44), PC[i % 4], x, .1, z); const t = mesh(tor(r, .025, 8, 44), M.gold(), 0, .06); t.rotation.x = Math.PI / 2; p.add(t); this.g.add(shadow(p)); return p; }
  place(w, x, s, d = 0, z = .5) { const o = w.make(); s *= fitScale[w.k] || 1; o.userData.s = s; o.userData.w = w; o.position.set(x, .16, z); o.rotation.y = o.userData.r = w.k === 'fish' ? -1.15 : -.45; o.scale.setScalar(.01); this.g.add(o); this.tw.to(.5, q => o.scale.setScalar(Math.max(.01, s * q)), { e: ease.back, delay: d }); return o; }
  ask() { if (this.askK) this.say(this.askK); this.idle = 0; }
  next() { this.i++; this.miss = 0; this.help = 0; this.g.clear(); this.items = []; const st = this.plan[this.i]; if (!st) return this.finish(); const [m, w, opts] = st; this.mode = m; this.cur = w; this.ready = false; this.busy = false;
    if (m === 'intro') { this.ped(0, this.i, .62); this.items = [this.place(w, 0, .86)]; this.app.layout(); this.askK = ['en:this_' + w.k, 'en:' + w.k, 'vi:' + w.k]; const me = this.i; this.wait(.45).then(() => { const d = this.say(['en:this_' + w.k, 'en:' + w.k, 'vi:' + w.k, 'en:yourturn']); this.app.P.en[w.k] = (this.app.P.en[w.k] || 0) + 1; return this.wait(d + .2); }).then(() => { if (this.i !== me) return; this.ready = true; this.app.layout(); }); }
    else { const n = opts.length, land = this.app.W > this.app.H * 1.15, tri = n === 3 && !land; opts.forEach((o, i) => { const x = tri ? [-.66, .66, 0][i] : (i - (n - 1) / 2) * (n === 2 ? 1.36 : 1.16), z = tri ? [1.15, 1.15, -.25][i] : .5; this.ped(x, i, n === 2 || tri ? .56 : .5, z); this.items.push(this.place(o, x, n === 2 || tri ? .84 : .74, i * .12, z)); }); this.app.layout(); this.askK = ['en:where_' + w.k]; this.wait(.6).then(() => this.ask()); }
  }
  down(x, y) {
    if (this.over || this.busy) return; const o = this.near(x, y, this.items, 95 * this.hud.u, .4); if (!o) return; this.idle = 0; const w = o.userData.w; if (this.mode === 'intro') { this.hop(o, .25); this.say('en:' + w.k); if (TOYS[w.k]) this.au.toy(w.k); return; }
    if (w === this.cur) { this.busy = true; this.au.fx('good'); this.hop(o, .4, .6); this.tw.to(.7, q => o.rotation.y = o.userData.r + q * TAU); this.conf.burst(o.position.x, .9, .7, 3); const P = this.app.P; if (!this.miss) P.en[w.k] = (P.en[w.k] || 0) + 1; this.say(['en:' + w.k, 'en:p' + rint(1, 4)]); const p = this.xy(o, .4); this.app.star(p[0], p[1], () => this.say('vi:coin', { queue: true })); this.wait(2.3).then(() => this.next()); }
    else { this.miss++; if (this.miss > 1) this.help = 1; this.au.fx('no'); const x0 = o.userData.x0 ??= o.position.x; this.tw.to(.45, (q, k) => o.position.x = x0 + Math.sin(k * 28) * .05 * (1 - k)); this.say(['en:' + w.k, 'en:t1', 'en:where_' + this.cur.k]); }
  }
  finish() { this.over = true; this.app.P.lesson++; this.app.save(); const b = this.b = makeToy('bami'); b.scale.setScalar(1.05); b.position.set(0, .03, .4); this.g.add(b); this.hud.confetti(70); this.au.fx('fanfare'); this.mode = 'end'; this.app.layout(); }
  update(dt, t) { if (this.over) { this.b.position.y = .03 + Math.abs(Math.sin(t * 4)) * .2; this.b.rotation.y = Math.sin(t * 2) * .3; return; } for (const o of this.items || []) { if (!this.busy && this.mode === 'intro') o.rotation.y = o.userData.r + Math.sin(t * .9) * .5; spin(o, dt, 0, 9); if (this.help && o.userData.w === this.cur) o.rotation.z = Math.sin(t * 7) * .1; } this.idle = (this.idle || 0) + dt; if (this.idle > 7 && this.mode === 'quiz' && !this.busy) this.ask(); }
}
