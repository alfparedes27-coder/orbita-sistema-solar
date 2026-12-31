// Telstar 1 (10 jul 1962): la primera televisión en vivo entre América y Europa (23 jul 1962). Cifras de Wikipedia.
// Órbita 952 × 5933 km, 44,8°, 2 h 37 min. Las estaciones: Andover (EE. UU.), Goonhilly (Inglaterra) y Pleumeur-Bodou (Francia). Cuándo se ven las dos a la vez se calcula aquí con esa órbita (orientación aproximada).
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { orbitaTierra } from '../orbita-tierra.js';
const PI = Math.PI, D = PI/180, F = [["Jonathan McDowell · Catálogo general de objetos espaciales", "https://planet4589.org/space/gcat/"], ['Wikipedia · Telstar 1', 'https://en.wikipedia.org/wiki/Telstar_1']];
const latlon = (la, lo, r) => V(r*Math.cos(la*D)*Math.cos(lo*D), r*Math.sin(la*D), -r*Math.cos(la*D)*Math.sin(lo*D));

/* ---------- 1 · la transmisión ---------- */
const S1 = escena({ sol:[.3, .5, 1], luz:3, cielo:.2, astros:6000 }), O = orbitaTierra(S1, { perigeo:952, apogeo:5933, inc:44.8, periodo:157, w:2.2 });
const ts = mesh(new THREE.SphereGeometry(.3, 24, 16), mt(0xcfd3da, .3, .8), S1, 0, 0, 0);
const EST = [['Andover', 44.6, -70.7, 0xffb547], ['Goonhilly', 50.05, -5.18, 0x7fd8ff], ['Pleumeur-Bodou', 48.8, -3.5, 0x9fffb0]].map(([n, la, lo, c]) => { const p = punto(c, .8, true), q = latlon(la, lo, 6.45); p.position.copy(q); O.ti.add(p); const l = linea([V(), V()], c, .9); l.frustumCulled = false; S1.add(l); return { n, q, l }; });
let t1 = 0, junto = 0, ventana = 0, ult = 0;
const t1o = { S:S1, brillo:.6, k:'En vivo', v:{ p:[8, 14, 18], t:[0, 3, 0], near:.02, far:5000, min:8, max:200, k:1.7 },
  html:`<h3>La primera televisión entre continentes</h3><p><b>Telstar 1</b> salió el <b>10 de julio de 1962</b>. Era una esfera de 88 cm cubierta de paneles solares, con un radio que <b>recibía</b> la señal de televisión desde una antena gigante en <b>Andover</b> (Estados Unidos), la <b>amplificaba</b> y la <b>reenviaba</b> a Europa.</p><p>El <b>23 de julio de 1962</b> hubo la primera transmisión <b>en vivo y pública</b> entre América y Europa: la vieron en Inglaterra (<b>Goonhilly</b>) y en Francia (<b>Pleumeur-Bodou</b>).</p><p>Pero había un problema: Telstar daba la vuelta a la Tierra en 2 horas y media, así que solo servía cuando <b>las dos antenas lo veían a la vez</b>, un ratito en cada vuelta. Mira cuánto dura cada ventana.</p>${kv({ 'Salió': '10 jul 1962', 'Tamaño': '88 cm, 77 kg', 'Órbita': 'de 952 a 5933 km', 'Una vuelta': '2 h 37 min', 'Primera transmisión pública': '23 jul 1962' })}${nota('las cifras. Cuánto dura cada ventana se calcula aquí con la forma de la órbita y una orientación aproximada: puede no coincidir con las de 1962.')}${mas(['../echo-1/', 'Echo 1, el globo espejo'], ['../syncom/', 'Syncom: el satélite que no se mueve'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt*240; const p = O.en(t1); ts.position.copy(p); O.gira(t1 + 50000);
    const ve = EST.map(e => { const w = e.q.clone().applyMatrix4(O.ti.matrixWorld); const ok = w.clone().normalize().dot(p.clone().sub(w).normalize()) > .02; e.l.geometry.setFromPoints(ok ? [w, p] : [w, w]); return ok; });
    const on = ve[0] && (ve[1] || ve[2]); if (on){ junto += dt*240; ult = junto; } else if (junto > 0){ ventana = junto; junto = 0; }
    a.msg(on ? '¡En vivo entre América y Europa!' : 'Sin conexión', on ? `Ventana abierta: ${num(junto/60)} minutos.` : ventana ? `La última ventana duró unos ${num(ventana/60)} minutos. Esperando la próxima…` : 'Esperando que Andover y Europa lo vean a la vez. Pasan 4 minutos por segundo.'); },
  etq:[['Telstar', '', () => ts.position.clone().add(V(0, .8, 0)), null, 0], ...EST.map(e => [e.n, '', () => e.q.clone().applyMatrix4(O.ti.matrixWorld).multiplyScalar(1.06), null, 0])] };

/* ---------- 2 · el apagón ---------- */
const S2 = escena({ sol:[.3, .5, 1], luz:3, cielo:.2, astros:6000 }), O2 = orbitaTierra(S2, { perigeo:952, apogeo:5933, inc:44.8, periodo:157, w:2.2 });
const cint = new THREE.Mesh(new THREE.TorusGeometry(9, 2.4, 24, 96), new THREE.MeshBasicMaterial({ color:0xff7a59, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending })); cint.rotation.x = PI/2; S2.add(cint);
const ts2 = mesh(new THREE.SphereGeometry(.3, 24, 16), mt(0xcfd3da, .3, .8), S2, 0, 0, 0);
const PA = [['Julio a noviembre de 1962', 'Telstar funciona: televisión, teléfono y datos entre continentes.', 0], ['9 de julio de 1962', 'Un día antes de su lanzamiento, Estados Unidos hizo explotar una bomba atómica a 400 km de altura (prueba Starfish Prime). Llenó el espacio cercano de partículas con mucha energía.', .5], ['23 de noviembre de 1962', 'Esa radiación daña la electrónica de Telstar: deja de obedecer las órdenes.', .4], ['21 de febrero de 1963', 'Después de un arreglo de unas semanas, se apaga para siempre. Sigue en órbita, mudo.', .2]];
let k2 = 0, t2 = 0, tt = 0;
const t2o = { S:S2, brillo:.6, k:'El apagón', v:{ p:[6, 16, 24], t:[0, 0, 0], near:.02, far:5000, min:8, max:200, k:1.7 },
  html:`<h3>Lo apagó una bomba</h3><p>Telstar funcionó solo unos meses. Toca «Siguiente» para ver qué pasó.</p><p id="px"></p>${nota('las fechas de Wikipedia. La nube de partículas de la explosión es un dibujo de la idea, no su forma real.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="sg">Siguiente</button>`,
  liga(){ $('sg').onclick = () => { k2 = (k2 + 1) % 4; t2 = 0; }; }, entra(){ k2 = 0; t2 = 0; },
  paso(dt, s, a){ t2 += dt; tt += dt*240; if (t2 > 8){ k2 = (k2 + 1) % 4; t2 = 0; } const p = PA[k2]; cint.material.opacity += (p[2] - cint.material.opacity)*Math.min(1, dt*2); ts2.position.copy(O2.en(tt)); O2.gira(tt);
    ts2.material.emissive.set(k2 >= 2 ? 0x000000 : 0x223344); const e = $('px'); if (e && e._k !== k2){ e._k = k2; e.innerHTML = `<b>${p[0]}.</b> ${p[1]}`; } a.msg(p[0], p[1]); },
  etq:[['Telstar', '', () => ts2.position.clone().add(V(0, .8, 0)), null, 0]] };

pagina({ envivo:t1o, apagon:t2o }, 'envivo');
