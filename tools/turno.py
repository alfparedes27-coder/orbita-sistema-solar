#!/usr/bin/env python3
"""Turno para publicar: deja que varios chats trabajen a la vez sin escribir encima de otro.

  python3 tools/turno.py pedir "Starlink"    espera a que el otro termine, toma el turno y trae lo último
  python3 tools/turno.py publicar            junta, revisa, publica en main y suelta el turno
  python3 tools/turno.py publicar --seguir   lo mismo, sin soltarlo (por ejemplo, para poner al día las notas)
  python3 tools/turno.py soltar              lo devuelve sin publicar
  python3 tools/turno.py ver                 quién lo tiene

El turno vive en la rama «turno» de GitHub, que solo guarda un aviso (libre u ocupado) y no afecta al sitio. Tomarlo es subir un
commit encima del último aviso: si dos chats lo intentan a la vez, GitHub acepta uno solo. Si un chat se corta con el turno en la
mano, vence solo a los 10 minutos. Mientras espera no hace falta hacer nada: el programa mira cada pocos segundos.
"""
import json, os, random, re, shutil, subprocess, sys, tempfile, time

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


def leer():
    p = git('fetch', '-q', 'origin', f'+refs/heads/{RAMA}:refs/turno/estado')
    if p.returncode:
        if "couldn't find remote ref" in p.stderr: return None, {}
        return False, {}                       # sin conexión: se vuelve a intentar
    s = git('rev-parse', 'refs/turno/estado').stdout.strip()
    return s, json.loads(git('show', f'{s}:turno.json').stdout or '{}')


def escribir(padre, estado):
    b = git('hash-object', '-w', '--stdin', entrada=json.dumps(estado, ensure_ascii=False), falla=True).stdout.strip()
    t = git('mktree', entrada=f'100644 blob {b}\tturno.json\n', falla=True).stdout.strip()
    m = 'libre' if estado['estado'] == 'libre' else f"ocupado: {estado['tema']}"
    c = git('commit-tree', t, *(['-p', padre] if padre else []), '-m', m, falla=True).stdout.strip()
    return git('push', '-q', 'origin', f'{c}:refs/heads/{RAMA}').returncode == 0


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
    elif o == 'ver':
        s, e = leer(); dice(f"Ocupado por {'este chat' if e['quien'] == yo() else 'otro chat'}: «{e['tema']}», vence en {int(e['hasta'] - time.time())} s" if vigente(e) else 'Libre')
    else: sys.exit(__doc__)


if __name__ == '__main__': main()
