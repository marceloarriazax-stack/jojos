"""Datos del juego en un solo lugar: los números originales del código y, encima, lo que diga
la planilla datos/estadisticas.xlsx si existe. Lo usan el simulador, las pruebas y build.py."""
import copy, json, os
import jsdatos

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLANILLA = os.path.join(RAIZ, 'datos', 'estadisticas.xlsx')
EL_NOMBRE = {'f': 'Fuego', 'h': 'Hielo', 'r': 'Rayo', 'v': 'Viento', 'l': 'Luz'}

# Ajustes globales que no están en una tabla del juego: el build los aplica al crear enemigos y jefes.
GLOBALES = [
    ('vida_enemigos', 1.0, 'Multiplica la vida de todos los enemigos comunes.'),
    ('ataque_enemigos', 1.0, 'Multiplica el daño que hacen los enemigos comunes.'),
    ('vida_jefes', 1.0, 'Multiplica la vida de todos los jefes.'),
    ('ataque_jefes', 1.0, 'Multiplica el daño que hacen los jefes.'),
    ('danio_espiritus', 1.0, 'Multiplica el daño de todos los espíritus.'),
    ('mult_despertado', 1.35, 'Daño del espíritu al despertar la primera vez (nivel despertado).'),
    ('mult_pleno', 1.8, 'Daño del espíritu al despertar la segunda vez (nivel pleno).'),
    ('nivel_despertado', 10, 'Nivel del espíritu en que despierta la primera vez.'),
    ('nivel_pleno', 25, 'Nivel del espíritu en que despierta la segunda vez.'),
    ('mult_supremo', 2.3, 'Daño del espíritu al despertar la tercera vez (nivel supremo, forma final).'),
    ('nivel_supremo', 35, 'Nivel del espíritu en que despierta la tercera vez.'),
]


def _leer(rel):
    with open(os.path.join(RAIZ, rel), encoding='utf-8') as f:
        return f.read()


def originales():
    """Los números tal como están escritos en el código del juego."""
    b = _leer('base/ecos.html'); g = _leer('src/guardianes.js')
    d = {k: jsdatos.tabla(b, k) for k in ['EN', 'BOSSES', 'ZONES', 'DFL', 'GEAR', 'SK', 'TCAP', 'TMAXL', 'TGROW', 'TPL', 'MAXDUR', 'RELICS']}
    # los estilos de lucha (Aliento del Alba y Órbita de Acero) reemplazan a las armas del motor base
    d['WTYPES'] = jsdatos.tabla(_leer('src/estilos_datos.js'), 'WTYPES'); d['WSTART'] = jsdatos.tabla(_leer('src/estilos_nombres.js'), 'WSTART')
    d['BOSSES'].append(jsdatos.tabla(b, 'FINALB'))  # Umbra, el jefe final, va al final de la lista de jefes
    d['MT'] = jsdatos.tabla(g, 'MT'); d['GORDER'] = jsdatos.tabla(g, 'GORDER')
    d['G'] = {k: v for k, v in [(a, b) for a, b, _ in GLOBALES]}
    nuevos = os.path.join(RAIZ, 'datos', 'enemigos_nuevos.json')
    if os.path.exists(nuevos):  # enemigos que agrega el generador de sprites
        with open(nuevos, encoding='utf-8') as f:
            for k, v in json.load(f).items():
                v = dict(v); zona = v.pop('zona', None)
                d['EN'].setdefault(k, v)
                if zona in d['ZONES'] and k not in d['ZONES'][zona]['en']: d['ZONES'][zona]['en'].append(k)
    return d


def cargar(con_planilla=True):
    d = originales()
    if con_planilla and os.path.exists(PLANILLA):
        import planilla
        mezclar(d, planilla.leer(PLANILLA))
    return d


def mezclar(d, cambios):
    """Pone los cambios de la planilla encima de los datos (in situ)."""
    for tabla, filas in cambios.items():
        if tabla == 'G':
            d['G'].update(filas); continue
        if tabla == 'BOSSES':
            por_id = {b['id']: b for b in d['BOSSES']}
            for k, v in filas.items():
                if k in por_id: _hondo(por_id[k], v)
            continue
        dest = d[tabla]
        for k, v in filas.items():
            if k in dest and isinstance(dest[k], dict): _hondo(dest[k], v)
            else: dest[k] = copy.deepcopy(v)
    return d


def _hondo(a, b):
    for k, v in b.items():
        if k == 'aff':
            a[k] = dict(v)
        elif isinstance(v, dict) and isinstance(a.get(k), dict):
            _hondo(a[k], v)
        else:
            a[k] = v


def parche_js(cambios):
    """Código JavaScript que aplica los cambios de la planilla al juego al cargar."""
    j = json.dumps(cambios, ensure_ascii=False, separators=(',', ':'))
    return ('// ================= datos de la planilla (datos/estadisticas.xlsx, se aplican al armar el juego) =================\n'
            'const PLANILLA = ' + j + ';\n'
            '(function () {\n'
            '  const hondo = (a, b) => { for (const k in b) { const v = b[k]; if (k === "aff") a[k] = Object.assign({}, v); else if (v && typeof v === "object" && !Array.isArray(v) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k])) hondo(a[k], v); else a[k] = v; } };\n'
            '  const P = PLANILLA;\n'
            '  for (const t of ["EN", "WTYPES", "WSTART", "ZONES"]) { const T = { EN, WTYPES, WSTART, ZONES }[t]; for (const k in (P[t] || {})) { if (T[k]) hondo(T[k], P[t][k]); else T[k] = P[t][k]; } }\n'
            '  for (const k in (P.BOSSES || {})) { const b = BOSSES.find(x => x.id === k) || (FINALB.id === k ? FINALB : null); if (b) hondo(b, P.BOSSES[k]); }\n'
            '  for (const k in (P.MT || {})) if (MT[k]) hondo(MT[k], P.MT[k]);\n'
            '})();\n')


def nuevos_js():
    """Enemigos que agregó el generador de sprites: estadísticas y hojas de dibujo para el juego."""
    ruta = os.path.join(RAIZ, 'datos', 'enemigos_nuevos.json'); hojas = os.path.join(RAIZ, 'sprites', 'juego.json')
    en = {}; zonas = {}
    if os.path.exists(ruta):
        with open(ruta, encoding='utf-8') as f:
            for k, v in json.load(f).items():
                v = dict(v); z = v.pop('zona', None); en[k] = v
                if z: zonas.setdefault(z, []).append(k)
    sp = {}
    if os.path.exists(hojas):
        with open(hojas, encoding='utf-8') as f: sp = json.load(f)
    return ('// ================= enemigos nuevos (herramientas/sprites.py --instalar) =================\n'
            'Object.assign(EN, ' + json.dumps(en, ensure_ascii=False, separators=(',', ':')) + ');\n'
            'for (const [z, l] of Object.entries(' + json.dumps(zonas, separators=(',', ':')) + ')) for (const k of l) if (ZONES[z] && !ZONES[z].en.includes(k)) ZONES[z].en.push(k);\n'
            'const SPRX = {};\n'
            '{ const D = ' + json.dumps(sp, separators=(',', ':')) + ';\n'
            '  for (const k in D) { const s = D[k], a = new Image(), b = new Image(); a.src = s.src; b.src = s.blanco; SPRX[k] = { img: a, imgB: b, tam: s.tam, ancla: s.ancla, anims: s.anims }; } }\n'
            'function drawSprX(e, fl, x, y, z, f) {\n'
            '  const s = SPRX[e.k], im = fl ? s.imgB : s.img; if (!im.complete) return;\n'
            '  const mov = Math.hypot(e.x - (e._sx ?? e.x), e.y - (e._sy ?? e.y)) > .02; e._sx = e.x; e._sy = e.y;\n'
            '  const an = e.hurt > 0 ? "golpe" : e.stun > 0 ? "quieto" : e.st && e.st !== "idle" ? "ataque" : mov || e.fly ? "caminar" : "quieto";\n'
            '  const [row, n] = s.anims[an] || s.anims.quieto, fr = Math.floor((e.t || 0) * (an === "ataque" ? 10 : 7)) % n, T_ = s.tam;\n'
            '  ctx.save(); ctx.translate(x, y - z); if (f < 0) ctx.scale(-1, 1);\n'
            '  ctx.drawImage(im, fr * T_, row * T_, T_, T_, -s.ancla[0], -s.ancla[1], T_, T_); ctx.restore();\n'
            '}\n')


def mapas_js():
    """Pisos de mazmorra diseñados con herramientas/mapas.py (datos/mapas.json)."""
    ruta = os.path.join(RAIZ, 'datos', 'mapas.json'); m = []
    if os.path.exists(ruta):
        with open(ruta, encoding='utf-8') as f:
            m = [{k: x[k] for k in ('z', 'fl', 'nombre', 'filas', 'salas', 'inicio', 'fin')} for x in json.load(f)]
    return ('// ================= pisos diseñados (herramientas/mapas.py) =================\n'
            'const MAPAS = ' + json.dumps(m, ensure_ascii=False, separators=(',', ':')) + ';\n'
            'function mapaDisenado(M, z, fl) {\n'
            '  for (let y = WH; y < MH; y++) for (let x = 0; x < MW; x++) { const i = idx(x, y); G[i] = 17; O[i] = 0; Z[i] = 6; PATH[i] = 0; }\n'
            '  for (const k in CHESTMAP) if (+k >= WH * MW) delete CHESTMAP[k];\n'
            '  const X0 = 4, Y0 = WH + 3, out = {}; const OB = { S: 20, E: 19, "^": 27, F: 28, B: 21, O: 4, X: 26 };\n'
            '  M.filas.forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) { const ch = row[rx]; if (ch === "#") continue; const x = X0 + rx, y = Y0 + ry, i = idx(x, y); if (!inb(x, y) || y >= MH - 1) continue; G[i] = 16;\n'
            '    if (OB[ch]) O[i] = OB[ch];\n'
            '    if (ch === "X") out.secret = [x, y];\n'
            '    else if (ch === "C") { O[i] = 11; CHESTMAP[i] = { id: "d" + i, x, y, z, gold: ri(4, 12) * z, items: [rnd() < .08 + z * .03 ? pick(DRARE[z]) : rnd() < .1 ? pick(PLANOS) : pick(DCHEST[z])], dun: true, elite: false, opened: false }; }\n'
            '    else if (ch === "T") { O[i] = 11; CHESTMAP[i] = { id: "s" + i, x, y, z, gold: ri(20, 40) * z, items: [pick(PLANOS), pick(DRARE[z])], dun: true, elite: false, opened: false, gear: rnd() < .55 ? pick(GEARDROP[z]) : null }; } } });\n'
            '  out.rooms = M.salas.map(([x, y, w, h]) => ({ x: X0 + x, y: Y0 + y, w, h, cx: X0 + x + (w >> 1), cy: Y0 + y + (h >> 1) }));\n'
            '  out.end = out.rooms[out.rooms.length - 1]; out.end.cx = X0 + M.fin[0]; out.end.cy = Y0 + M.fin[1];\n'
            '  out.start = [(X0 + M.inicio[0]) * 16 + 8, (Y0 + M.inicio[1] + 2) * 16 + 4];\n'
            '  return out;\n'
            '}\n')


def parche_globales_js(g):
    """Código que aplica los ajustes globales (va después de los espíritus)."""
    return ('// ================= ajustes globales de la planilla =================\n'
            'const AJG = ' + json.dumps(g, separators=(',', ':')) + ';\n'
            'MMUL[1] = AJG.mult_despertado; MMUL[2] = AJG.mult_pleno; MRANK[1] = AJG.nivel_despertado; MRANK[2] = AJG.nivel_pleno; MMUL[3] = AJG.mult_supremo; MRANK[3] = AJG.nivel_supremo;\n'
            '{ const _me = mkEnemy; mkEnemy = function (k, lvl, x, y) { const e = _me(k, lvl, x, y); e.hp = e.max = Math.max(1, Math.round(e.max * AJG.vida_enemigos)); e.atk *= AJG.ataque_enemigos; return e; }; }\n'
            '{ const _mb = mkBoss; mkBoss = function (b, hx, hy) { const e = _mb(b, hx, hy); e.hp = e.max = Math.max(1, Math.round(e.max * AJG.vida_jefes)); e.atk *= AJG.ataque_jefes; return e; }; }\n'
            )
