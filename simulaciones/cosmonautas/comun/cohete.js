// El R‑7 y sus tres versiones históricas, en metros. Origen: plano de salida de las toberas del bloque central; +Y arriba.
//   sputnik  → 8K71PS con el Sputnik 1 (29,17 m, 267 t)     laika → 8K71PS con el Sputnik 2 (≈ 31 m)
//   vostok   → 8K72K con la Vostok 1 (38,36 m, 287 t): lleva encima el bloque E
// Largos, diámetros y ancho total (10,3 m) publicados; remaches, tuberías y tono de la pintura, aproximados a partir de fotos.
import { THREE, V, lim, suave, azar, lienzo, mat, malla, torno, cil, caja, barra, barraG, tuboC, brillo, humoT, destello, std, D2R, TAU, mergeGeometries } from './base.js';
import { esfera1, conoSputnik2, vostok } from './naves.js';

function toberas(p, n, r, R, y, m){ const P = []; for (let i = 0; i < n; i++){ const a = i*TAU/n + Math.PI/4, q = malla(torno([[R*.42, .62], [R*.36, .5], [R*.55, .3], [R*.85, .08], [R, 0]], 24), m.tobera, p, Math.cos(a)*r, y, Math.sin(a)*r); malla(cil(R*.42, R*.42, .3, 16), m.oscuro, p, Math.cos(a)*r, y + .75, Math.sin(a)*r); P.push(q.position.clone()); } return P; }
const escarchaT = (() => { let t; return () => { if (t) return t; const r = azar(21); t = lienzo(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 1500; i++){ const x = r()*w, y = r()*h, s = 4 + r()*26, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgba(244,250,255,${.16 + r()*.2})`); q.addColorStop(1, 'rgba(244,250,255,0)'); g.fillStyle = q; g.fillRect(x - s, y - s, 2*s, 2*s); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; })();
const conUV = (g, u, v) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i)*u, a.getY(i)*v); return g; };
function helada(p, pts, y = 0){ const m = new THREE.MeshStandardMaterial({ map:escarchaT(), transparent:true, roughness:.95, polygonOffset:true, polygonOffsetFactor:-1, depthWrite:false }); const o = malla(conUV(torno(pts.map(q => [q[0] + .012, q[1]]), 40), 3, 2), m, p, 0, y, 0); o.castShadow = false; return o; }

export function r7(tipo){
  const m = mat(), g = new THREE.Group(), nucleo = new THREE.Group(), laterales = [], fuegos = [], hielo = [], piel = tipo === 'vostok' ? m.verdoso : m.gris; g.add(nucleo);
  // ---- bloque A (central)
  const pA = [[.98, .95], [1.025, 1.15], [1.025, 11.8], [1.475, 19.35], [1.475, 20.45], [1.33, 26.6]];
  malla(conUV(torno(pA, 64), 3, 9), piel, nucleo); malla(torno([[0, 1.0], [.98, 1.0]], 40), m.oscuro, nucleo); hielo.push(helada(nucleo, [[1.06, 12.4], [1.475, 19.35], [1.475, 20.45], [1.36, 25]]));
  for (const [y, r, h] of [[1.25, 1.035, .28], [6.4, 1.035, .1], [11.8, 1.04, .22], [19.4, 1.49, .3], [20.4, 1.485, .16], [23.6, 1.412, .1], [26.45, 1.35, .3]]) malla(cil(r, r, h, 64, true), m.banda, nucleo, 0, y, 0);
  for (const a of [.9, 2.5]) { const c = malla(caja(.2, 13.2, .1), piel, nucleo, Math.cos(a)*1.05, 5.9, Math.sin(a)*1.05); c.rotation.y = -a + Math.PI/2; c.scale.y = .75; }
  toberas(nucleo, 4, .5, .36, .02, m); for (let i = 0; i < 4; i++){ const a = i*TAU/4; malla(torno([[.07, .42], [.06, .34], [.14, 0]], 16), m.tobera, nucleo, Math.cos(a)*.98, .3, Math.sin(a)*.98); }
  fuegos.push({ p:nucleo, x:0, y:0, z:0, r:.95, et:'A' });
  // ---- bloques B, V, G y D (laterales): el origen de cada grupo es la punta, por donde se apoya y gira al soltarse
  for (let i = 0; i < 4; i++){ const a = i*TAU/4 + Math.PI/4, b = new THREE.Group(), dir = V(Math.cos(a), 0, Math.sin(a)), eje = new THREE.Group(); b.position.copy(dir).multiplyScalar(1.56).setY(19.55); eje.rotation.set(0, -a, 0); b.add(eje); const c = new THREE.Group(); eje.add(c);   // dentro de c: +x hacia afuera, −y hacia abajo
    c.rotation.z = 2.75*D2R; const pb = [[1.27, -18.75], [1.34, -18.5], [1.34, -15.4], [1.12, -10.4], [.76, -5.1], [.4, -1.35], [.16, -.12], [.05, 0]];
    malla(conUV(torno(pb, 48), 3, 6), piel, c); malla(torno([[0, -18.7], [1.27, -18.7]], 32), m.oscuro, c); hielo.push(helada(c, [[1.0, -8.4], [.76, -5.1], [.4, -1.35]]));
    for (const [y, r, h] of [[-18.3, 1.355, .26], [-15.4, 1.352, .22], [-12.9, 1.24, .1], [-10.4, 1.135, .16], [-8.2, .985, .1], [-5.1, .78, .14], [-1.35, .42, .12]]) malla(cil(r + (y > -15 ? .012 : 0), r, h, 48, true), m.banda, c, 0, y, 0);
    malla(new THREE.SphereGeometry(.13, 16, 12), m.acero, c, 0, .02, 0); for (const z of [-.5, .5]) malla(caja(.1, 2.7, .14), m.banda, c, 1.24, -16.9, z);
    { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.36, 0); s.lineTo(1.36, .5); s.lineTo(0, 1.7); const f = malla(new THREE.ExtrudeGeometry(s, { depth:.09, bevelEnabled:false }), m.banda, c, 1.3, -18.6, -.045); f.castShadow = true; }                       // timón aerodinámico
    toberas(c, 4, .54, .36, -19.72, m); for (const z of [-1, 1]) malla(torno([[.07, .42], [.06, .34], [.14, 0]], 16), m.tobera, c, .55, -19.45, z*.98);
    b.userData = { dir, c, base:b.position.clone() }; g.add(b); laterales.push(b); fuegos.push({ p:c, x:0, y:-19.74, z:0, r:1.02, et:'L' }); }
  // tirantes de abajo entre el centro y los laterales
  const tir = new THREE.Group(); g.add(tir); for (let i = 0; i < 4; i++){ const a = i*TAU/4 + Math.PI/4; for (const s of [-.25, .25]) barra(V(Math.cos(a + s)*1.0, 1.6, Math.sin(a + s)*1.0), V(Math.cos(a + s*.4)*1.3, 1.75, Math.sin(a + s*.4)*1.3), .05, m.acero, tir); }
  // ---- punta de cada versión
  let alto, cofia = [], carga = null, etapaE = null, yCarga = 0;
  if (tipo === 'sputnik'){
    malla(conUV(torno([[1.33, 26.6], [1.33, 27.05], [1.2, 27.35], [.72, 28.12], [.6, 28.3], [.56, 28.42]], 56), 3, 1), piel, nucleo); malla(cil(1.345, 1.345, .1, 56, true), m.banda, nucleo, 0, 27.05, 0); for (let i = 0; i < 4; i++){ const a = i*TAU/4, t = malla(caja(.32, .16, .05), m.banda, nucleo, Math.cos(a)*1.34, 26.85, Math.sin(a)*1.34); t.rotation.y = -a + Math.PI/2; }
    carga = esfera1(); yCarga = 28.66; carga.position.y = yCarga; nucleo.add(carga); const k = new THREE.Group(); malla(torno([[.545, 0], [.55, .06], [.06, .68], [0, .75]], 48), m.blanco, k); k.position.y = 28.42; nucleo.add(k); cofia.push(k); alto = 29.17; k.scale.set(1.12, 1, 1.12);
  } else if (tipo === 'laika'){
    malla(torno([[1.33, 26.6], [1.33, 27.0], [1.12, 27.5]], 56), m.espejo, nucleo); carga = conoSputnik2(); yCarga = 27.45; carga.position.y = yCarga; nucleo.add(carga);
    const pts = [[1.16, 0], [1.13, .9], [.93, 2.1], [.62, 3.1], [.3, 3.75], [.1, 3.98], [0, 4.0]]; for (const s of [0, 1]){ const h = new THREE.Group(); malla(torno(pts, 32, s*Math.PI, Math.PI), std(0xe9eae4, { side:THREE.DoubleSide, roughness:.5 }), h); h.position.y = 27.45; h.userData.s = s; nucleo.add(h); cofia.push(h); } alto = 31.4;
  } else {
    const G = [], q = (a, y, r) => V(Math.cos(a)*r, y, Math.sin(a)*r); for (let i = 0; i < 12; i++){ const a = i*TAU/12, b = (i + .5)*TAU/12, c = (i + 1)*TAU/12; G.push(barraG(q(a, 26.6, 1.3), q(b, 27.75, 1.25), .035), barraG(q(b, 27.75, 1.25), q(c, 26.6, 1.3), .035)); } malla(mergeGeometries(G), m.acero, nucleo); malla(torno([[0, 26.75], [1.31, 26.62]], 40), m.oscuro, nucleo);
    etapaE = new THREE.Group(); etapaE.position.y = 27.75; g.add(etapaE); malla(conUV(torno([[1.22, 0], [1.28, .1], [1.28, 2.84], [1.2, 2.9]], 56), 3, 1), piel, etapaE); for (const y of [.12, 1.4, 2.75]) malla(cil(1.292, 1.292, .1, 56, true), m.banda, etapaE, 0, y, 0); hielo.push(helada(etapaE, [[1.28, .3], [1.28, 1.35]])); malla(torno([[0, .06], [1.22, .02]], 40), m.oscuro, etapaE);
    malla(torno([[.16, .1], [.12, -.05], [.3, -.42], [.42, -.85]], 32), m.tobera, etapaE); for (let i = 0; i < 4; i++){ const a = i*TAU/4 + .4; malla(torno([[.05, 0], [.04, -.06], [.1, -.32]], 14), m.tobera, etapaE, Math.cos(a)*.85, 0, Math.sin(a)*.85); } fuegos.push({ p:etapaE, x:0, y:-.86, z:0, r:.4, et:'E' });
    carga = vostok(); yCarga = 2.95; carga.position.y = yCarga; etapaE.add(carga);
    const pts = [[1.29, 0], [1.29, 4.6], [1.24, 5.2], [1.02, 6.1], [.66, 6.95], [.3, 7.42], [.12, 7.62], [0, 7.66]], ag = 0;
    for (const s of [0, 1]){ const h = new THREE.Group(); malla(conUV(torno(pts, 40, s*Math.PI, Math.PI), 2, 3), std(0xb9beb2, { map:m.chapa, side:THREE.DoubleSide, roughness:.55 }), h); malla(cil(1.3, 1.3, .1, 40, true), m.banda, h, 0, 4.6, 0); h.position.y = 2.85; h.userData.s = s; etapaE.add(h); cofia.push(h);
      if (s === 0){ const v = malla(new THREE.CircleGeometry(.56, 32), m.negro, h, 1.272, 3.15, .0); v.rotation.y = Math.PI/2; const r = malla(new THREE.TorusGeometry(.57, .045, 8, 36), m.banda, h, 1.285, 3.15, 0); r.rotation.y = Math.PI/2; const e = malla(new THREE.SphereGeometry(1.13, 24, 16, -.42, .84, Math.PI/2 - .42, .84), std(0xc9c5b8, { roughness:.7 }), h, .16, 3.15, 0); e.rotation.y = Math.PI; } }
    alto = 38.36;
  }
  return { g, nucleo, laterales, tir, cofia, carga, yCarga, etapaE, fuegos, hielo, alto, tipo };
}

// ---------- fuego: un cono con ruido por grupo de motores; se abre al subir porque afuera hay menos aire ----------
const FV = `varying vec3 vP; varying vec3 vN, vV; uniform float uA, uT; void main(){ vec3 p = position; float y = -p.y; float ab = 1. + uA*pow(max(y, 0.), .55)*3.4 - (1. - uA)*y*.45; p.xz *= ab*(1. + .05*sin(y*34. - uT*46.)*(1. - uA)); vP = vec3(position.x, y, position.z); vec4 mv = modelViewMatrix*vec4(p, 1.); vN = normalMatrix*normalize(vec3(normal.x, 0., normal.z)); vV = -mv.xyz; gl_Position = projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`, FF = `varying vec3 vP; varying vec3 vN, vV; uniform float uA, uT, uK, uAz;
#include <common>
#include <logdepthbuf_pars_fragment>
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
#include <logdepthbuf_fragment>
 float y = vP.y, a = atan(vP.z, vP.x); float e = mix(.32, 1., abs(dot(normalize(vN), normalize(vV)))); float f = n(vec2(a*3., y*9. - uT*22.))*.6 + n(vec2(a*7., y*22. - uT*40.))*.4; float al = pow(e, mix(1.1, 2.4, uA))*pow(max(1. - y, 0.), mix(.95, 1.9, uA))*(.55 + .75*f)*smoothstep(0., .015, y + .012);
 vec3 c = mix(vec3(1., .93, .74), vec3(1., .55, .17), smoothstep(.0, .55, y + f*.18)); c = mix(c, vec3(1., .30, .08), smoothstep(.5, 1., y)); c = mix(c, vec3(.75, .68, .95), uA*.35*smoothstep(.2, 1., y) + uAz*.5); gl_FragColor = vec4(c*al*uK*mix(1.9, .85, uA), 1.); }`;
export function fuego(r7m){ const L = [];
  for (const f of r7m.fuegos){ const E = f.et === 'E', u = { uA:{ value:E ? 1 : 0 }, uT:{ value:0 }, uK:{ value:0 }, uAz:{ value:E ? 1 : 0 } }, gg = new THREE.CylinderGeometry(1, 1, 1, 40, 36, true); gg.translate(0, -.5, 0);
    const o = new THREE.Mesh(gg, new THREE.ShaderMaterial({ vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\n' + FV, fragmentShader:FF, uniforms:u, transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending })); o.position.set(f.x, f.y, f.z); o.frustumCulled = false; o.visible = false; o.renderOrder = 5; f.p.add(o); const s = destello(0xffb565, f.r*9, f.p, 0); s.position.set(f.x, f.y - f.r*.8, f.z); s.renderOrder = 6; L.push({ f, o, u, s }); }
  return { L, poner(kA, kL, kE, vacio, t){ for (const q of L){ const k = { A:kA, L:kL, E:kE }[q.f.et], r = q.f.r; q.o.visible = k > .01; q.s.material.opacity = k*(.55 - .3*vacio)*(.9 + .1*Math.sin(t*61)); q.s.visible = k > .01; if (k <= .01) continue; const a = q.f.et === 'E' ? 1 : vacio; q.u.uA.value = a; q.u.uT.value = t; q.u.uK.value = k*(.92 + .08*Math.sin(t*53 + r)); q.o.scale.set(r, r*(q.f.et === 'E' ? 26 : 25 + 18*a)*(.75 + .25*k), r); } } }; }
