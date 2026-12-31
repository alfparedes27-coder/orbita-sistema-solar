"""Mapas de Marte de 4096 × 2048 que no son de la NASA (F2 y F3, 31 dic 2026):
 - Tianwen-1 (China, NAOC/GRAS), 76 m por punto, servido por el CDS de Estrasburgo (licencia ODbL).
 - Mars Express HRSC (ESA/DLR/FU Berlin, CC BY-SA 3.0 IGO), 2 km por punto.
Quedan con 0° E en el borde izquierdo, como marte.webp. La alineación se comprueba comparándolos con ese mapa."""
import io, re, sys, json, urllib.request, urllib.parse
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
T = 'simulaciones/tex/'; UA = {'User-Agent': 'Orbita/1.0 (https://alfparedes27-coder.github.io/orbita-sistema-solar/)'}; LOG = []
def di(*a): t = ' '.join(map(str, a)); print(t, flush=True); LOG.append(t)
def baja(u, t=600): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read()
ref = np.asarray(Image.open(T + 'marte.webp').convert('L').resize((360, 180)), float)
def parecido(im):
    """mejor corrimiento en longitud y si está volteado"""
    a = np.asarray(im.convert('L').resize((360, 180)), float)[20:160]; r = ref[20:160]; r = (r - r.mean()) / r.std(); best = (-9, 0, 0)
    for f in (0, 1):
        b = a[:, ::-1] if f else a; b = (b - b.mean()) / (b.std() + 1e-9)
        for d in range(360):
            c = float((np.roll(b, d, 1) * r).mean()); best = max(best, (c, d, f))
    return best
def guarda(im, n):
    c, d, f = parecido(im); di(n, 'tamaño', im.size, 'parecido', round(c, 3), 'corrimiento', d, 'volteado', f)
    if c < .5: di(n, 'NO se parece al mapa de referencia: no se guarda'); return False
    if f: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if 2 < d < 358: a = np.asarray(im); im = Image.fromarray(np.roll(a, round(d / 360 * a.shape[1]), 1))
    im.resize((4096, 2048), Image.LANCZOS).save(T + n + '.webp', quality=78, method=6); return True
def tianwen():
    q = dict(hips='CDS/P/Mars/Tianwen1-MoRIC', width=6000, height=3000, fov=360, projection='CAR', coordsys='icrs', ra=180, dec=0, format='jpg')
    guarda(Image.open(io.BytesIO(baja('https://alasky.cds.unistra.fr/hips-image-services/hips2fits?' + urllib.parse.urlencode(q)))).convert('RGB'), 'marte-tianwen')
def hrsc():
    P = 'https://hrscteam.dlr.de/public/data/globalcolor.php'; h = baja(P, 120).decode('utf8', 'replace'); L = [urllib.parse.urljoin(P, x) for x in re.findall(r'href=["\']([^"\']+)["\']', h)]
    C = [u for u in L if re.search(r'\.(tif|tiff|jpg|jpeg|png)$', u, re.I)]; di('HRSC, archivos:', *C)
    C = [u for u in C if re.search('rgb', u, re.I)] or C; C.sort(key=lambda u: (not re.search('equi|global|cyl', u, re.I), not u.lower().endswith(('jpg', 'png'))))
    for u in C[:6]:
        try: im = Image.open(io.BytesIO(baja(u))).convert('RGB')
        except Exception as e: di(u, repr(e)[:160]); continue
        di(u, im.size)
        if im.size[0] >= 4000 and abs(im.size[0] / im.size[1] - 2) < .05 and guarda(im, 'marte-hrsc'): return
for f in (tianwen, hrsc):
    try: f()
    except Exception as e: di(f.__name__, 'falló:', repr(e)[:300])
json.dump(LOG, open(T + 'marte-hd.json', 'w'), ensure_ascii=False, indent=1)
