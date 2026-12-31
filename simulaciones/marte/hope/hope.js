// Hope (Emiratos Árabes Unidos, 2020-2021): la órbita alta que ve todo Marte a la vez y las auroras que encontró con EMUS.
// Órbita y fechas de Wikipedia; auroras según Space.com (2021-2022). Dónde está cada aurora en el globo es aproximado: las discretas, sobre la zona del sur con imanes en la roca.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, caja, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, D = PI/180, F = [['Wikipedia · Misión Hope (Emirates Mars Mission)', 'https://en.wikipedia.org/wiki/Emirates_Mars_Mission'], ['Space.com · Hope ve una aurora esquiva (2021)', 'https://www.space.com/mars-aurora-discovery-uae-hope-mission'], ['Space.com · Auroras nuevas que no se explican (abr 2022)', 'https://www.space.com/mars-new-aurora-massive-scale']];
const RM = 3.39;   // 1 unidad = 1000 km
const latlon = (la, lo, r) => V(r*Math.cos(la*D)*Math.cos(lo*D), r*Math.sin(la*D), -r*Math.cos(la*D)*Math.sin(lo*D));
function nave(){ const g = new THREE.Group(); caja(.9, 1, .9, mt(0xd9d4c6, .5, .4), g, 0, 0, 0); for (const s of [-1, 1]) panel(.7, 1.4, g, s*1.25, 0, 0); mesh(new THREE.CylinderGeometry(.5, .1, .15, 20), M.plata, g, 0, .6, 0); return g; }

/* ---------- 1 · la órbita alta ---------- */
const S1 = escena({ sol:[1, .2, .5], luz:3, cielo:.15, astros:6000 }), m1 = mundo('marte.webp', RM, { seg:96 }); S1.add(m1);
const rp = 20, ra = 43, a1 = (rp + ra)/2, e1 = (ra - rp)/(ra + rp), INC = 25*D;
const orb = (th) => { const r = a1*(1 - e1*e1)/(1 + e1*Math.cos(th)); return V(r*Math.cos(th), r*Math.sin(th)*Math.sin(INC), r*Math.sin(th)*Math.cos(INC)); };
S1.add(linea(Array.from({ length:361 }, (_, k) => orb(k/360*2*PI)), 0xffb547, .7));
const n1 = nave(); S1.add(n1); let M1 = 0;
const t1 = { S:S1, brillo:0, k:'La órbita', v:{ p:[10, 50, 75], t:[0, 0, 0], near:.05, far:5000, min:8, max:400, k:1.7 },
  html:`<h3>Ver todo Marte a la vez</h3><p><b>Hope</b> («esperanza», Al-Amal en árabe) es la nave de los <b>Emiratos Árabes Unidos</b>. Salió el <b>19 de julio de 2020</b> en un cohete japonés H-IIA, desde Tanegashima, y llegó a Marte el <b>9 de febrero de 2021</b>. Fue la primera vez que un país árabe llegaba a Marte.</p><p>Su órbita es <b>muy alta</b>: entre <b>20 000 y 43 000 km</b> de Marte, y tarda <b>55 horas</b> en dar la vuelta. Desde tan lejos ve <b>el planeta entero</b> de una vez, y como Marte gira debajo, en unos días ve todas las horas del día en todos los lugares. Así estudia el aire y el clima de todo el planeta.</p>${kv({ 'Salió': '19 jul 2020, H-IIA, Japón', 'Llegó a Marte': '9 feb 2021', 'Órbita': 'de 20 000 a 43 000 km', 'Una vuelta': '55 horas', 'Masa': '1350 kg con combustible', 'Instrumentos': 'cámara EXI, infrarrojo EMIRS, ultravioleta EMUS' })}${nota('las cifras y las fechas. La inclinación de la órbita está puesta a ojo.')}${mas(['../tormenta/', 'La tormenta de polvo de 2018'], ['../../sriharikota/mangalyaan/', 'Mangalyaan, de India'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ M1 += dt*.35; let E = M1; for (let i = 0; i < 20; i++) E -= (E - e1*Math.sin(E) - M1)/(1 - e1*Math.cos(E)); const th = 2*Math.atan2(Math.sqrt(1 + e1)*Math.sin(E/2), Math.sqrt(1 - e1)*Math.cos(E/2)), p = orb(th); n1.position.copy(p); n1.lookAt(0, 0, 0); m1.rotation.y = s*.12;
    a.msg('Una vuelta cada 55 horas', `Ahora a ${num(p.length()*1000 - 3390)} km de la superficie.`); },
  etq:[['Marte', '', V(0, RM + 1, 0), null, 0], ['Hope', '', () => n1.position.clone().add(V(0, 2.5, 0)), null, 0]] };

/* ---------- 2 · las auroras ---------- */
const S2 = escena({ sol:[-.45, .1, -1], luz:2.5, cielo:.03, astros:6000 }), m2 = mundo('marte.webp', RM, { seg:128 }); S2.add(m2);
const brillo = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const disc = new THREE.Group(), sinu = new THREE.Group(); m2.add(disc, sinu);
for (let i = 0; i < 90; i++){ const la = -35 - Math.random()*45, lo = 150 + Math.random()*70, s = new THREE.Sprite(new THREE.SpriteMaterial({ map:brillo, color:0xb89cff, transparent:true, opacity:.6, blending:THREE.AdditiveBlending, depthWrite:false })); s.position.copy(latlon(la, lo + 180, RM*1.03)); s.scale.setScalar(.25 + Math.random()*.4); disc.add(s); }
for (let i = 0; i < 160; i++){ const u = i/159, la = -10 + 40*Math.sin(u*PI*3)*.5 + 15*Math.sin(u*PI*7)*.3, lo = 80 + u*190, s = new THREE.Sprite(new THREE.SpriteMaterial({ map:brillo, color:0xa0e0ff, transparent:true, opacity:.55, blending:THREE.AdditiveBlending, depthWrite:false })); s.position.copy(latlon(la, lo, RM*1.035)); s.scale.setScalar(.35); sinu.add(s); }
let ver = 'discreta';
const t2 = { S:S2, brillo:0, k:'Las auroras', v:{ p:[-2, -4, 12], t:[0, -.6, 0], near:.05, far:5000, min:6, max:100, k:1.7 },
  html:`<h3>Auroras en un planeta sin brújula</h3><p>En la Tierra hay auroras porque el planeta entero es un imán. <b>Marte ya no</b>: perdió su imán hace mucho. Pero en algunas rocas del <b>sur</b> quedó magnetismo guardado, como imanes viejos pegados en el suelo.</p><p>Con <b>EMUS</b>, su cámara de luz ultravioleta (que el ojo no ve), Hope fotografió el <b>lado de noche</b> de Marte entero y vio <b>auroras discretas</b>: manchas de luz que aparecen justo encima de esas rocas con imán.</p><p>Y en 2022 contó algo nuevo: una aurora <b>larga y retorcida como un gusano</b>, que daba la vuelta a <b>medio planeta</b>. Todavía no se sabe bien qué la produce.</p>${nota('que Hope vio auroras discretas sobre las zonas con imanes en la roca y una aurora sinuosa de medio planeta. Su forma, su lugar exacto y su color son un dibujo: las vio en ultravioleta.')}${fuentes(F)}`,
  mandos:chips('au', [['discreta', 'Auroras discretas'], ['sinuosa', 'La aurora gusano']], 'discreta'),
  liga(){ alElegir('au', k => ver = k); }, entra(){ ver = 'discreta'; },
  paso(dt, s, a){ m2.rotation.y += ((ver === 'discreta' ? 4.62 : 1.66) + Math.sin(s*.1)*.25 - m2.rotation.y)*Math.min(1, dt*2); disc.visible = ver === 'discreta'; sinu.visible = ver === 'sinuosa'; const k = .45 + .2*Math.sin(s*2.2); (ver === 'discreta' ? disc : sinu).children.forEach((c, i) => c.material.opacity = k*(.6 + .4*Math.sin(s*3 + i)));
    a.msg(ver === 'discreta' ? 'Auroras discretas, de noche' : 'La aurora gusano (2022)', ver === 'discreta' ? 'Encima de las rocas del sur que guardan magnetismo.' : 'Larga y retorcida, cruza medio planeta.'); } };

pagina({ orbita:t1, auroras:t2 }, 'orbita');
