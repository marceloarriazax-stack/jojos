#!/usr/bin/env python3
"""Pruebas automáticas de Destino Indomable.

  python3 herramientas/pruebas.py           prueba el index.html que ya está armado
  python3 herramientas/pruebas.py --armar   arma el juego (build.py) y después lo prueba

Abre el juego en un navegador de mentira dentro de Node (sin pantalla) y revisa que: carga sin
errores, una partida nueva corre, guarda en destinoInd_v1, una partida de la versión anterior sigue
sirviendo, los números de la planilla llegaron al juego, cada enemigo y cada espíritu funcionan,
cada piso de cada mazmorra tiene camino a la salida y cada jefe aparece y pelea.
Necesita Node.js (https://nodejs.org). Termina con código 1 si algo falla.
"""
import json, os, shutil, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import datos

JS = os.path.join(datos.RAIZ, 'herramientas', 'pruebas_js')


def main():
    if '--armar' in sys.argv:
        r = subprocess.run([sys.executable, os.path.join(datos.RAIZ, 'build.py')])
        if r.returncode: sys.exit('No se pudo armar el juego')
    if not shutil.which('node'): sys.exit('Falta Node.js para correr las pruebas: https://nodejs.org')
    d = datos.cargar()
    nuevos = {}
    ruta = os.path.join(datos.RAIZ, 'datos', 'enemigos_nuevos.json')
    if os.path.exists(ruta): nuevos = json.load(open(ruta, encoding='utf-8'))
    zonas = {}
    for k, v in nuevos.items(): zonas.setdefault(v.get('zona'), []).append(k)
    hojas = os.path.join(datos.RAIZ, 'sprites', 'juego.json')
    sprx = list(json.load(open(hojas, encoding='utf-8'))) if os.path.exists(hojas) else []
    mapas = os.path.join(datos.RAIZ, 'datos', 'mapas.json')
    n_mapas = len(json.load(open(mapas, encoding='utf-8'))) if os.path.exists(mapas) else 0
    d.update(SPRX=sprx, ZONAS={k: v for k, v in zonas.items() if k}, MAPAS=n_mapas)
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False); tmp = f.name
    try:
        r = subprocess.run(['node', os.path.join(JS, 'arnes.js'), os.path.join(datos.RAIZ, 'index.html'), os.path.join(JS, 'pruebas.js')],
                           capture_output=True, text=True, env=dict(os.environ, DATOS=tmp), timeout=1800)
    finally:
        os.unlink(tmp)
    try:
        res = json.loads(r.stdout.strip().splitlines()[-1])
    except (IndexError, ValueError):
        sys.exit('Las pruebas no terminaron:\n' + r.stdout[-2000:] + r.stderr[-2000:])
    malas = 0
    for x in res['resultados']:
        print(('✓ ' if x['ok'] else '✗ ') + x['nombre'])
        if not x['ok']:
            malas += 1
            if x['detalle']: print('    ' + x['detalle'].replace('\n', '\n    ')[:1500])
    print(f"\n{len(res['resultados']) - malas} de {len(res['resultados'])} pruebas bien.")
    sys.exit(1 if malas else 0)


if __name__ == '__main__':
    main()
