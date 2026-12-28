// ================= espíritus guardianes (aparecen detrás del héroe, golpean en ráfaga y despiertan) =================
// Cada jefe de caverna vencido despierta un espíritu nuevo y más fuerte. Cada espíritu sube de nivel y
// despierta dos veces (Nv 10 y Nv 25), con más poder y un dibujo más elaborado.
const MT = {
  eco: { n: 'Eco Pálido', role: 'Espíritu inicial', el: null, dmg: .62, rate: .095, reach: 22, arc: .9, auto: 1.7, size: 56,
    d: 'Un espíritu tímido y delgado, de máscara sin rostro. Sus puños son livianos, pero nunca te deja solo.',
    sp: { k: 'push', n: 'Empujón espectral', cd: 7, d: 'Una onda que empuja lejos a los enemigos que tienes enfrente.' },
    pal: { b: '#d8d0f0', d: '#7a70a8', a: '#ffffff', g: '#c8b8ff', e: '#3a2a5a' } },
  vendaval: { n: 'Vendaval Carmesí', role: 'Boxeador de rayo', el: 'r', dmg: .95, rate: .07, reach: 24, arc: 1, auto: 1.4, size: 64,
    d: 'Un peleador rojo y blanco con casco de cresta. Su ráfaga es la más rápida de todas y salta de enemigo en enemigo.',
    sp: { k: 'mega', n: 'Tormenta de mil puños', cd: 10, d: 'Una ráfaga larga y ancha, el doble de rápida, que termina en un golpe enorme.' },
    pal: { b: '#e0404a', d: '#7a1424', a: '#f4f0e8', g: '#ffd84a', e: '#ffe14a' } },
  espina: { n: 'Espina Esmeralda', role: 'Domadora de raíces', el: 'v', dmg: 1.1, rate: .085, reach: 26, arc: 1, auto: 1.3, size: 64,
    d: 'Un espíritu de enredaderas y espinas con una corona de flores. Sus golpes empujan con fuerza.',
    sp: { k: 'thorns', n: 'Jardín de espinas', cd: 12, d: 'Brotan espinas a tu alrededor: atrapan a los enemigos y los hieren varios segundos.' },
    pal: { b: '#3a9a5a', d: '#164a2a', a: '#ff6a9a', g: '#b8ff7a', e: '#fff0a0' } },
  monarca: { n: 'Monarca de Bronce', role: 'Coloso real', el: 'l', dmg: 1.45, rate: .11, reach: 26, arc: 1.1, auto: 1.5, size: 72,
    d: 'Una armadura real con corona y capa. Pega lento pero muy fuerte, y cada golpe te devuelve algo de vida.',
    sp: { k: 'quake', n: 'Puño sísmico', cd: 12, d: 'Golpea el suelo: aturde a todos alrededor y te cubre con un escudo que baja el daño.' },
    pal: { b: '#c8963a', d: '#6a4a1a', a: '#fff0b0', g: '#ffe14a', e: '#ff4a4a', c: '#8a1a2a' } },
  furia: { n: 'Furia Volcánica', role: 'Demonio de magma', el: 'f', dmg: 1.6, rate: .08, reach: 24, arc: 1, auto: 1.2, size: 72,
    d: 'Obsidiana con grietas de magma, cuernos y una melena de fuego. Sus puños dejan a los enemigos ardiendo.',
    sp: { k: 'dash', n: 'Embestida volcánica', cd: 9, d: 'Cruzas la pantalla envuelto en fuego, sin recibir daño, quemando todo lo que tocas.' },
    pal: { b: '#2e2630', d: '#141016', a: '#ff6a2a', g: '#ffcf4a', e: '#ffe14a' } },
  instante: { n: 'Reina del Instante', role: 'Señora del hielo y el reloj', el: 'h', dmg: 1.8, rate: .075, reach: 26, arc: 1.05, auto: 1.2, size: 72,
    d: 'Una dama de cristal con un reloj de hielo tras la cabeza. Sus golpes congelan y su técnica detiene el instante.',
    sp: { k: 'freeze', n: 'Instante helado', cd: 18, d: 'Congela a todos los enemigos de la pantalla 3 segundos (a los jefes, 1,5) y deshace sus disparos.' },
    pal: { b: '#bfe6f8', d: '#3e6e9c', a: '#ffffff', g: '#9fe8ff', e: '#1a3a6a' } },
};
const GORDER = ['eco', 'vendaval', 'espina', 'monarca', 'furia', 'instante'];
const MTIER = ['Latente', 'Despertado', 'Pleno'], MMUL = [1, 1.35, 1.8], MRANK = [1, 10, 25], MLVLMAX = 40;
const MF = {};
GORDER.forEach((ty, k) => { for (let i = 0; i < 3; i++) MF[ty + i] = { id: ty + i, type: ty, i, n: MT[ty].n, el: MT[ty].el, pal: MT[ty].pal, d: MT[ty].d, tier: i, ord: k }; });
const MBOSS = GORDER.slice(1); // jefe k despierta MBOSS[k]
const MELS = ['f', 'h', 'r', 'v', 'l'];
let MIN = null;
const mNeed = l => Math.floor(16 * Math.pow(l, 1.45));
const curMin = () => S && S.mq >= 0 && S.minions[S.mq] ? S.minions[S.mq] : null;
const mDmg = m => (3 + m.lvl * .9) * MT[MF[m.f].type].dmg * MMUL[MF[m.f].tier] * (1 + gearStat('mdmg') / 100);
const mShield = f => false;
const gRankFor = l => l >= MRANK[2] ? 2 : l >= MRANK[1] ? 1 : 0;
function giveMin(ty, quiet) {
  if (!S || !MT[ty] || S.minions.some(m => MF[m.f] && MF[m.f].type === ty)) return false;
  const old = S.mq; S.minions.push({ f: ty + '0', lvl: 1, xp: 0 }); S.mseen[ty + '0'] = 1;
  S.mq = S.minions.length - 1; // el espíritu nuevo pasa a acompañarte
  if (old >= 0 && S.minions[old]) S.mq2 = old; // y el anterior queda de apoyo para el cambio rápido
  if (!quiet) toast(MT[ty].n + ' despertó en ti. Míralo en Menú, Espíritus', 'evo'); return true;
}
function addMXP(a, m) {
  m = m || curMin(); if (!m || a <= 0 || m.lvl >= MLVLMAX) return;
  m.xp += a;
  while (m.lvl < MLVLMAX && m.xp >= mNeed(m.lvl)) {
    m.xp -= mNeed(m.lvl); m.lvl++; toast(MF[m.f].n + ' sube a Nv ' + m.lvl, 'lvl'); if (MIN && MIN.f === m.f) burst(MIN.x, MIN.y - 18, MF[m.f].pal.g, 14);
    const r = gRankFor(m.lvl), f = MF[m.f]; if (r > f.tier) gAwaken(m, f.type + r);
  }
  if (m.lvl >= MLVLMAX) m.xp = 0;
}
function gAwaken(m, nid) {
  m.f = nid; S.mseen[nid] = 1; sfx('evo'); shake = .35; FLASH = .4;
  const f = MF[nid];
  if (MIN && curMin() === m) { MIN.f = nid; for (let i = 0; i < 3; i++) burst(MIN.x, MIN.y - 16, f.pal.g, 24); ringFx(P.x, P.y - 12, f.pal.g, 40, .5); }
  banner(f.n, '¡Despierta como espíritu ' + MTIER[f.tier].toLowerCase() + '!'); saveGame();
}
// compatibilidad con el menú y el guardado anteriores
function mReq() { return []; } function mCanEvo() { return false; } function mEvoReady() { return []; } function mEvolve() { return false; }
function mFeedXP(id) { const it = ITEMS[id]; if (!it || !it.mat) return 0; return Object.values(it.mat).reduce((a, b) => a + b, 0) * 14; }
function mFeed(m, id) {
  if (!m || !S.inv[id] || !mFeedXP(id)) return; if (m.lvl >= MLVLMAX) { toast(MF[m.f].n + ' ya está en el nivel máximo'); return; }
  const xp = mFeedXP(id); S.inv[id]--; if (!S.inv[id]) delete S.inv[id]; sfx('mat'); addMXP(xp, m); toast(MF[m.f].n + ' recibe ' + ITEMS[id].n + ' (+' + xp + ' exp)');
}
// ---------- en el mundo ----------
function spawnMin() {
  const m = curMin(); if (!m) { MIN = null; return; }
  MIN = { isMin: true, f: m.f, x: P.x - 10, y: P.y - 2, face: 1, t: 0, cd: 1, atkT: 0, z: 6, fr: 0, ang: P.ang, bar: 0, flare: .6 };
  burst(MIN.x, MIN.y - 16, MF[m.f].pal.g, 16);
}
function minTargets() { return boss && boss.hp > 0 ? enemies.concat([boss]) : enemies; }
function gBarrels(bx, by, br) {
  for (let yy = (by / 16 | 0) - 2; yy <= (by / 16 | 0) + 2; yy++) for (let xx = (bx / 16 | 0) - 2; xx <= (bx / 16 | 0) + 2; xx++) {
    if (!inb(xx, yy)) continue; const o = O[idx(xx, yy)];
    if (o === 21 && dist(bx, by, xx * 16 + 8, yy * 16 + 10) < br) breakBarrel(xx, yy);
    else if (o === 26 && dist(bx, by, xx * 16 + 8, yy * 16 + 8) < br + 2) breakCrack(xx, yy);
  }
}
// golpe en cono frente al héroe; devuelve cuántos enemigos tocó
function gPunch(m, mult, reach, arc, kb, xpCh, ang, gd) {
  const f = MF[m.f], ty = MT[f.type], a0 = ang ?? P.ang; let n = 0;
  const ox = P.x, oy = P.y - 8;
  for (const e of minTargets()) {
    if (e.hp <= 0 || e.dead) continue;
    const ex = e.x - ox, ey = e.y - e.r * .8 - (e.z || 0) - oy, d = Math.hypot(ex, ey);
    if (d < reach + e.r && (Math.abs(angDiff(Math.atan2(ey, ex), a0)) < arc || d < e.r + 6)) {
      minionHit(e, mDmg(m) * mult, ty.el, a0, kb, rnd() < .08 + gearStat('crit') / 100, xpCh, gd); n++;
    }
  }
  gBarrels(ox + Math.cos(a0) * 16, oy + 4 + Math.sin(a0) * 16, 16);
  return n;
}
function gFinisher(m, mult) {
  const f = MF[m.f]; const n = gPunch(m, mult, MT[f.type].reach + 8, 1.1, 260, 1, undefined, 12);
  word(P.x + Math.cos(P.ang) * 18, P.y - 26, 'TOMA!', f.pal.g, 1.4); sfx('crit'); shake = Math.max(shake, .22); if (n) hitStop(.07);
  ringFx(P.x + Math.cos(P.ang) * 16, P.y - 10 + Math.sin(P.ang) * 10, f.pal.g, 14, .25);
}
function gStartBarrage(m, mega) {
  const f = MF[m.f], ty = MT[f.type];
  P.bar = mega ? 1.7 * (P.barPw || 1) : 2.4; P.barMega = !!mega; if (!mega) P.barPw = 1; P.barT = 0; P.barN = 0; P.poseC = 0; P.idle = 0;
  if (MIN) { MIN.bar = 1; MIN.flare = .4; }
  sfx('magic');
}
function gEndBarrage(m) {
  if (!P.bar) return; const mega = P.barMega; P.bar = 0; P.barMega = false; if (MIN) MIN.bar = 0;
  if ((P.barN || 0) >= 4) gFinisher(m, (mega ? 6 : 2.6 + MF[m.f].tier * .4) * (mega ? P.barPw || 1 : 1)); P.barPw = 1;
}
function gSpecial(m) {
  const f = MF[m.f], ty = MT[f.type], k = ty.sp.k, col = f.pal.g, a = P.ang;
  // la barra de Pose potencia la técnica: hasta ×2,2 de daño y más alcance y duración
  const pb = P.pb || 0, pw = 1 + pb / 100 * 1.2, pr = 1 + pb / 100 * .5, d = mDmg(m) * pw; P.pb = 0;
  P.spCd = ty.sp.cd * (1 - .05 * f.tier); P.poseC = 0; P.idle = 0; if (MIN) { MIN.flare = 1 + pb / 100; MIN.atkT = .5; }
  banner(ty.sp.n, pb >= 50 ? '¡Potenciada con tu pose! ×' + pw.toFixed(1).replace('.', ',') : f.n); FLASH = Math.max(FLASH, .25 + pb / 400);
  if (pb >= 50) { ringFx(P.x, P.y - 12, '#ffe14a', 26 * pr, .35); shake = Math.max(shake, .2); }
  if (k === 'push') {
    sfx('boom'); ringFx(P.x + Math.cos(a) * 14, P.y - 8 + Math.sin(a) * 10, col, 30 * pr, .35);
    for (const e of minTargets()) { if (e.hp <= 0) continue; const ex = e.x - P.x, ey = e.y - P.y, dd = Math.hypot(ex, ey); if (dd < 70 * pr + e.r && Math.abs(angDiff(Math.atan2(ey, ex), a)) < 1.1) { minionHit(e, d * 3.2, null, Math.atan2(ey, ex), 420, false, 1, 25 * pw); if (!e.boss) e.stun = Math.max(e.stun || 0, .8 * pw); } }
  } else if (k === 'mega') {
    P.barPw = pw; gStartBarrage(m, true);
  } else if (k === 'thorns') {
    sfx('heavy'); P.thorn = { x: P.x, y: P.y, t: 4.2 * pr, tick: 0, r: (64 + f.tier * 8) * pr, d: d * 1.6 };
    for (let i = 0; i < 30 + pb / 4; i++) { const aa = rnd() * TAU, rr = rnd() * P.thorn.r; MARKS2.push({ x: P.x + Math.cos(aa) * rr, y: P.y + Math.sin(aa) * rr * .7, t: P.thorn.t, h: 3 + rnd() * 4 | 0, col: rnd() < .2 ? f.pal.a : f.pal.b }); }
  } else if (k === 'quake') {
    sfx('boom'); shake = .5; ringFx(P.x, P.y - 4, col, 70 * pr, .45); burst(P.x, P.y, '#d9c9a8', 30, 120);
    for (const e of minTargets()) { if (e.hp <= 0) continue; const dd = dist(e.x, e.y, P.x, P.y); if (dd < 74 * pr + e.r) { minionHit(e, d * 4.2, 'l', Math.atan2(e.y - P.y, e.x - P.x), 200, false, 1, 45 * pw); if (e.boss) e.cd = Math.max(e.cd || 0, 1.2); else e.stun = Math.max(e.stun || 0, 1.8 * pr); } }
    P.shield = (6 + f.tier * 2) * pr;
  } else if (k === 'dash') {
    sfx('heavy'); P.dash = { t: .32 * pr, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, hit: new Set(), d: d * 4 }; P.inv = Math.max(P.inv, .5 * pr);
  } else if (k === 'freeze') {
    sfx('evo'); FLASH = .6; P.frz = Math.min(5, 3 * pw);
    projs = projs.filter(p => { if (p.owner !== 'p') { burst(p.x, p.y, '#d9f6ff', 4, 30); return false; } return true; });
    for (const e of minTargets()) { if (e.hp <= 0) continue; const on = Math.abs(e.x - P.x) < view.w * .6 && Math.abs(e.y - P.y) < view.h * .6; if (!on) continue; if (e.boss) e.frz = Math.min(2.5, 1.5 * pw); else e.stun = Math.max(e.stun || 0, P.frz); e.slow = Math.max(e.slow || 0, 4); e.frzV = 3; minionHit(e, d * 2, 'h', 0, 0, false, 1, 20 * pw); }
  }
}
// ---------- cambio rápido: dos espíritus, uno al frente y otro de apoyo ----------
const supMin = () => S && S.mq2 >= 0 && S.mq2 !== S.mq && S.minions[S.mq2] ? S.minions[S.mq2] : null;
function gSwap() {
  const m = curMin(), n = supMin(); if (!m) return;
  if (!n) { toast(S.minions.length > 1 ? 'Elige un espíritu de apoyo en Menú, Espíritus' : 'Necesitas un segundo espíritu para cambiar'); return; }
  if ((P.swCd || 0) > 0 || P.dead) return;
  P.spCds = P.spCds || {}; P.spCds[MF[m.f].type] = P.spCd || 0;
  if (P.bar) { P.bar = 0; P.barMega = false; }
  const a = S.mq; S.mq = S.mq2; S.mq2 = a; mSel = S.mq;
  const nf = MF[n.f]; P.spCd = P.spCds[nf.type] || 0; P.swCd = 1.2;
  spawnMin(); MIN.x = P.x + Math.cos(P.ang) * 12; MIN.y = P.y + Math.sin(P.ang) * 8; MIN.atkT = .45; MIN.flare = 1.3;
  for (let i = 0; i < 2; i++) burst(MIN.x, MIN.y - 16, nf.pal.g, 18); ringFx(P.x, P.y - 12, nf.pal.g, 34, .3);
  word(P.x, P.y - 34, 'CAMBIO', nf.pal.g, 1.3); sfx('magic');
  // entrada con golpe: sirve para encadenar técnicas
  if (gPunch(n, 2.2, 38, Math.PI, 160, 1, P.ang, 10)) hitStop(.05);
  toast(nf.n + ' al frente' + (P.spCd > 0 ? ' · técnica en ' + Math.ceil(P.spCd) + ' s' : ' · técnica lista'));
}
// ---------- guardia de los jefes: se rompe con presión y los deja aturdidos ----------
const GBRK = 5, GDAZE = 2.5;
const gMaxFor = e => Math.round(80 * (1 + .3 * ((e.phase || 1) - 1)));
function bossGuard(e, d, gd) {
  if (!e || !e.boss || e.hp <= 0 || (CO.on && CO.role === 'guest')) return d;
  if (e.gmax === undefined) { e.gmax = gMaxFor(e); e.guard = e.gmax; e.gph = e.phase || 1; }
  e.gT = 2.5;
  if (e.broken > 0) return Math.max(1, Math.round(d * 1.5));
  if (e.st === 'phase') return d;
  e.guard -= gd || 0;
  if (e.guard <= 0) { guardBreak(e); return Math.max(1, Math.round(d * 1.5)); }
  return Math.max(1, Math.round(d * .75));
}
function guardBreak(e) {
  e.guard = 0; e.broken = GBRK; e.dazed = GDAZE; e.st = 'idle'; e.pt = 1; e.wt = 0; e.z = 0; e.kx = e.ky = 0;
  word(e.x, e.y - e.r * 2 - 14, 'GUARDIA ROTA', '#9fe8ff', 1.6); banner(e.b.n, '¡Guardia rota! Aprovecha: recibe más daño'); sfx('crit'); hitStop(.12); shake = Math.max(shake, .4); FLASH = Math.max(FLASH, .3);
  ringFx(e.x, e.y - e.r, '#9fe8ff', e.r + 20, .4); for (let i = 0; i < 3; i++) burst(e.x, e.y - e.r - (e.z || 0), '#bfefff', 16, 90);
  P.pb = Math.min(100, (P.pb || 0) + 25); // romper la guardia te da ánimo para posar
}
function guardTick(e, dt) {
  if (e.gmax === undefined) { e.gmax = gMaxFor(e); e.guard = e.gmax; e.gph = e.phase || 1; }
  if ((e.phase || 1) !== e.gph) { e.gph = e.phase || 1; if (!(e.broken > 0)) { e.gmax = gMaxFor(e); e.guard = e.gmax; } }
  if (e.broken > 0) { e.broken -= dt; if (e.broken <= 0) { e.broken = 0; e.gmax = gMaxFor(e); e.guard = e.gmax; e.gT = 1; } }
  else { e.gT = (e.gT || 0) - dt; if (e.gT <= 0) e.guard = Math.min(e.gmax, e.guard + dt * (12 + 6 * (e.phase || 1))); }
}
let MARKS2 = [];
function updMinion(dt) {
  P.shield = Math.max(0, (P.shield || 0) - dt); P.spCd = Math.max(0, (P.spCd || 0) - dt); P.frz = Math.max(0, (P.frz || 0) - dt); P.swCd = Math.max(0, (P.swCd || 0) - dt);
  if (P.spCds) for (const k in P.spCds) P.spCds[k] = Math.max(0, P.spCds[k] - dt); if (P.pb === undefined) P.pb = 0;
  for (const mk2 of MARKS2) mk2.t -= dt; MARKS2 = MARKS2.filter(q => q.t > 0);
  const m = curMin(); if (!m) { MIN = null; P.bar = 0; P.cpose = false; P.gsHold = false; P.pose = 0; return; }
  if (!MIN || MIN.f !== m.f) spawnMin();
  const M = MIN, f = MF[m.f], ty = MT[f.type];
  M.t += dt; M.cd -= dt; M.atkT -= dt; M.flare = Math.max(0, M.flare - dt);
  if (P.en === undefined) P.en = 100;
  P.en = clamp(P.en + dt * (P.bar > 0 ? -(P.barMega ? 0 : 42 - f.tier * 6) : 24 + f.tier * 5), 0, 100);
  // pose dramática al quedarse quieto fuera de combate (llena un poco la barra de Pose)
  const calm = !P.moving && !P.swing && !P.bar && !P.blk && !P.dead && !P.fish && !(boss && boss.hp > 0);
  P.idle = calm ? (P.idle || 0) + dt : 0; if (P.idle > 2.6 && !P.poseC && !P.cpose) { P.poseC = 1; P.poseK = (P.poseK || 0) + 1; sfx('ui'); } if (!calm) P.poseC = 0;
  if (P.poseC && P.pb < 50) P.pb = Math.min(50, P.pb + dt * 10);
  if (P.dead) { if (P.bar) gEndBarrage(m); input.gb = false; input.gsDown = input.gsUp = false; P.gsHold = false; P.cpose = false; }
  else if (!paused && !P.fish) {
    // Técnica: tocar la usa; mantener hace posar a Rocco y llena la barra de Pose; al soltar sale potenciada
    if (input.gsDown) { input.gsDown = false; if (!dlgOpen) { P.gsHold = true; P.gsT = 0; } }
    if (P.gsHold) P.gsT += dt;
    if (input.gsUp) { input.gsUp = false; if (P.gsHold) { P.gsHold = false; if (P.spCd <= 0) gSpecial(m); else if (P.gsT < .22) toast(ty.sp.n + ': lista en ' + Math.ceil(P.spCd) + ' s'); } }
    const cp = P.gsHold && P.gsT >= .22 && !P.moving && !P.swing && !P.bar && !P.dash && !P.blk && P.roll <= 0;
    if (cp && !P.cpose) { P.poseK = (P.poseK || 0) + 1; word(P.x, P.y - 36, 'POSE', '#ffe14a', 1.3); sfx('ui'); ringFx(P.x, P.y - 12, '#ffe14a', 16, .25); }
    if (cp) { const was = P.pb; P.pb = Math.min(100, P.pb + dt * (48 + 8 * f.tier)); if (was < 50 && P.pb >= 50) { word(P.x, P.y - 42, '+', '#ffe14a', 1.6); sfx('lvl'); } if (was < 100 && P.pb >= 100) { word(P.x, P.y - 42, 'MAX', '#ffe14a', 1.6); sfx('evo'); FLASH = Math.max(FLASH, .2); } }
    P.cpose = cp;
    if (input.gc) { input.gc = false; gSwap(); }
    if (input.gb && !P.bar && P.en >= 20 && !P.blk) gStartBarrage(m, false);
    else if (input.gb && !P.bar && P.en < 20 && !P.enWarn) { P.enWarn = 1; toast('Tu espíritu está recuperando energía'); }
    if (!input.gb) P.enWarn = 0;
  }
  P.pose = P.poseC || P.cpose ? 1 : 0;
  if (!P.dead && !paused && !P.fish) {
    if (P.bar > 0) {
      P.bar -= dt; P.barT -= dt;
      const t = P.target; // apunta al enemigo más cercano al empezar cada golpe
      let tg = null, bd = 60; for (const e of minTargets()) { if (e.hp <= 0) continue; const dd = dist(P.x, P.y - 6, e.x, e.y - e.r * .8); if (dd < bd) { bd = dd; tg = e; } }
      if (tg) { P.ang = Math.atan2(tg.y - tg.r * .8 - (P.y - 6), tg.x - P.x); setDir(); }
      while (P.barT <= 0) {
        P.barT += ty.rate * (P.barMega ? .5 : 1); P.barN++;
        const hit = gPunch(m, P.barMega ? .8 * (P.barPw || 1) : .55, ty.reach * (P.barMega ? 1.35 : 1), ty.arc * (P.barMega ? 1.3 : 1), 5, .35, undefined, 1.8);
        if (hit) { if (P.barN % 3 === 0) sfx('hit'); if (P.barN % 6 === 0) hitStop(.02); } else if (P.barN % 4 === 0) sfx('swing');
      }
      if (P.bar <= 0 || (!P.barMega && (!input.gb || P.en <= 0))) gEndBarrage(m);
    }
  }
  if (P.dash) {
    P.dash.t -= dt; const ox = P.x, oy = P.y; moveE(P, P.dash.vx * dt, P.dash.vy * dt, 4);
    parts.push({ x: P.x + (rnd() - .5) * 8, y: P.y - 6 - rnd() * 10, vx: -P.dash.vx * .1, vy: -20, life: .45, max: .45, col: rnd() < .5 ? '#ff6a2a' : '#ffcf4a', sz: 2, g: 0 });
    for (const e of minTargets()) if (e.hp > 0 && !P.dash.hit.has(e) && dist(e.x, e.y - e.r, P.x, P.y - 6) < e.r + 14) { P.dash.hit.add(e); minionHit(e, P.dash.d || mDmg(m) * 4, 'f', Math.atan2(P.dash.vy, P.dash.vx), 200, true, 1, 30); e.burn = 3; e.burnD = mDmg(m) * .5; e.burnT = .5; }
    if (P.dash.t <= 0 || Math.hypot(P.x - ox, P.y - oy) < .5) P.dash = null;
  }
  if (P.thorn) {
    const th = P.thorn; th.t -= dt; th.tick -= dt;
    if (th.tick <= 0) { th.tick = .45; for (const e of minTargets()) if (e.hp > 0 && dist(e.x, e.y, th.x, th.y) < th.r + e.r) { minionHit(e, th.d, 'v', 0, 0, false, .5, 3); if (e.boss) e.slow = Math.max(e.slow, .6); else { e.stun = Math.max(e.stun || 0, .5); } } }
    if (th.t <= 0) P.thorn = null;
  }
  // posición: detrás del hombro, o al frente durante la ráfaga
  const ca = Math.cos(P.ang), sa = Math.sin(P.ang), side = ca < 0 ? 1 : -1;
  let gx, gy;
  if (P.bar > 0 || M.atkT > 0) { gx = P.x + ca * 10; gy = P.y + sa * 7 + (sa < -.3 ? -2 : 1); }
  else if (P.pose) { gx = P.x - 9 * (P.poseK % 2 ? 1 : -1); gy = P.y - 3 - (P.cpose ? 2 : 0); }
  else { gx = P.x - ca * 8 + side * 4; gy = P.y - 3 - Math.abs(sa) * 2; }
  if (dist(M.x, M.y, P.x, P.y) > 120 || (M.y >= WH * 16) !== (P.y >= WH * 16)) { M.x = gx; M.y = gy; burst(M.x, M.y - 16, f.pal.g, 8); }
  const k = 1 - Math.exp(-dt * (P.bar > 0 ? 22 : 9)); M.x += (gx - M.x) * k; M.y += (gy - M.y) * k;
  M.z = 5 + Math.sin(M.t * 3) * 1.5; M.ang = P.ang;
  M.face = P.bar > 0 || M.atkT > 0 ? (ca < 0 ? -1 : 1) : (P.dir === 1 ? -1 : P.dir === 2 ? 1 : M.face);
  M.back = P.bar > 0 ? sa < -.5 : P.dir === 3;
  // golpe automático de apoyo
  if (!P.dead && !P.bar && !paused && M.cd <= 0) {
    let tg = null, bd = 34; for (const e of minTargets()) { if (e.hp <= 0 || e.dead) continue; const dd = dist(e.x, e.y, P.x, P.y); if (dd < bd + e.r) { bd = dd; tg = e; } }
    if (tg) { M.cd = ty.auto * (1 - .1 * f.tier); M.atkT = .25; const aa = Math.atan2(tg.y - tg.r * .8 - (P.y - 8), tg.x - P.x); sfx('swing'); gPunch(m, 1.1, 40, .5, 80, 1, aa, 2.5); M.punchA = aa; }
  }
  if (P.bar > 0 && !PERF.eco && rnd() < dt * 30) parts.push({ x: M.x + (rnd() - .5) * 14, y: M.y - M.z - 10 - rnd() * 14, vx: 0, vy: -18, life: .4, max: .4, col: f.pal.g, sz: 1, g: 0 });
}
// congelado de jefes (técnica de la Reina del Instante)
{ const _ub = updBoss; updBoss = function (e, dt) {
  if (e.hp > 0 && !(CO.on && CO.role === 'guest')) guardTick(e, dt);
  if (e.frz > 0 || e.dazed > 0) { if (e.frz > 0) e.frz -= dt; if (e.dazed > 0) e.dazed -= dt; commonStatus(e, dt); e.kx *= Math.pow(.002, dt); e.ky *= Math.pow(.002, dt); e.z = Math.max(0, (e.z || 0) - dt * 90); return; }
  _ub(e, dt); }; }
function minionHit(e, base, el, ang, kb, crit, xpCh, gd) {
  if (e.hp <= 0 || e.dead || e.invul > 0) return;
  let d = base; if (el) { const a = e.aff[el] ?? .5; d *= a >= 2 ? 1.6 : a <= .25 ? .55 : 1; }
  d *= (.9 + rnd() * .2) * bestMul(e); if (crit) d *= 1.7; d = Math.max(1, Math.round(d)); if (e.boss) d = bossGuard(e, d, gd ?? 1); kb = (kb || 30) / (e.boss ? 7 : 1);
  const kx = Math.cos(ang) * kb, ky = Math.sin(ang) * kb;
  e.hp -= d; e.hurt = .14; e.kx += kx; e.ky += ky;
  num(e.x + (rnd() - .5) * 8, e.y - e.r * 2 - 6 - (e.z || 0), String(d) + (crit ? '!' : ''), crit ? '#ffe14a' : e.broken > 0 ? '#9fe8ff' : el ? ELC[el] : '#e8d8ff');
  burst(e.x, e.y - e.r - (e.z || 0), el ? ELC[el] : '#e8d8ff', 3, 45);
  const bu = el === 'f' ? Math.round(d * .12 * 10) / 10 : 0, sl = el === 'h' ? 1 : 0;
  if (bu) { e.burn = 2; e.burnD = Math.max(e.burnD || 0, bu); e.burnT = e.burnT || .5; } if (sl) e.slow = Math.max(e.slow || 0, 1.2);
  if (el === 'l') S.hp = Math.min(maxHp(), S.hp + Math.max(1, Math.round(d * .05)));
  if (CO.on && CO.role === 'guest') coopSend({ t: 'hit', id: e.id, b: e.boss ? 1 : 0, d, kx: Math.round(kx), ky: Math.round(ky), bu, sl });
  if (el === 'r' && rnd() < .3) { let o = null, bd = 60; for (const x of enemies) if (x !== e && x.hp > 0) { const dd = dist(x.x, x.y, e.x, e.y); if (dd < bd) { bd = dd; o = x; } } if (o) { zap(e, o); minionHit(o, base * .5, null, ang, 10, false, 0, 0); } }
  if (rnd() < (xpCh ?? 1)) addMXP(1);
  if (e.hp <= 0 && !(CO.on && CO.role === 'guest')) killEnemy(e);
}
// ---------- dibujo ----------
// cuerpo humanoide flotante (x,y = suelo bajo el espíritu). face 1 mira a la derecha.
function drawMinion(fid, x, y, face, t, atk, z, fr, back, pose) {
  const f = MF[fid]; if (!f) return; const p = f.pal, tr = f.tier, ty = f.type; x = Math.round(x); y = Math.round(y); z = Math.round(z || 0);
  const Rf = (dx, dy, w, h, c) => R(face > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
  const sc = [1, 1.08, 1.16][tr] * (ty === 'monarca' || ty === 'furia' ? 1.06 : 1);
  if (sc !== 1) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y); }
  const hi = shade(p.b, .22), lo = shade(p.b, -.25), Y = -z; // todo se dibuja sobre y - z
  const bob = Math.round(Math.sin(t * 3));
  const o = Y + bob; // desplazamiento vertical del cuerpo
  const bulky = ty === 'monarca' ? 2 : ty === 'furia' || ty === 'vendaval' ? 1 : 0;
  const slim = ty === 'eco' || ty === 'instante';
  const sw = slim ? 4 : 5 + bulky; // medio ancho de hombros
  // ---- detrás del cuerpo: capa, melena, halo ----
  if (ty === 'monarca') { Rf(-sw, o - 20, sw * 2, 17, p.c); Rf(-sw - 1, o - 8, sw * 2 + 2, 4, shade(p.c, -.25)); Rf(-sw, o - 20, 2, 16, shade(p.c, .2)); }
  if (ty === 'instante') {
    const cx = x, cy = y + o - 30; ctx.globalAlpha *= .9; ringPix(cx, cy, 9 + tr, p.g); ringPix(cx, cy, 7 + tr, p.d);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; R(cx + Math.cos(a) * (8 + tr), cy + Math.sin(a) * (8 + tr), 1, 1, p.a); }
    const ha = t * 2; for (let r = 1; r < 6 + tr; r++) R(cx + Math.cos(ha) * r, cy + Math.sin(ha) * r, 1, 1, p.a);
    ctx.globalAlpha /= .9;
    Rf(-4, o - 26, 2, 14, p.g); Rf(3, o - 26, 2, 14, p.g); Rf(-5, o - 18, 1, 6, p.a); Rf(5, o - 18, 1, 6, p.a);
  }
  if (ty === 'furia') { const fl = (t * 10 | 0) % 3; for (let i = -3; i <= 3; i++) { const h = 3 + ((i + fl) % 3 + 3) % 3 + (Math.abs(i) < 2 ? 2 : 0); Rf(i, o - 30 - h, 1, h, i % 2 ? p.a : p.g); } }
  if (ty === 'espina' && tr >= 2) { for (let i = 0; i < 4; i++) { Rf(-sw - 3 - i, o - 22 + i * 3, 2, 1, p.d); Rf(sw + 1 + i, o - 22 + i * 3, 2, 1, p.d); Rf(-sw - 4 - i, o - 23 + i * 3, 1, 1, p.g); Rf(sw + 3 + i, o - 23 + i * 3, 1, 1, p.g); } }
  if (ty === 'vendaval' && tr >= 2) { const wv = Math.round(Math.sin(t * 8)); Rf(-8, o - 21 + wv, 4, 2, p.a); Rf(-11, o - 20 - wv, 3, 2, p.a); Rf(-13, o - 19 + wv, 2, 1, shade(p.a, -.15)); }
  // ---- piernas o estela ----
  if (ty === 'eco' || ty === 'instante') {
    const ga = ctx.globalAlpha;
    for (let i = 0; i < 9; i++) { ctx.globalAlpha = ga * (1 - i / 10); const w = (ty === 'instante' ? 5 : 3) - (i / 3 | 0) + (ty === 'instante' ? (i < 4 ? 1 : 0) : 0); const sx = Math.round(Math.sin(t * 4 + i * .6) * (i / 4)); R(x - w + sx, y + o - 11 + i, w * 2, 1, i % 3 === 0 && ty === 'instante' ? p.a : i < 2 ? p.b : lo); }
    ctx.globalAlpha = ga;
  } else {
    const ga = ctx.globalAlpha; const lw = 2 + (bulky > 1 ? 1 : 0);
    for (let i = 0; i < 7; i++) { ctx.globalAlpha = ga * (i < 4 ? 1 : 1 - (i - 3) / 4.5); Rf(-lw - 1, o - 10 + i, lw, 1, i === 3 ? p.a : p.b); Rf(1, o - 10 + i, lw, 1, i === 3 ? p.a : lo); }
    ctx.globalAlpha = ga;
  }
  // ---- torso ----
  Rf(-sw, o - 21, sw * 2, 3, p.b); Rf(-sw, o - 21, sw * 2, 1, hi);             // hombros
  Rf(-sw + 1, o - 18, sw * 2 - 2, 4, p.b);                                         // pecho
  Rf(-sw + 2, o - 14, sw * 2 - 4, 4, lo);                                          // cintura
  if (!slim) { Rf(-sw + 2, o - 15, sw - 3, 1, p.d); Rf(1, o - 15, sw - 3, 1, p.d); Rf(-sw + 2, o - 18, 2, 1, hi); Rf(sw - 4, o - 18, 2, 1, hi); Rf(-2, o - 13, 1, 1, p.d); Rf(1, o - 13, 1, 1, p.d); Rf(-2, o - 12, 1, 1, p.d); Rf(1, o - 12, 1, 1, p.d); Rf(sw - 2, o - 18, 1, 4, lo); }
  else { Rf(sw - 2, o - 18, 1, 4, lo); }
  if (slim) Rf(-1, o - 17, 2, 1, p.a);
  Rf(-sw + 2, o - 11, sw * 2 - 4, 1, ty === 'monarca' ? p.g : p.d);                  // cinturón
  // ---- brazos ----
  const aw = slim ? 1 : 2 + (bulky > 1 ? 1 : 0), fistC = ty === 'vendaval' ? p.a : ty === 'furia' ? p.d : ty === 'monarca' ? p.g : p.b;
  const punching = atk && !pose;
  if (pose) { // brazos cruzados con un puño en alto
    Rf(-sw - aw, o - 21, aw, 4, p.b); Rf(-sw - aw + 1, o - 25, aw, 4, p.b); Rf(-sw - aw, o - 28, aw + 1, 3, fistC);
    Rf(sw, o - 21, aw, 3, p.b); Rf(sw - 3, o - 17, 4, aw, p.b); Rf(sw - 4, o - 17, 2, 2, fistC);
  } else {
    Rf(-sw - aw, o - 21, aw, 6, p.b); Rf(-sw - aw, o - 21, aw, 1, hi); Rf(-sw - aw - (slim ? 0 : 1), o - 15, aw + (slim ? 1 : 1), 3, fistC);
    if (punching) { Rf(sw, o - 20, 6, aw, p.b); Rf(sw + 5, o - 21, 3 + (slim ? 0 : 1), 3 + (slim ? 0 : 1), fistC); }
    else { Rf(sw, o - 21, aw, 6, p.b); Rf(sw, o - 21, aw, 1, hi); Rf(sw - (slim ? 0 : 0), o - 15, aw + 1, 3, fistC); }
  }
  Rf(-sw - aw, o - 18, 1, 3, lo);
  // ---- cabeza ----
  const hx = -3, hy = o - 28;
  Rf(-1, o - 22, 2, 1, lo); // cuello
  if (ty === 'eco') {
    Rf(hx, hy, 6, 6, p.a); Rf(hx, hy + 5, 6, 1, p.b); Rf(hx + 1, hy + 2, 1, 2, p.e); Rf(hx + 4, hy + 2, 1, 2, p.e);
    if (tr >= 1) { Rf(hx - 1, hy + 1, 1, 3, p.g); Rf(hx + 6, hy + 1, 1, 3, p.g); }
    if (tr >= 2) { for (let i = 0; i < 5; i++) { const a = t * 2 + i * TAU / 5; R(x + Math.cos(a) * 9, y + o - 18 + Math.sin(a) * 3, 1, 1, p.g); } Rf(hx + 2, hy - 2, 2, 2, p.g); }
  } else if (ty === 'vendaval') {
    Rf(hx, hy, 6, 6, p.b); Rf(hx, hy, 6, 1, hi); Rf(hx, hy + 2, 6, 2, p.d); Rf(hx + 1, hy + 2, 1, 1, p.e); Rf(hx + 4, hy + 2, 1, 1, p.e); Rf(hx + 1, hy + 5, 4, 1, p.a);
    Rf(hx + 2, hy - 3, 2, 3, p.a); Rf(hx + 3, hy - 4, 2, 1, p.a); // cresta
    Rf(-sw - 1, o - 22, 3, 2, p.a); Rf(sw - 2, o - 22, 3, 2, p.a); // hombreras
    if (tr >= 1) { Rf(-1, o - 19, 2, 1, p.g); Rf(-2, o - 18, 4, 2, p.g); Rf(-1, o - 16, 2, 1, p.g); Rf(-1, o - 18, 2, 2, p.a); }
  } else if (ty === 'espina') {
    Rf(hx, hy, 6, 6, '#d8f0c8'); Rf(hx, hy + 5, 6, 1, p.b); Rf(hx + 1, hy + 2, 1, 2, p.d); Rf(hx + 4, hy + 2, 1, 2, p.d); Rf(hx + 2, hy + 4, 2, 1, p.a);
    Rf(hx - 1, hy - 1, 8, 2, p.b); Rf(hx, hy - 2, 2, 1, p.a); Rf(hx + 3, hy - 3, 2, 2, p.a); Rf(hx + 4, hy - 2, 1, 1, p.e); Rf(hx - 1, hy + 1, 1, 4, p.b); Rf(hx + 6, hy + 1, 1, 4, p.b);
    Rf(-sw - 1, o - 23, 1, 2, p.d); Rf(sw, o - 23, 1, 2, p.d); Rf(-sw - aw - 1, o - 18, 1, 1, p.d); Rf(sw + aw, o - 18, 1, 1, p.d);
    for (let i = 0; i < 4; i++) Rf(-sw + 1 + i * 2, o - 19 + i, 1, 1, p.g);
    if (tr >= 1) { Rf(-sw, o - 21, 2, 2, p.a); Rf(sw - 2, o - 13, 2, 2, p.a); Rf(hx - 2, hy, 2, 2, p.a); }
  } else if (ty === 'monarca') {
    Rf(hx - 1, hy, 8, 7, p.b); Rf(hx - 1, hy, 8, 1, hi); Rf(hx, hy + 2, 6, 1, p.d); Rf(hx + 2, hy + 2, 2, 4, p.d); Rf(hx + 1, hy + 2, 1, 1, p.e); Rf(hx + 4, hy + 2, 1, 1, p.e);
    Rf(hx - 1, hy - 2, 8, 2, p.g); Rf(hx - 1, hy - 4, 2, 2, p.g); Rf(hx + 2, hy - 5, 2, 3, p.g); Rf(hx + 5, hy - 4, 2, 2, p.g);
    Rf(-sw - 2, o - 23, 5, 3, p.g); Rf(sw - 3, o - 23, 5, 3, p.g); Rf(-sw - 2, o - 23, 5, 1, p.a);
    Rf(-sw - aw - 1, o - 16, aw + 2, 4, p.g); if (!punching && !pose) Rf(sw - 1, o - 16, aw + 2, 4, p.g);
    if (tr >= 1) { Rf(hx + 2, hy - 2, 2, 1, p.e); Rf(-1, o - 18, 2, 2, p.e); }
    if (tr >= 2) { Rf(-sw - 3, o - 26, 1, 3, p.a); Rf(sw + 2, o - 26, 1, 3, p.a); Rf(-sw - 2, o - 25, 1, 2, p.g); Rf(sw + 1, o - 25, 1, 2, p.g); }
  } else if (ty === 'furia') {
    Rf(hx, hy, 6, 6, p.b); Rf(hx, hy + 2, 6, 1, p.d); Rf(hx + 1, hy + 2, 1, 1, p.e); Rf(hx + 4, hy + 2, 1, 1, p.e); Rf(hx + 1, hy + 4, 4, 1, p.a); Rf(hx + 2, hy + 5, 2, 1, p.g);
    Rf(hx - 2, hy - 1, 2, 2, '#e8dcc8'); Rf(hx - 3, hy - 3, 2, 2, '#e8dcc8'); Rf(hx + 6, hy - 1, 2, 2, '#e8dcc8'); Rf(hx + 7, hy - 3, 2, 2, '#e8dcc8');
    Rf(-sw + 2, o - 20, 1, 3, p.a); Rf(-sw + 3, o - 17, 1, 2, p.a); Rf(2, o - 19, 1, 4, p.a); Rf(3, o - 15, 1, 2, p.g); Rf(-2, o - 13, 2, 1, p.a);
    if (tr >= 1) { Rf(-sw - aw, o - 19, 1, 3, p.a); Rf(sw + 1, o - 19, 1, 3, p.a); Rf(-3, o - 9, 1, 2, p.a); Rf(2, o - 8, 1, 2, p.a); }
    if (tr >= 2) { const fl = (t * 12 | 0) % 2; Rf(-sw - aw - 1, o - 17 - fl, 2, 2, p.g); Rf(sw + 5, o - 23 - fl, 2, 2, p.g); }
  } else if (ty === 'instante') {
    Rf(hx, hy, 6, 6, '#e8f6ff'); Rf(hx - 1, hy - 1, 8, 2, p.g); Rf(hx - 1, hy + 1, 1, 6, p.g); Rf(hx + 6, hy + 1, 1, 6, p.g);
    Rf(hx + 1, hy + 2, 1, 1, p.e); Rf(hx + 4, hy + 2, 1, 1, p.e); Rf(hx + 1, hy + 3, 1, 1, p.g); Rf(hx + 2, hy + 4, 2, 1, '#9ab8d8');
    Rf(hx + 2, hy - 3, 2, 2, p.a); Rf(hx + 1, hy - 2, 1, 1, p.a); Rf(hx + 4, hy - 2, 1, 1, p.a);
    Rf(-sw - 1, o - 22, 2, 2, p.a); Rf(sw - 1, o - 22, 2, 2, p.a);
    if (tr >= 1) { Rf(-sw - aw - 1, o - 16, 2, 3, p.a); Rf(sw, o - 16, 2, 3, p.a); }
    if (tr >= 2) for (let i = 0; i < 4; i++) { const a = -t * 1.5 + i * TAU / 4; R(x + Math.cos(a) * 11, y + o - 16 + Math.sin(a) * 4, 2, 2, i % 2 ? p.a : p.g); }
  }
  if (back) { // de espaldas: tapa la cara
    if (ty === 'eco') Rf(hx, hy, 6, 5, p.b); else if (ty === 'instante') Rf(hx, hy, 6, 6, p.g); else if (ty === 'espina') Rf(hx, hy, 6, 5, p.b); else if (ty === 'monarca') Rf(hx - 1, hy, 8, 6, p.b); else Rf(hx, hy + 1, 6, 4, p.b);
  }
  if (sc !== 1) ctx.restore();
}
function ringPix(cx, cy, r, c) { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; R(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, c); } }
function drawMinionEnt(e) {
  const f = MF[e.f]; if (!f) return; const ty = MT[f.type], mine = e === MIN;
  const fn = () => drawMinion(e.f, e.x, e.y, e.face || 1, e.t || T, e.atkT > 0 || (mine && P.bar > 0), e.z || 0, e.fr || 0, e.back, mine && P.pose);
  const ga = ctx.globalAlpha, pul = .18 + Math.sin(T * 4) * .05 + (e.flare || 0) * .3;
  ctx.globalAlpha = ga * pul; pell(e.x, e.y - (e.z || 0) - 15, 10 + f.tier * 2, 15 + f.tier * 2, f.pal.g); ctx.globalAlpha = ga * .86;
  if (PERF.eco) { NOSH = true; fn(); NOSH = false; } else outlined(e.x, e.y, ty.size + 8, fn, ga * .86);
  ctx.globalAlpha = ga;
  if (mine && P.bar > 0) drawBarrage(e, f);
  LIGHTS.push([e.x, e.y - 14 - (e.z || 0), 22 + f.tier * 6]);
}
// puños en ráfaga: varios puños borrosos que salen hacia adelante
function drawBarrage(e, f) {
  const p = f.pal, a = P.ang, ca = Math.cos(a), sa = Math.sin(a), ox = P.x + ca * 6, oy = P.y - 10 + sa * 4;
  const fistC = f.type === 'vendaval' ? p.a : f.type === 'furia' ? p.d : f.type === 'monarca' ? p.g : p.b;
  const n = P.barMega ? 9 : 6, ga = ctx.globalAlpha;
  for (let i = 0; i < n; i++) {
    const ph = ((T * 9 + i * .37) % 1), dd = 6 + ph * (MT[f.type].reach - 2) * (P.barMega ? 1.3 : 1), side = Math.sin(i * 12.9898 + (T * 23 | 0) * 3.1) * (P.barMega ? 10 : 7);
    const fx = ox + ca * dd - sa * side, fy = oy + sa * dd * .8 + ca * side * .6;
    ctx.globalAlpha = ga * (1 - ph * .55);
    for (let s = 1; s <= 3; s++) R(fx - ca * s * 2, fy - sa * s * 2, 2, 2, shade(fistC, -.1 * s)); // estela
    R(fx - 2, fy - 2, 4, 4, fistC); R(fx - 2, fy - 2, 4, 1, shade(fistC, .3)); R(fx - 1, fy + 1, 2, 1, shade(fistC, -.35));
    if (f.type === 'furia' && i % 2) R(fx - 1, fy - 3, 2, 1, p.a);
    if (f.type === 'vendaval') R(fx + 1, fy - 1, 1, 1, p.g);
  }
  ctx.globalAlpha = ga;
  if ((T * 20 | 0) % 2) for (let i = 0; i < 4; i++) { const r = 10 + i * 4, aa = a + (i - 1.5) * .4; R(ox + Math.cos(aa) * r, oy + Math.sin(aa) * r * .8, 2, 1, '#ffffff'); }
}
function drawThorns() {
  for (const q of MARKS2) { const k = Math.min(1, q.t * 2, (4.2 - q.t) * 6); const h = Math.round(q.h * k); if (h <= 0) continue; R(q.x, q.y - h, 1, h, '#164a2a'); R(q.x, q.y - h, 1, 1, q.col); R(q.x + 1, q.y - h + 1, 1, 1, '#3a9a5a'); }
}
function drawFrz() {
  if (P.frz > 0) { ctx.globalAlpha = Math.min(.22, P.frz * .1); ctx.fillStyle = '#9fe8ff'; ctx.fillRect(cam.x - 4, cam.y - 4, view.w + 8, view.h + 8); ctx.globalAlpha = 1; }
  if (P.cpose && !P.dead) { // aura dorada que crece con la barra de Pose
    const k = (P.pb || 0) / 100, pu = Math.sin(T * 10) * .5 + .5;
    ctx.globalAlpha = .18 + k * .2 + pu * .06; pell(P.x, P.y - 1, 8 + k * 5, 3 + k * 2, '#ffe14a'); ctx.globalAlpha = 1;
    if (!PERF.eco && rnd() < .5) parts.push({ x: P.x + (rnd() - .5) * 16, y: P.y - rnd() * 6, vx: 0, vy: -26 - k * 20, life: .5, max: .5, col: rnd() < .5 ? '#ffe14a' : '#fff6d8', sz: 1 + (k > .5 ? 1 : 0), g: 0 });
    if (k >= 1 && (T * 8 | 0) % 2) for (let i = 0; i < 6; i++) { const a = T * 3 + i * TAU / 6; R(P.x + Math.cos(a) * 12, P.y - 12 + Math.sin(a) * 5, 1, 1, '#ffffff'); }
  }
  if (boss && boss.hp > 0 && boss.dazed > 0) { // estrellas sobre el jefe con la guardia rota
    const hy = boss.y - boss.r * 2 - (boss.z || 0) - 8;
    for (let i = 0; i < 4; i++) { const a = T * 5 + i * TAU / 4, sx = boss.x + Math.cos(a) * (boss.r + 2), sy = hy + Math.sin(a) * 3; R(sx - 1, sy, 3, 1, '#ffe14a'); R(sx, sy - 1, 1, 3, '#ffe14a'); R(sx, sy, 1, 1, '#ffffff'); }
  }
}
const MURLC = {};
function mURL(fid) {
  if (MURLC[fid] === undefined) { try { const c = mk(48, 48), old = ctx; ctx = c.getContext('2d'); try { drawMinion(fid, 24, 46, 1, .3, false, 0, 0, false, false); } finally { ctx = old; } MURLC[fid] = c.toDataURL(); } catch (e) { MURLC[fid] = ''; } }
  return MURLC[fid];
}
// ---------- menú ----------
let mSel = 0, mNode = null;
function mElName(el) { return el ? ELN[el] : 'Sin elemento'; }
function gStats(ty) { const t = MT[ty]; return [['Poder', t.dmg / 1.8], ['Ráfaga', .07 / t.rate], ['Alcance', t.reach / 26]]; }
function tabEsp() {
  const owned = new Set(S.minions.map(m => MF[m.f].type));
  if (!S.minions.length) return `<h2>Espíritus</h2><p>Tu espíritu todavía duerme. Habla con la Anciana Merel en Alba.</p>`;
  mSel = clamp(mSel, 0, S.minions.length - 1); const m = S.minions[mSel], f = MF[m.f], ty = MT[f.type];
  const card = (x, i) => { const g = MF[x.f], t = MT[g.type]; return `<div class="card${i === S.mq ? ' eq' : ''}${i === mSel ? ' sel' : ''}" data-a="msel:${i}" style="cursor:pointer"><div class="wname"><img class="wico big" src="${mURL(x.f)}" alt="">${esc(g.n)}</div><div class="mut">${esc(t.role)} · ${MTIER[g.tier]} · ${mElName(g.el)}</div>
    <div class="stat"><span>Nivel ${x.lvl}</span><div class="bar"><i style="width:${x.lvl >= MLVLMAX ? 100 : x.xp / mNeed(x.lvl) * 100}%;background:#d59cff"></i></div><span>${Math.round(mDmg(x))}</span></div>
    <div class="btns">${i === S.mq ? '<button class="btn sec" disabled>Al frente</button>' : `<button class="btn" data-a="mlead:${i}">Al frente</button>${i === S.mq2 ? '<button class="btn sec" disabled>De apoyo</button>' : `<button class="btn sec" data-a="msup:${i}">De apoyo</button>`}`}</div></div>`; };
  const locked = GORDER.filter(t => !owned.has(t)).map(t => { const k = MBOSS.indexOf(t), b = BOSSES[k]; return `<div class="card" style="opacity:.75"><div class="wname"><img class="wico big" src="${mURL(t + '0')}" alt="" style="filter:brightness(0) opacity(.6)">???</div><div class="mut">Despierta al vencer a ${esc(b.n)}, en ${esc(DNAMES[k + 1])}.</div></div>`; }).join('');
  const mats = Object.keys(S.inv).filter(k => mFeedXP(k));
  const forms = [0, 1, 2].map(i => { const id = f.type + i, ok = f.tier >= i; return `<div class="mnode${id === m.f ? ' cur' : ok ? ' seen' : ''}"><img src="${mURL(id)}" alt=""${ok ? '' : ' style="filter:brightness(.25)"'}><b>${MTIER[i]}</b><span>${i ? 'Desde Nv ' + MRANK[i] : 'Forma inicial'} · daño ×${MMUL[i]}</span></div>`; }).join('');
  const bars = gStats(f.type).map(([k, v]) => `<div class="stat"><span>${k}</span><div class="bar"><i style="width:${Math.min(100, v * 100)}%;background:${f.pal.g}"></i></div><span></span></div>`).join('');
  return `<h2>Espíritus</h2><p class="mut">Tu espíritu aparece detrás de ti. Mantén <b>Ráfaga</b> para que lance una lluvia de puñetazos y toca <b>Técnica</b> para su habilidad especial. Si mantienes <b>Técnica</b>, Rocco posa y llena la barra dorada: al soltar, la técnica sale mucho más fuerte. Llevas dos espíritus, uno al frente y otro de apoyo, y <b>Cambiar</b> los intercambia en plena pelea con un golpe de entrada. Cada jefe de caverna vencido despierta un espíritu nuevo y más fuerte. Suben de nivel peleando y con los materiales que les das, y despiertan en Nv ${MRANK[1]} y Nv ${MRANK[2]}.</p>
  <div class="grid">${S.minions.map(card).join('')}${locked}</div>
  <h3>${esc(f.n)} · ${esc(ty.role)}</h3><p>${esc(ty.d)}</p>${bars}
  <div class="card detail"><div class="wname">Técnica: ${esc(ty.sp.n)}</div><p class="mut">${esc(ty.sp.d)} Se recarga en ${Math.round(ty.sp.cd * (1 - .05 * f.tier))} s.</p></div>
  <h3>Despertares</h3><div class="treewrap" style="max-height:none"><div class="mtree" style="min-width:0;flex-wrap:wrap">${forms}</div></div>
  <h3>Potenciar a ${esc(f.n)}</h3>${mats.length ? `<div class="mats">${mats.map(k => `<div class="mat"><span><span class="dot" style="background:${matCol(ITEMS[k].mat)}"></span>${esc(ITEMS[k].n)} ×${S.inv[k]}<br><span class="mut">+${mFeedXP(k)} exp</span></span><button class="btn" data-a="mfeed:${k}">Dar</button></div>`).join('')}</div>` : '<p class="mut">No tienes materiales para darle.</p>'}`;
}
function espAct(k, v) {
  if (k === 'msel') { mSel = +v; }
  else if (k === 'mlead') { const old = S.mq, i = +v; if (!S.minions[i] || i === old) return; if (P.spCd !== undefined && S.minions[old]) { P.spCds = P.spCds || {}; P.spCds[MF[S.minions[old].f].type] = P.spCd; P.spCd = P.spCds[MF[S.minions[i].f].type] || 0; } S.mq = i; mSel = i; if (old >= 0 && S.minions[old]) S.mq2 = old; MIN = null; P.bar = 0; toast(MF[S.minions[S.mq].f].n + ' al frente'); }
  else if (k === 'msup') { const i = +v; if (!S.minions[i] || i === S.mq) return; S.mq2 = i; mSel = i; toast(MF[S.minions[i].f].n + ' queda de apoyo'); }
  else if (k === 'mfeed') mFeed(S.minions[mSel], v);
}
