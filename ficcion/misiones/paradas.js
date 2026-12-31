// H · Misiones para jugar (71 a 80)
import { THREE, V, TAU, num, kv, boton, fila, chips, rango, azar, mat, luz, vidrio, pon, caja, bola, cil, cono, toro, grupo, linea, resplandor, nube, suelo, persona, planeta, lugar } from '../comun.js';
import { condor, viento } from '../piezas.js';
const azarH = () => azar(Date.now() % 99991 + 1);
const nv = (g, s, x = 0, y = 0, z = 0) => { const n = condor(g); n.scale.setScalar(s); n.position.set(x, y, z); return n; };
const flechas = fn => fila(boton('◀', () => fn(-1, 0)), boton('▲', () => fn(0, 1)), boton('▼', () => fn(0, -1)), boton('▶', () => fn(1, 0)));

lugar([
{ id:'rescate', k:'Misión 71', t:'Rescata la nave varada', sem:'p',
  h:`<p>Una cápsula quedó sin motores. Acércate con las flechas hasta engancharla <b>sin chocar</b>: cada toque suma velocidad y en el espacio nada te frena solo.</p>`,
  nota:'Real: así funcionan los encuentros en órbita, aunque las órbitas reales complican más el movimiento.',
  arma(X){ const g = X.g, yo = nv(g, .5, -4, -2, 0), cap = grupo(g, 3, 1.5, 0); cono(cap, .5, .8, 0xffa040, 0, 0, 0); const luzr = resplandor(cap, 0xff3535, 1.2, 0, .5, 0); let vx = 0, vy = 0, fin = ''; X.mira(16, 0, [1,0,0], 0);
    X.mandos(flechas((x, y) => { if (!fin){ vx += x*.35; vy += y*.35; } }), fila(boton('Frenar', () => { vx *= .4; vy *= .4; }), boton('Otra vez', () => { yo.position.set(-4, -2, 0); vx = vy = 0; fin = ''; })));
    X.paso = (dt, t) => { cap.rotation.z = fin === 'ok' ? 0 : Math.sin(t)*.5; luzr.material.opacity = .5 + .5*Math.sin(t*6); if (fin) return; yo.position.x += vx*dt; yo.position.y += vy*dt; const d = Math.hypot(yo.position.x + 1.3 - cap.position.x, yo.position.y - cap.position.y); if (d < .6) fin = Math.hypot(vx, vy) < .8 ? 'ok' : 'choque'; if (Math.abs(yo.position.x) > 8 || Math.abs(yo.position.y) > 6){ vx = vy = 0; } };
    X.msg = () => fin === 'ok' ? ['¡Rescatados!', 'Enganche suave.'] : fin ? ['Choque', 'Llegaste muy rápido.'] : ['Velocidad ' + num(Math.hypot(vx, vy), 1), 'Debe ser menor que 0,8 al tocar.']; } },
{ id:'cometa', k:'Misión 72', t:'Desvía un cometa', sem:'p',
  h:`<p>Un cometa viene hacia la Tierra. Un empujón <b>pequeño y temprano</b> basta; si esperas, necesitas muchísima fuerza. Elige cuándo y cuánto.</p>`,
  nota:'Real: la misión DART cambió en 2022 la órbita de un asteroide chocando contra él. Las cifras del juego son simplificadas.',
  arma(X){ const g = X.g; planeta(g, 1, 'tierra-dia.webp', 4, 0, 0); const c = grupo(g); bola(c, .25, 0x999999, 0, 0, 0, 8); const cola = Array.from({ length:14 }, (_, i) => resplandor(c, 0x9fe8ff, .9 - i*.05, -i*.25, 0, 0, .35)); let f = 3, antes = 8, u = -1, res = ''; X.mira(21, .35, [0,0,0], .1);
    X.mandos(rango(1, 10, 1, 3, v => f = v, 'Empujón', v => v), rango(1, 10, 1, 8, v => antes = v, 'Anticipo', v => v + ' años'), fila(boton('¡Empujar!', () => { u = 0; res = ''; })));
    X.paso = dt => { const d = f*antes*.075; if (u >= 0 && u < 1){ u = Math.min(1, u + dt*.25); if (u === 1) res = d > 1.3 ? 'ok' : 'no'; } const k = Math.max(0, u); c.position.set(-8 + 12*k*(res === 'ok' ? 1.4 : 1), k*d, 0); if (res === 'no') c.visible = false; else c.visible = true; };
    X.msg = () => res === 'ok' ? ['¡Desviado!', 'Pasó de largo.'] : res === 'no' ? ['Impacto', 'Empuja más fuerte o antes.'] : ['Desvío previsto', num(f*antes*.075/1.3*100) + ' % de lo necesario']; } },
{ id:'atraque', k:'Misión 73', t:'Atraca en la estación lunar', sem:'p',
  h:`<p>Centra el puerto en la cruz y avanza despacio. Si llegas descentrado, rebotas.</p>`,
  nota:'Real: las naves actuales se acoplan así, casi siempre de forma automática.',
  arma(X){ const g = X.g; planeta(g, 9, 'luna.webp', 0, -16, -18); const p = grupo(g); toro(p, 1.2, .18, 0x8a93b8); cil(p, .6, .6, .4, 0x5a4f88, 0, 0, -.3).rotation.x = Math.PI/2; const lz = resplandor(p, 0x7effb0, 1, 0, 0, 0); for (const k of [-1, 1]){ caja(p, 3, .8, .05, 0x2a4a8a, k*3, 0, -.5); } for (const [a, b] of [[[-.4,0,3], [.4,0,3]], [[0,-.4,3], [0,.4,3]]]) linea(g, [a, b], 0xffd66b, 1);
    let x, y, z, fin; const a = azarH(), ini = () => { x = (a() - .5)*6; y = (a() - .5)*4; z = -10; fin = ''; }; ini(); X.mira(8, 0, [0,0,0], 0);
    X.mandos(flechas((dx, dy) => { x += dx*.3; y += dy*.3; }), fila(boton('Avanzar', () => { if (!fin) z += 1; }), boton('Otra vez', ini)));
    X.paso = (dt, t) => { p.position.x += (x - p.position.x)*dt*3; p.position.y += (y - p.position.y)*dt*3; p.position.z += (z - p.position.z)*dt*2; lz.material.opacity = .5 + .4*Math.sin(t*5); x += Math.sin(t*.7)*dt*.08; if (!fin && z >= 2){ fin = Math.hypot(x, y) < .45 ? 'ok' : 'no'; if (fin === 'no') z = -4, fin = ''; } };
    X.msg = () => fin === 'ok' ? ['¡Atracado!', 'Compuerta lista.'] : ['Distancia ' + num((2 - z)*10) + ' m', 'Desvío ' + num(Math.hypot(x, y), 1) + ' · necesitas menos de 0,4']; } },
{ id:'cinturon', k:'Misión 74', t:'Cruza los asteroides', sem:'l',
  h:`<p>Esquiva las rocas con las flechas y aguanta 30 segundos.</p><p>Dato real: en el cinturón de asteroides verdadero las rocas están <b>muy separadas</b>; las sondas lo cruzan sin esquivar nada.</p>`,
  nota:'Este campo apretado es de película. Se parece más a los anillos de Saturno.',
  arma(X){ const g = X.g, yo = nv(g, .35, 0, 0, 3); yo.rotation.y = Math.PI/2; const a = azarH(), R = Array.from({ length:36 }, (_, i) => { const r = pon(g, new THREE.DodecahedronGeometry(.25 + a()*.5), mat(0x8a7a6a, { flatShading:true })); r.position.set((a() - .5)*12, (a() - .5)*8, -8 - i*2); return r; }); let x = 0, y = 0, t0 = 0, vidas = 3, juega = false; X.mira(9, .15, [0,0,0], 0); X.controles.enabled = false;
    X.mandos(flechas((dx, dy) => { x = Math.max(-4, Math.min(4, x + dx)); y = Math.max(-2.5, Math.min(2.5, y + dy)); }), fila(boton('Empezar', () => { juega = true; vidas = 3; t0 = 0; R.forEach((r, i) => r.position.z = -12 - i*2); })));
    X.paso = dt => { yo.position.x += (x - yo.position.x)*dt*6; yo.position.y += (y - yo.position.y)*dt*6; if (!juega) return; t0 += dt; R.forEach(r => { r.position.z += dt*(7 + t0*.12); r.rotation.x += dt; if (r.position.z > 3 && !r.userData.p){ r.userData.p = true; if (Math.hypot(r.position.x - yo.position.x, r.position.y - yo.position.y) < .9) vidas--; } if (r.position.z > 9){ r.position.z -= 72; r.position.x = a() < .35 ? x : (a() - .5)*10; r.position.y = a() < .35 ? y : (a() - .5)*6; r.userData.p = false; } }); if (vidas <= 0 || t0 >= 30) juega = false; };
    X.msg = () => vidas <= 0 ? ['Nave averiada', 'Toca «Empezar».'] : t0 >= 30 ? ['¡Cruzaste!', 'Vidas: ' + vidas] : [juega ? num(30 - t0) + ' s · vidas ' + vidas : 'Listo', 'Esquiva con las flechas.']; } },
{ id:'tormenta', k:'Misión 75', t:'Tormenta solar', sem:'r',
  h:`<p>El Sol lanzó partículas. Tienes poco tiempo: <b>gira la nave</b> para poner los tanques de agua hacia el Sol y lleva a todos al refugio.</p>`,
  nota:'Real: las estaciones y las misiones lunares planean refugios así. Los tiempos están acelerados.',
  arma(X){ const g = X.g, sol = bola(g, 1.6, luz(0xffd060), -9, 0, 0); resplandor(g, 0xff9030, 7, -9, 0, 0); const n = grupo(g, 2, 0, 0); condor(n).scale.setScalar(.7); caja(n, .3, 1.2, 1.2, vidrio(0x4fa8ff, .7), 1.6, 0, 0); const q = nube(g, 300, () => [0,0,0], .15, 0xff7a40), a = azar(9), P = Array.from({ length:300 }, () => [a(), (a() - .5)*5, (a() - .5)*4]); let ang = 0, ref = false, T = -1, ok = ''; X.mira(21, .25, [-1.5,0,0], .05);
    X.mandos(fila(boton('Girar la nave', () => ang += Math.PI/2), boton('Al refugio', () => ref = true), boton('¡Alarma!', () => { T = 12; ok = ''; ref = false; })));
    X.paso = (dt, t) => { n.rotation.y += (ang - n.rotation.y)*dt*3; const llego = T >= 0 && T < 4; if (T >= 0){ T -= dt; if (T < 0){ const bien = Math.abs(((ang % TAU) + TAU) % TAU - Math.PI) < .1; ok = bien && ref ? 'ok' : bien ? 'sin' : ref ? 'giro' : 'no'; T = -1; } } P.forEach((p, i) => q.p.set([-7.5 + ((p[0] + t*.4) % 1)*14, p[1], p[2]], i*3)); q.sube(); q.visible = llego; };
    X.msg = () => T >= 0 ? ['Llega en ' + num(T) + ' s', ref ? 'Tripulación a salvo en el refugio.' : 'Gira y refugia a todos.'] : ok === 'ok' ? ['¡Perfecto!', 'Nadie recibió dosis peligrosa.'] : ok === 'sin' ? ['Casi', 'Faltó ir al refugio.'] : ok === 'giro' ? ['Casi', 'El agua no miraba al Sol.'] : ok ? ['Dosis peligrosa', 'Vuelve a intentarlo.'] : ['Sol en calma', 'Toca «¡Alarma!» para empezar.']; } },
{ id:'combustible', k:'Misión 76', t:'Administra el combustible', sem:'p',
  h:`<p>Debes llegar a la estación, a 100 tramos. Ir rápido gasta mucho más. Puedes parar a repostar hielo, pero pierdes un día.</p>`,
  nota:'Real: el hielo de agua puede convertirse en combustible (hidrógeno y oxígeno). El gasto del juego está simplificado.',
  arma(X){ const g = X.g, n = nv(g, .5, -6, 0, 0); for (const x of [-6, 6]){ toro(g, .7, .08, luz(x < 0 ? 0x66c2ff : 0x7effb0), x, 0, 0); } const barra = caja(g, 6, .3, .3, luz(0x7effb0), 0, -2.2, 0); caja(g, 6.1, .4, .25, mat(0x222233), 0, -2.2, -.1); let km, f, dias, v = 2; const ini = () => { km = 0; f = 100; dias = 0; }; ini(); X.mira(20, .15, [1,-.5,0], 0);
    X.mandos(chips([[1, 'Lento'], [2, 'Normal'], [3, 'Rápido']], 2, k => v = k), fila(boton('Avanzar un día', () => { const tr = v*10, gasto = [0, 8, 22, 45][v]; if (km < 100 && f >= gasto){ km = Math.min(100, km + tr); f -= gasto; dias++; } }), boton('Buscar hielo', () => { if (km < 100){ f = Math.min(100, f + 30); dias++; } }), boton('Reiniciar', ini)));
    X.paso = dt => { n.position.x += (-6 + km*.12 - n.position.x)*dt*3; barra.scale.x = Math.max(.001, f/100); barra.position.x = -3 + 3*f/100; barra.material.color.set(f < 25 ? 0xff5050 : 0x7effb0); };
    X.msg = () => km >= 100 ? ['¡Llegaste en ' + dias + ' días!', dias <= 7 ? 'Excelente plan.' : 'Prueba hacerlo en 7 o menos.'] : ['Camino ' + km + ' · combustible ' + num(f) + ' %', 'Día ' + dias]; } },
{ id:'catalogo', k:'Misión 77', t:'Cataloga un planeta nuevo', sem:'p',
  h:`<p>Escanea el planeta y clasifícalo según lo que midas.</p>`,
  nota:'Real: así se clasifican los exoplanetas, por su tamaño y masa, y se busca su atmósfera con la luz. Los planetas del juego son inventados.',
  arma(X){ const g = X.g, a = azarH(); const T = [['Rocoso', 0xb07050, () => [.8 + a()*.6, 4.5 + a()*1.5]], ['Océano', 0x3f80d0, () => [1.4 + a()*.6, 2 + a()]], ['Gigante gaseoso', 0xd8a878, () => [9 + a()*4, .6 + a()*.9]]]; const b = bola(g, 1.6, mat(0x666677, { roughness:1 }), 0, 0, 0), an = toro(g, 2.1, .03, luz(0x7effb0), 0, 0, 0); an.rotation.x = Math.PI/2; let k, d, esc, res, pts = 0; const nuevo = () => { k = Math.floor(a()*3); d = T[k][2](); esc = -1; res = ''; b.material.color.set(0x666677); b.scale.setScalar(k === 2 ? 1.4 : 1); }; nuevo(); X.mira(8, .25);
    X.mandos(fila(boton('Escanear', () => { if (esc < 0) esc = 0; }), boton('Otro planeta', nuevo)), fila(...T.map((t, i) => boton(t[0], () => { if (res || esc < 1) return; res = i === k ? 'ok' : 'no'; if (i === k) pts++; b.material.color.set(T[k][1]); }))));
    X.paso = dt => { b.rotation.y += dt*.4; if (esc >= 0 && esc < 1) esc = Math.min(1, esc + dt*.6); an.visible = esc >= 0 && esc < 1; an.position.y = 1.8 - Math.max(0, esc)*3.6; };
    X.msg = () => res ? [res === 'ok' ? '¡Correcto!' : 'Era: ' + T[k][0], 'Aciertos: ' + pts] : esc >= 1 ? ['Radio ' + num(d[0], 1) + ' Tierras · densidad ' + num(d[1], 1), 'Densidad en g/cm³. La Tierra: 5,5.'] : ['Planeta sin datos', 'Toca «Escanear».']; } },
{ id:'negociar', k:'Misión 78', t:'Negocia con otra especie', sem:'l',
  h:`<p>Los Lumi proponen un trato. Lee lo que les importa y elige tus respuestas. La meta: que <b>los dos</b> ganen.</p>`,
  nota:'Historia inventada.',
  arma(X){ const g = X.g; persona(g, -2.5, -1.2, 0, 2.6, 0x66c2ff); const l = grupo(g, 2.5, 0, 0); bola(l, .55, 0x7ee2a8, 0, -.4, 0).scale.y = 1.4; bola(l, .45, 0x7ee2a8, 0, .6, 0); for (const x of [-.2, 0, .2]) bola(l, .08, luz(0xffffff), x, .7, .42); caja(g, 2.4, .15, 1.2, 0x5a4f88, 0, -.6, 0); const h = resplandor(g, 0x7effb0, 4, 2.5, 0, -1, .2);
    const Q = [['«Queremos agua. Ustedes quieren nuestra medicina.»', [['Toda el agua que pidan', 1], ['Agua a cambio de enseñar la medicina', 2], ['Primero la medicina, luego vemos', 0]]], ['«No entendemos su costumbre de dar la mano.»', [['Insistir: es educación', 0], ['Preguntar cómo saludan ellos', 2], ['No saludar', 1]]], ['«Tememos que su nave traiga microbios.»', [['No hay peligro, confíen', 0], ['Proponer cuarentena para ambos', 2], ['Cuarentena solo para nosotros', 1]]]]; let i = 0, p = 0; const zona = document.createElement('div'); zona.className = 'rowx';
    const pon2 = () => { zona.innerHTML = ''; if (i < 3) Q[i][1].forEach(([t, v]) => zona.append(boton(t, () => { p += v; i++; pon2(); }))); else zona.append(boton('Volver a negociar', () => { i = 0; p = 0; pon2(); })); }; pon2(); X.mira(9, .2, [0,0,0], 0); X.mandos(zona);
    X.paso = (dt, t) => { h.material.opacity = .1 + p*.08 + Math.sin(t*2)*.03; }; X.msg = () => i < 3 ? ['Los Lumi dicen:', Q[i][0]] : [p >= 5 ? '¡Trato firmado!' : p >= 3 ? 'Acuerdo frágil' : 'Se retiraron', 'Confianza: ' + p + ' de 6']; } },
{ id:'incendio', k:'Misión 79', t:'Incendio a bordo', sem:'r',
  h:`<p>Sin peso, el fuego forma bolas y el humo no sube. Orden correcto: <b>alarma, ventilación apagada, máscara, extintor</b>.</p>`,
  nota:'Real: en 1997 hubo un incendio en la estación Mir y la tripulación lo apagó con máscaras puestas.',
  arma(X){ const g = X.g; caja(g, 8, .2, 4, 0x3a3560, 0, -1.8, 0); caja(g, 8, 4, .2, 0x2e2950, 0, .2, -2); for (let i = 0; i < 4; i++) caja(g, 1.3, 1, .4, 0x555e80, -3 + i*2, -.6, -1.7); const f = grupo(g, 1, -.1, -1); const F = [0xff6020, 0xffa030, 0xffe060].map((c, i) => resplandor(f, c, 2.2 - i*.6, 0, 0, i*.1)); const p = persona(g, -2, -1.7, 0, 2.2, 0xffc36b); const masc = bola(p, .14, vidrio(0x8fd8ff, .8), 0, .66, .03); const paso = ['Alarma', 'Apagar ventilación', 'Máscara', 'Extintor']; let n = 0, mal = 0, T = 0; X.mira(10, .2, [0,0,0], 0);
    const toca = i => { if (n >= 4) return; if (i === n) n++; else mal++; };
    X.mandos(fila(...[2, 0, 3, 1].map(i => boton(paso[i], () => toca(i)))), fila(boton('Otra vez', () => { n = 0; mal = 0; T = 0; })));
    X.paso = (dt, t) => { if (n < 4) T += dt; masc.visible = n >= 3; const s = n >= 4 ? 0 : Math.max(.2, Math.min(1.8, .5 + T*.04 + mal*.25 - (n >= 2 ? .2 : 0))); f.scale.setScalar(f.scale.x + (s - f.scale.x)*dt*4); f.visible = f.scale.x > .05; F.forEach((o, i) => o.position.x = Math.sin(t*9 + i*2)*.08); };
    X.msg = () => n >= 4 ? ['¡Fuego apagado!', num(T) + ' s · errores: ' + mal] : ['Paso ' + (n + 1) + ' de 4', mal ? 'Errores: ' + mal : 'Actúa rápido.']; } },
{ id:'examen', k:'Misión 80', t:'Examen de la academia', sem:'r',
  h:`<p>Cinco preguntas de ciencia real para ganar el grado de piloto.</p>`,
  nota:'Las preguntas son de ciencia verdadera, aunque la academia sea inventada.',
  arma(X){ const g = X.g, E = Array.from({ length:5 }, (_, i) => { const m = pon(g, new THREE.OctahedronGeometry(.6), mat(0x333355, { metalness:.8 }), -4 + i*2, 0, 0); return m; });
    const Q = [['¿Qué planeta es el más grande?', ['Saturno', 'Júpiter', 'Neptuno'], 1], ['¿Cuánto tarda la luz del Sol en llegar?', ['8 segundos', '8 minutos', '8 horas'], 1], ['¿Por qué flotan los astronautas?', ['No hay gravedad', 'Están cayendo alrededor de la Tierra', 'Por el vacío'], 1], ['¿Qué estrella está más cerca después del Sol?', ['Próxima Centauri', 'Sirio', 'Vega'], 0], ['¿Se oye una explosión en el vacío?', ['Sí, muy fuerte', 'Solo de cerca', 'No'], 2]]; let i = 0, ok = []; const zona = document.createElement('div'); zona.className = 'rowx';
    const pon2 = () => { zona.innerHTML = ''; if (i < 5) Q[i][1].forEach((t, k) => zona.append(boton(t, () => { ok.push(k === Q[i][2]); E[i].material.color.set(k === Q[i][2] ? 0xffd66b : 0x803040); i++; pon2(); }))); else zona.append(boton('Repetir examen', () => { i = 0; ok = []; E.forEach(e => e.material.color.set(0x333355)); pon2(); })); }; pon2(); X.mira(16, .25, [1,0,0], 0); X.mandos(zona);
    X.paso = dt => E.forEach(e => e.rotation.y += dt); X.msg = () => { const n = ok.filter(Boolean).length; return i < 5 ? ['Pregunta ' + (i + 1), Q[i][0]] : [n === 5 ? '¡Piloto de la Cóndor!' : n >= 3 ? 'Cadete aprobado' : 'A estudiar', n + ' de 5']; }; } }
]);
