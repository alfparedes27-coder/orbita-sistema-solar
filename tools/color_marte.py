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

# sitios de cuadrados encajados: el color sale de marte.webp (el del globo) y de la foto solo queda el detalle; en los niveles de menos de 8 m, la foto fina (HiRISE) manda
import os; GL = {m: np.asarray(Image.open(f'simulaciones/tex/{m}.webp').convert('RGB')).astype('f4') for m in ('marte', 'luna')}; g = np.pi/180; from scipy.ndimage import map_coordinates
for n in ('jezero', 'gale', 'apolo17', 'apolo11', 'tycho'):
    if not os.path.exists(O + n + '.json'): continue
    J = json.load(open(O + n + '.json')); luna = J['mundo'] == 'luna'; G = GL[J['mundo']]; R, la0, lo0 = J['R'], J['lat']*g, J['lon']*g
    for i, q in enumerate(J['niv']):
        a = abre(f'{n}-{i}'); N = a.shape[0]; e = ((np.arange(N) + .5)/N - .5)*q['T']; x, y = np.meshgrid(e, -e); r = np.hypot(x, y) + 1e-6; c = r/R; la = np.arcsin(np.cos(c)*np.sin(la0) + y*np.sin(c)*np.cos(la0)/r); lo = lo0 + np.arctan2(x*np.sin(c), r*np.cos(la0)*np.cos(c) - y*np.sin(la0)*np.sin(c))
        H, W = G.shape[:2]; cc = [(.5 - la/np.pi)*H - .5, ((lo/(2*np.pi) + (.5 if luna else 0)) % 1)*W - .5]; b = np.stack([map_coordinates(G[..., k], cc, order=1, mode='grid-wrap') for k in range(3)], -1)
        y0 = a.mean(2); s = N/8; d = y0 - gaussian_filter(y0, s); paso = q['T']/N; f = .36 if luna else .4 if n == 'gale' or paso > 8 else .7; d = np.clip(d/np.maximum(25, gaussian_filter(y0, s)), -.5, .5)
        Image.fromarray(np.clip(b*(1 + f*d)[..., None], 0, 255).astype('u1')).save(F + f'{n}-{i}.webp', quality=76, method=6)
    f = np.asarray(Image.open(F + f'{n}-9.webp').convert('RGB')).astype('f4').mean((0, 1)); J['tono'] = [round(float(v), 3) for v in ((np.array([130, 127, 121] if luna else [178, 128, 92])/255)**2.2/(f/255)**2.2)]; json.dump(J, open(F + n + '.json', 'w')); print(n, 'listo', f.round(), J['tono'])
