// 12P/Pons–Brooks, el cometa «con cuernos». Elementos de Wikipedia (época 5 may 2025): q = 0,781 UA, e = 0,95466, i = 74,190°, Ω = 255,86°, ω = 199,01°, período 71,491 años.
// Perihelio: 21 abr 2024 (hora aproximada). Estallidos de 2023 según Wikipedia y Space.com; la forma de la coma es un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, mesh, chips, alElegir, linea, punto, chico } from '../../comun/sondas.js';
const PI = Math.PI, D = PI/180, AN = 365.25*864e5;
const F = [['Wikipedia · 12P/Pons–Brooks', 'https://en.wikipedia.org/wiki/12P/Pons%E2%80%93Brooks'], ['Space.com · El cometa pierde sus cuernos', 'https://www.space.com/comet-headed-for-earth-loses-its-iconic-horns-and-turns-green'], ['Jewitt y Luu · Estallidos de 12P (arXiv)', 'https://arxiv.org/abs/2504.20316']];
const q = .781, e = .95466, a = q/(1 - e), I = 74.19*D, O = 255.86*D, W = 199.01*D, P = 71.491, T = Date.parse('2024-04-21T03:00:00Z');
function pos(ms){ let M = 2*PI*((ms - T)/AN)/P; M = ((M + PI) % (2*PI) + 2*PI) % (2*PI) - PI; let E = e > .8 ? PI*Math.sign(M || 1) : M; for (let i = 0; i < 50; i++){ const d = (E - e*Math.sin(E) - M)/(1 - e*Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) break; }
  const x0 = a*(Math.cos(E) - e), y0 = a*Math.sqrt(1 - e*e)*Math.sin(E), nu = Math.atan2(y0, x0), r = Math.hypot(x0, y0), u = W + nu;
  return { r, p:[r*(Math.cos(O)*Math.cos(u) - Math.sin(O)*Math.sin(u)*Math.cos(I)), r*(Math.sin(O)*Math.cos(u) + Math.cos(O)*Math.sin(u)*Math.cos(I)), r*Math.sin(u)*Math.sin(I)] }; }
const aS = (p, k) => V(p[0], p[2], -p[1]).multiplyScalar(k);
const anio = (ms) => new Date(ms).getUTCFullYear();

/* ---------- 1 · su órbita de 71 años ---------- */
const S1 = escena({ sol:[0, 1, 0], luz:0, cielo:.4, astros:6000 }), K = 1.2;
S1.add(punto(0xffe9b0, 2, true));
const PL = [['Tierra', 1, 0x6fa8ff], ['Júpiter', 5.2, 0xe3b98a], ['Saturno', 9.58, 0xe8d6a0], ['Urano', 19.2, 0x9fe0e8], ['Neptuno', 30.1, 0x6f8cff]];
for (const [n, r, c] of PL) S1.add(linea(Array.from({ length:129 }, (_, k) => V(Math.cos(k/128*2*PI)*r*K, 0, Math.sin(k/128*2*PI)*r*K)), c, .35));
S1.add(linea(Array.from({ length:721 }, (_, k) => aS(pos(T + (k/720 - .5)*P*AN).p, K)), 0xffb547, .7));
const com = punto(0x9dffb5, 1.1, true); S1.add(com);
let t1 = Date.parse('2024-04-21T00:00:00Z'), corre = true;
const t1o = { S:S1, k:'Su órbita', v:{ p:[30, 30, 40], t:[0, 0, -4], near:.05, far:5000, min:5, max:400, k:1.6 },
  html:`<h3>Vuelve cada 71 años</h3><p>Lo vio primero <b>Jean-Louis Pons</b> en 1812 y otra vez <b>William Brooks</b> en 1883: por eso lleva los dos nombres.</p><p>Da una vuelta al Sol cada <b>71 años</b>. Se acerca hasta 0,78 UA del Sol (un poco más adentro que la órbita de Venus) y se aleja más allá de <b>Neptuno</b>. Su órbita está muy inclinada: 74°.</p><p>La última vez pasó lo más cerca del Sol el <b>21 de abril de 2024</b>, y de la Tierra el 2 de junio de 2024, a 1,55 UA. Vuelve en <b>2095</b>.</p>${kv({ 'Da una vuelta en': '71,5 años', 'Más cerca del Sol': '0,781 UA (21 abr 2024)', 'Más lejos del Sol': `${num(a*(1 + e), 1)} UA`, 'Inclinación': '74,2°', 'Núcleo': 'unos 17 km' })}${nota('la órbita, calculada con los elementos publicados; la hora del perihelio es aproximada. Las órbitas de los planetas son círculos.')}${mas(['../halley/', 'El cometa Halley, otro que vuelve'], ['../neowise/', 'NEOWISE, el cometa de 2020'])}${fuentes(F)}`,
  mandos:`<input type="range" id="d1" min="${Date.parse('1954-05-01')}" max="${Date.parse('2096-01-01')}" step="${AN/12}" value="${t1}" aria-label="Año" style="width:100%"><button class="chip" id="p1">❚❚ Pausa</button>`,
  liga(){ $('d1').oninput = () => { t1 = +$('d1').value; corre = false; }; $('p1').onclick = () => { corre = !corre; }; },
  entra(){},
  paso(dt, s, a){ if (corre){ const r = pos(t1).r; t1 += dt*AN*lim(r/6, .05, 4); if (t1 > Date.parse('2096-01-01')) t1 = Date.parse('1954-05-01'); $('d1').value = t1; } $('p1').textContent = corre ? '❚❚ Pausa' : '▶ Andar';
    const c = pos(t1); com.position.copy(aS(c.p, K)); a.msg(`Año ${anio(t1)}`, `Del Sol: ${num(c.r, 1)} UA. ${c.r < 3 ? 'Cerca del Sol va rapidísimo.' : 'Lejos del Sol va lentísimo.'}`); },
  etq:[['Sol', '', V(0, 1.4, 0), null, 0], ...PL.map(([n, r]) => [n, '', V(0, .6, r*K), null, 0]), ['Pons-Brooks', '', () => com.position.clone().add(V(0, 1.2, 0)), null, 0]] };

/* ---------- 2 · los cuernos ---------- */
const S2 = new THREE.Scene(); S2.background = new THREE.Color(0x03050b);
const est = (() => { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 900; i++) p.push((Math.random() - .5)*80, (Math.random() - .5)*50, -5); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color:0xffffff, size:1.3, sizeAttenuation:false })); })(); S2.add(est);
const U = { uCuerno:{ value:1 }, uBrillo:{ value:1 }, uVerde:{ value:0 }, uT:{ value:0 } };
const coma = mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:U,
  vertexShader:`varying vec2 vU; void main(){ vU = uv - .5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform float uCuerno, uBrillo, uVerde, uT; varying vec2 vU; void main(){ vec2 p = vU*2.; float r = length(p), a = atan(p.y, p.x);
    float halo = exp(-r*r*14.)*.9 + exp(-r*4.)*.35;
    // la sombra: una cuña oscura que sale del centro hacia abajo y deja dos «cuernos» arriba a los lados
    float cu = smoothstep(.55, .05, abs(a + 1.5708))*smoothstep(.04, .2, r);
    float bor = smoothstep(.62, .42, abs(abs(a + 1.5708) - .62))*smoothstep(.1, .5, r)*exp(-r*1.8)*.7;   // borde más brillante a los lados de la sombra
    float v = halo*(1. - .93*cu*uCuerno) + bor*uCuerno; v *= uBrillo*.55;
    vec3 c = mix(vec3(1., .96, .85), vec3(.55, 1., .6), uVerde);
    gl_FragColor = vec4(c*v, v); }` }), S2, 0, 0, 0);
const FE = { jul:['20 de julio de 2023', 'Primer estallido: 100 veces más brillante de golpe, a 3,9 UA del Sol. Aparecen los «cuernos».', 1, 1, 0], oct:['5 de octubre de 2023', 'Otro estallido, más fuerte. Los cuernos se ven otra vez, más marcados.', 1.2, 1.15, 0], oct31:['31 de octubre de 2023', 'Estallido más suave: los cuernos se notan mucho menos.', .45, .9, 0], nov:['14 de noviembre de 2023', 'El más fuerte de todos, más de 100 veces más brillante. Esta vez la coma salió redonda: sin cuernos.', 0, 1.5, 0], abr:['Abril de 2024', 'Ya cerca del Sol, con su coma verde por el carbono que brilla.', 0, 1.1, .7] };
let fe = 'jul';
const t2 = { S:S2, k:'Los cuernos', v:{ p:[0, 0, 26], t:[0, 0, 0], near:.1, far:500, min:10, max:60, k:1.6 },
  html:`<h3>¿Por qué le salieron cuernos?</h3><p>En 2023, todavía lejos del Sol, Pons-Brooks tuvo <b>varios estallidos</b>: de golpe echaba tanto gas y polvo que se ponía hasta 100 veces más brillante. En algunos, la nube que lo rodea (la <b>coma</b>) tomó una forma rara, con dos <b>cuernos</b>. Por eso le dicen «el cometa del diablo».</p><p>La explicación todavía <b>se discute</b>:</p><p>• Un astrónomo británico, Richard Miles, cree que un <b>bulto del núcleo</b> tapaba parte del gas que salía y dejaba una <b>sombra</b> en medio.</p><p>• Dos científicos que lo estudiaron, David Jewitt y Jane Luu, dicen que la forma la armó la <b>presión de la luz del Sol</b> empujando el polvo del estallido.</p><p>Toca las fechas para ver cómo cambió.</p>${nota('las fechas de los estallidos y cuánto subió el brillo. La forma de los cuernos es un dibujo; de dónde salen, se discute.')}${fuentes(F)}`,
  mandos:chips('fe', [['jul', '20 jul 2023'], ['oct', '5 oct'], ['oct31', '31 oct'], ['nov', '14 nov'], ['abr', 'Abr 2024']], 'jul'),
  liga(){ alElegir('fe', k => fe = k); }, entra(){},
  paso(dt, s, a){ const f = FE[fe]; U.uCuerno.value += (f[2] - U.uCuerno.value)*Math.min(1, dt*3); U.uBrillo.value += (f[3] - U.uBrillo.value)*Math.min(1, dt*3); U.uVerde.value += (f[4] - U.uVerde.value)*Math.min(1, dt*3); a.msg(f[0], f[1]); } };

pagina({ orbita:t1o, cuernos:t2 }, 'cuernos');
