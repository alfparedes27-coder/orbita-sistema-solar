// Venus Express (ESA, 2006-2014): su órbita de polo a polo, lo que descubrió y su final, metiéndose en el aire de Venus a propósito. Cifras de Wikipedia.
// La órbita se dibuja como una elipse de 250 × 66 000 km y 24 horas; el remolino del polo sur es un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, caja, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [['Wikipedia · Venus Express', 'https://en.wikipedia.org/wiki/Venus_Express'], ['ESA · Venus Express', 'https://www.esa.int/Science_Exploration/Space_Science/Venus_Express']];
const RV = 6.052;   // 1 unidad = 1000 km
function nave(){ const g = new THREE.Group(); caja(1.4, 1.4, 1.4, mt(0xc8a24a, .4, .6), g, 0, 0, 0); for (const s of [-1, 1]) panel(1, 2.2, g, s*1.9, 0, 0); mesh(new THREE.CylinderGeometry(.7, .15, .2, 20), M.plata, g, 0, 1, 0); return g; }
const orbita = (rp, ra) => { const a = (rp + ra)/2, e = (ra - rp)/(ra + rp); return { a, e, p:(th) => { const r = a*(1 - e*e)/(1 + e*Math.cos(th)); return V(r*Math.sin(th)*.15, r*Math.cos(th), r*Math.sin(th)); } }; };
const kep = (o, M) => { let E = M; for (let i = 0; i < 40; i++) E -= (E - o.e*Math.sin(E) - M)/(1 - o.e*Math.cos(E)); return 2*Math.atan2(Math.sqrt(1 + o.e)*Math.sin(E/2), Math.sqrt(1 - o.e)*Math.cos(E/2)); };

/* ---------- 1 · ocho años de polo a polo ---------- */
const S1 = escena({ sol:[1, .1, .4], luz:3, cielo:.12, astros:6000 }), ve = mundo('venus.webp', RV, { seg:128 }); S1.add(ve);
const O1 = orbita(RV + .25, RV + 66); S1.add(linea(Array.from({ length:361 }, (_, k) => O1.p(k/360*2*PI)), 0xffb547, .6));
const n1 = nave(); n1.scale.setScalar(.6); S1.add(n1);
const rem = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ t:{ value:0 } }, vertexShader:`varying vec2 vU; void main(){ vU = uv - .5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform float t; varying vec2 vU; void main(){ vec2 a = vU - vec2(.08, 0.), b = vU + vec2(.08, 0.); float r = length(vU), th = atan(vU.y, vU.x); float s = sin(th*2. + r*30. - t*2.)*.5 + .5; float o = max(exp(-dot(a, a)*120.), exp(-dot(b, b)*120.)); float al = smoothstep(.5, .1, r)*(.25 + .5*s) + o*.8; gl_FragColor = vec4(vec3(1., .95, .8), al*.55); }` }));
rem.position.set(0, -RV - .02, 0); rem.rotation.x = PI/2; S1.add(rem);
const DES = { rayos:['Rayos', 'Confirmó que en Venus hay <b>rayos</b>, y que son más comunes que en la Tierra (anunciado en 2007).'], remolino:['Un remolino doble', 'Sobre el <b>polo sur</b> encontró un remolino gigante de nubes con <b>dos ojos</b>, como un huracán doble (2007).'], ozono:['Capa de ozono', 'Descubrió una capa de <b>ozono</b> en lo alto del aire de Venus (2011).'], frio:['Una capa helada', 'A unos 125 km de altura encontró una capa <b>muy fría</b>, donde podría formarse hielo seco (2012).'] };
let des = 'remolino', M1 = 0;
const t1 = { S:S1, brillo:0, k:'Lo que vio', v:{ p:[22, -12, 30], t:[0, -2, 0], near:.05, far:5000, min:8, max:400, k:1.7 },
  html:`<h3>Ocho años mirando el aire de Venus</h3><p><b>Venus Express</b> salió el <b>9 de noviembre de 2005</b> desde Baikonur y llegó a Venus el <b>11 de abril de 2006</b>. Su órbita iba de <b>polo a polo</b>: pasaba a unos 250 km sobre el norte y se alejaba hasta unos 66 000 km sobre el sur. Una vuelta por día.</p><p>Estudió sobre todo el <b>aire</b> y las nubes. Toca sus descubrimientos.</p><p id="dtx"></p>${kv({ 'Salió': '9 nov 2005, Baikonur', 'Llegó': '11 abr 2006', 'Órbita': 'de 250 a 66 000 km, 24 horas', 'Viaje': '153 días' })}${nota('las cifras y los descubrimientos, de Wikipedia (otra parte de la misma página da 460 y 63 000 km para la órbita). El remolino es un dibujo.')}${mas(['../akatsuki/', 'Akatsuki'], ['../pioneer-venus/', 'Pioneer Venus'])}${fuentes(F)}`,
  mandos:chips('de', [['remolino', 'Remolino doble'], ['rayos', 'Rayos'], ['ozono', 'Ozono'], ['frio', 'Capa helada']], 'remolino'),
  liga(){ alElegir('de', k => { des = k; $('dtx').innerHTML = DES[k][1]; }); $('dtx').innerHTML = DES[des][1]; }, entra(){},
  paso(dt, s, a){ M1 += dt*.3; const p = O1.p(kep(O1, M1)); n1.position.copy(p); n1.lookAt(0, 0, 0); ve.rotation.y = s*.01; rem.material.uniforms.t.value = s; rem.visible = des === 'remolino';
    ve.material.emissive.set(des === 'rayos' && (s*3 % 1) < .08 ? 0x8888ff : 0x000000); a.msg(DES[des][0], `La nave está a ${num(p.length()*1000 - 6052)} km.`); },
  etq:[['Polo sur', '', V(0, -RV - 1.2, 0), null, 0], ['Venus Express', '', () => n1.position.clone().add(V(0, 2.5, 0)), null, 0]] };

/* ---------- 2 · el final ---------- */
const S2 = escena({ sol:[1, .3, .4], luz:3, cielo:.12, astros:6000 }), ve2 = mundo('venus.webp', RV, { seg:128 }); S2.add(ve2);
const aire = mesh(new THREE.SphereGeometry(RV + .135, 96, 48), new THREE.MeshBasicMaterial({ color:0xffd9a0, transparent:true, opacity:.15, side:THREE.BackSide, depthWrite:false }), S2, 0, 0, 0);
const n2 = nave(); n2.scale.setScalar(.5); S2.add(n2); const chis = punto(0xff9a50, 2.2, true); S2.add(chis);
const lin2 = linea(Array.from({ length:361 }, () => V()), 0xffb547, .6); lin2.frustumCulled = false; S2.add(lin2);
let t2 = 0, M2 = 0;
const FASE = [[0, '18 de junio de 2014', 'Empieza a bajar: cada vuelta roza el aire a unos 131 a 135 km.'], [8, '11 de julio de 2014', 'Termina el roce. Se sube un poco con el combustible que queda.'], [14, '28 de noviembre de 2014', 'Se pierde el contacto: se acabó el combustible y se va hundiendo.'], [20, '16 de diciembre de 2014', 'La ESA da por terminada la misión.']];
const t2o = { S:S2, brillo:0, k:'El final', v:{ p:[28, 10, 34], t:[0, 6, 0], near:.05, far:5000, min:8, max:400, k:1.7 },
  html:`<h3>Rozar el aire hasta el final</h3><p>Tras ocho años, a Venus Express se le acababa el combustible. Antes de perderla, la ESA hizo un experimento arriesgado: <b>bajarla</b> para que en cada vuelta pasara por la parte de arriba del aire de Venus, a unos <b>131 a 135 km</b> de altura.</p><p>Del <b>18 de junio al 11 de julio de 2014</b> la nave rozó el aire, que la frenaba y calentaba, y midió cómo es ese aire tan alto. Después subió un poco, pero el <b>28 de noviembre</b> se perdió el contacto. La ESA cerró la misión el <b>16 de diciembre de 2014</b>, y la última señal débil se captó el 18 de enero de 2015.</p>${kv({ 'Roce con el aire': '18 jun al 11 jul 2014', 'Altura': '131 a 135 km', 'Sin contacto': '28 nov 2014', 'Fin oficial': '16 dic 2014' })}${nota('las fechas y la altura. La órbita y la capa de aire están dibujadas a escala aproximada; la caída final no se vio, se calcula que la nave entró en la atmósfera.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ot">Otra vez</button>`,
  liga(){ $('ot').onclick = () => { t2 = 0; M2 = 0; }; }, entra(){ t2 = 0; M2 = 0; },
  paso(dt, s, a){ t2 += dt; const baja = t2 < 8 ? .133 : t2 < 14 ? .45 : Math.max(.05, .45 - (t2 - 14)*.06), O = orbita(RV + baja, RV + 40); M2 += dt*.9; const p = O.p(kep(O, M2)); n2.position.copy(p); n2.lookAt(0, 0, 0);
    lin2.geometry.setFromPoints(Array.from({ length:361 }, (_, k) => O.p(k/360*2*PI))); const roza = p.length() < RV + .2 && t2 < 8 || (t2 > 18 && p.length() < RV + .3); chis.visible = roza; chis.position.copy(p);
    let f = FASE[0]; for (const q of FASE) if (t2 >= q[0]) f = q; a.msg(f[1], f[2]); if (t2 > 26) { t2 = 0; M2 = 0; } },
  etq:[['Venus Express', '', () => n2.position.clone().add(V(0, 2, 0)), null, 0]] };

pagina({ vio:t1, final:t2o }, 'final');
