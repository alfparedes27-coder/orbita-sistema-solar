// Cometa C/2020 F3 (NEOWISE). Elementos de Wikipedia (época 6 jul 2020): q = 0,295 UA, e = 0,99921, i = 128,94°, Ω = 61,010°, ω = 37,279°.
// Se usa una parábola (ecuación de Barker): cerca del Sol la diferencia con e = 0,99921 es mínima. Hora del perihelio: 3 jul 2020, unas 16:00 UTC (aproximada).
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, chips, alElegir, barraD, linea, punto, chico } from '../../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, D = PI/180, K = .01720209895, OBL = 23.4392911*D;
const F = [['Wikipedia · Cometa NEOWISE (elementos de la órbita)', 'https://en.wikipedia.org/wiki/Comet_NEOWISE'], ['Astronomy Engine · la Tierra y el Sol', 'https://github.com/cosinekitty/astronomy']];
const q = .295, I = 128.94*D, O = 61.010*D, W = 37.279*D, T = Date.parse('2020-07-03T16:00:00Z');
function cometa(ms){ const dt = (ms - T)/864e5, w = 3*K*Math.sqrt(1/(2*q*q*q))*dt, Y = Math.cbrt(w/2 + Math.sqrt(w*w/4 + 1)), s = Y - 1/Y, nu = 2*Math.atan(s), r = q*(1 + s*s), u = W + nu;
  const x = r*(Math.cos(O)*Math.cos(u) - Math.sin(O)*Math.sin(u)*Math.cos(I)), y = r*(Math.sin(O)*Math.cos(u) + Math.cos(O)*Math.sin(u)*Math.cos(I)), z = r*Math.sin(u)*Math.sin(I);
  return { ecl:[x, y, z], eq:[x, y*Math.cos(OBL) - z*Math.sin(OBL), y*Math.sin(OBL) + z*Math.cos(OBL)], r }; }
const aS = (e) => V(e[0], e[2], -e[1]);   // eclíptica → escena (y hacia el norte de la eclíptica)
const tierra = (ms) => { const h = AE.HelioVector(AE.Body.Earth, AE.MakeTime(new Date(ms))); return [h.x, h.y*Math.cos(OBL) + h.z*Math.sin(OBL), -h.y*Math.sin(OBL) + h.z*Math.cos(OBL)]; };   // ecuatorial → eclíptica
const DIA = 864e5, INI = Date.parse('2020-06-01T00:00:00Z'), FIN = Date.parse('2020-09-01T00:00:00Z');
const fecha = (ms) => new Date(ms - 5*3600e3).toLocaleDateString('es-EC', { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' });

/* ---------- 1 · el viaje, visto desde arriba ---------- */
const S1 = escena({ sol:[0, 1, 0], luz:0, cielo:.4, astros:6000 }), E1 = 10;   // 1 UA = 10 unidades
const sol = punto(0xffe9b0, 2.2, true); S1.add(sol);
S1.add(linea(Array.from({ length:181 }, (_, k) => aS(tierra(Date.parse('2020-01-01') + k*2.03*DIA)).multiplyScalar(E1)), 0x6fa8ff, .5));
S1.add(linea(Array.from({ length:241 }, (_, k) => aS(cometa(T + (k - 120)*1.5*DIA).ecl).multiplyScalar(E1)), 0xffb547, .55));
const tie = punto(0x6fa8ff, .9, true), com = punto(0xffffff, .7, true); S1.add(tie, com);
const cola = new THREE.Mesh(new THREE.ConeGeometry(.35, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color:0xbfe6ff, transparent:true, opacity:.35, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide })); S1.add(cola);
const lin1 = linea([V(0, 0, 0), V(0, 0, 0)], 0xffffff, .4, .2); S1.add(lin1);
let t1d = Date.parse('2020-07-23T01:00:00Z'), corre1 = false;
const t1 = { S:S1, k:'El viaje', v:{ p:[0, 22, 14], t:[0, 0, 0], near:.05, far:3000, min:3, max:200, k:1.5 },
  html:`<h3>El cometa de la pandemia</h3><p>Lo descubrió el <b>27 de marzo de 2020</b> el telescopio espacial <b>NEOWISE</b>, que busca asteroides con luz infrarroja. Por eso se llama así.</p><p>Pasó lo más cerca del Sol el <b>3 de julio de 2020</b>, a 0,29 UA (43 millones de km, más adentro que Mercurio), y lo más cerca de la Tierra el <b>23 de julio</b>, a unos <b>103 millones de km</b>. Muchos lo vieron a simple vista, con su cola, en pleno año de la pandemia.</p><p>Su órbita es tan alargada que tarda <b>miles de años</b> en volver: unos 6800 años, según el cálculo de ahora.</p>${kv({ 'Descubierto': '27 mar 2020', 'Más cerca del Sol': '3 jul 2020, 0,29 UA', 'Más cerca de la Tierra': '23 jul 2020, 0,69 UA', 'Inclinación': '129° (va al revés que los planetas)', 'Vuelve en': 'unos 6800 años', 'Núcleo': 'unos 5 km' })}${nota('la órbita, con los elementos publicados, como si fuera una parábola; la hora del perihelio es aproximada. El largo de la cola es un dibujo.')}${mas(['../tsuchinshan/', 'El cometa de 2024'], ['../halley/', 'El cometa Halley'])}${fuentes(F)}`,
  mandos:`<input type="range" id="d1" min="${INI}" max="${FIN}" step="3600000" value="${t1d}" aria-label="Fecha" style="width:100%"><button class="chip" id="p1">▶ Andar</button>`,
  liga(){ $('d1').oninput = () => { t1d = +$('d1').value; corre1 = false; }; $('p1').onclick = () => { corre1 = !corre1; }; },
  paso(dt, s, a){ if (corre1){ t1d += dt*2*DIA; if (t1d > FIN) t1d = INI; $('d1').value = t1d; } $('p1').textContent = corre1 ? '❚❚ Pausa' : '▶ Andar';
    const c = cometa(t1d), e = tierra(t1d), pc = aS(c.ecl).multiplyScalar(E1), pe = aS(e).multiplyScalar(E1); com.position.copy(pc); tie.position.copy(pe);
    const largo = lim(2.2/c.r, .5, 7), dir = pc.clone().normalize(); cola.scale.set(1, largo, 1); cola.position.copy(pc).addScaledVector(dir, largo/2); cola.quaternion.setFromUnitVectors(V(0, -1, 0), dir);
    lin1.geometry.setFromPoints([pc, pe]); lin1.computeLineDistances();
    const g = Math.hypot(c.ecl[0] - e[0], c.ecl[1] - e[1], c.ecl[2] - e[2]); a.msg(fecha(t1d), `Del Sol: ${num(c.r, 2)} UA. De la Tierra: ${num(g*149.6, 1)} millones de km.`); },
  etq:[['Sol', '', V(0, 1.4, 0), null, 0], ['Tierra', '', () => tie.position.clone().add(V(0, .9, 0)), null, 0], ['Cometa', '', () => com.position.clone().add(V(0, .9, 0)), null, 0]] };

/* ---------- 2 · en el cielo de Guayaquil: en la madrugada antes del perihelio, al atardecer después ---------- */
const GYE = new AE.Observer(-2.19, -79.89, 10);
const S2 = new THREE.Scene(); S2.background = new THREE.Color(0x05070f);
const cielo = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, uniforms:{ uSol:{ value:V(0, -1, 0) } },
  vertexShader:`varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform vec3 uSol; varying vec3 vD; void main(){ float h = vD.y, s = uSol.y, c = max(dot(vD, uSol), 0.);
    vec3 noche = vec3(.012, .02, .045), tarde = vec3(.95, .45, .2), azul = vec3(.18, .32, .6);
    float luz = smoothstep(-.3, .05, s); vec3 col = mix(noche, azul*.6, luz*smoothstep(-.1, .4, h));
    col += tarde*pow(c, 6.)*smoothstep(-.35, 0., s)*(1. - smoothstep(0., .5, h))*1.2;
    if (h < 0.) col = vec3(.02, .025, .02);   // suelo
    gl_FragColor = vec4(col, 1.); }` })); S2.add(cielo);
const sil = new THREE.Mesh(new THREE.CylinderGeometry(480, 480, 12, 128, 1, true), new THREE.MeshBasicMaterial({ color:0x010203, side:THREE.BackSide })); sil.position.y = 2; S2.add(sil);   // cerros a lo lejos
const est = (() => { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 1500; i++){ const v = V(Math.random()*2 - 1, Math.random(), Math.random()*2 - 1).normalize().multiplyScalar(450); p.push(v.x, v.y, v.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color:0xffffff, size:1.6, sizeAttenuation:false, transparent:true, opacity:.8 })); })(); S2.add(est);
const cabeza = punto(0xffffff, 6, true); S2.add(cabeza);
const colaS = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, uniforms:{ uK:{ value:1 } },
  vertexShader:`varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform float uK; varying vec2 vU; void main(){ float a = (1. - vU.x)*exp(-pow((vU.y - .5)/(.08 + .35*vU.x), 2.)); gl_FragColor = vec4(vec3(.85, .9, 1.)*a*uK, a*uK); }` })); S2.add(colaS);
const anti = colaS.clone(); anti.material = colaS.material.clone(); S2.add(anti);
const altaz = (ra, dec, ms) => { const h = AE.Horizon(AE.MakeTime(new Date(ms)), GYE, ra, dec, 'normal'); return { alt:h.altitude, az:h.azimuth }; };
const dirAA = ({ alt, az }) => V(Math.cos(alt*D)*Math.sin(az*D), Math.sin(alt*D), -Math.cos(alt*D)*Math.cos(az*D));
const radec = (v) => { const r = Math.hypot(...v); return { ra:((Math.atan2(v[1], v[0])/D + 360) % 360)/15, dec:Math.asin(v[2]/r)/D }; };
let dia = Date.parse('2020-07-20T00:00:00Z'), hora = 'tarde';
function momento(){ // 30 min después de la puesta del Sol, o 30 min antes de la salida, en Guayaquil
  const t0 = AE.MakeTime(new Date(dia)), ev = hora === 'tarde' ? AE.SearchRiseSet(AE.Body.Sun, GYE, -1, t0, 2) : AE.SearchRiseSet(AE.Body.Sun, GYE, +1, t0, 2);
  return (ev ? ev.date.getTime() : dia) + (hora === 'tarde' ? 40 : -40)*60e3; }
const t2 = { S:S2, k:'Desde Guayaquil', v:{ p:[0, 1.6, .01], t:[0, 1.6, -10], near:.1, far:2000, min:9, max:11, k:1 },
  html:`<h3>Primero de madrugada, después al atardecer</h3><p>A comienzos de julio de 2020, NEOWISE se veía en la <b>madrugada</b>, bajito por el noreste. Después de mediados de julio pasó al cielo del <b>atardecer</b>, por el noroeste, cada día un poco más alto.</p><p>Desde Ecuador se veía bajo, porque el cometa estaba muy al norte del cielo (cerca de la Osa Mayor). Elige el día y si es madrugada o atardecer: el cielo se calcula para Guayaquil, 40 minutos antes de la salida del Sol o después de la puesta.</p>${nota('dónde estaba el cometa en el cielo de Guayaquil, calculado aquí; puede variar un poco por la hora aproximada del perihelio. El brillo de la cabeza, el largo de la cola y los cerros son un dibujo. Las estrellas de fondo son al azar.')}${fuentes(F)}`,
  mandos:`<input type="range" id="d2" min="${Date.parse('2020-06-25T00:00:00Z')}" max="${Date.parse('2020-08-20T00:00:00Z')}" step="${DIA}" value="${dia}" aria-label="Día" style="width:100%">` + chips('ho', [['manana', 'Madrugada'], ['tarde', 'Atardecer']], 'tarde'),
  liga(){ $('d2').oninput = () => { dia = +$('d2').value; }; alElegir('ho', k => hora = k); },
  paso(dt, s, a){ const ms = momento(), c = cometa(ms), e = tierra(ms), gEcl = c.ecl.map((x, i) => x - e[i]);
    const g = [gEcl[0], gEcl[1]*Math.cos(OBL) - gEcl[2]*Math.sin(OBL), gEcl[1]*Math.sin(OBL) + gEcl[2]*Math.cos(OBL)];
    const p = altaz(...Object.values(radec(g)), ms), sEq = AE.Equator(AE.Body.Sun, AE.MakeTime(new Date(ms)), GYE, true, true), ps = altaz(sEq.ra, sEq.dec, ms);
    // la cola: un punto un poco más lejos del Sol que la cabeza, pasado al cielo
    const ce = c.ecl.map(x => x*1.08), gc = ce.map((x, i) => x - e[i]), gq = [gc[0], gc[1]*Math.cos(OBL) - gc[2]*Math.sin(OBL), gc[1]*Math.sin(OBL) + gc[2]*Math.cos(OBL)], pt = altaz(...Object.values(radec(gq)), ms);
    const dH = dirAA(p), dT = dirAA(pt), dS = dirAA(ps); cielo.material.uniforms.uSol.value.copy(dS);
    cabeza.position.copy(dH).multiplyScalar(300); const larg = lim(dH.angleTo(dT), .02, .5)*300, eje = dT.clone().sub(dH).normalize();
    const pon = (m, sig, L, k) => { m.position.copy(dH).multiplyScalar(300).addScaledVector(eje, sig*L/2); m.scale.set(L, L*.12, 1); m.lookAt(0, 0, 0); const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0).applyQuaternion(m.quaternion), eje.clone().multiplyScalar(sig)); m.quaternion.premultiply(q); m.material.uniforms.uK.value = k; };
    pon(colaS, 1, larg*2.2, p.alt > 0 ? 1 : 0); const dAnti = 99; pon(anti, -1, larg*1.1, p.alt > 0 && dAnti < 2.5 ? .9*(1 - dAnti/2.5) : 0); cabeza.visible = p.alt > 0;
    a.cam.position.set(0, 1.6, 0); a.o.target.set(0, 1.6, 0).addScaledVector(V(dH.x, Math.max(dH.y, .08), dH.z).normalize(), 10);
    const cardinal = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'][Math.round(p.az/45) % 8];
    a.msg(`${fecha(ms)}, ${hora === 'tarde' ? 'al atardecer' : 'de madrugada'}`, p.alt > 0 ? `El cometa, a ${num(p.alt)}° sobre el horizonte, hacia el ${cardinal}.` : `A esa hora el cometa está bajo el horizonte. Prueba ${hora === 'tarde' ? 'la madrugada' : 'el atardecer'}.`); } };

/* ---------- 3 · sus colas ---------- */
const S3 = escena({ sol:[-1, 0, 0], luz:0, cielo:.2, astros:5000 }), cab = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(220,240,255,.8)'); g.addColorStop(1, 'rgba(150,200,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })()), blending:THREE.AdditiveBlending, depthWrite:false })); cab.scale.setScalar(4); S3.add(cab);
const colaM = (c, ang, L, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, uniforms:{ uC:{ value:new THREE.Color(c) }, uK:{ value:1 }, uW:{ value:w }, uT:{ value:0 } },
  vertexShader:`varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform vec3 uC; uniform float uK, uW, uT; varying vec2 vU; void main(){ float x = vU.x, y = vU.y - .5 + .12*x*x*uW*4.; float a = (1. - x)*exp(-pow(y/(.04 + uW*x), 2.))*(.9 + .1*sin(x*9. - uT*1.5)); gl_FragColor = vec4(uC*a*uK, a*uK); }` })); m.scale.set(L, L*.5, 1); m.position.set(L/2*Math.cos(ang), L/2*Math.sin(ang), 0); m.rotation.z = ang; S3.add(m); return m; };
const cPol = colaM(0xffd27a, .18, 30, .18), cIon = colaM(0x6fb4ff, 0, 34, .03), cNa = colaM(0xffa060, .06, 26, .04); let ver3 = 'todo';
const t3 = { S:S3, k:'Sus colas', v:{ p:[13, 0, 42], t:[13, 0, 0], near:.1, far:5000, min:10, max:200, k:2.2 },
  html:`<h3>Una cola de polvo, otra de gas… y una de sodio</h3><p>En las fotos de julio de 2020, NEOWISE tenía <b>dos colas</b> bien distintas:</p><p><b>Dorada y curva</b>: la de <b>polvo</b>. Los granitos se quedan atrás en la órbita y por eso se doblan.</p><p><b>Azul y recta</b>: la de <b>gas con carga eléctrica</b>, que el viento del Sol empuja en línea recta, siempre en contra del Sol.</p><p>Y una tercera, difícil de ver: una cola de <b>sodio</b>, el mismo elemento de la sal. Se confirmó el 13 de julio de 2020.</p>${nota('que tenía cola de polvo, cola de gas y cola de sodio. La forma, el largo y los colores son un dibujo.')}${fuentes(F)}`,
  mandos:chips('co', [['todo', 'Todas'], ['polvo', 'Polvo'], ['ion', 'Gas'], ['na', 'Sodio']], 'todo'),
  liga(){ alElegir('co', k => ver3 = k); }, entra(){},
  paso(dt, s, a){ for (const [m, k] of [[cPol, 'polvo'], [cIon, 'ion'], [cNa, 'na']]){ m.material.uniforms.uK.value = ver3 === 'todo' ? (k === 'na' ? .35 : 1) : ver3 === k ? 1 : .05; m.material.uniforms.uT.value = s; }
    a.msg('Julio de 2020', 'El Sol está a la izquierda: las colas apuntan hacia el otro lado.'); },
  etq:[['Cola de polvo', '', V(20, 6, 0), null, 0], ['Cola de gas', '', V(24, -2.2, 0), null, 0], ['← Sol', 'hacia allá', V(-6, 1, 0), null, 0], ['Cabeza', '', V(0, 2.4, 0), null, 0]] };

pagina({ viaje:t1, cielo:t2, colas:t3 }, 'viaje');
