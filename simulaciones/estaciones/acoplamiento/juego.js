// Acóplate a la estación: escenas, cámaras, mandos, lección y resultado. La física está en vuelo.js; los modelos, en naves.js y cabina.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sombraPerezosa, soltar } from '../../comun/gpu.js';
import { MODS, D } from '../iss/datos.js';
import { buildStation, buildVehicle, PORTS, orientQ, modDir } from '../iss/modelo.js';
import { Orbit, sunECI, inShadow, makeSky } from '../iss/orbita.js';
import * as Mo from './naves.js';
import { cabinaDragon, cabinaSoyuz } from './cabina.js';
import { Vuelo, juicio } from './vuelo.js';
import { NAVES, LECCION, HISTORIA, FUENTES } from './datos.js';
import { miraDragon, periscopio, tablero, num, dist } from './pantalla.js';

const $ = (id) => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), ab = Math.abs, lim = (x, a, b) => Math.max(a, Math.min(b, x)), sua = (k) => { k = lim(k, 0, 1); return k*k*(3 - 2*k); };
const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

// ---------- dibujo ----------
const renderer = new THREE.WebGLRenderer({ canvas:$('gl'), antialias:true, powerPreference:'high-performance' });
let pr = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const sky = makeSky(); sky.scene.traverse(o => { if (o.isSprite) o.material.color.setScalar(5); });
const ext = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side:THREE.BackSide, vertexShader:'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader:'varying vec3 p; void main(){ float y = normalize(p).y; gl_FragColor = vec4(mix(vec3(.32,.45,.62), vec3(.012), smoothstep(-.25,.15,y)), 1.); }' }))); ext.environment = pm.fromScene(es, .02).texture; }
const sun = new THREE.DirectionalLight(0xfff6ea, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; ext.add(sun, sun.target); sombraPerezosa(ext, sun, 3.5e-4);
const brillo = new THREE.HemisphereLight(0x000000, 0x5a7fb0, .5), amb = new THREE.AmbientLight(0xffffff, .04); ext.add(brillo, amb);
const cam = new THREE.PerspectiveCamera(50, 1, .05, 1500), gcam = sky.cam, ccam = new THREE.PerspectiveCamera(60, 1, .02, 20), fcam = new THREE.PerspectiveCamera(30, 1, .05, 1500);
// cámara con «f» píxeles por radián y el centro óptico en (cx, cy)
function lente(c, W, H, cx, cy, f, near, far){ c.fov = 2*Math.atan(H/2/f)*180/Math.PI; c.aspect = W/H; c.near = near; c.far = far; c.setViewOffset(W, H, W/2 - cx, H/2 - cy, W, H); }

// junta en una sola malla todas las piezas quietas que comparten material (menos «salvo»): se dibuja igual con muchas menos órdenes
function compacta(g, salvo = []){ g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), por = new Map(), fuera = new Set(salvo.filter(Boolean)), quita = [];
  const anda = (o) => { if (fuera.has(o)) return; if (o.isMesh){ let q = o.geometry.clone(); for (const k of Object.keys(q.attributes)) if (!['position','normal','uv'].includes(k)) q.deleteAttribute(k); q.clearGroups(); if (q.index) q = q.toNonIndexed(); q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); if (!por.has(o.material)) por.set(o.material, []); por.get(o.material).push(q); quita.push(o); } o.children.forEach(anda); };
  anda(g); quita.forEach(o => { o.removeFromParent(); o.geometry.dispose(); }); for (const [m, L] of por){ const o = new THREE.Mesh(mergeGeometries(L), m); o.castShadow = o.receiveShadow = true; g.add(o); L.forEach(q => q.dispose()); } }

// ---------- la estación tal como estaba ese día ----------
const estacion = buildStation(); let fija = null, extras = [], puertoG = null, choques = [];
const poiskDock = estacion.parts.get('poisk').children.filter(o => o.geometry?.type === 'CylinderGeometry' && o.position.x > 1.9);
const pirsP = { p:V(-18.45, -6.13, 0), n:V(0, -1, 0) };
function monta(cfg){
  ext.remove(estacion.root); if (fija){ ext.remove(fija); soltar(fija); } for (const o of extras) estacion.root.remove(o); if (puertoG) ext.remove(puertoG);
  estacion.setDate(D(cfg.fecha)); const dr = cfg.id === 'dragon'; for (const k of ['pma2','ida2']) if (dr) estacion.parts.get(k).visible = false; for (const o of poiskDock) o.visible = dr;
  extras = []; const pon = (g, p, n, off = .05) => { g.position.copy(p).addScaledVector(n, off); g.quaternion.copy(orientQ(n)); estacion.root.add(g); extras.push(g); }, en = (t, k, off) => pon(buildVehicle(t), PORTS[k].p, PORTS[k].n, off);
  pon(buildVehicle('progress'), pirsP.p, pirsP.n);
  if (dr){ en('soyuz', 'poisk+y'); en('progress', 'zvezda-x'); const h = Mo.htv(); h.position.copy(PORTS['harmony-y'].p); h.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, -1, 0)); estacion.root.add(h); extras.push(h); } else { en('soyuz', 'rassvet-y'); en('dragonc', 'harmony-y'); }
  // junta las piezas quietas por material: de unas 900 llamadas de dibujo a unas pocas decenas
  estacion.track(V(0, 1, .2)); estacion.root.updateMatrixWorld(true); const giran = new Set(['s3s4','p3p4','s6','p6'].map(k => estacion.parts.get(k).userData.sarj)), por = new Map(); fija = new THREE.Group(); const vivos = [];
  const anda = (o) => { if (!o.visible) return; if (giran.has(o)){ vivos.push(o); return; } if (o.isMesh){ const m = [o.material].flat()[0]; let g = o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!['position','normal','uv'].includes(k)) g.deleteAttribute(k); g.clearGroups(); if (g.index) g = g.toNonIndexed(); g.applyMatrix4(o.matrixWorld); if (!por.has(m)) por.set(m, []); por.get(m).push(g); } o.children.forEach(anda); };
  anda(estacion.root); for (const [m, L] of por){ const o = new THREE.Mesh(mergeGeometries(L), m); o.castShadow = o.receiveShadow = true; fija.add(o); L.forEach(g => g.dispose()); }
  alas = vivos.map(g => { const h = new THREE.Group(); g.parent.updateWorldMatrix(true, false); h.matrixAutoUpdate = false; h.matrix.copy(g.parent.matrixWorld); const c = g.clone(); h.add(c); h.userData = { orig:g, copia:c }; return h; }); fija.add(...alas); fija.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); ext.add(fija);
  // el puerto de esta maniobra, con todo su detalle
  puertoG = dr ? Mo.puertoIDA() : Mo.puertoSSVP(); compacta(puertoG); puertoG.position.copy(puerto.p); puertoG.quaternion.copy(puerto.q); ext.add(puertoG);
  // formas simples para saber si la nave choca: cápsulas [a, b, radio]
  choques = MODS.filter(m => estacion.parts.get(m.id).visible).map(m => { const c = V(...m.c), d = modDir(m), h = Math.max(0, m.L/2 - m.R*.4); return [c.clone().addScaledVector(d, -h), c.clone().addScaledVector(d, h), m.R*.92]; });
  choques.push([V(7, 4.75, -52), V(7, 4.75, 52), 2.1], [pirsP.p.clone().setY(-1.5), pirsP.p.clone().setY(-13), 1.2]); if (dr) choques.push([V(18.6, 0, 0), V(20.4, 0, 0), .9], [V(15.05, -3, 0), V(15.05, -11, 0), 2.1]);
}
let alas = [];
function sigueSol(s){ estacion.track(s); for (const h of alas){ h.userData.copia.quaternion.copy(h.userData.orig.quaternion); let a = [], b = []; h.userData.orig.traverse(o => a.push(o)); h.userData.copia.traverse(o => b.push(o)); for (let i = 1; i < a.length; i++) if (!a[i].isMesh) b[i].quaternion.copy(a[i].quaternion); } }

// ---------- órbita, día y noche ----------
const orbit = (() => { const d = new Date(), chk = (l) => l.slice(0, 68) + [...l.slice(0, 68)].reduce((s, c) => s + (c >= '0' && c <= '9' ? +c : c === '-' ? 1 : 0), 0) % 10, doy = (d - Date.UTC(d.getUTCFullYear(), 0, 1))/864e5 + 1, ep = String(d.getUTCFullYear() % 100).padStart(2, '0') + doy.toFixed(8).padStart(12, '0');
  return new Orbit([chk(`1 25544U 98067A   ${ep}  .00016717  00000-0  30270-3 0  999 `), chk(`2 25544  51.6400 ${(doy*360/62 % 360).toFixed(4).padStart(8)} 0004500 120.0000 240.0000 15.4980000000001 `)]); })();
const sunE = V(1, 0, 0); let simT = Date.now(), luz = null;
function hora(minDesde, noche){ // busca el próximo amanecer (o anochecer) de la órbita y suma unos minutos
  let t = Date.now(), antes = null; for (let i = 0; i < 400; i++, t += 20e3){ orbit.at(new Date(t)); sunECI(t, sunE); const s = !inShadow(orbit.r, sunE); if (antes !== null && s !== antes && s === !noche) break; antes = s; } simT = t + (noche ? .7 : minDesde)*60e3; }

// ---------- la nave ----------
let cfg = NAVES.dragon, nave = null, puerto = { p:V(0,0,0), q:Q() }, vuelo = null, cab = null; const hechas = {}, cabinas = {};
const rtF = { dragon:new THREE.WebGLRenderTarget(800, 500, { samples:4 }), soyuz:new THREE.WebGLRenderTarget(512, 512, { samples:4 }) };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, g:c.getContext('2d'), t }; };
const hudF = { dragon:lienzo(1200, 750), soyuz:lienzo(768, 768) }, tabI = lienzo(512, 320), tabD = lienzo(512, 320); for (const r of Object.values(rtF)) r.texture.colorSpace = THREE.SRGBColorSpace;
let armada = null;
function elige(id){
  if (armada === id) return; armada = id; cfg = NAVES[id]; if (nave) ext.remove(nave.g);
  const N = V(...cfg.puerto.n), U = V(...cfg.puerto.u), R = N.clone().negate().cross(U); puerto = { p:V(...cfg.puerto.p), q:Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(R, U, N)) };
  nave = hechas[id] ??= (() => { const n = Mo[id](); compacta(n.g, [n.anillo, n.sonda, ...n.js]); if (n.anillo) compacta(n.anillo); if (n.sonda) compacta(n.sonda); return n; })(); ext.add(nave.g); monta(cfg); vuelo = new Vuelo(cfg, puerto, nave); cab = null; mandos(); lay.key = '';
}
function posa(p, q){ nave.g.quaternion.copy(q); nave.g.position.copy(nave.cm).applyQuaternion(q).negate().add(p); }

// ---------- partida ----------
const S = { modo:'menu', fase:'vuelo', nivel:lee('acop-nivel', 'facil'), noche:false, falla:false, cam:'puerto', warp:1, paso:0, etapa:0, bien:0, rebotes:0, traza:[], sel:'dragon', auto:false, son:true };
const L = () => S.nivel === 'facil' ? cfg.facil : cfg.real, ayuda = () => S.nivel === 'facil' || S.modo === 'aprender' || S.modo === 'auto';
function vrec(r){ return cfg.id === 'dragon' ? (r > 60 ? .35 : r > 20 ? .1 + .25*(r - 20)/40 : .08) : r > 70 ? .5 : r > 3 ? .1 + .4*(r - 3)/67 : .11; }
function empieza(modo, id = S.sel){
  S.sel = id; elige(id); S.modo = modo; S.fase = 'vuelo'; S.paso = 0; S.etapa = 0; S.bien = 0; S.rebotes = 0; S.traza = []; S.warp = modo === 'auto' ? 8 : 1; S.permiso = S.afinado = false; fino(false); S.auto = modo === 'auto'; S.espera = 0; S.tFin = 0; S.fijo = false; S.minimo = false;
  hora(cfg.sun, S.noche); vuelo.orbita = modo === 'auto' || (modo === 'volar' && S.nivel === 'real'); vuelo.falla = id === 'soyuz' && S.falla && modo === 'volar'; vuelo.dv = 0; vuelo.t = 0;
  const a = modo === 'aprender' ? cfg.lec : cfg.lejos; vuelo.situar(a.r, a.x, a.y, a.cab, a.gui, a.giro); if (nave.anillo) nave.anillo.position.z = -.12; if (nave.sonda) nave.sonda.position.z = 0; nave.g.traverse(o => { if (o.isSpotLight) o.intensity = 0; });
  fuera.yaw = .7; fuera.pit = .3; fuera.d = 17; mira.yaw = mira.pit = 0; $('menu').hidden = $('fin').hidden = true; $('top').hidden = false; $('ctl').hidden = modo === 'auto'; tarj.key = ''; camara(modo === 'auto' ? 'afuera' : 'puerto'); warpTxt(); guia(); lay.key = '';
  history.replaceState(null, '', '#' + id + '-' + modo); if (S.son) sonido();
}
const warpTxt = () => { $('bWarp').textContent = '×' + S.warp; $('bWarp').title = 'Acelerar el tiempo'; };

// ---------- cámaras ----------
const fuera = { yaw:.7, pit:.3, d:17 }, mira = { yaw:0, pit:0 };
function camara(c){ S.cam = c; document.body.dataset.cam = c; document.querySelectorAll('.cams button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c))); lay.key = '';
  if (c === 'cabina' && !cabinas[cfg.id]){ const f = cfg.id === 'dragon' ? cabinaDragon : cabinaSoyuz, o = f(rtF[cfg.id].texture, hudF[cfg.id].t, tabI.t, tabD.t); o.sc = new THREE.Scene(); o.sc.add(o.g); cabinas[cfg.id] = o; } cab = cabinas[cfg.id]; }
document.querySelectorAll('.cams button').forEach(b => b.onclick = () => camara(b.dataset.c));
{ const pts = new Map(); let sep = 0; const gl = $('gl');
  gl.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); gl.setPointerCapture(e.pointerId); sep = 0; });
  gl.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2){ const [p, q] = [...pts.values()], s = Math.hypot(p[0] - q[0], p[1] - q[1]); if (sep) fuera.d = lim(fuera.d*sep/s, 9, 160); sep = s; return; }
    if (S.cam === 'afuera'){ fuera.yaw -= dx*.006; fuera.pit = lim(fuera.pit + dy*.005, -1.4, 1.4); } else if (S.cam === 'cabina'){ mira.yaw = lim(mira.yaw + dx*.0035, -1.2, 1.2); mira.pit = lim(mira.pit + dy*.0035, -.75, .8); } });
  for (const k of ['pointerup','pointercancel']) gl.addEventListener(k, e => { pts.delete(e.pointerId); sep = 0; });
  gl.addEventListener('wheel', e => { e.preventDefault(); fuera.d = lim(fuera.d*Math.exp(e.deltaY*.001), 9, 160); }, { passive:false }); }

// ---------- medidas de la pantalla ----------
const lay = { key:'' }, dpr = () => Math.min(devicePixelRatio, 2);
function medidas(){
  const W = innerWidth, H = innerHeight, m = $('msg').hidden ? null : $('msg').getBoundingClientRect(), c = $('ctl').hidden ? null : $('ctl').getBoundingClientRect(), ver = W < H, mb = m ? m.bottom : 58, ct = c ? (ver ? c.top : H - 72) : H - 16, key = [W, H, mb | 0, ct | 0, S.cam, cfg.id, S.nivel, S.modo].join();
  if (key === lay.key) return; let k = H < 480 && !ver ? .8 : lim(Math.min(W, H*1.1)/620, .92, 1.25), lados = !ver, bz = 1.29; const av = ct - mb, dr = cfg.id === 'dragon'; let R, cy, cx = W/2;
  if (ver){ if (dr){ R = Math.max(70, Math.min(W*.385, (av - 118*k)/2)); const R2 = Math.min(W/2 - 102*.85 - 4, (av - 34)/2); if (R2 > R){ R = R2; k = .85; lados = true; cy = mb + av/2 + 4; } else cy = mb + 12*k + R + Math.max(0, (av - 118*k - 2*R)/2); } else { const e = ayuda() ? 50*k : 8; R = Math.min(W*.39, (av - e - 14)/2.5); if (R < 120){ R = Math.max(70, Math.min(120, (av - e - 12)/2)); bz = 1.03; cy = mb + 6 + R; } else cy = mb + 8 + R*1.25 + Math.max(0, (av - e - 14 - 2.5*R)/2); } }
  else { const bajo = H < 480, a0 = bajo ? 52 : mb; R = dr ? Math.min(H*.34, W*.19, (H - 78 - a0 - 16)/2) : Math.min(H*.37, W*.19, (H - 78 - a0 - 8)/2.5); if (bajo) R = Math.min(H*.3, W*.16); cy = a0 + 10 + R*(dr ? 1 : 1.25) + Math.max(0, (H - 78 - a0 - 10 - 2*R*(dr ? 1 : 1.25))/2); }
  Object.assign(lay, { key, W, H, cx, cy, R, k, bz, ancho:lados, f:R/Math.tan(cfg.fov*Math.PI/180), mb, ct });
  for (const id of ['tapa','hud']){ const q = $(id); if (q.width !== Math.round(W*dpr()) || q.height !== Math.round(H*dpr())){ q.width = Math.round(W*dpr()); q.height = Math.round(H*dpr()); } }
  renderer.setPixelRatio(pr); renderer.setSize(W, H, false); const t = $('tapa').getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, 1e4, 1e4);
  if (S.cam === 'puerto' && !dr && S.modo !== 'menu' && !cierre()){ t.setTransform(dpr(), 0, 0, dpr(), 0, 0); periscopio(t, { ...lay, tapa:true }); }
}
const cierre = () => S.fase !== 'vuelo';
addEventListener('resize', () => lay.key = '');

// ---------- cuadro ----------
const ojoP = V(0,0,0), ojoQ = Q();
function tierra(c, W, H, cx, cy, f){ gcam.quaternion.copy(c.quaternion); gcam.position.copy(c.position).multiplyScalar(.001); lente(gcam, W, H, cx, cy, f, .02, 4e5); renderer.render(sky.scene, gcam); renderer.clearDepth(); }
function ojo(){ ojoQ.copy(nave.g.quaternion); return ojoP.copy(nave.ojo).applyQuaternion(ojoQ).add(nave.g.position); }
function dibuja(){
  const s = luz = sky.update(orbit, sunE, simT, 'station'), r = vuelo.e.r, cerca = r < 45 || S.fase !== 'vuelo', ob = cerca ? puerto.p : V(0, 0, 0), a = cerca ? 15 : 68, sc = sun.shadow.camera;
  sun.target.position.copy(ob); sun.position.copy(ob).addScaledVector(s.sunLocal, 150); sun.target.updateMatrixWorld(); if (sc.right !== a){ Object.assign(sc, { left:-a, right:a, top:a, bottom:-a, near:20, far:260 }); sc.updateProjectionMatrix(); }
  sun.intensity = s.lit ? 3.4 : 0; brillo.intensity = .55*lim(s.sunLocal.y + .25, 0, 1) + .03; amb.intensity = s.lit ? .05 : .16; nave.faro.intensity = (s.lit ? (r < 25 ? .35 : 0) : 2.4)*lim(r + 1.2, 1.5, 70)**1.1; sigueSol(s.sunLocal);
  medidas(); const { W, H, cx, cy, f, R } = lay, dr = cfg.id === 'dragon', piloto = S.cam === 'puerto' && !cierre() && S.modo !== 'menu';
  renderer.setClearColor(0x000000); renderer.toneMappingExposure = 1;
  if (S.cam === 'cabina' && !cierre() && S.modo !== 'menu' && cab){
    // 1) la imagen que llega a la pantalla (o al periscopio) de la cabina
    const F = dr ? { W:800, H:500, cx:400, cy:250, R:196, k:1.25, ancho:true } : { W:512, H:512, cx:256, cy:256, R:256, k:1.6, ancho:true }; F.f = F.R/Math.tan(cfg.fov*Math.PI/180);
    if (cuadros % 2 === 0 || !cab.lista){ cab.lista = true; fcam.position.copy(ojo()); fcam.quaternion.copy(ojoQ); renderer.setRenderTarget(rtF[cfg.id]); renderer.clear(); tierra(fcam, F.W, F.H, F.cx, F.cy, F.f); lente(fcam, F.W, F.H, F.cx, F.cy, F.f, .05, 1500); renderer.render(ext, fcam); renderer.setRenderTarget(null);
      const h = hudF[cfg.id], e = h.c.width/F.W; h.g.setTransform(1, 0, 0, 1, 0, 0); h.g.clearRect(0, 0, 2e3, 2e3); h.g.setTransform(e, 0, 0, e, 0, 0); mirilla(h.g, F, false); h.t.needsUpdate = true; if (cuadros % 12 === 0 || !cab.tb){ cab.tb = 1; tableros(); } }
    // 2) lo que se ve por las ventanas y 3) la cabina
    const o = V(0, .35, dr ? 1.9 : 2.6).applyQuaternion(nave.g.quaternion).add(nave.g.position), mq = Q().setFromEuler(new THREE.Euler(cab.mira[1]*.9 + mira.pit, mira.yaw, 0, 'YXZ')), fc = W < H ? W*1.05 : Math.min(W*.46, H*.8), yc = W < H ? (lay.mb + lay.ct)/2 : H*(dr ? .5 : .43);
    cam.position.copy(o); cam.quaternion.copy(nave.g.quaternion).multiply(mq); renderer.clear(); tierra(cam, W, H, cx, yc, fc); nave.g.visible = false; lente(cam, W, H, cx, yc, fc, .05, 1500); renderer.render(ext, cam); nave.g.visible = true; renderer.clearDepth();
    const h = performance.now()/1000; ccam.position.set(Math.sin(h*.5)*.004, Math.sin(h*.37)*.004, 0); ccam.quaternion.copy(mq); lente(ccam, W, H, cx, yc, fc, .02, 20); if (cab.mun){ cab.mun.rotation.z = Math.sin(h*.8)*.12 - vuelo.a.x*2; cab.mun.position.y += Math.sin(h)*.00004; } if (cab.pv) cab.pv.rotation.z = -vuelo.t*Math.PI/30;
    if (cab.palI){ const g = (x, p, m) => x + (p - x)*.25; cab.palI.rotation.z = g(cab.palI.rotation.z, -vuelo.palV.x*.3); cab.palI.rotation.x = g(cab.palI.rotation.x, -vuelo.palV.y*.3); cab.palD.rotation.z = g(cab.palD.rotation.z, vuelo.palW.y*.3); cab.palD.rotation.x = g(cab.palD.rotation.x, vuelo.palW.x*.3); }
    renderer.toneMappingExposure = .9; renderer.render(cab.sc, ccam); renderer.toneMappingExposure = 1; return;
  }
  let fo = f, xc = cx, yc = cy, sci = false; if (S.modo === 'menu' && W > 1000) xc = W*.77;
  if (piloto){ cam.position.copy(ojo()); cam.quaternion.copy(ojoQ); if (!dr){ const q = R + 2; renderer.setScissorTest(true); renderer.setScissor(cx - q, H - cy - q, 2*q, 2*q); sci = true; } }
  else {
    const c = V(0, 0, 3.4).applyQuaternion(nave.g.quaternion).add(nave.g.position), cz = W < H ? 1.5 : 1; yc = S.modo === 'menu' ? H*(W < H ? .2 : W > 1000 ? .5 : .36) : S.fase === 'vuelo' ? (lay.mb + Math.min(lay.ct, H*.86))/2 : H*.5; fo = Math.min(W, H)*(W < H ? 1.05 : .95);
    if (S.cam === 'estacion' && S.modo !== 'menu'){ cam.position.copy(dr ? V(16.9, 5.4, 4.4) : V(-13.6, 4.4, 4.2)); const d = cam.position.distanceTo(c); cam.up.set(0, 1, 0); if (!dr) cam.up.set(1, 0, 0); cam.lookAt(c); fo = Math.min(W, H)*lim(d/11, .8, 14)/cz; }
    else { const u = S.modo === 'menu' ? performance.now()/26000 : 0, y = fuera.yaw + u, o = V(Math.sin(y)*Math.cos(fuera.pit), Math.sin(fuera.pit), Math.cos(y)*Math.cos(fuera.pit)).multiplyScalar((S.modo === 'menu' ? 19 : fuera.d)*cz).applyQuaternion(puerto.q); cam.position.copy(c).add(o); cam.up.set(0, 1, 0).applyQuaternion(puerto.q); cam.lookAt(c); } }
  renderer.clear(); tierra(cam, W, H, xc, yc, fo); lente(cam, W, H, xc, yc, fo, S.cam === 'puerto' ? .05 : .2, 1500); renderer.render(ext, cam); if (sci) renderer.setScissorTest(false);
}
function proy(p, F, o, q){ const v = p.clone().sub(o).applyQuaternion(q.clone().invert()); return [F.cx + F.f*v.x/Math.max(.01, -v.z), F.cy - F.f*v.y/Math.max(.01, -v.z), -v.z]; }
function mirilla(g, F, grande = true){
  const dr = cfg.id === 'dragon', e = vuelo.e, o = ojo().clone(), y0 = dr ? 0 : nave.ojo.y, P = V(0, y0, dr ? 0 : .12).applyQuaternion(puerto.q).add(puerto.p), pt = proy(P, F, o, ojoQ), ay = ayuda();
  const d = { ...F, e, L:cfg.real, port:pt, esc:F.f*(dr ? .81 : .2)/Math.max(.1, pt[2]), llega:ay && e.tt < 900 ? proy(V(e.ix, e.iy + y0, dr ? 0 : .12).applyQuaternion(puerto.q).add(puerto.p), F, o, ojoQ) : null, vmax:vrec(e.r), ayuda:ay, numeros:grande };
  if (dr) miraDragon(g, d); else { if (grande) d.bordes = bordes(); periscopio(g, d); }
}
// ventanitas del periscopio: se encienden hacia donde está la Tierra iluminada
function bordes(){ const q = ojoQ.clone(), dia = luz && luz.lit ? 1 : .08; return [...Array(8)].map((_, i) => { const a = i*Math.PI/4, d = V(Math.cos(a)*.85, -Math.sin(a)*.85, -.5).applyQuaternion(q).normalize(); return lim((-d.y - .28)*3, 0, 1)*dia; }); }
function tableros(){ const e = vuelo.e, o = orbit.geo();
  tablero(tabI.g, 512, 320, { t:cfg.t, hora:new Date(vuelo.t*1000).toISOString().slice(11, 19), filas:[['Distancia', dist(e.r)], ['Acercamiento', num(-e.vr*100, 1) + ' cm/s'], ['Fuera del eje', num(e.lat, 2) + ' m', e.lat < cfg.real.lat ? '#7ee2a8' : '#ffb547'], ['Contacto en', e.tt < 6000 ? Math.floor(e.tt/60) + ' min ' + Math.round(e.tt % 60) + ' s' : '—'], ['Empuje usado', num(vuelo.dv, 2) + ' m/s']] });
  tablero(tabD.g, 512, 320, { t:'Órbita', hora:luz?.lit ? 'De día' : 'De noche', filas:[['Altura', num(o.h, 0) + ' km'], ['Latitud', num(ab(o.lat), 1) + '° ' + (o.lat > 0 ? 'N' : 'S')], ['Longitud', num(ab(o.lon), 1) + '° ' + (o.lon > 0 ? 'E' : 'O')], ['Rapidez', num(orbit.v.length()*3600, 0) + ' km/h'], ['Piloto', S.auto ? 'Automático' : 'Manual', S.auto ? '#7cc4ff' : '#ffb547']] }); tabI.t.needsUpdate = tabD.t.needsUpdate = true; }

// ---------- mandos ----------
const teclas = { KeyW:'ty+', KeyS:'ty-', KeyA:'tx-', KeyD:'tx+', KeyE:'tz-', KeyQ:'tz+', ArrowUp:'rx+', ArrowDown:'rx-', ArrowLeft:'ry+', ArrowRight:'ry-', KeyZ:'rz+', KeyX:'rz-' };
let pasoFino = false; const rep = {}, puls = new Set();
function mandos(){
  const b = (m, t, l) => `<button data-m="${m}" aria-label="${l}">${t}</button>`, v = '<span></span>', pI = $('pI'), pD = $('pD');
  if (cfg.palancas){ const st = (id, a, l, n) => `<div class="stk" id="${id}" role="application" aria-label="${l}"><u data-m="${a[0]}">▲</u><u data-m="${a[1]}">▼</u><u data-m="${a[2]}">◀</u><u data-m="${a[3]}">▶</u><i>${n}</i></div>`;
    pI.className = pD.className = 'pad pal'; pI.innerHTML = st('sI', ['ty+','ty-','tx-','tx+'], 'Palanca izquierda: mueve la nave', 'MOVER'); pD.innerHTML = '<div class="gr">' + b('rz+', '⟲', 'Girar a la izquierda') + b('rz-', '⟳', 'Girar a la derecha') + '</div>' + st('sD', ['rx+','rx-','ry+','ry-'], 'Palanca derecha: gira la nave', 'GIRAR'); palanca('sI', (x, y) => { const c = (q) => ab(q) > .38 ? Math.sign(q) : 0; vuelo.palV.x = c(x); vuelo.palV.y = c(y); }); palanca('sD', (x, y) => { const c = (q) => ab(q) > .12 ? Math.sign(q)*((ab(q) - .12)/.88)**1.5 : 0; vuelo.palW.y = -c(x); vuelo.palW.x = c(y); }); }
  else { const p = `<button class="paso" title="Tamaño de cada toque"></button>`; pI.className = pD.className = 'pad';
    pI.innerHTML = '<small>MOVER</small>' + v + b('ty+', '▲', 'Subir') + v + b('tx-', '◀', 'Izquierda') + p + b('tx+', '▶', 'Derecha') + v + b('ty-', '▼', 'Bajar') + v;
    pD.innerHTML = '<small>GIRAR</small>' + b('rz+', '⟲', 'Girar a la izquierda') + b('rx+', '▲', 'Nariz arriba') + b('rz-', '⟳', 'Girar a la derecha') + b('ry+', '◀', 'Nariz a la izquierda') + p + b('ry-', '▶', 'Nariz a la derecha') + v + b('rx-', '▼', 'Nariz abajo') + v;
    document.querySelectorAll('.paso').forEach(x => x.onclick = () => fino(!pasoFino)); fino(pasoFino); }
  document.querySelectorAll('#ctl [data-m]').forEach(x => { if (x.tagName !== 'BUTTON') return; x.onpointerdown = e => { e.preventDefault(); x.setPointerCapture?.(e.pointerId); pulsa(x.dataset.m, true); }; x.onpointerup = x.onpointercancel = x.onlostpointercapture = () => pulsa(x.dataset.m, false); x.oncontextmenu = e => e.preventDefault(); });
}
function fino(f){ pasoFino = f; document.querySelectorAll('.paso').forEach(x => x.innerHTML = f ? 'toque<br>fino' : 'toque<br>grande'); }
function palanca(id, fn){ const el = $(id), b = el.querySelector('i'); let on = null; const mv = (e) => { const r = el.getBoundingClientRect(), m = r.width*.32; let x = e.clientX - r.left - r.width/2, y = e.clientY - r.top - r.height/2; const d = Math.hypot(x, y); if (d > m){ x *= m/d; y *= m/d; } b.style.transform = `translate(${x}px,${y}px)`; fn(x/m, -y/m); };
  el.onpointerdown = e => { e.preventDefault(); on = e.pointerId; el.setPointerCapture(on); if (toma()) mv(e); }; el.onpointermove = e => { if (e.pointerId === on && !S.auto) mv(e); }; el.onpointerup = el.onpointercancel = () => { on = null; b.style.transform = ''; fn(0, 0); }; }
// el piloto toma el mando
function toma(){ if (S.fase !== 'vuelo' || S.modo === 'menu' || S.modo === 'auto') return false; sonido(); if (S.auto){ S.auto = false; vuelo.palW.set(0,0,0); tarj.key = ''; } return true; }
function pulsa(m, on){
  document.querySelectorAll(`#ctl button[data-m="${m}"]`).forEach(x => x.classList.toggle('on', on)); clearTimeout(rep[m]); if (!on){ puls.delete(m); if (cfg.palancas) sostiene(); return; }
  if (puls.has(m) || !toma()) return; puls.add(m); if (cfg.palancas) return sostiene();
  const eje = m[1], sg = m[2] === '+' ? 1 : -1, tq = () => { if (!puls.has(m) || S.fase !== 'vuelo') return; const p = pasoFino ? cfg.fino : cfg.grueso, d = [0,0,0]; d['xyz'.indexOf(eje)] = sg*(m[0] === 't' ? p.v : p.w); if (m[0] === 't') vuelo.empuja(...d); else vuelo.gira(...d); golpe(pasoFino ? .25 : .5); rep[m] = setTimeout(tq, 420); }; tq(); }
function sostiene(){ const g = (a) => (puls.has(a + '+') ? 1 : 0) - (puls.has(a + '-') ? 1 : 0); if (S.auto) return; vuelo.palV.set(g('tx') || vuelo.palV.x*(puls.size ? 1 : 0), g('ty') || vuelo.palV.y*(puls.size ? 1 : 0), g('tz')); vuelo.palW.set(g('rx') || vuelo.palW.x*(puls.size ? 1 : 0), g('ry') || vuelo.palW.y*(puls.size ? 1 : 0), g('rz')); }
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey) return; if (teclas[e.code] && !$('ctl').hidden){ e.preventDefault(); pulsa(teclas[e.code], true); } else if (e.code === 'KeyC' && !$('top').hidden){ const c = ['puerto','cabina','afuera','estacion']; camara(c[(c.indexOf(S.cam) + 1) % 4]); } else if (e.code === 'KeyF') fino(!pasoFino); });
addEventListener('keyup', e => { if (teclas[e.code]) pulsa(teclas[e.code], false); }); addEventListener('blur', () => { for (const m of [...puls]) pulsa(m, false); });
$('bWarp').onclick = () => { S.warp = S.warp >= 8 ? 1 : S.warp*2; warpTxt(); }; $('bSon').onclick = () => { S.son = !S.son; $('bSon').textContent = S.son ? '🔊' : '🔇'; $('bSon').setAttribute('aria-pressed', S.son); if (S.son) sonido(); else au?.g.gain.setTargetAtTime(0, au.c.currentTime, .05); };
$('bMenu').onclick = () => menu();

// ---------- sonido ----------
let au = null;
function sonido(){ if (!S.son) return; if (au){ au.c.resume?.(); au.g.gain.setTargetAtTime(.8, au.c.currentTime, .1); return; } try {
    const c = new (window.AudioContext || window.webkitAudioContext)(), g = c.createGain(); g.gain.value = .8; g.connect(c.destination); const n = c.sampleRate*2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let x = 0; for (let i = 0; i < n; i++){ x = x*.98 + (Math.random()*2 - 1)*.02; d[i] = x*8; } const w = c.createBuffer(1, n, c.sampleRate), e = w.getChannelData(0); for (let i = 0; i < n; i++) e[i] = Math.random()*2 - 1;
    const src = (B, tipo, fr, ga) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), k = c.createGain(); s.buffer = B; s.loop = true; f.type = tipo; f.frequency.value = fr; k.gain.value = ga; s.connect(f).connect(k).connect(g); s.start(); return k; }; src(b, 'lowpass', 340, .05); au = { c, g, w, chorro:src(w, 'bandpass', 210, 0) }; } catch { au = null; } }
function golpe(f = .5, fr = 130, dur = .11){ if (!au || !S.son) return; const { c, g, w } = au, s = c.createBufferSource(), l = c.createBiquadFilter(), k = c.createGain(), t = c.currentTime; s.buffer = w; l.type = 'lowpass'; l.frequency.value = fr*2.4; k.gain.setValueAtTime(f, t); k.gain.exponentialRampToValueAtTime(.001, t + dur*2); s.connect(l).connect(k).connect(g); s.start(t, Math.random()); s.stop(t + dur*2.2); const o = c.createOscillator(), q = c.createGain(); o.frequency.setValueAtTime(fr*.7, t); o.frequency.exponentialRampToValueAtTime(fr*.35, t + dur); q.gain.setValueAtTime(f*.8, t); q.gain.exponentialRampToValueAtTime(.001, t + dur*1.4); o.connect(q).connect(g); o.start(t); o.stop(t + dur*1.5); }
function tono(fr, dur = .14, v = .07){ if (!au || !S.son) return; const { c, g } = au, o = c.createOscillator(), k = c.createGain(), t = c.currentTime; o.frequency.value = fr; k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(k).connect(g); o.start(t); o.stop(t + dur); }

// ---------- tarjeta del instructor ----------
const tarj = { key:'' };
function tarjeta(k, t, x, bt = [], cl = ''){ const key = k + t + x + bt.map(b => b[0]).join() + cl; if (tarj.key === key) return; tarj.key = key; const m = $('msg'); m.hidden = false; m.className = 'panel ' + cl + (S.minimo ? ' min' : '');
  m.innerHTML = `<div class="k"><span>${k}</span><button aria-label="Mostrar u ocultar el texto">${S.minimo ? 'Ver texto ▾' : 'Ocultar ▴'}</button></div><b class="t">${t}</b><p>${x}</p>${bt.length ? '<div class="bt"></div>' : ''}`;
  m.querySelector('.k button').onclick = () => { S.minimo = !S.minimo; tarj.key = ''; tarjeta(k, t, x, bt, cl); }; bt.forEach(([tx, fn, c]) => { const b = document.createElement('button'); b.className = c || 'pri'; b.textContent = tx; b.onclick = fn; m.querySelector('.bt').append(b); }); }
new ResizeObserver(() => lay.key = '').observe($('msg')); new ResizeObserver(() => lay.key = '').observe($('ctl'));
let sugs = '';
function sugiere(set){ const k = [...set].join(); if (k === sugs) return; sugs = k; document.querySelectorAll('#ctl [data-m]').forEach(x => x.classList.toggle('sug', set.has(x.dataset.m))); }
// ¿qué botón conviene ahora? grupos: g giro, a apuntar, l lado, v avance (con la velocidad que se busca)
function consejo(gr, vObj){
  const e = vuelo.e, t = cfg.palancas, cer = e.r < 25, p = t ? { v:.02, w:.1 } : pasoFino ? cfg.fino : cfg.grueso, R = new Set(), M = new Set();
  // velocidad que conviene: nada si el error es chico; si no, al menos la de un toque. Se sugiere solo si un toque más acerca a ella, y una corrección empezada sigue hasta quedar bien centrada.
  const quiere = (x, v, z, k, max, min) => ab(x) < (x*v < 0 && ab(v) > min*.4 ? z*.3 : z) ? 0 : -Math.sign(x)*Math.max(min, Math.min(max, ab(x)*k));
  const rot = (er, w, m) => { if (t){ if (ab(er) >= (m === 'rz' ? 1.1 : .55)) R.add(m + (er > 0 ? '-' : '+')); return; } const d = quiere(er, w, pasoFino ? .5 : .9, .12, .45, p.w) - w; if (ab(d) > p.w*.6) R.add(m + (d > 0 ? '+' : '-')); };
  const lad = (x, v, m) => { const d = quiere(x, v, e.r < 10 ? (pasoFino || t ? .04 : .2) : pasoFino || t ? (cer ? .1 : .2) : .33, .05, .14, p.v) - v; if (ab(d) > p.v*.6) M.add(m + (d > 0 ? '+' : '-')); };
  if (gr.includes('g')) rot(e.giro, e.wr, 'rz'); if (gr.includes('a') && !R.size){ rot(e.cab, e.wc, 'rx'); rot(e.gui, e.wg, 'ry'); } if (gr.includes('l')){ lad(e.x, e.vx, 'tx'); lad(e.y, e.vy, 'ty'); }
  const s = M.size && (!R.size || (e.r < 12 && e.ang < 2 && ab(e.giro) < 2)) ? M : R;
  if (gr.includes('v') && vObj !== undefined && !s.size){ const d = vObj - e.vr; if (ab(d) > Math.max(vObj > -.11 ? .017 : .07, t ? 0 : p.v*.6)) s.add(d < 0 ? 'tz-' : 'tz+'); }
  return s; }
function guia(){
  if (S.fase !== 'vuelo' || S.modo === 'menu') return sugiere(new Set()); const e = vuelo.e, dr = cfg.id === 'dragon';
  if (S.modo === 'auto'){ const f = e.r > cfg.alto + 1 ? ['Se acerca sola', dr ? 'De los 220 a los 20 metros a unos 30 cm/s. La computadora mide todo con cámaras y láser, y corrige con toques de motor.' : 'De los 200 a los 70 metros. El sistema Kurs mide distancia y ángulo por radio y la computadora enciende los motores.'] : !S.permiso ? ['Parada antes de seguir', dr ? 'Punto 2, a 20 metros. Los equipos en tierra revisan todo y dan el permiso.' : 'A 70 metros se detiene, queda frente al puerto y espera el permiso de Moscú.'] : ['Último tramo', dr ? 'A 7 cm por segundo. Desde aquí la tripulación solo mira: se llama «manos fuera».' : 'Despacio hasta que la sonda entre en el cono.']; tarjeta('Piloto automático', f[0], f[1], [['Quiero hacerlo yo', () => empieza('volar'), 'sec']]); return; }
  if (S.auto){ sugiere(new Set()); return tarjeta('Piloto automático', 'La computadora tiene el mando', 'Toca cualquier control para volver a pilotar tú.'); }
  if (S.modo === 'aprender'){ const P = LECCION[cfg.id], p = P[S.paso]; if (!p) return; if (p.fino && dr && !S.afinado){ S.afinado = true; fino(true); }
    let x = p.x; const g = dr ? ['', 'g', 'a', 'l', 'v', 'gav', 'gal', 'v', 'galv'][S.paso] : ['', 'ga', 'l', '', 'v', 'v', 'gal', 'galv'][S.paso], vo = dr ? [0, 0, 0, 0, -.28, e.r > 21 ? -Math.min(.3, Math.max(0, (e.r - 20.3)*.045)) : 0, 0, -.075, -.075][S.paso] : [0, 0, 0, 0, -.25, e.r > 3.2 ? -Math.min(.3, .02 + Math.max(0, (e.r - 3)*.05)) : 0, 0, e.r < 4 ? -.1 : -.12][S.paso];
    if (p.ok && S.paso === (dr ? 5 : 5) && e.r < (dr ? 17 : 1.6)) x = 'Te pasaste un poco; no importa. Frena y quédate quieto aquí.';
    if (p.fin && -e.vr > cfg.facil.v1*.8) x = 'Vas muy rápido. Toca FRENAR.'; else if (p.fin && e.lat > cfg.real.lat*(dr ? 1.6 : .8)) x = dr ? 'Te estás saliendo del centro. Muévete hacia donde está el cuadro.' : 'Te estás saliendo del centro. Empuja la palanca izquierda hacia donde está el rombo.'; else if (p.fin && e.vr > -.02) x = 'Te detuviste. Toca AVANZAR con suavidad.';
    if (S.paso >= (dr ? 4 : 4) && e.r > 6 && -e.vr > .04 && S.warp === 1) x += ' Con ×1, arriba, puedes acelerar el tiempo.';
    tarjeta(`Lección · paso ${S.paso + 1} de ${P.length}`, p.t, x, p.seguir ? [['Seguir', () => { S.paso++; tono(880); guia(); }]] : []); return sugiere(S.paso ? consejo(g, vo) : new Set()); }
  // maniobra completa
  const a = cfg.alto, bien = e.lat < cfg.facil.lat*2 && e.ang < 2.5 && ab(e.giro) < 3, q = cfg.quien; let vo;
  if (S.etapa === 0){ vo = -Math.min(vrec(e.r), Math.max(0, (e.r - a)*.05)); tarjeta(dr ? 'Tramo 1 · del Punto 1 al Punto 2' : 'Tramo 1 · acercamiento', dr ? 'Enderézate, avanza y para a 20 m' : 'Enderézate, avanza y para a unos 70 m', dr ? 'Primero los ángulos, después LADO y ALTO, después AVANZAR a unos 30 cm/s. Empieza a frenar cerca de los 30 metros.' : 'Primero gira hasta ver la estación derecha y centrada, luego avanza. El puerto de 2 cuadritos quiere decir 70 metros.', [['Piloto automático', () => { S.auto = true; }, 'sec']]); }
  else if (S.etapa === 1){ vo = 0; tarjeta(dr ? 'Punto 2 · 20 metros' : 'Parada · unos 70 metros', bien ? 'Estás en posición' : 'Alinéate antes de seguir', bien ? `Pide permiso a ${q} para el tramo final.` : (ab(e.giro) >= 3 ? 'Falta enderezar el giro.' : e.ang >= 2.5 ? 'La nariz no apunta de frente al puerto.' : 'Estás corrido hacia un lado: usa MOVER.'), [['Pedir permiso', () => { if (bien || (vuelo.e.lat < cfg.facil.lat*2 && vuelo.e.ang < 2.5 && ab(vuelo.e.giro) < 3)){ S.permiso = true; S.etapa = 2; fino(true); tono(660); setTimeout(() => tono(990), 160); } else { tono(220, .3); } }, bien ? 'pri' : 'sec']]); }
  else if (!dr && S.etapa === 2 && e.r > 3.6){ vo = -Math.min(.35, .03 + Math.max(0, (e.r - 3)*.03)); tarjeta('Tramo 2 · hasta unos 3 metros', 'Moscú: autorizado', 'Acércate y detente cuando el rombo mida unos 3 cuadritos. Así revisas y entras con un empujón conocido.'); }
  else { vo = dr ? -.075 : -.1; const r = cfg.real; let t = dr ? 'Autorizado: último tramo' : 'Último empujón', x = `Toca entre ${num(r.v0*100, 0)} y ${num(r.v1*100, 0)} cm/s, centrado y derecho.`; if (-e.vr > r.v1*1.25 && e.r < 12){ t = 'Muy rápido'; x = 'Frena: así rebotarías.'; } else if (e.lat > r.lat && e.r < 6){ t = 'Corrige el centro'; x = dr ? 'El cuadro no está sobre la cruz.' : 'El rombo no está en el centro.'; } tarjeta('Tramo final', t, x); }
  sugiere(S.nivel === 'facil' ? consejo('galv', vo) : new Set());
}

// ---------- contacto ----------
function contacto(){
  const e = { ...vuelo.e }, lm = L(), J = juicio(e, lm), mal = J.filter(j => !j.ok), v = -e.vr;
  if (v > .36 || e.lat > cfg.borde*1.15 || e.ang > 16){ return choque(v > .36 ? `Tocaste a ${num(v*100, 0)} cm/s. El límite es ${num(cfg.real.v1*100, 0)}.` : e.ang > 16 ? 'La nave llegó muy inclinada.' : 'La nave golpeó fuera del puerto.'); }
  if (mal.length){ S.rebotes++; golpe(.9, 90, .22); sacude(); const m = mal[0], n = { lento:'Llegaste muy despacio y no se enganchó.', rapido:'Llegaste muy rápido y rebotaste.' }[m.x] || { lat:'Llegaste corrido hacia un lado y no se enganchó.', vlat:'Ibas resbalando hacia un lado y no se enganchó.', ang:'Llegaste inclinado y no se enganchó.', giro:'Llegaste girado y no se enganchó.', w:'La nave venía girando y no se enganchó.' }[m.id];
    const b = V(e.x*.0, e.y*.0, .03 + v*.55).applyQuaternion(puerto.q); vuelo.v.copy(b).add(V(e.vx*.5, e.vy*.5, 0).applyQuaternion(puerto.q)); vuelo.w.multiplyScalar(.4); vuelo.w.x += (Math.random() - .5)*.004; vuelo.w.y += (Math.random() - .5)*.004; vuelo.p.add(V(0, 0, .03).applyQuaternion(puerto.q)); vuelo.colaV.set(0,0,0); vuelo.medir();
    if (S.modo === 'aprender') S.paso = 6; tarj.key = ''; S.fijo = performance.now() + 6500; tarjeta('Rebote · ' + m.t.toLowerCase() + ': ' + m.val, 'No enganchó', n + ` Se permite ${m.lim}. La nave retrocede sola: detenla, alinéate y prueba otra vez.`, [], 'mal'); return; }
  S.fase = 'captura'; S.J = juicio(e, cfg.real); S.lm = J; S.tc = 0; S.p0 = vuelo.p.clone(); S.q0 = vuelo.q.clone(); S.camAntes = S.cam; golpe(.9, 70, .3); setTimeout(() => golpe(.5, 160, .1), 240); for (const m of [...puls]) pulsa(m, false); sugiere(new Set()); $('ctl').hidden = true; camara('afuera'); fuera.yaw = 1.15; fuera.pit = .22; fuera.d = 11; S.warp = 1; warpTxt(); tarj.key = ''; }
function sacude(){ const s = $('sacude'); s.classList.remove('s'); void s.offsetWidth; s.classList.add('s'); }
function choque(x){ S.fase = 'choque'; golpe(1, 50, .6); sacude(); for (const m of [...puls]) pulsa(m, false); sugiere(new Set()); $('ctl').hidden = true; camara('afuera'); vuelo.v.multiplyScalar(-.3); vuelo.w.set(.05, .03, .06); tarj.key = '';
  tarjeta('Choque', 'La maniobra falló', x + ' Pasó de verdad: en junio de 1997 la nave de carga Progress M‑34 chocó contra la Mir en una prueba a mano y agujereó un módulo.', [['Intentar otra vez', () => empieza(S.modo)], ['Menú', () => menu(), 'sec']], 'mal'); }
function captura(dt){
  S.tc += dt; const t = S.tc, dr = cfg.id === 'dragon', k = sua((t - 1.6)/4.4), fin = nave.cm.clone().applyQuaternion(puerto.q).add(puerto.p); vuelo.p.lerpVectors(S.p0, fin, k); vuelo.q.slerpQuaternions(S.q0, puerto.q, sua(t/3.5)); if (nave.anillo) nave.anillo.position.z = -.12*(1 - k); if (nave.sonda) nave.sonda.position.z = .5*k; vuelo.v.set(0,0,0); vuelo.w.set(0,0,0);
  const F = dr ? [['Captura blanda', 'Los pétalos encajaron y el anillo agarró el puerto. La nave ya no se puede ir.'], ['El anillo se recoge', 'Tira de la nave hasta juntar los dos aros y apretar los sellos.'], ['Cierran los 12 ganchos', 'De seis en seis. En la misión real pasaron 11 minutos entre el contacto y el último gancho.'], ['Captura firme', '¡Bienvenido a bordo! Falta revisar que no haya fugas y abrir la escotilla.']] : [['Contacto y captura', 'La sonda resbaló por el cono y su cabeza quedó atrapada.'], ['La sonda se recoge', 'Tira de la nave hasta juntar los dos aros.'], ['Cierran los 8 ganchos', 'En la nave real tarda de 3 a 5 minutos.'], ['Acoplado', '¡Bienvenido a bordo! Falta la prueba de fugas, de una hora, y abrir la escotilla.']], i = t < 2 ? 0 : t < 6 ? 1 : t < 8.6 ? 2 : 3;
  if (S.ci !== i){ if (i === 2) for (let q = 0; q < (dr ? 6 : 8); q++) setTimeout(() => golpe(.35, 190, .05), q*230); if (i === 3){ tono(660); setTimeout(() => tono(880), 150); setTimeout(() => tono(1320, .3), 300); } S.ci = i; } tarjeta('Tiempo acelerado', F[i][0], F[i][1], [], 'bien'); fuera.yaw += dt*.06; if (t > 11.5) resultado(); }
function resultado(){
  S.fase = 'fin'; $('msg').hidden = true; $('top').hidden = true; const real = S.J.every(j => j.ok), solo = S.modo === 'auto', est = solo ? 0 : 1 + (real ? 1 : 0) + (real && !S.rebotes && S.nivel === 'real' ? 1 : 0), m = lee('acop-mejor', {}); if (est && est > (m[cfg.id] || 0)){ m[cfg.id] = est; guarda('acop-mejor', m); }
  const mn = Math.floor(vuelo.t/60), f = $('fin'); f.hidden = false; f.scrollTop = 0;
  f.innerHTML = `<div class="res"><h2>${solo ? 'Así se acopla sola' : est === 3 ? 'Acoplamiento de astronauta' : est === 2 ? 'Acoplamiento dentro de los límites reales' : 'Acoplado, con ayuda'}</h2>${solo ? '' : `<div class="es" aria-label="${est} de 3 estrellas">${'★'.repeat(est)}<span style="opacity:.28">${'★'.repeat(3 - est)}</span></div>`}
    <p>${solo ? 'La computadora tardó ' : 'Tardaste '}${mn} min ${Math.round(vuelo.t % 60)} s de vuelo y ${solo ? 'gastó' : 'gastaste'} ${num(vuelo.dv, 2)} m/s de empuje${S.rebotes ? `, con ${S.rebotes} rebote${S.rebotes > 1 ? 's' : ''}` : ''}.${solo ? '' : est === 1 ? ' En la nave real no habría enganchado: mira lo que está en rojo.' : est === 2 ? ' La tercera estrella se gana en nivel Astronauta, sin rebotes.' : ''}</p>
    <table><tr><th>En el contacto</th><th>${solo ? 'Medida' : 'Tú'}</th><th>Límite real</th></tr>${S.J.map(j => `<tr><td>${j.t}</td><td class="${j.ok ? 'si' : 'no'}">${j.ok ? '✓' : '✗'} ${j.val}</td><td>${j.lim}</td></tr>`).join('')}</table>
    <div class="bt"><button class="pri" data-a="otra">${solo ? 'Ahora yo' : 'Otra vez'}</button><button class="sec" data-a="rep">Ver la repetición</button><button class="sec" data-a="menu">Menú</button></div></div>`;
  f.onclick = e => { const a = e.target.dataset?.a; if (a === 'otra') empieza(solo ? 'aprender' : S.modo); if (a === 'menu') menu(); if (a === 'rep') repite(); }; }
function repite(){ S.fase = 'repite'; S.tr = 0; $('fin').hidden = true; $('top').hidden = false; tarj.key = ''; camara('estacion'); tarjeta('Repetición acelerada', 'Así te vieron desde la estación', 'Es la vista que sale por televisión. Prueba también la cámara de afuera.', [['Volver al resultado', () => { S.fase = 'fin'; $('msg').hidden = true; $('top').hidden = true; $('fin').hidden = false; }, 'sec']]); }
function pasoRepite(dt){ const T = S.traza, dur = 26; S.tr = Math.min(1, S.tr + dt/dur); const u = 1 - (1 - S.tr)**1.7, x = u*(T.length - 1), i = Math.min(T.length - 2, Math.floor(x)), f = x - i, a = T[i], b = T[i + 1]; if (!a || !b) return; vuelo.p.set(...a[0]).lerp(V(...b[0]), f); vuelo.q.set(...a[1]).slerp(Q().set(...b[1]), f); vuelo.medir(); if (S.tr >= 1){ S.tr = 1; } }

// ---------- menú ----------
function menu(){
  S.modo = 'menu'; S.fase = 'vuelo'; S.auto = true; S.etapa = 0; $('fin').hidden = $('top').hidden = $('ctl').hidden = $('msg').hidden = true; sugiere(new Set()); elige(S.sel); vuelo.orbita = true; vuelo.falla = false; hora(cfg.sun, false); vuelo.situar(34, 1.5, -1, 2, -2, 5); vuelo.dv = 0; if (nave.anillo) nave.anillo.position.z = -.12; if (nave.sonda) nave.sonda.position.z = 0; camara('afuera'); fuera.yaw = .9; fuera.pit = .24; if (au) au.g.gain.setTargetAtTime(0, au.c.currentTime, .1); S.permiso = true; S.traza = []; pintaMenu(); history.replaceState(null, '', '#' + S.sel); }
function pintaMenu(){
  const m = $('menu'), mejor = lee('acop-mejor', {}), es = (i) => mejor[i] ? ' ' + '★'.repeat(mejor[i]) : '', sy = S.sel === 'soyuz', y = m.scrollTop; m.hidden = false;
  m.innerHTML = `<div class="in"><a class="ib" href="../">← Estaciones</a><h1>Acóplate a la estación</h1><p class="lead">Tú tienes los mandos. La estación da la vuelta al mundo a 27 600 km/h y tú vas igual de rápido; para acoplarte tienes que tocarla a unos pocos centímetros por segundo.</p>
    <div class="naves" role="group" aria-label="Nave">${Object.values(NAVES).map(n => `<button data-n="${n.id}" aria-pressed="${n.id === S.sel}"><b>${n.t}${es(n.id)}</b><span>${n.sub}</span></button>`).join('')}</div>
    <div class="modos"><button class="p" data-e="aprender"><i>🎓</i><b>Aprender paso a paso</b><span>${sy ? 'Ocho pasos cortos: periscopio, palancas y contacto.' : 'Nueve pasos cortos: girar, centrar, avanzar y tocar.'}</span></button>
      <button data-e="volar"><i>🕹️</i><b>Hacer la maniobra completa</b><span>${sy ? 'Desde 200 metros hasta el puerto Poisk, a mano.' : 'Desde 220 metros, el punto donde Doug Hurley pilotó a mano.'}</span></button>
      <button data-e="auto"><i>📺</i><b>Ver cómo se acopla sola</b><span>El piloto automático, desde cuatro cámaras.</span></button></div>
    <div class="ops"><div class="seg" role="group" aria-label="Nivel"><button data-l="facil" aria-pressed="${S.nivel === 'facil'}">Aprendiz</button><button data-l="real" aria-pressed="${S.nivel === 'real'}">Astronauta</button></div><button class="chk" data-o="noche" aria-pressed="${S.noche}">🌙 De noche</button>${sy ? `<button class="chk" data-o="falla" aria-pressed="${S.falla}">⚠ Sin computadora</button>` : ''}</div>
    <p class="nota">${S.nivel === 'facil' ? 'Aprendiz: se iluminan los botones que convienen, el círculo azul marca dónde vas a llegar y se perdonan más errores.' : `Astronauta: límites reales de contacto, sin pistas, y la órbita te empuja: en los últimos 20 metros te desvía 5 o 6 metros si no corriges.${sy ? ' Sin medidor de distancia: usa la cuadrícula.' : ''}`}${sy && S.falla ? ' Sin computadora, en la maniobra completa: la estación parece girar 4° por minuto y cada giro tuyo también te empuja hacia adelante.' : ''}</p>
    <details><summary>La historia real</summary>${HISTORIA[S.sel]}</details>
    <details><summary>Los mandos</summary><p>${sy ? 'Palanca izquierda: mueve la nave de lado y en altura; mientras empujas, sigue acelerando. Palanca derecha: gira la nave y al soltarla se queda quieta.' : 'Cada toque enciende los motores un instante. Lo que empezó a moverse no para solo: hay que tocar el botón contrario. El botón del centro cambia entre toque grande y toque fino.'}</p><p>Con teclado: W A S D mueven, E avanza, Q frena, las flechas giran la nariz, Z y X giran de lado, C cambia de cámara${sy ? '' : ' y F cambia el tamaño del toque'}.</p></details>
    <details><summary>Qué es exacto y qué es aproximado</summary><ul><li>Exacto o publicado: los límites de contacto, las paradas, los 15° del periscopio, las medidas principales de las naves y las ecuaciones de la órbita.</li><li>Aproximado: la fuerza de cada toque de la Dragon, el detalle de las cabinas y del blanco, y dónde estaban la Tierra y el Sol a esa hora.</li><li>La pantalla de pilotaje es un diseño propio con los mismos datos que usa la tripulación, no una copia de la pantalla de SpaceX.</li></ul></details>
    <details><summary>Fuentes</summary><ul>${FUENTES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></details></div>`;
  m.scrollTop = y; m.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.n){ S.sel = d.n; menu(); } if (d.l){ S.nivel = d.l; guarda('acop-nivel', d.l); pintaMenu(); } if (d.o){ S[d.o] = !S[d.o]; pintaMenu(); } if (d.e) empieza(d.e); }; }

// ---------- reloj ----------
function plan(){ const r = vuelo.e.r, a = cfg.alto; if (S.modo === 'menu') return r > 4 ? -Math.min(.5, .1 + (r - 4)*.03) : -.09;
  if (!S.permiso) return -Math.min(cfg.id === 'dragon' ? .34 : .45, Math.max(0, (r - a)*.035)); if (cfg.id === 'soyuz') return r > 2.6 ? -Math.min(.4, .05 + (r - 2.5)*.03) : -.1; return -.075; }
const cuerpo = V(0,0,0);
function toca(){ for (const p of nave.puntos){ cuerpo.copy(p).applyQuaternion(nave.g.quaternion).add(nave.g.position); const d = cuerpo.clone().sub(puerto.p).applyQuaternion(vuelo.iq); if (Math.hypot(d.x, d.y) < 1.7 && d.z > -.8) continue; for (const [a, b, r] of choques){ const ab2 = b.clone().sub(a), t = lim(cuerpo.clone().sub(a).dot(ab2)/Math.max(.01, ab2.lengthSq()), 0, 1); if (a.clone().addScaledVector(ab2, t).distanceTo(cuerpo) < r) return true; } } return false; }
let prev = performance.now(), cuadros = 0, lento = 0, tG = 0, resto = 0, tTr = 0; const Fp = V(0,0,0), Tp = V(0,0,0);
function avanza(dt){
  if (S.fase === 'captura') return captura(dt); if (S.fase === 'repite') return pasoRepite(dt); if (S.fase === 'choque'){ vuelo.paso(dt); return; } if (S.fase !== 'vuelo') return;
  const r = vuelo.e.r, tope = S.modo === 'menu' ? 3 : r < 1.2 ? (S.auto ? 2 : 1) : r < 5 ? 2 : r < 12 ? 4 : 8, w = S.modo === 'menu' ? 3 : (cfg.palancas && !S.auto && (vuelo.palV.lengthSq() || vuelo.palW.lengthSq())) ? 1 : Math.min(S.warp, tope); S.warpReal = w; resto += dt*w; simT += dt*w*1000; Fp.set(0,0,0); Tp.set(0,0,0);
  while (resto >= .025){ resto -= .025; if (S.auto) vuelo.auto(.025, plan()); vuelo.paso(.025); Fp.add(vuelo.F); Tp.add(vuelo.T); const e = vuelo.e;
    if ((tTr += .025) >= .5 && S.modo !== 'menu'){ tTr = 0; S.traza.push([vuelo.p.toArray(), vuelo.q.toArray()]); if (S.traza.length > 6000) S.traza = S.traza.filter((_, i) => i % 2); }
    if (S.auto && S.modo !== 'menu' && !S.permiso && e.r < cfg.alto + .6 && ab(e.vr) < .03){ S.espera += .025; if (S.espera > 14){ S.permiso = true; S.etapa = 2; } }
    if (e.r <= 0){ if (S.modo === 'menu'){ vuelo.situar(34, 1.5, -1, 2, -2, 5); break; } resto = 0; contacto(); if (S.traza.length) S.traza.push([vuelo.p.toArray(), vuelo.q.toArray()]); break; } }
  if (S.modo === 'menu' || S.fase !== 'vuelo') return; const e = vuelo.e;
  if ((tG += dt) > .2){ const d = tG; tG = 0; posa(vuelo.p, vuelo.q); if (toca()) return choque('La nave tocó una parte de la estación que no era el puerto.'); if (e.r > 420 || e.lat > 260) return choque('Te alejaste demasiado y la nave se perdió de vista.');
    if (S.modo === 'aprender'){ const p = LECCION[cfg.id][S.paso]; if (p?.ok){ S.bien = p.ok(e) ? S.bien + d : 0; if (S.bien > .7){ S.bien = 0; S.paso++; tono(880); setTimeout(() => tono(1175), 110); } } }
    if (S.modo === 'volar'){ if (S.etapa === 0 && e.r < cfg.alto*1.2 && ab(e.vr) < .04){ S.etapa = 1; tono(660); } if (S.etapa < 2 && e.r < cfg.alto*.55){ S.etapa = 2; S.permiso = true; } }
    if (!(S.fijo && performance.now() < S.fijo)){ S.fijo = 0; guia(); }
    $('vv').textContent = cfg.palancas && !ayuda() ? '—' : num(-e.vr*100, -e.vr < .1 ? 1 : 0) + ' cm/s'; $('vv').style.color = -e.vr > vrec(e.r)*1.6 ? 'var(--bad)' : ''; $('vr').textContent = cfg.palancas && !ayuda() ? 'sin medidor' : (e.vr > .012 ? 'te alejas · ' : 'a ') + dist(Math.max(0, e.r)); $('bWarp').textContent = '×' + S.warp + (S.warpReal < S.warp ? '→' + S.warpReal : ''); }
}
function loop(now){
  requestAnimationFrame(loop); const real = (now - prev)/1000, dt = lim(real, 0, .1); prev = now; if (document.hidden) return; cuadros++;
  // si el teléfono no alcanza, baja la nitidez antes que la fluidez
  if (!window.__fija){ lento = lento*.95 + (real > .036 ? .05 : 0); if (lento > .75 && pr > .8){ pr = Math.max(.8, pr - .25); lento = 0; lay.key = ''; } }
  avanza(dt); posa(vuelo.p, vuelo.q); orbit.at(new Date(simT)); sunECI(simT, sunE); const cont = Fp.length() > .01; Mo.chorros(nave.js, Fp.clone().normalize(), Tp, nave.cm, dt); if (S.fase !== 'vuelo'){ Fp.set(0,0,0); Tp.set(0,0,0); }
  if (au) au.chorro.gain.setTargetAtTime(S.son && S.fase === 'vuelo' && S.modo !== 'menu' && (cfg.palancas ? cont || Tp.lengthSq() : 0) ? .5 : 0, au.c.currentTime, .03);
  dibuja(); const h = $('hud').getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, 1e4, 1e4); if (S.modo !== 'menu' && S.fase === 'vuelo'){ h.setTransform(dpr(), 0, 0, dpr(), 0, 0); if (S.cam === 'puerto') mirilla(h, lay); }
}

elige('dragon'); const [hn, hm] = location.hash.slice(1).split('-'); if (NAVES[hn]) S.sel = hn; menu(); if (['aprender','volar','auto'].includes(hm)) empieza(hm);
$('ldg').style.opacity = 0; setTimeout(() => $('ldg').hidden = true, 700); requestAnimationFrame(loop);
window.__a = { S, avanza, guia, NAVES, get vuelo(){ return vuelo; }, get nave(){ return nave; }, empieza, menu, camara, renderer, fuera, mira, pulsa, contacto, lay, consejo, pon:(r, ...x) => vuelo.situar(r, ...x), get luz(){ return luz; } };
