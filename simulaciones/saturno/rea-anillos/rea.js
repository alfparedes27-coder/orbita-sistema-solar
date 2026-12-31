// ¿Rea tenía anillos? El anuncio de 2008 (Jones y otros, Science, con el instrumento MIMI de Cassini) y la búsqueda con fotos de 2010 que no los encontró (Tiscareno y otros).
// Radio de Rea 764 km; bandas propuestas a unos 1615, 1800 y 2020 km. El gráfico de electrones es un dibujo de la idea, no los datos.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, lim, mesh, M, mt, chico, chips, alElegir, grafico, LIENZO } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Jones 2008 · ¿Un halo de polvo en Rea? (Science)", "https://doi.org/10.1126/science.1151524"], ["Tiscareno 2010 · No hay anillos (GRL)", "https://doi.org/10.1029/2010GL043663"], ['Wikipedia · Los anillos de Rea', 'https://en.wikipedia.org/wiki/Rings_of_Rhea']];
const RR = 7.64;   // 1 unidad = 100 km
const rea = new THREE.Mesh(new THREE.SphereGeometry(RR, 96, 48), mt(0xbdb8ae, .9));
const BANDAS = [16.15, 18, 20.2];

/* ---------- 1 · la pista de 2008 ---------- */
const S1 = escena({ sol:[1, .3, .4], luz:3, cielo:.2, astros:6000 }), r1 = rea.clone(); S1.add(r1);
const anillos = BANDAS.map(r => { const m = new THREE.Mesh(new THREE.RingGeometry(r - .25, r + .25, 128), new THREE.MeshBasicMaterial({ color:0xffe0a0, transparent:true, opacity:.45, side:THREE.DoubleSide, depthWrite:false })); m.rotation.x = -PI/2; S1.add(m); return m; });
const disco = new THREE.Mesh(new THREE.RingGeometry(RR + .5, 59, 128), new THREE.MeshBasicMaterial({ color:0xffe0a0, transparent:true, opacity:.06, side:THREE.DoubleSide, depthWrite:false })); disco.rotation.x = -PI/2; S1.add(disco);
const cas = punto(0xffffff, 1.2, true); S1.add(cas); let ver = true;
const caida = (x) => Math.abs(x) < RR ? .1 : 1 - (Math.abs(x) < 59 ? .25*(1 - Math.abs(x)/59) : 0) - BANDAS.reduce((s, b) => s + .35*Math.exp(-(((Math.abs(x) - b)/.6)**2)), 0);
const t1 = { S:S1, brillo:0, k:'La pista', v:{ p:[30, 45, 70], t:[0, 0, 0], near:.05, far:5000, min:12, max:400, k:1.7 },
  html:`<h3>Una luna con anillos… ¿o no?</h3><p>En 2005, la nave <b>Cassini</b> pasó cerca de <b>Rea</b>, la segunda luna más grande de Saturno, y su instrumento <b>MIMI</b> notó algo raro: a ciertas distancias de Rea faltaban <b>electrones</b>, como si algo los estuviera tragando.</p><p>En <b>marzo de 2008</b> los científicos de MIMI publicaron una idea: Rea podía tener un <b>disco de polvo</b> y <b>tres anillos finitos</b> dentro de él. Sería la primera luna con anillos.</p><p>Pero era una pista <b>indirecta</b>: nadie había <b>visto</b> esos anillos.</p>${kv({ 'Rea': '1528 km de ancho', 'Anillos propuestos': 'a unos 1615, 1800 y 2020 km del centro', 'Anuncio': 'marzo de 2008, revista Science' })}${LIENZO('ge', 110, 'Electrones medidos al pasar')}${nota('las distancias propuestas y las fechas. El gráfico es un dibujo de la idea (menos electrones donde estarían los anillos), no los datos reales.')}${mas(['../tetis/', 'Tetis y su cicatriz'], ['../lunas/', 'Las lunas de Saturno'])}${fuentes(F)}`,
  mandos:`<button class="chip" id="vr">Ocultar los anillos</button>`,
  liga(){ $('vr').onclick = () => { ver = !ver; $('vr').textContent = ver ? 'Ocultar los anillos' : 'Mostrar los anillos propuestos'; }; }, entra(){ ver = true; },
  paso(dt, s, a){ anillos.forEach(m => m.visible = ver); disco.visible = ver; const u = ((s/10) % 1)*2 - 1, x = u*70; cas.position.set(x, 0, 2); r1.rotation.y = s*.02;
    const pts = []; for (let k = -70; k <= x; k += .5) pts.push([k, caida(k)]); const c = $('ge'); if (c) grafico(c, { x:[-70, 70], y:[0, 1.1], ex:[[-50, '−5000 km'], [0, 'Rea'], [50, '+5000 km']], ey:[[0, '0'], [1, 'normal']], tx:'', ty:'electrones' }, [{ p:pts, c:'#ffb547' }]);
    a.msg('La pista de MIMI (2005)', 'Al cruzar cerca de Rea, bajaban los electrones. ¿Los tragaba polvo invisible?'); },
  etq:[['Rea', '', V(0, RR + 1.5, 0), null, 0], ['Cassini', '', () => cas.position.clone().add(V(0, 2, 0)), null, 0]] };

/* ---------- 2 · la búsqueda de 2010 ---------- */
const S2 = escena({ sol:[-.2, .2, -1], luz:4, cielo:.05, astros:6000 }), r2 = rea.clone(); S2.add(r2);
const fant = BANDAS.map(r => { const m = new THREE.Mesh(new THREE.RingGeometry(r - .25, r + .25, 128), new THREE.MeshBasicMaterial({ color:0xffe0a0, transparent:true, opacity:.0, side:THREE.DoubleSide, depthWrite:false })); m.rotation.x = -PI/2 + .05; S2.add(m); return m; });
let busca = false, tb = 0;
const t2 = { S:S2, brillo:0, k:'La búsqueda', v:{ p:[4, 6, 70], t:[0, 0, 0], near:.05, far:5000, min:12, max:400, k:1.7 },
  html:`<h3>Mirar a contraluz… y no ver nada</h3><p>Para comprobarlo, el equipo de las <b>cámaras</b> de Cassini preparó una prueba. El polvo finito se ve mejor <b>a contraluz</b>, como el polvo en un rayo de sol que entra por la ventana. Así que fotografiaron a Rea con el Sol detrás, justo de canto, donde estarían los anillos.</p><p>El <b>2 de marzo de 2010</b> Cassini sacó las fotos. En agosto de 2010 dieron el resultado: <b>no había anillos</b>. Si hubiera, se habrían visto.</p><p>Lo de los electrones sigue sin explicación. Pero la idea de los anillos quedó descartada: así se corrige la ciencia, con una prueba que podía darle o quitarle la razón.</p>${kv({ 'Fotos a contraluz': '2 mar 2010', 'Resultado': 'agosto de 2010: no hay anillos', 'Lo de los electrones': 'sigue sin explicar' })}${nota('las fechas y el resultado. La escena a contraluz es un dibujo.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="bu">Buscar los anillos</button>`,
  liga(){ $('bu').onclick = () => { busca = true; tb = 0; }; }, entra(){ busca = false; tb = 0; },
  paso(dt, s, a){ tb += dt; fant.forEach(m => m.material.opacity = busca && tb < 2.5 ? .25*(1 - tb/2.5) : 0); r2.rotation.y = s*.02;
    a.msg(busca ? (tb < 2.5 ? 'Aquí deberían brillar…' : 'Nada: no hay anillos') : 'Rea a contraluz', busca ? (tb < 2.5 ? 'Si hubiera polvo, a contraluz se vería claro.' : '2 de marzo de 2010: las fotos no muestran ningún anillo.') : 'Con el Sol detrás, el polvo fino brillaría. Toca «Buscar los anillos».'); },
  etq:[['Rea', '', V(0, RR + 1.5, 0), null, 0]] };

pagina({ pista:t1, busqueda:t2 }, 'pista');
