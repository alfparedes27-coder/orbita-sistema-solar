// Clementine (1994): el primer mapa de colores de toda la Luna, el láser que midió alturas y el radar que creyó ver hielo.
// Fechas, filtros y cifras de Wikipedia. Los colores del mapa son un dibujo hecho con el brillo del mapa de la Luna, no los datos de Clementine. El perfil del láser es un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, mapa, lim, mesh, cil, caja, barra, panel, M, mt, chico, chips, alElegir, grafico, LIENZO } from '../../comun/sondas.js';
const PI = Math.PI, D = PI/180, F = [["Nozette 1994 · La misión Clementine (Science)", "https://doi.org/10.1126/science.266.5192.1835"], ['Wikipedia · Clementine', 'https://en.wikipedia.org/wiki/Clementine_(spacecraft)'], ['NASA · Clementine', 'https://science.nasa.gov/mission/clementine/']];
function nave(){ const g = new THREE.Group(); cil(.5, .5, 1.1, mt(0x2a2c31, .5, .3), g, 0, 0, 0, 8); for (const s of [-1, 1]) panel(.9, 1.6, g, s*1.1, 0, 0); cil(.12, .12, .3, M.plata, g, 0, -.7, 0, 12); return g; }

/* ---------- 1 · el mapa de colores ---------- */
const S1 = escena({ sol:[1, .3, .8], luz:3, cielo:.1, astros:6000 });
const U1 = { uMap:{ value:mapa('luna.webp') }, uK:{ value:0 }, uSol:{ value:V(1, .3, .8).normalize() } };
const lu1 = new THREE.Mesh(new THREE.SphereGeometry(10, 128, 64), new THREE.ShaderMaterial({ uniforms:U1,
  vertexShader:`varying vec2 vU; varying vec3 vN; void main(){ vU = uv; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform sampler2D uMap; uniform float uK; uniform vec3 uSol; varying vec2 vU; varying vec3 vN;
    void main(){ vec3 c = texture2D(uMap, vU).rgb; c = pow(c, vec3(2.2)); float b = dot(c, vec3(.3, .5, .2));
      // colores «falsos» (dibujo): lo oscuro y liso (mares) en azul y morado, lo claro (montañas) en naranja y amarillo
      vec3 f = mix(vec3(.15, .25, .9), vec3(.65, .2, .75), smoothstep(.03, .07, b)); f = mix(f, vec3(1., .55, .15), smoothstep(.07, .13, b)); f = mix(f, vec3(1., .95, .5), smoothstep(.2, .4, b)); f *= .45 + b*1.8;
      vec3 col = mix(c, f, uK); float l = max(dot(normalize(vN), uSol), 0.)*1.2 + .04; gl_FragColor = vec4(pow(col*l, vec3(1./2.2)), 1.); }` })); S1.add(lu1);
const n1 = nave(); n1.scale.setScalar(.25); S1.add(n1);
let col1 = 0, quiere1 = 1;
const t1 = { S:S1, brillo:0, k:'Colores', v:{ p:[0, 6, 30], t:[0, 0, 0], near:.05, far:5000, min:13, max:200, k:1.6 },
  html:`<h3>La Luna en colores que el ojo no ve</h3><p><b>Clementine</b> salió el <b>25 de enero de 1994</b>. Era un proyecto de la defensa de Estados Unidos con la NASA: querían probar cámaras y sensores nuevos, y de paso estudiar la Luna.</p><p>Del <b>21 de febrero al 3 de mayo de 1994</b> dio unas 300 vueltas a la Luna sacando fotos con <b>filtros de colores</b>, desde el violeta hasta luz infrarroja que el ojo no ve. Juntando esas fotos se hizo el <b>primer mapa de colores de casi toda la Luna</b>: cada color dice de qué está hecha la roca (más hierro, más titanio…).</p><p>Después tenía que ir al asteroide Geographos, pero el 7 de mayo un propulsor se quedó prendido 11 minutos, gastó todo su combustible y la nave quedó girando. Esa parte de la misión no se pudo hacer.</p>${kv({ 'Salió': '25 ene 1994', 'Alrededor de la Luna': '21 feb al 3 may 1994', 'Vueltas para el mapa': 'unas 300', 'Filtros': 'de 415 a 2780 nanómetros' })}${nota('las fechas, los filtros y lo del propulsor (Wikipedia también lo llama falla de la computadora). Los colores de esta Luna son un dibujo hecho con el brillo de las fotos, no los datos de Clementine; el mapa real tiene otros colores.')}${mas(['../grail/', 'GRAIL: el mapa de la gravedad'], ['../cara-oculta/', 'La cara oculta'])}${fuentes(F)}`,
  mandos:chips('co', [['1', 'En colores'], ['0', 'Como se ve']], '1'),
  liga(){ alElegir('co', k => quiere1 = +k); }, entra(){ quiere1 = 1; },
  paso(dt, s, a){ col1 += (quiere1 - col1)*Math.min(1, dt*2); U1.uK.value = col1; lu1.rotation.y = s*.04; const f = s*.3; n1.position.set(Math.cos(f)*13, Math.sin(f)*13, 0); n1.lookAt(0, 0, 0);
    a.msg(quiere1 ? 'Colores exagerados' : 'Como la vería el ojo', quiere1 ? 'Azul y morado: los mares de lava. Naranja y amarillo: las montañas claras.' : 'Gris: casi no se notan las diferencias.'); },
  etq:[['Clementine', 'vuelta de polo a polo', () => n1.position.clone().add(V(0, 1, 0)), null, 0]] };

/* ---------- 2 · el láser que mide alturas ---------- */
const S2 = escena({ sol:[.6, .7, .4], luz:3, cielo:.2, astros:4000 }), R2 = 60;
const lu2 = mundo('luna.webp', R2, { seg:200 }); S2.add(lu2);
const n2 = nave(); n2.scale.setScalar(.6); S2.add(n2);
const rayo = linea([V(), V()], 0x7cff6b, .95); rayo.frustumCulled = false; S2.add(rayo);
const perfil = []; let ang2 = 0;
const alto = (u) => 4*Math.sin(u*3.1) + 2.2*Math.sin(u*7.3 + 1) + 1.2*Math.sin(u*17) - (Math.abs(u - 4.6) < .5 ? 6*(1 - Math.abs(u - 4.6)/.5) : 0);   // dibujo, en km
const t2 = { S:S2, brillo:0, k:'El láser', v:{ p:[-60, 0, 230], t:[0, 0, 0], near:.05, far:5000, min:65, max:600, k:1.6 },
  html:`<h3>Medir montañas con luz</h3><p>Clementine llevaba un <b>láser</b>: disparaba un pulso de luz hacia la Luna y medía cuánto tardaba en volver. Si tarda menos, el suelo está más alto; si tarda más, hay un hoyo.</p><p>Así midió alturas con un error de unos <b>40 metros</b>, de los <b>60° sur a los 60° norte</b>. Fue el primer mapa de alturas de casi toda la Luna, y mostró lo hondo que es el gran cráter del polo sur.</p><p>Mira cómo se arma el perfil mientras la nave avanza.</p>${kv({ 'Láser': 'luz infrarroja de 1064 nm', 'Error en la altura': 'unos 40 m', 'Mancha en el suelo': 'unos 100 m', 'Cubrió': 'de 60° S a 60° N' })}${nota('cómo funciona y sus cifras. El perfil que se dibuja aquí es inventado, no el que midió Clementine.')}${LIENZO('pf', 110, 'Perfil de alturas')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ perfil.length = 0; ang2 = 0; },
  paso(dt, s, a){ ang2 += dt*.25; const u = ang2 % (2*PI); n2.position.set(Math.cos(u)*(R2 + 8), Math.sin(u)*(R2 + 8), 8); n2.lookAt(0, 0, 0);
    const h = alto(u), sue = V(Math.cos(u), Math.sin(u), 0).multiplyScalar(R2 + h*.15); rayo.geometry.setFromPoints([n2.position, sue]); rayo.material.opacity = (s*6 % 1) < .5 ? .95 : .15;
    if (u < .05 && perfil.length > 50) perfil.length = 0; perfil.push([u/(2*PI)*360, h]); if (perfil.length > 2000) perfil.shift();
    const c = $('pf'); if (c) grafico(c, { x:[0, 360], y:[-8, 8], ex:[[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], ey:[[-6, '−6'], [0, '0'], [6, '+6']], tx:'grados alrededor de la Luna', ty:'km' }, [{ p:perfil, c:'#7cff6b' }]);
    a.msg('Pulsos de láser', `Altura bajo la nave: ${h >= 0 ? '+' : ''}${num(h, 1)} km (dibujo).`); },
  etq:[['Clementine', '', () => n2.position.clone().add(V(0, 3, 0)), null, 0]] };

/* ---------- 3 · ¿hielo en el polo? ---------- */
const S3 = escena({ sol:[1, .05, 0], luz:3.2, cielo:.15, astros:5000 }), lu3 = mundo('luna.webp', 30, { seg:160 }); S3.add(lu3);
const n3 = nave(); n3.scale.setScalar(.5); n3.position.set(-12, -28, 25); S3.add(n3);
const ida = linea([V(), V()], 0xffb547, .9), vuelta = linea([V(), V()], 0x7fd8ff, .9); S3.add(ida, vuelta);
const tierraDir = V(-1, -.2, .6).normalize();
let etapa = 'eco';
const t3 = { S:S3, brillo:0, k:'¿Hielo?', v:{ p:[-50, -55, 80], t:[0, -22, 0], near:.05, far:5000, min:35, max:400, k:1.6 },
  html:`<h3>Un eco que parecía hielo</h3><p>Al final de la misión, los científicos <b>improvisaron</b> un experimento: Clementine apuntó su antena de radio hacia los cráteres del <b>polo sur</b>, donde nunca llega el Sol, y las grandes antenas de la Tierra escucharon el eco.</p><p>En <b>marzo de 1998</b> la NASA anunció que el eco parecía de <b>hielo</b>: tanto, que podría servir para una base en la Luna.</p><p>Pero después, con el radiotelescopio de <b>Arecibo</b>, se vieron ecos parecidos en lugares donde <b>sí da el Sol</b> y donde no puede haber hielo. El eco seguramente venía de <b>rocas sueltas y suelo áspero</b>. La ciencia se corrigió: aquel eco no probaba nada. (Años después, otras naves sí encontraron señales de hielo en los polos, con otros instrumentos.)</p>${nota('el experimento, el anuncio de 1998 y la duda que vino después. Las líneas del radio son un esquema; el lugar del polo es aproximado.')}${mas(['../../telescopios/arecibo/', 'Arecibo'])}${fuentes(F)}`,
  mandos:chips('et', [['eco', 'El experimento'], ['duda', 'La duda']], 'eco'),
  liga(){ alElegir('et', k => etapa = k); }, entra(){ etapa = 'eco'; },
  paso(dt, s, a){ const polo = V(0, -29.4, 0), u = (s*.8) % 1; const pc = etapa === 'eco' ? polo : V(0, -30, 0).applyAxisAngle(V(0, 0, 1), -.9).multiplyScalar(.99);
    ida.geometry.setFromPoints([n3.position, n3.position.clone().lerp(pc, Math.min(1, u*2))]); vuelta.geometry.setFromPoints(u > .5 ? [pc, pc.clone().addScaledVector(tierraDir, (u - .5)*120)] : [pc, pc]);
    ida.material.color.set(etapa === 'eco' ? 0xffb547 : 0xff7a59);
    a.msg(etapa === 'eco' ? 'Radio hacia un cráter en sombra' : 'El mismo eco… donde da el Sol', etapa === 'eco' ? 'Naranja: lo que manda la nave. Celeste: el eco que escuchan las antenas de la Tierra.' : 'Si hay eco parecido donde no puede haber hielo, el eco no prueba que haya hielo.'); },
  etq:[['Clementine', '', () => n3.position.clone().add(V(0, 2.5, 0)), null, 0], ['hacia la Tierra', '', () => V(0, -30, 0).addScaledVector(tierraDir, 40), null, 0]] };

pagina({ colores:t1, laser:t2, hielo:t3 }, 'colores');
