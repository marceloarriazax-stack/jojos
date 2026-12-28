// ================= espíritus guardianes (aparecen detrás del héroe, golpean en ráfaga y despiertan) =================
// Cada jefe de caverna vencido despierta un espíritu nuevo y más fuerte. Cada espíritu sube de nivel y
// despierta tres veces (Nv 10, 25 y 35). En cada despertar eliges el camino con sus atributos (velocidad,
// ataque, rango, crítico): 4 formas, luego 16 combinaciones y 64 formas finales, cada una con su propio dibujo.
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
const MTIER = ['Latente', 'Despertado', 'Pleno', 'Supremo'], MMUL = [1, 1.35, 1.8, 2.3], MRANK = [1, 10, 25, 35], MLVLMAX = 40;
// árbol de despertares: el mismo camino de atributos que los estilos (RAMAS, pathIdx, RPESO)
const MREQ = [[8], [16, 10], [28, 18, 12]], MPTS = 2; // puntos de atributo por nivel del espíritu
const MRC = ['#6ff0ff', '#ff5a3a', '#9ef07a', '#ffe14a']; // color de cada atributo: velocidad, ataque, rango, crítico
const MLET = 'varc';
const MTIT1 = ['Veloz', 'Fuerte', 'Distante', 'Letal'];
const MTIT2 = ['Relámpago', 'Torbellino', 'Estela', 'Aguijón', 'Martillo', 'Titán', 'Sismo', 'Quebrador', 'Cometa', 'Cañón', 'Horizonte', 'Halcón', 'Destello', 'Verdugo', 'Francotirador', 'Filo'];
const mfId = (ty, p) => p.length ? ty + ':' + p.map(b => MLET[b]).join('') : ty + '0';
const mTitle = p => p.length === 1 ? MTIT1[p[0]] : p.length === 2 ? MTIT2[p[0] * 4 + p[1]] : MTIT2[p[0] * 4 + p[1]] + ' ' + NOMBRES_EST.aliento.t3[p[0]][p[2]];
function mReqOf(p) { const r = { lvl: 0 }; if (!p.length) return r; r.lvl = MRANK[p.length]; p.forEach((b, j) => { const k = RAMAS[b]; r[k] = (r[k] || 0) + MREQ[p.length - 1][j]; }); return r; }
function mPalOf(ty, p) { const b = MT[ty].pal; if (!p.length) return b; return Object.assign({}, b, { g: mixC(b.g, MRC[p[p.length - 1]], .5), r: MRC[p[0]], r2: MRC[p[1] ?? p[0]], r3: MRC[p[2] ?? p[1] ?? p[0]] }); }
function mixC(a, b, k) { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
const MF = {};
GORDER.forEach((ty, k) => TPL.forEach(nd => { const p = nd.path, id = mfId(ty, p);
  MF[id] = { id, type: ty, i: pathIdx(p), path: p, n: MT[ty].n + (p.length ? ' ' + mTitle(p) : ''), base: MT[ty].n, title: p.length ? mTitle(p) : '', el: MT[ty].el, pal: mPalOf(ty, p), d: MT[ty].d, tier: p.length, ord: k, req: mReqOf(p), parent: p.length ? mfId(ty, p.slice(0, -1)) : null, children: [] }; }));
for (const id in MF) if (MF[id].parent) MF[MF[id].parent].children.push(id);
// peso de un atributo en el camino del espíritu (1,2 el primero, 0,9 el segundo, 0,6 el tercero)
const mW = (f, k) => { let r = 0; if (f) f.path.forEach((b, j) => { if (RAMAS[b] === k) r += RPESO[j]; }); return r; };
const mSt = (m, k) => (m && m.st && m.st[k]) || 0;
const mReach = (m, base) => base + mSt(m, 'ran') * .12 + 4 * mW(MF[m.f], 'ran');
const mRate = m => MT[MF[m.f].type].rate / (1 + mSt(m, 'vel') * .006 + .08 * mW(MF[m.f], 'vel'));
const mCrit = m => .08 + gearStat('crit') / 100 + mSt(m, 'cri') * .004 + .05 * mW(MF[m.f], 'cri');
const mCritDmg = m => 1 + mSt(m, 'cri') * .004 + .3 * mW(MF[m.f], 'cri');
const mTec = m => 1 + .2 * mW(MF[m.f], 'atq') + mSt(m, 'atq') * .004; // técnica y remate
function mReqRows(m, id) { const c = MF[id]; return Object.entries(c.req).map(([k, need]) => { if (k === 'lvl') need = MRANK[c.tier]; const have = k === 'lvl' ? m.lvl : mSt(m, k); return { k, need, have, ok: have >= need }; }); }
const mCanAwk = (m, id) => MF[m.f].children.includes(id) && mReqRows(m, id).every(r => r.ok);
const mAwkReady = m => MF[m.f].children.filter(id => mCanAwk(m, id));
// partidas anteriores: los despertares automáticos (tipo + 1 o 2) pasan a un camino según el carácter de cada espíritu
const MDEF = { eco: 0, vendaval: 0, espina: 2, monarca: 1, furia: 1, instante: 3 };
function migrarEsp(list) {
  return (Array.isArray(list) ? list : []).filter(m => m && typeof m.f === 'string').map(m => {
    const lvl = clamp(m.lvl | 0 || 1, 1, MLVLMAX), mm = m.f.match(/^([a-z]+)([0-2])$/);
    let f = m.f, st = m.st && typeof m.st === 'object' ? m.st : null;
    if (mm && MT[mm[1]]) { const t = +mm[2], b = MDEF[mm[1]]; f = mfId(mm[1], Array(t).fill(b)); if (!st) { st = { vel: 0, atq: 0, ran: 0, cri: 0 }; const rq = MF[f].req; for (const k of RAMAS) st[k] = rq[k] || 0; } }
    st = st || {}; const s2 = {}; for (const k of RAMAS) s2[k] = clamp(st[k] | 0, 0, 999);
    const spent = RAMAS.reduce((a, k) => a + s2[k], 0), pts = m.pts === undefined ? Math.max(0, MPTS * (lvl - 1) - spent) : clamp(m.pts | 0, 0, 999);
    return { f, lvl, xp: Math.max(0, +m.xp || 0), st: s2, pts };
  });
}
const MBOSS = GORDER.slice(1); // jefe k despierta MBOSS[k]
const MELS = ['f', 'h', 'r', 'v', 'l'];
let MIN = null;
const mNeed = l => Math.floor(16 * Math.pow(l, 1.45));
const curMin = () => S && S.mq >= 0 && S.minions[S.mq] ? S.minions[S.mq] : null;
const mDmg = m => (3 + m.lvl * .9) * MT[MF[m.f].type].dmg * MMUL[MF[m.f].tier] * (1 + mSt(m, 'atq') * .008) * (1 + gearStat('mdmg') / 100);
const mShield = f => false;
const gRankFor = l => l >= MRANK[3] ? 3 : l >= MRANK[2] ? 2 : l >= MRANK[1] ? 1 : 0;
function giveMin(ty, quiet) {
  if (!S || !MT[ty] || S.minions.some(m => MF[m.f] && MF[m.f].type === ty)) return false;
  const old = S.mq; S.minions.push({ f: ty + '0', lvl: 1, xp: 0, st: { vel: 0, atq: 0, ran: 0, cri: 0 }, pts: 0 }); S.mseen[ty + '0'] = 1;
  S.mq = S.minions.length - 1; // el espíritu nuevo pasa a acompañarte
  if (old >= 0 && S.minions[old]) S.mq2 = old; // y el anterior queda de apoyo para el cambio rápido
  if (!quiet) toast(MT[ty].n + ' despertó en ti. Míralo en Menú, Espíritus', 'evo'); return true;
}
function addMXP(a, m) {
  m = m || curMin(); if (!m || a <= 0 || m.lvl >= MLVLMAX) return;
  m.xp += a;
  while (m.lvl < MLVLMAX && m.xp >= mNeed(m.lvl)) {
    const was = mAwkReady(m).length;
    m.xp -= mNeed(m.lvl); m.lvl++; m.pts = (m.pts | 0) + MPTS; toast(MF[m.f].n + ' sube a Nv ' + m.lvl + ' (+' + MPTS + ' puntos de atributo)', 'lvl'); if (MIN && MIN.f === m.f) burst(MIN.x, MIN.y - 18, MF[m.f].pal.g, 14);
    if (mAwkReady(m).length > was) toast('¡' + MF[m.f].n + ' puede despertar! Elige su camino en Menú, Espíritus', 'evo');
  }
  if (m.lvl >= MLVLMAX) m.xp = 0;
}
function gAwaken(m, nid) {
  m.f = nid; S.mseen[nid] = 1; sfx('evo'); shake = .35; FLASH = .4;
  const f = MF[nid];
  if (MIN && curMin() === m) { MIN.f = nid; for (let i = 0; i < 3; i++) burst(MIN.x, MIN.y - 16, f.pal.g, 24); ringFx(P.x, P.y - 12, f.pal.g, 40, .5); }
  banner(f.n, '¡Despierta como espíritu ' + MTIER[f.tier].toLowerCase() + '! Camino: ' + f.path.map(b => ['velocidad', 'ataque', 'rango', 'crítico'][b]).join(' + ')); saveGame();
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
      const cr = rnd() < mCrit(m), fw = MF[m.f]; let k = mult * (cr ? mCritDmg(m) : 1);
      if (P.bar > 0) k *= 1 + .1 * mW(fw, 'vel'); // los caminos de velocidad pegan más en la ráfaga
      if (d > 26) k *= 1 + .12 * mW(fw, 'ran');    // y los de rango, de lejos
      minionHit(e, mDmg(m) * k, ty.el, a0, kb, cr, xpCh, gd); n++;
    }
  }
  gBarrels(ox + Math.cos(a0) * 16, oy + 4 + Math.sin(a0) * 16, 16);
  return n;
}
function gFinisher(m, mult) {
  const f = MF[m.f]; const n = gPunch(m, mult * mTec(m), mReach(m, MT[f.type].reach) + 8, 1.1, 260, 1, undefined, 12);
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
  const pb = P.pb || 0, pw = 1 + pb / 100 * 1.2, pr = (1 + pb / 100 * .5) * (1 + .08 * mW(f, 'ran')), d = mDmg(m) * pw * mTec(m); P.pb = 0;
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
  updEstilos(dt);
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
        P.barT += mRate(m) * (P.barMega ? .5 : 1); P.barN++;
        const hit = gPunch(m, P.barMega ? .8 * (P.barPw || 1) : .55, mReach(m, ty.reach) * (P.barMega ? 1.35 : 1), ty.arc * (P.barMega ? 1.3 : 1), 5, .35, undefined, 1.8);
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
    if (tg) { M.cd = ty.auto * (1 - .08 * f.tier) / (1 + mSt(m, 'vel') * .006); M.atkT = .25; const aa = Math.atan2(tg.y - tg.r * .8 - (P.y - 8), tg.x - P.x); sfx('swing'); gPunch(m, 1.1, 40, .5, 80, 1, aa, 2.5); M.punchA = aa; }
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
  const sc = [1, 1.08, 1.16, 1.22][tr] * (ty === 'monarca' || ty === 'furia' ? 1.06 : 1);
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
  // ---- diseño del camino (detrás): el primer atributo define la silueta ----
  const fp = f.path || [], A = fp[0];
  if (fp.length) {
    if (A === 0) { // veloz: aletas hacia atrás y estelas de velocidad
      Rf(-sw - 2, o - 22, 3, 1, p.r); Rf(-sw - 4, o - 21, 3, 1, p.r); Rf(-sw - 6, o - 20, 2, 1, shade(p.r, -.2));
      if (tr >= 2) { Rf(-sw - 3, o - 14, 3, 1, p.r); Rf(-sw - 5, o - 13, 2, 1, shade(p.r, -.2)); }
      const ga = ctx.globalAlpha; ctx.globalAlpha = ga * .5; for (let i = 0; i < 2 + tr; i++) { const ln = 4 + ((t * 14 + i * 3) % 6 | 0); Rf(-sw - 8 - ln, o - 24 + i * 5, ln, 1, p.r); } ctx.globalAlpha = ga;
    } else if (A === 1) { // fuerte: púas en la espalda
      for (let i = 0; i < 1 + tr; i++) { Rf(-sw - 1 + i * 3, o - 24 - (i % 2), 2, 3, shade(p.r, -.3)); Rf(-sw - 1 + i * 3, o - 25 - (i % 2), 1, 1, p.r); }
    } else if (A === 2) { // distante: halo y orbes que giran
      ringPix(x, y + o - 34, 5, p.r);
      for (let i = 0; i < tr + 1; i++) { const a = t * 1.6 + i * TAU / (tr + 1); R(x + Math.cos(a) * 13 - 1, y + o - 17 + Math.sin(a) * 5 - 1, 2, 2, i % 2 ? p.r : p.r2); }
    } else { // letal: dos hojas cruzadas en la espalda
      for (let i = 0; i < 8 + tr; i++) { Rf(-sw - 3 + i, o - 27 + i, 1, 1, '#e6edf3'); Rf(sw + 2 - i, o - 27 + i, 1, 1, '#e6edf3'); } Rf(-sw - 4, o - 28, 2, 2, p.r); Rf(sw + 2, o - 28, 2, 2, p.r);
    }
  }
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
  // ---- diseño del camino (adelante): primer atributo, segundo (accesorio) y tercero (aura) ----
  if (fp.length) {
    if (A === 0) { Rf(hx - 1, hy + 2, 8, 1, p.r); Rf(-4, o - 5, 2, 1, p.r); Rf(2, o - 5, 2, 1, p.r); } // visera y alas en los tobillos
    else if (A === 1) { // guanteletes enormes y peto
      const gy = punching ? o - 22 : o - 16, gx = punching ? sw + 5 : sw - 1;
      Rf(-sw - aw - 2, o - 16, aw + 3, 4 + (tr >= 2 ? 1 : 0), shade(p.r, -.3)); Rf(-sw - aw - 2, o - 16, aw + 3, 1, p.r);
      Rf(gx, gy, 5, 4 + (tr >= 2 ? 1 : 0), shade(p.r, -.3)); Rf(gx, gy, 5, 1, p.r); Rf(-2, o - 18, 4, 3, shade(p.r, -.4)); Rf(-2, o - 18, 4, 1, p.r);
    } else if (A === 2) { Rf(hx + 2, hy - 5, 1, 4, p.r); Rf(hx + 1, hy - 6, 3, 1, p.r); Rf(-sw - aw - 1, o - 13, 1, 3, p.r); Rf(sw + aw, o - 13, 1, 3, p.r); } // antena y brazos largos
    else { Rf(hx, hy + 2, 6, 1, '#141016'); Rf(hx + 3, hy + 2, 2, 1, p.r); const bx = punching ? sw + 8 : sw + aw + 1; Rf(bx, punching ? o - 22 : o - 18, 1, 6, '#e6edf3'); Rf(-sw - aw - 2, o - 18, 1, 6, '#e6edf3'); } // un solo ojo y cuchillas
    if (fp.length >= 2) { const B = fp[1], c2 = p.r2;
      if (B === 0) { const wv = Math.round(Math.sin(t * 9)); Rf(-2, o - 22, 4, 1, c2); Rf(-5, o - 21 + wv, 3, 1, c2); Rf(-8, o - 20 - wv, 3, 1, shade(c2, -.2)); } // bufanda al viento
      else if (B === 1) { Rf(-sw - 2, o - 22, 3, 2, c2); Rf(sw - 1, o - 22, 3, 2, c2); Rf(-sw - 2, o - 22, 3, 1, shade(c2, .3)); } // hombreras
      else if (B === 2) { const a = t * 2.4; R(x + Math.cos(a) * 9 - 1, y + o - 27 + Math.sin(a) * 2, 2, 2, c2); } // orbe que da vueltas a la cabeza
      else { Rf(-1, o - 17, 3, 1, c2); Rf(0, o - 18, 1, 3, c2); } // mira en el pecho
    }
    if (fp.length >= 3) { const c3 = p.r3, ga = ctx.globalAlpha; ctx.globalAlpha = ga * (.55 + Math.sin(t * 6) * .25);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t; R(x + Math.cos(a) * (sw + 8), y + o - 15 + Math.sin(a) * 13, 1, 1, c3); }
      ctx.globalAlpha = ga; Rf(hx + 2, hy - 1, 2, 1, c3); Rf(hx + 1, hy - 2, 4, 1, shade(c3, -.2)); }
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
    const ph = ((T * 9 + i * .37) % 1), dd = 6 + ph * ((curMin() ? mReach(curMin(), MT[f.type].reach) : MT[f.type].reach) - 2) * (P.barMega ? 1.3 : 1), side = Math.sin(i * 12.9898 + (T * 23 | 0) * 3.1) * (P.barMega ? 10 : 7);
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
  drawEstilos();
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
const MATRD = { vel: 'Ráfaga más rápida y golpes de apoyo más seguidos.', atq: 'Más daño en todo, y técnica y remate más fuertes.', ran: 'Puños de más alcance y técnica más grande.', cri: 'Más críticos y críticos más fuertes.' };
function gStats(ty) { const t = MT[ty]; return [['Poder', t.dmg / 1.8], ['Ráfaga', .07 / t.rate], ['Alcance', t.reach / 26]]; }
function tabEsp() {
  const owned = new Set(S.minions.map(m => MF[m.f].type));
  if (!S.minions.length) return `<h2>Espíritus</h2><p>Tu espíritu todavía duerme. Habla con la Anciana Merel en Alba.</p>`;
  mSel = clamp(mSel, 0, S.minions.length - 1); const m = S.minions[mSel], f = MF[m.f], ty = MT[f.type];
  const card = (x, i) => { const g = MF[x.f], t = MT[g.type]; return `<div class="card${i === S.mq ? ' eq' : ''}${i === mSel ? ' sel' : ''}" data-a="msel:${i}" style="cursor:pointer"><div class="wname"><img class="wico big" src="${mURL(x.f)}" alt="">${esc(g.n)}</div><div class="mut">${esc(t.role)} · ${MTIER[g.tier]} · ${mElName(g.el)}</div>
    <div class="stat"><span>Nivel ${x.lvl}</span><div class="bar"><i style="width:${x.lvl >= MLVLMAX ? 100 : x.xp / mNeed(x.lvl) * 100}%;background:#d59cff"></i></div><span>${Math.round(mDmg(x))}</span></div>
    <div class="btns">${i === S.mq ? '<button class="btn sec" disabled>Al frente</button>' : `<button class="btn" data-a="mlead:${i}">Al frente</button>${i === S.mq2 ? '<button class="btn sec" disabled>De apoyo</button>' : `<button class="btn sec" data-a="msup:${i}">De apoyo</button>`}`}</div></div>`; };
  const locked = GORDER.filter(t => !owned.has(t) && MBOSS.includes(t)).map(t => { const k = MBOSS.indexOf(t), b = BOSSES[k]; return `<div class="card" style="opacity:.75"><div class="wname"><img class="wico big" src="${mURL(t + '0')}" alt="" style="filter:brightness(0) opacity(.6)">???</div><div class="mut">Despierta al vencer a ${esc(b.n)}, en ${esc(DNAMES[k + 1])}.</div></div>`; }).join('');
  const mats = Object.keys(S.inv).filter(k => mFeedXP(k));
  const AN = ['velocidad', 'ataque', 'rango', 'crítico'], camino = f.path.length ? f.path.map(b => `<b style="color:${MRC[b]}">${AN[b]}</b>`).join(' + ') : 'aún sin camino';
  const ptsH = `<div class="mats">${RAMAS.map((k, b) => `<div class="mat"><span><span class="dot" style="background:${MRC[b]}"></span>${STN[k] || AN[b]} ${mSt(m, k)}<br><span class="mut">${esc(MATRD[k])}</span></span><button class="btn" data-a="mpt:${k}" ${m.pts < 1 ? 'disabled' : ''}>+1</button><button class="btn sec" data-a="mpt:${k}5" ${m.pts < 5 ? 'disabled' : ''}>+5</button></div>`).join('')}</div>`;
  const forms = f.children.length ? f.children.map(id => { const g = MF[id], rows = mReqRows(m, id), ok = rows.every(r => r.ok), b = g.path[g.path.length - 1]; return `<div class="mnode${ok ? ' ok' : ''}" style="border-left:4px solid ${MRC[b]}"><img src="${mURL(id)}" alt=""${S.mseen[id] || ok ? '' : ' style="filter:brightness(.35)"'}><b>${esc(g.title)}</b><span>${rows.map(r => `<span style="color:${r.ok ? '#7de38f' : '#ff9a8a'}">${r.k === 'lvl' ? 'Nv' : (STN[r.k] || r.k).slice(0, 3)} ${r.need}</span>`).join(' · ')}</span>${ok ? `<br><button class="btn" data-a="mawk:${id}">Despertar</button>` : ''}</div>`; }).join('') : '<p class="mut">Llegó a su forma final. Sigue subiendo atributos para pegar más fuerte.</p>';
  const bars = gStats(f.type).map(([k, v]) => `<div class="stat"><span>${k}</span><div class="bar"><i style="width:${Math.min(100, v * 100)}%;background:${f.pal.g}"></i></div><span></span></div>`).join('');
  return `<h2>Espíritus</h2><p class="mut">Tu espíritu aparece detrás de ti. Mantén <b>Ráfaga</b> para que lance una lluvia de puñetazos y toca <b>Técnica</b> para su habilidad especial. Si mantienes <b>Técnica</b>, Rocco posa y llena la barra dorada: al soltar, la técnica sale mucho más fuerte. Llevas dos espíritus, uno al frente y otro de apoyo, y <b>Cambiar</b> los intercambia en plena pelea con un golpe de entrada. Cada jefe de caverna vencido despierta un espíritu nuevo y más fuerte. Suben de nivel peleando y con los materiales que les das, y despiertan en Nv ${MRANK[1]}, ${MRANK[2]} y ${MRANK[3]}: en cada despertar eliges su camino (velocidad, ataque, rango o crítico) y cambia su diseño.</p>
  <div class="grid">${S.minions.map(card).join('')}${locked}</div>
  <h3>${esc(f.n)} · ${esc(ty.role)}</h3><p>${esc(ty.d)}</p>${bars}
  <div class="card detail"><div class="wname">Técnica: ${esc(ty.sp.n)}</div><p class="mut">${esc(ty.sp.d)} Se recarga en ${Math.round(ty.sp.cd * (1 - .05 * f.tier))} s.</p></div>
  <h3>Camino: ${camino} · ${MTIER[f.tier]} · daño ×${MMUL[f.tier]}</h3>
  <h3>Atributos de ${esc(f.n)} · ${m.pts | 0} puntos</h3><p class="mut">Cada nivel da ${MPTS} puntos. Los despertares piden nivel y atributos, y el primer atributo de su camino pesa más.</p>${ptsH}
  <h3>${f.children.length ? 'Próximo despertar: elige un camino' : 'Despertares'}</h3><div class="treewrap" style="max-height:none"><div class="mtree" style="min-width:0;flex-wrap:wrap">${forms}</div></div>
  <h3>Potenciar a ${esc(f.n)}</h3>${mats.length ? `<div class="mats">${mats.map(k => `<div class="mat"><span><span class="dot" style="background:${matCol(ITEMS[k].mat)}"></span>${esc(ITEMS[k].n)} ×${S.inv[k]}<br><span class="mut">+${mFeedXP(k)} exp</span></span><button class="btn" data-a="mfeed:${k}">Dar</button></div>`).join('')}</div>` : '<p class="mut">No tienes materiales para darle.</p>'}`;
}
function espAct(k, v) {
  if (k === 'msel') { mSel = +v; }
  else if (k === 'mlead') { const old = S.mq, i = +v; if (!S.minions[i] || i === old) return; if (P.spCd !== undefined && S.minions[old]) { P.spCds = P.spCds || {}; P.spCds[MF[S.minions[old].f].type] = P.spCd; P.spCd = P.spCds[MF[S.minions[i].f].type] || 0; } S.mq = i; mSel = i; if (old >= 0 && S.minions[old]) S.mq2 = old; MIN = null; P.bar = 0; toast(MF[S.minions[S.mq].f].n + ' al frente'); }
  else if (k === 'msup') { const i = +v; if (!S.minions[i] || i === S.mq) return; S.mq2 = i; mSel = i; toast(MF[S.minions[i].f].n + ' queda de apoyo'); }
  else if (k === 'mfeed') mFeed(S.minions[mSel], v);
  else if (k === 'mpt') { const m = S.minions[mSel], st = v.replace(/\d+$/, ''), mt = v.match(/\d+$/), n = mt ? +mt[0] : 1; if (!m || !RAMAS.includes(st) || (m.pts | 0) < n) return; m.st = m.st || { vel: 0, atq: 0, ran: 0, cri: 0 }; const was = mAwkReady(m).length; m.st[st] = (m.st[st] | 0) + n; m.pts -= n; sfx('mat'); if (mAwkReady(m).length > was) toast('¡' + MF[m.f].n + ' puede despertar!', 'evo'); }
  else if (k === 'mawk') { const m = S.minions[mSel]; if (m && mCanAwk(m, v)) gAwaken(m, v); }
}
