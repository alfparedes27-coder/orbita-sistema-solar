p='/home/claude/orbita-sistema-solar/index.html'; s=open(p).read()
if 'simulaciones/sondas/' not in s:
    a='      <a class="hh" id="mas-dentro"'; assert s.count(a)==1
    s=s.replace(a,'      <a class="hh" id="mas-sondas" href="simulaciones/sondas/"><b>Todas las sondas</b>Cada nave que mandamos lejos, dónde está hoy y por dónde pasó.</a>\n      <a class="hh" id="mas-suelo" href="simulaciones/relieve/"><b>Del espacio al suelo</b>Baja sin cortes hasta pisar la Luna o Marte.</a>\n'+a)
    ic="'<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M10 8l6 4-6 4z\"/>'"
    a="  ['luna', 'simulaciones/luna/base/',"; assert s.count(a)==1
    s=s.replace(a,f"  ['luna marte', 'simulaciones/relieve/', {ic}, 'Relieve real · sin cortes', 'Del espacio al suelo', 'Baja hasta quedar de pie en la Luna o en Marte.'],\n  ['luna', 'simulaciones/luna/polo-sur/', {ic}, 'Relieve real', 'El polo sur de la Luna', 'Un año de sombras, y dónde puede haber hielo.'],\n  ['marte', 'simulaciones/marte/vuelo/', {ic}, 'Relieve real · pilotas tú', 'Vuela por Marte', 'Valles Marineris y el monte Olimpo.'],\n"+a)
    open(p,'w').write(s)
p='/home/claude/orbita-sistema-solar/tools/generar-catalogo.py'; s=open(p).read()
if 'relieve/datos' not in s: s=s.replace("'mapa/archivos.json', 'sw.js'):","'mapa/archivos.json', 'sw.js') and 'relieve/datos/' not in r:   # el relieve fino pesa decenas de MB: se pide por internet"); open(p,'w').write(s)
