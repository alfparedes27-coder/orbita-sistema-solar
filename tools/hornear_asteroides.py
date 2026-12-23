#!/usr/bin/env python3
"""Hornea los asteroides reales del mapa: descarga MPCORB (Minor Planet Center) y lo guarda en binarios pequeños.
Salida en datos/asteroides/: t0.bin … t3.bin (del más brillante al más débil), nombres.json e info.json.
Cada archivo guarda n objetos por columnas: a (u24, log2), e, i, nodo, perihelio, M (u16 cada uno), H (u8), número (u24), clase (u8).
M se refiere a la época de info.json. Lo corre la acción «asteroides.yml»; también sirve con un MPCORB.DAT.gz ya descargado:
  python3 tools/hornear_asteroides.py [MPCORB.DAT.gz]
Entran todos los asteroides numerados y, además, los de más allá de Neptuno sin número que tengan más de una oposición."""
import datetime, gzip, json, math, os, sys, urllib.request
import numpy as np
SAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'datos', 'asteroides'); os.makedirs(SAL, exist_ok=True)
URL = 'https://minorplanetcenter.net/iau/MPCORB/MPCORB.DAT.gz'
if len(sys.argv) > 1: crudo = open(sys.argv[1], 'rb').read()
else: crudo = urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'orbita-sistema-solar (educational project)'}), timeout=900).read()
txt = gzip.decompress(crudo).decode('latin-1').split('\n'); print(len(txt), 'líneas')
ini = next(i for i, l in enumerate(txt) if l.startswith('-----')) + 1
B36 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; V = {c: i for i, c in enumerate(B36)}
def epoca(p):
    y = V[p[0]]*100 + int(p[1:3]); m = V[p[3]]; d = V[p[4]]; return datetime.date(y, m, d).toordinal() + 1721424.5
def numero(p):
    p = p.strip()
    if len(p) != 5: return 0
    n = 0
    if p[0] == '~':
        for c in p[1:]: n = n*62 + V[c]
        return n + 620000
    return V[p[0]]*10000 + int(p[1:]) if p[1:].isdigit() else 0
R = []; N = {}; REF = 2461200.5
for l in txt[ini:]:
    if len(l) < 160: continue
    try:
        num = numero(l[:7]); a = float(l[92:103]); e = float(l[70:79])
        if not num and not (a > 30 and l[123:126].strip().isdigit() and int(l[123:126]) > 1): continue
        if e >= 1 or a <= 0: continue
        H = l[8:13].strip(); H = float(H) if H else 20.; inc = float(l[59:68]); om = float(l[48:57]); w = float(l[37:46]); M = float(l[26:35]); n = 0.9856076686/a**1.5
        M = (M + n*(REF - epoca(l[20:25]))) % 360; q = a*(1 - e)
        c = 3 if a > 30 else 2 if 5.05 < a < 5.36 and e < .3 else 1 if q < 1.3 else 4 if 3.85 < a < 4.05 and e < .4 else 5 if a > 5.5 else 0   # 0 cinturón, 1 cercano a la Tierra, 2 troyano, 3 más allá de Neptuno, 4 Hilda, 5 centauro
        nom = l[166:194].strip(); nom = nom.split(')', 1)[1].strip() if ')' in nom else nom
        if not num: num = 0xFFFFFF - len([0 for k in N if k > 0xF00000])
        if nom and (num > 0xF00000 or not nom[:4].isdigit()): N[num] = nom
        R.append((a, e, inc, om, w, M, H, num, c))
    except (ValueError, KeyError): continue
A = np.array(R); print(len(A), 'objetos;', [int((A[:, 8] == k).sum()) for k in range(6)], len(N), 'con nombre')
# orden: los de clases escasas (más allá de Neptuno, troyanos) deben verse desde el principio
pri = A[:, 6] - np.select([A[:, 8] == 3, A[:, 8] == 5, A[:, 8] == 2, A[:, 8] == 4, A[:, 8] == 1], [9, 7, 1.6, 1.0, 3.2], 0); A = A[np.argsort(pri, kind='stable')]
u16 = lambda x, m: np.clip(np.round(x/m*65535), 0, 65535).astype('<u2').tobytes()
u24 = lambda x: np.clip(np.round(x), 0, 2**24 - 1).astype('<u4').view('u1').reshape(-1, 4)[:, :3].T.tobytes()
cor = [0, 24000, 100000, 300000, len(A)]; T = []
for k in range(4):
    B = A[cor[k]:cor[k + 1]]; n = len(B); d = np.array([n], '<u4').tobytes() + u16(B[:, 1], 1) + u16(B[:, 2], 180) + u16(B[:, 3], 360) + u16(B[:, 4], 360) + u16(B[:, 5], 360) + u24((np.log2(B[:, 0]) + 1)/13*(2**24 - 1)) + u24(B[:, 7]) + np.clip(np.round(B[:, 6]*8), 0, 255).astype('u1').tobytes() + B[:, 8].astype('u1').tobytes()
    open(f'{SAL}/t{k}.bin', 'wb').write(d); T.append(n); print(f't{k}.bin', n, len(d))
json.dump(N, open(f'{SAL}/nombres.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'epoca': REF, 'n': T, 'total': len(A), 'numerados': int((A[:, 7] < 0xF00000).sum()), 'clases': [int((A[:, 8] == k).sum()) for k in range(6)], 'fecha': datetime.date.today().isoformat(), 'fuente': 'Minor Planet Center · MPCORB'}, open(f'{SAL}/info.json', 'w'), ensure_ascii=False)
