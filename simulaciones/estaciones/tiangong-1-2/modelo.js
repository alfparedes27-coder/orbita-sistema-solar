// Modelo exterior de Tiangong‑1 y Tiangong‑2 (procedural, a escala en metros): laboratorio ancho adelante y sección de recursos angosta atrás.
import * as THREE from 'three';
import { EST, D } from './datos.js';
import { buildModule, buildVehicle, orientQ } from '../tiangong/modelo.js?original'; // con «?original» el importmap no lo cambia por este mismo archivo
import { betaCloth, solar, canvas, tex } from '../iss/tex.js';
export { buildModule, buildVehicle, orientQ };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AX = { '+x':V(1,0,0), '-x':V(-1,0,0), '+y':V(0,1,0), '-y':V(0,-1,0), '+z':V(0,0,1), '-z':V(0,0,-1) };
export const modDir = (m) => AX[m.dir];
export const PORTS = { '+x':{ p:V(5.2,0,0), n:AX['+x'] } };
let MT = null;
function mats(){
  if (MT) return MT; const std = (o) => new THREE.MeshStandardMaterial(o), b = betaCloth(33, '#f0f1ef');
  const rot = (() => { const [c, g] = canvas(1024, 160); g.font = '700 96px "Noto Sans SC","Noto Sans CJK SC",sans-serif'; g.fillStyle = '#c2261c'; g.textAlign = 'center'; g.fillText('中国  天宫' + (EST.n === 1 ? '一号' : '二号'), 512, 115); return tex(c); })();
  const ban = (() => { const [c, g] = canvas(300, 200), e = (x, y, r, a = 0) => { g.beginPath(); for (let i = 0; i < 10; i++){ const t = a - Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*.38 : r; g.lineTo(x + Math.cos(t)*q, y + Math.sin(t)*q); } g.fill(); }; g.fillStyle = '#de2910'; g.fillRect(0, 0, 300, 200); g.fillStyle = '#ffde00'; e(50, 50, 30); for (const [x, y] of [[100,20],[120,40],[120,70],[100,90]]) e(x, y, 10, Math.atan2(50 - y, 50 - x)); return tex(c); })();
  return MT = { piel:std({ map:b.map, normalMap:b.bump, normalScale:new THREE.Vector2(.5,.5), roughness:.78 }), gris:std({ color:0x9aa1a6, roughness:.6, metalness:.3 }), alu:std({ color:0xc9ced2, roughness:.35, metalness:.85 }), osc:std({ color:0x26292c, roughness:.5, metalness:.5 }), oro:std({ color:0xd6a24a, roughness:.32, metalness:.9 }), blanco:std({ color:0xf1f2f0, roughness:.55 }), vid:std({ color:0x0b1118, roughness:.05, metalness:.9 }),
    rad:std({ color:0xe8ebec, roughness:.45, metalness:.15 }), cel:std({ map:solar('rosa'), roughness:.3, metalness:.5, side:THREE.DoubleSide }), rev:std({ color:0xd8d6cc, roughness:.6, side:THREE.DoubleSide }), rot:std({ map:rot, transparent:true, roughness:.7 }), ban:std({ map:ban, roughness:.6 }) };
}
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const cx = (r1, r2, x1, x2, m, seg = 48) => { const g = new THREE.CylinderGeometry(r2, r1, x2 - x1, seg); g.rotateZ(-Math.PI/2); const o = mesh(g, m); o.position.x = (x1 + x2)/2; return o; };
export function cuerpo(){
  const M = mats(), g = new THREE.Group(), R = 1.675;
  g.add(cx(R, R, -.9, 4.0, M.piel), cx(R, .75, 4.0, 4.85, M.piel), cx(.62, .62, 4.85, 5.2, M.alu, 32), cx(1.25, R, -1.7, -.9, M.piel), cx(1.25, 1.25, -5.0, -1.7, M.oro), cx(1.0, 1.25, -5.15, -5.0, M.osc));
  for (const x of [-.85, 1.4, 3.8]) g.add(cx(R + .015, R + .015, x, x + .12, M.gris)); for (const x of [-1.75, -3.4, -4.95]) g.add(cx(1.27, 1.27, x, x + .1, M.gris));
  for (const a of [.55, -.55, Math.PI + .55, Math.PI - .55]){ const r = mesh(new THREE.CylinderGeometry(R + .035, R + .035, 1.9, 24, 1, true, a - .32 + Math.PI/2, .64), M.rad); r.geometry.rotateZ(-Math.PI/2); r.position.x = .25; g.add(r); }
  for (let i = 0; i < 2; i++){ const t = mesh(new THREE.CylinderGeometry(.16, .34, .55, 20, 1, true), M.osc); t.rotation.z = -Math.PI/2; t.position.set(-5.35, 0, i ? .5 : -.5); g.add(t); }
  for (const [x, a] of [[.74, Math.PI], [2.66, Math.PI/2]]){ const w = mesh(new THREE.CircleGeometry(.2, 24), M.vid); w.position.set(x, Math.cos(a)*(R + .02), Math.sin(a)*(R + .02)); w.lookAt(x, Math.cos(a)*9, Math.sin(a)*9); g.add(w); }
  const L = mesh(new THREE.PlaneGeometry(3.6, .56), M.rot); L.position.set(1.5, .62, R*.945 + .03); L.rotation.x = -.38; g.add(L); const L2 = L.clone(); L2.position.z *= -1; L2.rotation.set(.38, Math.PI, 0, 'YXZ'); g.add(L2);
  const f = mesh(new THREE.PlaneGeometry(1.0, .67), M.ban); f.position.set(-.1, -.25, R + .04); g.add(f);
  for (const s of [-1, 1]){ const b = mesh(new THREE.CylinderGeometry(.022, .022, 4.2, 6), M.blanco); b.rotation.z = Math.PI/2; b.position.set(1.5, R + .1, s*.6); g.add(b); }
  const an = mesh(new THREE.CylinderGeometry(.03, .03, 1.1, 6), M.alu); an.position.set(-2.4, 1.75, 0); g.add(an); const pl = mesh(new THREE.SphereGeometry(.42, 24, 8, 0, Math.PI*2, 0, Math.PI*.32), M.blanco); pl.rotation.x = Math.PI; pl.position.set(-2.4, 2.6, 0); g.add(pl);
  for (let i = 0; i < 3; i++){ const a = i*Math.PI*2/3, c = mesh(new THREE.BoxGeometry(.3, .14, .14), M.alu); c.position.set(5.15, Math.cos(a)*.52, Math.sin(a)*.52); g.add(c); }
  if (EST.n === 2){ const p = mesh(new THREE.BoxGeometry(.5, .45, .5), M.oro); p.position.set(2.6, R + .22, -.1); g.add(p); }   // detector POLAR
  return g;
}
function ala(len, w, gap){
  const M = mats(), g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); // cuatro paneles por ala
  for (let i = 0; i < 4; i++){ const pl = len/4, x = gap + pl*(i + .5), gm = new THREE.PlaneGeometry(w, pl - .08); gm.rotateZ(Math.PI/2); gm.rotateX(-Math.PI/2); const f = mesh(gm, M.cel); f.position.x = x; const b = mesh(new THREE.PlaneGeometry(pl - .08, w), M.rev); b.rotation.x = Math.PI/2; b.position.set(x, -.02, 0); inner.add(f, b); }
  const m = mesh(new THREE.CylinderGeometry(.05, .05, gap + .2, 8), M.alu); m.rotation.z = Math.PI/2; m.position.x = (gap + .2)/2; inner.add(m); g.userData.inner = inner; return g;
}
export function buildStation(){
  const root = new THREE.Group(), parts = new Map(), wings = [], add = (id, o, padre = root) => { o.name = id; padre.add(o); parts.set(id, o); return o; }, base = add('tianhe', cuerpo());
  for (const [id, s] of [['iroA', 1], ['iroB', -1]]){ const w = ala(6.6, 2.6, 1.7); w.position.set(-3.3, 0, 0); w.quaternion.setFromUnitVectors(V(1,0,0), V(0,0,s)); add(id, w, base); wings.push(w); }
  const vis = new Map(); for (const [tipo, p, a, b] of EST.visitas){ const id = 'v-' + tipo + p; if (!parts.has(id)){ const o = buildVehicle(tipo); o.position.copy(PORTS[p].p); o.quaternion.copy(orientQ(PORTS[p].n)); add(id, o); vis.set(id, []); } vis.get(id).push([a, b]); }
  const setDate = (t) => { const viva = t >= EST.T0 - 6e7 && t <= EST.T1 + 432e5; parts.forEach((o, id) => { o.visible = vis.has(id) ? viva && vis.get(id).some(([a, b]) => t >= a && t <= b) : viva; }); };
  const track = (sun) => { for (const w of wings){ if (!w.visible) continue; const s = sun.clone().applyQuaternion(w.getWorldQuaternion(new THREE.Quaternion()).invert()); w.userData.inner.rotation.x = Math.atan2(s.z, s.y); } };
  return { root, parts, setDate, track };
}
// Larga Marcha 2F/T: cubierta más ancha y sin torre de escape
export function ajustaCohete(L, f){
  if (f.veh !== 'cz2ft') return; const M = mats(), R = L.R, b = cuerpo(); R.payload.clear(); b.rotation.z = Math.PI/2; b.position.y = 38.2 + 5.6; R.payload.add(b);
  const i = R.parts.findIndex(p => p.drop === 120); if (i >= 0){ R.g.remove(R.parts[i].o); R.parts.splice(i, 1); }
  const r = 2.1, y0 = 37.4, cil = 8.3, nar = 4.2; for (const p of R.parts){ const s = p.o.userData.side; if (!s) continue; p.o.clear(); p.drop = 215; const ini = s > 0 ? 0 : Math.PI, piel = M.blanco.clone(); piel.side = THREE.DoubleSide;
    const c = mesh(new THREE.CylinderGeometry(r, r, cil, 32, 1, true, ini, Math.PI), piel); c.position.y = y0 + cil/2; const o = mesh(new THREE.LatheGeometry(Array.from({ length:17 }, (_, k) => new THREE.Vector2(r*Math.pow(1 - k/16, .6) + .001, y0 + cil + nar*k/16)), 32, ini, Math.PI), piel); p.o.add(c, o); }
  R.top = y0 + cil + nar;
}
