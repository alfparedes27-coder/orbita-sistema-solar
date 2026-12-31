// El maratón del Opportunity. NASA/Wikipedia: el 24 mar 2015, tras 11 años y 2 meses en Marte, su recorrido pasó los 42,195 km de un maratón. Llegó a 45,16 km en total.
// Su rapidez máxima en terreno plano era de unos 5 cm por segundo. Las cuentas de la página salen de esos números. El terreno y la cinta de meta son dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, cieloMarte, suelo, caja, cil, mt, chips, alElegir } from '../../comun/sondas.js';
import { constructores } from '../rovers.js';
const PI = Math.PI, F = [["Arvidson 2014 · El borde del cráter Endeavour (Science)", "https://doi.org/10.1126/science.1248097"], ['NASA · El Opportunity termina su primer maratón', 'https://www.jpl.nasa.gov/news/nasas-opportunity-mars-rover-finishes-marathon-clocks-in-at-just-over-11-years/'], ['Wikipedia · Opportunity', 'https://en.wikipedia.org/wiki/Opportunity_(rover)']];
const SOL = [-.6, .5, .4], S1 = escena({ sol:SOL, luz:3.2, cielo:.6, astros:0, sombra:14 }); S1.add(cieloMarte({ sol:SOL, tau:.5 }));
const alto = (x, z) => .3*Math.sin(x*.07 + 1)*Math.cos(z*.09) + .06*Math.sin(x*.8 + z*.6); S1.add(suelo({ tam:400, c1:0xa4633f, c2:0x7a4931, rep:.3, seg:220, alto }));
const op = constructores.opportunity().group; for (const c of [...op.children]) if (!c.userData.part && c.position.length() > 1.6) op.remove(c); S1.add(op);
for (const s of [-1, 1]) cil(.05, .05, 2.2, mt(0xdddddd, .5), S1, 0, alto(0, s*3) + 1.1, s*3, 8);
const cinta = caja(.04, .25, 6, mt(0xffb547, .6), S1, 0, alto(0, 0) + 1.6, 0);
let x = -3, vel = 1;
const t1 = { S:S1, brillo:.03, k:'La meta', v:{ p:[7, 3.2, 12], t:[-.5, .8, 0], near:.05, far:3000, min:2, max:50, k:1.6 },
  html:`<h3>El maratón más lento de la historia</h3><p>Un maratón mide <b>42,195 km</b>. El <b>24 de marzo de 2015</b>, el rover <b>Opportunity</b> pasó esa distancia en Marte. Había llegado en enero de 2004: le tomó <b>11 años y 2 meses</b>.</p><p>¿Por qué tanto? No era lento por gusto: se detenía semanas a estudiar piedras, esperaba que pasaran los inviernos y las tormentas, y en Marte no hay atajos.</p><p>Siguió andando hasta <b>45,16 km</b>, un récord de distancia en otro mundo que duró años.</p><div id="cu"></div>${kv({ 'Maratón': '24 mar 2015', 'Tiempo': '11 años y 2 meses', 'Total recorrido': '45,16 km', 'Rapidez máxima': 'unos 5 cm por segundo' })}${nota('fechas y distancias (NASA). Las cuentas de abajo salen de esos números.')}${mas(['../tormenta/', 'La tormenta de 2018 y su camino'], ['../spirit-troy/', 'Liberar al Spirit'])}${fuentes(F)}`,
  mandos:chips('ve', [['1', 'Rapidez real: 5 cm/s'], ['20', '20 veces más rápido']], '1'), liga(){ alElegir('ve', k => vel = +k);
    $('cu').innerHTML = `<p><b>Cuentas:</b><br>• A su máxima rapidez, sin parar nunca, el maratón le habría tomado <b>${num(42195/.05/86400, 1)} días</b>.<br>• Una persona caminando a 5 km por hora tarda unas <b>${num(42.195/5, 1)} horas</b>.<br>• Los corredores más rápidos lo hacen en unas <b>2 horas</b>.</p>`; },
  paso(dt, s, a){ x += dt*.05*vel; if (x > 6) x = -3; op.position.set(x, alto(x, 0), 0); op.rotation.y = PI/2; cinta.visible = x < -.6; a.msg(x < -.6 ? 'Llegando a la meta' : '¡Maratón!', `A 5 cm por segundo${vel > 1 ? ', aquí 20 veces más rápido' : ''}.`); },
  etq:[['Opportunity', '', () => op.position.clone().add(V(0, 2.1, 0)), null, 0], ['Meta: 42,195 km', '', V(0, alto(0, 0) + 2.5, 0), null, 0]] };
pagina({ meta:t1 }, 'meta');
