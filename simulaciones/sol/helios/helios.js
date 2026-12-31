// Helios 1 y 2 (Alemania Occidental y NASA). Wikipedia: Helios 1, 10 dic 1974; Helios 2, 15 ene 1976. Helios 2 pasó a 0,29 UA (43,4 millones de km) del Sol el 17 abr 1976
// y llegó a 252 792 km/h (unos 70 km/s), récords hasta la Parker Solar Probe (2018). Giraban a 60 vueltas por minuto. Helios 2 dejó de funcionar en 1980; Helios 1 mandó datos hasta 1986.
// Órbita: perihelio 0,29 UA y afelio de casi 1 UA (dibujo: 0,98). Velocidad con la ecuación de vis-viva.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mesh, cil, caja, M, mt, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Venzmer 2018 · El viento del Sol medido por las Helios (A&A)", "https://doi.org/10.1051/0004-6361/201731831"], ['Wikipedia · Helios (spacecraft)', 'https://en.wikipedia.org/wiki/Helios_(spacecraft)']];
const elip = (a, e) => { const n = 2*PI/(365.256*a**1.5); return { a, e, n, pos(t){ let m = (n*t) % (2*PI), E = m; for (let i = 0; i < 30; i++) E -= (E - e*Math.sin(E) - m)/(1 - e*Math.cos(E)); return V(a*(Math.cos(E) - e), 0, -a*Math.sqrt(1 - e*e)*Math.sin(E)); } }; };
const HE = elip((.29 + .98)/2, (.98 - .29)/(.98 + .29)), ME = elip(.387, .2056), TI = elip(1, .0167), E = 30;
const anillo = (o, c, op) => linea(Array.from({ length:201 }, (_, k) => o.pos(k/200*2*PI/o.n).multiplyScalar(E)), c, op);
const S1 = escena({ luz:0, cielo:.3, astros:6000 }); S1.add(punto(0xffe9b0, 5, true), anillo(HE, 0xffb547, .7), anillo(ME, 0xb0a08a, .45), anillo(TI, 0x6fa8ff, .45));
const h = punto(0xffffff, 1.2, true), me = punto(0xb0a08a, 1, true), ti = punto(0x6fa8ff, 1.2, true); S1.add(h, me, ti);
let t = 0, vel = 20;
const t1 = { S:S1, k:'Más cerca que Mercurio', v:{ p:[0, 70, 38], t:[0, 0, 0], near:.05, far:3000, min:5, max:400, k:1.5 },
  html:`<h3>Las naves que casi tocan el Sol</h3><p>Las <b>Helios</b> eran dos naves de <b>Alemania Occidental</b> y la <b>NASA</b>. Helios 1 salió el <b>10 de diciembre de 1974</b> y Helios 2 el <b>15 de enero de 1976</b>.</p><p>Su camino era un óvalo: de cerca de la Tierra hasta <b>más adentro que Mercurio</b>. El <b>17 de abril de 1976</b> Helios 2 pasó a <b>43 millones de km</b> del Sol, a unos <b>70 km por segundo</b>: lo más rápido que había ido algo hecho por personas.</p><p>Esos dos récords duraron 42 años, hasta que la <b>Parker</b> los rompió en 2018. Mira cómo acelera al caer hacia el Sol.</p>${kv({ 'Helios 1': '10 dic 1974', 'Helios 2': '15 ene 1976', 'Lo más cerca (Helios 2)': '0,29 UA = 43,4 millones de km', 'Rapidez máxima': '252 792 km/h, unos 70 km/s', 'Una vuelta': 'unos 6 meses' })}${nota('fechas, distancia y rapidez (Wikipedia). La rapidez del recuadro se calcula con la ley de Kepler; el lado lejano del óvalo es aproximado.')}${mas(['../ulysses/', 'Ulysses'], ['../sdo/', 'SDO'])}${fuentes(F)}`,
  mandos:chips('vh', [['5', '5 días por segundo'], ['20', '20 días por segundo']], '20'), liga(){ alElegir('vh', k => vel = +k); },
  paso(dt, s, a){ t += dt*vel; const p = HE.pos(t); h.position.copy(p).multiplyScalar(E); me.position.copy(ME.pos(t)).multiplyScalar(E); ti.position.copy(TI.pos(t)).multiplyScalar(E);
    const r = p.length(), v = 29.78*Math.sqrt(2/r - 1/HE.a); a.msg(`Día ${num(t % (2*PI/HE.n), 0)} de la vuelta`, `A ${num(r*149.6, 0)} millones de km del Sol, a ${num(v, 1)} km por segundo.`); },
  etq:[['Sol', '', V(0, 3, 0), null, 0], ['Helios', '', () => h.position.clone().add(V(0, 2, 0)), null, 0], ['Mercurio', '', () => me.position.clone().add(V(0, 2, 0)), null, 0], ['Tierra', '', () => ti.position.clone().add(V(0, 2, 0)), null, 0]] };

function helios(){ const g = new THREE.Group(), cel = mt(0x23315e, .35, .5), esp = mt(0xe8eef6, .05, 1);
  cil(1.4, 1.4, 1.1, mt(0x8b6c3a, .5, .4), g, 0, 0, 0, 16);
  mesh(new THREE.CylinderGeometry(1.75, 1.4, 1.1, 16, 1, true), cel, g, 0, .55 + .55, 0); mesh(new THREE.CylinderGeometry(1.4, 1.75, 1.1, 16, 1, true), cel, g, 0, -1.1, 0);
  for (let i = 0; i < 16; i++){ const a = i/16*2*PI; caja(.12, .9, .5, esp, g, Math.cos(a)*1.66, 1.1, Math.sin(a)*1.66).rotation.y = -a; }
  cil(.04, .04, 3, M.plata, g, 0, 3.1, 0, 8); mesh(new THREE.CylinderGeometry(.5, .1, .25, 16), M.plata, g, 0, 4.6, 0);
  for (const s of [-1, 1]) cil(.03, .03, 4.5, M.plata, g, s*3.5, 0, 0, 6).rotation.z = PI/2;
  return g; }
const S2 = escena({ sol:[1, .1, 0], luz:4, cielo:.2, astros:4000 }), n2 = helios(); S2.add(n2); let rpm = 1;
const t2 = { S:S2, k:'La nave', v:{ p:[7, 4, 20], t:[0, .8, 0], near:.05, far:3000, min:4, max:60, k:1.5 },
  html:`<h3>Un trompo con espejos</h3><p>Cerca del Sol, la luz calienta <b>casi 12 veces más</b> que en la Tierra. Las Helios aguantaban así:</p><p>Giraban a <b>60 vueltas por minuto</b>, una por segundo, como un trompo. Así ninguna cara se quedaba mucho tiempo al Sol, y se mantenían estables sin gastar combustible.</p><p>La mitad de los costados eran <b>celdas solares</b> para la energía; entre ellas había <b>espejos</b> que devolvían el calor. Los brazos largos llevaban instrumentos para medir el campo magnético lejos de la nave.</p>${kv({ 'Giro': '60 vueltas por minuto', 'Luz del Sol a 0,29 UA': 'casi 12 veces la de la Tierra' })}${nota('el giro (Wikipedia); el calor sale de la distancia: 1/0,29² ≈ 11,9. El modelo es esquemático.')}${fuentes(F)}`,
  mandos:chips('rp', [['1', 'Giro real: 1 vuelta por segundo'], ['.1', 'Lento']], '1'), liga(){ alElegir('rp', k => rpm = +k); },
  paso(dt, s, a){ n2.rotation.y += dt*2*PI*rpm; a.msg('Una vuelta por segundo', 'Celdas solares para la energía; espejos para el calor.'); },
  etq:[['Celdas solares', '', V(2.4, 1.6, 0), null, 0], ['Antena', '', V(0, 5.1, 0), null, 0]] };
pagina({ orbita:t1, nave:t2 }, 'orbita');
