// Prototipos de estaciones espaciales que volaron sin tripulación: la maqueta del MOL (1966), Genesis I y II (2006 y 2007) y Haven Demo (2025).
// Fuentes: NASA (historia del MOL), documentos desclasificados de la NRO y la Fuerza Aérea de EE. UU., Bigelow Aerospace, Kosmotras, Vast, Wikipedia.
export const fdate = (s) => { const [y,m,d] = s.split('-').map(Number); return d + ' ' + ['ene.','feb.','mar.','abr.','may.','jun.','jul.','ago.','sep.','oct.','nov.','dic.'][m-1] + ' ' + y; };

// alt en km, inc en grados: valores publicados. La posición exacta de cada día no se conserva: por eso la órbita es aproximada.
export const PROTOS = [
  { id:'mol', tab:'MOL', name:'La maqueta del MOL', k:'Estados Unidos · 1966', veh:'titan', site:'lc40', d:'1966-11-03', t0:'1966-11-04T15:00:00Z', alt:301, inc:32.8, dist:25, tam:15,
    intro:'En los años 60, la Fuerza Aérea de Estados Unidos preparaba en secreto una estación espía para dos pilotos: el Laboratorio Orbital Tripulado, o MOL. Solo voló una vez y sin nadie adentro: esta maqueta, hecha con el tanque de un misil Titan.',
    act:[{ id:'satelites', ico:'🛰️', t:'Soltar los satélites', x:'La maqueta llevaba tres satélites pequeños y los dejó en órbita.' }, { id:'capsula', ico:'🔥', t:'La cápsula con puerta', x:'La Gemini B volvió a la Tierra con una escotilla en su escudo de calor. ¿Aguantó?' }],
    datos:[['Masa','9 680 kg'],['Órbita','298 × 305 km'],['Inclinación','32,8°'],['Cohete','Titan IIIC'],['En órbita','3 nov. 1966 – 9 ene. 1967'],['Experimentos','10 («Manifold»)'],['Tripulación','ninguna']],
    hist:[['1966-11-03','Despega de Cabo Cañaveral. La cápsula Gemini se suelta antes de llegar a la órbita y cae al Atlántico 33 minutos después del despegue. El laboratorio sigue y queda en órbita.'],
      ['1966-12-03','Deja de transmitir: trabajó 30 de los 75 días previstos.'], ['1967-01-09','Cae a la atmósfera y se quema.'],
      ['1969-06-10','El gobierno cancela el MOL antes de que vuele alguien: costaba demasiado y los satélites espía sin tripulación ya hacían ese trabajo.'],
      ['1969-08-14','Siete de sus pilotos pasan a la NASA. Años después volaron el transbordador; uno de ellos, Robert Crippen, fue el piloto del primer vuelo en 1981.']],
    nota:'La pintura y el largo del tanque son aproximados: hay pocas fotos públicas de la maqueta.',
    src:[['NASA · 55 años de la cancelación del MOL','https://www.nasa.gov/history/55-years-ago-manned-orbiting-laboratory-cancellation/'],['OPS 0855','https://en.wikipedia.org/wiki/OPS_0855'],['NRO · documentos desclasificados del MOL','https://www.nro.gov/foia-home/foia-declassified-major-nro-programs-and-projects/declassified-manned-orbiting-laboratory-mol-records/']] },

  { id:'genesis1', tab:'Genesis I', name:'Genesis I', k:'Empresa Bigelow · 2006', veh:'dnepr', site:'yasny', d:'2006-07-12', t0:'2006-07-14T10:00:00Z', alt:555, inc:64.5, dist:10.5, tam:4.4, dentro:true,
    intro:'El primer módulo inflable pensado para vivir adentro que llegó al espacio. Despegó doblada, con 1,6 m de ancho, y en unos diez minutos se infló hasta 2,54 m. No llevaba personas, pero sí pasajeros: cucarachas y frijoles saltarines.',
    act:[{ id:'inflar', ico:'🎈', t:'Inflarla otra vez', x:'Los diez minutos de verdad, aquí en doce segundos.' }],
    datos:[['Masa','1 360 kg'],['Doblada','1,60 m de ancho'],['Inflada','4,40 × 2,54 m'],['Espacio interior','11,5 m³'],['Alas solares','8 · 1 000 W'],['Cámaras','13'],['Inclinación','64,5°'],['En órbita','12 jul. 2006 – 2 jul. 2025']],
    hist:[['2006-07-12','Sale disparada de un silo de misiles en Yasny, Rusia, en un Dnepr. Ya en órbita se infla y abre sus ocho paneles.'],
      ['2009-01-12','Dejan de funcionar sus equipos, después de unos dos años y medio: estaban diseñados para seis meses.','≈ inicios de 2009'],
      ['2025-07-02','Tras casi 19 años en órbita, el roce con el poco aire que hay allá arriba la hace caer y se quema.']],
    nota:'El interior es una recreación: la distribución de los objetos es aproximada.',
    src:[['Genesis I','https://en.wikipedia.org/wiki/Genesis_I'],['Space.com · el lanzamiento','https://www.space.com/2618-exclusive-bigelow-orbital-module-launched-space.html'],['Bigelow Aerospace','https://bigelowaerospace.com/pages/genesis/']] },

  { id:'genesis2', tab:'Genesis II', name:'Genesis II', k:'Empresa Bigelow · 2007', veh:'dnepr', site:'yasny', d:'2007-06-28', t0:'2007-07-01T10:00:00Z', alt:555, inc:64.5, dist:10.5, tam:4.4, dentro:true,
    intro:'La hermana de Genesis I, casi igual por fuera pero con más cosas adentro: 22 cámaras, una caja con hormigas, un escorpión y una cucaracha, un juego de bingo y objetos que la gente pagó por mandar al espacio.',
    act:[{ id:'inflar', ico:'🎈', t:'Inflarla otra vez', x:'Esta vez con varios tanques de gas en lugar de uno, para no depender de uno solo.' }],
    datos:[['Masa','1 360 kg'],['Inflada','4,40 × 2,54 m'],['Espacio interior','11,5 m³'],['Alas solares','8'],['Cámaras','22'],['Inclinación','64,5°'],['En órbita','28 jun. 2007 – 2 sep. 2025']],
    hist:[['2007-06-28','Despega del mismo silo que Genesis I. Las primeras señales llegan más de siete horas después.'],
      ['2009-04-23','Bigelow anuncia que pasó las 10 000 vueltas a la Tierra.'],
      ['2016-04-08','Lo aprendido vuela a la Estación Espacial Internacional: BEAM, un módulo inflable de la misma empresa que sigue ahí.'],
      ['2025-09-02','Cae a la atmósfera y se quema, dos meses después que su hermana.']],
    nota:'El interior es una recreación: la distribución de los objetos es aproximada.',
    src:[['Genesis II','https://en.wikipedia.org/wiki/Genesis_II_(space_habitat)'],['Space.com · el lanzamiento','https://www.space.com/missionlaunches/070628_genesis2_update.html'],['Registro de su reentrada','https://orbitalradar.com/register/2025-1442']] },

  { id:'haven', tab:'Haven Demo', name:'Haven Demo', k:'Empresa Vast · 2025', veh:'f9', site:'slc40', d:'2025-11-02', t0:'2025-11-05T15:00:00Z', alt:510, inc:45.4, dist:9, tam:3.6,
    intro:'No es una estación, sino su ensayo: un satélite de 1,2 m con los mismos equipos que usará Haven‑1, la primera estación privada, prevista para 2027. Voló tres meses para comprobar que todo funciona en el espacio.',
    act:[{ id:'ala', ico:'☀️', t:'Abrir el ala solar', x:'Se abrió como un acordeón cuatro minutos después de soltarse del cohete.' }, { id:'caida', ico:'🌊', t:'La caída controlada', x:'Al final encendió sus motores para caer en una zona sin gente del Pacífico Sur.' }],
    datos:[['Masa','≈ 550 kg'],['Cuerpo','1,2 m de ancho × 1 m'],['Ala solar','≈ 3,6 m · 1 100 W'],['Motores','3 Saiph y 24 de gas frío'],['Órbita','510 km · 45°'],['En órbita','2 nov. 2025 – 5 feb. 2026'],['Pruebas cumplidas','49']],
    hist:[['2025-11-02','Despega en un Falcon 9 junto con otros 17 satélites (misión Bandwagon‑4).'],
      ['2026-01-15','Prueba los motores Saiph y baja 170 km un lado de su órbita, con un encendido de unos 14 minutos.','enero de 2026'],
      ['2026-02-05','Último encendido: cae de forma controlada sobre el Pacífico Sur.'],
      ['2027-01-01','Vast prevé lanzar Haven‑1, la estación de verdad.','2027 (previsto)']],
    nota:'La forma del cuerpo está simplificada a partir de las medidas publicadas.',
    src:[['Vast · Haven Demo','https://vastspace.com/haven-demo'],['Vast · fin de la misión','https://vastspace.com/updates/haven-demo-mission-complete-successful-deorbit-validates-path-to-haven-1']] },
];
export const PROTO = Object.fromEntries(PROTOS.map(p => [p.id, p]));

// ---------- cohetes ---------- (tiempos aproximados de cada etapa)
export const VEH = {
  titan: { name:'Titan IIIC', x:'Un misil Titan II con dos cohetes laterales de combustible sólido y una etapa superior, la Transtage.', tEnd:512,
    ev:[[0,'Despegue: empujan solo los dos cohetes laterales'],[60,'Presión dinámica máxima'],[105,'Se encienden los motores centrales, ya en vuelo'],[120,'Se sueltan los dos laterales'],[255,'Se separa la primera etapa'],[460,'Se apaga la segunda etapa'],[466,'La cápsula Gemini se suelta para volver a la Tierra'],[485,'La etapa Transtage lleva el laboratorio a su órbita']],
    prof:[[0,0,0],[60,13,.55],[120,50,1.8],[255,130,4.0],[460,185,7.2],[512,195,7.6]] },
  dnepr: { name:'Dnepr', x:'Un misil nuclear soviético R‑36M (la OTAN lo llamaba «Satán») convertido en cohete. Mide 34 m.', tEnd:520,
    ev:[[0,'Un cañonazo de gas lo empuja fuera del silo, con los motores apagados'],[2,'Se encienden los motores, ya en el aire'],[60,'Presión dinámica máxima'],[110,'Se separa la primera etapa'],[190,'Se suelta la cubierta'],[295,'Se separa la segunda etapa'],[300,'La tercera etapa sigue sola con poco empuje: la Genesis se suelta unos 14 minutos después del despegue']],
    prof:[[0,0,0],[60,15,.7],[110,58,2.9],[190,150,4.6],[295,270,6.9],[520,420,7.4]] },
  f9: { name:'Falcon 9', x:'El cohete reutilizable de SpaceX. Mide 70 m.', tEnd:515,
    ev:[[0,'Despegue: 9 motores Merlin'],[72,'Presión dinámica máxima'],[145,'Se separa la primera etapa, que vuelve a aterrizar'],[153,'Se enciende la segunda etapa'],[195,'Se suelta la cubierta'],[505,'Se apaga la segunda etapa. Haven Demo se suelta más tarde, en su órbita final']],
    prof:[[0,0,0],[72,13,.5],[145,65,2.2],[195,110,2.6],[350,190,4.9],[505,215,7.6],[515,216,7.6]] },
};
// lat, lon, terreno, azimut
export const PADS = { lc40:[28.562,-80.577,'florida',107], yasny:[51.094,59.842,'steppe',43], slc40:[28.562,-80.577,'florida',53] };
export const SITES = { lc40:'Complejo 40, Cabo Cañaveral (Florida)', yasny:'Base de misiles de Dombarovski, cerca de Yasny (Rusia)', slc40:'Complejo 40, Cabo Cañaveral (Florida): la misma plataforma del MOL, 59 años después' };
