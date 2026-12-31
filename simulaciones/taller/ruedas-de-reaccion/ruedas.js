// Ruedas de reacción: cómo gira una nave sin gastar combustible, y cómo el telescopio Kepler siguió con dos ruedas rotas (K2). 1 unidad = 10 cm en la pestaña 1; 1 m en las otras.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, cil, caja, M, mt, chips, alElegir, barraD, panel, chico } from '../../comun/sondas.js';
import { pieza, taller, mesa } from '../taller.js';
const PI = Math.PI, F = [['NASA · Ruedas de reacción (Guidance, Navigation and Control)', 'https://www.nasa.gov/sites/default/files/atoms/files/gnc_wheelhouse.pdf'], ['JPL · K2: la segunda vida de Kepler', 'https://science.jpl.nasa.gov/projects/k2'], ['NASA NTRS · Cómo se operó K2 (Sobeck, 2018)', 'https://ntrs.nasa.gov/citations/20180007379']];
const al = mt(0xb9bec6, .35, .8), os = mt(0x2b2e35, .55, .4), cobre = mt(0xb87333, .35, .9), ver = mt(0x23623f, .6, .1), vid = mt(0xcfe8ff, .05, 0, { transparent:true, opacity:.18, depthWrite:false });

/* ---------- 1 · ármala: una rueda de reacción típica, de unos 30 cm ---------- */
const rueda = (g, y = 0) => { const r = new THREE.Group(); r.position.y = y; g.add(r); cil(1.35, 1.35, .32, al, r, 0, 0, 0, 64); cil(1.05, 1.05, .34, os, r, 0, 0, 0, 64); cil(.3, .3, .4, al, r, 0, 0, 0, 32); for (let i = 0; i < 6; i++){ const a = i*PI/3; caja(.75, .1, .14, al, r, Math.cos(a)*.65, 0, Math.sin(a)*.65).rotation.y = -a; } return r; };
const PZ = () => [
  pieza('base', 'Base', 'Se atornilla al cuerpo de la nave. Todo el empujón de la rueda pasa por aquí.', [0, -1.2, 0], g => { cil(1.7, 1.8, .2, al, g, 0, .1, 0, 64); for (let i = 0; i < 6; i++){ const a = i*PI/3; cil(.08, .08, .26, os, g, Math.cos(a)*1.6, .12, Math.sin(a)*1.6, 12); } }, 'El plato de abajo, con tornillos.'),
  pieza('eje', 'Eje y rodamientos', 'Bolitas de acero que dejan girar la rueda casi sin roce. Si el roce crece, la rueda se traba: eso le pasó al Kepler.', [0, 2.4, -1.8], g => { cil(.12, .12, 1.4, mt(0xd6d9de, .2, .95), g, 0, .9, 0, 20); for (const y of [.45, 1.35]){ mesh(new THREE.TorusGeometry(.22, .06, 10, 28).rotateX(PI/2), M.plata, g, 0, y, 0); } }, 'El palito del centro con dos anillos.'),
  pieza('motor', 'Motor', 'Un motor eléctrico sin escobillas. Acelera o frena la rueda cuando la computadora se lo pide.', [-2.6, .8, 0], g => { cil(.7, .7, .3, os, g, 0, .4, 0, 40); for (let i = 0; i < 12; i++){ const a = i*PI/6; caja(.16, .26, .16, cobre, g, Math.cos(a)*.52, .42, Math.sin(a)*.52); } }, 'La rueda de bobinas de cobre.'),
  pieza('volante', 'Volante', 'La rueda pesada. Casi todo el peso está en el borde: así guarda más giro con menos kilos.', [0, 3.6, 0], g => rueda(g, .95), 'La rueda grande de metal.'),
  pieza('carcasa', 'Carcasa', 'Una caja cerrada. Adentro casi no hay aire, para que la rueda no pierda giro.', [2.8, 1.6, 0], g => { cil(1.55, 1.55, 1.3, vid, g, 0, .95, 0, 64); cil(1.6, 1.6, .08, al, g, 0, 1.6, 0, 64); }, 'La tapa transparente que lo cubre todo.'),
  pieza('placa', 'Electrónica', 'Cuenta las vueltas y manda la corriente al motor. Muchas veces por segundo.', [0, .6, 2.6], g => { caja(1.1, .06, .7, ver, g, 1.2, .28, 1.3); for (let i = 0; i < 6; i++) caja(.14, .08, .14, os, g, .82 + (i % 3)*.32, .34, 1.15 + Math.floor(i/3)*.3); }, 'La placa verde con chips.') ];
const S1 = escena({ sol:[.5, .9, .7], luz:3, cielo:1, astros:0, fondo:0x0a0e16, sombra:8 }); mesa(S1, 0, 14);
const t1 = taller({ S:S1, k:'Ármala', piezas:PZ(), v:{ p:[4.2, 4.6, 6.4], t:[0, .9, 0], near:.05, far:200, min:1.5, max:40, k:1.35 }, ve:{ p:[6, 6.5, 10], t:[0, 1.6, 0], near:.05, far:200, min:1.5, max:40, k:1.45 },
  html:`<h3>Una rueda para girar</h3><p>En el espacio no hay nada de qué agarrarse. Si una nave quiere mirar hacia otro lado, ¿cómo da la vuelta sin gastar combustible?</p><p>Con una <b>rueda de reacción</b>: si la rueda gira hacia un lado, la nave gira hacia el otro. Es la misma razón por la que, sentado en una silla que gira, das vueltas al revés cuando mueves los brazos.</p><p>Con <b>tres ruedas</b>, una por cada eje, la nave puede apuntar a donde quiera. Muchas llevan <b>cuatro</b>: la cuarta es de repuesto.</p>${nota('cómo funciona y para qué sirve cada pieza. El tamaño, la forma y el número de rayos son de una rueda típica, no de una en particular.')}${mas(['../../telescopios/', 'Los telescopios espaciales'], ['../motor-ionico/', 'El motor de iones'])}${fuentes(F)}` });

/* ---------- 2 · gira la nave: el giro que gana la rueda lo pierde la nave (conservación del momento angular) ---------- */
// Supuestos de juego, dichos en la ficha: rueda de 5 kg y 15 cm de radio con casi todo el peso en el borde; nave de 1000 kg, como un cubo de 2 m.
const IW = 5*.15*.15*.9, IN = 1000*2*2/6;
const S2 = escena({ sol:[.6, .5, .8], luz:3.2, cielo:.2, astros:3000 }), nave = new THREE.Group(); S2.add(nave);
caja(2, 2, 2, M.oro, nave, 0, 0, 0); for (const s of [-1, 1]){ const p = panel(3, 1.4, nave, s*2.6, 0, 0); p.rotation.y = PI/2; caja(.6, .06, .06, M.plata, nave, s*1.3, 0, 0); }
cil(.35, .55, .5, M.plato, nave, 0, 1.25, 0, 28);
const ven = new THREE.Group(); ven.position.set(0, -1.01, 0); nave.add(ven); cil(.62, .62, .02, mt(0x0a0e16, .9), ven, 0, 0, 0, 48);   // ventana para ver la rueda
const rw = new THREE.Group(); rw.position.set(0, -.75, 0); nave.add(rw); rw.scale.setScalar(.33); rueda(rw, 0);
let rpm = 0, rpmQ = 0, angN = 0;
const t2 = { S:S2, k:'Gira la nave', v:{ p:[5.5, -5.5, 10.5], t:[0, -.3, 0], near:.05, far:3000, min:3, max:60, k:1.5 },
  html:`<h3>El giro no se pierde: se pasa</h3><p>Mueve la barra para acelerar la rueda. La nave empieza a girar <b>al revés</b>, sola, sin cohetes.</p><p>La nave pesa mucho más que la rueda, así que gira mucho más despacio. Para dar media vuelta, la rueda tiene que girar miles de veces por minuto.</p><p>Cuando la rueda frena, la nave también se detiene. Por eso las ruedas sirven para <b>apuntar</b>, no para viajar.</p>${kv({ 'Rueda (supuesta)':'5 kg, 15 cm de radio', 'Nave (supuesta)':'1000 kg, como un cubo de 2 m', 'Regla':'giro de la rueda + giro de la nave = 0' })}${nota('la regla: la conservación del momento angular. La rueda y la nave son inventadas pero de tamaños parecidos a los reales; con ellas el cálculo es exacto.')}${fuentes(F)}`,
  mandos:barraD('rp', 'Rueda: 0 rpm', -6000, 6000, 50, 0) + `<div class="rowx" style="margin-top:6px"><button class="chip" id="r0">Frenar la rueda</button><button class="chip" id="rm">Media vuelta en un minuto</button></div>`,
  liga(){ const q = () => { $('rpt').textContent = `Rueda: ${num(rpmQ)} vueltas por minuto`; }; $('rp').oninput = () => { rpmQ = +$('rp').value; q(); }; $('r0').onclick = () => { rpmQ = 0; $('rp').value = 0; q(); }; $('rm').onclick = () => { media = { t:0 }; }; q(); },
  entra(){ rpm = rpmQ = 0; angN = 0; media = null; },
  paso(dt, s, a){
    if (media){ media.t += dt; const T = 60, w = PI/T, need = -w*IN/IW*60/(2*PI); rpmQ = media.t < T ? need : 0; if (media.t >= T + 3) media = null; $('rp').value = rpmQ; $('rpt').textContent = `Rueda: ${num(rpmQ)} vueltas por minuto`; }
    rpm += (rpmQ - rpm)*Math.min(1, dt*2.5);
    const wR = rpm*2*PI/60, wN = -IW*wR/IN;   // conservación: IW·wR + IN·wN = 0
    rw.rotation.y += wR*dt*.02;                // la rueda se dibuja mucho más lenta de lo real para que se vea girar
    angN += wN*dt; nave.rotation.y = angN;
    a.msg(media && media.t < 60 ? `Media vuelta en un minuto: faltan ${num(60 - media.t)} s` : Math.abs(rpm) < 20 ? 'Rueda quieta, nave quieta' : `La nave gira ${num(Math.abs(wN)*180/PI, 2)}° por segundo`, Math.abs(rpm) < 20 ? 'Mueve la barra o toca «Media vuelta en un minuto».' : `Al revés que la rueda. En un minuto daría ${num(Math.abs(wN)*180/PI*60, 0)}°.`); },
  etq:[['Rueda', '', V(0, -1.4, 0), null, 0]] };
let media = null;

/* ---------- 3 · Kepler: cuatro ruedas, dos se rompen, y la luz del Sol hace de tercera ---------- */
const S3 = escena({ sol:[1, .1, 0], luz:3.4, cielo:.15, astros:4000 }), kep = new THREE.Group(); S3.add(kep);
cil(.75, .75, 3.2, mt(0x1c1f26, .5, .4), kep, 0, 0, 0, 40); cil(.78, .78, .1, M.plata, kep, 0, 1.6, 0, 40); caja(1.7, .7, 1.7, M.gris, kep, 0, -1.9, 0);
const sombrilla = new THREE.Group(); kep.add(sombrilla); { const p = panel(1.6, 3.6, sombrilla, 1.05, -.3, 0); p.rotation.y = PI/2; }  // paneles del lado del Sol: también hacen de sombrilla
const ruedasK = []; for (let i = 0; i < 4; i++){ const g = new THREE.Group(); g.position.set(-.55 + (i % 2)*1.1, -1.9, i < 2 ? .9 : -.9); kep.add(g); cil(.22, .22, .1, M.plata, g, 0, 0, 0, 24); const luz = mesh(new THREE.SphereGeometry(.07, 12, 8), new THREE.MeshBasicMaterial({ color:0x7ee2a8 }), g, 0, .1, 0); ruedasK.push({ g, luz, mala:false }); }
const rayos = []; for (let i = 0; i < 26; i++){ const m = mesh(new THREE.CylinderGeometry(.008, .008, 6, 4).rotateZ(PI/2), new THREE.MeshBasicMaterial({ color:0xffe7a0, transparent:true, opacity:.45 }), S3, 0, 0, 0); m.position.set(5, -2.6 + i*.2, (i % 5 - 2)*.25); rayos.push(m); }
const chorro = mesh(new THREE.ConeGeometry(.08, .5, 10).rotateZ(-PI/2), new THREE.MeshBasicMaterial({ color:0xbfe0ff, transparent:true, opacity:.8 }), kep, -.95, -2.1, 0); chorro.visible = false;
let etapa = 'cuatro', desv = 0, deriva = 0, tFuego = 0;
const ETAPAS = { cuatro:['2009: cuatro ruedas', 'Kepler mira siempre el mismo pedazo de cielo, sin moverse ni un pelito. Le bastan tres ruedas; la cuarta es de repuesto.'],
  una:['Se traba la primera', 'Cerca del final de su misión principal, el roce de una rueda creció tanto que dejó de girar. Quedan tres: alcanzan.'],
  dos:['Mayo de 2013: se traba la segunda', 'Con dos ruedas solo controla dos ejes. Sobre el tercero, la luz del Sol lo empuja y lo hace girar. No puede quedarse quieto.'],
  k2:['K2: la luz del Sol como tercera rueda', 'Si apunta justo en el plano de su órbita, la luz empuja igual a los dos lados y se queda en equilibrio, como un lápiz parado sobre el dedo.'] };
const t3 = { S:S3, k:'Kepler y la luz', v:{ p:[6.5, 2.6, 8], t:[1.2, -.4, 0], near:.05, far:3000, min:4, max:60, k:1.5 },
  html:`<h3>Dos ruedas rotas y una idea</h3><p>El telescopio <b>Kepler</b> buscaba planetas mirando estrellas sin moverse. Para eso necesitaba tres ruedas buenas.</p><p>Se le trabó una, después otra (<b>mayo de 2013</b>). Parecía el final.</p><p>Los ingenieros usaron la <b>luz del Sol</b>: la luz empuja un poquito. Si el telescopio apunta justo en el plano de su órbita, la luz empuja igual de los dos lados y se queda en equilibrio. Así nació <b>K2</b>.</p><p>Cada campaña duraba hasta unos <b>85 días</b>, corrigiendo con cohetitos cada 12 horas.</p><p>Toca las etapas y, en K2, mueve la barra: si apunta fuera del plano, la luz lo hace girar más rápido.</p>${kv({ 'Lanzado':'marzo de 2009', 'Segunda rueda rota':'mayo de 2013', 'K2, sin moverse':'hasta unos 85 días', 'Corrección con cohetes':'cada 12 horas' })}${nota('las etapas, las fechas, los 85 días y las 12 horas. Lo rápido que gira al apuntar fuera del plano es ilustrativo, para ver la idea. El telescopio está dibujado de forma simple.')}${mas(['../../telescopios/', 'Telescopios espaciales'])}${fuentes(F)}`,
  mandos:chips('ke', [['cuatro', '2009'], ['una', 'Una rota'], ['dos', 'Dos rotas'], ['k2', 'K2']], 'cuatro') + barraD('kd', 'Fuera del plano: 0°', -10, 10, .5, 0),
  liga(){ alElegir('ke', k => { etapa = k; deriva = 0; kep.rotation.set(0, 0, 0); }); $('kd').oninput = () => { desv = +$('kd').value; $('kdt').textContent = `Fuera del plano: ${num(desv, 1)}°`; }; },
  entra(){ etapa = 'cuatro'; desv = 0; deriva = 0; },
  paso(dt, s, a){
    const rotas = { cuatro:0, una:1, dos:2, k2:2 }[etapa]; ruedasK.forEach((r, i) => { r.luz.material.color.set(i < rotas ? 0xff5a4a : 0x7ee2a8); r.g.rotation.y += i < rotas ? 0 : dt*6; });
    if (etapa === 'dos') deriva += dt*.25; else if (etapa === 'k2'){ deriva += Math.sin(desv*PI/180)*dt*1.4; tFuego += dt; if (Math.abs(deriva) > .12 || tFuego > 6){ chorro.visible = true; deriva *= .2; tFuego = 0; setTimeout(() => chorro.visible = false, 300); } } else deriva *= Math.pow(.2, dt);
    kep.rotation.x = deriva;
    for (const [i, r] of rayos.entries()) r.position.x = 5 - ((s*3 + i*.37) % 3);
    const [t, x] = ETAPAS[etapa]; a.msg(t, x); },
  etq:[['Ruedas', '', () => kep.localToWorld(V(0, -2.4, 1.2)), null, 0], ['Luz del Sol', '', V(4.6, 2.6, 0), null, 0]] };

pagina({ arma:t1, gira:t2, kepler:t3 }, 'arma');
