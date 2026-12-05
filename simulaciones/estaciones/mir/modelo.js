// Modelo exterior de la Mir (procedural, a escala real en metros). Reutiliza las piezas genéricas de la ISS.
import * as THREE from 'three';
import { MODS, MOD, MOVES, FLIGHTS, D } from './datos.js';
import { buildModule, buildVehicle, orientQ } from '../iss/modelo.js';
import { solar, lattice } from '../iss/tex.js';
export { buildModule, buildVehicle, orientQ };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AX = { '+x':V(1,0,0), '-x':V(-1,0,0), '+y':V(0,1,0), '-y':V(0,-1,0), '+z':V(0,0,1), '-z':V(0,0,-1) };
export const modDir = (m) => AX[m.dir || ('+' + m.ax)];
const P = (p, n) => ({ p:V(...p), n:AX[n] });
// puertos (punto de unión y dirección hacia afuera)
export const PORTS = {
  'nodo+x':P([9.3,0,0],'+x'), 'nodo+y':P([8,1.3,0],'+y'), 'nodo-y':P([8,-1.3,0],'-y'), 'nodo+z':P([8,0,1.3],'+z'), 'nodo-z':P([8,0,-1.3],'-z'),
  'kvant1-x':P([-12.5,0,0],'-x'), 'kristall-z':P([8,0,-17.95],'-z'),
};

let MT = null;
function mats(){
  if (MT) return MT;
  const std = (o) => new THREE.MeshStandardMaterial(o);
  MT = {
    cells: std({ map:solar('ru'), roughness:.3, metalness:.5, side:THREE.DoubleSide }),
    back: std({ color:0xcfd0c8, roughness:.6, side:THREE.DoubleSide }),
    alu: std({ color:0xc8ccd0, roughness:.35, metalness:.85 }), white: std({ color:0xecece6, roughness:.55 }),
    dark: std({ color:0x2b2d30, roughness:.5, metalness:.4 }), gold: std({ color:0xd8a64a, roughness:.35, metalness:.9 }),
    lat: std({ map:lattice(), alphaTest:.5, side:THREE.DoubleSide, roughness:.45, metalness:.8 }),
    scorched: std({ color:0x4a4038, roughness:.9 }),
  };
  return MT;
}
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
// ala solar: largo a lo largo de +x local, cara activa hacia +y local; gira sobre su eje largo para mirar al Sol
function wing(len, w, gap = 0){
  const M = mats(), g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const n = Math.max(1, Math.round(len/2.6));
  for (let i = 0; i < n; i++){ const pl = len/n, x = gap + pl*(i + .5);
    const f = mesh(new THREE.PlaneGeometry(pl - .06, w), M.cells); f.rotation.x = -Math.PI/2; f.position.x = x; inner.add(f);
    const b = mesh(new THREE.PlaneGeometry(pl - .06, w), M.back); b.rotation.x = Math.PI/2; b.position.set(x, -.02, 0); inner.add(b); }
  const mast = mesh(new THREE.CylinderGeometry(.06, .06, len + gap, 6), M.alu); mast.rotation.z = Math.PI/2; mast.position.x = (len + gap)/2; inner.add(mast);
  g.userData.inner = inner; return g;
}
const AXIS_Q = (from, to) => new THREE.Quaternion().setFromUnitVectors(from, to);

export function buildStation(){
  const M = mats(), root = new THREE.Group(), parts = new Map(), wings = [];
  const add = (id, o) => { o.name = id; o.userData.id = id; root.add(o); parts.set(id, o); return o; };
  // módulos
  for (const m of MODS){ const o = buildModule(m); o.position.set(...m.c); o.quaternion.copy(orientQ(modDir(m))); o.userData.home = { p:o.position.clone(), q:o.quaternion.clone() }; add(m.id, o); }
  // alas: [id del elemento, padre, posición, dirección del largo, largo, ancho, separación desde el eje]
  const mkWing = (id, pos, dir, len, w, gap) => { const g = wing(len, w, gap); g.position.set(...pos); g.quaternion.copy(AXIS_Q(V(1,0,0), V(...dir).normalize())); add(id, g); wings.push(g); return g; };
  // módulo base: dos alas grandes (38 m² cada una)
  mkWing('baseW1', [-2.2, 0, 0], [0,0,1], 10.6, 3.6, 2.1); mkWing('baseW2', [-2.2, 0, 0], [0,0,-1], 10.6, 3.6, 2.1);
  // panel dorsal (traído por Kvant‑1, montado sobre el módulo base en 1987)
  mkWing('dorsal', [-3.8, 2.1, 0], [0,1,0], 7.5, 3.0, .4);
  // Kvant‑2: dos alas de 10 m cerca de su extremo
  mkWing('kv2W1', [8, 11.4, 0], [1,0,0], 10, 3.4, 2.2); mkWing('kv2W2', [8, 11.4, 0], [-1,0,0], 10, 3.4, 2.2);
  // Kristall: dos alas plegables de 15 m (en 1995 se mudaron a Kvant‑1)
  mkWing('krW1', [8, 0, -10], [1,0,0], 15, 3.0, 2.2); mkWing('krW2', [8, 0, -10], [-1,0,0], 15, 3.0, 2.2);
  mkWing('kv1W1', [-9.6, 2.1, 0], [0,0,1], 15, 3.0, .4); mkWing('kv1W2', [-9.6, 2.1, 0], [0,0,-1], 15, 3.0, .4);
  // Spektr: cuatro alas (≈ 126 m² en total)
  mkWing('spW1', [8, -8.6, 0], [1,0,0], 11.5, 2.7, 2.2); mkWing('spW2', [8, -8.6, 0], [-1,0,0], 11.5, 2.7, 2.2);
  mkWing('spW3', [8, -8.6, 0], [0,0,1], 11.5, 2.7, 2.2); mkWing('spW4', [8, -8.6, 0], [0,0,-1], 11.5, 2.7, 2.2);
  // Sofora: viga de 14 m sobre Kvant‑1 con el motor VDU en la punta
  const sof = new THREE.Group(); const latM = M.lat.clone(); latM.map = M.lat.map.clone(); latM.map.repeat.set(1, 10); latM.map.needsUpdate = true;
  for (let k = 0; k < 4; k++){ const f = mesh(new THREE.PlaneGeometry(.9, 14), latM); f.position.set(Math.cos(k*Math.PI/2)*.45, 7, Math.sin(k*Math.PI/2)*.45); f.rotation.y = k*Math.PI/2 + Math.PI/2; sof.add(f); }
  sof.position.set(-10.6, 2.05, 0); sof.rotation.z = .25; add('sofora', sof);
  const vdu = new THREE.Group(); const vb = mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), M.gold); vdu.add(vb); const vn = mesh(new THREE.CylinderGeometry(.15, .35, .6, 16), M.dark); vn.position.y = .7; vdu.add(vn);
  vdu.position.set(-10.6 - Math.sin(.25)*14.2, 2.05 + Math.cos(.25)*14.2, 0); add('vdu', vdu);
  // antena y detalles del módulo base
  const ant = mesh(new THREE.CylinderGeometry(.04, .04, 3.5, 6), M.alu); ant.position.set(2.5, 3.6, 1.2); add('antena', ant);
  const dish = mesh(new THREE.SphereGeometry(1.0, 20, 8, 0, Math.PI*2, 0, Math.PI*.32), M.white); dish.rotation.x = Math.PI; dish.position.set(2.5, 5.4, 1.2); parts.get('antena').add(dish); dish.position.set(0, 1.9, 0);
  // naves: Soyuz TM adelante y Progress M atrás
  const soy = buildVehicle('soyuz'); soy.position.copy(PORTS['nodo+x'].p); soy.quaternion.copy(orientQ(V(1,0,0))); add('v-soyuz', soy);
  const pro = buildVehicle('progress'); pro.position.copy(PORTS['kvant1-x'].p); pro.quaternion.copy(orientQ(V(-1,0,0))); add('v-progress', pro);
  root.traverse(o => { if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });

  // ---------- fechas ----------
  const addDate = {}, remDate = {};
  for (const f of FLIGHTS) for (const id of f.add) addDate[id] = D(f.d) + 864e5*12;
  addDate.base = addDate.nodo = D('1986-02-21');
  Object.assign(addDate, { baseW1:D('1986-02-21'), baseW2:D('1986-02-21'), antena:D('1986-02-21'), dorsal:D('1987-06-12'), kv2W1:addDate.kvant2, kv2W2:addDate.kvant2,
    krW1:addDate.kristall, krW2:addDate.kristall, kv1W1:D('1995-06-01'), kv1W2:D('1995-06-01'), sofora:D('1991-09-14'), vdu:D('1992-09-03'),
    spW1:addDate.spektr, spW2:addDate.spektr, spW3:addDate.spektr, spW4:addDate.spektr, 'v-soyuz':D('1986-03-15'), 'v-progress':D('1987-04-20') });
  Object.assign(remDate, { krW1:D('1995-05-26'), krW2:D('1995-05-26') });
  const END = D('2001-03-23');
  const setDate = (t) => {
    for (const [id, o] of parts){ const a = addDate[id]; if (a === undefined) continue; o.visible = t >= a && t < END && !(remDate[id] && t >= remDate[id]); }
    // Kristall: primero frente a Kvant‑2 (abajo), desde 1995 a un costado
    const k = parts.get('kristall'), kr = MOD.kristall; let at = null; for (const [d, w] of MOVES.kristall) if (t >= D(d)) at = w;
    if (at === 'nodo-y'){ const p = PORTS['nodo-y']; k.position.copy(p.p).addScaledVector(p.n, kr.L/2 + .05); k.quaternion.copy(orientQ(p.n.clone().negate())); }
    else { k.position.copy(k.userData.home.p); k.quaternion.copy(k.userData.home.q); }
    const early = at === 'nodo-y';
    for (const id of ['krW1','krW2']){ const w = parts.get(id); w.position.set(...(early ? [8, -10, 0] : [8, 0, -10])); }
    // después del choque de 1997, un ala de Spektr queda doblada y rota
    const hit = t >= D('1997-06-25'); const sw = parts.get('spW3'); sw.userData.broken = hit; sw.rotation.set(0, 0, 0);
    if (hit){ sw.quaternion.copy(AXIS_Q(V(1,0,0), V(.3,-.35,1).normalize())); } else sw.quaternion.copy(AXIS_Q(V(1,0,0), V(0,0,1)));
  };
  // las alas giran sobre su eje largo para mirar al Sol
  const track = (sun) => {
    for (const w of wings){ if (!w.visible || w.userData.broken) continue; const s = sun.clone().applyQuaternion(w.quaternion.clone().invert()); w.userData.inner.rotation.x = Math.atan2(s.z, s.y); }
  };
  return { root, parts, setDate, track, addDate };
}
