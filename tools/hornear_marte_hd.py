"""Mapas de Marte de 4096 × 2048 que no son de la NASA (F2 y F3, 31 dic 2026):
 - Tianwen-1 (China, NAOC/GRAS), 76 m por punto, servido por el CDS de Estrasburgo (licencia ODbL).
 - Mars Express (ESA/DLR/FU Berlin, CC BY-SA 3.0 IGO), franja por franja y con huecos: es lo que tiene el CDS. El mosaico completo de 2 km por punto
   (doi.org/10.57780/esa-t4y39mj) está en servidores de Berlín y la ESA que no contestan a la acción: si algún día se baja a mano, va en marte-hrsc.webp.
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
    # el de China es a color casi natural, con pocas sombras: se parece poco (≈ 0,3), pero el corrimiento tiene que dar 0
    if c < .15 or c < .5 and (f or 3 < d < 357): di(n, 'NO se parece al mapa de referencia: no se guarda'); return False
    if f: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if 2 < d < 358: a = np.asarray(im); im = Image.fromarray(np.roll(a, round(d / 360 * a.shape[1]), 1))
    im.resize((4096, 2048), Image.LANCZOS).save(T + n + '.webp', quality=78, method=6); return True
def tianwen():
    q = dict(hips='CDS/P/Mars/Tianwen1-MoRIC', width=6000, height=3000, fov=360, projection='CAR', coordsys='icrs', ra=180, dec=0, format='jpg')
    guarda(Image.open(io.BytesIO(baja('https://alasky.cds.unistra.fr/hips-image-services/hips2fits?' + urllib.parse.urlencode(q)))).convert('RGB'), 'marte-tianwen')
def hrsc():
    # 1) ¿lo tiene el CDS?
    try:
        ids = [x for x in baja('https://alasky.cds.unistra.fr/MocServer/query?client_category=Solar%20system*&get=id&fmt=ascii', 120).decode().split() if 'mars' in x.lower()]; di('CDS, mapas de Marte:', *ids)
        for h in [x for x in ids if re.search('hrsc|Mars/Express', x)]:
            q = dict(hips=h, width=6000, height=3000, fov=360, projection='CAR', coordsys='icrs', ra=180, dec=0, format='jpg')
            if guarda(Image.open(io.BytesIO(baja('https://alasky.cds.unistra.fr/hips-image-services/hips2fits?' + urllib.parse.urlencode(q)))).convert('RGB'), 'marte-hrsc'): return
    except Exception as e: di('CDS:', repr(e)[:200])
    # 2) archivo de la ESA
    try:
        P = 'https://psaftp.esac.esa.int/Guest-Storage-Facility/Mars_HRSC_High-Altitude-Mosaic_V1.0/'; L = [P]; F = []
        while L and len(F) < 80:
            u = L.pop(0)
            for x in re.findall(r'href="([^"?]+)"', baja(u, 60).decode('utf8', 'replace')):
                v = urllib.parse.urljoin(u, x)
                if v.startswith(u) and v != u: (L if v.endswith('/') else F).append(v)
        di('ESA, archivos:', *F); C = [u for u in F if re.search('rgb', u, re.I) and re.search(r'\.(tif|tiff|png|jpg)$', u, re.I)]
        for u in C[:4]:
            im = Image.open(io.BytesIO(baja(u))).convert('RGB'); di(u, im.size)
            if abs(im.size[0] / im.size[1] - 2) < .05 and guarda(im, 'marte-hrsc'): return
    except Exception as e: di('ESA:', repr(e)[:200])
    # 3) el equipo de la cámara, en Berlín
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
