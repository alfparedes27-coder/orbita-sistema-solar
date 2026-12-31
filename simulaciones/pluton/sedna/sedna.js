// Sedna: el mundo rojo que tarda unos 11 400 años en dar una vuelta. Cifras de Wikipedia: perihelio 76,19 UA, afelio 937 UA, e = 0,8496, unos 1000 km, giro de unas 10 h. Próximo perihelio hacia 2076.
// La órbita se dibuja con su forma real pero en el plano de los planetas y con una orientación aproximada.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Brown 2004 · El descubrimiento de Sedna (ApJ)", "https://doi.org/10.1086/422095"], ['Wikipedia · Sedna', 'https://en.wikipedia.org/wiki/Sedna_(dwarf_planet)']];
const q = 76.19, Q = 937, a = (q + Q)/2, e = (Q - q)/(Q + q), P = 11400, TP = 2076.5;
const pos = (anio) => { let M = 2*PI*(anio - TP)/P; M = ((M + PI) % (2*PI) + 2*PI) % (2*PI) - PI; let E = M; for (let i = 0; i < 60; i++) E -= (E - e*Math.sin(E) - M)/(1 - e*Math.cos(E)); return V(a*(Math.cos(E) - e), 0, -a*Math.sqrt(1 - e*e)*Math.sin(E)); };

/* ---------- 1 · su órbita gigante ---------- */
const S1 = escena({ sol:[0, 1, 0], luz:0, cielo:.4, astros:7000 }), K = .1;
S1.add(punto(0xffe9b0, 2, true));
for (const [r, c] of [[30.1, 0x6f8cff], [39.5, 0xc9b9a6]]) S1.add(linea(Array.from({ length:129 }, (_, k) => V(Math.cos(k/128*2*PI)*r*K, 0, Math.sin(k/128*2*PI)*r*K)), c, .5));
S1.add(linea(Array.from({ length:721 }, (_, k) => { let E = k/720*2*PI; return V(a*(Math.cos(E) - e)*K, 0, -a*Math.sqrt(1 - e*e)*Math.sin(E)*K); }), 0xff7a59, .7));
const se = punto(0xff7a59, 1.4, true); S1.add(se);
let anio = 2026, corre = false;
const t1 = { S:S1, k:'Su órbita', v:{ p:[-43, 120, 70], t:[-43, 0, 0], near:.05, far:5000, min:5, max:900, k:1.7 },
  html:`<h3>Una vuelta cada 11 000 años</h3><p><b>Sedna</b> fue descubierta el <b>14 de noviembre de 2003</b> por Michael Brown, Chad Trujillo y David Rabinowitz, con un telescopio de Palomar, en California. Le pusieron el nombre de una diosa del mar de los inuit, porque vive en lo más frío y lejano.</p><p>Su órbita es enorme y estirada: lo más cerca del Sol que llega es <b>76 veces</b> la distancia de la Tierra (más del doble que Neptuno), y lo más lejos, <b>937 veces</b>. Tarda unos <b>11 400 años</b> en dar una vuelta.</p><p>Ahora mismo está cerca de su punto más cercano: llegará a él hacia <b>2076</b>. Por eso la pudimos encontrar: casi todo el tiempo está demasiado lejos para verla.</p>${kv({ 'Más cerca del Sol': '76 UA (hacia 2076)', 'Más lejos': '937 UA', 'Una vuelta': 'unos 11 400 años', 'Descubierta': '14 nov 2003' })}${nota('las distancias, el período y la fecha. La órbita tiene su forma real, pero está puesta en el plano de los planetas y con una orientación aproximada; el lugar de Sedna en cada año es un cálculo con esas cifras.')}${mas(['../', 'Plutón y New Horizons'], ['../makemake/', 'Makemake y su luna oscura'])}${fuentes(F)}`,
  mandos:`<input type="range" id="an" min="-9000" max="13000" step="10" value="2026" aria-label="Año" style="width:100%"><button class="chip" id="p1">▶ Andar</button>`,
  liga(){ $('an').oninput = () => { anio = +$('an').value; corre = false; }; $('p1').onclick = () => corre = !corre; }, entra(){ anio = 2026; },
  paso(dt, s, a){ if (corre){ anio += dt*400; if (anio > 13000) anio = -9000; $('an').value = anio; } $('p1').textContent = corre ? '❚❚ Pausa' : '▶ Andar'; const p = pos(anio); se.position.copy(p).multiplyScalar(K);
    a.msg(anio < 0 ? `Año ${Math.round(-anio)} antes de Cristo` : `Año ${Math.round(anio)}`, `Sedna a ${num(p.length())} UA del Sol.`); },
  etq:[['Sol', '', V(0, 1.4, 0), null, 0], ['Neptuno', '', V(0, .6, 30.1*K), null, 0], ['Sedna', '', () => se.position.clone().add(V(0, 2, 0)), null, 0]] };

/* ---------- 2 · roja y chiquita ---------- */
const S2 = escena({ sol:[1, .3, .6], luz:3, cielo:.15, astros:5000 });
const sed = mesh(new THREE.SphereGeometry(.5, 64, 32), mt(0xa0452c, .85), S2, 0, 0, 0);
const plu = mundo('pluton.webp', 1.19, { seg:64 }); plu.position.set(-3, 0, 0); S2.add(plu); const lun = mundo('luna.webp', 1.737, { seg:64 }); lun.position.set(3.6, 0, 0); S2.add(lun);
const t2 = { S:S2, brillo:0, k:'Roja y chiquita', v:{ p:[.3, 1.5, 13], t:[.3, 0, 0], near:.05, far:500, min:3, max:60, k:2 },
  html:`<h3>Casi tan roja como Marte</h3><p>Sedna mide unos <b>1000 km</b>: menos de la mitad que Plutón. Es uno de los objetos <b>más rojos</b> que se conocen, casi tan rojo como Marte. Ese color probablemente viene de hielos cambiados por la luz durante muchísimo tiempo, como la mancha de Caronte.</p><p>Da una vuelta sobre sí misma en unas <b>10 horas</b>.</p>${kv({ 'Diámetro': 'unos 1000 km', 'Gira cada': 'unas 10 horas', 'Color': 'de lo más rojo que se conoce' })}${nota('el tamaño, el giro y el color, a la misma escala que Plutón y la Luna. El color exacto y la superficie de Sedna son un dibujo: nadie la ha visto de cerca.')}${mas(['../caronte-polo/', 'El polo rojo de Caronte'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ sed.rotation.y = s*.3; plu.rotation.y = s*.05; lun.rotation.y = s*.02; a.msg('A la misma escala', 'Plutón (2377 km), Sedna (unos 1000 km) y la Luna (3475 km).'); },
  etq:[['Plutón', '', V(-3, 1.6, 0), null, 0], ['Sedna', '', V(0, .9, 0), null, 0], ['Luna', '', V(3.6, 2.1, 0), null, 0]] };

pagina({ orbita:t1, roja:t2 }, 'orbita');
