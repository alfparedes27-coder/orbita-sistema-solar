// Cometa ISON (C/2012 S1). Wikipedia: descubierto el 21 sep 2012 por Vitali Nevski y Artiom Novichonok; perihelio 28 nov 2013 a 0,0124 UA (2,68 radios del Sol);
// se deshizo; dado por desaparecido el 2 dic 2013. Elementos: q = 0,01244, i = 62,4° (Wikipedia); Ω = 295,65°, ω = 345,56° (MPC, de memoria; comprobado: lo más cerca de la Tierra sale el 26 dic 2013 a 0,429 UA).
import { V, kv, fuentes, nota, mas, pagina, escena, lim } from '../../comun/sondas.js';
import { orbita, viaje, cerca } from '../brillantes.js';
const F = [['Wikipedia · C/2012 S1 (ISON)', 'https://en.wikipedia.org/wiki/C/2012_S1_(ISON)'], ['Astronomy Engine · la Tierra', 'https://github.com/cosinekitty/astronomy']];
const T = Date.parse('2013-11-28T18:45:00Z'), orb = orbita({ q:.01244, i:62.4, O:295.65, w:345.56, T });
const extra = (t) => t > T + 2*3600e3 ? ' Ya no queda núcleo: solo una nube de polvo que se apaga.' : '';
const S1 = escena({ sol:[0, 1, 0], luz:0, cielo:.4, astros:6000 }), v1 = viaje(S1, { orb, ini:Date.parse('2013-10-01'), fin:Date.parse('2014-01-15'), hoy:Date.parse('2013-11-20'), E:12, extra });
const t1 = { S:S1, k:'El viaje', v:{ p:[0, 16, 14], t:[0, 0, 0], near:.05, far:3000, min:2, max:200, k:1.5 }, ...v1,
  html:`<h3>Rozar el Sol</h3><p>Lo descubrieron <b>Vitali Nevski</b> (Bielorrusia) y <b>Artiom Novichonok</b> (Rusia) el <b>21 de septiembre de 2012</b>, con un telescopio de la red ISON. Venía de la nube de Oort, por primera vez.</p><p>Iba a pasar <b>rozando el Sol</b>: el <b>28 de noviembre de 2013</b>, a 1,9 millones de km del centro del Sol: apenas 1,2 millones de km sobre su superficie. Muchos esperaban «el cometa del siglo».</p><p>Mueve la fecha hasta el 28 de noviembre y un poco después.</p>${kv({ 'Descubierto': '21 sep 2012', 'Más cerca del Sol': '28 nov 2013', 'Distancia': '0,0124 UA (1,9 millones de km)', 'Dado por perdido': '2 dic 2013' })}${nota('fechas y distancia (Wikipedia). La orientación de la órbita es la publicada por el Centro de Planetas Menores, comprobada con su paso cerca de la Tierra.')}${mas(['../mcnaught/', 'McNaught, 2007'], ['../../sol/soho-rescate/', 'SOHO, que lo vio deshacerse'])}${fuentes(F)}` };
const S2 = escena({ luz:0, cielo:.2, astros:5000 }), c = cerca(S2, { curva:.3 }); let u = 0;
const t2 = { S:S2, k:'Se deshizo', v:{ p:[12, 3, 46], t:[12, 3, 0], near:.05, far:3000, min:5, max:200, k:1.5 },
  html:`<h3>Lo que pasó junto al Sol</h3><p>Cuando se acercaba al Sol, los telescopios <b>SOHO</b> y <b>SDO</b> lo seguían. El calor y la fuerza del Sol fueron demasiado: el núcleo, de poco más de un kilómetro, <b>se rompió</b>.</p><p>Por un momento algo salió del otro lado y hubo esperanza. Pero era solo una nube de polvo que se fue apagando. El <b>2 de diciembre</b> lo dieron por desaparecido.</p><p>Mira cómo el núcleo se apaga y la cola queda sola.</p>${nota('lo que pasó (Wikipedia). La animación es un dibujo.')}${fuentes(F)}`,
  entra(){ u = 0; },
  paso(dt, s, a){ u = (u + dt/10) % 1; const k = lim(1.4 - u*1.8, 0, 1); c.halo.lookAt(a.cam.position); c.halo.material.uniforms.uK.value = .9*k; c.coma.material.opacity = k; c.coma.visible = k > .02; c.ion.material.uniforms.uK.value = k; c.pol.material.uniforms.uK.value = .4 + .6*(1 - u*.7); c.pol.position.x = u*8; c.paso(s);
    a.msg(u < .3 ? 'Llega al Sol' : u < .6 ? 'El núcleo se rompe' : 'Queda solo polvo', u < .3 ? 'Brilla cada vez más.' : u < .6 ? 'El calor lo deshace.' : 'Una nube que se apaga.'); },
  etq:[['Núcleo', '', V(0, 2.5, 0), null, 0]] };
pagina({ viaje:t1, deshizo:t2 }, 'viaje');
