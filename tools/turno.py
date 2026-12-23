#!/usr/bin/env python3
"""Turno para publicar: deja que varios chats trabajen a la vez sin escribir encima de otro.

  python3 tools/turno.py apartar "180 hangar de cohetes"   ANTES de construir: avisa si otro chat ya está con eso o si ya existe
  python3 tools/turno.py temas               en qué está cada chat
  python3 tools/turno.py liberar "180"       si al final no se va a hacer (sin tema: libera todo lo de este chat)
  python3 tools/turno.py pedir "Starlink"    espera a que el otro termine, toma el turno y trae lo último
  python3 tools/turno.py publicar            junta, revisa, publica en main y suelta el turno
  python3 tools/turno.py publicar --seguir   lo mismo, sin soltarlo (por ejemplo, para poner al día las notas)
  python3 tools/turno.py soltar              lo devuelve sin publicar
  python3 tools/turno.py ver                 quién lo tiene

El turno vive en la rama «turno» de GitHub, que solo guarda un aviso (libre u ocupado) y no afecta al sitio. Tomarlo es subir un
commit encima del último aviso: si dos chats lo intentan a la vez, GitHub acepta uno solo. Si un chat se corta con el turno en la
mano, vence solo a los 10 minutos. Mientras espera no hace falta hacer nada: el programa mira cada pocos segundos.
"""
import json, os, random, re, shutil, subprocess, sys, tempfile, time, unicodedata

DURA, RAMA, LISTAS = 600, 'turno', {'datos/catalogo.js', 'datos/catalogo.json'}


def git(*a, entrada=None, falla=False):
    p = subprocess.run(['git', *a], input=entrada, capture_output=True, text=True)
    if falla and p.returncode:
        sys.exit(f"git {' '.join(a[:3])}: {p.stderr.strip()[-600:]}")
    return p


def dice(*a): print(*a, flush=True)


RAIZ = git('rev-parse', '--show-toplevel', falla=True).stdout.strip(); os.chdir(RAIZ)


def yo():
    f = os.path.join(git('rev-parse', '--absolute-git-dir').stdout.strip(), 'turno-id')
    if not os.path.exists(f):
        open(f, 'w').write('chat-%06x' % random.SystemRandom().randrange(1 << 24))
    return open(f).read().strip()


def leer(rama=RAMA):
    p = git('fetch', '-q', 'origin', f'+refs/heads/{rama}:refs/turno/{rama}')
    if p.returncode:
        if "couldn't find remote ref" in p.stderr: return None, {}
        return False, {}                       # sin conexión: se vuelve a intentar
    s = git('rev-parse', f'refs/turno/{rama}').stdout.strip()
    return s, json.loads(git('show', f'{s}:turno.json').stdout or '{}')


def escribir(padre, estado, rama=RAMA):
    b = git('hash-object', '-w', '--stdin', entrada=json.dumps(estado, ensure_ascii=False), falla=True).stdout.strip()
    t = git('mktree', entrada=f'100644 blob {b}\tturno.json\n', falla=True).stdout.strip()
    m = estado.get('aviso') or 'libre' if estado.get('estado', 'libre') == 'libre' else f"ocupado: {estado['tema']}"
    c = git('commit-tree', t, *(['-p', padre] if padre else []), '-m', m, falla=True).stdout.strip()
    return git('push', '-q', 'origin', f'{c}:refs/heads/{rama}').returncode == 0


def vigente(e): return e.get('estado') == 'ocupado' and e.get('hasta', 0) > time.time()


def tomar(tema, espera):
    fin, avisado = time.time() + espera, None
    while True:
        s, e = leer()
        if s is not False and (not vigente(e) or e.get('quien') == yo()):
            tema = tema or e.get('tema') or 'publicar'
            if escribir(s, {'estado': 'ocupado', 'quien': yo(), 'tema': tema, 'hasta': int(time.time()) + DURA}): return
        elif vigente(e) and avisado != e['quien']:
            avisado = e['quien']; dice(f"Otro chat está publicando «{e['tema']}». Espero a que termine…")
        if time.time() > fin:
            dice('Sigue ocupado. Vuelve a correr el mismo comando: espera solo, no hace falta preguntar nada.'); sys.exit(3)
        time.sleep(random.uniform(3, 6))


def soltar():
    s, e = leer()
    if s and e.get('quien') == yo() and e.get('estado') == 'ocupado': escribir(s, {'estado': 'libre', 'quien': yo(), 'tema': e['tema'], 'hasta': 0})
    dice('Turno libre.')


# --- temas apartados: rama «temas», para que dos chats no construyan lo mismo. Cada uno vale 12 horas ---
COMUN = set('para como desde hasta entre sobre todos todas todo toda real reales vivo mapa pagina simulacion simulador minijuego juego nuevo nueva nuevas tierra luna marte espacio espacial espaciales nave naves mision misiones hace hacer escala'.split())


def raices(t):
    t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    n = set(re.findall(r'\b\d{1,3}\b', t)); w = {x[:-1] if x.endswith('s') else x for x in re.findall(r'[a-z0-9]{4,}', t) if x not in COMUN and not x.isdigit()}
    return n, w


def parecido(a, b):
    ia, ib = (re.match(r'\s*(\d{3})\b', x) for x in (a, b))                # número de la lista de ideas
    if ia and ib: return ia[1] == ib[1]
    (na, wa), (nb, wb) = raices(a), raices(b); j = wa & wb; na -= {ia[1]} if ia else set(); nb -= {ib[1]} if ib else set()
    if len(j) == 1 and na and nb and not na & nb: return False              # Apolo 8 no es Apolo 13
    return bool(j) and (len(j)*2 >= min(len(wa), len(wb)) or bool(na & nb)) or bool(na & nb) and not (wa and wb)


def temas_vivos(e): return [x for x in e.get('temas', []) if x['hasta'] > time.time()]


def apartar(tema, igual):
    for _ in range(12):
        s, e = leer('temas')
        if s is False: time.sleep(2); continue
        L = temas_vivos(e); otros = [x for x in L if x['quien'] != yo() and parecido(x['tema'], tema)]
        if otros and not igual:
            dice('Otro chat ya está construyendo eso:', ', '.join(f"«{x['tema']}»" for x in otros)); dice('Pasa al tema siguiente de la lista. Si de verdad es otra cosa, repite con --igual.'); sys.exit(5)
        L = [x for x in L if not (x['quien'] == yo() and x['tema'] == tema)] + [{'quien': yo(), 'tema': tema, 'hasta': int(time.time()) + 12*3600}]
        if escribir(s, {'temas': L, 'aviso': f'apartado: {tema}'}, 'temas'): break
        time.sleep(random.uniform(1, 3))
    else: sys.exit('No pude apartar el tema: sin conexión con GitHub.')
    dice(f'Apartado para este chat por 12 horas: «{tema}».'); git('fetch', '-q', 'origin', 'main')
    try: P = json.loads(git('show', 'origin/main:datos/catalogo.json').stdout); P = next(v for v in P.values() if isinstance(v, list) and v and isinstance(v[0], dict) and 'titulo' in v[0])
    except (ValueError, StopIteration): P = []
    ya = [x for x in P if parecido(x['titulo'], tema)][:8]
    if ya: dice('Ojo, ya hay publicado algo parecido (míralo antes de empezar):'); [dice('  -', x['titulo'], '·', x['ruta']) for x in ya]


def liberar(tema):
    for _ in range(12):
        s, e = leer('temas'); L = [x for x in temas_vivos(e) if x['quien'] != yo() or tema and not parecido(x['tema'], tema)]
        if s is not False and escribir(s, {'temas': L, 'aviso': 'liberado'}, 'temas'): return dice('Listo: ya no está apartado.')
        time.sleep(random.uniform(1, 3))


def chocan(): return set(git('diff', '--name-only', '--diff-filter=U').stdout.split())


GAL = 'simulaciones/index.html'
CARTA = re.compile(r'    <a class="item[^"]*"[^>]*href="([^"]+)".*?</a>\n', re.S)


def junta(f):
    """Choques que se arreglan solos: las listas generadas, el README (las dos partes) y tarjetas nuevas en la galería."""
    if f in LISTAS: git('checkout', '--ours', f); return True            # el catálogo se rehace después
    base, otro, mio = (git('show', f':{k}:{f}').stdout for k in (1, 2, 3))
    if f == 'README.md':
        with tempfile.TemporaryDirectory() as d:
            for n, t in (('a', otro), ('b', base), ('c', mio)): open(f'{d}/{n}', 'w', encoding='utf8').write(t)
            t = git('merge-file', '-p', '--union', f'{d}/a', f'{d}/b', f'{d}/c').stdout
        open(f, 'w', encoding='utf8').write(t); return True
    if f != GAL: return False
    num = lambda t: re.sub(r'<span class="num">\d+</span>', '<span class="num">0</span>', t)
    B, O, M = ({m[1]: m[0] for m in CARTA.finditer(t)} for t in (base, otro, mio)); nuevas = [t for h, t in M.items() if h not in B and h not in O]
    if num(CARTA.sub(lambda m: m[0] if m[1] in B else '', mio)) != num(base): return False   # además cambié otra cosa: a mano
    i = otro.rfind('    <div class="item empty">')
    if i < 0: return False
    t, n = otro[:i] + ''.join(nuevas) + otro[i:], iter(range(1, 9999))
    open(f, 'w', encoding='utf8').write(re.sub(r'<span class="num">\d+</span>', lambda m: f'<span class="num">{next(n):02d}</span>', t)); return True


def traer(autostash=False):
    """Pone lo mío encima de lo último publicado. Devuelve los archivos que hay que arreglar a mano."""
    git('fetch', '-q', 'origin', 'main', falla=True)
    p = git('rebase', *(['--autostash'] if autostash else []), 'origin/main')
    while p.returncode:
        c = chocan()
        feos = {f for f in c if not junta(f)}
        if feos or not c: git('rebase', '--abort'); return feos or {p.stderr.strip()[-300:]}
        git('add', *c)
        p = git('-c', 'core.editor=true', 'rebase', '--continue')
    return chocan()


def catalogo():
    if os.path.exists('tools/generar-catalogo.py'):
        p = subprocess.run([sys.executable, 'tools/generar-catalogo.py'], capture_output=True, text=True)
        if p.returncode: return [f'generar-catalogo.py falló: {p.stderr.strip()[-300:]}']
    return []


def revisar():
    """Lo que ya se rompió alguna vez al juntar cambios."""
    mal, tocados = [], [f for f in git('diff', '--name-only', '--diff-filter=d', 'origin/main', 'HEAD').stdout.split('\n') if f]
    for f in tocados:
        if re.search(r'\.(html|js|mjs|css|json|md|py)$', f) and re.search(r'^(<{7} |>{7} )', open(f, encoding='utf8').read(), re.M): mal.append(f'{f}: quedaron marcas de choque')
        if f.endswith('.json'):
            try: json.load(open(f, encoding='utf8'))
            except ValueError as x: mal.append(f'{f}: {x}')
    g = GAL
    if os.path.exists(g):
        s = open(g, encoding='utf8').read(); n = re.findall(r'<span class="num">(\w+)</span>', s); rep = sorted({x for x in n if n.count(x) > 1})
        if rep: mal.append(f'{g}: números repetidos {rep}')
        if s.count('item empty') > 1: mal.append(f'{g}: hay más de un recuadro vacío')
        if s.count('<div') != s.count('</div>') or len(re.findall(r'<a\b', s)) != s.count('</a>'): mal.append(f'{g}: quedó una tarjeta sin cerrar')
        h = re.findall(r'<a class="item[^"]*"[^>]*href="([^"]+)"', s); d = sorted({x for x in h if h.count(x) > 1})
        if d: mal.append(f'{g}: tarjetas repetidas {d}')
    if shutil.which('node'):
        for f in tocados:
            if not f.endswith('.html'): continue
            for i, c in enumerate(re.findall(r'<script type="module">(.*?)</script>', open(f, encoding='utf8').read(), re.S)):
                with tempfile.NamedTemporaryFile('w', suffix='.mjs', delete=False, encoding='utf8') as t: t.write(c)
                p = subprocess.run(['node', '--check', t.name], capture_output=True, text=True); os.unlink(t.name)
                if p.returncode: mal.append(f'{f}: el código no abre: ' + ' '.join(p.stderr.split('\n')[1:5]).strip()[:300])
    return mal


def para(motivos):
    dice('No publiqué. Falta arreglar:'); [dice(' -', m) for m in motivos]
    dice('Conservas el turno 10 minutos. Arréglalo, haz commit y corre otra vez «publicar» (o «soltar» si lo dejas).'); sys.exit(4)


def publicar(seguir, espera):
    if git('status', '--porcelain', '-uno').stdout.strip(): sys.exit('Hay cambios sin commit. Haz el commit (con la firma de tu sesión) y vuelve a correr «publicar».')
    tomar(None, espera)
    for _ in range(6):
        c = traer()
        if c: para([f'choca con lo que publicó otro chat: {x} (git rebase origin/main, y deja los dos lados)' for x in sorted(c)])
        if git('rev-parse', 'HEAD').stdout == git('rev-parse', 'origin/main').stdout: dice('No hay nada nuevo que publicar.'); break
        mal = catalogo()
        if git('status', '--porcelain', '-uno').stdout.strip(): git('commit', '-q', '-a', '--amend', '--no-edit', falla=True)
        mal += revisar()
        if mal: para(mal)
        p = git('-c', 'push.negotiate=true', 'push', '-q', 'origin', 'HEAD:main')
        if p.returncode == 0: dice('Publicado:', git('log', '-1', '--format=%h %s').stdout.strip()); break
        if not re.search(r'fetch first|non-fast-forward|rejected|cannot lock', p.stderr): para([f'GitHub no aceptó: {p.stderr.strip()[-400:]}'])
        time.sleep(random.uniform(1, 3))
    else: para(['otro proceso publicó seis veces seguidas en medio'])
    if seguir: dice('Conservas el turno. Al acabar: python3 tools/turno.py soltar')
    else: soltar()


def main():
    a = sys.argv[1:]; espera = 100
    if '--espera' in a: i = a.index('--espera'); espera = int(a[i + 1]); del a[i:i + 2]
    o = a[0] if a else 'ver'
    if o == 'pedir':
        antes = git('rev-parse', 'origin/main').stdout.strip(); tomar(' '.join(a[1:]) or None, espera); c = traer(True)
        dice('Tienes el turno por 10 minutos y ya está lo último.')
        n = git('log', '--format=  %h %s', f'{antes}..origin/main').stdout.rstrip()
        if n: dice('Lo que publicaron los otros chats:\n' + n)
        if c: dice('Lo tuyo choca con eso en:', ', '.join(sorted(c)), '· júntalo dejando los dos lados.')
    elif o == 'publicar': publicar('--seguir' in a, espera)
    elif o == 'soltar': soltar()
    elif o == 'apartar' and len(a) > 1: igual = '--igual' in a; apartar(' '.join(x for x in a[1:] if x != '--igual'), igual)
    elif o == 'liberar': liberar(' '.join(a[1:]))
    elif o == 'temas':
        L = temas_vivos(leer('temas')[1]); dice('Nadie ha apartado nada.' if not L else '\n'.join(f"{'este chat' if x['quien'] == yo() else x['quien']}: {x['tema']}" for x in L))
    elif o == 'ver':
        s, e = leer(); dice(f"Ocupado por {'este chat' if e['quien'] == yo() else 'otro chat'}: «{e['tema']}», vence en {int(e['hasta'] - time.time())} s" if vigente(e) else 'Libre')
    else: sys.exit(__doc__)


if __name__ == '__main__': main()
