// Anh sang moi truong: phong choi co cua so lon, tao phan chieu mem tren do nhua
import { T } from './core.js';
export function roomEnv(renderer) {
  const s = new T.Scene(), box = new T.BoxGeometry(1, 1, 1);
  const add = (c, i, x, y, z, w, h, d) => { const m = new T.Mesh(box, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
  add('#ffe9cc', .62, 0, 0, 0, 20, 12, 20); add('#e8b27a', .5, 0, -5.9, 0, 20, .2, 20); add('#fff4e0', .95, 0, 5.9, 0, 20, .2, 20);
  add('#ffffff', 9, -9.5, 2, 2, .3, 5, 6); add('#fff1d6', 7, 4, 5.7, 3, 5, .2, 4); add('#cfe8ff', 4, 9.6, 1.5, -3, .3, 5, 5); add('#ffffff', 5, 0, 3, 9.7, 5, 2.2, .2);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .035).texture; p.dispose(); return t;
}
