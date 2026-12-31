// F · Alienígenas (51 a 60). Todo lo de estos seres es inventado.
import { THREE, V, TAU, num, kv, boton, fila, chips, rango, azar, mat, luz, vidrio, pon, caja, bola, cil, cono, toro, grupo, linea, resplandor, nube, suelo, torre, domo, persona, planeta, lugar } from '../comun.js';
import { condor, ser } from '../piezas.js';

lugar([
{ id:'senal', k:'Contacto 51', t:'Llega una señal', sem:'p',
  h:`<p>El gran radiotelescopio capta algo entre el ruido. Mueve la <b>frecuencia</b> hasta que la señal salga clara.</p><p>Una señal de verdad tendría que repetirse y confirmarse con otro telescopio.</p>`,
  nota:'Real: el programa SETI escucha el cielo y hasta hoy no ha confirmado ninguna señal extraterrestre. La señal de esta historia es inventada.',
  arma(X){ const g = X.g; suelo(g, 0x2a3a30, 14, -2); const d = grupo(g, -3, 0, 0); const p = bola(d, 2.2, mat(0xdfe3ee, { side:THREE.DoubleSide }), 0, 0, 0); p.scale.y = .3; d.rotation.z = -.6; cil(d, .03, .03, 1.8, 0x888888, 0, 1, 0, 6); bola(d, .14, 0x555555, 0, 1.9, 0); cil(g, .25, .5, 2, 0x8a90a8, -3, -1, 0);
    const o = linea(g, Array.from({ length:140 }, (_, i) => [i*.05, 0, 0]), 0x7effb0, 1); o.position.set(0, 1, 0); caja(g, 7.4, 2.6, .05, luz(0x04140c), 3.5, 1, -.05); let f = 1400; const a = azar(3); X.mira(13, .2, [1, .3, 0], 0);
    X.mandos(rango(1400, 1440, .2, 1402, v => f = v, 'Frecuencia', v => num(v, 1) + ' MHz'));
    X.paso = (dt, t) => { const k = Math.max(0, 1 - Math.abs(f - 1420.4)/4), q = o.geometry.attributes.position; for (let i = 0; i < 140; i++){ const pulso = [2,3,5,7,11].some((n, j) => (i + Math.floor(t*14)) % 90 > j*14 && (i + Math.floor(t*14)) % 90 < j*14 + n); q.setY(i, (a() - .5)*.5*(1 - k*.8) + (pulso ? k*.9 : 0)); } q.needsUpdate = true; };
    X.msg = () => { const k = 1 - Math.abs(f - 1420.4)/4; return k > .85 ? ['¡Señal clara!', 'Pulsos: 2, 3, 5, 7, 11. Números primos.'] : k > 0 ? ['Algo se asoma…', 'Sigue ajustando.'] : ['Solo ruido', 'Pista: el hidrógeno emite en 1420,4 MHz.']; }; } },
{ id:'mensaje', k:'Contacto 52', t:'Descifra el mensaje', sem:'p',
  h:`<p>El mensaje son 143 puntos, encendidos o apagados. Solo forman un dibujo si usas el <b>ancho correcto</b>. 143 = 11 × 13: prueba.</p>`,
  nota:'Real: el mensaje de Arecibo (1974) usó ese truco con 73 × 23. Este mensaje es inventado.',
  arma(X){ const g = X.g, F = ['00000000000','00001110000','00011111000','00101010100','00111111100','00011111000','00001110000','00000100000','00111111100','01000100010','00001010000','00010001000','00110001100'].join(''), C = [...F].map((c, i) => bola(g, .17, luz(c === '1' ? 0x7effb0 : 0x1c2a3a), 0, 0, 0, 10)); let w = 7;
    const pone = () => { const h = Math.ceil(143/w); C.forEach((b, i) => b.position.set((i % w - (w - 1)/2)*.42, ((h - 1)/2 - Math.floor(i/w))*.42, 0)); }; pone(); X.mira(17, 0, [0,0,0], 0);
    X.mandos(rango(5, 16, 1, 7, v => { w = v; pone(); }, 'Ancho', v => v + ' puntos'));
    X.msg = () => w === 11 ? ['¡Es un ser!', 'Cabeza grande, dos ojos y cuatro apoyos.'] : ['Ruido', 'El dibujo aún no aparece.']; } },
{ id:'especies', k:'Contacto 53', t:'Enciclopedia de especies', sem:'l',
  h:`<p>Tres especies de esta historia. Cada cuerpo responde a su mundo: gravedad, temperatura y de qué se alimenta.</p>`,
  nota:'Especies inventadas. Lo serio de la idea: el ambiente condiciona la forma que podría tener un ser vivo.',
  arma(X){ const E = [['Lumi', { color:0x7ee2a8, cuerpo:0, ojos:3, brazos:4 }, 'Mundo de poca gravedad: altos y delgados. Ven calor.'], ['Nubari', { color:0xff9ad0, cuerpo:1, ojos:5, brazos:6 }, 'Flotan en un gigante gaseoso. Se hablan con luces.'], ['Kuarz', { color:0xffc36b, cuerpo:2, ojos:1, brazos:2 }, 'Cuerpo de cristal. Piensan muy despacio.']]; let n, i = 0; const pone = () => { if (n) X.g.remove(n); n = ser(X.g, E[i][1]); n.position.y = -.6; }; pone(); toro(X.g, 1.5, .05, luz(0x6a4fb0), 0, -1.2, 0).rotation.x = Math.PI/2; X.mira(6, .15, [0,0,0], 0);
    X.mandos(chips(E.map((e, k) => [k, e[0]]), 0, k => { i = k; pone(); })); X.paso = (dt, t) => { n.rotation.y = Math.sin(t*.6)*.7; n.brazos.forEach((b, k) => b.rotation.z = b.s*.35*Math.sin(t*2 + k)); }; X.msg = () => [E[i][0], E[i][2]]; } },
{ id:'oceanos', k:'Contacto 54', t:'Seres bajo el hielo', sem:'e',
  h:`<p>En una luna con un océano bajo el hielo no llega la luz del Sol. Enciende la lámpara del submarino: algunos seres se acercan y otros brillan solos.</p>`,
  nota:'Real: Europa y Encélado parecen tener océanos. No se ha encontrado vida en ninguno. Estos animales son inventados.',
  arma(X){ const g = X.g; caja(g, 16, .7, 6, vidrio(0xcfeaff, .35), 0, 4, 0); suelo(g, 0x1a2230, 12, -4, 1.2); const a = azar(4), M = Array.from({ length:11 }, (_, i) => { const m = grupo(g); const col = [0x66e0ff, 0xb08cff, 0x7effb0][i % 3]; const c = bola(m, .35, vidrio(col, .55), 0, 0, 0, 16); c.scale.y = .7; const h = resplandor(m, col, 1.2, 0, 0, 0, .5); for (let k = 0; k < 5; k++) linea(m, [[(k - 2)*.1, -.15, 0], [(k - 2)*.16, -.9, 0]], col, .6); return { m, h, x:(a() - .5)*12, y:(a() - .5)*5, z:(a() - .5)*3, f:a()*9 }; });
    const sub = grupo(g); bola(sub, .5, 0xffc040, 0, 0, 0).scale.x = 1.7; bola(sub, .2, vidrio(0x8fd8ff, .7), .7, .1, .25); const foco = resplandor(sub, 0xfff3c0, 3, 1.3, 0, 0, 0); let on = false, k = 0; X.mira(12, .1, [0,0,0], .2);
    X.mandos(fila(boton('Lámpara', () => on = !on)));
    X.paso = (dt, t) => { k += ((on ? 1 : 0) - k)*dt*.8; foco.material.opacity = on ? .7 : 0; M.forEach((o, i) => { const cerca = i % 2 ? 0 : k*.75; o.m.position.set(o.x*(1 - cerca) + Math.sin(t*.4 + o.f)*.5, (o.y + Math.sin(t + o.f)*.3)*(1 - cerca), o.z*(1 - cerca) + (cerca ? Math.cos(o.f*3)*1.5*cerca : 0)); o.h.material.opacity = on ? .25 : .65 + .3*Math.sin(t*2 + o.f); }); };
    X.msg = () => on ? ['Lámpara encendida', 'La mitad se acerca a curiosear.'] : ['A oscuras', 'Solo se ven sus propias luces.']; } },
{ id:'gigantes', k:'Contacto 55', t:'Seres de las nubes', sem:'e',
  h:`<p>En un planeta gaseoso no hay suelo. Estos animales imaginados serían <b>globos vivos</b>: se llenan de gas caliente para subir y lo sueltan para bajar.</p>`,
  nota:'Idea de Carl Sagan y Edwin Salpeter (1976) para Júpiter. No hay ninguna prueba de que existan.',
  arma(X){ const g = X.g, a = azar(8); [0xd8a878, 0xe8cfa8, 0xb8845a].forEach((c, i) => nube(g, 500, a => [(a() - .5)*26, -5 + i*1 + a()*.8, (a() - .5)*14], 1.6, c, .3)); const M = Array.from({ length:6 }, () => { const m = grupo(g); bola(m, .9, vidrio(0xffc0a0, .55), 0, 0, 0).scale.y = 1.2; const h = resplandor(m, 0xffb060, 1.6, 0, -.2, 0); for (let k = 0; k < 7; k++) linea(m, [[Math.cos(k)*.4, -.9, Math.sin(k)*.4], [Math.cos(k)*.7, -2.3, Math.sin(k)*.7]], 0xffd0b0, .7); m.position.set((a() - .5)*11, 0, (a() - .5)*4); return { m, h, f:a()*9 }; }); let calor = .5; X.mira(13, .05, [0,0,0], .15);
    X.mandos(rango(0, 1, .05, .5, v => calor = v, 'Gas caliente', v => num(v*100) + ' %'));
    X.paso = (dt, t) => M.forEach(o => { o.m.position.y += ((calor - .5)*6 + Math.sin(t*.7 + o.f)*.5 - o.m.position.y)*dt*.6; o.h.material.opacity = .15 + calor*.8; });
    X.msg = () => [calor > .6 ? 'Suben' : calor < .4 ? 'Bajan' : 'Flotan', 'Igual que un globo aerostático.']; } },
{ id:'silicio', k:'Contacto 56', t:'Vida de silicio', sem:'e',
  h:`<p>Nuestra vida usa <b>carbono</b>. El <b>silicio</b> también arma cadenas, pero más frágiles. En un mundo muy caliente podríamos imaginar seres minerales que crecen como cristales.</p>`,
  nota:'Especulativo y muy discutido: la química del carbono es mucho más versátil, y no se conoce vida de silicio.',
  arma(X){ const g = X.g; suelo(g, 0x4a2018, 12, -2, .9); for (let i = 0; i < 6; i++) resplandor(g, 0xff5a20, 2.5, Math.cos(i*2)*5, -1.8, Math.sin(i*2)*5, .5); const a = azar(6), C = Array.from({ length:40 }, (_, i) => { const r = Math.sqrt(i)*.32, th = i*2.4; const c = pon(g, new THREE.OctahedronGeometry(.3), mat(new THREE.Color().setHSL(.08 + a()*.1, .7, .55), { flatShading:true, metalness:.6 }), Math.cos(th)*r, -2, Math.sin(th)*r); c.rotation.set(a()*.4, a()*3, a()*.4); return { c, h:1 + a()*3*(1 - i/55) }; }); let e = .3; X.mira(7, .35, [0,-.8,0]);
    X.mandos(rango(0, 1, .02, .3, v => e = v, 'Tiempo', v => num(v*1000) + ' años')); X.paso = () => C.forEach((o, i) => { const k = Math.max(.02, Math.min(1, e*2.2 - i/40)); o.c.scale.set(k, k*o.h, k); o.c.position.y = -2 + .25*k*o.h; });
    X.msg = () => ['Un «bosque pensante»', 'Crece un dedo por siglo.']; } },
{ id:'naves-ajenas', k:'Contacto 57', t:'Sus naves', sem:'l',
  h:`<p>Cada pueblo construye según su cuerpo. Compara sus naves con la Cóndor.</p>`,
  nota:'Diseños inventados.',
  arma(X){ const g = X.g, c = condor(grupo(g, -5, 0, 0)); c.scale.setScalar(.7); const lumi = grupo(g, -1.6, 0, 0); for (let i = 0; i < 3; i++) toro(lumi, 1.2 - i*.3, .05, luz(0x7ee2a8)); bola(lumi, .25, 0x7ee2a8); const nub = grupo(g, 1.7, 0, 0); bola(nub, 1, vidrio(0xff9ad0, .4)); for (let i = 0; i < 8; i++) bola(nub, .3, vidrio(0xff9ad0, .5), Math.cos(i*.8)*.8, Math.sin(i*.8)*.8, Math.sin(i)*.4); const ku = grupo(g, 5, 0, 0); pon(ku, new THREE.OctahedronGeometry(1.1), mat(0xffc36b, { flatShading:true, metalness:.8 })).scale.y = 1.4; resplandor(ku, 0xffc36b, 3, 0, 0, 0, .35);
    [['Cóndor', -5], ['Lumi', -1.6], ['Nubari', 1.7], ['Kuarz', 5]].forEach(([n, x]) => X.etq(n, '', [x, 1.8, 0])); X.mira(innerWidth < innerHeight ? 22 : 19, .15, [1,0,0], 0);
    X.paso = (dt, t) => { lumi.children.forEach((o, i) => o.rotation.set(t*(i + 1)*.5, t*.4*(i + 1), 0)); nub.scale.setScalar(1 + .07*Math.sin(t*2)); ku.rotation.y += dt*.3; }; } },
{ id:'ciudades', k:'Contacto 58', t:'Sus ciudades', sem:'l',
  h:`<p>Visita una ciudad de cada pueblo.</p>`, nota:'Ciudades inventadas.',
  arma(X){ let q; const a = azar(12), arma = k => { if (q) X.g.remove(q); q = grupo(X.g); if (k === 0){ suelo(q, 0x123828, 9, -1.5); for (let i = 0; i < 26; i++){ const x = (a() - .5)*11, z = (a() - .5)*9, h = 1 + a()*3.5; torre(q, x, z, h, .18, 0x2f6a52, -1.5, 0x8fffc8); bola(q, .3, vidrio(0x8fffc8, .5), x, h - 1.4, z); } } else if (k === 1){ nube(q, 500, a => [(a() - .5)*20, -3 + a(), (a() - .5)*12], 1.6, 0xd8a878, .3); for (let i = 0; i < 12; i++){ const p = [(a() - .5)*10, (a() - .3)*4, (a() - .5)*6]; bola(q, .5 + a()*.7, vidrio(0xff9ad0, .35), ...p); resplandor(q, 0xffb0e0, 1, ...p); if (i) linea(q, [p, [0, 0, 0]], 0xff9ad0, .3); } } else { suelo(q, 0x3a1810, 9, -1.5, .6); for (let i = 0; i < 30; i++){ const x = (a() - .5)*10, z = (a() - .5)*8, h = .5 + a()*3; pon(q, new THREE.ConeGeometry(.35, h, 6), mat(0xffc36b, { flatShading:true, metalness:.6 }), x, -1.5 + h/2, z); } resplandor(q, 0xff7a30, 6, 0, -1, -4, .5); } };
    arma(0); X.mira(13, .35); X.mandos(chips([[0, 'Lumi'], [1, 'Nubari'], [2, 'Kuarz']], 0, arma)); X.paso = dt => q.rotation.y += dt*.06; } },
{ id:'embajada', k:'Contacto 59', t:'La embajada en la Luna', sem:'l',
  h:`<p>Nadie visita una casa sin tocar la puerta. La primera reunión es en la <b>Luna</b>, con una sala para cada tipo de aire. Invita a las delegaciones.</p>`,
  nota:'Historia inventada. Real: el Tratado del Espacio Exterior (1967) dice que ningún país puede adueñarse de la Luna.',
  arma(X){ const g = X.g; suelo(g, 0x8a8a92, 16, -1.5, .7); planeta(g, 1.4, 'tierra-dia.webp', -6, 4, -7); domo(g, 2.6, 0, -1.5, 0, 0xbfa0ff); cil(g, 1, 1, .2, 0x6a5a99, 0, -1.3, 0, 32); for (let i = 0; i < 3; i++) persona(g, Math.cos(i*.5 + 1)*1.5, -1.45, Math.sin(i*.5 + 1)*1.5, 1.3); const E = [{ color:0x7ee2a8, cuerpo:0, ojos:3 }, { color:0xff9ad0, cuerpo:1, ojos:5, brazos:6 }, { color:0xffc36b, cuerpo:2, ojos:1, brazos:2 }], L = []; X.mira(10, .3, [0,0,0], .2);
    X.mandos(fila(boton('Invitar', () => { const i = L.length; if (i < 3){ const s = ser(g, E[i]); s.scale.setScalar(.65); s.position.set(-1.3 + i*1.2, -1.2, -1); L.push(s); } }), boton('Despedir', () => { while (L.length) g.remove(L.pop()); })));
    X.paso = (dt, t) => L.forEach((s, i) => s.brazos.forEach((b, k) => b.rotation.z = b.s*.3*Math.sin(t*2 + i + k)));
    X.msg = () => [L.length + ' de 3 delegaciones', L.length === 3 ? 'Primera reunión: empiezan contando números juntos.' : 'Toca «Invitar».']; } },
{ id:'federacion', k:'Contacto 60', t:'La federación de mundos', sem:'l',
  h:`<p>Con los años, cuatro pueblos comparten rutas. Toca uno para saber qué aporta.</p>`,
  nota:'Federación inventada: nombres y posiciones no corresponden a estrellas reales.',
  arma(X){ const g = X.g, M = [['Tierra', 0x66c2ff, [0, 0, 0], 'Curiosidad y naves rápidas.'], ['Lumi', 0x7ee2a8, [5, 1, -2], 'Medicina y ojos que ven calor.'], ['Nubari', 0xff9ad0, [-4.5, 2, 1], 'Saben leer el clima de cualquier mundo.'], ['Kuarz', 0xffc36b, [1, -2.5, 4], 'Memoria de millones de años.']]; let s = 0; M.forEach(([n, c, p]) => { bola(g, .35, luz(c), ...p); resplandor(g, c, 1.6, ...p); X.etq(n, '', [p[0], p[1] + .7, p[2]]); }); const P = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++){ linea(g, [M[i][2], M[j][2]], 0x8a7aff, .35); P.push({ a:V(...M[i][2]), b:V(...M[j][2]), o:resplandor(g, 0xffffff, .3), f:i*.3 + j*.17 }); }
    X.mira(15, .4); X.mandos(chips(M.map((m, i) => [i, m[0]]), 0, k => s = k)); X.paso = (dt, t) => { X.controles.autoRotate = true; X.controles.autoRotateSpeed = .5; P.forEach(q => q.o.position.lerpVectors(q.a, q.b, (t*.2 + q.f) % 1)); }; X.msg = () => [M[s][0], M[s][3]]; } }
]);
