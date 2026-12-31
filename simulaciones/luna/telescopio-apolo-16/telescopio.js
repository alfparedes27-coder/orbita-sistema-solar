// La cámara de luz ultravioleta del Apolo 16 (abr 1972), de George Carruthers (Laboratorio de Investigación Naval). El primer telescopio puesto en la Luna.
// Wikipedia: John Young la dejó a la sombra del módulo lunar; tomó 178 fotos de 11 blancos: la atmósfera alta de la Tierra y sus auroras, nebulosas, la Gran Nube de Magallanes.
// El modelo de la cámara, el halo de hidrógeno y las auroras son dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, mundo, mesh, cil, caja, M, mt, persona, pose, chico, chips, alElegir } from '../../comun/sondas.js';
import { terreno } from '../../cometas/comun.js';
import { fbm } from '../../cometas/nucleo.js';
import { moduloLunar } from '../eagle/lm.js';
const PI = Math.PI, F = [["Carruthers 1972 · Lo que vio la cámara (Science)", "https://doi.org/10.1126/science.177.4051.788"], ['Wikipedia · Far Ultraviolet Camera/Spectrograph', 'https://en.wikipedia.org/wiki/Far_Ultraviolet_Camera/Spectrograph'], ['Wikipedia · George Carruthers', 'https://en.wikipedia.org/wiki/George_Robert_Carruthers']];
const SOL = [.75, .4, -.5], S1 = escena({ sol:SOL, luz:3.4, cielo:.05, astros:7000, sombra:30 }), al = (x, z) => .4*fbm(x/14, z/14, 2, 4) + .07*fbm(x/2, z/2, 5, 3); S1.add(terreno(al, { lado:200, seg:chico() ? 160 : 240, color:0x8f8c86, rep:.09, luna:SOL }));
const lm = moduloLunar().g; lm.position.set(0, al(0, 0) + 3.05, 0); S1.add(lm);
const cam = new THREE.Group(), oro = mt(0xd4a23a, .3, .9); for (let i = 0; i < 3; i++){ const a = i/3*2*PI; cil(.02, .02, 1.1, M.plata, cam, Math.cos(a)*.3, .5, Math.sin(a)*.3, 6).rotation.set(Math.sin(a)*.27, 0, -Math.cos(a)*.27); }
const tubo = new THREE.Group(); tubo.position.y = 1.05; cam.add(tubo); cil(.17, .17, .75, oro, tubo, 0, .2, 0, 24); cil(.19, .19, .08, mt(0x222222, .6), tubo, 0, .6, 0, 24); caja(.3, .25, .3, oro, tubo, 0, -.25, 0);
const P0 = V(-6.4, 0, 4.2); cam.position.copy(P0).setY(al(P0.x, P0.z)); S1.add(cam);
const yo = persona({ alto:1.85, traje:1, casco:0xf2f2ee, ropa:0xf0f0ea, pant:0xe9e9e2 }); caja(.5, .72, .3, mt(0xe2e2da, .7), yo, 0, 1.28, -.3); yo.position.set(-5.6, al(-5.6, 5.4), 5.4); yo.rotation.y = -2.2; pose(yo, { bd:[-.9, 0, -.2] }); S1.add(yo);
const ti = mundo('tierra-dia.webp', 3, { seg:48 }); ti.position.set(-30, 60, -50); S1.add(ti);
let apunta = 'tierra';
const t1 = { S:S1, brillo:.05, k:'En la sombra', v:{ p:[-12, 2.6, 12], t:[-5, 1.4, 3], near:.05, far:3000, min:2, max:80, k:1.5 },
  html:`<h3>El primer telescopio en la Luna</h3><p>En abril de 1972 el <b>Apolo 16</b> llevó una cámara dorada inventada por <b>George Carruthers</b>, un científico afroamericano del Laboratorio de Investigación Naval de Estados Unidos.</p><p>El comandante <b>John Young</b> la puso <b>en la sombra del módulo lunar</b>, para que el Sol no la calentara ni la deslumbrara. Desde ahí miraba al cielo negro, sin aire de por medio.</p><p>Veía <b>luz ultravioleta</b>, que no vemos y que el aire de la Tierra no deja pasar. Por eso había que llevarla fuera de la Tierra.</p>${kv({ 'Misión': 'Apolo 16, abril de 1972', 'La inventó': 'George Carruthers', 'Fotos': '178', 'Blancos': '11' })}${nota('lo que hizo (Wikipedia). El lugar exacto de la cámara y su forma son un dibujo.')}${mas(['../apollo/', 'Los viajes Apolo'])}${fuentes(F)}`,
  mandos:chips('ap', [['tierra', 'Apuntar a la Tierra'], ['cielo', 'Apuntar a las estrellas']], 'tierra'), liga(){ alElegir('ap', k => apunta = k); },
  paso(dt, s, a){ const obj = apunta === 'tierra' ? ti.position.clone() : V(40, 80, 30), d = obj.sub(cam.position.clone().add(V(0, 1.05, 0))).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d); tubo.quaternion.slerp(q, Math.min(1, dt*3)); ti.rotation.y = s*.05;
    a.msg('A la sombra del módulo lunar', apunta === 'tierra' ? 'Mirando a la Tierra, allá arriba.' : 'Mirando nubes de gas y estrellas jóvenes.'); },
  etq:[['Cámara ultravioleta', 'de oro', () => cam.position.clone().add(V(0, 1.9, 0)), null, 0], ['Tierra', '', () => ti.position.clone().add(V(0, 4.5, 0)), null, 0], ['Módulo lunar', '', V(0, 7.5, 0), null, 0]] };

/* 2 · lo que vio: la Tierra envuelta en un halo de hidrógeno y con auroras */
const S2 = escena({ sol:[.5, .5, 1], luz:3, cielo:.1, astros:4000 }), t2t = mundo('tierra-dia.webp', 5, { seg:64 }); S2.add(t2t);
const hc = document.createElement('canvas'); hc.width = hc.height = 256; { const x = hc.getContext('2d'), g = x.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, 'rgba(140,180,255,1)'); g.addColorStop(.35, 'rgba(120,160,255,.55)'); g.addColorStop(1, 'rgba(90,120,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(hc), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, opacity:0 })); halo.scale.setScalar(40); halo.renderOrder = -1; S2.add(halo);
const aur = []; for (const s of [1, -1]){ const m = new THREE.Mesh(new THREE.TorusGeometry(1.6, .18, 8, 64), new THREE.MeshBasicMaterial({ color:0x9ff0ff, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false })); m.rotation.x = PI/2; m.position.y = s*4.7; S2.add(m); aur.push(m); }
let uv = true;
const t2 = { S:S2, brillo:.04, k:'Lo que vio', v:{ p:[0, 13, 30], t:[0, 0, 0], near:.05, far:3000, min:8, max:200, k:1.5 },
  html:`<h3>La Tierra vista en ultravioleta</h3><p>La foto más famosa de la cámara muestra la Tierra rodeada de un <b>halo</b>: es <b>hidrógeno</b>, el gas más liviano, que se escapa poco a poco de lo alto de nuestra atmósfera. Se ve brillar en luz ultravioleta.</p><p>También se ven las <b>auroras</b>, como anillos sobre los polos, y la luz del lado de día.</p><p>Además fotografió nubes de gas, estrellas muy calientes y la <b>Gran Nube de Magallanes</b>, una galaxia vecina.</p>${kv({ 'Halo de hidrógeno': 'la geocorona', 'Auroras': 'anillos sobre los polos', 'Otros blancos': 'nebulosas, la Gran Nube de Magallanes' })}${nota('qué fotografió (Wikipedia). El tamaño del halo y los colores son un dibujo: el ultravioleta no tiene color.')}${fuentes(F)}`,
  mandos:chips('ojo', [['uv', 'Ojos de ultravioleta'], ['luz', 'Ojos normales']], 'uv'), liga(){ alElegir('ojo', k => uv = k === 'uv'); },
  paso(dt, s, a){ const k = uv ? 1 : 0; halo.material.opacity += (k*.8 - halo.material.opacity)*Math.min(1, dt*3); for (const m of aur) m.material.opacity = .7*halo.material.opacity; t2t.material.color.setScalar(uv ? .35 : 1); t2t.rotation.y = s*.05;
    a.msg(uv ? 'En ultravioleta' : 'Con nuestros ojos', uv ? 'Un halo de hidrógeno y auroras en los polos.' : 'El halo no se ve: nuestros ojos no ven el ultravioleta.'); },
  etq:[['Halo de hidrógeno', '', V(0, 15, 0), null, 0], ['Aurora', '', V(0, 6.2, 0), null, 0]] };
pagina({ sombra:t1, vio:t2 }, 'sombra');
