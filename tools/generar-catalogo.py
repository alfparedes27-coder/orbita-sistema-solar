#!/usr/bin/env python3
"""Genera datos/catalogo.json leyendo cada index.html del sitio.

Uso (desde la raíz del repositorio):
    python tools/generar-catalogo.py            # escribe datos/catalogo.json
    python tools/generar-catalogo.py --revisar  # solo imprime el informe, sin escribir

De cada página se lee, tal cual, el <title> y la <meta name="description">.
La clasificación (mundo, tipo, palabras extra) sale de tools/catalogo-curado.json.
Una página nueva cae sola en su mundo si su carpeta empieza por un prefijo de "reglas";
si no, queda como "sin-clasificar" y el informe lo avisa.
"""
import glob
import html
import json
import os
import posixpath
import re
import sys
from datetime import date

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)

CURADO = json.load(open('tools/catalogo-curado.json', encoding='utf-8'))
REGLAS = CURADO['reglas']
PAGINAS_CURADAS = CURADO.get('paginas', {})
MUNDOS = CURADO['mundos']
MUNDOS_ID = {m['id'] for m in MUNDOS}

RE_TITULO = re.compile(r'<title>(.*?)</title>', re.S)
RE_DESC = re.compile(r'<meta\s+name="description"\s+content="(.*?)"', re.S)
RE_ATRAS = re.compile(
    r'<a[^>]*class="[^"]*\b(?:back|btn-back|pill)\b[^"]*"[^>]*href="([^"]+)"'
    r'|<a[^>]*href="([^"]+)"[^>]*class="[^"]*\b(?:back|btn-back|pill)\b[^"]*"'
    r'|<a[^>]*id="back"[^>]*href="([^"]+)"')


def limpiar(txt):
    return re.sub(r'\s+', ' ', html.unescape(txt)).strip()


def recortar(txt, n=240):
    if len(txt) <= n:
        return txt
    corte = txt[:n].rsplit(' ', 1)[0].rstrip(' ,;:.')
    return corte + '…'


def id_de(ruta_html):
    d = posixpath.dirname(ruta_html.replace(os.sep, '/'))
    return d if d else '.'


def mundo_de(pid):
    if pid in PAGINAS_CURADAS and 'mundo' in PAGINAS_CURADAS[pid]:
        return PAGINAS_CURADAS[pid]['mundo']
    partes = [] if pid == '.' else pid.split('/')
    for i in range(len(partes), 0, -1):
        pref = '/'.join(partes[:i])
        if pref in REGLAS:
            return REGLAS[pref]
    return REGLAS.get('.', 'sin-clasificar') if pid == '.' else 'sin-clasificar'


def main():
    solo_revisar = '--revisar' in sys.argv
    archivos = sorted(f for f in glob.glob('**/index.html', recursive=True)
                      if not f.startswith('.git') and not f.replace(os.sep, '/').startswith('ficcion/'))  # la ficción no sale en el buscador del mundo natural
    crudo = {}
    for f in archivos:
        s = open(f, encoding='utf-8').read()
        pid = id_de(f)
        t = RE_TITULO.search(s)
        d = RE_DESC.search(s)
        a = RE_ATRAS.search(s)
        atras = next((g for g in (a.groups() if a else ()) if g), '')
        crudo[pid] = {
            'titulo_completo': limpiar(t.group(1)) if t else '',
            'resumen': recortar(limpiar(d.group(1))) if d else '',
            'atras': atras,
        }

    ids = set(crudo)

    def padre_de(pid):
        extra = PAGINAS_CURADAS.get(pid, {})
        if 'padre' in extra:
            return extra['padre']
        if pid == '.':
            return None
        partes = pid.split('/')
        for i in range(len(partes) - 1, 0, -1):
            cand = '/'.join(partes[:i])
            if cand in ids:
                return cand
        return '.'

    padres = {pid: padre_de(pid) for pid in ids}
    con_hijos = {p for p in padres.values() if p}

    paginas = []
    avisos = []
    for pid, c in crudo.items():
        extra = PAGINAS_CURADAS.get(pid, {})
        mundo = mundo_de(pid)
        if mundo not in MUNDOS_ID:
            avisos.append(f'SIN CLASIFICAR: {pid}')
        titulo = c['titulo_completo']
        titulo = re.sub(r'\s*·\s*Órbita\s*$', '', titulo)
        resumen = extra.get('resumen') or c['resumen']
        if not resumen:
            avisos.append(f'SIN RESUMEN (meta description): {pid}')
        tipo = extra.get('tipo') or ('indice' if pid in con_hijos else 'simulacion')
        palabras = []
        for seg in ([] if pid == '.' else pid.split('/')):
            palabras.extend(seg.split('-'))
        palabras.extend(extra.get('palabras', []))
        vistas, unicas = set(), []
        for p in palabras:
            k = p.lower()
            if k and k not in vistas:
                vistas.add(k)
                unicas.append(p)
        paginas.append({
            'id': pid,
            'ruta': '' if pid == '.' else pid + '/',
            'titulo': titulo,
            'resumen': resumen,
            'mundo': mundo,
            'tipo': tipo,
            'padre': padres[pid],
            'palabras': unicas,
            **({'anclas': extra['anclas']} if extra.get('anclas') else {}),
        })

    orden_mundo = {m['id']: m['orden'] for m in MUNDOS}
    paginas.sort(key=lambda p: (orden_mundo.get(p['mundo'], 99), p['id']))

    # comprobaciones
    for p in paginas:
        if p['padre'] and p['padre'] not in ids:
            avisos.append(f"PADRE INEXISTENTE: {p['id']} -> {p['padre']}")
    titulos = {}
    for p in paginas:
        titulos.setdefault(p['titulo'], []).append(p['id'])
    for t, lst in titulos.items():
        if len(lst) > 1:
            avisos.append(f'TÍTULO REPETIDO "{t}": {lst}')

    # auditoría del «← volver» que existe hoy frente al padre propuesto
    difieren = []
    for p in paginas:
        a = crudo[p['id']]['atras']
        if not a:
            difieren.append((p['id'], '(sin enlace de regreso)', p['padre']))
            continue
        destino = posixpath.normpath(posixpath.join(p['id'] if p['id'] != '.' else '', a.split('#')[0]))
        destino = '.' if destino in ('', '.') else destino
        if destino != p['padre']:
            difieren.append((p['id'], destino, p['padre']))

    salida = {
        'version': 1,
        'generado': date.today().isoformat(),
        'nota': 'Archivo generado por tools/generar-catalogo.py. No editar a mano: edita tools/catalogo-curado.json y vuelve a generarlo.',
        'mundos': MUNDOS,
        'paginas': paginas,
        'parecidos': CURADO.get('parecidos', []),
    }
    for par in salida['parecidos']:
        for i in par['ids']:
            if ':' not in i and i not in ids:
                avisos.append(f"PARECIDO INEXISTENTE: {par['claves'][0]} -> {i}")

    print(f'{len(paginas)} páginas, {len({p["mundo"] for p in paginas})} mundos')
    por_mundo = {}
    for p in paginas:
        por_mundo.setdefault(p['mundo'], 0)
        por_mundo[p['mundo']] += 1
    for m in MUNDOS:
        print(f'  {m["nombre"]:<38} {por_mundo.get(m["id"], 0)}')
    print(f'Avisos: {len(avisos)}')
    for a in avisos:
        print('  !', a)
    print(f'«← volver» actual distinto del padre propuesto: {len(difieren)} páginas')
    for pid, hoy, nuevo in difieren:
        print(f'  {pid}: hoy → {hoy} | propuesto → {nuevo}')

    if not solo_revisar:
        os.makedirs('datos', exist_ok=True)
        with open('datos/catalogo.json', 'w', encoding='utf-8') as fh:
            json.dump(salida, fh, ensure_ascii=False, indent=1)
            fh.write('\n')
        # la misma información como script: nav.js la carga así para que también funcione al abrir el archivo local
        with open('datos/catalogo.js', 'w', encoding='utf-8') as fh:
            fh.write('window.ORBITA_CATALOGO=' + json.dumps(salida, ensure_ascii=False, separators=(',', ':')) + ';\n')
        # lista para «Guardar todo» (usar Órbita sin internet): mapa/extras.js
        lista = ['./']
        for base, dirs, archivos in os.walk('.'):
            dirs[:] = sorted(d for d in dirs if not d.startswith('.') and d not in ('tools', 'node_modules'))
            for a in sorted(archivos):
                r = os.path.join(base, a)[2:].replace(os.sep, '/')
                if r.endswith(('.html', '.js', '.mjs', '.css', '.json', '.webp', '.jpg', '.png', '.svg', '.bin', '.glb', '.woff2', '.mp3', '.webmanifest')) and r not in ('datos/incrustado.js', 'mapa/archivos.json', 'sw.js') and 'relieve/datos/' not in r:   # el relieve fino pesa decenas de MB: se pide por internet
                    lista.append(r[:-10] if r.endswith('/index.html') else r)
        with open('mapa/archivos.json', 'w', encoding='utf-8') as fh:
            json.dump(lista, fh, ensure_ascii=False, separators=(',', ':'))
        print('Escrito datos/catalogo.json y datos/catalogo.js')


if __name__ == '__main__':
    main()
