// Los «rayos» (spokes) de los anillos de Saturno. 1 unidad = 10 000 km. Los rayos nacen del lado de la mañana del anillo B
// y después cada pedacito gira a la velocidad de Kepler de su distancia: así se tuercen. Viven dos o tres vueltas (NASA, Hubble 2023).
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, mundo, chips, alElegir, barraD, grafico, LIENZO } from '../../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, GM = 3.7931e7, RS = 60268;   // km³/s², radio ecuatorial
const F = [["Dyudina 2010 · Rayos vistos en Saturno (GRL)", "https://doi.org/10.1029/2010GL043188"], ['NASA · Hubble ve la temporada de rayos en Saturno (dic 2023)', 'https://science.nasa.gov/missions/hubble/nasas-hubble-watches-spoke-season-on-saturn'], ['NASA · Empieza una nueva temporada de rayos (feb 2023)', 'https://science.nasa.gov/missions/hubble-space-telescope/hubble-captures-the-start-of-a-new-spoke-season-at-saturn'], ['Wikipedia · Los anillos de Saturno (rayos)', 'https://en.wikipedia.org/wiki/Rings_of_Saturn']];
const OM = (rkm) => Math.sqrt(GM/rkm**3);   // rad/s
const NS = 18, R1 = 92000, R2 = 117580;     // anillo B (km), donde se ven los rayos
// anillos: el mismo mapa de color y transparencia que usa el mapa (Solar System Scope), de 74 500 a 140 220 km
const anilloMat = (sp) => new THREE.ShaderMaterial({ transparent:true, side:THREE.DoubleSide, depthWrite:false,
  uniforms:{ uTex:{ value:new THREE.TextureLoader().load('../../tex/anillos-saturno.png') }, uSol:{ value:V(1, 0, 0) }, uSp:{ value:sp }, uT:{ value:0 }, uK:{ value:1 } },
  vertexShader:`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform sampler2D uTex; uniform vec3 uSol; uniform vec4 uSp[${NS}]; uniform float uT; uniform float uK; varying vec3 vP;
  void main(){ float r = length(vP.xz)*1e4; if (r < 74500. || r > 140220.) discard; vec4 c = texture2D(uTex, vec2((r - 74500.)/(140220. - 74500.), .5));
    // sombra de Saturno sobre el anillo
    vec3 p = vP; float b = dot(p, uSol), d2 = dot(p, p) - b*b; float sh = (b < 0. && d2 < 36.32) ? .07 : 1.;
    float lon = atan(-vP.z, vP.x), om = sqrt(${GM.toFixed(1)}/(r*r*r)), dark = 0.;
    for (int i = 0; i < ${NS}; i++){ vec4 s = uSp[i]; if (s.w <= 0.) continue; float age = uT - s.y; if (age < 0.) continue;
      float l = s.x + om*age, dl = mod(lon - l + 3.14159265, 6.2831853) - 3.14159265, w = .05 + .02*sin(s.z);
      float rad = smoothstep(${R1}., ${R1 + 8000}., r)*(1. - smoothstep(${R2 - 8000}., ${R2}., r));
      dark = max(dark, s.w*rad*exp(-dl*dl/(w*w))*smoothstep(0., 1800., age)); }
    gl_FragColor = vec4(c.rgb*1.6*sh*(1. - .85*min(dark, 1.)*uK), c.a*.95); }` });
const sp = Array.from({ length:NS }, () => new THREE.Vector4(0, 0, 0, 0));
function saturno(S){ const g = new THREE.Group(); S.add(g); const pl = mundo('saturno.webp', RS/1e4); pl.scale.y = 54364/60268; g.add(pl);
  const an = new THREE.Mesh(new THREE.RingGeometry(7.45, 14.03, 256, 1).rotateX(-PI/2), anilloMat(sp)); an.renderOrder = 2; g.add(an); return { g, an }; }
// actividad (cuántos rayos nacen): alta cerca del equinoccio y nada cerca del solsticio. La forma exacta no se conoce: es ilustrativa
const actividad = (Bdeg) => lim(1 - Math.abs(Bdeg)/14, 0, 1)**1.5;
// elevación del Sol sobre el plano de los anillos (B′) para una fecha, con el polo de Saturno de la IAU (AR 40,589°, dec 83,537°)
const POLO = (() => { const a = 40.589*PI/180, d = 83.537*PI/180; return [Math.cos(d)*Math.cos(a), Math.cos(d)*Math.sin(a), Math.sin(d)]; })();
function Bp(date){ const h = AE.HelioVector(AE.Body.Saturn, AE.MakeTime(date)), n = Math.hypot(h.x, h.y, h.z); return -Math.asin((h.x*POLO[0] + h.y*POLO[1] + h.z*POLO[2])/n)*180/PI; }

/* ---------- 1 · míralos ---------- */
const S1 = escena({ sol:[1, .15, 0], luz:3.2, cielo:.08, astros:5000 }), A1 = saturno(S1);
let tS = 0, vel = 1200, nace = 0, Bsim = 0, modo = 'hoy';
const fecha1 = () => modo === 'hoy' ? new Date() : modo === 'voy' ? new Date('1981-08-25T00:00:00Z') : new Date('2017-05-24T00:00:00Z');
const t1 = { S:S1, brillo:.08, k:'Míralos', v:{ p:[-9, 12, 30], t:[0, 0, 0], near:.05, far:3000, min:8, max:200, k:1.5 },
  html:`<h3>Manchas que van y vienen</h3><p>En los anillos de Saturno a veces aparecen <b>rayos</b> oscuros, como los de una rueda de bicicleta. Los vio por primera vez la nave <b>Voyager</b> a comienzos de los 80.</p><p>Nacen del lado de la <b>mañana</b> del anillo, giran con él <b>dos o tres vueltas</b> y se borran. Algunos son <b>más largos que la Tierra</b>.</p><p>Mira cómo se tuercen: la parte de adentro del anillo gira más rápido que la de afuera.</p><h4>¿Qué son?</h4><p>Lo más aceptado: granitos de hielo del tamaño del polvo se cargan de electricidad y <b>flotan</b> un poquito sobre el anillo. Todavía es una idea, no algo comprobado del todo.</p>${kv({ 'Dónde': 'anillo B', 'Duran': '2 o 3 vueltas', 'Una vuelta, a 112 000 km': '10,6 horas', 'Se descubrieron': 'Voyager, 1980-81' })}${nota('dónde nacen, cuánto viven, cómo se tuercen (cada parte gira a la velocidad de su órbita) y en qué épocas hay más. Su forma, cuántos salen y lo oscuros que son son un dibujo.')}${mas(['../', 'Los anillos y el hexágono'], ['../sondas/', 'Las sondas que cruzaron los anillos'])}${fuentes(F)}`,
  mandos:chips('mo', [['hoy', 'Hoy'], ['voy', '1981, Voyager 2'], ['sol', '2017, solsticio']], 'hoy') + barraD('ve', 'Rapidez: 20 min por segundo', 120, 4800, 60, 1200),
  liga(){ alElegir('mo', k => { modo = k; for (const s of sp) s.w = 0; }); $('ve').oninput = () => { vel = +$('ve').value; $('vet').textContent = `Rapidez: ${num(vel/60)} min por segundo`; }; },
  entra(){ for (const s of sp) s.w = 0; },
  paso(dt, s, a){ const u = A1.an.material.uniforms; Bsim = Bp(fecha1()); const sol = V(Math.cos(Bsim*PI/180), Math.sin(Bsim*PI/180), .25).normalize(); u.uSol.value.copy(sol); S1.userData.sol.position.copy(sol).multiplyScalar(100);
    tS += dt*vel; u.uT.value = tS; const act = actividad(Bsim);
    nace -= dt*vel/3600*act*3; if (nace <= 0){ nace = 1; const i = sp.findIndex(x => x.w <= 0 || tS - x.y > 3*2*PI/OM(112000)); if (i >= 0 && act > .02){ const lsol = Math.atan2(-sol.z, sol.x); sp[i].set(lsol - PI/2 + (Math.random() - .5)*.7 - OM(112000)*0, tS, Math.random()*6, .55 + .45*Math.random()); } }
    for (const x of sp){ if (x.w <= 0) continue; const vida = tS - x.y, T = 2*PI/OM(112000); if (vida > 2.6*T) x.w = Math.max(0, x.w - dt*vel/T*.8); }
    u.uSp.value = sp; const n = sp.filter(x => x.w > .05).length;
    a.msg(act < .02 ? 'Sin rayos' : `${n} ${n === 1 ? 'rayo' : 'rayos'} a la vista`, act < .02 ? `El Sol está ${num(Math.abs(Bsim), 1)}° ${Bsim > 0 ? 'por encima' : 'por debajo'} de los anillos: cerca del solsticio no salen.` : `El Sol, a ${num(Math.abs(Bsim), 1)}° del plano de los anillos. Cuanto más cerca de 0°, más rayos.`); },
  etq:[['Mañana del anillo', '', () => { const s = A1.an.material.uniforms.uSol.value, l = Math.atan2(-s.z, s.x) - PI/2; return V(Math.cos(l)*11, 0, -Math.sin(l)*11); }, null, 0]] };

/* ---------- 2 · las temporadas: la elevación del Sol sobre los anillos, de 1975 a 2035 ---------- */
const S2 = escena({ sol:[1, .3, 0], luz:3, cielo:.08, astros:5000 }), A2 = saturno(S2);
let anio = 2025.3;
const serie = (() => { const p = []; for (let y = 1975; y <= 2035.01; y += .1) p.push([y, Bp(new Date(Date.UTC(Math.floor(y), 0, 1) + (y % 1)*365.25*864e5))]); return p; })();
const HITOS = [[1980.9, 'Voyager 1'], [1981.65, 'Voyager 2'], [2005.68, 'Cassini los vuelve a ver'], [2009.6, 'Equinoccio'], [2021.5, 'Hubble, de nuevo'], [2025.35, 'Equinoccio']];
const dibuja = () => { const cv = $('gq'); if (!cv) return; const { X, Y } = grafico(cv, { x:[1975, 2035], y:[-30, 30], ex:[[1980, '1980'], [1995, '1995'], [2010, '2010'], [2025, '2025']], ey:[[-25, '−25°'], [0, '0°'], [25, '25°']], ty:'Sol sobre los anillos', tx:'' }, [{ p:serie, c:'#ffb547' }, { p:[[anio, -30], [anio, 30]], c:'#7fd8ff', g:1.2 }]);
  const c = cv.getContext('2d'); c.fillStyle = 'rgba(126,226,168,.18)'; c.fillRect(44, Y(14), cv.clientWidth - 52, Y(-14) - Y(14)); c.fillStyle = '#7ee2a8'; c.font = '10px IBM Plex Sans, sans-serif'; c.textAlign = 'left'; c.fillText('más rayos', 48, Y(13) + 10);
  c.fillStyle = '#e8ecf4'; for (const [y] of HITOS){ c.beginPath(); c.arc(X(y), Y(0), 3, 0, 7); c.fill(); } };
const t2 = { S:S2, brillo:.08, k:'Las temporadas', v:{ p:[-30, 6, 6], t:[0, 0, 0], near:.05, far:3000, min:8, max:200, k:1.5 },
  html:`<h3>Cada estación de Saturno dura unos siete años</h3><p>Saturno está inclinado, como la Tierra. Mientras da su vuelta al Sol (casi 30 de nuestros años), el Sol alumbra los anillos a veces desde arriba y a veces desde abajo.</p><p>Cerca del <b>equinoccio</b> el Sol pasa justo por el canto de los anillos: es la temporada de los rayos. Cerca del <b>solsticio</b> desaparecen.</p>${LIENZO('gq', 140, 'Elevación del Sol sobre los anillos de Saturno de 1975 a 2035')}<p><small>Puntos: Voyager 1 y 2 (1980 y 1981), Cassini los vuelve a ver (5 sep 2005), equinoccio de 2009, Hubble (2021) y equinoccio del 6 may 2025.</small></p><p>Cuándo empieza y cuánto dura cada temporada «sigue siendo impredecible», dice Amy Simon, de la NASA.</p>${nota('la curva, calculada aquí con las posiciones de Astronomy Engine y el polo de Saturno de la IAU, y las fechas de los puntos. La franja verde de «más rayos» es aproximada.')}${fuentes(F)}`,
  mandos:barraD('an', 'Año: 2025', 1975, 2035, .1, 2025.3),
  liga(){ $('an').oninput = () => { anio = +$('an').value; $('ant').textContent = `Año: ${Math.floor(anio)}`; dibuja(); }; requestAnimationFrame(dibuja); },
  entra(){ requestAnimationFrame(dibuja); },
  paso(dt, s, a){ const d = new Date(Date.UTC(Math.floor(anio), 0, 1) + (anio % 1)*365.25*864e5), B = Bp(d), sol = V(Math.cos(B*PI/180), Math.sin(B*PI/180), 0); A2.an.material.uniforms.uSol.value.copy(sol); S2.userData.sol.position.copy(sol).multiplyScalar(100); A2.g.rotation.y += dt*.05;
    a.msg(`${Math.floor(anio)}: el Sol a ${num(Math.abs(B), 1)}° ${B > .2 ? 'por encima' : B < -.2 ? 'por debajo' : 'del canto'} de los anillos`, Math.abs(B) < 5 ? 'Muy cerca del equinoccio: temporada de rayos.' : Math.abs(B) > 20 ? 'Cerca del solsticio: no se esperan rayos.' : 'Entre las dos cosas.'); } };

pagina({ mira:t1, temporadas:t2 }, 'mira');
