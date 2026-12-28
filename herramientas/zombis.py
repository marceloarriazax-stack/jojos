#!/usr/bin/env python3
"""Zombis y el Conde Morvane: dibuja con el generador de sprites a todos los enemigos y jefes de Destino Indomable.

Los enemigos conservan su id (y sus números de la planilla), pero cambian de nombre y de dibujo: ahora son
zombis variados por zona, al servicio del Conde Morvane, un vampiro. Los jefes de caverna son sus lugartenientes.

  python3 herramientas/zombis.py          dibuja todo en sprites/zombis/ y escribe sprites/zombis.json (lo usa build.py)
  python3 herramientas/zombis.py perro    dibuja solo uno (para mirarlo en sprites/zombis/perro_vista.png)
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sprites import Lienzo, Material, ANIMS, png_b64, blanco, RAIZ
from PIL import Image

SALIDA = os.path.join(RAIZ, 'sprites', 'zombis')

# nombres nuevos de los enemigos (el id no cambia, así sirven las partidas y la planilla)
NOMBRES = {
    'babosa': 'Zombi reptante', 'liebre': 'Zombi corredor', 'lobo': 'Perro zombi', 'hongo': 'Zombi musgoso',
    'esqueleto': 'Zombi lanzahuesos', 'armadura': 'Zombi acorazado', 'murcielago': 'Murciélago de sangre',
    'golem': 'Zombi coloso', 'salamandra': 'Zombi de ceniza', 'espectro': 'Ánima helada', 'yeti': 'Zombi de las nieves',
    'escarabajo': 'Zombi geoda', 'polilla': 'Cuervo podrido', 'topo': 'Zombi minero',
}
NOMBRES_VIEJOS = {
    'babosa': 'Babosa', 'liebre': 'Liebrecuerno', 'lobo': 'Lobo sombrío', 'hongo': 'Hongo saltarín', 'esqueleto': 'Esqueleto',
    'armadura': 'Armadura errante', 'murcielago': 'Murciélago', 'golem': 'Gólem de roca', 'salamandra': 'Salamandra',
    'espectro': 'Espectro helado', 'yeti': 'Yeti', 'escarabajo': 'Escarabajo geoda', 'polilla': 'Polilla cenicienta', 'topo': 'Topo zapador',
}
JEFES = {'b1': 'Glotón, el Hinchado', 'b2': 'La Viuda de las Raíces', 'b3': 'Sir Osario, el Caballero sin Paz',
         'b4': 'Verdugo de Magma', 'b5': 'Nivaria, la Dragona sin Muerte', 'b6': 'Conde Morvane, Señor de la Noche Roja'}
JEFES_VIEJOS = {'b1': 'Rey Gelatino', 'b2': 'Raízmadre', 'b3': 'Coloso de Caelmor', 'b4': 'Sierpe de Magma',
                'b5': 'Nivaria, la Dragona Blanca', 'b6': 'Umbra, el Eco sin Alba'}
DISPAROS = {'hongo': '#a8e05a', 'esqueleto': '#efe6cc', 'salamandra': '#ff7a2a', 'espectro': '#bfefff', 'polilla': '#8ad04a'}


def M(c, **k): return Material(c, **k)


# ---------------- zombi humanoide con parámetros ----------------
def zombi(c, anim, f, P):
    """Zombi de pie, mirando a la derecha, con los brazos estirados. P cambia tamaño, colores y lo que lleva puesto."""
    s = P.get('s', 1.0); W, H = c.w, c.h
    piel = M(P.get('piel', '#8fae7a'), textura=.25); piel2 = M(P.get('piel2', '#6f8e60'), textura=.25)
    ropa = M(P.get('ropa', '#5a6a8a'), textura=.3); pant = M(P.get('pant', '#4a3e36'), textura=.25)
    pelo = M(P.get('pelo', '#3a3028'), textura=.3); bota = M('#2e2622')
    gordo = P.get('gordo', 0); alto = P.get('alto', 0); enc = P.get('encorvado', 1)
    bob = [0, 0, 1, 1][f] if anim == 'quieto' else [0, 1, 0, 1][f] if anim == 'caminar' else 0
    lean = adel = brazo = 0
    if anim == 'ataque': lean, adel, brazo = [(-1, -1, -2), (-2, -1, -4), (2, 3, 2), (1, 1, 0)][f]
    if anim == 'golpe': lean, adel = [(-3, -2), (-2, -1)][f]
    X = W / 2 - 1 * s + adel * s; pie = H - 4 * s
    paso = [0, 2, 0, -2][f] if anim == 'caminar' else 0
    cad = pie - (8 + alto) * s           # cadera
    hom = cad - (8 + alto * .5) * s      # hombros
    tx = X + (enc + lean) * s * .7       # el torso se inclina hacia adelante
    # piernas: la de atrás más oscura; una arrastra el pie
    c.linea(X - 1 * s, cad, X - 2 * s - paso * s * .5, pie, M(_osc2(P.get('pant', '#4a3e36'))), z=-4, grosor=max(2, int(2 * s)), luz=-.2)
    c.linea(X + 1 * s, cad, X + 2 * s + paso * s * .5, pie, pant, z=4, grosor=max(2, int(2 * s)), luz=.1)
    c.elipse(X - 2 * s - paso * s * .5, pie, 1.6 * s, 1.1 * s, bota, z=-3)
    c.elipse(X + 2.5 * s + paso * s * .5, pie, 1.8 * s, 1.1 * s, bota, z=5)
    if P.get('pie_desnudo'): c.elipse(X + 2.5 * s + paso * s * .5, pie, 1.6 * s, 1 * s, piel2, z=6)
    # brazo de atrás (estirado hacia adelante, más alto)
    by = hom + (1 + brazo * .5) * s
    c.linea(tx - 1 * s, hom + 1 * s, tx + (6 + adel) * s, by - 1 * s, piel2, z=-6, grosor=max(2, int(1.6 * s)), luz=-.25)
    c.elipse(tx + (7 + adel) * s, by - 1 * s, 1.3 * s, 1.2 * s, piel2, z=-5)
    # torso: camisa rota (con piel que asoma)
    rx = (4 + gordo) * s; ry = (cad - hom) / 2 + 1 * s
    c.elipse(tx, (hom + cad) / 2, rx, ry, ropa, z=0)
    if gordo: c.elipse(tx + 1.5 * s, (hom + cad) / 2 + 2 * s, rx * .8, ry * .8, piel, z=2)
    for (dx, dy) in P.get('rotos', [(1, 1), (-2, 3)]):
        c.elipse(tx + dx * s, (hom + cad) / 2 + dy * s, 1.1 * s, .9 * s, piel, z=3)
    c.linea(tx - rx + 1, cad, tx + rx - 1, cad, M(_osc2(P.get('ropa', '#5a6a8a'))), z=4, luz=-.4)  # borde deshilachado
    for i in range(int(3 * s)):
        c.pixel(tx - rx + 2 + i * 3, cad + 1, _hex(_osc2(P.get('ropa', '#5a6a8a'))), 6)
    # cabeza ladeada
    hx = tx + (2 + lean * .5) * s; hy = hom - 3.5 * s
    c.elipse(hx, hy, 3.2 * s * P.get('cabeza', 1), 3.4 * s * P.get('cabeza', 1), piel, z=8)
    if P.get('pelo_tipo', 'ralo') == 'ralo':
        for i in range(int(4 * s)): c.pixel(hx - 2 * s + i, hy - 3.3 * s - (i % 2), _hex(P.get('pelo', '#3a3028')), 20)
    elif P.get('pelo_tipo') == 'largo':
        c.elipse(hx - 1.5 * s, hy - 1 * s, 3 * s, 3.6 * s, pelo, z=7)
        c.linea(hx - 3 * s, hy, hx - 3.5 * s, hy + 6 * s, pelo, z=6, grosor=max(1, int(2 * s)))
    # ojos: uno grande y blanco, otro hundido y rojo; boca abierta con dientes
    e = P.get('ojo', '#f0f0d0')
    c.pixel(hx + 1.5 * s, hy - .5 * s, e, 30); c.pixel(hx + 1.5 * s, hy - .5 * s + 1, '#20181a', 30)
    c.pixel(hx - .5 * s, hy - .5 * s, '#c0302a', 30)
    if s >= 1.6: c.pixel(hx + 1.5 * s + 1, hy - .5 * s, e, 30); c.pixel(hx - .5 * s - 1, hy - .5 * s, '#ff4a3a', 30)
    boca = 2 if anim == 'ataque' and f in (1, 2) else 1
    for i in range(boca + int(s)):
        c.pixel(hx + .5 * s + i, hy + 1.8 * s, '#2a1016', 31)
    c.pixel(hx + .5 * s, hy + 1.8 * s - 1, '#e8e0c8', 32); c.pixel(hx + 2 * s, hy + 1.8 * s - 1, '#e8e0c8', 32)
    c.pixel(hx - 1 * s, hy + 1 * s, '#7a2a2a', 21)  # herida
    # brazo de adelante
    by2 = hom + (2 + brazo) * s
    c.linea(tx + 1 * s, hom + 1.5 * s, tx + (7 + adel) * s, by2, piel, z=12, grosor=max(2, int(1.7 * s)), luz=.1)
    c.linea(tx + 1 * s, hom + 1.5 * s, tx + 3 * s, hom + 2 * s, ropa, z=13, grosor=max(2, int(2 * s)), luz=.2)  # manga
    c.elipse(tx + (8 + adel) * s, by2, 1.4 * s, 1.3 * s, piel, z=13)
    for k in range(2 if s < 1.5 else 3):
        c.pixel(tx + (9.2 + adel) * s, by2 - .6 * s + k * s * .7, _hex(P.get('una', '#e0d8b8')), 25)
    # adornos
    for x in P.get('extras', []): EXTRAS[x](c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel)


def _osc2(h):
    h = h.lstrip('#'); r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4)); return '#%02x%02x%02x' % (int(r * .62), int(g * .62), int(b * .66))


def _hex(c): return c if isinstance(c, str) else '#%02x%02x%02x' % c


# ---------------- adornos de cada zombi ----------------
def ex_casco_minero(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    c.elipse(hx - .5 * s, hy - 2 * s, 3.6 * s, 2.2 * s, M('#d8a23a', brillo=True), z=22, corte=lambda x, y: y <= hy - 1.4 * s)
    c.linea(hx - 4 * s, hy - 1.3 * s, hx + 3 * s, hy - 1.3 * s, M('#8a5a1a'), z=23, luz=-.2)
    c.elipse(hx + 2.2 * s, hy - 2.8 * s, 1.1 * s, 1.1 * s, M('#fff6c0', brillo=True), z=24)
    c.linea(X - 5 * s, hom - 1 * s, X - 1 * s, cad - 2 * s, M('#7a5a3a'), z=-8)  # pico a la espalda
    c.linea(X - 7 * s, hom - .5 * s, X - 3 * s, hom - 2.5 * s, M('#9aa0b0', brillo=True), z=-8)


def ex_armadura(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    acero = M('#8a92a2', brillo=True, textura=.15); osc = M('#4a505e')
    c.elipse(tx, (hom + cad) / 2 - .5 * s, 4.6 * s, 4.6 * s, acero, z=5, corte=lambda x, y: y < cad - 1)
    c.linea(tx - 4 * s, (hom + cad) / 2, tx + 4 * s, (hom + cad) / 2, osc, z=6, luz=-.3)
    c.elipse(hx - .5 * s, hy - 1 * s, 3.6 * s, 3 * s, acero, z=22, corte=lambda x, y: y <= hy + .2 * s)
    c.linea(hx - 1 * s, hy - .2 * s, hx + 3.5 * s, hy - .2 * s, osc, z=23, luz=-.4)  # visera
    c.elipse(X - 3.5 * s, hom + .5 * s, 2 * s, 1.6 * s, acero, z=-2)  # hombrera de atrás
    c.linea(hx - 1 * s, hy - 4 * s, hx - 4 * s, hy - 5.5 * s, M('#a02a2a'), z=21, grosor=max(1, int(s)))  # penacho roto


def ex_musgo(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    musgo = M('#5a9a3a', textura=.4); seta = M('#c84a4a', brillo=True)
    c.elipse(tx - 2 * s, hom + 2 * s, 2.5 * s, 2 * s, musgo, z=15)
    c.elipse(hx - 1 * s, hy - 3 * s, 2.5 * s, 1.4 * s, musgo, z=24)
    for (dx, dy, r) in ((-2, -4.5, 1.8), (1.5, -4, 1.3)):
        c.elipse(hx + dx * s, hy + dy * s, r * s, r * s * .7, seta, z=26, corte=lambda x, y, yy=hy + dy * s: y <= yy)
        c.pixel(hx + dx * s, hy + dy * s - r * s * .3, '#fff0e0', 30)
    c.elipse(tx + 2 * s, cad - 2 * s, 1.2 * s, .8 * s, seta, z=16)
    if anim == 'ataque' and f in (1, 2):
        for dx, dy in ((10, -6), (12, -4), (11, -8), (14, -5)): c.pixel(tx + dx * s, hom + dy * s + 6 * s, '#d8f08a', 40)


def ex_huesos(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    hueso = M('#efe6cc', brillo=True)
    for i in range(3): c.linea(tx - 2 * s, hom + (2 + i * 1.6) * s, tx + 2 * s, hom + (2 + i * 1.6) * s, hueso, z=14, luz=.3)  # costillas al aire
    if anim == 'ataque':
        bx = tx + (9 + adel) * s; by = hom - [2, 4, 0, 1][f] * s
        c.linea(bx - 2 * s, by, bx + 2 * s, by - 2 * s, hueso, z=30, grosor=max(1, int(s)))
    c.linea(hx - 1 * s, hy + 2.5 * s, hx + 2 * s, hy + 2.5 * s, hueso, z=33)  # mandíbula descarnada


def ex_cristales(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    cris = M('#5fe0ff', brillo=True, plano=True); cris2 = M('#ff7ad8', brillo=True, plano=True)
    def cr(cx, cy, h, w, m, z):
        c.poligono([(cx - w, cy + 1), (cx, cy - h), (cx, cy + 1)], m, z=z, luz=.75)
        c.poligono([(cx, cy - h), (cx + w, cy + 1), (cx, cy + 1)], m, z=z + .3, luz=-.25)
    cr(tx - 3 * s, hom + 1 * s, 5 * s, 1.6 * s, cris, 16); cr(tx - 1 * s, hom - .5 * s, 7 * s, 2 * s, cris2, 17); cr(hx - 1.5 * s, hy - 2 * s, 4 * s, 1.4 * s, cris, 27)


def ex_ceniza(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    for (dx, dy) in ((-1, 1), (1, 3), (0, -1)):
        c.linea(tx + dx * s, hom + (3 + dy) * s, tx + (dx + 2) * s, hom + (5 + dy) * s, M('#ff7a2a', brillo=True), z=15, luz=.6)
    c.pixel(hx + 1.5 * s, hy - .5 * s, '#ffcf4a', 35)
    fl = f % 2
    for i in range(3): c.pixel(hx - 1 * s + i * s, hy - 4 * s - fl - (i % 2), '#ff9a3a', 35)
    if anim == 'ataque' and f in (1, 2): c.elipse(tx + 11 * s, hom + 2 * s, 1.5 * s, 1.5 * s, M('#ff7a2a', brillo=True), z=40)


def ex_nieve(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    nieve = M('#eef6ff', brillo=True); hielo = M('#9fe6ff', brillo=True, plano=True)
    c.elipse(tx - 1 * s, hom, 4 * s, 1.6 * s, nieve, z=17)
    c.elipse(hx - .5 * s, hy - 3 * s, 3 * s, 1.2 * s, nieve, z=26)
    for k in range(3): c.linea(hx - 2 * s + k * 1.6 * s, hy + 3 * s, hx - 2 * s + k * 1.6 * s, hy + (4.5 + k % 2) * s, hielo, z=34)  # carámbanos en la barba
    c.elipse(tx - 2 * s, cad - 1 * s, 1.4 * s, 1 * s, nieve, z=16)


def ex_pelaje(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    c.elipse(tx - 1 * s, hom - .5 * s, 5 * s, 2 * s, M('#5a4a3a', textura=.4), z=16)  # capa de piel vieja


def ex_corredor(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    if anim == 'caminar':
        for i in range(3): c.pixel(X - (6 + i * 2) * s, hom + (3 + i * 2) * s, '#c8d0b8', 40)  # polvo al correr


EXTRAS = {'casco_minero': ex_casco_minero, 'armadura': ex_armadura, 'musgo': ex_musgo, 'huesos': ex_huesos, 'cristales': ex_cristales,
          'ceniza': ex_ceniza, 'nieve': ex_nieve, 'pelaje': ex_pelaje, 'corredor': ex_corredor}


# ---------------- formas que no son humanoides ----------------
def reptante(c, anim, f):
    """Zombi reptante: solo el torso, se arrastra con los brazos por el pasto."""
    piel = M('#8fae7a', textura=.25); piel2 = M('#6f8e60', textura=.25); ropa = M('#8a6a4a', textura=.3)
    tir = [0, 1, 2, 1][f] if anim in ('caminar', 'quieto') else 0
    lev = [1, 3, 0, 0][f] if anim == 'ataque' else 0; X = 13 + ([-1, 0][f] if anim == 'golpe' else 0) + (2 if anim == 'ataque' and f == 2 else 0); Y = 25
    c.elipse(X - 2, Y - 1 - lev * .5, 7, 3.5, ropa, z=2)
    c.linea(X - 9, Y, X - 13, Y + 1, M('#4a3e36'), z=1, grosor=2)  # un muñón de pierna
    c.elipse(X - 4, Y - 3, 1.5, 1.2, piel, z=4); c.pixel(X - 1, Y - 2, '#7a2a2a', 10)
    hx, hy = X + 6, Y - 4 - lev
    c.elipse(hx, hy, 3.2, 3.2, piel, z=8)
    c.pixel(hx + 1, hy - 1, '#f0f0d0', 30); c.pixel(hx - 1, hy - 1, '#c0302a', 30); c.pixel(hx + 1, hy + 1, '#2a1016', 31); c.pixel(hx + 2, hy + 1, '#2a1016', 31)
    for i in range(3): c.pixel(hx - 2 + i, hy - 3 - (i % 2), '#3a3028', 20)
    # brazos que tiran del cuerpo
    c.linea(X + 2, Y - 2, X + 9 + tir, Y + 1 - lev, piel2, z=-2, grosor=2, luz=-.2); c.elipse(X + 10 + tir, Y + 1 - lev, 1.3, 1, piel2, z=-1)
    c.linea(X + 3, Y - 1, X + 11 - tir, Y + 2 - lev * 1.5, piel, z=12, grosor=2, luz=.1); c.elipse(X + 12 - tir, Y + 2 - lev * 1.5, 1.4, 1.2, piel, z=13)
    if anim == 'caminar': c.pixel(X - 9, Y + 2, '#6a8a4a', 40); c.pixel(X - 11, Y + 2, '#6a8a4a', 40)


def perro(c, anim, f):
    """Perro zombi: costillas a la vista, oreja rota y ojos rojos."""
    piel = M('#6a5a4e', textura=.35); piel2 = M('#4a3e36', textura=.3); carne = M('#a04a4a'); hueso = M('#efe6cc', brillo=True)
    bob = [0, 1, 0, 1][f] if anim == 'caminar' else [0, 0, 1, 1][f] if anim == 'quieto' else 0
    sal = [0, 2, 1, 0][f] if anim == 'ataque' else 0; ax = [-1, -2, 4, 2][f] if anim == 'ataque' else [-2, -1][f] if anim == 'golpe' else 0
    X, Y = 14 + ax, 21 + bob - sal
    pa = [0, 2, 0, -2][f] if anim == 'caminar' else 0
    for (px, m, z, k) in ((-6, piel2, -4, 1), (-4, piel, 4, -1), (5, piel2, -4, -1), (7, piel, 4, 1)):
        c.linea(X + px, Y + 1, X + px + k * pa * .6, Y + 7 + sal, m, z=z, grosor=2, luz=-.1 if z < 0 else .1)
    c.elipse(X, Y - 1, 8, 4, piel, z=0)
    for i in range(3): c.linea(X - 2 + i * 2, Y - 3, X - 2 + i * 2, Y + 1, hueso, z=6, luz=.3)  # costillas
    c.elipse(X - 1, Y + 1, 3, 1.4, carne, z=5)
    c.linea(X - 7, Y - 2, X - 11, Y - 5 + bob, piel2, z=-2)  # cola pelada
    hx, hy = X + 9, Y - 4 - (1 if anim == 'ataque' and f == 2 else 0)
    c.elipse(hx, hy, 3.5, 3, piel, z=8); c.elipse(hx + 3.5, hy + 1, 2.5, 1.6, piel, z=9)
    c.poligono([(hx - 2, hy - 2), (hx - 1, hy - 6), (hx + 1, hy - 2)], piel2, z=7, luz=0)
    c.pixel(hx + 1, hy - 1, '#ff3a2a', 30); c.pixel(hx + 2, hy - 1, '#ffb0a0', 31)
    a = 1 if anim == 'ataque' and f in (1, 2) else 0
    c.linea(hx + 2, hy + 2 + a, hx + 6, hy + 2 + a, M('#2a1016'), z=10)
    c.pixel(hx + 3, hy + 2, '#e8e0c8', 12); c.pixel(hx + 5, hy + 2, '#e8e0c8', 12)


def cuervo(c, anim, f):
    """Cuervo podrido: plumas ralas, ala con huesos y un ojo verde."""
    plum = M('#2e2a36', textura=.3); plum2 = M('#4a4256', textura=.3); hueso = M('#efe6cc', brillo=True); pico = M('#c8a06a', brillo=True)
    al = {'quieto': [0, 1, 2, 1], 'caminar': [0, 2, 3, 1], 'ataque': [3, 2, 0, 1], 'golpe': [2, 2]}[anim][f]
    X, Y = 15 + ([-1, 1][f] if anim == 'golpe' else 0), 15 + (2 if anim == 'ataque' and f == 2 else 0)
    k = [1, .6, .2, -.3][al]
    for sg, m, z in ((-1, plum2, -2), (1, plum, 6)):
        tip = (X + sg * 11, Y - 7 * k)
        c.poligono([(X + sg, Y - 1), tip, (X + sg * 9, Y + 2), (X + sg * 3, Y + 3)], m, z=z, gradiente=(X, Y, tip[0], tip[1], .3, -.2))
        c.linea(X + sg * 2, Y - 1, tip[0], tip[1], hueso, z=z + 1, luz=.3)
        for i in range(2): c.pixel(X + sg * (5 + i * 2), Y - 1 - 3 * k * (i + 1) / 2 + 2, '#9a4a5a', z + 2)
    c.elipse(X, Y + 1, 4, 3.4, plum, z=10)
    c.linea(X - 1, Y + 4, X - 3, Y + 8, plum2, z=8)  # cola
    c.elipse(X + 3, Y - 2, 2.6, 2.4, plum, z=12)
    c.poligono([(X + 5, Y - 3), (X + 9, Y - 1), (X + 5, Y - 1)], pico, z=13, luz=.4)
    c.pixel(X + 3, Y - 3, '#8aff6a', 30)
    for i in range(2): c.linea(X - 1 + i * 2, Y + 4, X - 1 + i * 2, Y + 6, hueso, z=9)
    if anim == 'ataque' and f in (1, 2): c.pixel(X + 10, Y, '#8ad04a', 40); c.pixel(X + 11, Y + 1, '#8ad04a', 40)


def murcielago(c, anim, f):
    """Murciélago de sangre: alas de membrana roja oscura y colmillos; los cría el Conde."""
    mem = M('#5a1a2a', textura=.2); cuerpo = M('#2a1a22', textura=.3); hueso = M('#8a5a6a')
    al = {'quieto': [0, 1, 2, 1], 'caminar': [0, 2, 3, 1], 'ataque': [2, 3, 0, 0], 'golpe': [2, 2]}[anim][f]
    X, Y = 16, 15 + (2 if anim == 'ataque' and f == 2 else 0) + ([0, 1][f] if anim == 'golpe' else 0)
    k = [1, .5, 0, -.6][al]
    for sg in (-1, 1):
        a = (X + sg * 13, Y - 6 * k); b = (X + sg * 9, Y + 3); cc = (X + sg * 5, Y + 2)
        c.poligono([(X + sg * 2, Y - 2), a, b, (X + sg * 7, Y + 1), cc, (X + sg * 2, Y + 3)], mem, z=2, gradiente=(X, Y, a[0], a[1], .25, -.2))
        c.linea(X + sg * 2, Y - 2, a[0], a[1], hueso, z=3, luz=.1); c.linea(a[0], a[1], b[0], b[1], hueso, z=3, luz=-.1)
    c.elipse(X, Y + 1, 3, 4, cuerpo, z=8)
    c.elipse(X, Y - 3, 2.6, 2.4, cuerpo, z=9)
    for sg in (-1, 1): c.poligono([(X + sg, Y - 5), (X + sg * 3, Y - 8), (X + sg * 2, Y - 4)], cuerpo, z=8, luz=.2)
    c.pixel(X - 1, Y - 3, '#ff2a3a', 30); c.pixel(X + 1, Y - 3, '#ff2a3a', 30)
    c.pixel(X - 1, Y - 1, '#ffffff', 30); c.pixel(X + 1, Y - 1, '#ffffff', 30)


def anima(c, anim, f):
    """Ánima helada: la mitad de arriba de un zombi congelado que flota con una cola de niebla."""
    piel = M('#b8d8e8', textura=.2); ropa = M('#5a7a9a', textura=.25); niebla = M('#dff4ff')
    fl = [0, 1, 2, 1][f]; X, Y = 15 + ([-1, -2][f] if anim == 'golpe' else 0), 14 + fl
    br = [0, -2, 2, 1][f] if anim == 'ataque' else 0
    for i in range(6):
        c.elipse(X - 1 + math.sin(f + i) * .8, Y + 6 + i * 1.6, 3.6 - i * .5, 1.2, niebla, z=-i)
    c.elipse(X, Y + 1, 4.2, 4.8, ropa, z=2)
    c.elipse(X + 1, Y + 2, 1.2, 1, piel, z=3)
    c.elipse(X + 1, Y - 6, 3.2, 3.2, piel, z=8)
    c.pixel(X + 2, Y - 7, '#2a7aff', 30); c.pixel(X, Y - 7, '#2a7aff', 30); c.pixel(X + 1, Y - 5, '#1a2a3a', 31); c.pixel(X + 2, Y - 5, '#1a2a3a', 31)
    for i in range(3): c.linea(X - 1 + i, Y - 3, X - 1 + i, Y - 1 + i % 2, M('#9fe6ff', brillo=True, plano=True), z=10)
    c.linea(X + 2, Y - 2, X + 9, Y - 3 + br, piel, z=12, grosor=2); c.elipse(X + 10, Y - 3 + br, 1.4, 1.2, piel, z=13)
    c.linea(X - 2, Y - 2, X + 6, Y - 5 + br, M('#8aa8b8'), z=-3, grosor=2)
    if anim == 'ataque' and f in (1, 2): c.elipse(X + 12, Y - 3 + br, 1.6, 1.6, M('#bfefff', brillo=True), z=40)


# ---------------- jefes (64×64) ----------------
def jefe_hinchado(c, anim, f):
    zombi(c, anim, f, dict(s=1.9, gordo=3, piel='#9ab87a', piel2='#7a9a5e', ropa='#b8a070', pant='#5a4a3a', pelo='#2a2a2a', encorvado=0, extras=['corona_rota']))


def jefe_viuda(c, anim, f):
    # árbol muerto detrás (se queda clavada en su lugar)
    tronco = M('#4a3626', textura=.35)
    c.linea(32, 62, 32, 12, tronco, z=-20, grosor=7, luz=0)
    for (x0, y0, x1, y1) in ((32, 22, 14, 6), (32, 18, 50, 4), (32, 30, 8, 20), (32, 26, 56, 18)):
        c.linea(x0, y0, x1, y1, tronco, z=-19, grosor=2, luz=-.1)
    zombi(c, anim, f, dict(s=1.8, piel='#b8b4a0', piel2='#8a8676', ropa='#3a2a3e', pant='#3a2a3e', pelo='#1a1a22', pelo_tipo='largo', encorvado=0, ojo='#9ef07a', extras=['raices', 'velo']))


def jefe_caballero(c, anim, f):
    zombi(c, anim, f, dict(s=1.9, piel='#a0a890', piel2='#7a8270', ropa='#5a5a6a', pant='#3a3a46', encorvado=0, alto=1, extras=['armadura', 'espada']))


def jefe_verdugo(c, anim, f):
    zombi(c, anim, f, dict(s=2.0, gordo=1, piel='#6a5a5a', piel2='#4a3e3e', ropa='#2a2224', pant='#2a2224', encorvado=0, ojo='#ffcf4a', extras=['capucha', 'ceniza', 'hacha']))


def jefe_vampiro(c, anim, f):
    """Conde Morvane: alto y delgado, piel gris azulada, pelo blanco hacia atrás en cresta, capa negra con forro carmesí,
    cuello alto de puntas, broche de rubí en forma de luna creciente y garras largas."""
    s = 1.0
    piel = M('#c8ccd8', textura=.08); capa = M('#1a141e', textura=.1); forro = M('#9a1a2e', textura=.1)
    traje = M('#2e2436', textura=.12); plata = M('#d8dce8', brillo=True); pelo = M('#eef0f6', textura=.15); bota = M('#18121a')
    bob = [0, 0, 1, 1][f] if anim == 'quieto' else [0, 1, 0, 1][f] if anim == 'caminar' else 0
    abre = {'quieto': 0, 'caminar': 1, 'ataque': [2, 3, 3, 1][f] if anim == 'ataque' else 0, 'golpe': 0}[anim]
    lean = [0, 0, 3, 1][f] if anim == 'ataque' else [-3, -2][f] if anim == 'golpe' else 0
    X, pie = 30 + lean, 61 + bob * 0
    hom = 24 + bob; cad = 42 + bob
    # capa abierta como alas (forro rojo)
    ab = 6 + abre * 4
    c.poligono([(X - 4, hom - 2), (X - 12 - ab, pie - 2), (X - 4, pie - 6)], capa, z=-12, gradiente=(X, hom, X - 18, pie, .1, -.4))
    c.poligono([(X - 3, hom), (X - 10 - ab * .8, pie - 4), (X - 4, pie - 8)], forro, z=-11, gradiente=(X, hom, X - 14, pie, .3, -.3))
    c.poligono([(X + 4, hom - 2), (X + 10 + ab * .6, pie - 3), (X + 4, pie - 7)], capa, z=-12, luz=-.2)
    # piernas largas
    paso = [0, 2, 0, -2][f] if anim == 'caminar' else 0
    c.linea(X - 2, cad, X - 3 - paso, pie - 1, traje, z=-2, grosor=3, luz=-.2); c.linea(X + 2, cad, X + 3 + paso, pie - 1, traje, z=3, grosor=3, luz=.1)
    c.elipse(X - 3 - paso, pie - 1, 2.6, 1.4, bota, z=-1); c.elipse(X + 4 + paso, pie - 1, 2.8, 1.4, bota, z=4)
    # torso estrecho con chaleco y cadena de plata
    c.elipse(X, (hom + cad) / 2, 6, 10, traje, z=0)
    c.poligono([(X - 2, hom + 1), (X + 2, hom + 1), (X, hom + 9)], M('#e8e4ec'), z=2, luz=.4)  # pechera blanca
    c.linea(X - 4, hom + 8, X + 4, hom + 11, plata, z=3, luz=.5)
    c.elipse(X, hom + 3, 2, 2, M('#d81a3a', brillo=True), z=4, corte=lambda x, y: x <= X + .5)  # broche: luna creciente de rubí
    c.linea(X - 6, cad - 1, X + 6, cad - 1, M('#120c14'), z=3, luz=-.3)
    # cuello alto de puntas
    c.poligono([(X - 6, hom), (X - 9, hom - 10), (X - 3, hom - 3)], capa, z=6, luz=.1)
    c.poligono([(X + 6, hom), (X + 9, hom - 10), (X + 3, hom - 3)], capa, z=6, luz=-.1)
    c.poligono([(X - 5.5, hom - 1), (X - 8, hom - 8), (X - 3.5, hom - 3)], forro, z=7, luz=.2)
    # cabeza alargada, pelo blanco peinado hacia atrás en cresta
    hx, hy = X + 1, hom - 7
    c.elipse(hx, hy, 4.2, 5.4, piel, z=8)
    c.poligono([(hx - 5, hy - 2), (hx - 1, hy - 9), (hx + 4, hy - 7), (hx + 4, hy - 4), (hx - 2, hy - 4)], pelo, z=9, gradiente=(hx, hy - 9, hx, hy - 2, .6, -.1))
    c.poligono([(hx - 5, hy - 2), (hx - 9, hy - 6), (hx - 3, hy - 6)], pelo, z=9, luz=.2)  # mechón hacia atrás
    c.poligono([(hx + 3, hy - 7), (hx + 5, hy - 11), (hx + 4, hy - 5)], pelo, z=10, luz=.5)  # pico de la cresta
    # ojos rojos brillantes, cejas filosas, colmillos
    for ox in (-1, 2): c.pixel(hx + ox, hy - 1, '#ff1a2a', 40); c.pixel(hx + ox, hy - 2, '#2a1a22', 40)
    c.pixel(hx + 3, hy - 1, '#ffb0b8', 41)
    c.linea(hx - 1, hy + 2, hx + 3, hy + 2, M('#3a1a24'), z=40)
    c.pixel(hx, hy + 3, '#ffffff', 41); c.pixel(hx + 2, hy + 3, '#ffffff', 41)
    c.pixel(hx - 2, hy + 1, '#8a8ea0', 39)  # pómulo hundido
    # brazos: uno con la capa, otro con garras al frente
    ga = [0, -4, 3, 1][f] if anim == 'ataque' else 0
    c.linea(X - 5, hom + 2, X - 10 - abre, hom + 8 - abre * 2, traje, z=-6, grosor=3, luz=-.2)
    c.linea(X + 5, hom + 2, X + 13, hom + 8 + ga, traje, z=12, grosor=3, luz=.1)
    c.elipse(X + 14, hom + 8 + ga, 1.6, 1.6, piel, z=13)
    for k in range(4): c.linea(X + 15, hom + 7 + ga + k, X + 19, hom + 5 + ga + k * 1.6, M('#3a2a3e', brillo=True), z=14, luz=.4)
    if anim == 'ataque' and f in (1, 2):  # murciélagos que salen de la capa
        for (dx, dy) in ((-16, -6), (-20, 0), (-13, -12)):
            c.pixel(X + dx, hom + dy, '#9a1a2e', 50); c.pixel(X + dx - 1, hom + dy - 1, '#1a141e', 50); c.pixel(X + dx + 1, hom + dy - 1, '#1a141e', 50)


def ex_corona_rota(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    oro = M('#d9a13a', brillo=True)
    c.poligono([(hx - 4 * s, hy - 2.6 * s), (hx - 3 * s, hy - 5 * s), (hx - 1.5 * s, hy - 3 * s), (hx, hy - 5.5 * s), (hx + 1.5 * s, hy - 3.2 * s), (hx + 3 * s, hy - 4 * s), (hx + 3.4 * s, hy - 2.4 * s)], oro, z=26, luz=.4)
    c.pixel(hx, hy - 3.5 * s, '#ff4a6a', 30)
    for (dx, dy) in ((1, 4), (-2, 6), (3, 7)): c.pixel(tx + dx * s, (hom + cad) / 2 + dy * s, '#c8e06a', 20)  # baba


def ex_raices(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    raiz = M('#5a4a30', textura=.3)
    for k in range(4): c.linea(X - 4 * s + k * 2.5 * s, pie, X - 8 * s + k * 5 * s, pie + 2, raiz, z=8 + k, grosor=2)
    c.linea(tx - 2 * s, hom + 2 * s, X - 6 * s, cad + 3 * s, raiz, z=14, grosor=2)
    for i in range(4): c.pixel(hx - 2 * s + i * 1.3 * s, hy - 4 * s, '#ff9ec7', 30)  # flores marchitas


def ex_velo(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    c.poligono([(hx - 3 * s, hy - 3 * s), (hx + 3 * s, hy - 3 * s), (hx + 1 * s, hy + 6 * s), (hx - 5 * s, hy + 7 * s)], M('#8a8a9a'), z=6, luz=.1)


def ex_espada(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    hoja = M('#c8d0dc', brillo=True); a = [0, -6, 6, 3][f] if anim == 'ataque' else 0
    bx = tx + (8 + adel) * s; by = hom + 2 * s
    c.linea(bx, by, bx + 12 * s, by - 10 * s + a * s, hoja, z=30, grosor=2, luz=.4)
    c.linea(bx - 1.5 * s, by + 1.5 * s, bx + 1.5 * s, by - 1.5 * s, M('#a07a2a', brillo=True), z=31, grosor=2)


def ex_capucha(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    cap = M('#1a1416', textura=.2)
    c.elipse(hx - .5 * s, hy - .5 * s, 3.8 * s, 4 * s, cap, z=20, corte=lambda x, y: not (x > hx - .5 * s and hy - 1.6 * s < y < hy + 2.2 * s))
    c.poligono([(hx - 3 * s, hy - 3 * s), (hx - 1 * s, hy - 8 * s), (hx + 1 * s, hy - 3 * s)], cap, z=21, luz=.1)


def ex_hacha(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    a = [-2, -6, 6, 3][f] if anim == 'ataque' else 0
    bx = tx + (8 + adel) * s; by = hom + 2 * s
    c.linea(bx, by + 6 * s, bx + 4 * s, by - 10 * s + a * s, M('#4a3626'), z=30, grosor=2)
    hx2, hy2 = bx + 4 * s, by - 10 * s + a * s
    c.poligono([(hx2 - 1, hy2 - 3 * s), (hx2 + 7 * s, hy2 - 5 * s), (hx2 + 8 * s, hy2 + 3 * s), (hx2, hy2 + 2 * s)], M('#3a3036', brillo=True), z=31, luz=.3)
    c.linea(hx2 + 7 * s, hy2 - 4 * s, hx2 + 8 * s, hy2 + 2 * s, M('#ff7a2a', brillo=True), z=32, luz=.6)


EXTRAS.update({'corona_rota': ex_corona_rota, 'raices': ex_raices, 'velo': ex_velo, 'espada': ex_espada, 'capucha': ex_capucha, 'hacha': ex_hacha})

H = lambda **P: (lambda c, anim, f: zombi(c, anim, f, P))
# ---------------- recetas: enemigos (32×32) y jefes (64×64) ----------------
RECETAS = {
    'babosa': dict(dibujo=reptante, ancla=(14, 28)),
    'liebre': dict(dibujo=H(s=.9, piel='#9ab884', ropa='#7a8aa8', pant='#5a5048', encorvado=3, extras=['corredor'], pie_desnudo=1), ancla=(15, 28)),
    'lobo': dict(dibujo=perro, ancla=(15, 28)),
    'hongo': dict(dibujo=H(s=.95, piel='#a0b47a', ropa='#6a5a3a', pant='#3e4a2a', extras=['musgo']), ancla=(15, 28)),
    'esqueleto': dict(dibujo=H(s=.95, piel='#b0b890', piel2='#8a9270', ropa='#8a7a6a', pant='#4a4040', extras=['huesos']), ancla=(15, 28)),
    'armadura': dict(dibujo=H(s=1.05, piel='#8a9a7a', ropa='#4a4a5a', pant='#3a3a46', extras=['armadura']), ancla=(15, 28)),
    'murcielago': dict(dibujo=murcielago, ancla=(16, 22)),
    'golem': dict(dibujo=H(s=1.25, gordo=2, piel='#7a8a6a', piel2='#5a6a4e', ropa='#5a4a3a', pant='#3a3028', encorvado=0, extras=['pelaje']), ancla=(15, 30)),
    'salamandra': dict(dibujo=H(s=.95, piel='#5a4a48', piel2='#3a302e', ropa='#2e2628', pant='#2e2628', ojo='#ffcf4a', extras=['ceniza']), ancla=(15, 28)),
    'espectro': dict(dibujo=anima, ancla=(15, 24)),
    'yeti': dict(dibujo=H(s=1.25, gordo=2, piel='#9ab0b8', piel2='#7a909a', ropa='#4a5a6e', pant='#3a4656', encorvado=0, extras=['pelaje', 'nieve']), ancla=(15, 30)),
    'escarabajo': dict(dibujo=H(s=1.1, gordo=1, piel='#7a7a96', piel2='#5a5a76', ropa='#3a3048', pant='#2a2436', extras=['cristales']), ancla=(15, 29)),
    'polilla': dict(dibujo=cuervo, ancla=(15, 22)),
    'topo': dict(dibujo=H(s=1.0, piel='#8a9a7a', ropa='#6a5a46', pant='#3a3428', encorvado=2, extras=['casco_minero']), ancla=(15, 28)),
    # jefes: se dibujan por tipo de jefe, así los jefes secretos con el mismo tipo usan el mismo dibujo con otro color
    'jefe:slimeking': dict(dibujo=jefe_hinchado, tam=64, ancla=(31, 60)),
    'jefe:tree': dict(dibujo=jefe_viuda, tam=64, ancla=(32, 61)),
    'jefe:colossus': dict(dibujo=jefe_caballero, tam=64, ancla=(31, 60)),
    'jefe:serpent': dict(dibujo=jefe_verdugo, tam=64, ancla=(31, 60)),
    'jefe:umbra': dict(dibujo=jefe_vampiro, tam=64, ancla=(30, 61)),
}


def hoja(rid):
    r = RECETAS[rid]; T = r.get('tam', 32); filas = []
    for anim, n in ANIMS:
        cuadros = []
        for f in range(n):
            c = Lienzo(T, T, semilla=len(rid) * 7 + f); r['dibujo'](c, anim, f); cuadros.append(c.terminar())
        filas.append(cuadros)
    cols = max(n for _, n in ANIMS)
    sh = Image.new('RGBA', (cols * T, len(ANIMS) * T), (0, 0, 0, 0))
    for i, cuadros in enumerate(filas):
        for j, im in enumerate(cuadros): sh.paste(im, (j * T, i * T))
    return sh


def main():
    ids = [x for x in sys.argv[1:] if not x.startswith('--')] or list(RECETAS)
    malos = [x for x in ids if x not in RECETAS]
    if malos: sys.exit('No conozco: ' + ', '.join(malos))
    os.makedirs(SALIDA, exist_ok=True)
    ruta = os.path.join(RAIZ, 'sprites', 'zombis.json')
    juego = json.load(open(ruta, encoding='utf-8')) if os.path.exists(ruta) else {}
    for rid in ids:
        r = RECETAS[rid]; T = r.get('tam', 32); sh = hoja(rid)
        nombre = rid.replace(':', '_')
        sh.save(os.path.join(SALIDA, nombre + '.png'))
        sh.resize((sh.width * 4, sh.height * 4), Image.NEAREST).save(os.path.join(SALIDA, nombre + '_vista.png'))
        juego[rid] = dict(src=png_b64(sh), blanco=png_b64(blanco(sh)), tam=T, ancla=list(r['ancla']), anims={a: [i, n] for i, (a, n) in enumerate(ANIMS)})
        print('Dibujé', NOMBRES.get(rid, rid))
    json.dump(juego, open(ruta, 'w', encoding='utf-8'), separators=(',', ':'))
    print('Listo: sprites/zombis.json. Arma con: python3 build.py')


if __name__ == '__main__':
    main()
