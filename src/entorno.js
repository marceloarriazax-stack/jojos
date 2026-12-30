// ================= entorno con más carácter =================
// Cada zona tiene una paleta audaz: el suelo se dibuja más saturado y con más contraste, y encima va un
// degradado de dos colores fuertes que tiñe toda la pantalla, más rayos de luz que cruzan lentos.
// También hay detalles de ambiente extravagantes por zona. En modo ahorro (PERF.eco) se apaga casi todo.
const ZPAL = { // [color de arriba, color de abajo, fuerza] por zona (0 = pueblo)
  0: ['#ffd27a', '#ff6a59', .30], 1: ['#ffe14a', '#ff4fa3', .34], 2: ['#00e0c0', '#9a3aff', .36], 3: ['#ffb000', '#d6004c', .34],
  4: ['#ff3d00', '#3a10ff', .30], 5: ['#7df9ff', '#ff6ec7', .34], 7: ['#ff2a5a', '#5a10a0', .40],
};
const ZDUN = { 1: ['#ffcf4a', '#6a2aff', .26], 2: ['#40ffb0', '#c03aff', .28], 3: ['#ffb000', '#9a0040', .28], 4: ['#ff5a1a', '#2a0aff', .28], 5: ['#9ff6ff', '#ff4ab0', .28] };
const ZSUELO = 'saturate(1.35) contrast(1.1)';
// el suelo se pinta una sola vez por trozo con más color (no cuesta nada al jugar)
{ const _bc = buildChunk; buildChunk = function (a, b) {
  const ch = _bc(a, b); if (PERF.eco) return ch;
  const o = mk(256, 256), g = o.getContext('2d'); g.imageSmoothingEnabled = false;
  try { g.filter = ZSUELO; g.drawImage(ch.c, 0, 0); g.filter = 'none'; } catch (e) { return ch; }
  if (g.filter !== 'none' && g.filter !== ZSUELO) return ch; // el navegador no sabe filtrar: queda como estaba
  return Object.assign({}, ch, { c: o });
}; }
let gradC = null, gradK = '', rayC = null;
function gradPara(p) {
  const vw = view.w, vh = view.h, k = p.join() + vw + 'x' + vh; if (gradC && gradK === k) return gradC;
  gradC = mk(vw, vh); const g = gradC.getContext('2d'), gr = g.createLinearGradient(0, 0, vw * .6, vh);
  gr.addColorStop(0, p[0]); gr.addColorStop(1, p[1]); g.fillStyle = gr; g.fillRect(0, 0, vw, vh); gradK = k; return gradC;
}
function rayos() {
  const vw = view.w, vh = view.h; if (rayC && rayC.width === vw * 2 && rayC.height === vh) return rayC;
  rayC = mk(vw * 2, vh); const g = rayC.getContext('2d');
  for (let i = 0; i < 7; i++) { const x = (i / 7) * vw * 2 + (i % 2) * 30, w = 14 + (i * 37 % 26);
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,250,220,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.translate(x, 0); g.transform(1, 0, -.45, 1, 0, 0); g.fillStyle = gr; g.fillRect(0, 0, w, vh); g.restore(); }
  return rayC;
}
drawGrade = function () {
  if (PERF.eco || !started) return;
  const p = DUN ? ZDUN[DUN.z] || ZDUN[1] : ZPAL[curZone]; if (!p) return;
  const vw = view.w, vh = view.h;
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = p[2] * (DUN ? 1 : 1 - NIGHT * .4); ctx.drawImage(gradPara(p), 0, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  // rayos de luz de día, cruzando lentos
  if (!DUN && NIGHT < .4 && curZone !== 4) { const r = rayos(), off = (T * 6) % vw; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .045 * (1 - NIGHT * 2.5); ctx.drawImage(r, -off, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
};
// detalles de ambiente extravagantes, en coordenadas de pantalla
const amb2 = [];
{ const _da = drawAmbient; drawAmbient = function () {
  _da(); if (!started || DUN) { amb2.length = 0; return; }
  const z = curZone, vw = view.w, vh = view.h, want = PERF.eco ? 4 : z === 0 ? 6 : 14;
  while (amb2.length < want) amb2.push({ x: rnd() * vw, y: rnd() * vh, s: rnd(), t: rnd() * 10 });
  if (amb2.length > want) amb2.length = want;
  const dt = 1 / 60;
  for (const a of amb2) {
    const tw = Math.sin(T * 3 + a.t);
    if (z === 1 || z === 0) { // pétalos de colores que giran en el viento
      a.x += (14 + a.s * 10) * dt; a.y += Math.sin(T * 1.5 + a.t) * 10 * dt + 3 * dt;
      const c = a.s < .33 ? '#ff7ab8' : a.s < .66 ? '#ffe14a' : '#ffffff', w = tw > 0 ? 2 : 1; ctx.globalAlpha = .85; R(a.x, a.y, w, 2, c); ctx.globalAlpha = 1;
    } else if (z === 2) { // esporas brillantes que suben y parpadean
      a.y -= (6 + a.s * 6) * dt; a.x += Math.sin(T + a.t) * 6 * dt; ctx.globalAlpha = .35 + tw * .35; R(a.x, a.y, 1, 1, a.s > .5 ? '#ff6ae0' : '#6affd8'); if (a.s > .8) { R(a.x - 1, a.y, 3, 1, '#ffffff'); R(a.x, a.y - 1, 1, 3, '#ffffff'); } ctx.globalAlpha = 1;
    } else if (z === 3) { // rombos dorados que flotan
      a.y -= 3 * dt; a.x += Math.cos(T * .7 + a.t) * 4 * dt; ctx.globalAlpha = .5 + tw * .3; const c = a.s > .5 ? '#ffcf4a' : '#ff6a8a'; R(a.x, a.y - 1, 1, 1, c); R(a.x - 1, a.y, 3, 1, c); R(a.x, a.y + 1, 1, 1, c); ctx.globalAlpha = 1;
    } else if (z === 4) { // chispas rojas que suben de la roca
      a.y -= (16 + a.s * 22) * dt; a.x += Math.sin(T * 4 + a.t) * 8 * dt; ctx.globalAlpha = .55 + tw * .4; R(a.x, a.y, 1, a.s > .7 ? 2 : 1, a.s > .6 ? '#ffcf4a' : '#ff3a2a'); ctx.globalAlpha = 1;
    } else if (z === 5) { // destellos de hielo rosa y celeste
      a.y += 6 * dt; a.x -= 4 * dt; if (tw > .3) { ctx.globalAlpha = tw; const c = a.s > .5 ? '#ff9ad8' : '#9ff6ff'; R(a.x - 1, a.y, 3, 1, c); R(a.x, a.y - 1, 1, 3, c); ctx.globalAlpha = 1; }
    } else if (z === 7) { // pétalos rojos de la noche
      a.y += (10 + a.s * 8) * dt; a.x += Math.sin(T * 2 + a.t) * 12 * dt; R(a.x, a.y, 2, 1, a.s > .5 ? '#ff2a4a' : '#8a0a2a');
    }
    if (a.y > vh + 4) { a.y = -4; a.x = rnd() * vw; } if (a.y < -6) { a.y = vh + 4; a.x = rnd() * vw; } if (a.x < -4) a.x = vw + 2; if (a.x > vw + 4) a.x = -2;
  }
}; }
