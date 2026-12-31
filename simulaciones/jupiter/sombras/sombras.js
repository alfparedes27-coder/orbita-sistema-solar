// Sombras de las lunas de Galileo sobre Júpiter vistas desde Guayaquil (589). La lista sale de eventos.json (tools/hornear_sombras_jupiter.mjs).
// La vista de telescopio se calcula aquí con Astronomy Engine (JupiterMoons): posiciones de las lunas y de sus sombras vistas desde la Tierra. Las franjas de Júpiter están puestas a ojo (no giran con su hora real).
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, KM = 149597870.7, RJ = 69911, F = [['Astronomy Engine (lunas de Júpiter)', 'https://github.com/cosinekitty/astronomy']];
const D = await (await fetch('eventos.json')).json(), NOM = D.lunas, COL = [0xffd36b, 0xe9e2d0, 0xc9b89a, 0x8a8478];
const ec = (iso) => new Date(Date.parse(iso + ':00Z') - 5*3600e3), hora = (d) => d.toISOString().slice(11, 16), dia = (d) => d.toLocaleDateString('es-EC', { weekday:'short', day:'numeric', month:'short', timeZone:'UTC' });
const prox = () => D.eventos.filter(e => Date.parse(e.vf + ':00Z') > Date.now());

/* ---------- vista de telescopio ---------- */
const S = new THREE.Scene(); S.background = new THREE.Color(0x02030a);
const ju = mundo('jupiter.webp', 1, { seg:96 }); ju.scale.y = .935; S.add(ju);
S.add(new THREE.AmbientLight(0xffffff, .3)); const luz = new THREE.DirectionalLight(0xffffff, 2.6); S.add(luz);
const lunas = COL.map(c => mesh(new THREE.SphereGeometry(.025, 20, 12), new THREE.MeshBasicMaterial({ color:c }), S, 0, 0, 0));
const somb = COL.map(() => mesh(new THREE.CircleGeometry(.03, 24), new THREE.MeshBasicMaterial({ color:0x000000 }), S, 0, 0, 0));
let ms = Date.now(), corre = true, sel = null;
function pone(t){ const T = AE.MakeTime(new Date(t)), J = AE.GeoVector(AE.Body.Jupiter, T, true), dE = Math.hypot(J.x, J.y, J.z), tl = AE.MakeTime(new Date(t - dE*499.004784*1000)), Mo = AE.JupiterMoons(tl), H = AE.HelioVector(AE.Body.Jupiter, tl);
  const e = V(-J.x, -J.y, -J.z).normalize(), s = V(-H.x, -H.y, -H.z).normalize(), x = V(0, 0, 1).cross(e).normalize(), y = e.clone().cross(x);   // vista desde la Tierra, norte arriba
  const P = v => V(-v.dot(x), v.dot(y), v.dot(e));   // en el telescopio el este queda a la izquierda
  luz.position.copy(P(s)).multiplyScalar(10);
  ['io', 'europa', 'ganymede', 'callisto'].forEach((k, i) => { const m = V(Mo[k].x, Mo[k].y, Mo[k].z).multiplyScalar(KM/RJ); const p = P(m); lunas[i].position.copy(p); lunas[i].visible = !(p.z < 0 && Math.hypot(p.x, p.y/.935) < 1);
    const al = m.dot(s), d = m.clone().sub(s.clone().multiplyScalar(al)).length(); let ok = al > 0 && d < 1; if (ok){ const q = m.clone().sub(s.clone().multiplyScalar(al - Math.sqrt(1 - d*d))); const pq = P(q); ok = pq.z > 0; somb[i].position.set(pq.x, pq.y*.935, 1.02); } somb[i].visible = ok; });
  return somb.map(x => x.visible); }
const t1 = { S, brillo:0, k:'En el telescopio', v:{ p:[0, 0, 9], t:[0, 0, 0], near:.05, far:100, min:2, max:40, k:1.6 },
  html:`<h3>Un puntito negro sobre Júpiter</h3><p>Las cuatro lunas grandes de Júpiter dan vueltas sin parar. Cuando una pasa entre el Sol y Júpiter, su <b>sombra</b> cae sobre las nubes del planeta: un <b>puntito negro</b> que cruza en unas horas. Con un telescopio pequeño se ve.</p><p>Aquí ves a Júpiter como en un telescopio, con el norte arriba, en el momento que elijas. Los círculos de colores son las lunas; los negros, sus sombras.</p><p>Abajo, en «Las próximas», están las que se ven de noche desde Guayaquil este año.</p>${nota('las posiciones de las lunas y de sus sombras, calculadas aquí con Astronomy Engine (pueden variar un par de minutos). Las franjas de Júpiter no están en su lugar real y las lunas están dibujadas más grandes.')}${mas(['../eclipses-mutuos/', 'Lunas que se tapan entre ellas'], ['../1610/', 'Las cuatro lunas de Galileo'])}${fuentes(F)}`,
  mandos:`<div class="rowx"><small id="tt" style="min-width:150px"></small><button class="chip" id="ah">Ahora</button><button class="chip" id="pa">❚❚</button></div><input type="range" id="tr" min="-720" max="720" step="1" value="0" aria-label="Minutos" style="width:100%">`,
  liga(){ $('ah').onclick = () => { ms = Date.now(); sel = null; }; $('pa').onclick = () => corre = !corre; $('tr').oninput = () => { ms = (sel ?? Date.now()) + (+$('tr').value)*60e3; corre = false; }; }, entra(){},
  paso(dt, s, a){ if (corre) ms += dt*600e3/60; $('pa').textContent = corre ? '❚❚' : '▶'; const v = pone(ms), d = new Date(ms - 5*3600e3); $('tt').textContent = `${dia(d)}, ${hora(d)} (Ecuador)`; ju.rotation.y += dt*.05;
    const qu = v.map((x, i) => x ? NOM[i] : null).filter(Boolean); a.msg(qu.length ? `Sombra de ${qu.join(' y ')} sobre Júpiter` : 'Sin sombras sobre Júpiter ahora', corre ? 'Pasan 10 minutos por segundo.' : 'Mueve la barra para ver otra hora.'); },
  etq:NOM.map((n, i) => [n, '', () => lunas[i].position.clone().add(V(0, .12, 0)), () => lunas[i].visible, 0]) };

/* ---------- las próximas ---------- */
const S2 = new THREE.Scene(); S2.background = new THREE.Color(0x02030a);
const t2 = { S:S2, brillo:0, k:'Las próximas', v:{ p:[0, 0, 5], t:[0, 0, 0] },
  html:`<h3>Para salir a mirar desde Guayaquil</h3><p>Sombras sobre Júpiter que se ven de noche desde Guayaquil, con Júpiter alto (más de 15°) y el cielo oscuro. Horas de Ecuador. Toca una para verla.</p><div id="li" style="max-height:52vh;overflow:auto"></div>${nota('calculadas con Astronomy Engine para 2027; pueden variar un par de minutos. Hace falta un telescopio pequeño: a simple vista no se ven.')}${fuentes(F)}`,
  mandos:'', liga(){ const L = prox().slice(0, 40); $('li').innerHTML = L.length ? L.map((e, i) => { const a = ec(e.vi), b = ec(e.vf); return `<button class="chip" data-i="${i}" style="display:block;width:100%;text-align:left;margin:4px 0"><b>${dia(a)}</b> · ${NOM[e.l]} · de ${hora(a)} a ${hora(b)} · Júpiter a ${e.alt}°</button>`; }).join('') : '<p>No quedan en la lista: hay que volver a correr la herramienta para el año siguiente.</p>';
    $('li').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const e = L[+b.dataset.i]; sel = ms = (Date.parse(e.vi + ':00Z') + Date.parse(e.vf + ':00Z'))/2; corre = false; $('tr') && ($('tr').value = 0); location.hash = 'telescopio'; }); },
  entra(){}, paso(dt, s, a){ const L = prox(); a.msg(`${L.length} sombras visibles por delante`, L.length ? `La próxima: ${dia(ec(L[0].vi))}, ${NOM[L[0].l]}.` : ''); } };

pagina({ telescopio:t1, proximas:t2 }, 'proximas');
