#!/usr/bin/env python3
"""Generador de mapas de cavernas para Destino Indomable.

Crea pisos de mazmorra con forma de caverna (cámaras y pasadizos naturales, salas talladas),
trampas en los pasillos por donde hay que pasar, cofres en los rincones sin salida y una sala
secreta detrás de una pared agrietada. Revisa que siempre haya camino desde la entrada hasta la
escalera y que se pueda llegar a todos los cofres.

  python3 herramientas/mapas.py              crea los pisos de PISOS y los guarda en datos/mapas.json
  python3 herramientas/mapas.py --semilla 9  otra versión de los mismos pisos
  python3 herramientas/mapas.py --solo 1:3   solo la mazmorra 1, piso 3

Además deja una imagen de cada piso en mapas/ para mirarlo. build.py mete datos/mapas.json en el
juego: esos pisos reemplazan al piso al azar de siempre (los demás pisos siguen siendo al azar).
Letras del mapa: # pared, . suelo, S entrada, E escalera, C cofre, X pared agrietada, T cofre secreto,
^ pinchos, F rejilla de fuego, B barril, O pilar.
"""
import argparse, json, os, random, sys
from collections import deque
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import datos

W, H = 96, 52
# (mazmorra, piso): solo pisos normales (los de llave con guardián, reliquia y jefe tienen reglas propias)
PISOS = [(1, 3), (1, 9), (2, 3), (2, 9), (3, 3), (3, 9), (4, 3), (4, 10), (5, 3), (5, 10)]
TEMAS = {
    1: dict(n='Madriguera', relleno=.5, salas=2, trampas=1, fuego=0, barriles=10, pilares=2,
            nombres=['Galería de las Raíces Blandas', 'Nido de las Babosas', 'Hondonada del Musgo', 'Túnel de las Lombrices']),
    2: dict(n='Raíces', relleno=.52, salas=2, trampas=2, fuego=1, barriles=8, pilares=3,
            nombres=['Laberinto de Raíces', 'Garganta de las Esporas', 'Bóveda del Tronco Hueco', 'Pasaje de las Polillas']),
    3: dict(n='Cripta', relleno=.5, salas=4, trampas=3, fuego=2, barriles=6, pilares=4,
            nombres=['Osario Olvidado', 'Galería de los Reyes Rotos', 'Pasillo de las Lápidas', 'Cripta del Topo Zapador']),
    4: dict(n='Fragua', relleno=.51, salas=3, trampas=3, fuego=6, barriles=6, pilares=3,
            nombres=['Garganta de los Cristales', 'Horno del Escarabajo', 'Mina de las Brasas', 'Vena de Magma Seca']),
    5: dict(n='Escarcha', relleno=.5, salas=3, trampas=4, fuego=3, barriles=5, pilares=5,
            nombres=['Salón de los Carámbanos', 'Galería del Eco Helado', 'Grieta de la Ventisca', 'Claustro de Hielo']),
}
PASA = set('.SEC^FTX')  # se puede pisar (C y T son cofres: se abren desde al lado; X se rompe)


def vecinos4(x, y):
    return ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))


class Mapa:
    def __init__(self, rng):
        self.r = rng; self.g = [['#'] * W for _ in range(H)]

    def suelo(self, x, y): return 0 < x < W - 1 and 0 < y < H - 1 and self.g[y][x] != '#'

    def bfs(self, ini, paso=lambda c: c in '.SE^F'):
        dist = {ini: 0}; q = deque([ini])
        while q:
            x, y = q.popleft()
            for X, Y in vecinos4(x, y):
                if (X, Y) not in dist and 0 <= X < W and 0 <= Y < H and paso(self.g[Y][X]):
                    dist[(X, Y)] = dist[(x, y)] + 1; q.append((X, Y))
        return dist

    def regiones(self):
        vis = set(); out = []
        for y in range(H):
            for x in range(W):
                if self.g[y][x] == '.' and (x, y) not in vis:
                    reg = list(self.bfs((x, y), lambda c: c == '.').keys()); vis.update(reg); out.append(reg)
        return sorted(out, key=len, reverse=True)

    # ---------- forma de la caverna ----------
    def caverna(self, relleno):
        r = self.r
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                self.g[y][x] = '#' if r.random() < relleno else '.'
        for it in range(5):
            n = [row[:] for row in self.g]
            for y in range(1, H - 1):
                for x in range(1, W - 1):
                    m = sum(self.g[y + dy][x + dx] == '#' for dy in (-1, 0, 1) for dx in (-1, 0, 1))
                    lejos = sum(self.g[Y][X] == '#' for Y in range(max(0, y - 2), min(H, y + 3)) for X in range(max(0, x - 2), min(W, x + 3)))
                    n[y][x] = '#' if m >= 5 or (it < 2 and lejos <= 2) else '.'
            self.g = n

    def tallar_sala(self, x, y, w, h):
        for Y in range(y, y + h):
            for X in range(x, x + w):
                if 1 < X < W - 2 and 1 < Y < H - 2: self.g[Y][X] = '.'

    def tunel(self, a, b):
        (x, y), (X, Y) = a, b
        while (x, y) != (X, Y):
            if self.r.random() < .5 and x != X: x += 1 if X > x else -1
            elif y != Y: y += 1 if Y > y else -1
            else: x += 1 if X > x else -1
            for dx, dy in ((0, 0), (1, 0), (0, 1)):
                if 0 < x + dx < W - 1 and 0 < y + dy < H - 1: self.g[y + dy][x + dx] = '.'

    def conectar(self):
        regs = self.regiones()
        if not regs: return
        principal = set(regs[0])
        for reg in regs[1:]:
            if len(reg) < 18:
                for x, y in reg: self.g[y][x] = '#'
                continue
            a = self.r.choice(reg); b = min(principal, key=lambda p: abs(p[0] - a[0]) + abs(p[1] - a[1]))
            self.tunel(a, b); principal.update(reg)
        for x, y in [(x, y) for y in range(H) for x in range(W) if self.g[y][x] == '.']:
            pass
        regs = self.regiones()
        for reg in regs[1:]:
            for x, y in reg: self.g[y][x] = '#'

    def cuenta_suelo(self, x, y, rad):
        return sum(self.g[Y][X] == '.' for Y in range(y - rad, y + rad + 1) for X in range(x - rad, x + rad + 1) if 0 <= X < W and 0 <= Y < H)


def crear(z, fl, semilla=0):
    tema = TEMAS[z]
    for intento in range(60):
        rng = random.Random(z * 1000 + fl * 37 + semilla * 7919 + intento)
        M = Mapa(rng); M.caverna(tema['relleno'])
        for _ in range(tema['salas']):  # salas talladas a mano, para que no todo sea cueva
            w, h = rng.randint(7, 12), rng.randint(5, 8); M.tallar_sala(rng.randint(3, W - w - 3), rng.randint(3, H - h - 3), w, h)
        M.conectar()
        celdas = [(x, y) for y in range(H) for x in range(W) if M.g[y][x] == '.']
        if len(celdas) < 700: continue
        r = armar(M, tema, rng, z, fl)
        if r: return r
    raise RuntimeError(f'No pude crear un buen mapa para la mazmorra {z}, piso {fl}')


def armar(M, tema, rng, z, fl):
    g = M.g
    # entrada: lo más a la izquierda posible, con dos casillas libres abajo (ahí aparece Rocco)
    candid = [(x, y) for y in range(2, H - 4) for x in range(2, W - 2) if g[y][x] == '.' and g[y + 1][x] == '.' and g[y + 2][x] == '.' and M.cuenta_suelo(x, y + 1, 1) >= 8]
    if not candid: return None
    ini = min(candid, key=lambda p: p[0] * 3 + abs(p[1] - H / 2))
    d = M.bfs(ini, lambda c: c == '.')
    fin_c = [(p, k) for p, k in d.items() if M.cuenta_suelo(p[0], p[1], 1) >= 7]
    if not fin_c: return None
    fin = max(fin_c, key=lambda t: t[1])[0]
    if d[fin] < 70: return None  # el camino tiene que ser largo
    g[ini[1]][ini[0]] = 'S'; g[fin[1]][fin[0]] = 'E'
    # camino principal (para poner trampas donde sí o sí hay que pasar)
    camino = [fin]; p = fin
    while p != ini:
        p = min((q for q in vecinos4(*p) if q in d), key=lambda q: d[q]); camino.append(p)
    camino.reverse(); en_camino = set(camino)
    # trampas: pinchos atravesando pasillos angostos del camino
    angostos = [i for i in range(8, len(camino) - 6) if M.cuenta_suelo(*camino[i], 1) <= 6]
    rng.shuffle(angostos); puestas = []
    for i in angostos:
        if len(puestas) >= tema['trampas'] + (fl >= 8): break
        p = camino[i]
        if any(abs(p[0] - q[0]) + abs(p[1] - q[1]) < 12 for q in puestas): continue
        dx, dy = camino[i + 1][0] - camino[i - 1][0], camino[i + 1][1] - camino[i - 1][1]
        px, py = (0, 1) if abs(dx) >= abs(dy) else (1, 0)  # la franja cruza el pasillo
        for k in (0, 1):  # dos filas de pinchos seguidas
            q = camino[i + k]
            for s_ in (-1, 1):
                for paso in range(0 if s_ == 1 else 1, 3):
                    X, Y = q[0] + px * paso * s_, q[1] + py * paso * s_
                    if g[Y][X] == '.': g[Y][X] = '^'
                    elif g[Y][X] == '#': break
        puestas.append(p)
    # rejillas de fuego en cámaras grandes (fuera del camino justo)
    amplias = [(x, y) for (x, y) in d if g[y][x] == '.' and M.cuenta_suelo(x, y, 2) >= 22 and (x, y) not in en_camino and abs(x - ini[0]) + abs(y - ini[1]) > 8]
    rng.shuffle(amplias)
    for x, y in amplias[:tema['fuego'] + fl // 6]: g[y][x] = 'F'
    # cofres en rincones sin salida lejos de la entrada
    rincones = [(x, y) for (x, y) in d if g[y][x] == '.' and sum(g[Y][X] != '#' for X, Y in vecinos4(x, y)) == 1 and d[(x, y)] > 25 and (x, y) not in en_camino]
    rincones.sort(key=lambda p: -d[p]); cofres = []
    for p in rincones:
        if len(cofres) >= 2: break
        if all(abs(p[0] - q[0]) + abs(p[1] - q[1]) > 15 for q in cofres): g[p[1]][p[0]] = 'C'; cofres.append(p)
    # sala secreta detrás de una pared agrietada
    secreto = None; muros = [(x, y) for y in range(3, H - 3) for x in range(3, W - 3) if g[y][x] == '#']
    rng.shuffle(muros)
    for x, y in muros:
        lados = [(X, Y) for X, Y in vecinos4(x, y) if g[Y][X] in '.']
        if len(lados) != 1 or lados[0] not in d or d[lados[0]] < 30 or (lados[0] in en_camino and rng.random() < .7): continue
        dx, dy = x - lados[0][0], y - lados[0][1]
        w, h = (5, 4) if dx else (4, 5)
        sx = x + dx if dx > 0 else x - w if dx < 0 else x - w // 2
        sy = y + dy if dy > 0 else y - h if dy < 0 else y - h // 2
        if sx < 2 or sy < 2 or sx + w > W - 2 or sy + h > H - 2: continue
        if all(g[Y][X] == '#' for Y in range(sy - 1, sy + h + 1) for X in range(sx - 1, sx + w + 1)):
            for Y in range(sy, sy + h):
                for X in range(sx, sx + w): g[Y][X] = '.'
            g[y][x] = 'X'; g[sy + h // 2][sx + w // 2] = 'T'; secreto = (x, y); break
    # barriles junto a las paredes y pilares en las cámaras más abiertas
    junto = [(x, y) for (x, y) in d if g[y][x] == '.' and (x, y) not in en_camino and sum(g[Y][X] == '#' for X, Y in vecinos4(x, y)) == 2 and abs(x - ini[0]) + abs(y - ini[1]) > 4]
    rng.shuffle(junto)
    for x, y in junto[:tema['barriles']]: g[y][x] = 'B'
    abiertas = [(x, y) for (x, y) in d if g[y][x] == '.' and (x, y) not in en_camino and M.cuenta_suelo(x, y, 2) >= 25]
    rng.shuffle(abiertas); pil = 0
    for x, y in abiertas:
        if pil >= tema['pilares']: break
        g[y][x] = 'O'; pil += 1
    # revisar: de la entrada se llega a la escalera y al lado de cada cofre, aunque los barriles estorben
    alc = M.bfs(ini, lambda c: c in '.SE^F')
    if fin not in alc: return None
    for (x, y) in cofres:
        if not any(q in alc for q in vecinos4(x, y)): return None
    if secreto and not any(q in alc for q in vecinos4(*secreto)): return None
    # salas para los enemigos: puntos repartidos por la caverna (la primera es la de la entrada, la última la de la escalera)
    puntos = [ini]; libres = [p for p in alc if g[p[1]][p[0]] == '.' and M.cuenta_suelo(p[0], p[1], 2) >= 14]
    while len(puntos) < 10 and libres:
        p = max(libres, key=lambda q: min(abs(q[0] - a[0]) + abs(q[1] - a[1]) for a in puntos + [fin]))
        if min(abs(p[0] - a[0]) + abs(p[1] - a[1]) for a in puntos + [fin]) < 9: break
        puntos.append(p)
    puntos.append(fin)
    salas = [[max(1, x - 3), max(1, y - 2), 7, 5] for x, y in puntos]
    nombre = tema['nombres'][[p[1] for p in PISOS if p[0] == z].index(fl) % len(tema['nombres'])] if (z, fl) in PISOS else rng.choice(tema['nombres'])
    return dict(z=z, fl=fl, nombre=nombre, filas=[''.join(r) for r in g], salas=salas, inicio=list(ini), fin=list(fin), camino=len(camino))


COLORES = {'#': (40, 34, 52), '.': (122, 110, 98), 'S': (90, 200, 255), 'E': (255, 220, 80), 'C': (230, 160, 60), 'X': (200, 90, 200),
           'T': (255, 120, 220), '^': (220, 60, 60), 'F': (255, 140, 40), 'B': (150, 100, 60), 'O': (180, 180, 190)}


def imagen(m, esc=6):
    from PIL import Image, ImageDraw, ImageFont
    try: f = ImageFont.truetype('DejaVuSans-Bold.ttf', 16)
    except OSError: f = ImageFont.load_default()
    im = Image.new('RGB', (W * esc, H * esc + 28), (24, 20, 30)); d = ImageDraw.Draw(im)
    for y, row in enumerate(m['filas']):
        for x, c in enumerate(row):
            col = COLORES.get(c, (255, 0, 255))
            if c == '.' and (x + y) % 2: col = (116, 104, 92)
            d.rectangle([x * esc, 28 + y * esc, x * esc + esc - 1, 28 + y * esc + esc - 1], fill=col)
    d.text((6, 5), f"Mazmorra {m['z']}, piso {m['fl']}: {m['nombre']}", fill=(255, 240, 220), font=f)
    return im


def main():
    ap = argparse.ArgumentParser(description='Generador de mapas de cavernas')
    ap.add_argument('--semilla', type=int, default=0); ap.add_argument('--solo')
    a = ap.parse_args()
    d = datos.cargar(con_planilla=False); pisos = PISOS
    if a.solo:
        z, fl = map(int, a.solo.split(':')); pisos = [(z, fl)]
    for z, fl in pisos:  # solo pisos normales
        nF = d['DFL'][z - 1]
        if fl >= nF or fl % 4 == 0 or fl == d['RELICS'][z - 1]['fl']:
            sys.exit(f'La mazmorra {z}, piso {fl} no es un piso normal (es de jefe, de guardián o de reliquia)')
    ruta = os.path.join(datos.RAIZ, 'datos', 'mapas.json')
    todos = {(m['z'], m['fl']): m for m in json.load(open(ruta, encoding='utf-8'))} if os.path.exists(ruta) and a.solo else {}
    os.makedirs(os.path.join(datos.RAIZ, 'mapas'), exist_ok=True)
    for z, fl in pisos:
        m = crear(z, fl, a.semilla); todos[(z, fl)] = m
        imagen(m).save(os.path.join(datos.RAIZ, 'mapas', f'mazmorra{z}_piso{fl}.png'))
        print(f"Mazmorra {z}, piso {fl}: {m['nombre']} (camino de {m['camino']} pasos, {sum(r.count('^') for r in m['filas'])} pinchos, "
              f"{sum(r.count('C') for r in m['filas'])} cofres, {'con' if any('X' in r for r in m['filas']) else 'sin'} sala secreta)")
    json.dump(sorted(todos.values(), key=lambda m: (m['z'], m['fl'])), open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('Guardado en datos/mapas.json. Arma el juego con: python3 build.py')


if __name__ == '__main__':
    main()
