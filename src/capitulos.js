// ================= capítulos con portada =================
// La historia se divide en seis capítulos. Cada uno abre con una portada dramática: número, título
// y el villano del capítulo dibujado en grande. Sale al empezar y después de vencer a cada lugarteniente.
const CAPS = [
  { t: 'Hambre en la Pradera', v: 0, frase: 'El primero en caer bajo la mordida todavía tiene hambre.', col: '#7fd35a' },
  { t: 'Raíces que Muerden', v: 1, frase: 'El bosque que curaba ahora atrapa a quien se acerca.', col: '#c85a9a' },
  { t: 'El Juramento Oxidado', v: 2, frase: 'Un caballero sin descanso vigila unas ruinas sin rey.', col: '#ffcf4a' },
  { t: 'Bajo la Fragua', v: 3, frase: 'Bajo la tierra, alguien afila su hacha en la lava.', col: '#ff6a3a' },
  { t: 'Hielo sin Latido', v: 4, frase: 'La guardiana más antigua ya no recuerda su nombre.', col: '#9fe6ff' },
  { t: 'La Noche Roja', v: 5, frase: 'Cinco fragmentos encendidos. Solo queda él.', col: '#ff3a4a' },
];
const capActual = () => S ? Math.min(CAPS.length, 1 + BOSSES.filter(b => S.bosses[b.id]).length) : 1;
const capVillano = c => c.v < BOSSES.length ? BOSSES[c.v] : FINALB;
XSAN.push(s => { s.capVisto = Math.max(0, Math.min(CAPS.length, s.capVisto | 0)); });
let CAPON = null;
function capCss() {
  if (document.getElementById('capCss')) return; const st = document.createElement('style'); st.id = 'capCss';
  st.textContent = `#capCard{position:fixed;inset:0;z-index:60;background:#07040a;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;color:#fff6d8;font-family:inherit;text-align:center;cursor:pointer;animation:capIn .35s ease-out}
#capCard .rayas{position:absolute;inset:-50%;background:repeating-linear-gradient(115deg,transparent 0 46px,var(--c) 46px 54px,transparent 54px 120px);opacity:.16;animation:capRay 6s linear infinite}
#capCard .franja{position:absolute;left:0;right:0;height:9vh;background:#000}#capCard .franja.a{top:0}#capCard .franja.b{bottom:0}
#capCard .num{font-size:clamp(14px,3.6vw,22px);letter-spacing:.5em;color:var(--c);animation:capSl .6s .1s both;text-shadow:0 0 12px var(--c)}
#capCard .tit{font-size:clamp(30px,8.5vw,64px);font-weight:800;line-height:1;margin:.25em .4em;text-shadow:4px 4px 0 #000,0 0 26px var(--c);animation:capZm .7s .25s both}
#capCard canvas{width:min(60vw,320px);height:auto;image-rendering:pixelated;margin:.2em 0;filter:drop-shadow(0 0 14px var(--c));animation:capSl .7s .45s both}
#capCard .vil{font-size:clamp(13px,3.4vw,19px);animation:capSl .6s .65s both}#capCard .vil b{color:var(--c)}
#capCard .fra{font-size:clamp(12px,3vw,16px);opacity:.8;font-style:italic;margin:.5em 1.4em;animation:capSl .6s .8s both}
#capCard .sig{position:absolute;bottom:11vh;font-size:13px;opacity:0;animation:capBl 1.2s 1.6s infinite}
@keyframes capIn{from{opacity:0}to{opacity:1}}@keyframes capRay{to{transform:translateX(120px)}}
@keyframes capSl{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@keyframes capZm{from{opacity:0;transform:scale(1.8);letter-spacing:.3em}to{opacity:1;transform:none}}
@keyframes capBl{0%,100%{opacity:.25}50%{opacity:.9}}`;
  document.head.appendChild(st);
}
// dibuja al villano en un lienzo propio con el mismo código del juego
function capRetrato(cv, b, t) {
  const g = cv.getContext('2d'), old = ctx, oldT = T; g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height);
  const e = { b, x: cv.width / 2, y: cv.height - 6, z: 0, face: 1, t, hurt: 0, phase: 1, st: 'idle', r: b.r || 12, hp: 1, max: 1, guard: 1, gmax: 1, kx: 0, ky: 0 };
  ctx = g; T = t; try { g.save(); drawBoss(e); g.restore(); } catch (er) { } finally { ctx = old; T = oldT; }
}
function mostrarCapitulo(n, fin) {
  const c = CAPS[n - 1]; if (!c) { if (fin) fin(); return; } capCss();
  const d = document.createElement('div'); d.id = 'capCard'; d.style.setProperty('--c', c.col);
  const b = capVillano(c);
  d.innerHTML = `<div class="rayas"></div><div class="franja a"></div><div class="franja b"></div><div class="num">CAPÍTULO ${n}</div><div class="tit">${esc(c.t)}</div><canvas width="112" height="84"></canvas><div class="vil">Villano: <b>${esc(b.n)}</b></div><div class="fra">${esc(c.frase)}</div><div class="sig">Toca para continuar</div>`;
  document.body.appendChild(d); const cv = d.querySelector('canvas');
  let t = 0; const iv = setInterval(() => { t += .06; capRetrato(cv, b, t); }, 60); capRetrato(cv, b, 0);
  capSting(); const t0 = performance.now(); CAPON = d; updPause();
  const cerrar = ev => { if (ev) { ev.preventDefault(); ev.stopPropagation(); } if (performance.now() - t0 < 1200) return; clearInterval(iv); d.remove(); CAPON = null; updPause(); removeEventListener('keydown', tecla, true); if (fin) fin(); };
  const tecla = ev => { if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'Escape') cerrar(ev); };
  d.addEventListener('pointerdown', cerrar); addEventListener('keydown', tecla, true);
}
function capSting() {
  const c = AU.ctx; if (!c || c.state !== 'running' || !AU.sfx) return; const t = c.currentTime, s = AU.sg;
  tone(t, 70, .9, 'sine', .8, s, 40); noise(t, .5, .35, s, 200);
  [[220, 262, 330], [208, 262, 311], [196, 247, 294]].forEach((ac, i) => ac.forEach(f => tone(t + .25 + i * .32, f, .55, 'square', .1, s)));
  tone(t + 1.2, 110, 1.2, 'sawtooth', .18, s, 55);
}
// se muestra cuando toca y no hay nada más en pantalla
function capTick() {
  if (!S || !started || CAPON || dlgOpen || menuOpen || SCENE || boss || P.dead || (CO.on && CO.role === 'guest')) { P._capQ = 0; return; }
  P._capQ = (P._capQ || 0) + .5; if (P._capQ < 2) return; // espera un momento de calma (después de vencer a un jefe vienen escenas)
  if (S.capVisto === undefined || S.capVisto === null) S.capVisto = capActual() - 1; // partidas de antes: muestra el capítulo en que van
  const n = capActual(); if (n <= S.capVisto) return;
  S.capVisto = n; saveGame(); mostrarCapitulo(n);
}
{ const _um = updMinion; updMinion = function (dt) { _um(dt); if ((P._capT = (P._capT || 0) - dt) <= 0) { P._capT = .5; capTick(); } }; }
// también en Menú, Rumores: en qué capítulo vas, y se puede volver a ver la portada
XACTS.cap = v => { const n = clamp(+v | 0, 1, capActual()); closeMenu(); mostrarCapitulo(n); };
{ const _ru = rumors; rumors = function () { const n = capActual(); return `<h3>Capítulo ${n} de ${CAPS.length}: ${esc(CAPS[n - 1].t)}</h3><div class="btns">${CAPS.slice(0, n).map((c, i) => `<button class="btn sec" data-a="cap:${i + 1}">Ver portada ${i + 1}</button>`).join('')}</div>` + _ru(); }; }
// mientras está la portada, el juego queda en pausa
{ const _up = updPause; updPause = function () { _up(); if (CAPON) paused = true; }; }
