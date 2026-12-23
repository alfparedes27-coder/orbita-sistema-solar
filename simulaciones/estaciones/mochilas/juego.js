// Mochilas de gas: escenas, cámaras, mandos, pasos de cada caminata y resultado. La física está en vuelo.js; los trajes, en trajes.js y equipos.js; lo demás, en naves.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sombraPerezosa, soltar } from '../../comun/gpu.js';
import { MODS } from '../mir/datos.js';
import { buildStation, modDir } from '../mir/modelo.js';
import { Orbit, sunECI, makeSky } from '../iss/orbita.js';
import * as Eq from './equipos.js';
import { gemini4, transbordador, muelleSPK } from './naves.js';
import { Paseo, Cuerda, Tubo } from './vuelo.js';
import { UNIDADES, MISIONES, HISTORIA, APARTE, FUENTES, num, min } from './misiones.js';

const $ = (id) => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = (a) => V(...a), Q = () => new THREE.Quaternion(), ab = Math.abs, lim = (x, a, b) => Math.max(a, Math.min(b, x)), D2R = Math.PI/180;
const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const postura = (f, u) => { const b = A(f).normalize().negate(), r = A(u).cross(b).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, b.clone().cross(r), b)); };

// ---------- dibujo ----------
const renderer = new THREE.WebGLRenderer({ canvas:$('gl'), antialias:true, powerPreference:'high-performance' });
let pr = Math.min(devicePixelRatio, 2); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let atmos = null; const sky = makeSky(); sky.scene.traverse(o => { if (o.isSprite) o.material.color.setScalar(5);
  // con la cámara «Nave» el borde de la Tierra se ve muy ampliado: aquí el aire se va apagando con la altura, como en las fotos
  if (o.isMesh && o.material.side === THREE.BackSide) o.material.fragmentShader = `uniform vec3 sun; varying vec3 vW; uniform vec3 centro; void main(){ vec3 d = normalize(vW - cameraPosition), c = centro - cameraPosition; float t = dot(c, d); vec3 k = t*d - c; float h = max(0., length(k) - ${sky.earth.geometry.parameters.radius.toFixed(1)}); vec3 n = normalize(k); float s = dot(n, sun), lit = smoothstep(-.3, .2, s), a = exp(-h/11.);
    vec3 q = mix(vec3(.16,.38,1.), vec3(.78,.9,1.), exp(-h/7.)); q = mix(vec3(1.,.45,.2)*(.4 + .6*exp(-h/9.)), q, smoothstep(-.08, .3, s)); gl_FragColor = vec4(q*lit, a*lit*1.05); }`, o.material.uniforms.centro = { value:new THREE.Vector3() }, atmos = o; });
const ext = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side:THREE.BackSide, vertexShader:'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader:'varying vec3 p; void main(){ vec3 d = normalize(p); float y = d.y, n = sin(d.x*9. + sin(d.z*7.)*2.)*.5 + .5; gl_FragColor = vec4(mix(mix(vec3(.24,.38,.6), vec3(.62,.68,.74), n*n), vec3(.01), smoothstep(-.3,.08,y)) + vec3(9.)*smoothstep(.985,.995,dot(d, normalize(vec3(.4,.8,.45)))), 1.); }' }))); ext.environment = pm.fromScene(es, .01).texture; }
const sun = new THREE.DirectionalLight(0xfff6ea, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; ext.add(sun, sun.target); sombraPerezosa(ext, sun, 3.5e-4);
const brillo = new THREE.HemisphereLight(0x000000, 0x5a7fb0, .5), amb = new THREE.AmbientLight(0xffffff, .04); ext.add(brillo, amb);
const cam = new THREE.PerspectiveCamera(50, 1, .05, 1500), gcam = sky.cam;
function lente(c, W, H, cx, cy, f, near, far){ c.fov = 2*Math.atan(H/2/f)/D2R; c.aspect = W/H; c.near = near; c.far = far; c.setViewOffset(W, H, W/2 - cx, H/2 - cy, W, H); }
// junta en una sola malla las piezas quietas que comparten material
function compacta(g, salvo = []){ g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), por = new Map(), fuera = new Set(salvo), quita = [];
  const anda = (o) => { if (fuera.has(o) || !o.visible) return; if (o.isMesh){ const m = [o.material].flat()[0]; let q = o.geometry.clone(); for (const k of Object.keys(q.attributes)) if (!['position','normal','uv'].includes(k)) q.deleteAttribute(k); q.clearGroups(); if (q.index) q = q.toNonIndexed(); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*2), 2)); const mt = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); q.applyMatrix4(mt); if (mt.determinant() < 0){ for (const at of Object.values(q.attributes)){ const s = at.itemSize, a = at.array; for (let i = 0; i < at.count; i += 3) for (let k = 0; k < s; k++){ const x = a[(i + 1)*s + k]; a[(i + 1)*s + k] = a[(i + 2)*s + k]; a[(i + 2)*s + k] = x; } } } if (!por.has(m)) por.set(m, []); por.get(m).push(q); quita.push(o); } o.children.forEach(anda); };
  anda(g); quita.forEach(o => o.removeFromParent()); for (const [m, L] of por){ const o = new THREE.Mesh(mergeGeometries(L), m); o.castShadow = o.receiveShadow = !m.transparent; g.add(o); L.forEach(q => q.dispose()); } return g; }

// ---------- trajes ----------
const hechos = {};
function traje(id){ return hechos[id] ??= (() => { const n = Eq[UNIDADES[id].modelo](), salvo = new Set([...n.js, n.gun].filter(Boolean)); n.g.updateMatrixWorld(true);
  // la cabeza va aparte: en la vista del casco no se dibuja
  const cabeza = new THREE.Group(), b = new THREE.Box3(), c = V(), z = V(), L = []; n.g.traverse(o => { if (!o.isMesh || salvo.has(o)) return; b.setFromObject(o); b.getCenter(c); b.getSize(z); if (Math.hypot(c.x - n.ojo.x, c.z - n.ojo.z) < .3 && b.max.y > n.ojo.y - .04 && b.min.y > n.ojo.y - .45 && z.length() < .95) L.push(o); }); n.g.add(cabeza); L.forEach(o => cabeza.attach(o)); compacta(cabeza); if (n.gun) compacta(n.gun, n.js);
  compacta(n.g, [cabeza, ...salvo]); n.cabeza = cabeza;
  if (id === 'spk'){ // detector de radiación Spin‑6000 que llevó Viktorenko en el pecho
    const m = Eq.materiales(), d = new THREE.Group(), k = (w, h, l, x, y, q, t) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), t); o.position.set(x, y, q); o.castShadow = o.receiveShadow = true; d.add(o); }; k(.5, .46, .34, 0, .32, -.78, m.pint); k(.42, .38, .02, 0, .32, -.96, m.pint2); k(.52, .03, .36, 0, .32, -.78, m.negro); k(.06, .06, .3, -.2, .12, -.5, m.alu); k(.06, .06, .3, .2, .12, -.5, m.alu); k(.16, .1, .03, .1, .4, -.6, m.negro); n.detector = d; n.g.add(d); }
  return n; })(); }

// ---------- naves ----------
const naves = {}, giraT = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(0, -1, 0), V(1, 0, 0)));   // transbordador: la nariz hacia la Tierra y la bodega hacia adelante
function nave(id, s){ return naves[id] ??= (() => {
  if (id === 'gemini'){ const n = gemini4(); return { g:compacta(n.g), ch:n.choques, r:[2.8, 0, 0], a:5 }; }
  if (id !== 'mir'){ const n = transbordador(id); compacta(n.g); const g = new THREE.Group(); n.g.quaternion.copy(giraT); g.add(n.g); return { g, ch:n.choques.map(([a, b, r]) => [a.clone().applyQuaternion(giraT), b.clone().applyQuaternion(giraT), r]), r:[0, 2, 0], a:20 }; }
  const e = buildStation(); e.setDate(Date.parse('1990-02-03T12:00:00Z')); e.track(s); const m = muelleSPK(); m.g.position.set(8, 13.72, 0); e.root.add(m.g); const vis = MODS.filter(k => e.parts.get(k.id).visible);
  // el tapón del extremo queda debajo de la escotilla nueva
  { const k = e.parts.get('kvant2'), b = new THREE.Box3(), z = V(), c = V(); e.root.updateMatrixWorld(true); k.traverse(o => { if (!o.isMesh) return; b.setFromObject(o); b.getCenter(c); b.getSize(z); if (c.y > 13.6 && z.x < 1.6 && z.z < 1.6) o.visible = false; }); }
  const ch = vis.map(k => { const c = A(k.c), d = modDir(k), h = Math.max(0, k.L/2 - k.R*.85); return [c.clone().addScaledVector(d, -h), c.clone().addScaledVector(d, h), k.R*.96]; });
  for (const s of [-1, 1]){ for (const z of [-.9, .9]) ch.push([V(8 + s*4, 11.4, z), V(8 + s*12.5, 11.4, z), .75]); for (const x of [-3.2, -1.2]) ch.push([V(x, 0, s*4), V(x, 0, s*12.6), .75]); } ch.push([V(-3.8, 3.4, 0), V(-3.8, 9.4, 0), .9], [V(8.96, 14.05, -.35), V(8.96, 14.05, .35), .2], [V(8, 13.8, 1.05), V(8, 15.4, 1.05), .1], [V(14, 0, 0), V(16.5, 0, 0), 1.2], [V(-15, 0, 0), V(-18, 0, 0), 1.2]);
  compacta(e.root); return { g:e.root, ch, r:[5, 7, 0], a:20 }; })(); }

// ---------- órbita: la hora y el lugar de cada caminata ----------
let orbit = null; const sunE = V(1, 0, 0); let simT = Date.now(), luz = null;
function orbita(m){ const d = new Date(m.hora), g = window.satellite.gstime(d), i = m.inc*D2R, u = Math.asin(lim(Math.sin(m.lat*D2R)/Math.sin(i), -1, 1)), raan = (((g + m.lon*D2R - Math.atan2(Math.cos(i)*Math.sin(u), Math.cos(u)))/D2R) % 360 + 720) % 360, n = Math.sqrt(398600.4/(6378.14 + m.alt)**3)*86400/2/Math.PI;
  const chk = (l) => l.slice(0, 68) + [...l.slice(0, 68)].reduce((s, c) => s + (c >= '0' && c <= '9' ? +c : c === '-' ? 1 : 0), 0) % 10, y = d.getUTCFullYear(), ep = String(y % 100).padStart(2, '0') + ((d - Date.UTC(y, 0, 1))/864e5 + 1).toFixed(8).padStart(12, '0'), f = (x) => x.toFixed(4).padStart(8);
  orbit = new Orbit([chk(`1 00001U 65043A   ${ep}  .00000000  00000-0  00000-0 0  999 `), chk(`2 00001 ${f(m.inc)} ${f(raan)} 0000100 ${f(0)} ${f(((u/D2R) + 360) % 360)} ${n.toFixed(8).padStart(11)}00001 `)]); simT = +d; }

// ---------- partida ----------
const S = { modo:'menu', fase:'vuelo', u:'spk', nivel:lee('moch-nivel', 'facil'), cam:'detras', warp:1, paso:0, son:true, auto:false };
let un = UNIDADES.spk, mi = MISIONES.serebrov, tr = null, nv = null, vuelo = null, cuerda = null, tubo = null; const ref = V(), ctx = { S, get v(){ return vuelo; } };
const matC = { gemini:new THREE.MeshStandardMaterial({ color:0xd9a53f, metalness:.85, roughness:.32 }), mir:new THREE.MeshStandardMaterial({ color:0xf2f2ea, roughness:.6, emissive:0x777770 }) };
function monta(id){
  mi = MISIONES[id]; un = UNIDADES[mi.u]; S.u = mi.u; orbita(mi); orbit.at(new Date(simT)); sunECI(simT, sunE); const s = sky.update(orbit, sunE, simT, 'station');
  const t = traje(mi.u), n = nave(mi.nave, s.sunLocal); if (tr !== t){ if (tr) ext.remove(tr.g); tr = t; ext.add(t.g); } if (nv !== n){ if (nv) ext.remove(nv.g); nv = n; ext.add(n.g); } if (t.detector) t.detector.visible = !!mi.detector;
  vuelo = new Paseo(un); vuelo.choques = n.ch; vuelo.situar(A(mi.p0), postura(mi.f0, mi.u0)); ref.copy(A(mi.ref)); if (mi.v0) vuelo.v.copy(A(mi.v0)); if (mi.w0) vuelo.w.copy(A(mi.w0)).multiplyScalar(D2R); vuelo.frenaGiro = !mi.suelto;
  if (tubo){ ext.remove(tubo.m); tubo.m.geometry.dispose(); tubo = cuerda = null; } if (mi.cable){ vuelo.cable = { ...mi.cable, p:A(mi.cable.p), gancho:t.gancho }; const g = mi.nave === 'gemini'; cuerda = new Cuerda(g ? 34 : 24, mi.cable.largo || 5); tubo = new Tubo(g ? cuerda.n*3 - 2 : cuerda.n, g ? .019 : .0025, matC[mi.nave]); ext.add(tubo.m); posa(); cuerda.tiende(vuelo.cable.p, gancho()); }
}
const gancho = () => V().copy(un.pistola ? V(-.16, -.12, -.2) : tr.gancho).applyQuaternion(vuelo.q).add(vuelo.p);
function posa(){ tr.g.position.copy(vuelo.p); tr.g.quaternion.copy(vuelo.q); }
function empieza(modo, id){
  sueltaTodo(); monta(id); Object.assign(S, { modo, mis:id, fase:'vuelo', paso:0, bien:0, warp:1, tFin:0, fijo:0, minimo:false, auto:modo === 'auto', max:0, rec:0, vuelta:0, cuenta:0, golpes:0, vf:0, roza:0, avisado:false, tLinea:0 }); S.traza = [];
  vuelo.orbita = S.nivel === 'real' && modo !== 'auto'; cq.copy(vuelo.q); Object.assign(fuera, vista0()); mira.yaw = mira.pit = 0; $('menu').hidden = $('fin').hidden = true; $('top').hidden = $('ctl').hidden = false; tarj.key = ''; mandos(); camara('detras'); warpTxt(); alEntrar(); mide(); guia(); medidor(); lay.key = '';
  history.replaceState(null, '', '#' + id + '-' + modo); if (S.son) sonido();
}
const warpTxt = () => { $('bWarp').textContent = '×' + S.warp; $('bWarp').title = 'Acelerar el tiempo'; };
const paso = () => S.modo === 'libre' ? null : mi.pasos[S.paso];

// ---------- cámaras ----------
const fuera = { yaw:.5, pit:.2, d:4.6 }, mira = { yaw:0, pit:0 }, cq = Q(), vista0 = () => ({ yaw:.42, pit:.2, d:innerWidth < innerHeight ? 6 : 5 });
function camara(c){ S.cam = c; document.body.dataset.cam = c; document.querySelectorAll('.cams button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c))); lay.key = ''; }
document.querySelectorAll('.cams button').forEach(b => b.onclick = () => { if (S.cam === 'detras' && b.dataset.c === 'detras') Object.assign(fuera, vista0()); camara(b.dataset.c); });
{ const pts = new Map(); let sep = 0; const gl = $('gl');
  gl.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); gl.setPointerCapture(e.pointerId); sep = 0; });
  gl.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2){ const [p, q] = [...pts.values()], s = Math.hypot(p[0] - q[0], p[1] - q[1]); if (sep) fuera.d = lim(fuera.d*sep/s, 2.2, 60); sep = s; return; }
    if (S.cam === 'detras'){ fuera.yaw -= dx*.007; fuera.pit = lim(fuera.pit + dy*.006, -1.45, 1.45); } else if (S.cam === 'casco'){ mira.yaw = lim(mira.yaw + dx*.0035, -1.1, 1.1); mira.pit = lim(mira.pit + dy*.0035, -1.15, .7); } });
  for (const k of ['pointerup','pointercancel']) gl.addEventListener(k, e => { pts.delete(e.pointerId); sep = 0; });
  gl.addEventListener('wheel', e => { e.preventDefault(); fuera.d = lim(fuera.d*Math.exp(e.deltaY*.001), 2.2, 60); }, { passive:false }); }

const lay = { key:'' }, dpr = () => Math.min(devicePixelRatio, 2);
function medidas(){ const W = innerWidth, H = innerHeight, bajo = H < 480 && W > H, m = $('msg').hidden || bajo ? null : $('msg').getBoundingClientRect(), c = $('ctl').hidden ? null : $('ctl').getBoundingClientRect(), ver = W < H, mb = m ? m.bottom : 56, ct = c ? (ver ? c.top : H - 60) : H - 10, key = [W, H, mb | 0, ct | 0, S.modo].join(); if (key === lay.key) return;
  const menu = S.modo === 'menu'; const md = c ? $('med').getBoundingClientRect().top : ct; Object.assign(lay, { key, W, H, mb, ct, md, cx:menu && W > 1000 ? W*.76 : W/2, cy:menu ? H*(ver ? .2 : .5) : (mb + ct)/2, alto:ct - mb }); const q = $('hud'); q.width = Math.round(W*dpr()); q.height = Math.round(H*dpr()); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); }
addEventListener('resize', () => lay.key = '');

// ---------- cuadro ----------
const F = { f:1 }; let kc = 1;
// ¿la cámara quedó metida en la nave?
function dentro(p){ const h = V(), q = V(); for (const [a, b, r] of nv.ch){ h.subVectors(b, a); const t = lim(q.subVectors(p, a).dot(h)/Math.max(1e-6, h.lengthSq()), 0, 1); if (q.copy(a).addScaledVector(h, t).distanceTo(p) < r + .25) return true; } return false; }
function dibuja(dt){
  const s = luz = sky.update(orbit, sunE, simT, 'station'); atmos.material.uniforms.centro.value.copy(s.earthPos); const menu = S.modo === 'menu', d = vuelo.p.distanceTo(A(nv.r)), cerca = d < nv.a*1.7, sc = sun.shadow.camera, ob = cerca ? V().copy(A(nv.r)).lerp(vuelo.p, .3) : vuelo.p, a = cerca ? nv.a : 2.2;
  sun.target.position.copy(ob); sun.position.copy(ob).addScaledVector(s.sunLocal, 90); sun.target.updateMatrixWorld(); if (sc.right !== a){ Object.assign(sc, { left:-a, right:a, top:a, bottom:-a, near:20, far:160 }); sc.updateProjectionMatrix(); }
  sun.intensity = s.lit ? 2.9 : 0; brillo.intensity = .6*lim(s.sunLocal.y + .3, 0, 1) + .04; amb.intensity = s.lit ? .05 : .3; ext.environmentIntensity = 1; medidas(); const { W, H, cx, cy } = lay, ver = W < H;
  tr.cabeza.visible = true; let near = .05;
  if (menu){ const t = performance.now()/1000, y = t*.16 + 2.5, D = ver ? 5.6 : 4.4; cam.position.copy(vuelo.p).add(V(Math.sin(y)*D, .7, Math.cos(y)*D)); cam.up.set(0, 1, 0); cam.lookAt(vuelo.p); F.f = ver ? Math.min(H*.36, W*.95)*2.1 : Math.min(H, W*.5)*1.25; }
  else if (S.cam === 'casco' && S.fase === 'vuelo'){ tr.cabeza.visible = false; cam.position.copy(tr.ojo).applyQuaternion(vuelo.q).add(vuelo.p); cam.quaternion.copy(vuelo.q).multiply(Q().setFromEuler(new THREE.Euler(mira.pit - (un.pistola ? .3 : .06), mira.yaw, 0, 'YXZ'))); F.f = ver ? W*.72 : H*.72; near = .03; }
  else if (S.cam === 'nave'){ cam.position.copy(A(mi.cam)); const D = cam.position.distanceTo(vuelo.p); cam.up.set(ab(vuelo.p.y - mi.cam[1]) > D*.8 ? 1 : 0, ab(vuelo.p.y - mi.cam[1]) > D*.8 ? 0 : 1, 0); cam.lookAt(vuelo.p); F.f = Math.min(W, lay.alto*1.3)*lim(D*.24, .55, 7); near = .1; }
  else { cq.slerp(vuelo.q, 1 - Math.exp(-dt*3.2)); const o = V(Math.sin(fuera.yaw)*Math.cos(fuera.pit), Math.sin(fuera.pit), Math.cos(fuera.yaw)*Math.cos(fuera.pit)).multiplyScalar(fuera.d).applyQuaternion(cq); { let k = 1; const c = V(); for (; k > .3; k -= .07){ c.copy(vuelo.p).addScaledVector(o, k); if (!dentro(c)) break; } kc += ((k > .3 ? k : .3) - kc)*(k < kc ? 1 : 1 - Math.exp(-dt*2)); cam.position.copy(vuelo.p).addScaledVector(o, kc); } cam.up.set(0, 1, 0).applyQuaternion(cq); cam.lookAt(V(0, .05, 0).applyQuaternion(vuelo.q).add(vuelo.p)); F.f = Math.min(W*1.15, lay.alto*1.25); near = .1; }
  if (tubo){ const g = gancho(), c = vuelo.cable, recto = mi.nave === 'mir'; if (recto){ const h = Math.sin(performance.now()/1400)*.02; cuerda.p.forEach((p, i) => { const k = i/(cuerda.n - 1), q = Math.sin(k*Math.PI); p.lerpVectors(c.p, g, k); p.z += q*(.12 + h)*Math.min(1, vuelo.largo/12 || 0); p.y -= q*.05; }); } else cuerda.paso(c.p, g); tubo.sigue(recto ? cuerda.p : cuerda.suave(), cam.position, 1/F.f); }
  renderer.clear(); gcam.quaternion.copy(cam.quaternion); gcam.position.copy(cam.position).multiplyScalar(.001); lente(gcam, W, H, cx, cy, F.f, .02, 4e5); renderer.render(sky.scene, gcam); renderer.clearDepth(); lente(cam, W, H, cx, cy, F.f, near, 1500); renderer.render(ext, cam);
}
// lo que se dibuja encima: la meta, hacia dónde vas y el borde del casco
const proy = (p) => { const v = p.clone().sub(cam.position).applyQuaternion(cam.quaternion.clone().invert()); return [lay.cx + F.f*v.x/Math.max(.01, -v.z), lay.cy - F.f*v.y/Math.max(.01, -v.z), -v.z, v.x, -v.y]; };
function encima(){
  const h = $('hud').getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, 1e4, 1e4); if (S.modo === 'menu' || S.fase !== 'vuelo') return; h.setTransform(dpr(), 0, 0, dpr(), 0, 0); const { W, H, cx, cy, mb, ct } = lay;
  if (S.cam === 'casco'){ const r = Math.max(W, H)*.72, g = h.createRadialGradient(cx, cy + H*.03, Math.min(W, H)*.46, cx, cy + H*.03, r); g.addColorStop(0, 'rgba(6,7,9,0)'); g.addColorStop(.32, 'rgba(6,7,9,.12)'); g.addColorStop(.6, 'rgba(6,7,9,.8)'); g.addColorStop(1, 'rgba(4,5,7,.97)'); h.fillStyle = g; h.fillRect(0, 0, W, H); }
  h.font = '600 12.5px "IBM Plex Mono", monospace'; h.textAlign = 'center'; h.lineWidth = 2; const st = (t, x, y, c) => { h.lineWidth = 3.5; h.strokeStyle = 'rgba(0,0,0,.75)'; h.strokeText(t, x, y); h.fillStyle = c; h.fillText(t, x, y); h.lineWidth = 2; };
  const p = paso(), m = meta(); if (m && (m.p || m.mira) && S.cam !== 'nave'){ const giro = m.mira && (!m.p || (p.quieto && !p.exacto)), q = giro ? m.mira : m.p, [x, y, z, vx, vy] = proy(q), dd = giro ? null : q.distanceTo(vuelo.p), y0 = mb + 26, y1 = Math.min(ct, lay.md) - (un.pistola ? 88 : 26), den = z > .1 && x > 24 && x < W - 24 && y > y0 && y < y1;
    if (den && (giro || dd > .25)){ const cerca = !giro && dd < m.rp, R = giro ? 20 : lim(F.f*Math.max(.35, m.rp*.5)/z, 11, cerca ? 30 : Math.min(W, H)*.2); h.strokeStyle = '#7ee2a8'; h.beginPath(); for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + .25; h.moveTo(x + Math.cos(a)*R, y + Math.sin(a)*R); h.arc(x, y, R, a, a + 1.07); } h.stroke(); st(giro ? 'mira aquí' : cerca ? 'aquí: quieto' : num(dd, dd < 10 ? 1 : 0) + ' m', x, y + R + 15 < y1 ? y + R + 15 : y - R - 7, '#7ee2a8'); }
    else if (!den){ const a = Math.atan2(vy, vx), rx = Math.min(W/2 - 34, 210), ry = Math.max(30, (y1 - y0)/2 - 8), k = 1/Math.max(ab(Math.cos(a))/rx, ab(Math.sin(a))/ry), X = cx + Math.cos(a)*k, Y = (y0 + y1)/2 + Math.sin(a)*k; h.save(); h.translate(X, Y); h.rotate(a); h.fillStyle = '#7ee2a8'; h.strokeStyle = 'rgba(0,0,0,.6)'; h.beginPath(); h.moveTo(15, 0); h.lineTo(-9, 10); h.lineTo(-4, 0); h.lineTo(-9, -10); h.closePath(); h.stroke(); h.fill(); h.restore(); st(giro ? 'mira' : num(dd, 0) + ' m', X - Math.cos(a)*26, Y - Math.sin(a)*22 + 4, '#7ee2a8'); } }
  const v = vuelo.v.length(); if (v > .04 && S.cam !== 'nave'){ const [x, y, z] = proy(vuelo.v.clone().multiplyScalar(60/v).add(vuelo.p)); if (z > 1 && x > 10 && x < W - 10 && y > mb && y < ct){ h.strokeStyle = '#7cc4ff'; h.beginPath(); h.arc(x, y, 7, 0, 7); h.moveTo(x - 7, y); h.lineTo(x - 14, y); h.moveTo(x + 7, y); h.lineTo(x + 14, y); h.moveTo(x, y - 7); h.lineTo(x, y - 13); h.stroke(); if (ayuda() && x > 62 && x < W - 62) st('vas hacia aquí', x, y + 21, '#7cc4ff'); } }
  if (un.pistola && S.cam !== 'nave'){ // hacia dónde apunta la pistola respecto al centro del cuerpo
    const X = cx, Y = lay.md - 38, R = 25; h.strokeStyle = 'rgba(163,173,192,.75)'; h.fillStyle = 'rgba(9,12,19,.62)'; h.beginPath(); h.arc(X, Y, R, 0, 7); h.fill(); h.stroke(); h.beginPath(); h.moveTo(X - 6, Y); h.lineTo(X + 6, Y); h.moveTo(X, Y - 6); h.lineTo(X, Y + 6); h.stroke(); h.fillStyle = vuelo.tiro && vuelo.gas > 0 ? '#ffb547' : '#eef0f5'; h.beginPath(); h.arc(X + vuelo.mira.x*(R - 6), Y - vuelo.mira.y*(R - 6), 5, 0, 7); h.fill(); }
}

// ---------- piloto: lo usan las ayudas y la demostración ----------
function meta(){ const p = paso(); if (!p || (!p.p && !p.mira && !p.exacto && !p.vuelta)) return null; const q = p.exacto ? postura(mi.f0, mi.u0) : null, m = { q, mira:p.mira ? A(p.mira) : null, p:p.p ? A(p.p) : null, rp:p.rp || 1, vmax:p.vmax || .3 }; if (p.via){ const j = A(p.via).sub(m.p).normalize(), r = vuelo.p.clone().sub(m.p), h = r.dot(j); if (h > .9 && r.addScaledVector(j, -h).length() > .35) m.via = A(p.via); } return m; }
function quiereV(m){ if (!m?.p) return null; const d = (m.via || m.p).clone().sub(vuelo.p), L = d.length(), a = vuelo.acel; if (L < .03) return V(); return d.multiplyScalar(Math.min(m.vmax, Math.sqrt(2*a*.35*L)*.85, L*.3 + .012)/L); }
const enCuerpo = (v) => v.applyQuaternion(vuelo.q.clone().invert()), apr = { x:0, y:0, z:0 };
function piloto(){
  const p = paso(), m = meta(); vuelo.mv.set(0, 0, 0); if (un.pistola){ const g = pistolero(); vuelo.mira.x += (g.x - vuelo.mira.x)*.12; vuelo.mira.y += (g.y - vuelo.mira.y)*.12; const listo = ab(g.x - vuelo.mira.x) + ab(g.y - vuelo.mira.y) < .2; vuelo.tiro = listo ? g.t : 0; if (g.j) jala(); return; }
  if (p?.para){ if (S.tPaso > 3) vuelo.frenaGiro = true; return; } vuelo.wObj ??= V(); if (!m){ vuelo.wObj.set(0, 0, 0); return; }
  if (p.vuelta) vuelo.wObj.set(0, 0, S.vuelta < 352*D2R ? -9*D2R : 0); else if (m.q || m.mira){ const e = vuelo.falta(m.q ? { q:m.q } : { p:m.mira }), L = e.length(); vuelo.wObj.copy(e).multiplyScalar(L > .02 ? Math.min(L*.4, 8*D2R)/L : 0); } else vuelo.wObj.set(0, 0, 0);
  if (p.quieto && ctx.ang > p.ang) return; const vd = quiereV(m); if (!vd) return; const d = enCuerpo(vd.sub(vuelo.v)); for (const k of ['x', 'y', 'z']){ if (ab(d[k]) > .035) apr[k] = 1; else if (ab(d[k]) < .008) apr[k] = 0; if (apr[k]) vuelo.mv[k] = lim(d[k]/(vuelo.acel*.12), -1, 1); }
}
// qué haría un buen tirador con la pistola: x, y = puntería · t = 1 tira, −1 empuja · j = jalar la línea
function pistolero(){
  const p = paso(), r = { x:0, y:0, t:0, j:0 }, v = vuelo.v, f = vuelo.adelante(), sal = vuelo.p.clone().sub(ref).normalize(); if (!p) return r;
  if (p.g === 'sale') r.t = v.dot(sal) < .34 && S.paso === 0 ? 1 : 0; else if (p.g === 'frena'){ const a = v.dot(f); r.t = ab(a) > .05 ? -Math.sign(a) : 0; }
  else if (p.g === 'gira'){ const e = vuelo.falta({ p:A(p.mira) }), k = ab(e.y) > ab(e.x)*.7 ? 'y' : 'x', o = k === 'y' ? 'x' : 'y', g = (n) => lim(e[n]*.26, -13*D2R, 13*D2R) - vuelo.w[n]; let n = ab(g(k)) > 3.6*D2R ? k : ab(vuelo.w[o]) > 7*D2R ? o : null; if (n){ const d = Math.sign(n === k ? g(k) : -vuelo.w[o]); if (n === 'y') r.x = -d; else r.y = d; r.t = 1; } }
  else if (p.g === 'gasta') r.t = -1; else if (p.g === 'jala') r.j = 1; return r; }
// ¿qué botones conviene tocar ahora?
let sg = {};
function consejo(){
  const p = paso(), R = new Set(); if (!p) return R; if (un.pistola){ const g = pistolero(); if (g.j) return R.add('linea'); if (g.x) R.add(g.x > 0 ? 'px+' : 'px-'); if (g.y) R.add(g.y > 0 ? 'py+' : 'py-'); if (g.t) R.add(g.t > 0 ? 'tz-' : 'tz+'); return R; }
  if (p.para) return vuelo.frenaGiro ? R : R.add('h'); const m = meta(); if (!m) return R; if (p.vuelta) return S.vuelta < 345*D2R ? R.add('rz-') : R;
  if (!vuelo.frenaGiro && vuelo.w.length() > 2*D2R) return R.add('h');
  if (m.q || m.mira){ const e = vuelo.falta(m.q ? { q:m.q } : { p:m.mira }), al = vuelo.giro, tol = (p.exacto ? 5 : 9)*D2R; let k = null, mx = tol; for (const j of ['x', 'y', 'z']){ const w = vuelo.w[j], q = e[j] - w*ab(w)/2/al; if (ab(q) > (sg.r === j ? tol*.6 : mx) && ab(q) > (k ? ab(sg.q) : 0)){ k = j; sg.q = q; } } sg.r = k; if (k && (ab(e[k]) > (p.fin ? 5 : 12)*D2R || p.quieto || p.exacto)){ sg.t = null; return R.add('r' + k + (sg.q > 0 ? '+' : '-')); } if (p.quieto && ctx.ang > p.ang*.8) return R; }
  const vd = quiereV(m); if (!vd) return R; const u = Math.max(.045, vd.length()*.3), d = enCuerpo(vd.sub(vuelo.v)); let k = null, mx = 0; for (const j of ['x', 'y', 'z']) if (ab(d[j]) > (sg.t === j ? u*.35 : u) && ab(d[j]) > mx){ mx = ab(d[j]); k = j; } sg.t = k; if (k) R.add('t' + k + (d[k] > 0 ? '+' : '-')); return R; }

// ---------- mandos ----------
const teclas = () => un.pistola ? { KeyW:'py+', KeyS:'py-', KeyA:'px-', KeyD:'px+', ArrowUp:'py+', ArrowDown:'py-', ArrowLeft:'px-', ArrowRight:'px+', KeyE:'tz-', KeyQ:'tz+', KeyL:'linea' } : { KeyW:'ty+', KeyS:'ty-', KeyA:'tx-', KeyD:'tx+', KeyE:'tz-', KeyQ:'tz+', ArrowUp:'rx+', ArrowDown:'rx-', ArrowLeft:'ry+', ArrowRight:'ry-', KeyZ:'rz+', KeyX:'rz-' };
const puls = new Set();
function mandos(){
  const b = (m, t, l, c = '') => `<button data-m="${m}" class="${c}" aria-label="${l}">${t}</button>`, v = '<span></span>', pI = $('pI'), pD = $('pD'), p = un.pistola; puls.clear(); $('bF').textContent = p ? 'EMPUJAR' : 'ATRÁS'; $('bA').textContent = p ? 'TIRAR' : 'AVANZAR'; pD.className = 'pad' + (p ? ' g1' : '');
  if (p){ pI.innerHTML = '<small>PUNTERÍA</small>' + v + b('py+', '▲', 'Apuntar arriba') + v + b('px-', '◀', 'Apuntar a la izquierda') + v + b('px+', '▶', 'Apuntar a la derecha') + v + b('py-', '▼', 'Apuntar abajo') + v; pD.innerHTML = '<small>CORDÓN</small>' + b('linea', 'JALAR<br>LA LÍNEA', 'Jalar la línea de vida', 'linea'); }
  else { pI.innerHTML = '<small>MOVER</small>' + v + b('ty+', '▲', 'Subir') + v + b('tx-', '◀', 'Izquierda') + (un.forzado ? `<button class="paso" data-o="f"></button>` : v) + b('tx+', '▶', 'Derecha') + v + b('ty-', '▼', 'Bajar') + v;
    pD.innerHTML = '<small>GIRAR</small>' + b('rz+', '⟲', 'Inclinarse a la izquierda') + b('rx+', '▲', 'Mirar arriba') + b('rz-', '⟳', 'Inclinarse a la derecha') + b('ry+', '◀', 'Mirar a la izquierda') + `<button class="paso" data-o="h" data-m="h"></button>` + b('ry-', '▶', 'Mirar a la derecha') + v + b('rx-', '▼', 'Mirar abajo') + v; }
  document.querySelectorAll('#ctl button').forEach(x => { if (x.dataset.o){ x.onclick = () => { if (!toma()) return; if (x.dataset.o === 'f') vuelo.fuerte = !vuelo.fuerte; else vuelo.frenaGiro = !vuelo.frenaGiro; tono(vuelo.frenaGiro ? 740 : 420); opciones(); }; return; } x.onpointerdown = e => { e.preventDefault(); x.setPointerCapture?.(e.pointerId); pulsa(x.dataset.m, true); }; x.onpointerup = x.onpointercancel = x.onlostpointercapture = () => pulsa(x.dataset.m, false); x.oncontextmenu = e => e.preventDefault(); }); opciones();
}
function opciones(){ const f = document.querySelector('[data-o=f]'), h = document.querySelector('[data-o=h]'); if (f){ f.innerHTML = vuelo.fuerte ? 'modo<br>forzado' : 'modo<br>econó‑<br>mico'; f.classList.toggle('on', vuelo.fuerte); } if (h){ h.innerHTML = vuelo.frenaGiro ? 'giro<br>frenado' : 'parar<br>giro'; h.classList.toggle('on', vuelo.frenaGiro); } }
function toma(){ if (S.fase !== 'vuelo' || S.modo === 'menu') return false; sonido(); if (S.auto){ S.auto = false; S.modo = S.modo === 'auto' ? 'volar' : S.modo; vuelo.wObj = null; vuelo.mv.set(0, 0, 0); vuelo.tiro = 0; tarj.key = ''; } return true; }
function pulsa(m, on){ document.querySelectorAll(`#ctl button[data-m="${m}"]`).forEach(x => { if (!x.dataset.o) x.classList.toggle('on', on); }); if (on){ if (puls.has(m) || !toma()) return; puls.add(m); if (m === 'linea') S.tLinea = 0; } else puls.delete(m); if (S.auto) return;
  const g = (a) => (puls.has(a + '+') ? 1 : 0) - (puls.has(a + '-') ? 1 : 0); if (un.pistola){ vuelo.tiro = -g('tz'); obj.x = g('px'); obj.y = g('py'); } else { vuelo.mv.set(g('tx'), g('ty'), g('tz')); vuelo.gi.set(g('rx'), g('ry'), g('rz')); } }
const obj = { x:0, y:0 };
function jala(){ const n = vuelo.t; if (n < S.tLinea) return; S.tLinea = n + .7; const h = vuelo.cable.p.clone().sub(vuelo.p), L = h.length(); h.divideScalar(L); const c = vuelo.v.dot(h), q = Math.min(.55, .12 + L*.09); if (c < q) vuelo.v.addScaledVector(h, Math.min(.14, q - c)); const lado = vuelo.v.clone().addScaledVector(h, -vuelo.v.dot(h)); vuelo.v.addScaledVector(lado, -.3); vuelo.w.multiplyScalar(.7); golpe(.12, 120, .06); }
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || S.modo === 'menu') return; const t = teclas()[e.code]; if (t && !$('ctl').hidden){ e.preventDefault(); pulsa(t, true); } else if (e.code === 'KeyC' && !$('top').hidden){ const c = ['detras', 'casco', 'nave']; camara(c[(c.indexOf(S.cam) + 1) % 3]); } else if (e.code === 'KeyH') document.querySelector('[data-o=h]')?.click(); else if (e.code === 'KeyF') document.querySelector('[data-o=f]')?.click(); });
addEventListener('keyup', e => { const t = teclas()[e.code]; if (t) pulsa(t, false); }); addEventListener('blur', sueltaTodo); function sueltaTodo(){ for (const m of [...puls]) pulsa(m, false); }
$('bWarp').onclick = () => { S.warp = S.warp >= 8 ? 1 : S.warp*2; warpTxt(); }; $('bSon').onclick = () => { S.son = !S.son; $('bSon').textContent = S.son ? '🔊' : '🔇'; $('bSon').setAttribute('aria-pressed', S.son); if (S.son) sonido(); else au?.g.gain.setTargetAtTime(0, au.c.currentTime, .05); }; $('bMenu').onclick = () => menu();

// ---------- sonido: el ventilador del traje, la respiración y el silbido del gas, que llega por la mochila y no por el vacío ----------
let au = null;
function sonido(){ if (!S.son) return; if (au){ au.c.resume?.(); au.g.gain.setTargetAtTime(.8, au.c.currentTime, .1); return; } try {
    const c = new (window.AudioContext || window.webkitAudioContext)(), g = c.createGain(); g.gain.value = .8; g.connect(c.destination); const n = c.sampleRate*2, w = c.createBuffer(1, n, c.sampleRate), e = w.getChannelData(0); for (let i = 0; i < n; i++) e[i] = Math.random()*2 - 1;
    const src = (tipo, fr, ga, q = 1) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), k = c.createGain(); s.buffer = w; s.loop = true; f.type = tipo; f.frequency.value = fr; f.Q.value = q; k.gain.value = ga; s.connect(f).connect(k).connect(g); s.start(); return k; }; src('lowpass', 190, .06); const r = src('bandpass', 620, 0, 1.4), o = c.createOscillator(), og = c.createGain(); o.frequency.value = .24; og.gain.value = .022; o.connect(og).connect(r.gain); r.gain.value = .02; o.start(); au = { c, g, w, chorro:src('bandpass', 900, 0, .7) }; } catch { au = null; } }
function golpe(f = .5, fr = 130, dur = .11){ if (!au || !S.son) return; const { c, g, w } = au, s = c.createBufferSource(), l = c.createBiquadFilter(), k = c.createGain(), t = c.currentTime; s.buffer = w; l.type = 'lowpass'; l.frequency.value = fr*2.4; k.gain.setValueAtTime(f, t); k.gain.exponentialRampToValueAtTime(.001, t + dur*2); s.connect(l).connect(k).connect(g); s.start(t, Math.random()); s.stop(t + dur*2.2); }
function tono(fr, dur = .14, v = .07){ if (!au || !S.son) return; const { c, g } = au, o = c.createOscillator(), k = c.createGain(), t = c.currentTime; o.frequency.value = fr; k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(k).connect(g); o.start(t); o.stop(t + dur); }

// ---------- tarjeta ----------
const tarj = { key:'' }, ayuda = () => S.nivel === 'facil' || S.auto;
function tarjeta(k, t, x, bt = [], cl = ''){ const key = k + t + x + bt.map(b => b[0]).join() + cl; if (tarj.key === key) return; tarj.key = key; const m = $('msg'); m.hidden = false; m.className = 'panel ' + cl + (S.minimo ? ' min' : '');
  m.innerHTML = `<div class="k"><span>${k}</span><button aria-label="Mostrar u ocultar el texto">${S.minimo ? 'Ver texto ▾' : 'Ocultar ▴'}</button></div><b class="t">${t}</b><p>${x}</p>${bt.length ? '<div class="bt"></div>' : ''}`;
  m.querySelector('.k button').onclick = () => { S.minimo = !S.minimo; tarj.key = ''; tarjeta(k, t, x, bt, cl); }; bt.forEach(([tx, fn, c]) => { const b = document.createElement('button'); b.className = c || 'pri'; b.textContent = tx; b.onclick = fn; m.querySelector('.bt').append(b); }); }
new ResizeObserver(() => lay.key = '').observe($('msg')); new ResizeObserver(() => lay.key = '').observe($('ctl'));
let sugs = ''; function sugiere(set){ const k = [...set].join(); if (k === sugs) return; sugs = k; document.querySelectorAll('#ctl [data-m]').forEach(x => x.classList.toggle('sug', set.has(x.dataset.m))); }
function voz(){ const m = meta(); if (!m?.p) return ''; const d = enCuerpo(m.p.clone().sub(vuelo.p)), L = d.length(), o = []; if (ab(d.x) > .3) o.push(num(ab(d.x), 1) + ' m a tu ' + (d.x > 0 ? 'derecha' : 'izquierda')); if (ab(d.y) > .3) o.push(num(ab(d.y), 1) + ' m ' + (d.y > 0 ? 'hacia arriba' : 'hacia abajo')); return `Serebrov: «${o.length ? 'Muévete ' + o.join(' y ') + '. ' : 'Vas bien centrado. '}Faltan ${num(L, L < 10 ? 1 : 0)} metros${vuelo.v.length() > .25 && L < 6 ? '. ¡Más despacio!' : ''}»`; }
function guia(){
  if (S.fase !== 'vuelo' || S.modo === 'menu') return sugiere(new Set()); const p = paso();
  if (S.roza && mi.nave === 'mir'){ sugiere(new Set()); return tarjeta('Cuidado', 'El cable está rozando la estación', 'Una línea de vida no deja dar la vuelta: se enreda en los módulos y en los paneles. Regresa por donde viniste.', [], 'mal'); }
  if (!p){ const x = { hhmu:`Tienes unos 20 segundos de gas y ${num(7.6)} metros de cordón. Si apuntas fuera del centro, giras.`, mmu:'Nada te sujeta. Prueba a rodear el transbordador sin tocarlo.', spk:'Tienes 60 metros de cable. ¿Se puede dar la vuelta a la estación? Inténtalo y mira qué le pasa al cable.', safer:'Tienes gas para muy poco: 3 metros por segundo en total. Úsalo con cuidado.' }[un.id]; sugiere(new Set()); return tarjeta('Vuelo libre', un.t + ': sin misión', x + (vuelo.gas <= 0 ? ' <b>Se acabó el gas.</b>' : '')); }
  let x = p.x; if (p.voz) x = voz(); else if (p.cuenta) x += ` ${Math.min(p.cuenta, Math.floor(S.cuenta))} de ${p.cuenta}.`; else if (p.vuelta) x += ` Llevas ${Math.round(Math.min(360, S.vuelta/D2R))}°.`;
  if (vuelo.gas <= 0 && !un.pistola) x = 'Se acabó el gas. En la vida real, la nave tendría que ir a buscarte.'; else if (p.p && !S.auto && S.warp === 1 && ctx.dm > 20 && vuelo.v.length() > .3) x += ' Vas en camino: toca ×1 para acelerar el tiempo.';
  tarjeta(`${S.auto ? 'Demostración' : mi.quien} · paso ${S.paso + 1} de ${mi.pasos.length}`, p.t, x, S.auto && S.paso === 0 && S.tPaso < 9 ? [['Quiero hacerlo yo', () => empieza('volar', S.mis), 'sec']] : p.seguir && !S.auto ? [[p.seguir, sigue], ['Ver desde la nave', () => camara(S.cam === 'nave' ? 'detras' : 'nave'), 'sec']] : vuelo.gas <= 0 && !un.pistola ? [['Empezar de nuevo', () => empieza(S.modo, S.mis)]] : []);
  sugiere(S.nivel === 'facil' && !S.auto ? consejo() : new Set());
}
function alEntrar(){ const p = paso(); if (p?.vista || S.vista){ const v = vista0(); if (p?.vista) [v.yaw, v.pit] = p.vista; Object.assign(fuera, v); S.vista = !!p?.vista; } S.tPaso = 0; S.bien = 0; S.vuelta = 0; S.cuenta = 0; sg = {}; if (p?.al === 'volteo'){ vuelo.w.x += 21*D2R; vuelo.w.z += 4*D2R; vuelo.v.multiplyScalar(.25); golpe(.8, 80, .2); sueltaTodo(); } }
function sigue(){ S.paso++; tono(880); setTimeout(() => tono(1175), 110); if (S.paso >= mi.pasos.length) return resultado(); alEntrar(); tarj.key = ''; guia(); }
function mide(){ // lo que se usa para saber si el paso está cumplido
  const p = paso(), m = meta(); ctx.d = vuelo.p.distanceTo(ref); ctx.w = vuelo.w.length()/D2R; ctx.t = vuelo.t; ctx.usado = 1 - vuelo.gas; ctx.max = S.max = Math.max(S.max, ctx.d); ctx.rec = S.rec; ctx.vf = S.vf; ctx.dm = m?.p ? vuelo.p.distanceTo(m.p) : 0; ctx.ang = m && (m.q || m.mira) ? vuelo.falta(m.q ? { q:m.q } : { p:m.mira }).length()/D2R : p?.mira ? vuelo.falta({ p:A(p.mira) }).length()/D2R : 0; return m; }
function cumple(p, m){ if (p.ok) return p.ok(ctx); if (p.seguir) return S.auto && S.tPaso > 34; const v = vuelo.v.length(); if (p.vuelta) return S.vuelta > 350*D2R && ctx.w < 1.5; if (p.cuenta) return S.cuenta >= p.cuenta; return (!m.p || (ctx.dm < p.rp && v < p.vp)) && (!p.ang || (ctx.ang < p.ang && ctx.w < 2.5)); }

// ---------- medidor ----------
let mk = ''; function medidor(){ const g = Math.round(vuelo.gas*100), c = mi.cable ? mi.cable.max : 0, L = mi.cable ? Math.min(c, vuelo.largo || vuelo.cable.p.distanceTo(gancho())) : 0, v = vuelo.v.length(), f = [['GAS', un.pistola ? num(vuelo.gas*un.segundos, 1) + ' s' : g + ' %', g, g < 20 ? 'var(--bad)' : g < 45 ? 'var(--warm)' : 'var(--ok)'], ['RAPIDEZ', num(v*100, 0) + ' cm/s', Math.min(100, v*100), v > .6 && ctx.d < 8 ? 'var(--bad)' : 'var(--acc)'], ['DISTANCIA', num(ctx.d || 0, ctx.d < 10 ? 1 : 0) + ' m', 0, 'transparent'], ['CABLE', c ? num(L, L < 10 ? 1 : 0) + ' m' : 'no', c ? L/c*100 : 0, L > c*.9 ? 'var(--bad)' : 'var(--warm)']], k = f.join('|'); if (k === mk) return; mk = k;
  $('med').innerHTML = f.map(([t, x, p, q]) => `<div><small>${t}</small><b>${x}</b><i style="--k:${p}%;--c:${q}"></i></div>`).join(''); $('bWarp').textContent = '×' + S.warp; }

// ---------- resultado ----------
function resultado(){
  S.fase = 'fin'; S.vf = vuelo.v.length(); mide(); sueltaTodo(); sugiere(new Set()); $('ctl').hidden = $('msg').hidden = $('top').hidden = true; camara('detras'); golpe(.6, 80, .2); [660, 880, 1320].forEach((f, i) => setTimeout(() => tono(f, .22), 120 + i*150)); vuelo.mv.set(0, 0, 0); vuelo.tiro = 0;
  const solo = S.auto, est = solo ? 0 : 1 + (S.golpes ? 0 : 1) + (S.nivel === 'real' && !S.golpes ? 1 : 0), m = lee('moch-mejor', {}); if (est && est > (m[mi.id] || 0)){ m[mi.id] = est; guarda('moch-mejor', m); } const f = $('fin'); f.hidden = false; f.scrollTop = 0;
  f.innerHTML = `<div class="res"><h2>${solo ? 'Así fue' : est === 3 ? 'Caminata de astronauta' : est === 2 ? 'Volviste sin un rasguño' : 'Volviste, con golpes'}</h2>${solo ? '' : `<div class="es" aria-label="${est} de 3 estrellas">${'★'.repeat(est)}<span style="opacity:.28">${'★'.repeat(3 - est)}</span></div>`}
    <p>${solo || est > 1 ? '' : `Chocaste ${S.golpes} ${S.golpes > 1 ? 'veces' : 'vez'}: un golpe fuerte puede romper el traje. `}${est === 2 ? 'La tercera estrella se gana en nivel Astronauta. ' : ''}${mi.cierre}</p>
    <table><tr><th></th><th>${solo ? 'Demostración' : 'Tú'}</th><th>${mi.quien}</th></tr>${mi.filas(ctx).map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
    <div class="bt"><button class="pri" data-a="otra">${solo ? 'Ahora yo' : 'Otra vez'}</button><button class="sec" data-a="menu">Menú</button></div></div>`;
  f.onclick = e => { const a = e.target.dataset?.a; if (a === 'otra') empieza('volar', S.mis); if (a === 'menu') menu(); }; }
function perdido(t, x){ S.fase = 'mal'; sueltaTodo(); vuelo.mv.set(0, 0, 0); vuelo.tiro = 0; sugiere(new Set()); $('ctl').hidden = true; tarj.key = ''; tarjeta('Fin del vuelo', t, x, [['Intentar otra vez', () => empieza(S.modo, S.mis)], ['Menú', () => menu(), 'sec']], 'mal'); }

// ---------- menú ----------
function menu(){ S.modo = 'menu'; S.fase = 'vuelo'; S.auto = false; sueltaTodo(); $('fin').hidden = $('top').hidden = $('ctl').hidden = $('msg').hidden = true; sugiere(new Set()); monta(UNIDADES[S.u].misiones[0]); if (tubo) tubo.m.visible = false; vuelo.situar(V(0, 60, 0), Q()); vuelo.frenaGiro = true; if (tr.detector) tr.detector.visible = false; if (au) au.g.gain.setTargetAtTime(0, au.c.currentTime, .1); lay.key = ''; pinta(); history.replaceState(null, '', '#' + S.u); }
function pinta(){
  const m = $('menu'), mejor = lee('moch-mejor', {}), y = m.scrollTop, u = UNIDADES[S.u], es = (i) => mejor[i] ? ' ' + '★'.repeat(mejor[i]) : ''; m.hidden = false;
  m.innerHTML = `<div class="in"><a class="ib" href="../">← Estaciones</a><h1>Mochilas de gas</h1><p class="lead">Cuatro aparatos de gas a presión movieron de verdad a una persona fuera de su nave. Elige uno y repite su caminata.</p>
    <div class="naves" role="group" aria-label="Aparato">${Object.values(UNIDADES).map(n => `<button data-n="${n.id}" aria-pressed="${n.id === S.u}"><b>${n.t}</b><span>${n.sub}</span></button>`).join('')}</div>
    <p class="ficha">${u.ficha}</p>
    <div class="modos">${u.misiones.map((id, i) => { const k = MISIONES[id]; return `<button class="${i ? '' : 'p'}" data-e="volar" data-i="${id}"><i>🧑‍🚀</i><b>${k.t}${es(id)}</b><span>${k.sub}</span></button>`; }).join('')}
      <button data-e="auto" data-i="${u.misiones[0]}"><i>📺</i><b>Ver la demostración</b><span>El piloto automático repite la caminata. Puedes tomar el mando cuando quieras.</span></button>
      <button data-e="libre" data-i="${u.misiones[0]}"><i>🕹️</i><b>Vuelo libre</b><span>${{ hhmu:'Sin pasos: juega con la pistola hasta que se acabe el gas.', mmu:'Sin pasos: rodea el transbordador.', spk:'Sin pasos: intenta dar la vuelta a la Mir con el cable puesto.', safer:'Sin pasos y con muy poco gas.' }[u.id]}</span></button></div>
    <div class="ops"><div class="seg" role="group" aria-label="Nivel"><button data-l="facil" aria-pressed="${S.nivel === 'facil'}">Aprendiz</button><button data-l="real" aria-pressed="${S.nivel === 'real'}">Astronauta</button></div></div>
    <p class="nota">${S.nivel === 'facil' ? 'Aprendiz: se iluminan los botones que convienen y la órbita no te desvía.' : 'Astronauta: sin pistas, y la órbita te empuja: si te alejas 45 metros hacia arriba y no haces nada, en 10 minutos te habrás corrido unos 30 metros.'}</p>
    <details><summary>La historia real</summary>${HISTORIA[u.id]}${APARTE}</details>
    <details><summary>Los mandos</summary>${u.pistola ? '<p>TIRAR y EMPUJAR sueltan gas mientras aprietas. Las flechas apuntan la pistola: si no pasa por el centro de tu cuerpo, además de moverte giras. JALAR LA LÍNEA te acerca a la escotilla.</p><p>Con teclado: flechas o W A S D apuntan, E tira, Q empuja, L jala la línea y C cambia de cámara.</p>' : `<p>El gas sale mientras aprietas y sigues flotando al soltar: para detenerte, aprieta el botón contrario. Los giros se frenan solos al soltar; el botón del centro apaga esa ayuda.${u.forzado ? ' «Modo económico» y «forzado» son los dos modos del aparato real.' : ''}</p><p>Con teclado: W A S D mueven, E avanza, Q retrocede, las flechas giran, Z y X inclinan, H frena el giro${u.forzado ? ', F cambia de modo' : ''} y C cambia de cámara.</p>`}<p>Arrastra la pantalla para mirar alrededor y pellizca para acercar.</p></details>
    <details><summary>Qué es exacto y qué es aproximado</summary><ul><li>Publicado: fechas, distancias, número de toberas, gas disponible, largo de los cables, aceleración de la MMU, modos del 21KS y orden de los vuelos.</li><li>Calculado por nosotros: la aceleración de la pistola, del 21KS y del SAFER, a partir de su fuerza y su peso.</li><li>Aproximado: el detalle de los aparatos (el 21KS se modeló a partir de descripciones, no de planos), el tirón del torno, la postura de las naves y el punto de la Tierra que tenían debajo. En la Mir, el cable real medía unos 2,5 milímetros: aquí se dibuja más grueso para que se vea.</li><li>Serebrov salió 5 metros y volvió tres veces; aquí lo haces una.</li></ul></details>
    <details><summary>Fuentes</summary><ul>${FUENTES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></details></div>`;
  m.scrollTop = y; m.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.n){ S.u = d.n; menu(); } if (d.l){ S.nivel = d.l; guarda('moch-nivel', d.l); pinta(); } if (d.e) empieza(d.e, d.i); }; }

// ---------- reloj ----------
let prev = performance.now(), resto = 0, tG = 0, lento = 0; const Fp = V(), Tp = V();
function rozando(){ if (mi.nave !== 'mir') return false; const a = vuelo.cable.p, b = gancho(), L = a.distanceTo(b); if (L < 4) return false; const p = V(), q = V(), h = V(); for (let i = 1; i < 24; i++){ p.lerpVectors(a, b, i/24); if (p.distanceTo(a) < 2 || p.distanceTo(b) < 1) continue; for (const [A1, B1, r] of nv.ch){ if (r < .5) continue; h.subVectors(B1, A1); const t = lim(q.subVectors(p, A1).dot(h)/Math.max(1e-6, h.lengthSq()), 0, 1); if (q.copy(A1).addScaledVector(h, t).distanceTo(p) < r*.97) return true; } } return false; }
function avanza(dt){
  if (S.modo === 'menu' || S.fase === 'fin') return; if (S.fase === 'mal'){ vuelo.paso(dt); posa(); return; }
  const cer = ctx.dm > 0 ? Math.min(ctx.dm, ctx.d) : ctx.d, tope = puls.size ? 1 : S.auto ? (ctx.dm > 6 && ctx.d > 5 ? 8 : un.pistola ? 1 : 2) : cer < 3 ? 2 : cer < 9 ? 4 : 8, w = S.auto ? tope : Math.min(S.warp, tope); resto += dt*w; simT += dt*w*1000; Fp.set(0, 0, 0); Tp.set(0, 0, 0); let i = 0;
  while (resto >= .02 && i++ < 90){ resto -= .02; if (S.auto) piloto(); else if (un.pistola){ const k = .14; vuelo.mira.x += (obj.x - vuelo.mira.x)*k; vuelo.mira.y += (obj.y - vuelo.mira.y)*k; if (puls.has('linea')) jala(); } vuelo.paso(.02); Fp.add(vuelo.F); Tp.add(vuelo.T); S.rec += vuelo.v.length()*.02; if (paso()?.vuelta) S.vuelta = Math.max(0, S.vuelta - vuelo.w.z*.02);
    if (vuelo.golpe){ const g = vuelo.golpe; vuelo.golpe = 0; if (g > .1){ golpe(lim(g*1.4, .2, 1), 90, .18); if (g > .35){ S.golpes++; const s = $('sacude'); s.classList.remove('s'); void s.offsetWidth; s.classList.add('s'); } if (g > 1.3) return perdido('El golpe fue muy fuerte', `Chocaste a ${num(g*100, 0)} cm/s. Un traje espacial es un globo: un golpe así puede romperlo.`); } } }
  posa(); if (tr.gun){ const m = un.desvio*D2R; tr.gun.rotation.set(vuelo.mira.y*m, -vuelo.mira.x*m, 0); }
  if ((tG += dt) > .15){ const d = tG*w; tG = 0; const m = mide(), p = paso(); S.tPaso += d; S.roza = rozando() ? S.roza + 1 : 0; if (p?.cuenta) S.cuenta = vuelo.v.length() < p.vp && ctx.w < 2 ? S.cuenta + d : 0;
    if (p){ if (un.pistola && vuelo.gas <= 0 && S.paso < 4){ S.paso = 4; alEntrar(); tarj.key = ''; } else { S.bien = cumple(p, m) ? S.bien + d : 0; if (S.bien > (p.fin ? .25 : .6)) return sigue(); } }
    if (ctx.d > (mi.cable ? 90 : 320)) return perdido('Te fuiste demasiado lejos', 'Nadie llegó a esta distancia. Sin una nave que vaya a buscarte, no hay regreso.'); guia(); medidor(); }
}
function chorros(dt){ const f = Fp.lengthSq() > 1e-6 ? Fp.clone().normalize() : Fp, t = Tp.lengthSq() > 1e-6 ? Tp.clone().normalize() : Tp;
  for (const [i, j] of tr.js.entries()){ const u = j.userData; let on = 0; if (un.pistola) on = vuelo.tiro && vuelo.gas > 0 && S.fase === 'vuelo' ? (vuelo.tiro > 0 ? i < 2 : i === 2) : 0; else { if (f.dot(u.f) > .5) on = 1; if (t.lengthSq()){ const b = u.p.clone().cross(u.f); if (b.dot(t) > .55*b.length()) on = 1; } } u.k += ((on ? 1 : 0) - u.k)*Math.min(1, dt*16); j.material.uniforms.k.value = u.k*(.75 + Math.random()*.5); j.visible = u.k > .03; }
  if (au) au.chorro.gain.setTargetAtTime(S.son && S.modo !== 'menu' && S.fase === 'vuelo' ? lim(f.length()*.2 + t.length()*.1, 0, .22) : 0, au.c.currentTime, .03); }
function loop(now){
  requestAnimationFrame(loop); const real = (now - prev)/1000, dt = lim(real, 0, .1); prev = now; if (document.hidden) return;
  if (!window.__fija){ lento = lento*.95 + (real > .036 ? .05 : 0); if (lento > .75 && pr > .8){ pr = Math.max(.8, pr - .25); lento = 0; lay.key = ''; } }   // si el teléfono no alcanza, baja la nitidez antes que la fluidez
  if (window.__quieta) return; avanza(dt); if (S.fase === 'fin' || S.modo === 'menu'){ posa(); if (S.fase === 'fin') fuera.yaw += dt*.12; Fp.set(0, 0, 0); Tp.set(0, 0, 0); } orbit.at(new Date(simT)); sunECI(simT, sunE); chorros(dt); dibuja(dt); encima();
}
const [hn, hm] = location.hash.slice(1).split('-'); if (UNIDADES[hn]) S.u = hn; else if (MISIONES[hn]) S.u = MISIONES[hn].u; menu(); if (MISIONES[hn] && ['volar', 'auto', 'libre'].includes(hm)) empieza(hm, hn);
$('ldg').style.opacity = 0; setTimeout(() => $('ldg').hidden = true, 700); requestAnimationFrame(loop);
window.__a = { S, ctx, avanza, guia, empieza, menu, camara, pulsa, sigue, fuera, mira, renderer, lay, resultado, puls, get vuelo(){ return vuelo; }, get tr(){ return tr; }, get nv(){ return nv; }, un:() => un, rozando, cuadro(dt = .02){ posa(); orbit.at(new Date(simT)); sunECI(simT, sunE); chorros(dt); dibuja(dt); encima(); } };
