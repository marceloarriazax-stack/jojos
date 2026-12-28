#!/usr/bin/env python3
"""Generador de sprites en pixel art para Destino Indomable.

Dibuja por código criaturas con sombreado (luz desde arriba a la izquierda, colores que cambian de
tono en las sombras), contorno selectivo, líneas entre partes, brillos y texturas, y arma sus
animaciones cuadro por cuadro: quieto, caminar, ataque y golpe.

  python3 herramientas/sprites.py              dibuja todas las criaturas en sprites/
  python3 herramientas/sprites.py escarabajo   dibuja solo una
  python3 herramientas/sprites.py --instalar   además las agrega al juego (enemigos nuevos)

Por cada criatura deja:
  sprites/<id>.png          hoja del juego (filas = animaciones, columnas = cuadros, 32×32 cada uno)
  sprites/<id>_vista.png    la misma hoja grande, con nombres, para mirarla
Con --instalar escribe datos/enemigos_nuevos.json (estadísticas) y sprites/juego.json (las hojas
que build.py mete en index.html), y agrega las filas nuevas a la planilla si existe.

Para crear una criatura nueva, copia una de las funciones de RECETAS (abajo) y cambia formas y colores.
"""
import base64, colorsys, io, json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:  # pragma: no cover
    sys.exit('Falta la librería Pillow. Instálala con: python3 -m pip install Pillow')

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, 'sprites')
TAM = 32
ANIMS = [('quieto', 4), ('caminar', 4), ('ataque', 4), ('golpe', 2)]
LUZ = (-.55, -.65, .52)
_l = math.sqrt(sum(x * x for x in LUZ)); LUZ = tuple(x / _l for x in LUZ)
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


# ---------------- colores ----------------
def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rampa(base, n=5, sombra_tono=.06, luz_tono=-.04):
    """Rampa de n colores de oscuro a claro. Las sombras se van hacia el azul y las luces hacia el amarillo."""
    r, g, b = [x / 255 for x in hexrgb(base)]
    h, s, v = colorsys.rgb_to_hsv(r, g, b); out = []
    for i in range(n):
        t = i / (n - 1) - .5  # -0,5 oscuro ... 0,5 claro
        hh = (h + (sombra_tono if t < 0 else luz_tono) * abs(t) * 2) % 1
        ss = min(1, max(0, s * (1 + .35 * -t) if t < 0 else s * (1 - .3 * t)))
        vv = min(1, max(0, v * (1 + 1.05 * t) if t < 0 else v + (1 - v) * .5 * t * 2))
        out.append(tuple(int(round(c * 255)) for c in colorsys.hsv_to_rgb(hh, ss, vv)))
    return out


class Material:
    def __init__(self, base, brillo=False, textura=0.0, n=5, plano=False):
        self.r = rampa(base, n); self.brillo = brillo; self.textura = textura; self.plano = plano


# ---------------- lienzo con profundidad ----------------
class Lienzo:
    def __init__(self, w=TAM, h=TAM, semilla=1):
        self.w, self.h = w, h
        self.col = [[None] * w for _ in range(h)]   # (r,g,b)
        self.z = [[-1e9] * w for _ in range(h)]
        self.mat = [[None] * w for _ in range(h)]
        self.parte = [[0] * w for _ in range(h)]
        self.luzv = [[0.0] * w for _ in range(h)]
        self.n = 0; self.semilla = semilla

    def _pon(self, x, y, z, m, luz, parte):
        if 0 <= x < self.w and 0 <= y < self.h and z >= self.z[y][x]:
            self.z[y][x] = z; self.mat[y][x] = m; self.luzv[y][x] = luz; self.parte[y][x] = parte; self.col[y][x] = None

    def _ruido(self, x, y):
        h = (x * 374761393 + y * 668265263 + self.semilla * 982451653) & 0xffffffff
        h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
        return (h & 1023) / 1023

    def elipse(self, cx, cy, rx, ry, m, z=0, rot=0.0, abombado=1.0, corte=None):
        """Volumen redondeado: se sombrea como una esfera aplastada. corte(x,y) -> False recorta."""
        self.n += 1; p = self.n; ca, sa = math.cos(rot), math.sin(rot)
        R = int(max(rx, ry)) + 2
        for y in range(int(cy) - R, int(cy) + R + 1):
            for x in range(int(cx) - R, int(cx) + R + 1):
                dx, dy = x + .5 - cx, y + .5 - cy
                u = (dx * ca + dy * sa) / rx; v = (-dx * sa + dy * ca) / ry
                d = u * u + v * v
                if d > 1 or (corte and not corte(x, y)): continue
                nz = math.sqrt(max(0, 1 - d)) * abombado
                nx, ny = u * ca - v * sa, u * sa + v * ca
                L = (nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2]) / max(1e-6, math.sqrt(nx * nx + ny * ny + nz * nz))
                self._pon(x, y, z + nz * min(rx, ry) * .5, m, L, p)
        return p

    def poligono(self, pts, m, z=0, luz=.3, gradiente=None):
        """Cara plana (facetas de cristal, placas): luz fija, o gradiente=(x0,y0,x1,y1,l0,l1)."""
        self.n += 1; p = self.n
        xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
        for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
            for x in range(int(min(xs)) - 1, int(max(xs)) + 2):
                if _dentro(x + .5, y + .5, pts):
                    L = luz
                    if gradiente:
                        x0, y0, x1, y1, l0, l1 = gradiente; dx, dy = x1 - x0, y1 - y0
                        t = max(0, min(1, ((x + .5 - x0) * dx + (y + .5 - y0) * dy) / max(1e-6, dx * dx + dy * dy))); L = l0 + (l1 - l0) * t
                    self._pon(x, y, z, m, L, p)
        return p

    def linea(self, x0, y0, x1, y1, m, z=0, grosor=1, luz=.1):
        """Patas, antenas, garras: tubo con luz arriba y sombra abajo."""
        self.n += 1; p = self.n
        L = max(abs(x1 - x0), abs(y1 - y0), 1); pasos = int(L * 2) + 1
        for i in range(pasos + 1):
            t = i / pasos; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
            for oy in range(grosor):
                for ox in range(grosor):
                    px, py = int(round(x - (grosor - 1) / 2 + ox)), int(round(y - (grosor - 1) / 2 + oy))
                    self._pon(px, py, z, m, luz + (.25 if oy == 0 and grosor > 1 else -.15 if oy == grosor - 1 and grosor > 1 else 0), p)
        return p

    def pixel(self, x, y, color, z=50):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h and z >= self.z[y][x]:
            self.z[y][x] = z; self.col[y][x] = hexrgb(color) if isinstance(color, str) else color; self.mat[y][x] = None; self.parte[y][x] = -1

    def ojo(self, x, y, iris='#ffe14a', z=40, grande=False):
        """Ojo con brillo: dos tonos y un punto de luz."""
        x, y = int(round(x)), int(round(y))
        self.pixel(x, y, '#1a0f1e', z)
        if grande:
            self.pixel(x + 1, y, iris, z); self.pixel(x, y + 1, iris, z); self.pixel(x + 1, y + 1, _osc(iris), z); self.pixel(x, y, '#ffffff', z + 1)
        else:
            self.pixel(x, y, iris, z); self.pixel(x, y - 1 if False else y, iris, z)

    # ---------- acabado ----------
    def terminar(self, contorno='#140c18'):
        W, H = self.w, self.h; img = [[None] * W for _ in range(H)]
        for y in range(H):
            for x in range(W):
                if self.col[y][x] is not None:
                    img[y][x] = self.col[y][x]; continue
                m = self.mat[y][x]
                if m is None: continue
                L = self.luzv[y][x]; n = len(m.r)
                t = (L + .35) / 1.25 * (n - 1)
                if m.textura: t += (self._ruido(x, y) - .5) * m.textura * 2.2
                t += (BAYER[y % 4][x % 4] / 16 - .5) * .55  # tramado en el borde entre tonos
                i = int(max(0, min(n - 1, math.floor(t + .5))))
                if m.plano: i = int(max(0, min(n - 1, round((L + .35) / 1.25 * (n - 1)))))
                img[y][x] = m.r[i]
        # líneas entre partes: donde una parte tapa a otra más lejana, el borde de la lejana se oscurece
        lin = [[None] * W for _ in range(H)]
        for y in range(H):
            for x in range(W):
                m = self.mat[y][x]
                if m is None or img[y][x] is None: continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < W and 0 <= Y < H and self.mat[Y][X] is not None and self.parte[Y][X] != self.parte[y][x] and self.z[Y][X] > self.z[y][x] + 1.2:
                        lin[y][x] = m.r[0]; break
        for y in range(H):
            for x in range(W):
                if lin[y][x]: img[y][x] = lin[y][x]
        # brillos: el pixel más claro de cada parte brillante recibe un punto de luz
        mejor = {}
        for y in range(H):
            for x in range(W):
                m = self.mat[y][x]
                if m is not None and m.brillo and img[y][x] is not None:
                    p = self.parte[y][x]
                    if p not in mejor or self.luzv[y][x] > mejor[p][0]: mejor[p] = (self.luzv[y][x], x, y)
        for p, (L, x, y) in mejor.items():
            img[y][x] = (255, 255, 250)
        # contorno selectivo: oscuro abajo y a la derecha, un poco más suave arriba
        co = hexrgb(contorno); out = [row[:] for row in img]
        for y in range(H):
            for x in range(W):
                if img[y][x] is not None: continue
                vec = [(X, Y) for X, Y in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if 0 <= X < W and 0 <= Y < H and img[Y][X] is not None]
                if vec:
                    X, Y = vec[0]; m = self.mat[Y][X]
                    base = m.r[0] if m else img[Y][X]
                    arriba = all(Yv > y for _, Yv in vec)
                    out[y][x] = _mezcla(co, base, .45 if arriba else .25)
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load()
        for y in range(H):
            for x in range(W):
                if out[y][x] is not None: px[x, y] = out[y][x] + (255,)
        return im


def _dentro(x, y, pts):
    c = False; j = len(pts) - 1
    for i in range(len(pts)):
        xi, yi = pts[i]; xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi: c = not c
        j = i
    return c


def _osc(h):
    r, g, b = hexrgb(h); return (int(r * .6), int(g * .6), int(b * .6))


def _mezcla(a, b, t):
    return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))


# ---------------- recetas: cada criatura es una función que dibuja un cuadro ----------------
def escarabajo(c, anim, f):
    """Escarabajo geoda: caparazón violeta en cúpula con racimos de cristal, seis patas articuladas y mandíbulas."""
    cap = Material('#563682', textura=.12); borde = Material('#7458a8'); vientre = Material('#2e2238')
    pata = Material('#6a5480'); patab = Material('#3e2e52'); torax = Material('#4a3268', brillo=True); cab = Material('#3a2650', brillo=True)
    cris = Material('#5fe0ff', brillo=True, plano=True); cris2 = Material('#ff7ad8', brillo=True, plano=True); mand = Material('#d8c49a', brillo=True)
    bob = [0, 0, 1, 1][f] if anim == 'quieto' else [0, 1, 0, 1][f] if anim == 'caminar' else 0
    ax = ay = alza = 0
    if anim == 'ataque': ax, alza = [(-1, 1), (-2, 2), (3, 0), (1, 0)][f]
    if anim == 'golpe': ax, ay = [(-2, 0), (-1, 1)][f]
    X, Y = 12 + ax, 20 + bob + ay
    fase = f if anim == 'caminar' else 0
    # seis patas de dos tramos: la de adelante apunta adelante, la de atrás hacia atrás (las del otro lado, más oscuras y cortas)
    for i, (px, dr) in enumerate(((-6, -1), (-1, 0), (4, 1))):
        lev = ((i + fase) % 2) if anim == 'caminar' else 0
        for lado, m, z in ((0, patab, -6), (1, pata, 7)):
            l2 = lev if lado == 0 else (1 - lev) * (anim == 'caminar')
            o = 1 if lado == 0 else 0
            kx, ky = X + px + dr * 3 + o, Y + 1 - l2
            c.linea(X + px + o, Y + 2, kx, ky, m, z=z, luz=.25)
            fx, fy = kx + dr * 2 + (0 if dr else 1), Y + 6 - l2 - o
            c.linea(kx, ky, fx, fy, m, z=z, luz=-.05)
            c.pixel(fx + (1 if dr >= 0 else -1), fy + (0 if o else 1), '#1e1428', z + 1)
    c.elipse(X, Y + 2, 9, 2.6, vientre, z=0)
    # caparazón en cúpula con borde claro
    c.elipse(X - 1, Y - 1 - alza, 10, 8, cap, z=4, abombado=1.3, corte=lambda x, y: y <= Y + 1 - alza)
    c.linea(X - 8, Y + 1 - alza, X + 5, Y + 1 - alza, borde, z=10, luz=-.1)
    for xx in (-6, -2, 2):  # surcos del caparazón
        c.linea(X - 1 + xx, Y - 6 - alza + abs(xx) // 3, X + xx + 1, Y - alza, Material('#3a2458'), z=9, luz=-.3)
    # racimos de cristal: cara clara a la izquierda, oscura a la derecha
    def cristal(cx, cy, h, w, m, z):
        c.poligono([(cx - w, cy + 1), (cx, cy - h), (cx, cy + 1)], m, z=z, luz=.75)
        c.poligono([(cx, cy - h), (cx + w, cy + 1), (cx, cy + 1)], m, z=z + .3, luz=-.25)
    g = [0, 1, 0, -1][f % 4] if anim == 'quieto' else 0
    cristal(X - 6, Y - 6 - alza, 6, 2, cris2, 14); cristal(X - 2, Y - 8 - alza, 9 + g, 3, cris, 16); cristal(X + 2, Y - 7 - alza, 6, 2, cris, 15)
    cristal(X + 5, Y - 4 - alza, 4, 2, cris2, 13)
    # tórax y cabeza
    c.elipse(X + 8, Y - 1 - alza // 2, 3.5, 4, torax, z=6)
    hx = X + 12 + (2 if anim == 'ataque' and f == 2 else 0); hy = Y - alza // 2
    c.elipse(hx, hy, 3.5, 3, cab, z=8)
    c.pixel(hx + 1, hy - 1, '#ff6a3a', 30); c.pixel(hx + 2, hy - 1, '#ffd08a', 30); c.pixel(hx + 1, hy, '#a02a1a', 30)
    a = [0, 1, 2, 1][f] if anim == 'ataque' else 0
    c.linea(hx + 2, hy + 1, hx + 6, hy - 1 - a, mand, z=9, luz=.4); c.pixel(hx + 6, hy - a, '#8a7a5a', 10)
    c.linea(hx + 2, hy + 2, hx + 6, hy + 3 + a, mand, z=9, luz=-.1); c.pixel(hx + 6, hy + 2 + a, '#8a7a5a', 10)
    c.linea(hx, hy - 3, hx + 3, hy - 7, pata, z=8, luz=.2); c.linea(hx + 3, hy - 7, hx + 5, hy - 7, pata, z=8, luz=.2)
    c.pixel(hx + 6, hy - 7, '#ff7ad8', 9)


def polilla(c, anim, f):
    """Polilla cenicienta, vista de frente: dos pares de alas con ojos dibujados y bandas, cuerpo peludo y antenas de pluma."""
    ala = Material('#8a7a96', textura=.15); banda = Material('#4e3e5a'); borde = Material('#c8b8d0'); ocre = Material('#e0884a', brillo=True)
    ala2 = Material('#6e5e7c', textura=.15); cuerpo = Material('#5a4a52', textura=.25); pelo = Material('#e8d8b8', textura=.35); antena = Material('#4a3a42')
    aleteo = {'quieto': [0, 1, 2, 1], 'caminar': [0, 2, 3, 1], 'ataque': [3, 2, 0, 1], 'golpe': [2, 2]}[anim][f]
    X = 16 + ([-1, 1][f] if anim == 'golpe' else 0); Y = 14 + ([0, 0, -1, -1][f] if anim != 'golpe' else 1)
    k = [1.0, .78, .5, .3][aleteo]  # cuánto se ven las alas abiertas (al batir se achican hacia arriba)
    for sgn in (-1, 1):
        # ala trasera, más chica y oscura
        c.poligono([(X + sgn, Y + 1), (X + sgn * 9, Y + 2 + 3 * k), (X + sgn * 7, Y + 7 * k + 2), (X + sgn * 2, Y + 6)], ala2, z=2, gradiente=(X, Y, X + sgn * 9, Y + 6, .2, -.3))
        c.elipse(X + sgn * 6, Y + 2 + 3 * k, 1.4, 1.2, ocre, z=3)
        # ala delantera grande: triángulo redondeado con banda oscura, borde claro y ojo
        ext = 13 * (.55 + .45 * k); alto = 10 * k + 2
        pts = [(X + sgn, Y - 1), (X + sgn * ext * .55, Y - alto), (X + sgn * ext, Y - alto * .7), (X + sgn * ext * .95, Y + 1), (X + sgn * 3, Y + 3)]
        c.poligono(pts, ala, z=5, gradiente=(X, Y, X + sgn * ext, Y - alto, .35, -.15))
        c.linea(X + sgn * ext * .5, Y - alto * .9, X + sgn * ext * .95, Y - alto * .1, banda, z=6, luz=-.2)
        c.linea(X + sgn * (ext - 1), Y - alto * .65, X + sgn * (ext - 1), Y, borde, z=6, luz=.2)
        ox, oy = X + sgn * ext * .62, Y - alto * .4
        c.elipse(ox, oy, 2.2, 2.2 * max(.55, k), ocre, z=7); c.pixel(ox, oy, '#2a1020', 8); c.pixel(ox - sgn * .7, oy - 1, '#fff0d0', 9)
    # cuerpo: abdomen con anillos, tórax peludo, cabeza
    c.elipse(X, Y + 5, 2.2, 5, cuerpo, z=10)
    for i in range(3): c.linea(X - 2, Y + 4 + i * 2, X + 1, Y + 4 + i * 2, Material('#3e3038'), z=11, luz=-.3)
    c.elipse(X, Y, 3.4, 3.2, pelo, z=12)
    c.elipse(X, Y - 3.5, 2.4, 2.2, cuerpo, z=13)
    c.pixel(X - 1, Y - 4, '#ffcf4a', 30); c.pixel(X + 1, Y - 4, '#ffcf4a', 30); c.pixel(X - 1, Y - 3, '#a0601a', 30); c.pixel(X + 1, Y - 3, '#a0601a', 30)
    for sgn in (-1, 1):  # antenas de pluma
        c.linea(X + sgn, Y - 5, X + sgn * 4, Y - 10, antena, z=9, luz=.1)
        for q in range(3): c.pixel(X + sgn * (2 + q) - sgn, Y - 7 - q, '#9a8a8a', 9)
    if anim == 'ataque' and f in (1, 2):  # polvo de ceniza que brilla
        for i, (dx, dy) in enumerate(((-3, 8), (2, 9), (0, 11), (4, 12), (-4, 12))):
            c.pixel(X + dx, Y + dy, '#ffb07a' if i % 2 else '#fff0c0', 40)


def topo(c, anim, f):
    """Topo zapador: casco de minero con lámpara, garras enormes, hocico rosado y bigotes."""
    piel = Material('#4a3e46', textura=.2); vientre = Material('#6a5a62', textura=.15); garra = Material('#e8dcc0', brillo=True)
    mano = Material('#d89a9a'); casco = Material('#d8a23a', brillo=True); hierro = Material('#7a8090', brillo=True); bota = Material('#3a2a2a')
    bob = [0, 1, 0, 1][f] if anim in ('caminar', 'quieto') and (anim == 'caminar' or f % 2) else 0
    ax = 0; garraA = 0; agacha = 0
    if anim == 'ataque': ax, garraA, agacha = [(-1, -2, 1), (-2, -3, 2), (4, 3, 0), (2, 1, 0)][f]
    if anim == 'golpe': ax = [-2, -1][f]
    X, Y = 14 + ax, 20 + bob
    paso = [0, 1, 0, -1][f] if anim == 'caminar' else 0
    c.elipse(X - 3 - paso, Y + 6, 2.5, 1.8, bota, z=-2); c.elipse(X + 3 + paso, Y + 6, 2.5, 1.8, bota, z=3)
    c.elipse(X, Y, 8, 7 - agacha * .5, piel, z=0, abombado=1.1)
    c.elipse(X + 3, Y + 2, 3.5, 4, vientre, z=3)
    # brazo de atrás
    c.linea(X - 3, Y - 2, X - 7, Y + 1 - garraA, piel, z=-3, grosor=2, luz=-.3)
    for k in range(3): c.linea(X - 7, Y + 1 - garraA, X - 10, Y - 1 - garraA + k * 2, garra, z=-2, luz=-.1)
    # cabeza con casco
    hx, hy = X + 6, Y - 5 + agacha
    c.elipse(hx, hy, 5, 4.5, piel, z=6)
    c.elipse(hx + 4, hy + 1.5, 3.5, 2, piel, z=8)  # hocico largo
    c.elipse(hx + 7, hy + 1, 1.8, 1.6, Material('#f0a0b0', brillo=True), z=9)
    c.pixel(hx + 8, hy + 1, '#7a2a3a', 12)
    c.elipse(hx - 1, hy - 3, 5.5, 3, casco, z=10, corte=lambda x, y: y <= hy - 2)
    c.linea(hx - 6, hy - 2, hx + 4, hy - 2, Material('#8a5a1a'), z=11, luz=-.2)
    c.elipse(hx + 3, hy - 4, 1.6, 1.6, Material('#fff6c0', brillo=True), z=12)
    c.pixel(hx + 2, hy - 1, '#0e0810', 30); c.pixel(hx + 2, hy - 2, '#8a7a8a', 30)
    for k in (-1, 1): c.linea(hx + 5, hy + 2 + k, hx + 9, hy + 2 + k * 2, Material('#d8d0c8'), z=10, luz=.3)
    # brazo de adelante con garras grandes (lo que usa para cavar y embestir)
    c.linea(X + 2, Y - 1, X + 8, Y + 2 - garraA, piel, z=14, grosor=2, luz=.1)
    c.elipse(X + 9, Y + 2 - garraA, 3, 2.6, mano, z=15)
    for k in range(3): c.linea(X + 10, Y + 1 - garraA + k, X + 14, Y - 1 - garraA + k * 2, garra, z=16, luz=.3 - k * .2)
    if anim == 'ataque' and f == 2:  # tierra que salta
        for dx, dy in ((15, 3), (17, 1), (16, 5), (18, 4)): c.pixel(X + dx, Y + dy, '#8a6a4a', 40)
    # pico a la espalda
    c.linea(X - 6, Y - 9, X - 2, Y - 3, Material('#7a5a3a'), z=-4, luz=0)
    c.linea(X - 9, Y - 8, X - 4, Y - 11, hierro, z=-4, grosor=1, luz=.3)


RECETAS = {
    'escarabajo': dict(dibujo=escarabajo, n='Escarabajo geoda', zona='cueva', ancla=(16, 28),
        stats=dict(hp=80, atk=17, spd=26, xp=32, g=[2, 6], ai='chase', r=8, aff={'r': 2, 'h': .25},
                   dr=[['chispa', .08], ['topacio', .025], ['escarcha', .05]])),
    'polilla': dict(dibujo=polilla, n='Polilla cenicienta', zona='bosque', ancla=(16, 22),
        stats=dict(hp=26, atk=9, spd=44, xp=14, g=[1, 3], ai='flyshoot', r=6, shot={'c': '#ffb07a', 's': 75}, aff={'f': 2, 'v': 2},
                   dr=[['ascua', .07], ['pluma', .06], ['pocion', .05]])),
    'topo': dict(dibujo=topo, n='Topo zapador', zona='ruinas', ancla=(16, 28),
        stats=dict(hp=60, atk=15, spd=30, xp=24, g=[2, 5], ai='charge', r=7, aff={'h': 2, 'f': .25},
                   dr=[['afilar', .08], ['colmillo', .03], ['piedra', .06]])),
}


def hoja(rid):
    r = RECETAS[rid]; filas = []
    for anim, n in ANIMS:
        cuadros = []
        for f in range(n):
            c = Lienzo(semilla=len(rid) * 7 + f); r['dibujo'](c, anim, f); cuadros.append(c.terminar())
        filas.append(cuadros)
    cols = max(n for _, n in ANIMS)
    sh = Image.new('RGBA', (cols * TAM, len(ANIMS) * TAM), (0, 0, 0, 0))
    for i, cuadros in enumerate(filas):
        for j, im in enumerate(cuadros): sh.paste(im, (j * TAM, i * TAM))
    return sh


def blanco(sh):
    """Silueta blanca para el destello cuando le pegan."""
    w = sh.copy(); px = w.load()
    for y in range(w.height):
        for x in range(w.width):
            if px[x, y][3]: px[x, y] = (255, 255, 255, px[x, y][3])
    return w


def vista(rid, sh, esc=6):
    r = RECETAS[rid]
    try:
        f1 = ImageFont.truetype('DejaVuSans-Bold.ttf', 22); f2 = ImageFont.truetype('DejaVuSans.ttf', 16)
    except OSError:
        f1 = f2 = ImageFont.load_default()
    W = sh.width * esc + 140; H = sh.height * esc + 60
    im = Image.new('RGBA', (W, H), (34, 30, 44, 255)); d = ImageDraw.Draw(im)
    d.text((12, 12), r['n'], fill=(255, 240, 220), font=f1)
    for i, (anim, n) in enumerate(ANIMS):
        y = 50 + i * TAM * esc
        d.text((12, y + TAM * esc // 2 - 10), anim, fill=(200, 190, 210), font=f2)
        for j in range(n):
            x = 130 + j * TAM * esc
            for yy in range(0, TAM * esc, esc * 4):  # cuadriculado suave de fondo
                for xx in range(0, TAM * esc, esc * 4):
                    if (xx // (esc * 4) + yy // (esc * 4)) % 2: d.rectangle([x + xx, y + yy, x + xx + esc * 4 - 1, y + yy + esc * 4 - 1], fill=(42, 38, 54))
            cu = sh.crop((j * TAM, i * TAM, (j + 1) * TAM, (i + 1) * TAM)).resize((TAM * esc, TAM * esc), Image.NEAREST)
            im.alpha_composite(cu, (x, y))
    return im


def png_b64(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def instalar(ids):
    """Deja las criaturas listas para el juego: estadísticas, hojas y planilla."""
    import datos
    os.makedirs(os.path.join(RAIZ, 'datos'), exist_ok=True)
    ruta = os.path.join(RAIZ, 'datos', 'enemigos_nuevos.json')
    nuevos = json.load(open(ruta, encoding='utf-8')) if os.path.exists(ruta) else {}
    juego_r = os.path.join(SALIDA, 'juego.json')
    juego = json.load(open(juego_r, encoding='utf-8')) if os.path.exists(juego_r) else {}
    for rid in ids:
        r = RECETAS[rid]; st = dict(r['stats']); st['n'] = r['n']; st['zona'] = r['zona']; nuevos[rid] = st
        sh = Image.open(os.path.join(SALIDA, rid + '.png'))
        juego[rid] = dict(src=png_b64(sh), blanco=png_b64(blanco(sh)), tam=TAM, ancla=list(r['ancla']),
                          anims={a: [i, n] for i, (a, n) in enumerate(ANIMS)})
    json.dump(nuevos, open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(juego, open(juego_r, 'w', encoding='utf-8'), separators=(',', ':'))
    if os.path.exists(datos.PLANILLA):
        import planilla
        hechos = planilla.agregar_enemigos({k: nuevos[k] for k in ids})
        if hechos: print('Agregados a la planilla:', ', '.join(nuevos[k]['n'] for k in hechos))
    print('Listo para el juego. Arma con: python3 build.py')


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    ids = a or list(RECETAS)
    malos = [x for x in ids if x not in RECETAS]
    if malos: sys.exit('No conozco: ' + ', '.join(malos) + '. Hay: ' + ', '.join(RECETAS))
    os.makedirs(SALIDA, exist_ok=True)
    for rid in ids:
        sh = hoja(rid); sh.save(os.path.join(SALIDA, rid + '.png')); vista(rid, sh).save(os.path.join(SALIDA, rid + '_vista.png'))
        print('Dibujé', RECETAS[rid]['n'], '->', os.path.join('sprites', rid + '.png'))
    if '--instalar' in sys.argv: instalar(ids)


if __name__ == '__main__':
    main()
