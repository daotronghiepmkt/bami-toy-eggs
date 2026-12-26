// Lop giao dien 2D ve tren canvas: nut bam kieu do choi nhua, bieu tuong ve tay
import { clamp, ease } from './core.js';
export const FONT = "'BamiFont','Arial Rounded MT Bold',sans-serif";
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => clamp(Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
export { shade };
export function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function star(c, x, y, R, fill = '#ffcf1f', edge = '#e39a00', k = .5) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? R * k : R; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = R * .28; c.strokeStyle = edge; c.stroke(); c.lineWidth = R * .12; c.strokeStyle = fill; c.stroke(); c.fillStyle = fill; c.fill(); }
export function egg(c, x, y, s, col = '#ff5a8a', col2 = '#ffffff') { c.save(); c.translate(x, y); c.scale(s, s); const P = () => { c.beginPath(); c.moveTo(0, -1.12); c.bezierCurveTo(.62, -1.12, .86, -.2, .86, .22); c.bezierCurveTo(.86, .72, .48, 1, 0, 1); c.bezierCurveTo(-.48, 1, -.86, .72, -.86, .22); c.bezierCurveTo(-.86, -.2, -.62, -1.12, 0, -1.12); c.closePath(); }; P(); c.fillStyle = col2; c.fill(); c.save(); P(); c.clip(); c.fillStyle = col; c.fillRect(-1, -.05, 2, 1.2); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-1, -.12, 2, .12); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-.35, -.5, .13, .27, .45, 0, 7); c.fill(); c.restore(); P(); c.lineWidth = .1; c.strokeStyle = 'rgba(60,30,10,.35)'; c.stroke(); c.restore(); }
export function coin(c, x, y, r) { c.fillStyle = '#d98a00'; c.beginPath(); c.arc(x, y + r * .1, r, 0, 7); c.fill(); c.fillStyle = '#ffc928'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = r * .13; c.strokeStyle = '#fff0b0'; c.beginPath(); c.arc(x, y, r * .78, 0, 7); c.stroke(); egg(c, x, y + r * .02, r * .44, '#ff8a1f'); }
const line = (c, w, col = '#fff') => { c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; };
export const ICON = {
  home: (c, s) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-s * .62, -s * .02); c.lineTo(0, -s * .6); c.lineTo(s * .62, -s * .02); c.closePath(); line(c, s * .16); c.stroke(); c.fill(); rr(c, -s * .42, -s * .08, s * .84, s * .62, s * .1); c.fill(); c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, -s * .13, s * .16, s * .26, s * .38, s * .06); c.fill(); },
  back: (c, s) => { line(c, s * .26); c.beginPath(); c.moveTo(s * .14, -s * .42); c.lineTo(-s * .28, 0); c.lineTo(s * .14, s * .42); c.stroke(); },
  next: (c, s) => { line(c, s * .26); c.beginPath(); c.moveTo(-s * .14, -s * .42); c.lineTo(s * .28, 0); c.lineTo(-s * .14, s * .42); c.stroke(); },
  play: (c, s) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-s * .3, -s * .46); c.lineTo(s * .48, 0); c.lineTo(-s * .3, s * .46); c.closePath(); line(c, s * .16); c.stroke(); c.fill(); },
  again: (c, s) => { line(c, s * .2); c.beginPath(); c.arc(0, 0, s * .42, -.4, 4.4); c.stroke(); c.fillStyle = '#fff'; c.save(); c.rotate(-.4); c.translate(s * .42, 0); c.beginPath(); c.moveTo(-s * .26, -s * .02); c.lineTo(s * .26, -s * .02); c.lineTo(0, -s * .34); c.closePath(); c.fill(); c.restore(); },
  gear: (c, s) => { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * 6.2832, r = (i >> 1) % 2 ? s * .42 : s * .58; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); line(c, s * .08); c.stroke(); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, s * .2, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(60,40,20,.45)'; c.beginPath(); c.arc(0, 0, s * .2, 0, 7); c.fill(); },
  speaker: (c, s) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-s * .5, -s * .18); c.lineTo(-s * .26, -s * .18); c.lineTo(s * .06, -s * .46); c.lineTo(s * .06, s * .46); c.lineTo(-s * .26, s * .18); c.lineTo(-s * .5, s * .18); c.closePath(); line(c, s * .1); c.stroke(); c.fill(); line(c, s * .12); c.beginPath(); c.arc(s * .08, 0, s * .28, -.8, .8); c.stroke(); c.beginPath(); c.arc(s * .08, 0, s * .5, -.8, .8); c.stroke(); },
  shelf: (c, s) => { c.fillStyle = '#fff'; for (const y of [-.02, .5]) { rr(c, -s * .58, s * y, s * 1.16, s * .13, s * .05); c.fill(); } const k = (x, y, r) => { c.beginPath(); c.arc(s * x, s * y, s * r, 0, 7); c.fill(); }; k(-.32, -.2, .16); rr(c, -s * .02, -s * .38, s * .22, s * .34, s * .05); c.fill(); k(.4, -.17, .13); k(.3, .33, .16); rr(c, -s * .46, s * .2, s * .38, s * .28, s * .06); c.fill(); },
  egg: (c, s) => egg(c, 0, s * .03, s * .56, '#ff5a8a'), star: (c, s) => star(c, 0, s * .03, s * .5), check: (c, s) => { line(c, s * .26); c.beginPath(); c.moveTo(-s * .4, s * .02); c.lineTo(-s * .1, s * .34); c.lineTo(s * .44, -s * .32); c.stroke(); },
  cross: (c, s) => { line(c, s * .24); c.beginPath(); c.moveTo(-s * .32, -s * .32); c.lineTo(s * .32, s * .32); c.moveTo(s * .32, -s * .32); c.lineTo(-s * .32, s * .32); c.stroke(); }, plus: (c, s) => { line(c, s * .24); c.beginPath(); c.moveTo(-s * .4, 0); c.lineTo(s * .4, 0); c.moveTo(0, -s * .4); c.lineTo(0, s * .4); c.stroke(); },
  lock: (c, s) => { line(c, s * .14); c.beginPath(); c.arc(0, -s * .12, s * .26, Math.PI, 0); c.stroke(); c.fillStyle = '#fff'; rr(c, -s * .4, -s * .1, s * .8, s * .58, s * .12); c.fill(); },
};
export class Hud {
  constructor(canvas) { this.cv = canvas; this.c = canvas.getContext('2d'); this.W = this.list = []; this.t = 0; this.fx = []; this.dirty = true; this.last = -1; this.safe = { t: 0, b: 0, l: 0, r: 0 }; }
  resize(w, h, dpr) { this.w = w; this.h = h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.u = clamp(Math.min(w, h) / 390, .82, 1.75); this.dirty = true; }
  clear() { this.list = []; this.dirty = true; }
  add(o) { o.press = 0; o.born = this.t; this.list.push(o); this.dirty = true; return o; }
  del(id) { this.list = this.list.filter(o => o.id !== id); this.dirty = true; }
  get(id) { return this.list.find(o => o.id === id); }
  // nut tron
  round(id, icon, x, y, r, color, tap, o = {}) { return this.add({ id, x: x - r, y: y - r, w: r * 2, h: r * 2, tap, color, icon, kind: 'round', ...o }); }
  text(id, s, x, y, size, o = {}) { return this.add({ id, s, x, y, size, kind: 'text', w: 0, h: 0, ...o }); }
  custom(id, x, y, w, h, draw, tap, o = {}) { return this.add({ id, x, y, w, h, draw, tap, kind: 'custom', ...o }); }
  hit(x, y) { for (let i = this.list.length - 1; i >= 0; i--) { const o = this.list[i]; if ((o.tap || o.hold) && !o.off) { const p = o.pad ?? 8; if (x >= o.x - p && x <= o.x + o.w + p && y >= o.y - p && y <= o.y + o.h + p) return o; } } return null; }
  spark(x, y, n = 14, cols = ['#ffcf1f', '#ff5a3c', '#35b6e8', '#47b84b', '#ff7eb6']) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 120 + Math.random() * 260; this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: 4 + Math.random() * 6, c: cols[i % cols.length], life: .8 + Math.random() * .4, t: 0, star: i % 2 }); } }
  confetti(n = 70) { const cols = ['#ffcf1f', '#ff5a3c', '#35b6e8', '#47b84b', '#ff7eb6', '#9a5fd6']; for (let i = 0; i < n; i++) this.fx.push({ x: Math.random() * this.w, y: -20 - Math.random() * this.h * .35, vx: (Math.random() - .5) * 90, vy: 150 + Math.random() * 190, r: 5 + Math.random() * 6, c: cols[i % 6], life: 2.6, t: 0, g: 60, conf: 1, a: Math.random() * 6 }); }
  fly(from, to, draw, dur = .8, done) { this.fx.push({ fly: 1, from, to, draw, dur, done, t: 0, life: dur }); }
  frame(dt) {
    this.t += dt; const act = this.fx.length || this.list.some(o => o.anim || o.press > 0.01 || o.down || this.t - o.born < .5);
    if (!this.dirty && !act) return; this.dirty = false;
    const c = this.c; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h);
    for (const o of this.list) { if (o.hide) continue; o.press += ((o.down ? 1 : 0) - o.press) * Math.min(1, dt * 18); this.draw(o); }
    for (const f of this.fx) {
      f.t += dt; const k = f.t / f.life; if (k < 0) continue; if (f.fly) { const e = ease.inOut(clamp(k, 0, 1)), x = f.from[0] + (f.to[0] - f.from[0]) * e, y = f.from[1] + (f.to[1] - f.from[1]) * e - Math.sin(e * Math.PI) * this.h * .1; c.save(); c.translate(x, y); f.draw(c, 1 + Math.sin(e * Math.PI) * .6); c.restore(); continue; }
      f.vy += (f.g ?? 520) * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = clamp((1 - k) * 2.5, 0, 1); c.fillStyle = f.c;
      if (f.conf) { c.save(); c.translate(f.x, f.y); c.rotate(f.a + f.t * 3); c.scale(1, Math.cos(f.t * 7 + f.a)); rr(c, -f.r, -f.r * .6, f.r * 2, f.r * 1.2, 2); c.fill(); c.restore(); } else if (f.star) star(c, f.x, f.y, f.r * 1.5, f.c, f.c); else { c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); } c.globalAlpha = 1;
    }
    for (const f of this.fx) if (f.t >= f.life && f.done) { f.done(); f.done = null; } this.fx = this.fx.filter(f => f.t < f.life);
  }
  draw(o) {
    const c = this.c, pop = o.still ? 1 : ease.back(clamp((this.t - o.born - (o.delay || 0)) / .35, 0, 1)); if (pop <= 0) return; c.save(); const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    let s = pop * (1 - o.press * .08); if (o.pulse) s *= 1 + Math.sin(this.t * 5) * .045; c.translate(cx, cy); c.scale(s, s); if (o.dim) c.globalAlpha = .45;
    if (o.kind === 'round') this.disc(o.w / 2, o.color, o.press, () => ICON[o.icon](c, o.w / 2 * .92)); else if (o.kind === 'text') label(c, o.s, 0, 0, o.size, o); else o.draw(c, o.w, o.h, o, this.t);
    if (o.badge != null) { const r = o.w * .19 + 5; c.translate(o.w * .36, -o.h * .36); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r + 2.5, 0, 7); c.fill(); c.fillStyle = '#e8322e'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); label(c, String(o.badge), 0, r * .06, r * 1.25, { color: '#fff' }); }
    c.restore();
  }
  disc(r, color, press, icon) { const c = this.c, d = r * .13 * (1 - press); c.fillStyle = 'rgba(50,25,5,.22)'; c.beginPath(); c.ellipse(0, r * .2, r * 1.02, r * .98, 0, 0, 7); c.fill(); c.fillStyle = shade(color, -.34); c.beginPath(); c.arc(0, r * .1, r, 0, 7); c.fill(); c.translate(0, r * .1 - d); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, shade(color, .28)); g.addColorStop(.55, color); g.addColorStop(1, shade(color, -.1)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.lineWidth = r * .07; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(0, 0, r * .92, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); c.ellipse(-r * .3, -r * .56, r * .34, r * .15, -.45, 0, 7); c.fill(); icon(); }
}
// tam the do choi: nen mau, mep noi
export function card(c, w, h, r, color, press = 0, depth = .07) { const d = Math.min(w, h) * depth; c.fillStyle = 'rgba(50,25,5,.2)'; rr(c, -w / 2, -h / 2 + d * 1.9, w, h, r); c.fill(); c.fillStyle = shade(color, -.32); rr(c, -w / 2, -h / 2 + d, w, h, r); c.fill(); c.translate(0, d * press); const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, shade(color, .24)); g.addColorStop(.5, color); g.addColorStop(1, shade(color, -.08)); c.fillStyle = g; rr(c, -w / 2, -h / 2, w, h, r); c.fill(); c.lineWidth = Math.max(2, r * .11); c.strokeStyle = 'rgba(255,255,255,.55)'; rr(c, -w / 2 + r * .14, -h / 2 + r * .14, w - r * .28, h - r * .28, r * .86); c.stroke(); }
export function label(c, s, x, y, size, { color = '#fff', edge, align = 'center', max } = {}) { c.font = `700 ${size}px ${FONT}`; if (max) { const w = c.measureText(s).width; if (w > max) { size *= max / w; c.font = `700 ${size}px ${FONT}`; } } c.textAlign = align; c.textBaseline = 'alphabetic'; const yy = y + size * .33; if (edge) { c.lineJoin = 'round'; c.lineWidth = size * .24; c.strokeStyle = edge; c.strokeText(s, x, yy); } c.fillStyle = color; c.fillText(s, x, yy); return size; }
export function pill(c, w, h, bg = 'rgba(255,255,255,.92)') { c.fillStyle = 'rgba(50,25,5,.18)'; rr(c, -w / 2, -h / 2 + 3, w, h, h / 2); c.fill(); c.fillStyle = bg; rr(c, -w / 2, -h / 2, w, h, h / 2); c.fill(); }
