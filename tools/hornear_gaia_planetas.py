"""Posibles planetas de la cuarta entrega de Gaia (ESA, 2 dic 2026), para planetas-gaia/ (F6, 31 dic 2026).
Fuente: archivo de Gaia, https://gea.esac.esa.int/archive/ · Sozzetti et al. 2026, arXiv 2612.15775. Crédito: ESA/Gaia/DPAC.
Guarda planetas-gaia/datos.json: una fila por candidato [asc. recta, declinación, distancia en años luz, masa en Júpiteres, periodo en días, brillo G, probabilidad %, id]."""
import csv, io, json, urllib.request, urllib.parse, urllib.error
U = 'https://gea.esac.esa.int/tap-server/tap/sync'; LOG = []
def di(*a): t = ' '.join(map(str, a)); print(t, flush=True); LOG.append(t[:1500])
def q(s):
    d = urllib.parse.urlencode(dict(REQUEST='doQuery', LANG='ADQL', FORMAT='csv', QUERY=s)).encode()
    try: r = urllib.request.urlopen(urllib.request.Request(U, d, {'User-Agent': 'Orbita/1.0'}), timeout=600).read().decode()
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode('utf8', 'replace')[-900:])
    return list(csv.DictReader(io.StringIO(r)))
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
            R = q(f"SELECT m.source_id, m.m2_lower, m.m2_upper, m.exoplanet_candidate_hrd_proba AS prob, o.period, g.ra, g.dec, g.parallax AS px, g.phot_g_mean_mag AS g FROM gaiadr4.{a} AS m JOIN gaiadr4.{b} AS o ON o.source_id = m.source_id JOIN gaiadr4.gaia_source AS g ON g.source_id = m.source_id WHERE m.exoplanet_candidate_hrd_proba > 0.1")
            di(a, b, len(R), R[0] if R else '')
            for r in R:
                x, y = r.get('m2_lower'), r.get('m2_upper'); r['m'] = str((float(x) + float(y)) / 2) if x and y else (x or y or ''); v = fila(r, 'm', 'period')
                if v: F.setdefault((v[-1], v[4]), v)
        except Exception as e: di(a, b, 'falló:', e)
    di('candidatos', len(F))
    if len(F) > 1000: json.dump({'fuente': 'ESA/Gaia/DPAC · DR4 · Sozzetti et al. 2026', 'filas': sorted(F.values(), key=lambda v: v[2])}, open('planetas-gaia/datos.json', 'w'), separators=(',', ':'))
import os; os.makedirs('planetas-gaia', exist_ok=True)
try: main()
except Exception as e: di('falló:', e)
json.dump(LOG, open('planetas-gaia/registro.json', 'w'), ensure_ascii=False, indent=1)
