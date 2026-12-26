// Khoi dong: nap phong chu, gan su kien cham, chay vong lap
import { App } from './app.js';
import { SCREENS } from './scenes/index.js';
const $ = id => document.getElementById(id);
globalThis.showError = e => { $('msg').textContent = 'Game gặp lỗi, anh chị tải lại trang giúp nhé. (' + (e?.message || e) + ')'; $('load').hidden = false; };
addEventListener('error', e => { if (!globalThis.started) showError(e.error || e.message); });
// hop nhap chu cho bo me
globalThis.askText = (title, val, ok, big) => { const d = $('dlg'), i = $(big ? 'area' : 'inp'); $('dt').textContent = title; $('inp').hidden = !!big; $('area').hidden = !big; i.value = val; d.hidden = false; i.focus(); if (big) i.select(); const close = () => { d.hidden = true; i.blur(); }; $('no').onclick = close; $('yes').onclick = () => { close(); ok(i.value); }; $('copy').hidden = !big; $('copy').onclick = () => { i.select(); const t = $('copy'); (navigator.clipboard?.writeText(i.value) || Promise.reject()).then(() => t.textContent = 'Đã chép').catch(() => { t.textContent = 'Giữ vào ô để chép'; }); setTimeout(() => t.textContent = 'Chép mã', 1800); }; };
globalThis.note = t => { $('toast').textContent = t; $('toast').hidden = false; setTimeout(() => $('toast').hidden = true, 2200); };
const insets = () => { const s = getComputedStyle($('safe')), n = k => parseFloat(s[k]) || 0; return { t: n('paddingTop'), r: n('paddingRight'), b: n('paddingBottom'), l: n('paddingLeft') }; };
async function boot() {
  try { await Promise.race([document.fonts.load("700 40px 'BamiFont'", 'Trứng đồ chơi'), new Promise(r => setTimeout(r, 3000))]); } catch { }
  const gl = $('gl'), app = globalThis.app = new App({ gl, hud: $('hud') }); app.screens = SCREENS;
  const size = () => { app.hud.safe = insets(); app.resize(innerWidth, innerHeight); }; size(); app.go('title'); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 250));
  const w = $('hud'), xy = e => { const r = w.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  w.addEventListener('pointerdown', e => { e.preventDefault(); try { w.setPointerCapture(e.pointerId); } catch { } app.pointer('down', ...xy(e), e.pointerId); }); w.addEventListener('pointermove', e => { for (const q of e.getCoalescedEvents?.() ?? [e]) app.pointer('move', ...xy(q), e.pointerId); }); w.addEventListener('pointerup', e => { app.pointer('up', ...xy(e), e.pointerId); app.audio.unlock(); }); w.addEventListener('pointercancel', e => app.pointer('cancel', ...xy(e), e.pointerId)); w.addEventListener('lostpointercapture', e => { if (app.pid === e.pointerId) app.pointer('cancel', ...xy(e), e.pointerId); });
  for (const t of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => { if (!e.target.closest?.('#dlg')) e.preventDefault(); }, { passive: false });
  document.addEventListener('visibilitychange', () => { const a = app.audio; if (document.hidden) { a.hush(); a.ac?.suspend?.(); app.save(); } else a.ac?.resume?.(); });
  $('load').hidden = true; globalThis.started = true; app.run();
}
boot().catch(showError);
