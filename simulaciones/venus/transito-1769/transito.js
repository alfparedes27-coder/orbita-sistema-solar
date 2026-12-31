// El tránsito de Venus del 3 jun 1769, visto desde Tahití por Cook y Green. Con Astronomy Engine se calcula la posición de Venus sobre el Sol desde Tahití y desde Vardø (Noruega).
// Resultado de la época: Hornsby (1771), 93 726 900 millas; hoy 92 955 000 (0,8 % de diferencia). Wikipedia. La gota negra está dibujada.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, D = PI/180, F = [['Wikipedia · Tránsito de Venus de 1769 en Tahití', 'https://en.wikipedia.org/wiki/1769_transit_of_Venus_observed_from_Tahiti'], ['Astronomy Engine', 'https://github.com/cosinekitty/astronomy']];
const TAH = new AE.Observer(-17.495, -149.495, 0), VAR = new AE.Observer(70.37, 31.11, 0);
const T0 = Date.parse('1769-06-03T19:00:00Z'), T1 = Date.parse('1769-06-04T02:30:00Z');
// posición de Venus respecto del centro del Sol, en radios del Sol, vista desde un lugar
function rel(ob, ms){ const t = AE.MakeTime(new Date(ms)), s = AE.Equator(AE.Body.Sun, t, ob, true, true), v = AE.Equator(AE.Body.Venus, t, ob, true, true); const rS = 959.63/s.dist/3600;   // radio aparente del Sol en grados
  const dx = (v.ra - s.ra)*15*Math.cos(s.dec*D), dy = v.dec - s.dec; return V(dx/rS, dy/rS, 0); }
const camino = (ob) => { const P = []; for (let m = T0 - 3*3600e3; m <= T1 + 3*3600e3; m += 300e3) P.push(rel(ob, m).setZ(.005)); return P; };

/* ---------- 1 · desde dos lugares ---------- */
const S1 = new THREE.Scene(); S1.background = new THREE.Color(0x05070d);
const sol = mesh(new THREE.CircleGeometry(1, 128), new THREE.MeshBasicMaterial({ color:0xffc46a }), S1, 0, 0, 0);
const borde = mesh(new THREE.RingGeometry(.92, 1, 128), new THREE.MeshBasicMaterial({ color:0xd8742a, transparent:true, opacity:.5 }), S1, 0, 0, .001);
const cT = camino(TAH), cV = camino(VAR); for (const [c, col] of [[cT, 0x2a6bff], [cV, 0xff2a7a]]){ const l = linea(c, col, 1); l.material.depthTest = false; l.renderOrder = 5; S1.add(l); }
const vT = mesh(new THREE.CircleGeometry(.032, 32), new THREE.MeshBasicMaterial({ color:0x000000 }), S1, 0, 0, .01), vV = mesh(new THREE.CircleGeometry(.032, 32), new THREE.MeshBasicMaterial({ color:0x000000 }), S1, 0, 0, .01);
let t1 = T0 - 1800e3;
const t1o = { S:S1, k:'Desde dos lugares', v:{ p:[.2, .35, 3.6], t:[.2, .35, 0], near:.01, far:100, min:1.5, max:10, k:1.7 },
  html:`<h3>Medir el sistema solar con un puntito negro</h3><p>Dos veces por siglo, Venus pasa justo por delante del Sol: se ve como un <b>puntito negro</b> que cruza en unas horas. En el siglo XVIII eso servía para medir algo que nadie sabía: <b>a qué distancia está el Sol</b>.</p><p>La idea: si dos personas muy lejos una de otra miran el mismo tránsito, ven a Venus cruzar por <b>caminos un poquito distintos</b>. Esa diferencia, con trigonometría, da la distancia.</p><p>Para el tránsito del <b>3 de junio de 1769</b>, Inglaterra mandó al capitán <b>James Cook</b> y al astrónomo <b>Charles Green</b> hasta <b>Tahití</b>. Otros lo miraron desde el norte de Noruega. Azul: el camino visto desde Tahití. Rosado: desde Vardø, en Noruega.</p>${kv({ 'Fecha': '3 jun 1769', 'En Tahití': 'Cook, Green, Banks y Solander', 'Lugar': 'Punta Venus, bahía de Matavai', 'Distancia calculada (1771)': '93 726 900 millas', 'Hoy': '92 955 000 millas: solo 0,8 % de diferencia' })}${nota('los dos caminos se calculan con Astronomy Engine; la separación entre ellos es la real, por eso se ve tan chiquita. Las cifras de la distancia son de Wikipedia.')}${mas(['../../mercurio/transitos/', 'Los tránsitos de Mercurio'], ['../mariner-2/', 'Mariner 2'])}${fuentes(F)}`,
  mandos:`<input type="range" id="h1" min="${T0 - 1800e3}" max="${T1 + 1800e3}" step="60000" value="${t1}" aria-label="Hora" style="width:100%">`,
  liga(){ $('h1').oninput = () => t1 = +$('h1').value; }, entra(){},
  paso(dt, s, a){ t1 += dt*900e3/60; if (t1 > T1 + 1800e3) t1 = T0 - 1800e3; $('h1').value = t1; vT.position.copy(rel(TAH, t1)).setZ(.01); vV.position.copy(rel(VAR, t1)).setZ(.02); vT.renderOrder = vV.renderOrder = 6;
    const h = new Date(t1).toISOString().slice(11, 16); a.msg(`3-4 jun 1769, ${h} UTC`, 'Azul: Venus vista desde Tahití. Rosado: desde Noruega. Casi encima, pero no del todo.'); } };

/* ---------- 2 · la gota negra ---------- */
const S2 = new THREE.Scene(); S2.background = new THREE.Color(0x05070d);
const U = { uX:{ value:0 }, uK:{ value:1 } };
mesh(new THREE.PlaneGeometry(4, 2.6), new THREE.ShaderMaterial({ uniforms:U, vertexShader:`varying vec2 vU; void main(){ vU = (uv - .5)*vec2(4., 2.6); gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform float uX, uK; varying vec2 vU; void main(){ vec2 c = vec2(-6., 0.); float dS = length(vU - c) - 6.;   // borde del Sol, a la izquierda
    float dV = length(vU - vec2(uX, 0.)) - .32; float sol = smoothstep(.02, -.02, dS); float ven = smoothstep(.02, -.02, dV);
    float puente = exp(-pow(vU.y/.18, 2.))*smoothstep(.6, 0., abs(vU.x - (uX - .32 + (-dS + dV)*.0)))*smoothstep(.55, .0, dV + max(dS, 0.)*0. )*uK*smoothstep(.0, -.6, dS);
    float b = sol*(1. - ven); b *= 1. - clamp(puente*smoothstep(.5, 0., -dS + .0) , 0., 1.)*smoothstep(.4, 0., dV);
    vec3 col = mix(vec3(.02), vec3(1., .78, .42)*(1. - .4*length(vU - c)/6.), b); gl_FragColor = vec4(col, 1.); }` }), S2, 0, 0, 0);
let gota = true, t2 = 0;
const t2o = { S:S2, k:'La gota negra', v:{ p:[0, 0, 3.2], t:[0, 0, 0], near:.01, far:100, min:1.5, max:10, k:1.8 },
  html:`<h3>Una gota que arruinó las medidas</h3><p>Para medir bien había que anotar el <b>segundo exacto</b> en que Venus se despegaba del borde del Sol. Pero justo en ese momento aparecía una especie de <b>gota negra</b>: un puente oscuro que unía a Venus con el borde, y nadie sabía cuándo anotar.</p><p>Cook y Green anotaron tiempos distintos aunque estaban juntos. Por eso las medidas no salieron tan exactas como se esperaba. Antes se pensaba que la gota venía del aire de Venus; hoy se cree que la causa es el <b>aire de la Tierra</b>, que hace temblar la imagen.</p><p>Charles Green murió en el viaje de regreso.</p>${nota('la explicación de hoy y lo que pasó, según Wikipedia. El dibujo de la gota es una imitación.')}${fuentes(F)}`,
  mandos:`<button class="chip" id="gt">Sin aire que tiemble</button>`,
  liga(){ $('gt').onclick = () => { gota = !gota; $('gt').textContent = gota ? 'Sin aire que tiemble' : 'Con aire que tiembla'; }; }, entra(){ t2 = 0; },
  paso(dt, s, a){ t2 += dt; U.uX.value = -.6 + ((t2*.08) % 1.4); U.uK.value = gota ? 1 : 0; a.msg(gota ? 'Con la gota negra' : 'Sin la gota negra', gota ? 'Venus parece pegada al borde por un puente oscuro: ¿cuándo se despegó?' : 'Así se vería sin el temblor del aire: el momento es claro.'); } };

pagina({ dos:t1o, gota:t2o }, 'dos');
