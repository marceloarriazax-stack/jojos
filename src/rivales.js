// ================= rivales con espíritu =================
// En cada zona del mapa hay otro usuario de espíritu que te desafía a un duelo cuando llegas a su nivel.
// Si lo vences, se vuelve tu aliado: se muda a un pueblo, te da consejos y te enseña una lección
// (una mejora pequeña y permanente). Se pelean como un jefe secreto, con su propio espíritu detrás.
const RIVALES = [
  { id: 'rv1', z: 1, town: 0, n: 'Tito Ventarrón', esp: 'Remolino Cobalto', ef: 'vendaval:v', hueE: 200, lv: 4, hp: 500, atk: 16,
    pal: { skin: '#e8b890', skinD: '#c08a64', hair: '#e8d27a', hairH: '#fff2b0', shirt: '#2a6ab0', coatH: '#4a8ad8', coatD: '#1a3a6a', inner: '#ffffff', acc: '#9fe6ff', belt: '#2a2a3a', pants: '#2a2e3a', boots: '#e6edf3', bootsD: '#9aa0aa', pe: 'punta', corto: 1 },
    pat: ['aimed', 'charge', 'aimed', 'ring'], col: '#6fb8ff',
    reto: '¡Eh, tú, el del copete! Yo también tengo un espíritu detrás. Mi Remolino Cobalto es el más rápido de la pradera. ¿Un duelo?',
    intro: [['Tito Ventarrón', 'No te confíes. ¡Remolino, a girar!']],
    gana: 'Uf... me ganaste limpio. Me voy a Alba a entrenar con el Maestro Tadeo. Toma esto: un truco para moverte como el viento.',
    leccion: 'Pies de viento', ld: 'Caminas 6% más rápido.', st: { spd: 6 },
    lineas: ['El Remolino se aburre si no lo saco a correr. Igual que yo.', 'Si te rodean, no pelees quieto: gira alrededor y golpea al que queda solo.'] },
  { id: 'rv2', z: 2, town: 1, n: 'Marisol Espinela', esp: 'Dama del Musgo', ef: 'espina:r', hueE: 300, lv: 8, hp: 1100, atk: 24,
    pal: { skin: '#c89070', skinD: '#a06a4a', hair: '#7a2a5a', hairH: '#c85a9a', shirt: '#3a6a3a', coatH: '#5a8a4a', coatD: '#1a3a1a', inner: '#f0a0c8', acc: '#e8f0a0', belt: '#3a2a1a', pants: '#2a3a2a', boots: '#3a2a1a', bootsD: '#2a1a12', pe: 'trenza' },
    pat: ['ring', 'aimed', 'spiral', 'aimed'], col: '#7de38f',
    reto: 'Llevo semanas cuidando este bosque y nadie me ha durado más de un minuto. Mi Dama del Musgo tiene curiosidad por ti.',
    intro: [['Marisol Espinela', 'Las raíces me avisan dónde vas a pisar. ¡Dama, enrédalo!']],
    gana: 'Tu espíritu no le tiene miedo a nada. Me quedo en la Aldea Musgosa. Te enseño a respirar con el bosque: te cura de a poco.',
    leccion: 'Raíz que sana', ld: 'Recuperas 1 PV cada segundo.', st: { regen: 1 },
    lineas: ['Si un jefe se pone rojo, aléjate un momento. Esa es su furia.', 'La Viuda de las Raíces era mi maestra. Quiero que vuelva a ser ella.'] },
  { id: 'rv3', z: 3, town: 2, n: 'Bruno Martillo', esp: 'Yunque Andante', ef: 'monarca:a', hueE: 20, lv: 12, hp: 4500, atk: 36,
    pal: { skin: '#9a6a4a', skinD: '#7a4a2a', hair: '#1a1410', hairH: '#3a2a22', shirt: '#6a3a1a', coatH: '#8a5a2a', coatD: '#3a1a0a', inner: '#ffcf4a', acc: '#d8dce8', belt: '#1a1410', pants: '#2a2222', boots: '#2a1a12', bootsD: '#1a0a04', pe: 'cresta' },
    pat: ['charge', 'ring', 'charge', 'aimed'], col: '#ffb04a',
    reto: 'Soy herrero de día y peleador de noche. Mi Yunque Andante quiere probar qué tan duro es tu espíritu. ¿Le entras?',
    intro: [['Bruno Martillo', '¡Yunque, al frente! Golpe a golpe, como en la fragua.']],
    gana: 'Pegas como martillo de diez kilos. Me instalo en el Puerto de Caelmor. Te enseño a aguantar: cuerpo de yunque.',
    leccion: 'Cuerpo de yunque', ld: '+6 de defensa.', st: { def: 6 },
    lineas: ['Una buena armadura vale más que diez pociones. Bueno, casi.', 'Sir Osario forjaba las mejores espadas de Caelmor antes de la mordida.'] },
  { id: 'rv4', z: 4, town: 3, n: 'Ximena Fragua', esp: 'Salamandra Granate', ef: 'furia:c', hueE: 330, lv: 16, hp: 6000, atk: 54,
    pal: { skin: '#e0b090', skinD: '#b88a64', hair: '#ff6a3a', hairH: '#ffb04a', shirt: '#1a1a22', coatH: '#3a2a2a', coatD: '#0a0a10', inner: '#ff4a3a', acc: '#ffcf4a', belt: '#4a1a1a', pants: '#2a1a1a', boots: '#ff6a3a', bootsD: '#a83a1a', pe: 'melena' },
    pat: ['aimed', 'spiral', 'charge', 'ring', 'aimed'], col: '#ff5a3a',
    reto: 'Bajé a estas cavernas buscando a alguien que aguante el calor de mi Salamandra Granate. Dicen que tú pegas fuerte.',
    intro: [['Ximena Fragua', '¡Salamandra, quémalo todo! Bueno, todo menos el copete.']],
    gana: 'Nunca había perdido aquí abajo. Me quedo en Villa Hondura. Te enseño a encender a tu espíritu: pega más fuerte.',
    leccion: 'Chispa compartida', ld: 'Tu espíritu hace 10% más daño.', st: { mdmg: 10 },
    lineas: ['El Verdugo de Magma odia el hielo. Todo el mundo sabe eso menos él.', 'Si tu espíritu brilla en amarillo, ya puede despertar. Míralo en el menú.'] },
  { id: 'rv5', z: 5, town: 4, n: 'Elio Escarcha', esp: 'Reloj de Hielo', ef: 'instante:vv', hueE: 160, lv: 21, hp: 13500, atk: 54,
    pal: { skin: '#f0d0b8', skinD: '#c8a890', hair: '#e8f4ff', hairH: '#ffffff', shirt: '#e6edf3', coatH: '#ffffff', coatD: '#9ab0c8', inner: '#3a6ab0', acc: '#9fe6ff', belt: '#3a4a6a', pants: '#3a4a6a', boots: '#1a2a4a', bootsD: '#0a1a2a', pe: 'flequillo' },
    pat: ['spiral', 'aimed', 'ring', 'spiral', 'charge'], col: '#9fe6ff',
    reto: 'Llegas justo a tiempo. Mi Reloj de Hielo ya sabía que vendrías. Antes de enfrentar a Nivaria, enfréntame a mí.',
    intro: [['Elio Escarcha', 'Tic, tac. Cada segundo que dudes, te lo cobro.']],
    gana: 'Así que este era el futuro que vio mi Reloj. Me quedo en el Refugio Nivaria. Te enseño el golpe exacto: más daño en cada golpe.',
    leccion: 'Golpe a tiempo', ld: 'Haces 6% más daño con tus golpes.', st: { atk: 6 },
    lineas: ['El Conde Morvane no duerme de día. Dicen que solo cierra los ojos.', 'Mi Reloj se detiene cuando estás cerca. Creo que te tiene respeto.'] },
];
const rivalB = id => RIVALES.find(r => r.id === id);
for (const r of RIVALES) Object.assign(r, { secret: 1, rival: 1, kind: 'rival', r: 7, aff: { f: 1, h: 1, r: 1, v: 1, l: 1 }, drops: ['pocion', 'elixir', 'pocion'] });
const rivalVencido = id => !!(S && S.bosses && S.bosses[id]);
// lecciones: se suman como si fueran equipo
{ const _gs = gearStat; gearStat = function (k) { let v = _gs(k); if (S && S.bosses) for (const r of RIVALES) if (S.bosses[r.id] && r.st[k]) v += r.st[k]; return v; }; }

// ---------- aparecer en el camino ----------
const quitarRivalCamino = () => { npcs = npcs.filter(n => !n.rvCamino); };
function rivalTick() {
  if (!S || !started || DUN || boss || P.dead || (CO.on && CO.role === 'guest')) { if (DUN) quitarRivalCamino(); return; }
  const r = RIVALES.find(x => x.z === curZone && !rivalVencido(x.id) && S.lvl >= x.lv - 1);
  const n0 = npcs.find(n => n.rvCamino);
  if (n0 && (!r || n0.rv !== r.id)) quitarRivalCamino();
  if (!r || npcs.some(n => n.rvCamino) || townHere() >= 0) return;
  for (let k = 0; k < 8; k++) { // un lugar libre a unos pasos de Rocco
    const a = rnd() * TAU, x = P.x + Math.cos(a) * 64, y = P.y + Math.sin(a) * 44;
    if (!boxFree(x, y, 6)) continue;
    npcs.push({ id: 'camino_' + r.id, rv: r.id, rvCamino: 1, n: r.n, x, y, dir: 0, pal: Object.assign({}, r.pal), npc: true, hx: x, hy: y, t: 0, fr: 0 });
    if (!S.rvVisto) S.rvVisto = {}; if (!S.rvVisto[r.id]) { S.rvVisto[r.id] = 1; banner(r.n, 'Usuario de espíritu'); toast(r.n + ' te espera cerca. Háblale para aceptar el duelo', 'evo'); sfx('charged'); }
    return;
  }
}
function retar(n) {
  const r = rivalB(n.rv); if (!r) return;
  dialog([{ n: r.n, t: r.reto, o: [['¡Acepto el duelo!', () => duelo(r, n)], ['Ahora no', () => dialog([{ n: r.n, t: 'Cuando quieras. Me quedo por aquí.' }])]] }]);
}
function duelo(r, n) {
  if (boss || rivalVencido(r.id)) return; const x = n.x, y = n.y; quitarRivalCamino();
  boss = mkBoss(r, x, y + 30); boss.home = [x, y + 30]; boss.y = y; enemies = enemies.filter(e => dist(e.x, e.y, x, y) > 6 * 16);
  $('bossbar').classList.remove('hidden'); $('bossN').textContent = r.n + ' · Nv ' + r.lv; banner(r.n + ' y ' + r.esp, 'Duelo de espíritus'); setMusic('duelo'); sfx('boom'); shake = .3; FLASH = .4;
  bossIntro(r, x, y);
}
{ const _sw = secretWin; secretWin = function (b) {
  if (!b.rival) { _sw(b); return; }
  setMusic(ZONES[ZK[Math.max(0, curZone)]] ? ZONES[ZK[Math.max(0, curZone)]].mus : 'campo');
  setTimeout(() => { S.gold += b.lv * 30; scene([{ n: b.n, t: b.gana }, { n: 'Nuevo aliado', t: b.n + ' se muda a ' + TOWNS[b.town].n + '. Lección aprendida: ' + b.leccion + '. ' + b.ld + ' También ganaste ' + b.lv * 30 + ' de oro.' }]); aliadosAlDia(); saveGame(); }, 900);
}; }
// ---------- aliados en los pueblos ----------
function aliadosAlDia() {
  if (!S || !S.bosses) return;
  for (const r of RIVALES) { if (!S.bosses[r.id] || npcs.some(n => n.id === 'aliado_' + r.id)) continue;
    const t = TOWNS[r.town], p = freeSpot(t, [[-2, 5], [6, -2], [-6, 1], [3, 6], [-3, -5]]);
    npcs.push({ id: 'aliado_' + r.id, rv: r.id, n: r.n, x: p[0], y: p[1], dir: 0, pal: Object.assign({}, r.pal), npc: true, hx: p[0], hy: p[1], t: rnd() * 3, fr: 0, wander: 1 }); }
}
function hablarAliado(n) { const r = rivalB(n.rv); dialog([{ n: r.n, t: pick(r.lineas) + ' (Lección: ' + r.leccion + '. ' + r.ld + ')' }]); }
{ const _talk = talk; talk = function (n) {
  if (n.rv) { TALKN = null; if (n.rvCamino) retar(n); else hablarAliado(n); return; }
  _talk(n); }; }
{ const _um = updMinion; updMinion = function (dt) { _um(dt); if (!S) return; if ((P._rvt = (P._rvt || 0) - dt) <= 0) { P._rvt = .7; rivalTick(); if (!DUN) aliadosAlDia(); } }; }
{ const _ex = exitDungeon; exitDungeon = function () { quitarRivalCamino(); _ex(); }; }

// ---------- dibujo: el rival con su abrigo y su espíritu detrás ----------
function drawRival(e, x, y, face, atk, hurt, fr) {
  const r = rivalB(e.rv || (e.b && e.b.id)); if (!r) return;
  const f0 = ctx.filter, ga = ctx.globalAlpha; ctx.globalAlpha = ga * (e.npc ? .55 : .85);
  if (!PERF.eco) ctx.filter = 'hue-rotate(' + r.hueE + 'deg)';
  try { drawMinion(r.ef, x - face * 10, y - 3, face, T + x * .01, atk, 7 + Math.sin(T * 2) * 1.5, fr, 0, 0); } finally { ctx.filter = f0 || 'none'; ctx.globalAlpha = ga; }
  heroJ(x, y, face > 0 ? 2 : 1, fr, r.pal, hurt, 0);
}
{ const _de = drawEnt; drawEnt = function (e) {
  if (e.npc && e.rv) { pell(e.x, e.y, 4, 1, 'rgba(0,0,0,.28)'); const face = P.x >= e.x ? 1 : -1; drawRival(e, Math.round(e.x), Math.round(e.y), face, 0, false, (e.vx || e.vy) ? (T * 8 | 0) % 4 : 0);
    if (e.rvCamino) { const b = Math.round(Math.sin(T * 6)), x = Math.round(e.x), y = Math.round(e.y) - 36 + b; R(x - 3, y - 1, 7, 10, '#1a1410'); R(x - 2, y, 5, 8, '#ff5a3a'); R(x, y + 1, 1, 4, '#ffffff'); R(x, y + 6, 1, 1, '#ffffff'); }
    return; }
  _de(e); }; }
{ const _db = drawBoss; drawBoss = function (e) {
  if (!e.b.rival) { _db(e); return; }
  const x = Math.round(e.x), y = Math.round(e.y - (e.z || 0)), face = e.face || (P.x >= e.x ? 1 : -1), atk = e.st && e.st !== 'idle' ? 1 : 0;
  drawRival(e, x, y, face, atk, e.hurt > 0, e.st === 'charge' || e.st === 'dash' ? (T * 10 | 0) % 4 : (T * 4 | 0) % 4);
}; }
XSAN.push(s => { const v = s.rvVisto && typeof s.rvVisto === 'object' ? s.rvVisto : {}; s.rvVisto = {}; for (const r of RIVALES) if (v[r.id]) s.rvVisto[r.id] = 1; });
// en Menú, Rumores: quiénes faltan
{ const _ru = rumors; rumors = function () { return _ru() + `<h3>Rivales con espíritu · ${RIVALES.filter(r => rivalVencido(r.id)).length} de ${RIVALES.length} aliados</h3><p class="mut">${RIVALES.map(r => rivalVencido(r.id) ? esc(r.n) + ' (aliado, ' + esc(r.leccion) + ': ' + esc(r.ld) + ')' : 'Alguien con un espíritu ronda ' + esc(ZONES[ZK[r.z]].n) + ' (desde Nv ' + (r.lv - 1) + ').').join('<br>')}</p>`; }; }
