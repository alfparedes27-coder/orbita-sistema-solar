import { num } from '../../comun/pilotaje.js';
export const FALLAS = {
  choque:['Chocaste contra el suelo', x => `Bajabas a ${num(x.baja, 0)} metros por segundo. A 610 metros de altura hay que levantar la nariz y sostenerla hasta quedar casi horizontal.`],
  corto:['Te quedaste corto', x => `Tocaste ${num(-x.s, 0)} metros antes de la pista. Sin motores no hay forma de estirar el vuelo: hay que guardar altura y rapidez.`],
  largo:['Te pasaste de la pista', () => 'Llegaste con demasiada altura. No hay segunda vuelta: el transbordador no tiene con qué volver a subir.'],
  lado:['Te saliste de la pista', x => `Tocaste a ${num(Math.abs(x.c), 0)} metros del centro. La pista mide 91 metros de ancho y a los lados hay pasto y un canal.`],
  tren:['Las ruedas no estaban afuera', () => 'El tren tarda unos segundos en bajar y quedar trabado. La tripulación lo sacaba a unos 90 metros de altura.'],
  duro:['El golpe rompió el tren', x => `Bajabas a ${num(x.baja, 1)} m/s. Con este peso, el límite era 2,9.`],
  llantas:['Reventaron las llantas', x => `Tocaste a ${num(x.kt*1.852, 0)} km/h. Las llantas aguantaban hasta 417.`],
  cola:['Golpeaste con la cola', x => `La nariz iba ${num(x.pit, 0)}° hacia arriba. Con unos 15° la parte de atrás toca el suelo. Pasa cuando llegas muy lento.`],
  ala:['Una punta del ala tocó el suelo', x => `Tocaste con ${num(Math.abs(x.ban), 0)}° de inclinación. Hay que llegar con las alas niveladas.`],
};
export const HISTORIA = `<p><b>Un planeador de 92 toneladas.</b> El transbordador volvía de la órbita sin motores. Tenía un solo intento. Bajaba con una pendiente de 18 a 20 grados: los aviones comerciales bajan con 3.</p>
<p><b>Las tres partes del aterrizaje.</b> Primero, un gran giro para gastar la altura que sobra y quedar de frente a la pista. Después, la bajada empinada a unos 555 km/h. A 610 metros del suelo el comandante levanta la nariz, y la nave cambia toda esa rapidez por un planeo casi horizontal de un grado y medio.</p>
<p><b>El último vuelo del Discovery.</b> El 9 de marzo de 2011, Steve Lindsey lo posó en la pista 15 del Centro Espacial Kennedy a las 11:57:17 de la mañana. Vio la pista al salir de unas nubes. Eric Boe, el piloto, sacó el tren y después el paracaídas. La rueda de la nariz tocó 11 segundos más tarde y la nave se detuvo a los 57 segundos. Hoy está en un museo cerca de Washington.</p>
<p><b>No siempre salía perfecto.</b> Un informe de la NASA cuenta que, en los primeros 100 aterrizajes, uno de cada cinco tocó a una rapidez fuera de lo previsto.</p>`;
export const EXACTO = `<ul><li>Publicado: el peso del Discovery ese día, el ala, la pendiente, las rapideces, la altura para levantar la nariz y para sacar el tren, los límites de las llantas y del tren, el tamaño y la dirección de la pista, y los tiempos después de tocar.</li>
<li>Calculado por nosotros: la sustentación y la resistencia, ajustadas a esas cifras. Con ellas, el piloto automático toca a unos 345 km/h y se detiene en cerca de un minuto, como en la vida real.</li>
<li>Aproximado: por qué lado hizo el gran giro ese día, las nubes, los edificios, el detalle de la nave y el terreno. Las fotos de satélite son actuales, no de 2011.</li>
<li>La pantalla verde de la cabina está inspirada en la real, que usaba nudos y pies. Aquí usa kilómetros por hora y metros.</li>
<li>Ayuda del juego: en Aprendiz, al soltar los botones la nave sigue recta y en la recta final las alas se nivelan solas y te ayudan a quedar en el centro.</li></ul>`;
export const FUENTES = [
  ['NASA · cómo aterriza el transbordador en el Kennedy (en inglés)', 'https://www3.nasa.gov/centers/kennedy/pdf/167415main_LandingatKSC-08.pdf'],
  ['Manual de entrenamiento: entrada, aproximación y aterrizaje (en inglés)', 'https://www.ibiblio.org/apollo/Shuttle/Crew%20Training/Entry,%20TAEM%20and%20Approach%20Workbook.pdf'],
  ['NASA · tren de aterrizaje del transbordador (en inglés)', 'https://science.ksc.nasa.gov/shuttle/technology/sts-newsref/sts-gear.html'],
  ['Spaceflight Now · los tiempos del STS‑133 (en inglés)', 'https://spaceflightnow.com/shuttle/sts133/sts133status.html'],
  ['NASA · misión STS‑133 (en inglés)', 'https://www.nasa.gov/mission/sts-133'],
  ['NASA · informe sobre el control manual y los aterrizajes (en inglés)', 'https://ntrs.nasa.gov/api/citations/20150018603/downloads/20150018603.pdf'],
];
