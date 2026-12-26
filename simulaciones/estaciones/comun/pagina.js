// Página de las estaciones de un solo módulo (Saliut 1–7, Tiangong‑1 y 2): órbita histórica, interior recorrible, despegue y momentos.
// Cada página define en su importmap: estacion/datos, estacion/modelo, estacion/interior, estacion/lanzamiento y estacion/escenas.
import * as THREE from 'three';
import { moverLinea, sombraPerezosa } from '../../comun/gpu.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EST, LISTA, MODS, MOD, FLIGHTS, VEH, SITES, D, fdate } from 'estacion/datos';
import { buildStation, ajustaCohete } from 'estacion/modelo';
import { buildInterior } from 'estacion/interior';
import { Launch } from 'estacion/lanzamiento';
import { ESCENAS } from 'estacion/escenas';
import { Orbit, sunECI, inShadow, makeSky } from '../iss/orbita.js';

const $ = (id) => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), chico = () => innerWidth <= 900;
const num = (v, d = 0) => v.toLocaleString('es-EC', { minimumFractionDigits:d, maximumFractionDigits:d, useGrouping:Math.abs(v) >= 1e4 });
const canvasEl = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas:canvasEl, antialias:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); addEventListener('liviano', () => renderer.setPixelRatio(Math.min(devicePixelRatio, 2))); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pmrem = new THREE.PMREMGenerator(renderer);

// ---------- escenas ----------
const sky = makeSky(), ext = new THREE.Scene(), inn = new THREE.Scene();
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side:THREE.BackSide, // reflejos: negro arriba, Tierra azul abajo
    vertexShader:'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'varying vec3 p; void main(){ float y = normalize(p).y; vec3 c = mix(vec3(.32,.45,.62), vec3(.0), smoothstep(-.25,.15,y)); gl_FragColor = vec4(c,1.); }' })));
  ext.environment = pmrem.fromScene(es, .02).texture; inn.environment = pmrem.fromScene(new RoomEnvironment(renderer), .04).texture; }
const sun = new THREE.DirectionalLight(0xfff6ea, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left:-24, right:24, top:24, bottom:-24, near:1, far:260 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; ext.add(sun, sun.target); sombraPerezosa(ext, sun, 3.5e-4);
const earthShine = new THREE.HemisphereLight(0x000000, 0x5a7fb0, .5); ext.add(earthShine, new THREE.AmbientLight(0xffffff, .03));
const innAmb = new THREE.HemisphereLight(0xf4f2ea, 0x7a8088, .32), head = new THREE.PointLight(0xfff4e6, 1.6, 6, 1.6); inn.add(innAmb, head);
const modLights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xf2f5ff, 3.2, 8, 1.5); inn.add(l); return l; });
const linterna = new THREE.SpotLight(0xfff3dc, 0, 14, .42, .55, 1.2); inn.add(linterna, linterna.target);

const station = buildStation(); ext.add(station.root);
station.root.traverse(o => { if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
const intr = buildInterior(); inn.add(intr.root);
const mats = new Set(); intr.root.traverse(o => { if (o.material) for (const m of [].concat(o.material)) mats.add(m); }); mats.forEach(m => { m.userData.e0 = m.emissiveIntensity; m.userData.c0 = m.color && m.color.clone(); m.userData.v0 = m.envMapIntensity; });

const TAM = EST.tam || 16;                          // tamaño típico (m), para encuadrar
const cam = new THREE.PerspectiveCamera(55, innerWidth/innerHeight, .05, 2000), ctl = new OrbitControls(cam, canvasEl);
ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.minDistance = 5; ctl.maxDistance = 260;
const gcam = sky.cam, gctl = new OrbitControls(gcam, canvasEl); gctl.enableDamping = true; gctl.minDistance = 8000; gctl.maxDistance = 90000; gctl.enabled = false;
const camCasa = () => cam.position.set(TAM*.72, TAM*.42, TAM*1.02).multiplyScalar(innerWidth < innerHeight ? 1.3 : 1);
camCasa();

// ---------- reloj y órbita ----------
// Estas estaciones ya no existen: la órbita se reconstruye con su inclinación real y la altura de cada época (EST.alt).
const T0 = EST.T0, T1 = EST.T1; let raanX = 0, orbit = null, simT = Math.min(T1, Math.max(T0, EST.ini)), speed = 1, dateAt = 0; const sunE = V(0,0,0);
const chk = (l) => { let s = 0; for (const ch of l.slice(0, 68)){ if (ch >= '0' && ch <= '9') s += +ch; else if (ch === '-') s += 1; } return l.slice(0, 68) + (s % 10); };
function altura(t){ const A = EST.alt; if (t <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (t <= A[i][0]){ const k = (t - A[i-1][0])/(A[i][0] - A[i-1][0]); return A[i-1][1] + (A[i][1] - A[i-1][1])*k; } return A[A.length-1][1]; }
function tle(t){
  const d = new Date(t), y = d.getUTCFullYear(), doy = (t - Date.UTC(y, 0, 1))/864e5 + 1, days = (t - T0)/864e5, a = 6378.137 + altura(t), n = 86400/(2*Math.PI)*Math.sqrt(398600.44/a**3), pr = -9.96*Math.pow(6378.137/a, 3.5)*Math.cos(EST.inc*Math.PI/180);
  const raan = (((EST.raan ?? 120) + raanX + days*pr) % 360 + 360) % 360, ep = String(y % 100).padStart(2, '0') + doy.toFixed(8).padStart(12, '0');
  return [chk(`1 16609U 86017A   ${ep}  .00010000  00000-0  10000-3 0  999 `), chk(`2 16609  ${EST.inc.toFixed(4)} ${raan.toFixed(4).padStart(8)} 0005000 120.0000 ${(((t - T0)/864e5*n*360) % 360).toFixed(4).padStart(8)} ${n.toFixed(8).padStart(11)}00001 `)];
}
function setSimT(t){ simT = Math.max(T0, Math.min(T1, t)); orbit = new Orbit(tle(simT)); orbit.at(new Date(simT)); dateAt = simT; station.setDate(simT); }

// adelanta el reloj hasta que haya buena luz (cada vuelta dura ≈ 90 min y casi la mitad es de noche). El plano de la órbita ese día
// no se conoce aquí, así que se elige uno en el que el Sol alumbre el lado que ve la cámara (+z).
function aDia(girar = false){ sunECI(simT, sunE); if (girar) for (let j = 0; j < 12; j++){ orbit.at(new Date(simT)); if (sky.update(orbit, sunE, simT, 'station').sunLocal.z > .35) break; raanX += 30; setSimT(simT); }
  for (let k = 0; k < 95; k++){ sunECI(simT, sunE); orbit.at(new Date(simT)); if (orbit.r.clone().normalize().dot(sunE) > .4) return; if (simT + 60e3 >= T1) return; setSimT(simT + 60e3); } }

// ---------- vista del globo ----------
const globe = new THREE.Group(); sky.scene.add(globe); globe.visible = false; const toG = new THREE.Matrix4().makeBasis(V(1,0,0), V(0,0,-1), V(0,1,0));
const orbitLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color:0xffb547, transparent:true, opacity:.9 })), trackLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color:0x7cc4ff, dashSize:120, gapSize:80 })); globe.add(orbitLine, trackLine);
const mkSprite = (col, s) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'#fff'); gr.addColorStop(.25,col); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0,0,64,64);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(c), transparent:true })); sp.scale.setScalar(s); return sp; };
const dot = mkSprite('#ffb547', 900), gye = mkSprite('#7ee2a8', 500); globe.add(dot, gye);
const mkLbl = (t) => { const d = document.createElement('div'); d.className = 'lbl'; d.textContent = t; d.hidden = true; document.body.append(d); return d; }, lblS = mkLbl(EST.corto || EST.nombre), lblG = mkLbl('Guayaquil');
let drawnAt = 0;
function drawOrbitGlobe(){
  const pts = [], trk = [], P = orbit.periodMin()*60e3, nowG = satellite.gstime(new Date(simT));
  for (let k = -.5; k <= 1.0001; k += 1/240){ if (!orbit.at(new Date(simT + k*P))) continue; pts.push(orbit.r.clone().applyMatrix4(toG));
    trk.push(orbit.r.clone().applyAxisAngle(V(0,0,1), nowG - orbit.gmst).normalize().multiplyScalar(6393).applyMatrix4(toG)); }
  moverLinea(orbitLine.geometry, pts); moverLinea(trackLine.geometry, trk, true); orbit.at(new Date(simT)); drawnAt = simT;
}

// ---------- modos ----------
let mode = 'orbita', view = 'cerca', cine = null, launch = null, pasos = null; const tasks = [], tween = (dur, fn, done) => tasks.push({ t:0, dur, fn, done });
const tabs = [...document.querySelectorAll('.tab')]; tabs.forEach(b => b.onclick = () => setMode(b.dataset.mode));
document.title = EST.nombre + ' · Órbita'; $('t-k').textContent = EST.kick; $('t-h').textContent = EST.nombre;
$('eds').innerHTML = LISTA.map(e => `<a href="?e=${e.n}" data-n="${e.n}" title="${e.nombre}" ${e.n === EST.n ? 'aria-current="true"' : ''}>${e.boton || e.n}</a>`).join('');
$('eds').querySelectorAll('a').forEach(a => a.onclick = (e) => { e.preventDefault(); location.href = '?e=' + a.dataset.n + '#' + mode; });
{ const a = $('eds').querySelector('[aria-current]'); a && ($('eds').scrollLeft = a.offsetLeft - 60); }
function setMode(m){
  if (cine) endCine(); if (pasos) finPasos(); windowMode(false); tasks.length = 0; ambiente(1, 0);
  if (launch){ launch.dispose(); launch = null; $('lnch').hidden = true; }
  if (m === 'dentro' && EST.sinInterior) m = 'orbita';
  mode = m; document.body.dataset.mode = m; tabs.forEach(b => b.setAttribute('aria-selected', String(b.dataset.mode === m)));
  const d = m === 'dentro', gl = m === 'orbita' && view === 'globo'; $('move').hidden = $('cross').hidden = $('where').hidden = !d; $('hud').hidden = m !== 'orbita'; $('pts').innerHTML = ''; spotEls = []; actEls = [];
  ctl.enabled = !d && !gl; gctl.enabled = gl; globe.visible = gl; station.root.visible = !d; intr.root.visible = d; lblS.hidden = lblG.hidden = true; ctl.minDistance = 5;
  if (!d){ if (cam.position.length() < 9 || cam.position.length() > 200) camCasa(); cam.near = .2; cam.fov = innerWidth < innerHeight ? 62 : 50; ctl.target.set(...(EST.centro || [0,0,0])); }
  station.setDate(simT);
  if (m === 'orbita'){ barOrbit(); panelOrbit(); } else if (d) enterInside(); else { barDespegue(); panelDespegue(0); }
  cam.updateProjectionMatrix(); history.replaceState(history.state, '', '?e=' + EST.n + '#' + m);
}

// ---------- 1 · su órbita ----------
const fmtD = (t) => new Date(t).toLocaleDateString('es-EC', { timeZone:'UTC', day:'numeric', month:'short', year:'numeric' });
function barOrbit(){
  $('bar').innerHTML = `<div class="g" style="flex:1;min-width:200px"><small>Fecha</small><input type="range" class="tl" id="dt" min="${T0}" max="${T1}" step="${864e5/4}" value="${simT}" aria-label="Fecha" style="flex:1"><b id="dtL" style="font:600 13px var(--f-data);white-space:nowrap">${fmtD(simT)}</b></div>
    <div class="g"><button class="tb" data-v="cerca" aria-pressed="${view === 'cerca'}">De cerca</button><button class="tb" data-v="globo" aria-pressed="${view === 'globo'}">Toda la Tierra</button></div>
    <div class="g"><small>Tiempo</small>${[[1,'×1'],[60,'×60'],[600,'×600']].map(([s, t]) => `<button class="tb" data-s="${s}" aria-pressed="${speed === s}">${t}</button>`).join('')}</div>`;
  $('dt').oninput = () => { setSimT(+$('dt').value); $('dtL').textContent = fmtD(simT); if (view === 'globo') drawOrbitGlobe(); };
  $('bar').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; setMode('orbita');
    if (view === 'globo'){ gcam.near = 50; gcam.far = 5e5; gcam.fov = 50; gcam.aspect = innerWidth/innerHeight; gcam.updateProjectionMatrix(); gcam.position.copy(orbit.r).normalize().addScaledVector(sunE, .9).applyMatrix4(toG).normalize().multiplyScalar(innerWidth < innerHeight ? 34000 : 24000); gcam.up.set(0,1,0); gctl.target.set(0,0,0); drawOrbitGlobe(); } });
  $('bar').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { speed = +b.dataset.s; $('bar').querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
}
const fuentes = () => `<div class="src">Fuentes:<ul>${EST.fuentes.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}<li>Órbita aproximada: la inclinación es la real y la altura, la típica de cada época; la posición exacta de cada día no se conserva aquí.</li></ul></div>`;
function panelOrbit(){
  $('hd').innerHTML = `<div class="k">${EST.kick}</div><h2>${EST.nombre}</h2><p>${EST.intro}</p>`;
  $('bd').innerHTML = `${EST.momentos.length ? `<h3>Momentos que puedes ver</h3><div class="mom">${EST.momentos.map((m, i) => `<button data-mom="${i}"><span class="ico">${m.ico}</span><b>${m.t}</b><span class="s">${fdate(m.d)}</span><span class="d">${m.x}</span></button>`).join('')}</div>` : ''}
    <div id="live"></div>
    ${EST.trip.length ? `<h3>Quiénes estuvieron</h3><table class="trip">${EST.trip.map(([a, b, c, x]) => `<tr><td><b>${b}</b><small>${a}${x ? ' · ' + x : ''}</small></td><td>${c}</td></tr>`).join('')}</table>` : ''}
    <h3>Datos de la estación</h3><dl class="kv">${EST.stats.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    ${EST.nota ? `<div class="aviso">${EST.nota}</div>` : ''}${fuentes()}`;
  $('bd').querySelectorAll('[data-mom]').forEach(b => b.onclick = () => momento(EST.momentos[+b.dataset.mom])); $('bd').scrollTop = 0; liveOrbit();
}
function momento(m){
  if (m.dentro){ if (m.sim) setSimT(D(m.d)); setMode('dentro'); const a = intr.acts.find(a => a.id === m.dentro); if (a) goTo(a.m, () => runAct(a)); return; }
  if (cine) endCine(); if (mode !== 'orbita' || view === 'globo'){ view = 'cerca'; setMode('orbita'); }
  setSimT(D(m.d)); aDia(true); (ESCENAS[m.esc] || GENERALES[m.esc])(API, m);
  $('hd').innerHTML = `<div class="k">${fdate(m.d)}</div><h2>${m.t}</h2><p>${m.largo || m.x}</p>`; $('bd').innerHTML = fuentes();
  $('bar').innerHTML = `<div class="g"><small>${fdate(m.d)}</small></div><div class="g"><button class="tb" id="cX">Terminar</button><button class="tb" id="cR">Repetir</button></div>`; $('cX').onclick = endCine; $('cR').onclick = () => momento(m);
}
function liveOrbit(){
  const el = $('live'); if (!orbit) return; const g = orbit.geo(), v = orbit.v.length(), lit = !inShadow(orbit.r, sunE);
  if (el) el.innerHTML = `<h3>En este momento de la simulación</h3><dl class="kv"><dt>Fecha (UTC)</dt><dd>${new Date(simT).toLocaleString('es-EC', { timeZone:'UTC', day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}</dd><dt>Está sobre</dt><dd>${Math.abs(g.lat).toFixed(1)}° ${g.lat >= 0 ? 'N' : 'S'}, ${Math.abs(g.lon).toFixed(1)}° ${g.lon >= 0 ? 'E' : 'O'}</dd><dt>Altura</dt><dd>${g.h.toFixed(0)} km</dd><dt>Velocidad</dt><dd>${num(v, 2)} km/s</dd><dt>Una vuelta</dt><dd>${num(orbit.periodMin(), 1)} min</dd><dt>Allá es</dt><dd>${lit ? 'de día' : 'de noche'}</dd></dl>`;
  $('hud').innerHTML = `<b>${fmtD(simT)}</b> · ${speed === 1 ? 'tiempo real' : '×' + speed}<br>${lit ? 'Al sol' : 'En la sombra de la Tierra'} · órbita aproximada`;
  if ($('dtL') && Math.abs(simT - dateAt) > 3600e3){ dateAt = simT; $('dtL').textContent = fmtD(simT); $('dt').value = simT; station.setDate(simT); }
}

// ---------- 2 · por dentro ----------
const look = { yaw:Math.PI/2, pitch:0 }, vel = V(0,0,0), keys = new Set(); let curMod = null, spotEls = [], actEls = [], travel = null, turn = null, winOn = false, luzK = 1;
const casa = () => { const c = intr.center(EST.entrada || MODS[0].id); return EST.entraEn ? c.add(V(...EST.entraEn)) : c; };
function enterInside(){
  cam.near = .05; cam.fov = innerWidth < innerHeight ? 82 : 70; cam.updateProjectionMatrix();
  if (!intr.inside(cam.position)){ cam.position.copy(casa()); look.yaw = EST.miraYaw ?? Math.PI/2; look.pitch = 0; } vel.set(0,0,0); travel = turn = null;
  barInside(); curMod = null; updateWhere(true); $('hud').hidden = true;
}
function barInside(){
  $('bar').innerHTML = `<div class="g"><small>Ir a</small>${MODS.map(m => `<button class="tb" data-go="${m.id}">${m.short || m.name}</button>`).join('')}</div>
    <div class="g"><button class="tb" id="bSnd" aria-pressed="${!!snd}">Sonido</button><small class="hint">Arrastra para mirar · W A S D para flotar</small></div>`;
  $('bar').querySelectorAll('[data-go]').forEach(b => b.onclick = () => goTo(b.dataset.go)); $('bSnd').onclick = () => toggleSound($('bSnd'));
}
function viaje(pts, id, done, mira){ if (pts.length < 2 || pts[0].distanceTo(pts[pts.length-1]) < .05 && pts.length < 3){ done && done(); return; } const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', .2); travel = { curve, t:0, len:Math.max(.3, curve.getLength()), id, done, look:mira }; }
function goTo(id, done){ if (cine) return; windowMode(false); const from = intr.whichModule(cam.position) || MODS[0].id;
  if (from === id){ viaje([cam.position.clone(), intr.center(id)], id, done); return; } const r = intr.route(from, id); if (!r){ done && done(); return; } viaje([cam.position.clone(), ...r.pts.slice(1)], id, done); }
function flyTo(p, mira, done){ viaje([cam.position.clone(), p.clone()], null, done, mira); }
function panelInside(id){
  const m = MOD[id]; if (!m || pasos) return; const sp = intr.spots.filter(s => s.m === id), ac = intr.acts.filter(a => a.m === id);
  $('hd').innerHTML = `<div class="k">${EST.nombre} · ${m.masa || m.ag}</div><h2>${m.name}</h2><p>${m.txt}</p>`;
  $('bd').innerHTML = `${ac.length ? `<h3>Cosas que puedes hacer aquí</h3><ul class="pl">${ac.map(a => `<li><button data-a="${a.id}" aria-current="true"><span class="ico">${a.icon}</span><b>${a.t}</b><span class="s">${a.x}</span><span class="go">${a.go || 'Probar'}</span></button></li>`).join('')}</ul>` : ''}
    <h3>Mira los puntos numerados</h3><ul class="pl">${sp.map(s => `<li><button data-i="${s.i}"><span class="n">${s.i + 1}</span><b>${s.t}</b><span class="d">${s.x}</span></button></li>`).join('')}</ul>
    <div class="aviso">El tamaño de los compartimentos y los equipos que ves son los reales; la decoración, los rótulos y el lugar exacto de cada objeto son una recreación.</div>${fuentes()}`;
  $('bd').querySelectorAll('[data-i]').forEach(b => b.onclick = () => selectSpot(+b.dataset.i)); $('bd').querySelectorAll('[data-a]').forEach(b => b.onclick = () => runAct(intr.acts.find(a => a.id === b.dataset.a)));
}
function runAct(a){ if (pasos || cine) return; if (chico()) setPanel(true, false); a.run(API, a); }
function selectSpot(i){
  setPanel(false, false); const s = intr.spots[i], ir = () => { const d = s.p.clone().sub(cam.position); turn = { yaw:Math.atan2(-d.x, -d.z), pitch:Math.atan2(d.y, Math.hypot(d.x, d.z)), k:0 }; };
  const d = s.p.clone().sub(cam.position); if (s.m !== curMod) goTo(s.m, ir); else if (d.length() > 3.2){ const eje = intr.center(s.m), p = s.p.clone(); p.y = eje.y; p.z = eje.z; const q = p.clone().add(V(cam.position.x < p.x ? -1.3 : 1.3, 0, 0)); intr.inside(q) ? flyTo(q, s.p) : ir(); } else ir();
  $('bd').querySelectorAll('[data-i]').forEach(b => { const on = +b.dataset.i === i; b.setAttribute('aria-current', String(on)); on && b.scrollIntoView({ block:'nearest' }); }); spotEls.forEach(e => e.classList.toggle('on', +e.dataset.i === i));
}
let avisoT = 0; function decir(t, ms = 4200){ const w = $('where'); w.hidden = false; w.innerHTML = t; w.style.opacity = 1; clearTimeout(avisoT); if (ms) avisoT = setTimeout(() => w.style.opacity = 0, ms); }
function updateWhere(force){ const id = intr.whichModule(cam.position); if (id && (id !== curMod || force)){ curMod = id; if (!pasos) decir('Estás en: ' + MOD[id].name, 2600); panelInside(id); buildSpotEls(); } }
function buildSpotEls(){
  $('pts').innerHTML = ''; spotEls = intr.spots.map(s => { const b = document.createElement('button'); b.className = 'pt'; b.textContent = s.i + 1; b.dataset.i = s.i; b.title = s.t; b.setAttribute('aria-label', s.t); b.onclick = () => selectSpot(s.i); $('pts').append(b); return b; });
  actEls = intr.acts.map(a => { const b = document.createElement('button'); b.className = 'pt act'; b.innerHTML = `${a.icon}<span>${a.t}</span>`; b.title = a.t; b.setAttribute('aria-label', a.t); b.onclick = () => runAct(a); b._a = a; $('pts').append(b); return b; });
}
function updateSpots(){ const p = V(0,0,0), off = !!cine || !!pasos;
  const pon = (b, q, ok) => { p.copy(q).project(cam); const vis = ok && !off && p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05; b.hidden = !vis; if (vis) b.style.transform = `translate(${(p.x*.5+.5)*innerWidth}px,${(-p.y*.5+.5)*innerHeight}px)`; };
  for (const b of spotEls){ const s = intr.spots[+b.dataset.i], d = s.p.distanceTo(cam.position); pon(b, s.p, d < 6.5 && (s.m === curMod || d < 2.5)); } for (const b of actEls) pon(b, b._a.p, b._a.p.distanceTo(cam.position) < 7 && b._a.p.distanceTo(cam.position) > .55 && b._a.m === curMod); }
function windowMode(on){ if (winOn === on) return; winOn = on; cam.fov = on ? 38 : innerWidth < innerHeight ? 82 : 70; cam.updateProjectionMatrix(); }
let drag = null;
canvasEl.addEventListener('pointerdown', e => { if (mode !== 'dentro') return; drag = { x:e.clientX, y:e.clientY, id:e.pointerId }; canvasEl.setPointerCapture(e.pointerId); turn = null; });
canvasEl.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const k = e.pointerType === 'touch' ? .006 : .004; look.yaw += (e.clientX - drag.x)*k; look.pitch = Math.max(-1.45, Math.min(1.45, look.pitch + (e.clientY - drag.y)*k)); drag.x = e.clientX; drag.y = e.clientY; });
for (const ev of ['pointerup', 'pointercancel']) canvasEl.addEventListener(ev, () => drag = null);
const fwd = () => V(-Math.sin(look.yaw)*Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(look.yaw)*Math.cos(look.pitch));
canvasEl.addEventListener('wheel', e => { if (mode !== 'dentro') return; e.preventDefault(); vel.addScaledVector(fwd(), -Math.sign(e.deltaY)*.9); }, { passive:false });
addEventListener('keydown', e => { if (mode === 'dentro'){ keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); } }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
$('move').querySelectorAll('button').forEach(b => { const k = 'btn-' + b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); keys.add(k); b.setPointerCapture(e.pointerId); }); for (const ev of ['pointerup','pointercancel','pointerleave']) b.addEventListener(ev, () => keys.delete(k)); });
const angDif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
function stepInside(dt){
  if (travel){ travel.t = Math.min(1, travel.t + dt*1.6/travel.len); const p = travel.curve.getPointAt(travel.t), d = travel.curve.getPointAt(Math.min(1, travel.t + .04)).sub(p); cam.position.copy(p);
    if (d.length() > 1e-3 && !travel.look){ look.yaw += angDif(Math.atan2(-d.x, -d.z), look.yaw)*Math.min(1, dt*4); look.pitch += (Math.atan2(d.y, Math.hypot(d.x, d.z))*.6 - look.pitch)*Math.min(1, dt*4); }
    if (travel.look){ const q = travel.look.clone().sub(p); look.yaw += angDif(Math.atan2(-q.x, -q.z), look.yaw)*Math.min(1, dt*3.5); look.pitch += (Math.atan2(q.y, Math.hypot(q.x, q.z)) - look.pitch)*Math.min(1, dt*3.5); }
    if (travel.t >= 1){ const tr = travel; travel = null; if (tr.look){ const q = tr.look.clone().sub(cam.position); turn = { yaw:Math.atan2(-q.x, -q.z), pitch:Math.atan2(q.y, Math.hypot(q.x, q.z)), k:0 }; } tr.done && tr.done(); }
  } else { const f = fwd(), rt = V(Math.cos(look.yaw), 0, -Math.sin(look.yaw)), up = V(0,1,0), acc = V(0,0,0), k = (...a) => a.some(x => keys.has(x));
    if (k('KeyW','ArrowUp','btn-fwd')) acc.add(f); if (k('KeyS','ArrowDown','btn-back')) acc.sub(f); if (k('KeyD','ArrowRight','btn-right')) acc.add(rt); if (k('KeyA','ArrowLeft','btn-left')) acc.sub(rt); if (k('KeyE','Space','btn-up')) acc.add(up); if (k('KeyQ','ShiftLeft','btn-down')) acc.sub(up);
    if (acc.lengthSq()) windowMode(false); vel.addScaledVector(acc, dt*3.2).multiplyScalar(Math.pow(.18, dt)); if (vel.length() > 1.6) vel.setLength(1.6);
    const st = vel.clone().multiplyScalar(dt), np = cam.position.clone().add(st); if (intr.inside(np)) cam.position.copy(np); else for (const ax of ['x','y','z']){ const t = cam.position.clone(); t[ax] += st[ax]; if (intr.inside(t)) cam.position.copy(t); else vel[ax] *= -.2; } }
  if (turn){ turn.k += dt*2.5; const k = Math.min(1, dt*4); look.yaw += angDif(turn.yaw, look.yaw)*k; look.pitch += (turn.pitch - look.pitch)*k; if (turn.k > 2) turn = null; }
  cam.quaternion.setFromEuler(new THREE.Euler(look.pitch + Math.sin(performance.now()*.0007)*.004, look.yaw, 0, 'YXZ')); head.position.copy(cam.position); linterna.position.copy(cam.position).add(V(.12, -.1, 0).applyQuaternion(cam.quaternion)); linterna.target.position.copy(cam.position).addScaledVector(fwd(), 4);
  const cs = intr.luces || (intr.luces = MODS.flatMap(m => { const c = intr.center(m.id), n = Math.max(1, Math.round(m.L/3.4)); return Array.from({ length:n }, (_, i) => c.clone().add(V((i - (n - 1)/2)*3.2, .55, 0))); })), near = cs.slice().sort((a, b) => a.distanceTo(cam.position) - b.distanceTo(cam.position)); modLights.forEach((l, i) => near[i] ? l.position.copy(near[i]) : l.intensity = 0);
  updateWhere(); updateSpots();
}
// luz de la cabina (0 = a oscuras, 1 = normal) y escarcha (0–1)
function ambiente(k, frio = 0, luz = k < .5 ? 26 : 0){ luzK = k; const helado = new THREE.Color(0xcfdceb);
  mats.forEach(m => { const u = m.userData; if (u.e0 !== undefined) m.emissiveIntensity = u.e0*k; if (u.v0 !== undefined) m.envMapIntensity = .45*(.06 + .94*k); if (u.c0) m.color.copy(u.c0).lerp(helado, frio*.45); });
  innAmb.intensity = .32*(.05 + .95*k); head.intensity = 1.6*k; modLights.forEach(l => l.intensity = 3.2*k); linterna.intensity = luz; $('frio').style.opacity = frio; $('tinte').style.opacity = $('mascara').style.opacity = 0; }

// ---------- sonido: ventiladores (ruido rosa filtrado) y un zumbido grave ----------
let snd = null, sndK = 1;
function toggleSound(btn){ if (snd){ snd.ctx.close(); snd = null; btn.setAttribute('aria-pressed', 'false'); return; }
  const ctx = new AudioContext(), n = ctx.sampleRate*2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++){ const w = Math.random()*2 - 1; a = .997*a + w*.029; b = .985*b + w*.032; c = .95*c + w*.048; d[i] = (a + b + c)*.35; }
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const g = ctx.createGain(); s.connect(lp).connect(g).connect(ctx.destination); s.start();
  const o = ctx.createOscillator(); o.frequency.value = 118; const og = ctx.createGain(); o.connect(og).connect(ctx.destination); o.start(); snd = { ctx, g, og }; sonido(sndK); btn.setAttribute('aria-pressed', 'true'); }
function sonido(k){ sndK = k; if (snd){ snd.g.gain.value = .35*k; snd.og.gain.value = .012*k; } }

// ---------- simulaciones por pasos (dentro) ----------
// def: { k, t, p, pasos:[{ t, x, run(api, next) }], fin(api) }
function iniciaPasos(def){ pasos = { def, i:0, ocupado:false }; dibujaPasos(); }
function finPasos(){ const p = pasos; pasos = null; if (!p) return; tasks.length = 0; $('where').style.opacity = 0; ambiente(1, 0); sonido(1); p.def.fin && p.def.fin(API); if (mode === 'dentro'){ $('hud').hidden = true; barInside(); curMod = null; updateWhere(true); } }
const prog = (k) => { const i = document.querySelector('#pgr i'); if (i) i.style.width = (k*100).toFixed(0) + '%'; };
function dibujaPasos(){ const { def, i, ocupado } = pasos, s = def.pasos[i];
  $('hd').innerHTML = `<div class="k">${def.k}</div><h2>${def.t}</h2><p>${def.p}</p>`;
  $('bd').innerHTML = `<ol class="steps">${def.pasos.map((q, n) => `<li class="${n < i ? 'done' : n === i ? 'now' : ''}"><b>${q.t}</b><div class="x">${q.x}${n === i ? '<div class="prog" id="pgr"><i></i></div>' : ''}</div></li>`).join('')}</ol>${def.nota ? `<div class="aviso">${def.nota}</div>` : ''}${fuentes()}`;
  $('bd').querySelector('li.now')?.scrollIntoView({ block:'nearest' });
  $('bar').innerHTML = `<div class="g"><button class="tb pri" id="pGo" ${ocupado ? 'disabled' : ''}>${s ? (ocupado ? s.t + '…' : 'Paso ' + (i + 1) + ': ' + s.t) : 'Terminar'}</button><button class="tb" id="pX">Salir</button></div>`;
  $('pGo').onclick = pasoSig; $('pX').onclick = finPasos; }
function pasoSig(){ if (!pasos || pasos.ocupado) return; const yo = pasos, s = yo.def.pasos[yo.i]; if (!s){ finPasos(); return; } yo.ocupado = true; dibujaPasos(); if (chico()) decir(`<b>${s.t}</b><small>${s.x}</small>`, 0);
  s.run(API, () => { if (pasos !== yo) return; yo.ocupado = false; yo.i++; dibujaPasos(); }); }

// ---------- escenas por fuera ----------
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,225,180,.75)'); gr.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = gr; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();
const glow = (col, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:glowTex, color:col, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending })); sp.scale.setScalar(s); return sp; };
function chispas(n, col, size, add = true){ const pos = new Float32Array(n*3).fill(-9999), v = new Float32Array(n*3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ map:glowTex, color:col, size, transparent:true, depthWrite:false, blending:add ? THREE.AdditiveBlending : THREE.NormalBlending })); o.frustumCulled = false; let i = 0;
  return { o, emite(p, w){ pos.set([p.x, p.y, p.z], i*3); v.set([w.x, w.y, w.z], i*3); i = (i + 1) % n; }, paso(dt){ for (let k = 0; k < n*3; k++) pos[k] += v[k]*dt; g.attributes.position.needsUpdate = true; } }; }
const caja = (o) => new THREE.Box3().setFromObject(o), ruido = () => Math.random() - .5;
function guarda(){ const keep = []; station.parts.forEach(o => keep.push([o, o.position.clone(), o.quaternion.clone(), o.visible, o.scale.clone()])); const p = station.root.position.clone(), q = station.root.quaternion.clone(); return () => { keep.forEach(([o, p, q, v, s]) => { o.position.copy(p); o.quaternion.copy(q); o.visible = v; o.scale.copy(s); }); station.root.position.copy(p); station.root.quaternion.copy(q); }; }
function beginCine(o){ [...spotEls, ...actEls].forEach(b => b.hidden = true); travel = null; const restore = o.restore || guarda(); station.root.visible = true; intr.root.visible = false; const g = o.g || new THREE.Group(); ext.add(g); cine = { t:0, ...o, g, restore }; $('where').hidden = false; $('hud').hidden = true; ctl.enabled = !!o.libre; if (chico()) setPanel(true, false); }
function endCine(){ const c = cine; if (!c) return; cine = null; ext.remove(c.g); c.restore(); station.setDate(simT); $('where').style.opacity = 0; $('where').hidden = mode !== 'dentro'; ctl.enabled = true; $('hud').hidden = mode !== 'orbita'; if (mode === 'orbita'){ panelOrbit(); barOrbit(); } }
const camara = (fov = 45) => { const c = new THREE.PerspectiveCamera(innerWidth < innerHeight ? fov*1.35 : fov, innerWidth/innerHeight, .1, 4000); return c; };
const suave = (u) => u < .5 ? 4*u*u*u : 1 - Math.pow(-2*u + 2, 3)/2;
const GENERALES = {
  // una nave llega y se acopla: m.nave = id de la pieza, m.textos = [[segundo, texto]]
  acople(A, m){ station.setDate(D(m.d) + 2*864e5); const o = station.parts.get(m.nave), restore = guarda(), p1 = o.position.clone(), out = V(1,0,0).applyQuaternion(o.quaternion), p0 = p1.clone().addScaledVector(out, 46).add(V(0, m.falla ? 6 : 10, 9)); o.visible = true; o.position.copy(p0);
    const c = camara(42), mira = p1.clone().addScaledVector(out, 7); c.position.copy(mira).add(V(out.x*TAM*.3, TAM*.5, TAM*2)); const T = m.dur || 15, h = chispas(120, 0xdfe9ff, .3), g = new THREE.Group(); g.add(h.o);
    A.beginCine({ g, cam:c, restore, step(dt, t){ const u = Math.min(1, t/(m.falla ? T*.78 : T)), k = 1 - Math.pow(1 - u, 2.4); o.position.copy(p0).lerp(p1, k); if (m.falla){ const e = t - T; if (t > T*.78 && e < 0) o.position.addScaledVector(out, .12*Math.abs(Math.sin(t*5))); if (e > 0) o.position.addScaledVector(out, e*e*.35); }
        if ((u < 1 || m.falla && t > T) && Math.random() < .25){ const q = o.position.clone().addScaledVector(out, 6); h.emite(q, out.clone().multiplyScalar(4).add(V(ruido()*2, ruido()*2, ruido()*2))); } h.paso(dt);
        c.position.lerp(mira.clone().add(V(0, TAM*.36, TAM*1.5)), dt*.1); c.lookAt(mira); texto(m.textos, t); return t < (m.fin || T + 7); } }); },
  // reentrada: se arrancan las alas, luego se rompe el casco
  caida(A, m){ station.setDate(D(m.d) - 864e5); const restore = guarda(), g = new THREE.Group(), ram = V(-1, -.25, .1).normalize(), parts = [], box = new THREE.Box3(); station.parts.forEach(o => { if (o.visible) box.expandByObject(o); }); const ctr = box.getCenter(V(0,0,0));
    station.parts.forEach((o, id) => { if (!o.visible) return; const c = caja(o).getCenter(V(0,0,0)), wing = id.startsWith('iro'), gl = glow(0xff8a3a, wing ? 3 : 7); gl.material.opacity = 0; g.add(gl); parts.push({ o, gl, wing, t0:wing ? 5 + Math.random()*4 : 13, v:c.clone().sub(ctr).multiplyScalar(wing ? .5 : .15).add(V(ruido(), ruido(), ruido())).addScaledVector(ram, -(wing ? 6 : 1.5)), w:V(ruido(), ruido(), ruido()).multiplyScalar(wing ? 2.4 : .5) }); });
    const bow = glow(0xffa860, 14), bl = new THREE.PointLight(0xff8a3a, 0, 160, 1.2), ch = chispas(420, 0xffb070, 1.0); bow.material.opacity = 0; g.add(bow, bl, ch.o); const c = camara(44); c.position.set(TAM*.9, TAM*.7, TAM*2.1);
    A.beginCine({ g, cam:c, restore, step(dt, t){ const heat = Math.min(1, Math.max(0, (t - 1.5)/6)); bow.position.copy(ctr).addScaledVector(ram, TAM*.55); bow.material.opacity = heat*.75; bow.scale.setScalar(12 + 10*heat); bl.position.copy(bow.position); bl.intensity = heat*420;
        for (const p of parts){ const e = t - p.t0, q = caja(p.o).getCenter(V(0,0,0)); p.gl.position.copy(q).addScaledVector(ram, 1.2); p.gl.material.opacity = heat*(p.wing ? .3 : .55); if (e > 0){ p.o.position.addScaledVector(p.v, dt*(1 + e*.25)); p.o.rotation.x += p.w.x*dt; p.o.rotation.y += p.w.y*dt; p.o.rotation.z += p.w.z*dt; if (e > 7 && p.wing) p.o.visible = p.gl.visible = false; }
          if (heat > .2 && Math.random() < .8) ch.emite(q.add(V(ruido()*3, ruido()*3, ruido()*3)), V(-ram.x*(12 + Math.random()*10), -ram.y*14 + ruido()*3, ruido()*4)); } ch.paso(dt);
        c.position.lerp(V(TAM*1.6, TAM*.9, TAM*2.7), dt*.07); c.lookAt(ctr.clone().addScaledVector(ram, -4)); texto(m.textos, t); return t < 25; } }); }
};
function texto(L, t){ let s = ''; for (const [a, x] of L || []) if (t >= a) s = x; if (s && $('where').textContent !== s) $('where').textContent = s; $('where').style.opacity = s ? 1 : 0; }

// ---------- 3 · despegue ----------
let vuelo = 0;
function barDespegue(){ $('bar').innerHTML = `<div class="g"><small>Vuelo</small>${FLIGHTS.map((f, i) => `<button class="tb" data-f="${i}" aria-pressed="${i === vuelo}">${f.id}</button>`).join('')}</div><div class="g"><button class="tb pri" id="bL">Despegar</button></div>`;
  $('bar').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { panelDespegue(+b.dataset.f); barDespegue(); }); $('bL').onclick = () => despega(FLIGHTS[vuelo]); }
function panelDespegue(i){ vuelo = i; const f = FLIGHTS[i], v = VEH[f.veh]; station.setDate(D(f.d) + 3*864e5);
  $('hd').innerHTML = `<div class="k">Vuelo ${i + 1} de ${FLIGHTS.length}</div><div class="date">${fdate(f.d)}</div><h2>${f.t}</h2><p>${f.x}</p>`;
  $('bd').innerHTML = `<dl class="kv"><dt>Cohete</dt><dd>${v.name}</dd><dt>Alto</dt><dd>${v.alto}</dd><dt>Desde</dt><dd>${SITES[f.site]}</dd></dl><button class="tb pri" id="bL2" style="width:100%;margin:6px 0 10px">Ver el despegue desde la plataforma</button>${fuentes()}`; $('bL2').onclick = () => despega(f); }
function despega(f){
  if (launch) launch.dispose(); panelDespegue(FLIGHTS.indexOf(f)); const sola = f.add.includes('base') || f.add.includes('tianhe'), km = '≈ ' + Math.round(altura(D(f.d))) + ' km';
  launch = new Launch({ renderer, station, ext, cam, ctl, draw:drawStation, onOrbit(){ } }, f, VEH[f.veh], SITES[f.site], (s) => { $('l-t').textContent = sola && s.t === 'Acercamiento' ? 'En órbita' : s.t; $('l-ev').textContent = s.ev.replace('Rumbo a la estación…', 'Ya está en órbita').replace(/Acoplamiento automático.*/, f.llega || 'La nave se acerca y se acopla').replace(/ · ya es parte de la estación/, ''); $('l-h').textContent = s.h.startsWith('≈') ? km : s.h; $('l-v').textContent = sola && s.v.includes('relativos') ? '27 900 km/h' : s.v; });
  ajustaCohete(launch, f); $('lnch').hidden = false; ctl.enabled = false; if (chico()) setPanel(true, false);
  $('bar').innerHTML = `<div class="g"><small>Velocidad</small>${[1,5,20].map(s => `<button class="tb" data-ls="${s}" aria-pressed="${s === 5}">×${s}</button>`).join('')}</div><div class="g"><button class="tb" id="lCam">Cambiar cámara</button><button class="tb" id="lSkip">Ir a la órbita</button><button class="tb" id="lEnd">Salir</button></div>`;
  $('bar').querySelectorAll('[data-ls]').forEach(b => b.onclick = () => { launch.speed = +b.dataset.ls; $('bar').querySelectorAll('[data-ls]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
  $('lCam').onclick = () => launch.nextCam(); $('lSkip').onclick = () => launch.skip(); $('lEnd').onclick = () => setMode('despegue'); const v = VEH[f.veh];
  $('bd').innerHTML = `<h3>Cronología del ascenso</h3><ul class="pl">${v.ev.map(([t, e]) => `<li><button><span class="n">${Math.floor(t/60)}:${String(t % 60).padStart(2, '0')}</span><b>${e}</b></button></li>`).join('')}</ul><div class="aviso">Tiempos aproximados de cada etapa para este cohete. La llegada se resume en unos segundos: en la realidad tardó de horas a días.</div>`;
}

// ---------- API para las escenas y los experimentos ----------
const API = { THREE, V, EST, station, intr, inn, ext, cam, look, tween, goTo, flyTo, decir, ambiente, sonido, prog, iniciaPasos, finPasos, glow, chispas, caja, guarda, beginCine, endCine, camara, suave, texto, ruido, TAM, GENERALES, setMode, tinte:(k) => $('tinte').style.opacity = k, mascara:(k) => $('mascara').style.opacity = k, zoom:windowMode, aDia, frio:(k) => $('frio').style.opacity = k, hud:(h) => { $('hud').hidden = !h; if (h) $('hud').innerHTML = h; }, get mode(){ return mode; } };

// ---------- bucle ----------
function resize(){ renderer.setSize(innerWidth, innerHeight); for (const c of [cam, gcam, cine && cine.cam]) if (c){ c.aspect = innerWidth/innerHeight; c.updateProjectionMatrix(); } } addEventListener('resize', resize);
const corre = (c) => { const o = !chico() && !document.body.classList.contains('min') ? 200 : 0; if (c._o !== o || c._w !== innerWidth || c._h !== innerHeight){ c._o = o; c._w = innerWidth; c._h = innerHeight; o ? c.setViewOffset(innerWidth, innerHeight, o, 0, innerWidth, innerHeight) : c.clearViewOffset(); } };
let lastLit = true, frames = 0, tPrev = performance.now();
function drawStation(scn = ext, c = cam){
  corre(c); corre(gcam); const s = sky.update(orbit, sunE, simT, 'station'); lastLit = s.lit; sun.position.copy(s.sunLocal).multiplyScalar(80); sun.intensity = s.lit ? 3.4 : 0; earthShine.intensity = .55*Math.max(0, Math.min(1, s.sunLocal.y + .25)) + .03 + (s.lit ? 0 : .1); station.track(s.sunLocal);
  gcam.quaternion.copy(c.quaternion); gcam.position.copy(c.position).multiplyScalar(.001); gcam.fov = c.fov; gcam.aspect = c.aspect; gcam.near = .02; gcam.far = 4e5; gcam.updateProjectionMatrix();
  renderer.setClearColor(0x000000); renderer.clear(); renderer.render(sky.scene, gcam); renderer.clearDepth(); renderer.toneMappingExposure = scn === inn ? .78 : 1; renderer.render(scn, c); renderer.toneMappingExposure = 1;
}
function loop(now){
  requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.05, (now - tPrev)/1000)); tPrev = now; if (!cine && !launch) simT = Math.min(T1, simT + dt*1000*(mode === 'orbita' ? speed : 1));
  if (launch){ corre(launch.cam); corre(launch.sky.cam); launch.step(dt); if (launch.phase === 'orb'){ ctl.update(); orbit.at(new Date(simT)); sunECI(simT, sunE); } launch.render(); return; }
  orbit.at(new Date(simT)); sunECI(simT, sunE);
  if (mode === 'orbita' && view === 'globo' && !cine){ corre(gcam); sky.update(orbit, sunE, simT, 'globe'); dot.position.copy(orbit.r).applyMatrix4(toG); const la = -2.19*Math.PI/180, lo = -79.89*Math.PI/180; gye.position.copy(V(Math.cos(la)*Math.cos(lo), Math.cos(la)*Math.sin(lo), Math.sin(la)).multiplyScalar(6398).applyAxisAngle(V(0,0,1), orbit.gmst)).applyMatrix4(toG);
    if (Math.abs(simT - drawnAt) > 60e3) drawOrbitGlobe(); gctl.update(); renderer.setClearColor(0x000000); renderer.clear(); renderer.render(sky.scene, gcam);
    for (const [el, p] of [[lblS, dot.position], [lblG, gye.position]]){ const q = p.clone().project(gcam); el.hidden = q.z > 1 || p.clone().normalize().dot(gcam.position.clone().sub(p)) < 0; el.style.left = (q.x*.5+.5)*innerWidth + 'px'; el.style.top = (-q.y*.5+.5)*innerHeight + 'px'; }
    if (frames++ % 15 === 0) liveOrbit(); return; }
  for (let i = tasks.length - 1; i >= 0; i--){ const t = tasks[i]; if (!t) continue; t.t += dt; t.fn(Math.min(1, t.t/t.dur)); if (t.t >= t.dur){ tasks.splice(tasks.indexOf(t), 1); t.done && t.done(); } }
  if (cine){ cine.t += dt; if (!cine.step(dt, cine.t)) endCine(); else { if (cine.libre) ctl.update(); drawStation(ext, cine.cam || cam); return; } }
  if (mode === 'dentro'){ stepInside(dt); intr.update(now/1000, dt); } else ctl.update(); drawStation(mode === 'dentro' ? inn : ext); if (frames++ % 15 === 0 && mode === 'orbita') liveOrbit();
}
function setPanel(min, save = true){ document.body.classList.toggle('min', min); $('sideT').textContent = min ? '▴ Ver info' : '▾ Ocultar'; $('sideT').setAttribute('aria-expanded', String(!min)); if (save) try { localStorage.setItem('est-panel-min', min ? '1' : '0'); } catch {} }
$('sideT').onclick = () => setPanel(!document.body.classList.contains('min')); { let g = null; try { g = localStorage.getItem('est-panel-min'); } catch {} setPanel(g === null ? chico() : g === '1', false); }
new ResizeObserver(() => document.body.style.setProperty('--sideH', $('side').offsetHeight + 'px')).observe($('side'));
{ const tp = document.querySelector('.top'); new ResizeObserver(() => document.body.style.setProperty('--topH', tp.offsetHeight + 'px')).observe(tp); }
if (EST.sinInterior) tabs.find(b => b.dataset.mode === 'dentro').hidden = true;
setSimT(simT); aDia(true); { const h = location.hash.slice(1).replace(/^(saliut|tiangong)\d-?/, ''), mo = EST.momentos.find(m => m.ancla === h); setMode(['orbita','dentro','despegue'].includes(h) ? h : 'orbita'); if (mo) momento(mo); }
addEventListener('hashchange', () => { if (/^#(saliut|tiangong)\d/.test(location.hash)) location.reload(); });
$('ldg').style.opacity = 0; setTimeout(() => $('ldg').hidden = true, 700); requestAnimationFrame(loop);
window.__est = { API, EST, setMode, momento, runAct, pasoSig, goTo, selectSpot, despega, FLIGHTS, setSimT, cam, ctl, look, tasks, intr, station, get launch(){ return launch; }, get pasos(){ return pasos; }, get cine(){ return cine; }, avanza(){ if (travel) travel.t = .999; for (const t of tasks) t.t = Math.max(t.t, t.dur - .01); } };
