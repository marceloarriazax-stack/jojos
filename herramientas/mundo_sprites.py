#!/usr/bin/env python3
"""El mundo del Eclipse: dibuja a los enemigos y jefes con el aspecto de cada país.

Los enemigos conservan su id (y sus números de la planilla); cambian de nombre y de dibujo según la región
donde aparecen: Inglaterra, Japón, Italia, Egipto y Estados Unidos. Los jefes son los Heraldos de la Orden
del Eclipse y el jefe final es Nadir, el Sol Negro. Todo es diseño propio.

  python3 herramientas/mundo_sprites.py           dibuja todo en sprites/mundo/ y escribe sprites/mundo.json (lo usa build.py)
  python3 herramientas/mundo_sprites.py golem     dibuja solo uno (para mirarlo en sprites/mundo/golem_vista.png)
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sprites import Lienzo, Material, ANIMS, png_b64, blanco, RAIZ
from PIL import Image
import zombis as Z
from zombis import zombi, EXTRAS, cuervo

SALIDA = os.path.join(RAIZ, 'sprites', 'mundo')

# nombres del mundo del Eclipse (el id no cambia, así sirven las partidas y la planilla)
NOMBRES = {
    'babosa': 'Reptante del páramo', 'liebre': 'Deshollinador eclipsado', 'polilla': 'Cuervo de la abadía',
    'lobo': 'Komainu de piedra', 'hongo': 'Ronin eclipsado', 'esqueleto': 'Legionario de hueso', 'armadura': 'Gladiador de bronce',
    'topo': 'Excavador perdido', 'murcielago': 'Murciélago de la tumba', 'golem': 'Momia colosal', 'salamandra': 'Sacerdote momia',
    'escarabajo': 'Guardián de lapislázuli', 'espectro': 'Fantasma minero', 'yeti': 'Leñador congelado',
}
JEFES = {'b1': 'Barón Glouster, el Insaciable', 'b2': 'Yoru, la Dama del Cerezo Negro', 'b3': 'Centurión de Hierro',
         'b4': 'Embalsamador de Khemaru', 'b5': 'Alaplata, la Dragona de la Mina', 'b6': 'Nadir, el Sol Negro'}


def M(c, **k): return Material(c, **k)


# ---------------- adornos nuevos ----------------
def ex_chistera(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    neg = M('#1e1a22', textura=.1); cinta = M(P.get('cinta', '#8a1a2a'))
    top = hy - 3 * s
    c.linea(hx - 4.2 * s, top, hx + 3.6 * s, top, neg, z=24, grosor=max(1, int(s)), luz=-.1)  # ala
    c.elipse(hx - .3 * s, top - 3.2 * s, 2.6 * s, 3.4 * s, neg, z=25, corte=lambda x, y: y <= top - .2)
    c.poligono([(hx - 2.6 * s, top - .3), (hx - 2.6 * s, top - 6 * s), (hx + 2.2 * s, top - 6 * s), (hx + 2.2 * s, top - .3)], neg, z=25, luz=.15)
    c.linea(hx - 2.6 * s, top - 1.4 * s, hx + 2.2 * s, top - 1.4 * s, cinta, z=26, grosor=max(1, int(s * .8)), luz=.3)


def ex_monoculo(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    c.pixel(hx + 1.5 * s - 1, hy - .5 * s - 1, '#e8c860', 34); c.pixel(hx + 1.5 * s + 1, hy - .5 * s - 1, '#e8c860', 34)
    c.pixel(hx + 1.5 * s - 1, hy - .5 * s + 1, '#e8c860', 34); c.pixel(hx + 1.5 * s + 1, hy - .5 * s + 1, '#e8c860', 34)
    c.linea(hx + 1.5 * s + 1, hy + .5 * s, tx + 1 * s, hom + 3 * s, M('#e8c860', brillo=True), z=33)


def ex_chaleco(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    c.elipse(tx + 1 * s, (hom + cad) / 2 + 1 * s, 2.4 * s, 3.4 * s, M('#8a1a2a', textura=.2), z=4)
    for k in range(3): c.pixel(tx + 1 * s, hom + (2 + k * 2) * s, '#e8c860', 9)
    c.linea(tx - 1 * s, hom + 3 * s, tx + 3 * s, hom + 4 * s, M('#e8c860', brillo=True), z=9)  # cadena del reloj


def ex_gorra(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    gor = M(P.get('gorra_col', '#4a4a52'), textura=.2)
    c.elipse(hx - .5 * s, hy - 2.4 * s, 3.6 * s, 1.8 * s, gor, z=24, corte=lambda x, y: y <= hy - 1.6 * s)
    c.linea(hx + 1 * s, hy - 1.8 * s, hx + 4.5 * s, hy - 1.4 * s, gor, z=25, luz=-.2)


def ex_hollin(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    for (dx, dy) in ((-1, 1), (1, -1), (2, 1)): c.pixel(hx + dx * s, hy + dy * s, '#2a2428', 22)
    c.linea(X - 4 * s, hom - 2 * s, X - 1 * s, cad, M('#5a4a3a'), z=-8)  # escobillón a la espalda
    c.elipse(X - 4.5 * s, hom - 3 * s, 2 * s, 1.6 * s, M('#1e1a1e', textura=.5), z=-8)


def ex_kasa(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    paja = M('#d8b870', textura=.35)
    top = hy - 2 * s
    c.poligono([(hx - 6 * s, top + 1 * s), (hx - .3 * s, top - 4 * s), (hx + 5.4 * s, top + 1 * s)], paja, z=26, gradiente=(hx, top - 4 * s, hx, top + 1 * s, .4, -.3))
    c.linea(hx - 6 * s, top + 1 * s, hx + 5.4 * s, top + 1 * s, M('#9a7a40'), z=27, luz=-.2)


def ex_faja(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    c.linea(tx - 4 * s, cad - 1.5 * s, tx + 4 * s, cad - 1.5 * s, M(P.get('faja_col', '#c8302a')), z=7, grosor=max(1, int(s * 1.4)), luz=.2)
    c.linea(X - 1 * s, cad - 1 * s, X - 6 * s, cad + 3 * s, M('#2a2a30', brillo=True), z=-7, grosor=max(1, int(s)))  # vaina a la espalda


def ex_casco_romano(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    met = M(P.get('casco_col', '#c8a050'), brillo=True); pen = M('#c8302a', textura=.3)
    c.elipse(hx - .4 * s, hy - 1.2 * s, 3.7 * s, 3 * s, met, z=22, corte=lambda x, y: y <= hy - .1 * s)
    c.linea(hx - 3.5 * s, hy, hx - 3.5 * s, hy + 2.4 * s, met, z=23)  # carrillera
    for k in range(5):  # penacho de crin, de lado a lado
        x = hx - 3 * s + k * 1.4 * s
        c.linea(x, hy - 3.6 * s, x, hy - (5.4 + (1 if k in (1, 2, 3) else 0)) * s, pen, z=24, grosor=max(1, int(s)))


def ex_capa_roja(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    ond = [0, 1, 0, -1][f] if anim in ('quieto', 'caminar') else 1
    c.poligono([(X - 1 * s, hom), (X - 7 * s - ond * s, pie - 1 * s), (X - 2 * s, pie - 3 * s)], M('#a8242a', textura=.2), z=-9, luz=-.1)


def ex_armadura_bronce(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    br = M('#a8702a', brillo=True, textura=.15); osc = M('#5a3410')
    c.elipse(tx, (hom + cad) / 2 - .5 * s, 4.4 * s, 4.4 * s, br, z=5, corte=lambda x, y: y < cad - 1)
    for k in range(3): c.linea(tx - 3 * s, cad - (1 + k * 1.2) * s, tx + 3.5 * s, cad - (1 + k * 1.2) * s, osc, z=6, luz=-.3)
    c.elipse(X - 3.5 * s, hom + .5 * s, 2 * s, 1.6 * s, br, z=-2)


def ex_casco_gladiador(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    br = M('#c8903a', brillo=True)
    c.elipse(hx - .4 * s, hy - .6 * s, 3.8 * s, 3.6 * s, br, z=22)
    for k in range(3): c.pixel(hx + (1 + k) * s * .9, hy - .4 * s, '#2a1a10', 30)  # rejilla
    for k in range(3): c.pixel(hx + (1 + k) * s * .9, hy + .8 * s, '#2a1a10', 30)
    c.linea(hx - 2 * s, hy - 4 * s, hx + 2 * s, hy - 4.5 * s, br, z=23, grosor=max(1, int(s)))  # cresta
    c.linea(hx - 2.5 * s, hy - 5 * s, hx + 1 * s, hy - 5.8 * s, M('#2f6a9a'), z=24, grosor=max(1, int(s)))  # pluma azul


def ex_vendas(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    v = P.get('venda_osc', '#a89870')
    for k in range(int(4 * s) + 1):
        y = hom + k * 2.2
        if y < cad: c.linea(tx - 4 * s, y, tx + 4 * s, y + 1, M(v), z=6, luz=-.2)
    for k in range(3): c.linea(hx - 3 * s, hy - 2 * s + k * 1.6 * s, hx + 3 * s, hy - 1.5 * s + k * 1.6 * s, M(v), z=21, luz=-.1)
    c.linea(tx + 2 * s, hom + 4 * s, tx + 5 * s, cad + 4 * s, M(P.get('piel', '#c8b890')), z=-1, luz=.1)  # venda suelta


def ex_nemes(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    oro = M('#e0b040', brillo=True); azul = M('#2a4aa0')
    c.elipse(hx - .6 * s, hy - 1.2 * s, 3.8 * s, 3 * s, oro, z=22, corte=lambda x, y: y <= hy - .3 * s)
    for k in range(3): c.linea(hx - 4 * s, hy - (2.6 - k * 1.2) * s, hx + 3 * s, hy - (2.6 - k * 1.2) * s, azul, z=23, luz=0)
    c.poligono([(hx - 4.2 * s, hy - .4 * s), (hx - 6 * s, hom + 4 * s), (hx - 2.4 * s, hom + 3 * s)], oro, z=21, luz=.1)  # paño hacia atrás
    c.pixel(hx + 1 * s, hy - 3.6 * s, '#5affd8', 30)


def ex_jopesh(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    """Espada curva de bronce: mango corto, hoja recta y un gancho grande al final."""
    a = [-2, -6, 6, 3][f] if anim == 'ataque' else 0
    bx = tx + (8 + adel) * s; by = hom + 2 * s; oro = M('#e0b040', brillo=True)
    c.linea(bx, by + 1 * s, bx + 1 * s, by - 2 * s, M('#4a3a6a'), z=30, grosor=2)  # mango
    x1, y1 = bx + 1 * s, by - 2 * s; x2, y2 = x1 + 2 * s, y1 - (6 - a * .4) * s
    c.linea(x1, y1, x2, y2, oro, z=31, grosor=2, luz=.4)
    for i in range(6):
        t0, t1 = math.pi + i / 6 * math.pi * .9, math.pi + (i + 1) / 6 * math.pi * .9
        cx, cy, r = x2 + 3 * s, y2, 3 * s
        c.linea(cx + math.cos(t0) * r, cy + math.sin(t0) * r, cx + math.cos(t1) * r, cy + math.sin(t1) * r, oro, z=31, grosor=2, luz=.5)


def ex_cuadros(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    for k in range(-2, 3): c.linea(tx + k * 1.8 * s, hom + 1, tx + k * 1.8 * s, cad - 1, M('#3a1a1a'), z=4, luz=-.3)
    for k in range(3): c.linea(tx - 4 * s, hom + (2 + k * 2.6) * s, tx + 4 * s, hom + (2 + k * 2.6) * s, M('#3a1a1a'), z=4, luz=-.3)


def ex_gorro_lana(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    lana = M('#e8e4d8', textura=.3)
    c.elipse(hx - .4 * s, hy - 2.2 * s, 3.4 * s, 2.4 * s, M('#a8302a', textura=.3), z=24, corte=lambda x, y: y <= hy - 1.2 * s)
    c.linea(hx - 3.8 * s, hy - 1.4 * s, hx + 3 * s, hy - 1.4 * s, lana, z=25)
    c.elipse(hx - .4 * s, hy - 4.8 * s, 1.2 * s, 1.2 * s, lana, z=26)


def ex_barba_escarcha(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    c.elipse(hx + 1 * s, hy + 2.4 * s, 2.6 * s, 2 * s, M('#c8d8e8', textura=.3), z=30)


def ex_raices_negras(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    raiz = M('#2a1e24', textura=.3)
    for k in range(4): c.linea(X - 4 * s + k * 2.5 * s, pie, X - 8 * s + k * 5 * s, pie + 2, raiz, z=8 + k, grosor=2)
    for i in range(5): c.pixel(hx - 3 * s + i * 1.4 * s, hy - 3.8 * s - (i % 2), '#ff6ab0', 30)  # horquillas de flor


def ex_obi(c, P, anim, f, s, X, tx, hx, hy, hom, cad, pie, adel):
    c.linea(tx - 4 * s, cad - 3 * s, tx + 4 * s, cad - 3 * s, M('#c8203a'), z=7, grosor=max(2, int(s * 1.6)), luz=.2)
    c.elipse(tx - 4 * s, cad - 3 * s, 1.6 * s, 1.4 * s, M('#c8203a'), z=-1)


EXTRAS.update({'chistera': ex_chistera, 'monoculo': ex_monoculo, 'chaleco': ex_chaleco, 'gorra': ex_gorra, 'hollin': ex_hollin,
               'kasa': ex_kasa, 'faja': ex_faja, 'casco_romano': ex_casco_romano, 'capa_roja': ex_capa_roja,
               'armadura_bronce': ex_armadura_bronce, 'casco_gladiador': ex_casco_gladiador, 'vendas': ex_vendas, 'nemes': ex_nemes,
               'jopesh': ex_jopesh, 'cuadros': ex_cuadros, 'gorro_lana': ex_gorro_lana, 'barba_escarcha': ex_barba_escarcha,
               'raices_negras': ex_raices_negras, 'obi': ex_obi})


# ---------------- formas que no son humanoides ----------------
def reptante(c, anim, f):
    """Reptante del páramo: un muerto con abrigo de tweed que se arrastra entre la niebla."""
    piel = M('#a8b0a4', textura=.25); piel2 = M('#868e84', textura=.25); ropa = M('#7a5a3a', textura=.35)
    tir = [0, 1, 2, 1][f] if anim in ('caminar', 'quieto') else 0
    lev = [1, 3, 0, 0][f] if anim == 'ataque' else 0; X = 13 + ([-1, 0][f] if anim == 'golpe' else 0) + (2 if anim == 'ataque' and f == 2 else 0); Y = 25
    c.elipse(X - 2, Y - 1 - lev * .5, 7, 3.5, ropa, z=2)
    for k in range(3): c.pixel(X - 6 + k * 3, Y - 2, '#5a3e26', 5)  # cuadritos del tweed
    c.linea(X - 9, Y, X - 13, Y + 1, M('#3a3a40'), z=1, grosor=2)
    hx, hy = X + 6, Y - 4 - lev
    c.elipse(hx, hy, 3.2, 3.2, piel, z=8)
    c.pixel(hx + 1, hy - 1, '#d8f0ff', 30); c.pixel(hx - 1, hy - 1, '#7ab0d8', 30); c.pixel(hx + 1, hy + 1, '#2a1016', 31); c.pixel(hx + 2, hy + 1, '#2a1016', 31)
    for i in range(3): c.pixel(hx - 1 + i, hy - 3, '#5a5a60', 20)
    c.linea(X + 2, Y - 2, X + 9 + tir, Y + 1 - lev, piel2, z=-2, grosor=2, luz=-.2); c.elipse(X + 10 + tir, Y + 1 - lev, 1.3, 1, piel2, z=-1)
    c.linea(X + 3, Y - 1, X + 11 - tir, Y + 2 - lev * 1.5, piel, z=12, grosor=2, luz=.1); c.elipse(X + 12 - tir, Y + 2 - lev * 1.5, 1.4, 1.2, piel, z=13)
    if anim == 'caminar': c.pixel(X - 9, Y + 2, '#c8d0d8', 40); c.pixel(X - 11, Y + 2, '#c8d0d8', 40)


def komainu(c, anim, f):
    """Komainu de piedra: un perro guardián de templo, de piedra gris con melena roja, que despertó con el eclipse."""
    piedra = M('#9a9aa2', textura=.35); piedra2 = M('#74747c', textura=.3); melena = M('#c8402a', textura=.3); oro = M('#e0b040', brillo=True)
    bob = [0, 1, 0, 1][f] if anim == 'caminar' else [0, 0, 1, 1][f] if anim == 'quieto' else 0
    sal = [0, 2, 1, 0][f] if anim == 'ataque' else 0; ax = [-1, -2, 4, 2][f] if anim == 'ataque' else [-2, -1][f] if anim == 'golpe' else 0
    X, Y = 14 + ax, 21 + bob - sal
    pa = [0, 2, 0, -2][f] if anim == 'caminar' else 0
    for (px, m, z, k) in ((-6, piedra2, -4, 1), (-4, piedra, 4, -1), (5, piedra2, -4, -1), (7, piedra, 4, 1)):
        c.linea(X + px, Y + 1, X + px + k * pa * .6, Y + 7 + sal, m, z=z, grosor=2, luz=-.1 if z < 0 else .1)
    c.elipse(X, Y - 1, 8, 4, piedra, z=0)
    for i in range(3): c.pixel(X - 3 + i * 3, Y - 1, '#5a5a62', 6)  # grietas
    c.elipse(X - 9, Y - 4 + bob, 2.4, 2.2, melena, z=-2)  # cola de llama
    hx, hy = X + 9, Y - 4 - (1 if anim == 'ataque' and f == 2 else 0)
    c.elipse(hx - 2, hy, 4.6, 4.4, melena, z=7)  # melena
    c.elipse(hx, hy, 3.4, 3, piedra, z=8); c.elipse(hx + 3.5, hy + 1, 2.5, 1.6, piedra, z=9)
    c.pixel(hx + 1, hy - 1, '#ffe14a', 30); c.pixel(hx + 2, hy - 1, '#fff6c0', 31)
    a = 1 if anim == 'ataque' and f in (1, 2) else 0
    c.linea(hx + 2, hy + 2 + a, hx + 6, hy + 2 + a, M('#2a1016'), z=10)
    c.pixel(hx + 3, hy + 2, '#e8e0c8', 12); c.pixel(hx + 5, hy + 2, '#e8e0c8', 12)
    c.elipse(X + 6, Y + 1, 1.4, 1.4, oro, z=11)  # cascabel


def murcielago_tumba(c, anim, f):
    """Murciélago de la tumba: alas color arena con dibujos de oro y ojos turquesa."""
    mem = M('#9a7a4a', textura=.2); cuerpo = M('#3a2a1a', textura=.3); hueso = M('#c8a060')
    al = {'quieto': [0, 1, 2, 1], 'caminar': [0, 2, 3, 1], 'ataque': [2, 3, 0, 0], 'golpe': [2, 2]}[anim][f]
    X, Y = 16, 15 + (2 if anim == 'ataque' and f == 2 else 0) + ([0, 1][f] if anim == 'golpe' else 0)
    k = [1, .5, 0, -.6][al]
    for sg in (-1, 1):
        a = (X + sg * 13, Y - 6 * k); b = (X + sg * 9, Y + 3); cc = (X + sg * 5, Y + 2)
        c.poligono([(X + sg * 2, Y - 2), a, b, (X + sg * 7, Y + 1), cc, (X + sg * 2, Y + 3)], mem, z=2, gradiente=(X, Y, a[0], a[1], .25, -.2))
        c.linea(X + sg * 2, Y - 2, a[0], a[1], hueso, z=3, luz=.1); c.linea(a[0], a[1], b[0], b[1], hueso, z=3, luz=-.1)
        c.pixel(X + sg * 6, Y - 1 - 2 * k, '#2a6ac8', 4)
    c.elipse(X, Y + 1, 3, 4, cuerpo, z=8)
    c.elipse(X, Y - 3, 2.6, 2.4, cuerpo, z=9)
    for sg in (-1, 1): c.poligono([(X + sg, Y - 5), (X + sg * 3, Y - 8), (X + sg * 2, Y - 4)], cuerpo, z=8, luz=.2)
    c.pixel(X - 1, Y - 3, '#5affd8', 30); c.pixel(X + 1, Y - 3, '#5affd8', 30)
    c.linea(X - 2, Y, X + 2, Y, M('#e0b040', brillo=True), z=10)  # collar de oro


def fantasma_minero(c, anim, f):
    """Fantasma minero: medio cuerpo de niebla helada, casco con lámpara y un pico en la mano."""
    piel = M('#c8e0ec', textura=.2); ropa = M('#4a6a8a', textura=.25); niebla = M('#dff4ff')
    fl = [0, 1, 2, 1][f]; X, Y = 15 + ([-1, -2][f] if anim == 'golpe' else 0), 14 + fl
    br = [0, -2, 2, 1][f] if anim == 'ataque' else 0
    for i in range(6): c.elipse(X - 1 + math.sin(f + i) * .8, Y + 6 + i * 1.6, 3.6 - i * .5, 1.2, niebla, z=-i)
    c.elipse(X, Y + 1, 4.2, 4.8, ropa, z=2)
    c.linea(X - 2, Y - 2, X - 2, Y + 4, M('#8a6a3a'), z=3)  # tirante
    c.elipse(X + 1, Y - 6, 3.2, 3.2, piel, z=8)
    c.elipse(X + .6, Y - 8, 3.5, 2.2, M('#d8a23a', brillo=True), z=22, corte=lambda x, y: y <= Y - 7.4)
    c.linea(X - 3, Y - 7.4, X + 4, Y - 7.4, M('#8a5a1a'), z=23, luz=-.2)
    c.elipse(X + 3, Y - 9, 1.1, 1.1, M('#fff6c0', brillo=True), z=24)
    c.pixel(X + 2, Y - 6, '#2a7aff', 30); c.pixel(X, Y - 6, '#2a7aff', 30); c.pixel(X + 1, Y - 4, '#1a2a3a', 31); c.pixel(X + 2, Y - 4, '#1a2a3a', 31)
    c.linea(X + 2, Y - 2, X + 9, Y - 3 + br, piel, z=12, grosor=2)
    c.linea(X + 9, Y - 6 + br, X + 9, Y + 2 + br, M('#7a5a3a'), z=13)
    c.linea(X + 6, Y - 6 + br, X + 12, Y - 7 + br, M('#9aa0b0', brillo=True), z=14)
    if anim == 'ataque' and f in (1, 2): c.elipse(X + 13, Y - 3 + br, 1.6, 1.6, M('#bfefff', brillo=True), z=40)


# ---------------- jefes (64×64) ----------------
def jefe_baron(c, anim, f):
    zombi(c, anim, f, dict(s=1.9, gordo=3, piel='#c8bcb0', piel2='#a09488', ropa='#2a2430', pant='#2a2430', pelo='#d8d8d8', encorvado=0,
                           ojo='#ffe14a', extras=['chaleco', 'chistera', 'monoculo']))


def jefe_dama(c, anim, f):
    tronco = M('#1e161c', textura=.35); flor = M('#ff6ab0', textura=.2); flor2 = M('#6a1a3a', textura=.2)
    c.linea(32, 62, 32, 12, tronco, z=-20, grosor=7, luz=0)
    for (x0, y0, x1, y1) in ((32, 22, 14, 6), (32, 18, 50, 4), (32, 30, 8, 20), (32, 26, 56, 18)):
        c.linea(x0, y0, x1, y1, tronco, z=-19, grosor=2, luz=-.1)
        for k in range(3): c.elipse(x1 + (k - 1) * 3, y1 + (k % 2) * 2, 2.6, 2, flor if (k + x1) % 2 else flor2, z=-18)
    zombi(c, anim, f, dict(s=1.8, piel='#ece4ec', piel2='#c8c0cc', ropa='#f2eef6', pant='#f2eef6', pelo='#101018', pelo_tipo='largo', encorvado=0,
                           ojo='#ff6ab0', extras=['raices_negras', 'obi']))


def jefe_centurion(c, anim, f):
    zombi(c, anim, f, dict(s=1.9, piel='#b8b098', piel2='#948c74', ropa='#a8302a', pant='#6a4a2a', encorvado=0, alto=1,
                           casco_col='#c8903a', extras=['capa_roja', 'armadura_bronce', 'casco_romano', 'espada']))


def jefe_embalsamador(c, anim, f):
    zombi(c, anim, f, dict(s=2.0, gordo=1, piel='#e8cfa0', piel2='#c0a478', ropa='#ecdcb4', pant='#d8c49a', venda_osc='#c0a070', encorvado=0,
                           ojo='#5affd8', extras=['vendas', 'nemes', 'jopesh']))


def jefe_solnegro(c, anim, f):
    """Nadir, el Sol Negro: alto, abrigo negro con forro de oro, máscara dorada de medio sol con rayos y ojos blancos.
    Debajo de la máscara está el rostro de Leandro Valente, el padre de Rocco."""
    piel = M('#d8c0a8', textura=.08); capa = M('#141018', textura=.1); forro = M('#d8a030', textura=.1, brillo=True)
    traje = M('#221c2a', textura=.12); oro = M('#f0c040', brillo=True); pelo = M('#2a2228', textura=.15); bota = M('#120e14')
    bob = [0, 0, 1, 1][f] if anim == 'quieto' else [0, 1, 0, 1][f] if anim == 'caminar' else 0
    abre = {'quieto': 0, 'caminar': 1, 'ataque': [2, 3, 3, 1][f] if anim == 'ataque' else 0, 'golpe': 0}[anim]
    lean = [0, 0, 3, 1][f] if anim == 'ataque' else [-3, -2][f] if anim == 'golpe' else 0
    X, pie = 30 + lean, 61
    hom = 24 + bob; cad = 42 + bob
    # un eclipse detrás de la cabeza: disco negro con anillo de fuego dorado
    hx, hy = X + 1, hom - 7
    c.elipse(hx, hy - 1, 12, 12, M('#3a2a10', brillo=True), z=-15)
    c.elipse(hx, hy - 1, 11, 11, M('#f0c040', brillo=True, plano=True), z=-14.5)
    c.elipse(hx, hy - 1, 9.5, 9.5, M('#0c0a0e', plano=True), z=-14)
    for k in range(12):
        a = k / 12 * math.tau + (f * .2 if anim == 'quieto' else 0)
        c.pixel(hx + math.cos(a) * 13, hy - 1 + math.sin(a) * 13, '#ffe27a', -13)
    ab = 6 + abre * 4
    c.poligono([(X - 4, hom - 2), (X - 12 - ab, pie - 2), (X - 4, pie - 6)], capa, z=-12, gradiente=(X, hom, X - 18, pie, .1, -.4))
    c.poligono([(X - 3, hom), (X - 10 - ab * .8, pie - 4), (X - 4, pie - 8)], forro, z=-11, gradiente=(X, hom, X - 14, pie, .3, -.3))
    c.poligono([(X + 4, hom - 2), (X + 10 + ab * .6, pie - 3), (X + 4, pie - 7)], capa, z=-12, luz=-.2)
    paso = [0, 2, 0, -2][f] if anim == 'caminar' else 0
    c.linea(X - 2, cad, X - 3 - paso, pie - 1, traje, z=-2, grosor=3, luz=-.2); c.linea(X + 2, cad, X + 3 + paso, pie - 1, traje, z=3, grosor=3, luz=.1)
    c.elipse(X - 3 - paso, pie - 1, 2.6, 1.4, bota, z=-1); c.elipse(X + 4 + paso, pie - 1, 2.8, 1.4, bota, z=4)
    c.elipse(X, (hom + cad) / 2, 6, 10, traje, z=0)
    c.linea(X, hom + 1, X, cad - 2, oro, z=2, luz=.4)  # botonadura de oro
    for k in range(3): c.pixel(X + 1, hom + 3 + k * 4, '#f0c040', 3)
    c.elipse(X, hom + 4, 2.2, 2.2, M('#0a0a0a'), z=4); c.elipse(X, hom + 4, 1.2, 1.2, M('#f0c040', brillo=True), z=4, corte=lambda x, y: (x - X) ** 2 + (y - hom - 4) ** 2 > .5)  # broche: eclipse
    c.linea(X - 6, cad - 1, X + 6, cad - 1, M('#f0c040'), z=3, luz=.3)
    c.poligono([(X - 6, hom), (X - 9, hom - 10), (X - 3, hom - 3)], capa, z=6, luz=.1)
    c.poligono([(X + 6, hom), (X + 9, hom - 10), (X + 3, hom - 3)], capa, z=6, luz=-.1)
    c.poligono([(X - 5.5, hom - 1), (X - 8, hom - 8), (X - 3.5, hom - 3)], forro, z=7, luz=.2)
    # cabeza con pelo oscuro y máscara de oro que tapa la cara
    c.elipse(hx, hy, 4.2, 5.4, piel, z=8)
    c.poligono([(hx - 5, hy - 1), (hx - 2, hy - 7), (hx + 4, hy - 6), (hx + 4, hy - 3), (hx - 2, hy - 3)], pelo, z=9, gradiente=(hx, hy - 7, hx, hy - 1, .4, -.2))
    c.elipse(hx + .5, hy + .5, 4, 4.4, oro, z=10, corte=lambda x, y: y >= hy - 2.5)
    for ox in (-1, 2): c.pixel(hx + ox, hy - .5, '#ffffff', 41); c.pixel(hx + ox, hy - 1.5, '#0a0a0a', 41)
    c.linea(hx - 2, hy + 2.5, hx + 3, hy + 2.5, M('#8a6a1a'), z=41)  # boca grabada
    c.pixel(hx - 3, hy + 3, '#d8c0a8', 42)  # un pedazo de rostro humano asoma
    ga = [0, -4, 3, 1][f] if anim == 'ataque' else 0
    c.linea(X - 5, hom + 2, X - 10 - abre, hom + 8 - abre * 2, traje, z=-6, grosor=3, luz=-.2)
    c.linea(X + 5, hom + 2, X + 13, hom + 8 + ga, traje, z=12, grosor=3, luz=.1)
    c.elipse(X + 14, hom + 8 + ga, 1.8, 1.8, M('#0a0a0a'), z=13)  # guante negro
    if anim == 'ataque' and f in (1, 2):  # un pequeño sol negro en la palma
        c.elipse(X + 18, hom + 6 + ga, 3, 3, M('#0a0a0a'), z=50)
        for k in range(6): a = k / 6 * math.tau; c.pixel(X + 18 + math.cos(a) * 4, hom + 6 + ga + math.sin(a) * 4, '#f0c040', 51)


H = lambda **P: (lambda c, anim, f: zombi(c, anim, f, P))
RECETAS = {
    # Inglaterra
    'babosa': dict(dibujo=reptante, ancla=(14, 28)),
    'liebre': dict(dibujo=H(s=.9, piel='#a8b0a0', ropa='#3a3a42', pant='#4a4440', encorvado=3, gorra_col='#4a4a52', extras=['corredor', 'hollin', 'gorra'], pie_desnudo=1), ancla=(15, 28)),
    'polilla': dict(dibujo=cuervo, ancla=(15, 22)),
    # Japón
    'lobo': dict(dibujo=komainu, ancla=(15, 28)),
    'hongo': dict(dibujo=H(s=.95, piel='#b8c0b0', ropa='#2f3f6a', pant='#24243a', pelo='#18181e', faja_col='#c8302a', extras=['faja', 'kasa']), ancla=(15, 28)),
    # Italia
    'esqueleto': dict(dibujo=H(s=.95, piel='#d8d0b8', piel2='#b0a890', ropa='#a8302a', pant='#6a4a2a', casco_col='#b8b8c0', extras=['huesos', 'casco_romano']), ancla=(15, 28)),
    'armadura': dict(dibujo=H(s=1.05, piel='#9aa48a', ropa='#6a4a2a', pant='#4a3a2a', extras=['armadura_bronce', 'casco_gladiador']), ancla=(15, 28)),
    'topo': dict(dibujo=H(s=1.0, piel='#9aa48a', ropa='#7a6a4a', pant='#3a3428', encorvado=2, extras=['casco_minero']), ancla=(15, 28)),
    # Egipto
    'murcielago': dict(dibujo=murcielago_tumba, ancla=(16, 22)),
    'golem': dict(dibujo=H(s=1.25, gordo=2, piel='#e8cfa0', piel2='#c0a478', ropa='#ecdcb4', pant='#d8c49a', venda_osc='#c0a070', encorvado=0, ojo='#5affd8', extras=['vendas']), ancla=(15, 30)),
    'salamandra': dict(dibujo=H(s=.95, piel='#d0c098', piel2='#a89870', ropa='#2a4aa0', pant='#d8c8a0', venda_osc='#9a8a62', ojo='#ffcf4a', extras=['vendas', 'nemes', 'ceniza']), ancla=(15, 28)),
    'escarabajo': dict(dibujo=H(s=1.1, gordo=1, piel='#c8b890', piel2='#a89870', ropa='#1f4aa0', pant='#d8c8a0', venda_osc='#9a8a62', extras=['vendas', 'cristales']), ancla=(15, 29)),
    # Estados Unidos
    'espectro': dict(dibujo=fantasma_minero, ancla=(15, 24)),
    'yeti': dict(dibujo=H(s=1.25, gordo=2, piel='#a8c0c8', piel2='#88a0aa', ropa='#a8302a', pant='#3a4656', encorvado=0, extras=['cuadros', 'gorro_lana', 'barba_escarcha', 'nieve']), ancla=(15, 30)),
    # Heraldos del Eclipse
    'jefe:slimeking': dict(dibujo=jefe_baron, tam=64, ancla=(31, 60)),
    'jefe:tree': dict(dibujo=jefe_dama, tam=64, ancla=(32, 61)),
    'jefe:colossus': dict(dibujo=jefe_centurion, tam=64, ancla=(31, 60)),
    'jefe:serpent': dict(dibujo=jefe_embalsamador, tam=64, ancla=(31, 60)),
    'jefe:umbra': dict(dibujo=jefe_solnegro, tam=64, ancla=(30, 61)),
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
    ruta = os.path.join(RAIZ, 'sprites', 'mundo.json')
    juego = json.load(open(ruta, encoding='utf-8')) if os.path.exists(ruta) else {}
    for rid in ids:
        r = RECETAS[rid]; T = r.get('tam', 32); sh = hoja(rid)
        nombre = rid.replace(':', '_')
        sh.save(os.path.join(SALIDA, nombre + '.png'))
        sh.resize((sh.width * 4, sh.height * 4), Image.NEAREST).save(os.path.join(SALIDA, nombre + '_vista.png'))
        juego[rid] = dict(src=png_b64(sh), blanco=png_b64(blanco(sh)), tam=T, ancla=list(r['ancla']), anims={a: [i, n] for i, (a, n) in enumerate(ANIMS)})
        print('Dibujé', rid)
    json.dump(juego, open(ruta, 'w', encoding='utf-8'), separators=(',', ':'))
    print('Listo: sprites/mundo.json. Arma con: python3 build.py')


if __name__ == '__main__':
    main()
