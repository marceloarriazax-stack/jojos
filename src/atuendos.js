// ================= vestuario, poses y grito de ráfaga =================
// Atuendos y peinados exagerados (abrigos largos, cuellos altos, colores fuertes, dibujos en la tela), todos de diseño
// propio. Se compran en cualquier pueblo, se ven en el dibujo de Rocco y se guardan en la partida (S.look, S.lookOwn).
const ATUENDOS = {
  indomable: { n: 'Abrigo Indomable', precio: 0, d: 'El de siempre: violeta, cuello alto, interior rosa y cadena dorada.' },
  carmesi: { n: 'Gabardina Carmesí', precio: 400, d: 'Roja con rayas encendidas, interior negro y adornos de plata.', pal: { shirt: '#b0203a', inner: '#1a1420', acc: '#d8dce8', pants: '#1a1a24', boots: '#ece4d4', bootsD: '#9a8e80', belt: '#2a1a1a', pat: 'rayas', patC: '#ff6a7a', pin1: '#ffffff', pin2: '#ffcf4a' } },
  turquesa: { n: 'Levita Turquesa del Puerto', precio: 450, d: 'Turquesa con lunares claros e interior naranja, como el mar de Caelmor al atardecer.', pal: { shirt: '#168a8a', inner: '#ff8a3a', acc: '#ffcf4a', pants: '#203040', boots: '#f4e8c8', bootsD: '#a89a7a', belt: '#2a1a12', pat: 'puntos', patC: '#bff4ea', pin1: '#ff8a3a', pin2: '#ffffff' } },
  volcan: { n: 'Chaqueta Corta Volcán', precio: 500, d: 'Corta y naranja con zigzag amarillo: nada de faldones, todo actitud.', pal: { shirt: '#d8641a', inner: '#2a1a14', acc: '#7ae0ff', pants: '#2a2430', boots: '#3a2a22', bootsD: '#1a1410', belt: '#1a1010', pat: 'zigzag', patC: '#ffd04a', corto: 1, pin1: '#7ae0ff', pin2: '#ffd04a' } },
  jade: { n: 'Abrigo Jade Lunar', precio: 600, d: 'Verde jade con lunares de luna e interior lavanda.', pal: { shirt: '#2e7a4a', inner: '#e8d8ff', acc: '#c8a0ff', pants: '#1a2a22', boots: '#ece4d4', bootsD: '#9a8e80', belt: '#1a2a1a', pat: 'puntos', patC: '#a8f0c0', pin1: '#c8a0ff', pin2: '#ffffff' } },
  gala: { n: 'Frac de Gala Blanco', precio: 650, d: 'Blanco de punta a punta, rayas perla, interior fucsia y botas negras.', pal: { shirt: '#ece8f4', inner: '#c81a6a', acc: '#1a1420', pants: '#eae6f2', boots: '#1a1420', bootsD: '#0a080e', belt: '#1a1420', pat: 'rayas', patC: '#b8b0d0', pin1: '#c81a6a', pin2: '#1a1420' } },
  neon: { n: 'Gabán Rosa Neón', precio: 700, d: 'Rosa chillón con zigzag claro e interior verde lima. Imposible no mirarlo.', pal: { shirt: '#e0448a', inner: '#7af07a', acc: '#ffffff', pants: '#2a1430', boots: '#ffffff', bootsD: '#b0a8b8', belt: '#2a1430', pat: 'zigzag', patC: '#ffd0ea', pin1: '#7af07a', pin2: '#ffffff' } },
  dorado: { n: 'Manto Dorado del Alba', precio: 900, d: 'Dorado con rayas de sol e interior granate: el atuendo de quien reencenderá la Llama.', pal: { shirt: '#d8a830', inner: '#7a1a2a', acc: '#ffffff', pants: '#3a2414', boots: '#ece4d4', bootsD: '#9a8e80', belt: '#3a2414', pat: 'rayas', patC: '#fff0a0', pin1: '#ff5a5a', pin2: '#ffffff' } },
};
const PEINADOS = {
  copete: { n: 'Copete Gigante', precio: 0, d: 'El de siempre, alto y peinado hacia adelante.' },
  punta: { n: 'Puntas de Tormenta', precio: 200, d: 'Mechones en punta hacia el cielo, como si te hubiera caído un rayo.' },
  melena: { n: 'Melena de León', precio: 250, d: 'Pelo largo hasta los hombros, con mucho volumen arriba.' },
  cresta: { n: 'Cresta de Gallo', precio: 250, d: 'Lados cortos y una cresta alta en el centro.' },
  rizos: { n: 'Nube de Rizos', precio: 300, d: 'Rizos enormes y esponjosos que rebotan al caminar.' },
  coleta: { n: 'Coleta al Viento', precio: 250, d: 'Coleta alta que se mueve con cada paso.' },
  flequillo: { n: 'Flequillo Misterioso', precio: 200, d: 'Un mechón que tapa un ojo. Muy dramático.' },
  trenza: { n: 'Trenza Larga', precio: 300, d: 'Una trenza que cae por encima del hombro, con la punta clara.' },
};
const TINTES = {
  azul: { n: 'Negro azulado', precio: 0, c: ['#1c1a30', '#46549a'] },
  castano: { n: 'Castaño', precio: 80, c: ['#4a2a1a', '#8a5a3a'] },
  platino: { n: 'Platino', precio: 120, c: ['#c8c4dc', '#ffffff'] },
  fuego: { n: 'Rojo fuego', precio: 120, c: ['#a8241a', '#ff7a3a'] },
  menta: { n: 'Verde menta', precio: 120, c: ['#22806a', '#8af0c8'] },
  chicle: { n: 'Rosa chicle', precio: 120, c: ['#c04a96', '#ffa0d8'] },
  violeta: { n: 'Violeta', precio: 120, c: ['#4a2a7a', '#a07aff'] },
};
const LOOKS = { at: ATUENDOS, pe: PEINADOS, ti: TINTES }, LOOKDEF = { at: 'indomable', pe: 'copete', ti: 'azul' };
const HERO_ORIG = Object.assign({}, HERO1);
function lookSan(s) {
  const l = s.look && typeof s.look === 'object' ? s.look : {}, o = s.lookOwn && typeof s.lookOwn === 'object' ? s.lookOwn : {};
  s.lookOwn = {}; for (const k in o) { const [t, id] = k.split('.'); if (LOOKS[t] && LOOKS[t][id]) s.lookOwn[k] = 1; }
  s.look = {}; for (const t in LOOKS) { const id = LOOKS[t][l[t]] && (s.lookOwn[t + '.' + l[t]] || l[t] === LOOKDEF[t]) ? l[t] : LOOKDEF[t]; s.look[t] = id; s.lookOwn[t + '.' + LOOKDEF[t]] = 1; }
}
XSAN.push(lookSan);
const lookOk = () => { if (S && (!S.look || !S.lookOwn)) lookSan(S); return !!S; };
// paleta de Rocco con un atuendo, peinado y tinte (sirve también para las vistas previas de la tienda)
function lookPal(look, base) {
  const p = Object.assign({}, base || HERO1), a = ATUENDOS[look.at];
  for (const k of ['pat', 'patC', 'corto', 'pin1', 'pin2']) delete p[k];
  if (a && a.pal) { Object.assign(p, HERO_ORIG, a.pal); p.coatH = shade(p.shirt, .22); p.coatD = shade(p.shirt, -.4); p.cape = p.coatD; }
  const ti = TINTES[look.ti]; if (ti) { p.hair = ti.c[0]; p.hairH = ti.c[1]; }
  p.pe = look.pe || 'copete'; return p;
}
function applyLook() { if (!lookOk()) return; const p = lookPal(S.look, HERO1); for (const k of ['pat', 'patC', 'corto', 'pin1', 'pin2']) delete HERO1[k]; Object.assign(HERO1, p); }
{ const _ag = applyGearLook; applyGearLook = function () { Object.assign(HERO1, { inner: HERO_ORIG.inner, acc: HERO_ORIG.acc, pants: HERO_ORIG.pants, boots: HERO_ORIG.boots, bootsD: HERO_ORIG.bootsD, belt: HERO_ORIG.belt, hair: HERO_ORIG.hair, hairH: HERO_ORIG.hairH }); _ag(); applyLook(); }; }
// ---------- tienda: pestaña Vestuario ----------
const LOOKURL = {};
function lookURL(look) {
  const key = look.at + '|' + look.pe + '|' + look.ti; if (LOOKURL[key] !== undefined) return LOOKURL[key];
  try { const c = mk(16, 30), old = ctx, pv = P.vicPose, pk = P.poseK; ctx = c.getContext('2d'); try { NOSH = true; P.vicPose = 0; P.poseK = 0; heroJ(8, 29, 0, 0, lookPal(look, HERO1), false, 0, { noShadow: 1 }); } finally { ctx = old; NOSH = false; P.vicPose = pv; P.poseK = pk; } LOOKURL[key] = c.toDataURL(); } catch (e) { LOOKURL[key] = ''; }
  return LOOKURL[key];
}
const enPueblo = () => typeof townHere === 'function' && townHere() >= 0 && !DUN;
function tabModa() {
  lookOk();
  const L = S.look, seccion = (t, titulo) => `<h3>${titulo}</h3><div class="grid">${Object.entries(LOOKS[t]).map(([id, it]) => {
    const tengo = S.lookOwn[t + '.' + id], uso = L[t] === id, prev = Object.assign({}, L, { [t]: id });
    const btn = uso ? '<button class="btn sec" disabled>En uso</button>' : tengo ? `<button class="btn" data-a="look:${t}.${id}">Usar</button>` : `<button class="btn" data-a="look:${t}.${id}" ${S.gold < it.precio || !enPueblo() ? 'disabled' : ''}>Comprar · ${it.precio} oro</button>`;
    return `<div class="card${uso ? ' eq' : ''}"><div class="wname"><img class="wico big" src="${lookURL(prev)}" alt="" style="width:32px;height:60px;image-rendering:pixelated">${esc(it.n)}</div>${it.d ? `<div class="mut">${esc(it.d)}</div>` : ''}<div class="btns">${btn}</div></div>`;
  }).join('')}</div>`;
  return `<h2>Vestuario de Rocco</h2><p class="mut">Atuendos, peinados y tintes de diseño propio. ${enPueblo() ? 'Estás en un pueblo: puedes comprar.' : 'Para comprar tienes que estar en un pueblo; lo que ya tienes lo puedes usar en cualquier parte.'} Tienes ${S.gold} de oro.</p>
  ${seccion('at', 'Atuendos')}${seccion('pe', 'Peinados')}${seccion('ti', 'Tintes de pelo')}`;
}
XTABS.push({ k: 'moda', n: 'Vestuario', f: () => tabModa() });
XACTS.look = v => {
  if (!lookOk()) return;
  const [t, id] = String(v).split('.'), it = LOOKS[t] && LOOKS[t][id]; if (!it) return;
  if (!S.lookOwn[t + '.' + id]) {
    if (!enPueblo()) { toast('Los atuendos se compran en un pueblo'); return; }
    if (S.gold < it.precio) { toast('Te falta oro'); return; }
    S.gold -= it.precio; S.lookOwn[t + '.' + id] = 1; sfx('coin'); toast('Compraste ' + it.n);
  }
  S.look[t] = id; applyGearLook(); sfx('mat'); P.idle = 2.7; P.poseC = 0; saveGame();
};
// ---------- poses: cambian solas mientras posas y hay pose de victoria al vencer a un jefe ----------
{ const _um = updMinion; updMinion = function (dt) {
  if (S) {
    const nb = Object.keys(S.bosses || {}).length;
    if (P._nb !== undefined && nb > P._nb && !P.dead) { P.vicPose = 3.2; word(P.x, P.y - 40, '¡INDOMABLE!', '#ffe14a', 1.8); ringFx(P.x, P.y - 12, '#ffe14a', 30, .45); }
    P._nb = nb;
  }
  if (P.vicPose > 0) { P.vicPose -= dt; if (P.moving || P.swing || P.dead) P.vicPose = 0; }
  _um(dt);
  if (P.vicPose > 0) P.pose = 1;
  if (P.poseC && !P.cpose && !P.vicPose) { P.poseT = (P.poseT || 0) + dt; if (P.poseT > 2.4) { P.poseT = 0; P.poseK = (P.poseK || 0) + 1; if (!PERF.eco) ringFx(P.x, P.y - 12, '#ffe14a', 12, .2); } } else P.poseT = 0;
  gritoTick(dt);
}; }
// ---------- grito de la ráfaga: una palabra propia de cada espíritu, repetida en ritmo, con voz sintetizada ----------
const GRITOS = {
  eco: { w: 'HA', s: ['a'], f0: 270 }, vendaval: { w: 'DALE', s: ['a', 'e'], f0: 200 }, espina: { w: 'ZAS', s: ['a'], f0: 310 },
  monarca: { w: 'GLORIA', s: ['o', 'i', 'a'], f0: 120 }, furia: { w: 'ARDE', s: ['a', 'e'], f0: 150 }, instante: { w: 'TIC', s: ['i'], f0: 360 },
};
let GRITO_ON = true; try { GRITO_ON = localStorage.getItem('destinoInd_grito') !== '0'; } catch (e) { }
const FORM = { a: [800, 1250], e: [480, 1900], i: [320, 2300], o: [520, 920], u: [350, 800] };
function vozSil(t, f0, v, dur, vol) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), out = c.createGain(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(f0 * 1.18, t); o.frequency.exponentialRampToValueAtTime(f0 * .86, t + dur);
  const [f1, f2] = FORM[v] || FORM.a;
  for (const [fq, q, a] of [[f1, 5, 1.4], [f2, 8, .8]]) { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = q; const ga = c.createGain(); ga.gain.value = a; o.connect(bp); bp.connect(ga); ga.connect(out); }
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  out.connect(g); g.connect(AU.sg); o.start(t); o.stop(t + dur + .03);
}
function gritoSonido(gr, k) {
  const c = AU.ctx; if (!c || !AU.sfx || c.state !== 'running') return; const t = c.currentTime, d = .075;
  noise(t, .018, .12, AU.sg, 2200); // golpe de consonante
  gr.s.forEach((v, i) => vozSil(t + i * d, gr.f0 * (k % 2 ? 1.06 : 1) * (i === gr.s.length - 1 ? .94 : 1), v, d * 1.15, .55));
}
function gritoTick(dt) {
  if (!P.bar || !MIN || P.dead || !GRITO_ON) { P.gritoT = 0; P.gritoN = 0; return; }
  const m = curMin(); if (!m) return; const gr = GRITOS[MF[m.f].type] || GRITOS.eco, per = (P.barMega ? .12 : .17) + gr.s.length * .03;
  P.gritoT = (P.gritoT || 0) - dt; if (P.gritoT > 0) return; P.gritoT = per; P.gritoN = (P.gritoN || 0) + 1;
  const k = P.gritoN, side = k % 2 ? 1 : -1, col = MF[m.f].pal.g;
  word(MIN.x + side * (10 + (k % 3) * 6), MIN.y - 30 - (k % 4) * 5, '¡' + gr.w + '!', col, P.barMega ? 1.9 : 1.6);
  gritoSonido(gr, k);
}
XACTS.grito = () => { GRITO_ON = !GRITO_ON; try { localStorage.setItem('destinoInd_grito', GRITO_ON ? '1' : '0'); } catch (e) { } };
{ const _ta = tabAjustes; tabAjustes = function () { return _ta().replace(/(data-a="sfxt">[^<]*<\/button>)/, `$1<button class="btn${GRITO_ON ? '' : ' sec'}" data-a="grito">Grito de ráfaga: ${GRITO_ON ? 'sí' : 'no'}</button>`); }; }
