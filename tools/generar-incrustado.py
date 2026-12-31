#!/usr/bin/env python3
"""Rehace datos/incrustado.js: la copia de datos y texturas para abrir index.html con doble clic (sin servidor).
Correr desde la raíz del repositorio cuando cambien datos/*.json o simulaciones/tex/. Necesita Pillow."""
import base64, io, json, re
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent; T = R/'simulaciones/tex'; S = R/'datos/incrustado.js'
viejo = json.loads(S.read_text(encoding='utf-8').split('=', 1)[1].strip().rstrip(';'))
d = {k: json.loads((R/f'datos/{k}.json').read_text(encoding='utf-8')) for k in ('efemerides', 'cielo', 'mapa-sims')}
def uri(f, ancho, q=80):
    im = Image.open(T/f); png = f.endswith('.png'); im = im.convert('RGBA' if png and im.mode in ('RGBA', 'LA', 'P') else im.mode if png else 'RGB')
    if im.width > ancho: im = im.resize((ancho, round(im.height*ancho/im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'PNG') if png else im.save(b, 'WEBP', quality=q, method=6)
    return f"data:image/{'png' if png else 'webp'};base64," + base64.b64encode(b.getvalue()).decode()
tex = {'tierra': uri('tierra-dia.webp', 2048), 'mascara': uri('tierra-mascara.png', 1024), 'luna': uri('luna.webp', 1024), 'marte': uri('marte.webp', 1024), 'noche': uri('tierra-noche.webp', 1024), 'anillos': uri('anillos-saturno.png', 4096), 'relieve': uri('luna-relieve.jpg', 1024)}
for k in ('vialactea', 'lunacara'): tex[k] = viejo['tex'][k]
mapas = re.search(r"REAL_MAPS = \{(.*?)\}", (R/'index.html').read_text(encoding='utf-8'), re.S).group(1)
for k, f in re.findall(r"(\w+):'([^']+)'", mapas): tex[k] = uri(f, 1024, 76)
d['tex'] = tex
S.write_text('// Copia de los datos y texturas para abrir el simulador sin servidor (file://). En la web no se carga.\nwindow.ORBITA_EMBED=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print({k: len(v)//1024 for k, v in tex.items()}, S.stat().st_size//1024, 'KB')
