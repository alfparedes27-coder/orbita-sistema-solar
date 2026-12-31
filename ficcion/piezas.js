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
// botones que cambian según la historia
export function zona(){ const d = document.createElement('div'); d.className = 'rowx'; d.pon = L => d.replaceChildren(...L.map(([t, f]) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = t; b.onclick = f; return b; })); return d; }
export function medidor(g, x, y, w, color, z = 0){ caja(g, w + .1, .34, .1, mat(0x1c1730), x, y, z - .08); const b = caja(g, w, .24, .12, luz(color), x, y, z); b.va = (v, c = color) => { v = Math.max(.001, Math.min(1, v)); b.scale.x = v; b.position.x = x - w/2 + w*v/2; b.material.color.set(c); }; return b; }
export const orbitaL = (g, r, linea, color = 0x55557a) => linea(g, Array.from({ length:97 }, (_, i) => [r*Math.cos(i*TAU/96), 0, r*Math.sin(i*TAU/96)]), color, .5);
export const clave = n => { const s = new Set(lee('claves', [])); if (!s.has(n)){ s.add(n); guarda('claves', [...s]); } };
export const chico2 = (g, s, x, y, z) => { const n = condor(g); n.scale.setScalar(s); n.position.set(x, y, z); return n; };
// lienzo plano para banderas, cómics y cartas; con botón para guardar la imagen
export function lienzo(g, w, h, px, pinta, seg = 1){ const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px*h/w); const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = pon(g, new THREE.PlaneGeometry(w, h, seg, seg), luz(0xffffff, { map:t, side:THREE.DoubleSide })); m.c = c; m.redibuja = () => { x.clearRect(0, 0, c.width, c.height); pinta(x, c.width, c.height); t.needsUpdate = true; }; m.redibuja(); const s = g.userData.sale; g.userData.sale = () => { s?.(); t.dispose(); }; return m; }
export const letra = (x, s, px, py, tam, color = '#fff', peso = 700, centro = true) => { x.fillStyle = color; x.font = `${peso} ${tam}px system-ui,sans-serif`; x.textAlign = centro ? 'center' : 'left'; x.fillText(s, px, py); };
export function parrafo(x, s, px, py, ancho, tam, color, max = 6, centro = false){ x.font = `600 ${tam}px system-ui,sans-serif`; const L = []; let l = ''; for (const p of String(s).split(/\s+/)){ if (l && x.measureText(l + ' ' + p).width > ancho){ L.push(l); l = p; } else l = l ? l + ' ' + p : p; } if (l) L.push(l); L.slice(0, max).forEach((q, i) => letra(x, q, px, py + i*tam*1.25, tam, color, 600, centro)); return Math.min(max, L.length); }
export function descarga(datos, nombre){ const a = document.createElement('a'), u = typeof datos === 'string' ? datos : URL.createObjectURL(datos); a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); if (typeof datos !== 'string') setTimeout(() => URL.revokeObjectURL(u), 4000); }
const fotos = new Map();
export function foto(n, listo){ let i = fotos.get(n); if (!i){ i = new Image(); i.src = '../../simulaciones/tex/' + n + '.webp'; fotos.set(n, i); } if (i.complete && i.naturalWidth) return i; i.addEventListener('load', listo, { once:true }); return null; }
export function disco(x, im, cx, cy, r, sombra = true){ x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip(); if (im) x.drawImage(im, im.naturalWidth*.25, 0, im.naturalHeight, im.naturalHeight, cx - r, cy - r, r*2, r*2); else { x.fillStyle = '#444466'; x.fill(); } if (sombra){ const g = x.createRadialGradient(cx - r*.4, cy - r*.4, r*.2, cx, cy, r*1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,.85)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r*2, r*2); } x.restore(); }
