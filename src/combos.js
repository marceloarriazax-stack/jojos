// ================= cadena de golpes del Aliento y enlace con el espíritu =================
// Diseño propio que Marcelo aprobó en una vista previa: jab, directo pesado, codazo giratorio y remate.
// 1) Jab con la izquierda: corto, seco y muy rápido (×0,8). 2) Directo pesado con la derecha: empuja (×1,15).
// 3) Codazo giratorio: aturde medio segundo (×1). 4) Remate: Rocco se planta y señala, el espíritu suelta 6 puños
// rápidos y Rocco cierra con un gancho (×1,55). Justo después del gancho, la Ráfaga o la Técnica se ENLAZAN:
// el espíritu pega 25% más unos segundos y sale el nombre del combo. Cada golpe de Rocco o del espíritu suma a la cadena.
const CADENA = [
  { n: 'Jab', mano: -1, m: .8, rapido: .7 },
  { n: 'Directo', mano: 1, m: 1.15, empuje: 2.2 },
  { n: 'Codazo', mano: -1, m: 1, codo: 1, aturde: .5 },
  { n: 'Gancho', mano: 1, m: 1.55, gancho: 1 },
];
const REMATE = { seg: .6, golpes: 6, mult: .35 };
const ENLACES = {
  eco: 'Cadena Pálida', vendaval: 'Tormenta de Puños', espina: 'Látigo de Zarzas',
  monarca: 'Decreto de Bronce', furia: 'Erupción en Cadena', instante: 'Segundo Infinito',
};
const ENL_SEG = 3, ENL_MUL = 1.25, GANCHO_VENTANA = .9, CAD_VENTANA = 1.6;
const comboMax = () => node(W()).type === 'aliento' ? 4 : 3;
const sigCombo = () => T - (P.lastA || -9) < WTYPES.aliento.cd + .5 ? (P.combo || 0) % 4 + 1 : 1;

// cada golpe del Aliento: marca el golpe de la cadena; el cuarto empieza el remate con el espíritu
{ const _atk = attack; attack = function (chg) {
  const n = node(W());
  if (n.type === 'aliento' && !chg && !P._remHook && !P.remate && !(P.ctr > 0) && sigCombo() === 4 && curMin() && MIN && !(typeof puedeAscendente === 'function' && puedeAscendente(chg))) { empiezaRemate(); return; }
  P._enAtk = 1; try { _atk(chg); } finally { P._enAtk = 0; }
  const sw = P.swing; if (!sw || sw.type !== 'aliento' || sw.spin || sw.alba || sw.upper || chg) return;
  const c = CADENA[(P.combo || 1) - 1] || CADENA[0]; sw.mano = c.mano; sw.paso = P.combo;
  if (c.rapido) { P.cd *= c.rapido; sw.dur *= .8; }
  if (c.codo) { sw.codo = 1; if (!PERF.eco) word(P.x, P.y - 32, '¡CODAZO!', '#ffe14a', 1.1); }
  if (c.empuje && !PERF.eco) word(P.x, P.y - 32, '¡DIRECTO!', '#ffe14a', 1.05);
  if (c.gancho) { sw.gancho = 1; sw.dur *= 1.3; P.ganchoT = GANCHO_VENTANA; if (!PERF.eco) word(P.x, P.y - 32, sw.remate ? '¡REMATE!' : '¡GANCHO!', '#ffe14a', 1.2); }
}; }
// el directo empuja más y el codazo aturde (solo dentro del golpe de Rocco, no los jefes)
{ const _he = hitEnemy; hitEnemy = function (e, w, ang, mult, noFx, fc, kbm, big) {
  const c = P._enAtk && P.swing && P.swing.type === 'aliento' && !P.swing.upper ? CADENA[(P.combo || 1) - 1] : null;
  _he(e, w, ang, mult, noFx, fc, (kbm ?? 1) * (c && c.empuje && !e.boss ? c.empuje : 1), big);
  if (c && c.aturde && !e.boss && e.hp > 0) e.stun = Math.max(e.stun || 0, c.aturde);
}; }
// remate: Rocco se planta y señala, el espíritu sale adelante y suelta una ráfaga corta, y luego el gancho
function empiezaRemate() {
  P.remate = { t: 0, n: 0 }; P.cd = REMATE.seg + .1; P.swing = null; P.apunta = REMATE.seg;
  if (MIN) { MIN.atkT = REMATE.seg; MIN.flare = .6; }
  sfx('magic'); if (!PERF.eco) word(P.x, P.y - 34, '¡TA-TA-TA!', '#e8f6ff', 1.1);
}
function tickRemate(dt) {
  const R0 = P.remate; if (!R0) return;
  if (P.roll > 0 || P.dead || !curMin() || !MIN) { P.remate = null; return; }
  R0.t += dt; P.cd = Math.max(P.cd, .05); P.apunta = Math.max(P.apunta || 0, .1); MIN.atkT = Math.max(MIN.atkT || 0, .1);
  const m = curMin(), ty = MT[MF[m.f].type], toca = Math.floor(R0.t / (REMATE.seg / REMATE.golpes));
  while (R0.n < Math.min(REMATE.golpes, toca)) { R0.n++; gPunch(m, REMATE.mult, mReach(m, ty.reach) + 6, .9, 40, .3); sfx('hit'); }
  if (R0.t >= REMATE.seg) { P.remate = null; P._remHook = 1; P.combo = 3; P.lastA = T; P.cd = 0;
    try { attack(false); if (P.swing) P.swing.remate = 1; } finally { P._remHook = 0; } }
}
// la cadena: suma golpes de Rocco y del espíritu mientras no pase mucho entre uno y otro
function sumaCadena() { P.cad = (P.cadT > 0 ? P.cad || 0 : 0) + 1; P.cadT = CAD_VENTANA; }
{ const _he = hitEnemy; hitEnemy = function (e, w, ang, mult, noFx, fc, kbm, big) { const h0 = e.hp; _he(e, w, ang, mult, noFx, fc, kbm, big); if (S && e.hp < h0) sumaCadena(); }; }
{ const _mh = minionHit; minionHit = function (e, base, el, ang, kb, crit, xpCh, gd) {
  const h0 = e.hp; _mh(e, (P.enlT || 0) > 0 ? base * ENL_MUL : base, el, ang, kb, crit, xpCh, gd); if (S && e.hp < h0) sumaCadena();
}; }

// enlace: Ráfaga o Técnica justo después del gancho
function enlazar(m) {
  if (!((P.ganchoT || 0) > 0) || !m) return;
  const ty = MF[m.f].type, nom = ENLACES[ty] || 'Cadena Valente', col = MF[m.f].pal.g || '#ffe14a';
  P.ganchoT = 0; P.enlT = ENL_SEG; P.enlN = (P.enlN || 0) + 1;
  mostrarCadena(nom, col); sfx('charged'); hitStop(.06); shake = Math.max(shake, .25);
  if (typeof onom === 'function') onom('¡ENLACE!', col);
}
{ const _sb = gStartBarrage; gStartBarrage = function (m, mega) { _sb(m, mega); enlazar(m); }; }
{ const _sp = gSpecial; gSpecial = function (m) { const g = P.ganchoT; _sp(m); if (g > 0) { P.ganchoT = g; enlazar(m); } }; }

{ const _dm = drawMinionEnt; drawMinionEnt = function (e) { _dm(e); if (e === MIN && P.remate && MF[e.f]) drawBarrage(e, MF[e.f]); }; }
// el codazo: brazo doblado con el codo adelante y un arco de giro alrededor de Rocco
{ const _ds = drawSwing; drawSwing = function (sw, cx, cy, w = W()) {
  if (!sw.codo) { _ds(sw, cx, cy, w); return; }
  const p = sw.t / sw.dur, ca = Math.cos(sw.ang), sa = Math.sin(sw.ang), k = Math.sin(Math.min(1, p * 1.6) * Math.PI / 2) * (p > .7 ? (1 - p) / .3 : 1);
  const man = HERO1.shirt || '#5c3c88', ex = cx + ca * (2 + 5 * k), ey = cy + sa * (2 + 5 * k) * .85;
  ctx.globalAlpha = .5 * (1 - p); for (let a = -1.4; a <= 0; a += .12) { const aa = sw.ang + a * (sw.mano || -1) * -1; R(cx + Math.cos(aa) * 12, cy + Math.sin(aa) * 9, 1, 1, '#ffffff'); } ctx.globalAlpha = 1;
  for (let r = 0; r < 4; r++) R(cx + ca * r - 1, cy + sa * r * .85 - 1, 3, 3, man);
  R(ex - 2, ey - 2, 4, 4, shade(man, -.2)); R(ex - 2, ey - 2, 4, 1, shade(man, .25));
}; }
// contador grande de la cadena, a la derecha, y el nombre del combo cuando hay enlace
function cadCss() {
  if (document.getElementById('cadCss')) return; const st = document.createElement('style'); st.id = 'cadCss';
  st.textContent = `#cadena{position:fixed;right:calc(14px + env(safe-area-inset-right));top:26vh;z-index:30;pointer-events:none;text-align:right;transform:skewX(-10deg);font-weight:900;line-height:1;color:#fff;-webkit-text-stroke:2px #000;text-shadow:3px 3px 0 #000;transition:opacity .25s}
#cadena .n{font-size:clamp(28px,8vw,48px);color:var(--c,#ffe14a)}#cadena .g{font-size:clamp(12px,3.4vw,18px)}
#cadena .nom{display:block;margin-top:4px;font-size:clamp(15px,4.6vw,26px);color:var(--c,#ffe14a);animation:cadNom .5s ease-out}
#cadena.pop .n{animation:cadPop .18s ease-out}@keyframes cadPop{from{transform:scale(1.5)}}@keyframes cadNom{from{transform:translateX(40px) scale(1.6);opacity:0}}`;
  document.head.appendChild(st);
}
let CADNOM = '', CADNOMT = 0, CADCOL = '#ffe14a';
function mostrarCadena(nom, col) { CADNOM = nom; CADNOMT = 2.2; CADCOL = col; }
const RANGOS = [[20, '¡IMPARABLE!'], [12, '¡Cadena Valente!'], [8, '¡Gran cadena!'], [5, '¡Buena cadena!']];
function dibujaCadena() {
  const n = (P.cadT > 0 ? P.cad : 0) | 0, vis = !!S && !paused && (n >= 3 || CADNOMT > 0);
  let d = document.getElementById('cadena');
  if (!vis) { if (d && d.style.opacity !== '0') d.style.opacity = '0'; return; }
  cadCss(); if (!d) { d = document.createElement('div'); d.id = 'cadena'; document.body.appendChild(d); }
  const rango = (RANGOS.find(r => n >= r[0]) || [0, ''])[1], nom = CADNOMT > 0 ? CADNOM : rango, col = CADNOMT > 0 ? CADCOL : n >= 12 ? '#ff6a3a' : '#ffe14a';
  const key = n + '|' + nom; d.style.opacity = '1'; d.style.setProperty('--c', col);
  if (d._k === key) return; const sube = d._n !== n; d._k = key; d._n = n;
  d.innerHTML = (n >= 2 ? `<span class="n">${n}</span> <span class="g">GOLPES</span>` : '') + (nom ? `<span class="nom">${esc(nom)}</span>` : '');
  if (sube) { d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); }
}
{ const _um = updMinion; updMinion = function (dt) {
  _um(dt); if (!S) return;
  if (P.remate && !paused) tickRemate(dt);
  P.cadT = Math.max(0, (P.cadT || 0) - dt); P.ganchoT = Math.max(0, (P.ganchoT || 0) - dt); P.enlT = Math.max(0, (P.enlT || 0) - dt); CADNOMT = Math.max(0, CADNOMT - dt);
  if (!P.cadT) P.cad = 0;
  dibujaCadena();
}; }

// ================= Puño Ascendente: rodar y atacar = gancho hacia arriba saltando =================
// Si Rocco ataca mientras rueda o justo al terminar de rodar, salta desde el suelo con un gancho hacia arriba:
// pega ×2,1, lanza a los zombis por el aire (quedan aturdidos un momento) y abre la ventana para enlazar al espíritu.
const ASC = { ventana: .35, mult: 2.1, alcance: 26, salto: .42, cd: .6 };
function puedeAscendente(chg) { return !chg && !P.blk && ((P.posRoll || 0) > 0 || P._enRoll); }
function punoAscendente() {
  const w = W(), n = node(w), col = wColor(w);
  P.posRoll = 0; P._enRoll = 0; P.roll = 0; P.combo = 0; P.lastA = T; P.buf = 0;
  P.cd = ASC.cd / (typeof velMul === 'function' ? velMul(w) : 1); P.salto = ASC.salto; P.inv = Math.max(P.inv, .3);
  CO.swId++; P.swing = { t: 0, dur: ASC.salto, ang: P.ang, type: n.type, col, upper: 1 };
  const all = boss ? enemies.concat([boss]) : enemies, ca = Math.cos(P.ang), sa = Math.sin(P.ang); let golpes = 0;
  for (const e of all) {
    if (e.hp <= 0 || e.dead) continue;
    const ex = e.x - P.x, ey = e.y - e.r * .8 - (e.z || 0) - (P.y - 6), d = Math.hypot(ex, ey);
    if (d < ASC.alcance + e.r && (Math.abs(angDiff(Math.atan2(ey, ex), P.ang)) < .9 || d < e.r + 10)) {
      hitEnemy(e, w, P.ang, ASC.mult, false, false, 1.3, 2); golpes++;
      if (!e.boss && e.hp > 0) { e.stun = Math.max(e.stun || 0, .7); e._alza = .6; }
    }
  }
  P.ganchoT = GANCHO_VENTANA;
  sfx('heavy'); word(P.x, P.y - 34, '¡PUÑO ASCENDENTE!', '#ffe14a', 1.3); ringFx(P.x + ca * 10, P.y - 14 + sa * 6, col, 18, .3);
  if (golpes) { hitStop(.07); shake = Math.max(shake, .3); sfx('crit'); if (typeof onom === 'function') onom('¡ZAAAS!', '#ffe14a'); }
  if (!PERF.eco) for (let i = 0; i < 10; i++) parts.push({ x: P.x + (rnd() - .5) * 10, y: P.y - rnd() * 6, vx: (rnd() - .5) * 20, vy: -60 - rnd() * 60, life: .45, max: .45, col: i % 3 ? '#ffe9a0' : '#ffffff', sz: 1, g: 0 });
}
{ const _atk = attack; attack = function (chg) { if (puedeAscendente(chg)) { punoAscendente(); return; } _atk(chg); }; }
// el ataque apretado mientras rueda no se pierde: sale apenas termina la rodada
{ const _ci = combatInput; combatInput = function (dt) {
  if (P.roll > 0 && input.atk && !P.blk) { input.atk = false; P._ascPend = 1; }
  _ci(dt);
  if (P._ascPend && P.roll <= 0) { P._ascPend = 0; if (!P.blk) attack(false); }
}; }
{ const _um = updMinion; updMinion = function (dt) {
  _um(dt); if (!S) return;
  if (P.roll > 0) P._enRoll = 1; else if (P._enRoll) { P._enRoll = 0; P.posRoll = ASC.ventana; }
  P.posRoll = Math.max(0, (P.posRoll || 0) - dt); P.salto = Math.max(0, (P.salto || 0) - dt);
  for (const e of enemies) if (e._alza > 0) e._alza -= dt;
}; }
// dibujo: Rocco salta (con su sombra en el suelo), el puño sube dejando una estela, el zombi golpeado vuela
const altoSalto = () => (P.salto || 0) > 0 ? Math.sin((1 - P.salto / ASC.salto) * Math.PI) * 11 : 0;
{ const _dp = drawPlayer; drawPlayer = function (Q = P) {
  const h = Q === P ? altoSalto() : 0; if (!h) { _dp(Q); return; }
  ctx.globalAlpha = .3; pell(P.x, P.y, 5 - h * .15, 1.5, '#000'); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(0, -Math.round(h)); try { _dp(Q); } finally { ctx.restore(); }
}; }
{ const _ds = drawSwing; drawSwing = function (sw, cx, cy, w = W()) {
  if (!sw.upper) { _ds(sw, cx, cy, w); return; }
  const p = sw.t / sw.dur, sube = Math.sin(Math.min(1, p * 1.8) * Math.PI / 2), lado = Math.cos(sw.ang) < 0 ? -1 : 1;
  const fx = cx + lado * (6 + 2 * sube), fy = cy + 6 - sube * 20, col = sw.col && sw.col.length === 7 ? sw.col : '#ffe14a';
  ctx.globalAlpha = .55 * (1 - p); for (let i = 0; i < 12; i++) { const t = i / 11; R(fx - lado * (1 - t) * 3, fy + t * 18, 2, 2, i < 3 ? '#ffffff' : '#ffe9a0'); } ctx.globalAlpha = 1;
  const man = HERO1.shirt || '#5c3c88'; for (let r = 0; r < 7; r++) R(fx - 1, fy + 2 + r, 3, 1, man);
  if (typeof drawPuno === 'function') { const ac = typeof auraCol === 'function' ? auraCol(w) : '#ffd23a';
    if (!PERF.eco) { ctx.globalAlpha = .35 * (1 - p); drawPuno(fx, fy, -Math.PI / 2, 2, ac, ac); ctx.globalAlpha = 1; }
    drawPuno(fx, fy, -Math.PI / 2, 1.4, col); }
  if (p < .5) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .4; R(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 1, 2, '#ffffff'); }
}; }
{ const _de = drawEnt; drawEnt = function (e) {
  if (!(e._alza > 0) || e.boss || e === P) { _de(e); return; }
  const h = Math.sin((1 - e._alza / .6) * Math.PI) * 14; ctx.save(); ctx.translate(0, -Math.round(h)); try { _de(e); } finally { ctx.restore(); }
}; }

// ================= cadena de la Órbita: curva, rebote, remolino y remate doble =================
// Con la Órbita, cuatro lanzamientos seguidos (diseño propio, aprobado por Marcelo en la vista previa):
// 1) Lanzamiento con efecto: la esfera sale en curva y pega de lado (×1).
// 2) Rebote: al pegarle a un zombi salta al más cercano, hasta 2 saltos (×0,8 cada salto).
// 3) Remolino: se queda girando en el suelo 1 s, arrastra a los zombis cercanos y pega de a poco (×0,3 por giro).
// 4) Remate doble: dos esferas en V que chocan en el centro y explotan (×0,65 cada una y ×0,8 la explosión).
// La cadena sigue si vuelves a lanzar hasta 1 s después de que vuelve la esfera. El lanzamiento cargado no cambia.
const ORB = { ventana: 1, curva: 16, rebotes: 2, rebMul: .8, remSeg: 1, remTick: .2, remMul: .3, remRadio: 44, doble: .65, choque: .8, choqueRad: 30, vEnV: 14 };
const ORBN = ['', '¡CON EFECTO!', '¡REBOTE!', '¡REMOLINO!', '¡CHOQUE DE ACERO!'];
const BOLAS = []; // esferas de más, además de BALL
{ const _atk = attack; attack = function (chg) {
  const w = W(), n = node(w);
  if (n.type !== 'orbita' || chg || puedeAscendente(chg)) { _atk(chg); return; }
  if (BALL || BOLAS.length) { P.buf = .25; return; }
  const paso = (T - (P.orbRet ?? -9) < ORB.ventana && (P.ocombo || 0) < 4) ? (P.ocombo || 0) + 1 : 1;
  _atk(chg); if (!BALL) return;
  P.ocombo = paso; const B = BALL, lado = Math.cos(P.ang) < 0 ? -1 : 1, mano = paso % 2 ? -1 : 1;
  const mueve = (b, m) => { const ox = -Math.sin(P.ang) * m * lado * 4, oy = Math.cos(P.ang) * m * lado * 3; b.x += ox; b.x0 += ox; b.y += oy; b.y0 += oy; };
  if (P.swing) { P.swing.mano = paso === 4 ? 0 : mano; P.swing.doble = paso === 4 ? 1 : 0; P.swing.dur = .26; }
  B.paso = paso; B.mBase = B.m;
  if (paso === 1) { mueve(B, mano); B.curva = ORB.curva * mano * lado; }
  else if (paso === 2) { mueve(B, mano); B.rebotes = ORB.rebotes; }
  else if (paso === 3) { mueve(B, mano); B.remolino = 1; B.giro = ORB.remSeg; B.tickT = ORB.remTick; B.gm = ORB.remMul; }
  else { B.m *= ORB.doble; B.R *= .85; const B2 = Object.assign({}, B, { hit: new Set(), trail: [] });
    mueve(B, -1); mueve(B2, 1); B.curva = -ORB.vEnV * lado; B2.curva = ORB.vEnV * lado; B.choque = 1; B2.choque = 0; BOLAS.push(B2); sfx('heavy'); }
  if (!PERF.eco) word(P.x, P.y - 32, ORBN[paso], '#e6edf3', 1.15);
}; }
// rebote: busca el zombi más cercano que esta esfera no haya tocado y sale hacia él
function orbRebota(B, de) {
  const all = boss ? enemies.concat([boss]) : enemies; let mejor = null, md = 96;
  for (const e of all) { if (e === de || e.hp <= 0 || e.dead || B.hit.has(e)) continue; const d = dist(B.x, B.y, e.x, e.y - e.r * .8); if (d < md) { md = d; mejor = e; } }
  if (!mejor) { B.rebotes = 0; return false; }
  B.rebotes--; B.m *= ORB.rebMul; B.x0 = B.x; B.y0 = B.y; B.a = Math.atan2(mejor.y - mejor.r * .8 - B.y, mejor.x - B.x); B.R = md + 6; B.t = 0; B.ida = .22; B.curva = 0;
  burst(B.x, B.y, '#ffffff', 6, 50); sfx('block'); if (!PERF.eco) word(B.x, B.y - 14, '¡REBOTE!', '#ffd84a', .9);
  return true;
}
// remolino: los zombis cercanos se van arrastrando hacia la esfera (los jefes no)
function orbArrastra(B, dt) {
  for (const e of enemies) { if (e.hp <= 0 || e.dead || e.boss) continue; const dx = B.x - e.x, dy = B.y + 6 - e.y, d = Math.hypot(dx, dy);
    if (d < ORB.remRadio && d > 8) moveE(e, dx / d * 55 * dt, dy / d * 55 * dt, e.r); }
  if (!PERF.eco && rnd() < dt * 20) { const a = rnd() * TAU, r = 10 + rnd() * 26; parts.push({ x: B.x + Math.cos(a) * r, y: B.y + 6 + Math.sin(a) * r * .5, vx: -Math.sin(a) * 40, vy: Math.cos(a) * 20, life: .3, max: .3, col: rnd() < .5 ? '#ffffff' : '#c8d0dc', sz: 1, g: 0 }); }
}
// remate doble: las dos esferas se juntan al final de la ida y explotan
function orbChoque(B) {
  B.choque = 0; const all = boss ? enemies.concat([boss]) : enemies, m = (B.mBase || B.m / ORB.doble) * ORB.choque;
  for (const e of all) { if (e.hp <= 0 || e.dead) continue; const ey = e.y - e.r * .8 - (e.z || 0); if (dist(B.x, B.y, e.x, ey) < ORB.choqueRad + e.r) hitEnemy(e, B.w, Math.atan2(ey - B.y, e.x - B.x), m, false, false, 1.6, 2); }
  ringFx(B.x, B.y, '#ffffff', ORB.choqueRad, .3); ringFx(B.x, B.y, '#ffd84a', ORB.choqueRad * .6, .25); burst(B.x, B.y, '#ffffff', 18, 100);
  sfx('crit'); shake = Math.max(shake, .25); hitStop(.05); if (typeof onom === 'function') onom('¡CLANG!', '#e6edf3');
}
{ const _ue = updEstilos; updEstilos = function (dt) {
  _ue(dt); if (!S) { BOLAS.length = 0; return; }
  if (BOLAS.length && !paused) { const prin = BALL;
    for (let i = BOLAS.length - 1; i >= 0; i--) { BALL = BOLAS[i]; try { updBall(dt); } finally { if (!BALL) BOLAS.splice(i, 1); BALL = prin; } } }
  if (BOLAS.length) P.cd = Math.max(P.cd, .05);
  const hay = !!(BALL || BOLAS.length); if (P._habiaBola && !hay) P.orbRet = T; P._habiaBola = hay;
}; }
{ const _de = drawEstilos; drawEstilos = function () {
  _de(); if (!S) return;
  if (BALL && BALL.remolino && BALL.ph === 'giro' && !PERF.eco) { const B = BALL, ga = ctx.globalAlpha; ctx.globalAlpha = ga * .16; pell(B.x, B.y + 7, ORB.remRadio, ORB.remRadio * .4, '#e6edf3'); ctx.globalAlpha = ga; } // zona que arrastra
  for (const B of BOLAS) { const ga = ctx.globalAlpha;
    B.trail.forEach(([x, y], i) => { ctx.globalAlpha = ga * (.5 - i * .08); pell(x, y, Math.max(1, B.r - 1 - (i >> 1)), Math.max(1, B.r - 1 - (i >> 1)), i < 2 ? B.col : '#9aa4b0'); });
    ctx.globalAlpha = ga * .3; R(B.x - B.r + 1, B.y + 9, B.r * 2 - 1, 1, '#000'); ctx.globalAlpha = ga;
    drawBola(B.x, B.y, B.r, B.rot, B.col, false); LIGHTS.push([B.x, B.y, 16]); }
}; }
// el brazo que lanza: izquierdo, derecho o los dos a la vez
{ const _ds = drawSwing; drawSwing = function (sw, cx, cy, w = W()) {
  if (sw.type !== 'orbita' || sw.upper || (sw.mano === undefined && !sw.doble)) { _ds(sw, cx, cy, w); return; }
  const p = sw.t / sw.dur, ext = 2 + 8 * Math.sin(Math.min(1, p * 2) * Math.PI / 2) * (p > .6 ? (1 - p) / .4 : 1), ca = Math.cos(sw.ang), sa = Math.sin(sw.ang), lado = ca < 0 ? -1 : 1;
  const man = HERO1.shirt || '#5c3c88', manos = sw.doble ? [-1, 1] : [sw.mano];
  for (const m of manos) { const bx = cx - sa * m * lado * 3, by = cy + ca * m * lado * 2, a = sw.ang + (sw.doble ? m * .3 : 0), c2 = Math.cos(a), s2 = Math.sin(a);
    for (let r = 1; r < ext; r++) R(bx + c2 * r - 1, by + s2 * r * .85 - 1, 3, 2, man);
    const hx = bx + c2 * ext, hy = by + s2 * ext * .85; R(hx - 1, hy - 1, 3, 3, '#f2d0a6'); R(hx - 1, hy - 1, 3, 1, '#ffe8cc'); }
  _ds(sw, cx, cy, w);
}; }
