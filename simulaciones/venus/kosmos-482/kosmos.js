// Kosmos 482: la nave soviética para Venus que se quedó dando vueltas a la Tierra de 1972 a 2025. Fechas y cifras de Wikipedia.
// Órbita inicial 210 × 9800 km a 51,95°; el módulo de bajada (unos 495 kg) cayó el 10 may 2025 en el océano Índico. La órbita se encogió poco a poco: su forma en cada año es un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, D = PI/180, F = [["Marco Langbroek · El seguimiento de la caída", "https://sattrackcam.blogspot.com/"], ['Wikipedia · Kosmos 482', 'https://en.wikipedia.org/wiki/Kosmos_482']];
const RT = 6.371;   // 1 unidad = 1000 km
function capsula(){ const g = new THREE.Group(); mesh(new THREE.SphereGeometry(.5, 24, 16), mt(0x8a8a80, .6, .5), g, 0, 0, 0); mesh(new THREE.TorusGeometry(.5, .08, 8, 32), mt(0x5a5a52, .7, .4), g, 0, 0, 0).rotation.x = PI/2; return g; }
const elipse = (rp, ra, inc) => { const a = (rp + ra)/2, e = (ra - rp)/(ra + rp); return { a, e, p:(th) => { const r = a*(1 - e*e)/(1 + e*Math.cos(th)); return V(r*Math.cos(th), r*Math.sin(th)*Math.sin(inc), r*Math.sin(th)*Math.cos(inc)); } }; };
const kep = (o, M) => { let E = M; for (let i = 0; i < 30; i++) E -= (E - o.e*Math.sin(E) - M)/(1 - o.e*Math.cos(E)); return 2*Math.atan2(Math.sqrt(1 + o.e)*Math.sin(E/2), Math.sqrt(1 - o.e)*Math.cos(E/2)); };

/* ---------- 1 · el error de 1972 ---------- */
const S1 = escena({ sol:[1, .3, .5], luz:3, cielo:.15, astros:6000 }), ti = mundo('tierra-dia.webp', RT, { seg:96 }); S1.add(ti);
const O72 = elipse(RT + .21, RT + 9.8, 51.95*D); S1.add(linea(Array.from({ length:361 }, (_, k) => O72.p(k/360*2*PI)), 0xffb547, .7));
const esc = linea(Array.from({ length:100 }, (_, k) => { const u = k/99; return O72.p(-.2 + u*2.6).multiplyScalar(1 + u*u*2.2); }), 0x7fd8ff, .5, .5); S1.add(esc);
const c1 = capsula(); S1.add(c1); let M1 = 0;
const t1 = { S:S1, brillo:0, k:'El error', v:{ p:[10, 22, 38], t:[2, 0, 0], near:.05, far:5000, min:8, max:300, k:1.7 },
  html:`<h3>Un reloj mal puesto</h3><p>El <b>31 de marzo de 1972</b> la Unión Soviética lanzó desde Baikonur una nave hermana de la <b>Venera 8</b>, rumbo a Venus. La última etapa del cohete tenía que encenderse para sacarla de la Tierra, pero su reloj estaba <b>mal programado</b> y se apagó antes de tiempo.</p><p>La nave no escapó: quedó dando vueltas a la Tierra en una órbita estirada, de <b>210 a 9800 km</b>. Como no llegó a ningún lado, le pusieron un nombre de satélite: <b>Kosmos 482</b>.</p><p>Celeste: por dónde debía irse. Naranja: dónde se quedó.</p>${kv({ 'Lanzamiento': '31 mar 1972, Baikonur', 'Qué falló': 'el reloj de la última etapa', 'Órbita': 'de 210 a 9800 km', 'Inclinación': '52°' })}${nota('la fecha, la falla y la órbita. El camino celeste de escape es un dibujo.')}${mas(['../venera13/', 'Venera 13, la que sí llegó (1982)'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ M1 += dt*.6; c1.position.copy(O72.p(kep(O72, M1))); ti.rotation.y = s*.05; a.msg('Atrapada', 'Kosmos 482 da vueltas a la Tierra en vez de ir a Venus.'); },
  etq:[['Kosmos 482', '', () => c1.position.clone().add(V(0, 1.2, 0)), null, 0], ['debía irse por aquí', '', () => O72.p(2.4).multiplyScalar(3.2), null, 0]] };

/* ---------- 2 · 53 años después ---------- */
const S2 = escena({ sol:[1, .3, .5], luz:3, cielo:.15, astros:6000 }), ti2 = mundo('tierra-dia.webp', RT, { seg:96 }); S2.add(ti2);
const lin2 = linea(Array.from({ length:361 }, () => V()), 0xffb547, .7); lin2.frustumCulled = false; S2.add(lin2);
const c2 = capsula(); S2.add(c2); const fuego = punto(0xff9a50, 2, true); S2.add(fuego);
let anio = 1972, M2 = 0, corre = true;
const t2 = { S:S2, brillo:0, k:'La caída', v:{ p:[10, 18, 30], t:[1, 0, 0], near:.05, far:5000, min:8, max:300, k:1.7 },
  html:`<h3>Hecha para Venus, cayó en la Tierra</h3><p>El aire de arriba de la Tierra frenaba la nave un poquito en cada vuelta. La órbita se fue <b>encogiendo</b> durante <b>53 años</b>.</p><p>La parte que iba a bajar en Venus, de unos <b>495 kg</b>, estaba hecha para aguantar un golpe de 300 veces su peso y una presión de <b>100 veces</b> la de la Tierra. Por eso muchos pensaban que podía llegar entera al suelo.</p><p>Cayó el <b>10 de mayo de 2025</b>: según la agencia rusa, a las 06:24 UTC en el océano <b>Índico</b>, al oeste de Yakarta. Se calcula que llegó a unos 65 a 70 metros por segundo.</p>${kv({ 'Cayó': '10 may 2025, 06:24 UTC', 'Dónde': 'océano Índico, al oeste de Yakarta', 'Masa del módulo': 'unos 495 kg', 'Hecho para aguantar': '100 veces la presión de la Tierra', 'Velocidad al caer': 'unos 65 a 70 m/s (estimada)' })}${nota('las fechas y las cifras de Wikipedia. Cómo se encogió la órbita año a año es un dibujo; no se vio dónde cayó, lo dice el cálculo de la agencia rusa.')}${fuentes(F)}`,
  mandos:`<input type="range" id="an" min="1972" max="2025.36" step=".01" value="1972" aria-label="Año" style="width:100%"><button class="chip" id="p2">❚❚ Pausa</button>`,
  liga(){ $('an').oninput = () => { anio = +$('an').value; corre = false; }; $('p2').onclick = () => { corre = !corre; }; }, entra(){ anio = 1972; corre = true; },
  paso(dt, s, a){ if (corre){ anio += dt*4; if (anio > 2026.5) anio = 1972; $('an').value = Math.min(anio, 2025.36); } $('p2').textContent = corre ? '❚❚ Pausa' : '▶ Andar';
    const u = lim((anio - 1972)/53.36, 0, 1), ra = RT + .21 + 9.59*Math.pow(1 - u, .7), O = elipse(RT + .21 - .1*u, ra, 51.95*D); lin2.geometry.setFromPoints(Array.from({ length:361 }, (_, k) => O.p(k/360*2*PI)));
    M2 += dt*(1 + u*4); const p = O.p(kep(O, M2)); c2.position.copy(p); const cae = anio >= 2025.35; fuego.visible = cae; fuego.position.copy(p); ti2.rotation.y = s*.05;
    a.msg(cae ? '10 de mayo de 2025' : `Año ${Math.floor(Math.min(anio, 2025))}`, cae ? 'Entra al aire de la Tierra y cae en el océano Índico.' : `El punto más lejano: unos ${num((ra - RT)*1000)} km. Se va encogiendo.`); },
  etq:[['Kosmos 482', '', () => c2.position.clone().add(V(0, 1.2, 0)), null, 0]] };

pagina({ error:t1, caida:t2 }, 'error');
