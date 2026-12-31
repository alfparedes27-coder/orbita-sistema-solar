// El martillo y la pluma (Apolo 15, 2 ago 1971). David Scott soltó a la vez un martillo de geólogo y una pluma de halcón: sin aire, llegaron juntos al suelo.
// Gravedad lunar 1,62 m/s², terrestre 9,81. La caída de la pluma con aire es un modelo sencillo (velocidad límite de unos 0,5 m/s): dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, mesh, cil, caja, M, mt, persona, pose, chico, chips, alElegir, grafico, LIENZO } from '../../comun/sondas.js';
import { terreno } from '../../cometas/comun.js';
import { fbm } from '../../cometas/nucleo.js';
import { moduloLunar } from '../eagle/lm.js';
const PI = Math.PI, F = [['NASA · El martillo y la pluma', 'https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html'], ['Wikipedia · Apolo 15', 'https://en.wikipedia.org/wiki/Apollo_15']];
const S1 = escena({ sol:[-.7, .45, .4], luz:3.4, cielo:.05, astros:6000, sombra:30 }), al = (x, z) => .5*fbm(x/14, z/14, 2, 4) + .08*fbm(x/2, z/2, 5, 3); S1.add(terreno(al, { lado:200, seg:chico() ? 160 : 240, color:0x8f8c86, rep:.09, luna:[-.7, .45, .4] }));
const lm = moduloLunar().g; lm.position.set(-14, al(-14, -12) + 3.05, -12); lm.rotation.y = .6; S1.add(lm);
const as = persona({ alto:1.85, traje:1, casco:0xf2f2ee, ropa:0xf0f0ea, pant:0xe9e9e2 }); caja(.5, .72, .3, mt(0xe2e2da, .7), as, 0, 1.28, -.3); as.position.set(0, al(0, 0), 0); pose(as, { bi:[-1.35, 0, .25], bd:[-1.35, 0, -.25] }); S1.add(as);
const H0 = al(0, 0) + 1.5, mar = new THREE.Group(); cil(.025, .025, .33, mt(0x6b4a2a, .7), mar, 0, 0, 0, 8); caja(.17, .045, .045, M.plata, mar, .03, .16, 0); S1.add(mar);
const plu = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(0, -.15); s.quadraticCurveTo(.05, 0, 0, .15); s.quadraticCurveTo(-.04, 0, 0, -.15); mesh(new THREE.ShapeGeometry(s), mt(0x6e5a44, .9, 0, { side:THREE.DoubleSide }), plu); } S1.add(plu);
const G = { luna:1.62, tierra:9.81 }; let donde = 'luna', t = 0;
const pluma = (g, t, aire) => { if (!aire) return Math.max(0, 1.5 - .5*g*t*t); const vl = .5, k = g/vl; return Math.max(0, 1.5 - (vl*t - vl/k*(1 - Math.exp(-k*t)))); };
const t1 = { S:S1, brillo:.05, k:'Caen juntos', v:{ p:[3.6, 1.2, 2.6], t:[0, .85, .5], near:.02, far:3000, min:1.5, max:60, k:1.2 },
  html:`<h3>«El señor Galileo tenía razón»</h3><p>¿Qué cae más rápido, un martillo o una pluma? En la Tierra, el martillo: el <b>aire</b> frena a la pluma.</p><p>Hace 400 años <b>Galileo</b> dijo que, sin aire, todo cae igual de rápido. El <b>2 de agosto de 1971</b>, al final de su última caminata en la Luna, el astronauta <b>David Scott</b> del <b>Apolo 15</b> lo probó frente a la cámara: soltó a la vez un <b>martillo</b> y una <b>pluma de halcón</b>.</p><p>Tocaron el suelo <b>al mismo tiempo</b>. Elige dónde soltarlos.</p>${LIENZO('gm', 120, 'Altura de cada uno mientras cae')}${kv({ 'Misión': 'Apolo 15', 'Fecha': '2 ago 1971', 'Gravedad en la Luna': '1,62 m/s²', 'Desde 1,5 m tardan (Luna)': '1,4 s', 'El martillo en la Tierra': '0,55 s' })}${nota('lo que pasó (NASA). Los tiempos salen de la gravedad; la caída de la pluma con aire es un modelo sencillo.')}${mas(['../apollo/', 'Los viajes Apolo'], ['../carro-lunar/', 'El carro lunar del Apolo 15'])}${fuentes(F)}`,
  mandos:chips('dn', [['luna', 'En la Luna'], ['tierra', 'En la Tierra, con aire']], 'luna'), liga(){ alElegir('dn', k => { donde = k; t = 0; }); }, entra(){ t = 0; },
  paso(dt, s, a){ t += dt; const g = G[donde], aire = donde === 'tierra', T = 4; if (t > T) t = 0; const u = Math.max(0, t - .6);
    const hm = Math.max(0, 1.5 - .5*g*u*u), hp = pluma(g, u, aire), b = al(0, 0) - .02; mar.position.set(-.3, b + .17 + hm, .72); plu.position.set(.3, b + .15 + hp, .72); plu.rotation.z = aire ? Math.sin(s*5)*.5 : 0; mar.rotation.z = 0;
    grafico($('gm'), { x:[0, 3], y:[0, 1.6], ex:[[0, '0 s'], [1, '1 s'], [2, '2 s'], [3, '3 s']], ey:[[0, '0'], [1.5, '1,5 m']], tx:'tiempo', ty:'altura' }, [{ p:Array.from({ length:61 }, (_, i) => [i/20, Math.max(0, 1.5 - .5*g*(i/20)**2)]), c:'#9aa3b8' }, { p:Array.from({ length:61 }, (_, i) => [i/20, pluma(g, i/20, aire)]), c:'#ffb547' }]);
    a.msg(donde === 'luna' ? 'En la Luna: sin aire' : 'En la Tierra: con aire', u === 0 ? 'Listos…' : hm + hp === 0 ? 'Llegaron juntos.' : hm === 0 ? `El martillo ya llegó. La pluma va a ${num(hp, 2)} m.` : 'Cayendo…'); },
  etq:[['martillo', 'gris en el gráfico', () => mar.position.clone().add(V(-.3, .2, 0)), null, 0], ['pluma', 'naranja en el gráfico', () => plu.position.clone().add(V(.3, .2, 0)), null, 0]] };
pagina({ caida:t1 }, 'caida');
