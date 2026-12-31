// El sistema solar a escala sobre el mapa de Guayaquil. 1 unidad = 1 m. El Sol es una pelota en el Malecón (o donde lo pongas);
// cada planeta va a su distancia real al Sol de hoy, en la dirección que tiene hoy (longitud en la eclíptica, de Astronomy Engine).
// Mapa: fotos satelitales Esri World Imagery, las mismas de los puertos espaciales del sitio.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, chips, alElegir, chico } from '../../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, D = PI/180, KM_SOL = 1392700;
const F = [['NASA · Datos de los planetas (Planetary Fact Sheet)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/'], ['Astronomy Engine · dónde está cada planeta hoy', 'https://github.com/cosinekitty/astronomy'], ['Esri · World Imagery (fotos del mapa)', 'https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9']];
// diámetro (km) y distancia media al Sol (millones de km), de la tabla de la NASA
const PL = [['Mercurio', AE.Body.Mercury, 4879, 57.9, 0xb5aea4], ['Venus', AE.Body.Venus, 12104, 108.2, 0xe8cf9a], ['Tierra', AE.Body.Earth, 12756, 149.6, 0x6fa8ff], ['Marte', AE.Body.Mars, 6792, 228.0, 0xd2734a],
  ['Júpiter', AE.Body.Jupiter, 142984, 778.5, 0xd9b48a], ['Saturno', AE.Body.Saturn, 120536, 1432.0, 0xe6d3a3], ['Urano', AE.Body.Uranus, 51118, 2867.0, 0x9fe3ea], ['Neptuno', AE.Body.Neptune, 49528, 4515.0, 0x5b7fe0]];
const ESC = { futbol:['una pelota de fútbol', .22], playa:['una pelota de playa grande', 1.4], casa:['una casa de tres pisos', 10] };
let esc = 'futbol', centro = [-2.1945, -79.8790];   // punto de partida aproximado: el Malecón 2000
const k = () => ESC[esc][1]/(KM_SOL*1000);   // metros del modelo por metro real
const mTxt = (m) => m < .01 ? `${num(m*1000, 1)} mm` : m < 1 ? `${num(m*100, 1)} cm` : m < 1000 ? `${num(m)} m` : m < 1e5 ? `${num(m/1000, 1)} km` : `${num(m/1000)} km`;
const camina = (m) => { const min = m/1000/5*60; return min < 1 ? 'unos pasos' : min < 60 ? `${num(min)} min a pie` : `${num(min/60, 1)} h a pie`; };

/* ---------- mapa: teselas satelitales pintadas en una textura grande ---------- */
const S1 = escena({ sol:[.2, 1, .3], luz:2.4, cielo:1.2, astros:0, fondo:0x0b1220 });
const lado = 2048, cv = document.createElement('canvas'); cv.width = cv.height = lado; const cx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const piso = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI/2), new THREE.MeshBasicMaterial({ map:tex }), S1, 0, 0, 0); piso.receiveShadow = false;
const lon2tx = (lon, z) => (lon + 180)/360*2**z, lat2ty = (lat, z) => (1 - Math.log(Math.tan(lat*D) + 1/Math.cos(lat*D))/PI)/2*2**z, tx2lon = (x, z) => x/2**z*360 - 180, ty2lat = (y, z) => Math.atan(Math.sinh(PI - 2*PI*y/2**z))/D;
const mLat = 110574, mLon = () => 111320*Math.cos(centro[0]*D);   // metros por grado
let R = 1000, sinFotos = 0, pide = 0;
function pintaMapa(){ const yo = ++pide; R = Math.max(400, PL[7][3]*1e9*k()*1.2); piso.scale.set(2*R, 1, 2*R);
  cx.fillStyle = '#1b2433'; cx.fillRect(0, 0, lado, lado); cx.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i <= 16; i++){ cx.beginPath(); cx.moveTo(i*lado/16, 0); cx.lineTo(i*lado/16, lado); cx.moveTo(0, i*lado/16); cx.lineTo(lado, i*lado/16); cx.stroke(); } tex.needsUpdate = true;
  const dLat = R/mLat, dLon = R/mLon(), la0 = centro[0] + dLat, la1 = centro[0] - dLat, lo0 = centro[1] - dLon, lo1 = centro[1] + dLon;
  let z = 18; while (z > 3 && (lon2tx(lo1, z) - lon2tx(lo0, z)) > 7) z--;
  const x0 = Math.floor(lon2tx(lo0, z)), x1 = Math.floor(lon2tx(lo1, z)), y0 = Math.floor(lat2ty(la0, z)), y1 = Math.floor(lat2ty(la1, z));
  const aPix = (lat, lon) => [(lon - lo0)/(lo1 - lo0)*lado, (la0 - lat)/(la0 - la1)*lado]; sinFotos = 0;
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++){ const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { if (yo !== pide) return; const [a, b] = aPix(ty2lat(y, z), tx2lon(x, z)), [c, d] = aPix(ty2lat(y + 1, z), tx2lon(x + 1, z)); cx.drawImage(im, a, b, c - a, d - b); tex.needsUpdate = true; };
    im.onerror = () => { sinFotos++; }; im.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`; } }

/* ---------- el Sol, las órbitas y los planetas ---------- */
const solM = mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshBasicMaterial({ color:0xffd36a }), S1, 0, 0, 0);
const halo = mesh(new THREE.RingGeometry(.9, 1, 64).rotateX(-PI/2), new THREE.MeshBasicMaterial({ color:0xffd36a, transparent:true, opacity:.9 }), S1, 0, .3, 0);
const orbs = PL.map(p => { const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length:256 }, (_, i) => V(Math.cos(i/256*2*PI), 0, Math.sin(i/256*2*PI)))), new THREE.LineBasicMaterial({ color:p[4], transparent:true, opacity:.75 })); l.position.y = .4; S1.add(l); return l; });
const marcas = PL.map(p => { const g = new THREE.Group(); S1.add(g); mesh(new THREE.CylinderGeometry(1, 1, .5, 24), new THREE.MeshBasicMaterial({ color:p[4] }), g, 0, .5, 0); return g; });
function pon(){ const s = k(), ahora = AE.MakeTime(new Date()), mk = Math.max(3, R/90);
  solM.scale.setScalar(Math.max(ESC[esc][1]/2, mk*.8)); halo.scale.setScalar(Math.max(ESC[esc][1]/2, mk*.8)*1.6);
  PL.forEach((p, i) => { const r = p[3]*1e9*s, lon = AE.EclipticLongitude(p[1], ahora)*D; orbs[i].scale.set(r, 1, r); marcas[i].position.set(Math.cos(lon)*r, 0, -Math.sin(lon)*r); marcas[i].scale.set(mk*.55, 1, mk*.55); }); }
const lista = () => { const s = k(); $('ls').innerHTML = `<div class="kv">${PL.map(p => `<b>${p[0]}</b><span>a ${mTxt(p[3]*1e9*s)} · ${camina(p[3]*1e9*s)}</span>`).join('')}<b>Voyager 1 (nov 2026)</b><span>a ${mTxt(25.9e12*s)}</span><b>La estrella más cercana</b><span>a ${mTxt(4.02e16*s)}</span></div>`; };
const t1 = { S:S1, k:'El mapa', v:{ p:[0, 1500, 900], t:[0, 0, 0], near:1, far:2e6, min:20, max:5e5, k:1.5 },
  html:`<h3>El Sol en el Malecón</h3><p>Imagina que el Sol es <b id="ob1">una pelota de fútbol</b> en el Malecón. ¿Dónde quedaría cada planeta?</p><p>Cada círculo es la órbita de un planeta, a escala. El punto de color es donde está ese planeta <b>hoy</b>.</p><p><b>Toca el mapa</b> para poner el Sol donde quieras: tu casa, tu escuela.</p><div id="ls"></div><p id="nf" hidden><small>No cargaron las fotos del mapa: se ve una cuadrícula. Las distancias siguen siendo las mismas.</small></p>${nota('las distancias y los tamaños, a escala, y dónde está cada planeta hoy. Las órbitas son círculos con la distancia media; de verdad son elipses. El punto de partida en el Malecón es aproximado. Los planetas se dibujan como discos grandes para que se vean: los de verdad serían mucho más chicos (mira «Los tamaños»).')}${mas(['../estaciones/', 'El Sol encima de Guayaquil'], ['../../../viaje/', 'El gran viaje'])}${fuentes(F)}`,
  mandos:chips('es', [['futbol', 'Sol de 22 cm'], ['playa', 'Sol de 1,4 m'], ['casa', 'Sol de 10 m']], 'futbol') + `<button class="chip" id="mal" style="margin-left:6px">Volver al Malecón</button>`,
  liga(){ alElegir('es', e => { esc = e; $('ob1').textContent = ESC[e][0]; pintaMapa(); pon(); lista(); window.__P.mira({ p:[0, R*1.3, R*.8], t:[0, 0, 0], near:1, far:2e6, min:5, max:5e5, k:1.5 }); }); $('mal').onclick = () => { centro = [-2.1945, -79.8790]; pintaMapa(); pon(); };
    const cvs = $('cv'), ray = new THREE.Raycaster(), p2 = new THREE.Vector2(); let baja = null; cvs.addEventListener('pointerdown', e => baja = [e.clientX, e.clientY]); cvs.addEventListener('pointerup', e => { if (!baja || Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 8 || window.__P.act !== 'mapa') return; p2.set(e.clientX/innerWidth*2 - 1, 1 - e.clientY/innerHeight*2); ray.setFromCamera(p2, window.__P.cam); const h = ray.intersectObject(piso)[0]; if (!h) return; centro = [centro[0] - h.point.z/mLat, centro[1] + h.point.x/mLon()]; /* en el mapa, el norte es −z */ pintaMapa(); pon(); });
    pintaMapa(); pon(); lista(); },
  paso(dt, s, a){ $('nf').hidden = sinFotos === 0; a.msg(`Sol = ${ESC[esc][0]}`, `Neptuno queda a ${mTxt(PL[7][3]*1e9*k())}: ${camina(PL[7][3]*1e9*k())}.`); },
  etq:PL.map((p, i) => [p[0], '', () => marcas[i].position.clone().add(V(0, 2, 0)), null, 0]) };

/* ---------- 2 · los tamaños: el Sol y los planetas lado a lado, a la escala elegida ---------- */
const S2 = escena({ sol:[.5, .8, .6], luz:3, cielo:.6, astros:0, fondo:0x0d1320 });
const bolas = [mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.MeshStandardMaterial({ color:0xffd36a, emissive:0xffa030, emissiveIntensity:.6 }), S2, 0, 0, 0), ...PL.map(p => mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color:p[4], roughness:.7 }), S2, 0, 0, 0))];
const t2 = { S:S2, k:'Los tamaños', v:{ p:[0, .25, 1.4], t:[0, .11, 0], near:.001, far:100, min:.05, max:20, k:1.5 },
  html:`<h3>¿Y qué tan grandes?</h3><p>Con el Sol del tamaño de <b id="ob2">una pelota de fútbol</b>, así quedan los planetas. La Tierra sería apenas una bolita.</p><div id="ls2"></div>${nota('los diámetros, a escala, de la tabla de la NASA.')}${fuentes(F)}`,
  entra(){ const s = k(), d = [KM_SOL, ...PL.map(p => p[2])].map(x => x*1000*s); let x = 0; bolas.forEach((b, i) => { b.scale.setScalar(Math.max(d[i]/2, 1e-4)); b.position.set(x + d[i]/2, d[i]/2, 0); x += d[i] + Math.max(.01, d[0]*.05); }); bolas.forEach(b => b.position.x -= x/2);
    $('ob2').textContent = ESC[esc][0]; $('ls2').innerHTML = `<div class="kv">${[['Sol', KM_SOL], ...PL.map(p => [p[0], p[2]])].map(([n, km]) => `<b>${n}</b><span>${mTxt(km*1000*s)}</span>`).join('')}</div>`;
    window.__P.mira({ p:[0, d[0]*.55, d[0]*3.2], t:[0, d[0]*.4, 0], near:d[0]/500, far:100, min:d[0]/50, max:d[0]*40, k:1.5 }); },
  paso(dt, s, a){ a.msg(`Sol = ${ESC[esc][0]}`, `La Tierra mediría ${mTxt(12756*1000*k())}.`); } };

pagina({ mapa:t1, tamanos:t2 }, 'mapa');
