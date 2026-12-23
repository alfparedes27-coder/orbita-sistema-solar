// Vuelo 3: el motor apagado seguía empujando un poco. Modelo simple (se prueba en Node): el empujón que queda baja a la mitad cada segundo, más o menos,
// y unos empujadores separan las etapas a VS m/s. Si se separan muy pronto, la primera etapa alcanza a la segunda.
export const VS = .8, AR = 4, TR = 1.4, LIBRE = 2.3;   // m/s, m/s², s, y los metros que la tobera debe recorrer para salir del cohete de abajo
export const hueco = (w, t) => t <= 0 ? 0 : VS*t - AR*TR*Math.exp(-w/TR)*(t - TR*(1 - Math.exp(-t/TR)));
export function resultado(w){ let max = 0; for (let t = 0; t < 14; t += .02){ const h = hueco(w, t); max = Math.max(max, h); if (t > .1 && h <= max - .03 && h < LIBRE) return { choca:true, t, max }; if (h > LIBRE + 1.5) return { choca:false, t, max:h }; } return { choca:max < LIBRE, t:14, max }; }
