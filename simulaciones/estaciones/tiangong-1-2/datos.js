// Tiangong‑1 (2011–2018) y Tiangong‑2 (2016–2019): los dos laboratorios de prueba de China. La estación se elige con ?e=1 o ?e=2.
// Ejes (metros): +x = adelante (el puerto de acople), y = cenit, z = estribor.
// Fuentes: páginas de cada estación en Wikipedia en inglés. Medidas generales reales; detalles simplificados.
export const D = (s) => new Date(s + (s.length > 10 ? ':00Z' : 'T12:00:00Z')).getTime();
export const fdate = (s) => { const [y,m,d] = s.slice(0, 10).split('-').map(Number); return d + ' ' + ['ene.','feb.','mar.','abr.','may.','jun.','jul.','ago.','sep.','oct.','nov.','dic.'][m-1] + ' ' + y; };
const W = 'https://en.wikipedia.org/wiki/';
const E = {
1:{ nombre:'Tiangong‑1', kick:'La primera estación de China · 2011 – 2018', T0:'2011-09-29', T1:'2018-04-02', ini:'2013-06-20', alt:[['2011-09-29',350],['2011-11-01',340],['2013-06-13',343],['2015-12-20',400],['2017-03-01',350],['2018-01-01',285],['2018-03-15',235],['2018-04-01',165]],
  intro:'«Palacio Celestial 1». Un laboratorio pequeño para aprender lo más difícil: encontrar otra nave en el espacio y acoplarse. Lo visitaron tres naves y seis astronautas.',
  visitas:[['shenzhou','+x','2011-11-02','2011-11-16'],['shenzhou','+x','2012-06-18','2012-06-28'],['shenzhou','+x','2013-06-13','2013-06-25']],
  trip:[['Shenzhou 8 · noviembre de 2011','sin gente','12 días','el primer acople de China'],['Shenzhou 9 · junio de 2012','Jing Haipeng, Liu Wang y Liu Yang','≈ 10 días','Liu Yang fue la primera mujer china en el espacio'],['Shenzhou 10 · junio de 2013','Nie Haisheng, Zhang Xiaoguang y Wang Yaping','≈ 12 días','la clase desde el espacio']],
  stats:[['Lanzamiento','29 sep. 2011 · Larga Marcha 2F/T, Jiuquan'],['Masa','8 506 kg'],['Largo','10,4 m'],['Diámetro mayor','3,35 m'],['Aire para vivir','15 m³'],['Órbita','≈ 355 km, 42,8°'],['Con gente','20 días y 18 horas'],['Puertas para naves','1'],['Caída','2 abr. 2018, océano Pacífico']],
  nota:'Era tan pequeña que el baño y la cocina estaban en la nave Shenzhou, que se quedaba acoplada. Dos astronautas dormían en el laboratorio y uno en la nave.',
  fuentes:[['Tiangong‑1 — Wikipedia (inglés)', W + 'Tiangong-1'], ['Shenzhou 10 — Wikipedia (inglés)', W + 'Shenzhou_10']],
  momentos:[
    { ico:'🧑‍🏫', dentro:'clase', ancla:'clase', d:'2013-06-20', t:'Una clase desde el espacio', x:'Haz los experimentos de la maestra Wang Yaping.' },
    { ico:'🔗', esc:'acople', nave:'v-shenzhou+x', ancla:'shenzhou8', d:'2011-11-02T17:30', t:'El primer acople de China', x:'Dos naves sin gente se encuentran solas.', largo:'La Shenzhou 8 voló vacía y buscó a la Tiangong‑1 con radar, láser y cámaras. Hacerlo primero sin personas era la forma segura de aprender. China fue el tercer país en lograrlo solo, después de la Unión Soviética y Estados Unidos.', textos:[[0,'2 de noviembre de 2011: la Shenzhou 8 llega sola, sin nadie a bordo'],[7,'Se guía con radar, láser y cámaras'],[15,'¡Acopladas! China aprende la maniobra más difícil de una estación']] },
    { ico:'👩‍🚀', esc:'acople', nave:'v-shenzhou+x', d:'2012-06-18T06:00', t:'Llegan los primeros habitantes', x:'Con Liu Yang, la primera mujer china en el espacio.', textos:[[0,'18 de junio de 2012: llega la Shenzhou 9 con tres astronautas'],[15,'¡Acoplada! Unas horas después abren la escotilla y entran']] },
    { ico:'🔥', esc:'caida', ancla:'caida', d:'2018-04-02', t:'La caída que todo el mundo siguió', x:'Nadie sabía dónde iba a caer.', largo:'En marzo de 2016 dejó de responder. Durante meses se calculó dónde caería: podía ser cualquier lugar entre los 43° norte y los 43° sur, Ecuador incluido. Entró el 2 de abril de 2018 a las 00:16 UTC sobre el Pacífico Sur, lejos de todos.', textos:[[0,'2 de abril de 2018: cae sin control después de dos años sin responder'],[5,'El aire la calienta y arranca las alas'],[14,'Se rompe sobre el Pacífico Sur, lejos de cualquier persona']] }] },
2:{ nombre:'Tiangong‑2', kick:'El ensayo final · 2016 – 2019', T0:'2016-09-15', T1:'2019-07-19', ini:'2016-11-01', alt:[['2016-09-15',375],['2016-10-15',390],['2019-06-15',385],['2019-07-12',380],['2019-07-18T18:00',170]],
  intro:'«Palacio Celestial 2». Dos astronautas vivieron un mes en ella y una nave de carga le pasó combustible: las dos cosas que faltaba aprender para armar la gran estación Tiangong de hoy.',
  visitas:[['shenzhou','+x','2016-10-18T19:00','2016-11-17'],['tianzhou','+x','2017-04-22','2017-06-21'],['tianzhou','+x','2017-09-12','2017-09-17']],
  trip:[['Shenzhou 11 · octubre de 2016','Jing Haipeng y Chen Dong','≈ 30 días','la única tripulación'],['Tianzhou‑1 · abril de 2017','sin gente','5 meses de pruebas','le pasó combustible tres veces']],
  stats:[['Lanzamiento','15 sep. 2016 · Larga Marcha 2F/T, Jiuquan'],['Masa','8 670 kg'],['Largo','10,4 m'],['Diámetro mayor','3,35 m'],['Aire para vivir','14,4 m³'],['Órbita','370 – 378 km, 42,8°'],['Puertas para naves','1'],['Caída controlada','19 jul. 2019, Pacífico Sur']],
  nota:'Tiangong‑1, Tiangong‑2 y Tiangong no son la misma estación. Las dos primeras eran laboratorios de una pieza y ya no existen; la Tiangong actual tiene tres módulos y sigue en órbita.',
  fuentes:[['Tiangong‑2 — Wikipedia (inglés)', W + 'Tiangong-2'], ['Tianzhou 1 — Wikipedia (inglés)', W + 'Tianzhou_1']],
  momentos:[
    { ico:'⏱️', dentro:'reloj', ancla:'reloj', d:'2016-11-01', t:'Un reloj de átomos congelados', x:'Enfría los átomos con láser y mide el tiempo.' },
    { ico:'⛽', esc:'gasolina', nave:'v-tianzhou+x', ancla:'tianzhou', d:'2017-04-27', t:'La primera recarga de combustible', x:'La Tianzhou‑1 llena los tanques de la estación.', largo:'La nave de carga Tianzhou‑1 se acopló el 22 de abril de 2017 y cinco días después terminó de pasarle combustible. Hizo dos ensayos más, el 15 de junio y en septiembre. Sin esto, una estación no puede durar años.', textos:[[0,'Abril de 2017: la Tianzhou‑1 se acerca, sin gente'],[11,'¡Acoplada! Ahora se conectan los tubos'],[14,'El combustible pasa de la nave a los tanques de la estación'],[21,'Listo: la segunda gasolinera del espacio, casi 40 años después de la Saliut 6']] },
    { ico:'📸', esc:'satelite', ancla:'banxing', d:'2016-10-23', t:'Un satélite que se tomó la foto', x:'El Banxing‑2, del tamaño de una impresora.', largo:'La Tiangong‑2 soltó un satélite pequeño, el Banxing‑2 («estrella compañera»). Voló alrededor y fotografió la estación con la Shenzhou 11 acoplada: una selfi desde afuera.', textos:[[0,'23 de octubre de 2016: se suelta el satélite Banxing‑2'],[6,'Vuela alrededor de la estación…'],[11,'…y la fotografía con la Shenzhou 11 acoplada']] },
    { ico:'🔥', esc:'caida', d:'2019-07-19', t:'Una caída bien planeada', x:'Esta vez, donde se quería.', largo:'La bajaron con sus propios motores el 19 de julio de 2019, sobre una zona vacía del Pacífico Sur. Así se debe terminar una estación.', textos:[[0,'19 de julio de 2019: los motores la frenan en el momento exacto'],[5,'El aire arranca las alas'],[14,'Lo que queda cae en el Pacífico Sur, donde no hay nadie']] }] },
};
// también se puede elegir con el ancla: #tiangong2, #tiangong1-clase
const n = +(/^#tiangong(\d)/.exec(location.hash)?.[1] || new URLSearchParams(location.search).get('e')) === 2 ? 2 : 1, B = E[n];
export const LISTA = [1, 2].map(k => ({ n:k, nombre:E[k].nombre, boton:E[k].nombre }));
export const EST = { n, corto:B.nombre, inc:42.78, tam:13, centro:[0,0,0], entrada:'lab', entraEn:[1.5,0,0], miraYaw:Math.PI/2, raan:70 + n*50, ...B, T0:D(B.T0) + 72e5, T1:D(B.T1), ini:D(B.ini), alt:B.alt.map(([d, h]) => [D(d), h]), visitas:B.visitas.map(([v, p, a, b]) => [v, p, D(a), D(b)]) };

export const MODS = [{ id:'lab', name:'Laboratorio', short:'Laboratorio', ag:'China', tipo:'cn', dir:'+x', c:[1.7,0,0], L:5.6, R:1.675, masa:'3,35 m de diámetro', ventanas:[[-.96,[0,-1,0]],[.96,[0,0,1]]],
  txt:n === 1 ? 'Toda la estación habitable es esta sala, del tamaño de un cuarto pequeño. El piso y las paredes tienen dos colores distintos para saber dónde está «abajo» cuando no hay abajo.' : 'Igual por fuera a la Tiangong‑1, pero por dentro más cómoda: camas mejores, luz que se regula, una mesa que se pliega y hasta altavoces sin cables.' }];
export const MOD = Object.fromEntries(MODS.map(m => [m.id, m]));
export const LINKS = [], RADIAL = [], MOVES = {};
export const CLOSED = [{ m:'lab', dir:'+x', t:'Nave Shenzhou (la tripulación)' }, { m:'lab', dir:'-x', t:'Motores y tanques (sin aire)' }];
const T = (x, w, d, t, txt) => ({ m:'lab', s:.5 + x/4.8, w, d, t, x:txt });
export const SPOTS = n === 1 ? [
  T(-1.75, '-z', .85, 'Las dos camas', 'Dos cabinas para dormir con luz regulable. El tercer astronauta dormía en la nave. El saco va amarrado a la pared.'),
  T(-1.7, '+z', .8, 'La bicicleta', 'Ejercicio diario para que el corazón, los huesos y los músculos no se debiliten. Se pedalea amarrado.'),
  T(.2, '-z', 1.0, 'El puesto de control', 'Desde aquí se podía mover la estación y también practicar el acople a mano, que Liu Wang logró en junio de 2012.'),
  T(1.9, '+y', .8, 'Hacia la Shenzhou', 'La nave se quedaba acoplada todo el tiempo: ahí estaban el baño, la cocina y el camino de regreso a casa.'),
  T(.96, '+z', .95, 'La ventana', 'Los alumnos le preguntaron a Wang Yaping si veía ovnis. Contestó que no, pero que las estrellas brillaban sin titilar y que cada día veía 16 amaneceres.'),
] : [
  T(-1.75, '-z', .85, 'Las dos camas', 'Dos cabinas para Jing Haipeng y Chen Dong, que vivieron aquí un mes. Jing cumplió 50 años a bordo.'),
  T(-1.7, '+z', .8, 'La bicicleta y la cinta', 'Treinta días sin peso debilitan el cuerpo: entrenaban casi todos los días.'),
  T(.2, '-z', 1.0, 'El huerto', 'Plantaron arroz y una plantita llamada arabidopsis para ver cómo saben hacia dónde crecer. Además cultivaron lechugas.'),
  T(-.35, '+z', 1.0, 'El reloj de átomos fríos', 'El primer reloj de átomos fríos que funcionó en órbita. Usa el botón para ver cómo mide el tiempo.'),
  T(1.9, '+y', .8, 'El detector POLAR', 'Afuera llevaba un instrumento hecho entre China y Europa que estudiaba los estallidos de rayos gamma, las explosiones más potentes del universo.'),
];
export const VEH = {
  cz2ft:{ name:'Larga Marcha 2F/T', alto:'≈ 52 m', ev:[[0,'Despegue: 8 motores YF‑20'],[60,'Presión dinámica máxima'],[140,'Se sueltan los 4 cohetes laterales'],[159,'Se separa la primera etapa'],[215,'Se suelta la cubierta'],[577,'La estación se separa y abre sus alas']], tEnd:577, prof:[[0,0,0],[60,10,.42],[159,55,2.3],[215,95,2.9],[460,190,6.9],[577,200,7.8]] },
  cz2f:{ name:'Larga Marcha 2F', alto:'58,3 m', ev:[[0,'Despegue: 8 motores YF‑20'],[120,'Se suelta la torre de escape'],[140,'Se sueltan los 4 cohetes laterales'],[159,'Se separa la primera etapa'],[200,'Se suelta la cubierta'],[577,'La Shenzhou se separa y abre sus alas']], tEnd:577, prof:[[0,0,0],[60,10,.42],[159,55,2.3],[200,90,2.8],[460,190,6.9],[577,200,7.8]] },
  cz7:{ name:'Larga Marcha 7', alto:'53,1 m', ev:[[0,'Despegue: 6 motores YF‑100'],[60,'Presión dinámica máxima'],[170,'Se sueltan los 4 cohetes laterales'],[180,'Se separa la primera etapa'],[210,'Se suelta la cubierta'],[600,'La Tianzhou se separa y abre sus alas']], tEnd:600, prof:[[0,0,0],[60,11,.45],[180,65,2.7],[210,85,2.9],[480,190,7.0],[600,200,7.8]] },
};
export const PADS = { wc:[19.614,110.951,'florida',127], jq:[40.958,100.291,'steppe',97] };
export const SITES = { wc:'Sitio de lanzamiento de Wenchang (isla de Hainan, China)', jq:'Centro de lanzamiento de Jiuquan (desierto de Gobi, China)' };
const sube = (d, x) => ({ id:B.nombre, d, veh:'cz2ft', site:'jq', add:['tianhe','iroA','iroB'], t:'La ' + B.nombre + ' completa', x, llega:'Ya está en órbita: abre sus alas y espera visitas' });
export const FLIGHTS = n === 1 ? [sube('2011-09-29', 'Despega de noche en el desierto de Gobi, con una versión especial del cohete: cubierta más ancha y sin torre de escape, porque va sin gente.'),
  { id:'Shenzhou 9', d:'2012-06-16', veh:'cz2f', site:'jq', add:['v-shenzhou+x'], t:'Despega la Shenzhou 9', x:'Jing Haipeng, Liu Wang y Liu Yang: la primera tripulación que visita una estación china.', llega:'Se acerca y se acopla' }]
  : [sube('2016-09-15', 'Despega la noche del Festival de la Luna, la fiesta china del medio otoño.'),
  { id:'Shenzhou 11', d:'2016-10-16', veh:'cz2f', site:'jq', add:['v-shenzhou+x'], t:'Despega la Shenzhou 11', x:'Jing Haipeng, en su tercer vuelo, y Chen Dong, en el primero, van a pasar un mes en el espacio.', llega:'Se acerca y se acopla' },
  { id:'Tianzhou‑1', d:'2017-04-20', veh:'cz7', site:'wc', add:['v-tianzhou+x'], t:'Despega la Tianzhou‑1', x:'La primera nave de carga china. Lleva combustible para ensayar la recarga en órbita.', llega:'Se guía sola y se acopla' }];
