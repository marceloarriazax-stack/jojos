// ================= animaciones con más movimiento =================
// Todo lo de acá es solo dibujo: respiración, balanceo, inclinación al moverse, estelas, muertes animadas.
// En modo ahorro casi todo se apaga y queda el juego como antes.

// dibuja fn() con una pose alrededor de los pies (x, y): escala sx/sy, inclinación k (positivo = arriba hacia la derecha) y salto dy
function conPose(x, y, sx, sy, k, dy, fn) {
  if (Math.abs(sx - 1) < .005 && Math.abs(sy - 1) < .005 && Math.abs(k) < .005 && !dy) { fn(); return; }
  const X = Math.round(x), Y = Math.round(y);
  ctx.save(); ctx.translate(X, Y + Math.round(dy)); ctx.transform(sx, 0, -k, sy, 0, 0); ctx.translate(-X, -Y);
  try { fn(); } finally { ctx.restore(); }
}
// velocidad suavizada de cualquier cosa que se mueve, medida entre cuadros dibujados
function velDe(e) {
  const t = T, dtt = t - (e._lt ?? t);
  if (dtt > 0 && dtt < .2) { const vx = (e.x - e._ox) / dtt, vy = (e.y - e._oy) / dtt, a = Math.min(1, dtt * 10); e._vx = (e._vx || 0) + (vx - (e._vx || 0)) * a; e._vy = (e._vy || 0) + (vy - (e._vy || 0)) * a; }
  else if (dtt >= .2) { e._vx = 0; e._vy = 0; }
  e._ox = e.x; e._oy = e.y; e._lt = t; return [e._vx || 0, e._vy || 0];
}
const animOn = () => !PERF.eco;

// ---- zombis, jefes y gente del pueblo: respiran y dan saltitos (sin inclinarse) ----
{ const _de = drawEnt; drawEnt = function (e) {
  if (!animOn() || e === P || (CO.R && e === CO.R) || e.isMin) { _de(e); return; }
  const [vx, vy] = velDe(e), sp = Math.hypot(vx, vy), fase = (e.id || e.x) * 1.7;
  let sx = 1, sy = 1, k = 0, dy = 0;
  if (e.npc) { const b = Math.sin(T * 2.2 + fase) * .025; sy = 1 + b; sx = 1 - b * .5; k = clamp(vx / 160, -.12, .12); }
  else if (e.boss) {
    const b = Math.sin(T * (e.phase >= 3 ? 4 : 2.4) + fase) * (.03 + .01 * (e.phase || 1)); sy = 1 + b; sx = 1 - b * .6;
    k = clamp(vx / 220, -.14, .14);
    if (e.st === 'wind' || e.st === 'lwind' || e.st === 'phase') { const q = .5 + .5 * Math.sin(T * 30); sy += .06 * q; sx -= .04 * q; } // se carga antes de atacar
  } else {
    const b = Math.sin(T * 3.2 + fase) * .045, mov = Math.min(1, sp / 25); sy = 1 + b * (1 - mov * .5); sx = 1 - b * .6;
    k = clamp(vx / 90, -.28, .28);
    if (mov > .1) { const h = Math.abs(Math.sin(T * 11 + fase)); dy = -h * 2 * mov; sy += (h - .5) * .08 * mov; sx -= (h - .5) * .05 * mov; } // saltito torpe de zombi
    if (e.st === 'wind' || e.st === 'lwind') { const q = .5 + .5 * Math.sin(T * 35); sy += .1 * q; sx -= .06 * q; k -= Math.sign(e.face || 1) * .08; }
  }
  conPose(e.x, e.y, sx, sy, 0, dy, () => _de(e)); // sin inclinación: Marcelo la veía como distorsión
}; }

// ---- Rocco (sin inclinación, que se veía como distorsión): respira quieto, rebota al correr, se estira al golpear, deja estela al rodar ----
const ESTELA = [];
{ const _dp = drawPlayer; drawPlayer = function (Q = P) {
  if (Q !== P || !animOn() || P.dead) { _dp(Q); return; }
  const [vx] = velDe(P), mov = P.moving && P.roll <= 0;
  // estela: siluetas que quedan atrás al rodar, en el gancho, en la fusión y al moverse muy rápido
  const gancho = P.swing && P.swing.gancho, fus = typeof fusOn === 'function' && fusOn();
  if (P.roll > 0 || gancho || (fus && mov)) { ESTELA.push({ x: P.x, y: P.y, d: P.dir, fr: P.fr, t: T, col: fus ? (FUSIONES[fusTipo()] || FUSIONES.eco).col : gancho ? '#ffe14a' : '#9fd8ff' }); if (ESTELA.length > 6) ESTELA.shift(); }
  const ga = ctx.globalAlpha;
  for (let i = ESTELA.length - 1; i >= 0; i--) { const g = ESTELA[i], age = T - g.t; if (age > .22) { ESTELA.splice(i, 1); continue; }
    ctx.globalAlpha = ga * .32 * (1 - age / .22); try { heroJ(Math.round(g.x), Math.round(g.y), g.d, g.fr, HERO1, false, 0, { noShadow: 1, tint: g.col }); } catch (er) { } }
  ctx.globalAlpha = ga;
  let sx = 1, sy = 1, k = 0, dy = 0;
  if (P.roll > 0) { _dp(Q); return; }
  if (mov) { const h = Math.abs(Math.sin(P.ft * Math.PI / 2)); dy = -h * 1.2; sy = 1 + (h - .5) * .05; sx = 1 - (h - .5) * .03; }
  else if (!P.swing) { const b = Math.sin(T * 2.6) * .022; sy = 1 + b; sx = 1 - b * .5; }
  const gk = typeof golpeK === 'function' ? golpeK(P) : 0;
  if (gk > 0) { sx += .07 * gk; sy -= .05 * gk; if (gancho) { sy += .1 * gk; sx -= .04 * gk; } }
  if ((P._aterriza || 0) > 0) { const q = P._aterriza / .12; sy -= .12 * q; sx += .1 * q; } // aplaste al terminar de rodar
  conPose(P.x, P.y, sx, sy, k, dy, () => _dp(Q));
}; }

// ---- espíritu: flota con vaivén (sin inclinación), y en la Ráfaga deja copias que vibran ----
{ const _dm = drawMinionEnt; drawMinionEnt = function (e) {
  if (!animOn()) { _dm(e); return; }
  velDe(e); const b = Math.sin(T * 3.4) * .03; // sin inclinación: Marcelo la veía como distorsión
  if (P.bar > 0) { const ga = ctx.globalAlpha; ctx.globalAlpha = ga * .22; for (const o of [-3, 3]) { const ox = e.x; e.x = ox + o + (rnd() - .5) * 2; try { _dm(e); } finally { e.x = ox; } } ctx.globalAlpha = ga; }
  conPose(e.x, e.y, 1 - b * .5, 1 + b, 0, 0, () => _dm(e));
}; }

// ---- muertes animadas: el zombi sale despedido girando, se aplasta y se deshace en almas que suben ----
const MUERTES = [];
{ const _ke = killEnemy; killEnemy = function (e) {
  const vivo = !e.dead; _ke(e);
  if (!vivo || e.boss || !animOn() || MUERTES.length > 14) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x);
  MUERTES.push({ e: Object.assign({}, e, { hurt: .14, dead: false }), t: 0, d: .5, ca: Math.cos(a), sa: Math.sin(a), giro: (rnd() < .5 ? -1 : 1) * (1.2 + rnd()), x0: e.x, y0: e.y });
}; }
{ const _um = updMinion; updMinion = function (dt) {
  _um(dt);
  if ((P._aterriza || 0) > 0) P._aterriza -= dt; if (P.roll > 0) P._rodando = 1; else if (P._rodando) { P._rodando = 0; P._aterriza = .12; }
  for (let i = MUERTES.length - 1; i >= 0; i--) { const m = MUERTES[i]; m.t += dt; m.e.t += dt; m.e.hurt = m.t < .1 ? .14 : 0;
    if (m.t >= m.d) { MUERTES.splice(i, 1); const x = m.e.x, y = m.e.y - m.e.r;
      for (let k = 0; k < 7; k++) parts.push({ x: x + (rnd() - .5) * m.e.r * 2, y: y + (rnd() - .5) * m.e.r, vx: (rnd() - .5) * 10, vy: -25 - rnd() * 30, life: .7, max: .7, col: rnd() < .5 ? '#b8ffcf' : '#7a6a9a', sz: rnd() < .3 ? 2 : 1, g: -10 }); } }
}; }
{ const _fx = drawFx; drawFx = function () {
  for (const m of MUERTES) { const p = m.t / m.d, e = m.e;
    e.x = m.x0 + m.ca * 22 * (1 - Math.pow(1 - p, 2)); e.y = m.y0 + m.sa * 10 * p; const alto = Math.sin(Math.min(1, p * 1.4) * Math.PI) * 9;
    const ga = ctx.globalAlpha; ctx.globalAlpha = ga * Math.min(1, (1 - p) * 2.2);
    const X = Math.round(e.x), Y = Math.round(e.y - alto - e.r);
    ctx.save(); ctx.translate(X, Y); ctx.rotate(m.giro * p * 1.6); ctx.scale(1 + .25 * p, 1 - .45 * p * p); ctx.translate(-X, -Y - 0);
    try { NOSH = true; ctx.translate(0, -alto); drawEnemy(e); } catch (er) { } finally { NOSH = false; ctx.restore(); ctx.globalAlpha = ga; }
  }
  _fx();
}; }

// ---- números de daño que saltan: aparecen grandes y se achican, con un poco de deriva ----
{ const _n = num; num = function (x, y, txt, col) { _n(x, y, txt, col); const n = nums[nums.length - 1]; if (n) n.vx = (rnd() - .5) * 26; }; }
