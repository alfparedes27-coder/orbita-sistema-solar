// Las fases de Venus (Galileo, 1610). Galileo vio con su anteojo, de fines de 1610, que Venus pasa por fases como la Luna y cambia mucho de tamaño:
// pequeña y casi llena cuando está lejos, grande y en creciente cuando está cerca. Eso no cabe en el modelo de Ptolomeo (Venus siempre entre la Tierra y el Sol: solo crecientes).
// Posiciones, fase y tamaño aparente se calculan con Astronomy Engine. El modelo de Ptolomeo de la segunda opción es un esquema.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, chips, alElegir, LIENZO } from '../../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, F = [['Wikipedia · Phases of Venus', 'https://en.wikipedia.org/wiki/Phases_of_Venus'], ['Astronomy Engine', 'https://github.com/cosinekitty/astronomy']];
const E = 10, S1 = escena({ luz:0, cielo:.3, astros:5000 }); S1.add(punto(0xffe9b0, 2, true));
const circ = (r, c, o) => linea(Array.from({ length:129 }, (_, i) => V(Math.cos(i/128*2*PI)*r, 0, Math.sin(i/128*2*PI)*r)), c, o); S1.add(circ(E, 0x6fa8ff, .45), circ(.723*E, 0xffe0a0, .45));
const ti = punto(0x6fa8ff, .9, true), ve = punto(0xffe0a0, .8, true), lv = linea([V(), V()], 0xffffff, .4, .2); lv.frustumCulled = false; S1.add(ti, ve, lv);
const epi = circ(1.6, 0xff8a6a, .6); S1.add(epi); let t = Date.parse('1610-09-01T00:00:00Z'), modelo = 'sol', vel = 30;
const aS = (v) => V(v.x, v.z, -v.y);
function disco(f, tam, cre){ const c = $('fv'); if (!c || !c.clientWidth) return; const w = c.clientWidth, h = c.clientHeight, k = Math.min(2, devicePixelRatio || 1); c.width = w*k; c.height = h*k; const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#05070d'; x.fillRect(0, 0, w, h);
  const r = Math.max(3, tam*h*.42), cx = w/2, cy = h/2; x.fillStyle = '#1a1c22'; x.beginPath(); x.arc(cx, cy, r, 0, 2*PI); x.fill();
  x.fillStyle = '#fff3d0'; x.beginPath(); x.arc(cx, cy, r, -PI/2, PI/2, cre); x.ellipse(cx, cy, Math.abs(2*f - 1)*r, r, 0, PI/2, -PI/2, (f > .5) === cre); x.fill();
  x.fillStyle = '#9aa3b8'; x.font = '11px system-ui'; x.fillText('Venus en el anteojo', 8, 14); }
const t1 = { S:S1, k:'Las fases', v:{ p:[0, 26, 10], t:[0, 0, 0], near:.05, far:3000, min:5, max:200, k:1.5 },
  html:`<h3>Venus también tiene fases</h3><p>A fines de <b>1610</b>, <b>Galileo</b> apuntó su anteojo a Venus durante meses. Vio que cambiaba de forma como la Luna: a veces casi llena y pequeña, a veces en creciente y <b>mucho más grande</b>.</p><p>Eso tenía una sola explicación: Venus <b>da vueltas alrededor del Sol</b>, no de la Tierra. Cuando está del otro lado del Sol la vemos llena y lejos; cuando pasa entre el Sol y nosotros, la vemos en creciente y cerca.</p><p>Compara con el modelo antiguo de <b>Ptolomeo</b>: ahí Venus nunca podría verse llena.</p>${chips('mo', [['sol', 'Como es: alrededor del Sol'], ['ptolomeo', 'Como decía Ptolomeo']], 'sol')}${LIENZO('fv', 150, 'Venus como se ve en el anteojo')}${kv({ 'Observaciones de Galileo': 'fines de 1610', 'Venus más cerca': 'unos 40 millones de km', 'Venus más lejos': 'unos 260 millones de km' })}${nota('las posiciones, la fase y el tamaño se calculan con Astronomy Engine. El modelo de Ptolomeo es un esquema.')}${mas(['../transito-1769/', 'El tránsito de 1769'], ['../../jupiter/1610/', '1610: las lunas de Júpiter'], ['../../luna/galileo-montanas/', 'Galileo y las montañas de la Luna'])}${fuentes(F)}`,
  mandos:chips('vv', [['10', '10 días por segundo'], ['30', '30 días por segundo']], '30'),
  liga(){ alElegir('mo', k => modelo = k); alElegir('vv', k => vel = +k); },
  paso(dt, s, a){ t += dt*vel*864e5; const T = AE.MakeTime(new Date(t)), he = aS(AE.HelioVector(AE.Body.Earth, T)).multiplyScalar(E), hv = aS(AE.HelioVector(AE.Body.Venus, T)).multiplyScalar(E); ti.position.copy(he); epi.visible = modelo === 'ptolomeo';
    let f, tam, cre, d;
    if (modelo === 'sol'){ ve.position.copy(hv); const il = AE.Illumination(AE.Body.Venus, T); f = il.phase_fraction; d = il.geo_dist; tam = .28/d; const lon = (x) => Math.atan2(x.z, x.x); cre = Math.sin(lon(hv) - lon(he)) > 0; }
    else { const u = he.clone().multiplyScalar(.45), an = s*.9; epi.position.copy(u); ve.position.copy(u).add(V(Math.cos(an)*1.6, 0, Math.sin(an)*1.6)); const toS = he.clone().negate().normalize(), toE = he.clone().sub(ve.position).normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, ve.position.clone().negate().normalize().dot(toE.clone().negate())))); f = Math.min(.35, (1 + Math.cos(PI - ang))/2); d = he.distanceTo(ve.position)/E; tam = .28/Math.max(d, .27); cre = Math.sin(an) > 0; }
    lv.geometry.setFromPoints([he, ve.position]); lv.computeLineDistances(); disco(f, Math.min(1, tam), cre);
    a.msg(new Date(t).toLocaleDateString('es-EC', { month:'short', year:'numeric', timeZone:'UTC' }), `Iluminada: ${num(f*100, 0)} %. A ${num(d*149.6, 0)} millones de km.${modelo === 'ptolomeo' ? ' Con Ptolomeo, nunca llena.' : ''}`); },
  etq:[['Sol', '', V(0, 1.5, 0), null, 0], ['Tierra', '', () => ti.position.clone().add(V(0, 1, 0)), null, 0], ['Venus', '', () => ve.position.clone().add(V(0, 1, 0)), null, 0]] };
pagina({ fases:t1 }, 'fases');
