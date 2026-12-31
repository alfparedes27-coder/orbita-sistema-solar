// Explorer 1 (1 feb 1958, 03:47:56 GMT, Juno I): 13,97 kg, órbita 358 × 2550 km, 33,24°, 114,8 min. Su contador Geiger se «calló» sobre Sudamérica por encima de unos 2000 km: estaba saturado.
// Así se descubrieron los cinturones de Van Allen (confirmado por el Explorer 3). Última señal 23 may 1958; cayó el 31 mar 1970. Wikipedia. La forma de los cinturones es un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { orbitaTierra } from '../orbita-tierra.js';
const PI = Math.PI, F = [["Van Allen 1958 · Lo que contó el Geiger (Jet Propulsion)", "https://doi.org/10.2514/8.7396"], ['Wikipedia · Explorer 1', 'https://en.wikipedia.org/wiki/Explorer_1'], ['NASA · Explorer 1', 'https://science.nasa.gov/mission/explorer-1/']];
const RT = 6.371;
function cinturon(r0, r1, col, op){ const pts = []; for (let i = 0; i <= 64; i++){ const la = (i/64 - .5)*PI*.75, r = r0*Math.cos(la)**2; pts.push(new THREE.Vector2(r*Math.cos(la), r*Math.sin(la))); } for (let i = 64; i >= 0; i--){ const la = (i/64 - .5)*PI*.8, r = r1*Math.cos(la)**2; pts.push(new THREE.Vector2(r*Math.cos(la), r*Math.sin(la))); }
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 96), new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:op, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending })); }

/* ---------- 1 · el contador que se calló ---------- */
const S1 = escena({ sol:[.6, .4, .8], luz:3, cielo:.2, astros:6000 }), O = orbitaTierra(S1, { perigeo:358, apogeo:2550, inc:33.24, periodo:114.8, w:1.2 });
const int = cinturon(RT*1.15, RT*2.4, 0xff7a59, .12), ext = cinturon(RT*3, RT*6, 0x7fb8ff, .07); S1.add(int, ext); int.visible = ext.visible = false;
const sat = punto(0xffffff, .9, true); S1.add(sat);
let t1 = 0, ver = false, cuentas = [];
const t1o = { S:S1, brillo:0, k:'El contador', v:{ p:[0, 10, 30], t:[0, 0, 0], near:.02, far:5000, min:8, max:200, k:1.7 },
  html:`<h3>El primer satélite de Estados Unidos… y un silencio raro</h3><p><b>Explorer 1</b> salió el <b>1 de febrero de 1958</b> (31 de enero en Florida), cuatro meses después del Sputnik. Era un tubo de <b>14 kg</b> que giraba como una bala.</p><p>Llevaba un <b>contador Geiger</b> de <b>James Van Allen</b>, de la Universidad de Iowa, para contar las partículas que llegan del espacio. Pero algo raro pasaba: cuando el satélite subía por encima de unos <b>2000 km</b>, sobre Sudamérica, el contador marcaba <b>cero</b>.</p><p>Van Allen entendió que no era que no hubiera nada: había <b>tantas partículas</b> que el contador se saturaba y dejaba de contar. La Tierra está rodeada de <b>cinturones de partículas</b> atrapadas por su imán. Hoy se llaman <b>cinturones de Van Allen</b>.</p>${kv({ 'Lanzamiento': '1 feb 1958, 03:47 UTC', 'Masa': '13,97 kg', 'Órbita': 'de 358 a 2550 km', 'Una vuelta': '114,8 min', 'Última señal': '23 may 1958', 'Cayó': '31 mar 1970' })}${nota('las cifras (Wikipedia). La órbita tiene su forma real con orientación aproximada; la forma de los cinturones y su color son un dibujo. Las cuentas del contador son una imitación.')}${mas(['../vanguard-1/', 'Vanguard 1'], ['../../cosmonautas/sputnik/', 'Sputnik 1'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="vc">Mostrar los cinturones</button>`,
  liga(){ $('vc').onclick = () => { ver = !ver; int.visible = ext.visible = ver; $('vc').textContent = ver ? 'Ocultar los cinturones' : 'Mostrar los cinturones'; }; }, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt*240; const p = O.en(t1); sat.position.copy(p); O.gira(t1); const h = (p.length() - RT)*1000, cero = h > 2000;
    a.msg(cero ? `A ${num(h)} km: el contador marca 0` : `A ${num(h)} km: el contador cuenta`, cero ? '¿Silencio? No: tantas partículas que el contador se satura.' : `Unas ${Math.round(20 + 30*Math.random())} partículas por segundo (imitación).`); },
  etq:[['Explorer 1', '', () => sat.position.clone().add(V(0, 1, 0)), null, 0]] };

pagina({ contador:t1o }, 'contador');
