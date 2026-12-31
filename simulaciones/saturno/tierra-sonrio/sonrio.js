// El día que la Tierra sonrió (19 jul 2013, 21:27 UTC): Cassini fotografía a Saturno a contraluz, con la Tierra a unos 1440 millones de km. Wikipedia.
// La escena a contraluz y el anillo E son un dibujo; el puntito de la Tierra es más grande que en la foto real.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["CICLOPS · El equipo de cámaras de Cassini", "https://ciclops.org/"], ['Wikipedia · El día que la Tierra sonrió', 'https://en.wikipedia.org/wiki/The_Day_the_Earth_Smiled'], ['NASA · Saturno, Tierra y Luna desde Cassini', 'https://science.nasa.gov/resource/the-day-the-earth-smiled/']];

/* ---------- 1 · el retrato a contraluz ---------- */
const S1 = escena({ sol:[0, .05, -1], luz:2.5, cielo:.03, astros:5000 }), RS = 6;
const sat = mundo('saturno.webp', RS, { seg:128 }); sat.scale.y = .9; S1.add(sat);
const halo = mesh(new THREE.SphereGeometry(RS*1.02, 96, 48), new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.BackSide, blending:THREE.AdditiveBlending, uniforms:{}, vertexShader:`varying vec3 vN, vV; void main(){ vN = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position, 1.); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }`, fragmentShader:`varying vec3 vN, vV; void main(){ float r = pow(1. - abs(dot(vN, vV)), 6.); gl_FragColor = vec4(vec3(1., .85, .6)*r*1.4, r); }` }), S1, 0, 0, 0); halo.scale.y = .9;
const anillo = (r0, r1, c, op) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 256, 1), new THREE.MeshBasicMaterial({ color:c, transparent:true, opacity:op, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending })); m.rotation.x = -PI/2 + .12; S1.add(m); return m; };
anillo(RS*1.24, RS*2.27, 0xffd9a8, .35); anillo(RS*2.3, RS*2.35, 0xfff0d0, .25); anillo(RS*3, RS*8, 0x9fd0ff, .08);
const tierra = punto(0x8ec5ff, 1.1, true); tierra.position.set(-RS*2.5, -RS*.5, -2); S1.add(tierra);
let quiero = false;
const t1 = { S:S1, brillo:0, k:'El retrato', v:{ p:[0, 3, 38], t:[-2, -1, 0], near:.05, far:5000, min:12, max:200, k:1.7 },
  html:`<h3>Una foto de la Tierra desde Saturno</h3><p>El <b>19 de julio de 2013</b>, la nave <b>Cassini</b> se puso a la <b>sombra de Saturno</b>, con el Sol justo detrás del planeta. Así la luz no encandilaba la cámara y se podía fotografiar todo a contraluz: los anillos brillando y, a lo lejos, un puntito azul: <b>la Tierra</b>, a unos <b>1440 millones de km</b>.</p><p>La idea fue de <b>Carolyn Porco</b>, jefa del equipo de cámaras. Por primera vez se avisó antes a la gente: la NASA invitó a todos a <b>salir y saludar a Saturno</b> a la hora de la foto. Por eso se llama «el día que la Tierra sonrió».</p><p>Cassini sacó <b>323 fotos</b> en unas cuatro horas para armar el retrato completo.</p>${kv({ 'Fecha': '19 jul 2013, 21:27 UTC', 'Distancia a la Tierra': 'unos 1440 millones de km', 'Fotos': '323 en 4 horas (141 en el retrato)', 'La idea': 'Carolyn Porco' })}${nota('la fecha, la distancia y las cifras. La escena es un dibujo del retrato, no la foto: la Tierra real ocupa apenas un puntito.')}${mas(['../sondas/', 'Las sondas en Saturno'], ['../rayos/', 'Los rayos de los anillos'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="sa">¡Saludar a Saturno!</button>`,
  liga(){ $('sa').onclick = () => quiero = true; }, entra(){ quiero = false; },
  paso(dt, s, a){ sat.rotation.y = s*.02; tierra.scale.setScalar(1.1 + (quiero ? .6*Math.abs(Math.sin(s*4)) : .2*Math.sin(s*2)));
    a.msg(quiero ? '¡Hola, Saturno!' : 'A contraluz', quiero ? 'Ese día, gente de todo el mundo salió a saludar mientras Cassini sacaba la foto.' : 'El puntito azul de la izquierda, abajo de los anillos, es la Tierra.'); },
  etq:[['Saturno', '', V(0, RS + 1.5, 0), null, 0], ['la Tierra', 'y la Luna, juntitas', () => tierra.position.clone().add(V(0, 1.4, 0)), null, 0]] };

pagina({ retrato:t1 }, 'retrato');
