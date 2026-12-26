// Khung chinh: vong lap ve, luu ho so, thuong sao va xu, chuyen man
import { T, clamp, damp, freeScene } from './core.js';
import { roomEnv } from './env.js';
import { Hud, star, coin, label, pill, card, rr, egg } from './hud.js';
import { Audio_ } from './audio.js';
import { Tweens, Confetti, makeToy } from './world.js';
import { SETS, SETOF, TOYS } from './data.js';
export const KEY = 'bamiToyEggs.v1';
export const PCOL = ['#ff7a3c', '#35b6e8', '#7bc93f', '#ff6fae'];
export const newPlayer = (name, i = 0) => ({ id: 'p' + Date.now().toString(36) + i, name, color: PCOL[i % 4], coins: 0, stars: 0, total: 0, eggs: 0, dup: 0, toys: {}, last: null, w: {}, c: { lvl: 0, ok: 0 }, en: {}, lesson: 0, best: {}, form: 'lower' });
export class Screen {
  constructor(app) { this.app = app; this.hud = app.hud; this.au = app.audio; this.scene = new T.Scene(); this.scene.environment = app.env; this.scene.environmentIntensity = .56; this.cam = new T.PerspectiveCamera(30, 1, .1, 80); this.tw = new Tweens(); this.t = 0; this.alive = true; this.conf = new Confetti(this.scene); }
  enter() { } layout() { } update() { } down() { } move() { } up() { } exit() { }
  // dem gio trong man: tu huy khi roi man
  wait(s) { return this.tw.wait(s).then(() => this.alive ? true : new Promise(() => { })); }
  say(k, o) { return this.au.say(k, o); }
  ray(x, y) { this.cam.updateMatrixWorld(); const v = new T.Vector2(x / this.app.W * 2 - 1, 1 - y / this.app.H * 2); this.app.rc.setFromCamera(v, this.cam); return this.app.rc; }
  pickObj(x, y, objs) { const h = this.ray(x, y).intersectObjects(objs, true)[0]; if (!h) return null; let o = h.object; while (o && !objs.includes(o)) o = o.parent; return o; }
  // cham de dai cho ngon tay be: lay vat gan nhat tren man hinh trong ban kinh px
  near(x, y, objs, px = 70, dy = .4) { let b = null, bd = px; for (const o of objs) { const p = this.xy(o, dy * o.scale.y); const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = o; } } return this.pickObj(x, y, objs) || b; }
  xy(o, dy = 0) { this.cam.updateMatrixWorld(); const v = o.isVector3 ? o.clone() : o.getWorldPosition(new T.Vector3()); v.y += dy; v.project(this.cam); return [(v.x + 1) / 2 * this.app.W, (1 - v.y) / 2 * this.app.H]; }
  hop(o, h = .3, d = .45) { const y = o.userData.y0 ??= o.position.y; return this.tw.to(d, (e, k) => { o.position.y = y + Math.sin(k * Math.PI) * h; const q = Math.sin(k * Math.PI * 2) * .1; o.scale.y = (o.userData.s ?? o.scale.x) * (1 + q); }, { e: k => k }); }
}
export class App {
  constructor({ gl, hud, raf = globalThis.requestAnimationFrame?.bind(globalThis), context }) {
    this.canvas = gl; const r = this.r = new T.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance', context }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.04;
    this.env = roomEnv(r); this.hud = new Hud(hud); this.audio = new Audio_(); this.rc = new T.Raycaster(); this.screens = {}; this.raf = raf; this.pr = Math.min(globalThis.devicePixelRatio || 1, 2); this.ft = []; this.load(); this.fade = 0;
    gl.addEventListener?.('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); gl.addEventListener?.('webglcontextrestored', () => { this.lost = false; });
  }
  load() { let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { } if (!d?.players?.length) d = { v: 1, cur: 0, players: [newPlayer('Bami')], set: { music: 2, voice: true, sfx: true } }; this.db = d; d.players = d.players.map((p, i) => ({ ...newPlayer(p.name, i), ...p })); Object.assign(this.audio.set, d.set); }
  save() { this.db.set = { ...this.audio.set }; try { localStorage.setItem(KEY, JSON.stringify(this.db)); } catch { } }
  get P() { return this.db.players[clamp(this.db.cur, 0, this.db.players.length - 1)]; }
  owned(set) { return (set ? set.toys : SETS.flatMap(s => s.toys)).filter(t => this.P.toys[t]); }
  gold(id) { return (this.P.toys[id] || 0) > 1; }
  resize(W, H) { this.W = W; this.H = H; this.r.setPixelRatio(this.pr); this.r.setSize(W, H, false); this.hud.resize(W, H, Math.min(globalThis.devicePixelRatio || 1, 2)); this.layout(); }
  layout() { if (!this.cur) return; this.hud.clear(); this.cur.layout(this.W, this.H, this.hud, this.hud.u); this.hud.dirty = true; }
  go(name, params = {}) { const S = this.screens[name]; const old = this.cur; if (old) { old.alive = false; old.exit(); freeScene(old.scene); old.conf.m.dispose(); } this.hud.fx = this.hud.fx.filter(f => f.conf); this.name = name; this.cur = new S(this, params); this.cur.params = params; this.fade = 1; this.cur.enter(params); this.layout(); }
  // anh nho cua do choi, chup tu mo hinh 3D de lam nut chon
  thumb(id) {
    const key = id + (this.gold(id) ? '*' : ''); this.th ??= {}; if (this.th[key]) return this.th[key]; const N = 192, r = this.r, s = new T.Scene(), rt = new T.WebGLRenderTarget(N, N, { samples: 4, colorSpace: T.SRGBColorSpace }); s.environment = this.env; s.environmentIntensity = .7; const L = new T.DirectionalLight('#fff3e0', 2.2); L.position.set(-2, 4, 4); s.add(L); const o = makeToy(id, this.gold(id)); o.rotation.y = -.6; s.add(o); const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), R = b.getSize(new T.Vector3()).length() * .5, cam = new T.PerspectiveCamera(24, 1, .1, 30); cam.position.set(c.x, c.y + R * 1.0, c.z + R * 3.9); cam.lookAt(c); r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(s, cam); const px = new Uint8Array(N * N * 4); r.readRenderTargetPixels(rt, 0, 0, N, N, px); r.setRenderTarget(null); rt.dispose(); const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let k = 0; k < N; k++) { const a = ((N - 1 - y) * N + k) * 4, q = (y * N + k) * 4, A = px[a + 3]; for (let j = 0; j < 3; j++) im.data[q + j] = A ? Math.min(255, px[a + j] * 255 / A) : 0; im.data[q + 3] = A; } x.putImageData(im, 0, 0); return this.th[key] = cv;
  }
  // ---- thuong
  star(x, y, onCoin) {
    const P = this.P; P.total++; P.stars++; let got = false; if (P.stars >= 3) { P.stars -= 3; P.coins++; got = true; } this.save(); const u = this.hud.u, shown = got ? 2 : P.stars - 1, to = this.trayXY(shown); this.showStars = got ? 2 : P.stars - 1; this.audio.fx('star'); this.hud.spark(x, y, 10);
    this.hud.fly([x, y], to, (c, s) => star(c, 0, 0, 17 * u * s), .75, () => { this.showStars = got ? 3 : P.stars; this.hud.spark(to[0], to[1], 8); this.hud.dirty = true; if (got) { this.audio.fx('coin'); this.hud.fly(to, this.coinXY(), (c, s) => coin(c, 0, 0, 16 * u * s), .7, () => { this.showStars = null; this.hud.spark(...this.coinXY(), 12); this.hud.dirty = true; onCoin?.(); }); this.showCoins = P.coins - 1; } else this.showStars = null; }); if (got) this.showCoins = P.coins - 1; return got;
  }
  trayXY(i) { const u = this.hud.u, s = this.hud.safe; return [this.W - s.r - (170 - i * 25) * u, s.t + 33 * u]; }
  coinXY() { const u = this.hud.u, s = this.hud.safe; return [this.W - s.r - 72 * u, s.t + 33 * u]; }
  // thanh tren: nut nha, sao, xu
  topbar({ home = true, tray = true, back } = {}) {
    const h = this.hud, u = h.u, s = h.safe; if (home) h.round('home', back ? 'back' : 'home', s.l + 36 * u, s.t + 36 * u, 25 * u, '#ff8a1f', () => { this.audio.fx('tap'); back ? back() : this.go('home'); });
    if (tray) h.custom('tray', this.W - s.r - 196 * u, s.t + 10 * u, 184 * u, 46 * u, (c, w, hh) => { pill(c, w, hh); const n = this.showStars ?? this.P.stars; for (let i = 0; i < 3; i++) { const x = -w / 2 + (26 + i * 25) * u; i < n ? star(c, x, 0, 10.5 * u) : star(c, x, 0, 10.5 * u, '#eadfc8', '#d8c9a8'); } c.fillStyle = '#eadfc8'; c.fillRect(-w / 2 + 96 * u, -hh * .28, 2 * u, hh * .56); coin(c, w / 2 - 60 * u, 0, 15 * u); const k = this.showCoins != null && this.showStars != null ? this.showCoins : this.P.coins; label(c, String(k), w / 2 - 38 * u, 0, 24 * u, { color: '#7a4a10', align: 'left' }); }, () => { this.audio.fx('tap'); this.go('gacha'); }, { still: true });
  }
  // ---- vao ra
  pointer(type, x, y, id = 1) {
    if (type === 'down') { this.audio.unlock(); if (this.pid != null && this.pid !== id) return; this.pid = id; const o = this.hud.hit(x, y); if (o) { o.down = true; this.hot = o; this.hud.dirty = true; if (o.hold) this.holdT = 0; return; } this.hot = null; this.cur.down(x, y); }
    else if (this.pid === id || this.pid == null) { if (type === 'move') { if (this.hot) { const o = this.hot, p = 24; const was = o.down; o.down = x > o.x - p && x < o.x + o.w + p && y > o.y - p && y < o.y + o.h + p; if (was !== o.down) this.hud.dirty = true; o.drag?.(x, y); } else this.cur.move(x, y); } else { this.pid = null; const o = this.hot; this.hot = null; this.holdT = null; if (o) { const ok = o.down && type === 'up'; o.down = false; this.hud.dirty = true; if (ok && !o.held) o.tap?.(); o.held = false; } else this.cur.up(x, y); } }
  }
  tick(dt) {
    dt = Math.min(dt, .05); const c = this.cur; if (!c || this.lost) return; if (this.hot?.hold && this.hot.down && this.holdT != null) { this.holdT += dt; this.hot.hp = this.holdT / 1.3; this.hud.dirty = true; if (this.holdT > 1.3) { const o = this.hot; o.held = true; o.hp = 0; this.holdT = null; o.hold(); } } else if (this.hot) this.hot.hp = 0;
    c.t += dt; c.tw.update(dt); if (this.cur !== c) return; c.update(dt, c.t); if (this.cur !== c) return; c.conf.update(dt); this.fade = Math.max(0, this.fade - dt * 3.2); this.r.render(c.scene, c.cam); this.hud.frame(dt);
    if (this.fade > 0) { const h = this.hud.c; h.setTransform(this.hud.dpr, 0, 0, this.hud.dpr, 0, 0); h.fillStyle = `rgba(255,246,224,${this.fade})`; h.fillRect(0, 0, this.W, this.H); this.hud.dirty = true; }
  }
  // ha do net neu may ve cham
  perf(ms) { if (ms > 200) return; this.ft.push(ms); if (this.ft.length < 70) return; const a = this.ft.sort((x, y) => x - y)[35]; this.ft = []; if (a > 23 && this.pr > 1) { this.pr = Math.max(1, this.pr - .35); this.r.setPixelRatio(this.pr); this.r.setSize(this.W, this.H, false); } else if (a > 30 && !this.lowShadow) { this.lowShadow = true; this.r.shadowMap.type = T.BasicShadowMap; } }
  run() { let last = performance.now(); const f = now => { const ms = now - last; last = now; this.perf(ms); try { this.tick(ms / 1000); } catch (e) { this.fail(e); return; } this.raf(f); }; this.raf(f); }
  fail(e) { console.error(e); globalThis.showError?.(e); }
}
