// ¿Un lago bajo el polo sur de Marte? El radar MARSIS de Mars Express (ESA, 25 jul 2018) y la discusión que sigue (JPL, 29 jul 2021).
// Corte esquemático: capas de hielo y polvo de unos 1,5 km con una zona brillante de unos 20 km. Grosores de las capas y colores: dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, caja, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [['ESA · Mars Express encuentra agua líquida (jul 2018)', 'https://www.esa.int/Science_Exploration/Space_Science/Mars_Express_detects_liquid_water_hidden_under_planet_s_south_pole'], ['JPL · Arcillas, no agua (jul 2021)', 'https://www.jpl.nasa.gov/news/clays-not-water-are-likely-source-of-mars-lakes/'], ['Eos · La búsqueda de agua en el polo sur de Marte', 'https://eos.org/articles/the-bumpy-search-for-liquid-water-at-the-south-pole-of-mars']];

/* ---------- 1 · el radar ---------- */
const S1 = escena({ sol:[.5, .8, .6], luz:2.6, cielo:.5, astros:2000 }), Lx = 60, Lz = 24, H = 1.5*6;   // 1 unidad ≈ 1 km a lo ancho; lo hondo, exagerado 6 veces
const capas = new THREE.Group(); capas.position.z = -Lz/2; S1.add(capas);
for (let i = 0; i < 9; i++){ const c = new THREE.Color().setHSL(.08, .15 + (i % 2)*.1, .82 - i*.05 - (i % 2)*.08); caja(Lx, H/9, Lz, mt(c, .9), capas, 0, -H/9*(i + .5), 0); }
caja(Lx, 4, Lz, mt(0x6a4a36, .95), capas, 0, -H - 2, 0);   // roca de abajo
const zona = caja(20, .5, 12, new THREE.MeshStandardMaterial({ color:0x4fb4ff, emissive:0x2a7fff, emissiveIntensity:.6 }), S1, 0, -H - .1, -5.9);
const me = new THREE.Group(); caja(1.6, 1.2, 1.2, mt(0xc8a24a, .4, .6), me, 0, 0, 0); for (const s of [-1, 1]) caja(3, .05, 1.2, mt(0x1f2a52, .3, .6), me, s*2.4, 0, 0); me.position.set(0, 14, -8); S1.add(me);
const pulso = new THREE.Mesh(new THREE.ConeGeometry(4, 1, 32, 1, true), new THREE.MeshBasicMaterial({ color:0x9fffb0, transparent:true, opacity:.5, side:THREE.DoubleSide, depthWrite:false })); S1.add(pulso);
const eco = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshBasicMaterial({ color:0x4fb4ff, transparent:true, depthWrite:false })); S1.add(eco);
const t1 = { S:S1, brillo:.3, k:'El radar', v:{ p:[18, 6, 48], t:[0, -4, -6], near:.05, far:2000, min:20, max:300, k:1.7 },
  html:`<h3>Un radar que mira debajo del hielo</h3><p>La nave europea <b>Mars Express</b> da vueltas a Marte desde 2003. Lleva <b>MARSIS</b>, el primer radar que orbitó otro planeta: manda ondas de radio que atraviesan el hielo y rebotan en lo que hay abajo.</p><p>En el <b>polo sur</b> hay capas de hielo y polvo de hasta <b>1,5 km</b> de grosor. Debajo, en una zona de unos <b>20 km</b> de ancho, el eco volvía <b>muy brillante</b>, como rebota el radar en el agua.</p><p>El <b>25 de julio de 2018</b> un equipo italiano anunció que podía ser un <b>lago de agua líquida y muy salada</b> bajo el hielo. La sal ayuda a que el agua no se congele.</p>${kv({ 'Nave': 'Mars Express (ESA)', 'Radar': 'MARSIS', 'Hielo y polvo encima': 'hasta 1,5 km', 'Zona brillante': 'unos 20 km', 'Anuncio': '25 jul 2018' })}${nota('las medidas y la fecha. El corte es un esquema: lo hondo está exagerado 6 veces y el color celeste solo marca dónde fue el eco brillante, no que haya agua.')}${mas(['../phoenix/', 'Phoenix y el hielo de Marte'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ const u = (s*.5) % 1; pulso.position.set(0, 16 - u*(16 + H)/2, -8); pulso.scale.set(.3 + u*1.5, (16 + H)*u + .1, .3 + u*1.5); pulso.position.y = 16 - (16 + H)*u/2; pulso.material.opacity = u < .9 ? .35 : 0;
    const v = ((s*.5 + .5) % 1); eco.position.set(0, -H + v*(16 + H), -8); eco.scale.setScalar(v < .95 ? .8 : .01); eco.material.opacity = .9*(1 - v);
    a.msg('El eco del radar', 'Verde: la onda que baja. Celeste: el eco brillante que vuelve desde debajo del hielo.'); },
  etq:[['Mars Express', '', () => me.position.clone().add(V(0, 2, 0)), null, 0], ['Hielo y polvo, hasta 1,5 km', '', V(-20, -3, 1), null, 0], ['Zona del eco brillante, unos 20 km', '', V(0, -H - 1.4, 1), null, 0]] };

/* ---------- 2 · la discusión ---------- */
const S2 = escena({ sol:[.5, .8, .6], luz:2.6, cielo:.5, astros:2000 }), c2 = capas.clone(); S2.add(c2);
const z2 = caja(20, .5, 12, new THREE.MeshStandardMaterial({ color:0x4fb4ff, emissive:0x2a7fff, emissiveIntensity:.6 }), S2, 0, -H - .1, -5.9);
const OP = { agua:['Agua muy salada', 0x4fb4ff, 'La idea de 2018 (Roberto Orosei, Italia): agua líquida con mucha sal, que no se congela aunque haga muchísimo frío.'], arcilla:['Arcilla congelada', 0xc28a5a, '2021 (Isaac Smith, Canadá): unas arcillas llamadas esmectitas, ya congeladas, dan casi el mismo eco. Y hay esmectitas cerca del polo sur. No hace falta agua.'], otros:['Muchos lugares brillantes', 0xb9a3ff, '2021 (JPL y Arizona): aparecieron muchos ecos brillantes más, algunos tan cerca de la superficie que ahí el agua estaría demasiado fría, aun con sal. Otros proponen minerales con metal o hielo salado.'] };
let op = 'agua';
const t2 = { S:S2, brillo:.3, k:'La discusión', v:{ p:[18, 6, 48], t:[0, -4, -6], near:.05, far:2000, min:20, max:300, k:1.7 },
  html:`<h3>¿Agua, arcilla o algo más?</h3><p>Un eco brillante no es lo mismo que ver agua. Después de 2018 otros científicos buscaron <b>otras cosas</b> que pudieran dar el mismo eco.</p><p>Toca cada idea. Hoy <b>no está resuelto</b>: muchos piensan que el lago es poco probable, pero nadie lo ha descartado del todo. Así trabaja la ciencia: una idea se pone a prueba hasta que alguna explicación gana.</p>${nota('quién propuso cada idea y cuándo, según la ESA y la JPL. No decimos cuál es la correcta porque todavía se discute.')}${fuentes(F)}`,
  mandos:chips('op', [['agua', 'Agua salada'], ['arcilla', 'Arcilla congelada'], ['otros', 'Muchos ecos']], 'agua'),
  liga(){ alElegir('op', k => op = k); }, entra(){ op = 'agua'; },
  paso(dt, s, a){ z2.material.color.set(OP[op][1]); z2.material.emissive.set(OP[op][1]); z2.material.emissiveIntensity = .4 + .2*Math.sin(s*3); a.msg(OP[op][0], OP[op][2]); },
  etq:[['¿Qué da el eco brillante?', '', V(0, -H - 1.4, 1), null, 0]] };

pagina({ radar:t1, discusion:t2 }, 'radar');
