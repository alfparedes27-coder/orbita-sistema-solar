// Motor del «Mundo ficción». Cada lugar (nave, puertos…) es una lista de paradas; cada parada arma su escena 3D, su ficha y sus mandos.
import * as THREE from 'three';
import { $, V, num, kv, chico, motor, pestanas, ficha, etiqueta, estrellas, brillo, arranca } from '../simulaciones/cometas/comun.js';
import { boton, fila, chips, rango } from '../comun-mas/plano.js';
export { THREE, $, V, num, kv, chico, boton, fila, chips, rango };
export const TAU = Math.PI*2;
export const azar = (s = 1) => () => { s = (s*16807) % 2147483647; return (s - 1)/2147483646; };

const SEM = { r:['s-r','Real: ya existe'], p:['s-p','Posible: falta ingeniería'], e:['s-e','Especulativo: hay teoría, nadie sabe si funciona'], l:['s-l','Licencia: inventado para la historia'] };

/* ---------- piezas ---------- */
export function mat(color, o = {}){ return new THREE.MeshStandardMaterial({ color, roughness:.65, metalness:.25, ...o }); }
export const luz = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
export const vidrio = (color = 0x9fd8ff, op = .18) => new THREE.MeshStandardMaterial({ color, transparent:true, opacity:op, roughness:.1, metalness:.3, side:THREE.DoubleSide, depthWrite:false });
export function pon(g, geo, m, x = 0, y = 0, z = 0){ const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z); g.add(o); return o; }
export const caja = (g, w, h, d, m, x, y, z) => pon(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const bola = (g, r, m, x, y, z, s = 32) => pon(g, new THREE.SphereGeometry(r, s, Math.round(s*.7)), m, x, y, z);
export const cil = (g, r1, r2, h, m, x, y, z, s = 24, abierto = false) => pon(g, new THREE.CylinderGeometry(r1, r2, h, s, 1, abierto), m, x, y, z);
export const cono = (g, r, h, m, x, y, z, s = 24) => pon(g, new THREE.ConeGeometry(r, h, s), m, x, y, z);
export const toro = (g, R, r, m, x, y, z, arco = TAU) => pon(g, new THREE.TorusGeometry(R, r, 12, 96, arco), m, x, y, z);
export const grupo = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export function linea(g, pts, color, op = .7){ const o = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(p => V(...p))), new THREE.LineBasicMaterial({ color, transparent:true, opacity:op })); o.frustumCulled = false; g.add(o); return o; }
const cargador = new THREE.TextureLoader(), texturas = new Map();
export function tex(n){ let t = texturas.get(n); if (!t){ t = cargador.load('../../simulaciones/tex/' + n); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texturas.set(n, t); } return t; }
export const planeta = (g, r, n, x = 0, y = 0, z = 0, o = {}) => bola(g, r, new THREE.MeshStandardMaterial({ map:tex(n), roughness:1, metalness:0, ...o }), x, y, z, 64);
export function resplandor(g, color, s, x = 0, y = 0, z = 0, op = .8){ const o = new THREE.Sprite(new THREE.SpriteMaterial({ map:brillo(), color, transparent:true, opacity:op, blending:THREE.AdditiveBlending, depthWrite:false })); o.scale.setScalar(s); o.position.set(x, y, z); g.add(o); return o; }
export function nube(g, n, fn, size = .08, color = 0xffffff, op = .9){ const p = new Float32Array(n*3), a = azar(n + 7); for (let i = 0; i < n; i++) p.set(fn(a, i), i*3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); const o = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map:brillo(), transparent:true, opacity:op, depthWrite:false, blending:THREE.AdditiveBlending })); o.frustumCulled = false; g.add(o); o.p = p; o.sube = () => { geo.attributes.position.needsUpdate = true; }; return o; }
export function suelo(g, color, R = 30, y = 0, alto = 0, sem = 3){ const geo = new THREE.CircleGeometry(R, 96, 0, TAU), a = azar(sem); const m = new THREE.Mesh(alto ? relieve(R, alto, a) : geo, mat(color, { roughness:1, metalness:0 })); if (!alto) m.rotation.x = -Math.PI/2; m.position.y = y; g.add(m); return m; }
function relieve(R, alto, a){ const g = new THREE.PlaneGeometry(R*2, R*2, 90, 90); g.rotateX(-Math.PI/2); const p = g.attributes.position, f1 = a()*9, f2 = a()*9; for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), k = Math.min(1, Math.max(0, (r - R*.28)/(R*.4))); p.setY(i, alto*k*(Math.sin(x*.31 + f1)*Math.cos(z*.27 + f2) + .5*Math.sin(x*.83 + z*.61 + f1) + .9) - (r > R*.97 ? (r - R*.97)*2 : 0)); } g.computeVertexNormals(); return g; }
export function persona(g, x, y, z, s = 1, color = 0xf2f2f2){ const p = grupo(g, x, y, z); p.scale.setScalar(s); cil(p, .09, .11, .34, color, 0, .39, 0, 10); bola(p, .09, 0xf0c9a0, 0, .66, 0, 12); for (const k of [-1, 1]){ cil(p, .035, .035, .24, 0x333a55, k*.05, .11, 0, 8); cil(p, .025, .025, .28, color, k*.13, .4, 0, 8).rotation.z = k*.18; } return p; }
export function torre(g, x, z, h, r, color, y = 0, luces = 0xffe3a0){ const t = grupo(g, x, y, z); cil(t, r*.75, r, h, color, 0, h/2, 0, 8); for (let i = 1; i < Math.min(9, h*3); i++) cil(t, r*(1 - .25*i/(h*3))*1.02, r*(1 - .25*i/(h*3))*1.02, .025, luz(luces), 0, i*h/Math.min(9, h*3), 0, 8, true); return t; }
export function domo(g, r, x, y, z, color = 0x9fd8ff){ const d = grupo(g, x, y, z); pon(d, new THREE.SphereGeometry(r, 32, 16, 0, TAU, 0, Math.PI/2), vidrio(color, .2)); toro(d, r, r*.03, 0xb9c2d6).rotation.x = Math.PI/2; return d; }
export function cohete(g, s = 1, color = 0xe8ecf4){ const c = grupo(g); c.scale.setScalar(s); cil(c, .12, .12, .7, color, 0, .35, 0); cono(c, .12, .26, 0xc9405a, 0, .83, 0); for (let i = 0; i < 3; i++){ const a = i*TAU/3; caja(c, .2, .18, .02, 0x8a93aa, Math.cos(a)*.14, .09, Math.sin(a)*.14).rotation.y = -a; } c.fuego = resplandor(c, 0x8fc8ff, .55, 0, -.1, 0); return c; }

/* ---------- página ---------- */
export function lugar(paradas){
  const { r:ren, camara, orbita } = motor(), cv = $('cv');
  const E = new THREE.Scene(), C = camara(45, .05, 900), O = orbita(C, 1, 80); E.add(estrellas(1800, 420));
  E.add(new THREE.HemisphereLight(0xcfd8ff, 0x2a2035, 1.1)); const sol = new THREE.DirectionalLight(0xfff1dd, 2.2); sol.position.set(6, 9, 7); E.add(sol);
  let G = null, act = null, ctx = null, tm = 0;
  const limpia = () => { if (!G) return; G.userData.sale?.(); E.remove(G); G.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); $('labels').innerHTML = ''; };
  const texto = () => { const d = act.d, [c, t] = SEM[d.sem]; ficha(d.k, `<span class="sem ${c}">${t}</span><h3>${d.t}</h3>${d.h}<div class="note">${d.nota}</div>`); };
  const PE = pestanas(id => {
    limpia(); const d = paradas.find(p => p.id === id); G = new THREE.Group(); E.add(G); act = { d }; tm = 0; const etiquetas = [];
    ctx = { g:G, camara:C, controles:O, paso:null, msg:null,
      etq(t, sub, pos, dx, dy){ const e = etiqueta(t, sub), p = V(0,0,0), x = { e, ver:true, pos, pon:q => { x.pos = q; }, txt:e.txt }; etiquetas.push({ x, dx, dy, p }); return x; },
      // w: medio ancho de lo que tiene que caber entre los paneles
      mira(dist, alto = .35, centro = [0,0,0], giro = .6, w = 0){ const libre = (chico() ? innerWidth : Math.max(300, innerWidth - 430))/innerHeight; const k = Math.max(innerWidth < innerHeight ? 1.45 : 1, w/(Math.tan(Math.PI/8)*libre)/dist); O.target.set(...centro); C.position.set(Math.sin(giro)*Math.cos(alto)*dist*k, Math.sin(alto)*dist*k, Math.cos(giro)*Math.cos(alto)*dist*k).add(O.target); O.maxDistance = dist*k*3; O.minDistance = dist*.15; O.update(); },
      mandos(...L){ const c = $('ctl'); c.innerHTML = ''; c.hidden = !L.length; c.append(...L); } };
    act.etiquetas = etiquetas; O.enabled = true; O.autoRotate = false; ctx.mandos(); ctx.mira(12); d.arma(ctx); texto();
  });
  PE.ir(PE.deHash() || paradas[0].id);
  arranca((dt, t) => { O.update(); ctx.paso?.(dt, t); ren.clear(); ren.render(E, C);
    for (const { x, p, dx, dy } of act.etiquetas){ const q = typeof x.pos === 'function' ? x.pos() : x.pos; if (q.isVector3) p.copy(q); else p.set(...q); x.e.pon(p, C, x.ver, dx, dy); }
    tm -= dt; if (tm < 0){ tm = .2; const m = ctx.msg?.(), el = $('msg'); el.hidden = !m; if (m){ const s = `<b>${m[0]}</b>${m[1] || ''}`; if (el._s !== s) el.innerHTML = el._s = s; } } });
}
