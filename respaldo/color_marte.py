"""El color de las Viking trae sombras, nubes y escarcha pegadas. Deja el color suave y quita casi toda la sombra: la luz la pone el relieve. Los recuadros finos toman el color del grueso para que no se note la unión.
python3 tools/color_marte.py carpeta_original carpeta_final"""
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
O, F = sys.argv[1] + '/', sys.argv[2] + '/'
def abre(n): return np.asarray(Image.open(O + n + '.webp').convert('RGB')).astype('f4')
def suave(a, s): b = np.stack([gaussian_filter(np.minimum(a[..., i], np.percentile(a[..., i], 93)), s) for i in range(3)], -1); m = b.mean((0, 1)); return (m + (b - m)*.9)*np.array([1.04, .96, .84])
def fin(a, b, s, n): y = a.mean(2); d = np.clip(y - gaussian_filter(y, s), -26, 20); Image.fromarray(np.clip(b*(1 + .22*d/np.maximum(20, b.mean(2)))[..., None], 0, 255).astype('u1')).save(F + n + '.webp', quality=78, method=6); print(n, b.mean((0, 1)).round())
for g, c in (('valles', 'vallesfino'), ('olimpo', 'caldera')):
    a = abre(g); s = max(a.shape)/110; b = suave(a, s); fin(a, b, s, g); J, K = (json.load(open(O + x + '.json')) for x in (g, c)); k = J['ppd']; x, y = int((K['lon'] - J['lon'])*k), int((J['lat'] - K['lat'])*k); w, h = K['nx']*k//K['ppd'], K['ny']*k//K['ppd']
    q = np.stack([np.asarray(Image.fromarray(b[y:y + h, x:x + w, i]).resize((K['nx'], K['ny']), Image.BICUBIC)) for i in range(3)], -1); fin(abre(c), q, s*K['ppd']/k, c)
