// Intelsat 603 atrapado con las manos (STS-49, Endeavour, mayo de 1992): la única caminata espacial de tres personas. Wikipedia.
// El satélite quedó en una órbita baja tras el lanzamiento de marzo de 1990. La barra de captura falló dos veces; Thuot, Hieb y Akers lo tomaron con las manos el 13 de mayo (8 h 29 min afuera).
// El transbordador, el satélite y las personas son dibujos sencillos; los tiempos de la animación son aproximados.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, barra, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { persona, pose } from '../../comun/historia.js';
const PI = Math.PI, F = [["Jonathan McDowell · Catálogo general de objetos espaciales", "https://planet4589.org/space/gcat/"], ['Wikipedia · STS-49', 'https://en.wikipedia.org/wiki/STS-49'], ['NASA · STS-49', 'https://www.nasa.gov/mission/sts-49/']];
function orbitador(){ const g = new THREE.Group(), bl = mt(0xeceae4, .6, .1), ne = mt(0x1c1c1f, .8, .1);
  cil(2.6, 2.6, 30, bl, g, 0, 0, 0, 32).rotation.x = PI/2; mesh(new THREE.SphereGeometry(2.6, 32, 16, 0, 2*PI, 0, PI/2), bl, g, 0, 0, 15).rotation.x = PI/2;
  caja(4.6, .4, 18, ne, g, 0, 2.3, -1); for (const s of [-1, 1]){ const p = caja(.15, 4, 18, bl, g, s*3.9, 3.4, -1); p.rotation.z = s*1.25; }   // bodega abierta
  const ala = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(12, -9), new THREE.Vector2(12, -15), new THREE.Vector2(0, -15)].map(v => v)); for (const s of [-1, 1]){ const m = mesh(new THREE.ExtrudeGeometry(ala, { depth:.4, bevelEnabled:false }), bl, g, 0, -1.5, 6); m.rotation.set(PI/2, 0, s > 0 ? 0 : 0); m.scale.set(s, 1, 1); }
  return g; }
function intelsat(){ const g = new THREE.Group(); cil(1.8, 1.8, 2.2, mt(0x1f2a52, .35, .6), g, 0, 0, 0, 40); cil(1.85, 1.85, .2, M.plata, g, 0, 1.15, 0, 40); cil(1.7, 1.7, 3, mt(0x1f2a52, .35, .6), g, 0, -2.6, 0, 40); mesh(new THREE.CylinderGeometry(.7, .4, 1.6, 20), M.plata, g, 0, 2, 0); return g; }

/* ---------- 1 · el problema ---------- */
const S1 = escena({ sol:[.6, .7, .5], luz:3, cielo:.2, astros:6000 }), ti = mundo('tierra-dia.webp', 40, { seg:96 }); ti.position.y = -52; S1.add(ti);
const it1 = intelsat(); S1.add(it1); const barraC = caja(3.6, .15, .15, M.plata, S1, 0, 0, 0);
let t1 = 0;
const PA = [[0, 'Marzo de 1990', 'El cohete que lo lanzó no se separó bien: Intelsat 603 quedó en una órbita baja, inútil para un satélite de comunicaciones.'], [4, 'Mayo de 1992', 'El transbordador Endeavour va a buscarlo. Plan: un astronauta le pega una barra de captura desde el brazo robot.'], [8, '1.er intento', 'Al tocarlo con la barra, el satélite se pone a girar y se escapa.'], [12, '2.º intento', 'Al día siguiente, otra vez lo mismo. La barra no logra engancharlo.'], [16, 'Nueva idea', 'Tres astronautas saldrán a la vez y lo agarrarán con las manos.']];
const t1o = { S:S1, brillo:.2, k:'El problema', v:{ p:[6, 3, 14], t:[0, -1, 0], near:.05, far:2000, min:5, max:200, k:1.7 },
  html:`<h3>Un satélite en el lugar equivocado</h3><p><b>Intelsat 603</b> era un satélite grande de comunicaciones. En marzo de 1990, al lanzarlo, una etapa del cohete no se separó bien y quedó dando vueltas <b>demasiado bajo</b>.</p><p>En <b>mayo de 1992</b>, el transbordador <b>Endeavour</b>, en su primer viaje, fue a rescatarlo: había que atraparlo, ponerle un motor nuevo y soltarlo para que subiera solo.</p><p>Pero la <b>barra de captura</b> que tenían que pegarle no enganchaba: dos días seguidos, al tocarlo, el satélite se movía y se escapaba.</p>${nota('las fechas y lo que pasó (Wikipedia). El satélite, la barra y la Tierra son dibujos.')}${mas(['../transbordador/', 'El transbordador'], ['../../telescopios/hubble/#caminata', 'Reparar el Hubble en el espacio'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt; if (t1 > 20) t1 = 0; let p = PA[0]; for (const q of PA) if (t1 >= q[0]) p = q; const intento = t1 > 8 && t1 < 16, u = (t1 % 4)/4;
    it1.rotation.y = s*.3 + (intento && u > .5 ? (u - .5)*6 : 0); barraC.position.set(0, -4.2 - (intento ? Math.max(0, 1 - u*2)*2 : 3), 0); barraC.visible = intento; a.msg(p[1], p[2]); } };

/* ---------- 2 · tres pares de manos ---------- */
const S2 = escena({ sol:[.6, .7, .5], luz:3, cielo:.25, astros:6000 }), ti2 = mundo('tierra-dia.webp', 400, { seg:128 }); ti2.position.y = -440; S2.add(ti2);
const orb = orbitador(); orb.position.set(0, -6, 0); S2.add(orb);
const it2 = intelsat(); S2.add(it2);
const tres = [0xffffff, 0xffffff, 0xffffff].map((c, i) => { const p = persona({ traje:1, casco:1, ropa:0xf2f2f0, pant:0xf2f2f0 }); S2.add(p); return p; });
const ANG = [0, 2*PI/3, 4*PI/3];
let t2 = 0;
const t2o = { S:S2, brillo:.3, k:'Tres pares de manos', v:{ p:[9, 3, 13], t:[0, -1.5, 0], near:.05, far:3000, min:6, max:300, k:1.7 },
  html:`<h3>La única caminata de tres</h3><p>El <b>13 de mayo de 1992</b> salieron a la vez <b>Pierre Thuot</b>, <b>Richard Hieb</b> y <b>Thomas Akers</b>. Nunca antes ni después salieron tres personas juntas a caminar en el espacio.</p><p>Armaron una plataforma en la bodega y se pararon en triángulo alrededor del lugar por donde iba a pasar el satélite. El comandante, <b>Daniel Brandenstein</b>, acercó el transbordador con muchísimo cuidado hasta dejar el satélite a pocos metros.</p><p>Entonces los tres lo agarraron con las manos, a la vez, y lo frenaron. Le pusieron la barra y después el motor nuevo. Estuvieron afuera <b>8 horas y 29 minutos</b>. El satélite subió a su órbita y funcionó.</p>${kv({ 'Caminata': '13 y 14 may 1992', 'Afuera': '8 h 29 min', 'Los tres': 'Thuot, Hieb y Akers', 'Comandante': 'Brandenstein', 'Nave': 'Endeavour, su primer vuelo' })}${nota('las fechas, los nombres y la duración (Wikipedia). Las personas, el satélite y el transbordador son dibujos; la llegada del satélite está acelerada.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ot">Otra vez</button>`,
  liga(){ $('ot').onclick = () => t2 = 0; }, entra(){ t2 = 0; },
  paso(dt, s, a){ t2 += dt; const u = lim(t2/8, 0, 1), agarra = u >= 1; it2.position.set(0, 1.5 + (1 - u)*8, (1 - u)*-6); it2.rotation.y = agarra ? .2 : s*.2;
    tres.forEach((p, i) => { const an = ANG[i]; p.position.set(Math.cos(an)*2.3, -3.7, Math.sin(an)*2.3); p.lookAt(0, -3.7, 0); pose(p, agarra ? { bi:[-2.6, 0, .2], bd:[-2.6, 0, -.2] } : { bi:[-.6, 0, .3], bd:[-.6, 0, -.3] }); });
    a.msg(agarra ? '¡Lo tienen!' : 'Se acerca despacito…', agarra ? 'Tres pares de manos frenan el satélite a la vez.' : 'El comandante acerca el transbordador; los tres esperan con los brazos listos.'); if (t2 > 14) t2 = 0; },
  etq:[['Intelsat 603', '', () => it2.position.clone().add(V(0, 3.2, 0)), null, 0]] };

pagina({ problema:t1o, manos:t2o }, 'manos');
