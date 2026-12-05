// Estación Mir (1986–2001): módulos, armado, momentos históricos y puntos de interés.
// Ejes de la escena (metros): x = eje del módulo base (el nodo de acoplamiento adelante, +x), y = arriba, z = a un lado.
// Configuración final: Kvant-2 frente a Spektr (eje y) y Kristall con el módulo de acoplamiento frente a Priroda (eje z).
// Fuentes: NASA «Mir Hardware Heritage», ESA «Mir FAQ», Wikipedia. Posiciones simplificadas a escala.

export const D = (s) => new Date(s + 'T12:00:00Z').getTime();

// tipo 'ru' (cilindro con parte angosta en el extremo +x local), 'esfera' (nodo) · dir: hacia dónde mira el +x local
export const MODS = [
  { id:'base', name:'Módulo base (Mir)', short:'Módulo base', ag:'URSS', tipo:'ru', ax:'x', dir:'+x', c:[0,0,0], L:13.1, R:2.08, Rn:1.45, nLen:4.2,
    lanz:'20 feb. 1986 · cohete Protón‑K, Baikonur', masa:'20 400 kg',
    txt:'El corazón de la Mir y la casa de los cosmonautas: el puesto de mando, la mesa, el baño, las dos cabinas para dormir y la cinta para correr. Su decoración en dos tonos la diseñó la arquitecta Galina Balashova.' },
  { id:'nodo', name:'Nodo de acoplamiento', short:'Nodo', ag:'URSS', tipo:'esfera', ax:'x', dir:'+x', c:[8.0,0,0], L:2.6, R:1.3,
    lanz:'20 feb. 1986 · con el módulo base', masa:'parte del módulo base',
    txt:'Una esfera con cinco puertas: adelante se acoplaba la Soyuz con la tripulación y a los cuatro lados se fueron pegando los laboratorios. Era el cruce de caminos de la estación.' },
  { id:'kvant1', name:'Kvant‑1', ag:'URSS', tipo:'ru', ax:'x', dir:'+x', c:[-9.6,0,0], L:5.8, R:2.08,
    lanz:'31 mar. 1987 · cohete Protón‑K, Baikonur', masa:'≈ 11 t',
    txt:'«Cuanto». Un laboratorio de astrofísica con telescopios de rayos X, pegado detrás del módulo base. Traía giroscopios para orientar la estación sin gastar combustible y, atrás, el puerto donde llegaban las naves de carga Progress.' },
  { id:'kvant2', name:'Kvant‑2', ag:'URSS', tipo:'ru', ax:'y', dir:'-y', c:[8.0,7.5,0], L:12.4, R:2.18, Rn:1.45, nLen:3.2,
    lanz:'26 nov. 1989 · cohete Protón‑K, Baikonur', masa:'≈ 19,6 t',
    txt:'Trajo una ducha, más agua y oxígeno, y la esclusa para las caminatas espaciales con la escotilla más grande de la estación: un metro de ancho.' },
  { id:'kristall', name:'Kristall', ag:'URSS', tipo:'ru', ax:'z', dir:'+z', c:[8.0,0,-7.25], L:11.9, R:2.18, Rn:1.45, nLen:3.2,
    lanz:'31 may. 1990 · cohete Protón‑K, Baikonur', masa:'19 640 kg',
    txt:'«Cristal». Un laboratorio con hornos para fabricar cristales y materiales que en la Tierra salen imperfectos por la gravedad, y con el pequeño invernadero Svet. En su extremo se acoplaba el transbordador estadounidense.' },
  { id:'spektr', name:'Spektr', ag:'Rusia · NASA', tipo:'ru', ax:'y', dir:'+y', c:[8.0,-5.85,0], L:9.1, R:2.18, Rn:1.45, nLen:2.6,
    lanz:'20 may. 1995 · cohete Protón‑K, Baikonur', masa:'≈ 19,6 t',
    txt:'«Espectro». Llevaba cuatro alas solares y experimentos rusos y estadounidenses. El 25 de junio de 1997 una nave de carga lo chocó, se perforó y quedó sellado para siempre.' },
  { id:'acople', name:'Módulo de acoplamiento', short:'Acoplamiento', ag:'Rusia · NASA', tipo:'ru', ax:'z', dir:'-z', c:[8.0,0,-15.6], L:4.7, R:1.45,
    lanz:'12 nov. 1995 · Transbordador Atlantis (STS‑74)', masa:'≈ 4 t',
    txt:'Un túnel que subió en el transbordador Atlantis. Alejaba el puerto de las alas solares para que el transbordador pudiera acoplarse sin tocarlas.' },
  { id:'priroda', name:'Priroda', ag:'Rusia · NASA', tipo:'ru', ax:'z', dir:'-z', c:[8.0,0,7.3], L:12.0, R:2.18, Rn:1.45, nLen:3.2,
    lanz:'23 abr. 1996 · cohete Protón‑K, Baikonur', masa:'≈ 19,7 t',
    txt:'«Naturaleza». El último módulo: radares e instrumentos para estudiar los océanos, los bosques, el hielo y la atmósfera. Con él la Mir quedó completa, diez años después de empezar.' },
];
export const MOD = Object.fromEntries(MODS.map(m => [m.id, m]));
export const LINKS = [['base','nodo'], ['base','kvant1'], ['nodo','kvant2'], ['nodo','kristall'], ['nodo','spektr'], ['nodo','priroda'], ['kristall','acople']];
// en estos enlaces el primer módulo tiene la escotilla en un costado
export const RADIAL = ['nodo|kvant2', 'nodo|kristall', 'nodo|spektr', 'nodo|priroda'];
export const CLOSED = [
  { m:'nodo', dir:'+x', t:'Soyuz TM (la tripulación)' },
  { m:'kvant1', dir:'-x', t:'Nave de carga Progress M' },
  { m:'acople', dir:'-z', t:'Transbordador (cuando venía)' },
  { m:'priroda', dir:'+z', t:'Pared exterior' },
];

export const SPOTS = [
  { m:'base', s:.48, w:'-y', d:.95, t:'La mesa', x:'Aquí comían los cosmonautas, con la comida en latas y tubos que se calentaban en la misma mesa. También era el lugar para conversar, leer las cartas de la familia que llegaban en las Progress y celebrar los cumpleaños.' },
  { m:'base', s:.78, w:'+y', d:.95, t:'El puesto de mando', x:'Las consolas desde donde se controlaba la estación, con pantallas de televisión para hablar con el Centro de Control de Misión cerca de Moscú. La primera computadora principal era una Argon 16B; en 1989 llegó otra más moderna.' },
  { m:'base', s:.3, w:'-y', d:1.0, t:'La cinta para correr', x:'Sin ejercicio diario los huesos y los músculos se debilitan. En la Mir se corría amarrado con elásticos. Valeri Polyakov vivió 437 días seguidos a bordo, entre 1994 y 1995: todavía es el viaje espacial más largo de la historia.' },
  { m:'base', s:.46, w:'+z', d:.55, t:'Las dos cabinas', x:'Dos cabinas pequeñas con una ventanita cada una. Cuando había más gente, los demás dormían en sacos amarrados donde encontraban espacio.' },
  { m:'base', s:.12, w:'-x', d:.6, t:'Hacia Kvant‑1', x:'Por este túnel se pasa a Kvant‑1. Atrás de la Mir llegaban las Progress con comida, agua, combustible y cartas.' },
  { m:'nodo', s:.5, w:'+y', d:.6, t:'Cinco puertas', x:'Los módulos llegaban al puerto de adelante y un brazo pequeño, el Lyappa, los levantaba y los giraba 90° hasta su puerto lateral. Así se armó la estación en forma de cruz.' },
  { m:'kvant1', s:.5, w:'+y', d:1.2, t:'Telescopios de rayos X', x:'Kvant‑1 llevaba telescopios para estudiar estrellas de neutrones, agujeros negros y la supernova 1987A, que había explotado cinco semanas antes de que el módulo despegara.' },
  { m:'kvant1', s:.3, w:'-z', d:1.2, t:'El generador de oxígeno', x:'Aquí estaba la «vela» de oxígeno (Vika) que se incendió el 23 de febrero de 1997. Usa el botón para ver qué pasó.' },
  { m:'kvant2', s:.6, w:'+z', d:1.2, t:'La ducha', x:'Kvant‑2 trajo una ducha cerrada con una bolsa de tela. El agua se aspiraba con una manguera; bañarse tomaba casi un día de trabajo entre prepararla y secarla, así que se usaba muy poco. La mayoría prefería toallas húmedas.' },
  { m:'kvant2', s:.15, w:'-x', d:1.1, t:'La esclusa', x:'En el extremo de Kvant‑2 está la esclusa para salir al espacio con trajes Orlan. Su escotilla mide un metro: la más grande de la Mir.' },
  { m:'kristall', s:.55, w:'+y', d:1.2, t:'Hornos de cristales', x:'Kristall tenía hornos llamados Krater, Optizon y Zona. Sin gravedad, los cristales crecen más ordenados y sin burbujas, útiles para la electrónica.' },
  { m:'kristall', s:.3, w:'-y', d:1.1, t:'El invernadero Svet', x:'En Svet se cultivaron trigo, rábanos, repollo y otras plantas. En 1997 se logró ahí algo inédito: plantas que nacieron de semillas producidas en el espacio, es decir, una segunda generación espacial.' },
  { m:'spektr', s:.5, w:'-z', d:1.2, t:'El choque de 1997', x:'El 25 de junio de 1997 la nave de carga Progress M‑34, manejada a distancia por el comandante Vasili Tsibliyev, golpeó un ala solar de Spektr y perforó su casco. Saltó la alarma, la presión empezó a bajar, y la tripulación cortó los cables que cruzaban la escotilla y la cerró. Spektr quedó sin aire para siempre.' },
  { m:'acople', s:.5, w:'+y', d:.8, t:'Puerta al transbordador', x:'Entre 1995 y 1998 los transbordadores estadounidenses se acoplaron nueve veces a la Mir. Siete astronautas de la NASA vivieron meses a bordo: fue el ensayo de la Estación Espacial Internacional.' },
  { m:'priroda', s:.5, w:'-y', d:1.2, t:'Mirando la Tierra', x:'Priroda tenía radares y espectrómetros para medir el viento sobre el mar, la humedad del suelo, el ozono y la contaminación. Funcionaban aunque hubiera nubes.' },
];

// ---------- armado ----------
export const VEH = {
  protonK: { name:'Protón‑K', pais:'URSS/Rusia', alto:'≈ 57 m', ev:[[0,'Despegue: 6 motores RD‑253'],[62,'Presión dinámica máxima'],[124,'Se separa la primera etapa'],[183,'Se suelta la cubierta de la carga'],[334,'Se separa la segunda etapa'],[580,'Apagado de la tercera etapa'],[590,'El módulo se separa del cohete']], tEnd:590, prof:[[0,0,0],[62,12,.45],[124,42,1.7],[334,130,4.3],[580,185,7.6],[590,186,7.65]] },
  shuttle: { name:'Transbordador espacial', pais:'EE. UU.', alto:'56 m', ev:[[0,'Despegue: 3 motores principales y 2 cohetes sólidos'],[60,'Presión dinámica máxima'],[124,'Se separan los cohetes sólidos'],[510,'Apagado de los motores principales (MECO)'],[528,'Se suelta el tanque externo'],[540,'Rumbo a la Mir: la alcanza en unos 3 días']], tEnd:540, prof:[[0,0,0],[60,11,.45],[124,46,1.4],[300,105,3.0],[440,108,5.5],[510,110,7.7],[540,111,7.72]] },
};
export const PADS = { b:[46.04,63.03,'steppe',64], k39a:[28.608,-80.604,'florida',44] };
export const SITES = { b:'Cosmódromo de Baikonur (Kazajistán)', k39a:'Centro Espacial Kennedy, plataforma 39A (Florida)' };
export const FLIGHTS = [
  { id:'Mir', d:'1986-02-20', veh:'protonK', site:'b', add:['base','nodo'], t:'El módulo base', x:'Despega solo, sin nadie. El 15 de marzo de 1986 llegan en la Soyuz T‑15 Leonid Kizim y Vladimir Solovyov, que además viajan a la vieja Saliut 7 y vuelven: el único viaje entre dos estaciones espaciales.' },
  { id:'Kvant‑1', d:'1987-03-31', veh:'protonK', site:'b', add:['kvant1'], t:'Kvant‑1, el observatorio', x:'Llega empujado por un remolcador que después se suelta. No logra trabarse bien: los cosmonautas salen a revisar y encuentran una bolsa de basura atascada en el puerto. La quitan y el acople se completa.' },
  { id:'Kvant‑2', d:'1989-11-26', veh:'protonK', site:'b', add:['kvant2'], t:'Kvant‑2: ducha y esclusa', x:'Llega al puerto de adelante y el brazo Lyappa lo pasa al de arriba. Trae la esclusa grande para las caminatas espaciales.' },
  { id:'Kristall', d:'1990-05-31', veh:'protonK', site:'b', add:['kristall'], t:'Kristall, el laboratorio', x:'Hornos para materiales, el invernadero Svet y un puerto para la nave Buran, que nunca llegó a usarlo.' },
  { id:'Spektr', d:'1995-05-20', veh:'protonK', site:'b', add:['spektr'], move:['kristall'], t:'Spektr y las alas grandes', x:'Para hacerle lugar, Kristall se mueve a otro puerto. Spektr trae cuatro alas solares y experimentos de la NASA: ya trabajan juntos Rusia y Estados Unidos.' },
  { id:'STS‑74', d:'1995-11-12', veh:'shuttle', orb:'Atlantis', site:'k39a', add:['acople'], dock:'kristall-z', t:'El módulo de acoplamiento', x:'El Atlantis lleva el túnel en su bodega, lo coloca con su brazo y se acopla a la Mir a través de él. Desde ahí los transbordadores llegan sin acercarse a las alas.' },
  { id:'Priroda', d:'1996-04-23', veh:'protonK', site:'b', add:['priroda'], t:'Priroda: la Mir completa', x:'El último módulo, diez años después del primero. La Mir pesa ahora unas 130 toneladas: la nave más pesada que se había armado en el espacio.' },
];
export const MOVES = { kristall:[['1990-06-11','nodo-y'], ['1995-05-30','nodo-z']] };
export const fdate = (s) => { const [y,m,d] = s.split('-').map(Number); return d + ' ' + ['ene.','feb.','mar.','abr.','may.','jun.','jul.','ago.','sep.','oct.','nov.','dic.'][m-1] + ' ' + y; };

// Momentos de su historia (escenas especiales)
export const MOMENTS = [
  { id:'fuego', d:'1997-02-23', t:'El incendio', x:'Un cartucho que fabrica oxígeno se incendió en Kvant‑1 con seis personas a bordo. El humo llenó la estación; se pusieron máscaras y apagaron el fuego con extintores. Nadie salió herido.' },
  { id:'choque', d:'1997-06-25', t:'El choque de la Progress', x:'Durante una prueba de acoplamiento manual, la nave de carga Progress M‑34 chocó con Spektr. El módulo perdió el aire y la tripulación lo cerró a tiempo.' },
  { id:'caida', d:'2001-03-23', t:'La caída', x:'Después de 15 años, una Progress encendió sus motores tres veces para frenar la Mir. Entró a la atmósfera cerca de Fiyi y sus restos cayeron en el Pacífico Sur.' },
];

export const STATS = [
  ['Masa final', '≈ 130 toneladas'], ['Volumen presurizado', '350 m³'], ['Tamaño', '19 × 31 × 27,5 m'],
  ['Altura', 'entre 296 y 421 km'], ['Una vuelta', '≈ 92 min'], ['Inclinación', '51,6°'],
  ['En órbita', '20 feb. 1986 – 23 mar. 2001'], ['Habitada sin parar', '5 sep. 1989 – 28 ago. 1999 (casi 10 años)'],
  ['Visitantes', 'más de 100 personas de 12 países'], ['Récord', 'Valeri Polyakov, 437 días seguidos (1994–1995)'],
];
