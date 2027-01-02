"""Mapa de luz del polo sur de la Luna a partir del relieve horneado (simulaciones/relieve/datos/polosur): horizonte en 90 rumbos y 18,6 años de posiciones del Sol. Escribe luz.webp y sombra.webp en simulaciones/luna/polo-sur/."""
import json, gzip, numpy as np
from numba import njit, prange
from PIL import Image
D = 'simulaciones/relieve/datos/polosur'; J = json.load(open(D + '.json')); N = J['N']; R = J['R']
def lee(n):
    b = np.frombuffer(gzip.open(f'{D}-{n}.gz').read(), 'u1'); m = (N + 1)**2; p = (b[:m].astype('i4') | b[m:].astype('i4') << 8).reshape(N + 1, N + 1); v = np.cumsum(np.cumsum(p, 0), 1) & 65535; q = J['niv'][n]; return (q['b'] + q['q']*v).astype('f4'), q['T']
H0, T0 = lee(0); H1, T1 = lee(1)
@njit(fastmath=True)
def bil(H, T, x, z):
    a = (x/T + .5)*N; b = (z/T + .5)*N; i = int(a); j = int(b); f = a - i; g = b - j; return (H[j, i]*(1 - f) + H[j, i + 1]*f)*(1 - g) + (H[j + 1, i]*(1 - f) + H[j + 1, i + 1]*f)*g
@njit
def alt(x, z):
    if abs(x) < T1*.4995 and abs(z) < T1*.4995: return bil(H1, T1, x, z)
    if abs(x) < T0*.4995 and abs(z) < T0*.4995: return bil(H0, T0, x, z)
    return -1e9
@njit(parallel=True, fastmath=True)
def luz(n, T, A, decs):
    o = np.zeros((n, n), 'f4'); mx = np.zeros((n, n), 'f4')
    for j in prange(n):
        for i in range(n):
            x = ((i + .5)/n - .5)*T; z = ((j + .5)/n - .5)*T; h = alt(x, z); r = np.hypot(x, z); c = r/R; s = 0.; m = 0.; cx, cz = (x/r, z/r) if r > 1 else (1., 0.)
            for a in range(A):
                t = (a + .5)/A*2*np.pi; dx = np.cos(t); dz = np.sin(t); k = -9.; d = 260.
                while d < 2.2e5:
                    y = alt(x + dx*d, z + dz*d)
                    if y < -1e8: break
                    k = max(k, (y - h - d*d/(2*R))/d); d = d*1.018 + 60
                # Sol en ese rumbo: inclinado según lo lejos que se está del polo (arriba local = lejos del polo). dec = latitud del punto debajo del Sol
                q = dx*cx + dz*cz
                for e in decs:   # el polo sur mira a −dec; al alejarse hacia el lado del Sol, el Sol sube c
                    el = -e + c*q; v = (el - np.arctan(k))/.0093 + .5; v = min(1., max(0., v)); s += v; m = max(m, v)
            o[j, i] = s/(A*len(decs)); mx[j, i] = m
    return o, mx
T = 384e3; n = 1536; f = (np.arange(36) + .5)/36; decs = 1.54*np.pi/180*np.sin(2*np.pi*f)
o, mx = luz(n, T, 120, decs); px = (T/n)**2/1e6; y, x = np.mgrid[:n, :n]; r = np.hypot(x + .5 - n/2, y + .5 - n/2)*T/n/R*180/np.pi
s = mx <= 0
for l in (84, 85, 87.5): print('sombra eterna desde', l, '°S:', round(float((s & (r < 90 - l)).sum()*px)), 'km²')
print('máx', o[r < 6].max()); k = np.argsort(o.ravel())[-5:]
for a in k: j, i = divmod(a, n); print(round(float(o[j, i]), 3), 'lat', round(-90 + float(r[j, i]), 2), 'lon', round(float(np.degrees(np.arctan2(i + .5 - n/2, -(j + .5 - n/2))) % 360), 1))
C = np.array([[0, 60, 110, 255], [.03, 60, 90, 220], [.2, 105, 70, 180], [.45, 215, 90, 80], [.7, 255, 190, 60], [.9, 255, 245, 190]]); w = np.stack([np.interp(o, C[:, 0], C[:, q + 1]) for q in range(3)] + [np.where(s, 235, 190) + 0.*o], -1); borde = np.clip((n/2 - np.maximum(abs(x - n/2), abs(y - n/2)))/40, 0, 1); w[..., 3] *= borde
Image.fromarray(w.astype('u1')).save('simulaciones/luna/polo-sur/luz.webp', quality=82, method=6); g = np.zeros((n, n, 4), 'u1'); g[..., :3] = (70, 170, 255); g[..., 3] = np.where(s, 235, 0)*borde; Image.fromarray(g).save('simulaciones/luna/polo-sur/sombra.webp', quality=82, method=6)
