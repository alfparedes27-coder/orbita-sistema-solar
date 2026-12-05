// Estación espacial china Tiangong («Palacio Celestial»): módulos, armado, momentos y puntos de interés.
// Ejes de la escena (metros): x = eje de Tianhe (el nodo adelante, +x), y = cenit, z = estribor.
// Forma de T: Tianhe al centro, Wentian a estribor (+z) y Mengtian a babor (−z).
// Fuentes: Agencia Espacial Tripulada de China (CMSA), Xinhua, SpaceNews, Wikipedia. Posiciones simplificadas a escala.

export const D = (s) => new Date(s + 'T12:00:00Z').getTime();

// tipo 'cn' (cilindro con parte angosta en el extremo +x local), 'cnR' (sección de servicio sin aire), 'esfera' (nodo)
// dir: hacia dónde mira el +x local · ext: no tiene interior recorrible
export const MODS = [
  { id:'tianhe', name:'Módulo central Tianhe', short:'Tianhe', ag:'China', tipo:'cn', dir:'+x', c:[.15,0,0], L:10.9, R:2.1, Rn:1.4, nLen:4.0,
    lanz:'29 abr. 2021 · cohete Larga Marcha 5B, Wenchang', masa:'22,5 t',
    txt:'«Armonía Celestial». La casa de la tripulación y el cerebro de la estación: aquí están las tres cabinas para dormir, la cocina, el baño, la cinta para correr, la bicicleta y los controles que mantienen el aire, el agua y la orientación.' },
  { id:'tianheR', name:'Sección de servicio de Tianhe', ag:'China', tipo:'cnR', dir:'+x', c:[-6.8,0,0], L:3.0, R:2.1, ext:true,
    lanz:'29 abr. 2021 · con Tianhe', masa:'parte de Tianhe', txt:'Motores, tanques y el túnel hacia el puerto de atrás, donde llegan las naves de carga Tianzhou.' },
  { id:'nodo', name:'Nodo de Tianhe', short:'Nodo', ag:'China', tipo:'esfera', dir:'+x', c:[7.0,0,0], L:2.8, R:1.4,
    lanz:'29 abr. 2021 · con Tianhe', masa:'parte de Tianhe',
    txt:'Una esfera con cinco puertas: adelante y abajo se acoplan las naves Shenzhou con la tripulación, a los costados están los dos laboratorios y arriba hay una escotilla para salir al espacio.' },
  { id:'wentian', name:'Laboratorio Wentian', short:'Wentian', ag:'China', tipo:'cn', dir:'-z', c:[7.0,0,8.6], L:14.4, R:2.1, Rn:1.4, nLen:4.6,
    lanz:'24 jul. 2022 · cohete Larga Marcha 5B, Wenchang', masa:'23 t',
    txt:'«Preguntar al Cielo». Laboratorio de ciencias de la vida: plantas, peces y células. También tiene tres cabinas más para dormir (en los relevos viven seis personas), un baño y la esclusa principal para las caminatas espaciales.' },
  { id:'wentianR', name:'Sección de servicio de Wentian', ag:'China', tipo:'cnR', dir:'-z', c:[7.0,0,17.55], L:3.5, R:2.1, ext:true,
    lanz:'24 jul. 2022 · con Wentian', masa:'parte de Wentian', txt:'Sin aire por dentro: baterías, motores y la base giratoria de las dos alas solares grandes.' },
  { id:'mengtian', name:'Laboratorio Mengtian', short:'Mengtian', ag:'China', tipo:'cn', dir:'+z', c:[7.0,0,-6.4], L:10.0, R:2.1, Rn:1.4, nLen:2.4,
    lanz:'31 oct. 2022 · cohete Larga Marcha 5B, Wenchang', masa:'23 t',
    txt:'«Soñar con el Cielo». Laboratorio de física y materiales: un reloj atómico de átomos fríos, hornos, experimentos de fuego y de líquidos. Tiene una esclusa de carga para sacar experimentos al exterior y soltar satélites pequeños.' },
  { id:'mengtianR', name:'Cabina de carga útil de Mengtian', ag:'China', tipo:'cnR', dir:'+z', c:[7.0,0,-15.35], L:7.9, R:2.1, ext:true,
    lanz:'31 oct. 2022 · con Mengtian', masa:'parte de Mengtian', txt:'Sin aire por dentro. Afuera tiene plataformas donde el brazo pequeño instala experimentos que quedan al vacío y a la radiación del espacio.' },
];
export const MOD = Object.fromEntries(MODS.map(m => [m.id, m]));
export const LINKS = [['tianhe','nodo'], ['nodo','wentian'], ['nodo','mengtian']];
// en estos enlaces el primer módulo tiene la escotilla en un costado
export const RADIAL = ['nodo|wentian', 'nodo|mengtian'];
export const CLOSED = [
  { m:'nodo', dir:'+x', t:'Shenzhou‑24 (la tripulación)' },
  { m:'nodo', dir:'-y', t:'Puerto de abajo (para otra Shenzhou)' },
  { m:'nodo', dir:'+y', t:'Escotilla de salida al espacio' },
  { m:'tianhe', dir:'-x', t:'Túnel hacia la nave de carga Tianzhou‑10' },
  { m:'wentian', dir:'+z', t:'Sección de servicio (sin aire)' },
  { m:'mengtian', dir:'-z', t:'Cabina de carga útil (sin aire)' },
];

// s: 0 = extremo −x local, 1 = extremo +x local (en Tianhe y en los laboratorios, 1 queda junto al nodo)
export const SPOTS = [
  { m:'tianhe', s:.86, w:'+y', d:.85, t:'El puesto de control', x:'Desde estas pantallas se vigila toda la estación: el aire, la temperatura, la electricidad y hacia dónde apunta. Casi todo se maneja desde el Centro de Control de Pekín; la tripulación revisa y ayuda.' },
  { m:'tianhe', s:.4, w:'+z', d:.4, t:'Las tres cabinas', x:'Cada astronauta tiene su cabina con ventanita, saco de dormir amarrado a la pared, luz, ventilador y una computadora para hablar con la familia. Usa los botones para entrar.' },
  { m:'tianhe', s:.29, w:'-z', d:1.1, t:'La cocina', x:'Hay un horno pequeño, agua caliente y fría y más de 120 comidas distintas: arroz, tallarines, verduras, carne y fruta. La comida se pega a la bandeja con velcro y los cubiertos con imanes.' },
  { m:'tianhe', s:.2, w:'-y', d:1.25, t:'La cinta y la bicicleta', x:'Dos horas de ejercicio al día para que los huesos y los músculos no se debiliten sin gravedad. En la cinta se corre amarrado con un arnés y resortes.' },
  { m:'tianhe', s:.32, w:'+y', d:1.2, t:'Agua que se recicla', x:'El sistema de Tianhe recupera casi toda el agua: el sudor y el vapor del aire, y también la orina, que se limpia hasta quedar potable. Con electricidad, parte del agua se separa para fabricar oxígeno.' },
  { m:'tianhe', s:.07, w:'-x', d:.6, t:'Hacia la Tianzhou', x:'Por este túnel se llega a la nave de carga Tianzhou, que trae comida, agua, aire, combustible y experimentos. Cuando se va, se lleva la basura y se quema al entrar a la atmósfera.' },
  { m:'nodo', s:.5, w:'+y', d:.55, t:'Cinco puertas', x:'Los laboratorios llegaron primero a la puerta de adelante. Después un brazo especial los giró 90° hasta su puerta lateral, igual que hacía el brazo Lyappa en la Mir.' },
  { m:'wentian', s:.72, w:'+y', d:1.2, t:'Experimentos de vida', x:'En gabinetes del tamaño de un refrigerador se cultivan plantas, peces y células. En 2022 se hizo crecer arroz desde la semilla hasta dar semillas nuevas: una primera vez en el espacio.' },
  { m:'wentian', s:.85, w:'-z', d:1.2, t:'Otras tres cabinas', x:'Durante los relevos hay seis personas a bordo durante unos días: los que llegan duermen en estas cabinas de Wentian y los que se van, en las de Tianhe.' },
  { m:'wentian', s:.12, w:'-x', d:.55, t:'La esclusa', x:'Al fondo de Wentian está la esclusa grande, por donde salen casi todas las caminatas espaciales con los trajes Feitian.' },
  { m:'wentian', s:.45, w:'-y', d:1.2, t:'El brazo grande', x:'Afuera, sobre Tianhe, hay un brazo robótico de 10 m que puede caminar por la estación agarrándose de un punto a otro, como un gusano medidor. Ayuda a los astronautas en las caminatas.' },
  { m:'mengtian', s:.7, w:'+y', d:1.2, t:'El reloj más preciso', x:'Mengtian lleva un reloj de átomos de estroncio enfriados casi hasta el cero absoluto. Sin gravedad, los átomos se pueden medir con más calma, y el reloj se atrasaría apenas un segundo en miles de millones de años.' },
  { m:'mengtian', s:.45, w:'-z', d:1.2, t:'Fuego y líquidos', x:'En el espacio una llama no se alarga hacia arriba: queda redonda y azul. Aquí se estudia cómo arde el combustible y cómo se mueven los líquidos sin peso.' },
  { m:'mengtian', s:.1, w:'-x', d:.55, t:'La esclusa de carga', x:'Una puerta pequeña para sacar experimentos al exterior sin que salgan los astronautas, y para soltar satélites de hasta 100 kg.' },
];

// ---------- armado ----------
export const VEH = {
  cz5b: { name:'Larga Marcha 5B', pais:'China', alto:'53,7 m', ev:[[0,'Despegue: 10 motores (2 YF‑77 y 8 YF‑100)'],[60,'Presión dinámica máxima'],[173,'Se sueltan los 4 cohetes laterales'],[195,'Se suelta la cubierta de la carga'],[480,'Se apaga la etapa central'],[494,'El módulo se separa del cohete']], tEnd:494, prof:[[0,0,0],[60,12,.45],[173,62,2.6],[300,140,4.6],[480,200,7.6],[494,200,7.7]] },
  cz2f: { name:'Larga Marcha 2F', pais:'China', alto:'58,3 m', ev:[[0,'Despegue: 8 motores YF‑20'],[120,'Se suelta la torre de escape'],[140,'Se sueltan los 4 cohetes laterales'],[159,'Se separa la primera etapa'],[200,'Se suelta la cubierta'],[577,'La Shenzhou se separa y abre sus alas']], tEnd:577, prof:[[0,0,0],[60,10,.42],[159,55,2.3],[200,90,2.8],[460,190,6.9],[577,200,7.8]] },
  cz7: { name:'Larga Marcha 7', pais:'China', alto:'53,1 m', ev:[[0,'Despegue: 6 motores YF‑100'],[60,'Presión dinámica máxima'],[170,'Se sueltan los 4 cohetes laterales'],[180,'Se separa la primera etapa'],[210,'Se suelta la cubierta'],[600,'La Tianzhou se separa y abre sus alas']], tEnd:600, prof:[[0,0,0],[60,11,.45],[180,65,2.7],[210,85,2.9],[480,190,7.0],[600,200,7.8]] },
};
// lat, lon, tipo de terreno, azimut del despegue
export const PADS = { wc:[19.614,110.951,'florida',127], jq:[40.958,100.291,'steppe',97] };
export const SITES = { wc:'Sitio de lanzamiento de Wenchang (isla de Hainan, China)', jq:'Centro de lanzamiento de Jiuquan (desierto de Gobi, China)' };
export const FLIGHTS = [
  { id:'Tianhe', d:'2021-04-29', veh:'cz5b', site:'wc', add:['tianhe','tianheR','nodo'], t:'El módulo central Tianhe', x:'Despega sin nadie a bordo. Es el módulo más pesado que China había lanzado: 22,5 toneladas. Trae las dos primeras alas solares y el brazo robótico grande.' },
  { id:'Tianzhou‑2', d:'2021-05-29', veh:'cz7', site:'wc', add:['v-tianzhou'], t:'Llega la primera carga', x:'La nave Tianzhou‑2 se acopla atrás con comida, trajes espaciales y combustible, para que la primera tripulación encuentre todo listo.' },
  { id:'Shenzhou‑12', d:'2021-06-17', veh:'cz2f', site:'jq', add:['v-shenzhou'], t:'La primera tripulación', x:'Nie Haisheng, Liu Boming y Tang Hongbo son los primeros en vivir en Tiangong: tres meses. El 4 de julio de 2021 Liu y Tang hacen la primera caminata espacial desde la estación.' },
  { id:'Wentian', d:'2022-07-24', veh:'cz5b', site:'wc', add:['wentian'], t:'El laboratorio Wentian', x:'Se acopla adelante y la nave Shenzhou‑14 se pasa al puerto de abajo. El 30 de septiembre el brazo de transposición lo gira 90° hasta el costado derecho.' },
  { id:'Mengtian', d:'2022-10-31', veh:'cz5b', site:'wc', add:['mengtian'], t:'Mengtian: la T completa', x:'Llega 13 horas después del despegue y el 3 de noviembre se gira al costado izquierdo. Con eso Tiangong queda con su forma de T.' },
  { id:'Tianzhou‑10', d:'2026-05-11', veh:'cz7', site:'wc', add:['v-tianzhou'], t:'La carga de este año', x:'Trae casi 7 toneladas: comida, agua, combustible, un traje espacial nuevo y experimentos. Se quedará unos 12 meses, más que las anteriores.' },
  { id:'Shenzhou‑24', d:'2026-11-25', veh:'cz2f', site:'jq', add:['v-shenzhou'], t:'La tripulación de ahora', x:'Tang Hongbo, Wu Yi y Muhammad Zeeshan Ali, de Pakistán: el primer astronauta extranjero en Tiangong. Ali vuelve a los cinco días; se quedan Tang, Wu y Zhu Yangzhu, que pasará un año a bordo.' },
];
// los laboratorios llegan al puerto de adelante y luego pasan a su costado
export const MOVES = { wentian:[['2022-07-25','frente'], ['2022-09-30','lado']], mengtian:[['2022-11-01','frente'], ['2022-11-03','lado']] };
export const fdate = (s) => { const [y,m,d] = s.split('-').map(Number); return d + ' ' + ['ene.','feb.','mar.','abr.','may.','jun.','jul.','ago.','sep.','oct.','nov.','dic.'][m-1] + ' ' + y; };

// Momentos (escenas especiales)
export const MOMENTS = [
  { id:'transposicion', d:'2022-11-03', t:'El giro de Mengtian', x:'Un brazo especial suelta Mengtian del puerto de adelante, lo gira 90° en una hora y lo acopla al costado: así se formó la T.' },
  { id:'ventana', d:'2025-11-05', t:'La ventana rota', x:'Un pedacito de basura espacial agrietó la ventana de la Shenzhou‑20. Sus astronautas volvieron en otra nave y China lanzó una Shenzhou vacía como bote salvavidas.' },
  { id:'futuro', d:'2027-01-01', t:'El futuro: Xuntian y la ampliación', x:'Proyección: el telescopio Xuntian, con un espejo de 2 m, volará cerca de la estación y se acoplará para que lo reparen. Después, un módulo nuevo adelante de Tianhe, y la estación podría crecer hasta 6 módulos.' },
];

export const STATS = [
  ['Módulos', '3: Tianhe, Wentian y Mengtian'], ['Masa', '≈ 69 t los módulos; ≈ 100 t con las naves'],
  ['Ancho de la T', '≈ 39 m de punta a punta'], ['Altura', '≈ 380 – 400 km'], ['Inclinación', '41,5°'], ['Una vuelta', '≈ 92 min'],
  ['Tripulación', '3 (6 durante los relevos)'], ['Habitada desde', '17 jun. 2021 (Shenzhou‑12)'],
  ['A bordo (dic. 2026)', 'Zhu Yangzhu (desde mayo, para un año), Tang Hongbo y Wu Yi'],
];
