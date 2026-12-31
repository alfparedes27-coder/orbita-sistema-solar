// Hiten (Japón, 1990-1993): la primera nave en llegar a la Luna por un camino de baja energía y la primera en frenar con el aire de la Tierra.
// Fechas y cifras de Wikipedia. El camino es el esquema de luna/camino-largo.js; el frenado es un dibujo con la altura y la cifra publicadas.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { caminoLargo } from '../camino-largo.js';
const PI = Math.PI, F = [['Wikipedia · Hiten', 'https://en.wikipedia.org/wiki/Hiten_(spacecraft)'], ['JAXA · Hiten (MUSES-A)', 'https://www.isas.jaxa.jp/en/missions/spacecraft/past/hiten.html']];

/* ---------- 1 · el camino largo ---------- */
const S1 = escena({ sol:[1, .3, 0], luz:3, cielo:.2, astros:6000 }), C1 = caminoLargo(S1);
let u1 = 0, dir1 = false;
const t1 = { S:S1, brillo:0, k:'El camino largo', v:{ p:[75, 250, 110], t:[70, 0, -5], near:.05, far:5000, min:10, max:800, k:1.7 },
  html:`<h3>Llegar a la Luna casi sin combustible</h3><p><b>Hiten</b> fue la primera nave de <b>Japón</b> a la Luna. Salió el <b>24 de enero de 1990</b>, pesaba 197 kg y llevaba una nave chiquita, <b>Hagoromo</b>, que soltó al pasar junto a la Luna. A Hagoromo se le dañó el radio y nunca se supo si quedó dando vueltas a la Luna.</p><p>Hiten casi no tenía combustible para frenar en la Luna. Entonces <b>Edward Belbruno</b>, del JPL, propuso un camino raro: alejarse <b>mucho más allá de la Luna</b>, dejar que el tirón del Sol la frene y la devuelva, y llegar a la Luna tan despacio que la Luna la atrapara sola. Tardaba <b>unos cinco meses</b> en vez de tres días.</p><p>Funcionó: el <b>2 de octubre de 1991</b> la Luna la atrapó. Era la primera vez que se usaba un camino así, y hoy lo usan otras naves.</p>${kv({ 'Salió': '24 ene 1990', 'Masa': '197 kg', 'La Luna la atrapó': '2 oct 1991', 'Camino directo': 'unos 3 días', 'Camino largo': 'unos 5 meses' })}${nota('las fechas y que el camino largo tardaba unos cinco meses. El dibujo es un esquema de cómo son estos caminos; el de Hiten real tuvo además varias pasadas cerca de la Luna.')}${mas(['../capstone/', 'CAPSTONE, 2022'], ['../danuri/', 'Danuri, 2022'])}${fuentes(F)}`,
  mandos:chips('cm', [['largo', 'Camino largo'], ['corto', 'Camino directo']], 'largo'),
  liga(){ alElegir('cm', k => { dir1 = k === 'corto'; u1 = 0; }); }, entra(){ u1 = 0; dir1 = false; },
  paso(dt, s, a){ u1 += dt/(dir1 ? 4 : 18); if (u1 > 1.15) u1 = 0; C1.avanza(u1, dir1); a.msg(dir1 ? 'Camino directo: unos 3 días' : 'Camino largo: unos 5 meses', dir1 ? 'Rápido, pero al llegar hay que frenar fuerte, con mucho combustible.' : u1 < .5 ? 'Se aleja mucho más allá de la Luna…' : u1 < 1 ? '…el Sol la frena y la devuelve…' : '…y la Luna la atrapa casi sola.'); },
  etq:[...C1.etq, ['Hiten', '', () => C1.nave.position.clone().add(V(0, 4, 0)), null, 0]] };

/* ---------- 2 · frenar con el aire ---------- */
const S2 = escena({ sol:[.7, .5, .6], luz:3, cielo:.2, astros:5000 }), R2 = 40, ti2 = mundo('tierra-dia.webp', R2, { seg:128 }); S2.add(ti2);
const aire = mesh(new THREE.SphereGeometry(R2*1.035, 96, 48), new THREE.MeshBasicMaterial({ color:0x6fb4ff, transparent:true, opacity:.18, side:THREE.BackSide, blending:THREE.AdditiveBlending, depthWrite:false }), S2, 0, 0, 0);
const e0 = .8, e1 = .76; let ee = e0, t2t = 0;
const orb = linea(Array.from({ length:257 }, () => V()), 0xffb547, .7); orb.frustumCulled = false; S2.add(orb);
const nav2 = punto(0xffffff, 8, true); S2.add(nav2); const chis = punto(0xff9a50, 16, true); S2.add(chis);
function elipse(e){ const rp = R2*(1 + 125.5/6371), a = rp/(1 - e); return (th) => { const r = a*(1 - e*e)/(1 + e*Math.cos(th)); return V(-r*Math.cos(th), 0, r*Math.sin(th)); }; }
const t2 = { S:S2, brillo:0, k:'Frenar con el aire', v:{ p:[120, 380, 260], t:[140, 0, 0], near:.05, far:8000, min:50, max:1500, k:1.7 },
  html:`<h3>Rozar el aire para frenar</h3><p>El <b>19 de marzo de 1991</b> Hiten hizo algo que ninguna nave de espacio lejano había hecho: pasó por el <b>aire de arriba de la Tierra</b>, a <b>125,5 km</b> de altura, a propósito.</p><p>El roce con ese aire finísimo la <b>frenó un poquito</b>, y con eso el punto más lejano de su órbita bajó <b>8665 km</b>, sin gastar combustible. Lo repitió el 30 de marzo.</p><p>Ese truco se llama <b>aerofrenado</b>, y después lo usaron naves en Venus y en Marte.</p>${kv({ 'Primer aerofrenado': '19 mar 1991', 'Altura': '125,5 km', 'El punto lejano bajó': '8665 km', 'Segundo': '30 mar 1991' })}${nota('las fechas, la altura y la cifra. La órbita está dibujada achicada y la capa de aire, exagerada para que se vea.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ot">Otra vez</button>`,
  liga(){ $('ot').onclick = () => { ee = e0; t2t = 0; }; }, entra(){ ee = e0; t2t = 0; },
  paso(dt, s, a){ t2t += dt; const per = 8, th = ((t2t % per)/per)*2*PI - PI, f = elipse(ee); orb.geometry.setFromPoints(Array.from({ length:257 }, (_, k) => f(k/256*2*PI - PI))); const p = f(th*Math.abs(th)/PI); nav2.position.copy(p);
    const roza = p.length() < R2*1.04; chis.visible = roza; chis.position.copy(p); if (roza && ee > e1) ee -= dt*.01;
    a.msg('19 de marzo de 1991', roza ? 'Rozando el aire a 125,5 km: se frena un poquito.' : ee < e0 - .005 ? 'La órbita quedó más chica sin gastar combustible.' : 'Bajando hacia la Tierra…'); },
  etq:[['Tierra', '', V(0, R2 + 4, 0), null, 0], ['Hiten', '', () => nav2.position.clone().add(V(0, 5, 0)), null, 0]] };

pagina({ camino:t1, frenado:t2 }, 'camino');
