// Piezas que usan varios lugares del mundo ficción: la Cóndor, estrellas al viento, campos de texto y la libreta del capitán.
import { THREE, TAU, mat, luz, vidrio, pon, caja, bola, cil, cono, toro, grupo, nube, resplandor } from './comun.js';
export function condor(p, color = 0xd5d9e6){
  const n = grupo(p), m = mat(color, { metalness:.55, roughness:.35 }), OSC = 0x4a5270, AZ = 0x78c8ff;
  cil(n, .55, .55, 3, m, 0, 0, 0).rotation.z = -Math.PI/2; cono(n, .55, 1.3, m, 2.15, 0, 0).rotation.z = -Math.PI/2;
  cil(n, .55, .4, .5, mat(OSC), -1.75, 0, 0).rotation.z = -Math.PI/2; resplandor(n, AZ, 1.3, -2.2, 0, 0);
  for (const x of [-1.05, 1.05]){ toro(n, 1.45, .09, mat(OSC, { metalness:.7 }), x, 0, 0).rotation.y = Math.PI/2; toro(n, 1.45, .025, luz(AZ), x + .09, 0, 0).rotation.y = Math.PI/2; }
  for (const s of [-1, 1]){ caja(n, 1.3, .06, .9, m, -.5, -.1, s*.9); cil(n, .13, .13, 1.7, mat(OSC), -.55, -.15, s*1.3).rotation.z = Math.PI/2; }
  bola(n, .26, vidrio(0x8fd8ff, .5), 1.35, .42, 0); return n;
}
export function viento(g, n = 400){ const q = nube(g, n, a => [(a() - .5)*80, (a() - .5)*40, (a() - .5)*40], .22, 0xbcd8ff); return v => { for (let i = 0; i < n; i++){ q.p[i*3] -= v; if (q.p[i*3] < -40) q.p[i*3] += 80; if (q.p[i*3] > 40) q.p[i*3] -= 80; } q.sube(); }; }
export function campo(etq, val, fn, max = 24){ const d = document.createElement('label'); d.className = 'campo'; const s = document.createElement('span'); s.textContent = etq; const i = document.createElement('input'); Object.assign(i, { type:'text', value:val, maxLength:max, autocomplete:'off' }); i.oninput = () => fn(i.value); i.addEventListener('keydown', e => e.stopPropagation()); d.append(s, i); return d; }
export const lee = (k, d) => { try { return JSON.parse(localStorage.getItem('condor:' + k)) ?? d; } catch { return d; } };
export const guarda = (k, v) => { try { localStorage.setItem('condor:' + k, JSON.stringify(v)); } catch {} };
export const limpio = s => String(s).replace(/[<>&"]/g, '');
// un extraterrestre sencillo, para las especies inventadas
export function ser(g, { color = 0x7ee2a8, cuerpo = 0, ojos = 2, brazos = 4 } = {}){ const n = grupo(g);
  if (cuerpo === 1){ bola(n, .8, mat(color, { transparent:true, opacity:.75 }), 0, .4, 0); } else if (cuerpo === 2){ pon(n, new THREE.OctahedronGeometry(.85), mat(color, { flatShading:true, metalness:.6 }), 0, .4, 0); } else { bola(n, .55, color, 0, .2, 0).scale.y = 1.4; bola(n, .45, color, 0, 1.15, 0); }
  const y = cuerpo ? .6 : 1.2, z = cuerpo ? .78 : .42; for (let i = 0; i < ojos; i++){ const x = (i - (ojos - 1)/2)*.2; bola(n, .09, luz(0xffffff), x, y, z); bola(n, .045, luz(0x101018), x, y, z + .075); }
  n.brazos = []; for (let i = 0; i < brazos; i++){ const s = i % 2 ? 1 : -1, b = grupo(n, s*.5, .55 - Math.floor(i/2)*.28, 0); cil(b, .03, .07, .9, color, s*.4, 0, 0, 8).rotation.z = s*Math.PI/2; bola(b, .08, color, s*.85, 0, 0); b.s = s; n.brazos.push(b); }
  return n; }
