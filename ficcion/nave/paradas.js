// La nave insignia «Cóndor» (diseño propio). Paradas 1 a 10.
import { THREE, V, TAU, num, kv, boton, fila, chips, rango, azar, mat, luz, vidrio, pon, caja, bola, cil, cono, toro, grupo, linea, resplandor, nube, persona, lugar } from '../comun.js';

const CASCO = 0xd5d9e6, OSC = 0x4a5270, AZUL = 0x78c8ff;
// la Cóndor: proa afilada, dos barquillas y el anillo que forma la burbuja
function condor(p, { largo = 1, anillos = 2, alas = true, color = CASCO, abierto = false } = {}){
  const n = grupo(p), m = abierto ? vidrio(0xbfd0ff, .16) : mat(color, { metalness:.55, roughness:.35 });
  const c = cil(n, .55, .55, 3*largo, m, 0, 0, 0); c.rotation.z = -Math.PI/2; const pr = cono(n, .55, 1.3, m, 1.5*largo + .65, 0, 0); pr.rotation.z = -Math.PI/2;
  const po = cil(n, .55, .4, .5, mat(OSC), -1.5*largo - .25, 0, 0); po.rotation.z = -Math.PI/2; resplandor(n, AZUL, 1.3, -1.5*largo - .7, 0, 0);
  for (let i = 0; i < anillos; i++){ const x = largo*(anillos === 1 ? 0 : -1.05 + 2.1*i/(anillos - 1)); const a = toro(n, 1.45, .09, mat(OSC, { metalness:.7 }), x, 0, 0); a.rotation.y = Math.PI/2; toro(n, 1.45, .025, luz(AZUL), x + .09, 0, 0).rotation.y = Math.PI/2; for (let k = 0; k < 4; k++){ const q = cil(n, .03, .03, .95, OSC, x, 0, 0, 8); q.rotation.x = k*TAU/4 + .4; q.position.set(x, Math.cos(k*TAU/4 + .4)*.95, Math.sin(k*TAU/4 + .4)*.95); } }
  if (alas) for (const s of [-1, 1]){ caja(n, 1.3*largo, .06, .9, mat(color), -.5, -.1, s*.9); const b = cil(n, .13, .13, 1.7*largo, mat(OSC), -.55, -.15, s*1.3, 16); b.rotation.z = Math.PI/2; resplandor(n, AZUL, .6, -.55 - .9*largo, -.15, s*1.3); }
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) caja(n, .07, .045, .02, luz(0xffe9b0), -1.25*largo + i*.19*largo, .12, s*.55);
  bola(n, .26, vidrio(0x8fd8ff, .5), 1.35*largo, .42, 0);
  return n;
}
// estrellas que pasan: sirve para todo lo que ocurre en viaje
function viento(g, n = 500){ const q = nube(g, n, a => [(a() - .5)*80, (a() - .5)*40, (a() - .5)*40], .22, 0xbcd8ff, .9); return v => { for (let i = 0; i < n; i++){ q.p[i*3] -= v; if (q.p[i*3] < -40) q.p[i*3] += 80; } q.sube(); }; }

lugar([
{ id:'nave', k:'Nave insignia', t:'La Cóndor, por fuera y por dentro', sem:'e',
  h:`<p>La <b>Cóndor</b> es la nave de esta historia. Los dos anillos forman a su alrededor una <b>burbuja</b>: el espacio se encoge delante y se estira detrás. La nave no se mueve dentro de la burbuja; es el espacio el que la lleva.</p><p>Toca <b>Ver por dentro</b> para quitar el casco.</p>${kv({ 'Largo':'180 m', 'Tripulación':'40 personas', 'Truco principal':'burbuja de curvatura' })}`,
  nota:'Las ecuaciones de Alcubierre (1994) permiten una burbuja así, pero pide «energía negativa» que nadie sabe fabricar. La nave y sus medidas son inventadas.',
  arma(X){ let n, dentro = false; const salas = [['Puente', 1.35], ['Laboratorio', .55], ['Camarotes', -.25], ['Máquinas', -1.15]], E = salas.map(([t, x]) => X.etq(t, '', [x, .95, 0]));
    const hacer = () => { if (n) X.g.remove(n); n = condor(X.g, { abierto:dentro }); if (dentro){ for (let i = 0; i < 5; i++) caja(n, .03, .9, .9, 0x6a5a99, -1.5 + i*.8, 0, 0); caja(n, 3, .03, .85, 0x8791b5, 0, -.2, 0); salas.forEach(([, x], i) => { persona(n, x, -.18, .15, .55, [0x66c2ff, 0x7ee2a8, 0xffc36b, 0xff7a7a][i]); }); } E.forEach(e => e.ver = dentro); };
    hacer(); X.mira(8.5, .3, [0,0,0], .5); X.mandos(fila(boton('Ver por dentro', b => { dentro = !dentro; b.textContent = dentro ? 'Poner el casco' : 'Ver por dentro'; hacer(); }))); X.paso = (dt, t) => { n.position.y = Math.sin(t*.8)*.08; }; } },
{ id:'astillero', k:'Astillero', t:'Diseña tu propia nave', sem:'e',
  h:`<p>Cambia el largo, los anillos, las alas y el color. Abajo ves si tu diseño sirve para viajar.</p><p>Regla de esta historia: <b>menos de 2 anillos no cierra la burbuja</b>, y más largo pide más energía.</p>`,
  nota:'Las reglas del diseño son inventadas. Lo real: en el vacío no hace falta forma aerodinámica; la punta es por gusto.',
  arma(X){ const c = { largo:1, anillos:2, alas:true, color:CASCO }; let n; const hacer = () => { if (n) X.g.remove(n); n = condor(X.g, c); }; hacer(); X.mira(10, .35);
    X.mandos(rango(.6, 1.8, .1, 1, v => { c.largo = v; hacer(); }, 'Largo', v => num(180*v) + ' m'), rango(1, 4, 1, 2, v => { c.anillos = v; hacer(); }, 'Anillos', v => v), chips([[CASCO, 'Plata'], [0xe8b060, 'Cobre'], [0x7a86c8, 'Azul noche'], [0x8fd0a8, 'Verde']], CASCO, v => { c.color = v; hacer(); }), fila(boton('Con o sin alas', () => { c.alas = !c.alas; hacer(); })));
    X.msg = () => c.anillos < 2 ? ['No puede saltar', 'Un solo anillo no cierra la burbuja.'] : ['Lista para volar', `Energía por salto: ${num(c.largo*c.largo*c.anillos*50)} % de la Cóndor original.`]; } },
{ id:'puente', k:'Puente de mando', t:'Toma los controles', sem:'p',
  h:`<p>Desde aquí se gobierna la nave. Gira la nave con los botones y mira cómo cambia el rumbo en la pantalla grande. <b>Alerta roja</b> avisa a toda la tripulación.</p>`,
  nota:'Los puestos (mando, pilotaje, ciencia, ingeniería) se parecen a los de una nave o un submarino de hoy.',
  arma(X){ const g = X.g; cil(g, 5, 5, .2, 0x2a2440, 0, -.1, 0, 48); toro(g, 4.9, .07, luz(0x6a4fb0), 0, .05, 0).rotation.x = Math.PI/2;
    const pant = grupo(g, 0, 2.1, -4.2); caja(pant, 6, 2.8, .1, luz(0x050a1a)); const est = nube(pant, 220, a => [(a() - .5)*5.6, (a() - .5)*2.4, .12], .08); const mundo = bola(pant, .42, luz(0x4f8fe0), 0, 0, .1, 24);
    const alarma = [-3, 3].map(x => bola(g, .16, luz(0x330a0a), x, 3.2, -4)); 
    for (const [x, z, col, n] of [[-1.5, -1.6, 0x66c2ff, 'Pilotaje'], [1.5, -1.6, 0x7ee2a8, 'Ciencia'], [-3, .8, 0xffc36b, 'Ingeniería'], [0, .9, 0xff7a7a, 'Mando']]){ caja(g, 1.3, .5, .6, 0x3d3566, x, .3, z - .6); caja(g, 1.15, .02, .5, luz(col), x, .57, z - .6); caja(g, .5, .35, .5, 0x555e80, x, .2, z + .1); caja(g, .5, .7, .1, 0x555e80, x, .65, z + .38); persona(g, x, .3, z + .05, 1, col); X.etq(n, '', [x, 1.55, z]); }
    let rumbo = 0, meta = 0, roja = false; X.mira(12, .42, [0, 1, -1], 0); const gira = d => { meta += d; };
    X.mandos(fila(boton('◀ Babor', () => gira(-30)), boton('Estribor ▶', () => gira(30)), boton('Alerta roja', () => { roja = !roja; })));
    X.paso = (dt, t) => { rumbo += (meta - rumbo)*Math.min(1, dt*2); const r = ((rumbo % 360) + 360) % 360; mundo.position.x = (((r + 180) % 360) - 180)/-22; mundo.visible = Math.abs(mundo.position.x) < 2.6; for (let i = 0; i < 220; i++){ est.p[i*3] -= (meta - rumbo)*dt*.02; if (est.p[i*3] < -2.8) est.p[i*3] += 5.6; if (est.p[i*3] > 2.8) est.p[i*3] -= 5.6; } est.sube(); alarma.forEach(a => a.material.color.set(roja && Math.sin(t*7) > 0 ? 0xff3030 : 0x330a0a)); };
    X.msg = () => [roja ? '¡Alerta roja!' : 'Rumbo ' + num(((Math.round(meta) % 360) + 360) % 360) + '°', roja ? 'Todos a sus puestos.' : 'Gira hasta dar la vuelta completa y vuelve a ver el planeta.']; } },
{ id:'maquinas', k:'Sala de máquinas', t:'El reactor de antimateria', sem:'e',
  h:`<p>Cuando la materia toca la <b>antimateria</b>, las dos desaparecen y queda pura energía. Es el combustible más concentrado que permite la física.</p><p>Las bobinas guardan la antimateria flotando: si tocara la pared, estallaría.</p>${kv({ '1 gramo + 1 gramo':'≈ 43 mil toneladas de TNT', 'Hecha hasta hoy':'ni una millonésima de gramo' })}`,
  nota:'La antimateria es real y en el CERN se fabrica y se guarda, en cantidades diminutas. Fabricar kilos es el problema sin resolver.',
  arma(X){ const g = X.g, nucleo = bola(g, .45, luz(0xffffff), 0, 0, 0), halo = resplandor(g, 0xb08cff, 3.5); for (const s of [-1, 1]){ cil(g, .7, .4, 1.4, mat(OSC, { metalness:.8 }), 0, s*2.3, 0); for (let i = 0; i < 4; i++) toro(g, .65 - i*.04, .07, mat(0xb98a4a, { metalness:.8 }), 0, s*(.75 + i*.34), 0).rotation.x = Math.PI/2; }
    const a = nube(g, 120, () => [0,0,0], .16, 0x6fd8ff), b = nube(g, 120, () => [0,0,0], .16, 0xff7ac8); let pot = .5; persona(g, 2.2, -3, 0, 1.6, 0xffc36b); cil(g, 3.4, 3.4, .15, 0x2a2440, 0, -3.1, 0, 48); X.etq('Materia', 'baja', [.5, 2.6, 0]); X.etq('Antimateria', 'sube', [.5, -2.4, 0]); X.mira(10, .15);
    X.mandos(rango(0, 1, .05, .5, v => pot = v, 'Potencia', v => num(v*100) + ' %')); let f = 0;
    X.paso = dt => { f += dt*(.2 + pot*1.6); for (let i = 0; i < 120; i++){ const u = (f + i/120) % 1, ang = i*2.4 + u*9, r = .06 + .22*(1 - u); a.p.set([Math.cos(ang)*r, 1.9*(1 - u) + .2, Math.sin(ang)*r], i*3); b.p.set([Math.cos(-ang)*r, -1.9*(1 - u) - .2, Math.sin(-ang)*r], i*3); } a.sube(); b.sube(); nucleo.scale.setScalar(.4 + pot + Math.sin(f*30)*.05*pot); halo.scale.setScalar(1.5 + pot*4); }; } },
{ id:'velocidad', k:'Selector de velocidad', t:'De 1 a 100 000 veces la luz', sem:'e',
  h:`<p>Elige la velocidad y mira cuánto tardas. A la velocidad de la luz el magnetar de ejemplo está a <b>8 000 años</b>; a 100 000 veces, a unas cuatro semanas.</p>`,
  nota:'Las distancias son reales (redondeadas). Ir más rápido que la luz es el gran truco de la historia: con la física conocida no se puede, y permitiría paradojas en el tiempo que aquí ignoramos a propósito.',
  arma(X){ const n = condor(X.g), mueve = viento(X.g), burb = bola(X.g, 3.2, vidrio(0x9a7aff, .08), 0, 0, 0, 48); burb.scale.set(1.25, .75, .75); let e = 1; X.mira(11, .2, [0,0,0], .35);
    const dest = [['Plutón', 4.6e-4], ['Próxima Centauri', 4.25], ['Sirio', 8.6], ['Un magnetar', 8000], ['Centro de la galaxia', 26000]];
    const dura = a => a >= 2 ? num(a, a < 20 ? 1 : 0) + ' años' : a*365.25 >= 2 ? num(a*365.25, a*365.25 < 20 ? 1 : 0) + ' días' : a*8766 >= 1 ? num(a*8766, 1) + ' horas' : num(a*525960, 1) + ' minutos';
    X.mandos(rango(0, 5, .1, 1, v => e = v, 'Velocidad', v => num(10**v) + ' c'));
    X.paso = () => { mueve(.02 + e*e*.09); burb.material.opacity = e > .05 ? .05 + e*.025 : 0; };
    X.msg = () => [num(10**e) + ' veces la luz', dest.map(([d, l]) => `${d}: ${dura(l/10**e)}`).join('<br>')]; } },
{ id:'ventana', k:'Ventana de observación', t:'Las estrellas durante el salto', sem:'e',
  h:`<p>Así se vería desde el mirador. Activa el salto: las estrellas se estiran en rayas.</p><p>En una burbuja de verdad, según algunos cálculos, se verían más bien un resplandor adelante y oscuridad atrás. Prueba las dos vistas.</p>`,
  nota:'Las rayas vienen del cine. La vista «según la física» es una idea simplificada: nadie ha estado dentro de una burbuja.',
  arma(X){ const g = X.g, n = 420, a = azar(5), R = [], L = []; for (let i = 0; i < n; i++){ const ang = a()*TAU, r = .4 + a()*9; R.push([Math.cos(ang)*r, Math.sin(ang)*r*.6, -a()*60]); L.push(linea(g, [[0,0,0],[0,0,0]], 0xcfe0ff, .85)); }
    const PT = nube(g, n, () => [0,0,-60], .28, 0xe8f0ff, 1); const glow = resplandor(g, 0xbfd4ff, 14, 0, 0, -30, 0); for (const x of [-4.2, 0, 4.2]) caja(g, .14, 5, .14, 0x4a3f70, x, 0, 2); for (const y of [-2.4, 2.4]) caja(g, 8.6, .16, .16, 0x4a3f70, 0, y, 2); persona(g, -1.2, -3.6, 4, 2, 0x66c2ff); persona(g, .3, -3.6, 4, 1.4, 0xffc36b);
    let salto = false, cine = true, v = 0; X.mira(8, 0, [0,0,0], 0); X.controles.minAzimuthAngle = -.5; X.controles.maxAzimuthAngle = .5;
    X.mandos(fila(boton('¡Saltar!', b => { salto = !salto; b.textContent = salto ? 'Salir del salto' : '¡Saltar!'; })), chips([[true, 'Como en el cine'], [false, 'Según la física']], true, k => cine = k));
    X.paso = dt => { v += ((salto ? 1 : 0) - v)*Math.min(1, dt*1.4); glow.material.opacity = cine ? 0 : v*.9; for (let i = 0; i < n; i++){ const p = R[i]; p[2] += dt*(.3 + v*38); if (p[2] > 1) p[2] -= 60; const k = cine ? 1 : 1 - v*.75, l = cine ? .06 + v*5 : .06; PT.p.set([p[0]*k, p[1]*k, p[2]], i*3); const q = L[i].geometry.attributes.position; q.setXYZ(0, p[0]*k, p[1]*k, p[2]); q.setXYZ(1, p[0]*k, p[1]*k, p[2] - l); q.needsUpdate = true; L[i].visible = cine || v < .5 || p[2] < -25; } PT.sube(); };
    X.msg = () => salto ? ['En el salto', cine ? 'Rayas de luz.' : 'Un brillo al frente y casi nada alrededor.'] : null; } },
{ id:'flota', k:'La flota', t:'Cuatro naves, cuatro trabajos', sem:'e',
  h:`<p>Toca un botón para acercarte a cada una.</p>${kv({ 'Exploradora':'rápida y pequeña', 'Carguero':'lleva fábricas enteras', 'Hospital':'con gravedad por giro', 'Rescate':'brazos para atrapar naves' })}`,
  nota:'Diseños inventados. Lo real: cada trabajo pide una nave distinta, como los barcos de hoy.',
  arma(X){ const g = X.g, P = [[-4.5, 2.2, 0], [4.5, 2.2, 0], [-4.5, -2.2, 0], [4.5, -2.2, 0]], N = ['Exploradora', 'Carguero', 'Hospital', 'Rescate'];
    const e = condor(grupo(g, ...P[0]), { largo:.7, anillos:2, color:0x8fd0a8 }); const c = grupo(g, ...P[1]); caja(c, 3.6, .2, .2, OSC); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) caja(c, .55, .55, .55, [0xb06a4a, 0x5a7ab0, 0x8a8a5a][i % 3], -1.3 + i*.65, s*.4, 0); condor(c, { largo:.3, anillos:1, alas:false }).position.x = 2.3;
    const h = grupo(g, ...P[2]); const eje = cil(h, .3, .3, 3, 0xf2f2f2); eje.rotation.z = Math.PI/2; const rueda = grupo(h); toro(rueda, 1.3, .24, 0xf2f2f2).rotation.y = Math.PI/2; for (let k = 0; k < 3; k++) cil(rueda, .06, .06, 2.6, 0xdddddd).rotation.x = k*TAU/6; caja(h, .5, .14, .02, luz(0xff4a5a), 1.2, 0, .31); caja(h, .14, .5, .02, luz(0xff4a5a), 1.2, 0, .31);
    const r = grupo(g, ...P[3]); caja(r, 1.8, .8, .9, 0xffa040); bola(r, .4, vidrio(0x8fd8ff, .5), 1, .1, 0); const brazos = [-1, 1].map(s => { const b = grupo(r, .9, s*.35, 0); caja(b, 1.4, .09, .09, 0xcccccc, .7, 0, 0); caja(b, .09, .45, .09, 0xcccccc, 1.4, -s*.18, 0); return b; });
    N.forEach((n, i) => X.etq(n, '', [P[i][0], P[i][1] + 1.7, 0])); X.mira(innerWidth < innerHeight ? 26 : 19, .1, [0,0,0], .2);
    X.mandos(fila(...N.map((n, i) => boton(n, () => X.mira(6.5, .25, P[i], .5))), boton('Todas', () => X.mira(19, .1, [0,0,0], .2))));
    X.paso = (dt, t) => { rueda.rotation.x += dt*.8; brazos.forEach((b, i) => b.rotation.z = (i ? -1 : 1)*(.2 + .35*Math.sin(t))); e.position.y = Math.sin(t)*.1; }; } },
{ id:'hangar', k:'Hangar', t:'Las naves pequeñas', sem:'p',
  h:`<p>La Cóndor no aterriza: es demasiado grande. Para bajar a un mundo se usan los <b>colibríes</b>, naves pequeñas que salen del hangar.</p><p>Lanza una y luego llámala de vuelta.</p>`,
  nota:'Portar naves pequeñas es cosa de hoy: la Estación Espacial recibe cápsulas y los portaaviones lanzan aviones.',
  arma(X){ const g = X.g; caja(g, 8, .25, 5, 0x3a3560, -2, -1.6, 0); caja(g, 8, 3.4, .25, 0x2e2950, -2, .1, -2.5); for (let i = 0; i < 6; i++) caja(g, .15, .3, 5, 0x5a4f88, -5.6 + i*1.4, 1.75, 0); for (let i = 0; i < 9; i++) caja(g, .5, .02, .12, luz(0xffd66b), -5 + i*.8, -1.46, 1.6);
    const col = z => { const n = grupo(g, -3.5, -1, z); const c = cono(n, .32, 1.1, 0xe8ecf4, .2, 0, 0, 12); c.rotation.z = -Math.PI/2; caja(n, .45, .05, 1, 0xff8a5a, -.15, -.05, 0); bola(n, .13, vidrio(0x8fd8ff, .7), .15, .18, 0); n.luz = resplandor(n, AZUL, .7, -.45, 0, 0, 0); return n; };
    const N = [-1.4, 0, 1.4].map(col), e = N.map(() => ({ u:0, ida:false })); persona(g, -1, -1.47, 1.9, 1.3, 0xffc36b); X.mira(12, .35, [0,-.3,0], .45);
    X.mandos(fila(boton('Lanzar', () => { const k = e.find(x => !x.ida); if (k) k.ida = true; }), boton('Regresar', () => e.forEach(x => x.ida = false))));
    X.paso = dt => N.forEach((n, i) => { const k = e[i]; k.u = Math.min(1, Math.max(0, k.u + (k.ida ? dt*.35 : -dt*.35))); const u = k.u, z0 = -1.4 + i*1.4; n.position.set(-3.5 + 13*u*u, -1 + Math.min(u*3, .5) + (u > .5 ? (u - .5)*(u - .5)*6 : 0), z0 + (u > .5 ? (u - .5)*(i - 1)*7 : 0)); n.luz.material.opacity = u > .01 ? .9 : 0; });
    X.msg = () => ['Fuera del hangar: ' + e.filter(x => x.ida).length + ' de 3', 'Colibrí 1, 2 y 3 están listos.']; } },
{ id:'vida', k:'Vivir a bordo', t:'Camarotes, huerto y gravedad', sem:'p',
  h:`<p>Sin gravedad los músculos y los huesos se debilitan. La solución posible es <b>girar</b>: el piso de la rueda te empuja y sientes peso.</p><p>Mueve el giro y mira qué pasa con la pelota.</p>${kv({ 'Radio de la rueda':'56 m', 'Para pesar como en la Tierra':'4 vueltas por minuto' })}`,
  nota:'Real: la gravedad por giro funciona según la física de siempre; todavía no se ha construido una rueda así para personas.',
  arma(X){ const g = X.g, R = 4, rueda = grupo(g); toro(rueda, R + .25, .14, 0x8a93b8); for (const z of [-.8, .8]) toro(rueda, R + .2, .05, 0x5a4f88, 0, 0, z); cil(rueda, R + .2, R + .2, 1.6, mat(0x3a3560, { side:THREE.DoubleSide }), 0, 0, 0, 64, true).rotation.x = Math.PI/2; for (let k = 0; k < 4; k++){ const c = cil(rueda, .08, .08, R*2, 0x8a93b8, 0, 0, -.8, 8); c.rotation.z = k*Math.PI/4; }
    const en = (ang, fn) => { const h = grupo(rueda, Math.cos(ang)*(R + .15), Math.sin(ang)*(R + .15), 0); h.rotation.z = ang + Math.PI/2; fn(h); return h; };
    for (let i = 0; i < 6; i++) en(.3 + i*.17, h => { caja(h, .5, .14, 1, 0x6a4a30, 0, .07, 0); for (let k = 0; k < 4; k++) bola(h, .13, 0x4fbf6a, (k % 2 - .5)*.2, .26, -.35 + k*.23, 8); });
    for (let i = 0; i < 4; i++) en(2.5 + i*.27, h => { caja(h, .7, .2, .5, 0x4a5aa0, 0, .1, 0); caja(h, .2, .1, .5, 0xffffff, -.25, .25, 0); });
    const gente = [4.4, 4.9, 5.4].map((a, i) => en(a, h => persona(h, 0, 0, 0, 1.1, [0xff7a7a, 0x66c2ff, 0xffc36b][i])));
    const pelota = bola(g, .16, 0xffd66b, 0, -R + .3, .3); let rpm = 4, vy = 0, alt = 2; X.mira(15, .05, [0,0,0], .25); X.etq('Huerto', '', () => V(Math.cos(.75 + rueda.rotation.z)*(R - .8), Math.sin(.75 + rueda.rotation.z)*(R - .8), 0)); X.etq('Camarotes', '', () => V(Math.cos(2.9 + rueda.rotation.z)*(R - .8), Math.sin(2.9 + rueda.rotation.z)*(R - .8), 0));
    X.mandos(rango(0, 6, .5, 4, v => rpm = v, 'Giro', v => num(v, 1) + ' rpm'), fila(boton('Soltar la pelota', () => { alt = 2; vy = 0; })));
    X.paso = dt => { rueda.rotation.z += dt*rpm*TAU/60; const gr = 9.8*(rpm/4)**2; vy -= gr*dt*.25; alt += vy*dt; if (alt < 0){ alt = 0; vy = -vy*.6; } if (!gr) alt = Math.min(3, alt + dt*.2); pelota.position.y = -R + .3 + alt; };
    X.msg = () => ['Sientes ' + num((rpm/4)**2, 2) + ' veces tu peso', rpm ? 'Es como estar en ' + ((rpm/4)**2 < .25 ? 'la Luna.' : (rpm/4)**2 < .6 ? 'Marte.' : (rpm/4)**2 < 1.2 ? 'casa.' : 'un planeta más grande.') : 'Flotas.']; } },
{ id:'averias', k:'Averías', t:'Repara la nave en pleno vuelo', sem:'p',
  h:`<p>Algo falló. Cada luz roja es una avería. Toca el botón de la pieza correcta antes de que la nave pierda toda la energía.</p>`,
  nota:'Las reparaciones en el espacio son reales: las hicieron en el Skylab, el Hubble y la Estación Espacial.',
  arma(X){ const n = condor(X.g), mueve = viento(X.g, 250), P = { 'Anillo':[1.05, 1.5, 0], 'Barquilla':[-.5, -.15, 1.35], 'Motor':[-2.1, 0, 0], 'Puente':[1.35, .72, 0] }, L = {}; for (const k in P){ L[k] = resplandor(X.g, 0xff3535, 1.1, ...P[k], 0); X.etq(k, '', [P[k][0], P[k][1] + .35, P[k][2]]); }
    let mala = null, en = 100, ok = 0, fin = false, t0 = 1.5; const a = azar(Date.now() % 99999 + 1); X.mira(9, .4, [0,0,0], .7);
    const tocar = k => { if (fin) return; if (k === mala){ ok++; mala = null; t0 = 1.2; en = Math.min(100, en + 12); if (ok >= 8) fin = true; } else en -= 10; };
    X.mandos(fila(...Object.keys(P).map(k => boton(k, () => tocar(k)))), fila(boton('Empezar de nuevo', () => { mala = null; en = 100; ok = 0; fin = false; t0 = 1; })));
    X.paso = (dt, t) => { mueve(.12); if (!fin){ if (!mala){ t0 -= dt; if (t0 < 0) mala = Object.keys(P)[Math.floor(a()*4)]; } else en -= dt*(5 + ok); if (en <= 0){ en = 0; fin = true; } } for (const k in L) L[k].material.opacity = k === mala ? .55 + .45*Math.sin(t*9) : 0; n.rotation.x = mala ? Math.sin(t*14)*.015 : 0; };
    X.msg = () => fin ? (en > 0 ? ['¡Nave salvada!', '8 averías reparadas.'] : ['Sin energía', `Reparaste ${ok}. Toca «Empezar de nuevo».`]) : [`Energía ${num(en)} % · ${ok} de 8`, mala ? 'Falla en: ' + mala : 'Todo en orden… por ahora.']; } }
]);
