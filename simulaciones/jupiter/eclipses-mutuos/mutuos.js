// Eclipses y ocultaciones entre las lunas de Galileo, temporada 2026-27. Eventos: tools/hornear_eclipses_jupiter.mjs (Astronomy Engine).
// En la escena las posiciones se vuelven a calcular con Astronomy Engine en cada momento. 1 unidad = 10 000 km. Ejes: x, z, −y del ecuador de la Tierra (J2000).
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, mundo, chips, alElegir, barraD, linea } from '../../comun/sondas.js';
const AE = window.Astronomy, KM = 149597870.7, U = 1e4, PI = Math.PI;
const F = [['BAA · Eclipses y ocultaciones de las lunas de Galileo, 2026-27', 'https://britastro.org/section_news_item/mutual-events-of-the-galilean-satellites-2026-27'], ['Universe Today · La temporada de eclipses entre lunas de Júpiter (2026)', 'https://www.universetoday.com/articles/catching-2026-jovian-moon-mutual-eclipse-season'], ['Astronomy Engine (Don Cross) · posiciones de las lunas', 'https://github.com/cosinekitty/astronomy']];
const LUNAS = [['io', 'Ío', 1821.6, 'io.webp'], ['europa', 'Europa', 1560.8, 'europa.webp'], ['ganymede', 'Ganimedes', 2631.2, 'ganimedes.webp'], ['callisto', 'Calisto', 2410.3, 'calisto.webp']];
const D = await (await fetch('eventos.json')).json(), EV = D.eventos;
const aS = (v) => V(v[0], v[2], -v[1]);   // ecuatorial J2000 → escena
const hoyEc = (iso) => { const d = new Date(iso + 'Z'), l = new Date(d.getTime() - 5*3600e3); return { dia:l.toLocaleDateString('es-EC', { weekday:'short', day:'numeric', month:'short', timeZone:'UTC' }), hora:l.toISOString().slice(11, 16) }; };
const tapa = (rA, rB, d) => { if (d >= rA + rB) return 0; if (d <= Math.abs(rA - rB)) return Math.min(1, rA*rA/(rB*rB)); const a = rA*rA*Math.acos((d*d + rA*rA - rB*rB)/(2*d*rA)) + rB*rB*Math.acos((d*d + rB*rB - rA*rA)/(2*d*rB)) - .5*Math.sqrt((-d + rA + rB)*(d + rA - rB)*(d - rA + rB)*(d + rA + rB)); return a/(PI*rB*rB); };
function estado(ms){ const t = AE.MakeTime(new Date(ms)), J = AE.GeoVector(AE.Body.Jupiter, t, true), dE = Math.hypot(J.x, J.y, J.z), tl = AE.MakeTime(new Date(ms - dE*499.004784*1000)), M = AE.JupiterMoons(tl), H = AE.HelioVector(AE.Body.Jupiter, tl);
  return { pos:LUNAS.map(([k]) => [M[k].x*KM, M[k].y*KM, M[k].z*KM]), ojo:[J.x, J.y, J.z], sol:[H.x, H.y, H.z] }; }
// fracción de b en la sombra de a (vista desde el Sol), para oscurecerla
function sombra(E, a, b){ const s = E.sol, n = Math.hypot(...s), u = s.map(x => x/n), ab = E.pos[b].map((x, i) => x - E.pos[a][i]), al = ab[0]*u[0] + ab[1]*u[1] + ab[2]*u[2]; if (al <= 0) return 0;
  const q = ab.map((x, i) => x - u[i]*al); return tapa(LUNAS[a][2] + 695700/(n*KM)*al*.5, LUNAS[b][2], Math.hypot(...q)); }

/* ---------- escena compartida: Júpiter y sus cuatro lunas ---------- */
function sistema(S){ const ju = mundo('jupiter.webp', 71492/U); S.add(ju); // polo de Júpiter (IAU): AR 268,057°, dec 64,495°
  const ra = 268.057*PI/180, de = 64.495*PI/180, p = aS([Math.cos(de)*Math.cos(ra), Math.cos(de)*Math.sin(ra), Math.sin(de)]); ju.quaternion.setFromUnitVectors(V(0, 1, 0), p); ju.scale.set(1, 66854/71492, 1);
  const lu = LUNAS.map(([, , r, tx]) => { const m = mundo(tx, r/U, { seg:48 }); m.material = m.material.clone(); S.add(m); return m; }); return { ju, lu }; }
const S1 = escena({ sol:[1, 0, 0], luz:3.2, cielo:.02, astros:6000 }), A1 = sistema(S1), luz1 = S1.userData.sol;
const cil1 = mesh(new THREE.CylinderGeometry(1, 1, 1, 32, 1, true), new THREE.MeshBasicMaterial({ color:0x000000, transparent:true, opacity:.3, depthWrite:false, side:THREE.DoubleSide }), S1, 0, 0, 0); cil1.visible = false;
let ev = null, t = Date.now(), corre = false, todos = false, vista = 'tierra';
const proximos = () => EV.filter(e => (todos || (e.jup > 10 && e.sol < -6 && !e.oculta)) && new Date(e.fin + 'Z').getTime() > Date.now() - 864e5).slice(0, todos ? 60 : 14);
const fila = (e, i) => { const { dia, hora } = hoyEc(e.max), [A, B] = [D.lunas[e.a], D.lunas[e.b]], txt = e.t === 'oc' ? `${A} tapa a ${B}` : `La sombra de ${A} cae sobre ${B}`, vis = e.oculta ? `no se ve: ${B} está ${e.oculta === 'detras' ? 'detrás de Júpiter' : e.oculta === 'sombra' ? 'en la sombra de Júpiter' : 'tapada por Júpiter'}` : e.jup <= 10 ? 'Júpiter bajo el horizonte en Guayaquil' : e.sol >= -6 ? 'de día en Guayaquil' : `Júpiter a ${num(e.jup)}° de altura`;
  return `<button class="chip ev" data-i="${EV.indexOf(e)}" style="display:block;width:100%;text-align:left;margin:4px 0;line-height:1.35"><b>${dia}, ${hora}</b> · ${txt}<br><small>${num(e.min)} min · tapa ${num(e.tapa*100)} % · ${vis}</small></button>`; };
const lista = () => { const L = proximos(); $('evs').innerHTML = L.length ? L.map(fila).join('') : '<p>La temporada ya terminó. La próxima es cerca del equinoccio de Júpiter de 2032-33.</p>'; $('evs').querySelectorAll('.ev').forEach(b => b.onclick = () => elige(EV[+b.dataset.i])); };
function elige(e){ ev = e; const a = new Date(e.ini + 'Z').getTime() - 6*60e3, b = new Date(e.fin + 'Z').getTime() + 6*60e3; ev.a0 = a; ev.a1 = b; t = a; corre = true; if ($('tt')){ $('tt').min = a; $('tt').max = b; $('tt').value = a; } }
const t1 = { S:S1, k:'Los próximos', v:{ p:[0, 0, 60], t:[0, 0, 0], near:.01, far:5e4, min:.5, max:2000, k:1.4 },
  html:`<h3>Cuando una luna tapa a otra</h3><p>Cada seis años, cerca del <b>equinoccio de Júpiter</b>, la Tierra y el Sol quedan casi en el plano donde giran sus lunas. Entonces se ponen en fila: una <b>tapa</b> a otra (ocultación) o le hace <b>sombra</b> (eclipse). El último equinoccio fue el <b>16 de diciembre de 2026</b>.</p><p>Toca un evento: la escena lo muestra visto desde la Tierra. Con un telescopio pequeño se nota cómo baja el brillo de la luna tapada.</p><h4 style="margin-top:10px">Visibles desde Guayaquil</h4><div id="evs"></div><p><button class="chip" id="todos">Ver también los que no se ven desde aquí</button></p>${nota('las horas, calculadas con Astronomy Engine; pueden diferir unos minutos. Comprobado con la BAA: Ío tapó a Europa el 23 sep 2026 a las 04:29 UT durante 3,6 min; aquí sale de 04:30 a 04:33. Horas de Ecuador continental (UTC−5). Las lunas no se ven más grandes de lo real: se acerca la cámara a la luna tapada. En los eclipses, el cilindro oscuro es la sombra (un dibujo para verla: en el espacio no se ve).')}${mas(['../', 'El baile 1:2:4'], ['../../../#ver=jupiter', 'Júpiter en el mapa: las sombras de sus lunas'])}${fuentes(F)}`,
  mandos:`<input type="range" id="tt" min="0" max="1" step="1000" value="0" aria-label="Momento del evento" style="width:100%">` + chips('vi', [['tierra', 'Desde la Tierra'], ['libre', 'Mover yo']], 'tierra') + `<button class="chip" id="pl" style="margin-left:6px">❚❚</button>`,
  liga(){ lista(); $('todos').onclick = () => { todos = !todos; lista(); $('todos').textContent = todos ? 'Solo los visibles desde Guayaquil' : 'Ver también los que no se ven desde aquí'; }; $('tt').oninput = () => { t = +$('tt').value; corre = false; }; alElegir('vi', k => vista = k); $('pl').onclick = () => { corre = !corre; }; if (!ev){ const L = proximos(); if (L[0]) elige(L[0]); } else elige(ev); },
  entra(){ vista = 'tierra'; },
  paso(dt, s, a){
    if (!ev) return a.msg('Sin eventos', 'La temporada terminó.');
    if (corre){ t += dt*60e3*2; if (t > ev.a1) t = ev.a0; $('tt').value = t; } $('pl').textContent = corre ? '❚❚' : '▶';
    const E = estado(t), P = E.pos.map(aS);
    A1.lu.forEach((m, i) => { m.position.copy(P[i]).multiplyScalar(1/U); m.material.color.setScalar(1); });
    const sol = aS(E.sol).normalize(); luz1.position.copy(sol).multiplyScalar(-1000); luz1.target.position.set(0, 0, 0);
    let f = 0; if (ev.t === 'ec'){ f = sombra(E, ev.a, ev.b); A1.lu[ev.b].material.color.setScalar(1 - .97*f); }
    // sombra de a: un cilindro oscuro que sale de a hacia el lado contrario al Sol
    cil1.visible = ev.t === 'ec'; if (cil1.visible){ const r = LUNAS[ev.a][2]/U; cil1.scale.set(r, 60, r); cil1.position.copy(A1.lu[ev.a].position).addScaledVector(sol, -30); cil1.quaternion.setFromUnitVectors(V(0, 1, 0), sol); }
    if (vista === 'tierra'){ const u = aS(E.ojo).normalize(), c = A1.lu[ev.b].position.clone(); a.cam.position.copy(c).addScaledVector(u, -30); a.o.target.copy(c); a.cam.fov = 5; a.cam.updateProjectionMatrix(); }
    else if (a.cam.fov !== 42){ a.cam.fov = 42; a.cam.updateProjectionMatrix(); }
    const { dia, hora } = hoyEc(new Date(t).toISOString().slice(0, 16)), A = D.lunas[ev.a], B = D.lunas[ev.b];
    a.msg(`${dia}, ${hora} en Ecuador`, ev.t === 'oc' ? `${A} pasa por delante de ${B}.` : f > .02 ? `${B} está ${num(f*100)} % dentro de la sombra de ${A}.` : `La sombra de ${A} se acerca a ${B}.`); },
  etq:LUNAS.map(([, n], i) => [n, '', () => A1.lu[i].position.clone().add(V(0, LUNAS[i][2]/U*1.6, 0)), () => !!ev, 0]) };

/* ---------- 2 · ¿por qué solo ahora? Vista de lado: las sombras de las lunas apuntan fuera del plano salvo en el equinoccio ---------- */
const S2 = escena({ sol:[1, 0, 0], luz:3, cielo:.08, astros:5000 }), J2 = mundo('jupiter.webp', 7.1); S2.add(J2);
const R2 = [42.2, 67.1, 107, 188.3].map(x => x/10), L2 = R2.map((r, i) => { const m = mundo(LUNAS[i][3], .7, { seg:32 }); S2.add(m); S2.add(linea(Array.from({ length:97 }, (_, k) => V(Math.cos(k/96*2*PI)*r, 0, Math.sin(k/96*2*PI)*r)), 0x7fd8ff, .25)); return m; });
const conos = L2.map(() => { const c = mesh(new THREE.CylinderGeometry(.7, .7, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color:0x000000, transparent:true, opacity:.35, depthWrite:false, side:THREE.DoubleSide }), S2, 0, 0, 0); return c; });
let B = 0;
const t2 = { S:S2, k:'¿Por qué ahora?', v:{ p:[-8, 8, 46], t:[3, 0, 0], near:.05, far:3000, min:5, max:300, k:1.5 },
  html:`<h3>Seis años de espera</h3><p>Júpiter está apenas inclinado: unos <b>3 grados</b>. Durante su año de casi 12 de los nuestros, el Sol se ve un poco por encima de sus lunas o un poco por debajo, y las sombras pasan por arriba o por abajo de las otras lunas, sin tocarlas.</p><p>Dos veces por cada vuelta, en los <b>equinoccios</b>, el Sol queda justo en el plano: las sombras van de lado y sí alcanzan a otras lunas. Por eso hay temporadas cada unos <b>6 años</b>, con eventos durante varios meses.</p><p>Mueve la barra: cambia de qué lado les llega la luz.</p>${nota('la regla del equinoccio y los 3 grados. Las distancias de las lunas son reales; sus tamaños están agrandados para que se vean, así que las sombras también.')}${fuentes(F)}`,
  mandos:barraD('bb', 'Sol 0° sobre el plano', -3, 3, .05, 0),
  liga(){ $('bb').oninput = () => { B = +$('bb').value; $('bbt').textContent = `Sol ${num(B, 1)}° ${B > 0 ? 'por encima' : B < 0 ? 'por debajo' : 'sobre'} el plano`; }; },
  entra(){ B = 0; },
  paso(dt, s, a){ const d = V(Math.cos(B*PI/180), Math.sin(B*PI/180), 0); S2.userData.sol.position.copy(d).multiplyScalar(100);
    let toca = 0; L2.forEach((m, i) => { const w = 1/Math.sqrt(R2[i]**3)*1.8, f = s*w + i*1.3; m.position.set(Math.cos(f)*R2[i], 0, Math.sin(f)*R2[i]); const c = conos[i]; c.position.copy(m.position).addScaledVector(d, -20); c.quaternion.setFromUnitVectors(V(0, 1, 0), d); });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ if (i === j) continue; const ab = L2[j].position.clone().sub(L2[i].position), al = ab.dot(V(-d.x, -d.y, -d.z)); if (al <= 0) continue; if (ab.clone().addScaledVector(V(-d.x, -d.y, -d.z), -al).length() < 1.4) toca++; }
    a.msg(Math.abs(B) < .3 ? 'Equinoccio: las sombras van de lado' : `El Sol, ${num(Math.abs(B), 1)}° ${B > 0 ? 'arriba' : 'abajo'}`, Math.abs(B) < .3 ? (toca ? '¡Una sombra está tocando otra luna!' : 'Espera: cuando dos lunas se alinean con el Sol, la sombra de una toca a la otra.') : 'Las sombras pasan por encima o por debajo: casi nunca tocan otra luna.'); } };

pagina({ lista:t1, como:t2 }, 'lista');
