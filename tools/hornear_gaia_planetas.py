"""Posibles planetas de la cuarta entrega de Gaia (ESA, 2 dic 2026), para planetas-gaia/ (F6, 31 dic 2026).
Fuente: archivo de Gaia, https://gea.esac.esa.int/archive/ · Sozzetti et al. 2026, arXiv 2612.15775. Crédito: ESA/Gaia/DPAC.
Guarda planetas-gaia/datos.json: una fila por candidato [asc. recta, declinación, distancia en años luz, masa en Júpiteres, periodo en días, brillo G, probabilidad %, id]."""
import csv, io, json, urllib.request, urllib.parse, urllib.error
U = 'https://gea.esac.esa.int/tap-server/tap/async'; LOG = []
import re, time
def di(*a): t = ' '.join(map(str, a)); print(t, flush=True); LOG.append(t[:1500])
def pide(u, d=None, n=8):
    for k in range(n):   # el archivo de Gaia suele estar lleno: se insiste con calma
        try: return urllib.request.urlopen(urllib.request.Request(u, urllib.parse.urlencode(d).encode() if d else None, {'User-Agent': 'Orbita/1.0'}), timeout=300)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and k < n - 1: time.sleep(20 + 10 * k); continue
            raise RuntimeError(f'{e.code} ' + re.sub(r'<style.*?</style>|<[^>]+>|\s+', ' ', e.read().decode('utf8', 'replace'), flags=re.S)[-700:])
def q(s):
    j = pide(U, dict(REQUEST='doQuery', LANG='ADQL', FORMAT='csv', PHASE='RUN', QUERY=s)).geturl().rstrip('/')
    for _ in range(120):
        f = pide(j + '/phase').read().decode().strip()
        if f == 'COMPLETED': return list(csv.DictReader(io.StringIO(pide(j + '/results/result').read().decode())))
        if f in ('ERROR', 'ABORTED'): raise RuntimeError(re.sub(r'<[^>]+>|\s+', ' ', pide(j + '/error').read().decode('utf8', 'replace'))[-700:])
        time.sleep(5)
    raise RuntimeError('tardó demasiado')
MJ = 1047.57
def fila(r, m, p):
    f = lambda k: float(r[k]) if r.get(k) not in (None, '', 'null') else None
    px = f('px'); 
    if not px or px <= 0: return None
    mm = f(m); return [round(f('ra'), 4), round(f('dec'), 4), round(3261.56 / px, 1), round(mm * MJ, 2) if mm else None, round(f('period'), 1) if f('period') else None, round(f('g'), 2) if f('g') else None, round(100 * (f('prob') or 0)), r['source_id']]
def main():
    for t in ('nss_masses', 'nss_masses_supp', 'nss_two_body_orbit', 'nss_multiple_orbits'):
        c = q(f"SELECT column_name, unit FROM tap_schema.columns WHERE table_name = 'gaiadr4.{t}'"); di(t, ', '.join(x['column_name'] + (f" [{x['unit']}]" if x['unit'] else '') for x in c))
    F = {}
    for a, b in (('nss_masses', 'nss_two_body_orbit'), ('nss_masses', 'nss_multiple_orbits'), ('nss_masses_supp', 'nss_two_body_orbit_supp'), ('nss_masses_supp', 'nss_multiple_orbits_supp')):
        try:
            R = q(f"SELECT m.source_id, m.m2, m.m2_lower, m.exoplanet_candidate_hrd_proba AS prob, o.period, g.ra, g.dec, o.parallax AS px, g.phot_g_mean_mag AS g FROM gaiadr4.{a} AS m JOIN gaiadr4.{b} AS o ON o.source_id = m.source_id JOIN gaiadr4.gaia_source AS g ON g.source_id = m.source_id WHERE m.exoplanet_candidate_hrd_proba > 0.1")
            di(a, b, len(R), R[0] if R else '')
            for r in R:
                r['m'] = r.get('m2') or r.get('m2_lower') or ''   # masa si el compañero no brilla: un planeta. El límite de arriba (m2_upper) supone una estrella gemela
                v = fila(r, 'm', 'period')
                if v and v[3] and v[3] < 30: F.setdefault((v[-1], v[4]), v)
        except Exception as e: di(a, b, 'falló:', e)
    di('candidatos', len(F), 'estrellas', len({v[-1] for v in F.values()}))
    if len(F) > 1000: json.dump({'fuente': 'ESA/Gaia/DPAC · DR4 · Sozzetti et al. 2026', 'filas': sorted(F.values(), key=lambda v: v[2])}, open('planetas-gaia/datos.json', 'w'), separators=(',', ':'))
import os; os.makedirs('planetas-gaia', exist_ok=True)
try: main()
except Exception as e: di('falló:', e)
json.dump(LOG, open('planetas-gaia/registro.json', 'w'), ensure_ascii=False, indent=1)
