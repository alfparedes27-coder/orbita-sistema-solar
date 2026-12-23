// Los cuatro aparatos y las cinco caminatas reales. Metros, segundos y grados, en los ejes de vuelo.js.
export const UNIDADES = {
  hhmu: { id:'hhmu', modelo:'pistola', t:'Pistola de gas', corto:'HHMU', sub:'EE. UU. · Gemini 4 · 1965', pistola:true, acel:.089, empuje:8.9, segundos:20, dv:1.8, masa:100, inercia:14, brazo:.5, desvio:26, misiones:['white'],
    ficha:'Se sostiene con la mano. 20 segundos de oxígeno a presión.' },
  mmu: { id:'mmu', modelo:'mmu', t:'MMU', corto:'MMU', sub:'EE. UU. · transbordador · 1984', acel:.09, giro:10, giroMax:12, dv:33, gastoGiro:.26, masa:330, inercia:60, misiones:['mccandless'],
    ficha:'24 toberas de nitrógeno. Voló sin cable.' },
  spk: { id:'spk', modelo:'spk', t:'21KS', corto:'21KS (SPK)', sub:'URSS · estación Mir · 1990', acel:.05, giro:2.8, giroMax:10, forzado:{ acel:2, giro:8, giroMax:18 }, dv:30, gastoGiro:.3, masa:400, inercia:70, misiones:['serebrov', 'viktorenko'],
    ficha:'32 toberas de aire comprimido. Siempre con cable.' },
  safer: { id:'safer', modelo:'safer', t:'SAFER', corto:'SAFER', sub:'EE. UU. · desde 1994 hasta hoy', acel:.06, giro:6, giroMax:12, dv:3, gastoGiro:.12, masa:250, inercia:40, misiones:['safer'],
    ficha:'El salvavidas: solo para emergencias.' },
};

export const MISIONES = {
  // ---------- Gemini 4 ----------
  white: { id:'white', u:'hhmu', nave:'gemini', t:'La caminata de Ed White', sub:'3 de junio de 1965 · la primera vez que alguien se movió con gas', quien:'Ed White', hora:'1965-06-03T19:46:00Z', lat:21, lon:-160, inc:32.5, alt:215,
    ref:[3.2, 1, .55], refT:'de la escotilla', p0:[3.2, 2.05, 1.18], f0:[.55, .4, .73], u0:[0, 1, 0], cable:{ p:[3.1, .9, .45], max:7.6, min:1e9, suave:0, k:45, c:40, largo:8.4 }, cam:[3.9, 1.35, -.35],
    pasos:[
      { t:'Sal de la cápsula', vista:[1.75, .32], x:'La pistola te lleva hacia donde la apuntas. Mantén TIRAR unos 4 segundos y suelta: seguirás flotando.', g:'sale', ok:c => c.d > 2.6 },
      { t:'Ahora frena', x:'Aquí nada frena solo. Con EMPUJAR el gas sale hacia adelante y te detiene.', g:'frena', ok:c => c.v.v.length() < .13 },
      { t:'Gira y mira la cápsula', x:'Apunta la pistola a un lado y tira un momento: como la fuerza no pasa por tu centro, giras. Para detener el giro, apunta al lado contrario y tira otra vez.', g:'gira', mira:[3, 0, 0], ok:c => c.ang < 28 && c.w < 6 },
      { t:'Gasta lo que queda', x:'A White le alcanzó para unos 20 segundos de chorro. Mantén EMPUJAR hasta que se acabe: te vas de espaldas hasta que el cordón se tensa.', g:'gasta', ok:c => c.v.gas <= 0 },
      { t:'Vuelve por la línea', x:'Sin gas, queda el cordón dorado de 7,6 metros, que además te da el oxígeno. Mantén JALAR LA LÍNEA y llega despacio.', g:'jala', ok:c => c.d < 1.75, fin:1 },
    ],
    filas:c => [['Gas de la pistola', c.usado >= .99 ? 'se acabó' : num(c.usado*20, 0) + ' s usados', 'se acabó en unos 20 s'], ['Lo más lejos', num(c.max, 1) + ' m', 'cordón de 7,6 m'], ['Tiempo afuera', min(c.t), 'unos 20 min']],
    cierre:'White no quería volver: pasó unos 20 minutos afuera y le costó mucho cerrar la escotilla.', cielo:.75 },
  // ---------- STS‑41‑B ----------
  mccandless: { id:'mccandless', u:'mmu', nave:'41b', t:'El primer vuelo sin cable', sub:'7 de febrero de 1984 · Bruce McCandless, desde el Challenger', quien:'Bruce McCandless', hora:'1984-02-07T13:30:00Z', lat:20, lon:-14, inc:28.5, alt:285,
    ref:[0, 0, 0], refT:'del Challenger', p0:[-.41, -4.2, 1.35], f0:[0, 1, 0], u0:[1, 0, 0], cam:[2.6, -5.0, 0],
    pasos:[
      { t:'Despega de la bodega', vista:[2.55, .3], x:'La mochila está guardada en la pared. Mantén ▲ de la izquierda unos 3 segundos, suelta y sube despacio.', p:[4.2, -4, 1.35], rp:1.3, vp:.3, vmax:.35 },
      { t:'Mira la nave', x:'La mano derecha gira. Mantén ▼ hasta ver el transbordador de frente. Al soltar, la mochila te deja quieto sola.', p:[4.2, -4, 1.35], rp:9, vp:.5, vmax:.3, mira:[0, 2, 0], ang:14, quieto:1 },
      { t:'Aléjate de espaldas: 45 metros', x:'Mantén ATRÁS unos 6 segundos y déjate ir. Con ×1, arriba, aceleras el tiempo. Frena con AVANZAR al llegar.', p:[42.5, -14.5, 0], rp:5, vp:.2, vmax:.6, mira:[0, 0, 0], ang:30 },
      { t:'Regresa', x:'Así lo hizo McCandless: primero 45 metros y de vuelta, para probar. Detente a unos 10 metros.', p:[10, -2.5, 0], rp:3, vp:.2, vmax:.6, mira:[0, 0, 0], ang:30 },
      { t:'Ahora sí: 98 metros', x:'Ninguna persona había estado tan lejos de su nave, sin nada que la sujetara. Aléjate otra vez y para.', p:[93.3, -30, 0], rp:6, vp:.2, vmax:.8, mira:[0, 0, 0], ang:30 },
      { t:'Solo, en órbita', x:'Tú y el transbordador van a unos 28 000 km/h, lado a lado. Por eso parece que nadie se mueve. Prueba la cámara «Nave»: de allí salió la foto famosa.', p:[93.3, -30, 0], rp:30, vp:9, vmax:.5, mira:[0, 0, 0], seguir:'Volver' },
      { t:'Vuelve a la bodega', x:'Acércate hasta quedar unos 4 metros por encima de la pared donde se guarda la mochila.', p:[4.2, -3.6, 1.35], rp:1.4, vp:.2, vmax:.8, mira:[-1, -3.6, 1.35] },
      { t:'Ponte de espaldas a la pared', vista:[1.2, .3], x:'Gira hasta mirar hacia la cola del transbordador, con los pies hacia el fondo de la bodega.', p:[4.2, -3.6, 1.35], rp:4, vp:.25, vmax:.25, exacto:1, ang:9, quieto:1 },
      { t:'Estaciona la mochila', vista:[2.4, .35], x:'Baja despacio hasta el marco, a menos de 15 cm por segundo.', p:[-.41, -4.2, 1.35], via:[.9, -4.05, 1.35], rp:.45, vp:.16, vmax:.2, exacto:1, ang:14, fin:1 },
    ],
    filas:c => [['Lo más lejos', num(c.max, 0) + ' m', '98 m'], ['Cable', 'ninguno', 'ninguno'], ['Gas usado', num(c.usado*100, 0) + ' %', 'sin dato'], ['Al estacionar', num(c.vf*100, 0) + ' cm/s', 'despacio']],
    cierre:'La MMU voló en tres misiones, todas en 1984. Después del accidente del Challenger, en 1986, no volvió a usarse.' },
  // ---------- Mir, 1 de febrero de 1990 ----------
  serebrov: { id:'serebrov', u:'spk', nave:'mir', t:'La prueba de Serebrov', sub:'1 de febrero de 1990 · Aleksandr Serebrov, desde la Mir', quien:'Aleksandr Serebrov', hora:'1990-02-01T08:30:00Z', lat:38, lon:18, inc:51.6, alt:390,
    ref:[9.1, 14.9, 0], refT:'del muelle', p0:[9.1, 14.9, 0], f0:[0, -1, 0], u0:[1, 0, 0], cable:{ p:[8, 15.7, 1.05], max:60, min:1.2, suave:.4, k:150, c:260 }, cam:[6.1, 15.5, -1.2],
    pasos:[
      { t:'Sal 5 metros, de espaldas', x:'El muelle está frente a ti. Mantén ATRÁS unos 4 segundos, suelta y luego frena con AVANZAR. El cable se desenrolla solo.', p:[9.1, 20, 0], rp:1.5, vp:.12, vmax:.25, mira:[9.1, 13.7, 0], ang:25 },
      { t:'Vuelve al muelle', x:'Serebrov hizo esto tres veces para tomarle el pulso al aparato. Llega despacio, a menos de 15 cm por segundo.', p:[9.1, 15.4, 0], rp:.75, vp:.16, vmax:.22, mira:[9.1, 13.7, 0], ang:14 },
      { t:'Hasta los 33 metros', x:'Ahora lejos. Se esperaba que llegara a unos 25 metros, pero el torno frenaba menos de lo previsto y pasó de 30.', p:[9.1, 48, 0], rp:4, vp:.15, vmax:.6, mira:[9.1, 13.7, 0], ang:25 },
      { t:'Regresa', x:'Avanza hacia el muelle. El torno va recogiendo el cable para que no se enrede.', p:[9.1, 22.5, 0], rp:2.6, vp:.4, vmax:.5, mira:[9.1, 13.7, 0], ang:25 },
      { t:'¡El cable te volteó!', x:'A Serebrov le pasó llegando al muelle: el tirón lo echó hacia atrás y quedó meciéndose como un péndulo. Suelta todo, espera a que el giro pare y vuelve a mirar el muelle.', al:'volteo', p:[9.1, 22.5, 0], rp:6, vp:.3, vmax:.2, exacto:1, ang:9, quieto:1 },
      { t:'Atraca', x:'Derecho, de frente y a menos de 15 cm por segundo. Los imanes hacen el resto.', p:[9.1, 14.9, 0], rp:.45, vp:.16, vmax:.3, exacto:1, ang:12, fin:1 },
    ],
    filas:c => [['Lo más lejos', num(c.max, 0) + ' m', '33 m'], ['Cable', 'hasta 60 m', 'hasta 60 m'], ['Gas usado', num(c.usado*100, 0) + ' %', 'sin dato'], ['Al atracar', num(c.vf*100, 0) + ' cm/s', 'despacio']],
    cierre:'Viktorenko lo filmaba desde la escotilla. Cuatro días después le tocó volar a él.' },
  // ---------- Mir, 5 de febrero de 1990 ----------
  viktorenko: { id:'viktorenko', u:'spk', nave:'mir', t:'El vuelo a ciegas de Viktorenko', sub:'5 de febrero de 1990 · con un detector tapándole la vista', quien:'Aleksandr Viktorenko', hora:'1990-02-05T07:00:00Z', lat:33, lon:42, inc:51.6, alt:390, detector:true,
    ref:[9.1, 14.9, 0], refT:'del muelle', p0:[9.1, 14.9, 0], f0:[0, -1, 0], u0:[1, 0, 0], cable:{ p:[8, 15.7, 1.05], max:60, min:1.2, suave:.4, k:150, c:260 }, cam:[6.1, 15.5, -1.2],
    pasos:[
      { t:'Aléjate 45 metros', x:'Llevas en el pecho el detector Spin‑6000, que mide la radiación alrededor de la Mir. Sal de espaldas y para a los 45 metros.', p:[9.1, 60, 0], rp:4, vp:.15, vmax:.65, mira:[9.1, 13.7, 0], ang:25 },
      { t:'Da una vuelta completa', x:'El jefe de diseño, Guy Severin, le pidió un giro de 360 grados. Mantén ⟳ hasta completar la vuelta y suelta.', p:[9.1, 60, 0], rp:15, vp:.5, vmax:.2, vuelta:1 },
      { t:'Mide la radiación', x:'Quédate quieto 6 segundos mientras el detector cuenta.', p:[9.1, 60, 0], rp:15, vp:.12, vmax:.1, cuenta:6, mira:[9.1, 13.7, 0] },
      { t:'Regresa', x:'El detector te tapa el muelle. Desde la escotilla, Serebrov te guía por radio.', p:[9.1, 21, 0], rp:2, vp:.2, vmax:.6, mira:[9.1, 13.7, 0], ang:20, voz:1 },
      { t:'Atraca a ciegas', x:'Haz lo que dice Serebrov. Menos de 15 cm por segundo.', p:[9.1, 14.9, 0], rp:.45, vp:.16, vmax:.25, exacto:1, ang:12, fin:1, voz:1 },
    ],
    filas:c => [['Lo más lejos', num(c.max, 0) + ' m', '45 m'], ['Recorrido total', num(c.rec, 0) + ' m', 'unos 200 m'], ['Cable', 'hasta 60 m', 'hasta 60 m'], ['Al atracar', num(c.vf*100, 0) + ' cm/s', 'despacio']],
    cierre:'Fue el último vuelo del 21KS. Quedó guardado, y en 1996 lo dejaron amarrado por fuera de Kvant‑2.' },
  // ---------- STS‑64 ----------
  safer: { id:'safer', u:'safer', nave:'64', t:'Te soltaste: usa el salvavidas', sub:'16 de septiembre de 1994 · la prueba de Mark Lee y Carl Meade', quien:'Mark Lee y Carl Meade', hora:'1994-09-16T15:30:00Z', lat:30, lon:-50, inc:57, alt:260,
    ref:[1, -4.2, 0], refT:'del pasamanos', p0:[9, 1, 1.5], f0:[.3, -.5, .8], u0:[.9, -.2, -.4], v0:[.13, .05, .04], w0:[-13, 9, 11], suelto:true, cam:[2.6, -5.0, 0],
    pasos:[
      { t:'Estás dando vueltas', x:'En la prueba real, un astronauta hacía girar al otro a propósito. Toca PARAR GIRO: el piloto automático enciende los chorros justos hasta dejarte quieto.', para:1, ok:c => c.v.frenaGiro && c.w < 1 },
      { t:'Busca la nave', x:'Gira hasta tener el transbordador de frente. La flecha verde te dice hacia dónde está.', mira:[0, -2, 0], ang:14, quieto:1, p:null },
      { t:'Vuelve con lo que tienes', x:'Solo hay gas para cambiar tu velocidad 3 metros por segundo en total. Un empujón corto y paciencia: cada freno también gasta.', p:[4.4, -3.2, 0], rp:1.4, vp:.3, vmax:.35, mira:[-30, -3, 0], ang:40 },
      { t:'Agárrate', x:'Baja hasta el pasamanos amarillo a menos de 30 cm por segundo.', p:[1, -4.2, 0], rp:.7, vp:.3, vmax:.22, fin:1 },
    ],
    filas:c => [['Gas usado', num(c.usado*100, 0) + ' %', 'alcanza para 3 m/s en total'], ['Lo más lejos', num(c.max, 0) + ' m', 'volaron cerca de la bodega'], ['Tiempo', min(c.t), 'la caminata completa duró 6 h 51 min'], ['Al llegar', num(c.vf*100, 0) + ' cm/s', 'despacio']],
    cierre:'Hoy cada astronauta que sale por el lado estadounidense de la Estación Espacial Internacional lleva uno. Hasta donde se sabe, nadie lo ha necesitado en una emergencia.' },
};
export const num = (x, d = 1) => (Math.abs(x) < .5*10**-d ? 0 : x).toFixed(d).replace('.', ',');
export const min = (t) => t < 60 ? Math.round(t) + ' s' : Math.floor(t/60) + ' min ' + Math.round(t % 60) + ' s';

export const HISTORIA = {
  hhmu:`<p><b>La primera vez.</b> El 3 de junio de 1965 Ed White salió de la Gemini 4 con una pistola de oxígeno a presión en la mano. Tenía dos toberas que tiraban de él y una que lo empujaba. Funcionó bien para avanzar y para girar arriba, abajo y a los lados; inclinarse de costado era más difícil. Alcanzaba para unos 20 segundos de chorro: se acabó en los primeros tres minutos y el resto del paseo se movió jalando el cordón.</p><p>Con esos 20 segundos y unos 9 newtons de fuerza se puede cambiar la velocidad de una persona con traje en unos 1,8 metros por segundo: es una cuenta nuestra. Michael Collins usó otra pistola, con nitrógeno, en la Gemini 10, en 1966.</p>`,
  mmu:`<p><b>La única que voló sin cable para trabajar.</b> El 7 de febrero de 1984 Bruce McCandless se alejó 98 metros del Challenger sin nada que lo sujetara. Robert Stewart voló la misma mochila ese día.</p><p>En abril, George Nelson la usó para intentar atrapar el satélite Solar Max y no pudo: falló la pieza de enganche. En noviembre, Joseph Allen y Dale Gardner recuperaron con ella dos satélites perdidos, el Palapa B2 y el Westar 6. En total fueron 9 salidas y unas 10 horas de vuelo, todas en 1984.</p><p>La mano izquierda mueve y la derecha gira. Tiene 24 toberas de nitrógeno y pesaba 148 kilos.</p>`,
  spk:`<p><b>No fue muchas veces: fueron dos.</b> El 21KS voló el 1 y el 5 de febrero de 1990, y nunca más. Lo hizo la empresa Zvezda, la misma de los trajes Orlan, pensando en la Mir y en el transbordador Burán.</p><p><b>¿Por qué con cable?</b> Si al cosmonauta le fallaba el aparato, la Mir no podía ir a buscarlo. Un transbordador sí. Por eso los estadounidenses volaron sueltos y los soviéticos no. El cable era de fibra de aramida, de unos 2,5 milímetros, y un torno eléctrico lo recogía.</p><p><b>¿Dieron la vuelta a la estación?</b> Las crónicas detalladas cuentan salidas hacia afuera y de regreso, no vueltas. Una página dice que Viktorenko hizo un círculo completo; no encontramos otra que lo confirme. En el vuelo libre puedes intentarlo y ver qué pasa con el cable.</p><p>Tenía 32 toberas de aire comprimido y dos modos: económico, lento y seguro cerca de la estación, y forzado. Según las fuentes pesaba entre 180 y 218 kilos.</p>`,
  safer:`<p><b>El salvavidas de hoy.</b> SAFER cabe debajo de la mochila del traje y pesa unos 38 kilos. Lleva poco más de un kilo de nitrógeno y 24 toberas. No sirve para pasear: sirve para volver si alguien se suelta.</p><p>Mark Lee y Carl Meade lo probaron sin cable el 16 de septiembre de 1994, desde el Discovery. Uno hacía girar al otro y el piloto automático lo detenía.</p>`,
};
export const APARTE = `<p>Hubo otros intentos. La mochila de la Fuerza Aérea que debía volar Eugene Cernan en la Gemini 9, en 1966, no llegó a usarse porque se le empañó el casco. En 1973 y 1974 los astronautas del Skylab probaron varias mochilas de gas, pero dentro de la estación. Aquí están solo las que volaron afuera.</p>`;
export const FUENTES = [
  ['NASA · Gemini IV: aprender a caminar en el espacio (en inglés)', 'https://www.nasa.gov/missions/gemini/gemini-iv-learning-to-walk-in-space-2/'],
  ['NASA · la caminata de Ed White y el gas que se acabó (en inglés)', 'https://www.nasa.gov/image-article/flashback-americas-first-spacewalk/'],
  ['NASA SP‑4219, capítulo 13 · historia de la MMU (en inglés)', 'https://www.nasa.gov/history/SP-4219/Chapter13.html'],
  ['Museo Smithsonian · la mochila MMU', 'https://airandspace.si.edu/collection-objects/maneuvering-unit-manned-mmu/nasm_A19850829000'],
  ['Spacefacts · las caminatas de la Mir en 1990 (en inglés)', 'http://www.spacefacts.de/mir/english/mir-5.htm'],
  ['Vokrug Sveta · el 21KS y sus dos modos (en ruso)', 'https://www.vokrugsveta.ru/vs/article/6972/'],
  ['Nóvaya Gazeta · Serebrov cuenta su vuelo, 2009 (en ruso)', 'https://novayagazeta.ru/articles/2009/01/29/44084-na-mototsikle-vokrug-zemli'],
  ['Encyclopedia Astronautica · SPK', 'http://www.astronautix.com/s/spk.html'],
  ['NASA · la prueba del SAFER en el STS‑64 (en inglés)', 'https://www.nasa.gov/history/30-years-ago-sts-64-astronauts-test-a-spacewalk-rescue-aid'],
];
