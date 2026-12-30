// ================= cámara épica, fusión con el espíritu y cartas de colección =================

// ---------- 1. cámara épica en los remates ----------
// Al dar el golpe final a un jefe, rival o jefe secreto: la cámara se acerca, el tiempo va lento
// y entra un recuadro con la cara de Rocco y una frase de remate.
let EPIC = 0; // segundos reales de cámara lenta que quedan
const REMATES = ['¡SE ACABÓ!', '¡ESTE ES MI GOLPE!', '¡DE VUELTA A LA TUMBA!', '¡LA SANGRE VALENTE NO SE RINDE!', '¡TOMA ESTO!', '¡NI UN PASO MÁS!'];
function epicCss() {
  if (document.getElementById('epicCss')) return; const st = document.createElement('style'); st.id = 'epicCss';
  st.textContent = `#c.epicZoom{transition:transform .35s ease-out}
#epicBox{position:fixed;left:0;top:16vh;z-index:40;pointer-events:none;display:flex;align-items:center;gap:10px;padding:8px 22px 8px 10px;background:repeating-conic-gradient(from 0deg at 18% 50%,#ffcf4a 0 6deg,#ff5a3a 6deg 12deg);border:4px solid #000;transform:translateX(-110%) skewX(-12deg);animation:epicIn 1.5s ease-out forwards;box-shadow:6px 6px 0 #000}
#epicBox canvas{width:min(26vw,130px);image-rendering:pixelated;background:#1a0f24;border:3px solid #000;transform:skewX(12deg)}
#epicBox b{font-size:clamp(18px,5.5vw,34px);color:#fff;-webkit-text-stroke:2px #000;text-shadow:3px 3px 0 #000;transform:skewX(12deg);font-weight:900;letter-spacing:.03em}
@keyframes epicIn{0%{transform:translateX(-110%) skewX(-12deg)}18%{transform:translateX(4vw) skewX(-12deg)}25%{transform:translateX(2vw) skewX(-12deg)}82%{transform:translateX(2vw) skewX(-12deg);opacity:1}100%{transform:translateX(2vw) skewX(-12deg);opacity:0}}`;
  document.head.appendChild(st);
}
function caraRocco(cv) {
  const g = cv.getContext('2d'), old = ctx; g.imageSmoothingEnabled = false; g.fillStyle = '#2a1640'; g.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#3a2060' : '#22123a'; g.fillRect(0, i * 2, cv.width, 1); }
  ctx = g; try { g.save(); g.translate(cv.width / 2, 0); g.scale(2, 2); heroJ(0, 34, 0, 0, HERO1, false, 0, { noShadow: 1 }); g.restore(); } catch (e) { } finally { ctx = old; }
}
function camaraEpica() {
  if (PERF.eco) { hitStop(.25); return; }
  epicCss(); EPIC = 1.5; const c = $('c');
  if (c) { const sx = (P.x - cam.x) / view.w * 100, sy = (P.y - 10 - cam.y) / view.h * 100; c.classList.add('epicZoom'); c.style.transformOrigin = sx.toFixed(1) + '% ' + sy.toFixed(1) + '%'; c.style.transform = 'scale(1.45)'; }
  document.getElementById('epicBox')?.remove();
  const d = document.createElement('div'); d.id = 'epicBox'; d.innerHTML = '<canvas width="28" height="26"></canvas><b></b>'; d.querySelector('b').textContent = pick(REMATES);
  document.body.appendChild(d); caraRocco(d.querySelector('canvas'));
  if (typeof onom === 'function') { onom('¡PAM!', '#ffcf4a'); setTimeout(() => onom('DOOOM', '#ff4a6a'), 250); }
  sfx('crit'); setTimeout(() => sfx('boom'), 120); FLASH = Math.max(FLASH, .5); shake = Math.max(shake, .5);
}
function finEpica() { EPIC = 0; const c = $('c'); if (c) c.style.transform = ''; setTimeout(() => { document.getElementById('epicBox')?.remove(); if (c) c.classList.remove('epicZoom'); }, 400); }
{ const _bd = bossDefeated; bossDefeated = function (e) { if (!(CO.on && CO.role === 'guest')) camaraEpica(); _bd(e); }; }
{ const _st = sceneTick; sceneTick = function (dt) { _st(dt); if (EPIC > 0) { EPIC -= dt; if (EPIC <= 0) finEpica(); } }; }

// ---------- 2. fusión: Rocco y su espíritu se vuelven uno por unos segundos ----------
// La barra de Fusión se llena golpeando y recibiendo golpes. Llena, el botón Fusión (tecla V) brilla.
// Durante 7 segundos: forma propia según el espíritu, +30% de daño de Rocco y del espíritu,
// 25% menos daño recibido y 15% más velocidad.
const FUSIONES = {
  eco: { n: 'Alba Pálida', col: '#e8f0ff', pal: { shirt: '#c8d4f0', coatH: '#ffffff', coatD: '#8a96c0', inner: '#7ae0ff', hair: '#f0f4ff', hairH: '#ffffff', acc: '#9fe6ff' } },
  vendaval: { n: 'Ciclón Carmesí', col: '#ff4a5a', pal: { shirt: '#c81a2a', coatH: '#ff5a6a', coatD: '#6a0a14', inner: '#ffcf4a', hair: '#ff7a3a', hairH: '#ffcf4a', acc: '#ffffff' } },
  espina: { n: 'Zarza Esmeralda', col: '#3aff8a', pal: { shirt: '#1a7a3a', coatH: '#3ac85a', coatD: '#0a3a1a', inner: '#ff6ae0', hair: '#2a5a1a', hairH: '#7aff9a', acc: '#e8f0a0' } },
  monarca: { n: 'Corona de Bronce', col: '#ffb04a', pal: { shirt: '#a8641a', coatH: '#e8a03a', coatD: '#5a3010', inner: '#fff0a0', hair: '#3a2010', hairH: '#ffcf4a', acc: '#ffffff' } },
  furia: { n: 'Volcán Desatado', col: '#ff6a1a', pal: { shirt: '#2a0a0a', coatH: '#ff4a1a', coatD: '#0a0000', inner: '#ffcf4a', hair: '#ff3a0a', hairH: '#ffcf4a', acc: '#ff8a3a' } },
  instante: { n: 'Segundo Eterno', col: '#9ff6ff', pal: { shirt: '#3a2a7a', coatH: '#7a6aff', coatD: '#1a0a3a', inner: '#9ff6ff', hair: '#e8e0ff', hairH: '#ffffff', acc: '#ffe14a' } },
};
const FUS_SEG = 7;
const fusTipo = () => { const m = curMin(); return m && MF[m.f] ? MF[m.f].type : null; };
const fusOn = () => (P.fusT || 0) > 0;
function fusCarga(n) { if (!curMin() || fusOn()) return; const antes = P.fus || 0; P.fus = Math.min(100, antes + n); if (antes < 100 && P.fus >= 100) { toast('¡Fusión lista! Toca Fusión (tecla V)', 'evo'); sfx('charged'); } }
function fusionar() {
  if (!S || !curMin() || fusOn() || (P.fus || 0) < 100 || paused || P.dead) return;
  const ty = fusTipo(), f = FUSIONES[ty] || FUSIONES.eco; P.fus = 0; P.fusT = FUS_SEG;
  banner('¡Fusión: ' + f.n + '!', 'Rocco y ' + MT[ty].n + ' son uno solo'); sfx('evo'); FLASH = .6; shake = .4; hitStop(.18);
  for (let i = 0; i < 4; i++) burst(P.x, P.y - 12, f.col, 22, 110);
  if (typeof onom === 'function') { onom('¡FUSIÓN!', f.col); setTimeout(() => onom('ZZWOOM', '#ffffff'), 200); }
}
{ const _gs = gearStat; gearStat = function (k) { let v = _gs(k); if (S && P && fusOn()) { if (k === 'atk' || k === 'mdmg') v += 30; else if (k === 'spd') v += 15; } return v; }; }
{ const _hp = hurtPlayer; hurtPlayer = function (dmg, fx, fy) { const h0 = S ? S.hp : 0; _hp(fusOn() ? dmg * .75 : dmg, fx, fy); if (S && S.hp < h0) fusCarga(4); }; }
{ const _he = hitEnemy; hitEnemy = function (e, w, ang, mult, noFx, fc, kbm, big) { const h0 = e.hp; _he(e, w, ang, mult, noFx, fc, kbm, big); if (e.hp < h0) fusCarga(e.boss ? 1.2 : .8); }; }
{ const _um = updMinion; updMinion = function (dt) {
  _um(dt); if (!S) return;
  if (fusOn()) { P.fusT -= dt; P.en = Math.max(P.en || 0, 60); const f = FUSIONES[fusTipo()] || FUSIONES.eco; if (!PERF.eco && rnd() < .5) parts.push({ x: P.x + (rnd() - .5) * 14, y: P.y - 4 - rnd() * 20, vx: 0, vy: -40, life: .4, max: .4, col: rnd() < .6 ? f.col : '#ffffff', sz: 1, g: 0 }); if (P.fusT <= 0) { P.fusT = 0; toast('La fusión terminó'); } }
  if (!curMin() && P.fus) P.fus = 0;
  botonFusion();
}; }
// botón táctil y tecla V
function botonFusion() {
  let b = document.getElementById('bF'); const m = !!(S && curMin());
  if (!b) { if (!m) return; b = document.createElement('button'); b.id = 'bF'; b.className = 'tb'; b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); fusionar(); }); const ref = document.getElementById('bS'); (ref ? ref.parentNode : document.body).appendChild(b);
    const st = document.createElement('style'); st.textContent = `#bF{width:54px;height:54px;right:calc(262px + env(safe-area-inset-right));bottom:calc(96px + env(safe-area-inset-bottom));background:conic-gradient(#ff6ae0 var(--p),#3a2a4a 0);font-size:10px;color:#fff;text-shadow:1px 1px 0 #000}#bF.lista{animation:fusPul .6s ease-in-out infinite alternate;background:radial-gradient(#fff6a0,#ff6ae0)}#bF.activa{background:radial-gradient(#ffffff,#9ff6ff)}@keyframes fusPul{to{transform:scale(1.12);box-shadow:0 0 18px #ff6ae0}}`; document.head.appendChild(st); }
  const vis = m && touchUI, p = Math.round(P.fus || 0), on = fusOn(), key = [vis, p, on].join();
  if (b._k === key) return; b._k = key;
  b.classList.toggle('hidden', !vis); b.style.setProperty('--p', p + '%'); b.classList.toggle('lista', p >= 100 && !on); b.classList.toggle('activa', on);
  b.innerHTML = on ? 'Fusión<br>' + Math.ceil(P.fusT) + ' s' : p >= 100 ? '¡Fusión!' : 'Fusión<br>' + p + '%';
}
// dibujo: Rocco con los colores de su espíritu, el espíritu encima y llamas del color de la fusión
{ const _dp = drawPlayer; drawPlayer = function (Q = P) {
  if (Q !== P || !fusOn() || P.dead) { _dp(Q); return; }
  const ty = fusTipo(), f = FUSIONES[ty] || FUSIONES.eco, x = Math.round(P.x), y = Math.round(P.y), face = P.dir === 1 ? -1 : 1;
  if (typeof llamas === 'function') llamas(x, y, 1, f.col, 30);
  const m = curMin(), ga = ctx.globalAlpha; ctx.globalAlpha = ga * (.45 + Math.sin(T * 8) * .1);
  try { if (m) drawMinion(m.f, x - face * 2, y + 1, face, T, P.bar > 0 ? 1 : 0, 3, (T * 6 | 0) % 4, 0, 0); } finally { ctx.globalAlpha = ga; }
  const viejo = {}; for (const k in f.pal) { viejo[k] = HERO1[k]; HERO1[k] = f.pal[k]; }
  try { _dp(Q); } finally { for (const k in viejo) HERO1[k] = viejo[k]; }
}; }
{ const _dm = drawMinionEnt; drawMinionEnt = function (e) { if (e === MIN && fusOn()) return; _dm(e); }; }
XSAN.push(s => { s.cartas = s.cartas && typeof s.cartas === 'object' ? s.cartas : {}; for (const k in s.cartas) s.cartas[k] = clamp(s.cartas[k] | 0, 0, 999); });

// ---------- 3. cartas de colección ----------
// Cada zombi puede soltar su carta (3%, los de élite 30%); jefes, jefes secretos y rivales la dan siempre.
// Completar una colección da un bono permanente. El álbum está en Menú, Cartas.
const CARTAS = {}, CORDEN = [];
function armarCartas() {
  if (CORDEN.length) return;
  const add = (id, n, tipo, extra) => { if (CARTAS[id]) return; CARTAS[id] = Object.assign({ id, n, tipo }, extra); CORDEN.push(id); };
  for (let z = 1; z <= 5; z++) for (const k of ZONES[ZK[z]].en) if (EN[k]) add(k, EN[k].n, 'zombi', { z });
  for (const k in EN) if (!CARTAS[k]) add(k, EN[k].n, 'zombi', { z: 0 });
  BOSSES.forEach((b, i) => add(b.id, b.n, 'jefe', { z: i + 1 })); add(FINALB.id, FINALB.n, 'jefe', { z: 6 });
  SECRETB.forEach(b => add(b.id, b.n, 'secreto')); RIVALES.forEach(r => add(r.id, r.n, 'rival', { z: r.z }));
}
const COLECCIONES = [
  { id: 'z1', n: 'Zombis de la Pradera', f: c => c.tipo === 'zombi' && c.z === 1, st: { hp: 10 }, d: '+10 PV máximos' },
  { id: 'z2', n: 'Zombis del Bosque', f: c => c.tipo === 'zombi' && c.z === 2, st: { def: 4 }, d: '+4 de defensa' },
  { id: 'z3', n: 'Zombis de las Ruinas', f: c => c.tipo === 'zombi' && c.z === 3, st: { atk: 4 }, d: '+4% de daño' },
  { id: 'z4', n: 'Zombis de las Cavernas', f: c => c.tipo === 'zombi' && c.z === 4, st: { mdmg: 6 }, d: '+6% de daño del espíritu' },
  { id: 'z5', n: 'Zombis de las Cumbres', f: c => c.tipo === 'zombi' && c.z === 5, st: { hp: 15 }, d: '+15 PV máximos' },
  { id: 'jefes', n: 'Los lugartenientes y el Conde', f: c => c.tipo === 'jefe', st: { xp: 8 }, d: '+8% de experiencia' },
  { id: 'rivales', n: 'Usuarios de espíritu', f: c => c.tipo === 'rival', st: { crit: 3 }, d: '+3% de crítico' },
  { id: 'secretos', n: 'Guardianes secretos', f: c => c.tipo === 'secreto', st: { atk: 4, def: 3 }, d: '+4% de daño y +3 de defensa' },
];
const cartasDe = col => { armarCartas(); return CORDEN.map(id => CARTAS[id]).filter(col.f); };
const colCompleta = col => !!S && cartasDe(col).every(c => (S.cartas || {})[c.id] > 0);
{ const _gs = gearStat; gearStat = function (k) { let v = _gs(k); if (S && S.cartas) for (const col of COLECCIONES) if (col.st[k] && colCompleta(col)) v += col.st[k]; return v; }; }
// maxHp no pasa por gearStat('hp') en todos lados: ya lo usa (60 + nivel + gearStat('hp') + ...)
function darCarta(id) {
  armarCartas(); const c = CARTAS[id]; if (!c || !S) return; if (!S.cartas) S.cartas = {};
  const nueva = !S.cartas[id]; S.cartas[id] = (S.cartas[id] || 0) + 1;
  if (nueva) { toast('¡Carta nueva: ' + c.n + '!', 'evo'); sfx('item');
    for (const col of COLECCIONES) if (col.f(c) && colCompleta(col)) { banner('Colección completa', col.n + ': ' + col.d); sfx('lvl'); } }
}
{ const _ke = killEnemy; killEnemy = function (e) {
  const vivo = !e.dead; _ke(e); if (!vivo || !S || (CO.on && CO.role === 'guest')) return;
  if (e.boss) darCarta(e.b.id); else if (rnd() < (e.elite ? .3 : .035)) darCarta(e.k);
}; }
// dibujos de las cartas: se hacen una vez y se guardan como imagen
const CARTAIMG = {};
function imgCarta(c) {
  if (CARTAIMG[c.id]) return CARTAIMG[c.id];
  const cv = mk(40, 40), g = cv.getContext('2d'), old = ctx, oldT = T; g.imageSmoothingEnabled = false;
  ctx = g; T = 1;
  try {
    if (c.tipo === 'zombi') { const e = mkEnemy(c.id, 1, 20, 34); e.face = 1; e.hurt = 0; drawEnemy(e); }
    else if (c.tipo === 'rival') drawRival({ rv: c.id, npc: false }, 22, 36, -1, 0, false, 0);
    else { const b = c.tipo === 'secreto' ? SECRETB.find(x => x.id === c.id) : c.id === FINALB.id ? FINALB : BOSSES.find(x => x.id === c.id); g.save(); g.translate(20, 38); g.scale(.55, .55); g.translate(-20, -38); drawBoss({ b, x: 20, y: 38, z: 0, face: 1, t: 1, hurt: 0, phase: 1, st: 'idle', r: b.r || 12, hp: 1, max: 1, guard: 1, gmax: 1, kx: 0, ky: 0 }); g.restore(); }
  } catch (er) { } finally { ctx = old; T = oldT; }
  try { CARTAIMG[c.id] = cv.toDataURL(); } catch (er) { CARTAIMG[c.id] = ''; }
  return CARTAIMG[c.id];
}
const MARCO = { zombi: ['#5a6a7a', 'Zombi'], jefe: ['#d81a3a', 'Jefe'], secreto: ['#a070ff', 'Secreto'], rival: ['#ffb04a', 'Rival'] };
function tabCartas() {
  armarCartas(); const tengo = CORDEN.filter(id => (S.cartas || {})[id] > 0).length;
  const cols = COLECCIONES.map(col => { const cs = cartasDe(col), n = cs.filter(c => S.cartas[c.id] > 0).length, ok = n === cs.length;
    return `<div class="mat"><span><b>${esc(col.n)}</b> · ${n} de ${cs.length}<br><span class="mut">${ok ? '✓ Activo: ' : 'Al completarla: '}${esc(col.d)}</span></span></div>`; }).join('');
  const cartas = CORDEN.map(id => { const c = CARTAS[id], n = S.cartas[id] || 0, m = MARCO[c.tipo];
    return `<div style="width:76px;border:3px solid ${n ? m[0] : '#2a2a34'};border-radius:6px;background:${n ? '#1a1424' : '#101018'};padding:4px;text-align:center;font-size:10px;line-height:1.15">${n ? `<img src="${imgCarta(c)}" style="width:60px;height:60px;image-rendering:pixelated" alt="">` : '<div style="height:60px;display:grid;place-items:center;font-size:26px;opacity:.35">?</div>'}<div>${n ? esc(c.n) : '???'}</div><div class="mut">${m[1]}${n > 1 ? ' ×' + n : ''}</div></div>`; }).join('');
  return `<h2>Álbum de cartas · ${tengo} de ${CORDEN.length}</h2><p class="mut">Los zombis a veces sueltan su carta (los de élite, más seguido). Jefes, jefes secretos y rivales la dan siempre. Completar una colección da un bono para siempre.</p><div class="mats">${cols}</div><h3>Tus cartas</h3><div style="display:flex;flex-wrap:wrap;gap:6px">${cartas}</div>`;
}
XTABS.push({ k: 'cartas', n: 'Cartas', f: () => tabCartas() });
