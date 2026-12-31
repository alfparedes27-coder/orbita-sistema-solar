// Las tormentas de las Leónidas. Radiante en Leo (AR 10 h 17 min, dec +21,6°), velocidad de 70-71 km/s, máximo hacia el 17-18 de noviembre.
// Cometa padre: 55P/Tempel–Tuttle; tormentas «más o menos cada 33 años». Tasas de 1833, 1966 y 1999-2002 según Wikipedia (son estimaciones de la época).
// El cielo se calcula para Guayaquil con Astronomy Engine; dónde y cuándo aparece cada estrella fugaz es al azar.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, mesh, chips, alElegir, linea, punto, chico, grafico, LIENZO } from '../../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, D = PI/180;
const F = [['Wikipedia · Leónidas', 'https://en.wikipedia.org/wiki/Leonids'], ['Wikipedia · 55P/Tempel–Tuttle', 'https://en.wikipedia.org/wiki/55P/Tempel%E2%80%93Tuttle'], ['Astronomy Engine', 'https://github.com/cosinekitty/astronomy']];

/* ---------- 1 · las tormentas, en números ---------- */
const S1 = new THREE.Scene(); S1.background = new THREE.Color(0x04060d);
const TORM = [['1833', 100000, 'más de 100 000 por hora'], ['1966', 144000, 'unas 144 000 por hora: 40 por segundo'], ['1999 a 2002', 3000, 'hasta unas 3000 por hora']];
const barras = TORM.map(([n, v], i) => { const m = mesh(new THREE.BoxGeometry(3, 1, 3), new THREE.MeshBasicMaterial({ color:[0xffb547, 0xff7a59, 0x7fd8ff][i] }), S1, (i - 1)*6, 0, 0); m.userData.v = v; return m; });
S1.add(linea([V(-10, 0, 0), V(10, 0, 0)], 0xffffff, .4));
let cre = 0;
const t1 = { S:S1, brillo:0, k:'Tormentas', v:{ p:[0, 9, 40], t:[0, 6.5, 0], near:.1, far:500, min:10, max:80, k:1.6 },
  html:`<h3>Cuando el cielo «llovió» estrellas</h3><p>Cada noviembre caen algunas estrellas fugaces que parecen salir de la constelación de <b>Leo</b>: las <b>Leónidas</b>. Casi todos los años son pocas. Pero a veces hay una <b>tormenta</b>:</p><p><b>1833</b>: en Norteamérica cayeron más de 100 000 por hora. Mucha gente se asustó creyendo que se acababa el mundo. De esa noche nació el estudio moderno de las estrellas fugaces.</p><p><b>1966</b>: desde el oeste de Estados Unidos se contaron unas <b>40 por segundo</b>.</p><p><b>1999, 2001 y 2002</b>: hasta unas 3000 por hora. Mucho menos que en 1966, pero igual impresionante.</p>${kv({ 'Parecen salir de': 'Leo', 'Velocidad': '70 a 71 km/s', 'Máximo': 'hacia el 17 y 18 de noviembre', 'Tormentas': 'más o menos cada 33 años' })}${nota('las tasas, que son estimaciones de quienes las vieron (de 1833 hay varias, una de 240 000 en nueve horas). La altura de las barras sigue esos números.')}${mas(['../', 'Meteoros y bólidos'], ['../../cometas/biela/', 'Biela, el cometa que se partió'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ cre = 0; },
  paso(dt, s, a){ cre = Math.min(1, cre + dt*.5); barras.forEach(b => { const h = Math.max(.05, b.userData.v/144000*14*cre); b.scale.y = h; b.position.y = h/2; }); a.msg('Estrellas fugaces por hora', 'La barra de 1966 llega a 144 000; la de 1999 a 2002 apenas se ve: 3000.'); },
  etq:TORM.map(([n, v, t], i) => [n, t, () => V((i - 1)*6, barras[i].scale.y + 1, 0), null, 0]) };

/* ---------- 2 · desde Guayaquil, de madrugada ---------- */
const GYE = new AE.Observer(-2.19, -79.89, 10);
const S2 = new THREE.Scene(); S2.background = new THREE.Color(0x03050c);
mesh(new THREE.CircleGeometry(600, 64), new THREE.MeshBasicMaterial({ color:0x020302 }), S2, 0, -.5, 0).rotation.x = -PI/2;
const sil = new THREE.Mesh(new THREE.CylinderGeometry(480, 480, 14, 128, 1, true), new THREE.MeshBasicMaterial({ color:0x010203, side:THREE.BackSide })); sil.position.y = 3; S2.add(sil);
const estr = (() => { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 1600; i++){ const v = V(Math.random()*2 - 1, Math.random(), Math.random()*2 - 1).normalize().multiplyScalar(450); p.push(v.x, v.y, v.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color:0xffffff, size:1.5, sizeAttenuation:false, transparent:true, opacity:.75 })); })(); S2.add(estr);
const rad = punto(0xffb547, 5, true); S2.add(rad);
const N = 60, FUG = Array.from({ length:N }, () => { const l = linea([V(), V()], 0xffffff, 0); l.material.transparent = true; l.material.blending = THREE.AdditiveBlending; l.frustumCulled = false; S2.add(l); return { l, t:99, d:1, a:V(), b:V() }; });
const altaz = (ra, dec, ms) => { const h = AE.Horizon(AE.MakeTime(new Date(ms)), GYE, ra, dec, 'normal'); return V(Math.cos(h.altitude*D)*Math.sin(h.azimuth*D), Math.sin(h.altitude*D), -Math.cos(h.altitude*D)*Math.cos(h.azimuth*D)); };
let modo = 'y2001', hora = 4.5, acum = 0, apunta = true;
const t2 = { S:S2, brillo:0, k:'Desde Guayaquil', v:{ p:[0, 1.6, 0], t:[0, 6.07, -8.94], near:.1, far:2000, min:9, max:11, k:1 },
  html:`<h3>Míralas salir de Leo</h3><p>Las Leónidas se ven mejor <b>de madrugada</b>, cuando Leo ya subió por el <b>este</b>. Todas las estrellas fugaces parecen salir de un mismo punto, el <b>radiante</b> (el punto naranja): es como mirar hacia adelante cuando uno maneja bajo la lluvia.</p><p>Elige la hora (la noche del 17 al 18 de noviembre, hora de Ecuador) y cuántas caen. Arrastra para mirar alrededor.</p>${nota('dónde está el radiante en el cielo de Guayaquil a cada hora, calculado aquí. Las estrellas fugaces salen al azar desde ese punto; en «tormenta de 1966» se muestran muchas menos que las reales, que no cabrían. Las estrellas de fondo son al azar.')}${fuentes(F)}`,
  mandos:`<div class="rowx"><small style="min-width:90px" id="ht">Hora</small><input type="range" id="hr" min="0" max="5.8" step=".1" value="4.5" aria-label="Hora" style="flex:1"></div>` + chips('ta', [['normal', 'Año normal'], ['y2001', 'Como en 2001'], ['y1966', 'Como en 1966']], 'y2001'),
  liga(){ $('hr').oninput = () => hora = +$('hr').value; alElegir('ta', k => modo = k); },
  entra(){ apunta = true; },
  paso(dt, s, a){ const ms = Date.parse('2001-11-18T05:00:00Z') + hora*3600e3, dR = altaz(10 + 17/60, 21.6, ms); rad.position.copy(dR).multiplyScalar(400); rad.visible = dR.y > 0;
    if (apunta){ apunta = false; const d = V(dR.x, Math.max(dR.y, .2), dR.z).normalize(); a.o.target.set(0, 1.6, 0).addScaledVector(d, 10); }
    $('ht').textContent = `${String(Math.floor(hora)).padStart(2, '0')}:${String(Math.round(hora % 1*60)).padStart(2, '0')}`;
    acum = Math.min(acum + dt*{ normal:.15, y2001:3, y1966:28 }[modo], 3);   // por segundo en pantalla: no son las tasas reales, solo para comparar
    for (const f of FUG){ if (f.t > 1 && acum >= 1 && dR.y > -.05){ acum -= 1; const az = Math.random()*2*PI, sep = .08 + Math.random()*.6, perp = V(Math.cos(az), Math.sin(az), 0); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dR); perp.applyQuaternion(q); f.a.copy(dR).addScaledVector(perp, sep).normalize(); f.b.copy(dR).addScaledVector(perp, sep + .12 + Math.random()*.15).normalize(); f.t = 0; f.d = .35 + Math.random()*.4; }
      if (f.t <= 1){ f.t += dt/f.d; const u = Math.min(1, f.t), p0 = f.a.clone().lerp(f.b, Math.max(0, u - .35)).multiplyScalar(420), p1 = f.a.clone().lerp(f.b, u).multiplyScalar(420); f.l.geometry.setFromPoints([p0, p1]); f.l.material.opacity = f.a.y > 0 ? Math.sin(Math.min(1, f.t)*PI)*.95 : 0; } else f.l.material.opacity = 0; }
    a.msg(`17 al 18 de noviembre, ${$('ht').textContent}`, dR.y > 0 ? `Leo está a ${num(Math.asin(dR.y)/D)}° sobre el horizonte, hacia el este.` : 'Leo todavía no sale: espera a la madrugada.'); },
  etq:[['Radiante en Leo', '', () => rad.position.clone().add(V(0, 14, 0)), () => rad.visible, 0]] };

/* ---------- 3 · por qué cada 33 años ---------- */
const S3 = escena({ sol:[0, 1, 0], luz:0, cielo:.3, astros:4000 }), K3 = 3;
S3.add(punto(0xffe9b0, 2.4, true)); S3.add(linea(Array.from({ length:129 }, (_, k) => V(Math.cos(k/128*2*PI)*K3, 0, Math.sin(k/128*2*PI)*K3)), 0x6fa8ff, .5));
const aT = 10.3, eT = .906, bT = aT*Math.sqrt(1 - eT*eT), cT = aT*eT;   // Tempel–Tuttle: unos 33 años y perihelio cerca de 1 UA (forma aproximada, de canto con la Tierra)
const elip = (u) => V((Math.cos(u)*aT - cT)*K3, Math.sin(u)*bT*K3*.18, Math.sin(u)*bT*K3*.9);
S3.add(linea(Array.from({ length:257 }, (_, k) => elip(k/256*2*PI)), 0xffb547, .5));
const nube = (() => { const n = 2500, p = new Float32Array(n*3), u0 = new Float32Array(n); for (let i = 0; i < n; i++){ u0[i] = Math.random(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color:0xffd9a0, size:.22, transparent:true, opacity:.85 })); m.userData = { u0, n }; m.frustumCulled = false; return m; })(); S3.add(nube);
const tie = punto(0x6fa8ff, 1, true), com = punto(0xffffff, .9, true); S3.add(tie, com);
const M2E = (M) => { let E = M; for (let i = 0; i < 30; i++) E -= (E - eT*Math.sin(E) - M)/(1 - eT*Math.cos(E)); return E; };
let anio3 = 1990;
const t3 = { S:S3, k:'Por qué', v:{ p:[6, 45, 40], t:[10, 0, 0], near:.05, far:5000, min:6, max:300, k:1.6 },
  html:`<h3>Un cometa que deja migas</h3><p>Las Leónidas son <b>granitos de polvo</b> que soltó el cometa <b>Tempel–Tuttle</b>. Ese cometa da una vuelta al Sol cada unos <b>33 años</b>, y su camino cruza el de la Tierra.</p><p>Cada noviembre la Tierra pasa por ese cruce y atraviesa sus migas. Casi siempre hay pocas. Pero en los años en que el cometa <b>acaba de pasar</b>, hay un chorro de polvo fresco y apretado en el cruce: entonces viene la tormenta. Por eso las grandes tormentas llegan más o menos <b>cada 33 años</b>.</p><p>Mueve los años y mira cuándo la nube de polvo pasa por el cruce.</p>${nota('el período de unos 33 años y que el polvo es del cometa. La forma de la órbita, la nube y su densidad son un dibujo: el polvo real forma hilos finos de distintas vueltas del cometa.')}${fuentes(F)}`,
  mandos:`<input type="range" id="a3" min="1960" max="2034" step=".05" value="1990" aria-label="Año" style="width:100%">`,
  liga(){ $('a3').oninput = () => anio3 = +$('a3').value; }, entra(){},
  paso(dt, s, a){ const fase = ((anio3 - 1998.16)/33.2 % 1 + 1) % 1, p = nube.geometry.attributes.position.array, { u0, n } = nube.userData;
    for (let i = 0; i < n; i++){ const lag = Math.pow(u0[i], 1.6)*.07, M = (fase - lag + (i % 7 - 3)*.004)*2*PI, E = M2E(M), v = elip(E).add(V(Math.sin(i*1.7)*.25, Math.cos(i*2.3)*.12, Math.sin(i*3.1)*.25)); p[i*3] = v.x; p[i*3 + 1] = v.y; p[i*3 + 2] = v.z; } nube.geometry.attributes.position.needsUpdate = true;
    com.position.copy(elip(M2E(fase*2*PI))); const tA = anio3 % 1*2*PI; tie.position.set(Math.cos(tA)*K3, 0, Math.sin(tA)*K3);
    const cerca = fase < .12; a.msg(`Año ${Math.floor(anio3)}`, cerca ? 'El cometa acaba de pasar: polvo fresco en el cruce. ¡Años de tormenta!' : 'El polvo fresco va lejos del cruce: Leónidas normales.'); },
  etq:[['Sol', '', V(0, 1.6, 0), null, 0], ['Tierra', '', () => tie.position.clone().add(V(0, 1, 0)), null, 0], ['Tempel–Tuttle', '', () => com.position.clone().add(V(0, 1, 0)), null, 0]] };

pagina({ tormentas:t1, cielo:t2, porque:t3 }, 'tormentas');
