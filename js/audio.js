// Am thanh: giong doc thu san, tieng dong va nhac nen tong hop trong trinh duyet
import VOICE from '../assets/voice.js';
const N = { c: 0, 'c#': 1, d: 2, 'd#': 3, e: 4, f: 5, 'f#': 6, g: 7, 'g#': 8, a: 9, 'a#': 10, b: 11 };
const hz = s => { const m = /^([a-g]#?)(\d)$/.exec(s); return 440 * 2 ** ((N[m[1]] + (m[2] - 4) * 12 - 9) / 12); };
// moi bai: nhip, hop am theo o nhip, giai dieu 8 not moi o ('-' la nghi)
const SONGS = {
  home: { bpm: 112, ch: ['c', 'a', 'f', 'g'], min: [0, 1, 0, 0], mel: ['e5 - g5 - c5 - e5 -', 'a4 - c5 e5 - c5 a4 -', 'f5 - a5 - f5 - c5 -', 'd5 - g5 f5 e5 d5 b4 -', 'e5 g5 - g5 a5 - g5 -', 'e5 - c5 - a4 b4 c5 -', 'f5 f5 - a5 g5 - f5 -', 'g5 - b4 - c5 - - -'], tick: 1 },
  learn: { bpm: 92, ch: ['c', 'f', 'c', 'g'], min: [0, 0, 0, 0], mel: ['c5 - - e5 - - g5 -', 'a4 - - c5 - - f5 -', 'e5 - - g5 - - e5 -', 'd5 - - b4 - - g4 -'], soft: 1 },
  race: { bpm: 148, ch: ['g', 'g', 'c', 'd'], min: [0, 0, 0, 0], mel: ['g4 b4 d5 g5 - d5 b4 -', 'g4 b4 d5 g5 a5 g5 d5 -', 'e5 - g5 e5 c5 - e5 -', 'd5 f#5 a5 - f#5 d5 a4 -'], drum: 1, tick: 1 },
  fly: { bpm: 104, ch: ['f', 'c', 'd', 'a#'], min: [0, 0, 1, 0], mel: ['a4 - c5 - f5 - a5 -', 'g5 - e5 - c5 - e5 -', 'f5 - a5 - d5 - f5 -', 'd5 - f5 - a#4 c5 d5 -'], tick: 1 },
  peek: { bpm: 126, ch: ['c', 'g', 'c', 'g'], min: [0, 0, 0, 0], mel: ['c5 c5 - g4 e5 - c5 -', 'd5 d5 - b4 g5 - d5 -', 'e5 e5 - c5 g5 - e5 -', 'f5 e5 d5 b4 c5 - - -'], drum: 1 },
  smash: { bpm: 136, ch: ['a', 'f', 'g', 'e'], min: [1, 0, 0, 0], mel: ['a4 - a4 c5 - a4 e5 -', 'f4 - f4 a4 - f4 c5 -', 'g4 - g4 b4 - g4 d5 -', 'e4 - g#4 - b4 - e5 -'], drum: 1, tick: 1 },
};
export class Audio_ {
  constructor() { this.set = { music: 2, voice: true, sfx: true }; this.buf = {}; this.raw = {}; this.q = []; this.tok = 0; this.song = null; }
  unlock() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume?.().catch?.(() => { }); return; }
    const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone: van co tieng khi gat nut im lang
    const ac = this.ac = new A(); this.out = ac.createDynamicsCompressor(); this.out.threshold.value = -14; this.out.ratio.value = 5; this.out.attack.value = .004; this.out.release.value = .18; const mk = ac.createGain(); mk.gain.value = 1.35; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08; lim.knee.value = 0; const end = ac.createGain(); end.gain.value = .68; this.out.connect(mk).connect(lim).connect(end).connect(ac.destination);
    const g = v => { const n = ac.createGain(); n.gain.value = v; n.connect(this.out); return n; }; this.gm = g(0); this.gv = g(1.25); this.gs = g(1.6); this.duck = 1; this.level();
    const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    ac.resume?.().catch?.(() => { }); this.load(); this.timer = setInterval(() => this.tickMusic(), 60);
  }
  async load() { for (const l of ['vi', 'en']) this.raw[l] = fetch(VOICE[l].url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => { const h = new Uint8Array(b, 0, 10); return h[0] === 73 && h[1] === 68 && h[2] === 51 ? b.slice(10 + (h[6] << 21 | h[7] << 14 | h[8] << 7 | h[9])) : b; /* bo qua nhan ID3 o dau file, vi tri cau tinh tu phan am thanh */ }).catch(e => { this.voiceError = String(e); return null; }); }
  clip(k) { // giai ma tung cau khi can, giu lai de dung lan sau
    if (this.buf[k]) return this.buf[k]; const [l, id] = k.split(':'), v = VOICE[l]?.clips[id]; if (!v) return Promise.resolve(null);
    return this.buf[k] = (this.raw[l] || Promise.resolve(null)).then(b => b && new Promise((ok, no) => { const p = this.ac.decodeAudioData(b.slice(v[0], v[0] + v[1]), ok, no); p?.then?.(ok, no); })).catch(() => null);
  }
  level() { if (this.gm) this.gm.gain.setTargetAtTime([0, .36, .75, 1.2][this.set.music] * (this.duck ?? 1), this.ac.currentTime, .08); }
  // keys: 'vi:l_a' hoac mang cac cau noi tiep nhau. Tra ve thoi luong uoc tinh (giay)
  say(keys, { gap = .1, queue = false } = {}) {
    keys = [].concat(keys).filter(Boolean); if (!queue) this.hush(); if (!this.set.voice) return .4 * keys.length; let len = 0; for (const k of keys) { const [l, id] = k.split(':'); len += (VOICE[l]?.clips[id]?.[2] || .3) + gap; }
    if (!this.ac) return len; const tok = this.tok; this.chain = (this.chain || Promise.resolve()).then(() => Promise.all(keys.map(k => this.clip(k)))).then(B => {
      if (tok !== this.tok) return; let t = Math.max(this.ac.currentTime + .02, this.vEnd || 0); for (const b of B) { if (!b) continue; const s = this.ac.createBufferSource(); s.buffer = b; s.connect(this.gv); s.start(t); this.q.push(s); s.onended = () => { this.q = this.q.filter(x => x !== s); }; t += b.duration + gap * .5; }
      this.vEnd = t; this.duck = .3; this.level(); clearTimeout(this.dt); this.dt = setTimeout(() => { this.duck = 1; this.level(); }, (t - this.ac.currentTime) * 1000 + 120);
    }); return len;
  }
  hush() { this.tok++; this.chain = null; for (const s of this.q) { try { s.stop(); } catch { } } this.q = []; this.vEnd = 0; }
  // ---- tieng dong
  tone(f, d = .15, { type = 'sine', v = .3, to, at = 0, a = .005 } = {}) { if (!this.ac || !this.set.sfx) return; const t = this.ac.currentTime + at, o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(this.gs); o.start(t); o.stop(t + d + .03); }
  hiss(d = .2, { f = 1200, q = 1, v = .3, to, at = 0, type = 'bandpass', a = .005 } = {}) { if (!this.ac || !this.set.sfx) return; const t = this.ac.currentTime + at, s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), g = this.ac.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(this.gs); s.start(t, Math.random() * .5); s.stop(t + d + .03); }
  fx(n, k = 0) {
    const T = (...a) => this.tone(...a), H = (...a) => this.hiss(...a);
    switch (n) {
      case 'tap': T(520, .09, { type: 'triangle', to: 780, v: .3 }); H(.03, { f: 3000, v: .15 }); break;
      case 'pop': T(300, .12, { to: 900, v: .4 }); break;
      case 'step': T(520 + k * 36, .1, { type: 'triangle', v: .14 }); break;
      case 'good': [523, 659, 784, 1047].forEach((f, i) => T(f, .22, { type: 'triangle', at: i * .08, v: .3 })); break;
      case 'star': [988, 1319].forEach((f, i) => T(f, .3, { at: i * .08, v: .3 })); T(2637, .4, { at: .1, v: .07 }); break;
      case 'coin': [1047, 1319, 1568, 2093].forEach((f, i) => T(f, .3, { type: 'square', at: i * .07, v: .1 })); break;
      case 'no': T(300, .16, { type: 'triangle', to: 240, v: .25 }); T(250, .22, { type: 'triangle', to: 200, at: .15, v: .25 }); break;
      case 'fanfare': [[523, 0], [523, .13], [523, .26], [698, .4], [880, .62], [784, .8], [1047, 1]].forEach(([f, t]) => { T(f, .3, { type: 'square', at: t, v: .1 }); T(f / 2, .3, { type: 'triangle', at: t, v: .25 }); }); break;
      case 'crank': H(.05, { f: 2200, q: 4, v: .5 }); T(180, .06, { type: 'square', v: .12 }); break;
      case 'roll': for (let i = 0; i < 7; i++) T(260 - i * 14, .08, { at: i * .09, v: .3 - i * .03, to: 160 }); break;
      case 'crack': H(.09, { f: 2600, q: 1, v: .7 }); T(700, .06, { type: 'square', to: 200, v: .15 }); break;
      case 'open': H(.7, { f: 600, to: 5200, q: .7, v: .3 }); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => T(f, .5, { type: 'triangle', at: i * .06, v: .22 })); break;
      case 'whoosh': H(.35, { f: 400, to: 2200, q: .8, v: .3 }); break;
      case 'bump': T(160, .22, { to: 60, v: .55 }); H(.12, { f: 500, v: .3 }); break;
      case 'crash': H(.5, { f: 900, to: 200, q: .5, v: .6 }); for (let i = 0; i < 7; i++) T(300 + Math.random() * 500, .08, { type: 'triangle', at: Math.random() * .35, v: .22 }); break;
      case 'boing': T(180, .3, { to: 520, v: .4 }); break;
      case 'count': T(440 * 2 ** (k / 12), .25, { type: 'triangle', v: .35 }); T(880 * 2 ** (k / 12), .3, { v: .12 }); break;
    }
  }
  toy(id) { // tieng dac trung cua tung mon do choi
    const T = (...a) => this.tone(...a), H = (...a) => this.hiss(...a), roar = (f, d, v = .3) => { for (const m of [1, 1.5, 2.02]) this.tone(f * m, d, { type: 'sawtooth', to: f * m * .55, v: v / (m * 1.6), a: .06 }); H(d, { f: f * 5, to: f * 2.5, q: .6, v: v * .8, a: .06 }); };
    const engine = (f, d = .8) => { T(f, d, { type: 'sawtooth', to: f * 2.4, v: .2, a: .05 }); T(f * 1.5, d, { type: 'square', to: f * 3.4, v: .07, a: .05 }); };
    switch (id) {
      case 'policecar': for (let i = 0; i < 4; i++) T(i % 2 ? 620 : 820, .24, { type: 'triangle', at: i * .24, v: .3 }); break;
      case 'firetruck': for (let i = 0; i < 4; i++) T(i % 2 ? 440 : 587, .32, { type: 'square', at: i * .3, v: .12 }); break;
      case 'bus': T(392, .22, { type: 'square', v: .14 }); T(494, .22, { type: 'square', v: .1 }); T(392, .4, { type: 'square', at: .3, v: .14 }); T(494, .4, { type: 'square', at: .3, v: .1 }); break;
      case 'dumptruck': engine(48, .7); for (let i = 0; i < 3; i++) T(1000, .12, { type: 'square', at: .7 + i * .24, v: .07 }); break;
      case 'monstertruck': engine(55, .5); setTimeout(() => engine(70, .9), 420); break; case 'racecar': T(140, 1.1, { type: 'sawtooth', to: 620, v: .2, a: .05 }); T(142, 1.1, { type: 'square', to: 610, v: .07, a: .05 }); break;
      case 'helicopter': for (let i = 0; i < 12; i++) H(.06, { f: 320, q: 1.5, v: .55, at: i * .085 }); break; case 'biplane': for (let i = 0; i < 16; i++) T(110 + i * 3, .05, { type: 'sawtooth', at: i * .06, v: .22 }); break;
      case 'airplane': case 'jet': case 'rocket': H(1.3, { f: 300, to: id === 'airplane' ? 1100 : 2600, q: .6, v: .5, a: .15 }); T(90, 1.2, { type: 'sawtooth', to: 260, v: .1, a: .15 }); break; case 'balloon': H(.9, { f: 500, q: .5, v: .35, a: .1 }); break;
      case 'lion': roar(130, .9, .34); break; case 'elephant': T(420, .7, { type: 'sawtooth', to: 760, v: .18, a: .05 }); T(425, .7, { type: 'square', to: 740, v: .08, a: .05 }); break; case 'monkey': for (let i = 0; i < 5; i++) T(520 + i * 60, .11, { type: 'triangle', to: 900 + i * 70, at: i * .13, v: .35 }); break;
      case 'penguin': case 'duck': for (let i = 0; i < 3; i++) T(430, .12, { type: 'sawtooth', to: 300, at: i * .18, v: .22 }); break; case 'panda': T(300, .4, { type: 'triangle', to: 420, v: .4 }); break; case 'giraffe': T(240, .5, { type: 'triangle', to: 330, v: .4 }); break;
      case 'trex': roar(78, 1.2, .5); break; case 'spinosaurus': roar(98, 1.1, .45); break; case 'triceratops': roar(120, .8, .4); break; case 'stegosaurus': roar(150, .7, .36); break; case 'brachiosaurus': T(120, 1.2, { type: 'triangle', to: 240, v: .5, a: .1 }); T(180, 1.2, { to: 350, v: .2, a: .1 }); break; case 'ankylosaurus': roar(165, .5, .34); T(90, .25, { at: .5, to: 45, v: .5 }); break;
      case 'taxi': for (const a of [0, .28]) { T(494, .2, { type: 'square', at: a, v: .12 }); T(622, .2, { type: 'square', at: a, v: .09 }); } break; case 'ambulance': for (let i = 0; i < 4; i++) T(i % 2 ? 698 : 932, .3, { type: 'triangle', at: i * .3, v: .28 }); break;
      case 'garbagetruck': engine(50, .6); H(.5, { at: .6, f: 700, to: 300, q: .7, v: .35 }); T(70, .2, { at: 1.1, to: 45, v: .5 }); break; case 'mixer': for (let i = 0; i < 8; i++) H(.12, { f: 420 + (i % 2) * 220, q: 1.2, v: .4, at: i * .13 }); break;
      case 'excavator': engine(46, .5); T(260, .6, { type: 'sawtooth', to: 420, at: .45, v: .1, a: .05 }); H(.25, { at: 1.05, f: 600, q: .6, v: .5 }); break; case 'tractor': for (let i = 0; i < 9; i++) T(62, .08, { type: 'square', to: 48, at: i * .12, v: .26 }); break;
      case 'dog': for (const a of [0, .24]) { T(330, .13, { type: 'sawtooth', to: 190, at: a, v: .3 }); H(.1, { at: a, f: 900, q: .8, v: .25 }); } break; case 'cat': T(520, .28, { type: 'triangle', to: 860, v: .32, a: .04 }); T(860, .42, { type: 'triangle', to: 480, at: .26, v: .3, a: .02 }); break;
      case 'rabbit': for (const a of [0, .16, .32]) T(420, .11, { to: 760, at: a, v: .32 }); break; case 'tiger': roar(112, 1, .38); break; case 'zebra': for (let i = 0; i < 5; i++) T(560 - i * 40, .1, { type: 'sawtooth', to: 700 - i * 60, at: i * .11, v: .16 }); break; case 'crocodile': roar(88, .5, .34); H(.08, { at: .5, f: 1600, q: .8, v: .6 }); T(140, .1, { at: .5, to: 70, v: .5 }); break;
      case 'raptor': T(620, .3, { type: 'sawtooth', to: 1050, v: .14, a: .03 }); roar(190, .5, .28); break; case 'pteranodon': T(900, .5, { type: 'sawtooth', to: 1350, v: .12, a: .05 }); H(.4, { at: .4, f: 500, to: 1400, q: .7, v: .35 }); break; case 'parasaurolophus': T(196, .6, { type: 'triangle', to: 262, v: .45, a: .08 }); T(262, .7, { type: 'triangle', to: 196, at: .55, v: .4, a: .06 }); break;
      case 'pachycephalosaurus': roar(170, .45, .32); T(120, .14, { at: .5, to: 55, v: .6 }); T(900, .06, { at: .5, type: 'triangle', v: .2 }); break; case 'dilophosaurus': roar(140, .6, .32); H(.6, { at: .35, f: 2600, to: 1500, q: .7, v: .28, a: .1 }); break; case 'carnotaurus': roar(86, 1.1, .48); break;
      default: T(700, .15, { to: 1100, v: .3 });
    }
  }
  // ---- nhac nen
  play(n) { if (this.song === n) return; this.song = n; this.bar = 0; this.nextT = 0; }
  tickMusic() {
    const ac = this.ac; if (!ac || !this.song || ac.state !== 'running' || !this.set.music) { this.nextT = 0; return; } if (!this.nextT || this.nextT < ac.currentTime - .5) this.nextT = ac.currentTime + .08;
    while (this.nextT < ac.currentTime + .35) { this.barAt(this.nextT); this.nextT += 240 / SONGS[this.song].bpm; this.bar++; }
  }
  note(f, t, d, type, v, cut) { const ac = this.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); if (cut) { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = cut; o.connect(b).connect(g); } else o.connect(g); g.connect(this.gm); o.start(t); o.stop(t + d + .05); }
  nz(t, d, f, v) { const ac = this.ac, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noise; b.type = 'highpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(this.gm); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
  barAt(t) {
    const S = SONGS[this.song], n = this.bar, i = n % S.ch.length, e = 30 / S.bpm, root = hz(S.ch[i] + '3'), third = S.min[i] ? 3 : 4; const ch = [0, third, 7].map(k => root * 2 ** (k / 12));
    // bass de nghe ro tren loa dien thoai: goc + mot quang tam tren
    for (const [k, r] of S.drum ? [[0, 0], [2, 7], [4, 0], [6, 7]] : [[0, 0], [4, 7]]) { const f = root * 2 ** (r / 12) * .5; this.note(f, t + k * e, e * 1.7, 'triangle', .5); this.note(f * 2, t + k * e, e * 1.2, 'square', .06, 900); }
    if (S.soft) ch.forEach((f, k) => this.note(f * 2, t + k * e * .5, e * 7, 'sine', .14)); else for (const k of [1, 3, 5, 7]) ch.forEach(f => this.note(f * 2, t + k * e, e * .8, 'triangle', .13, 2400));
    S.mel[n % S.mel.length].split(' ').forEach((m, k) => { if (m !== '-') { this.note(hz(m), t + k * e, e * 1.7, 'triangle', .36); this.note(hz(m) * 2, t + k * e, e * .9, 'sine', .11); if (!S.soft) this.note(hz(m), t + k * e, e * .35, 'square', .05, 3000); } });
    if (S.tick) for (let k = 0; k < 8; k++) this.nz(t + k * e, .04, 7000, k % 2 ? .13 : .06); if (S.drum) { for (const k of [0, 4]) { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.frequency.setValueAtTime(150, t + k * e); o.frequency.exponentialRampToValueAtTime(50, t + k * e + .12); g.gain.setValueAtTime(.7, t + k * e); g.gain.exponentialRampToValueAtTime(.001, t + k * e + .16); o.connect(g).connect(this.gm); o.start(t + k * e); o.stop(t + k * e + .2); } for (const k of [2, 6]) this.nz(t + k * e, .12, 1600, .28); }
  }
}
