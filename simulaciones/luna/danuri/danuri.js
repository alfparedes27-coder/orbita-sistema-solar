// Danuri (Corea del Sur, 2022): el camino largo de 135 días y ShadowCam, la cámara de la NASA que ve dentro de los cráteres sin Sol.
// Fechas y cifras de Wikipedia. El viaje es el esquema de luna/camino-largo.js. El cráter es un dibujo; la exposición alta imita lo que hace ShadowCam.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, caja, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { caminoLargo } from '../camino-largo.js';
import { fbm } from '../../cometas/nucleo.js';
const PI = Math.PI, F = [["KARI · El instituto coreano que la hizo", "https://www.kari.re.kr/eng"], ['Wikipedia · Danuri', 'https://en.wikipedia.org/wiki/Danuri'], ['NASA · ShadowCam', 'https://www.nasa.gov/missions/shadowcam/']];

/* ---------- 1 · el viaje ---------- */
const S1 = escena({ sol:[1, .3, 0], luz:3, cielo:.2, astros:6000 }), C1 = caminoLargo(S1);
let u1 = 0, dir1 = false;
const t1 = { S:S1, brillo:0, k:'El viaje', v:{ p:[75, 250, 110], t:[70, 0, -5], near:.05, far:5000, min:10, max:800, k:1.7 },
  html:`<h3>Corea llega a la Luna por el camino largo</h3><p><b>Danuri</b> es la primera nave de <b>Corea del Sur</b> a la Luna. Salió el <b>4 de agosto de 2022</b> en un Falcon 9, desde Cabo Cañaveral, y pesaba 678 kg.</p><p>En vez de ir directo, tomó el <b>camino largo</b>: se alejó mucho más allá de la Luna, el Sol la frenó y la devolvió. Tardó unos <b>135 días</b>, pero ahorró combustible para quedarse más tiempo trabajando.</p><p>Entró a su órbita a mediados de <b>diciembre de 2022</b> y desde entonces da vueltas de polo a polo a unos <b>100 km</b> de altura.</p>${kv({ 'Salió': '4 ago 2022, Falcon 9', 'Masa': '678 kg', 'Viaje': 'unos 135 días', 'Llegó': 'mediados de dic 2022', 'Órbita': 'de polo a polo, a unos 100 km' })}${nota('las fechas, la masa y los días de viaje. El camino es un esquema de este tipo de viajes, no el de Danuri exacto.')}${mas(['../hiten/', 'Hiten, el primero en usar el camino largo'], ['../capstone/', 'CAPSTONE, el mismo año'])}${fuentes(F)}`,
  mandos:chips('cm', [['largo', 'Camino largo'], ['corto', 'Camino directo']], 'largo'),
  liga(){ alElegir('cm', k => { dir1 = k === 'corto'; u1 = 0; }); }, entra(){ u1 = 0; dir1 = false; },
  paso(dt, s, a){ u1 += dt/(dir1 ? 4 : 18); if (u1 > 1.15) u1 = 0; C1.avanza(u1, dir1); a.msg(dir1 ? 'Directo: unos días' : `Día ${Math.round(Math.min(1, u1)*135)} de 135`, dir1 ? 'Rápido, pero frenar en la Luna gasta mucho combustible.' : 'Lejos, lento y barato.'); },
  etq:[...C1.etq, ['Danuri', '', () => C1.nave.position.clone().add(V(0, 4, 0)), null, 0]] };

/* ---------- 2 · ShadowCam: ver en la oscuridad ---------- */
const S2 = escena({ sol:[1, .06, .2], luz:4, cielo:0, astros:3000, sombra:40 }), L = 60, N = chico() ? 160 : 240;
const g2 = new THREE.PlaneGeometry(L, L, N, N); g2.rotateX(-PI/2); { const p = g2.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z)/14; let h = r < 1 ? -6*(1 - r*r) : r < 1.35 ? 1.6*Math.sin((r - 1)/.35*PI)*(1 - (r - 1)/.35*.3) : 0; h += fbm(x*.15, 0, z*.15, 4)*1.2; for (let k = 0; k < 6; k++){ const cx = Math.sin(k*2.3)*8, cz = Math.cos(k*3.1)*8, rr = Math.hypot(x - cx, z - cz)/(1 + k*.4); if (rr < 1) h -= .8*(1 - rr*rr); } p.setY(i, h); } g2.computeVertexNormals(); }
const suelo = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ color:0x8f8a82, roughness:.95 })); suelo.castShadow = suelo.receiveShadow = true; S2.add(suelo);
const rebote = new THREE.HemisphereLight(0x9a948a, 0x403c36, .14); S2.add(rebote);   // la luz que rebota en las paredes iluminadas (muy poquita)
let modo = 'normal', expo = 1;
const t2 = { S:S2, brillo:0, k:'ShadowCam', v:{ p:[0, 32, 34], t:[0, -2, 0], near:.05, far:2000, min:10, max:200, k:1.6 },
  html:`<h3>Ver adentro de los cráteres donde nunca da el Sol</h3><p>Cerca de los polos de la Luna, el Sol siempre está bajito en el horizonte. Por eso el fondo de algunos cráteres <b>nunca recibe luz directa</b>: son de los lugares más fríos del sistema solar, y ahí podría haber <b>hielo</b> guardado desde hace mucho.</p><p>Danuri lleva una cámara de la NASA, <b>ShadowCam</b>, unas <b>200 veces más sensible</b> que la cámara parecida de la nave LRO. Ve el fondo de esos cráteres con la luz finísima que <b>rebota</b> en las paredes iluminadas.</p><p>Cambia de cámara: con la normal, el fondo es negro; con ShadowCam aparece, aunque lo iluminado se «quema».</p>${nota('que ShadowCam es unas 200 veces más sensible que la cámara de la LRO en la que se basa, y para qué sirve. El cráter es inventado y la exposición alta solo imita la idea.')}${mas(['../clementine/#hielo', 'Clementine y el eco que parecía hielo'])}${fuentes(F)}`,
  mandos:chips('cam', [['normal', 'Cámara normal'], ['shadow', 'ShadowCam']], 'normal'),
  liga(){ alElegir('cam', k => modo = k); }, entra(){ modo = 'normal'; },
  paso(dt, s, a){ const quiere = modo === 'shadow' ? 18 : 1; expo += (quiere - expo)*Math.min(1, dt*2.5); a.r.toneMappingExposure = expo;
    a.msg(modo === 'shadow' ? 'ShadowCam' : 'Cámara normal', modo === 'shadow' ? 'El fondo del cráter aparece con la luz que rebota en las paredes.' : 'El fondo del cráter está en sombra para siempre: negro.'); },
  etq:[['Sombra eterna', '', V(0, -4, 0), null, 0], ['← luz del Sol, rasante', '', V(22, 4, -6), null, 0]] };
addEventListener('hashchange', () => { if (window.__P) window.__P.r.toneMappingExposure = 1; });

pagina({ viaje:t1, shadowcam:t2 }, 'shadowcam');
