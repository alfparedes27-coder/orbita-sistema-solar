// Makemake y su luna oscura. Makemake: unos 1430 km, descubierto el 31 mar 2005 (Brown y su equipo), nombre de un dios rapanui.
// La luna (S/2015 (136472) 1): vista por el Hubble el 27 abr 2015, anunciada el 26 abr 2016; unos 175 km, muy oscura, unas 1300 veces más débil, a unos 22 250 km y 18 días por vuelta (datos de Wikipedia que conviene volver a revisar).
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Ortiz 2012 · Makemake tapando una estrella (Nature)", "https://doi.org/10.1038/nature11597"], ['Wikipedia · Makemake', 'https://en.wikipedia.org/wiki/Makemake'], ['NASA · El Hubble encuentra una luna de Makemake (2016)', 'https://science.nasa.gov/missions/hubble/hubble-discovers-moon-orbiting-the-dwarf-planet-makemake/']];
const RM = .715, RL = .0875, DL = 22.25;   // 1 unidad = 1000 km

/* ---------- 1 · lo que vio el Hubble ---------- */
const S1 = new THREE.Scene(); S1.background = new THREE.Color(0x000000);
const brillo = (r) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(r, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
const mk = new THREE.Sprite(new THREE.SpriteMaterial({ map:brillo(.12), blending:THREE.AdditiveBlending })); mk.scale.setScalar(4); S1.add(mk);
const lu = new THREE.Sprite(new THREE.SpriteMaterial({ map:brillo(.3), color:0xffffff, transparent:true, opacity:.25, blending:THREE.AdditiveBlending })); lu.scale.setScalar(.35); S1.add(lu);
let resta = false;
const t1 = { S:S1, brillo:0, k:'Lo que vio el Hubble', v:{ p:[0, 0, 14], t:[0, 0, 0], near:.1, far:100, min:6, max:40, k:1.6 },
  html:`<h3>Una lunita escondida en el brillo</h3><p><b>Makemake</b> es un planeta enano del cinturón de Kuiper, más allá de Neptuno. Lo encontró el equipo de <b>Michael Brown</b> en fotos del <b>31 de marzo de 2005</b>, cerca de la Pascua; por eso le pusieron el nombre de <b>Makemake</b>, el creador de la humanidad para el pueblo rapanui de la Isla de Pascua.</p><p>Por años no se le conoció ninguna luna. Pero en una foto del <b>Hubble</b> del 27 de abril de 2015 apareció un puntito pegado a él, unas <b>1300 veces más débil</b>. Se anunció el 26 de abril de 2016. Es <b>muy oscura</b>, como el carbón, y por eso se escondía en el brillo de Makemake, que es muy blanco.</p><p>Toca «Tapar el brillo» para verla mejor, como hacen los astrónomos con las fotos.</p>${kv({ 'Makemake': 'unos 1430 km', 'Descubierto': '31 mar 2005', 'Su luna': 'unos 175 km, muy oscura', 'Foto del Hubble': '27 abr 2015', 'Anuncio': '26 abr 2016' })}${nota('las fechas y los tamaños. Los datos de la luna salen de Wikipedia y conviene revisarlos con la NASA. La foto es un dibujo del efecto, no la del Hubble.')}${mas(['../sedna/', 'Sedna'], ['../', 'Plutón y New Horizons'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ta">Tapar el brillo</button>`,
  liga(){ $('ta').onclick = () => { resta = !resta; $('ta').textContent = resta ? 'Foto normal' : 'Tapar el brillo'; }; }, entra(){ resta = false; },
  paso(dt, s, a){ const f = s*2*PI/18/6; lu.position.set(Math.cos(f)*1.3, Math.sin(f)*.5, 0); mk.material.opacity = resta ? .08 : 1; mk.material.transparent = true; lu.material.opacity = resta ? .9 : .22;
    a.msg(resta ? 'Sin el brillo de Makemake' : 'Foto normal', resta ? 'Ahí está: la luna oscura.' : '¿La ves? Está casi tapada por el brillo.'); },
  etq:[['Makemake', '', V(0, 2.2, 0), null, 0], ['la luna', '', () => lu.position.clone().add(V(0, .5, 0)), () => resta, 0]] };

/* ---------- 2 · a escala ---------- */
const S2 = escena({ sol:[1, .2, .6], luz:3, cielo:.1, astros:6000 });
const mkm = mesh(new THREE.SphereGeometry(RM, 64, 32), mt(0xe8d9c4, .7), S2, 0, 0, 0), lum = mesh(new THREE.SphereGeometry(RL, 24, 16), mt(0x2a2622, .95), S2, DL, 0, 0);
S2.add(linea(Array.from({ length:129 }, (_, k) => V(Math.cos(k/128*2*PI)*DL, 0, Math.sin(k/128*2*PI)*DL)), 0x9a9fb3, .35));
const t2 = { S:S2, brillo:0, k:'A escala', v:{ p:[0, 18, 34], t:[4, 0, 0], near:.02, far:500, min:1, max:200, k:1.7 },
  html:`<h3>Lejos, chiquita y negra</h3><p>A escala, la luna de Makemake es una pelotita de unos <b>175 km</b> que gira a unos <b>22 000 km</b> de él. Daría una vuelta en unos <b>18 días</b>.</p><p>Makemake es de lo más blanco que hay (está cubierto de hielo), y su luna, de lo más oscuro. Saber cómo gira esa lunita sirve para calcular <b>cuánto pesa Makemake</b>.</p>${nota('los tamaños y la distancia, a escala. La órbita (unos 22 250 km y 18 días) es la que da Wikipedia y todavía no se conoce bien.')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ const f = s*.15; lum.position.set(Math.cos(f)*DL, 0, -Math.sin(f)*DL); a.msg('Makemake y su luna, a escala', 'Una vuelta en unos 18 días (aquí, acelerada).'); },
  etq:[['Makemake', '', V(0, 1.4, 0), null, 0], ['luna', '', () => lum.position.clone().add(V(0, .8, 0)), null, 0]] };

pagina({ hubble:t1, escala:t2 }, 'hubble');
