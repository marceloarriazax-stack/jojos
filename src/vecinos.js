// ================= vecinos rescatados y tablón de retos diarios =================
// En cada caverna hay un vecino atrapado, rodeado de zombis. Si lo liberas, se muda a un pueblo y abre un servicio.
// En los pueblos hay un tablón con tres retos nuevos cada día (según la fecha del teléfono).
const RESCATES = [
  { id: 'pina', z: 1, town: 0, n: 'Pina la pastelera', pal: { skin: '#f0c4a0', hair: '#c86a2a', shirt: '#f0a0b0', acc: '#ffffff', belt: '#8a4a3a', pants: '#7a4a4a', boots: '#4a2a22', apron: '#ffffff', bun: 1 },
    ayuda: '¡Ay, por fin alguien! Los zombis olieron mis pasteles y me arrastraron hasta acá abajo.',
    gracias: 'Gracias, muchacho. Me voy a Alba: abriré una pastelería junto a la plaza. Pasa cada día y te guardo algo para el camino.',
    svc: 'Cada día te regala 2 pociones.', lineas: ['Un pastel de crema cura más que cualquier poción. Bueno, casi.', 'Desde que me rescataste duermo con el horno prendido. Los zombis odian el olor a canela.'] },
  { id: 'lina', z: 2, town: 1, n: 'Lina la herbolaria', pal: { skin: '#c89070', hair: '#2a3a1a', shirt: '#5a8a4a', acc: '#e8f0a0', belt: '#3a2a1a', pants: '#3a4a2a', boots: '#2a2a1a', hood: '#3a6a2a', scarf: '#e8a0c0' },
    ayuda: 'Shhh... no hagas ruido. Vine a buscar raíces y me encerraron estos muertos.',
    gracias: 'Te debo la vida. Me quedaré en la Aldea Musgosa preparando tés. Ven cada día a buscar el tuyo.',
    svc: 'Cada día te regala 2 tés de jengibre y un elixir.', lineas: ['El jengibre despierta el aliento. Tadeo dice que exagero, pero funciona.', 'Las raíces del bosque ya no gritan de noche. Gracias a ti.'] },
  { id: 'fausto', z: 3, town: 2, n: 'Fausto el sastre', pal: { skin: '#e0b090', hair: '#d8d8e0', shirt: '#4a2a5a', acc: '#ffcf4a', belt: '#2a1a2a', pants: '#2a2a3a', boots: '#1a1a22', glasses: 1, beard: '#d8d8e0' },
    ayuda: '¡Cuidado con mi traje! Bueno, ya qué... sácame de esta jaula, por favor.',
    gracias: 'Un héroe con tanto estilo merece ropa a su altura. En el Puerto de Caelmor coseré para ti, y lo primero ya es tuyo.',
    svc: 'Te regala dos atuendos únicos y cada día te hace un descuento en el Vestuario.', lineas: ['Un cuello alto bien planchado asusta más a un zombi que una espada.', 'Probé coser con hilo de plata. Los zombis no se acercan a la tienda.'] },
  { id: 'oriana', z: 4, town: 3, n: 'Oriana la domadora', pal: { skin: '#9a6a4a', hair: '#ff6a3a', shirt: '#2a2a2a', acc: '#ff6a3a', belt: '#4a2a1a', pants: '#3a2a22', boots: '#2a1a12', bandana: '#ff6a3a' },
    ayuda: 'Mi espíritu se agotó peleando contra tantos. Ayúdame y te enseño a domar al tuyo.',
    gracias: 'Me quedo en Villa Hondura. Trae a tu espíritu cada día y lo entreno contigo.',
    svc: 'Cada día entrena a tu espíritu al frente: medio nivel de experiencia.', lineas: ['Un espíritu se hace fuerte peleando, pero también descansando bien.', 'Tu espíritu me mira raro. Creo que le caigo bien.'] },
  { id: 'teo', z: 5, town: 4, n: 'Teo el mercader de rarezas', pal: { skin: '#d8a880', hair: '#3a2a1a', shirt: '#6a3a1a', acc: '#9fe6ff', belt: '#2a1a12', pants: '#3a2a22', boots: '#2a1a12', scarf: '#9fe6ff', beard: '#3a2a1a' },
    ayuda: '¡Psst! Si me sacas de aquí te vendo lo que nadie más tiene. Palabra de mercader.',
    gracias: 'Trato hecho, muchacho. Me instalo en el Refugio Nivaria. Cada día traigo una rareza distinta.',
    svc: 'Cada día vende un material raro distinto por 250 de oro.', lineas: ['Esta perla la saqué de un lago congelado. O me la vendió un pingüino. No me acuerdo.', 'Las cumbres están tranquilas. Eso es bueno para los negocios.'] },
];
// dos atuendos que solo se consiguen rescatando a Fausto
Object.assign(ATUENDOS, {
  ambar: { n: 'Levita Ámbar Estelar', precio: 0, solo: 'fausto', d: 'Regalo de Fausto: ámbar con estrellas pequeñas e interior azul noche.', pal: { shirt: '#c8781a', inner: '#1a2a5a', acc: '#fff0a0', pants: '#2a1a12', boots: '#f4e8c8', bootsD: '#a89a7a', belt: '#2a1a12', pat: 'puntos', patC: '#fff0a0', pin1: '#fff0a0', pin2: '#7ab0ff' } },
  tormenta: { n: 'Gabardina Tormenta Gris', precio: 0, solo: 'fausto', d: 'Regalo de Fausto: gris acero con zigzag de rayo celeste.', pal: { shirt: '#5a6270', inner: '#7ae0ff', acc: '#e6edf3', pants: '#2a2e36', boots: '#e6edf3', bootsD: '#9aa0aa', belt: '#1a1e24', pat: 'zigzag', patC: '#7ae0ff', pin1: '#7ae0ff', pin2: '#ffffff' } },
});
const RAREZAS = ['perla', 'prisma', 'rubi', 'zafiro', 'esmeralda', 'topacio'];
const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const hashTxt = t => { let h = 2166136261; for (const ch of t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
XSAN.push(s => {
  const r = s.rescate && typeof s.rescate === 'object' ? s.rescate : {}; s.rescate = {}; for (const x of RESCATES) if (r[x.id]) s.rescate[x.id] = 1;
  const v = s.vecDia && typeof s.vecDia === 'object' ? s.vecDia : {}; s.vecDia = {}; for (const k in v) if (typeof v[k] === 'string') s.vecDia[k] = v[k];
  if (!s.retos || typeof s.retos !== 'object' || !Array.isArray(s.retos.l)) s.retos = null;
});
// piso donde está atrapado cada vecino: uno normal, sin reliquia ni guardián
function pisoRescate(z) { const nF = DFL[z - 1]; for (const fl of [3, 2, 5, 6, 7]) { const f = floorMode(z, fl); if (fl < nF && !f.relic && !f.elite && !f.last) return fl; } return 2; }
const quitarCautivos = () => { npcs = npcs.filter(n => n.role !== 'cautivo'); };
{ const _sf = startFloor; startFloor = function () {
  quitarCautivos(); _sf();
  if (!DUN || DUN.guest || !S || CO.on) return; const r = RESCATES.find(x => x.z === DUN.z); if (!r || S.rescate[r.id] || DUN.fl !== pisoRescate(r.z)) return;
  const base = enemies.filter(e => !e.elite && !e.key && !e.fly && boxFree(e.x, e.y, 6)); if (!base.length) return;
  const g = pick(base), zd = ZONES[ZK[DUN.z]];
  npcs.push({ id: 'cautivo_' + r.id, role: 'cautivo', resc: r.id, n: r.n, x: g.x, y: g.y, dir: 0, pal: Object.assign({}, r.pal), npc: true, hx: g.x, hy: g.y, t: 0, fr: 0 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, e = mkEnemy(pick(zd.en), g.lvl, g.x + Math.cos(a) * 26, g.y + Math.sin(a) * 20); if (boxFree(e.x, e.y, 5)) { e.dun = true; enemies.push(e); } }
  g.x += 30; if (!boxFree(g.x, g.y, 5)) g.x -= 60; // el zombi que estaba ahí se corre un poco
  toast('Se oyen gritos de ayuda en este piso', 'evo');
}; }
{ const _ex = exitDungeon; exitDungeon = function () { quitarCautivos(); _ex(); }; }
function rescatar(n) {
  const r = RESCATES.find(x => x.id === n.resc); if (!r) return;
  const cerca = enemies.filter(e => e.hp > 0 && !e.dead && dist(e.x, e.y, n.x, n.y) < 80).length;
  if (cerca) { dialog([{ n: r.n, t: r.ayuda + ' Quedan ' + cerca + ' zombi' + (cerca > 1 ? 's' : '') + ' cerca. Sácalos primero.' }]); return; }
  S.rescate[r.id] = 1; quitarCautivos(); sfx('evo'); burst(n.x, n.y - 10, '#ffe14a', 24);
  if (r.id === 'fausto') { S.lookOwn['at.ambar'] = 1; S.lookOwn['at.tormenta'] = 1; }
  dialog([{ n: r.n, t: r.gracias }, { n: 'Vecino rescatado', t: r.n + ' se muda a ' + TOWNS[r.town].n + '. ' + r.svc }]); saveGame();
}
// los rescatados aparecen en su pueblo
function vecinosAlDia() {
  if (!S || !S.rescate) return;
  for (const r of RESCATES) { if (!S.rescate[r.id] || npcs.some(n => n.id === r.id)) continue;
    const t = TOWNS[r.town], p = freeSpot(t, [[2, -4], [-4, -3], [5, 3], [-5, 4], [1, 7]]);
    npcs.push({ id: r.id, role: 'rescatado', town: r.town, n: r.n, x: p[0], y: p[1], dir: 0, pal: Object.assign({}, r.pal), npc: true, hx: p[0], hy: p[1], t: rnd() * 3, fr: 0, wander: 1 }); }
}
function servicio(n) {
  const r = RESCATES.find(x => x.id === n.id), ya = S.vecDia[r.id] === hoy(), nm = r.n;
  if (r.id === 'teo') {
    const it = RAREZAS[hashTxt(hoy()) % RAREZAS.length], nomb = ITEMS[it] ? ITEMS[it].n : it;
    if (ya) { dialog([{ n: nm, t: 'Hoy ya te vendí mi rareza. Mañana traigo otra. ' + pick(r.lineas) }]); return; }
    dialog([{ n: nm, t: 'Hoy tengo ' + nomb + '. Te lo dejo en 250 de oro. ¿Trato?', o: [['Comprar por 250', () => { if (S.gold < 250) { toast('Te falta oro'); return; } S.gold -= 250; addItem(it); S.vecDia[r.id] = hoy(); sfx('coin'); toast('Compraste ' + nomb); saveGame(); }], ['Ahora no', null]] }]); return;
  }
  if (r.id === 'fausto') { dialog([{ n: nm, t: (ya ? '' : 'Hoy todo el Vestuario tiene un 20% de descuento para ti. ') + pick(r.lineas) }]); if (!ya) S.vecDia[r.id] = hoy(); return; }
  if (ya) { dialog([{ n: nm, t: pick(r.lineas) + ' Mañana tengo más para ti.' }]); return; }
  S.vecDia[r.id] = hoy(); let txt = '';
  if (r.id === 'pina') { addItem('pocion', 2); txt = 'Toma, dos pociones recién hechas. Saben a frutilla.'; }
  else if (r.id === 'lina') { addItem('polvo', 2); addItem('elixir', 1); txt = 'Dos tés de jengibre y un elixir. Respira hondo antes de tomarlos.'; }
  else if (r.id === 'oriana') { const m = curMin(); if (!m) { S.vecDia[r.id] = null; dialog([{ n: nm, t: 'Todavía no tienes un espíritu al frente. Vuelve con uno.' }]); return; } const xp = Math.round(mNeed(m.lvl) * .5); addMXP(xp, m); txt = 'Entrenamos juntos. ' + MF[m.f].n + ' gana ' + xp + ' de experiencia.'; }
  sfx('item'); dialog([{ n: nm, t: txt }]); saveGame();
}
// descuento de Fausto en el Vestuario (solo los días que hablaste con él)
const descFausto = () => S && S.rescate && S.rescate.fausto && S.vecDia && S.vecDia.fausto === hoy() ? .8 : 1;
{ const _pl = XACTS.look; XACTS.look = v => { const [t, id] = String(v).split('.'), it = LOOKS[t] && LOOKS[t][id]; if (!it) return;
  if (it.solo && !(S.lookOwn || {})[t + '.' + id]) { toast('Este atuendo te lo regala ' + (RESCATES.find(r => r.id === it.solo) || {}).n + ' cuando lo rescatas'); return; }
  const p0 = it.precio; it.precio = Math.round(p0 * descFausto()); try { _pl(v); } finally { it.precio = p0; } }; }
{ const _tm = tabModa; tabModa = function () { const k = descFausto(), viejos = {}; for (const t in LOOKS) for (const id in LOOKS[t]) { const it = LOOKS[t][id]; viejos[t + id] = it.precio; it.precio = Math.round(it.precio * k); }
  try { let h = _tm(); for (const id in ATUENDOS) if (ATUENDOS[id].solo && !S.lookOwn['at.' + id]) h = h.replace(new RegExp('<button class="btn" data-a="look:at\\.' + id + '"[^>]*>[^<]*</button>'), '<button class="btn sec" disabled>Regalo de ' + esc((RESCATES.find(r => r.id === ATUENDOS[id].solo) || {}).n || '') + '</button>'); return (k < 1 ? '<p class="mut"><b>Hoy Fausto te hace 20% de descuento.</b></p>' : '') + h; }
  finally { for (const t in LOOKS) for (const id in LOOKS[t]) LOOKS[t][id].precio = viejos[t + id]; } }; }
{ const _talk = talk; talk = function (n) {
  if (n.role === 'cautivo') { TALKN = null; rescatar(n); return; }
  if (n.role === 'rescatado') { TALKN = null; servicio(n); return; }
  _talk(n); }; }
// jaula sobre el vecino atrapado
{ const _qm = questMark; questMark = function (n) {
  if (n.role === 'cautivo') { const x = Math.round(n.x), y = Math.round(n.y); for (let i = -6; i <= 6; i += 3) R(x + i, y - 24, 1, 24, '#6a6a76'); R(x - 7, y - 25, 15, 2, '#8a8a96'); R(x - 7, y - 1, 15, 2, '#4a4a56');
    const b = Math.round(Math.sin(T * 5)); R(x - 2, y - 36 + b, 5, 9, '#1a1410'); R(x - 1, y - 35 + b, 3, 7, '#ff7a6a'); R(x, y - 34 + b, 1, 3, '#1a1410'); R(x, y - 30 + b, 1, 1, '#1a1410'); return; }
  if (n.role === 'rescatado' && S && S.vecDia && S.vecDia[n.id] !== hoy()) { const b = Math.round(Math.sin(T * 5)), x = Math.round(n.x), y = Math.round(n.y) - 30 + b; R(x - 2, y - 1, 5, 9, '#1a1410'); R(x - 1, y, 3, 7, '#7de38f'); R(x, y + 1, 1, 3, '#1a1410'); R(x, y + 5, 1, 1, '#1a1410'); return; }
  _qm(n); }; }

// ---------- tablón de retos diarios ----------
const TRETOS = [
  { k: 'kill', w: 3, f: (rng, z) => { const en = ZONES[ZK[z]].en.filter(e => EN[e]); const e = en[rng() * en.length | 0]; const n = 6 + (rng() * 6 | 0); return { k: 'kill', en: e, n, d: 'Vence a ' + n + ' ' + EN[e].n.toLowerCase() + (n > 1 ? ' (cualquier pueblo o caverna)' : '') }; } },
  { k: 'todos', w: 2, f: rng => { const n = 25 + (rng() * 4 | 0) * 5; return { k: 'todos', n, d: 'Vence a ' + n + ' zombis de cualquier tipo' }; } },
  { k: 'rafaga', w: 2, f: rng => { const n = 8 + (rng() * 3 | 0) * 2; return { k: 'rafaga', n, d: 'Usa la Ráfaga de tu espíritu ' + n + ' veces' }; } },
  { k: 'pose', w: 2, f: rng => { const n = 3 + (rng() * 3 | 0); return { k: 'pose', n, d: 'Haz ' + n + ' poses distintas' }; } },
  { k: 'cofre', w: 1, f: rng => { const n = 2 + (rng() * 2 | 0); return { k: 'cofre', n, d: 'Abre ' + n + ' cofres' }; } },
  { k: 'oro', w: 1, f: rng => { const n = 200 + (rng() * 4 | 0) * 100; return { k: 'oro', n, d: 'Junta ' + n + ' de oro (lo que ganes desde hoy)' }; } },
];
function retosHoy() {
  if (!S) return null; const dia = hoy();
  if (S.retos && S.retos.dia === dia) return S.retos;
  let s = hashTxt(dia); const rng = () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6D2B79F5) >>> 0; return (s >>> 8) / 16777216; };
  const zmax = clamp(fragCount() + 1, 1, 5), l = [], usados = new Set();
  while (l.length < 3) { const tot = TRETOS.reduce((a, t) => a + (usados.has(t.k) ? 0 : t.w), 0); let r = rng() * tot, t = null; for (const x of TRETOS) { if (usados.has(x.k)) continue; r -= x.w; if (r <= 0) { t = x; break; } } t = t || TRETOS.find(x => !usados.has(x.k)); usados.add(t.k);
    const z = 1 + (rng() * zmax | 0), o = t.f(rng, z); o.p = 0; o.ok = 0; o.oro = 120 + l.length * 80 + (fragCount() * 40); l.push(o); }
  l[2].premio = 'ropa'; S.retos = { dia, l, oro0: S.gold }; return S.retos;
}
function retoSuma(k, en, n = 1) { const R_ = retosHoy(); if (!R_) return; for (const o of R_.l) if (o.k === k && (!o.en || o.en === en) && o.p < o.n) { o.p = Math.min(o.n, o.p + n); if (o.p >= o.n) toast('Reto cumplido: ' + o.d + '. Cobra el premio en el tablón de un pueblo', 'evo'); } }
{ const _qk = questKill; questKill = function (k) { _qk(k); retoSuma('kill', k); retoSuma('todos'); }; }
{ const _gb = gStartBarrage; gStartBarrage = function (m, mega) { _gb(m, mega); if (!mega) retoSuma('rafaga'); }; }
// poses, cofres y oro se miran cada cuadro; también se mudan al pueblo los vecinos rescatados
{ const _um = updMinion; updMinion = function (dt) {
  _um(dt); if (!S) return;
  const pk = P.poseK || 0; if (P._pk !== undefined && pk > P._pk) retoSuma('pose'); P._pk = pk;
  const nc = Object.keys(S.chests || {}).length; if (P._nc !== undefined && nc > P._nc) retoSuma('cofre', null, nc - P._nc); P._nc = nc;
  if (P._g !== undefined && S.gold > P._g) retoSuma('oro', null, S.gold - P._g); P._g = S.gold;
  if (!DUN && (P._vt = (P._vt || 0) - dt) <= 0) { P._vt = 1; vecinosAlDia(); }
}; }
function premioRopa() { const libres = []; for (const t in LOOKS) for (const id in LOOKS[t]) { const it = LOOKS[t][id]; if (!it.solo && it.precio > 0 && !S.lookOwn[t + '.' + id]) libres.push([t, id]); } return libres.length ? libres[hashTxt(S.retos.dia + 'r') % libres.length] : null; }
XACTS.reto = v => {
  const R_ = retosHoy(), o = R_ && R_.l[+v]; if (!o || o.ok || o.p < o.n) return;
  if (!enPueblo()) { toast('Cobra los premios en el tablón de un pueblo'); return; }
  o.ok = 1; S.gold += o.oro; P._g = S.gold; let extra = '';
  if (o.premio === 'ropa') { const pr = premioRopa(); if (pr) { S.lookOwn[pr[0] + '.' + pr[1]] = 1; extra = ' y ' + LOOKS[pr[0]][pr[1]].n + ' para tu Vestuario'; } else { S.gold += 200; extra = ' y 200 de oro extra'; } }
  sfx('coin'); toast('Premio: ' + o.oro + ' de oro' + extra, 'evo'); saveGame();
};
function tabTablon() {
  const R_ = retosHoy(); if (!R_) return '';
  const rows = R_.l.map((o, i) => { const pr = o.premio === 'ropa' ? (premioRopa() ? ' + una pieza de Vestuario' : ' + 200 de oro') : '';
    return `<div class="card${o.ok ? ' eq' : ''}"><div class="wname">${o.ok ? '✓ ' : ''}${esc(o.d)}</div><div class="stat"><span>${o.p} de ${o.n}</span><div class="bar"><i style="width:${o.p / o.n * 100}%;background:#ffcf4a"></i></div><span></span></div><div class="mut">Premio: ${o.oro} de oro${pr}</div>
    <div class="btns">${o.ok ? '<button class="btn sec" disabled>Cobrado</button>' : `<button class="btn" data-a="reto:${i}" ${o.p < o.n || !enPueblo() ? 'disabled' : ''}>Cobrar</button>`}</div></div>`; }).join('');
  const resc = RESCATES.map(r => `<li class="${S.rescate[r.id] ? 'y' : 'n'}">${S.rescate[r.id] ? '✓ ' + esc(r.n) + ' · ' + esc(TOWNS[r.town].n) + ' · ' + esc(r.svc) : '· Alguien pide ayuda en ' + esc(DNAMES[r.z]) + ', piso ' + pisoRescate(r.z)}</li>`).join('');
  return `<h2>Tablón del pueblo</h2><p class="mut">Tres retos nuevos cada día. Avanzan solos mientras juegas; los premios se cobran en cualquier pueblo.${enPueblo() ? '' : ' Ahora no estás en un pueblo.'}</p><div class="grid">${rows}</div>
  <h3>Vecinos rescatados · ${Object.keys(S.rescate).length} de ${RESCATES.length}</h3><ul class="req">${resc}</ul>`;
}
XTABS.push({ k: 'tablon', n: 'Tablón', f: tabTablon });
