#!/usr/bin/env python3
"""Simulación de gravedad (partícula‑malla) de un cubo de 300 millones de años luz; escribe red-cosmica/red.bin.
Universo plano con 31 % de materia. Condiciones iniciales de Zel'dovich con el espectro BBKS. Necesita numpy."""
import numpy as np, sys
from pathlib import Path
N, M, L, Om, h, s8 = 40, 96, 62.0, .31, .67, .81   # L en Mpc/h  (62/0,67 = 92 Mpc = 300 millones de años luz)
rng = np.random.default_rng(5); k1 = 2*np.pi*np.fft.fftfreq(M, L/M); kz = 2*np.pi*np.fft.rfftfreq(M, L/M); KX, KY, KZ = np.meshgrid(k1, k1, kz, indexing='ij'); K2 = KX**2 + KY**2 + KZ**2; K2[0,0,0] = 1; K = np.sqrt(K2)
q = K/(Om*h); T = np.log(1 + 2.34*q)/(2.34*q)*(1 + 3.89*q + (16.1*q)**2 + (5.46*q)**3 + (6.71*q)**4)**-.25; Pk = K**.96*T**2
kk = np.logspace(-4, 2, 4000); qq = kk/(Om*h); TT = np.log(1 + 2.34*qq)/(2.34*qq)*(1 + 3.89*qq + (16.1*qq)**2 + (5.46*qq)**3 + (6.71*qq)**4)**-.25; x = kk*8; W = 3*(np.sin(x) - x*np.cos(x))/x**3; A = s8**2/np.trapezoid(kk**2*kk**.96*TT**2*W**2/(2*np.pi**2), kk)
E = lambda a: np.sqrt(Om/a**3 + 1 - Om)
def D(a):
    aa = np.linspace(1e-4, a, 4000); return E(a)*np.trapezoid(1/(aa*E(aa))**3, aa)
D1 = D(1.); a0 = 1/31; g = D(a0)/D1
w = np.fft.rfftn(rng.standard_normal((M, M, M))); dk = w*np.sqrt(A*Pk*(M/L)**3); dk[0,0,0] = 0; dk[K > np.pi*N/L] = 0
psi = [np.fft.irfftn(1j*Q/K2*dk, s=(M, M, M)) for Q in (KX, KY, KZ)]
g1 = (np.arange(N) + .5)*L/N; X = np.stack(np.meshgrid(g1, g1, g1, indexing='ij'), -1).reshape(-1, 3); ix = tuple((X/L*M).astype(int).T % M); S = np.stack([p[ix] for p in psi], -1); X0 = X.copy()
X = X + g*S; f = (Om/a0**3/E(a0)**2)**.55; P = a0**2*E(a0)*f*g*S       # momento p = a² dx/dt (H0 = 1)
def cic(X):
    u = X/L*M - .5; i = np.floor(u).astype(int); d = u - i; return i, d
def fuerza(X, a):
    i, d = cic(X); rho = np.zeros(M**3)
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); w = np.prod(np.where(o, d, 1 - d), 1); j = (i + o) % M; rho += np.bincount(j[:,0]*M*M + j[:,1]*M + j[:,2], w, M**3)
    r = rho.reshape(M, M, M); r = r/r.mean() - 1; fk = np.fft.rfftn(r); phi = -1.5*Om/a*fk/K2; phi[0,0,0] = 0; F = np.empty_like(X)
    for n, Q in enumerate((KX, KY, KZ)):
        G = np.fft.irfftn(-1j*Q*phi, s=(M, M, M)); s = 0
        for c in range(8):
            o = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); w = np.prod(np.where(o, d, 1 - d), 1); j = (i + o) % M; s = s + w*G[j[:,0], j[:,1], j[:,2]]
        F[:, n] = s
    return F, r
sal = [a0, .1, .16, .24, .34, .46, .6, .78, 1.]; cu = []; a = a0; F, r = fuerza(X, a); cu.append(X.copy()); pas = 0
for obj in sal[1:]:
    n = max(8, int(np.ceil(np.log(obj/a)/.028))); la = np.log(a); da = np.log(obj/a)/n
    for _ in range(n):
        am = np.exp(la + da/2); ae = np.exp(la + da); P += F*(da/2)/E(np.exp(la)); X = X + P*da/(am**2*E(am)); F, r = fuerza(X, ae); P += F*(da/2)/E(ae); la += da; pas += 1
    a = obj; cu.append(X.copy()); print(round(a, 3), 'contraste', round(r.std(), 2), round(r.max(), 1))
F, r = fuerza(X, 1.); i, d = cic(X); j = np.round(X/L*M - .5).astype(int) % M; from numpy.fft import rfftn, irfftn
sm = irfftn(rfftn(r)*np.exp(-K2*1.0**2/2), s=(M, M, M)); den = sm[j[:,0], j[:,1], j[:,2]]; rk = np.argsort(np.argsort(den))/len(den)
va = irfftn(rfftn(r)*np.exp(-K2*7.0**2/2), s=(M, M, M)); v = np.unravel_index(np.argmin(va), va.shape); ma = np.unravel_index(np.argmax(irfftn(rfftn(r)*np.exp(-K2*1.6**2/2), s=(M, M, M))), va.shape); print('vacío', [round((q + .5)/M, 3) for q in v], va.min(), 'nudo', [round((q + .5)/M, 3) for q in ma])
out = b''.join((np.round((c/L + .25)/1.5*65535).clip(0, 65535)).astype('<u2').tobytes() for c in cu) + (rk*255).astype(np.uint8).tobytes(); (Path(__file__).resolve().parent.parent/'red-cosmica/red.bin').write_bytes(out); print(len(out)//1024, 'KB', pas, 'pasos', [round(s, 3) for s in sal])
