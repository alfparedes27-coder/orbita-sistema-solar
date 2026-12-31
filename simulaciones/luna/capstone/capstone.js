// CAPSTONE (NASA, 2022): una nave del tamaño de un horno de microondas que probó la órbita «casi recta» alrededor de la Luna.
// Fechas y cifras de Wikipedia. El viaje es el esquema de luna/camino-largo.js. La órbita alrededor de la Luna se dibuja como una elipse con las distancias publicadas (1500 y 70 000 km).
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, caja, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { caminoLargo } from '../camino-largo.js';
const PI = Math.PI, F = [["Advanced Space · CAPSTONE, su dueña", "https://advancedspace.com/missions/capstone/"], ['Wikipedia · CAPSTONE', 'https://en.wikipedia.org/wiki/CAPSTONE_(spacecraft)'], ['NASA · CAPSTONE', 'https://www.nasa.gov/smallspacecraft/capstone/']];

/* ---------- 1 · el viaje de cuatro meses ---------- */
const S1 = escena({ sol:[1, .3, 0], luz:3, cielo:.2, astros:6000 }), C1 = caminoLargo(S1);
let u1 = 0;
const t1 = { S:S1, brillo:0, k:'El viaje', v:{ p:[75, 250, 110], t:[70, 0, -5], near:.05, far:5000, min:10, max:800, k:1.7 },
  html:`<h3>Una nave de 25 kilos rumbo a la Luna</h3><p><b>CAPSTONE</b> es un <b>cubesat</b>: una nave armada con cajitas iguales, en total como un horno de microondas. Pesa <b>25 kg</b>. Salió el <b>28 de junio de 2022</b> en un cohete Electron, desde Nueva Zelanda.</p><p>Como era tan chica, no podía llevar mucho combustible. Por eso usó el <b>camino largo</b>, como Hiten en 1990: unos <b>cuatro meses</b> alejándose más allá de la Luna para volver despacito.</p><p>En el camino tuvo sustos: el 5 de julio se perdió el contacto y se recuperó al día siguiente. Después una <b>válvula</b> que no cerraba bien la hizo girar, y recién el <b>7 de octubre</b> la pudieron frenar. Aun así llegó: el <b>14 de noviembre de 2022</b>.</p>${kv({ 'Salió': '28 jun 2022, cohete Electron', 'Masa': '25 kg', 'Viaje': 'unos 4 meses', 'Llegó': '14 nov 2022' })}${nota('las fechas, la masa y los problemas. El camino dibujado es un esquema de este tipo de viajes, no el de CAPSTONE exacto.')}${mas(['../hiten/', 'Hiten, el primero en usar el camino largo'], ['../danuri/', 'Danuri, el mismo año'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ u1 = 0; },
  paso(dt, s, a){ u1 += dt/18; if (u1 > 1.15) u1 = 0; C1.avanza(u1, false); a.msg(`Día ${Math.round(Math.min(1, u1)*138)}`, u1 < 1 ? 'El camino largo: poco combustible, mucho tiempo.' : '14 de noviembre de 2022: llegó a su órbita.'); },
  etq:[...C1.etq, ['CAPSTONE', '', () => C1.nave.position.clone().add(V(0, 4, 0)), null, 0]] };

/* ---------- 2 · la órbita casi recta ---------- */
const S2 = escena({ sol:[1, .2, .4], luz:3, cielo:.2, astros:6000 }), RM = 1.737;   // 1 unidad = 1000 km
const lu2 = mundo('luna.webp', RM, { seg:96 }); S2.add(lu2);
const rp = RM + 1.5, ra = RM + 70, a2 = (rp + ra)/2, e2 = (ra - rp)/(ra + rp), INC = .15;
const pos2 = (th) => { const r = a2*(1 - e2*e2)/(1 + e2*Math.cos(th)); return V(r*Math.sin(th)*Math.sin(INC), r*Math.cos(th), r*Math.sin(th)*Math.cos(INC)); };   // cerca sobre el polo norte, lejos sobre el sur
S2.add(linea(Array.from({ length:361 }, (_, k) => pos2(k/360*2*PI)), 0xffb547, .75));
const cs = new THREE.Group(); caja(.7, .5, .5, mt(0xc8a24a, .4, .6), cs, 0, 0, 0); for (const s of [-1, 1]) panel(.5, .9, cs, s*.8, 0, 0); cs.scale.setScalar(1.2); S2.add(cs);
const haz = linea([V(), V()], 0x7fd8ff, .5, .8); haz.frustumCulled = false; S2.add(haz);
const tie = mundo('tierra-dia.webp', 3, { seg:48 }); tie.position.set(0, 0, 120); S2.add(tie);
let M2 = 0;
const t2 = { S:S2, brillo:0, k:'La órbita', v:{ p:[-110, 10, 60], t:[0, -25, 20], near:.05, far:5000, min:10, max:800, k:1.7 },
  html:`<h3>Una órbita estirada que siempre ve la Tierra</h3><p>CAPSTONE fue a probar una órbita rara, llamada <b>casi recta</b>: pasa a unos <b>1500 km</b> sobre el polo norte de la Luna y se aleja hasta unos <b>70 000 km</b> por el lado sur. Va de polo a polo, y por eso desde ella <b>siempre se ve la Tierra</b>: nunca queda escondida detrás de la Luna.</p><p>Era la órbita que se pensaba usar para una <b>estación alrededor de la Luna</b> (Gateway). CAPSTONE comprobó que se puede mantener gastando muy poco. Según Wikipedia, la estación se canceló en 2026; la NASA dio por terminada la misión de CAPSTONE en julio de 2026, y la empresa que la hizo la sigue manejando.</p><p>Fíjate: cerca de la Luna va rapidísimo, y lejos, despacito.</p>${kv({ 'Pasa cerca': 'unos 1500 km, sobre el polo norte', 'Se aleja': 'unos 70 000 km, sobre el polo sur', 'Desde ahí': 'siempre se ve la Tierra' })}${nota('las dos distancias. La órbita real no es una elipse perfecta (la tuercen la Tierra y el Sol), su inclinación aquí es aproximada y la Tierra está dibujada mucho más cerca de lo que está.')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ M2 += dt*.5; let E = M2; for (let i = 0; i < 30; i++) E -= (E - e2*Math.sin(E) - M2)/(1 - e2*Math.cos(E)); const th = 2*Math.atan2(Math.sqrt(1 + e2)*Math.sin(E/2), Math.sqrt(1 - e2)*Math.cos(E/2)), p = pos2(th);
    cs.position.copy(p); haz.geometry.setFromPoints([p, tie.position]); haz.computeLineDistances(); lu2.rotation.y = s*.02;
    a.msg(p.length() < 15 ? 'Pasando cerca del polo norte' : 'Lejos, sobre el polo sur', `A ${num(p.length()*1000 - 1737, 0)} km de la superficie. La línea celeste: siempre ve la Tierra.`); },
  etq:[['Luna', '', V(0, RM + 1, 0), null, 0], ['CAPSTONE', '', () => cs.position.clone().add(V(0, 2.5, 0)), null, 0], ['Tierra', 'más lejos de verdad', () => tie.position.clone().add(V(0, 4.5, 0)), null, 0]] };

pagina({ viaje:t1, orbita:t2 }, 'orbita');
