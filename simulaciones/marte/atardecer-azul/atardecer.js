// Atardeceres azules en Marte. NASA/JPL: el Curiosity fotografió un atardecer azul en el cráter Gale el 15 abr 2015 (sol 956). El polvo fino de Marte deja pasar mejor la luz azul
// en la dirección del Sol; por eso, cerca del Sol, el cielo se ve azulado al atardecer. De día el cielo marciano es color caramelo. En la Tierra pasa al revés. Los colores del cielo son dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, suelo, barraD, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Ehlers 2014 · Lunas azules y atardeceres de Marte (Applied Optics)", "https://doi.org/10.1364/AO.53.001808"], ["Lemmon 2015 · El polvo del aire de Marte (Icarus)", "https://doi.org/10.1016/j.icarus.2014.03.029"], ['NASA/JPL · El atardecer azul del Curiosity', 'https://www.jpl.nasa.gov/images/pia19400-sunset-in-mars-gale-crater/'], ['Wikipedia · Clima de Marte', 'https://en.wikipedia.org/wiki/Climate_of_Mars']];
const U = { sol:{ value:V(0, .5, -1).normalize() }, marte:{ value:1 } };
const cielo = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, uniforms:U,
  vertexShader:'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
  fragmentShader:`varying vec3 d; uniform vec3 sol; uniform float marte; void main(){ vec3 n = normalize(d); float h = max(n.y, 0.), c = max(dot(n, sol), 0.), a = sol.y, dia = smoothstep(-.12, .25, a), tar = 1. - smoothstep(.05, .45, a);
    vec3 M = mix(vec3(.80,.60,.42), vec3(.55,.40,.30), h)*mix(.15, 1., dia); M = mix(M, vec3(.42,.6,.95)*(.5 + .7*dia), clamp(pow(c, 30.)*1.2 + pow(c, 8.)*.35, 0., 1.)*(.2 + .8*tar));
    vec3 T = mix(vec3(.62,.78,.98), vec3(.18,.38,.82), h)*mix(.08, 1., dia); T = mix(T, vec3(1.,.45,.18), pow(c, 3.)*tar*.9*(1. - h*.6));
    vec3 col = mix(T, M, marte); col += vec3(1.,.95,.85)*smoothstep(.99975, .9999, c)*2.*step(-.02, a); gl_FragColor = vec4(col, 1.); }` }));
const S1 = escena({ sol:[0, .5, -1], luz:2, cielo:.5, astros:0 }); S1.add(cielo); const pi = suelo({ tam:900, c1:0x8a5a3c, c2:0x6a4532, rep:.3, seg:160, alto:(x, z) => 1.5*Math.sin(x*.01 + 2)*Math.cos(z*.012) + .3*Math.sin(x*.1 + z*.07) }); S1.add(pi);
let alt = 3, donde = 'marte';
const t1 = { S:S1, brillo:.03, k:'El cielo al revés', v:{ p:[0, 2, 30], t:[0, 5, -20], near:.1, far:3000, min:5, max:60, k:1 },
  html:`<h3>En Marte el atardecer es azul</h3><p>En la Tierra el cielo es <b>azul de día</b> y <b>naranja al atardecer</b>. En Marte es al revés: el cielo es <b>color caramelo</b> de día, y al ponerse el Sol, alrededor de él aparece un <b>resplandor azul</b>.</p><p>La culpa es del <b>polvo finísimo</b> que flota en el aire de Marte. Ese polvo desvía la luz roja hacia todos lados y deja pasar mejor la azul justo en la dirección del Sol.</p><p>El rover <b>Curiosity</b> lo fotografió el <b>15 de abril de 2015</b>, desde el cráter Gale. Mueve el Sol y compara.</p>${barraD('al', 'Altura del Sol', -6, 40, .5, alt)}${chips('dn', [['marte', 'En Marte'], ['tierra', 'En la Tierra']], 'marte')}${kv({ 'Foto del Curiosity': '15 abr 2015', 'Dónde': 'cráter Gale' })}${nota('lo que pasa y la fecha (NASA/JPL). Los colores del cielo son un dibujo.')}${mas(['../tormenta/', 'La tormenta de 2018'])}${fuentes(F)}`,
  liga(){ $('al').oninput = () => alt = +$('al').value; alElegir('dn', k => donde = k); },
  paso(dt, s, a){ const r = alt*PI/180; U.sol.value.set(0, Math.sin(r), -Math.cos(r)); U.marte.value += ((donde === 'marte' ? 1 : 0) - U.marte.value)*Math.min(1, dt*3); $('alt') && ($('alt').textContent = `Altura del Sol: ${alt}°`);
    pi.material.color.setRGB(...(donde === 'marte' ? [1, 1, 1] : [.55, .75, .5])); S1.userData.sol.position.set(0, Math.sin(r)*100, -Math.cos(r)*100); S1.userData.sol.intensity = Math.max(0, Math.sin(r))*3;
    a.msg(donde === 'marte' ? 'Marte' : 'La Tierra', alt < 8 ? (donde === 'marte' ? 'Atardecer: un halo azul alrededor del Sol.' : 'Atardecer: naranja y rojo cerca del Sol.') : (donde === 'marte' ? 'De día: cielo color caramelo.' : 'De día: cielo azul.')); },
  etq:[] };
pagina({ cielo:t1 }, 'cielo');
