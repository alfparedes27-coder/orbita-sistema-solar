// E · Viajes con vista de piloto (41 a 50)
import { THREE, V, TAU, num, kv, boton, fila, chips, rango, azar, mat, luz, vidrio, caja, bola, cil, cono, toro, grupo, linea, resplandor, nube, planeta, lugar } from '../comun.js';
import { condor, viento } from '../piezas.js';
const nave = (g, s, x, y, z) => { const n = condor(g); n.scale.setScalar(s); n.position.set(x, y, z); return n; };

lugar([
{ id:'magnetar', k:'Viaje 41', t:'Ida y vuelta a un magnetar', sem:'e',
  h:`<p>Un <b>magnetar</b> es el resto de una estrella: del tamaño de una ciudad, con el imán más fuerte que se conoce. Mueve la distancia y acércate. Demasiado cerca, la nave no sobrevive.</p>${kv({ 'Diámetro':'≈ 20 km', 'Campo magnético':'≈ mil billones de veces el terrestre' })}`,
  nota:'Real: los magnetares existen; el más cercano conocido está a unos miles de años luz. Las distancias de peligro aquí son aproximadas y el viaje es inventado.',
  arma(X){ const g = X.g; bola(g, .7, luz(0xdfe8ff), 0, 0, 0); const halo = resplandor(g, 0x8a7aff, 4.5); const campo = grupo(g); for (let k = 0; k < 10; k++) for (const R of [1.8, 2.9, 4.2]){ const pts = []; for (let i = 0; i <= 50; i++){ const th = .18 + i/50*(Math.PI - .36), r = R*Math.sin(th)**2 + .4; pts.push([r*Math.sin(th)*Math.cos(k*TAU/10), r*Math.cos(th), r*Math.sin(th)*Math.sin(k*TAU/10)]); } linea(campo, pts, 0xa98cff, .35); }
    const n = nave(g, .3, 0, 0, 0); let d = 100000; X.mira(14, .3);
    X.mandos(rango(2, 5, .05, 5, v => d = 10**v, 'Distancia', v => num(10**v) + ' km'));
    X.paso = (dt, t) => { campo.rotation.y += dt*1.2; campo.rotation.z = .25; halo.material.opacity = .6 + .25*Math.sin(t*5); const r = 1.6 + (Math.log10(d) - 2)*1.9; n.position.set(r*Math.cos(t*.25), .8, r*Math.sin(t*.25)); n.rotation.y = -t*.25 - Math.PI/2; n.visible = d > 800 || Math.sin(t*20) > 0; };
    X.msg = () => d < 800 ? ['¡Retrocede!', 'La marea y el imán destrozan la nave.'] : d < 10000 ? ['Zona peligrosa', 'Sin escudos se borran las computadoras y enferma la tripulación.'] : ['A salvo', 'Desde aquí se observa con telescopios.']; } },
{ id:'agujero', k:'Viaje 42', t:'El agujero negro y los relojes', sem:'p',
  h:`<p>Cerca de un agujero negro <b>el tiempo pasa más lento</b>. Acerca la nave y compara los dos relojes: el tuyo y el de la base, muy lejos.</p>`,
  nota:'Real: la relatividad general lo predice y se ha medido en la Tierra con relojes atómicos. Ir hasta uno es la parte inventada. Cálculo para una nave quieta junto a un agujero que no gira.',
  arma(X){ const g = X.g; bola(g, 1.5, luz(0x000000), 0, 0, 0, 48); for (let i = 0; i < 26; i++) toro(g, 1.9 + i*.09, .045, luz(new THREE.Color().setHSL(.08 - i*.002, .9, .62 - i*.018), { transparent:true, opacity:.85 }), 0, 0, 0).rotation.x = Math.PI/2; toro(g, 1.62, .03, luz(0xfff1cf));
    const n = nave(g, .22, 4, .5, 0); let r = 6, lejos = 0, aqui = 0; X.mira(12, .28);
    X.mandos(rango(1.02, 6, .02, 6, v => r = v, 'Distancia', v => num(v, 2) + ' radios'), fila(boton('Poner relojes en cero', () => lejos = aqui = 0)));
    X.paso = (dt, t) => { const f = Math.sqrt(1 - 1/r); lejos += dt; aqui += dt*f; const x = 1.5 + (r - 1)*.75; n.position.set(x*Math.cos(t*.2), .35, x*Math.sin(t*.2)); n.rotation.y = -t*.2 - Math.PI/2; };
    X.msg = () => ['Base lejana: ' + num(lejos, 1) + ' s', 'Tu reloj: ' + num(aqui, 1) + ' s<br>1 hora tuya = ' + num(1/Math.sqrt(1 - 1/r), 2) + ' horas fuera']; } },
{ id:'pulsar', k:'Viaje 43', t:'Un púlsar como faro', sem:'r',
  h:`<p>Un <b>púlsar</b> gira y barre el espacio con dos chorros. Cada vez que uno apunta hacia ti, ves un destello. Son tan puntuales que sirven para saber dónde está una nave.</p>`,
  nota:'Real: la NASA probó navegar con púlsares en 2017 (experimento SEXTANT). Aquí el giro va muy frenado para poder verlo.',
  arma(X){ const g = X.g, p = grupo(g); bola(p, .55, luz(0xcfe4ff), 0, 0, 0); resplandor(p, 0x7fb4ff, 2.6); const eje = grupo(p); eje.rotation.z = .6; for (const s of [-1, 1]){ const c = cono(eje, .8, 7, vidrio(0x9fd0ff, .28), 0, s*3.8, 0); c.rotation.x = s > 0 ? Math.PI : 0; }
    nave(g, .3, 0, 0, 7); const flash = resplandor(g, 0xffffff, 3, 0, 0, 6.6, 0); let v = .5, ang = 0, cuenta = 0, antes = false; X.mira(17, .5, [0,0,2], 1.2);
    X.mandos(rango(.1, 2, .1, .5, x => v = x, 'Giro', x => num(x, 1) + ' por s'));
    X.paso = dt => { ang += dt*v*TAU; p.rotation.y = ang; const d = V(0, 1, 0).applyEuler(eje.rotation).applyEuler(p.rotation); const k = Math.abs(d.z/Math.hypot(d.x, d.y, d.z)); const on = k > .5; if (on && !antes) cuenta++; antes = on; flash.material.opacity = on ? (k - .5)*2 : 0; };
    X.msg = () => ['Destellos: ' + cuenta, 'El púlsar del Cangrejo da unos 30 por segundo.']; } },
{ id:'betelgeuse', k:'Viaje 44', t:'Betelgeuse explota', sem:'p',
  h:`<p><b>Betelgeuse</b>, el hombro rojo de Orión, terminará como supernova. Nadie sabe cuándo: puede faltar hasta unos 100 000 años. Aquí la vemos desde una distancia segura.</p>`,
  nota:'Real: explotará algún día y no dañará la Tierra (está a unos 550 años luz). La fecha y el viaje son inventados; los tiempos van acelerados.',
  arma(X){ const g = X.g, est = bola(g, 2, luz(0xff6a2a), 0, 0, 0, 48), halo = resplandor(g, 0xff7a3a, 8), onda = bola(g, 1, vidrio(0xffc890, .25), 0, 0, 0); onda.visible = false;
    const res = nube(g, 900, a => [0,0,0], .2, 0xffb070), a = azar(9), D = Array.from({ length:900 }, () => { const u = a()*2 - 1, th = a()*TAU, s = Math.sqrt(1 - u*u), v = .5 + a()*.7; return [s*Math.cos(th)*v, u*v, s*Math.sin(th)*v]; }); res.visible = false; nave(g, .25, 7, 1, 2); let T = -1; X.mira(17, .2);
    X.mandos(fila(boton('¡Explotar!', () => T = 0), boton('Volver atrás', () => T = -1)));
    X.paso = (dt, t) => { if (T < 0){ est.visible = true; est.scale.setScalar(1 + .06*Math.sin(t*.7)); halo.scale.setScalar(8); halo.material.opacity = .8; onda.visible = res.visible = false; return; } T += dt; est.visible = T < 1.2; est.scale.setScalar(Math.max(.05, 1 - T*.9)); halo.scale.setScalar(T < 1.2 ? 8 : Math.max(2, 34 - T*5)); halo.material.opacity = T < 1.2 ? .8 : Math.max(.15, 1 - T*.1); onda.visible = T > 1.2 && T < 6; onda.scale.setScalar((T - 1.2)*3); res.visible = T > 1.2; const R = Math.min(9, (T - 1.2)*1.4); for (let i = 0; i < 900; i++) res.p.set([D[i][0]*R, D[i][1]*R, D[i][2]*R], i*3); res.sube(); };
    X.msg = () => T < 0 ? ['Supergigante roja', 'Puesta en el lugar del Sol, pasaría de la órbita de Marte.'] : T < 1.2 ? ['El núcleo colapsa', 'Ocurre en menos de un segundo.'] : ['Supernova', 'Desde la Tierra se vería de día durante semanas.']; } },
{ id:'pilares', k:'Viaje 45', t:'Volar entre los Pilares de la Creación', sem:'p',
  h:`<p>Son columnas de gas y polvo en la nebulosa del Águila, donde nacen estrellas. La más alta mide unos <b>4 años luz</b>. Avanza y atraviésalas.</p>`,
  nota:'Real: fotografiados por Hubble y James Webb, a unos 6 000 años luz. Por dentro serían casi vacío: los colores salen en fotos de larga exposición. La forma es una maqueta.',
  arma(X){ const g = X.g, mundo = grupo(g); [[-3.5, 9, 1.1], [0, 6.5, .9], [3.2, 4.5, .8]].forEach(([x, h, r], k) => { nube(mundo, 1400, a => { const y = a(), th = a()*TAU, R = r*(1.3 - y*.6)*(.6 + a()*.4) + .25*Math.sin(y*14 + k); return [x + Math.cos(th)*R + Math.sin(y*5 + k)*.5, -4.5 + y*h, Math.sin(th)*R]; }, .55, [0x8a5a3a, 0x6a4a5a, 0x9a6a40][k], .55); resplandor(mundo, 0xffd9a0, 1, x + Math.sin(5 + k)*.5, -4.3 + h, 0); });
    nube(mundo, 500, a => [(a() - .5)*30, (a() - .5)*18, -4 - a()*8], 1.4, 0x2f7f88, .25); nube(mundo, 200, a => [(a() - .5)*24, (a() - .5)*14, (a() - .5)*14], .2, 0xffffff);
    const n = nave(g, .28, 0, -1, 5); n.rotation.y = Math.PI/2; let z = 0; X.mira(14, .05, [0,0,0], 0);
    X.mandos(rango(0, 1, .02, 0, v => z = v, 'Avanzar', v => num(v*100) + ' %'));
    X.paso = (dt, t) => { mundo.position.z += (z*13 - mundo.position.z)*Math.min(1, dt*2); n.position.y = -1 + Math.sin(t)*.15; }; } },
{ id:'trappist', k:'Viaje 46', t:'Los siete mundos de TRAPPIST-1', sem:'r',
  h:`<p>Una estrella roja pequeña a unos <b>40 años luz</b> con siete planetas de tamaño parecido a la Tierra, muy juntos. Toca uno para visitarlo.</p>`,
  nota:'Real: los siete planetas y sus años (periodos). Inventado: su aspecto, porque nadie los ha fotografiado. El color verde marca los que podrían tener agua líquida si tuvieran atmósfera, cosa no confirmada.',
  arma(X){ const g = X.g; bola(g, .7, luz(0xff6040), 0, 0, 0); resplandor(g, 0xff5030, 3.5); const P = [1.51, 2.42, 4.05, 6.1, 9.21, 12.35, 18.77], L = 'bcdefgh', C = [0xb08060, 0xd8b080, 0xc0a070, 0x4f9fd8, 0x60b890, 0x9fb8d0, 0xdde6f0]; let sel = -1;
    const M = P.map((p, i) => { const r = 1.4 + i*.85; const o = linea(g, Array.from({ length:97 }, (_, k) => [r*Math.cos(k*TAU/96), 0, r*Math.sin(k*TAU/96)]), i > 2 && i < 6 ? 0x60d890 : 0x555580, .5); const b = bola(g, .2 + (i === 5 ? .03 : 0), C[i], r, 0, 0); X.etq(L[i], '', () => b.position); return { b, r, p }; });
    X.mira(17, .75); X.mandos(fila(...P.map((p, i) => boton(L[i], () => sel = i)), boton('Todos', () => { sel = -1; X.mira(17, .75); })));
    let d = 0; X.paso = dt => { d += dt*.8; M.forEach(m => { const a = d/m.p*TAU; m.b.position.set(m.r*Math.cos(a), 0, m.r*Math.sin(a)); }); if (sel >= 0){ const q = M[sel].b.position, delta = q.clone().sub(X.controles.target); X.controles.target.copy(q); X.camara.position.add(delta); const off = X.camara.position.clone().sub(q); if (off.length() > 2.2) X.camara.position.copy(q).add(off.multiplyScalar(.93)); } };
    X.msg = () => sel < 0 ? null : ['TRAPPIST-1 ' + L[sel], 'Su año dura ' + num(P[sel], 1) + ' días.']; } },
{ id:'voyager', k:'Viaje 47', t:'Alcanzar a la Voyager 1', sem:'e',
  h:`<p>La <b>Voyager 1</b> salió en 1977 y es el objeto humano más lejano: a fines de 2026 está a cerca de <b>un día luz</b>. Con la Cóndor la alcanzamos en un rato.</p>`,
  nota:'Real: la sonda, su disco de oro y la distancia (redondeada). Inventado: la Cóndor y su velocidad.',
  arma(X){ const g = X.g, v = grupo(g); const plato = bola(v, .9, mat(0xe8e8e8, { side:THREE.DoubleSide }), 0, 0, 0); plato.scale.y = .25; cil(v, .35, .35, .3, 0x666a78, 0, -.35, 0, 10); cil(v, .03, .03, 3, 0x999999, 1.5, -.4, 0, 6).rotation.z = Math.PI/2; cil(v, .03, .03, 2, 0x999999, -1.1, -.6, 0, 6).rotation.z = 1.2; cil(v, .22, .22, .03, luz(0xe8c25a), 0, -.35, .36, 24).rotation.x = Math.PI/2; X.etq('Voyager 1', '', [0, .6, 0]); X.etq('Disco de oro', '', [0, -.35, .5]);
    const n = nave(g, .7, -40, .5, -2), mueve = viento(g, 250); let c = 100, rec = 0, va = false; X.mira(8, .2);
    X.mandos(rango(1, 4, .1, 2, x => c = 10**x, 'Velocidad', x => num(10**x) + ' c'), fila(boton('Ir', () => { rec = 0; va = true; })));
    X.paso = dt => { v.rotation.y += dt*.2; if (va && rec < 1) rec = Math.min(1, rec + dt*c/600); n.position.x = -40 + rec*36.5; n.visible = va; mueve(va && rec < 1 ? .5 : .004); };
    X.msg = () => { const min = 1440/c; return [rec >= 1 ? '¡La alcanzaste!' : va ? 'En camino: ' + num(rec*100) + ' %' : 'Lista para salir', 'Viaje a esta velocidad: ' + (min >= 1 ? num(min, 1) + ' minutos' : num(min*60, 1) + ' segundos')]; }; } },
{ id:'pasado', k:'Viaje 48', t:'Ver la Tierra del pasado', sem:'l',
  h:`<p>La luz que salió de la Tierra sigue viajando. Si la <b>adelantas</b> con la nave y miras atrás con un telescopio gigantesco, verías cosas que ya pasaron.</p>`,
  nota:'La idea de que mirar lejos es mirar atrás es real. Pero adelantar a la luz es inventado, y el telescopio tendría que ser más grande que el sistema solar.',
  arma(X){ const g = X.g, T = planeta(g, 1.2, 'tierra-dia.webp', -6, 0, 0), ondas = Array.from({ length:8 }, () => toro(g, 1, .015, luz(0x9fd8ff, { transparent:true }), -6, 0, 0)); const n = nave(g, .35, 0, 0, 0); let al = 100;
    const hitos = [[0, 'Hoy'], [8, 'Se prepara el regreso a la Luna'], [28, 'La estación espacial empieza a armarse'], [57, 'Primeros pasos en la Luna'], [123, 'Primer vuelo en avión de los Wright'], [204, 'Batalla del Pichincha: Quito se independiza'], [500, 'Barcos de vela cruzan los océanos'], [2600, 'Filósofos griegos miran el cielo'], [4500, 'Se levantan las pirámides de Giza'], [66e6, 'Los dinosaurios desaparecen']];
    X.mira(16, .2, [0,0,0], 0, 7.5);
    X.mandos(rango(0, 7.83, .01, 2, v => al = 10**v, 'Distancia', v => num(10**v) + ' años luz'));
    X.paso = (dt, t) => { T.rotation.y += dt*.3; n.position.x = -3 + Math.min(10, Math.log10(al)*1.3); ondas.forEach((o, i) => { const u = (t*.12 + i/8) % 1; o.scale.setScalar(1.3 + u*13); o.material.opacity = (1 - u)*.5; }); };
    X.msg = () => { const h = hitos.filter(x => al >= x[0]).pop(); return ['Ves luz de hace ' + num(al) + ' años', h[1]]; }; } },
{ id:'galaxia', k:'Viaje 49', t:'La galaxia desde arriba', sem:'e',
  h:`<p>Para ver la Vía Láctea entera habría que salir de ella. Mide unos <b>100 000 años luz</b> de lado a lado y nosotros estamos a unos 26 000 del centro.</p>`,
  nota:'Real: el tamaño y la posición del Sol. La forma de los brazos es una aproximación: nadie ha visto nuestra galaxia desde fuera.',
  arma(X){ const g = X.g, gal = grupo(g); nube(gal, 9000, (a, i) => { if (i % 4 === 0){ const r = a()**2*2; const th = a()*TAU; return [r*Math.cos(th), (a() - .5)*.8/(1 + r), r*Math.sin(th)]; } const r = .8 + a()*6.6, th = (i % 4)*Math.PI/2 + Math.log(r)*2.3 + (a() - .5)*.8; return [r*Math.cos(th), (a() - .5)*.25, r*Math.sin(th)]; }, .14, 0xbcc8ff, .8); resplandor(gal, 0xffdca0, 4, 0, 0, 0, .7); const s = resplandor(gal, 0x66ffb0, .55, 3.9, .15, 0, 1); toro(gal, .35, .02, luz(0x66ffb0), 3.9, .15, 0).rotation.x = Math.PI/2; X.etq('Estás aquí', 'el Sol', [3.9, .3, 0]); X.etq('Centro', '', [0, .6, 0]);
    let h = 1; X.mira(17, 1.3, [0,0,0], 0);
    X.mandos(chips([[1, 'Desde arriba'], [0, 'De canto']], 1, k => X.mira(17, k ? 1.3 : .03, [0,0,0], 0))); X.paso = () => {}; } },
{ id:'andromeda', k:'Viaje 50', t:'Salto a Andrómeda', sem:'l',
  h:`<p><b>Andrómeda</b> está a unos <b>2,5 millones de años luz</b>. Ni a 100 000 veces la luz se llega en una vida: hace falta un truco nuevo, el salto plegado.</p>`,
  nota:'Real: la distancia, y que Andrómeda y la Vía Láctea se acercan (un choque en miles de millones de años es posible, no seguro). El salto plegado es pura invención.',
  arma(X){ const g = X.g, hacer = (x, col) => { const q = grupo(g, x, 0, 0); nube(q, 2500, (a, i) => { const r = a()*3, th = (i % 2)*Math.PI + r*1.9 + (a() - .5); return [r*Math.cos(th), (a() - .5)*.2, r*Math.sin(th)]; }, .12, col, .8); resplandor(q, 0xffdca0, 1.8); q.rotation.x = .5; return q; }; const A = hacer(-7, 0xbcc8ff), B = hacer(7, 0xd8c0ff); X.etq('Vía Láctea', '', [-7, 2, 0]); X.etq('Andrómeda', '', [7, 2, 0]);
    const n = nave(g, .3, -7, .5, 0), portal = [toro(g, .8, .07, luz(0xd99cff)), toro(g, .8, .07, luz(0xd99cff))]; portal.forEach(p => p.rotation.y = Math.PI/2); portal[0].position.set(-4.5, .5, 0); portal[1].position.set(4.5, .5, 0); let u = 0, m = 0; X.mira(18, .25, [0,0,0], 0, 10);
    X.mandos(fila(boton('¡Plegar y saltar!', () => m = m ? 0 : 1)));
    X.paso = (dt, t) => { u = Math.min(1, Math.max(0, u + (m ? dt : -dt)*.25)); n.position.x = u < .4 ? -7 + u/.4*2.5 : u < .6 ? -4.5 : 4.5 + (u - .6)/.4*2.5; n.visible = !(u > .4 && u < .6); portal.forEach(p => p.scale.setScalar(u > .2 && u < .8 ? 1 + .1*Math.sin(t*12) : .01)); A.rotation.y += dt*.1; B.rotation.y += dt*.1; };
    X.msg = () => u >= 1 ? ['Llegaste', 'La luz de casa que ves aquí salió antes de que existieran los humanos modernos.'] : u > .4 && u < .6 ? ['Dentro del pliegue', ''] : ['A 100 000 c serían', '25 años de viaje']; } }
]);
