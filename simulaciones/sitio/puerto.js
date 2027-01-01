// Puertos espaciales descritos con datos: cada página da sus lugares, sus cohetes (por etapas) y su despegue, y este módulo
// arma los modelos sobre el mapa real con el motor de sitio/ y el panel de despegue.js.
//   puerto({ sitio:{lat,lon}, nombre, cfg, lugares, escenas, montajes:{ idLugar:{ cohete, torre, mesa, extra, escena } } })
//   cohete: { etapas:[{ h, r, c, n, t, ig, bandas:[[y, h, color]], aletas, r2, sep }], lat:{ n, h, r, t, c, cono }, cofia:{ h, r, t, c }, punta:{…}, escape:t }
//     t: segundo en que se suelta · ig: segundo en que enciende · fin: segundo en que se apaga. Medidas en metros.
//   torre: { tipo:'fija'|'movil'|'grua'|'riel', h, w, x } · extra(ctx): piezas propias de la página.
import * as THREE from 'three';
import { iniciarSitio } from './motor.js';
import { crearDespegue, recursos } from './despegue.js';
const COL = { blanco:0xf0f1ef, gris:0x9aa39a, negro:0x23272c, rojo:0xb8352a, verde:0x56624a, naranja:0xc8702c, azul:0x2c5aa0, amarillo:0xd9b13a, plata:0xc4cad0 };
const TORRE = -2.6; // gira la torre para que quede al costado y detrás del cohete según la vista
const ON = (a, b) => t => t < a ? 0 : t < a + 1.5 ? (t - a)/1.5 : t < b ? 1 : 0;
export function puerto({ sitio, nombre, cfg, lugares, escenas = {}, montajes = {} }){
  const PLACE = Object.fromEntries(lugares.map(p => [p.id, p])), ids = Object.keys(escenas);
  const CFG = { short:nombre, tod:{ dia:{ hour:13 }, tarde:{ hour:17.5 }, noche:{ hour:20.5 } }, opMain:p => p.ops[0], heightHint:null, ...cfg };
  CFG.modelClear = Object.keys(montajes).map(k => [k, 0, 0, montajes[k].libre || 45]);
  if (ids.length) CFG.cabin = { href:'#despegue-' + ids[0], label:'Ver el despegue →' };
  for (const k of ids){ const e = escenas[k], [o, a] = e.perfil; if (a[0] >= 8) e.perfil = [o, ...[.1, .2, .35, .55, .78].map(f => [a[0]*f, a[1]*f**3, a[2]*f*f]), ...e.perfil.slice(1)]; } // arranque: acelera desde cero
  const D = ids.length ? crearDespegue({ THREE, CFG, sitio:nombre, escenas }) : null;
  CFG.models = X => { const { M_STEEL, M_DARK, M_CONC, M_WHITE_PLAIN, lattice, placeAt, redLight, flood, canvasTex, TEX_BODY_N } = X;
    const R = recursos(THREE, canvasTex), K = {}, mat = c => { c = COL[c] ?? c; if (!K[c]){ K[c] = new THREE.MeshStandardMaterial({ color:c, roughness:.52, metalness:.1, normalMap:TEX_BODY_N }); K[c].normalScale.set(.25, .25); } return K[c]; };
    const TW = new THREE.MeshStandardMaterial({ color:0xb9bec4, roughness:.55, metalness:.4 }), FOSO = new THREE.MeshStandardMaterial({ color:0x141312, roughness:1 });
    const mesh = (geo, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const caja = (w, h, d, m, p, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, p, x, y, z), cil = (r, h, m, p, y = 0, r2 = r, x = 0, z = 0) => mesh(new THREE.CylinderGeometry(r2, r, h, 32), m, p, x, y + h/2, z);
    const torno = (P, m, p, y = 0) => mesh(new THREE.LatheGeometry(P.map(a => new THREE.Vector2(...a)), 36), m, p, 0, y, 0);
    const ojiva = (r, h, m, p, y = 0) => torno([[r, 0], [r, h*.45], [r*.86, h*.66], [r*.55, h*.85], [r*.2, h*.97], [0, h]], m, p, y);
    // cohete por piezas: devuelve { pila, piezas, llamas, alto }
    function cohete(C){ const pila = new THREE.Group(), piezas = [], llamas = []; let y = 0; const E = [];
      C.etapas.forEach((e, i) => { const g = new THREE.Group(); g.position.y = y; pila.add(g); cil(e.r, e.h, mat(e.c || 'blanco'), g, 0, e.r2 || e.r);
        for (const [b, h, c] of e.bandas || []) cil(e.r*1.006, h, mat(c), g, b);
        const n = e.n || 1, rt = n > 1 ? e.r*.34 : e.r*.5; for (let k = 0; k < n; k++){ const a = k/Math.max(1, n > 5 ? n - 1 : n)*2*Math.PI + .78, d = n === 1 || (n > 5 && k === n - 1) ? 0 : e.r*.58; const q = torno([[rt*.35, 0], [rt*.75, -rt*.9], [rt, -rt*2]], M_DARK, g); q.position.x = Math.cos(a)*d; q.position.z = Math.sin(a)*d; }
        if (e.aletas) for (let k = 0; k < e.aletas; k++){ const a = k/e.aletas*2*Math.PI, f = caja(e.r*1.5, e.r*2, e.r*.1, mat(e.ca || 'gris'), g, Math.cos(a)*e.r*1.5, e.r*1.1, Math.sin(a)*e.r*1.5); f.rotation.y = -a; }
        const fl = R.flame(e.r*.95, Math.max(14, e.r*18), e.solido ? 0xfff0d8 : 0xffffff); g.add(fl); llamas.push({ obj:fl, on:ON(e.ig ?? (i ? E[i - 1].t + 1 : -1), e.fin ?? e.t ?? 1e4) });
        if (e.t !== undefined) piezas.push({ obj:g, t:e.t, empuje:[0, -4, 0], giro:.25 }); E.push(e); y += e.h; });
      if (C.lat) for (let k = 0; k < C.lat.n; k++){ const L = C.lat, a = k/L.n*2*Math.PI + (L.a || 0), g = new THREE.Group(), R0 = C.etapas[0].r; if (L.cono) torno([[L.r, 0], [L.r, L.h*.2], [L.r*.35, L.h*.9], [.05, L.h]], mat(L.c || 'blanco'), g); else { cil(L.r, L.h - L.r*2, mat(L.c || 'blanco'), g); ojiva(L.r, L.r*2, mat(L.c || 'blanco'), g, L.h - L.r*2); }
        const fl = R.flame(L.r*.95, Math.max(12, L.r*20)); g.add(fl); g.position.set(Math.cos(a)*(R0 + L.r*(L.cono ? .8 : 1.06)), L.y || 0, Math.sin(a)*(R0 + L.r*(L.cono ? .8 : 1.06))); if (L.cono){ g.rotation.z = Math.cos(a)*.06; g.rotation.x = -Math.sin(a)*.06; } pila.add(g); llamas.push({ obj:fl, on:ON(-1, L.t) }); piezas.push({ obj:g, t:L.t, empuje:[Math.cos(a)*7, 1, Math.sin(a)*7], giro:.7 }); }
      if (C.cofia){ const F = C.cofia, r = F.r || C.etapas.at(-1).r; for (const s of [0, 1]){ const g = new THREE.Group(), P = [[C.etapas.at(-1).r, 0], [r, Math.min(1.2, F.h*.12)], [r, F.h*.55], [r*.84, F.h*.74], [r*.5, F.h*.9], [r*.18, F.h*.98], [0, F.h]]; mesh(new THREE.LatheGeometry(P.map(a => new THREE.Vector2(...a)), 24, s*Math.PI, Math.PI), Object.assign(mat(F.c || 'blanco'), { side:THREE.DoubleSide }), g); g.position.y = y; pila.add(g); if (F.t !== undefined) piezas.push({ obj:g, t:F.t, empuje:[0, .5, 0].map((v, i) => i === 0 ? (s ? -6 : 6) : v), giro:.9, vida:25 }); }
        const s = caja(r*.9, F.h*.34, r*.9, mat('amarillo'), pila, 0, y + F.h*.3, 0); for (const k of [-1, 1]) caja(r*.06, F.h*.3, r*.8, mat('azul'), pila, k*r*.5, y + F.h*.3, 0); y += F.h; }
      if (C.punta){ ojiva(C.etapas.at(-1).r, C.punta.h, mat(C.punta.c || 'rojo'), pila, y); y += C.punta.h; }
      pila.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; }); return { pila, piezas, llamas, alto:y }; }
    for (const [id, M] of Object.entries(montajes)){ const P = PLACE[id], g = new THREE.Group(), L = M.lado || 44; if (L) caja(L, 2, L, M_CONC, g, 0, 1, 0); const ctx = { THREE, g, mesh, caja, cil, torno, ojiva, mat, lattice, redLight, flood, R, TW, M_STEEL, M_DARK, M_CONC, M_WHITE_PLAIN, cohete, placeAt };
      if (M.cohete){ const c = cohete(M.cohete), y0 = M.mesa ?? 5, a = c.alto; c.pila.position.y = y0; g.add(c.pila); const r0 = M.cohete.etapas[0].r;
        if (y0 > 2.5){ for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) caja(r0*.5, y0 - 2, r0*.5, M_STEEL, g, x*r0*1.25, 2 + (y0 - 2)/2, z*r0*1.25); for (const s of [-1, 1]){ caja(r0*3.2, .5, r0*.5, M_STEEL, g, 0, y0 - .35, s*r0*1.25); caja(r0*.5, .5, r0*3.2, M_STEEL, g, s*r0*1.25, y0 - .35, 0); } }
        mesh(new THREE.BoxGeometry(r0*3, .2, L*.45), FOSO, g, 0, 2.06, L*.24);
        const T = M.torre; if (T){ const q0 = new THREE.Group(); q0.rotation.y = T.gira ?? (P.view.az + TORRE); g.add(q0); const w = T.w || 6, h = T.h || a*1.05, x = -(T.x || r0*2 + w*.75 + 1.5);
          if (T.tipo === 'movil'){ const q = new THREE.Group(); q.position.set(x - w, 2, 0); q0.add(q); caja(w*1.7, h, w*1.9, mat(T.c || 'plata'), q, 0, h/2, 0); for (let k = 1; k < 6; k++) caja(w*1.72, .25, w*1.92, M_DARK, q, 0, h*k/6, 0); caja(.3, h*.9, w*.9, M_DARK, q, w*.86, h*.47, 0); for (const s of [-1, 1]) caja(w*5, .3, .6, M_STEEL, q0, x - w, 2.2, s*w*.8); redLight(q0, x - w, h + 3, 0); }
          else if (T.tipo === 'grua'){ const b = new THREE.Mesh(lattice(w*.5, h, Math.max(1.5, h/12), .28, .14), TW); b.position.set(x, 2, 0); b.rotation.z = .12; b.castShadow = true; q0.add(b); caja(w, 1.6, w*.8, M_DARK, q0, x - .4, 2.8, 0); cil(.35, h*.45, M_STEEL, q0, 2, .25, x - w, 0).rotation.z = -.35; }
          else if (T.tipo === 'riel'){ const b = new THREE.Mesh(lattice(w*.4, h, Math.max(1.2, h/14), .3, .14), TW); b.position.set(x, 2, 0); b.castShadow = true; q0.add(b); caja(w*1.4, 2.4, w*1.2, mat(T.c || 'rojo'), q0, x, 3.2, 0); cil(w*.8, 1.2, M_STEEL, q0, 2, w*.8, x, 0); }
          else { const b = new THREE.Mesh(lattice(w, h, Math.max(3, h/12), .55, .28), TW); b.position.set(x, 2, 0); b.castShadow = true; q0.add(b); for (const k of T.brazos || [.35, .6, .82]) caja(Math.abs(x) - r0 - .2, .7, 1.6, mat(T.cb || 'rojo'), q0, x/2 - r0/2, y0 + a*k, 0); redLight(q0, x, h + 3, 0); }
          flood(g, L*.42, 12, L*.42, 0, y0 + a*.5, 0, 3200); flood(g, L*.42, 12, -L*.42, 0, y0 + a*.5, 0, 3200); }
        for (const [x, z, h] of M.pararrayos || []){ const t = new THREE.Mesh(lattice(2.6, h, 5, .3, .16, .3), M_STEEL); t.position.set(x, 2, z); g.add(t); redLight(g, x, h + 2, z); }
        if (M.escena && D) D.registrarMontaje(M.escena, { pad:g, ...c, rec:R, humoDir:[0, 1] }); }
      M.extra?.(ctx); if (M.gira) g.rotation.y = M.gira; placeAt(g, P.lat, P.lon); }
  };
  iniciarSitio({ SITE:sitio, PLACES:lugares, CFG });
}
// piezas de paisaje que repiten varios puertos
export const edificio = (w, h, d, c = 'plata', puerta = 1) => ({ caja, mat, g, M_DARK }) => { caja(w, h, d, mat(c), g, 0, 2 + h/2, 0); caja(w + .6, .8, d + .6, M_DARK, g, 0, 2.4 + h, 0); if (puerta) caja(w*.34, h*.78, .4, M_DARK, g, 0, 2 + h*.39, d/2 + .1); for (let k = 1; k < 5; k++) caja(w + .1, .25, d + .1, mat('gris'), g, 0, 2 + h*k/5, 0); };
export const tanques = (L, c = 'blanco') => ({ mesh, mat, cil, M_STEEL, g, THREE }) => { for (const [x, z, r] of L){ mesh(new THREE.SphereGeometry(r, 28, 20), mat(c), g, x, r*1.6 + 2, z); for (let k = 0; k < 6; k++) cil(.14, r*1.5, M_STEEL, g, 2, .14, x + Math.cos(k*1.047)*r*.8, z + Math.sin(k*1.047)*r*.8); } };
export const plato = (r, el = .8) => ({ g, cil, THREE, mat, mesh, M_STEEL }) => { cil(r*.35, r*1.1, mat('blanco'), g, 2, r*.22); const p = mesh(new THREE.SphereGeometry(r*1.4, 36, 12, 0, 7, 0, .8).translate(0, -r*1.4, 0).scale(1, -1, 1), Object.assign(mat(0xe9ecee), { side:THREE.DoubleSide }), g, 0, r*1.5 + 2, 0); p.rotation.x = el; const f = cil(r*.05, r*.9, M_STEEL, p, 0); };
