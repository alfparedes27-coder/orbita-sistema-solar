// El rastreador de estrellas: una cámara que fotografía estrellas, reconoce su dibujo con un catálogo y le dice a la nave hacia dónde mira.
// Cómo funciona, según Wikipedia. El modelo es de un rastreador típico, no de uno en particular; el cielo de la pestaña 2 es inventado.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, mesh, cil, caja, M, mt, chips, alElegir, linea, punto, chico } from '../../comun/sondas.js';
import { pieza, taller, mesa } from '../taller.js';
const PI = Math.PI, F = [["Liebe 1995 · Rastreadores de estrellas (IEEE)", "https://doi.org/10.1109/62.387971"], ['Wikipedia · Rastreador de estrellas', 'https://en.wikipedia.org/wiki/Star_tracker'], ['JPL · El rescate de Deep Space 1 (2000)', 'https://www.jpl.nasa.gov/news/space-rescue-makes-close-encounter-possible/']];
const al = mt(0xb9bec6, .35, .8), os = mt(0x1d2026, .6, .3), neg = mt(0x0a0a0c, .9, 0, { side:THREE.DoubleSide }), vid = mt(0x9fc8ff, .05, .2, { transparent:true, opacity:.5 }), verde = mt(0x23623f, .6, .1);
const PZ = () => [
  pieza('caja', 'Caja', 'Guarda la electrónica, protegida del frío y de la radiación del espacio.', [0, -1.2, 0], g => { caja(1.6, .9, 1.6, al, g, 0, .45, 0); }, 'La caja de metal de abajo.'),
  pieza('sensor', 'Sensor de imagen', 'Como el de una cámara de fotos: millones de cuadritos que cuentan la luz de cada estrella.', [2.2, .6, 0], g => { caja(.7, .06, .7, verde, g, 0, .95, 0); caja(.45, .03, .45, mt(0x30304a, .2, .6), g, 0, .99, 0); }, 'La plaquita verde con el cuadrado oscuro.'),
  pieza('lente', 'Lente', 'Junta la luz de las estrellas y la enfoca sobre el sensor.', [-2.2, 1.2, 0], g => { cil(.42, .42, .5, os, g, 0, 1.3, 0, 32); mesh(new THREE.SphereGeometry(.4, 32, 12, 0, 2*PI, 0, PI/5), vid, g, 0, 1.25, 0); }, 'El cilindro con el vidrio.'),
  pieza('parasol', 'Parasol', 'Un tubo negro con anillos por dentro. Ataja la luz del Sol, de la Tierra y del propio brillo de la nave, que encandilarían a la cámara.', [0, 3, -2], g => { cil(.55, .8, 1.8, neg, g, 0, 2.45, 0, 40); for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.55 + i*.06, .03, 6, 40).rotateX(PI/2), neg, g, 0, 1.8 + i*.4, 0); }, 'El tubo negro de arriba.'),
  pieza('compu', 'Computadora y catálogo', 'Busca en la foto los puntos de luz, mide los ángulos entre ellos y los compara con un catálogo de miles de estrellas guardado en su memoria.', [0, .5, 2.3], g => { caja(1.2, .08, 1, verde, g, 0, .2, .2); for (let i = 0; i < 3; i++) caja(.25, .1, .25, os, g, -.35 + i*.35, .28, .2); }, 'La tarjeta con chips.') ];
const S1 = escena({ sol:[.5, .9, .7], luz:3, cielo:1, astros:0, fondo:0x0a0e16, sombra:8 }); mesa(S1, 0, 14);
const t1 = taller({ S:S1, k:'Ármalo', piezas:PZ(), v:{ p:[4, 4.4, 6], t:[0, 1.2, 0], near:.05, far:200, min:1.5, max:40, k:1.35 }, ve:{ p:[6, 6, 9.5], t:[0, 1.4, 0], near:.05, far:200, min:1.5, max:40, k:1.45 },
  html:`<h3>Una cámara que sabe hacia dónde mira</h3><p>En el espacio no hay arriba ni abajo, ni brújula. Para saber hacia dónde apunta, una nave hace lo mismo que los navegantes de antes: <b>mira las estrellas</b>.</p><p>El <b>rastreador de estrellas</b> es una cámara chiquita con su computadora. Saca una foto, encuentra los puntos de luz, mide los ángulos entre ellos y busca ese dibujo en un <b>catálogo de miles de estrellas</b>. Cuando lo encuentra, sabe exactamente hacia dónde mira la nave.</p><p>Los primeros se usaron en los años cincuenta, en misiles que viajaban lejos; hoy los llevan casi todas las naves y satélites.</p>${nota('cómo funciona. El tamaño y la forma son de un rastreador típico, no de uno en particular.')}${mas(['../ruedas-de-reaccion/', 'Las ruedas de reacción, que giran la nave'], ['../../cometas/borrelly/#rescate', 'Deep Space 1: cuando se dañó el rastreador'])}${fuentes(F)}` });

/* ---------- 2 · reconocer el dibujo ---------- */
const S2 = new THREE.Scene(); S2.background = new THREE.Color(0x02040a);
const est = (() => { const g = new THREE.BufferGeometry(), p = [], c = []; for (let i = 0; i < 700; i++){ p.push((Math.random() - .5)*60, (Math.random() - .5)*40, 0); const b = .3 + Math.random()*.7; c.push(b, b, b); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ size:2.2, sizeAttenuation:false, vertexColors:true })); })(); S2.add(est);
const cuadro = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-6, -4, .1), V(6, -4, .1), V(6, 4, .1), V(-6, 4, .1)]), new THREE.LineBasicMaterial({ color:0xffb547 })); S2.add(cuadro);
const tri = linea([V(), V(), V(), V()], 0x9fffb0, .9); tri.frustumCulled = false; S2.add(tri);
const pos = est.geometry.attributes.position.array;
let t2 = 0, mira = V(0, 0, 0), dest = V(8, 5, 0), fase = 0;
const t2o = { S:S2, k:'Reconocer el dibujo', v:{ p:[0, 0, 30], t:[0, 0, 0], near:.1, far:500, min:10, max:80, k:1.6 },
  html:`<h3>Juntar los puntos</h3><p>El recuadro naranja es lo que ve la cámara. La computadora elige las estrellas más brillantes, las une en <b>triángulos</b> y mide sus lados. Después busca en el catálogo un triángulo igual.</p><p>Con dos o tres triángulos que coinciden, ya sabe qué estrellas son… y por lo tanto hacia dónde mira la nave. Lo hace varias veces por segundo mientras la nave gira.</p>${nota('el método de comparar dibujos de estrellas con un catálogo. Este cielo es inventado y la búsqueda está muy simplificada.')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t2 = 0; },
  paso(dt, s, a){ t2 += dt; if (t2 > 4){ t2 = 0; dest = V((Math.random() - .5)*40, (Math.random() - .5)*24, 0); } mira.lerp(dest, Math.min(1, dt*1.5)); cuadro.position.copy(mira);
    const den = []; for (let i = 0; i < pos.length; i += 3){ if (Math.abs(pos[i] - mira.x) < 5.5 && Math.abs(pos[i + 1] - mira.y) < 3.5){ den.push(V(pos[i], pos[i + 1], .2)); if (den.length >= 3) break; } }
    const ok = den.length >= 3 && t2 > 1.5; tri.geometry.setFromPoints(ok ? [den[0], den[1], den[2], den[0]] : [V(), V(), V(), V()]);
    a.msg(ok ? '¡Encontrado en el catálogo!' : 'La nave está girando…', ok ? 'Ese triángulo de estrellas coincide: ya sabe hacia dónde mira.' : 'Buscando estrellas brillantes en la foto.'); } };

pagina({ arma:t1, dibujo:t2o }, 'arma');
