// Pruebas automáticas de Destino Indomable. Las corre: python3 herramientas/pruebas.py
const fs = require('fs'), path = require('path');
module.exports = async (t) => {
  const D = JSON.parse(fs.readFileSync(process.env.DATOS, 'utf8'));
  const cierra = () => t.ev('for (let i=0;i<30 && dlgOpen;i++){ dq=[]; showPage(); }');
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
  t.ok('La partida anterior conserva nivel, oro y espíritus', t.ev('S.lvl === 12 && S.gold === 1430 && S.minions.length === 3 && !!S.bosses.b1 && !!S.bosses.b2'), t.ev('JSON.stringify({lvl:S.lvl,gold:S.gold,m:S.minions.length,b:S.bosses})'));
  t.ok('La partida anterior conserva el espíritu de apoyo', t.ev('S.mq2 >= 0 && S.mq2 !== S.mq'), 'mq ' + t.ev('S.mq') + ' mq2 ' + t.ev('S.mq2'));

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
  t.ok('Las armas tienen los números de la planilla', malos.length === 0, malos.join(', '));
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

  // ---------- guardar y volver a cargar ----------
  t.ev('exitDungeon && exitDungeon(); boss = null;'); corre(30); t.ev('saveGame()');
  t.ev('beginPlay(sanitize(readSave()))'); corre(120);
  sinErrores('Guardar y volver a cargar funciona');
};
