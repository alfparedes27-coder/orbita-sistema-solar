# Órbita · Sistema Solar 3D

Simulador del sistema solar en 3D hecho en una sola página HTML, pensado para aprender jugando.

**Ábrelo aquí:** https://alfparedes27-coder.github.io/orbita-sistema-solar/

## Qué incluye

- Planetas, planetas enanos, las 115 lunas de Júpiter con órbita conocida, 17 lunas de otros mundos, cometas y visitantes interestelares con órbitas de JPL (Small-Body Database y elementos keplerianos).
- Naves con trayectorias reales de JPL Horizons: Voyager 1 y 2, New Horizons, Pioneer 10 y 11, Cassini, Juno, Parker Solar Probe, Europa Clipper y el telescopio James Webb.
- El cielo visto desde Ecuador (Quito, Guayaquil, Cuenca, Galápagos…) con 5 000 estrellas reales y las 88 constelaciones.
- Eclipses de Sol y de Luna de 1990 a 2060, con su visibilidad desde cada ciudad.
- Sombras entre cuerpos en el mapa, en las dos escalas (31 dic 2026): la sombra de cada luna grande sobre su planeta (Ío sobre Júpiter, la Luna sobre la Tierra…),
  cada luna en la sombra de su planeta y la sombra de los anillos sobre Saturno. Tamaño y hora reales: se agranda junta la geometría real al tamaño del dibujo.
  Halo de atmósfera con crepúsculo (Tierra, Venus, Marte, Titán y los gigantes; grosor exagerado para que se vea), relieve de la Luna con el mapa LOLA
  (exagerado unas 8 veces) y escarcha de CO2 de cada estación en los polos de Marte (borde aproximado a partir de CRISM, Brown y colegas, 2014).
- Satélites alrededor de la Tierra, estrellas vecinas, la nube de Oort y un modelo de la Vía Láctea.
- Un video corto y narración en voz alta para cada objeto.

## Fuentes y librerías

- Efemérides: NASA/JPL Horizons y Small-Body Database.
- Luna y eclipses: [Astronomy Engine](https://github.com/cosinekitty/astronomy) (Don Cross, MIT).
- `otro-cielo/`: [HYG Database 4.1](https://github.com/astronexus/HYG-Database) (David Nash, CC BY-SA 4.0); `estrellas.bin` y `cielo3d.json` son derivados y conservan esa licencia. `centro.bin` es una simulación propia.
- `otras-luces/`: Haslam et al. 1982 (radio), HI4PI 2016 (hidrógeno), WISE/NASA/JPL-Caltech/UCLA e IRAS/NASA, 2MASS/IPAC/Caltech/UMass, ESA/Gaia/DPAC, ROSAT/MPE y NASA/DOE/Fermi LAT.
- `modelos/lejanos.js` (primer plano de estrellas, púlsares, agujeros negros y Sagitario A* en el mapa principal): radios, temperaturas y órbitas publicados. Altair: Bouchaud et al. 2020; Vega: Monnier et al. 2012; Polaris: Evans et al. 2024; Betelgeuse y Siwarha: Joyce et al. 2020 y Howell et al. 2025 (detección por confirmar); Sirio y Proción: Bond et al.; Alfa Centauri: Akeson et al. 2021; TRAPPIST‑1: Agol et al. 2021; estrellas S: GRAVITY 2020 y Gillessen et al. 2017. Las superficies, los chorros y los filamentos son dibujados.
- `nebulosas/`: nubes esculpidas por nosotros con la geometría de O'Dell 2009/2020 y Pabst 2019 (Orión), McLeod 2015 (Pilares) y NASA (Carina); la ionización se calcula por estrella. `homunculo.webp` es el modelo público «Eta Carinae Homunculus Nebula» de NASA 3D Resources (Steffen et al. 2014) convertido en volumen.
- `viaje/`: `datos.json` y `estrellas.bin` reúnen las posiciones de `mas-alla/`, `grupo-local/`, `laniakea/` y `universo/` y el catálogo HYG 4.1 (CC BY-SA 4.0); órbitas de los planetas con los elementos medios de JPL. `volver.js` devuelve al viaje a quien se bajó en una parada.
- `voyager/`: modelo procedural propio (`nave.js`) con medidas de NASA/JPL; posiciones de las piezas tomadas de «Voyager Probe (B)», NASA 3D Resources (dominio público). Datos técnicos cotejados con MSreeGaneshNaik/voyager-anatomy (MIT) y estado de los instrumentos de NASA (15 oct 2026).
- `disco-de-oro/`: tapa redibujada a partir de NASA y de la lectura del mapa de púlsares de W. R. Johnston; los saludos y los sonidos se reproducen desde la cuenta oficial de la NASA en SoundCloud (no se copian). Los comienzos sintetizados son de obras de dominio público: la gavota de Bach se transcribió de Mutopia (Hajo Dezelski, CC BY-SA 4.0) y «The Fairie Round» de la edición de Allen Garvin.
- `pulsares/`: catálogo ATNF de púlsares (Manchester et al. 2005, v2.9.0 a través de Stellarium y la copia de PRESTO); `pulsares.json` une los dos y corrige periodos con la unidad equivocada. Magnetares: arXiv 2603.09608 y Kaspi y Beloborodov 2017.
- `supernovas/`: fechas, duraciones y brillos de Green y Stephenson 2003; cielos calculados con Astronomy Engine. Las nubes están esculpidas por nosotros con su tamaño medido.
- `t-coronae/`: órbita y masas publicadas; ventanas de la próxima explosión de arXiv 2607.15245. **Si explota, cambiar los textos de esta página.**
- `ondas-gravitacionales/`: parámetros de LIGO/Virgo/KAGRA; la espiral usa la fórmula de Einstein simplificada, sin giro de los agujeros.
- `lentes/`: masas calculadas con el radio de Einstein y las distancias publicadas; las galaxias son dibujos deformados por la lente.
- `medir-universo/`: paralajes y magnitudes publicadas; constante de Hubble de la Red de Distancias Locales (A&A 708, A166, 2026).
- `atomos/`: orígenes aproximados según Johnson 2019 (Science) y Kobayashi et al. 2020 (arXiv 2008.04660).
- `caer/`: rayos de luz integrados con la métrica de Schwarzschild (coordenadas de Painlevé‑Gullstrand); disco y cielo dibujados.
- `foto-agujero/`: coordenadas de los observatorios del EHT; reconstrucción propia por mínimos cuadrados con positividad, sin ruido. Tierra: Solar System Scope (CC BY 4.0).
- `betelgeuse/`: distancia y brillo estimados (Sky & Telescope, Joyce et al. 2020); cielo con Astronomy Engine. Actualizar si explota.
- `galaxias-comidas/`: potencial de la Vía Láctea simplificado (220 km/s); entradas ilustrativas.
- `cumulo-globular/`: perfil de densidad de Omega Centauri con muestra al azar; Häberle et al. 2024.
- `planetas-gaia/`: posibles planetas de Gaia DR4 (#mapa, #bamboleo). `datos.json` lo hace `tools/hornear_gaia_planetas.py` con la acción «Datos cotejados con otras fuentes», que cada lunes compara el mapa con el IMCCE (`datos/revision-paris.json`) y revisa las fuentes (`datos/revision-fuentes.json`).
- `pleyades/`: posiciones y magnitudes de catálogo; profundidad individual ilustrativa; Orlove et al. 2000.
- `energia-oscura/`: resultados de DESI y DES hasta julio de 2026. **Revisar cuando salga el análisis de cinco años de DESI (previsto para 2027).**
- `primeras-galaxias/`: récord al 23 dic 2026: MoM‑z14 (z = 14,44). **Revisar si aparece otra más lejana.**
- `agujero-gira/`: geodésicas de Kerr integradas en el sombreador; giros publicados (muy inciertos). M87: Cui et al. 2023 y arXiv 2612.06406.
- `estrellas-gigantes/`: radios publicados; Stephenson 2‑18 con el valor revisado en 2026 (≈ 1 840 soles).
- `burbujas/`: tamaños de Fermi y eROSITA; crecimiento simplificado. El origen sigue en discusión.
- `quimica-espacial/`: geometrías moleculares redondeadas; frecuencias de reposo de CDMS.
- `iman-galaxia/`: campo simplificado a partir de Jansson y Farrar 2012, sin turbulencia.
- `forma-galaxia/`: `cumulos.json` sale del catálogo de Harris (2010) que usa `mas-alla/`.
- `magallanes/`: posiciones y distancias reales de las dos nubes; la corriente es aproximada. Tarántula dibujada con `volumen()`. Cielo con Astronomy Engine.
- `andromeda/`: disco, anillos y tamaños reales; el centro doble son órbitas de Kepler alrededor de 1,4e8 soles.
- `chorros/`: distancias de los nudos de M87 como se ven en el cielo (1″ = 266 años luz); velocidad aparente con la fórmula exacta.
- `galaxias-apuros/`: viento de M82 medido por XRISM (2026); la medusa integra gas con la gravedad de la galaxia y el empuje del viento (Gunn y Gott 1972).
- `galaxias-fantasma/`: dispersiones publicadas; masa con el estimador de Wolf. **Revisar: el origen de la fila de DF2, DF4 y DF9 sigue en discusión.**
- `casi-luz/`: aberración y Doppler exactos sobre las 5 044 estrellas de `datos/cielo.json`; cohete a 1 g con las ecuaciones exactas.
- `gusano/`: hipotético. Rayos de luz en la métrica de Ellis; garganta de Einstein‑Rosen simplificada.
- `neutrones-dentro/`: profundidades y densidades aproximadas; la pasta es teoría.
- `enanas-cristal/`: dinámica molecular en 2D con repulsión apantallada; tiempos aproximados.
- `wolf-rayet/`: WR 140 con su órbita (7,93 años, e = 0,8993); WR 104 con 241 días.
- `ss433/`: modelo cinemático publicado (0,2647 c, 162,4 días).
- `burbuja-local/`: siete nubes en su lugar real; crecimiento según Zucker 2022. **La edad está en discusión (Romano 2025).**
- `brazos/`: brazos materiales, onda de densidad y contagio de estrellas (Gerola y Seiden 1978).
- `quinteto/`: distancias reales, comprimidas en el dibujo; choque simplificado.
- `galaxias-raras/`: tamaños publicados, redondeados; la cara que no vemos es supuesta.
- `perseo/`: si bemol 57 octavas abajo (≈ 9,6 millones de años por vibración).
- `neutrinos/`: IceCube: 5,7 sigmas en julio de 2026. Puntos simulados.
- `lisa/`: órbitas a primer orden; espiral de ondas newtoniana. Lanzamiento previsto hacia 2035.
- `telescopios/`: **Revisar:** Roman empieza su ciencia en enero de 2027 y el ELT, en 2029‑2030.
- `agujeros-negros/`: Gaia Collaboration, Mazeh et al. 2026 (arXiv 2612.04279) y las fuentes citadas en la página; mapa de Ecuador de Natural Earth (dominio público).
- Estrellas y constelaciones: [d3-celestial](https://github.com/ofrohn/d3-celestial) (Olaf Frohn, BSD), catálogo Hipparcos.
- Gráficos 3D: [three.js](https://threejs.org) (MIT).
- Mapas de los planetas y anillos de Saturno: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0).
- Lunas galileanas: [Björn Jónsson](https://bjj.mmedia.is/data/planetary_maps.html), a partir de datos NASA/PDS. Luna: NASA LRO/LROC. Marte: NASA/USGS Viking.
  Titán, Encélado, Tritón, Plutón y Caronte: NASA/JPL y New Horizons (dominio público).
- Relieve de la Luna: altímetro láser LOLA de la sonda LRO, del CGI Moon Kit de NASA SVS (dominio público).
- Edificios y puntos de interés de los sitios de lanzamiento: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL).

## Cómo está organizado

- `nav.js` y `nav.css`: la puerta única «Ir a…» (buscador + 16 mundos). Leen `datos/catalogo.js`, que genera `python tools/generar-catalogo.py`
  con el título y la descripción de cada página más `tools/catalogo-curado.json` (palabras clave, enlaces directos `anclas` y `parecidos`: qué mostrar
  cuando piden algo que el sitio todavía no tiene). Enlaces: `#ir` y `#ir=saturno`. **Después de crear una página, vuelve a generar el catálogo.**
- `index.html`: el simulador. Los datos pesados (efemérides JPL, catálogo de estrellas, mapa de las simulaciones) están en `datos/`
  y las texturas en `simulaciones/tex/`; se descargan aparte, se guardan en caché y los mapas de los planetas llegan en segundo plano.
- `index.html` · objetos lejanos (`kind:'nstar'`): `CERCA` fija los tres niveles (Cerca, su sistema, Lejos) y `modelos/lejanos.js` los dibuja a escala real en su propia escena. La barra `#lejos` da el regreso («← Sistema solar»)
  y guarda `{lejos:id}` en el historial para que «atrás» también regrese. **Un objeto nuevo necesita fila en `CERCA`, en `LJ_NOTA` y en `OBJ` del módulo.** Los enlaces a simulaciones llevan `?desde=id` y `viaje/volver.js` los devuelve al objeto.
- `simulaciones/`: una carpeta por simulación. Las tres cabinas (Dragon, Soyuz, Starliner) comparten `simulaciones/cabina/comun.js`
  y los recorridos por sitios de lanzamiento (Baikonur, Cabo Cañaveral, Starbase) comparten el motor `simulaciones/sitio/motor.js` y `sitio.css`:
  cada página sólo contiene sus datos, su nave y su misión.
- `simulaciones/comun/gpu.js`: ayudas para que las páginas 3D no gasten de más. `moverLinea` mueve una línea sin pedir memoria nueva en cada cuadro
  (usarla en vez de `setFromPoints` dentro del bucle), `soltar` y `vaciar` liberan la memoria de los modelos que se quitan, y `sombraPerezosa` solo
  rehace el mapa de sombras cuando algo que da sombra, o la luz, se movió.
- `simulaciones/cabina/mandos.js`: mandos interactivos de las cabinas (interruptores, botones iluminados, teclados, perillas,
  manijas EJECT y de aborto), pantallas con encendido y páginas extra, y todos los sonidos sintetizados con Web Audio.
- `simulaciones/marte/rovers.js`: «Explorar el rover»: modelo 3D detallado, despiece por piezas con explicación, recorrido animado
  con suspensión rocker‑bogie y ficha de lanzamiento y llegada. Se añaden rovers de dos en dos. Los módulos fijos (Viking 1 y 2, Phoenix, InSight) y los que fallaron (Mars 2, 3 y 6, Beagle 2,
  Mars Polar Lander, Schiaparelli, con la reconstrucción de «Qué pasó»).
  El mismo visor tiene un entorno lunar y se abre desde el mapa de la Luna: Luna 9, Surveyor 3, Chang'e 3 con Yutu y Chang'e 4 con Yutu‑2
  (su CSS está en `simulaciones/marte/rovers.css`)
  usan el mismo visor: en «En acción» su brazo trabaja con cinemática inversa (la zanja con hielo, o SEIS, el escudo y el topo con el sismograma en vivo).
- `simulaciones/luna/`: mapa 3D de la Luna con relieve LOLA y la cara oculta; fichas completas (modelo 3D, cómo funciona, historia con fuentes y animación del alunizaje) de Apollo 11 a 17, Luna 9, 13, 16, 17, 20, 21 y 24, Surveyor 1, 3, 5, 6 y 7 (Surveyor 3 con sus dos rebotes, la pala y el eclipse visto desde la Luna), Chang'e 3 a 6, Chandrayaan‑3, SLIM, Odysseus (IM‑1), Blue Ghost 1 y Athena (IM‑2), y de los impactos de Luna 2, Ranger 7, 8 y 9, LCROSS (con la etapa Centaur y el agua de Cabeus), Beresheet, Vikram de Chandrayaan‑2, Hakuto‑R M1, Luna 25 y Ranger 4 (animación del choque con cráter o mancha, restos, destello y polvo; tras el choque la cámara mira al cráter); `paseo/` (caminata del Apolo 11 y rover del Apolo 17),
  `lunojod/` (el Lunojod 1 manejado desde la Tierra con 1,3 s de retraso y TV de una imagen cada pocos segundos) y
  `fases/` (la Luna de cada noche desde Ecuador, por qué cambia y los próximos eclipses, todo calculado con Astronomy Engine) y
  `regreso-libre/` (Apolo 13 y Artemis II por detrás de la Luna, con trayectorias integradas por `tools/hornear_regreso_libre.py`
  y desafíos: encender el Aquarius, la «caja de correo», el encendido a mano y el pilotaje de Orión junto a su etapa).
- `simulaciones/jpl/campus/`: el JPL en 3D con el motor de `sitio/` (`CFG.home.h` = altura del suelo en la vista general, para sitios que no están al nivel del mar).
  `simulaciones/jpl/index.html`: plano SVG hecho con los edificios de OpenStreetMap y diagramas. `simulaciones/jpl/sagan/`: museo imaginario de Carl Sagan, 18 estaciones (lista `E`: una estación = una entrada).
  Sus salas `sagan/disco/` (arma tu disco, 60 s, todo queda en el navegador) y `sagan/taller/` (cinco experimentos de pensamiento crítico) comparten `sagan/salas.css`.
- `simulaciones/jpl/`: visita al JPL de la NASA. `trajes/` es la sala de trajes espaciales: línea del tiempo en 3D con modelos
  procedurales (tela con relieve de hilos, metal, visores con transparencia real), qué es cada pieza, capas, datos y fuentes.
  Están 15 trajes: SK‑1, Mercury, Berkut, Gemini G4C, Apollo A7L, Yastreb, Krechet‑94, Sokol KV‑2, Orlan‑MKS, EMU, ACES, Feitian, SpaceX, Boeing «azul» y AxEMU.
- `simulaciones/starbase/`: Starbase (Texas) en 3D: los cohetes de SpaceX en fila con su historia, la torre con los palillos,
  una galería para recorrer a pie (Dragon, motores, aletas, losetas, Starlink, trajes) y la línea del tiempo de Tesla.
  `starbase/dragon/`: el interior de la Crew Dragon, desde los asientos.
  `starbase/ciudad/`: la ciudad de Starbase sobre el mapa satelital real, con el motor de `sitio/` y los edificios de OpenStreetMap
  (torres de las plataformas 1 y 2, Starship V3, Starhopper, B12 y S20 son modelos propios). En el mapa de la Tierra está en la región de Texas.
  Botón «Vuelo 16» (`#vuelo16`, `#orbita`, `#captura-nave`): tres etapas que se siguen solas, con las horas publicadas del vuelo 16 (dic 2026). Las capturas van sobre el mapa
  real (gancho `CFG.onFrame` de `sitio/motor.js`); la órbita la dibuja `starbase/comun/orbita.js` en el mismo lienzo (gancho `CFG.dibuja`: si devuelve `true`, el mapa descansa).
  `orbita.js`: `ruta()` da latitud, longitud y altura en cada segundo (órbita circular con J2) y `vista()` pinta la Tierra girando debajo. Con 26,17° de inclinación y 275 km la nave
  vuelve a pasar por Starbase a la hora publicada; la trayectoria de subida y la frenada son aproximadas.
  `starbase/megabay/`: el interior de la Megabay 1 (recreación aproximada): apilado, soldadura, grúa, los 33 Raptor y la salida.
  `starbase/megabay-2/` y `starbase/gigabay/`: los otros dos interiores. Comparten `starbase/comun/fabrica.js` (nave V3 por secciones, propulsor, grúa, soportes,
  cámara, etiquetas; `serie()` junta un modelo y lo repite, así 24 vehículos se dibujan en unas 40 llamadas) y la ficha de `cometas/comun.css` y `comun.js`.
  Publicado: puestos, mesa giratoria, orden y anillos de las secciones, altura, 24 puestos, pasillos y fechas. Supuesto: anchos, plataformas, puesto de cada nave y
  la maniobra de acostar el Booster 24. La pestaña «Cuando esté llena» es una proyección. Las fechas de la Gigabay (`HITOS`) hay que ponerlas al día.
  `starbase/reabastecer/` (`#porque`, `#encuentro`, `#trasvase`, `#cuenta`): el trasvase de propelente en órbita, previsto para 2027. `cuentas.js` tiene los tanques, la ecuación del cohete y los
  viajes con evaporación; la Tierra del fondo es `planeta()` de `starbase/comun/orbita.js` con su propia cámara. Los tiempos, el peso vacío y la evaporación son supuestos.
- `simulaciones/luna/starship/` (`#fuera`, `#dentro`, `#elevador`, `#alunizaje`, `#plan`): el Starship lunar (HLS). `modelo.js` separa lo publicado (tamaño, orden de los pisos, esclusas, elevador) de lo imaginado
  (muebles, literas, número de patas y de motores pequeños); el terreno es inventado, con el Sol bajo del polo sur.
- `simulaciones/cabo-canaveral/barcaza/` (`#volar`, `#demo`): minijuego del aterrizaje del Falcon 9 en el mar sobre `comun/partida.js`. `vuelo.js` es la física: un motor al mínimo ya empuja el doble del peso, así que se enciende una vez;
  `frena(pot)` dice a qué altura se detendría. `simulaciones/comun/falcon9.js` tiene el Falcon 9 (patas y rejillas móviles), la segunda etapa, la cofia y la Dragon por piezas, para reutilizar.
- `simulaciones/omelek/` (`#isla`, `#uno`, `#dos`, `#tres`, `#cuatro`): los cuatro primeros vuelos del Falcon 1. `choque.js` es el modelo simple del vuelo 3 (el empuje que quedaba al apagar el motor): con 1,5 s chocan y desde ≈ 3 s se separan.
  La isla está dibujada (no usa fotos de satélite); la órbita del vuelo 4 sale de `starbase/comun/orbita.js`.
- `simulaciones/starbase/fallas/` (`#varilla`, `#botella`, `#valvula`, `#nitrogeno`): cuatro accidentes reconstruidos. Cada caso es una función que devuelve `{ G, luz, dur, cam, paso(t), dice }`: `cam` son claves de cámara `[t, desde, hacia]` y las piezas ampliadas están a y = 400.
- `simulaciones/cabo-canaveral/escape/` (`#real`, `#tu`): el escape de la Crew Dragon del 19 ene 2020, o en el segundo que quiera la persona. `vuelo.js` integra la subida, los SuperDraco y los paracaídas: a los 84 s salen 39 km y 3,3 g (real 42 y 3,5)
  y el agua a los 8 min 48 s (real 8 min 54 s). El mar y el cielo son `cieloMar()` de `cabo-canaveral/barcaza/mundo.js`.
- `simulaciones/polaris-dawn/` (`#orbita`, `#aire`, `#caminata`): Polaris Dawn (sept 2024). Órbitas de Kepler de 190 × 1 200, 1 400 y 737 km; el globo sigue la ley de Boyle y el agua, la fórmula de Antoine. El Skywalker, la escotilla y los trajes son aproximados.
- `simulaciones/telescopios/`: `webb/`, `hubble/`, `roman/` y `chandra/`. `modelos.js` tiene los cuatro telescopios en metros (los usa también `modelos/naves.js` en el mapa) y `comun.js`, la luz, el taller de partes y la barra de pasos. En el mapa, Chandra usa `elip` (elementos de mayo de 2026) y Roman comparte `jwstState` con el Webb; los dos halos de L2 son ilustrativos.
- `simulaciones/estaciones/final/`: el final de la Estación Espacial. `final.js` usa el modelo de `../iss/modelo.js` (se despieza en vivo en «La caída») y `caida.js` calcula, sin gráficos, la órbita con el giro de la Tierra, el rastro de los pedazos y si cae en la zona sin gente (máscara `simulaciones/tex/tierra-mascara.png`). Si se firma la ley H.R. 7273 (hasta septiembre de 2032) o cambia el calendario, actualizar `TX.plan` y la curva `CUR`.
- Starman (`starman` en `CRAFT`, `datos/efemerides.json` y `modelos/naves.js`): 174 vectores de estado cada 90 días o menos, de 2018 a 2050. Salen de 12 posiciones de JPL Horizons (−143205, solución 11) unidas con una integración propia (planetas DE421); el cierre entre posiciones es menor de 85 000 km y los pasos por Marte (2020, 2035) y la Tierra (2047, 2050) coinciden con la tabla de JPL. El auto es genérico a propósito.
- `simulaciones/starlink/`: Starlink por dentro. `red.js` (sin gráficos) tiene la red ordenada, quién ve a quién, el camino más corto de la luz y los tiempos por fibra; `starlink.js`, las cuatro vistas. Las cifras (13 122 lanzados, 11 177 en órbita al 6 dic 2026, y los grupos `GR`) hay que ponerlas al día de vez en cuando.
- `simulaciones/vandenberg/`: la base de California con el motor de sitio. El vuelo «falcon» usa `foco` y `alPaso` para seguir a la primera etapa hasta la LZ‑4 (camino `vuelta`, aproximado). Al día: SLC‑6 está en obras desde junio de 2026; cuando salga el primer Falcon de ahí o el primer Vulcan de la SLC‑3E, actualizar sus fichas.
- `tools/turno.py`: el turno para publicar cuando varios chats trabajan a la vez (ver `CLAUDE.md`). Usa la rama `turno`, que solo guarda un aviso.
- `simulaciones/satelites/`: todos los satélites en vivo. `vivos.bin` (órbitas de hoy) e `historia.bin` (todo lo lanzado desde 1957) los hace `tools/hornear_satelites.py` con datos de CelesTrak; el flujo `.github/workflows/satelites.yml` los rehace solo el 1 y el 15 de cada mes, y la página baja lo último si la copia tiene más de 7 días. `orbitas.js` lee y mueve (error típico: 10 km); `satelites.js`, las cuatro vistas `#vivo`, `#cielo`, `#anios`, `#basura`.
- `simulaciones/comun/historia.js`: piezas de las diez páginas de historia (cielo, suelo, planeta, personas con gestos, nubes, estallidos, Apolo) sobre el motor `sriharikota/misiones.js`. Si la barra salta varios pasos, repite la última cámara.
- `simulaciones/luna/apolo-8/` (`#viaje`, `#motor`, `#foto`), `estaciones/apolo-soyuz/` (`#acople`, `#aire`, `#eclipse`), `baikonur/gigantes/` (`#n1`, `#motores`, `#buran`) y `cabo-canaveral/challenger-columbia/` (`#frio`, `#challenger`, `#columbia`, `#cambios`; no se muestra la destrucción y los siete nombres se colocan según la pantalla para que siempre se vean).
- `simulaciones/tierra/goddard/` (`#vuelo`, `#dentro`, `#vacio`) y `tierra/saltos/` (`#salto`, `#tres`, `#tuyo`): `fisica.js` calcula la caída con el aire real; da 988, 1358 y 1322 km/h para Kittinger, Baumgartner y Eustace.
- `simulaciones/tierra/mision-geodesica/` (`#forma`, `#triangulos`, `#grado`) y `tierra/pegaso/` (`#satelite`, `#historia`, `#ahora`; usa `satelites/orbitas.js` y `vivos.bin`, satélites 39151 y 39441).
- `simulaciones/meteoros/explosiones/` (`#cheliabinsk`, `#tunguska`, `#laboratorio`, con las fórmulas de Collins et al. 2005) y `tierra/chicxulub/` (`#impacto`, `#crater`, `#despues`).
- `simulaciones/comun/sondas.js`: piezas de las ocho páginas de sondas, encima de `comun/historia.js`: escudo de calor, plasma, paracaídas, cielo de Marte según el polvo (tau), piedras, mundos con cráteres finos (`mundoCrater`), gráficos en lienzo y `retrato()` (foto de una escena a grises).
- `simulaciones/marte/viking-1/` (`#bajada`, `#foto`, `#vida`), `marte/climate-orbiter/` (`#unidades`, `#navega`, `#llegada`) y `marte/tormenta/` (`#tormenta`, `#energia`, `#camino`; energía y tau de los partes de junio de 2018).
- `simulaciones/cometas/stardust/` (`#cometa`, `#aerogel`, `#regreso`) y `asteroides/near/` (`#bajada`, `#pelota`, `#salto`; la gravedad de Eros se suma por trozos con `cometas/nucleo.js`).
- `simulaciones/luna/luna-3/` (`#viaje`, `#foto`, `#oculta`): `camino.js` es la trayectoria calculada con la gravedad de la Tierra y la Luna (64 300 km al sacar la foto; real 63 500).
- `simulaciones/urano/voyager-2/` (`#paso`, `#foto`, `#miranda`, `#iman`) y `mercurio/messenger/` (`#viaje`, `#calor`, `#hielo`, `#final`; los siete tramos del viaje son órbitas de Lambert entre las fechas reales).
- `simulaciones/comun/rocas.js`: asteroides de uno o varios bultos (`forma`, `cuerpo`, `regadas`), con cráteres y piedras. Usa `cometas/nucleo.js`, que ahora acepta `C.crat(p)` para sumar cráteres.
- `simulaciones/jupiter/io/` (`#volcanes`, `#loki`, `#marea`), `jupiter/juno/` (`#polos`, `#vuelta`, `#luz`) y `jupiter/1610/` (`#noches`, `#lunas`, `#luz`; lunas con las fórmulas de Meeus, coinciden con lo que anotó Galileo del 7 al 13 de enero de 1610).
- `simulaciones/luna/nacimiento/` (`#choque`, `#disco`, `#pistas`): `choque.bin` es un cálculo de 3132 pedazos con gravedad propia (posiciones en int16, calor en uint8, 92 momentos).
- `simulaciones/primeras-fotos/` (`#fotos`, `#adivina`), `cometas/halley/` (`#visitas`, `#cielo`, `#prediccion`) y `anticitera/` (`#maquina`, `#eclipses`, `#luna`).
- `simulaciones/mercurio/einstein/` (`#orbita`, `#vulcano`, `#espacio`) y `pluton/arrokoth/` (`#paso`, `#forma`, `#union`).
- `simulaciones/asteroides/visitantes/` (`#caminos`, `#quienes`, `#rapido`), `asteroides/hera/` (`#crater`, `#giro`, `#prueba`) y `asteroides/lucy/` (`#ruta`, `#dinkinesh`, `#donald`).
- `simulaciones/tierra/eratostenes/` (`#sombra`, `#angulo`, `#tu`), `tierra/mareas/` (`#luna`, `#golfo`, `#dia`; calibrada con la tabla del INOCAR del 25 nov. 2026), `tierra/chimborazo/` (`#centro`, `#montana`, `#peso`) y `tierra/cielo-andes/` (`#cielo`, `#noche`, `#cosecha`; las figuras están en coordenadas galácticas).
- `simulaciones/cabo-canaveral/gemini/` (`#susto`, `#caza`, `#juntos`; la persecución usa las ecuaciones de Clohessy y Wiltshire) y `cosmonautas/tereshkova/` (`#dos`, `#error`, `#salto`).
- `simulaciones/marte/mariner-9/` (`#tormenta`, `#volcan`, `#mapa`; en `tex/marte.webp` la longitud 0 está en el borde: usar `latlon(la, lo + 180)`) y `asteroides/hayabusa/` (`#itokawa`, `#averias`, `#regreso`).
- `simulaciones/luna/carro-lunar/` (`#despliega`, `#polvo`, `#lejos`; para manejar está `luna/paseo/?m=a17`) y `luna/cara-oculta/` (`#puente`, `#yutu`, `#muestras`; usa `constructores.change4` y `change6` de `marte/rovers.js`).
- `simulaciones/sol/carrington/` (`#fogonazo`, `#telegrafo`, `#quebec`) y `simulaciones/voyager-1/` (`#mensaje`, `#arreglo`, `#energia`; calcula la distancia de hoy, ajustada al día luz del 18 nov. 2026, y recuerda el mensaje mandado en el navegador).
- `simulaciones/sol/baricentro/` (`#baile`, `#suma`, `#balanza`): centro del Sol respecto del centro de masa, 1900–2050, con los elementos aproximados de JPL (`calculo.js`). Comparado con Astronomy Engine cada 5 años: difiere como mucho 0,004 radios del Sol y 0,2 m/s.
- `simulaciones/luna/eclipse-2026/` (`#sombra`, `#cielo`): eclipse total del 12 ago. 2026. La sombra se calcula en cada punto del globo con las posiciones de Astronomy Engine; en `#cielo`, horas de 12 ciudades (3 s de diferencia con el IGN, por las montañas de la Luna).
- `simulaciones/venus/akatsuki/` (`#falla`, `#perdida`, `#vuelta`, `#ola`): la órbita solar 2010–2015 es una reconstrucción con períodos de 203 y 199 días que empieza y termina en Venus.
- `simulaciones/sol/ulysses/` (`#camino`, `#viento`, `#nave`): Lambert Tierra–Júpiter y elipse inclinada 80,2° al ecuador del Sol. Cruza los 70° con 1 día de diferencia respecto de la ESA en 1994–95.
- `simulaciones/sol/maunder/` (`#anios`, `#dias`, `#pistas`): Eddy (1976) hasta 1699 y SILSO 2.0 × 0,6 desde 1700.
- `simulaciones/sol/peso-sol/` (`#medir`, `#cambia`, `#balanza`): M = 4π²a³/GT² con ocho planetas, Ío y la Luna; en `#cambia` las órbitas se integran paso a paso.
- `simulaciones/comun/orbitas.js`: órbitas alrededor del Sol para páginas nuevas (`elementos`, `conica`, `lambert`, `en`, `pla`, `esc`, `fecha`).
- `simulaciones/mercurio/mariner-10/` (`#camino`, `#vela`, `#cara`): Lambert Tierra–Venus–Mercurio y la órbita de 176 días. La velocidad respecto de Venus sale igual a la llegada y a la salida (8,18 km/s).
- `simulaciones/mercurio/caos/` (`#error`, `#futuros`, `#rompe`): en `#rompe`, seis cuerpos con gravedad entre todos (leapfrog, 1,2 días); con los valores reales, 2000 años sin cambios y energía conservada a 5 partes en un millón.
- `simulaciones/luna/apolo-12/` (`#rayos`, `#visita`, `#campana`), `simulaciones/luna/grail/` (`#baile`, `#mapa`, `#final`; el mapa de gravedad es un dibujo a partir de 16 cráteres reales) y `simulaciones/luna/destellos/` (`#vigila`, `#choque`; cráter = 18 m × (masa/40 kg)^⅓).
- `simulaciones/sol/genesis/` (`#atrapa`, `#caida`, `#sensor`), `simulaciones/sol/ikaros/` (`#abre`, `#empuja`, `#timon`; la vela se integra paso a paso) y `simulaciones/sol/stereo/` (`#gemelas`, `#tormenta`).
- `simulaciones/asteroides/tianwen-2/` (`#luna`, `#toca`) y `simulaciones/asteroides/torifune/` (`#cruce`, `#forma`).
- `simulaciones/cometas/biela/` (`#susto`, `#parte`, `#lluvia`) y `simulaciones/jupiter/ganimedes/` (`#iman`, `#vaiven`, `#capas`).
- `simulaciones/sol/sdo/` (`#colores`, `#termometro`, `#nave`, `#orbita`): las fotos se piden en vivo a `sdo.gsfc.nasa.gov/assets/img/latest`; sin conexión queda un Sol dibujado y la página lo avisa. `sol/sol3d.js` es ese Sol dibujado, con colores a elegir, para usar en otras páginas.
- `capitulos/` (`#sitios`, `#tiempo`, `#sitios/<página>`, `#tiempo/<página>`): todo el mundo natural como una serie, por temporadas y episodios. «Por sitios» va del Sol hacia afuera (12 temporadas, reglas en `SITIOS`) y «Cronológico» sigue las épocas de `datos/historia.json`, con lo que no tiene fecha al final. Se arma solo: una página nueva entra sin anotarla. Comparte los «vistos» con la línea de tiempo.
- `linea-de-tiempo/` (`#linea`, `#rutas`, `#linea/<página>`, `#<ruta>/<número>`): los momentos en orden y 21 rutas (12 por tema y, desde el 31 dic 2026, una por mundo: `mundo-sol` … `mundo-rocas`). Los datos están en `datos/historia.json`: una página nueva con fecha = un renglón más. Las simulaciones se abren en un marco con «Anterior / Siguiente», sin tocar las páginas. Miniaturas: `node tools/fotos-linea.mjs` (solo hace las que faltan) y quedan en `datos/fotos/`.
- `medidor/`: abre las páginas una por una, cuenta cuadros por segundo y arma un informe para copiar. Guarda el avance en el navegador.
- `tools/revisar-sitio.mjs`: abre todas las páginas en computadora y teléfono, junta errores, enlaces rotos y los datos vencidos de `datos/vigencia.json`. GitHub lo corre cada domingo (`.github/workflows/revisor.yml`) y, si encuentra algo, abre un aviso «Revisión semanal» en Issues. Para una sola carpeta: `--solo simulaciones/sol --sin-enlaces`.
- `simulaciones/comun/plegar.js`: en el teléfono pliega los textos y los mandos de las páginas con diseño propio (atributos `data-texto`, `data-mandos`, `data-boton`, `data-abierto`). Las que usan `cometas/comun.js` ya lo traen, con el botón «Ocultar mandos». El revisor avisa si en el teléfono queda libre menos del 25 % de la escena.
- `simulaciones/comun/liviano.js`: va en el `<head>` de toda página con dibujo. Mide la fluidez en cada aparato y, si va lenta, baja solo la cantidad de puntos (lo recuerda 14 días por página). `?calidad=alta` lo apaga. Si una página crea su propio dibujante, repetir `setPixelRatio` al recibir el evento `liviano`.
- `simulaciones/spacex/`: portada de todo lo de SpaceX (`#vuelos`, `#maquinas`, `#lugares`, `#juegos`). Lugares: `mcgregor/`, `hawthorne/`, `redmond/`, `bastrop/`, `roberts-road/`, `colossus/`. Vuelos: `saltos/`, `primer-aterrizaje/`, `demo-2/`, `falcon-heavy/`, `vuelo-14/`. En el taller: `raptor-3/`, `merlin/`, `antena-starlink/`.
- `simulaciones/spacex/comun.js`: `fuego` (llama con rombos de choque), `sala` (nave de fábrica), `cinta`, `brazo` (robot que apunta a un punto), `obrero`, `vapor`, `mar`. `simulaciones/spacex/altura.js`: `altura(S, …)` pinta el cielo y la Tierra desde cualquier altura, del suelo a la órbita, con el cohete quieto en el origen; también `falcon()`, `plataforma`, `zona` y `barcaza`.
- `simulaciones/tesla/`: portada de Tesla y sus fábricas: `giga-texas/`, `giga-nevada/`, `giga-shanghai/`, `giga-berlin/`, `megapack/`. En el taller: `auto-electrico/` y `optimus/`. `tesla/autos.js` dibuja autos (`auto`, `partes`), un camión (`camion`) y un `megapack`, sin marcas.
- `simulaciones/telescopios/arecibo/` (`#museo`, `#control`, `#cielo`, `#seti`, `#mensaje`, `#final`). `modelo.js` es el telescopio en metros y el cuarto de control; `cielo.js` calcula la hora sideral de Puerto Rico, qué objetos están al alcance (19,7° del cenit) y pinta las estrellas reales y el cielo de radio. Sirve de base para otros telescopios de tierra.
- `simulaciones/telescopios/atlas/` (`#mundo`, `#sitio`, `#tamanos`). Los 64 telescopios de tierra que trabajan hoy. `datos.js` tiene coordenadas, tamaño, año y modelo de cada uno; `modelos.js` los construye por familias (cúpula, cilindro, caja, platos, redes y especiales); `terreno.js` trae el relieve (AWS Terrain Tiles) y la foto de satélite (Esri) de cualquier punto de la Tierra, con suelo inventado si no hay internet: sirve para otros sitios.
- `simulaciones/ciencia/`: portada de los grandes laboratorios: `lhc/`, `detectores/`, `antimateria/`, `katrin/`, `iter/`, `wendelstein-7x/`, `nif/`, `west/`, `jet/`, `juno/`, `super-kamiokande/`, `xenon/`, `ligo/`, `auger/`, `gamma/`, `xfel/`, `sincrotron/`, `ess/`, `reloj-optico/`, `cuantica/`, `chips/`, `terafab/`, `tuneladora/`, `neuralink/`. Experimentos y máquinas (654 a 693): `rutherford/`, `rendijas/`, `millikan/`, `michelson/`, `niebla/`, `curie/`, `faraday/`, `prisma/`, `relojes-avion/`, `primer-neutrino/`, `chicago-pile/`, `central-nuclear/`, `rhic/`, `tevatron/`, `muon-g2/`, `superpesados/`, `alice-lhcb/`, `kagra/`, `torre-bremen/`, `eli/`, `criomicroscopio/`, `efecto-tunel/`, `grafeno/`, `atomos-frios/`, `kilo/`, `nanoporo/`, `crispr/`, `alphafold/`, `ams-02/`, `microscope/`, `micius/`, `panel-solar/`, `maglev/`, `red-neuronal/`, `cables-submarinos/`. `lab.js` junta todas las ayudas (`sondas.js`, `taller`, `comun.js`, `fusion.js`) y agrega `cx`, `cz`, `bola`, `madera`, `vidrio`, `haz`, `cuarto`, `mesaM`, `gente`, `botones`, `val`, `barras`, `tela`, `pantalla`, `piso`. En `../spacex/`: `b1067/`, `fram2/`, `cofia/`, `telefono/`. En `../tesla/`: `vision/`. `ciencia/comun.js` trae rayos de luz, chispas, plasma, bobinas, paredes de ojos que ven luz y letreros; `ciencia/fusion.js` hace la cuenta de energía de un tokamak y su cámara por dentro.
- `simulaciones/sitio/despegue.js`: despegues sobre el mapa real (Vostochny, Jiuquan y Cabo Cañaveral). `foco(t)` en el montaje cambia a quién sigue la cámara (el propulsor que vuelve) y `fuentes` en la escena lista los enlaces.
  `cabo-canaveral/#despegue-starship` es el primer Starship de Florida, **previsto**: usa los tiempos del vuelo 16. Cuando vuele, cambiar fecha, tiempos, rumbo y textos (buscar «plan» en esa página).
- `simulaciones/y-si/`: sección «¿Y si…?» de simulaciones hipotéticas (botón en el mapa principal y tarjeta en la galería). Primera: `y-si/apophis-impacto/`,
  Apophis chocando (no va a pasar) con las fórmulas del Earth Impact Effects Program (Collins et al. 2005): ≈ 1 000 Mt, cráter ≈ 4,6 km, anillos de efectos.
- `simulaciones/apophis/`: el paso de Apophis del 13 abr 2029. Hipérbola geocéntrica ajustada a dos vectores de JPL Horizons (38 003 km del centro, 10 km
  menos que el valor publicado porque no cuenta el Sol ni la Luna), mapa de visibilidad con el sistema H‑G (H 19,09, G 0,24) y órbitas de antes y después
  con cónicas empalmadas (antes coinciden con JPL: a 0,922 UA; después ≈ 1,105 UA).
- `simulaciones/saturno/`: los anillos de Saturno con los radios de PDS Ring-Moon Systems Node (textura de 4096 px, transparencia según el ángulo,
  cara iluminada y oscura, sombra del planeta sobre los anillos y de los anillos sobre las nubes), los huecos (resonancia 2:1 de Mimas, Pan en Encke,
  Prometeo y Pandora en el anillo F), el hexágono del polo norte (~14 500 km de lado a 77° N, azul en 2013 y dorado en 2017), un recorrido dentro del anillo A
  con la cizalla kepleriana real y la inclinación de los anillos vista desde la Tierra de 1975 a 2060 (elementos de JPL y polo de la IAU).
- `simulaciones/saturno/sondas/`: Pioneer 11, Voyager 1 y 2 y la llegada de Cassini cruzando el plano de los anillos. Camino integrado en la página (gravedad + J2)
  desde vectores de JPL Horizons; el de Cassini, reconstruido con los cruces publicados y el frenado de 626 m/s. Golpes de polvo medidos (Voyager 2 y Cassini).
- `simulaciones/venus/`: las 16 naves soviéticas que llegaron a Venus (Venera 3 a 16, Vega 1 y 2). `naves.js` tiene los modelos del Molniya‑M,
  del Protón‑K con Bloque D y de las naves 3MV, 4V‑1, 4V‑2 y 5VK (aproximados); los usa también el Baikonur 3D, que muestra el Molniya‑M en el
  Arranque de Gagarin y el Protón‑K en los sitios 81 y 200, con el recorrido «Rumbo a Venus». La órbita de cada nave se calcula con el problema de
  Lambert entre la Tierra el día del despegue y Venus el día de llegada (elementos de JPL) y se integra con la gravedad del Sol.
- `simulaciones/sol/`: el Sol activo (manchas con el número real del SILSO, ciclo de 11 años, tormentas solares) y, en `#parker`, el viaje de la sonda
  Parker con sus 33 vectores de estado de JPL Horizons incrustados: los 7 sobrevuelos de Venus, los perihelios calculados (el 22.º, el 24 dic 2024,
  a 6,16 millones de km y 190,8 km/s), el Sol visto desde la nave con las manchas de cada fecha y el experimento de cuánta velocidad hay que quitar
  para llegar al Sol (vis-viva).
- `simulaciones/mercurio/`: BepiColombo, la nave de ESA y JAXA: modelo 3D aproximado de la pila (MTM, MPO, MOSIF, Mio) con despiece, trayectoria
  aproximada de 2018 a 2026 (arcos de Lambert entre los 9 sobrevuelos en sus fechas reales), medidor de por qué hay que frenar, la entrada en órbita
  del 21 nov 2026, la separación de MPO y Mio del 9 dic 2026 y las órbitas polares previstas de las dos naves.
- `simulaciones/urano/`: el planeta acostado: estaciones de Urano con el polo de la IAU y la órbita de JPL; la latitud subsolar se calcula en vivo y
  los solsticios y equinoccios los encuentra la propia página (equinoccio de dic 2007, próximo solsticio en abr 2030); muñequitos en los polos,
  anillos y lunas en el plano del ecuador y comparación con la Tierra.
- `simulaciones/neptuno/`: el descubrimiento de Neptuno (1846): integrador de N cuerpos (RK4) desde estados de astronomy-engine, «tablas» de Urano
  ajustadas a 1781–1821 sin Neptuno, juego del «planeta X» y el cielo de Berlín del 23 sep 1846 con las estrellas de `datos/cielo.json`.
- `simulaciones/asteroides/`: DART y Hera: pilota el choque contra Dimorphos (26 sep 2022) con la cámara DRACO, cronómetro del periodo
  (−33,0 ± 1,0 min), laboratorio de transferencia de momento (Δv = β·m·v/M) y la llegada de Hera (nov 2026). Desde Apophis en el simulador.
- `simulaciones/titan/`: aterrizaje de Huygens en Titán (14 ene 2005): entrada, paracaídas (principal de 8,30 m y estabilizador de 3,03 m) y suelo de guijarros;
  atmósfera real (radio-ocultación de Cassini y HASI), bajada integrada con gravedad y resistencia del aire, con dos coeficientes calibrados a los tiempos reales
  (la velocidad al tocar suelo sale 4,65 m/s; medida: 4,63 m/s), y el juego de cuándo soltar el paracaídas principal antes de que Cassini se esconda.
- `simulaciones/venus/dia/`: el día más largo que el año: rotación retrógrada con el modelo de la IAU (W = 160,20° − 1,4813688°·d), órbita de JPL;
  la página cuenta los amaneceres del muñequito (cada ~116,75 días, por el oeste) y las nubes dan la vuelta en ~4 días.
- `simulaciones/meteoros/`: lluvias de meteoros: corrientes de polvo de Swift‑Tuttle, Halley, Encke y Faetón con fechas del calendario IMO 2026,
  y `#cielo`, el cielo de Guayaquil la noche de las Gemínidas (13–14 dic 2026) con el radiante, la Luna (Astronomy Engine) y las estrellas de `datos/cielo.json`.
- `simulaciones/europa-clipper/`: asistencia gravitatoria de Europa Clipper en la Tierra (3 dic 2026, 3 228 km): hipérbola de Kepler vista desde la Tierra y
  desde el Sol, con v∞ = 11,57 km/s calculada de los vectores de JPL Horizons de `datos/efemerides.json`; altura y lado del paso ajustables.
- `simulaciones/saturno/lunas/`: el enjambre de las 293 lunas de Saturno (2026): semieje, excentricidad, inclinación y periodo de cada una
  (elementos medios de JPL), regulares sobre el ecuador e irregulares respecto a la eclíptica (orientación y fase ilustrativas); color por sentido de giro
  o por familia (inuit, gala, nórdica), deslizador del año de primera observación (1655–2026), esfera de Hill y ficha al tocar cada luna.
- `simulaciones/cometas/`: `philae/` (67P, 2014) y `giotto/` (Halley, 1986). Comparten `comun.css`, `comun.js` (escena, pestañas, ficha, etiquetas, malla del
  núcleo, roca sin costuras) y `nucleo.js` (forma de dos lóbulos y gravedad sumada trozo a trozo, con el giro del cometa). Comprobado: a 38 cm/s el rebote de Philae
  dura 112 min y llega a 1,05 km (ESA: 111 min y ≈ 1 km) y la caída desde 22,5 km toca a 1,01 m/s (previsto ≈ 1). La forma es aproximada. `giotto/orbitas.js` resuelve
  el viaje con Lambert: el cruce sale a 68,39 km/s (publicado 68,4). `rosetta.glb` es de NASA 3D Resources, comprimido con meshopt.
  `shoemaker-levy-9/` (Júpiter, 1992–1994): `fisica.js` no usa three.js y sirve también en Node. Lleva hacia atrás la órbita del fragmento Q (elementos de
  Yeomans y Chodas, JPL, época 15 jul 1994) con Júpiter, su J2 y el Sol: pasada del 7 jul 1992 a 94 725 km (publicado ≈ 96 000 km, 1,33 RJ) y lo más lejos el
  14 jul 1993 a 0,331 UA (publicado 0,33). La ruptura es un montón de 400 esferas con gravedad mutua y choques blandos (paso de 10 s; con 20 s se vuelve inestable).
  `collar.json` lo hornea `node tools/hornear_sl9.mjs` (la misma física, 3 días después de la pasada) y la página sigue cada piedra hasta 1994: largo en
  marzo 1993 ≈ 143 000 km (medido 158 000), 15 jul 1994 ≈ 3,15 millones (medido 3,59) y 5,2 días entre el primer y el último choque (real 5,5).
  Choques: latitud −44,2° (medida 43–45° S), 6,2° detrás del borde (NSSDC 6,5°), 60,4 km/s. Si se cambia `fisica.js`, volver a hornear.
  Gráficos de la pestaña 3 (23 dic 2026): borde de la atmósfera iluminado (shader), colas de polvo de los pedazos (mitad lejos del Sol, mitad hacia atrás
  en su camino), bólido de los últimos 20 s, penacho de 1 400 granos balísticos (700 en celular) que sube por el camino de entrada (entra a 45,8° de la
  vertical; el material sale hacia el sur, de donde venía) y manchas con centro, anillo fino y media luna del lado sur, que el viento estira con los días.
  El punto de choque está ahora en las nubes del Júpiter achatado (69 120 km del centro a 44° S) y la sombra también es la del Júpiter achatado: el penacho
  asoma a los 2,9 min (observado 5–8). Tamaños de las manchas que no son G: aproximados.
- `modelos/asteroides.js` + `datos/asteroides/`: los asteroides del mapa son reales (899 774 del Minor Planet Center, en 4 tramos por brillo; formato en `tools/hornear_asteroides.py`; se rehacen con la acción «Asteroides reales del Minor Planet Center»). Kepler en la tarjeta gráfica; al tocar, `toca()` busca el más cercano en el procesador. Troyanos, Hilda y plutinos llevan la vuelta de su planeta para no salirse de la resonancia. Los puntos al azar quedan solo para la copia sin internet.
- `simulaciones/hangar/`: `mas.js` trae ocho cohetes más (Juno I, Diamant A, Larga Marcha 1, Black Arrow, SLV‑3, Delta II, Atlas V, Vulcan), el enlace de cada ficha a su simulación (`VER`) y La Perla; `cohetes.js` trae los otros 26 cohetes a escala (1 unidad = 1 m) y la tabla `LISTA` (alto, peso, empuje, carga, impulso). Pestañas `#fila`, `#dos`, `#carrera` (F/m − g, sin aire). Pesos de New Glenn y Starship V3: estimados.
- `simulaciones/marte/llegada.js`: la pestaña «Lanzamiento y llegada» del visor 3D anima la bajada (`grua`, `bolsas` o `motores`, con los cinco pasos de `edl`). Los perdidos y los de la Luna reusan su `act`. Alturas y tiempos acortados; la versión con cifras reales es `cabo-canaveral/marte/`.
- `simulaciones/marte/rebote/`: bolsas de aire de la Pathfinder, el Spirit (`?mera`) y el Opportunity (`?merb`). `#caida`, `#suelta` (rebota al 60 % de la altura) y `#abre` (bisagras de 109,47°). Rebotes y alturas de cohetes y corte publicados; altura de cada salto y distancia de los gemelos, estimadas.
- `simulaciones/marte/retrogrado/`: `calculo.js` (elementos de JPL) saca oposición, retroceso y distancia; comprobado con ALPO para 2027. `#arriba`, `#cielo` (estrellas de `datos/cielo.json`), `#tamanos`.
- `simulaciones/marte/kepler/` (`#minutos`, `#truco`, `#areas`): círculo con ecuante contra la elipse de Marte de 1600 (e = 0,09308). Con 0,0935/0,0935 el error es 8,1′; con 0,117/0,0695 baja a 1′ y falla la distancia. El cruce de los 687 días se calcula con `comun/orbitas.js`.
- `simulaciones/marte/phoenix/` (`#zanja`, `#vapor`, `#invierno`): usa `constructores.phoenix` de `marte/rovers.js` (su zanja y su láser salen en `userData` para poder apagarlos). La altura del Sol se calcula con la época del año de Marte a 68,22° N.
- Sección C de las ideas 534-553 (31 dic 2026):
  - `simulaciones/saturno/rayos/` (`#mira`, `#temporadas`): los rayos del anillo B. Cada parte gira a la velocidad de Kepler de su distancia; la curva de la elevación del Sol sale de Astronomy Engine y el polo IAU de Saturno. Forma, cantidad y oscuridad de los rayos: dibujo; la franja de «más rayos» es aproximada.
  - `simulaciones/saturno/helices/` (`#siembra`, `#escala`): ecuaciones de Hill con unidades del radio de Hill; los choques se imitan con un freno; el largo está apretado al dibujar.
  - `simulaciones/saturno/pan/` (`#mira`, `#falda`, `#flota`): medidas de los tres ejes de Pan, Atlas y Dafnis; la forma fina es dibujo (no se usó un modelo de forma).
  - `simulaciones/saturno/tetis/` (`#tetis`, `#golpe`): Odiseo 400 km (NASA) o 445 km; relieve exagerado unas 6 veces; la ubicación del cráter es aproximada.
  - `simulaciones/jupiter/eclipses-mutuos/` (`#lista`, `#como`): eventos en `eventos.json`, hechos con `tools/hornear_eclipses_jupiter.mjs` (Astronomy Engine). Comprobado con la BAA (23 sep 2026: 04:29 UT y 3,6 min; aquí 04:30–04:33). Marca los que ocurren detrás de Júpiter o en su sombra.
  - `simulaciones/asteroides/ida/` (`#paso`, `#sorpresa`, `#gaspra`): Gaspra 18,2 × 10,5 × 8,9 km, 7,04 h, Galileo a 1600 km (29 oct 1991). Ida 59,8 × 25,4 × 18,6 km, Dáctilo ~1,4 km a ~90 km (órbita supuesta circular de unas 20 h).
  - `simulaciones/cometas/tsuchinshan/` (`#viaje`, `#cielo`): elementos de Wikipedia/JPL con la ecuación de Barker; hora del perihelio aproximada (27 sep 2024, ~18 UTC). Comprobado: 12 oct 2024 a 0,472 UA.
  - `simulaciones/tierra/guayaquil-escala/` (`#mapa`, `#tamanos`): distancias y diámetros de la tabla de la NASA; fotos Esri (sin comprobar desde aquí: el servidor de pruebas no llega a Esri; si no cargan, queda una cuadrícula).
- Ideas 635-640, personas y naves (31 dic 2026):
  - `simulaciones/cabo-canaveral/mercury/` (`#vuelos`, `#cohetes`): fechas, 187 km, 4 h 55 min (Wikipedia, NASA); cohetes del hangar. Arco y órbita, aproximados.
  - `simulaciones/estaciones/poliakov/` (`#dias`): fechas y récord (Wikipedia); usa el modelo de `estaciones/mir/modelo.js` con la fecha de 1994.
  - `simulaciones/estaciones/comida/` (`#comer`): tubos, cubitos y sándwich del Gemini 3, tortillas, Veggie 2015 (Wikipedia, NASA). Objetos dibujados.
  - `simulaciones/spaceshipone/` (`#vuelo`): 21 jun 2004, 100,124 km; X Prize 29 sep y 4 oct 2004 (Wikipedia). Perfil aproximado; modelos esquema.
  - `simulaciones/cosmonautas/america-latina/` (`#pioneros`): fechas y naves de cada uno (Wikipedia).
  - `simulaciones/satelites/primeros-por-pais/` (`#carrera`): fechas y nombres (Wikipedia). Sitios de lanzamiento aproximados.
- Ideas 631-634, Venus y los gigantes (31 dic 2026):
  - `simulaciones/venus/fases-galileo/` (`#fases`): posiciones, fase y tamaño con Astronomy Engine; modelo de Ptolomeo, esquema.
  - `simulaciones/jupiter/calisto/` (`#golpeada`, `#valhalla`): 4821 km, 1,883 millones de km, 16,7 días; Valhalla 600 km y anillos a 1800 km (Wikipedia, NASA). Relieve de Valhalla, dibujo.
  - `simulaciones/jupiter/lunas/` (`#enjambre`, `#anos`): 115 lunas al 15 dic 2026, tabla de Wikipedia en `jupiter/lunas/datos.js`. Orientación de las órbitas, ilustrativa.
  - `simulaciones/saturno/anillo-febe/` (`#anillo`): 4 a 13+ millones de km, 27°, retrógrado (Wikipedia, NASA/JPL). Grosor y nube, dibujo.
  - `simulaciones/telescopios/spitzer/` (`#telescopio`, `#orbita`): 25 ago 2003, 85 cm, helio hasta 15 may 2009, 30 ene 2020 (Wikipedia). Modelo y órbita, esquema.
  - `simulaciones/telescopios/gaia/` (`#mapa`, `#paralaje`): 19 dic 2013, L2, 1300 millones (DR2), fin 2025 (Wikipedia, ESA). Paralaje exagerado.
  - `simulaciones/telescopios/euclid/` (`#telescopio`, `#lente`): 1 jul 2023, Falcon 9, 1,2 m, 7 nov 2023, Q1 19 mar 2025 (Wikipedia, ESA). Lente débil exagerada.
- Ideas 625-630, Marte (31 dic 2026):
  - `simulaciones/marte/spirit-troy/` (`#troy`): fechas y 7,73 km (Wikipedia, NASA). Terreno y hundimiento, dibujo.
  - `simulaciones/marte/maraton/` (`#meta`): 24 mar 2015, 45,16 km, 5 cm/s (NASA). Cuentas de la página.
  - `simulaciones/marte/atardecer-azul/` (`#cielo`): foto del Curiosity, 15 abr 2015 (NASA/JPL). Colores del cielo, dibujo.
  - `simulaciones/marte/fobos-grunt/` (`#plan`, `#atrapada`): 8 nov 2011, 13 505 kg, Yinghuo-1, 15 ene 2012 (Wikipedia). Órbita y camino a Marte, dibujo.
  - `simulaciones/marte/odyssey/` (`#cartero`): 24 oct 2001, récord desde 15 dic 2010, 85 % de los datos de los MER, hielo en 2002 (Wikipedia, NASA). Mapa de hielo, dibujo.
  - `simulaciones/marte/hirise/` (`#phoenix`, `#fino`): 0,5 m, 30 cm por punto, 25 may 2008 (Wikipedia, NASA/JPL). Escena y rover dibujados; el muestreo por puntos es real.
- Ideas 620-624, la Luna (31 dic 2026):
  - `simulaciones/luna/martillo-pluma/` (`#caida`): fecha y hecho (NASA); tiempos con g = 1,62 y 9,81; pluma con aire, modelo sencillo.
  - `simulaciones/luna/telescopio-apolo-16/` (`#sombra`, `#vio`): 178 fotos de 11 blancos (Wikipedia). Cámara, halo y auroras, dibujo.
  - `simulaciones/luna/huellas-lro/` (`#arriba`, `#vueltas`): LRO, 18 jun 2009, 0,5 m por punto (Wikipedia, NASA). El lugar de aterrizaje es dibujo.
  - `simulaciones/luna/superluna/` (`#tamano`, `#ovalo`): lunas llenas y distancias con Astronomy Engine; 14 % y 30 % (NASA). Criterio súper/micro de la página.
  - `simulaciones/luna/galileo-montanas/` (`#luna`, `#medir`): Sidereus Nuncius, 13 mar 1610, «por lo menos cuatro millas» (Wikipedia). Cálculo con Pitágoras.
- Ideas 614-619, el Sol, cometas y asteroides (31 dic 2026):
  - `simulaciones/sol/helios/` (`#orbita`, `#nave`): fechas, 0,29 UA y 252 792 km/h (Wikipedia); la rapidez del recuadro sale de vis-viva. Afelio y nave, dibujo.
  - `simulaciones/cometas/hale-bopp/` (`#viaje`, `#colas`): elementos de Wikipedia, órbita parabólica con Barker (`cometas/brillantes.js`, compartido por las tres páginas). Comprobado: 1,316 UA el 22 mar 1997.
  - `simulaciones/cometas/mcnaught/` (`#viaje`, `#abanico`): fechas y brillo (Wikipedia); elementos del MPC comprobados con su paso a 0,817 UA el 15 ene 2007.
  - `simulaciones/cometas/ison/` (`#viaje`, `#deshizo`): q e i (Wikipedia); Ω y ω del MPC, comprobados con su paso a 0,429 UA el 26 dic 2013.
  - `simulaciones/asteroides/toutatis/` (`#paso`, `#tumbos`): medidas, períodos 5,38 y 7,38 días, paso a 3,2 km y 10,73 km/s (Wikipedia). Relieve, dibujo.
  - `simulaciones/asteroides/kleopatra/` (`#lunas`, `#grande`): medidas, giro y lunas (Wikipedia). Distancias de las lunas, dibujo.
- Ideas 589-593, para salir a mirar (31 dic 2026):
  - `simulaciones/jupiter/sombras/` (`#proximas`, `#telescopio`): posiciones con Astronomy Engine (JupiterMoons); `tools/hornear_sombras_jupiter.mjs` hornea `eventos.json` para 2027 desde Guayaquil (Júpiter a más de 15°, Sol a menos de −12°).
  - `simulaciones/fichas/` (`#tierra`, `#jupiter`, `#pluton`): números de la hoja de datos de los planetas de la NASA; lunas de Júpiter y Saturno como en el resto del sitio. También: luz roja en `comun/liviano.js` (593) y en la línea de tiempo filtro por agencia (591) y «el día que naciste» (590).
- Ideas 437-451 que quedaban (31 dic 2026; 443 y 448 no, porque Alfredo las había descartado):
  - `simulaciones/tierra/estacion-cotopaxi/` (`#estacion`, `#mide`): NASA SP-4012 (Quito, STADAN, antena de 12 m), cable de la embajada de EE. UU. de 2007 (Apolo-Soyuz, Columbia 1981, entrega en 1982), GlobalSecurity. Las fechas de inicio no coinciden (1957 o 1958). El satélite que pasa es el Vanguard 1; la Tierra gira más lento.
  - `simulaciones/venus/transito-1769/` (`#dos`, `#gota`): caminos desde Tahití y Vardø calculados con Astronomy Engine (separación real). Distancia de Hornsby (1771) de Wikipedia. La gota negra es un sombreador de imitación.
  - `simulaciones/tierra/cavendish/` (`#balanza`, `#resultado`): medidas del aparato y resultado de Wikipedia (5,448; hoy 5,514). El giro está exagerado y acelerado; las bolitas, dibujadas al doble.
  - `simulaciones/cabo-canaveral/intelsat/` (`#manos`, `#problema`): fechas y nombres de Wikipedia (STS-49). Transbordador, satélite y personas son dibujos sencillos (`persona` de `comun/historia.js`).
  - `simulaciones/sol/soho-rescate/` (`#rescate`): fechas de Wikipedia (25 jun a 24 oct 1998; sin giróscopos desde el 1 feb 1999). Distancias y giro, dibujo.
  - `simulaciones/satelites/explorer-1/` (`#contador`): órbita 358 × 2550 km, 33,24°, 114,8 min (Wikipedia) con `satelites/orbita-tierra.js`. Los cinturones y las cuentas son dibujo.
  - `simulaciones/marte/cheyava/` (`#piedra`, `#vida`): fechas y hallazgos de Wikipedia y la NASA (sep 2025, Nature). Contado como pista, sin decir que es seguro. La piedra es un dibujo. El número de la muestra no coincide entre fuentes: se usa su nombre, «Sapphire Canyon».
- Ideas 587-588, taller (31 dic 2026):
  - `simulaciones/taller/rastreador-estrellas/` (`#arma`, `#dibujo`): cómo funciona según Wikipedia; modelo de un rastreador típico. El cielo de `#dibujo` es inventado.
  - `simulaciones/taller/reloj-atomico/` (`#arma`, `#navega`): DSAC: 25 jun 2019 a 18 sep 2021, 17,5 kg, 29 × 26 × 23 cm, 1 ns en 10 días (Wikipedia). Modelo esquemático.
- Ideas 581-586, satélites y vuelos (31 dic 2026). `satelites/orbita-tierra.js` dibuja una órbita alrededor de la Tierra con perigeo, apogeo, inclinación y período reales (orientación aproximada); lo usan Vanguard 1, Echo 1, Telstar y Syncom:
  - `simulaciones/satelites/vanguard-1/` (`#orbita`, `#pera`): órbita 654 × 3969 km, 34,25°, 134,27 min (Wikipedia). Última señal en Quito, mayo de 1964. La «pera» de la Tierra está exagerada miles de veces.
  - `simulaciones/satelites/echo-1/` (`#espejo`, `#cielo`): órbita 1524 × 1684 km, 47,2°, 118,3 min (Wikipedia). La señal se dibuja solo cuando Goldstone y Holmdel ven el globo a la vez.
  - `simulaciones/satelites/telstar/` (`#envivo`, `#apagon`): órbita 952 × 5933 km, 44,8°, 157 min (Wikipedia). La duración de cada ventana se calcula aquí con esa órbita y una orientación aproximada.
  - `simulaciones/satelites/syncom/` (`#quieto`, `#ocho`): Syncom 2 (26 jul 1963, geosincrónico, inclinación de 33° supuesta) y Syncom 3 (19 ago 1964, geoestacionario). El ocho se calcula en el marco que gira con la Tierra.
  - `simulaciones/baikonur/soyuz-ms-10/` (`#escape`, `#causa`): horas y cifras de Wikipedia; la causa según la comisión rusa (rótula deformada). Los tiempos intermedios de la animación son aproximados.
  - `simulaciones/saturno/tierra-sonrio/` (`#retrato`): fecha, distancia y cifras de Wikipedia. La escena a contraluz es un dibujo del retrato, no la foto.
- Ideas 575-580, gigantes y lejanos (31 dic 2026). Ojo con `comun/rocas.js`: en cuerpos de más de unos 100 km, `alto` (el relieve de la textura) los deja negros; usar `alto:0`:
  - `simulaciones/jupiter/amaltea/` (`#roja`, `#liviana`): 250 × 146 × 128 km, 0,86 g/cm³, 181 366 km, 11 h 57 min (Wikipedia). En `#roja` Amaltea está dibujada 60 veces más grande. La Galileo pasa repetida en `#liviana`.
  - `simulaciones/saturno/rea-anillos/` (`#pista`, `#busqueda`): bandas propuestas a 1615, 1800 y 2020 km (Wikipedia). El gráfico de electrones es un dibujo de la idea, no los datos.
  - `simulaciones/pluton/caronte-polo/` (`#gas`, `#pinta`): explicación y temperaturas de Wikipedia (−258 °C y −213 °C). El chorro de gas es un dibujo; el mapa de Caronte ya trae la mancha.
  - `simulaciones/pluton/sedna/` (`#orbita`, `#roja`): perihelio 76,19 UA, afelio 937 UA, unos 11 400 años, próximo perihelio hacia 2076 (Wikipedia). La órbita está en el plano de los planetas con orientación aproximada.
  - `simulaciones/pluton/makemake/` (`#hubble`, `#escala`): datos de la luna tomados de Wikipedia (unos 175 km, 22 250 km, 18 días): conviene revisarlos con la NASA. La «foto» es un dibujo del efecto.
  - `simulaciones/pioneer-10/` (`#viaje`, `#senal`): planetas con Astronomy Engine; el camino es un esquema (recta hacia Aldebarán, longitud eclíptica ~70°). Últimos datos 27 abr 2002 a 80,22 UA; última señal 23 ene 2003.
- Ideas 568-574, Marte y Venus (31 dic 2026):
  - `simulaciones/marte/ruedas-curiosity/` (`#rueda`, `#traccion`): rueda hecha con las medidas de la JPL (50 × 40 cm, 19 tacos de 0,75 cm); dónde van los agujeros es dibujo. Control de tracción: 20 % y 11 % menos fuerza (JPL, jun 2017).
  - `simulaciones/marte/lago-polo-sur/` (`#radar`, `#discusion`): corte esquemático (lo hondo exagerado 6 veces), con las medidas de la ESA (1,5 km y 20 km). `#discusion` muestra las tres ideas sin decidir cuál es la correcta.
  - `simulaciones/marte/hope/` (`#orbita`, `#auroras`): órbita de 20 000 × 43 000 km y 55 h (Wikipedia; inclinación a ojo). Auroras según Space.com; su lugar y su color son dibujo.
  - `simulaciones/venus/mariner-2/` (`#viaje`, `#descubre`): Tierra y Venus con Astronomy Engine en las fechas reales; el camino entre los dos es un esquema. Descubrimientos de Wikipedia.
  - `simulaciones/venus/pioneer-venus/` (`#cuatro`, `#bajada`): horas y lugares de Wikipedia; en el globo son aproximados y la luz no es la del Sol de ese día. La sonda del Día: 67 min 37 s en el suelo.
  - `simulaciones/venus/venus-express/` (`#final`, `#vio`): cifras de Wikipedia (250 × 66 000 km, 24 h; la página también da 460 × 63 000). Aerofrenado del 18 jun al 11 jul 2014 a 131-135 km.
  - `simulaciones/venus/kosmos-482/` (`#error`, `#caida`): órbita de 210 × 9800 km (Wikipedia); cómo se encogió año a año es dibujo. Cayó el 10 may 2025, 06:24 UTC, en el océano Índico (Roscosmos).
- Ideas 562-567, la Luna (31 dic 2026). `luna/camino-largo.js` dibuja en esquema el camino largo (transferencia de baja energía) y lo usan Hiten, CAPSTONE y Danuri:
  - `simulaciones/luna/lunar-orbiter-1/` (`#foto`, `#laboratorio`): fechas de Wikipedia. La foto es una escena con los mapas de la Luna y la Tierra, con teleobjetivo (`cam.fov` 14 en esa pestaña); al revelarla se pasa el lienzo a gris con un recorte que avanza.
  - `simulaciones/luna/clementine/` (`#colores`, `#laser`, `#hielo`): fechas, filtros y láser de Wikipedia. **Los colores del mapa son un dibujo hecho con el brillo de `luna.webp`, no los datos de Clementine**; el perfil del láser es inventado. `#hielo` cuenta el anuncio de 1998 y la duda de Arecibo.
  - `simulaciones/luna/smart-1/` (`#espiral`, `#final`): cifras de Wikipedia (68 mN, 82 kg de xenón, 367 kg). La espiral tiene 18 vueltas de esquema; el choque del 3 sep 2006 es un dibujo con la velocidad publicada.
  - `simulaciones/luna/hiten/` (`#camino`, `#frenado`): fechas de Wikipedia. Camino largo en esquema (`luna/camino-largo.js`); el aerofrenado del 19 mar 1991 (125,5 km, −8665 km de apogeo) con una órbita achicada.
  - `simulaciones/luna/capstone/` (`#orbita`, `#viaje`): cifras de Wikipedia: 1500 y 70 000 km, llegada el 14 nov 2022. La órbita se dibuja como una elipse de Kepler (la real la tuercen la Tierra y el Sol). Wikipedia dice que Gateway se canceló en marzo de 2026 y que la NASA cerró la misión en julio de 2026: **poner al día** si cambia.
  - `simulaciones/luna/danuri/` (`#shadowcam`, `#viaje`): cifras de Wikipedia. El cráter es inventado; ShadowCam se imita subiendo `toneMappingExposure` con una luz de rebote (`HemisphereLight`), con sombras del Sol rasante.
- Ideas 554-561, asteroides y cometas (31 dic 2026). La 554 (Gaspra) es la pestaña `#gaspra` de `asteroides/ida`. `comun/rocas.js` ahora pone `C.max` según los bultos y `cometas/nucleo.js` busca la superficie hasta ahí: antes todo se cortaba a 12 unidades (Ida salía achicada):
  - `simulaciones/asteroides/mathilde/` (`#paso`, `#esponja`, `#crateres`): 66 × 48 × 46 km, 1,3 g/cm³, giro de 17,4 días, NEAR a 1212 km y 9,93 km/s (Wikipedia). Karoo 33,4 km e Ishikari 29,3 km con su tamaño, no en su lugar. El corte con los huecos es dibujo.
  - `simulaciones/asteroides/rosetta-rocas/` (`#steins`, `#lutetia`, `#escala`): Šteins 6,83 × 5,70 × 4,42 km (forma de diamante con una función propia), 800 km y 8,6 km/s; Lutetia 121 × 101 × 75 km, 3,4 g/cm³, unos 3170 km (las fuentes dan 3162 y 3168). Formas finas: dibujo.
  - `simulaciones/cometas/hartley-2/` (`#mani`, `#nieve`): núcleo de unos 2,25 km con tres bultos; EPOXI a unos 700 km y 44 300 km/h. Chorros de dióxido de carbono que arrastran hielo: la cantidad, el tamaño y la velocidad de las partículas son dibujo.
  - `simulaciones/cometas/neowise/` (`#viaje`, `#cielo`, `#colas`): elementos de Wikipedia como parábola (Barker), perihelio 3 jul 2020 ~16 UTC (aproximado). Sale a 103,5 millones de km de la Tierra el 23 jul 01 UTC (publicado: 0,69 UA). El cielo es el de `tsuchinshan` sin la anticola.
  - `simulaciones/cometas/pons-brooks/` (`#cuernos`, `#orbita`): órbita con los elementos de Wikipedia (época 2025) resolviendo Kepler; perihelio 21 abr 2024 ~03 UTC. Fechas de los estallidos de Wikipedia y Space.com. La coma con cuernos es un sombreador dibujado; se cuentan las dos explicaciones (Miles y Jewitt-Luu).
  - `simulaciones/meteoros/leonidas/` (`#tormentas`, `#cielo`, `#porque`): tasas de Wikipedia (estimaciones). Radiante AR 10 h 17 min, dec +21,6° con Astronomy Engine para Guayaquil; las estrellas fugaces en pantalla no siguen las tasas reales. `#porque` dibuja Tempel–Tuttle (33,2 años, perihelio 1998,16) con una órbita aproximada.
  - `simulaciones/cometas/borrelly/` (`#paso`, `#rescate`): 8 × 4 × 4 km (Wikipedia; la JPL decía 10 km en 2001), 2200 km y 16,5 km/s. El rescate de 1999 con las cifras de la JPL (más de 100 veces menos cielo, 20 s por foto).
- `simulaciones/taller/`: objetos para armar. `taller.js` da la pestaña de piezas (`taller({ S, piezas:[pieza(id, nombre, texto, separación, dibuja, pista)] })`): paso a paso, separar y «búscala tú». Lo usan todas estas páginas y `cabo-canaveral/transportes`.
- `simulaciones/taller/ruedas-de-reaccion/` (`#arma`, `#gira`, `#kepler`): ruedas de reacción. Girar la nave usa la conservación del momento angular con una rueda y una nave supuestas (5 kg y 1000 kg); K2: fechas, 85 días y correcciones cada 12 h del JPL, el giro fuera del plano es ilustrativo.
- `simulaciones/taller/antena-galileo/` (`#arma`, `#abre`, `#planb`): la antena de 4,8 m y 18 varillas del 11 abr 1991; quedan 3 varillas pegadas (las fuentes dicen 3 o 4). Tiempos del plan B a partir de las cifras redondas de The Planetary Society.
- `simulaciones/taller/paracaidas-perseverance/` (`#arma`, `#mensaje`, `#tuyo`): **las franjas usan una regla propia (A = 1 … Z = 26 en 7 cifras), no la del paracaídas real**; la página lo dice y enlaza la foto del JPL.
- `simulaciones/taller/motor-f1/` (`#arma`, `#enciende`, `#ondas`): El motor del Saturno V. Once piezas, dos toneladas y media por segundo y una bomba adentro.
- `simulaciones/taller/motor-ionico/` (`#arma`, `#enciende`, `#carrera`): El motor de iones. Lanza átomos a 40 km por segundo y le gana la carrera a un cohete.
- `simulaciones/relieve/`: Del espacio al suelo. Baja sin cortes desde el espacio hasta quedar de pie en la Luna o en Marte.
- `simulaciones/sondas/` (`#mapa`, `#hoy`, `#orbitas`): Todas las sondas lejanas. 69 naves en su sitio real, con todo su camino. Mira cuáles trabajan hoy.
- `simulaciones/luna/polo-sur/` (`#luces`, `#pie`, `#hielo`): El polo sur de la Luna. Un año de luces y sombras sobre el relieve real, y dónde puede haber hielo.
- `simulaciones/marte/vuelo/` (`#valles`, `#olimpo`): Vuela por Marte. Pilota sobre Valles Marineris y el monte Olimpo con el relieve real.
- `simulaciones/laboratorio/por-dentro/`: Planetas por dentro. Corta 16 mundos por la mitad y baja capa por capa.
- `simulaciones/laboratorio/`: Laboratorio. Aquí se prueba: arma cohetes, viajes y sistemas solares.
- `simulaciones/laboratorio/arma-sistema/`: Arma tu propio sistema solar. Pon soles, planetas y agujeros negros: ¿aguanta?
- `simulaciones/laboratorio/canon-newton/`: El cañón de Newton. Dispara más fuerte hasta no caer nunca.
- `simulaciones/laboratorio/arma-cohete/`: Arma tu cohete. Etapas, combustible y carga: ¿llega?
- `simulaciones/laboratorio/planifica-viaje/`: Planifica un viaje a otro planeta. Encuentra la ventana de lanzamiento con posiciones reales.
- `simulaciones/laboratorio/cuanto-tardas/`: ¿Cuánto tardas en llegar?. A pie, en carro, en avión o a la velocidad de la luz.
- `simulaciones/laboratorio/carrera-motores/`: Carrera de motores hasta Saturno. Químico, nuclear, iónico y vela solar. ¿Quién gana?
- `simulaciones/laboratorio/ciudad-giratoria/` (`#adentro`, `#pelota`): Ciudades que giran en el espacio. Un tubo de 32 km donde el río sube por la pared.
- `simulaciones/y-si/sin-luna/`: ¿Y si no hubiera Luna?. Mareas, noche y eje de la Tierra. Hipotético.
- `simulaciones/y-si/anillos-tierra/` (`#cielo`, `#espacio`): ¿Y si la Tierra tuviera anillos?. Vistos desde Guayaquil, Quito, México o Madrid. Hipotético.
- `simulaciones/y-si/sin-sol/` (`#minutos`, `#frio`): ¿Y si el Sol desapareciera?. Los primeros 8 minutos y lo que sigue. Hipotético.
- `simulaciones/y-si/agujero-negro/`: ¿Y si un agujero negro cruzara el sistema solar?. ¿Qué planetas se salvan? Hipotético.
- `simulaciones/y-si/jupiter-estrella/` (`#noche`, `#orbitas`): ¿Y si Júpiter fuera una estrella?. Una segunda luz en la noche. Hipotético.
- `simulaciones/y-si/tierra-quieta/` (`#golpe`, `#mares`): ¿Y si la Tierra dejara de girar?. El frenazo y los mares que se mudan. Hipotético.
- `simulaciones/y-si/marte-verde/`: ¿Y si convirtiéramos Marte en otra Tierra?. Cuánto aire falta y de dónde saldría. Hipotético.
- `simulaciones/telescopios/arma-telescopio/`: Arma tu telescopio. Qué se ve con cada uno, del ojo al Webb.
- `simulaciones/telescopios/messier/` (`#cerca`, `#lejos`): Los 110 objetos de Messier. Cada uno a su distancia real, con su foto.
- `simulaciones/luna/dia-lunar/`: Vive un día lunar. 29 días y medio de amanecer a amanecer, con la Tierra quieta en el cielo.
- `simulaciones/luna/base/`: Arma tu base lunar. Paneles, baterías, reactor y suelo encima: ¿aguanta la noche?
- `simulaciones/marte/mmx/` (`#viaje`, `#fobos`): MMX, rumbo a Fobos. La nave japonesa que va a traer un pedazo de una luna de Marte.
- `simulaciones/marte/agua/` (`#planeta`, `#jezero`, `#aire`): Marte con agua. Llena el lago de Jezero y mira cómo el Sol se llevó el aire.
- `simulaciones/marte/sobrevive/`: Sobrevive en Marte. Un juego: reparte las tareas durante 540 soles.
- `simulaciones/venus/rosa/`: La rosa de Venus. La flor de cinco pétalos que dibuja cada ocho años.
- `simulaciones/venus/globos-vega/` (`#flotar`, `#viaje`): Los globos Vega en las nubes de Venus. Dos globos soviéticos flotaron dos días allá en 1985.
- `simulaciones/venus/volcanes/` (`#donde`, `#boca`): Venus está vivo. Los volcanes que cambiaron en 1991 y se notaron en 2023.
- `simulaciones/jupiter/europa/` (`#baja`, `#marea`): Europa: un océano bajo el hielo. Perfora 29 km de hielo y baja hasta el fondo.
- `simulaciones/jupiter/migracion/`: Los planetas cambiaron de lugar. Cómo los gigantes se movieron y desparramaron el hielo.
- `simulaciones/saturno/titan-mares/`: Navegar en los mares de Titán. Mueve el barco, sube el viento y mira qué flota.
- `simulaciones/saturno/tres-lunas/` (`#japeto`, `#hiperion`, `#jano`): Tres lunas raras de Saturno. Jápeto de dos colores, Hiperión sin orden y dos que se cambian de carril.
- `simulaciones/neptuno/diamantes/` (`#baja`, `#laser`): Lluvia de diamantes. Dentro de Urano y Neptuno, y el experimento que lo sugiere.
- `simulaciones/pluton/planeta-nueve/`: ¿Existe el Planeta Nueve?. Las órbitas que lo sugieren y las que no encajan. Hipotético.
- `simulaciones/cometas/fabrica/`: Fabrica un cometa. Elige hielo, polvo y órbita, y mira sus dos colas.
- `simulaciones/asteroides/ceres-gauss/`: Encuentra Ceres como Gauss. Con tres miradas, halla la órbita del planeta que se perdió.
- `simulaciones/asteroides/2024-yr4/`: 2024 YR4: cómo sube y baja un riesgo. Por qué el riesgo sube antes de caer a cero.
- `simulaciones/sol/final/`: El último capítulo del Sol. De hoy a enana blanca: qué planetas se traga.
- `simulaciones/cabo-canaveral/orbitador/` (`#bodega`, `#cabina`): El transbordador por dentro. Saca el Hubble con el brazo y siéntate en la cabina.
- `simulaciones/tierra/auroras/` (`#escudo`, `#cielo`): Auroras y el escudo de la Tierra. Sube la fuerza de la tormenta del Sol y mira cómo bajan las auroras.
- `simulaciones/tierra/crateres/`: Los cráteres de la Tierra. Los golpes más grandes y famosos en un globo, con su tamaño y su edad.
- `simulaciones/tierra/pendulo/` (`#foucault`, `#coriolis`): El péndulo de Foucault y Coriolis. Un péndulo que delata el giro de la Tierra. En Quito no gira.
- `simulaciones/tierra/atmosfera/`: Las capas de la atmósfera. Sube desde el Malecón de Guayaquil hasta la Estación Espacial.
- `simulaciones/tierra/gps/` (`#burbujas`, `#einstein`): Cómo funciona el GPS. Cuatro satélites y la relatividad de Einstein para saber dónde estás.
- `simulaciones/tierra/reloj-de-sol/`: Un reloj de sol para Ecuador. Pruébalo, descarga la plantilla y ármalo con cartón y un palito.
- `simulaciones/tierra/cielo-borrado/`: El cielo que borran las luces. Sube las luces de la ciudad y mira cómo desaparece la Vía Láctea.
- `simulaciones/tierra/eclipse-2027/` (`#sombra`, `#lugar`): El eclipse total del 2 de agosto de 2027. La sombra cruza España, África y Arabia. Míralo desde cada ciudad.
- `simulaciones/tierra/eclipse-ecuador-2028/` (`#sombra`, `#lugar`): El anillo de Sol sobre Ecuador, 2028. 26 de enero de 2028: a qué hora y cuánto se tapa en tu ciudad.
- `simulaciones/tierra/cielo-nacimiento/`: El cielo del día en que naciste. Pon una fecha y un lugar: qué estrellas, planetas y Luna había.
- `simulaciones/tierra/pueblos/`: Las constelaciones de otros pueblos. Las mismas estrellas con las figuras de 26 pueblos.
- `simulaciones/tierra/tres-sistemas/`: Tolomeo, Copérnico y Kepler. ¿Quién acierta dónde estará Marte? Compara sus errores.
- `simulaciones/tierra/fotografia-noche/`: Cómo fotografiar la noche. Mueve las perillas de una cámara y mira qué foto sale.
- `mapa/extras.js`: herramientas del mapa principal (fechas históricas, pilotar, cine, música, postal e instalar); se bajan solo al usarlas. `mapa/lunas.js`: las lunas que faltaban (461 en total). `sw.js` y `manifest.webmanifest`: uso sin internet; `mapa/archivos.json` lo rehace `tools/generar-catalogo.py`. Enlaces: `#piloto`, `#musica`, `#cine`, `#fechas`, `#instalar`, `#postal=…`.
- `simulaciones/comun/kit.js`: piezas para páginas nuevas (bóveda del cielo, Vía Láctea, horizonte, gravedad entre cuerpos, lienzo plano, órbitas). `simulaciones/tierra/eclipse.js`: motor de eclipses de Sol; una página nueva de eclipse es una fecha y una lista de lugares.
- `simulaciones/naro/`: Naro: el cohete hecho en Corea del Sur. Mira despegar el Nuri desde una isla del sur de Corea, sobre el mapa real.
- `simulaciones/uchinoura/`: Uchinoura: un cohete delgado como un poste. El primer satélite de Japón, al quinto intento, y la salida de la Hayabusa.
- `simulaciones/taiyuan/`: Taiyuan: el puerto de las montañas. A 1 500 metros de altura, casi todo sale hacia el sur para pasar por los dos polos.
- `simulaciones/xichang/`: Xichang: de este valle salió la Chang’e 1. La primera nave china a la Luna, entre montañas.
- `simulaciones/wallops/`: Wallops: la isla de los cohetes. Cohetes desde 1945, y la noche en que la LADEE salió a la Luna.
- `simulaciones/kodiak/`: Kodiak: el cohete que se fue de lado. El puerto espacial de Alaska y la primera órbita de Astra.
- `simulaciones/plesetsk/`: Plesetsk: el cosmódromo secreto. Nadie lo reconocía, pero unos estudiantes ingleses lo descubrieron escuchando satélites.
- `simulaciones/palmachim/`: Palmachim: el puerto que lanza al revés. Hacia el oeste, contra el giro de la Tierra. Mira salir el Ofek‑1.
- `simulaciones/semnan/`: Semnan: un satélite llamado Esperanza. El puerto espacial del desierto de Irán y el pequeño Omid.
- `simulaciones/sohae/`: Sohae: lo que se sabe de un lugar cerrado. La estación de Corea del Norte, vista con satélites y radares.
- `simulaciones/mahia/`: Māhia: el puerto de Rocket Lab. El primer puerto privado que llegó a la órbita, en Nueva Zelanda.
- `simulaciones/andoya/`: Andøya: a la órbita desde el Ártico. El primer cohete que llegó a la órbita desde Europa continental.
- `simulaciones/esrange/`: Esrange: flota seis minutos y vuelve. Cohetes que suben y bajan, y globos del tamaño de un estadio, en la nieve de Suecia.
- `simulaciones/tierra/aristarco/` (`#angulo`, `#sombra`): Aristarco: qué tan lejos está el Sol. Con la media luna y un eclipse, hace 2 300 años. Repite su medida.
- `simulaciones/marte/paralaje-1672/` (`#dos`, `#cuenta`): Medir el sistema solar con Marte. París y Cayena miran Marte a la vez, y por primera vez se sabe qué tan lejos está el Sol.
- `simulaciones/tierra/precesion/` (`#trompo`, `#polar`): La Tierra cabecea como un trompo. Viaja miles de años y mira qué estrella marca el norte.
- `simulaciones/tierra/zodiaco/`: Las trece del zodiaco. Elige un cumpleaños y mira delante de qué constelación estaba el Sol de verdad.
- `simulaciones/tierra/luz-zodiacal/` (`#cielo`, `#polvo`): La luz zodiacal. Una pirámide de luz al anochecer: es polvo entre los planetas.
- `simulaciones/luna/sismografo/` (`#golpe`, `#dentro`): La Luna suena como una campana. Golpéala y mira por qué tiembla más de una hora.
- `simulaciones/luna/camara-apolo/` (`#arma`, `#foto`): La cámara del Apolo. Arma la Hasselblad y toma tu foto apuntando con el pecho.
- `simulaciones/tierra/gravity-probe-b/` (`#orbita`, `#bola`): Gravity Probe B. Cuatro esferas casi perfectas para saber si la Tierra arrastra el espacio.
- `simulaciones/luna/motor-ascenso/` (`#arma`, `#sube`): El motor que tenía que encender. Para volver de la Luna había uno solo y sin repuesto. Ármalo y despega.
- `simulaciones/telescopios/merz-quito/` (`#cupula`, `#ocular`): El telescopio Merz de Quito. Un telescopio de 1875 que todavía funciona, en el parque La Alameda.
- `simulaciones/telescopios/yerkes/` (`#cupula`, `#lente`): Yerkes: la lente más grande. Un tubo de 19 metros, un piso que sube y baja, y por qué no hay una lente mayor.
- `simulaciones/telescopios/hooker/` (`#cupula`, `#cefeida`, `#crece`): Hooker: el que agrandó el universo. Busca la estrella que late en Andrómeda, como Hubble en 1923.
- `semana.js` + `#semana` en el mapa (M8): lo que se ve en el cielo en los próximos días desde el lugar elegido. `pasaporte/` (M7): un sello por mundo; lee «orbita-visitas», que anota `simulaciones/comun/puerta.js`. Ese mismo archivo pone el botón «Ir a…» junto a cada «← volver» (M6) y lo carga `liviano.js`.
- `simulaciones/sitio/puerto.js`: arma un puerto espacial completo con datos (lugares, cohete por etapas, torre y despegue). Los trece puertos de enero de 2027 son una página corta (`puerto.js` en su carpeta) que lo usa.
- `simulaciones/telescopios/cupula.js`: cúpula, montura ecuatorial, tubo y mandos de los telescopios históricos. `simulaciones/comun/centra.js`: centra la escena en el hueco que dejan los paneles.
- `simulaciones/taller/x-15/` (`#arma`, `#vuela`, `#timones`): El avión que tocó el espacio. Elige ángulo y motor y mira hasta dónde llega el X‑15.
- `simulaciones/taller/lk/` (`#arma`, `#baja`, `#compara`): La nave lunar que esperó. El módulo soviético para un solo cosmonauta, junto al del Apolo.
- `simulaciones/taller/canadarm2/` (`#arma`, `#mueve`, `#camina`, `#mano`): El brazo que camina. Mueve los 17 metros del Canadarm2 y hazlo andar por la Estación.
- `simulaciones/taller/taladro/` (`#arma`, `#muestra`, `#perfora`): Guardar un pedazo de Marte. Tres robots, 43 tubos y una roca que se deshace.
- `simulaciones/taller/moxie/` (`#arma`, `#enciende`, `#cuanto`): Aire hecho en Marte. La caja que sacó oxígeno del aire de otro planeta.
- `simulaciones/taller/pila-de-plutonio/` (`#arma`, `#calor`, `#anios`): Calor que se vuelve luz. La pila que mantiene vivos a los rovers sin sol ni recarga.
- `simulaciones/taller/computadora-apolo/` (`#arma`, `#teclado`, `#teje`): La computadora tejida a mano. Úsala con su teclado de verdad y teje un programa con hilo.
- `simulaciones/taller/espejo-lunar/` (`#arma`, `#rebota`, `#mide`): Un espejo en la Luna. Cien esquinas de vidrio que devuelven la luz desde 1969.
- `simulaciones/taller/bano-espacial/` (`#arma`, `#usa`, `#agua`): Ir al baño sin caer. El aire en lugar del agua, y el pis que vuelve a ser agua limpia.
- `simulaciones/cabo-canaveral/transportes/` (`#flota`, `#arma`, `#maneja`, `#quien`): Los que mueven cohetes. La oruga, el tren, la barcaza y el 747 del transbordador, a escala.
- `simulaciones/cabo-canaveral/transportes/vehiculos.js`: nueve vehículos a tamaño real para otras páginas (`oruga`, `ots`, `srm`, `pct`, `tren`, `pegasus`, `sca`, `astrovan`, `electrica`).
- `simulaciones/tierra/estaciones/`: primera página de la Tierra como planeta. `sol.js` da el Sol para cualquier ciudad y día (`cenit()` = días sin sombra). `#ciudad`, `#globo`, `#anio`.
- `simulaciones/cinturon/`: los huecos de Kirkwood. `datos.json` trae el histograma del semieje de 869 927 asteroides numerados del MPCORB del
  Minor Planet Center (7 dic 2026) y 4 000 con sus elementos para el 3D (órbitas de Kepler; «ordenar por semieje» hace visibles los huecos);
  los tirones de Júpiter: conjunciones exactas que en las resonancias 3:1, 5:2, 7:3 y 2:1 caen siempre en los mismos puntos.
- `simulaciones/jupiter/galileo/`: caída de la sonda de Galileo en Júpiter (7 dic 1995): entrada a 47,4 km/s (≈ 238 g, calibrado), paracaídas
  en E + 172 s y descenso hasta 22 bar en E + 61,4 min; temperatura medida por ASI sobre 1 bar y adiabática ajustada debajo, alturas hidrostáticas
  (salen 28 km en la tropopausa y −133 km a 22 bar, como las medidas), nubes del nefelómetro y un modo imaginario que sigue bajando.
- `simulaciones/saturno/encelado/`: los géiseres de Encélado: granos de hielo que salen de las cuatro rayas de tigre con la gravedad real
  (GM de JPL; velocidades ilustrativas), chorros más fuertes lejos de Saturno (Hedman 2013), anillo E y el paso E21 de Cassini a 49 km.
- `simulaciones/neptuno/triton/`: Voyager 2 en Neptuno (25 ago 1989): hipérbola con las asíntotas de JPL Horizons y el paso de 4 950 km del
  resumen de JPL (giro de 54°); Tritón con elementos de JPL SSD (máximo acercamiento ≈ 40 000 km); géiseres de 8 km con deriva de 150 km.
- `simulaciones/neptuno/arcos/`: los arcos del anillo Adams. En 3D, arcos y Galatea con los movimientos medios y las longitudes del VLT
  (Souami et al. 2022: 820,11178 y 839,66134 °/d; Fraternité 217,43° y Galatea 259,58° el 23 ago 2016), polo de la IAU y Sol de JPL. «De cerca»: el
  marco de los arcos con las longitudes de Voyager, la onda de 42 lóbulos y ±29,6 km (Lindblad 42:43) y los 86 sitios de la CIR, que se separan
  0,0060 °/d de los arcos (~59° en 27 años). Brillos de 1989 a 2022 interpolados de lo que describen las observaciones; Sincerity (Webb, 2022;
  anunciado el 16 oct 2026). Experimento: dispersión de Kepler (~3,4 años), trampa CIR y lunitas co-orbitales (péndulo ilustrativo).
- `simulaciones/urano/anillos/`: el descubrimiento de los anillos de Urano por ocultación (10 mar 1977, KAO): geometría en el cielo con el polo
  de Urano y los radios de PDS; la caída de 7 s del anillo ε sale 39 min antes del planeta. Anchos de ε y profundidades, de Elliot et al. 1977.
- `simulaciones/cinturon/dawn/`: Dawn en Vesta y Ceres: tramos en espiral entre posiciones reales (Standish y SBDB) con las fechas de la misión,
  y órbitas de cada fase con la GM real (LAMO de Vesta 4,3 h y de Ceres 5,5 h, como reporta la NASA). Modelos de Vesta y Ceres procedurales.
- `simulaciones/venus/venera13/`: Venera 13 en la superficie de Venus (1 mar 1982): reloj de 127 min frente a los 32 de diseño, 457 °C y 89 atm,
  densidad del aire como gas ideal de CO₂; nave y terreno aproximados; el orden de los trabajos en el reloj es ilustrativo.
- `simulaciones/mercurio/dia/`: el Sol que da marcha atrás: Kepler con los elementos de JPL y giro uniforme de 2/3 del año; salen solos los 8,1 días y 1,11° de
  retroceso, el doble amanecer (franja de ~47 km), los 176 días del día solar y los polos calientes (temperatura de equilibrio). Excentricidad ajustable.
- `simulaciones/venus/venera13/`: `#bajada` (de 63 km al suelo con la atmósfera VIRA; dos coeficientes ajustados, dura 65 min), `#suelo`, `#foto` y `#venus`.
- `simulaciones/titan/dragonfly/`: `#llegada` (plan de la NASA, Wright y colegas 2026; la entrada se integra y da 145 km y Mach 1,5 a los 401 s) y `#ruta`
  (25 sitios y 115 km hacia el cráter Selk, ruta ilustrativa), además de `#vuelo`, `#fisica`, `#donde` y `#mision`.
- `simulaciones/neptuno/lunas/`: las 16 lunas conocidas con elementos medios de JPL. `simulaciones/neptuno/tormentas/`: `#mancha`, `#vuelta` (NDS‑2018), `#vientos` y `#auroras`.
- `simulaciones/asteroides/muestras/`: `#bennu` (fuerza constante de 8,7 N ajustada para hundirse ~49 cm en 6 s), `#ryugu`, `#canon` (cráter SCI con la gravedad real de Ryugu) y `#traje`.
- `simulaciones/sol/orbiter/`: `#orbita` (el periodo sale de las fechas de los sobrevuelos de Venus de la ESA; la inclinación de 2028, ≈ 30°, está calculada), `#polo`, `#nave` y `#venus` (hipérbola a escala).
  Estas cuatro páginas usan `simulaciones/cometas/comun.js` y `comun.css`.
- `modelos/naves.js`: modelos 3D de las 15 naves y satélites del mapa principal (James Webb, Hubble, ISS, Tiangong, GPS, GOES-19,
  Voyager, Pioneer, New Horizons, Cassini con Huygens, Juno, Parker y Europa Clipper). Al enfocar uno, el punto se convierte en el modelo
  con un acercamiento continuo; se orienta como vuela de verdad y lo ilumina el Sol real. Enlace directo: `#ver=jwst`.
- `simulaciones/estaciones/`: estaciones espaciales, una por tanda. `iss/` es la Estación Espacial Internacional: órbita en vivo con SGP4
  (TLE de CelesTrak, `comun/satellite.min.js`) y pasos visibles desde Guayaquil; interior recorrible de los 18 módulos (`interior.js`, con volúmenes
  de colisión y rutas entre escotillas) con la Tierra real en las ventanas; armado de 1998 a 2026 (`datos.js`) y el lanzamiento de cada pieza
  en su Protón, transbordador, Soyuz o Falcon 9 (`lanzamiento.js`).
  `interactivo.js` agrega lo que se puede hacer por dentro: entrar a las cabinas para dormir (4 en Harmony, 2 kayutas en Zvezdá),
  salir a una caminata espacial desde la esclusa Quest (traje, despresurización y salida atado a la estación) y experimentos en los laboratorios
  (guantera con agua en Destiny, ventana de ciencia, huerto Veggie en Columbus y CubeSats desde Kibō). Las texturas se dibujan en canvas (`tex.js`): no descarga imágenes nuevas.
  `mir/` es la Mir (1986–2001): reutiliza los módulos, texturas y la órbita de `iss/`; órbita histórica con TLE sintético (51,6°, ≈ 390 km) y deslizador de fecha; interior con kayutas, esclusa de Kvant‑2 con trajes Orlan, invernadero Svet y el incendio de 1997 (`interactivo.js`); escenas del choque de la Progress M‑34 y de la reentrada de 2001; armado con 7 vuelos (Protón‑K y STS‑74).
  `tiangong/` es la estación china: órbita en vivo (TLE de CelesTrak, NORAD 48274, con órbita típica de respaldo) y pasos sobre Guayaquil; modelo propio de Tianhe, Wentian y Mengtian con los laboratorios en pivotes sobre el nodo (transposición); interior con 3 cabinas, la esclusa de Wentian con trajes Feitian, arroz espacial, la «Clase en el espacio» y la esclusa de carga de Mengtian; escenas del giro de Mengtian (2022), la ventana rota de la Shenzhou‑20 (2025) y una proyección con Xuntian y el módulo de ampliación; armado con Larga Marcha 5B, 2F y 7.
  `saliut/` (Saliut 1 a 7) y `tiangong-1-2/` son estaciones de un solo cuerpo y comparten página: `comun/pagina.js` y `comun/pagina.css`. Cada carpeta solo aporta `datos.js`, `modelo.js`, `interactivo.js` y `escenas.js`; el interior y los cohetes son los de `mir/` y `tiangong/`, a los que el `importmap` de la página les cambia los datos. La estación se elige con `?e=7` o con el ancla: `saliut/#saliut7-rescate`, `saliut/#saliut3-canon`, `tiangong-1-2/#tiangong1-clase`, y siempre `-dentro` o `-despegue`. Si se cambian `mir/interior.js`, `mir/lanzamiento.js`, `tiangong/interior.js` o `tiangong/lanzamiento.js`, hay que volver a probar estas dos páginas.
  `acoplamiento/` es el minijuego de acoplamiento manual (Crew Dragon a IDA‑2 el 31 may 2020; Soyuz MS‑13 a Poisk el 26 ago 2019). `vuelo.js` es la física (ecuaciones de Hill, giro de la nave, piloto automático y evaluación del contacto), `naves.js` las naves y los puertos, `cabina.js` las cabinas, `pantalla.js` la mira y el periscopio, `datos.js` los límites, la lección y las fuentes, y `juego.js` las cámaras, los mandos y el flujo. La estación sale de `iss/modelo.js` con la fecha de cada misión, con las piezas quietas unidas por material. Enlaces: `#dragon`, `#soyuz`, y con `-aprender`, `-volar` o `-auto`.
  `mochilas/` es el minijuego de las caminatas con gas frío: pistola HHMU (Gemini 4, 1965), MMU (STS‑41‑B, 1984), 21KS o SPK (Mir, 1 y 5 feb 1990) y SAFER (STS‑64, 1994). `vuelo.js` es la física (chorros, gas limitado, freno de giro, órbita, línea de vida con torno, golpes) y la cuerda; `trajes.js` son los trajes G4C, EMU y Orlan con los brazos en los mandos (salen de `jpl/trajes`), `equipos.js` los cuatro aparatos, `naves.js` la Gemini 4, el transbordador con la bodega abierta y el muelle de Kvant‑2 (la Mir sale de `mir/modelo.js` con la fecha de 1990), `misiones.js` los pasos, los datos y las fuentes, y `juego.js` las cámaras, los mandos, las ayudas y el piloto automático. Enlaces: `#hhmu`, `#mmu`, `#spk`, `#safer`; y por caminata `#white`, `#mccandless`, `#serebrov`, `#viktorenko`, `#safer` con `-volar`, `-auto` o `-libre`.
  `prototipos/` reúne las que volaron sin tripulación: la maqueta del MOL (1966), Genesis I y II (2006 y 2007) y Haven Demo (2025). Modelos propios en `modelo.js` (la tela de las Genesis es una malla que se infla), interior de las Genesis, escenas (satélites del MOL, cápsula Gemini B, inflado, ala solar, reentrada) y despegue en Titan IIIC, Dnepr desde su silo y Falcon 9. Enlaces directos: `#mol`, `#genesis1`, `#genesis2`, `#haven`, y con `-dentro` o `-despegue`.
- `simulaciones/cosmonautas/`: historia espacial soviética y rusa. `index.html` es un museo recorrible de diez salas (`salas.js` tiene los textos y las piezas; `museo.js` el edificio, los mosaicos, el recorrido guiado y el paseo libre). Cada sala se arma al acercarse y se suelta al alejarse. Enlace directo a cualquier pieza: `#leonov`, `#n1`, `#memoria`…
  `sputnik/`, `laika/` y `gagarin/` son los tres vuelos, con la misma página (`comun/vuelo.js`): lanzamiento, órbita, nave por dentro e historia; Gagarin suma la cabina en primera persona (`cabina.js`) y el regreso (`regreso.js`). `comun/trayectorias.json` es la subida de cada cohete, integrada fuera de línea con empujes y masas del R‑7 y ajustada a los tiempos, alturas y velocidades publicados; `orbita.js` calcula la órbita (Kepler con J2) desde el despegue real; `cohete.js`, `naves.js` y `sitio1.js` son el R‑7, los satélites y la plataforma como en 1957–1961; `figuras.bin` son la escultura de Laika y las del cosmonauta. Fuentes: russianspaceweb.com (Anatoly Zak), Asif Siddiqi (NASA SP‑2000‑4408), NASA NSSDCA, ESA, The Space Review y D. Malashenkov (2002).
- `simulaciones/luna/eagle/`: minijuego del alunizaje del Apolo 11 desde los 125 m (programa P66). `vuelo.js` es la física (gravedad lunar, combustible, rapidez de bajada pedida, límites reales del tren), `terreno.js` el suelo con el cráter West y las piedras (aproximado a partir del mapa real), `lm.js` el módulo lunar, `juego.js` las cámaras, los mandos y el piloto automático. Enlaces: `#volar`, `#demo` y `#compu` (qué pasaba si nadie tocaba nada).
- `simulaciones/cabo-canaveral/transbordador/`: minijuego del aterrizaje sin motor del Discovery (STS‑133, pista 15). `vuelo.js` es el planeador (sustentación, resistencia, freno de aire, giro de aproximación, senda de 20°, toque y frenado), `orbitador.js` la nave, `mundo.js` el terreno (dibujado, con fotos satelitales de Esri encima cuando hay internet). Enlaces: `#final`, `#completo` y `#demo`.
  Los dos usan `simulaciones/comun/pilotaje.js` y `pilotaje.css` (tarjeta, mandos, medidores, cámaras, sonido y resultado) y `comun/fundir.js`.
- `simulaciones/starbase/captura/` (`#volar`, `#demo`), `simulaciones/starbase/captura-nave/` (`#volar`, `#demo`; usa el escenario de `captura/mundo.js` con `dia:true` y la nave con aletas móviles de `starbase/comun/nave.js`), `simulaciones/marte/grua/` (`#corto`, `#volar`, `#demo`), `simulaciones/marte/ingenuity/` (`#primero`, `#record`, `#programa`, `#demo`) y `simulaciones/luna/reentrada/` (`#volar`, `#angulo`, `#demo`): minijuegos de pilotar. En cada carpeta, `vuelo.js` es la física (sin gráficos, se puede probar en Node) y `juego.js` las cámaras, mandos, ayudas y textos.
  Todos usan `simulaciones/comun/partida.js`, que pone el menú, los niveles, el reloj, la demostración y el resultado. `comun/satelite.js` pone fotos de Esri sobre un suelo dibujado y `marte/comun/suelo.js` genera el terreno marciano.
- `tools/hornear_osm.py`: descarga los edificios de OpenStreetMap y los guarda en `edificios-osm.bin` (formato compacto OSB2);
  un flujo de GitHub Actions lo ejecuta una vez al mes.
- `datos/incrustado.js`: copia de datos y texturas para abrir `index.html` con doble clic (sin servidor). En la web no se descarga. Se rehace con `python tools/generar-incrustado.py`.
- `comun-mas/`: piezas compartidas por seis páginas del «Más allá» (`supernovas/`, `t-coronae/`, `ondas-gravitacionales/`, `lentes/`, `medir-universo/`, `atomos/`): `plano.js` (lienzo 2D, deslizadores y botones), `base.js` (pestañas, ficha, puntos y sombreadores a pantalla completa para las 23 páginas de dic 2026) y `noche.js` (el cielo real de cualquier fecha y lugar).

## Uso sin internet

`index.html` funciona abriéndolo en el navegador, pero los videos de YouTube solo se ven dentro de la página cuando se sirve por http(s). En Windows, `Abrir simulador.bat` lo abre con un pequeño servidor local.
