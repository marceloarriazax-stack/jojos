// ================= música compuesta: un tema por espíritu, el duelo de rivales y el tema del Conde Morvane =================
// A diferencia de la música de zonas (que se arma al azar con una semilla), estos temas tienen melodía escrita a mano.
// mel: 4 compases de 8 corcheas. Cada número es un grado de la escala (0 = tónica, 7 = tónica una octava arriba,
// -1 = el grado de abajo); '-' alarga la nota anterior y '.' es silencio. mel2 es una segunda voz y pad toca acordes largos.
const TEMAS = {
  // Eco Pálido: tranquilo y misterioso, como un recuerdo que aparece detrás de ti
  esp_eco: { bpm: 100, root: 62, mode: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4], lead: 'triangle', drum: 1, arp: 1,
    mel: ['4 - 2 0 2 - 4 5', '7 - - 5 4 - 2 -', '3 - 4 5 7 - 5 4', '2 - - - 1 - . .'] },
  // Vendaval Carmesí: rápido y con empuje, como una ráfaga de viento
  esp_vendaval: { bpm: 150, root: 57, mode: [0, 2, 3, 5, 7, 9, 10], prog: [0, 6, 3, 4], lead: 'square', drum: 2, arp: 1,
    mel: ['0 2 4 7 6 4 2 4', '5 4 2 0 2 - . .', '0 2 4 7 9 7 6 4', '5 - 4 - 2 - 0 -'] },
  // Espina Esmeralda: notas cortas y sigilosas, en menor
  esp_espina: { bpm: 112, root: 52, mode: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 6, 4], lead: 'triangle', drum: 1, arp: 0,
    mel: ['0 . 0 2 . 3 . 2', '4 . 3 . 2 . 0 .', '0 . 0 2 . 3 . 5', '4 - - 3 2 - - -'] },
  // Monarca de Bronce: marcha solemne de rey
  esp_monarca: { bpm: 104, root: 55, mode: [0, 2, 4, 5, 7, 9, 10], prog: [0, 3, 6, 4], lead: 'square', drum: 1, arp: 1,
    mel: ['0 - 0 2 4 - 4 -', '5 4 2 4 0 - - -', '4 - 4 5 7 - 7 -', '6 5 4 2 4 - - -'], pad: 1 },
  // Furia Volcánica: furioso, en menor armónica y con batería pesada
  esp_furia: { bpm: 160, root: 50, mode: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 4, 0], lead: 'square', drum: 2, arp: 1,
    mel: ['0 0 -1 0 2 0 -1 0', '4 3 2 3 -1 - - -', '0 0 -1 0 2 0 4 0', '5 4 3 2 -1 - 0 -'] },
  // Reina del Instante: como un reloj, tic tac en lidio
  esp_instante: { bpm: 120, root: 64, mode: [0, 2, 4, 6, 7, 9, 11], prog: [0, 1, 0, 4], lead: 'triangle', drum: 1, arp: 1,
    mel: ['7 . 4 . 7 . 4 .', '8 7 6 4 3 - . .', '7 . 4 . 7 . 4 .', '9 8 7 6 7 - - -'] },
  // duelo contra un rival con espíritu
  duelo: { bpm: 144, root: 59, mode: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 6, 4], lead: 'square', drum: 2, arp: 1,
    mel: ['0 - 2 3 4 - 3 2', '4 - 7 - 6 4 3 -', '0 - 2 3 4 - 6 7', '8 7 6 4 7 - - -'],
    mel2: ['. . . . 0 - - -', '2 - - - 1 - - -', '. . . . 2 - - -', '4 - - - 4 - - -'] },
  // Conde Morvane: épico, en menor armónica, con acordes de órgano y una segunda voz abajo
  jb6: { bpm: 126, root: 45, mode: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 3, 4], lead: 'square', drum: 2, arp: 1, pad: 1,
    mel: ['7 - - 6 5 - 4 -', '5 - - 4 2 - 0 -', '3 - 4 5 6 - 7 -', '8 - 7 - 6 - 4 -'],
    mel2: ['0 - - - -1 - - -', '0 - - - 0 - - -', '-2 - - - 0 - - -', '2 - - - -1 - - -'] },
};
// arma los 64 pasos de un tema escrito
function melPasos(d, filas, oct) {
  const tk = filas.join(' ').split(/\s+/).filter(x => x && x !== '|'), out = Array(64).fill(null);
  for (let i = 0; i < tk.length && i < 32; i++) {
    const v = tk[i]; if (v === '-' || v === '.') continue;
    let n = 1; while (tk[i + n] === '-') n++;
    out[i * 2] = { m: degM(d, +v, oct), len: n * 2 };
  }
  return out;
}
{ const _bt = buildTrack; buildTrack = function (d) {
  if (!d.mel) return _bt(d);
  const lead = melPasos(d, d.mel, 1), lead2 = d.mel2 ? melPasos(d, d.mel2, 0) : null, bass = [], arp = [], drum = [], pad = d.pad ? [] : null;
  for (let b = 0; b < 4; b++) { const cd = d.prog[b]; for (let s = 0; s < 16; s++) {
    bass.push(s % 4 === 0 || (d.drum === 2 && s % 2 === 0) ? { m: degM(d, cd + (d.drum === 2 && s % 4 === 2 ? 4 : 0), -1), len: d.drum === 2 ? 1 : 3 } : null);
    arp.push(d.arp && s % 2 === 0 ? { m: degM(d, cd + [0, 2, 4, 7][(s / 2) % 4], 0), len: 1 } : null);
    drum.push(d.drum ? (s % 8 === 0 ? 'k' : s % 8 === 4 ? 's' : (s % 2 === 0 || d.drum === 2) ? 'h' : null) : (s % 16 === 0 ? 'k' : null));
    if (pad) pad.push(s === 0 ? { ms: [degM(d, cd, 0), degM(d, cd + 2, 0), degM(d, cd + 4, 0)], len: 16 } : null);
  } }
  return { lead, lead2, bass, arp, drum, pad, d };
}; }
{ const _at = addTracks; addTracks = function () { Object.assign(TRK2, TEMAS); _at(); }; }
// en las cavernas suena el tema del espíritu que va al frente (se puede apagar en Ajustes)
let MUSESP = true; try { MUSESP = localStorage.getItem('destinoInd_musEsp') !== '0'; } catch (e) { }
function musDunEsp() { const m = MUSESP && typeof curMin === 'function' ? curMin() : null, ty = m && MF[m.f] ? MF[m.f].type : null; return ty && TEMAS['esp_' + ty] ? 'esp_' + ty : null; }
XACTS.musesp = () => { MUSESP = !MUSESP; try { localStorage.setItem('destinoInd_musEsp', MUSESP ? '1' : '0'); } catch (e) { } if (DUN && !boss) setMusic(musDun()); };
{ const _ta = tabAjustes; tabAjustes = function () { return _ta().replace(/(data-a="sfxt">[^<]*<\/button>)/, `$1<button class="btn${MUSESP ? '' : ' sec'}" data-a="musesp">Tema del espíritu en cavernas: ${MUSESP ? 'sí' : 'no'}</button>`); }; }
// si cambias de espíritu dentro de una caverna, cambia la música
{ let ultimo = null; const _um = updMinion; updMinion = function (dt) { _um(dt); if (!DUN || boss || !S) return; const k = musDunEsp(); if (k && k !== ultimo && AU.want !== k && /^(esp_|md)/.test(AU.want || '')) setMusic(k); ultimo = k; }; }
