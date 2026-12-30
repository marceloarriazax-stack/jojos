// ================= esferas de la Órbita: el tornero vende tres y se pueden fusionar =================
// Además de la Bola de Hierro de Valka hay tres esferas con poder propio. Cada esfera es un estilo Órbita
// con su propio árbol, nivel y atributos. Fusionar dos esferas deja una sola: la que mejoras se queda con el
// 100% de lo más alto y suma el 50% de lo más bajo de la otra (nivel y cada elemento), sin pasar los topes de su forma.
// El nivel máximo de los estilos en su forma final y de los espíritus sube a 400.
const ESFERAS = {
  brasa: { n: 'Esfera Brasa', d: 'Nace con fuego 25. Pega 15% más fuerte, pero vuela un poco más lenta.', el: { f: 25 }, precio: 900, col: '#ff7a3a' },
  escarcha: { n: 'Esfera Escarcha', d: 'Nace con hielo 25. Es más grande y gira más tiempo cuando la cargas.', el: { h: 25 }, precio: 1200, col: '#8fd8ff' },
  tormenta: { n: 'Esfera Tormenta', d: 'Nace con rayo 15 y viento 15. Vuela 25% más rápido y se lanza más seguido.', el: { r: 15, v: 15 }, precio: 1600, col: '#ffe14a' },
};
const FUS_ALTO = 1, FUS_BAJO = .5, MSTMAX = 200;
TMAXL[3] = 400; TMAXL[4] = 400;
const esfNombre = w => w && ESFERAS[w.bola] ? ESFERAS[w.bola].n : 'Bola de Hierro';
const esOrbita = w => !!(w && WEAP[w.id] && WEAP[w.id].type === 'orbita');

// ---------- el poder de cada esfera al lanzarla ----------
{ const _lo = lanzarOrbita; lanzarOrbita = function (w, chg) {
  _lo(w, chg); const B = BALL; if (!B || !w) return;
  if (w.bola === 'brasa') { B.m *= 1.15; B.ida *= 1.1; }
  else if (w.bola === 'escarcha') { B.r += 2; B.giro *= 1.3; }
  else if (w.bola === 'tormenta') { B.ida *= .75; B.vm *= 1.25; P.cd *= .85; }
}; }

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
  dialog([{ n: TORNERO.n, t: 'Ahí la tienes. Empieza en la primera forma, así que hazla crecer o fúndela con otra en Menú, Estilos. Al fusionar, la que mejoras se queda con lo mejor de las dos y la mitad de lo que tenía la otra.' }]);
}
{ const _talk = talk; talk = function (n) {
  if (n.role !== 'esferas') { _talk(n); return; }
  TALKN = null;
  const ops = Object.entries(ESFERAS).map(([k, e]) => [e.n.replace('Esfera ', '') + ' · ' + e.precio + ' oro', () => comprarEsfera(k)]);
  dialog([{ n: n.n, t: 'Tornear acero es como respirar: si lo haces bien, gira solo. Vendo tres esferas con alma propia: ' + Object.values(ESFERAS).map(e => e.n + ' (' + e.d.charAt(0).toLowerCase() + e.d.slice(1, -1) + ')').join('; ') + '. ¿Cuál te llevas?', o: ops.concat([['Nada por ahora', () => { }]]) }]);
}; }
{ const _fx = drawMaestrosFx; drawMaestrosFx = function () {
  _fx(); for (const n of npcs) if (n.id === TORNERO.id) { let k = 0; for (const e of Object.values(ESFERAS)) { const a = T * 2 + k * TAU / 3; drawBola(n.x + Math.cos(a) * 9, n.y - 12 + Math.sin(a) * 3, 2, T * 6, e.col, false); k++; } }
}; }

// ---------- el nombre de cada esfera en su tarjeta ----------
{ const _wc = wCard; wCard = function (w, i) { const o = ESTN.orbita; if (esOrbita(w)) ESTN.orbita = esfNombre(w); try { return _wc(w, i); } finally { ESTN.orbita = o; } }; }
{ const _cs = cambiarEstilo; cambiarEstilo = function () { _cs(); const w = W(); if (esOrbita(w) && S.weapons.filter(esOrbita).length > 1) toast(esfNombre(w) + ' · ' + node(w).name); }; }

// ---------- fusión ----------
let FUSP = -1;
function fusionPrevia(a, b) {
  const tier = node(a).tier, top = TMAXL[tier], cap = TCAP[tier], mez = (x, y) => Math.round(Math.max(x, y) * FUS_ALTO + Math.min(x, y) * FUS_BAJO);
  const r = { lvl: Math.min(top, mez(a.lvl, b.lvl)), s: {} };
  for (const k of ELS) r.s[k] = Math.min(cap, mez(a.s[k] || 0, b.s[k] || 0));
  r.pm = a.pm + Math.max(0, r.lvl - a.lvl); return r;
}
function fusionarEsferas(ia, ib) {
  const a = S.weapons[ia], b = S.weapons[ib]; if (!esOrbita(a) || !esOrbita(b) || ia === ib) return;
  const r = fusionPrevia(a, b), eqW = S.weapons[S.eq];
  a.lvl = r.lvl; a.xp = 0; a.pm = r.pm; Object.assign(a.s, r.s); if (a.mt === undefined) a.mt = 0;
  S.weapons.splice(ib, 1);
  S.eq = eqW === b ? S.weapons.indexOf(a) : S.weapons.indexOf(eqW); if (S.eq < 0) S.eq = 0;
  menuW = S.weapons.indexOf(a); FUSP = -1; saveGame(); sfx('evo'); FLASH = .3;
  toast(esfNombre(a) + ' absorbió a ' + esfNombre(b) + ': Nv ' + a.lvl, 'evo');
}
XACTS.fus = v => { FUSP = clamp(+v | 0, 0, S.weapons.length - 1); };
XACTS.fusok = v => { const ib = +v | 0; if (FUSP === ib) fusionarEsferas(menuW, ib); FUSP = -1; };
XACTS.fusno = () => { FUSP = -1; };
{ const _ta = tabArmas; tabArmas = function () {
  let h = _ta(); const a = S.weapons[menuW]; if (!esOrbita(a)) return h;
  const otras = S.weapons.map((w, i) => [w, i]).filter(([w, i]) => i !== menuW && esOrbita(w));
  const ELN = { f: 'fuego', h: 'hielo', r: 'rayo', v: 'viento', l: 'luz' };
  let f = `<h3>Fusionar esferas en ${esc(esfNombre(a))}</h3><p class="mut">La esfera que mejoras se queda con su forma y su poder. Por cada elemento y por el nivel, se queda con el valor más alto de las dos y suma la mitad del más bajo, hasta los topes de su forma (nivel ${TMAXL[node(a).tier]}, elementos ${TCAP[node(a).tier]}). La otra esfera desaparece. Cada nivel ganado da 1 punto de mejora.</p>`;
  if (!otras.length) f += `<p class="mut">Necesitas otra esfera. ${esc(TORNERO.n)}, en Wexmoor, vende tres.</p>`;
  else f += '<div class="grid">' + otras.map(([b, i]) => {
    if (FUSP === i) { const r = fusionPrevia(a, b), el = ELS.filter(k => r.s[k]).map(k => `${ELN[k]} ${r.s[k]}`).join(', ') || 'sin elementos';
      return `<div class="card sel"><div class="wname">${esc(esfNombre(a))} + ${esc(esfNombre(b))}</div><div class="mut">Resultado: ${esc(node(a).name)} Nv ${r.lvl} (${r.pm} PM) · ${el}. ${esc(esfNombre(b))} desaparece.</div><div class="btns"><button class="btn" data-a="fusok:${i}">Fusionar</button><button class="btn sec" data-a="fusno:0">Cancelar</button></div></div>`; }
    const el = ELS.filter(k => b.s[k]).map(k => `${ELN[k]} ${b.s[k]}`).join(', ') || 'sin elementos';
    return `<div class="card"><div class="wname"><img class="wico" src="${wURL(b.id)}" alt="">${esc(esfNombre(b))}</div><div class="mut">${esc(node(b).name)} Nv ${b.lvl} · ${el}${i === S.eq ? ' · en uso' : ''}</div><div class="btns"><button class="btn sec" data-a="fus:${i}">Fusionar en esta</button></div></div>`;
  }).join('') + '</div>';
  return h + f;
}; }
// las partidas guardadas pueden traer varias esferas; los espíritus no pasan del tope por atributo
XSAN.push(s => { for (const w of s.weapons || []) if (w.bola !== undefined && !ESFERAS[w.bola]) delete w.bola;
  for (const m of s.minions || []) if (m && m.st) for (const k in m.st) m.st[k] = Math.min(MSTMAX, m.st[k] | 0); });
