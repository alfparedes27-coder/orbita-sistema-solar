// Lunar Orbiter 1 (1966): la primera foto de la Tierra vista desde cerca de la Luna (23 ago 1966) y el laboratorio de fotos que llevaba adentro.
// Fechas y cifras de Wikipedia. Escena: la Luna y la Tierra con sus mapas; el ángulo y la iluminación de la foto son aproximados. El laboratorio es un esquema.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, barra, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Lunar and Planetary Institute · Todas las fotos del Lunar Orbiter", "https://www.lpi.usra.edu/resources/lunarorbiter/"], ['Wikipedia · Lunar Orbiter 1', 'https://en.wikipedia.org/wiki/Lunar_Orbiter_1'], ['NASA · Programa Lunar Orbiter', 'https://science.nasa.gov/mission/lunar-orbiter-1/']];

/* ---------- 1 · la foto: la Tierra sobre el borde de la Luna ---------- */
const S1 = escena({ sol:[.7, .35, .6], luz:3.4, cielo:0, astros:6000 });
const luna = mundo('luna.webp', 100, { seg:160 }); luna.position.set(0, -101.2, 0); S1.add(luna);
const tierra = mundo('tierra-dia.webp', 6.3, { seg:64 }); tierra.position.set(0, 2.2, -380); tierra.rotation.y = 2.2; S1.add(tierra);
let revela = 0, quiere = false;
const t1 = { S:S1, brillo:0, k:'La foto', v:{ p:[0, -.75, 6], t:[0, -2.2, -54], near:.01, far:5000, min:1, max:100, k:1 },
  html:`<h3>La Tierra vista desde la Luna, por primera vez</h3><p>El <b>Lunar Orbiter 1</b> salió el 10 de agosto de 1966 y llegó a la Luna el 14. Su trabajo era fotografiar lugares lisos donde pudieran bajar las naves Surveyor y después los astronautas del Apolo.</p><p>El <b>23 de agosto de 1966</b> los ingenieros lo giraron para que mirara hacia atrás, al borde de la Luna, y sacó la <b>primera foto de la Tierra</b> tomada desde cerca de la Luna. Dos días después sacó otra.</p><p>Toca «Revelar la foto»: así llegó, en blanco y negro y en franjas.</p>${kv({ 'Salió': '10 ago 1966', 'Llegó a la Luna': '14 ago 1966', 'La foto de la Tierra': '23 ago 1966', 'Fotos de la Luna': '42 de alta y 187 de media resolución' })}${nota('las fechas y las cifras. La vista es como con un teleobjetivo. La escena es un dibujo con los mapas de la Luna y la Tierra: el ángulo, la parte iluminada y las franjas no son las de la foto real.')}${mas(['../apolo-8/', 'Apolo 8 y la salida de la Tierra (1968)'], ['../../primeras-fotos/', 'Las primeras fotos'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="rv">Revelar la foto</button><button class="chip" id="cl" style="margin-left:6px">En colores</button>`,
  liga(){ $('rv').onclick = () => { quiere = true; revela = 0; }; $('cl').onclick = () => { quiere = false; revela = 0; }; },
  entra(){ quiere = false; revela = 0; },
  paso(dt, s, a){ if (a.cam.fov !== 14){ a.cam.fov = 14; a.cam.updateProjectionMatrix(); } tierra.rotation.y += dt*.01; const cv = $('cv'); if (quiere){ revela = Math.min(1, revela + dt*.25); const k = Math.floor(revela*3 + .999); cv.style.filter = 'grayscale(1) contrast(1.35)'; cv.style.clipPath = revela < 1 ? `inset(0 ${100 - revela*100}% 0 0)` : 'none'; a.msg('Llegando, franja por franja', revela < 1 ? `Parte ${k} de 3: la foto se armó con tres partes.` : 'Así se vio la Tierra el 23 de agosto de 1966.'); }
    else { cv.style.filter = ''; cv.style.clipPath = ''; a.msg('23 de agosto de 1966', 'La Tierra se asoma sobre el borde de la Luna.'); } },
  etq:[['Tierra', '', () => tierra.position.clone().add(V(0, 5, 0)), null, 0]] };

/* ---------- 2 · el laboratorio de adentro ---------- */
const S2 = escena({ sol:[.5, .8, .6], luz:2.6, cielo:.25, astros:2000 });
const PASOS = [['Cámara', 0xc8a24a, -7.5], ['Revelado', 0x6f8cff, -3.75], ['Secado', 0xd97a59, 0], ['Escáner', 0x9fffb0, 3.75], ['Radio', 0xe2e2e2, 7.5]];
PASOS.forEach(([n, c, x]) => { caja(2.6, 2, 2, mt(c, .5, .2), S2, x, 0, 0); });
const pel = [], cinta = new THREE.MeshStandardMaterial({ color:0x3a2a1a, roughness:.6 });
for (let i = 0; i < 40; i++){ const m = mesh(new THREE.BoxGeometry(.38, .04, .9), cinta, S2, 0, 1.15, 0); pel.push(m); }
const ond = []; for (let i = 0; i < 5; i++){ const r = new THREE.Mesh(new THREE.TorusGeometry(1, .04, 6, 48, PI*.6), new THREE.MeshBasicMaterial({ color:0x9fffb0, transparent:true })); r.rotation.z = -PI*.3; S2.add(r); ond.push(r); }
let paso2 = 0;
const t2 = { S:S2, k:'El laboratorio', v:{ p:[0, 9, 25], t:[0, 0, 0], near:.05, far:500, min:6, max:80, k:1.8 },
  html:`<h3>Un laboratorio de fotos volando</h3><p>En 1966 no había cámaras digitales. El Lunar Orbiter sacaba las fotos en <b>película</b>, como las cámaras de antes, con unas cámaras Kodak hechas para satélites espía.</p><p>Y como no podía traer la película de vuelta, <b>la revelaba adentro</b>, la secaba y la pasaba por un <b>escáner</b> con un puntito de luz. Lo que medía el escáner se mandaba por <b>radio</b> a la Tierra, y aquí se volvía a armar la foto en tiras.</p><p>Sigue la película de caja en caja.</p>${kv({ 'Fotos de la Luna': 'del 18 al 29 de agosto de 1966', 'Las mandó hasta': '14 de septiembre de 1966', 'Final': '29 oct 1966: lo estrellaron contra la Luna a propósito' })}${nota('que la película se revelaba y se escaneaba adentro, y las fechas. Las cajas y sus colores son un esquema, no el aparato real.')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ paso2 = 0; },
  paso(dt, s, a){ if (a.cam.fov !== 42){ a.cam.fov = 42; a.cam.updateProjectionMatrix(); } paso2 += dt*1.4; pel.forEach((m, i) => { const x = ((paso2 + i*.45) % 18) - 9; m.position.set(x, 1.15, 0); m.visible = x < 8.5; });
    ond.forEach((r, i) => { const u = ((s*.6 + i/5) % 1); r.position.set(8.8 + u*6, 1.5 + u*3, 0); r.scale.setScalar(.4 + u*2.2); r.material.opacity = 1 - u; });
    const k = Math.min(4, Math.floor(((paso2*.25) % 5))); a.msg(PASOS[k][0], ['La película se expone a la luz de la Luna.', 'Se revela con un químico, sin que nadie la toque.', 'Se seca con calor.', 'Un puntito de luz la recorre línea por línea.', 'Lo que mide el escáner viaja por radio a la Tierra.'][k]); },
  etq:PASOS.map(([n, c, x]) => [n, '', V(x, 1.9, 0), null, 0]) };

pagina({ foto:t1, laboratorio:t2 }, 'foto');
// devolver el dibujo a la normalidad al cambiar de pestaña
addEventListener('hashchange', () => { const cv = $('cv'); cv.style.filter = ''; cv.style.clipPath = ''; });
