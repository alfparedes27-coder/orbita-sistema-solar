// El polo rojo de Caronte: gas que se escapa de Plutón, se congela en el polo de invierno de Caronte y la luz del Sol lo vuelve rojizo. Explicación de Wikipedia (New Horizons, 2015).
// Plutón 2377 km y Caronte 1212 km de diámetro, a unos 19 600 km. El chorro de gas y las estaciones son un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Grundy 2016 · Los polos rojos de Caronte (Nature)", "https://doi.org/10.1038/nature19340"], ['Wikipedia · Caronte', 'https://en.wikipedia.org/wiki/Charon_(moon)'], ['NASA · New Horizons', 'https://science.nasa.gov/mission/new-horizons/']];
const RP = 1.1885, RC = .606, DPC = 19.6;   // 1 unidad = 1000 km

/* ---------- 1 · el gas que viaja ---------- */
const S1 = escena({ sol:[1, .1, .3], luz:3, cielo:.1, astros:6000 }), pl = mundo('pluton.webp', RP, { seg:96 }), ca = mundo('caronte.webp', RC, { seg:96 }); S1.add(pl, ca);
const BCM = DPC*.108;   // el centro de giro está fuera de Plutón
const N = chico() ? 700 : 1400, gp = new Float32Array(N*3), gv = [], gas = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(gp, 3)), new THREE.PointsMaterial({ color:0x9fd3ff, size:.07, transparent:true, opacity:.6, depthWrite:false, blending:THREE.AdditiveBlending })); gas.frustumCulled = false; S1.add(gas);
const vida = new Float32Array(N); for (let i = 0; i < N; i++) vida[i] = Math.random();
let ang = 0;
const t1o = { S:S1, brillo:0, k:'El gas que viaja', v:{ p:[6, 9, 26], t:[DPC/2 - BCM, 0, 0], near:.02, far:5000, min:4, max:200, k:1.7 },
  html:`<h3>Plutón le regala gas a su luna</h3><p>Plutón tiene un aire finísimo de <b>nitrógeno, metano y monóxido de carbono</b>. Como es un mundo chico, parte de ese gas <b>se escapa</b> al espacio.</p><p>Su luna <b>Caronte</b> está cerquita, a unos <b>19 600 km</b>, y atrapa un poquito de ese gas. Mira el gas celeste saliendo de Plutón: una parte termina en Caronte.</p><p>La nave <b>New Horizons</b> pasó junto a los dos en <b>julio de 2015</b> y vio que Caronte tiene una mancha <b>roja y oscura</b> en su polo norte. El equipo la apodó <b>Mordor</b>, como la tierra oscura de una novela.</p>${kv({ 'Plutón': '2377 km de ancho', 'Caronte': '1212 km de ancho', 'Distancia': 'unos 19 600 km', 'New Horizons': 'julio de 2015' })}${nota('los tamaños y la explicación. El chorro de gas es un dibujo: el real es finísimo y no se ve; Caronte solo atrapa una parte pequeña.')}${mas(['../', 'El paso de New Horizons'], ['../arrokoth/', 'Arrokoth'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ ang = s*.05; const cP = V(-BCM*Math.cos(ang), 0, BCM*Math.sin(ang)), cC = V((DPC - BCM)*Math.cos(ang), 0, -(DPC - BCM)*Math.sin(ang)); pl.position.copy(cP); ca.position.copy(cC); pl.rotation.y = -ang + PI/2; ca.rotation.y = -ang - PI/2;
    for (let i = 0; i < N; i++){ vida[i] += dt*.12; if (vida[i] > 1) vida[i] = 0; const u = vida[i], k = i % 5 === 0, sem = i*12.9898, d = V(Math.sin(sem), Math.cos(sem*1.3)*.6 + .3, Math.sin(sem*.7)).normalize();
      const p = k ? cP.clone().lerp(cC.clone().add(V(0, RC*.9, 0)), u).add(d.clone().multiplyScalar(Math.sin(u*PI)*1.2)) : cP.clone().add(d.multiplyScalar(RP + u*9)); gp.set([p.x, p.y, p.z], i*3); }
    gas.geometry.attributes.position.needsUpdate = true; a.msg('Gas de Plutón', 'Se escapa de Plutón; una parte llega hasta Caronte (dibujo).'); },
  etq:[['Plutón', '', () => pl.position.clone().add(V(0, 1.8, 0)), null, 0], ['Caronte', '', () => ca.position.clone().add(V(0, 1.1, 0)), null, 0]] };

/* ---------- 2 · cómo se pinta el polo ---------- */
const S2 = escena({ sol:[1, -.25, .2], luz:3, cielo:.08, astros:5000 }), c2 = mundo('caronte.webp', RC, { seg:128 }); S2.add(c2);
const capa = new THREE.Mesh(new THREE.SphereGeometry(RC*1.004, 96, 48, 0, 2*PI, 0, PI*.16), new THREE.MeshStandardMaterial({ color:0x6a2a18, transparent:true, opacity:0, roughness:.9 })); S2.add(capa);
const PASO = [['Invierno en el polo', 'El polo norte pasa décadas sin Sol. Hace tanto frío (unos −258 °C) que el gas que llega de Plutón se congela ahí.', 0, -.25], ['Una pizca de luz', 'La luz que llega, aunque sea poca, cambia esos hielos y los vuelve una sustancia rojiza y pegajosa (los científicos la llaman tolina).', .35, -.15], ['Llega el verano', 'Cuando el polo se calienta (unos −213 °C), el hielo vuelve a ser gas y se va. Lo rojizo no: se queda.', .55, .25], ['Millones de años', 'Invierno tras invierno, la capa roja crece. Así se pintó la mancha que vio New Horizons.', 1, .25]];
let k2 = 0, t2 = 0;
const t2o = { S:S2, brillo:0, k:'Cómo se pinta', v:{ p:[0, 1.6, 2.4], t:[0, .1, 0], near:.01, far:500, min:.8, max:20, k:1.7 },
  html:`<h3>Una pintura que tarda millones de años</h3><p>La explicación que proponen los científicos tiene cuatro pasos. Toca «Siguiente» o espera.</p><p id="px"></p>${nota('la explicación de Wikipedia y sus temperaturas. Las estaciones están muy aceleradas y el color de la capa es un dibujo; el mapa de Caronte ya trae su mancha.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="sg">Siguiente</button>`,
  liga(){ $('sg').onclick = () => { k2 = (k2 + 1) % 4; t2 = 0; }; }, entra(){ k2 = 0; t2 = 0; },
  paso(dt, s, a){ t2 += dt; if (t2 > 7){ k2 = (k2 + 1) % 4; t2 = 0; } const p = PASO[k2]; capa.material.opacity += (p[2]*.55 - capa.material.opacity)*Math.min(1, dt*2); const sol = S2.userData.sol; sol.position.set(1, p[3], .2).normalize().multiplyScalar(100); c2.rotation.y = s*.05;
    const e = $('px'); if (e && e._k !== k2){ e._k = k2; e.innerHTML = `<b>${k2 + 1}. ${p[0]}.</b> ${p[1]}`; } a.msg(`${k2 + 1} de 4 · ${p[0]}`, p[1]); },
  etq:[['Polo norte', '', V(0, RC + .15, 0), null, 0]] };

pagina({ gas:t1o, pinta:t2o }, 'gas');
