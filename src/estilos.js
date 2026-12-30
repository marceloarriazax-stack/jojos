// ================= estilos de lucha: Aliento del Alba y Órbita de Acero =================
// Aliento del Alba: puños y patadas. La barra de Aliento se llena respirando (más rápido si te quedas
// quieto) y con cada golpe que das; se vacía un poco cuando te pegan. Mientras más llena, más daño,
// velocidad y defensa. Golpe cargado con 35 de aliento: Puño del Alba (luz, daño en área, te cura).
// Órbita de Acero: una esfera que se lanza, atraviesa enemigos, vuelve a la mano y pega otra vez.
// Cargada, se queda girando en el extremo y muele todo lo que toca. También deshace disparos enemigos.
WANCH.aliento = [8, 8]; WANCH.orbita = [8, 8];
TIERN.splice(0, TIERN.length, 'Inicial', 'Entrenada', 'Experta', 'Final');
Object.assign(STN, { vel: 'Velocidad', ran: 'Rango', cri: 'Crítico' });
const RAMAN = { vel: 'velocidad', atq: 'ataque', ran: 'rango', cri: 'crítico' }, RAMAC = { vel: '#6ff0ff', atq: '#ff7a4a', ran: '#9ef07a', cri: '#ffe14a' };
// peso de cada atributo en el camino de la forma: el primero que elegiste pesa 1,2; el segundo 0,9; el tercero 0,6
const brW = (n, k) => { let r = 0; if (n) TPL[n.i].path.forEach((b, j) => { if (RAMAS[b] === k) r += RPESO[j]; }); return r; };
// atributos de rama de un estilo: velocidad acorta la espera, rango alarga el alcance, crítico da más críticos
const velMul = w => 1 + (w.s.vel || 0) * .008 + .07 * brW(WEAP[w.id], 'vel');
const ranPx = w => (w.s.ran || 0) * .15 + 3 * brW(WEAP[w.id], 'ran');
ITEMS.polvo.n = 'Té de jengibre'; ITEMS.polvo.d = 'Llena al instante tu barra de Aliento (cuando el Maestro Tadeo ya te enseñó a respirar).';
const ESTN = { aliento: 'Aliento del Alba', orbita: 'Órbita de Acero' };
const sty = () => (S && S.styl) || {};
const alOn = () => !!sty().aliento;
const hasSty = t => !!(S && S.weapons.some(w => WEAP[w.id] && WEAP[w.id].type === t));
const wTier = t => { const w = S && S.weapons.find(x => WEAP[x.id] && WEAP[x.id].type === t); return w ? WEAP[w.id].tier : 0; };
const alK = () => alOn() ? clamp((P.al || 0) / 100, 0, 1) : 0;
const alDmg = () => 1 + alK() * (.15 + .05 * wTier('aliento'));
const alSpd = () => 1 + alK() * (.12 + .03 * wTier('aliento'));
const alDef = () => 1 - alK() * (.1 + .03 * wTier('aliento'));
// qué mejora cada forma del árbol, además del ataque y los elementos que suma
const pc = x => Math.round(x) + '%';
function ramaTxt(n) {
  const v = brW(n, 'vel'), a = brW(n, 'atq'), r = brW(n, 'ran'), c = brW(n, 'cri'), out = [];
  if (v) out.push(`golpeas ${pc(7 * v)} más seguido y tus golpes rápidos pegan ${pc(10 * v)} más`);
  if (a) out.push(`tus golpes cargados (${n.type === 'aliento' ? 'Puño del Alba y patada giratoria' : 'la esfera girando'}) pegan ${pc(25 * a)} más`);
  if (r) out.push(`${n.type === 'aliento' ? '+' + Math.round(3 * r) + ' px de alcance en los puños' : '+' + Math.round(15 * r) + ' px de alcance para la esfera'} y ${pc(12 * r)} más daño a enemigos lejanos`);
  if (c) out.push(`${pc(5 * c)} más probabilidad de crítico y críticos ${pc(25 * c)} más fuertes`);
  return out;
}
function tierTxt(n) {
  const t = n.tier, p = TPL[n.i].path; let r;
  if (!p.length) r = 'Forma inicial. Desde aquí eliges uno de cuatro atributos: velocidad, ataque, rango o crítico. Cada forma se abre otra vez en cuatro, y cada camino termina en su propia forma final.';
  else r = 'Camino: ' + p.map(b => RAMAN[RAMAS[b]]).join(' + ') + '. Con esta forma ' + ramaTxt(n).join('; ') + '.' + (t < 3 ? ' Se abre en cuatro formas más, una por atributo.' : ' Es una forma final.');
  if (n.type === 'aliento') r += ` Con el aliento lleno: +${Math.round((.15 + .05 * t) * 100)}% de daño, +${Math.round((.12 + .03 * t) * 100)}% de velocidad y ${Math.round((.1 + .03 * t) * 100)}% menos daño recibido.`;
  return `<p class="mut">${r}</p>`;
}
// ---------- migración: las armas de una partida anterior pasan a ser el Aliento del Alba ----------
const VIEJO_T = [0, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 4]; // altura de cada forma en el árbol anterior (14 formas)
// una forma del árbol anterior pasa al camino de puro ataque, a la misma altura (como mucho la forma final)
function formaNueva(tipo, idViejo) { const i = clamp(+((String(idViejo).match(/(\d+)$/) || [0, 0])[1]) || 0, 0, 13), t = Math.min(3, VIEJO_T[i]); return tipo + pathIdx(Array(t).fill(1)); }
function migrarEstilos(s) {
  let ws = Array.isArray(s.weapons) ? s.weapons.filter(w => w && typeof w.id === 'string') : [];
  ws = ws.map(w => { const m = w.id.match(/^(aliento|orbita)(\d+)$/); if (!m || w.v2) return w; return Object.assign({}, w, { id: formaNueva(m[1], w.id), v2: 1, lvl: Math.min(w.lvl | 0 || 1, 10) }); });
  for (const w of ws) if (w.s) for (const k of ['vel', 'ran', 'cri']) w.s[k] = w.s[k] | 0;
  if (ws.every(w => WEAP[w.id])) return ws;
  const eqW = ws[clamp(s.eq | 0, 0, Math.max(0, ws.length - 1))];
  let keep = ws.filter(w => WEAP[w.id]);
  const old = ws.filter(w => !WEAP[w.id]);
  if (!keep.some(w => WEAP[w.id].type === 'aliento')) {
    const base = eqW && !WEAP[eqW.id] ? eqW : old.slice().sort((a, b) => ((+b.id.match(/\d+$/) || 0) - (+a.id.match(/\d+$/) || 0)) || (b.lvl - a.lvl))[0];
    keep.unshift({ id: formaNueva('aliento', base.id), v2: 1, lvl: Math.min(base.lvl | 0 || 1, 10), xp: +base.xp || 0, pm: base.pm | 0, dur: 999, s: Object.assign({ atq: 0, f: 0, h: 0, r: 0, v: 0, l: 0, vel: 0, ran: 0, cri: 0 }, base.s) });
  }
  s.gold = (s.gold | 0) + Math.max(0, old.length - 1) * 150;
  s.styl = Object.assign({}, s.styl, { aliento: 1 }); s.styMig = old.length; s.eq = 0;
  for (const w of keep) s.seen = Object.assign({}, s.seen, { [w.id]: 1 });
  return keep;
}
XSAN.push(s => {
  if (!s.styl || typeof s.styl !== 'object') s.styl = {};
  s.styl = { aliento: s.styl.aliento ? 1 : 0, orbita: s.styl.orbita ? 1 : 0 };
  // un Aliento como máximo; esferas puede haber varias (src/esferas.js); la órbita solo si Valka ya la enseñó
  const vistos = new Set(); s.weapons = s.weapons.filter(w => { const t = WEAP[w.id].type; if ((vistos.has(t) && t !== 'orbita') || (t === 'orbita' && !s.styl.orbita)) return false; vistos.add(t); return true; });
  if (!s.weapons.length) s.weapons = [newWeapon('aliento0')];
  s.eq = clamp(s.eq | 0, 0, s.weapons.length - 1);
  for (const w of s.weapons) w.dur = MAXDUR[WEAP[w.id].tier];
});
{ const _nw = newWeapon; newWeapon = function (id) { const w = _nw(id); w.v2 = 1; return w; }; }
// ---------- sin desgaste: los estilos no se rompen ----------
wearW = function (w) { if (w && WEAP[w.id]) w.dur = MAXDUR[WEAP[w.id].tier]; };
// el Taller de cada pueblo ahora es un lugar de entrenamiento: más experiencia para tus estilos
{ const _ax = addWXP; addWXP = function (w, a) { _ax(w, a * (1 + .1 * builtCount('taller'))); }; }
// ---------- daño, defensa y aliento ----------
{ const _he = hitEnemy; hitEnemy = function (e, w, ang, mult = 1, noFx = false, fc = false, kbm = 1, big = 0) {
  const n = w && WEAP[w.id], tp = n ? n.type : null;
  if (!n) { _he(e, w, ang, mult, noFx, fc, kbm, big); return; }
  const wt = WTYPES[tp], bv = brW(n, 'vel'), ba = brW(n, 'atq'), br = brW(n, 'ran'), bc = brW(n, 'cri');
  if (tp === 'aliento') mult *= alDmg();
  if (bv && big < 2) mult *= 1 + .1 * bv;
  if (ba && big >= 2) mult *= 1 + .25 * ba;
  if (br && dist(P.x, P.y, e.x, e.y) > 22) mult *= 1 + .12 * br;
  const c0 = wt.crit, crit = fc || rnd() < (c0 || .08) + gearStat('crit') / 100 + (w.s.cri || 0) * .003 + .05 * bc;
  if (crit) mult *= 1 + (w.s.cri || 0) * .0025 + .25 * bc;
  const h0 = e.hp; wt.crit = -1; try { _he(e, w, ang, mult, noFx, crit, kbm, big); } finally { wt.crit = c0; }
  if (e.hp < h0 && tp === 'aliento' && alOn() && !noFx && !w.tmp) P.al = Math.min(100, (P.al || 0) + WTYPES.aliento.alGolpe);
}; }
{ const _hp = hurtPlayer; hurtPlayer = function (dmg, fx, fy) {
  const h0 = S.hp; _hp(dmg * alDef(), fx, fy);
  if (S.hp < h0 && alOn()) { const was = P.al || 0; P.al = Math.max(0, was - 22); if (was >= 45 && P.al < 45) word(P.x, P.y - 34, 'SIN AIRE', '#ffcf8a', 1.1); }
}; }
{ const _ui = useItem; useItem = function (id, w) {
  if (id === 'polvo') { if (!S.inv.polvo) return; if (!alOn()) { toast('Primero aprende a respirar con el Maestro Tadeo, en Alba'); return; } P.al = 100; S.inv.polvo--; if (!S.inv.polvo) delete S.inv.polvo; sfx('heal'); ringFx(P.x, P.y - 9, '#ffe9a0', 20, .35); toast('Tu aliento se llena por completo'); return; }
  _ui(id, w);
}; }
// ---------- ataques ----------
let BALL = null;
function apuntar(rango) {
  let tgt = null, best = rango; const all = boss ? enemies.concat([boss]) : enemies;
  for (const e of all) { if (e.hp <= 0 || e.dead) continue; const d = dist(P.x, P.y - 6, e.x, e.y - e.r * .8 - (e.z || 0)); if (d < best) { best = d; tgt = e; } }
  if (tgt) P.ang = Math.atan2(tgt.y - tgt.r * .8 - (tgt.z || 0) - (P.y - 6), tgt.x - P.x);
  setDir(); return tgt;
}
{ const _atk = attack; attack = function (chg) {
  const w = W(), n = node(w);
  if (n.type === 'orbita') { if (BALL) { P.buf = .25; return; } lanzarOrbita(w, chg); return; }
  if (n.type === 'aliento' && chg && alOn() && (P.al || 0) >= WTYPES.aliento.alCarga) { punoAlba(w); return; }
  const wt = WTYPES[n.type], r0 = wt.reach, a0 = wt.arc;
  if (n.type === 'aliento') { wt.reach = r0 + ranPx(w); wt.arc = a0 * (1 + (w.s.ran || 0) * .004); }
  try { _atk(chg); } finally { wt.reach = r0; wt.arc = a0; }
  P.cd /= velMul(w);
}; }
function lanzarOrbita(w, chg) {
  const n = node(w), wt = WTYPES.orbita, col = wColor(w); apuntar(170);
  let m = 1, fc = false, kbm = 1, big = 0;
  if (chg) { m = 1.5 * (1 + .15 * skR('gir')); kbm = 1.4; big = 2; word(P.x, P.y - 30, 'GIRO', '#e6edf3', 1.1); }
  if (P.ctr > 0) { m *= 2.5; fc = true; P.ctr = 0; big = 2; word(P.x, P.y - 30, 'CONTRA', '#ffe14a', 1.4); }
  P.lastA = T; P.combo = 0; P.cd = wt.cd * (domEl(w) === 'v' ? .88 : 1) / velMul(w);
  CO.swId++; P.swing = { t: 0, dur: .2, ang: P.ang, type: 'orbita', col, big };
  sfx(chg ? 'heavy' : 'swing');
  const t = n.tier, ca = Math.cos(P.ang), sa = Math.sin(P.ang);
  const vm = velMul(w);
  BALL = { x: P.x + ca * 6, y: P.y - 8 + sa * 5, x0: P.x + ca * 6, y0: P.y - 8 + sa * 5, a: P.ang, R: (wt.alcance + (w.s.ran || 0) * .8 + 15 * brW(n, 'ran')) * (chg ? 1.3 : 1), t: 0, ph: 'ida', hit: new Set(), m, fc, kbm, big, chg,
    r: 4 + ((w.s.ran || 0) >= 30 ? 1 : 0) + (brW(n, 'atq') >= 1.5 ? 1 : 0), w, col, giro: wt.giro * (1 + .1 * t), tick: 0, rot: 0, v: 0, trail: [], ida: wt.vel / vm, vm };
}
function bolaGolpe(e, mult, gdBig) {
  const B = BALL; const a = B.ph === 'vuelta' ? Math.atan2(P.y - B.y, P.x - B.x) + Math.PI : B.ph === 'giro' ? Math.atan2(e.y - B.y, e.x - B.x) : B.a;
  hitEnemy(e, B.w, a, B.m * mult, B.ph === 'giro', B.fc, B.kbm, gdBig);
}
function updBall(dt) {
  const B = BALL; if (!B) return;
  if (!S || P.dead || dist(B.x, B.y, P.x, P.y) > 420) { BALL = null; return; }
  B.t += dt; B.rot += dt * (B.ph === 'giro' ? 40 : 22);
  B.trail.unshift([B.x, B.y]); if (B.trail.length > 6) B.trail.pop();
  if (B.ph === 'ida') {
    const p = Math.min(1, B.t / B.ida), k = 1 - (1 - p) * (1 - p), d = B.R * k, cv = (B.curva || 0) * Math.sin(p * Math.PI);
    const nx = B.x0 + Math.cos(B.a) * d - Math.sin(B.a) * cv, ny = B.y0 + (Math.sin(B.a) * d + Math.cos(B.a) * cv) * .9;
    const tx = Math.floor(nx / 16), ty = Math.floor((ny + 8) / 16), g = inb(tx, ty) ? G[idx(tx, ty)] : 0;
    if (solidT(tx, ty) && g !== 4 && g !== 12 && O[idx(tx, ty)] !== 21 && O[idx(tx, ty)] !== 26) { B.ph = 'vuelta'; B.t = 0; B.hit = new Set(); B.v = 120; sfx('block'); burst(B.x, B.y, '#c8d0d8', 6, 50); }
    else { B.x = nx; B.y = ny; }
    if (B.ph === 'ida' && p >= 1 && B.choque) orbChoque(B);
    if (B.ph === 'ida' && p >= 1) { if (B.chg || B.remolino) { B.ph = 'giro'; B.t = 0; sfx('magic'); ringFx(B.x, B.y, '#e6edf3', 14, .3); } else { B.ph = 'vuelta'; B.t = 0; B.hit = new Set(); B.v = 60; } }
  } else if (B.ph === 'giro') {
    if (B.remolino) orbArrastra(B, dt);
    B.tick -= dt; if (B.tick <= 0) { B.tick = B.tickT || .13; B.hit = new Set(); if (!PERF.eco) for (let i = 0; i < 3; i++) { const a = rnd() * TAU; parts.push({ x: B.x + Math.cos(a) * 6, y: B.y + Math.sin(a) * 6, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, life: .2, max: .2, col: rnd() < .5 ? '#ffffff' : B.col, sz: 1, g: 0 }); } }
    if (B.t >= B.giro) { B.ph = 'vuelta'; B.t = 0; B.hit = new Set(); B.v = 80; }
  } else {
    B.v = Math.min(430 * B.vm, B.v + dt * 900 * B.vm); const tx = P.x, ty = P.y - 8, dd = dist(B.x, B.y, tx, ty);
    if (dd < 9 || B.t > 2.2) { BALL = null; sfx('ui'); burst(P.x, P.y - 9, '#c8d0d8', 4, 30); return; }
    B.x += (tx - B.x) / dd * B.v * dt; B.y += (ty - B.y) / dd * B.v * dt;
  }
  // golpes: atraviesa a todos; al girar pega varias veces
  const rr = B.r + (B.ph === 'giro' ? 6 : 0), all = boss ? enemies.concat([boss]) : enemies;
  for (const e of all) {
    if (e.hp <= 0 || e.dead || B.hit.has(e)) continue;
    if (dist(B.x, B.y, e.x, e.y - e.r * .8 - (e.z || 0)) < rr + e.r) { B.hit.add(e); bolaGolpe(e, B.ph === 'giro' ? (B.gm || .42) : B.ph === 'vuelta' ? .8 : 1, B.ph === 'giro' ? 0 : B.big); if (B.ph !== 'giro') hitStop(.02); if (B.ph === 'ida' && B.rebotes > 0 && orbRebota(B, e)) break; }
  }
  // deshace los disparos enemigos que toca
  for (const p of projs) if (p.owner === 'e' && p.life > 0 && dist(p.x, p.y, B.x, B.y) < rr + p.r + 2) { p.life = 0; burst(p.x, p.y, '#e6edf3', 4, 40); }
  gBarrels(B.x, B.y + 6, rr + 4);
}
function punoAlba(w) {
  const n = node(w), wt = WTYPES.aliento; P.al -= wt.alCarga; apuntar(wt.reach + 46);
  let m = 2.6 * (1 + .12 * n.tier) * (1 + .15 * skR('gir')), fc = false;
  if (P.ctr > 0) { m *= 2; fc = true; P.ctr = 0; word(P.x, P.y - 30, 'CONTRA', '#ffe14a', 1.4); }
  P.lastA = T; P.combo = 0; P.cd = wt.cd * 1.7 / velMul(w);
  CO.swId++; P.swing = { t: 0, dur: .34, ang: P.ang, type: 'aliento', col: '#ffe9a0', big: 2, alba: 1 };
  const ca = Math.cos(P.ang), sa = Math.sin(P.ang), cx = P.x + ca * 18, cy = P.y - 6 + sa * 14, rad = 24 + 2 * n.tier + ranPx(w) * 1.5;
  const hi = Math.max(...ELS.map(k => w.s[k] || 0));
  const wl = Object.assign({}, w, { s: Object.assign({}, w.s, { l: hi + 25 }), tmp: 1 }); // la luz del alba manda en este golpe
  let k = 0; const all = boss ? enemies.concat([boss]) : enemies;
  for (const e of all) { if (e.hp <= 0 || e.dead) continue; const ey = e.y - e.r * .8 - (e.z || 0); if (dist(cx, cy, e.x, ey) < rad + e.r || (dist(P.x, P.y - 6, e.x, ey) < wt.reach + e.r + 4 && Math.abs(angDiff(Math.atan2(ey - P.y + 6, e.x - P.x), P.ang)) < 1)) { hitEnemy(e, wl, Math.atan2(ey - P.y + 6, e.x - P.x), m, false, fc, 2.2, 2); k++; } }
  if (k) { addWXP(w, 2 * k); S.hp = Math.min(maxHp(), S.hp + 2 + n.tier * 2 + k); hitStop(.09); }
  word(cx, cy - 18, 'ALBA!', '#ffe9a0', 1.6); sfx('crit'); shake = Math.max(shake, .28); FLASH = Math.max(FLASH, .22);
  ringFx(cx, cy, '#ffe9a0', rad, .35); ringFx(cx, cy, '#ffffff', rad * .6, .25); burst(cx, cy, '#fff1b8', 22, 110);
  gBarrels(cx, cy + 4, rad);
}
// ---------- cada cuadro: aliento, esfera, cambio de estilo, maestros ----------
function cambiarEstilo() {
  if (S.weapons.length < 2) { toast(alOn() || hasSty('aliento') ? 'Aprende la Órbita de Acero con Valka, en Alba, para cambiar de estilo' : 'Todavía no conoces otro estilo'); return; }
  S.eq = (S.eq + 1) % S.weapons.length; menuW = S.eq; P.chg = 0; P.held = 0; P.combo = 0;
  const n = node(W()); word(P.x, P.y - 34, n.type === 'orbita' ? 'ACERO' : 'ALIENTO', n.type === 'orbita' ? '#c8d0d8' : '#ffe9a0', 1.2); sfx('ui');
  toast(ESTN[n.type] + ' · ' + n.name);
}
function updEstilos(dt) {
  P.apunta = Math.max(0, (P.apunta || 0) - dt);
  if (!S) return;
  if (S.styMig) { const n = S.styMig; S.styMig = 0; setTimeout(() => toast('Rocco dejó atrás sus ' + (n > 1 ? n + ' armas' : 'armas') + ': ahora pelea con el Aliento del Alba, con la misma forma y nivel. Valka, en Alba, enseña la Órbita de Acero', 'evo'), 1500); }
  if (input.sx) { input.sx = false; if (!paused && !P.dead) cambiarEstilo(); }
  if (alOn() && !P.dead) {
    const wt = WTYPES.aliento, t = wTier('aliento'), was = P.al || 0;
    const wa = S.weapons.find(x => WEAP[x.id].type === 'aliento'), vb = wa ? (wa.s.vel || 0) * .05 : 0;
    P.al = Math.min(100, was + dt * (wt.alRitmo + 2 * t + vb + (P.moving || P.swing ? 0 : wt.alQuieto)) * (P.hurt > 0 ? 0 : 1));
    if (was < 100 && P.al >= 100) { ringFx(P.x, P.y - 9, '#ffe9a0', 18, .3); }
    if (P.al > 70 && !PERF.eco && rnd() < dt * 8) parts.push({ x: P.x + (rnd() - .5) * 10, y: P.y - 2 - rnd() * 14, vx: 0, vy: -16, life: .5, max: .5, col: rnd() < .5 ? '#ffe9a0' : '#fff6d8', sz: 1, g: 0 });
  } else P.al = 0;
  if (BALL && !paused) updBall(dt);
  if (BALL) P.cd = Math.max(P.cd, .05);
  if (!npcs.some(n => n.id === 'tadeo')) addTownsfolk();
}
function drawEstilos() {
  if (!S) return;
  const k = alK();
  if (k > .45 && !P.dead && P.roll <= 0) { // ondas doradas de respiración a los pies
    const ga = ctx.globalAlpha;
    for (let i = 0; i < 2; i++) { const ph = (T * .9 + i * .5) % 1, r = 5 + ph * 10; ctx.globalAlpha = ga * (1 - ph) * (k - .3); for (let a = 0; a < TAU; a += .35) R(P.x + Math.cos(a + T) * r, P.y - 1 + Math.sin(a + T) * r * .45, 1, 1, i ? '#fff6d8' : '#ffd27a'); }
    ctx.globalAlpha = ga;
  }
  const B = BALL;
  if (B) {
    const ga = ctx.globalAlpha;
    B.trail.forEach(([x, y], i) => { ctx.globalAlpha = ga * (.5 - i * .08); pell(x, y, Math.max(1, B.r - 1 - (i >> 1)), Math.max(1, B.r - 1 - (i >> 1)), i < 2 ? B.col : '#9aa4b0'); });
    ctx.globalAlpha = ga * .3; R(B.x - B.r + 1, B.y + 9, B.r * 2 - 1, 1, '#000'); ctx.globalAlpha = ga;
    drawBola(B.x, B.y, B.r, B.rot, B.col, B.ph === 'giro');
    if (B.ph === 'giro') { ctx.globalAlpha = ga * .6; for (let i = 0; i < 3; i++) { const a = B.rot * .3 + i * TAU / 3; for (let j = 0; j < 5; j++) R(B.x + Math.cos(a + j * .18) * (B.r + 6), B.y + Math.sin(a + j * .18) * (B.r + 6) * .8, 1, 1, j < 2 ? '#ffffff' : B.col); } ctx.globalAlpha = ga; }
    LIGHTS.push([B.x, B.y, 16]);
  }
  drawMaestrosFx();
}
// esfera de acero con dos surcos que giran (y su brillo)
function drawBola(x, y, r, rot, col, big) {
  x = Math.round(x); y = Math.round(y); if (big) r += 1;
  pell(x, y, r, r, '#4a5260'); pell(x, y, r - 1, r - 1, '#8a94a4'); pell(x - 1, y - 1, Math.max(1, r - 2), Math.max(1, r - 2), '#c8d0dc');
  for (let i = 0; i < 2; i++) { const a = rot + i * Math.PI; const cx = Math.cos(a) * (r - 1.5); for (let yy = -r + 1; yy <= r - 1; yy++) R(x + cx * Math.sqrt(1 - (yy * yy) / (r * r)), y + yy, 1, 1, col && col !== '#e6edf3' ? col : '#5a6270'); }
  R(x - Math.ceil(r / 2), y - Math.ceil(r / 2), 2, 1, '#ffffff'); R(x - Math.ceil(r / 2), y - Math.ceil(r / 2) + 1, 1, 1, '#ffffff');
}
// ---------- dibujo en la mano, golpes e iconos ----------
{ const _dh = drawHeld; drawHeld = function (w, x, y, Q = P) {
  const n = WEAP[w.id]; if (!n) return;
  if (n.type !== 'aliento' && n.type !== 'orbita') { _dh(w, x, y, Q); return; }
  const dir = Q.dir, hx = dir === 0 ? x + 4 : dir === 3 ? x - 4 : dir === 1 ? x - 2 : x + 2, hy = y - 7 - ((Q.fr === 1 || Q.fr === 3) ? 1 : 0);
  if (n.type === 'aliento') { if (apunta(Q)) return; R(hx - 1, hy - 1, 3, 3, '#f2d0a6'); R(hx - 1, hy - 1, 3, 1, '#ffe8cc'); R(hx + 1, hy - 1, 1, 3, '#c8946a'); R(hx - 1, hy + 1, 3, 1, wColor(w) === '#e6edf3' ? '#d8a860' : wColor(w)); if (Q === P && alK() > .6 && (T * 6 | 0) % 2) R(hx, hy - 2, 1, 1, '#ffe9a0'); return; }
  if (Q === P && BALL) return;
  drawBola(hx, hy - 1, 3, T * 2, wColor(w), false);
}; }
{ const _ds = drawSwing; drawSwing = function (sw, cx, cy, w = W()) {
  if (sw.type === 'orbita') { const p = sw.t / sw.dur, ca = Math.cos(sw.ang), sa = Math.sin(sw.ang); ctx.globalAlpha = 1 - p; for (let r = 4; r < 4 + 12 * p; r += 2) R(cx + ca * r - sa * 3, cy + sa * r + ca * 3, 1, 1, '#c8d0d8'); ctx.globalAlpha = 1; return; }
  if (sw.type !== 'aliento') { _ds(sw, cx, cy, w); return; }
  const p = sw.t / sw.dur, n = WEAP[w.id] || { tier: 0 }, wrap = sw.col && sw.col.length === 7 ? sw.col : '#d8a860';
  if (sw.spin) { // patada giratoria
    const rad = 18 + n.tier, a0 = sw.ang, aEnd = a0 + TAU * 1.1 * (1 - Math.pow(1 - p, 2)), aS = Math.max(a0, aEnd - TAU * .6);
    ctx.globalAlpha = 1 - p * .4; for (let a = aS; a <= aEnd; a += .06) { const t = (a - aS) / (aEnd - aS + .001); for (let r = rad - 3; r <= rad; r++) R(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, 1, 1, t > .8 ? '#ffffff' : wrap); }
    ctx.globalAlpha = 1; R(cx + Math.cos(aEnd) * rad - 2, cy + Math.sin(aEnd) * rad * .8 - 2, 4, 3, '#ece4d4'); return;
  }
  const big = sw.alba ? 1 : 0, ext = 3 + (9 + big * 5) * Math.sin(Math.min(1, p * 1.6) * Math.PI / 2) * (p > .7 ? (1 - p) / .3 : 1), ca = Math.cos(sw.ang), sa = Math.sin(sw.ang);
  // izquierdo y derecho salen de hombros distintos; el gancho entra en curva desde abajo y sube
  if (sw.mano) { const lado = sw.mano * (Math.cos(sw.ang) < 0 ? -1 : 1), ab = sw.gancho ? (1 - Math.min(1, p * 1.6)) : 1; cx += -sa * lado * 2.5 * (sw.gancho ? 1 + 2 * ab : 1); cy += ca * lado * 2 * (sw.gancho ? 1 + 2 * ab : 1) + (sw.gancho ? 4 * ab - 3 * Math.sin(p * Math.PI) : 0); }
  const fx = cx + ca * ext, fy = cy + sa * ext * .85, s = 4 + big * 3;
  if (sw.gancho && p < .8) { ctx.globalAlpha = .55 * (1 - p); for (let i = 0; i < 9; i++) { const t = i / 8, aa = sw.ang + (sw.mano || 1) * (1 - t) * 1.3; R(cx + Math.cos(aa) * (6 + ext * t) , cy + Math.sin(aa) * (5 + ext * t) * .85 + 3 * (1 - t), 2, 1, i > 6 ? '#ffffff' : '#ffe9a0'); } ctx.globalAlpha = 1; }
  ctx.globalAlpha = .6 * (1 - p); for (let k = 0; k < 4; k++) { const o = (k - 1.5) * 2; R(fx - ca * (6 + k * 3) - sa * o, fy - sa * (6 + k * 3) + ca * o, 2, 1, big ? '#ffe9a0' : '#ffffff'); } ctx.globalAlpha = 1;
  if (big) { ctx.globalAlpha = .35 * (1 - p); pell(fx, fy, 10, 9, '#ffe9a0'); ctx.globalAlpha = 1; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + T * 4; R(fx + Math.cos(a) * (9 + p * 8), fy + Math.sin(a) * (8 + p * 6), 1, 1, '#fff6d8'); } }
  // brazo con la manga del atuendo y un puño de verdad (nudillos, pulgar y venda)
  const man = HERO1.shirt || '#5c3c88';
  for (let r = 1; r < ext - 1; r++) { R(cx + ca * r - 1, cy + sa * r * .85 - 1, 3, 3, man); R(cx + ca * r - 1, cy + sa * r * .85 - 1, 3, 1, shade(man, .25)); }
  const pk = Math.sin(Math.min(1, p * 1.6) * Math.PI / 2) * (p > .7 ? (1 - p) / .3 : 1), esc = big ? 1.6 : sw.gancho ? 1.45 : 1.2;
  if (pk > .35) { // el puño enorme de aliento que se proyecta hacia adelante
    ctx.globalAlpha = .4 * pk; drawPuno(fx + ca * (6 + 10 * pk), fy + sa * (5 + 8 * pk), sw.ang, esc * 1.15, big ? '#ffd27a' : wrap, auraCol(w)); ctx.globalAlpha = 1; // mismo alcance, puño más chico
    if (p > .3 && p < .7) for (let i = 0; i < 6; i++) { const a = sw.ang + (i - 2.5) * .45, r0 = 10 + 8 * pk; R(fx + Math.cos(a) * r0, fy + Math.sin(a) * r0 * .85, 2, 1, i % 2 ? '#ffffff' : '#ffe9a0'); R(fx + Math.cos(a) * (r0 + 3), fy + Math.sin(a) * (r0 + 3) * .85, 1, 1, '#ffffff'); }
  }
  const au = auraAl({ swing: sw }), ac = auraCol(w); if (au) { llamas(fx, fy + 4, au * .8, ac, 10); ctx.globalAlpha = (.26 + Math.sin(T * 25) * .06) * au; drawPuno(fx, fy, sw.ang, esc + .5, ac, ac); ctx.globalAlpha = 1; } // el aura también envuelve el puño
  drawPuno(fx, fy, sw.ang, esc, big ? '#ffd27a' : wrap);
  if (au) { ctx.globalAlpha = .18 * au; drawPuno(fx, fy, sw.ang, esc, ac, ac); ctx.globalAlpha = 1; }
}; }
// aura del Aliento: cuando Rocco golpea, todo su cuerpo y el puño brillan del color de los elementos del Aliento
// (el más fuerte; si hay dos o más parejos, se alternan). Sin elementos, dorado.
function auraCol(w) { // fusiona los colores de los elementos en uno, según la fuerza de cada uno
  const v = ELS.map(k => [k, (w && w.s && w.s[k]) || 0]).filter(a => a[1] > 0);
  if (!v.length) return '#ffd23a';
  let r = 0, g = 0, b = 0, t = 0; for (const [k, n] of v) { const c = parseInt(ELC[k].slice(1), 16); r += (c >> 16) * n; g += (c >> 8 & 255) * n; b += (c & 255) * n; t += n; }
  return '#' + [r, g, b].map(q => Math.round(q / t).toString(16).padStart(2, '0')).join('');
}
function aclara(c, f) { const n = parseInt(c.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(q => Math.round(q + (255 - q) * f).toString(16).padStart(2, '0')).join(''); }
// llamas que suben alrededor del cuerpo: lenguas que se mueven, base de color y puntas más claras, todo translúcido
function llamas(x, y, k, col, alto) {
  const ga = ctx.globalAlpha, pun = aclara(col, .55);
  for (let dx = -8; dx <= 8; dx++) {
    const e = Math.abs(dx) / 8, fl = Math.sin(T * 13 + dx * 1.7) * 3 + Math.sin(T * 21 - dx * 0.9) * 2 + Math.sin(T * 7 + dx * 3.1) * 1.5;
    if (Math.sin(T * 9 + dx * 2.3) > .8) continue; // huecos entre lenguas que van cambiando
    const base = y + 1, top = Math.round(y - alto + e * e * 12 - 3 - fl), h = base - top; if (h < 3) continue;
    const mid = Math.round(top + h * .4);
    ctx.globalAlpha = ga * .24 * k; R(x + dx, mid, 1, base - mid, col);
    ctx.globalAlpha = ga * .2 * k; R(x + dx, top, 1, mid - top, pun);
    if (((T * 16 | 0) + dx) % 5 === 0) { ctx.globalAlpha = ga * .3 * k; R(x + dx, top - 2 - ((T * 40 + dx * 7) % 4 | 0), 1, 1, pun); } // chispa que se desprende
  }
  ctx.globalAlpha = ga;
}
function auraAl(Q) { const sw = Q && Q.swing; if (!sw || sw.type !== 'aliento') return 0; const p = sw.t / sw.dur; return Math.max(0, 1 - p * .6); }
function auraAliento(Q, x, y) {
  const k = auraAl(Q); if (!k) return; const ga = ctx.globalAlpha, fr = golpeFr(Q), col = auraCol(Q === P ? W() : Q.w);
  llamas(x, y, k, col, 24);
  ctx.globalAlpha = ga * .3 * k; // contorno suave del cuerpo
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) heroJ(x + dx, y + dy, Q.dir, fr, HERO1, false, 0, { noShadow: 1, tint: col });
  ctx.globalAlpha = ga;
  if (!PERF.eco && Q === P && rnd() < .6) parts.push({ x: x + (rnd() - .5) * 14, y: y - 4 - rnd() * 18, vx: (rnd() - .5) * 8, vy: -35 - rnd() * 25, life: .4, max: .4, col: rnd() < .6 ? col : aclara(col, .6), sz: 1, g: 0 });
}
// puño con el mismo diseño que la vista previa de la cadena del Aliento (Marcelo lo pidió así):
// bloque de piel de 5×5 con brillo a la derecha, sombra abajo a la izquierda y la venda detrás. Mira a la derecha.
const PUNOC = {};
function punoImg(venda, aura) {
  const k = venda + '|' + (aura || ''); if (PUNOC[k]) return PUNOC[k];
  const c = mk(6, 5), g = c.getContext('2d'), F = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const sk = aura || '#f2d0a6', skH = aura ? '#ffffff' : '#ffe8cc', skD = aura ? shade(aura, -.25) : '#c8946a';
  F(0, 0, 1, 5, aura ? shade(aura, -.1) : venda); // venda
  F(1, 0, 5, 5, sk); F(5, 0, 1, 5, skH); F(1, 3, 3, 1, skD); // puño, brillo y sombra
  return PUNOC[k] = c;
}
function drawPuno(x, y, ang, esc, venda, aura) {
  const im = punoImg(venda || '#d8a860', aura), izq = Math.cos(ang) < -.01, a0 = izq ? Math.PI - ang : ang, a = Math.round(a0 / (Math.PI / 4)) * (Math.PI / 4), e = esc / 1.2;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); if (izq) ctx.scale(-1, 1); ctx.rotate(a); ctx.scale(e, e); ctx.drawImage(im, -3, -2); ctx.restore();
}
// postura del golpe: Rocco se adelanta un poco y abre las piernas
function golpeK(Q) { const sw = Q.swing; if (!sw || sw.type !== 'aliento' || sw.spin) return 0; const p = sw.t / sw.dur; return Math.sin(Math.min(1, p * 1.6) * Math.PI / 2) * (p > .7 ? (1 - p) / .3 : 1); }
const golpeDX = Q => Math.round(Math.cos(Q.swing ? Q.swing.ang : 0) * 2 * golpeK(Q));
const golpeFr = Q => golpeK(Q) > .2 ? 1 : apunta(Q) ? 0 : Q.fr;
// mientras el espíritu ataca (Ráfaga o Técnica), Rocco lo dirige señalando con el índice hacia donde pega
const apunta = Q => Q === P && !Q.swing && !Q.dead && ((P.bar > 0) || (P.apunta || 0) > 0);
function apuntaEsp(Q, x, y) {
  if (!apunta(Q)) return;
  const a = P.ang, ca = Math.cos(a), sa = Math.sin(a), man = HERO1.shirt || '#5c3c88', piel = HERO1.skin || '#f0c4a0';
  const sx = x + (ca >= 0 ? 3 : -4), sy = y - 15 - ((Q.fr === 1 || Q.fr === 3) ? 1 : 0);
  for (let r = 0; r < 7; r++) { R(sx + ca * r, sy + sa * r * .8, 2, 2, man); if (r % 2 === 0) R(sx + ca * r, sy + sa * r * .8, 2, 1, shade(man, .25)); }
  const hx = sx + ca * 7, hy = sy + sa * 7 * .8; R(hx - 1, hy - 1, 3, 3, piel); R(hx - 1, hy + 1, 3, 1, shade(piel, -.25)); // mano cerrada
  for (let r = 2; r < 6; r++) R(hx + ca * r, hy + sa * r * .8, 1, 1, piel); // índice estirado
  R(hx + ca * 6, hy + sa * 6 * .8, 1, 1, '#ffe8cc');
  if ((T * 8 | 0) % 2) R(hx + ca * 9, hy + sa * 9 * .8, 1, 1, '#ffe14a'); // destello en la punta
}
{ const _gs = gSpecial; gSpecial = function (m) { P.apunta = .9; _gs(m); }; }
// colores de cada forma: el primer atributo del camino da el color principal, el último el de acento
function estCols(n) { const p = TPL[n.i].path; if (!p.length) return ['#c8ccd2', '#e6edf3']; return [shade(RAMAC[RAMAS[p[0]]], -.15), RAMAC[RAMAS[p[p.length - 1]]]]; }
{ const _ws = wSprite; wSprite = function (id) {
  const n = WEAP[id]; if (!n || (n.type !== 'aliento' && n.type !== 'orbita')) return _ws(id);
  if (WSC[id]) return WSC[id];
  const c = mk(16, 16), q = painter(c, 950 + n.i + (n.type === 'orbita' ? 20 : 0)), t = n.tier, [mc, ac] = estCols(n), lt = shade(mc, .4);
  if (n.type === 'aliento') {
    if (t >= 2) { for (let a = 0; a < TAU; a += .2) q.p(8 + Math.cos(a) * 7, 8 + Math.sin(a) * 6, a < Math.PI ? ac : mc); }
    if (t >= 3) for (const [x, y] of [[1, 1], [14, 2], [2, 14], [14, 13]]) q.p(x, y, '#ffffff');
    q.rect(4, 5, 8, 7, '#e8c8a0'); for (let i = 0; i < 4; i++) { q.rect(4 + i * 2, 3, 2, 3, '#f0d0a8'); q.p(4 + i * 2, 3, '#f8e4cc'); if (i) q.rect(4 + i * 2, 4, 1, 2, '#c89868'); } q.rect(3, 7, 2, 3, '#e8c8a0'); q.rect(5, 8, 5, 1, '#c89868'); q.rect(4, 6, 8, 1, '#d8b088');
    q.rect(5, 11, 6, 3, t === 0 ? '#ece4d4' : mc); q.rect(5, 12, 6, 1, t === 0 ? '#c8bca8' : shade(mc, -.3)); q.p(4, 9, '#c89868'); q.p(11, 8, '#c89868');
    if (t >= 1) { q.p(6, 6, lt); q.p(9, 6, lt); }
  } else {
    if (t >= 3) for (let a = 0; a < TAU; a += .25) q.p(8 + Math.cos(a) * 7, 8 + Math.sin(a) * 7, ac);
    q.ell(8, 8, 5, 5, '#4a5260'); q.ell(8, 8, 4, 4, '#8a94a4'); q.ell(7, 7, 3, 3, '#c8d0dc');
    for (let y = 4; y <= 12; y++) { q.p(6 + (y > 8 ? 1 : 0), y, t === 0 ? '#5a6270' : mc); q.p(10 - (y > 8 ? 1 : 0), y, t === 0 ? '#5a6270' : mc); }
    q.p(6, 5, '#ffffff'); q.p(5, 6, '#ffffff'); if (t >= 2) { q.p(3, 8, ac); q.p(13, 8, ac); } if (t >= 3) { q.p(8, 1, '#ffffff'); q.p(14, 3, '#ffffff'); }
  }
  WSC[id] = c; return c;
}; }
// ---------- menú de estilos ----------
function wCardS(w, i) {
  const n = node(w), mx = TMAXL[n.tier], dom = domEl(w), ready = evoReady(w).length;
  return `<div class="card${i === S.eq ? ' eq' : ''}${i === menuW ? ' sel' : ''}"><div class="wname"><img class="wico" src="${wURL(w.id)}" alt="">${esc(ESTN[n.type])}</div><div class="mut">${esc(n.name)} · ${TIERN[n.tier]}${i === S.eq ? ' · en uso' : ''}</div>
  <div class="stat"><span>Nivel ${w.lvl}/${mx}</span><div class="bar"><i style="width:${w.lvl >= mx ? 100 : w.xp / wNeed(w) * 100}%;background:#ffcf4a"></i></div><span>${w.pm} PM</span></div>${statRows(w)}
  <div class="mut">Efecto: ${dom ? esc(EFX[dom]) : 'ninguno (llega a 20 en un elemento)'}${ready ? ' · <b style="color:#7de38f">puede evolucionar</b>' : ''}</div>
  <div class="btns">${i !== S.eq ? `<button class="btn" data-a="eq:${i}">Usar</button>` : ''}${i !== menuW ? `<button class="btn sec" data-a="sel:${i}">Mejorar este</button>` : ''}<button class="btn sec" data-a="tree:${i}">Ver en el árbol</button></div></div>`;
}
wCard = wCardS;
tabArmas = function () {
  const w = S.weapons[menuW], mats = Object.keys(S.inv).filter(k => ITEMS[k].mat);
  const falta = [];
  if (!alOn()) falta.push('<div class="card" style="opacity:.8"><div class="wname">Aliento del Alba</div><div class="mut">El Maestro Tadeo, en Alba, te enseña a respirar: tus puños se vuelven más fuertes, rápidos y resistentes.</div></div>');
  if (!hasSty('orbita')) falta.push(`<div class="card" style="opacity:.8"><div class="wname"><img class="wico" src="${wURL('orbita0')}" alt="" style="filter:brightness(.4)">Órbita de Acero</div><div class="mut">Valka la Lanzadora, en Alba, te enseña a lanzar la esfera de acero.</div></div>`);
  return `<h2>Tus estilos</h2><p class="mut">Rocco no usa armas: pelea con estilos. Cada estilo sube de nivel al golpear, y cada nivel da 1 punto de mejora (PM) para repartir en velocidad, ataque, rango o crítico. Con nivel y atributos suficientes evoluciona: cada forma se abre en cuatro, una por atributo, hasta 64 formas finales. Cambia de estilo con el botón Estilo, tocando su nombre arriba a la izquierda, con la tecla X o aquí.${alOn() ? ' Tu aliento: ' + Math.round(P.al || 0) + ' de 100.' : ''}</p>
  <div class="grid">${S.weapons.map(wCard).join('')}${falta.join('')}</div>
  <h3>Repartir puntos en ${esc(ESTN[node(w).type])} · ${w.pm} PM disponibles</h3>
  <p class="mut">Cada punto de mejora suma ${PMSTAT} al atributo que elijas, hasta ${TCAP[node(w).tier]} en esta forma. Las evoluciones piden estos atributos.</p>
  <div class="mats">${RAMAS.map(k => `<div class="mat"><span><span class="dot" style="background:${RAMAC[k]}"></span>${STN[k]} ${w.s[k] || 0}<br><span class="mut">${esc(ATRD[k])}</span></span><button class="btn" data-a="pt:${k}" ${w.pm < 1 || (w.s[k] || 0) >= TCAP[node(w).tier] ? 'disabled' : ''}>+${PMSTAT}</button></div>`).join('')}</div>
  <h3>Fundir materiales en ${esc(ESTN[node(w).type])} · ${Math.min(matUsed(w), matCap(w))}/${matCap(w)}</h3><p class="mut">Los materiales suman elementos (fuego, hielo, rayo, viento, luz) o ataque, y no gastan puntos. Cada forma admite hasta ${matCap(w)} puntos de material en total; al evolucionar el estilo caben más.</p>
  ${mats.length ? `<div class="mats">${mats.map(k => `<div class="mat"><span><span class="dot" style="background:${matCol(ITEMS[k].mat)}"></span>${esc(ITEMS[k].n)} ×${S.inv[k]}<br><span class="mut">${matDesc(ITEMS[k].mat)}</span></span><button class="btn" data-a="mat:${k}">Fundir</button></div>`).join('')}</div>` : '<p class="mut">No tienes materiales. Los sueltan algunos enemigos, salen de cofres y de mazmorras, y Tobin vende los básicos.</p>'}
  <h3>Evoluciones posibles de ${esc(node(w).name)}</h3><div class="grid">${evoBox(w)}</div>`;
};
tabForja = function () { return '<h2>Entrenamiento</h2><p>Aquí entrenan contigo los del pueblo: cada Taller construido da 10% más experiencia a tus estilos.</p><p class="mut">Tus estilos no se funden ni se desgastan. Mejóralos con materiales en Menú, Estilos, y hazlos evolucionar en el Árbol.</p>'; };
shopWhere = function (t) { return t === 'orbita' ? 'Valka la Lanzadora la enseña en Alba.' : 'El Maestro Tadeo lo enseña en Alba.'; };
// tocar el arma en el HUD cambia de estilo
{ const hw = $('hW'); if (hw) { hw.style.pointerEvents = 'auto'; hw.style.cursor = 'pointer'; hw.addEventListener('pointerdown', e => { e.preventDefault(); if (started && !dlgOpen && !menuOpen) input.sx = true; }); } }

// ---------- puntos de atributo y fundir sin gastar puntos ----------
const PMSTAT = 3;
const ATRD = { vel: 'Golpeas más seguido, la esfera vuela más rápido y respiras más rápido.', atq: 'Más daño en cada golpe.', ran: 'Puños de más alcance y esfera que llega más lejos.', cri: 'Más críticos y críticos más fuertes.' };
XACTS.pt = k => { const w = S.weapons[menuW]; if (!w || !RAMAS.includes(k) || w.pm < 1) return; const cap = TCAP[node(w).tier]; if ((w.s[k] || 0) >= cap) { toast('Ese atributo ya llegó al máximo de esta forma'); return; }
  const before = evoReady(w).length; w.s[k] = Math.min(cap, (w.s[k] || 0) + PMSTAT); w.pm--; sfx('mat');
  if (evoReady(w).length > before) toast('¡' + node(w).name + ' ya puede evolucionar! Mira el Árbol', 'evo'); };
// tope de materiales: cada estilo admite una cantidad total de puntos de material (elementos y piedras de afilar)
// según su forma, para que el oro no se convierta en daño sin límite. Sube al evolucionar.
const MATP = [15, 30, 50, 75];
const matUsed = w => { if (w.mt === undefined) w.mt = ELS.reduce((a, k) => a + (w.s[k] || 0), 0); return w.mt; };
const matCap = w => MATP[Math.min(3, node(w).tier)];
applyMat = function (w, id) {
  const it = ITEMS[id]; if (!it || !it.mat || !S.inv[id]) return;
  const cap = TCAP[node(w).tier]; if (!Object.keys(it.mat).some(k => (w.s[k] || 0) < cap)) { toast('Ese elemento ya llegó al máximo de esta forma'); return; }
  const libre = matCap(w) - matUsed(w); if (libre <= 0) { toast(node(w).tier >= 3 ? 'Esta forma final ya llegó a su tope de materiales. Para crecer más, sube de nivel o fusiona esferas' : 'Este estilo ya no admite más materiales en esta forma. Evoluciónalo para fundir más'); return; }
  let usa = 0; for (const k in it.mat) { const add = Math.min(it.mat[k], cap - (w.s[k] || 0), libre - usa); if (add > 0) { w.s[k] = (w.s[k] || 0) + add; usa += add; } }
  w.mt = matUsed(w) + usa;
  S.inv[id]--; if (S.inv[id] <= 0) delete S.inv[id]; sfx('mat');
};
statRows = function (w) {
  const cap = TCAP[node(w).tier];
  return [...RAMAS, ...ELS].map(k => `<div class="stat"><span>${STN[k]}</span><div class="bar"><i style="width:${Math.min(100, (w.s[k] || 0) / cap * 100)}%;background:${RAMAC[k] || ELC[k]}"></i></div><span>${w.s[k] || 0}</span></div>`).join('');
};
{ const _eb = evoBox; evoBox = function (w) { return node(w).children.length ? _eb(w) : '<p class="mut">Este estilo ya llegó a una forma final. Sigue subiendo atributos para pegar más fuerte.</p>'; }; }
// ---------- árbol: se muestra el camino elegido, de cuatro en cuatro ----------
tabArbol = function () {
  const sel = S.weapons[menuW], cmp = sel && node(sel).type === treeType ? sel : null;
  const own = S.weapons.map((w, i) => [w, i]).filter(([w]) => node(w).type === treeType);
  const fn = WEAP[menuNode] && WEAP[menuNode].type === treeType ? WEAP[menuNode] : cmp ? node(cmp) : WEAP[treeType + '0'];
  let fp = TPL[fn.i].path;
  if (cmp && fp.length < 2) { const cp = TPL[node(cmp).i].path; if (cp.length > fp.length && fp.every((b, j) => cp[j] === b)) fp = cp.slice(0, 2); }
  const cols = [[0], [1, 2, 3, 4], fp.length >= 1 ? WEAP[treeType + pathIdx(fp.slice(0, 1))].children.map(c => WEAP[c].i) : [], fp.length >= 2 ? WEAP[treeType + pathIdx(fp.slice(0, 2))].children.map(c => WEAP[c].i) : []];
  const pos = {}; cols.forEach((c, x) => c.forEach((i, r) => { pos[i] = [x * 150, (c.length === 1 ? 1.5 : r) * 62]; }));
  let lines = '', nodes = '';
  for (const i in pos) {
    const id = treeType + i, n = WEAP[id], [x, y] = pos[i];
    for (const ch of n.children) { const c = WEAP[ch]; if (!pos[c.i]) continue; const [x2, y2] = pos[c.i]; const col = cmp && cmp.id === id ? (canEvolve(cmp, ch) ? '#7de38f' : '#7fb3ff') : (S.seen[id] && S.seen[ch] ? '#f0dfae' : '#3d4a4a'); lines += `<path d="M${x + 132} ${y + 27}H${x + 141}V${y2 + 27}H${x2}" stroke="${col}" stroke-width="2" fill="none"/>`; }
    let cls = 'node'; if (S.seen[id]) cls += ' seen'; if (cmp && cmp.id === id) cls += ' cur'; else if (cmp && node(cmp).children.includes(id)) cls += canEvolve(cmp, id) ? ' ok' : ' next'; if (menuNode === id) cls += ' pick';
    const p = TPL[n.i].path, last = p.length ? RAMAS[p[p.length - 1]] : null;
    const rq = !p.length ? 'Forma inicial' : Object.entries(n.req).map(([k, v]) => (k === 'lvl' ? 'Nv ' : STN[k].slice(0, 3) + ' ') + v).join(' · ');
    nodes += `<button class="${cls}" style="left:${x}px;top:${y}px;height:56px${last ? ';border-left:4px solid ' + RAMAC[last] : ''}" data-a="node:${id}"><img src="${wURL(id)}" alt=""><b>${esc(n.name)}</b>${rq}</button>`;
  }
  const n = fn, pth = TPL[n.i].path;
  let det = `<div class="card detail"><div class="wname"><img class="wico big" src="${wURL(n.id)}" alt="">${esc(n.name)}</div><div class="mut">${WTYPES[n.type].n} · ${TIERN[n.tier]} · nivel máximo ${TMAXL[n.tier]} · atributos hasta ${TCAP[n.tier]}</div>`;
  det += tierTxt(n); if (!n.i) det += `<p>${esc(WTYPES[n.type].d)}</p>`;
  else {
    det += `<p>Al evolucionar suma ${matDesc(n.gain)} y vuelve a nivel 1 conservando todo lo ganado.</p><p class="mut">Viene de: ${n.parents.map(q => esc(WEAP[q].name)).join(' o ')}</p>`;
    if (cmp && node(cmp).children.includes(n.id)) { const rows = reqCheck(cmp, n.id); det += `<ul class="req">${rows.map(r => `<li class="${r.ok ? 'y' : 'n'}">${r.ok ? '✓' : '✗'} ${STN[r.k]} ${r.need} (tu ${esc(node(cmp).name)}: ${r.have})</li>`).join('')}</ul>`; if (canEvolve(cmp, n.id)) det += `<button class="btn" data-a="evo:${n.id}">Evolucionar ahora</button>`; }
    else det += `<ul class="req">${Object.entries(n.req).map(([k, v]) => `<li>${STN[k]} ${v}</li>`).join('')}</ul>${cmp ? `<p class="mut">Tu ${esc(node(cmp).name)} no evoluciona directo a esta forma.</p>` : ''}`;
  }
  if (n.children.length) det += `<p class="mut">Se abre en: ${n.children.map(c => esc(WEAP[c].name)).join(', ')}. Toca una forma para ver hacia dónde sigue.</p>`;
  det += '</div>';
  const camino = pth.length ? `<div class="mut">Viendo el camino: ${pth.map(b => `<b style="color:${RAMAC[RAMAS[b]]}">${RAMAN[RAMAS[b]]}</b>`).join(' + ')} · <button class="chip" data-a="node:${treeType}0">Volver al inicio</button></div>` : '<div class="mut">Toca una de las cuatro formas para ver cómo se abre.</div>';
  return `<h2>Árbol de formas</h2><div class="btns" style="margin:0 0 6px">${Object.keys(WTYPES).map(t => `<button class="chip${t === treeType ? ' on' : ''}" data-a="ttype:${t}">${WTYPES[t].n}</button>`).join('')}</div>
  <div class="mut">${own.length ? 'Comparando con: ' : `Aún no aprendes ${WTYPES[treeType].n}. ${shopWhere(treeType)}`}${own.map(([w, i]) => `<button class="chip${i === menuW ? ' on' : ''}" style="margin:2px" data-a="tw:${i}">${esc(node(w).name)} Nv ${w.lvl}</button>`).join('')}</div>
  <div class="legend"><span class="lg-cur">tu estilo</span><span class="lg-ok">lista para evolucionar</span><span class="lg-next">siguiente paso</span><span class="lg-seen">ya aprendida</span><span class="lg-lock">por descubrir</span></div>
  <div class="legend">${RAMAS.map(k => `<span style="border-left:4px solid ${RAMAC[k]};padding-left:4px">${RAMAN[k]}</span>`).join('')}</div>
  ${camino}<div class="treewrap"><div class="tree" style="width:582px;height:242px"><svg width="600" height="242">${lines}</svg>${nodes}</div></div>${det}`;
};
