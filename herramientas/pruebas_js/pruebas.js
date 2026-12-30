// Pruebas automáticas de Destino Indomable. Las corre: python3 herramientas/pruebas.py
const fs = require('fs'), path = require('path');
module.exports = async (t) => {
  const D = JSON.parse(fs.readFileSync(process.env.DATOS, 'utf8'));
  const cierra = () => t.ev('for (let i=0;i<30 && dlgOpen;i++){ dq=[]; showPage(); } if (CAPON && !globalThis.__dejaCap) { CAPON.remove(); CAPON = null; updPause(); }');
  const sinErrores = (nombre) => { t.ok(nombre, t.errores.length === 0, t.errores.slice(0, 3).join('\n')); t.limpiar(); };
  const corre = (n) => { for (let i = 0; i < n; i++) { cierra(); t.frames(1); } };

  sinErrores('El juego carga sin errores');
  t.frames(30); sinErrores('La pantalla de título funciona');

  // ---------- partida nueva ----------
  t.ev('beginPlay(null)'); corre(300);
  sinErrores('Una partida nueva corre 5 segundos sin errores');
  t.ok('La partida nueva avanza el tiempo', t.ev('S.time') > 1, 'S.time = ' + t.ev('S.time'));
  t.ok('Rocco parte con Eco Pálido', t.ev("S.minions.length === 1 && MF[S.minions[0].f].type === 'eco'"), t.ev('JSON.stringify(S.minions)'));

  // ---------- guardado ----------
  t.ev('saveGame()'); const raw = t.store.get('destinoInd_v1');
  let g = null; try { g = JSON.parse(raw); } catch (e) { }
  t.ok('Guarda en la clave destinoInd_v1', !!g, raw ? raw.slice(0, 80) : 'no hay nada guardado');
  if (g) for (const k of ['lvl', 'xp', 'hp', 'gold', 'weapons', 'eq', 'inv', 'minions', 'mq', 'mq2', 'bosses', 'dun', 'relics', 'gear']) t.ok('El guardado tiene el campo ' + k, k in g, '');
  t.ok('Nada se guarda con la clave de Ecos del Alba', ![...t.store.keys()].some(k => k.startsWith('ecosAlba')), [...t.store.keys()].join(', '));

  // ---------- partida guardada con la versión anterior ----------
  const vieja = fs.readFileSync(path.join(__dirname, 'partida_antigua.json'), 'utf8');
  t.store.set('destinoInd_v1', vieja);
  t.ev('beginPlay(sanitize(readSave()))'); corre(240);
  sinErrores('Una partida de la versión anterior carga y corre sin errores');
  t.ok('La partida anterior conserva nivel, oro y espíritus (y devuelve 150 de oro por cada arma extra)', t.ev('S.lvl === 12 && S.gold === 1430 + 150 && S.minions.length === 3 && !!S.bosses.b1 && !!S.bosses.b2'), t.ev('JSON.stringify({lvl:S.lvl,gold:S.gold,m:S.minions.length,b:S.bosses})'));
  t.ok('Las armas de la partida anterior pasan a ser el Aliento del Alba ya aprendido', t.ev("S.weapons.length === 1 && S.weapons[0].id === 'aliento0' && S.weapons[0].s.atq === 6 && S.styl.aliento === 1 && !S.styl.orbita"), t.ev('JSON.stringify({w:S.weapons,st:S.styl})'));
  t.ok('La partida anterior conserva el espíritu de apoyo', t.ev('S.mq2 >= 0 && S.mq2 !== S.mq'), 'mq ' + t.ev('S.mq') + ' mq2 ' + t.ev('S.mq2'));
  t.ok('Los espíritus ya despertados pasan a un camino y reciben sus puntos de atributo', t.ev("S.minions[0].f === 'eco:v' && S.minions[0].st.vel === 8 && S.minions[0].pts === 2 * 13 - 8 && S.minions[1].f === 'vendaval0' && S.minions[1].pts === 16"), t.ev('JSON.stringify(S.minions)'));

  // ---------- partida con el árbol de estilos anterior (14 formas) ----------
  t.ev("(() => { const g = JSON.parse(localStorage.getItem('destinoInd_v1')); g.weapons = [{ id: 'aliento10', lvl: 7, xp: 3, pm: 2, dur: 160, s: { atq: 50, f: 30, h: 0, r: 0, v: 0, l: 25 } }, { id: 'orbita4', lvl: 3, xp: 0, pm: 0, dur: 125, s: { atq: 20, f: 0, h: 0, r: 0, v: 0, l: 0 } }]; g.styl = { aliento: 1, orbita: 1 }; g.eq = 1; localStorage.setItem('destinoInd_v1', JSON.stringify(g)); })()");
  t.ev('beginPlay(sanitize(readSave()))'); corre(60);
  sinErrores('Una partida con el árbol de estilos anterior carga sin errores');
  t.ok('Las formas del árbol anterior pasan al camino de ataque, a la misma altura', t.ev("S.weapons[0].id === 'aliento' + pathIdx([1, 1, 1]) && S.weapons[1].id === 'orbita' + pathIdx([1, 1]) && S.weapons[0].s.atq === 50 && S.weapons[0].s.f === 30 && S.weapons[0].s.vel === 0 && S.weapons[0].pm === 2 && S.eq === 1"), t.ev('JSON.stringify(S.weapons)'));
  t.ev('saveGame(); beginPlay(sanitize(readSave()))'); corre(10);
  t.ok('Al guardar y volver a cargar no se vuelven a mover las formas', t.ev("S.weapons[0].id === 'aliento' + pathIdx([1, 1, 1]) && S.weapons[1].id === 'orbita' + pathIdx([1, 1])"), t.ev('JSON.stringify(S.weapons.map(w => w.id))'));

  // ---------- estilos de lucha y maestros ----------
  t.ev('beginPlay(null)'); corre(30);
  t.ok('Rocco empieza con los puños del Aliento del Alba, sin la respiración aprendida', t.ev("S.weapons.length === 1 && node(W()).type === 'aliento' && !alOn() && !hasSty('orbita')"), t.ev('JSON.stringify({w:S.weapons.map(w=>w.id),st:S.styl})'));
  t.ok('Solo quedan los dos estilos (ninguna arma vieja)', t.ev("Object.keys(WTYPES).join(',')") === 'aliento,orbita' && t.ev('Object.keys(WEAP).length') === 170, t.ev("Object.keys(WTYPES).join(',')"));
  t.ok('El Maestro Tadeo y Valka están en Alba, junto a la gente de cada pueblo', t.ev("['tadeo','valka'].every(id => npcs.some(n => n.id === id && n.town === 0)) && [0,1,2,3,4].every(ti => npcs.filter(n => n.town === ti && n.role === 'gente').length >= 1)"), t.ev("npcs.map(n => n.id + ':' + n.town).join(' ')"));
  t.ok('Los maestros están en un lugar donde se puede caminar', t.ev("npcs.filter(n => n.role === 'maestro' || n.role === 'gente').every(n => boxFree(n.x, n.y, 3))"), t.ev("npcs.filter(n => (n.role === 'maestro' || n.role === 'gente') && !boxFree(n.x, n.y, 3)).map(n => n.id).join(',')"));
  // se cierra como lo haría el jugador: tocando páginas y, al final, el último botón de opción
  const comoJugador = () => t.ev("for (let i = 0; i < 40 && dlgOpen; i++) { const p = dq[0]; if (p && p.o) { const f = p.o[p.o.length - 1][1]; dq = []; $('dlg').classList.add('hidden'); dlgOpen = false; dEnd = null; updPause(); if (f) f(); } else advDialog(); }");
  t.ev("talk(npcs.find(n => n.id === 'tadeo'))"); comoJugador(); corre(5);
  t.ok('El Maestro Tadeo enseña el Aliento del Alba', t.ev('alOn() && P.al > 0'), t.ev('JSON.stringify(S.styl)'));
  t.ev("talk(npcs.find(n => n.id === 'valka'))"); comoJugador(); corre(5);
  t.ok('Valka enseña la Órbita de Acero y la deja en uso', t.ev("hasSty('orbita') && node(W()).type === 'orbita' && S.weapons.length === 2"), t.ev('JSON.stringify(S.weapons.map(w=>w.id))'));
  // la esfera atraviesa, vuelve y pega a la ida y a la vuelta
  const abierto = t.ev(`(() => { for (let k = 0; k < 900; k++) { const x = (CX - 15 + (k % 30)) * 16 + 8, y = (CY - 15 + (k / 30 | 0)) * 16 + 8; let ok = true; for (let d = 0; d <= 150 && ok; d += 6) if (solidT(Math.floor((x + d) / 16), Math.floor(y / 16)) || !boxFree(x + d, y, 4)) ok = false; if (ok) { P.x = x; P.y = y; return true; } } return false; })()`);
  t.ok('Hay un lugar abierto en Alba para probar la esfera', abierto, '');
t.ev("enemies = []; DUN = null; boss = null; P.ang = 0; P.cd = 0; for (let i = 0; i < 3; i++) { const e = mkEnemy('babosa', 3, P.x + 30 + i * 18, P.y); e.hp = e.max = 9999; e.spd = 0; enemies.push(e); } input.atk = true;");
  t.frames(2);
  t.ok('La esfera sale al lanzarla', t.ev('!!BALL'), '');
  let vuelve = false; for (let i = 0; i < 150; i++) { t.ev('input.atk = false; for (const e of enemies) { e.x = e.hx || e.x; }'); t.frames(1); if (!t.ev('!!BALL')) { vuelve = true; break; } }
  t.ok('La esfera vuelve a la mano', vuelve, '');
  t.ok('La esfera atraviesa a los tres enemigos', t.ev('enemies.filter(e => e.max === 9999 && e.hp < 9999).length') === 3, t.ev('enemies.map(e => 9999 - e.hp).join(",")'));
  // cargada: gira en el extremo
  t.ev("enemies = []; P.ang = 0; P.cd = 0; P.chg = 1; input.atkHeld = false; combatInput(.016);"); let giro = false; for (let i = 0; i < 50 && !giro; i++) { t.frames(1); giro = t.ev("!!BALL && BALL.ph === 'giro'"); }
  t.ok('La esfera cargada se queda girando', giro, t.ev('BALL ? BALL.ph : "sin esfera"'));
  corre(120);
  // aliento: más daño, Puño del Alba
  t.ok('El botón táctil Estilo aparece con dos estilos', t.ev("hud(.016), !$('bX').classList.contains('hidden')"), '');
  t.ev("input.sx = true;"); t.frames(2);
  t.ok('Cambiar de estilo vuelve a los puños', t.ev("node(W()).type === 'aliento'"), '');

  // ---------- árbol de formas: 4, 16 y 64 ----------
  t.ok('Cada estilo tiene 85 formas: 4, luego 16 y 64 finales', t.ev("['aliento','orbita'].every(ty => { const ns = Object.values(WEAP).filter(n => n.type === ty); const by = k => ns.filter(n => n.tier === k).length; return ns.length === 85 && by(1) === 4 && by(2) === 16 && by(3) === 64; })"), '');
  t.ok('Cada forma que no es final se abre en 4 (una por atributo) y las finales no se abren', t.ev("Object.values(WEAP).every(n => n.tier < 3 ? n.children.length === 4 && new Set(n.children.map(c => TPL[WEAP[c].i].path[n.tier])).size === 4 : n.children.length === 0)"), '');
  t.ok('Las ramas nunca se juntan: cada forma viene de una sola', t.ev("Object.values(WEAP).every(n => n.parents.length === (n.tier ? 1 : 0))"), '');
  t.ok('Las 170 formas tienen nombres distintos', t.ev("new Set(Object.values(WEAP).map(n => n.name)).size === 170"), t.ev("Object.values(WEAP).map(n => n.name).filter((x, i, a) => a.indexOf(x) !== i).join(', ')"));
  t.ok('Ninguna evolución pide elementos, solo nivel y atributos', t.ev("Object.values(WEAP).every(n => Object.keys(n.req).every(k => ['lvl','vel','atq','ran','cri'].includes(k)))"), '');
  t.ok('Ataque + ataque pide más ataque que ataque + rango', t.ev("WEAP['aliento' + pathIdx([1, 1])].req.atq > WEAP['aliento' + pathIdx([1, 2])].req.atq && WEAP['aliento' + pathIdx([1, 2])].req.ran > 0"), '');
  t.ev("S.eq = 0; menuW = 0; W().pm = 3; W().s.vel = 0; XACTS.pt('vel'); XACTS.pt('vel')");
  t.ok('Un punto de mejora suma 3 al atributo elegido', t.ev("W().s.vel === 6 && W().pm === 1"), t.ev('JSON.stringify(W())'));
  t.ev("W().lvl = 5; W().s.vel = 10; evolve(W(), 'aliento' + pathIdx([0]))");
  t.ok('Con nivel y velocidad, el aliento evoluciona por la rama de velocidad', t.ev("W().id === 'aliento' + pathIdx([0]) && W().lvl === 1"), t.ev('W().id'));
  t.ev("W().lvl = 8; W().s.vel = 30; W().s.ran = 12; evolve(W(), 'aliento' + pathIdx([0, 2]))");
  t.ok('Velocidad + rango se abre desde velocidad', t.ev("W().id === 'aliento' + pathIdx([0, 2])"), t.ev('W().id'));
  t.ok('La velocidad acorta la espera entre golpes y el rango alarga los puños', t.ev("velMul(W()) > 1.1 && ranPx(W()) > 2"), t.ev('[velMul(W()), ranPx(W())].join()'));
  t.ok('El árbol muestra el camino elegido y sus 4 formas siguientes', t.ev("(() => { treeType = 'aliento'; menuW = 0; menuNode = W().id; const h = tabArbol(); return (h.match(/class=\"node/g) || []).length === 13 && h.includes(WEAP['aliento' + pathIdx([0, 2, 3])].name); })()"), t.ev("(tabArbol().match(/class=\"node/g) || []).length"));
  t.ok('El menú de estilos permite repartir puntos en los 4 atributos', t.ev("(() => { const h = tabArmas(); return ['pt:vel','pt:atq','pt:ran','pt:cri'].every(k => h.includes(k)); })()"), '');

  // ---------- vestuario, poses y grito de ráfaga ----------
  t.ok('Rocco empieza con el abrigo, copete y tinte de siempre', t.ev("S.look.at === 'indomable' && S.look.pe === 'copete' && S.look.ti === 'azul' && HERO1.pe === 'copete'"), t.ev('JSON.stringify(S.look)'));
  t.ok('La pestaña Vestuario muestra atuendos, peinados y tintes con su vista previa', t.ev("(() => { const h = tabModa(); return Object.keys(ATUENDOS).concat(Object.keys(PEINADOS), Object.keys(TINTES)).every(k => h.includes('.' + k + '\"') || h.includes('En uso')) && h.includes('Comprar'); })()"), '');
  t.ev("S.gold = 2000; P.x = CX * 16 + 8; P.y = (CY + 2) * 16 + 8"); corre(5);
  t.ev("menuAct('look:at.carmesi'); menuAct('look:pe.rizos'); menuAct('look:ti.platino')");
  t.ok('Comprar en el pueblo cobra el oro y Rocco cambia de atuendo, peinado y tinte', t.ev("S.gold === 2000 - 400 - 300 - 120 && S.look.at === 'carmesi' && HERO1.shirt === ATUENDOS.carmesi.pal.shirt && HERO1.pe === 'rizos' && HERO1.hair === TINTES.platino.c[0]"), t.ev('JSON.stringify({g: S.gold, l: S.look, sh: HERO1.shirt, pe: HERO1.pe})'));
  t.ev("menuAct('look:at.indomable'); menuAct('look:at.carmesi')");
  t.ok('Volver a usar lo que ya compraste no cobra de nuevo', t.ev("S.gold === 2000 - 820 && S.look.at === 'carmesi'"), t.ev('S.gold'));
  t.ev("saveGame(); beginPlay(sanitize(readSave()))"); corre(5);
  t.ok('El vestuario se guarda en la partida', t.ev("S.look.at === 'carmesi' && S.look.pe === 'rizos' && S.lookOwn['at.carmesi'] && HERO1.shirt === ATUENDOS.carmesi.pal.shirt"), t.ev('JSON.stringify(S.look)'));
  t.ok('Las 6 poses, todos los peinados y atuendos se dibujan sin errores de frente, de lado y de espaldas', t.ev("(() => { try { for (const a in ATUENDOS) for (const p in PEINADOS) for (const d of [0, 1, 2, 3]) { heroJ(50, 50, d, 1, lookPal({ at: a, pe: p, ti: 'fuego' }, HERO1), false, 0); } for (let k = 0; k < 6; k++) { P.poseK = k; P.vicPose = k === 5 ? 1 : 0; heroJ(50, 50, 0, 0, HERO1, false, 1); } P.vicPose = 0; return true; } catch (e) { return String(e); } })()") === true, '');
  t.ev("P.vicPose = 0; P._nb = Object.keys(S.bosses).length; S.bosses.b1 = 1"); corre(3);
  t.ok('Al vencer a un jefe Rocco hace su pose de victoria', t.ev("P.vicPose > 0 && P.pose === 1 && heroPoseK() === 5 && nums.some(n => n.txt === '¡INDOMABLE!')"), t.ev('[P.vicPose, P.pose].join()'));
  t.ev("delete S.bosses.b1; P.vicPose = 0; S.minions = []; S.mq = -1; giveMin('vendaval', true); spawnMin(); nums.length = 0; P.en = 100; GRITO_ON = true; input.gb = true"); corre(40);
  t.ok('Durante la ráfaga el espíritu grita su palabra en ritmo', t.ev("nums.filter(n => n.txt === '¡DALE!').length >= 3"), t.ev("nums.map(n => n.txt).slice(0, 8).join(' ')"));
  t.ev("input.gb = false"); corre(20); t.ev("menuAct('grito'); nums.length = 0; P.en = 100; input.gb = true"); corre(30); t.ev("input.gb = false");
  t.ok('El grito se puede apagar en Ajustes', t.ev("!GRITO_ON && !nums.some(n => n.txt === '¡DALE!') && tabAjustes().includes('Grito de ráfaga: no')"), t.ev("nums.map(n => n.txt).slice(0, 5).join(' ')"));
  t.ev("menuAct('grito'); S.minions = []; S.mq = -1; MIN = null"); corre(5);

  // ---------- puñetazo del Aliento y pose de señalar ----------
  const _r1 = t.ev("(() => { try { const w = newWeapon('aliento0'); for (let k = 0; k < 8; k++) for (const p of [.1, .4, .8]) { drawSwing({ t: p * .26, dur: .26, ang: k * Math.PI / 4, type: 'aliento', col: '#d8a860' }, 50, 50, w); drawSwing({ t: p * .34, dur: .34, ang: k * Math.PI / 4, type: 'aliento', col: '#ffe9a0', alba: 1, big: 2 }, 50, 50, w); } return !!PUNOC['#d8a860|'] && !!PUNOC['#ffd23a|#ffd23a']; } catch (e) { return String(e); } })()"); t.ok('El golpe del Aliento dibuja un puño de verdad en todas las direcciones, sin errores', _r1 === true, String(_r1));
  const _r2 = t.ev("(() => { try { const Q = { x: 50, y: 50, dir: 2, fr: 0, swing: { t: .05, dur: .26, ang: 0, type: 'aliento' } }; auraAliento(Q, 50, 50); const sin = auraAl({ swing: { t: .05, dur: .26, type: 'orbita' } }); return auraAl(Q) > .8 && sin === 0 && auraAl({}) === 0; } catch (e) { return String(e); } })()");
  t.ok('Al golpear con el Aliento, Rocco se envuelve en un aura y se dibuja sin errores', _r2 === true, String(_r2));
  t.ok('El aura fusiona los colores de los elementos del Aliento, sin alternar, y es dorada si no tiene', t.ev("(() => { const m = auraCol({ s: { f: 10, h: 10 } }), T0 = T; T += .4; const m2 = auraCol({ s: { f: 10, h: 10 } }); T = T0; return auraCol({ s: {} }) === '#ffd23a' && auraCol({ s: { h: 12 } }) === ELC.h && m === m2 && m !== ELC.f && m !== ELC.h && m === '#b7a09e'; })()"), t.ev("auraCol({ s: { f: 10, h: 10 } })"));
  t.ok('Al golpear, Rocco se adelanta y abre las piernas', t.ev("(() => { const Q = { fr: 0, swing: { t: .1, dur: .26, ang: 0, type: 'aliento' } }; return golpeDX(Q) > 0 && golpeFr(Q) === 1; })()"), '');
  t.ev("S.minions = []; S.mq = -1; giveMin('eco', true); spawnMin(); P.swing = null; P.en = 100; input.gb = true"); corre(6);
  t.ok('Mientras el espíritu lanza la Ráfaga, Rocco señala hacia donde ataca', t.ev("P.bar > 0 && apunta(P)"), t.ev('[P.bar, P.apunta].join()'));
  t.ev("input.gb = false"); corre(30); t.ev("P.spCd = 0; input.gsDown = true"); corre(1); t.ev("input.gsUp = true"); corre(2);
  t.ok('Al usar la Técnica, Rocco también señala un momento', t.ev("(P.apunta || 0) > 0 && apunta(P)"), t.ev('P.apunta'));
  t.ok('La pose de señalar se dibuja sin errores', t.ev("(() => { try { for (let k = 0; k < 8; k++) { P.ang = k * Math.PI / 4; apuntaEsp(P, 50, 50); } return true; } catch (e) { return String(e); } })()") === true, '');
  t.ev("S.minions = []; S.mq = -1; MIN = null; P.apunta = 0"); corre(3);

  // ---------- balance: tope de materiales, despertares y oro del tablón ----------
  t.ok('Fundir materiales tiene tope por forma y sube al evolucionar', t.ev("(() => { const w = newWeapon('aliento0'); w.s.f = 0; w.mt = 0; S.inv.ascua = 20; for (let i = 0; i < 20; i++) applyMat(w, 'ascua'); const a = w.s.f, m1 = w.mt; w.id = 'aliento' + pathIdx([1]); for (let i = 0; i < 20; i++) applyMat(w, 'ascua'); delete S.inv.ascua; return a === 15 && m1 === 15 && w.s.f === 30 && w.mt === 30; })()"), t.ev("JSON.stringify(S.inv)"));
  t.ok('Una partida vieja con más elementos que el tope los conserva, pero no funde más', t.ev("(() => { const w = newWeapon('aliento0'); w.s.f = 40; delete w.mt; S.inv.ascua = 1; applyMat(w, 'ascua'); const ok = w.s.f === 40 && S.inv.ascua === 1; delete S.inv.ascua; return ok; })()"), '');
  t.ok('El espíritu despierta en Nv 8, 16 y 24', t.ev("MRANK.join() === '1,8,16,24' && gRankFor(8) === 1 && gRankFor(16) === 2 && gRankFor(24) === 3 && gRankFor(7) === 0"), t.ev('MRANK.join()'));
  t.ok('Los retos del tablón dan la mitad de oro que antes', t.ev("(() => { S.retos = null; const R_ = retosHoy(); return R_.l.every((o, i) => o.oro === 60 + i * 40 + fragCount() * 20); })()"), '');

  // ---------- rivales con espíritu, capítulos y música compuesta ----------
  t.ev("S.bosses = {}; S.lvl = 6; S.hp = maxHp(); npcs = npcs.filter(n => !n.rv); curZone = 1; DUN = null; boss = null; P.dead = false; P._rvt = 0");
  { let ok = false; for (let i = 0; i < 40 && !ok; i++) { t.ev("curZone = 1; P._rvt = 0; rivalTick()"); ok = t.ev("npcs.some(n => n.rvCamino && n.rv === 'rv1')"); if (!ok) t.ev("P.x += 24"); }
    t.ok('En la pradera aparece un rival con espíritu que te desafía', ok, t.ev("townHere() + ' ' + curZone")); }
  t.ev("{ const n = npcs.find(x => x.rvCamino); talk(n); }"); t.frames(2);
  t.ok('Al hablarle ofrece un duelo', t.ev("dlgOpen"), '');
  t.ev("dq = []; showPage(); { const r = RIVALES[0], n = { x: P.x + 40, y: P.y }; duelo(r, n); }"); cierra();
  t.ok('El duelo usa la barra de jefe y suena el tema del duelo', t.ev("!!boss && boss.b.id === 'rv1' && AU.want === 'duelo'"), t.ev("AU.want"));
  t.frames(30); t.ok('El rival y su espíritu se dibujan y pelean sin errores', t.errores.length === 0, t.errores.slice(0, 2).join(' | '));
  t.ev("boss.hp = 1; hitEnemy(boss, W(), 0, 50)"); t.frames(5); corre(120); cierra(); corre(60); cierra();
  t.ok('Al vencerlo se vuelve aliado y se muda al pueblo con su lección', t.ev("S.bosses.rv1 === 1 && npcs.some(n => n.id === 'aliado_rv1') && gearStat('spd') >= 6"), t.ev("JSON.stringify(S.bosses) + ' ' + gearStat('spd')"));
  t.ok('Las cinco lecciones suman lo que dicen', t.ev("(() => { const b0 = gearStat('def'), m0 = gearStat('mdmg'); S.bosses.rv3 = 1; S.bosses.rv4 = 1; const ok = gearStat('def') === b0 + 6 && gearStat('mdmg') === m0 + 10; delete S.bosses.rv3; delete S.bosses.rv4; return ok; })()"), '');
  t.ok('El capítulo va según los lugartenientes vencidos', t.ev("(() => { const b = S.bosses; S.bosses = {}; const a = capActual(); S.bosses = { b1: 1, b2: 1 }; const c = capActual(); S.bosses = { b1: 1, b2: 1, b3: 1, b4: 1, b5: 1 }; const f = capActual(); S.bosses = b; return a === 1 && c === 3 && f === 6; })()"), '');
  t.ev("if (CAPON) { CAPON.remove(); CAPON = null; updPause(); } S.capVisto = 0; P._capQ = 0; dq = []; if (dlgOpen) showPage(); globalThis.__dejaCap = true"); corre(150);
  t.ok('Sale la portada del capítulo con su villano, y el juego queda en pausa', t.ev("!!CAPON && S.capVisto === capActual() && paused"), t.ev("[S.capVisto, dlgOpen, !!SCENE, menuOpen, !!boss, P.dead, paused, P._capQ].join()"));
  t.ev("globalThis.__dejaCap = false; if (CAPON) { CAPON.remove(); CAPON = null; updPause(); }");
  t.ok('Los temas compuestos se arman con melodía, segunda voz y acordes', t.ev("(() => { addTracks(); const ks = ['esp_eco', 'esp_vendaval', 'esp_espina', 'esp_monarca', 'esp_furia', 'esp_instante', 'duelo', 'jb6', 'jb6_f']; return ks.every(k => TRK[k] && buildTrack(TRK[k]).lead.filter(Boolean).length >= 8) && buildTrack(TRK.jb6).pad.filter(Boolean).length === 4; })()"), '');
  t.ev("if (!curMin()) { giveMin('eco', true); }");
  t.ok('En la caverna suena el tema del espíritu al frente', t.ev("(() => { const d = DUN; DUN = { z: 1 }; const k = musDun(); DUN = d; return k === 'esp_' + MF[curMin().f].type; })()"), t.ev("(() => { const d = DUN; DUN = { z: 1 }; const k = musDun(); DUN = d; return k; })()"));
  t.ev("S.bosses = {}; boss = null; npcs = npcs.filter(n => !n.rv); S.capVisto = 6");

  // ---------- historia del linaje Valente, letras de sonido y entorno ----------
  t.ok('La historia cuenta lo del Sol Negro y la revelación del padre de Rocco', t.ev("STORY.intro.join(' ').includes('Leandro Valente') && STORY.freed[3].includes('El Sol Negro es tu padre') && STORY.final.some(p => p[0] === 'Leandro Valente') && CAPS[0].t === 'Niebla sobre Wexmoor' && CAPS[5].t === 'El Sol Negro'"), '');
  t.ok('Cada jefe tiene pensamientos de Rocco y un grito de furia', t.ev("BOSSES.concat([FINALB]).every(b => PENSAR[b.id] && PENSAR[b.id].length === 3)"), '');
  t.ev("S.bosses = {}; boss = null; DUN = { z: 1, fl: DFL[0], key: false, ret: [P.x, P.y], elite: false }; buildFloor(); enemies = []; P.x = DUN.bossRoom[0]; P.y = DUN.bossRoom[1] + 36"); corre(90);
  t.ev("if (boss) { boss.hp = boss.max * .5; }"); corre(30);
  t.ok('En plena pelea Rocco piensa en voz alta y flotan letras de sonido', t.ev("!!boss && boss._pens >= 1 && !!document.getElementById('pensar')"), t.ev("String(!!boss) + ' ' + (boss && boss._pens)"));
  t.ev("boss = null; $('bossbar').classList.add('hidden'); DUN = null; enemies = []; dropDunChunks()"); corre(5);
  t.ok('El entorno con colores de zona se dibuja sin errores', t.errores.length === 0, t.errores.slice(0, 2).join(' | '));

  // ---------- cámara épica, fusión y cartas ----------
  t.ev("if (!curMin()) giveMin('eco', true); S.cartas = {}; DUN = { z: 1, fl: DFL[0], key: false, ret: [P.x, P.y], elite: false }; buildFloor(); enemies = []; P.x = DUN.bossRoom[0]; P.y = DUN.bossRoom[1] + 36"); corre(90);
  t.ev("if (boss) { boss.hp = 1; hitEnemy(boss, W(), 0, 5); }"); corre(3);
  t.ok('El remate de un jefe trae cámara lenta, zoom y el recuadro de Rocco', t.ev("EPIC > 0 && !!document.getElementById('epicBox') && $('c').style.transform.includes('scale')"), t.ev("[EPIC, !!boss].join()"));
  corre(240);
  t.ok('Después del remate la cámara vuelve a la normalidad', t.ev("EPIC <= 0 && !$('c').style.transform"), t.ev("String(EPIC)"));
  t.ok('El jefe vencido deja su carta en el álbum', t.ev("S.cartas.b1 === 1"), t.ev("JSON.stringify(S.cartas)"));
  t.ev("boss = null; $('bossbar').classList.add('hidden'); DUN = null; enemies = []; dropDunChunks(); dq = []; if (dlgOpen) showPage(); if (SCENE) SCENE = null"); corre(5);
  t.ok('Cada espíritu tiene su forma de fusión con nombre y colores propios', t.ev("Object.keys(MT).every(k => FUSIONES[k] && FUSIONES[k].n && FUSIONES[k].pal.shirt)"), '');
  t.ev("P.fus = 0; P.fusT = 0"); t.ev("fusCarga(99.5); fusCarga(1)");
  t.ok('La barra de fusión se llena peleando', t.ev("P.fus === 100"), t.ev("String(P.fus)"));
  t.ev("(() => { const a = gearStat('atk'); fusionar(); globalThis.__fa = [a, gearStat('atk')]; })()"); corre(30);
  t.ok('La fusión dura unos segundos y sube el daño', t.ev("fusOn() && P.fus === 0 && __fa[1] - __fa[0] === 30"), t.ev("JSON.stringify([P.fusT, P.fus, __fa])"));
  t.ev("(() => { const h = S.hp = maxHp(); P.inv = 0; hurtPlayer(40, P.x + 5, P.y); globalThis.__fd = h - S.hp; P.fusT = 0; P.inv = 0; S.hp = h; hurtPlayer(40, P.x + 5, P.y); globalThis.__nd = h - S.hp; S.hp = maxHp(); })()");
  t.ok('Fusionado, Rocco recibe menos daño', t.ev("__fd < __nd"), t.ev("[__fd, __nd].join()"));
  t.ev("P.fus = 100; fusionar(); P.fusT = .05"); corre(20);
  t.ok('Al terminar, la fusión se apaga sola', t.ev("!fusOn()"), '');
  t.ok('El álbum tiene cartas de zombis de cada zona, jefes, secretos y rivales', t.ev("(() => { armarCartas(); return COLECCIONES.every(c => cartasDe(c).length >= 1) && CORDEN.length >= 29; })()"), t.ev("COLECCIONES.map(c => c.id + ':' + cartasDe(c).length).join() + ' total ' + CORDEN.length"));
  t.ev("(() => { const z = cartasDe(COLECCIONES[2]); S.cartas = {}; globalThis.__a0 = gearStat('atk'); z.forEach(c => darCarta(c.id)); globalThis.__a1 = gearStat('atk'); })()");
  t.ok('Completar una colección da su bono permanente', t.ev("__a1 - __a0 === 4"), t.ev("[__a0, __a1].join()"));
  t.ok('El álbum se abre en el menú y dibuja las cartas', t.ev("(() => { const h = tabCartas(); return h.length > 500 && CORDEN.every(id => !S.cartas[id] || CARTAIMG[id] !== undefined); })()"), t.errores.slice(0, 2).join(' | '));
  t.ev("S.cartas = { b1: 2, zzz: 3 }; saveGame()"); t.ok('Las cartas se guardan en la partida', t.ev("sanitize(readSave()).cartas.b1 === 2"), '');
  t.ev("S.cartas = {}");
  sinErrores('Cámara épica, fusión y cartas sin errores');

  // ---------- cadena de puños y enlace con el espíritu ----------
  t.ev("(() => { if (!curMin()) giveMin('eco', true); if (!MIN) spawnMin(); const w0 = S.weapons, e0 = S.eq; globalThis.__w0 = [w0, e0]; S.weapons = [newWeapon('aliento0')]; S.eq = 0; enemies = [mkEnemy('babosa', 1, P.x + 14, P.y - 2)]; enemies[0].hp = enemies[0].max = 99999; P.dir = 3; P.cad = 0; P.cadT = 0; P.remate = null; globalThis.__ch = []; for (let i = 0; i < 3; i++) { P.cd = 0; P.lastA = T - .05; enemies[0].stun = 0; enemies[0].kx = 0; attack(false); __ch.push([P.combo, P.swing.mano, !!P.swing.codo, Math.round(P.cd * 100) / 100, Math.round(Math.abs(enemies[0].kx)), enemies[0].stun > 0]); } enemies[0].x = P.x + 14; enemies[0].y = P.y - 2; globalThis.__h3 = enemies[0].hp; P.cd = 0; P.lastA = T - .05; attack(false); globalThis.__rm = !!P.remate; })()");
  t.ok('Con el Aliento, la cadena es jab, directo, codazo y empieza el remate', t.ev("__ch.map(x => x[0]).join() === '1,2,3' && __ch[0][1] === -1 && __ch[1][1] === 1 && __ch[2][2] && __ch[0][3] < __ch[1][3] && __ch[1][4] > 0 && __ch[2][5] && __rm"), t.ev("JSON.stringify([__ch, __rm])"));
  for (let k = 0; k < 60 && t.ev("!!P.remate"); k++) { t.ev("enemies[0].x = P.x + 14; enemies[0].y = P.y - 2"); corre(1); }
  t.ok('En el remate el espíritu suelta su ráfaga corta y Rocco cierra con el gancho', t.ev("!P.remate && P.swing && P.swing.gancho && P.swing.remate && P.combo === 4 && enemies[0].hp < __h3"), t.ev("JSON.stringify([!!P.remate, P.swing && P.swing.gancho, P.swing && P.swing.remate, P.combo, __h3 - enemies[0].hp])"));
  t.ok('Los puñetazos que pegan suman a la cadena', t.ev("P.cad >= 4 && P.cadT > 0"), t.ev("String(P.cad)"));
  t.ok('Después del gancho queda abierta la ventana para enlazar al espíritu', t.ev("P.ganchoT > 0"), '');
  t.ev("(() => { const e = enemies[0], m = curMin(); e.inv = 0; e.invul = 0; let h = e.hp; minionHit(e, 100, null, 0, 0, false, 0, 0); globalThis.__sin = h - e.hp; gStartBarrage(m, false); h = e.hp; minionHit(e, 100, null, 0, 0, false, 0, 0); globalThis.__con = h - e.hp; gEndBarrage(m); })()");
  t.ok('La Ráfaga justo después del gancho se enlaza y el espíritu pega más', t.ev("P.enlT > 0 && __con > __sin && CADNOM === ENLACES[MF[curMin().f].type]"), t.ev("[P.enlT, __sin, __con, CADNOM].join()"));
  corre(5);
  t.ok('El contador de la cadena aparece en pantalla', t.ev("!!document.getElementById('cadena') && document.getElementById('cadena').style.opacity === '1'"), '');
  t.ok('Cada espíritu tiene su nombre de combo enlazado', t.ev("Object.keys(MT).every(k => ENLACES[k])"), '');
  t.ev("P.cd = 0; P.ganchoT = 0; P.enlT = 0; gSpecial(curMin())");
  t.ok('Sin gancho previo no hay enlace', t.ev("!(P.enlT > 0)"), '');
  corre(150);
  t.ok('La cadena se corta si pasa mucho rato sin pegar', t.ev("!P.cad && document.getElementById('cadena').style.opacity === '0'"), t.ev("String(P.cad)"));
  t.ev("S.weapons = __w0[0]; S.eq = __w0[1]; enemies = []");
  sinErrores('Cadena de puños y enlace sin errores');

  // ---------- animaciones con más movimiento ----------
  t.ev("PERF.eco = false; enemies = []; for (let i = 0; i < 6; i++) enemies.push(mkEnemy(i % 2 ? 'babosa' : 'liebre', 2, P.x + 30 + i * 8, P.y + (i - 3) * 6)); input.mx = 1; input.my = 0"); corre(60);
  t.ev("input.mx = 0; input.roll = true"); corre(2); t.ev("input.roll = false"); corre(40);
  t.ok('Rocco, el espíritu y los zombis se animan sin errores', t.errores.length === 0 && t.ev("P._lt > 0 && enemies.some(e => e._lt > 0)"), t.errores.slice(0, 2).join(' | '));
  t.ok('Al rodar Rocco deja estela y al terminar se aplasta un poco', t.ev("typeof ESTELA !== 'undefined' && (P._aterriza !== undefined)"), '');
  t.ev("(() => { const e = enemies[0]; killEnemy(e); globalThis.__mu = MUERTES.length; })()");
  t.ok('Un zombi vencido sale despedido y se deshace', t.ev("__mu >= 1"), t.ev("String(__mu)"));
  corre(60);
  t.ok('La animación de muerte termina sola', t.ev("MUERTES.length === 0"), t.ev("String(MUERTES.length)"));
  t.ev("num(P.x, P.y - 20, '12', '#fff')");
  t.ok('Los números de daño saltan y se desvían', t.ev("typeof nums[nums.length - 1].vx === 'number'"), '');
  t.ev("PERF.eco = true; (() => { const e = enemies[0]; if (e) killEnemy(e); })(); globalThis.__me = MUERTES.length"); corre(20);
  t.ok('En modo ahorro no hay muertes animadas ni estelas', t.ev("__me === 0"), t.ev("String(__me)"));
  t.ev("PERF.eco = false; enemies = []; input.mx = 0");
  sinErrores('Animaciones sin errores');

  // ---------- Puño Ascendente: rodar y atacar ----------
  t.ev("(() => { globalThis.__w1 = [S.weapons, S.eq]; S.weapons = [newWeapon('aliento0')]; S.eq = 0; enemies = [mkEnemy('babosa', 1, P.x + 58, P.y)]; enemies[0].hp = enemies[0].max = 99999; enemies[0].cd = 99; enemies[0].stun = 5; P.ang = 0; P.dir = 3; P.roll = 0; P.rollCd = 0; P.cd = 0; P.posRoll = 0; P._enRoll = 0; })()");
  t.ev("input.roll = true"); corre(1); t.ev("input.atk = true"); corre(1); t.ev("input.atk = false"); corre(20);
  t.ok('Rodar y atacar hace el Puño Ascendente: Rocco salta y el zombi sale volando', t.ev("!!globalThis.__asc || (enemies[0].hp < 99999 && enemies[0]._alza !== undefined)"), t.ev("[enemies[0].hp, enemies[0]._alza, P.salto, P.posRoll].join()"));
  t.ev("(() => { P.posRoll = .2; P.cd = 0; const e = enemies[0]; e.hp = 99999; e.stun = 0; e.invul = 0; e.x = P.x + 12; e.y = P.y; P.ang = 0; const h = e.hp; attack(false); globalThis.__ad = h - e.hp; globalThis.__as = [P.salto > 0, !!(P.swing && P.swing.upper), e.stun > 0, P.ganchoT > 0]; })()");
  t.ok('El Puño Ascendente pega, aturde y deja enlazar al espíritu', t.ev("__ad > 0 && __as.every(Boolean)"), t.ev("JSON.stringify([__ad, __as])"));
  t.ev("(() => { P.posRoll = 0; P._enRoll = 0; P.cd = 0; P.lastA = T - 5; attack(false); globalThis.__nu = !(P.swing && P.swing.upper); })()");
  t.ok('Sin rodar antes, atacar sigue siendo el puñetazo normal', t.ev("__nu"), '');
  t.ev("PERF.eco = true; P.posRoll = .2; P.cd = 0; attack(false)"); corre(30); t.ev("PERF.eco = false");
  t.ev("S.weapons = __w1[0]; S.eq = __w1[1]; enemies = []");
  sinErrores('Puño Ascendente sin errores, también en modo ahorro');

  t.ev("(() => { globalThis.__np = npcs; enemies = [mkEnemy('babosa', 2, P.x + 30, P.y), mkEnemy('liebre', 2, P.x - 30, P.y)]; globalThis.__ks = []; globalThis.__cp = conPose; conPose = function (x, y, sx, sy, k, dy, fn) { __ks.push(k); return __cp(x, y, sx, sy, k, dy, fn); }; PERF.eco = false; input.mx = 1; })()"); corre(40);
  t.ev("input.mx = 0; conPose = __cp; npcs = __np");
  t.ok('Nadie se inclina al caminar: ni Rocco, ni el espíritu, ni zombis, jefes o gente', t.ev("__ks.length > 0 && __ks.every(k => k === 0)"), t.ev("String(__ks.filter(k => k !== 0).length) + ' de ' + __ks.length"));

  // ---------- cadena de la Órbita: curva, rebote, remolino y remate doble ----------
  t.ev("(() => { for (let ty = 4; ty < WH - 10; ty++) for (let tx = 4; tx < MW - 16; tx++) { let ok = true; for (let yy = 0; yy < 8 && ok; yy++) for (let xx = 0; xx < 12 && ok; xx++) if (solidT(tx + xx, ty + yy)) ok = false; if (ok) { P.x = tx * 16 + 20; P.y = ty * 16 + 64; return; } } })()");
  t.ev("(() => { globalThis.__w2 = [S.weapons, S.eq]; S.weapons = [newWeapon('orbita0')]; S.eq = 0; enemies = []; BALL = null; BOLAS.length = 0; P.orbRet = -9; P.ocombo = 0; P.posRoll = 0; P._enRoll = 0; globalThis.__oc = []; })()");
  for (let k = 0; k < 4; k++) {
    t.ev("P.cd = 0; P.ang = 0; attack(false); __oc.push([P.ocombo, !!BALL.curva, BALL.rebotes || 0, !!BALL.remolino, BOLAS.length, !!BALL.choque])");
    for (let i = 0; i < 260 && t.ev("!!(BALL || BOLAS.length)"); i++) corre(1);
  }
  t.ok('La Órbita encadena curva, rebote, remolino y remate doble', t.ev("JSON.stringify(__oc) === JSON.stringify([[1,true,0,false,0,false],[2,false,2,false,0,false],[3,false,0,true,0,false],[4,true,0,false,1,true]])"), t.ev("JSON.stringify(__oc)"));
  t.ok('Las esferas vuelven a la mano después de la cadena', t.ev("!BALL && BOLAS.length === 0"), '');
  // rebote: dos zombis en fila diagonal, la esfera pega al primero y salta al segundo
  t.ev("(() => { enemies = [mkEnemy('babosa', 1, P.x + 40, P.y), mkEnemy('babosa', 1, P.x + 60, P.y + 40)]; for (const e of enemies) { e.hp = e.max = 99999; e.stun = 9; } P.orbRet = T; P.ocombo = 1; P.cd = 0; P.ang = 0; attack(false); })()");
  for (let i = 0; i < 60; i++) corre(1);
  t.ok('El rebote salta al zombi más cercano y le pega', t.ev("enemies[0].hp < 99999 && enemies[1].hp < 99999"), t.ev("enemies.map(e => e.hp + ':' + Math.round(e.x) + ',' + Math.round(e.y) + ':' + boxFree(e.x, e.y - 10, e.r)).join(' ') + ' P ' + Math.round(P.x) + ',' + Math.round(P.y)"));
  for (let i = 0; i < 260 && t.ev("!!(BALL || BOLAS.length)"); i++) corre(1);
  // remolino: un zombi a un lado del punto donde cae la esfera se acerca
  t.ev("(() => { enemies = []; P.orbRet = T; P.ocombo = 2; P.cd = 0; P.ang = 0; attack(false); globalThis.__rb = BALL; })()");
  for (let i = 0; i < 260 && t.ev("__rb.ph === 'ida'"); i++) corre(1);
  t.ev("(() => { const e = mkEnemy('babosa', 1, __rb.x, __rb.y + 6 + 34); e.hp = e.max = 99999; e.stun = 9; enemies = [e]; globalThis.__d0 = Math.hypot(e.x - __rb.x, e.y - __rb.y); })()");
  for (let i = 0; i < 45; i++) corre(1);
  t.ok('El remolino arrastra a los zombis hacia la esfera y les pega', t.ev("__rb.remolino && Math.hypot(enemies[0].x - __rb.x, enemies[0].y - __rb.y) < __d0 - 4 && enemies[0].hp < 99999"), t.ev("[__d0, Math.hypot(enemies[0].x - __rb.x, enemies[0].y - __rb.y), enemies[0].hp, __rb.ph, boxFree(enemies[0].x, enemies[0].y - 2, enemies[0].r), Math.round(P.x), Math.round(P.y), !!DUN, curZone, __rb.t, __rb.giro, paused].join()"));
  for (let i = 0; i < 260 && t.ev("!!(BALL || BOLAS.length)"); i++) corre(1);
  // remate doble: las dos esferas explotan donde se juntan
  t.ev("(() => { enemies = []; P.orbRet = T; P.ocombo = 3; P.cd = 0; P.ang = 0; attack(false); globalThis.__db = BALL; })()");
  for (let i = 0; i < 260 && t.ev("__db.ph === 'ida' && __db.t < __db.ida * .8"); i++) corre(1);
  t.ev("(() => { const e = mkEnemy('babosa', 1, __db.x0 + __db.R, __db.y0 + 12); e.hp = e.max = 99999; e.stun = 9; enemies = [e]; })()");
  for (let i = 0; i < 40; i++) corre(1);
  t.ok('El remate doble explota donde se juntan las dos esferas', t.ev("enemies[0].hp < 99999 && !__db.choque"), t.ev("[enemies[0].hp, __db.choque, __db.ph].join()"));
  for (let i = 0; i < 260 && t.ev("!!(BALL || BOLAS.length)"); i++) corre(1);
  t.ev("P.orbRet = T - 5; P.cd = 0; attack(false)");
  t.ok('Si pasa mucho rato, la cadena de la Órbita empieza de nuevo', t.ev("P.ocombo === 1"), t.ev("String(P.ocombo)"));
  for (let i = 0; i < 260 && t.ev("!!(BALL || BOLAS.length)"); i++) corre(1);
  t.ev("S.weapons = __w2[0]; S.eq = __w2[1]; enemies = []");
  sinErrores('Cadena de la Órbita sin errores');

  // ---------- vecinos rescatados y tablón de retos ----------
  t.ok('Cada caverna tiene un vecino atrapado en un piso normal', t.ev("RESCATES.every(r => { const fl = pisoRescate(r.z), f = floorMode(r.z, fl); return !f.relic && !f.elite && !f.last; }) && new Set(RESCATES.map(r => r.z)).size === 5"), '');
  t.ev("S.rescate = {}; enterDungeon(ENTR.find(e => e.z === 1), pisoRescate(1))"); corre(10);
  t.ok('En su piso aparece el vecino en una jaula, rodeado de zombis', t.ev("npcs.some(n => n.role === 'cautivo' && n.resc === 'pina') && enemies.filter(e => dist(e.x, e.y, npcs.find(n => n.role === 'cautivo').x, npcs.find(n => n.role === 'cautivo').y) < 80).length >= 1"), t.ev("npcs.filter(n => n.role === 'cautivo').length + ' cautivos, ' + enemies.length + ' zombis'"));
  t.ev("TALKN = null; talk(npcs.find(n => n.role === 'cautivo'))");
  t.ok('Con zombis cerca, el vecino pide que los saques primero', t.ev("!S.rescate.pina && dlgOpen && $('dlgText').textContent.includes('Sácalos primero')"), t.ev("$('dlgText').textContent"));
  t.ev("dq = []; $('dlg').classList.add('hidden'); dlgOpen = false; updPause(); enemies = []; TALKN = null; talk(npcs.find(n => n.role === 'cautivo'))"); cierra();
  t.ok('Sin zombis cerca, liberarlo funciona y la jaula desaparece', t.ev("S.rescate.pina === 1 && !npcs.some(n => n.role === 'cautivo')"), t.ev('JSON.stringify(S.rescate)'));
  t.ev("exitDungeon(); P.x = CX * 16 + 8; P.y = (CY + 2) * 16 + 8"); corre(80);
  t.ok('Pina se muda a Alba y cada día regala 2 pociones', t.ev("(() => { const n = npcs.find(q => q.id === 'pina'); if (!n || n.town !== 0) return false; const p0 = S.inv.pocion || 0; TALKN = null; talk(n); dq = []; $('dlg').classList.add('hidden'); dlgOpen = false; updPause(); const p1 = S.inv.pocion || 0; talk(n); dq = []; $('dlg').classList.add('hidden'); dlgOpen = false; updPause(); return p1 === p0 + 2 && (S.inv.pocion || 0) === p1; })()"), t.ev("JSON.stringify({n: npcs.filter(q => q.role === 'rescatado').map(q => q.id), p: S.inv.pocion})"));
  t.ev("S.rescate.fausto = 1; S.lookOwn['at.ambar'] = 1"); corre(70);
  t.ok('Fausto regala sus atuendos únicos, que no se pueden comprar', t.ev("S.lookOwn['at.ambar'] && !S.lookOwn['at.tormenta'] && tabModa().includes('Regalo de Fausto') && (() => { const g = S.gold; menuAct('look:at.tormenta'); return S.gold === g && S.look.at !== 'tormenta'; })()"), '');
  t.ev("S.retos = null"); 
  t.ok('El tablón tiene tres retos del día, distintos entre sí', t.ev("(() => { const r = retosHoy(); return r.dia === hoy() && r.l.length === 3 && new Set(r.l.map(o => o.k)).size === 3 && r.l[2].premio === 'ropa'; })()"), t.ev("JSON.stringify(retosHoy().l.map(o => o.d))"));
  t.ev("S.retos.l[0] = { k: 'todos', n: 3, p: 0, ok: 0, oro: 100, d: 'Vence a 3 zombis' }; S.retos.l[2] = { k: 'rafaga', n: 1, p: 0, ok: 0, oro: 200, d: 'Usa la Ráfaga', premio: 'ropa' }; for (let i = 0; i < 3; i++) { const e = mkEnemy('babosa', 1, P.x + 200, P.y); enemies.push(e); killEnemy(e); }");
  t.ok('Vencer zombis hace avanzar el reto', t.ev("S.retos.l[0].p === 3"), t.ev('S.retos.l[0].p'));
  t.ev("const g0 = S.gold; window.__g0 = g0; menuAct('reto:0')");
  t.ok('Cobrar el reto en el pueblo da el oro', t.ev("S.retos.l[0].ok === 1 && S.gold === window.__g0 + 100"), t.ev('S.gold - window.__g0'));
  t.ev("S.minions = []; S.mq = -1; giveMin('eco', true); spawnMin(); P.en = 100; input.gb = true"); corre(8); t.ev("input.gb = false"); corre(10);
  t.ev("window.__own = Object.keys(S.lookOwn).length; menuAct('reto:2')");
  t.ok('Usar la Ráfaga cumple su reto y el tercer reto regala una pieza de Vestuario', t.ev("S.retos.l[2].ok === 1 && Object.keys(S.lookOwn).length === window.__own + 1"), t.ev("JSON.stringify(S.retos.l[2]) + ' ' + Object.keys(S.lookOwn).length + ' ' + window.__own"));
  t.ok('El tablón se arma con los retos y los vecinos', t.ev("(() => { const h = tabTablon(); return h.includes('Vecinos rescatados') && h.includes('Cobrado') && h.includes(DNAMES[2]); })()"), '');
  t.ev("S.retos.dia = '2000-01-01'");
  t.ok('Al día siguiente salen retos nuevos', t.ev("retosHoy().dia === hoy() && retosHoy().l.every(o => !o.ok)"), '');
  t.ev("saveGame(); beginPlay(sanitize(readSave()))"); corre(5);
  t.ok('Los rescates y los retos se guardan en la partida', t.ev("S.rescate.pina === 1 && S.rescate.fausto === 1 && S.retos && S.retos.dia === hoy()"), t.ev("JSON.stringify({r: S.rescate, d: S.retos && S.retos.dia})"));
  t.ev("S.minions = []; S.mq = -1; MIN = null"); corre(3);

  // ---------- zombis y el Conde Morvane ----------
  t.ok('Todos los enemigos tienen la forma de su país y su dibujo nuevo', t.ev("Object.keys(ENOMBRES).every(k => EN[k] && EN[k].n === ENOMBRES[k] && SPRX[k] && MUNDO_SPR[k])"), t.ev("Object.keys(ENOMBRES).filter(k => !EN[k] || EN[k].n !== ENOMBRES[k] || !SPRX[k]).join()"));
  t.ok('Los jefes son los Heraldos del Eclipse y el jefe final es el Sol Negro', t.ev("BOSSES.every(b => b.n === HERALDOS[b.id]) && FINALB.n === 'Nadir, el Sol Negro' && FINALB.minion === 'murcielago'"), t.ev("BOSSES.map(b => b.n).concat([FINALB.n]).join(' / ')"));
  t.ok('Cada tipo de jefe tiene su dibujo nuevo (menos la dragona, que se tiñe)', t.ev("['slimeking','tree','colossus','serpent','umbra'].every(k => SPRB[k]) && !SPRB.dragon"), t.ev('Object.keys(SPRB).join()'));
  t.ok('La historia ya no nombra a Umbra', t.ev("!JSON.stringify([STORY, BINTRO, SECRETB.map(b => [b.n, b.intro, b.hint])]).includes('Umbra')"), '');
  t.ok('Los jefes se dibujan sin errores, con y sin el dibujo cargado', t.ev("(() => { try { for (const b of BOSSES.concat([FINALB], SECRETB)) { const e = mkBoss(b, 100, 100); drawBoss(e); const s = SPRB[b.kind]; if (s) { s.img.complete = true; s.imgB.complete = true; drawBoss(e); e.hurt = .1; drawBoss(e); e.st = 'charge'; drawBoss(e); } } return true; } catch (e) { return String(e); } })()") === true, '');
  t.ok('Los textos ya no hablan de zombis ni del Conde', t.ev("!document.body.innerHTML.includes('monstruo') && !/zombi|Morvane/i.test(JSON.stringify([STORY, BINTRO, TINTRO, CAPS.map(c => c.t + c.frase), GENTE.map(g => g.t), RIVALES.map(r => [r.reto, r.gana, r.lineas]), RESCATES.map(r => [r.ayuda, r.gracias, r.lineas])])) && STORY.intro.join(' ').includes('Orden del Eclipse')"), '');

  // ---------- espíritus: despertares por camino ----------
  t.ok('Cada espíritu tiene 85 formas (4, 16 y 64 finales) con nombres distintos', t.ev("Object.keys(MF).length === 510 && GORDER.every(ty => Object.values(MF).filter(f => f.type === ty && f.tier === 3).length === 64) && new Set(Object.values(MF).map(f => f.n)).size === 510 && Object.values(MF).every(f => f.tier < 3 ? f.children.length === 4 : !f.children.length)"), t.ev("Object.keys(MF).length"));
  t.ok('Las 510 formas de espíritu se dibujan sin errores', t.ev("(() => { const c = mk(48, 48), old = ctx; ctx = c.getContext('2d'); try { for (const id in MF) { drawMinion(id, 24, 46, 1, .3, false, 0, 0, false, false); drawMinion(id, 24, 46, -1, 1.1, true, 0, 0, false, false); drawMinion(id, 24, 46, 1, 2, false, 0, 0, false, true); } return true; } catch (e) { return String(e); } finally { ctx = old; } })()") === true, '');
  t.ev("S.minions = []; S.mq = -1; S.mq2 = -1; giveMin('eco', true); mSel = 0; addMXP(1e7, S.minions[0])");
  t.ok('El espíritu ya no despierta solo: espera que elijas su camino', t.ev("S.minions[0].lvl === MLVLMAX && S.minions[0].f === 'eco0' && S.minions[0].pts === 2 * (MLVLMAX - 1)"), t.ev('JSON.stringify(S.minions[0])'));
  t.ev("espAct('msel', '0'); espAct('mawk', 'eco:a')");
  t.ok('Sin atributos suficientes no despierta', t.ev("S.minions[0].f === 'eco0'"), t.ev('S.minions[0].f'));
  t.ev("espAct('mpt', 'atq5'); espAct('mpt', 'atq5'); espAct('mawk', 'eco:a')");
  t.ok('Con ataque 8 o más despierta por el camino de ataque, con su diseño', t.ev("S.minions[0].f === 'eco:a' && MF['eco:a'].n.includes('Fuerte') && S.minions[0].st.atq === 10 && S.minions[0].pts === 2 * (MLVLMAX - 1) - 10"), t.ev('JSON.stringify(S.minions[0])'));
  t.ev("espAct('mpt', 'atq5'); espAct('mpt', 'atq5'); for (let i = 0; i < 4; i++) espAct('mpt', 'ran5'); espAct('mawk', 'eco:ar'); espAct('mpt', 'atq5'); espAct('mpt', 'atq5'); for (let i = 0; i < 3; i++) espAct('mpt', 'cri5'); espAct('mawk', 'eco:arc')");
  t.ok('Ataque, luego rango, luego crítico: llega a su forma final propia', t.ev("S.minions[0].f === 'eco:arc' && MF['eco:arc'].tier === 3 && !MF['eco:arc'].children.length"), t.ev('S.minions[0].f + " " + JSON.stringify(S.minions[0].st)'));
  // como el jugador: se toca el botón del menú (menuAct lee el data-a del botón), no se llama a espAct directo
  t.ok('Tocar Despertar en el menú despierta al espíritu (como en el celular)', t.ev("(() => { S.minions = []; S.mq = -1; S.mq2 = -1; giveMin('vendaval', true); openMenu('esp'); mSel = 0; addMXP(1e5, S.minions[0]); const boton = h => (h.match(/data-a=\"(m[a-z]+:[^\"]+)\"/g) || []).map(x => x.slice(8, -1)); for (let i = 0; i < 2; i++) menuAct(boton(tabEsp()).find(a => a === 'mpt:cri5')); const aw = boton(tabEsp()).find(a => a.startsWith('mawk:')); if (!aw) return 'no hay botón Despertar'; menuAct(aw); const f = S.minions[0].f; closeMenu(); return f === 'vendaval:c' || f; })()") === true, t.ev("S.minions[0] && S.minions[0].f"));
  t.ok('Tocar Despertar dos veces más lleva al espíritu a su forma final', t.ev("(() => { openMenu('esp'); mSel = 0; const boton = h => (h.match(/data-a=\"(m[a-z]+:[^\"]+)\"/g) || []).map(x => x.slice(8, -1)); for (let i = 0; i < 2; i++) menuAct('mpt:cri5'); for (let i = 0; i < 2; i++) menuAct('mpt:vel5'); menuAct(boton(tabEsp()).find(a => a === 'mawk:vendaval:cv')); for (let i = 0; i < 2; i++) menuAct('mpt:cri5'); for (let i = 0; i < 2; i++) menuAct('mpt:vel5'); for (let i = 0; i < 3; i++) menuAct('mpt:atq5'); const aw = boton(tabEsp()).find(a => a === 'mawk:vendaval:cva'); if (aw) menuAct(aw); const f = S.minions[0].f; closeMenu(); S.minions = []; S.mq = -1; S.mq2 = -1; return f === 'vendaval:cva' || f + ' ' + JSON.stringify(S.minions[0].st); })()") === true, t.ev("S.minions[0] && S.minions[0].f + ' ' + JSON.stringify(S.minions[0].st)"));
  t.ok('Evolucionar un estilo desde el árbol con un toque funciona', t.ev("(() => { S.weapons = [newWeapon('aliento0')]; S.eq = 0; menuW = 0; W().lvl = 5; W().s.ran = 10; openMenu('arbol'); menuAct('node:aliento' + pathIdx([2])); menuAct('evo:aliento' + pathIdx([2])); const r = W().id === 'aliento' + pathIdx([2]); closeMenu(); return r || W().id; })()") === true, t.ev('W().id'));
  t.ok('Un espíritu de velocidad pega más seguido y uno de rango llega más lejos', t.ev("(() => { const a = { f: 'eco:vvv', lvl: 30, st: { vel: 40, atq: 0, ran: 0, cri: 0 } }, b = { f: 'eco:rrr', lvl: 30, st: { vel: 0, atq: 0, ran: 40, cri: 0 } }, c = { f: 'eco0', lvl: 30, st: { vel: 0, atq: 0, ran: 0, cri: 0 } }; return mRate(a) < mRate(c) * .7 && mReach(b, 22) > mReach(c, 22) + 10 && mCrit({ f: 'eco:ccc', lvl: 30, st: { cri: 30 } }) > mCrit(c) + .2; })()"), '');
  t.ok('El menú de espíritus permite repartir puntos y elegir el despertar', t.ev("(() => { giveMin('vendaval', true); mSel = S.minions.length - 1; addMXP(1e5, S.minions[mSel]); espAct('mpt', 'cri5'); espAct('mpt', 'cri5'); const h = tabEsp(); return h.includes('mpt:vel5') && h.includes(MF['vendaval:v'].title) && h.includes('mawk:vendaval:c') && !h.includes('mawk:vendaval:v'); })()"), '');
  const golpe = (al) => t.ev(`(() => { enemies = []; const e = mkEnemy('babosa', 3, P.x + 12, P.y); e.hp = e.max = 9999; enemies.push(e); P.al = ${al}; P.ang = 0; rnd = () => .5; hitEnemy(e, W(), 0, 1, true); return 9999 - e.hp; })()`);
  const d0 = golpe(0), d100 = golpe(100);
  t.ok('Con el aliento lleno los puños pegan más fuerte', d100 > d0 * 1.1, `vacío ${d0}, lleno ${d100}`);
  t.ev("enemies = []; for (let i = 0; i < 2; i++) { const e = mkEnemy('esqueleto', 5, P.x + 16, P.y + (i ? 6 : -6)); e.hp = e.max = 9999; e.spd = 0; enemies.push(e); } P.al = 100; P.cd = 0; P.ang = 0; P.chg = 1; input.atkHeld = false; combatInput(.016);");
  t.frames(3);
  t.ok('El Puño del Alba gasta aliento y golpea en área', t.ev('P.al < 80 && enemies.every(e => e.hp < 9999)'), t.ev('JSON.stringify({al:P.al, hp:enemies.map(e=>e.hp)})'));
  t.ev('S.hp = 50; P.inv = 0; P.al = 100;'); const sinAl = t.ev('(() => { P.al = 0; P.inv = 0; const h = S.hp; hurtPlayer(30, P.x + 10, P.y); return h - S.hp; })()');
  t.ev('S.hp = 50; P.inv = 0;'); const conAl = t.ev('(() => { P.al = 100; P.inv = 0; const h = S.hp; hurtPlayer(30, P.x + 10, P.y); return h - S.hp; })()');
  t.ok('Con el aliento lleno Rocco recibe menos daño', conAl < sinAl, `sin aliento ${sinAl}, con aliento ${conAl}`);
  t.ok('Los estilos no se desgastan', t.ev('S.weapons.every(w => w.dur === MAXDUR[node(w).tier])'), '');
  t.ok('Cada pueblo tiene casas de su propio estilo', t.ev("[0,1,2,3,4].map(ti => houseSpr(HOUSES.find(h => h[3] === ti && h[4] === 2)).c).every((c, i, a) => a.indexOf(c) === i)"), '');
  t.ok('Los menús de estilos, árbol y entrenamiento se arman', t.ev("(() => { openMenu('armas'); const a = tabArmas(); treeType = 'orbita'; const b = tabArbol(); const c = tabForja(); closeMenu(); return a.includes('Tus estilos') && b.includes('Órbita') && c.length > 0; })()"), '');
  t.ev('rnd = Math.random; enemies = [];'); corre(20);
  sinErrores('Los estilos, los maestros y los pueblos funcionan sin errores');

  // ---------- la planilla llegó al juego ----------
  let malos = [];
  for (const b of D.BOSSES) { const j = t.ev(`JSON.stringify(BOSSES.find(x => x.id === '${b.id}') || (FINALB.id === '${b.id}' ? FINALB : null))`); const o = JSON.parse(j); if (o.hp !== b.hp || o.atk !== b.atk || o.lv !== b.lv || o.n !== b.n) malos.push(b.id); }
  t.ok('Los jefes tienen la vida, el ataque y el nombre de la planilla', malos.length === 0, malos.join(', '));
  malos = [];
  for (const k in D.EN) { const o = JSON.parse(t.ev(`JSON.stringify(EN['${k}'] || null)`)); if (!o || o.hp !== D.EN[k].hp || o.atk !== D.EN[k].atk || o.n !== D.EN[k].n || o.spd !== D.EN[k].spd) malos.push(k); }
  t.ok('Los enemigos tienen los números de la planilla', malos.length === 0, malos.join(', '));
  malos = [];
  for (const k in D.MT) { const o = JSON.parse(t.ev(`JSON.stringify(MT['${k}'])`)); if (o.dmg !== D.MT[k].dmg || o.n !== D.MT[k].n || o.sp.cd !== D.MT[k].sp.cd || t.ev(`MF['${k}0'].n`) !== D.MT[k].n) malos.push(k); }
  t.ok('Los espíritus tienen los números y nombres de la planilla', malos.length === 0, malos.join(', '));
  malos = [];
  for (const k in D.WTYPES) { const o = JSON.parse(t.ev(`JSON.stringify(WTYPES['${k}'])`)); if (o.mul !== D.WTYPES[k].mul || o.cd !== D.WTYPES[k].cd) malos.push(k); }
  t.ok('Los estilos tienen los números de la planilla', malos.length === 0, malos.join(', '));
  const hpB = t.ev(`mkBoss(BOSSES[0], 0, 0).max`), esp = Math.max(1, Math.round(Math.round(D.BOSSES[0].hp * 1.9) * D.G.vida_jefes));
  t.ok('Los ajustes globales se aplican a los jefes', hpB === esp, `vida ${hpB}, esperaba ${esp}`);

  // ---------- enemigos, incluidos los del generador de sprites ----------
  t.ev('DUN = null; boss = null; enemies = []; P.x = S.x; P.y = S.y; S.hp = maxHp(); window.__nspr = 0; if (typeof drawSprX === "function") { const _d = drawSprX; drawSprX = function (...a) { window.__nspr++; return _d(...a); }; }');
  for (const k in D.EN) {
    t.ev(`enemies = []; const e = mkEnemy('${k}', 6, P.x + 40, P.y); enemies.push(e); S.hp = maxHp();`);
    corre(90); t.ev('enemies.forEach(e => e.hurt = .2)'); corre(5);
    sinErrores('El enemigo ' + D.EN[k].n + ' aparece, se mueve y se dibuja sin errores');
  }
  if (D.SPRX.length) t.ok('Los enemigos nuevos se dibujan con su hoja de sprites', t.ev('window.__nspr') > 0, 'veces dibujados: ' + t.ev('window.__nspr'));
  const sprx = t.ev('JSON.stringify(Object.keys(typeof SPRX === "object" ? SPRX : {}))');
  for (const k of D.SPRX) t.ok('El juego tiene la hoja de dibujo de ' + D.EN[k].n, JSON.parse(sprx).includes(k) && t.ev(`SPRX['${k}'].img.complete`), sprx);
  for (const [z, l] of Object.entries(D.ZONAS)) for (const k of l) t.ok(`${D.EN[k].n} aparece en ${z}`, t.ev(`ZONES['${z}'].en.includes('${k}')`), t.ev(`ZONES['${z}'].en.join(',')`));

  // ---------- espíritus ----------
  t.ev("S.minions = []; S.mq = -1; S.mq2 = -1; for (const k of GORDER) giveMin(k, true); S.minions.forEach(m => m.lvl = 26); spawnMin();");
  for (let i = 0; i < 6; i++) {
    t.ev(`S.mq = ${i}; S.mq2 = ${(i + 1) % 6}; spawnMin(); enemies = [mkEnemy('babosa', 3, P.x + 20, P.y)]; P.spCd = 0; P.en = 100; input.gsDown = true; input.gsUp = true;`);
    corre(40); t.ev('input.gb = true'); corre(40); t.ev('input.gb = false; input.gc = true'); corre(40);
  }
  sinErrores('Los seis espíritus usan ráfaga, técnica y cambio sin errores');

  // ---------- mazmorras: cada piso tiene salida ----------
  const reach = `(() => { const s = DUN.startT, q = [s], seen = new Set([s[0] + ',' + s[1]]); let fin = false;
    while (q.length) { const [x, y] = q.shift(); const o = O[idx(x, y)]; if (o === 19 || (DUN.bossRoom && Math.hypot(x * 16 + 8 - DUN.bossRoom[0], y * 16 + 12 - DUN.bossRoom[1]) < 20)) fin = true;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const X = x + dx, Y = y + dy, k = X + ',' + Y; if (seen.has(k) || !inb(X, Y)) continue; const g = G[idx(X, Y)], ob = O[idx(X, Y)]; if (GSOLID[g] && ob !== 26) continue; if (OSOLID[ob] && ob !== 26 && ob !== 11 && ob !== 21 && ob !== 25) continue; seen.add(k); q.push([X, Y]); } }
    return fin; })()`;
  let sinSalida = [], pisos = 0, disenados = 0;
  for (let z = 1; z <= 5; z++) {
    const nF = t.ev(`DFL[${z - 1}]`);
    for (let fl = 1; fl <= nF; fl++) {
      t.ev(`DUN = { z: ${z}, fl: ${fl}, key: false, ret: [S.x, S.y], elite: false }; const r = buildFloor(); DUN.startT = [P.x / 16 | 0, (P.y - 4) / 16 | 0];`);
      if (!t.ev(reach)) sinSalida.push(`mazmorra ${z} piso ${fl}`);
      if (t.ev('!!DUN.disenado')) disenados++;
      pisos++;
      if (fl === 1 || fl === nF || t.ev("!!DUN.disenado")) { t.ev("startFloor()"); corre(20); }
    }
  }
  t.ok(`Los ${pisos} pisos de mazmorra tienen camino a la escalera o al jefe`, sinSalida.length === 0, sinSalida.join(', '));
  t.ok(`Los pisos diseñados se usan en el juego (${disenados} de ${D.MAPAS})`, disenados === D.MAPAS, '');
  sinErrores('Las mazmorras se arman y corren sin errores');

  // ---------- jefes ----------
  for (let k = 0; k < 5; k++) {
    t.ev(`S.bosses = {}; S.lvl = ${D.BOSSES[k].lv}; S.hp = maxHp(); DUN = { z: ${k + 1}, fl: DFL[${k}], key: false, ret: [S.x, S.y], elite: false }; buildFloor(); enemies = []; boss = null; P.x = DUN.bossRoom[0]; P.y = DUN.bossRoom[1] + 36; P.inv = 0;`);
    let visto = false;
    for (let i = 0; i < 600; i++) {
      cierra(); t.ev(`if (boss) { const dx = boss.x - P.x, dy = boss.y - P.y, L = Math.hypot(dx, dy) || 1; input.mx = L > 20 ? dx / L : 0; input.my = L > 20 ? dy / L : 0; input.atk = true; input.gb = P.en > 50 || P.bar > 0; } S.hp = Math.max(S.hp, maxHp() * .5);`);
      t.frames(1); if (t.ev('!!boss')) visto = true;
    }
    t.ok(`${D.BOSSES[k].n} aparece en su guarida y pelea 10 segundos sin errores`, visto && t.errores.length === 0, (visto ? '' : 'no apareció. ') + t.errores.slice(0, 2).join('\n')); t.limpiar();
  }
  t.ev('input.mx = input.my = 0; input.atk = false; input.gb = false');

  // ---------- el mundo del Eclipse: cinco países y sus aldeas ----------
  t.ev('DUN = null; boss = null; enemies = []; dropDunChunks()');
  t.ok('Hay una aldea nueva en cada país, en su región y con camino al pueblo', t.ev("ALDEAS.length === 5 && ALDEAS.every(a => a.x > 0 && cellReg(a.x, a.y) === a.r && REACH[idx(a.x, a.y)] && !solidT(a.x, a.y))"), t.ev("JSON.stringify(ALDEAS.map(a => [a.id, a.x, a.y, a.x > 0 && cellReg(a.x, a.y), a.x > 0 && REACH[idx(a.x, a.y)]]))"));
  t.ok('Cada aldea tiene sus edificios', t.ev("ALDEAS.every(a => a.edif.every(([k, dx, dy]) => O[idx(a.x + dx, a.y + dy)] === 8 && ALDH.get(idx(a.x + dx, a.y + dy)).k === k))"), '');
  t.ok('Las aldeas no tapan pueblos, mazmorras, sellos ni cofres', t.ev("ENTR.every(e => O[idx(e.x, e.y)] === 22) && CHESTS.every(c => O[idx(c.x, c.y)] === 11 || (S.chests && S.chests[c.id])) && TOWNS.every(t => O[idx(t.x, t.y)] === 10)"), '');
  t.ok('En las aldeas no aparecen enemigos', t.ev("ALDEAS.every(a => safeAt(a.x * 16 + 8, a.y * 16 + 8) && nearTown(a.x, a.y, 16))"), '');
  for (const a of ['hollowmere', 'kagero', 'anfiteatro', 'sefet', 'halloway']) {
    t.ev(`(() => { const a = ALDEAS.find(q => q.id === '${a}'); P.x = a.x * 16 + 8; P.y = (a.y + 1) * 16 + 8; snapCam(); })()`); corre(40);
  }
  sinErrores('Las cinco aldeas se recorren y se dibujan sin errores');
  t.ok('Al entrar a una aldea queda marcada como visitada y su gente está ahí', t.ev("S.aldeas && S.aldeas.halloway === 1 && ALDEAS.every(a => a.gente.every(g => npcs.some(n => n.id === g.id)))"), t.ev('JSON.stringify(S.aldeas)'));
  t.ev("(() => { S.hp = 1; const n = npcs.find(q => q.id === 'ald_clara'); talk(n); dq[0] && dq[0].o && dq[0].o[0][1](); })()"); cierra();
  t.ok('La gente de las aldeas te deja descansar', t.ev('S.hp === maxHp()'), 'hp ' + t.ev('S.hp'));
  for (const [r, tx, ty] of [[0, 22, 100], [1, 88, 92], [2, 152, 102], [3, 158, 46], [4, 100, 40], [5, 30, 34]]) {
    t.ev(`P.x = ${tx} * 16 + 8; P.y = (${ty} + 3) * 16 + 8; snapCam()`); corre(20);
  }
  sinErrores('Los pueblos y la Ciudadela de cada país se dibujan sin errores');
  t.ok('Cada pueblo tiene su nombre de país', t.ev("TOWNS.map(t => t.n).join() === 'Wexmoor,Hanagiri,Porto Veraldi,Khemaru,Silver Creek' && TOWNS[0].npc[0][2] === 'Lady Ophelia Thorne'"), t.ev('TOWNS.map(t => t.n).join()'));
  t.ok('Cada casa de pueblo y de aldea tiene su dibujo', t.ev("(() => { for (let ti = 0; ti < 5; ti++) for (let v = 0; v < 4; v++) if (!casaPais(ti, v).c) return false; return ['capilla', 'templo', 'torii', 'carpa', 'jaima', 'estacion', 'locomotora'].every(k => aldSpr(k).c); })()"), '');
  for (let z = 1; z <= 5; z++) { t.ev(`DUN = { z: ${z}, fl: 1, key: false, ret: [P.x, P.y], elite: false }; buildFloor(); enemies = []`); corre(20); }
  t.ev('exitDungeon && exitDungeon(); DUN = null; dropDunChunks()'); corre(10);
  sinErrores('Las cinco cavernas con su tema se dibujan sin errores');

  // ---------- esferas: el tornero, la fusión y el nivel 400 ----------
  t.ev("(() => { S.styl.orbita = 1; if (!hasSty('orbita')) S.weapons.push(newWeapon('orbita0')); S.gold = 5000; const n = npcs.find(q => q.id === 'bram') || (ponerTornero(), npcs.find(q => q.id === 'bram')); globalThis.__nOrb = S.weapons.filter(esOrbita).length; comprarEsfera('brasa'); comprarEsfera('tormenta'); })()"); cierra();
  t.ok('El tornero de Wexmoor vende esferas con su poder', t.ev("npcs.some(q => q.id === 'bram') && S.weapons.filter(esOrbita).length === __nOrb + 2 && S.weapons.some(w => w.bola === 'brasa' && w.s.f === 25) && S.gold === 5000 - 900 - 1600"), t.ev("S.weapons.map(w => w.id + ':' + w.bola).join() + ' oro ' + S.gold"));
  t.ev("(() => { const a = S.weapons.findIndex(w => w.bola === 'brasa'), b = S.weapons.findIndex(w => w.bola === 'tormenta'); S.weapons[a].lvl = 8; S.weapons[b].lvl = 6; S.weapons[b].s.f = 10; menuW = a; globalThis.__pm = S.weapons[a].pm; fusionarEsferas(a, b); })()");
  t.ok('Fusionar Brasa y Tormenta crea la Esfera Fulgor con lo más alto y la mitad de lo más bajo', t.ev("(() => { const a = S.weapons.find(w => w.bola === 'fulgor'); return a && !S.weapons.some(w => w.bola === 'tormenta' || w.bola === 'brasa') && esfNombre(a) === 'Esfera Fulgor' && a.lvl === Math.min(TMAXL[node(a).tier], 11) && a.s.f === 30 && a.s.r === 15 && a.s.v === 15 && a.pm === __pm + (a.lvl - 8); })()"), t.ev("JSON.stringify(S.weapons.filter(esOrbita))"));
  t.ok('Cada combinación da su esfera nueva', t.ev("['brasa+hierro=fragua','escarcha+hierro=glaciar','hierro+tormenta=iman','brasa+escarcha=vapor','brasa+tormenta=fulgor','escarcha+tormenta=ventisca','brasa+brasa=brasa','fragua+glaciar=corona','brasa+vapor=vapor','corona+escarcha=corona'].every(r => { const [ab, res] = r.split('='), [x, y] = ab.split('+'); return tipoFusion({ bola: x === 'hierro' ? undefined : x }, { bola: y === 'hierro' ? undefined : y }) === res && tipoFusion({ bola: y === 'hierro' ? undefined : y }, { bola: x === 'hierro' ? undefined : x }) === res; })"), '');
  t.ok('El tornero solo vende las tres esferas básicas', t.ev("Object.values(ESFERAS).filter(e => e.precio).length === 3 && Object.values(ESFERAS).filter(e => e.gen).length === 7"), '');
  t.ev("(() => { const i = S.weapons.findIndex(w => w.bola === 'fulgor'); S.eq = i; menuW = i; openMenu && openMenu('armas'); })()"); corre(5); t.ev("closeMenu && closeMenu()");
  t.ev("(() => { const i = S.weapons.findIndex(w => w.bola === 'fulgor'); S.eq = i; input.atk = true; })()"); corre(3); t.ev('input.atk = false'); corre(40);
  sinErrores('Las esferas se lanzan con su poder y el menú de fusión se dibuja sin errores');
  t.ev('saveGame(); beginPlay(sanitize(readSave()))'); corre(10);
  t.ok('Las esferas extra y su poder se guardan y vuelven a cargar', t.ev("S.weapons.filter(esOrbita).length >= 2 && S.weapons.some(w => w.bola === 'fulgor' && w.s.f === 30)"), t.ev("S.weapons.map(w => w.id + ':' + w.bola).join()"));
  // los poderes de las esferas nuevas: explosión, congelar, rayos, vapor e imán
  t.ev("(() => { for (let ty = 4; ty < WH - 10; ty++) for (let tx = 4; tx < MW - 16; tx++) { let ok = true; for (let yy = 0; yy < 8 && ok; yy++) for (let xx = 0; xx < 12 && ok; xx++) if (solidT(tx + xx, ty + yy)) ok = false; if (ok) { P.x = tx * 16 + 20; P.y = ty * 16 + 64; return; } } })()");
  const pruebaEsf = (tipo, prep) => { t.ev(`(() => { globalThis.__w3 = [S.weapons, S.eq]; const w = newWeapon('orbita0'); w.bola = '${tipo}'; S.weapons = [w]; S.eq = 0; BALL = null; BOLAS.length = 0; P.orbRet = -9; P.ocombo = 0; P.cd = 0; P.ang = 0; enemies = []; ${prep} })()`); };
  const suelta = () => { for (let i = 0; i < 300 && t.ev("!!(BALL || BOLAS.length)"); i++) corre(1); t.ev("S.weapons = __w3[0]; S.eq = __w3[1]; enemies = []"); };
  pruebaEsf('fragua', "attack(false); globalThis.__fb = BALL;"); for (let i = 0; i < 260 && t.ev("__fb.ph === 'ida' && __fb.t < __fb.ida * .7"); i++) corre(1);
  t.ev("(() => { const B = __fb, e = mkEnemy('babosa', 1, B.x0 + Math.cos(B.a) * B.R, B.y0 + 30); e.hp = e.max = 99999; e.stun = 9; enemies = [e]; })()"); for (let i = 0; i < 30; i++) corre(1);
  t.ok('La Esfera Fragua explota en llamas al final de su vuelo', t.ev("__fb.explota === 1 && enemies[0].hp < 99999"), t.ev("[enemies[0].hp, __fb.ph].join()")); suelta();
  pruebaEsf('glaciar', "globalThis.__gz = []; globalThis.__bg = bolaGolpe; bolaGolpe = function (e) { __bg.apply(this, arguments); __gz.push(e.frz || 0); }; const e = mkEnemy('babosa', 1, P.x + 40, P.y); e.hp = e.max = 99999; enemies = [e]; attack(false);"); for (let i = 0; i < 300 && t.ev("!!BALL"); i++) corre(1);
  t.ev("bolaGolpe = __bg");
  t.ok('La Esfera Glaciar congela a quien toca', t.ev("__gz.length > 0 && __gz.every(z => z > 0)"), t.ev("__gz.join()")); suelta();
  pruebaEsf('fulgor', "enemies = [mkEnemy('babosa', 1, P.x + 40, P.y), mkEnemy('babosa', 1, P.x + 40, P.y + 50), mkEnemy('babosa', 1, P.x + 40, P.y - 50)]; for (const e of enemies) { e.hp = e.max = 99999; e.stun = 9; } attack(false);"); for (let i = 0; i < 300 && t.ev("!!BALL"); i++) corre(1);
  t.ok('La Esfera Fulgor salta como rayo a los enemigos cercanos', t.ev("enemies.filter(e => e.hp < 99999).length === 3"), t.ev("enemies.map(e => e.hp).join()")); suelta();
  pruebaEsf('vapor', "globalThis.__hv = 0; globalThis.__he = hitEnemy; hitEnemy = function () { __hv++; return __he.apply(this, arguments); }; const e = mkEnemy('babosa', 1, P.x + 40, P.y); e.hp = e.max = 99999; e.stun = 9; enemies = [e]; attack(false);"); for (let i = 0; i < 300 && t.ev("!!BALL"); i++) corre(1);
  t.ev("hitEnemy = __he");
  t.ok('La Esfera Vapor pega dos veces con cada golpe', t.ev("__hv >= 2"), t.ev("__hv")); suelta();
  pruebaEsf('iman', "attack(false); globalThis.__ib = BALL; const e = mkEnemy('babosa', 1, P.x + 50, P.y + 18); e.hp = e.max = 99999; e.stun = 9; enemies = [e]; globalThis.__iy = e.y; globalThis.__ix = e.x;"); for (let i = 0; i < 300 && t.ev("!!BALL"); i++) corre(1);
  t.ok('La Esfera Imán arrastra a los enemigos hacia su camino', t.ev("__ib.iman === 1 && Math.hypot(enemies[0].x - __ix, enemies[0].y - __iy) > 3"), t.ev("[__ix, __iy, enemies[0].x, enemies[0].y].join()")); suelta();
  t.ev("(() => { const w = newWeapon('orbita0'); w.bola = 'corona'; S.weapons.push(w); menuW = 0; })()"); t.ev("openMenu && openMenu('armas')"); corre(3); t.ev("closeMenu && closeMenu()");
  t.ev("(() => { globalThis.__w3 = [S.weapons, S.eq]; for (const k of Object.keys(ESFERAS)) { const w = newWeapon('orbita0'); w.bola = k; S.weapons = [w]; S.eq = 0; BALL = null; P.cd = 0; attack(false); for (let i = 0; i < 5; i++) { updBall(1 / 60); render(); } } BALL = null; S.weapons = __w3[0]; S.eq = __w3[1]; })()"); corre(3);
  sinErrores('Las diez esferas se lanzan y se dibujan sin errores');
  t.ev('saveGame(); beginPlay(sanitize(readSave()))'); corre(10);
  t.ok('La Esfera Corona Solar se guarda y vuelve a cargar', t.ev("S.weapons.some(w => w.bola === 'corona')"), t.ev("S.weapons.map(w => w.id + ':' + w.bola).join()"));
  t.ok('Los estilos en su forma final y los espíritus llegan a nivel 400', t.ev("TMAXL[3] === 400 && MLVLMAX === 400 && wNeed({ lvl: 300, id: 'orbita' + pathIdx([1, 1, 1]) }) > wNeed({ lvl: 25, id: 'orbita' + pathIdx([1, 1, 1]) }) * .6 && mNeed(400) < mNeed(39)"), '');

  // ---------- guardar y volver a cargar ----------
  t.ev('exitDungeon && exitDungeon(); boss = null;'); corre(30); t.ev('saveGame()');
  t.ev('beginPlay(sanitize(readSave()))'); corre(120);
  sinErrores('Guardar y volver a cargar funciona');
};
