// La nave Starship V3 con las cuatro aletas móviles y los pines de captura. De pie: motores en y = 0, losetas hacia −z.
import * as THREE from 'three';
import { fundir } from '../../comun/fundir.js';
import { nave, aleta, SEC, ALTO, RING, R, M, caja } from './fabrica.js';
export { ALTO, R };
export function naveMovil({ pines = 40.5, junta = true, ...o } = {}){
  const g = new THREE.Group(), c = nave({ aletas:false, cola:false, ...o }), F = [], hc = SEC[0].n*RING, y0 = ALTO - SEC[0].h; g.add(c); c.rotation.y = Math.PI;
  const pon = (k, f, x, y, z, a) => { f.position.set(k*x, y, z); f.userData = { k, a }; fundir(f); c.add(f); F.push(f); };
  for (const k of [-1, 1]){ pon(k, aleta(5.2, 3.1, 1.6), R - .75, y0 + hc + 5.6, .9, .22); pon(k, aleta(9.6, 4.6, 2.3), R - .1, 1.2, .5, .05); if (pines) caja(1.3, .7, 1.1, M.osc, c, k*(R + .45), pines, 0); }
  // plegar hacia la espalda: 0 = abiertas, 1 = pegadas al cuerpo
  const aletas = (del, tras, lado = 0) => F.forEach((f, i) => { const { k, a } = f.userData, p = Math.max(0, Math.min(1.35, (i % 2 ? tras : del) + k*lado)); f.rotation.y = k > 0 ? -a + p : Math.PI + a - p; });
  if (junta) fundir(c, F); aletas(0, 0); return { g, cuerpo:c, F, aletas }; }
