#!/usr/bin/env python3
"""Simulador de balance de Destino Indomable.

Simula miles de peleas con las mismas fórmulas del juego (vida, daño, defensa, guardia de jefes,
espíritus, pociones) para ver si cada jefe y cada enemigo quedó muy fácil o muy difícil.

  python3 herramientas/simulador.py                 informe de jefes y enemigos
  python3 herramientas/simulador.py --peleas 4000   más peleas por prueba (más exacto, más lento)
  python3 herramientas/simulador.py --ajustar       además calcula cuánto cambiar vida y ataque
  python3 herramientas/simulador.py --aplicar       escribe esos ajustes en datos/estadisticas.xlsx
  python3 herramientas/simulador.py --informe x.md  guarda el informe en un archivo

No es el juego de verdad: es un modelo. Rocco no camina ni esquiva de verdad; eso se resume en tres
tipos de jugador (novato, promedio, experto) que aciertan más o menos golpes y reciben más o menos
daño. Los supuestos (arma, armadura, nivel del espíritu y pociones de cada etapa) están en PERFILES,
abajo, y se pueden cambiar. Sirve para comparar: si un jefe dura el triple que los demás o mata a
casi todos, hay que mirarlo.
"""
import argparse, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import datos

# ---------------- supuestos: cómo llega Rocco a cada jefe ----------------
# arma: estilo de lucha (aliento u orbita), su ataque (w.s.atq) y su forma (0 a 4), puntos de elemento sumados; armadura y anillo;
# espíritu: el más nuevo que tiene y su nivel; pociones y elixires que lleva.
PERFILES = [  # forma = escalón del estilo (0 a 3); pm = puntos de mejora del estilo puestos en ataque (+3 cada uno);
    # mlvl = nivel del espíritu más nuevo (llega a nivel 1 y sube con lo que matas); mpts = sus puntos de atributo en ataque.
    # Medido en diciembre de 2026 con la experiencia real de estilos y espíritus (ver README, Balance).
    dict(arma='aliento', forma=0, atq=20, pm=3, elem=6, armadura='tunica', anillo=None, espiritu='eco', mlvl=5, mpts=8, rivales=1, cartas=[], pociones=4, elixires=0),
    dict(arma='aliento', forma=1, atq=30, pm=8, elem=15, armadura='jubon', anillo='cobre', espiritu='vendaval', mlvl=8, mpts=14, rivales=2, cartas=['z1'], pociones=5, elixires=0),
    dict(arma='aliento', forma=2, atq=40, pm=14, elem=24, armadura='cota', anillo='cobre', espiritu='espina', mlvl=11, mpts=20, rivales=3, cartas=['z1', 'z2'], pociones=6, elixires=1),
    dict(arma='aliento', forma=2, atq=52, pm=19, elem=40, armadura='coraza', anillo='brasa', espiritu='monarca', mlvl=13, mpts=24, rivales=4, cartas=['z1', 'z2', 'z3'], pociones=6, elixires=1),
    dict(arma='aliento', forma=3, atq=64, pm=28, elem=55, armadura='vigia', anillo='brasa', espiritu='furia', mlvl=17, mpts=32, rivales=5, cartas=['z1', 'z2', 'z3', 'z4'], pociones=6, elixires=2),
    dict(arma='aliento', forma=3, atq=72, pm=31, elem=65, armadura='egida', anillo='vientos', espiritu='instante', mlvl=18, mpts=34, rivales=5, cartas=['z1', 'z2', 'z3', 'z4', 'z5', 'rivales'], pociones=8, elixires=2),  # Conde Morvane, jefe final
]
# tipos de jugador: cuánto tiempo está cerca para pegar, cuántos golpes recibe (1 = lo normal),
# si usa bien la ráfaga y si posa antes de la técnica
# "cerca" se mide contra un jugador automático que persigue al jefe sin esquivar nunca (1 = igual a él).
JUGADORES = {
    'novato': dict(cerca=.45, recibe=1.45, rafaga=.5, pose=False, reaccion=1.5, enlace=.15),
    'promedio': dict(cerca=.65, recibe=1.0, rafaga=.75, pose=False, reaccion=.6, enlace=.45),
    'experto': dict(cerca=.9, recibe=.55, rafaga=.95, pose=True, reaccion=.2, enlace=.85),
}
BOT = dict(cerca=1, recibe=1e-6, rafaga=.95, pose=False, reaccion=.05, enlace=.9)
# cadena del Aliento (src/combos.js): izquierdo, derecho, izquierdo y gancho; enlace = Ráfaga o Técnica justo tras el gancho
# cadena nueva (Marcelo la aprobó en vista previa): jab ×0,8 y 30% más rápido, directo ×1,15, codazo ×1 (aturde),
# remate: el espíritu suelta 6 puños ×0,35 durante 0,6 s y luego el gancho ×1,55
CADENA_M = [.8, 1.15, 1, 1.55]; ENLACE = dict(seg=3, mul=1.25); REMATE = dict(seg=.6, golpes=6, mult=.35)
# calibración contra el juego real (python3 herramientas/simulador.py --calibrar): cuánto le cuesta
# a ese jugador automático pegarle a cada jefe (los que saltan, vuelan o embisten se escapan más)
CALIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'calibracion.json')
try:
    import json as _json
    MOVILIDAD = _json.load(open(CALIB, encoding='utf-8'))['movilidad']
except (OSError, ValueError, KeyError):
    MOVILIDAD = {}
# golpes que recibe un jugador promedio en cada ataque del jefe, y cuánto pega cada uno (× ataque)
ATAQUES = {  # golpes esperados, daño, duración del ataque (s), espera después (s)
    'ring': (.55, .8, .5, 2.1), 'aimed': (.9, .8, 1.2, 1.8), 'charge': (.45, 1.3, 1.3, 1.7), 'charge3': (.8, 1.3, 2.4, 1.7),
    'jump': (.35, 1.2, .9, 1.9), 'summon': (.0, 0, .1, 2.2), 'spiral': (1.1, .65, 1.8, 1.6), 'wall': (.6, .75, 1.6, 1.6),
    'rain': (.5, .9, 1.1, 1.4), 'breath': (1.0, .7, 1.1, 2.0),
}
TOQUE = .07          # toques por segundo al pelear pegado al jefe (jugador promedio)
METAS_JEFE = dict(gana=(.68, .86), experto_min=.9, duracion=[(40, 70), (50, 85), (60, 95), (70, 110), (80, 130), (100, 160)])
METAS_ENEMIGO = dict(golpes=(2, 9), aguanta=(3, 14))  # golpes de arma para matarlo; golpes suyos que aguanta Rocco


# lecciones de los rivales con espíritu (src/rivales.js), en orden de zona: se suman como equipo
LECCIONES = [('spd', 6), ('regen', 1), ('def', 6), ('mdmg', 10), ('atk', 6)]
# bonos de las colecciones de cartas completas (src/epico.js)
CARTAS = dict(z1=('hp', 10), z2=('def', 4), z3=('atk', 4), z4=('mdmg', 6), z5=('hp', 15), jefes=('xp', 8), rivales=('crit', 3))
# fusión con el espíritu (src/epico.js): 7 s, +30% de daño, 25% menos daño recibido; la barra se llena golpeando y recibiendo golpes
FUSION = dict(seg=7, dano=30, recibe=.75, por_golpe=1.2, por_herida=4)


def stat_equipo(d, p, k):
    v = sum(val for st, val in LECCIONES[:p.get('rivales', 0)] if st == k)
    v += sum(CARTAS[c][1] for c in p.get('cartas', []) if CARTAS[c][0] == k)
    for g in (p['armadura'], p['anillo']):
        if g: v += d['GEAR'][g]['st'].get(k, 0)
    return v


class Rocco:
    def __init__(self, d, nivel, p):
        self.nivel = nivel; ptos = nivel - 1
        self.fil = min(5, ptos // 2); self.vit = min(5, max(0, ptos - self.fil) // 2)
        self.vida = 60 + (nivel - 1) * 12 + stat_equipo(d, p, 'hp') + self.vit * 8
        self.defensa = 1 + (nivel - 1) * .8 + stat_equipo(d, p, 'def')
        self.atk_pct = stat_equipo(d, p, 'atk') + self.fil * 4
        wt = d['WTYPES'][p['arma']]; self.wt = wt
        atq = min(d['TCAP'][p.get('forma', 1)], p['atq'] + 3 * p.get('pm', 0)); elem = min(p['elem'], MATP[min(3, p.get('forma', 1))])
        self.golpe = (2 + nivel + atq) * wt['mul'] + elem * .5 * .6 * wt['mul']
        # Aliento del Alba: con la barra a medio llenar en promedio (60%) pega más y recibe menos daño.
        # La Órbita de Acero pega a la ida y a la vuelta, pero cada lanzamiento tarda más.
        forma = p.get('forma', 1)
        if p['arma'] == 'aliento': self.golpe *= 1 + .6 * (.15 + .05 * forma); self.def_al = 1 - .6 * (.1 + .03 * forma)
        else: self.def_al = 1
        if wt.get('ball'): self.golpe *= 1.8
        self.critico = (wt.get('crit') or .08) + stat_equipo(d, p, 'crit') / 100


MATP = [15, 30, 50, 75]  # tope de puntos de material por forma del estilo (igual que en el juego)


def dmg_espiritu(d, tipo, mlvl, mpts=0):
    g = d['G']; tier = 3 if mlvl >= g.get('nivel_supremo', 35) else 2 if mlvl >= g['nivel_pleno'] else 1 if mlvl >= g['nivel_despertado'] else 0
    mul = [1, g['mult_despertado'], g['mult_pleno'], g.get('mult_supremo', 2.3)][tier]
    return (3 + mlvl * .9) * d['MT'][tipo]['dmg'] * mul * (1 + mpts * .008) * g['danio_espiritus'], tier


def mult_elem(aff, el):
    if not el: return 1
    a = aff.get(el, .5)
    return 1.6 if a >= 2 else .55 if a <= .25 else 1


def pelea_jefe(d, b, p, j, nivel, rng):
    """Una pelea contra el jefe b. Devuelve (ganó, segundos, pociones usadas, vida final %)."""
    R = Rocco(d, nivel, p); G = d['G']
    # el elemento fundido se elige según la debilidad del jefe (en el juego: elemento × debilidad × 0,6)
    el_jefe = max((b.get('aff') or {}).values() or [1]); R.golpe += min(p['elem'], MATP[min(3, p.get('forma', 1))]) * max(0, el_jefe - .5) * .6 * R.wt['mul']
    hpmax = round(b['hp'] * 1.9 * G['vida_jefes']); hp = hpmax; A = b['atk'] * 1.25 * G['ataque_jefes']
    mt = d['MT'][p['espiritu']]; md, tier = dmg_espiritu(d, p['espiritu'], p['mlvl'], p.get('mpts', 0)); md *= 1 + stat_equipo(d, p, 'mdmg') / 100; em = mult_elem(b['aff'], mt['el'])
    vida = R.vida; pots, elix = p['pociones'], p['elixires']; usadas = 0; potcd = 0; inv = 0
    t = 0; dt = .05; fase = 1; invul = 0; gmax = 80; guard = 80; broken = 0; dazed = 0; frozen = 0; gT = 0
    pt = 2.2; pat = None; pdur = 0; pi = 0; furia = False
    atk_cd = 0; combo = 0; en = 100; bar = 0; barT = 0; barN = 0; mega = False; auto = 1
    sp = 0; shield = 0; thorn = 0; thT = 0; quemar = 0; esbirros = 0.0; pb = 0
    s_cd = mt['sp']['cd'] * (1 - .05 * tier); s_k = mt['sp']['k']; reparto = {'arma': 0, 'esp': 0}
    enlT = 0; fus = 0; fusT = 0; base_atk = 1 + R.atk_pct / 100; fus_mul = (base_atk + FUSION['dano'] / 100) / base_atk

    def golpe_a_jefe(dano, gd, de='esp'):
        nonlocal hp, guard, broken, dazed, gT, pb, vida, fus
        if invul > 0 or hp <= 0: return
        gT = 2.5
        if fusT > 0: dano *= fus_mul
        else: fus = min(100, fus + FUSION['por_golpe'])
        if broken > 0: dano *= 1.5
        else:
            guard -= gd
            if guard <= 0: guard = 0; broken = 5; dazed = 2.5; pb = min(100, pb + 25); dano *= 1.5
            else: dano *= .75
        dano = max(1, round(dano * rng.uniform(.9, 1.1))); hp -= dano; reparto[de] += dano
        return dano

    def esp(mult, gd, chance):
        if rng.random() < chance:
            dd = golpe_a_jefe(md * mult * em * (1.7 if rng.random() < .08 else 1) * (ENLACE['mul'] if enlT > 0 else 1), gd)
            if dd and mt['el'] == 'l': vida_cura(dd * .05)
            if dd and mt['el'] == 'f': quemar_on(dd)

    def vida_cura(x):
        nonlocal vida
        vida = min(R.vida, vida + max(1, round(x)))

    def quemar_on(dd):
        nonlocal quemar
        quemar = max(quemar, dd * .12)

    def recibir(m, n=1):
        nonlocal vida, inv, fus
        for _ in range(n):
            dd = max(1, round(A * R.def_al * m * rng.uniform(.9, 1.1) - R.defensa * .45))
            if fusT > 0: dd = max(1, round(dd * FUSION['recibe']))
            else: fus = min(100, fus + FUSION['por_herida'])
            if shield > 0: dd = max(1, round(dd * .6))
            vida -= dd
            if vida <= 0: return

    cerca = min(.98, j['cerca'] * .98 * MOVILIDAD.get(b['id'], MOVILIDAD.get('b5', 1) if b['id'] == 'b6' else 1)); cerca_r = min(.95, cerca * 1.25)
    while t < 600:
        t += dt
        potcd -= dt; invul -= dt; shield -= dt; sp -= dt; atk_cd -= dt; auto -= dt; fusT -= dt; enlT -= dt
        if fus >= 100 and fusT <= 0 and rng.random() < dt / j['reaccion']: fus = 0; fusT = FUSION['seg']  # el jugador toca Fusión
        if broken > 0:
            broken -= dt
            if broken <= 0: broken = 0; gmax = round(80 * (1 + .3 * (fase - 1))); guard = gmax; gT = 1
        else:
            gT -= dt
            if gT <= 0: guard = min(gmax, guard + dt * (12 + 6 * fase))
        quieto = dazed > 0 or frozen > 0
        dazed -= dt; frozen -= dt
        # ---- Rocco ataca con el arma ----
        if atk_cd <= 0:
            atk_cd = R.wt['cd'] * (2.2 if R.wt.get('ball') else 1.4)  # en el juego, entre combo y combo pasa un poco más que la espera; la esfera además tiene que volver
            if rng.random() < cerca:
                if p['arma'] == 'aliento':
                    combo = combo % 4 + 1; m = CADENA_M[combo - 1]; fin = combo == 4
                    if combo == 1: atk_cd *= .7
                    if combo == 4:  # remate: primero la ráfaga corta del espíritu, después el gancho
                        for _ in range(REMATE['golpes']): esp(REMATE['mult'], 1.8, cerca_r)
                        atk_cd += REMATE['seg']
                else: combo = combo % 3 + 1; m = 1.45 if combo == 3 else 1; fin = combo == 3
                c = 1.6 if rng.random() < R.critico else 1
                golpe_a_jefe(R.golpe * m * c * (1 + R.atk_pct / 100), 12 if fin else 7, 'arma')
        # ---- espíritu: ráfaga, golpe de apoyo y técnica ----
        en = min(100, en + dt * (24 + tier * 5)) if bar <= 0 else en
        if bar <= 0 and en >= 100 - 70 * j['rafaga'] and rng.random() < dt / j['reaccion']:
            bar = 2.4; barT = 0; barN = 0; mega = False
            if rng.random() < j.get('enlace', 0): enlT = ENLACE['seg']
        if bar > 0:
            bar -= dt; barT -= dt
            if not mega: en -= dt * (42 - tier * 6)
            while barT <= 0:
                barT += mt['rate'] * (.5 if mega else 1); barN += 1
                esp(.8 * (1.6 if j['pose'] and mega else 1) if mega else .55, 1.8, cerca_r)
            if bar <= 0 or (not mega and en <= 0):
                if barN >= 4: esp((6 * (1.6 if j['pose'] else 1)) if mega else 2.6 + tier * .4, 12, cerca_r)
                bar = 0; mega = False; en = max(en, 0)
        elif auto <= 0:
            auto = mt['auto'] * (1 - .1 * tier); esp(1.1, 2.5, cerca)
        if sp <= 0 and rng.random() < dt / j['reaccion']:
            sp = s_cd; pw = 1.6 if j['pose'] else 1
            if rng.random() < j.get('enlace', 0): enlT = ENLACE['seg']
            if s_k == 'push': esp(3.2 * pw, 25 * pw, cerca_r)
            elif s_k == 'mega': bar = 1.7; mega = True; barT = 0; barN = 0
            elif s_k == 'thorns': thorn = 4.2 * (1.25 if j['pose'] else 1); thT = 0
            elif s_k == 'quake': esp(4.2 * pw, 45 * pw, min(.95, cerca + .3)); pt += 1.2; shield = (6 + tier * 2) * (1.25 if j['pose'] else 1)
            elif s_k == 'dash': esp(4 * pw, 30, .9); quemar = max(quemar, md * .5)
            elif s_k == 'freeze': frozen = min(2.5, 1.5 * pw)
        if thorn > 0:
            thorn -= dt; thT -= dt
            if thT <= 0: thT = .45; esp(1.6 * (1.6 if j['pose'] else 1), 3, min(.95, cerca + .25))
        if quemar > 0:
            if rng.random() < dt * 2: hp -= max(1, round(quemar)); reparto['esp'] += max(1, round(quemar))
            quemar = max(0, quemar - dt * quemar * .4)
        # ---- fases del jefe ----
        if hp <= 0: return True, t, usadas, vida / R.vida, reparto['esp'] / max(1, sum(reparto.values()))
        if not quieto and ((fase == 1 and hp < hpmax * .66) or (fase == 2 and hp < hpmax * .33)):  # como en el juego: aturdido no cambia de fase
            fase += 1; invul = 1.4; pat = None; pt = .6 + 1.4
            recibir(.8, poisson(rng, ATAQUES['ring'][0] * j['recibe']))
            esbirros += fase * .6
            if broken <= 0: gmax = round(80 * (1 + .3 * (fase - 1))); guard = gmax
        # ---- el jefe ataca ----
        if not quieto and invul <= 0:
            vel = 2 if hp < hpmax * .3 else 1.55 if hp < hpmax * .5 else 1.15
            if pat is None:
                pt -= dt * vel
                if pt <= 0:
                    pl = list(b['pat']) + (['wall'] if fase >= 2 else []) + (['rain', 'rain'] + ([] if b.get('fixed') else ['charge3']) if fase >= 3 else [])
                    if hp < hpmax * .5 and pi % 3 == 2: pat = 'spiral'; pi += 1
                    else: pat = pl[pi % len(pl)]; pi += 1
                    if pat == 'summon': esbirros += 3 if hp < hpmax * .5 else 2
                    pdur = ATAQUES[pat][2]
            else:
                pdur -= dt
                if pdur <= 0:
                    n, m, _, espera = ATAQUES[pat]
                    if pat in ('aimed', 'ring', 'breath') and hp < hpmax * .5: n *= 1.3
                    recibir(m, poisson(rng, n * j['recibe']))
                    pat = None; pt = espera
            if rng.random() < dt * TOQUE * j['recibe'] * (cerca / .5): recibir(1)
        if esbirros > 0:  # ayudantes: pegan un poco hasta que el espíritu los barre
            if rng.random() < dt * .12 * esbirros * j['recibe']: recibir(.45)
            esbirros = max(0, esbirros - dt * (.25 + .1 * tier))
        # ---- pociones ----
        if vida <= 0: return False, t, usadas, 0, reparto['esp'] / max(1, sum(reparto.values()))
        if vida < R.vida * .35 and potcd <= 0:
            if pots: pots -= 1; usadas += 1; potcd = 2; vida = min(R.vida, vida + 40)
            elif elix and vida < R.vida * .25: elix -= 1; usadas += 1; potcd = 2; vida = R.vida
    return False, t, usadas, max(0, vida) / R.vida, reparto['esp'] / max(1, sum(reparto.values()))


def poisson(rng, lam):
    if lam <= 0: return 0
    L = math.exp(-lam); k = 0; q = 1
    while True:
        q *= rng.random()
        if q <= L: return k
        k += 1


def resumen_jefe(d, k, jugador, n, nivel_extra=0, semilla=7):
    b = d['BOSSES'][k]; p = PERFILES[k]; rng = random.Random(semilla + k * 101)
    res = [pelea_jefe(d, b, p, (BOT if jugador == 'bot' else JUGADORES[jugador]), b['lv'] + nivel_extra, rng) for _ in range(n)]
    gan = [r for r in res if r[0]]
    return dict(gana=len(gan) / n, tiempo=sorted(r[1] for r in gan)[len(gan) // 2] if gan else 0,
                pociones=sum(r[2] for r in res) / n, vida=sum(r[3] for r in gan) / max(1, len(gan)), esp=sum(r[4] for r in res) / n)


# ---------------- enemigos comunes ----------------
def zonas_de(d):
    out = {}
    for i, zk in enumerate(['pradera', 'bosque', 'ruinas', 'cueva', 'cumbres'], 1):
        z = d['ZONES'][zk]
        for e in z['en']: out.setdefault(e, (i, zk, z['lv']))
    return out


def perfil_nivel(d, L):
    """Equipo típico de Rocco en un nivel cualquiera (entre los PERFILES de cada jefe)."""
    pts = [(1, dict(PERFILES[0], atq=6, elem=0, armadura=None, anillo=None))] + [(b['lv'], PERFILES[k]) for k, b in enumerate(d['BOSSES'][:5])]
    if L >= pts[-1][0]: return pts[-1][1]
    for (l0, p0), (l1, p1) in zip(pts, pts[1:]):
        if l0 <= L <= l1:
            f = (L - l0) / max(1, l1 - l0)
            return dict(p0, atq=round(p0['atq'] + (p1['atq'] - p0['atq']) * f), elem=round(p0['elem'] + (p1['elem'] - p0['elem']) * f))


def resumen_enemigo(d, k, etapa, lv):
    e = d['EN'][k]; G = d['G']
    nivel = max(1, lv); p = perfil_nivel(d, nivel); R = Rocco(d, nivel, p)
    vida = round(e['hp'] * 1.5 * (1 + .38 * (lv - 1)) * G['vida_enemigos'])
    atk = e['atk'] * 1.35 * (1 + .22 * (lv - 1)) * G['ataque_enemigos']
    golpe = R.golpe * (1 + R.atk_pct / 100) * (1 + R.critico * .6) * 1.15
    recibe = max(1, atk - R.defensa * .45)
    return dict(nivel=lv, vida=vida, golpes=vida / golpe, aguanta=R.vida / recibe)


# ---------------- ajustes automáticos ----------------
def ajustar_jefe(d, k, n):
    """Busca vida y ataque para que el jefe quede dentro de las metas. Devuelve (vida, ataque, notas)."""
    import copy
    dd = copy.deepcopy(d); b = dd['BOSSES'][k]; notas = []
    lo, hi = METAS_JEFE['duracion'][k]
    for _ in range(6):
        r = resumen_jefe(dd, k, 'promedio', n)
        if r['gana'] > 0 and not (lo <= r['tiempo'] <= hi):
            meta = (lo + hi) / 2; b['hp'] = max(20, b['hp'] * (meta / max(1, r['tiempo'])) ** .9)
        r = resumen_jefe(dd, k, 'promedio', n)
        g0, g1 = METAS_JEFE['gana']
        if r['gana'] < g0: b['atk'] *= .9 if r['gana'] > .3 else .8
        elif r['gana'] > g1: b['atk'] *= 1.08 if r['gana'] < .95 else 1.15
        else:
            if lo <= r['tiempo'] <= hi: break
    # el experto tiene que poder ganar casi siempre
    for _ in range(5):
        if resumen_jefe(dd, k, 'experto', n)['gana'] >= METAS_JEFE['experto_min']: break
        b['atk'] *= .95; notas.append('baja un poco el ataque para que un experto gane casi siempre')
    return round(b['hp'] / 10) * 10, round(b['atk'], 1) if b['atk'] < 10 else round(b['atk']), notas


def ajustar_enemigo(d, k, etapa, lvs):
    e = d['EN'][k]; hp, atk = e['hp'], e['atk']
    g = [resumen_enemigo(d, k, etapa, lv)['golpes'] for lv in lvs]; a = [resumen_enemigo(d, k, etapa, lv)['aguanta'] for lv in lvs]
    gm, am = sum(g) / len(g), sum(a) / len(a)
    lo, hi = METAS_ENEMIGO['golpes']
    if gm < lo: hp = hp * (lo + .5) / gm
    elif gm > hi: hp = hp * (hi - .5) / gm
    lo, hi = METAS_ENEMIGO['aguanta']
    if am < lo: atk = atk * am / (lo + 1)
    elif am > hi: atk = atk * am / (hi - 1)
    # cambios suaves: como mucho un 35 % menos o un 60 % más por vez
    hp = min(max(hp, e['hp'] * .65), e['hp'] * 1.6); atk = min(max(atk, e['atk'] * .65), e['atk'] * 1.6)
    return round(hp), round(atk) if atk >= 5 else round(atk, 1)


def extra_js(d, k):
    """Código para el jugador automático (con las colecciones de cartas de PERFILES): el estilo en su forma de PERFILES con los puntos en ataque,
    el elemento débil del jefe con los materiales de PERFILES y el espíritu con sus puntos en ataque."""
    p = PERFILES[k]; f = p.get('forma', 0); cam = ','.join(['1'] * f)
    return (f"w.id = 'aliento' + pathIdx([{cam}]); w.s.atq = Math.min(TCAP[{f}], {p['atq']} + {3 * p.get('pm', 0)}); "
            f"{{ const B = BOSSES[{k}]; let best = 'f', bv = 0; for (const e of ELS) if ((B.aff[e] ?? 1) > bv) {{ bv = B.aff[e] ?? 1; best = e; }} w.s[best] = Math.min({p['elem']}, MATP[{min(3, f)}]); w.mt = w.s[best]; }} "
            f"m.f = mfId('{p['espiritu']}', Array(gRankFor({p['mlvl']})).fill(1)); m.st = {{ vel: 0, atq: {p.get('mpts', 0)}, ran: 0, cri: 0 }}; "
            f"S.cartas = {{}}; for (const col of COLECCIONES) if ({p.get('cartas', [])!r}.includes(col.id)) cartasDe(col).forEach(c => S.cartas[c.id] = 1); P.fus = 0;")


VUELTAS = 4


def calibrar(d, seg=60):
    """Juega cada jefe en el juego de verdad con el jugador automático y ajusta MOVILIDAD."""
    import json, subprocess, copy
    raiz = datos.RAIZ; html = os.path.join(raiz, 'index.html'); js = os.path.join(raiz, 'herramientas', 'pruebas_js')
    casos = [dict(jefe=k, nivel=b['lv'], arma=PERFILES[k]['arma'], atq=PERFILES[k]['atq'], espiritu=PERFILES[k]['espiritu'], mlvl=PERFILES[k]['mlvl'], extra=extra_js(d, k)) for k, b in enumerate(d['BOSSES']) if b.get('z', 9) <= 5]
    print('Jugando a los 5 jefes en el juego real (tarda unos minutos)...')
    corridas = []
    for _ in range(VUELTAS):  # el jugador automático varía bastante de una pelea a otra: se promedian varias
        r = subprocess.run(['node', os.path.join(js, 'arnes.js'), html, os.path.join(js, 'bot_jefes.js')], capture_output=True, text=True,
                           env=dict(os.environ, CASOS=json.dumps(casos), SEG=str(seg)), timeout=3600)
        if r.returncode: sys.exit('No pude correr el juego con Node: ' + r.stderr[-500:])
        res = json.loads(r.stdout.strip().splitlines()[-1]); corridas.append(json.loads(res['resultados'][0]['detalle']))
    bot = [dict(x, dps=sum(c[i]['dps'] for c in corridas) / len(corridas)) for i, x in enumerate(corridas[0])]
    mov = {}
    for x in bot:
        b = d['BOSSES'][x['jefe']]; real = x['dps']; lo, hi = .05, 3.0
        for _ in range(9):
            m = (lo + hi) / 2; MOVILIDAD[b['id']] = m
            sim = resumen_jefe(d, x['jefe'], 'bot', 60)
            dps = b['hp'] * 1.9 * d['G']['vida_jefes'] / max(.1, sim['tiempo'])
            lo, hi = (m, hi) if dps < real else (lo, m)
        mov[b['id']] = round((lo + hi) / 2, 3)
        print(f"  {b['n']}: el jugador automático hizo {real:.0f} de daño por segundo en el juego -> movilidad {mov[b['id']]}")
    json.dump(dict(movilidad=mov, juego=bot, nota='La escribe simulador.py --calibrar. Movilidad 1 = el jefe se deja pegar como en el modelo simple.'),
              open(CALIB, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    MOVILIDAD.update(mov); return mov


def informe(d, n, ajustar):
    L = ['# Informe del simulador de balance', '', f'{n} peleas por prueba. Rocco llega a cada jefe con el nivel recomendado del jefe y el equipo de PERFILES.', '',
         '## Jefes', '', '| Jefe | Nivel | Gana novato | Gana promedio | Gana experto | Gana promedio con 2 niveles menos | Gana novato con 3 niveles más | Duración (promedio) | Pociones (promedio) | Daño hecho por el espíritu | Meta de duración |',
         '|---|---|---|---|---|---|---|---|---|---|---|']
    cambios = []
    for k, b in enumerate(d['BOSSES']):
        r = {j: resumen_jefe(d, k, j, n) for j in JUGADORES}; r2 = resumen_jefe(d, k, 'promedio', n, -2); r3 = resumen_jefe(d, k, 'novato', n, 3)
        lo, hi = METAS_JEFE['duracion'][k]
        L.append(f"| {b['n']} | {b['lv']} | {r['novato']['gana']:.0%} | {r['promedio']['gana']:.0%} | {r['experto']['gana']:.0%} | {r2['gana']:.0%} | {r3['gana']:.0%} | {r['promedio']['tiempo']:.0f} s | {r['promedio']['pociones']:.1f} | {r['promedio']['esp']:.0%} | {lo} a {hi} s |")
        if ajustar:
            hp, atk, notas = ajustar_jefe(d, k, max(300, n // 2))
            if hp != b['hp']: cambios.append(('Jefes', b['id'], 'Vida', hp, b['hp'], b['n']))
            if atk != b['atk']: cambios.append(('Jefes', b['id'], 'Ataque', atk, b['atk'], b['n']))
    g0, g1 = METAS_JEFE['gana']
    L += ['', f'Meta: el jugador promedio gana entre {g0:.0%} y {g1:.0%} de las veces, el experto al menos {METAS_JEFE["experto_min"]:.0%}.', '',
          '## Enemigos comunes', '', 'Rocco con el mismo nivel del enemigo y el equipo típico de ese nivel.', '', '| Enemigo | Zona | Niveles | Golpes de arma para matarlo | Golpes suyos que aguanta Rocco |', '|---|---|---|---|---|']
    for k, (etapa, zk, lv) in zonas_de(d).items():
        lvs = list(range(lv[0], lv[1] + 1)); rs = [resumen_enemigo(d, k, etapa, x) for x in lvs]
        g = sum(r['golpes'] for r in rs) / len(rs); a = sum(r['aguanta'] for r in rs) / len(rs)
        marca = '' if METAS_ENEMIGO['golpes'][0] <= g <= METAS_ENEMIGO['golpes'][1] and METAS_ENEMIGO['aguanta'][0] <= a <= METAS_ENEMIGO['aguanta'][1] else ' ⚠'
        L.append(f"| {d['EN'][k]['n']}{marca} | {d['ZONES'][zk]['n']} | {lv[0]} a {lv[1]} | {g:.1f} | {a:.1f} |")
        if ajustar and marca:
            hp, atk = ajustar_enemigo(d, k, etapa, lvs)
            if hp != d['EN'][k]['hp']: cambios.append(('Enemigos', k, 'Vida', hp, d['EN'][k]['hp'], d['EN'][k]['n']))
            if atk != d['EN'][k]['atk']: cambios.append(('Enemigos', k, 'Ataque', atk, d['EN'][k]['atk'], d['EN'][k]['n']))
    lo, hi = METAS_ENEMIGO['golpes']; a0, a1 = METAS_ENEMIGO['aguanta']
    L += ['', f'Meta: matarlo con {lo} a {hi} golpes de arma (sin contar al espíritu) y que Rocco aguante {a0} a {a1} golpes suyos. ⚠ = fuera de la meta.']
    if ajustar:
        L += ['', '## Ajustes recomendados', '']
        L += [f'- {nom}: {col.lower()} {antes} → {nuevo}' for hoja, k, col, nuevo, antes, nom in cambios] or ['- Ninguno: todo está dentro de las metas.']
    return '\n'.join(L), cambios


def main():
    ap = argparse.ArgumentParser(description='Simulador de balance de Destino Indomable')
    ap.add_argument('--peleas', type=int, default=1500); ap.add_argument('--ajustar', action='store_true'); ap.add_argument('--aplicar', action='store_true')
    ap.add_argument('--informe'); ap.add_argument('--sin-planilla', action='store_true'); ap.add_argument('--calibrar', action='store_true')
    a = ap.parse_args()
    d = datos.cargar(con_planilla=not a.sin_planilla)
    if a.calibrar: calibrar(d)
    txt, cambios = informe(d, a.peleas, a.ajustar or a.aplicar)
    print(txt)
    if a.informe:
        open(a.informe, 'w', encoding='utf-8').write(txt + '\n'); print('\nInforme guardado en', a.informe)
    if a.aplicar and cambios:
        import planilla
        if not os.path.exists(datos.PLANILLA): planilla.exportar()
        planilla.escribir_cambios([(h, k, c, v) for h, k, c, v, _, _ in cambios])
        print(f'\nEscribí {len(cambios)} ajustes en {datos.PLANILLA}. Arma el juego con: python3 build.py')


if __name__ == '__main__':
    main()
