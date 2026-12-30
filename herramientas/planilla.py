#!/usr/bin/env python3
"""Planilla de estadísticas de Destino Indomable (datos/estadisticas.xlsx).

  python3 herramientas/planilla.py exportar          crea la planilla con los números actuales
  python3 herramientas/planilla.py exportar --forzar  la vuelve a crear desde el código (pierdes tus cambios)
  python3 herramientas/planilla.py revisar           revisa que la planilla esté bien escrita

Edita la planilla en Excel, LibreOffice o Google Sheets (descargada como .xlsx), guárdala en la misma
ruta y arma el juego con `python3 build.py`: los números nuevos quedan dentro de index.html.
Las columnas grises son solo para mirar: el juego no las lee.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import datos

try:
    import openpyxl
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils import get_column_letter
except ImportError:  # pragma: no cover
    sys.exit('Falta la librería openpyxl. Instálala con: python3 -m pip install openpyxl')

# (encabezado, ruta dentro del dato, tipo). Tipos: id, txt, num, int, opt (número que puede quedar vacío), lst (lista con comas), ro (solo mirar)
HOJAS = {
    'Espíritus': ('MT', [
        ('id', 'id', 'id'), ('Nombre', 'n', 'txt'), ('Papel', 'role', 'txt'), ('Elemento', 'el', 'ro'),
        ('Daño (×)', 'dmg', 'num'), ('Golpe de ráfaga cada (s)', 'rate', 'num'), ('Alcance (px)', 'reach', 'num'),
        ('Ancho del golpe (rad)', 'arc', 'num'), ('Golpe de apoyo cada (s)', 'auto', 'num'),
        ('Técnica', 'sp.n', 'txt'), ('Recarga técnica (s)', 'sp.cd', 'num'), ('Descripción', 'd', 'txt'), ('Qué hace la técnica', 'sp.d', 'txt')]),
    'Enemigos': ('EN', [
        ('id', 'id', 'id'), ('Nombre', 'n', 'txt'), ('Vida', 'hp', 'num'), ('Ataque', 'atk', 'num'), ('Velocidad', 'spd', 'num'),
        ('Experiencia', 'xp', 'num'), ('Oro mínimo', 'g.0', 'int'), ('Oro máximo', 'g.1', 'int'),
        ('Daño de fuego (×)', 'aff.f', 'num'), ('Daño de hielo (×)', 'aff.h', 'num'), ('Daño de rayo (×)', 'aff.r', 'num'),
        ('Daño de viento (×)', 'aff.v', 'num'), ('Daño de luz (×)', 'aff.l', 'num'),
        ('Comportamiento', 'ai', 'ro'), ('Tamaño', 'r', 'ro')]),
    'Jefes': ('BOSSES', [
        ('id', 'id', 'id'), ('Nombre', 'n', 'txt'), ('Nivel', 'lv', 'int'), ('Vida', 'hp', 'num'), ('Ataque', 'atk', 'num'),
        ('Daño de fuego (×)', 'aff.f', 'num'), ('Daño de hielo (×)', 'aff.h', 'num'), ('Daño de rayo (×)', 'aff.r', 'num'),
        ('Daño de viento (×)', 'aff.v', 'num'), ('Daño de luz (×)', 'aff.l', 'num'),
        ('Ayudantes que llama', 'minion', 'ro'), ('Ataques', 'pat', 'ro')]),
    'Estilos': ('WTYPES', [
        ('id', 'id', 'id'), ('Nombre', 'n', 'txt'), ('Daño (×)', 'mul', 'num'), ('Espera entre golpes (s)', 'cd', 'num'),
        ('Alcance del puño (px)', 'reach', 'opt'), ('Ancho del golpe (rad)', 'arc', 'opt'), ('Empuje', 'kb', 'num'),
        ('Crítico (vacío = 0,08)', 'crit', 'num'), ('Ataque inicial', '@WSTART.atq', 'int'),
        ('Aliento por golpe', 'alGolpe', 'opt'), ('Aliento por segundo', 'alRitmo', 'opt'), ('Aliento extra quieto (por s)', 'alQuieto', 'opt'),
        ('Aliento que gasta el Puño del Alba', 'alCarga', 'opt'), ('Alcance de la esfera (px)', 'alcance', 'opt'),
        ('Ida de la esfera (s)', 'vel', 'opt'), ('Giro de la esfera cargada (s)', 'giro', 'opt'), ('Descripción', 'd', 'txt')]),
    'Zonas': ('ZONES', [
        ('id', 'id', 'id'), ('Nombre', 'n', 'txt'), ('Nivel mínimo', 'lv.0', 'int'), ('Nivel máximo', 'lv.1', 'int'),
        ('Enemigos (separados por coma)', 'en', 'lst'), ('Subtítulo', 's', 'txt')]),
}
LEEME = [
    'Planilla de estadísticas de Destino Indomable',
    '',
    'Cambia los números de las hojas Espíritus, Enemigos, Jefes, Estilos, Zonas y Ajustes globales.',
    'Después arma el juego con:  python3 build.py   (index.html queda con tus números).',
    'Las columnas grises son solo para mirar: el juego no las lee. No cambies la columna id.',
    '',
    'Cómo se calculan en el juego:',
    '- Vida de un enemigo = Vida × 1,5 × (1 + 0,38 × (nivel − 1)). Ataque = Ataque × 1,35 × (1 + 0,22 × (nivel − 1)).',
    '- Vida de un jefe = Vida × 1,9. Ataque de un jefe = Ataque × 1,25.',
    '- Daño a Rocco = ataque del golpe − defensa × 0,45 (defensa = 1 + 0,8 por nivel, más la armadura).',
    '- Daño del espíritu por golpe = (3 + 0,9 × nivel del espíritu) × Daño (×) × despertar.',
    '- Golpe de Rocco = (2 + nivel + ataque del estilo) × Daño (×). Con el aliento lleno, el Aliento del Alba pega 15% más (más según su forma).',
    '- Estilos: las columnas que no usa un estilo quedan vacías (por ejemplo, el alcance del puño en la Órbita de Acero).',
    '- Columnas "Daño de fuego (×)" y parecidas: 2 = débil a ese elemento, 0,25 = resiste, 0 = inmune, vacío = normal.',
    '- Zonas: el nivel de los enemigos sale al azar entre el mínimo y el máximo.',
    '',
    'El simulador de balance (python3 herramientas/simulador.py) usa esta planilla y, con --aplicar,',
    'escribe aquí los ajustes que recomienda. Siempre puedes deshacerlos cambiando los números a mano.',
]
GRIS = PatternFill('solid', fgColor='D9D9D9')
AMARILLO = PatternFill('solid', fgColor='FFE699')


def _get(o, ruta, extra):
    if ruta.startswith('@'):
        t, r = ruta[1:].split('.', 1); o = extra[t].get(extra['_id'], {})
        return o.get(r)
    for p in ruta.split('.'):
        if o is None: return None
        o = o[int(p)] if isinstance(o, list) and p.isdigit() else o.get(p) if isinstance(o, dict) else None
    return o


def _filas(d, tabla):
    if tabla == 'BOSSES':
        return [(b['id'], b) for b in d['BOSSES']]
    if tabla == 'MT':
        return [(k, d['MT'][k]) for k in d['GORDER']]
    if tabla == 'ZONES':
        return [(k, v) for k, v in d['ZONES'].items() if v.get('en')]
    return list(d[tabla].items())


def exportar(ruta=datos.PLANILLA, forzar=False):
    if os.path.exists(ruta) and not forzar:
        sys.exit(f'Ya existe {ruta}. Usa --forzar para volver a crearla desde el código (pierdes tus cambios).')
    d = datos.cargar(con_planilla=False)
    wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Léeme'
    for i, t in enumerate(LEEME, 1):
        ws.cell(i, 1, t).font = Font(bold=(i == 1), size=14 if i == 1 else 11)
    ws.column_dimensions['A'].width = 110
    for hoja in HOJAS:
        _hoja(wb, hoja, d)
    _globales(wb, d)
    os.makedirs(os.path.dirname(ruta), exist_ok=True); wb.save(ruta)
    return ruta


def _hoja(wb, hoja, d, pos=None):
    tabla, cols = HOJAS[hoja]
    w = wb.create_sheet(hoja, pos)
    if True:
        for c, (h, ruta_c, tipo) in enumerate(cols, 1):
            x = w.cell(1, c, h); x.font = Font(bold=True); x.alignment = Alignment(wrap_text=True, vertical='top')
            x.fill = GRIS if tipo in ('ro', 'id') else AMARILLO
            w.column_dimensions[get_column_letter(c)].width = 34 if tipo == 'txt' and ruta_c in ('d', 'sp.d', 's') else 22 if tipo in ('txt', 'lst', 'ro') else 13
        for r, (k, o) in enumerate(_filas(d, tabla), 2):
            for c, (h, ruta_c, tipo) in enumerate(cols, 1):
                v = k if tipo == 'id' else _get(o, ruta_c, {'WSTART': d['WSTART'], '_id': k})
                if isinstance(v, list): v = ', '.join(str(x) for x in v)
                if tipo == 'ro' and v is not None and not isinstance(v, (int, float, str)): v = str(v)
                if tipo == 'ro' and ruta_c == 'el': v = datos.EL_NOMBRE.get(v, 'Ninguno')
                x = w.cell(r, c, v)
                if tipo in ('ro', 'id'): x.fill = GRIS
                if tipo in ('txt',): x.alignment = Alignment(wrap_text=True, vertical='top')
        w.freeze_panes = 'B2'; w.row_dimensions[1].height = 32
    return w


def _globales(wb, d):
    w = wb.create_sheet('Ajustes globales')
    for c, h in enumerate(['clave', 'Valor', 'Qué hace'], 1):
        x = w.cell(1, c, h); x.font = Font(bold=True); x.fill = AMARILLO if h == 'Valor' else GRIS
    for r, (k, v, txt) in enumerate(datos.GLOBALES, 2):
        w.cell(r, 1, k).fill = GRIS; w.cell(r, 2, d['G'][k]); w.cell(r, 3, txt).fill = GRIS
    w.column_dimensions['A'].width = 20; w.column_dimensions['C'].width = 80


def migrar(ruta=datos.PLANILLA):
    """Planillas hechas cuando Rocco usaba armas: cambia la hoja Armas por la hoja Estilos (con los números
    del código) y actualiza el Léeme. No toca las demás hojas. Devuelve True si cambió algo."""
    wb = openpyxl.load_workbook(ruta)
    cambio = _zombis(wb)
    cambio = _mundo(wb) or cambio
    if 'Estilos' in wb.sheetnames:
        if cambio: wb.save(ruta)
        return cambio
    pos = wb.sheetnames.index('Armas') if 'Armas' in wb.sheetnames else None
    if pos is not None: del wb['Armas']
    _hoja(wb, 'Estilos', datos.cargar(con_planilla=False), pos)
    if 'Léeme' in wb.sheetnames:
        ws = wb['Léeme']
        for r in range(1, ws.max_row + 1): ws.cell(r, 1).value = None
        for i, t in enumerate(LEEME, 1): ws.cell(i, 1, t).font = Font(bold=(i == 1), size=14 if i == 1 else 11)
    wb.save(ruta); return True


def _zombis(wb):
    """Los enemigos y jefes pasaron a ser zombis y lugartenientes del Conde Morvane: cambia los nombres que siguen
    siendo los de antes (si escribiste otro nombre, se respeta). Devuelve True si cambió algo."""
    import zombis
    cambio = False
    for hoja, viejos, nuevos in (('Enemigos', zombis.NOMBRES_VIEJOS, zombis.NOMBRES), ('Jefes', zombis.JEFES_VIEJOS, zombis.JEFES)):
        if hoja not in wb.sheetnames: continue
        w = wb[hoja]; enc = [str(c.value or '').strip() for c in w[1]]
        if 'id' not in enc or 'Nombre' not in enc: continue
        ci, cn = enc.index('id') + 1, enc.index('Nombre') + 1
        for r in range(2, w.max_row + 1):
            k = str(w.cell(r, ci).value or '').strip()
            if k in viejos and w.cell(r, cn).value == viejos[k]: w.cell(r, cn).value = nuevos[k]; cambio = True
    return cambio


def _mundo(wb):
    """El mundo del Eclipse: los enemigos tienen la forma de cada país y los jefes son los Heraldos del Sol Negro.
    Cambia los nombres que siguen siendo de antes (zombis u originales); un nombre que escribiste se respeta."""
    import zombis, mundo_sprites as ms
    cambio = False
    for hoja, viejos, nuevos in (('Enemigos', (zombis.NOMBRES_VIEJOS, zombis.NOMBRES), ms.NOMBRES), ('Jefes', (zombis.JEFES_VIEJOS, zombis.JEFES), ms.JEFES)):
        if hoja not in wb.sheetnames: continue
        w = wb[hoja]; enc = [str(c.value or '').strip() for c in w[1]]
        if 'id' not in enc or 'Nombre' not in enc: continue
        ci, cn = enc.index('id') + 1, enc.index('Nombre') + 1
        for r in range(2, w.max_row + 1):
            k = str(w.cell(r, ci).value or '').strip()
            if k in nuevos and any(w.cell(r, cn).value == v.get(k) for v in viejos): w.cell(r, cn).value = nuevos[k]; cambio = True
    return cambio


class ErrorPlanilla(Exception):
    pass


def _num(v, hoja, fila, h, entero=False):
    if isinstance(v, str):
        v = v.strip().replace(',', '.')
        try: v = float(v)
        except ValueError: raise ErrorPlanilla(f'Hoja {hoja}, fila {fila}, columna "{h}": "{v}" no es un número')
    if not isinstance(v, (int, float)) or isinstance(v, bool):
        raise ErrorPlanilla(f'Hoja {hoja}, fila {fila}, columna "{h}": falta un número')
    if v < 0:
        raise ErrorPlanilla(f'Hoja {hoja}, fila {fila}, columna "{h}": no puede ser negativo')
    if entero: return int(round(v))
    return int(v) if float(v).is_integer() and abs(v) >= 1 else round(float(v), 4)


def _poner(o, ruta, v):
    ps = ruta.split('.')
    for p in ps[:-1]:
        o = o.setdefault(p, {})
    o[ps[-1]] = v


def leer(ruta=datos.PLANILLA):
    """Lee la planilla y devuelve los cambios por tabla, listos para el juego."""
    wb = openpyxl.load_workbook(ruta, data_only=True)
    base = datos.originales(); out = {}
    for hoja, (tabla, cols) in HOJAS.items():
        if hoja not in wb.sheetnames: raise ErrorPlanilla(f'Falta la hoja {hoja}')
        w = wb[hoja]; enc = [str(c.value or '').strip() for c in w[1]]
        idx = {}
        for h, ruta_c, tipo in cols:
            if h not in enc: raise ErrorPlanilla(f'Hoja {hoja}: falta la columna "{h}"')
            idx[h] = enc.index(h)
        dest = out.setdefault(tabla, {}); ids = set()
        validos = {k for k, _ in _filas(base, tabla)}
        for nf, row in enumerate(w.iter_rows(min_row=2, values_only=True), 2):
            k = row[idx['id']]
            if k is None or str(k).strip() == '': continue
            k = str(k).strip()
            if k not in validos: raise ErrorPlanilla(f'Hoja {hoja}, fila {nf}: no conozco el id "{k}" (no cambies la columna id)')
            if k in ids: raise ErrorPlanilla(f'Hoja {hoja}, fila {nf}: el id "{k}" está repetido')
            ids.add(k); o = {}
            for h, ruta_c, tipo in cols:
                v = row[idx[h]]
                if tipo in ('id', 'ro'): continue
                if tipo == 'txt':
                    if v is None or str(v).strip() == '': raise ErrorPlanilla(f'Hoja {hoja}, fila {nf}, columna "{h}": no puede quedar vacía')
                    v = str(v).strip()
                elif tipo == 'lst':
                    v = [x.strip() for x in str(v or '').split(',') if x.strip()]
                    malos = [x for x in v if x not in base['EN']]
                    if malos: raise ErrorPlanilla(f'Hoja {hoja}, fila {nf}: no conozco estos enemigos: {", ".join(malos)}')
                    if not v: raise ErrorPlanilla(f'Hoja {hoja}, fila {nf}: la zona necesita al menos un enemigo')
                else:
                    if v is None or str(v).strip() == '':
                        if ruta_c.startswith('aff.') or tipo == 'opt': continue  # vacío = normal o no se usa
                        if ruta_c == 'crit': v = 0  # el juego usa 0,08 cuando no hay valor
                        else: raise ErrorPlanilla(f'Hoja {hoja}, fila {nf}, columna "{h}": falta un número')
                    else:
                        v = _num(v, hoja, nf, h, tipo == 'int')
                    if ruta_c in ('hp', 'cd', 'rate', 'auto', 'sp.cd', 'mul', 'dmg') and v <= 0:
                        raise ErrorPlanilla(f'Hoja {hoja}, fila {nf}, columna "{h}": tiene que ser mayor que cero')
                if ruta_c.startswith('@'):
                    t, r = ruta_c[1:].split('.', 1); _poner(out.setdefault(t, {}).setdefault(k, {}), r, v)
                else:
                    _poner(o, ruta_c, v)
            if 'aff' not in o and any(r.startswith('aff.') for _, r, _ in cols): o['aff'] = {}
            if 'g' in o: o['g'] = [o['g'].get('0', 0), o['g'].get('1', 0)]
            if 'lv' in o and isinstance(o['lv'], dict): o['lv'] = [o['lv'].get('0', 1), o['lv'].get('1', 1)]
            for par in (('g', 'Oro'), ('lv', 'Nivel')):
                if isinstance(o.get(par[0]), list) and o[par[0]][0] > o[par[0]][1]: raise ErrorPlanilla(f'Hoja {hoja}, fila {nf}: {par[1]} mínimo es mayor que el máximo')
            dest[k] = o
    if 'Ajustes globales' in wb.sheetnames:
        g = {}; claves = {k for k, _, _ in datos.GLOBALES}
        for nf, row in enumerate(wb['Ajustes globales'].iter_rows(min_row=2, values_only=True), 2):
            if not row or row[0] is None: continue
            k = str(row[0]).strip()
            if k not in claves: raise ErrorPlanilla(f'Hoja Ajustes globales, fila {nf}: no conozco la clave "{k}"')
            v = _num(row[1], 'Ajustes globales', nf, 'Valor', k.startswith('nivel_'))
            if v <= 0: raise ErrorPlanilla(f'Hoja Ajustes globales, fila {nf}: el valor tiene que ser mayor que cero')
            g[k] = v
        out['G'] = g
    return out


def escribir_cambios(cambios, ruta=datos.PLANILLA):
    """Cambia celdas puntuales de la planilla: cambios = [(hoja, id, encabezado, valor nuevo)]."""
    wb = openpyxl.load_workbook(ruta)
    for hoja, k, h, v in cambios:
        w = wb[hoja]; enc = [str(c.value or '').strip() for c in w[1]]
        col = enc.index('Valor' if hoja == 'Ajustes globales' else h) + 1
        for r in range(2, w.max_row + 1):
            if str(w.cell(r, 1).value).strip() == k:
                w.cell(r, col, v); break
        else:
            raise ErrorPlanilla(f'No encontré {k} en la hoja {hoja}')
    wb.save(ruta)


def agregar_jefe(b, ruta=datos.PLANILLA):
    """Agrega la fila de un jefe que falte (por ejemplo Umbra, en planillas hechas antes)."""
    wb = openpyxl.load_workbook(ruta); w = wb['Jefes']; tabla, cols = HOJAS['Jefes']
    if any(str(w.cell(r, 1).value).strip() == b['id'] for r in range(2, w.max_row + 1)): return False
    enc = [str(c.value or '').strip() for c in w[1]]; r = w.max_row + 1
    for h, ruta_c, tipo in cols:
        v = b['id'] if tipo == 'id' else _get(b, ruta_c, {})
        if isinstance(v, list): v = ', '.join(str(x) for x in v)
        x = w.cell(r, enc.index(h) + 1, v)
        if tipo in ('ro', 'id'): x.fill = GRIS
    wb.save(ruta); return True


def agregar_enemigos(nuevos, ruta=datos.PLANILLA):
    """Agrega filas de enemigos nuevos (del generador de sprites) y los suma a su zona. No toca lo que ya está."""
    wb = openpyxl.load_workbook(ruta); w = wb['Enemigos']; tabla, cols = HOJAS['Enemigos']
    enc = [str(c.value or '').strip() for c in w[1]]; ya = {str(w.cell(r, 1).value).strip() for r in range(2, w.max_row + 1)}
    hechos = []
    for k, e in nuevos.items():
        if k in ya: continue
        hechos.append(k)
        r = w.max_row + 1
        for h, ruta_c, tipo in cols:
            v = k if tipo == 'id' else _get(e, ruta_c, {})
            if isinstance(v, list): v = ', '.join(str(x) for x in v)
            x = w.cell(r, enc.index(h) + 1, v)
            if tipo in ('ro', 'id'): x.fill = GRIS
    z = wb['Zonas']; enc = [str(c.value or '').strip() for c in z[1]]; ce = enc.index('Enemigos (separados por coma)') + 1
    for k, e in nuevos.items():
        for r in range(2, z.max_row + 1):
            if str(z.cell(r, 1).value).strip() == e.get('zona'):
                lst = [x.strip() for x in str(z.cell(r, ce).value or '').split(',') if x.strip()]
                if k not in lst: z.cell(r, ce, ', '.join(lst + [k]))
    wb.save(ruta)
    return hechos


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] not in ('exportar', 'revisar'):
        print(__doc__); sys.exit(1)
    if a[0] == 'exportar':
        print('Planilla creada en', exportar(forzar='--forzar' in a))
    else:
        try:
            c = leer(); print('La planilla está bien:', ', '.join(f'{len(v)} {k}' for k, v in c.items()))
        except ErrorPlanilla as e:
            sys.exit('Error en la planilla: ' + str(e))
