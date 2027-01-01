// Centra la escena de una página en el hueco libre entre los paneles, y la vuelve a centrar si cambian.
import { encuadrar, alCambiarPaneles } from './encuadre.js';
export function centra(P){ const f = () => encuadrar(P.cam); alCambiarPaneles(f); addEventListener('resize', () => requestAnimationFrame(f)); requestAnimationFrame(f); return P; }
