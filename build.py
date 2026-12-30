#!/usr/bin/env python3
"""Arma Destino Indomable (index.html) a partir del motor de Ecos del Alba (base/ecos.html)
y de los archivos nuevos en src/. Uso: python3 build.py"""
import os, re, sys
D = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(D, 'base/ecos.html'), encoding='utf-8').read()
G = open(os.path.join(D, 'src/guardianes.js'), encoding='utf-8').read()
H = open(os.path.join(D, 'src/hero.js'), encoding='utf-8').read()
NAME = 'Destino Indomable'

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f'No calza ({n} veces, esperaba {count}): {old[:90]!r}')
    s = s.replace(old, new)

def rep_line_containing(frag, new):
    global s
    lines = s.split('\n'); hits = [i for i, l in enumerate(lines) if frag in l]
    if len(hits) != 1: sys.exit(f'Línea no única ({len(hits)}): {frag[:80]!r}')
    lines[hits[0]] = new; s = '\n'.join(lines)

# ---------- cabecera ----------
for frag in ['rel="manifest"', 'rel="icon"', 'rel="apple-touch-icon"', 'name="mobile-web-app-capable"']:
    rep_line_containing(frag, '')
rep_line_containing('name="claude:search"', '<meta name="claude:search" content="Destino Indomable es un RPG de acción en pixel art con vista cenital, jugable en el navegador con controles táctiles o teclado. Rocco Valente, un héroe de abrigo largo y copete imposible, lleva dentro un espíritu de combate que aparece detrás de él y lanza ráfagas de puñetazos. Cada jefe de caverna vencido despierta un espíritu nuevo y más fuerte (seis en total, cada uno con su técnica especial), que sube de nivel y despierta dos veces. También hay armas que evolucionan, pueblos que se reconstruyen, forja, pesca y cooperativo en línea.">')
rep('<title>Ecos del Alba</title>', f'<title>{NAME}</title>')
rep('<h1>Ecos del Alba</h1>', f'<h1>{NAME}</h1>')
rep('<div class="sub">Un RPG de mundo abierto: sube de nivel, forja y haz evolucionar tus armas</div>',
    '<div class="sub">Un RPG de espíritus de combate: vence a los jefes de las cavernas y despierta espíritus cada vez más fuertes</div>')
rep('#title h1{margin:0;font-size:clamp(40px,10vw,72px);line-height:1;color:#fff6d8;text-shadow:4px 4px 0 #2c4a26,8px 8px 0 #0c141a;letter-spacing:.02em}',
    '#title h1{margin:0;font-size:clamp(38px,9.5vw,70px);line-height:1;color:#ffe9f4;text-shadow:4px 4px 0 #5a2a86,8px 8px 0 #0c141a;letter-spacing:.02em;transform:skewX(-6deg)}')
# botones del espíritu y barra de energía
rep('/* panels */', '''#bE{width:64px;height:64px;right:calc(190px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));background:#d59cff;font-size:13px}
#bS{width:56px;height:56px;right:calc(196px + env(safe-area-inset-right));bottom:calc(98px + env(safe-area-inset-bottom));background:#ffd84a;font-size:11px}
#genF{background:linear-gradient(90deg,#9a6cff,#e8b8ff)}
/* panels */''')
rep('<div class="bar wxp"><i id="wxpF"></i></div>', '<div class="bar wxp"><i id="wxpF"></i></div>\n    <div class="bar wxp hidden" id="genB"><i id="genF"></i></div>')
rep('<button class="tb" id="bP">Poción<br><span id="bPn">3</span></button>',
    '<button class="tb" id="bP">Poción<br><span id="bPn">3</span></button>\n  <button class="tb hidden" id="bE">Ráfaga</button>\n  <button class="tb hidden" id="bS">Técnica</button>')

# ---------- datos de la planilla (datos/estadisticas.xlsx) ----------
sys.path.insert(0, os.path.join(D, 'herramientas'))
import datos as _datos
CAMBIOS = {}
if os.path.exists(_datos.PLANILLA):
    try:
        import planilla as _planilla
        if _planilla.migrar(_datos.PLANILLA): print('planilla: actualizada (hoja Estilos y nombres de zombis)')
        CAMBIOS = _planilla.leer(_datos.PLANILLA)
    except _planilla.ErrorPlanilla as e:
        sys.exit('Error en la planilla: ' + str(e))
    print('planilla: usando', os.path.relpath(_datos.PLANILLA, D))
AJG = dict(_datos.originales()['G']); AJG.update(CAMBIOS.pop('G', {}))
n = G.count('const MF = {};')
if n != 1: sys.exit('No encontré dónde poner los datos de la planilla en src/guardianes.js')
G = G.replace('const MF = {};', _datos.nuevos_js() + _datos.parche_js(CAMBIOS) + 'const MF = {};')
old_md = "* (1 + gearStat('mdmg') / 100);"
if G.count(old_md) != 1: sys.exit('No encontré el cálculo de daño del espíritu en src/guardianes.js')
G = G.replace(old_md, "* (1 + gearStat('mdmg') / 100) * AJG.danio_espiritus;")
G = G.rstrip() + '\n' + _datos.parche_globales_js(AJG)
# dibujo de los enemigos hechos con el generador de sprites
rep("  const top = y - e.r * 2 - 4 - z;\n  switch (e.k) {", "  const top = y - e.r * 2 - 4 - z;\n  if (SPRX[e.k]) { drawSprX(e, fl, x, y, z, f); ctx.globalAlpha = 1; return; }\n  switch (e.k) {")
# pisos diseñados con el generador de mapas: reemplazan al piso al azar
rep("function genDungeon(z, fl, mode) {\n", "function genDungeon(z, fl, mode) {\n  { const MP = mode === 'normal' && MAPAS.find(m => m.z === z && m.fl === fl); if (DUN) DUN.disenado = MP ? MP.nombre : null; if (MP) return mapaDisenado(MP, z, fl); }\n")
rep("banner(DNAMES[z], 'Piso '", "banner(DUN.disenado ? DNAMES[z] + ': ' + DUN.disenado : DNAMES[z], 'Piso '")
G = G.rstrip() + '\n' + _datos.mapas_js()
# ---------- espíritus: se reemplaza la sección completa ----------
a = s.index('// ================= espíritus aliados'); b = s.index('// ================= sistemas: construcción')
s = s[:a] + G.rstrip() + '\n' + s[b:]
# ---------- héroe nuevo ----------
a = s.index('// ================= gráficos extra: armas, mazmorras, contornos')
s = s[:a] + H.rstrip() + '\n' + s[a:]
rep("hum(x, y, Q.dir, Q.fr, HERO, Q.hurt > 0); if (Q.dir !== 3 && !Q.swing) drawHeld(w, x, y, Q); if (Q.moving) { const sx = Q.dir === 1 ? x + 4 : Q.dir === 2 ? x - 5 : x + 3; R(sx, y - 9 - (Q.fr % 2), 2, 1, HERO.acc); R(sx + (Q.dir === 1 ? 1 : -1), y - 8, 1, 1, HERO.acc); }",
    "heroJ(x, y, Q.dir, Q.fr, HERO, Q.hurt > 0, Q.pose && !Q.swing && Q.dir !== 3); if (Q.dir !== 3 && !Q.swing && !Q.pose) drawHeld(w, x, y, Q);")
rep("if (Q.dir === 3 && !Q.swing) drawHeld(w, x, y, Q);", "if (Q.dir === 3 && !Q.swing && !Q.pose) drawHeld(w, x, y, Q);")
# golpe del Aliento con postura y pose de señalar mientras ataca el espíritu
rep("heroJ(x, y, Q.dir, Q.fr, HERO, Q.hurt > 0, Q.pose && !Q.swing && Q.dir !== 3); if (Q.dir !== 3 && !Q.swing && !Q.pose) drawHeld(w, x, y, Q); }); }",
    "auraAliento(Q, x + golpeDX(Q), y); heroJ(x + golpeDX(Q), y, Q.dir, golpeFr(Q), HERO, Q.hurt > 0, Q.pose && !Q.swing && Q.dir !== 3 && !apunta(Q)); if (Q.dir !== 3 && !Q.swing && !Q.pose) drawHeld(w, x, y, Q); apuntaEsp(Q, x, y); }); }")
rep("hy = y - 5 - ((Q.fr === 1 || Q.fr === 3) ? 1 : 0);", "hy = y - 7 - ((Q.fr === 1 || Q.fr === 3) ? 1 : 0);")
rep_line_containing("const HERO1 = {", "const HERO1 = { skin: '#f0c4a0', skinD: '#c88e6a', hair: '#1c1a30', hairH: '#46549a', shirt: '#3e2660', coatH: '#5c3c88', coatD: '#22143a', inner: '#d83a5a', acc: '#ffcf4a', belt: '#4a2a1a', pants: '#1e2236', boots: '#ece4d4', bootsD: '#9a8e80', cape: '#22143a' };")
rep_line_containing("const HERO2 = {", "const HERO2 = { skin: '#d9a27a', skinD: '#a87452', hair: '#e8d8b0', hairH: '#fff6d8', shirt: '#1f5a5a', coatH: '#2f8080', coatD: '#123636', inner: '#f0e8d8', acc: '#c8d8ff', belt: '#2a1a12', pants: '#2a2a2a', boots: '#2a2228', bootsD: '#141014', cape: '#123636' };")
rep("HERO1.cape = a ? shade(a.col, -.35) : HERO_BASE.cape; }", "HERO1.cape = a ? shade(a.col, -.35) : HERO_BASE.cape; HERO1.coatH = shade(HERO1.shirt, .22); HERO1.coatD = shade(HERO1.shirt, -.4); }")
rep("try { hum(7, 19, 0, 0, pal, false, { noShadow: 1 }); } catch (er) { }",
    "try { if (pal === HERO1 || pal === HERO2) heroJ(7, 25, 0, 0, pal, false, 0, { noShadow: 1 }); else hum(7, 19, 0, 0, pal, false, { noShadow: 1 }); } catch (er) { }")
# moverse más lento durante la ráfaga
rep("const slow = (P.swing ? (WTYPES[P.swing.type].slow || .7) : 1) * (P.blk ? .45 : P.chg > .28 ? .6 : 1);",
    "const slow = (P.swing ? (WTYPES[P.swing.type].slow || .7) : 1) * (P.blk ? .45 : P.chg > .28 ? .6 : 1) * (P.bar > 0 ? .4 : 1);")
# dibujo de espinas y del instante helado
rep("if (MARKS.length) drawMarks();", "if (MARKS.length) drawMarks(); if (MARKS2.length) drawThorns();")
rep("for (const p of parts) { ctx.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); R(p.x, p.y, p.sz, p.sz, p.col); }\n  ctx.globalAlpha = 1;",
    "for (const p of parts) { ctx.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); R(p.x, p.y, p.sz, p.sz, p.col); }\n  ctx.globalAlpha = 1; drawFrz();")
# ---------- controles ----------
rep("KeyQ: 'pot' };", "KeyQ: 'pot', KeyR: 'gb', KeyT: 'gs' };")
rep("else if (a === 'pot' && !e.repeat) input.pot = true;", "else if (a === 'pot' && !e.repeat) input.pot = true; else if (a === 'gb') input.gb = true; else if (a === 'gs' && !e.repeat) input.gs = true;")
rep("if (KEYMAP[e.code] === 'blk') input.blk = false; });", "if (KEYMAP[e.code] === 'blk') input.blk = false; if (KEYMAP[e.code] === 'gb') input.gb = false; });")
rep("input.atkHeld = false; input.blk = false; input.mx = input.my = 0; });", "input.atkHeld = false; input.blk = false; input.gb = false; input.mx = input.my = 0; });")
rep("tbtn('bP', () => { input.pot = true; });", "tbtn('bP', () => { input.pot = true; });\ntbtn('bE', () => { if (dlgOpen) return; input.gb = true; }, () => { input.gb = false; });\ntbtn('bS', () => { if (dlgOpen) return; input.gs = true; });")
# ---------- HUD ----------
rep("setTxt('bPn', String((S.inv.pocion || 0) + (S.inv.elixir || 0)));",
    "setTxt('bPn', String((S.inv.pocion || 0) + (S.inv.elixir || 0)));\n  { const m = curMin(), on = !!m; if (hc.gon !== on) { hc.gon = on; $('bE').classList.toggle('hidden', !on); $('bS').classList.toggle('hidden', !on); $('genB').classList.toggle('hidden', !on); } if (on) { setW('genF', (P.en ?? 100) / 100); setTxt('bS', P.spCd > 0 ? Math.ceil(P.spCd) + ' s' : 'Técnica'); const op = P.en < 20 && !P.bar ? '.55' : '1'; if (hc.beo !== op) { hc.beo = op; $('bE').style.opacity = op; } } }")
# ---------- historia ----------
rep("intro: ['Nilo, despierta. Anoche Umbra, el eco de la noche sin fin, apagó la Llama del Alba.', 'Umbra corrompió a los cinco guardianes que protegían el valle y cerró con sellos de sombra los caminos entre los pueblos.', 'Cada guardián se llevó un Fragmento de la Llama a lo más hondo de su mazmorra.'],",
    "intro: ['Rocco, despierta. Anoche Umbra, el eco de la noche sin fin, apagó la Llama del Alba.', 'Umbra corrompió a los cinco guardianes que protegían el valle y cerró con sellos de sombra los caminos entre los pueblos.', 'Cada guardián se llevó un Fragmento de la Llama a lo más hondo de su caverna.'],")
rep_line_containing("if (ti === 0 && giveMin('golem', true))",
    "    if (ti === 0 && giveMin('eco', true)) pages.push({ n: nm, t: 'Tu espíritu todavía dormía. Dame la mano... ahí está: Eco Pálido. Mantén Ráfaga para que golpee por ti y toca Técnica para su empujón. Míralo en Menú, Espíritus.' });")
rep_line_containing("if (MBOSS[k] && giveMin(MBOSS[k], true)) pages.push",
    "    if (MBOSS[k] && giveMin(MBOSS[k], true)) { pages.push({ n: 'Un espíritu nuevo despierta', t: 'El alma de ' + b.n + ' ya no tiene sombra. Te rodea, te atraviesa el pecho y se queda contigo: ¡' + MT[MBOSS[k]].n + ' despertó en ti!' }, { n: MT[MBOSS[k]].n, t: MT[MBOSS[k]].d + ' Su técnica es ' + MT[MBOSS[k]].sp.n + '. Ya te acompaña; puedes cambiar de espíritu en Menú, Espíritus.' }); setTimeout(() => { if (MIN) { MIN.flare = 1.5; for (let i = 0; i < 4; i++) burst(MIN.x, MIN.y - 16, MT[MBOSS[k]].pal.g, 20); } }, 300); }")
rep("""      { n: 'Anciana Merel', t: touchUI ? 'Arrastra en la mitad izquierda de la pantalla para moverte. Toca Atacar para golpear, Rodar para esquivar y Poción para curarte.' : 'Muévete con WASD o las flechas. Espacio ataca y sirve para hablar, F bloquea, K o Mayús rueda y Q usa una poción. Tab abre el menú.' },""",
    """      { n: 'Anciana Merel', t: '¿Sientes ese frío en la espalda? Cuando la Llama se apagó, algo despertó dentro de ti: un espíritu de combate. Se llama Eco Pálido y aparece detrás de ti cuando peleas.' },
      { n: 'Anciana Merel', t: 'Ahora es débil y tímido. Pero cada guardián que liberes en el fondo de su caverna dejará su alma contigo y despertará en ti un espíritu nuevo, mucho más fuerte.' },
      { n: 'Anciana Merel', t: touchUI ? 'Arrastra en la mitad izquierda de la pantalla para moverte. Atacar lanza tus puños. Mantén Ráfaga y tu espíritu lanza una lluvia de puñetazos; Técnica usa su habilidad especial. Rodar esquiva y Poción cura.' : 'Muévete con WASD o las flechas. Espacio ataca y sirve para hablar. Mantén R para la ráfaga de tu espíritu y toca T para su técnica. F bloquea, K o Mayús rueda, Q usa una poción y Tab abre el menú.' },
      { n: 'Rocco', t: 'Un espíritu detrás de mí... Bien. Entonces que Umbra se prepare, porque no pienso pararme a medias.' },""")
rep("      { n: 'Anciana Merel', t: 'Y no irás solo: te entrego a Guijarro, un pequeño gólem de piedra. Pelea a tu lado, crece contigo y puede evolucionar. Míralo en Menú, Espíritus.' },",
    "      { n: 'Anciana Merel', t: 'La ráfaga gasta la energía de tu espíritu, la barra morada bajo tu estilo. Se llena sola cuando no la usas. Y si te quedas quieto un momento... ya verás: los que llevan un espíritu dentro tienen una forma muy particular de pararse.' },")
rep("    giveMin('golem', true); saveGame();", "    giveMin('eco', true); saveGame();")
rep("else if (!S.minions.some(m => MF[m.f].type === 'golem'))", "else if (!S.minions.some(m => MF[m.f].type === 'eco'))")
rep("$('tHelp').innerHTML = touchUI ? '<span>Mejor en horizontal. Arrastra a la izquierda para moverte.</span><span>Atacar, Bloquear, Rodar y Poción a la derecha.</span>' : '<span>WASD o flechas: moverse · Espacio: atacar y hablar · F: bloquear</span><span>K: rodar · Q: poción · Tab: menú · M: música</span>';",
    "$('tHelp').innerHTML = touchUI ? '<span>Mejor en horizontal. Arrastra a la izquierda para moverte.</span><span>Atacar, Ráfaga, Técnica, Bloquear, Rodar y Poción a la derecha.</span>' : '<span>WASD o flechas: moverse · Espacio: atacar y hablar · R: ráfaga · T: técnica</span><span>F: bloquear · K: rodar · Q: poción · Tab: menú · M: música</span>';")
rep("<h2 style=\"font-size:30px\">La Llama del Alba vuelve a arder</h2><p>Derrotaste a Umbra y reencendiste la Llama con los cinco fragmentos y las cinco reliquias. Los cinco pueblos están a salvo.</p><p class=\"mut\">Nivel ${S.lvl} · ${S.kills} enemigos vencidos · ${Object.keys(S.seen).length} de 56 armas forjadas</p><p>Aún quedan armas legendarias por forjar en el árbol.</p>",
    "<h2 style=\"font-size:30px\">La Llama del Alba vuelve a arder</h2><p>Rocco derrotó al Conde Morvane y reencendió la Llama con los cinco fragmentos y las cinco reliquias. Los cinco pueblos están a salvo.</p><p class=\"mut\">Nivel ${S.lvl} · ${S.kills} enemigos vencidos · ${S.minions.length} de 6 espíritus despertados · ${Object.keys(S.seen).filter(k => WEAP[k]).length} de 170 formas de estilo</p><p>Aún quedan espíritus por llevar a su forma plena y formas de estilo por aprender.</p>")
rep("${APP_OK ? '' : '<p class=\"mut\">En la versión de GitHub también puedes guardar y cargar la copia como archivo.</p>'}", "")
rep("Rodar esquiva y Poción cura.</p><p>Teclado: WASD o flechas para moverte, Espacio o J para atacar e interactuar, F o U para bloquear, K o Mayús para rodar, Q para poción, Tab o I para el menú, M para la música.</p>",
    "Rodar esquiva y Poción cura. Mantén Ráfaga y tu espíritu lanza una lluvia de puñetazos mientras tenga energía (la barra morada); al soltar remata con un golpe fuerte. Técnica usa la habilidad especial de tu espíritu y se recarga sola.</p><p>Teclado: WASD o flechas para moverte, Espacio o J para atacar e interactuar, R para la ráfaga, T para la técnica, F o U para bloquear, K o Mayús para rodar, Q para poción, Tab o I para el menú, M para la música.</p>")
# ---------- quitar la instalación como app (servicio solo del repositorio) ----------
a = s.index("(function () {\n  try {\n    const h = location.hostname"); b = s.index('// ================= audio 8 bits')
s = s[:a] + s[b:]
# ---------- mejoras de combate: barra de Pose, guardia y fases de jefes, cambio rápido de espíritu ----------
rep("#genF{background:linear-gradient(90deg,#9a6cff,#e8b8ff)}",
    "#genF{background:linear-gradient(90deg,#9a6cff,#e8b8ff)}\n#poseF{background:linear-gradient(90deg,#d8962a,#ffe14a)}#poseB.full{box-shadow:0 0 0 1px #ffe14a,0 0 8px #ffe14a}\n#bC{width:50px;height:50px;right:calc(266px + env(safe-area-inset-right));bottom:calc(28px + env(safe-area-inset-bottom));background:#9fe8c8;font-size:10px}\n#bossbar .gbar{height:6px;margin:2px auto 0;width:70%}#bossGF{background:linear-gradient(#e6f8ff,#5aa8e8)}#bossGB.brk #bossGF{background:linear-gradient(#fff6b8,#ffb238)}\n#bS.pw{background:#ffb238;box-shadow:0 0 0 2px #fff6d8,0 0 12px #ffe14a}")
rep('<div class="bar wxp hidden" id="genB"><i id="genF"></i></div>', '<div class="bar wxp hidden" id="genB"><i id="genF"></i></div>\n    <div class="bar wxp hidden" id="poseB"><i id="poseF"></i></div>')
rep('<button class="tb hidden" id="bS">Técnica</button>', '<button class="tb hidden" id="bS">Técnica</button>\n  <button class="tb hidden" id="bC">Cambiar</button>')
rep('<div id="bossbar" class="hidden"><span id="bossN"></span><div class="bar"><i id="bossF"></i></div></div>',
    '<div id="bossbar" class="hidden"><span id="bossN"></span><div class="bar"><i id="bossF"></i></div><div class="bar gbar" id="bossGB"><i id="bossGF"></i></div></div>')
# teclado y táctil
rep("KeyR: 'gb', KeyT: 'gs' };", "KeyR: 'gb', KeyT: 'gs', KeyC: 'gc' };")
rep("else if (a === 'gs' && !e.repeat) input.gs = true;", "else if (a === 'gs' && !e.repeat) input.gsDown = true; else if (a === 'gc' && !e.repeat) input.gc = true;")
rep("if (KEYMAP[e.code] === 'gb') input.gb = false; });", "if (KEYMAP[e.code] === 'gb') input.gb = false; if (KEYMAP[e.code] === 'gs') input.gsUp = true; });")
rep("input.atkHeld = false; input.blk = false; input.gb = false; input.mx = input.my = 0; });", "input.atkHeld = false; input.blk = false; input.gb = false; if (P.gsHold) input.gsUp = true; input.mx = input.my = 0; });")
rep("tbtn('bS', () => { if (dlgOpen) return; input.gs = true; });",
    "tbtn('bS', () => { if (dlgOpen) return; input.gsDown = true; }, () => { input.gsUp = true; });\ntbtn('bC', () => { if (dlgOpen) return; input.gc = true; });")
# HUD
rep("setW('genF', (P.en ?? 100) / 100); setTxt('bS', P.spCd > 0 ? Math.ceil(P.spCd) + ' s' : 'Técnica');",
    "setW('genF', (P.en ?? 100) / 100); setW('poseF', (P.pb || 0) / 100); setTxt('bS', P.spCd > 0 ? Math.ceil(P.spCd) + ' s' : (P.pb || 0) >= 50 ? 'Técnica+' : 'Técnica'); { const pw = (P.pb || 0) >= 50, fl = (P.pb || 0) >= 100; if (hc.bspw !== pw) { hc.bspw = pw; $('bS').classList.toggle('pw', pw); } if (hc.pbf !== fl) { hc.pbf = fl; $('poseB').classList.toggle('full', fl); } }")
rep("$('genB').classList.toggle('hidden', !on); }", "$('genB').classList.toggle('hidden', !on); $('poseB').classList.toggle('hidden', !on); }")
rep("if (hc.beo !== op) { hc.beo = op; $('bE').style.opacity = op; } } }",
    "if (hc.beo !== op) { hc.beo = op; $('bE').style.opacity = op; } } const sw = on && !!supMin(); if (hc.gsw !== sw) { hc.gsw = sw; $('bC').classList.toggle('hidden', !sw); } if (sw) { const so = P.swCd > 0 ? '.55' : '1'; if (hc.bco !== so) { hc.bco = so; $('bC').style.opacity = so; } } }\n  if (boss) { const gst = CO.on && CO.role === 'guest', brk = boss.broken > 0; if (hc.gbh !== gst) { hc.gbh = gst; $('bossGB').classList.toggle('hidden', gst); } if (!gst) { setW('bossGF', brk ? boss.broken / GBRK : (boss.guard ?? 80) / (boss.gmax || 80)); if (hc.gbb !== brk) { hc.gbb = brk; $('bossGB').classList.toggle('brk', brk); } } }")
rep("{ const m = curMin(); setTxt('mHud', [m ? MF[m.f].n + ' · Nv ' + m.lvl : '', buffHud()].filter(Boolean).join(' · ')); }",
    "{ const m = curMin(), m2 = supMin(); setTxt('mHud', [m ? MF[m.f].n + ' · Nv ' + m.lvl + (m2 ? ' (apoyo: ' + MF[m2.f].n + ')' : '') : '', buffHud()].filter(Boolean).join(' · ')); }")
# combate
rep("if (crit) d *= 1.6; d = Math.max(1, Math.round(d));", "if (crit) d *= 1.6; d = Math.max(1, Math.round(d)); if (e.boss) d = bossGuard(e, d, fc ? 28 : big >= 2 ? 22 : big ? 12 : 7);")
rep("S.hp -= d; P.inv = .65;", "if (P.cpose) { d = Math.round(d * 1.3); P.cpose = false; P.gsHold = false; P.pb = Math.max(0, (P.pb || 0) - 30); } S.hp -= d; P.inv = .65;")
rep("if (tg.boss) { tg.cd = Math.max(tg.cd || 0, .8); }", "if (tg.boss) { tg.cd = Math.max(tg.cd || 0, .8); bossGuard(tg, 0, 30); }")
rep("if (p === 'summon' && enemies.length > 7) p = 'ring';", "if (p === 'charge3') { e.ch3 = 2; p = 'charge'; } else if (p === 'charge') e.ch3 = 0;\n  if (p === 'summon' && enemies.length > 7) p = 'ring';")
rep("e.st = 'idle'; e.pt = 1.7; } }", "if (e.ch3 > 0) { e.ch3--; e.st = 'charge'; e.wt = .4; } else { e.st = 'idle'; e.pt = 1.7; } } }")
rep("e.phase >= 3 ? ['rain', 'rain'] : []", "e.phase >= 3 ? ['rain', 'rain'].concat(b.fixed ? [] : ['charge3']) : []")
rep("['msel', 'mlead', 'mfeed', 'mnode', 'mevo'].includes(k)", "['msel', 'mlead', 'msup', 'mfeed', 'mnode', 'mevo', 'mpt', 'mawk'].includes(k)")
rep("s.minions = s.minions.filter(m => m && MF[m.f]).map(m => ({ f: m.f, lvl: clamp(m.lvl | 0 || 1, 1, MLVLMAX), xp: Math.max(0, +m.xp || 0) }));", "s.minions = migrarEsp(s.minions).filter(m => MF[m.f]);")
rep("const XTABS = [], XACTS = {}, XSAN = [];", "const XTABS = [], XACTS = {}, XSAN = [];\nXSAN.push(s => { const n = Array.isArray(s.minions) ? s.minions.length : 0; let q = Number.isInteger(s.mq2) ? s.mq2 : -1; if (q < 0 || q >= n || q === s.mq) { q = -1; for (let i = 0; i < n; i++) if (i !== s.mq) { q = i; break; } } s.mq2 = q; });")
# textos de ayuda
rep("Técnica usa la habilidad especial de tu espíritu y se recarga sola.</p>",
    "Técnica usa la habilidad especial de tu espíritu y se recarga sola. Si mantienes Técnica, Rocco posa y llena la barra dorada; al soltar, la técnica sale potenciada (si te golpean mientras posas, recibes más daño). Cambiar intercambia al instante tu espíritu del frente con el de apoyo, con un golpe de entrada, y cada uno guarda su propia recarga. Los jefes tienen guardia (la barra celeste): presiónalos hasta romperla y quedarán aturdidos y recibirán más daño.</p>")
rep("R para la ráfaga, T para la técnica, F o U", "R para la ráfaga, T para la técnica (mantén para posar), C para cambiar de espíritu, F o U")
rep("R: ráfaga · T: técnica</span>", "R: ráfaga · T: técnica (mantén: pose) · C: cambiar</span>")
rep("Atacar, Ráfaga, Técnica, Bloquear, Rodar y Poción a la derecha.", "Atacar, Ráfaga, Técnica (mantén para posar), Cambiar, Estilo, Bloquear, Rodar y Poción a la derecha.")
rep("Ya te acompaña; puedes cambiar de espíritu en Menú, Espíritus.", "Ya te acompaña, y tu espíritu anterior queda de apoyo: toca Cambiar para intercambiarlos en plena pelea.")
# ---------- estilos de lucha en vez de armas, maestros y pueblos con estilo propio ----------
ED = open(os.path.join(D, 'src/estilos_datos.js'), encoding='utf-8').read()
EN_ = open(os.path.join(D, 'src/estilos_nombres.js'), encoding='utf-8').read()
EL = open(os.path.join(D, 'src/estilos.js'), encoding='utf-8').read()
PU = open(os.path.join(D, 'src/pueblos.js'), encoding='utf-8').read()
a = s.index('const WTYPES = {'); b = s.index('const WNAMES = {'); s = s[:a] + ED.rstrip() + '\n' + s[b:]  # también reemplaza TPL y TPOS
a = s.index('const WNAMES = {'); b = s.index('const WEAP = {};') + len('const WEAP = {};'); s = s[:a] + EN_.rstrip() + s[b:]
rep_line_containing('const SHOPW = [', 'const SHOPW = [];')
a = s.index('// ================= audio 8 bits'); s = s[:a] + EL.rstrip() + '\n' + PU.rstrip() + '\n' + s[a:]
# partida nueva, guardado y migración de las armas
rep("weapons: [newWeapon('espada0')], eq: 0,", "weapons: [newWeapon('aliento0')], eq: 0,")
rep("seen: { espada0: 1 },", "seen: { aliento0: 1 }, styl: {},")
rep("s.weapons = s.weapons.filter(w => w && WEAP[w.id])", "s.weapons = migrarEstilos(s).filter(w => w && WEAP[w.id])")
rep("clamp(w.dur | 0, 0, MAXDUR[WEAP[w.id].tier]), s: Object.assign({ atq: 0, f: 0, h: 0, r: 0, v: 0, l: 0 }, w.s) }));", "clamp(w.dur | 0, 0, MAXDUR[WEAP[w.id].tier]), v2: 1, mt: w.mt === undefined ? undefined : clamp(w.mt | 0, 0, 999), s: Object.assign({ atq: 0, f: 0, h: 0, r: 0, v: 0, l: 0, vel: 0, ran: 0, cri: 0 }, w.s) }));")
rep("if (!s.weapons.length) s.weapons = [newWeapon('espada0')];", "if (!s.weapons.length) s.weapons = [newWeapon('aliento0')];")
rep("treeType = 'espada'", "treeType = 'aliento'")
# velocidad con el aliento
rep("* (P.bar > 0 ? .4 : 1);", "* (P.bar > 0 ? .4 : 1) * alSpd();")
# menú, árbol, tienda y taller
rep("['armas', 'Armas']", "['armas', 'Estilos']")
rep(" if (built(th, 'taller')) t.push(['forja', 'Forja']);", "")
rep("taller: { n: 'Taller de forja', act: 'Forja', d: 'Aquí puedes fusionar armas. Cada taller baja 10% el costo de fusión.'", "taller: { n: 'Taller de entrenamiento', act: 'Entrenar', d: 'Los del pueblo entrenan contigo. Cada taller da 10% más experiencia a tus estilos.'")
rep("Permite construir un Taller de forja en un pueblo.", "Permite construir un Taller de entrenamiento en un pueblo.")
rep("<h3>Armas</h3>", "")
rep("Comprar un arma nueva te deja explorar otra rama de su árbol. ", "")
rep("¡Bienvenido! Pociones, materiales y armas nuevas para empezar otra rama del árbol. ¿Qué te llevas?", "¡Bienvenido! Pociones, té de jengibre y materiales para mejorar tus estilos. ¿Qué te llevas?")
rep("'Tobin vende lanzas y báculos. Cada arma tiene su propio árbol.'", "'Valka lanzó su bola por encima del molino y la atrapó de vuelta sin mirar.'")
rep("for (let i = 0; i < 14; i++) {\n    const id = treeType + i", "for (let i = 0; i < TPL.length; i++) {\n    const id = treeType + i")
rep('<svg width="772" height="456">', '<svg width="640" height="240">')
rep(".tree{position:relative;width:772px;height:456px}", ".tree{position:relative;width:640px;height:240px}")
rep("const rq = i === 0 ? 'Arma inicial'", "const rq = i === 0 ? 'Forma inicial'")
rep("<span class=\"lg-cur\">tu arma</span>", "<span class=\"lg-cur\">tu estilo</span>")
rep(">ya forjada</span>", ">ya aprendida</span>")
rep("<h2>Árbol evolutivo</h2>", "<h2>Árbol de estilos</h2>")
rep("`Aún no tienes ningún arma de tipo ${WTYPES[treeType].n.toLowerCase()}. ${shopWhere(treeType)}`", "`Aún no aprendes ${WTYPES[treeType].n}. ${shopWhere(treeType)}`")
rep("if (n.i === 0) det += `<p>${esc(WTYPES[n.type].d)}</p>`;", "det += tierTxt(n); if (n.i === 0) det += `<p>${esc(WTYPES[n.type].d)}</p>`;")
rep("no evoluciona directo a esta arma.", "no evoluciona directo a esta forma.")
rep("Esta arma ya alcanzó su forma legendaria.", "Este estilo ya alcanzó su forma legendaria.")
rep("Ese atributo ya llegó al máximo de esta arma", "Ese atributo ya llegó al máximo de este estilo")
rep("${it.repair ? 'Reparar arma' : 'Usar'}", "Usar")
rep("toast(n.n + ' te cobra menos por reparar', 'evo');", "toast(n.n + ' te regala materiales para tus estilos', 'evo'); addItem('afilar', 1);")
rep("' con reparaciones más baratas'", "' con materiales para tus estilos'")
rep("'El martillo vibra cuando lo acerco a mi arma, como si la reconociera.'", "'El martillo vibra cuando lo acerco a mis puños, como si los reconociera.'")
rep("'Todavía quedan armas por forjar en el árbol. Creo que seguiré un rato más.'", "'Todavía quedan formas de estilo por aprender. Creo que seguiré un rato más.'")
rep("cuida tus pociones y repara tu arma antes de que se rompa.", "cuida tus pociones y no olvides respirar.")
rep("Mantén Atacar hasta que brille y suelta para un golpe cargado (giro o disparo que atraviesa).", "Mantén Atacar hasta que brille y suelta para un golpe cargado: con los puños, patada giratoria (o el Puño del Alba si tienes 35 de aliento); con la esfera, se queda girando en el extremo.")
rep("C para cambiar de espíritu, F o U", "C para cambiar de espíritu, X para cambiar de estilo, F o U")
rep("T: técnica (mantén: pose) · C: cambiar</span>", "T: técnica (mantén: pose) · C: cambiar · X: estilo</span>")
rep("También hay armas que evolucionan, pueblos que se reconstruyen, forja, pesca", "Rocco pelea con dos estilos que le enseñan dos maestros, el Aliento del Alba y la Órbita de Acero, cada uno con su árbol de formas. También hay pueblos con estilo propio que se reconstruyen, pesca")
# Merel cuenta de los maestros
rep("      { n: 'Rocco', t: 'Un espíritu detrás de mí... Bien. Entonces que Umbra se prepare, porque no pienso pararme a medias.' },",
    "      { n: 'Rocco', t: 'Un espíritu detrás de mí... Bien. Entonces que Umbra se prepare, porque no pienso pararme a medias.' },\n      { n: 'Anciana Merel', t: 'Y no pelees solo con los puños desnudos. En Alba viven dos maestros: el Maestro Tadeo enseña a respirar para que tus golpes peguen más fuerte, y Valka la Lanzadora pelea con una esfera de acero que vuelve sola a su mano. Búscalos antes de bajar.' },")
# teclado: X cambia de estilo
rep("KeyC: 'gc' };", "KeyC: 'gc', KeyX: 'sx', KeyV: 'fus' };")
rep("else if (a === 'gc' && !e.repeat) input.gc = true;", "else if (a === 'gc' && !e.repeat) input.gc = true; else if (a === 'sx' && !e.repeat) input.sx = true; else if (a === 'fus' && !e.repeat) fusionar();")
# HUD: barra de aliento, nombre del estilo
rep('<div class="bar wxp hidden" id="poseB"><i id="poseF"></i></div>', '<div class="bar wxp hidden" id="poseB"><i id="poseF"></i></div>\n    <div class="bar wxp hidden" id="alB"><i id="alF"></i></div>')
rep("#poseF{background:linear-gradient(90deg,#d8962a,#ffe14a)}", "#poseF{background:linear-gradient(90deg,#d8962a,#ffe14a)}#alF{background:linear-gradient(90deg,#ff8a4a,#fff6d8)}#alB.full{box-shadow:0 0 0 1px #fff1b8,0 0 8px #ffd27a}")
rep("setTxt('hWn', n.name);", "setTxt('hWn', n.name + (S.weapons.length > 1 ? ' ⇄' : '')); { const ao = alOn(); if (hc.alo !== ao) { hc.alo = ao; $('alB').classList.toggle('hidden', !ao); } if (ao) { setW('alF', (P.al || 0) / 100); const fu = (P.al || 0) >= WTYPES.aliento.alCarga; if (hc.alf !== fu) { hc.alf = fu; $('alB').classList.toggle('full', fu); } } }")
rep("(w.dur > 0 ? w.dur + '/' + wMaxDur(w) : 'ROTA')", "(node(w).type === 'orbita' ? 'Órbita' : 'Aliento')")
# botón táctil para cambiar de estilo (aparece con dos estilos)
rep("#bC{", "#bX{width:46px;height:46px;right:calc(116px + env(safe-area-inset-right));bottom:calc(156px + env(safe-area-inset-bottom));background:#c8d0dc;font-size:10px}\n#bC{")
rep('<button class="tb hidden" id="bC">Cambiar</button>', '<button class="tb hidden" id="bC">Cambiar</button>\n  <button class="tb hidden" id="bX">Estilo</button>')
rep("tbtn('bC', () => { if (dlgOpen) return; input.gc = true; });", "tbtn('bC', () => { if (dlgOpen) return; input.gc = true; });\ntbtn('bX', () => { if (dlgOpen) return; input.sx = true; });")
rep("$('alB').classList.toggle('hidden', !ao); }", "$('alB').classList.toggle('hidden', !ao); } const dos = S.weapons.length > 1; if (hc.bxo !== dos) { hc.bxo = dos; $('bX').classList.toggle('hidden', !dos); }")
# personajes con más detalles, casas y puestos de cada pueblo
rep("if (pal.bun) { R(ox + 3, oy - 3, 3, 2, h); }", "if (pal.bun) { R(ox + 3, oy - 3, 3, 2, h); } humExtra(ox, oy, dir, pal, c);")
rep("const s = built ? OSPR[8][h ? h[2] : 0] : RUBBLE;", "const s = built ? (h ? houseSpr(h) : OSPR[8][0]) : RUBBLE;")
rep("  if (o === 11) { const c = CHESTMAP[idx(tx, ty)];", "  if (o === 13) { const s = stallSpr(TOWNMAP[idx(tx, ty)] - 1); ctx.drawImage(s.c, X + s.dx, Y + s.dy); return; }\n  if (o === 11) { const c = CHESTMAP[idx(tx, ty)];")
# los ids de las formas de espíritu llevan ':' (eco:av), así que la acción se corta solo en el primer ':'
rep("  const [k, v] = a.split(':'); sfx('ui');", "  const i_ = a.indexOf(':'), k = i_ < 0 ? a : a.slice(0, i_), v = i_ < 0 ? undefined : a.slice(i_ + 1); sfx('ui');")
# ---------- zombis y el Conde Morvane (src/zombis.js y los dibujos de herramientas/zombis.py) ----------
ZB = open(os.path.join(D, 'src/zombis.js'), encoding='utf-8').read()
_zs = os.path.join(D, 'sprites', 'zombis.json')
ZSPR = open(_zs, encoding='utf-8').read() if os.path.exists(_zs) else '{}'
a = s.index('// ================= audio 8 bits'); s = s[:a] + 'const ZOMBIS_SPR = ' + ZSPR.strip() + ';\n' + ZB.rstrip() + '\n' + s[a:]
AT = '\n'.join(open(os.path.join(D, 'src', f), encoding='utf-8').read() for f in ['atuendos.js', 'vecinos.js', 'musica.js', 'rivales.js', 'capitulos.js', 'historia.js', 'entorno.js', 'epico.js', 'combos.js', 'animacion.js'])
# ---------- el mundo del Eclipse: cinco países (src/mundo.js y los dibujos de herramientas/mundo_sprites.py) ----------
_ms = os.path.join(D, 'sprites', 'mundo.json')
AT += '\nconst MUNDO_SPR = ' + (open(_ms, encoding='utf-8').read().strip() if os.path.exists(_ms) else '{}') + ';\n' + open(os.path.join(D, 'src', 'mundo.js'), encoding='utf-8').read() + '\n' + open(os.path.join(D, 'src', 'esferas.js'), encoding='utf-8').read()
# números de daño: saltan grandes al salir y se desvían un poco (no en modo ahorro)
rep("for (const n of nums) { n.y -= 22 * dt; n.life -= dt; }", "for (const n of nums) { n.y -= 22 * dt; n.x += (n.vx || 0) * dt * n.life; n.life -= dt; }")
rep("ctx.scale(s, s); drawTxt(n.txt, 0, 0, n.col); ctx.restore(); } else drawTxt(n.txt, n.x, n.y, n.col); }",
    "ctx.scale(s, s); drawTxt(n.txt, 0, 0, n.col); ctx.restore(); } else { const s = PERF.eco ? 1 : 1 + Math.max(0, n.life - .72) * 3.2; if (s > 1.02) { ctx.save(); ctx.translate(Math.round(n.x), Math.round(n.y)); ctx.scale(s, s); drawTxt(n.txt, 0, 0, n.col); ctx.restore(); } else drawTxt(n.txt, n.x, n.y, n.col); } }")
# cadena de 4 golpes con el Aliento (izquierdo, derecho, izquierdo, gancho); el resto sigue con 3
rep("else { P.combo = T - (P.lastA || -9) < wt.cd + .5 ? (P.combo || 0) % 3 + 1 : 1; if (P.combo === 3) { m = 1.45 + .15 * skR('cmb'); kbm = 1.8; big = 1; } }",
    "else { const nC = n.type === 'aliento' ? 4 : 3; P.combo = T - (P.lastA || -9) < wt.cd + .5 ? (P.combo || 0) % nC + 1 : 1; if (P.combo === nC) { m = (nC === 4 ? 1.55 : 1.45) + .15 * skR('cmb'); kbm = 1.8; big = 1; } else if (nC === 4) m = CADENA[P.combo - 1].m; }")
rep("Tres toques seguidos hacen un combo y el tercero pega más fuerte.", "Con el Aliento, cuatro toques seguidos hacen la cadena jab, directo, codazo y remate (tu espíritu suelta una ráfaga corta y Rocco cierra con un gancho). Con la Órbita: curva, rebote, remolino y remate doble. Justo después del gancho, la Ráfaga o la Técnica del espíritu se enlazan: el espíritu pega 25% más unos segundos y sale el nombre del combo. Si atacas mientras ruedas o justo al terminar, Rocco salta con el Puño Ascendente: pega el doble, lanza a los zombis por el aire y también se enlaza con el espíritu.")
# cámara lenta de los remates y tecla V para la fusión
rep("let dt = rdt; if (HS > 0) { HS -= rdt; dt = rdt * .06; }", "let dt = rdt; if (HS > 0) { HS -= rdt; dt = rdt * .06; } if (EPIC > 0) dt *= .3;")
# música compuesta: segunda voz y acordes largos
rep("const a = tr.arp[s]; if (a) tone(t, midiF(a.m + 12), sd * .8, 'square', .06, AU.mg);", "const a = tr.arp[s]; if (a) tone(t, midiF(a.m + 12), sd * .8, 'square', .06, AU.mg); const l2 = tr.lead2 && tr.lead2[s]; if (l2) tone(t, midiF(l2.m), sd * l2.len * .95, 'sawtooth', .07, AU.mg); const pd = tr.pad && tr.pad[s]; if (pd) for (const m of pd.ms) tone(t, midiF(m), sd * pd.len * .98, 'sawtooth', .035, AU.mg);")
rep("const musDun = () => DUN && TRK2['md' + DUN.z] ? 'md' + DUN.z : 'mazmorra';", "const musDun = () => (DUN && musDunEsp()) || (DUN && TRK2['md' + DUN.z] ? 'md' + DUN.z : 'mazmorra');")
a = s.index('// ================= audio 8 bits'); s = s[:a] + AT.rstrip() + '\n' + s[a:]
for _v, _n in [("{ n: 'Sello de Umbra', t: k < 4 ? 'Una barrera de sombra cierra", "{ n: 'Sello de Morvane', t: k < 4 ? 'Una barrera de niebla roja cierra"),
               ("'Una barrera de sombra cierra el camino al Santuario", "'Una barrera de niebla roja cierra el camino al Santuario"),
               ("'Umbra sigue aquí. Acércate al altar y enfréntalo.'", "'El Conde Morvane sigue aquí. Acércate al altar y enfréntalo.'"),
               ("'Vence otra vez a Umbra para abrir la siguiente.'", "'Vence otra vez al Conde Morvane para abrir la siguiente.'"),
               ("Entonces que Umbra se prepare", "Entonces que ese Conde se prepare"),
               ("' ya no tiene sombra. Te rodea", "' ya está libre de la mordida. Te rodea"),
               ("'La sombra se deshace en mil chispas.", "'La niebla roja se deshace en mil chispas."),
               ("'Las raíces de la Raízmadre curaban a medio valle. Ojalá vuelvan a ser buenas.'", "'Las raíces del primer árbol curaban a medio valle, antes de que mordieran a su guardiana.'"),
               ("'Si el viento sopla del sur, el Coloso de Caelmor canta. O canturreaba, antes.'", "'Si el viento sopla del sur, se oye la armadura de Sir Osario rechinar en las ruinas.'"),
               ("'Dicen que la Sierpe de Magma nada en la lava como yo en el río.'", "'Dicen que el Verdugo de Magma camina sobre la lava como yo por la plaza.'"),
               ("Los guardianes, sellos y reliquias vuelven, y los monstruos son mucho más fuertes", "Los lugartenientes, sellos y reliquias vuelven, y los zombis son mucho más fuertes")]:
    rep(_v, _n)
s = s.replace('monstruos', 'zombis').replace('monstruo', 'zombi').replace('Monstruos', 'Zombis')
# ---------- historia con más drama: el linaje Valente ----------
rep("Entonces que ese Conde se prepare, porque no pienso pararme a medias.", "Si el Conde quiere la sangre de los Valente... ¡que venga a buscarla! Pero te lo advierto, Conde: ¡yo voy primero!")
rep("¿Sientes ese frío en la espalda? Cuando la Llama se apagó, algo despertó dentro de ti: un espíritu de combate. Se llama Eco Pálido y aparece detrás de ti cuando peleas.", "¿Sientes ese escalofrío en la espalda? Es la herencia de los Valente: un espíritu de combate que despierta en la noche más oscura. Se llama Eco Pálido... y fíjate bien en él, porque guarda un secreto de cien años.")
rep("<p>Rocco derrotó al Conde Morvane y reencendió la Llama con los cinco fragmentos y las cinco reliquias. Los cinco pueblos están a salvo.</p>", "<p>Rocco Valente terminó lo que su bisabuelo empezó hace cien años: derrotó al Conde Morvane, reencendió la Llama y unió las dos mitades del sello. Los cinco pueblos están a salvo.</p>")
# ---------- nombres y claves propias ----------
rep("const SKEY = 'ecosAlba_v3', OLDKEY = 'ecosAlba_v1';", "const SKEY = 'destinoInd_v1', OLDKEY = 'destinoInd_v0';")
s = s.replace("'ecosAlba_", "'destinoInd_")
rep("PEER_PRE = 'ecosdelalba-'", "PEER_PRE = 'destinoindomable-'")
s = s.replace('Ecos del Alba', NAME).replace("'ecos-del-alba-nv'", "'destino-indomable-nv'")
s = re.sub(r'\bNilo\b', 'Rocco', s)
# ---------- esferas, fusión y nivel máximo 400 (src/esferas.js) ----------
rep("v2: 1, mt: w.mt === undefined ? undefined", "v2: 1, bola: typeof w.bola === 'string' ? w.bola : undefined, mt: w.mt === undefined ? undefined")
rep("MLVLMAX = 40;", "MLVLMAX = 400;")
rep("const mNeed = l => Math.floor(16 * Math.pow(l, 1.45));", "const mNeed = l => l < 40 ? Math.floor(16 * Math.pow(l, 1.45)) : Math.floor(16 * Math.pow(40, 1.45) * (.5 + (l - 40) * .0009));")
rep("const wNeed = w => Math.floor(28 * Math.pow(w.lvl, 1.55) * (1 + .4 * node(w).tier));", "const wNeed = w => Math.floor(28 * Math.pow(Math.min(w.lvl, 25), 1.55) * (1 + .4 * node(w).tier) * (w.lvl <= 25 ? 1 : .5 + (w.lvl - 25) * .0008));")
rep("m.st[st] = (m.st[st] | 0) + n; m.pts -= n;", "const n2 = Math.min(n, MSTMAX - (m.st[st] | 0)); if (n2 <= 0) { toast('Ese atributo ya llegó al máximo (' + MSTMAX + ')'); return; } m.st[st] = (m.st[st] | 0) + n2; m.pts -= n2;")
# ---------- textos fijos del mundo del Eclipse ----------
for _v, _n in [("{ n: 'Sello de Morvane', t: k < 4 ? 'Una barrera de niebla roja cierra", "{ n: 'Sello del Eclipse', t: k < 4 ? 'Una barrera de sombra negra cierra"),
               ("'Una barrera de niebla roja cierra el camino al Santuario del Alba.", "'Una barrera de sombra negra cierra el camino a la Ciudadela del Eclipse."),
               ("'El Conde Morvane sigue aquí. Acércate al altar y enfréntalo.'", "'El Sol Negro sigue aquí. Acércate al altar y enfréntalo.'"),
               ("'Vence otra vez al Conde Morvane para abrir la siguiente.'", "'Vence otra vez al Sol Negro para abrir la siguiente.'"),
               ("La Llama arde alta sobre el altar. El valle duerme tranquilo.", "La Llama arde alta sobre el altar. El sol brilla otra vez sobre los cinco países."),
               ("'Los caminos forman una ruta de cinco pueblos. Cada uno tiene su mazmorra, y el sello hacia el siguiente pueblo solo se rompe al liberar a su guardián.'", "'Tu viaje cruza cinco países: Inglaterra, Japón, Italia, Egipto y Estados Unidos. En cada uno, un Heraldo de la Orden guarda una caverna, y el sello hacia el país siguiente solo se rompe al vencerlo.'"),
               ("Las cinco son necesarias para reencender la Llama en el Santuario del Alba.'", "Las cinco son necesarias para encender la Llama del Alba en la Ciudadela del Eclipse, donde espera el Sol Negro.'"),
               ("'El valle cambió, pero tú conservas tu nivel, tus armas y tu bolsa. El camino empieza otra vez desde Alba.'", "'El mundo cambió, pero tú conservas tu nivel, tus armas y tu bolsa. El camino empieza otra vez desde Wexmoor.'"),
               ("Es la herencia de los Valente: un espíritu de combate que despierta en la noche más oscura. Se llama Eco Pálido... y fíjate bien en él, porque guarda un secreto de cien años.'", "Es la herencia de los Valente: un espíritu de combate que despierta en la noche más oscura. Se llama Eco Pálido. Tu padre tenía uno igual.'"),
               ("'Ahora es débil y tímido. Pero cada guardián que liberes en el fondo de su caverna dejará su alma contigo y despertará en ti un espíritu nuevo, mucho más fuerte.'", "'Ahora es débil y tímido. Pero cada Heraldo que venzas en el fondo de su caverna soltará el espíritu que robó, y ese espíritu se quedará contigo, mucho más fuerte.'"),
               ("'Un espíritu detrás de mí... Bien. Si el Conde quiere la sangre de los Valente... ¡que venga a buscarla! Pero te lo advierto, Conde: ¡yo voy primero!'", "'Un espíritu detrás de mí... Si el Sol Negro sabe algo de papá, voy a cruzar el mundo para preguntárselo. ¡A puñetazos, si hace falta!'"),
               ("La Llama del Alba vuelve a arder</h2><p>Rocco Valente terminó lo que su bisabuelo empezó hace cien años: derrotó al Conde Morvane, reencendió la Llama y unió las dos mitades del sello. Los cinco pueblos están a salvo.</p>", "El sol vuelve a salir</h2><p>Rocco Valente cruzó cinco países, venció a los Heraldos de la Orden del Eclipse y sacó a Nadir del cuerpo de su padre. Leandro Valente volvió a casa, y el sol brilla otra vez.</p>"),
               ("<h2>Mapa del valle</h2>", "<h2>Mapa del mundo</h2>"),
               ('<div class="sub">Un RPG de espíritus de combate: vence a los jefes de las cavernas y despierta espíritus cada vez más fuertes</div>', '<div class="sub">Un RPG de espíritus de combate: cruza cinco países y detén a la Orden del Eclipse</div>')]:
    rep(_v, _n)
s = s.replace('al Santuario del Alba', 'a la Ciudadela del Eclipse').replace('Santuario del Alba', 'Ciudadela del Eclipse')
s = s.replace('La Anciana Merel de Alba', 'Lady Ophelia, en Wexmoor,').replace('la Anciana Merel', 'Lady Ophelia').replace('La Anciana Merel', 'Lady Ophelia').replace('Anciana Merel', 'Lady Ophelia').replace('Tobin', 'Barnaby').replace('Dalia', 'Agnes')
s = s.replace(' en Alba', ' en Wexmoor').replace(' de Alba', ' de Wexmoor').replace(' a Alba', ' a Wexmoor')
for _v, _n in [('Puerto de Caelmor', 'Porto Veraldi'), ('Ruinas de Caelmor', 'Ruinas de Vallombra'), ('Caelmor', 'Vallombra'), ('Villa Hondura', 'Khemaru'), ('Hondura', 'Khemaru'),
               ('la Aldea Musgosa', 'Hanagiri'), ('Aldea Musgosa', 'Hanagiri'), ('el Refugio Nivaria', 'Silver Creek'), ('Refugio Nivaria', 'Silver Creek'), ('Cumbres Nivaria', 'Sierra de Silver Creek'),
               ('Bosque Susurro', 'Bosque de Kiriyama'), ('Pradera Verdeluz', 'Páramos de Wexmoor'), ('El Ermitaño Sol', 'La sheriff Martha'), ('Ermitaño Sol', 'Sheriff Martha')]:
    s = s.replace(_v, _n)
s = s.replace('zombis', 'eclipsados').replace('zombi', 'eclipsado').replace('Zombis', 'Eclipsados').replace('Zombi', 'Eclipsado')
assert 'ecosAlba' not in s and 'Guijarro' not in s
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(s)
print('ok', len(s))
