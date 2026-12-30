// ================= esferas de la Órbita: el tornero vende tres y se pueden fusionar =================
// Además de la Bola de Hierro de Valka hay tres esferas con poder propio. Cada esfera es un estilo Órbita
// con su propio árbol, nivel y atributos. Fusionar dos esferas deja una sola: la que mejoras se queda con el
// 100% de lo más alto y suma el 50% de lo más bajo de la otra (nivel y cada elemento), sin pasar los topes de su forma.
// El nivel máximo de los estilos en su forma final y de los espíritus sube a 400.
const ESFERAS = {
  brasa: { n: 'Esfera Brasa', d: 'Nace con fuego 25. Pega 15% más fuerte, pero vuela un poco más lenta.', el: { f: 25 }, precio: 900, col: '#ff7a3b' },
  escarcha: { n: 'Esfera Escarcha', d: 'Nace con hielo 25. Es más grande y gira más tiempo cuando la cargas.', el: { h: 25 }, precio: 1200, col: '#8fd8fe' },
  tormenta: { n: 'Esfera Tormenta', d: 'Nace con rayo 15 y viento 15. Vuela 25% más rápido y se lanza más seguido.', el: { r: 15, v: 15 }, precio: 1600, col: '#ffe14b' },
  // esferas que solo salen de una fusión
  fragua: { n: 'Esfera Fragua', d: 'Hierro con brasas por dentro. Pega 25% más fuerte y explota en llamas al final de su vuelo.', col: '#ff5a1d', gen: 1 },
  glaciar: { n: 'Esfera Glaciar', d: 'Un corazón de hierro en hielo eterno. Es más grande, gira mucho más y congela un instante a los que toca.', col: '#bfeffe', gen: 1 },
  iman: { n: 'Esfera Imán', d: 'Hierro cargado de tormenta. Arrastra a los enemigos hacia su camino mientras vuela y gira.', col: '#6a8afe', gen: 1 },
  vapor: { n: 'Esfera Vapor', d: 'Fuego y hielo chocando por dentro. Cada golpe suelta un chorro de vapor que vuelve a pegar.', col: '#f0f0fe', gen: 1 },
  fulgor: { n: 'Esfera Fulgor', d: 'Un sol pequeño que chispea. Cada golpe salta como rayo a dos enemigos cercanos.', col: '#fff0a1', gen: 1 },
  ventisca: { n: 'Esfera Ventisca', d: 'Viento helado que no se detiene. Rebota a otro enemigo y deja lentos a los que toca.', col: '#5fe0d1', gen: 1 },
  corona: { n: 'Esfera Corona Solar', d: 'La fusión de dos fusiones: un eclipse de oro. Arrastra, explota y salta como rayo.', col: '#f0c041', gen: 2 },
};
const RECETAS_ESF = { 'brasa+hierro': 'fragua', 'escarcha+hierro': 'glaciar', 'hierro+tormenta': 'iman', 'brasa+escarcha': 'vapor', 'brasa+tormenta': 'fulgor', 'escarcha+tormenta': 'ventisca' };
const tipoEsf = w => w && ESFERAS[w.bola] ? w.bola : 'hierro';
const genEsf = t => (ESFERAS[t] && ESFERAS[t].gen) || 0;
function tipoFusion(a, b) { // qué esfera sale de juntar estas dos
  const x = tipoEsf(a), y = tipoEsf(b); if (x === y) return x;
  const gx = genEsf(x), gy = genEsf(y);
  if (gx === 2 || gy === 2) return 'corona';
  if (gx === 1 && gy === 1) return 'corona';
  if (gx === 1) return x; if (gy === 1) return y;
  return RECETAS_ESF[[x, y].sort().join('+')] || x;
}
const ESF_COL = {}; for (const k in ESFERAS) ESF_COL[ESFERAS[k].col] = k;
const FUS_ALTO = 1, FUS_BAJO = .5, MSTMAX = 200;
TMAXL[3] = 400; TMAXL[4] = 400;
const esfNombre = w => w && ESFERAS[w.bola] ? ESFERAS[w.bola].n : 'Bola de Hierro';
const esfNombreT = t => ESFERAS[t] ? ESFERAS[t].n : 'Bola de Hierro';
const esOrbita = w => !!(w && WEAP[w.id] && WEAP[w.id].type === 'orbita');

// ---------- el poder de cada esfera al lanzarla ----------
{ const _lo = lanzarOrbita; lanzarOrbita = function (w, chg) {
  _lo(w, chg); const B = BALL; if (!B || !w) return; const t = tipoEsf(w); if (t === 'hierro') return;
  B.tipo = t; B.col = ESFERAS[t].col;
  if (t === 'brasa') { B.m *= 1.15; B.ida *= 1.1; }
  else if (t === 'escarcha') { B.r += 2; B.giro *= 1.3; }
  else if (t === 'tormenta') { B.ida *= .75; B.vm *= 1.25; P.cd *= .85; }
  else if (t === 'fragua') { B.m *= 1.25; B.explota = 1; }
  else if (t === 'glaciar') { B.r += 3; B.giro *= 1.4; B.hiela = .9; }
  else if (t === 'iman') { B.iman = 1; }
  else if (t === 'vapor') { B.m *= 1.1; B.vapor = .45; }
  else if (t === 'fulgor') { B.ida *= .85; B.rayos = 2; }
  else if (t === 'ventisca') { B.ida *= .8; P.cd *= .85; B.rebotes = (B.rebotes || 0) + 1; B.hiela = .4; }
  else if (t === 'corona') { B.m *= 1.3; B.r += 2; B.explota = 1; B.rayos = 2; B.iman = 1; }
}; }
// efectos al golpear: congelar, vapor y rayos en cadena
const RAYOS_E = [];
function rayoCadena(e0, B, mult) {
  const all = (boss ? enemies.concat([boss]) : enemies).filter(e => e !== e0 && e.hp > 0 && !e.dead && dist(e.x, e.y, e0.x, e0.y) < 75).sort((a, b) => dist(a.x, a.y, e0.x, e0.y) - dist(b.x, b.y, e0.x, e0.y)).slice(0, B.rayos);
  let x = e0.x, y = e0.y - e0.r; for (const e of all) { const ey = e.y - e.r; hitEnemy(e, B.w, Math.atan2(ey - y, e.x - x), B.m * mult * .5, false, false, .6, 0); RAYOS_E.push({ x1: x, y1: y, x2: e.x, y2: ey, t: .18 }); x = e.x; y = ey; }
  if (all.length) sfx('magic');
}
{ const _bg = bolaGolpe; bolaGolpe = function (e, mult, gdBig) {
  _bg(e, mult, gdBig); const B = BALL; if (!B || !B.tipo) return;
  if (B.hiela && e.hp > 0 && !e.dead) e.frz = Math.max(e.frz || 0, e.boss ? B.hiela * .3 : B.hiela);
  if (B.vapor && e.hp > 0 && !e.dead) { hitEnemy(e, B.w, B.a, B.m * mult * B.vapor, false, false, .5, 0); if (!PERF.eco) for (let i = 0; i < 6; i++) parts.push({ x: e.x + (rnd() - .5) * 8, y: e.y - e.r, vx: (rnd() - .5) * 30, vy: -30 - rnd() * 30, life: .5, max: .5, col: '#f4f8ff', sz: 2, g: 0 }); }
  if (B.rayos) rayoCadena(e, B, mult);
}; }
function explotaEsf(B) {
  const all = boss ? enemies.concat([boss]) : enemies, rad = 30;
  for (const e of all) { if (e.hp <= 0 || e.dead) continue; const ey = e.y - e.r * .8 - (e.z || 0); if (dist(B.x, B.y, e.x, ey) < rad + e.r) hitEnemy(e, B.w, Math.atan2(ey - B.y, e.x - B.x), B.m * .7, false, false, 1.4, 1); }
  ringFx(B.x, B.y, '#ff7a1d', rad, .3); ringFx(B.x, B.y, '#ffe14a', rad * .6, .25); burst(B.x, B.y, '#ff9a3a', 16, 90); sfx('boom'); shake = Math.max(shake, .18);
}
{ const _ub = updBall; updBall = function (dt) {
  const B = BALL, ph = B && B.ph; _ub(dt); if (!B) return;
  if (B.iman && (B.ph === 'ida' || B.ph === 'giro') && BALL === B) orbArrastra(B, dt);
  if (B.explota && ph === 'ida' && B.ph !== 'ida') explotaEsf(B);
}; }
// el dibujo de cada esfera
function dibujaEsfera(t, x, y, r, rot) {
  const C = { brasa: ['#8a2a1a', '#d84a2a', '#ffb04a'], escarcha: ['#3a7aa0', '#bfe8ff', '#ffffff'], tormenta: ['#8a6a1a', '#ffd84a', '#ffffff'], fragua: ['#1e1a1e', '#3e363c', '#ff7a1d'],
    glaciar: ['#5aa8d8', '#e8f8ff', '#ffffff'], iman: ['#3a4250', '#7a8494', '#8aa8ff'], vapor: ['#d84a2a', '#4a9ad8', '#ffffff'], fulgor: ['#c88a10', '#ffe880', '#ffffff'],
    ventisca: ['#1f8a7a', '#9ff0e0', '#ffffff'], corona: ['#f0c040', '#0a060e', '#ffe27a'] }[t];
  if (!C) return;
  if (t === 'corona' || t === 'fulgor') { ctx.globalAlpha = .3 + Math.sin(T * 8) * .1; pell(x, y, r + 3, r + 3, C[0]); ctx.globalAlpha = 1; for (let i = 0; i < (t === 'corona' ? 8 : 4); i++) { const a = rot * .3 + i * TAU / (t === 'corona' ? 8 : 4), L = r + 2 + ((T * 12 + i) % 3 | 0); R(x + Math.cos(a) * L, y + Math.sin(a) * L, 1, 1, C[2]); } }
  if (t === 'glaciar') for (let i = 0; i < 4; i++) { const a = rot * .5 + i * Math.PI / 2; R(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1), 1, 1, '#ffffff'); }
  if (t === 'iman') { ctx.globalAlpha = .8; for (let i = 0; i < 10; i++) { const a = rot + i * TAU / 10; R(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3) * .5, 1, 1, i % 3 ? '#6a8aff' : '#ffffff'); } ctx.globalAlpha = 1; }
  pell(x, y, r, r, C[0]);
  if (t === 'vapor') { for (let yy = -r + 1; yy <= r - 1; yy++) { const w = Math.round(Math.sqrt(Math.max(0, (r - 1) * (r - 1) - yy * yy))); R(x, y + yy, w, 1, C[1]); } R(x, y - r + 1, 1, r * 2 - 1, '#ffffff'); }
  else if (t === 'corona') { pell(x, y, r - 1, r - 1, C[1]); }
  else pell(x, y, r - 1, r - 1, C[1]);
  if (t === 'fragua') for (let i = 0; i < 3; i++) { const a = rot + i * 2.1; R(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), 1, 1, C[2]); R(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3), 1, 1, '#ffd27a'); }
  else if (t === 'tormenta' || t === 'fulgor') { const a = rot; R(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), 1, 1, C[2]); R(x, y, 1, 1, C[2]); }
  else if (t === 'ventisca') for (let i = 0; i < 2; i++) { const a = rot + i * Math.PI; R(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), 2, 1, '#ffffff'); }
  else if (t === 'brasa' && (T * 6 | 0) % 2) R(x + 1, y + 1, 1, 1, C[2]);
  if (t !== 'corona') { R(x - Math.ceil(r / 2), y - Math.ceil(r / 2), 2, 1, '#ffffff'); R(x - Math.ceil(r / 2), y - Math.ceil(r / 2) + 1, 1, 1, '#ffffff'); }
  else R(x - 1, y - r, 2, 1, '#ffffff');
}
{ const _dbo = drawBola; drawBola = function (x, y, r, rot, col, big) { const t = ESF_COL[col]; if (!t) { _dbo(x, y, r, rot, col, big); return; } dibujaEsfera(t, Math.round(x), Math.round(y), r + (big ? 1 : 0), rot); }; }
{ const _de = drawEstilos; drawEstilos = function () { _de(); for (const z of RAYOS_E) { z.t -= 1 / 60; const n = 5; let px = z.x1, py = z.y1; for (let i = 1; i <= n; i++) { const k = i / n, qx = z.x1 + (z.x2 - z.x1) * k + (i < n ? (rnd() - .5) * 6 : 0), qy = z.y1 + (z.y2 - z.y1) * k + (i < n ? (rnd() - .5) * 6 : 0); const L = Math.hypot(qx - px, qy - py); for (let j = 0; j < L; j += 1) R(px + (qx - px) * j / L, py + (qy - py) * j / L, 1, 1, j % 3 ? '#fff6a0' : '#ffffff'); px = qx; py = qy; } } for (let i = RAYOS_E.length - 1; i >= 0; i--) if (RAYOS_E[i].t <= 0) RAYOS_E.splice(i, 1); }; }
const ICOESF = {};
function iconoEsfera(t) { if (ICOESF[t] !== undefined) return ICOESF[t]; const c = mk(20, 20), old = ctx; ctx = c.getContext('2d'); try { dibujaEsfera(t, 10, 10, 6, .6); ICOESF[t] = c.toDataURL ? c.toDataURL() : ''; } catch (e) { ICOESF[t] = ''; } finally { ctx = old; } return ICOESF[t]; }

// ---------- el tornero de esferas, en Wexmoor ----------
const TORNERO = { id: 'bram', town: 0, n: 'Bram el tornero de esferas', pal: { skin: '#e0b090', hair: '#8a5a3a', shirt: '#5a5a6a', acc: '#c8d0d8', belt: '#3a2a1a', pants: '#3a3a44', boots: '#2a2a2a', apron: '#6a4a2a', beard: '#8a5a3a', glasses: 1 } };
function ponerTornero() {
  if (npcs.some(n => n.id === TORNERO.id)) return;
  const t = TOWNS[TORNERO.town], p = freeSpot(t, [[-7, 5], [-8, 4], [-6, 6], [-8, 6], [7, 4]]);
  npcs.push({ id: TORNERO.id, role: 'esferas', town: TORNERO.town, n: TORNERO.n, x: p[0], y: p[1], dir: 0, pal: Object.assign({}, TORNERO.pal), npc: true, hx: p[0], hy: p[1], t: 0, fr: 0 });
}
{ const _at = addTownsfolk; addTownsfolk = function () { _at(); ponerTornero(); }; }
{ const _um = updMinion; updMinion = function (dt) { _um(dt); if (S && started && !npcs.some(n => n.id === TORNERO.id) && npcs.some(n => n.id === 'tadeo')) ponerTornero(); }; }
function comprarEsfera(k) {
  const e = ESFERAS[k]; if (!e) return;
  if (!hasSty('orbita')) { dialog([{ n: TORNERO.n, t: 'Primero aprende a lanzar con Valka. Una esfera en manos de quien no sabe girarla es solo una piedra cara.' }]); return; }
  if (S.gold < e.precio) { dialog([{ n: TORNERO.n, t: 'La ' + e.n + ' cuesta ' + e.precio + ' de oro y tienes ' + S.gold + '. Vuelve cuando tengas más.' }]); return; }
  S.gold -= e.precio; const w = newWeapon('orbita0'); w.bola = k; w.mt = 0; for (const el in e.el) w.s[el] = e.el[el];
  S.weapons.push(w); S.seen.orbita0 = 1; saveGame(); sfx('chest');
  for (let i = 0; i < 3; i++) burst(P.x, P.y - 9, e.col, 18);
  banner(e.n, 'Nueva esfera: cámbiala con el botón Estilo');
  dialog([{ n: TORNERO.n, t: 'Ahí la tienes. Empieza en la primera forma, así que hazla crecer o fúndela con otra en Menú, Estilos. Si fusionas dos esferas distintas nace una esfera nueva, con su propio aspecto y poder.' }]);
}
{ const _talk = talk; talk = function (n) {
  if (n.role !== 'esferas') { _talk(n); return; }
  TALKN = null;
  const VENTA = Object.entries(ESFERAS).filter(([, e]) => e.precio); const ops = VENTA.map(([k, e]) => [e.n.replace('Esfera ', '') + ' · ' + e.precio + ' oro', () => comprarEsfera(k)]);
  dialog([{ n: n.n, t: 'Tornear acero es como respirar: si lo haces bien, gira solo. Vendo tres esferas con alma propia: ' + VENTA.map(([, e]) => e).map(e => e.n + ' (' + e.d.charAt(0).toLowerCase() + e.d.slice(1, -1) + ')').join('; ') + '. Y si fusionas dos distintas, nace una esfera nueva. ¿Cuál te llevas?', o: ops.concat([['Nada por ahora', () => { }]]) }]);
}; }
{ const _fx = drawMaestrosFx; drawMaestrosFx = function () {
  _fx(); for (const n of npcs) if (n.id === TORNERO.id) { let k = 0; for (const e of Object.values(ESFERAS).filter(e => e.precio)) { const a = T * 2 + k * TAU / 3; drawBola(n.x + Math.cos(a) * 9, n.y - 12 + Math.sin(a) * 3, 2, T * 6, e.col, false); k++; } }
}; }

// ---------- el nombre de cada esfera en su tarjeta ----------
{ const _wc = wCard; wCard = function (w, i) { const o = ESTN.orbita; if (esOrbita(w)) ESTN.orbita = esfNombre(w); let h; try { h = _wc(w, i); } finally { ESTN.orbita = o; }
  if (esOrbita(w) && tipoEsf(w) !== 'hierro') { const ic = iconoEsfera(tipoEsf(w)); if (ic) h = h.replace('src="' + wURL(w.id) + '"', 'src="' + ic + '"'); h = h.replace(/<\/div>(\s*<div class="stat">)/, '<br>' + esc(ESFERAS[tipoEsf(w)].d) + '</div>$1'); }
  return h; }; }
{ const _cs = cambiarEstilo; cambiarEstilo = function () { _cs(); const w = W(); if (esOrbita(w) && S.weapons.filter(esOrbita).length > 1) toast(esfNombre(w) + ' · ' + node(w).name); }; }

// ---------- fusión ----------
let FUSP = -1;
function fusionPrevia(a, b) {
  const tier = node(a).tier, top = TMAXL[tier], cap = TCAP[tier], mez = (x, y) => Math.round(Math.max(x, y) * FUS_ALTO + Math.min(x, y) * FUS_BAJO);
  const r = { lvl: Math.min(top, mez(a.lvl, b.lvl)), s: {} };
  for (const k of ELS) r.s[k] = Math.min(cap, mez(a.s[k] || 0, b.s[k] || 0));
  r.pm = a.pm + Math.max(0, r.lvl - a.lvl); r.tipo = tipoFusion(a, b); return r;
}
function fusionarEsferas(ia, ib) {
  const a = S.weapons[ia], b = S.weapons[ib]; if (!esOrbita(a) || !esOrbita(b) || ia === ib) return;
  const r = fusionPrevia(a, b), eqW = S.weapons[S.eq];
  const antes = esfNombre(a), nomB = esfNombre(b); a.lvl = r.lvl; a.xp = 0; a.pm = r.pm; Object.assign(a.s, r.s); if (a.mt === undefined) a.mt = 0; if (r.tipo === 'hierro') delete a.bola; else a.bola = r.tipo;
  S.weapons.splice(ib, 1);
  S.eq = eqW === b ? S.weapons.indexOf(a) : S.weapons.indexOf(eqW); if (S.eq < 0) S.eq = 0;
  menuW = S.weapons.indexOf(a); FUSP = -1; saveGame(); sfx('evo'); FLASH = .3;
  const nueva = esfNombre(a) !== antes; if (nueva) { banner(esfNombre(a), '¡Nace de fusionar ' + antes + ' y ' + nomB + '!'); for (let i = 0; i < 3; i++) burst(P.x, P.y - 10, ESFERAS[a.bola].col, 20); }
  toast(esfNombre(a) + ' · Nv ' + a.lvl, 'evo');
}
XACTS.fus = v => { FUSP = clamp(+v | 0, 0, S.weapons.length - 1); };
XACTS.fusok = v => { const ib = +v | 0; if (FUSP === ib) fusionarEsferas(menuW, ib); FUSP = -1; };
XACTS.fusno = () => { FUSP = -1; };
{ const _ta = tabArmas; tabArmas = function () {
  let h = _ta(); const a = S.weapons[menuW]; if (!esOrbita(a)) return h;
  const otras = S.weapons.map((w, i) => [w, i]).filter(([w, i]) => i !== menuW && esOrbita(w));
  const ELN = { f: 'fuego', h: 'hielo', r: 'rayo', v: 'viento', l: 'luz' };
  let f = `<h3>Fusionar esferas en ${esc(esfNombre(a))}</h3><p class="mut">Si las dos esferas son distintas, nace una esfera nueva con su propio aspecto y poder. La fusión queda en la forma del árbol de la esfera que mejoras. Por cada elemento y por el nivel, se queda con el valor más alto de las dos y suma la mitad del más bajo, hasta los topes de su forma (nivel ${TMAXL[node(a).tier]}, elementos ${TCAP[node(a).tier]}). La otra esfera desaparece. Cada nivel ganado da 1 punto de mejora.</p>`;
  if (!otras.length) f += `<p class="mut">Necesitas otra esfera. ${esc(TORNERO.n)}, en Wexmoor, vende tres.</p>`;
  else f += '<div class="grid">' + otras.map(([b, i]) => {
    if (FUSP === i) { const r = fusionPrevia(a, b), el = ELS.filter(k => r.s[k]).map(k => `${ELN[k]} ${r.s[k]}`).join(', ') || 'sin elementos';
      const ic = r.tipo !== 'hierro' ? iconoEsfera(r.tipo) : ''; return `<div class="card sel"><div class="wname">${ic ? `<img class="wico" src="${ic}" alt="">` : ''}${esc(esfNombre(a))} + ${esc(esfNombre(b))} = ${esc(esfNombreT(r.tipo))}</div><div class="mut">${r.tipo !== 'hierro' ? esc(ESFERAS[r.tipo].d) + ' ' : ''}Queda en ${esc(node(a).name)} Nv ${r.lvl} (${r.pm} PM) · ${el}. ${esc(esfNombre(b))} desaparece.</div><div class="btns"><button class="btn" data-a="fusok:${i}">Fusionar</button><button class="btn sec" data-a="fusno:0">Cancelar</button></div></div>`; }
    const el = ELS.filter(k => b.s[k]).map(k => `${ELN[k]} ${b.s[k]}`).join(', ') || 'sin elementos';
    return `<div class="card"><div class="wname"><img class="wico" src="${wURL(b.id)}" alt="">${esc(esfNombre(b))}</div><div class="mut">${esc(node(b).name)} Nv ${b.lvl} · ${el}${i === S.eq ? ' · en uso' : ''}</div><div class="btns"><button class="btn sec" data-a="fus:${i}">Fusionar: ${esc(esfNombreT(tipoFusion(a, b)))}</button></div></div>`;
  }).join('') + '</div>';
  return h + f;
}; }
// las partidas guardadas pueden traer varias esferas; los espíritus no pasan del tope por atributo
XSAN.push(s => { for (const w of s.weapons || []) if (w.bola !== undefined && !ESFERAS[w.bola]) delete w.bola;
  for (const m of s.minions || []) if (m && m.st) for (const k in m.st) m.st[k] = Math.min(MSTMAX, m.st[k] | 0); });
