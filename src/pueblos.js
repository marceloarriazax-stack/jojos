// ================= pueblos con estilo propio: casas, puestos y gente distinta en cada pueblo =================
// Alba es un pueblo de campo; Aldea Musgosa, de cabañas de troncos en el bosque; Puerto de Caelmor, de
// casas blancas junto al mar; Villa Hondura, de piedra y vigas de mina; Refugio Nivaria, de madera
// oscura bajo la nieve. Cada pueblo tiene además su propia gente que pasea y conversa.
// ---------- aspecto propio de cada personaje de los pueblos ----------
const NPCPAL = {
  merel: { skin: '#e8b996', hair: '#e8e8f0', shirt: '#7a5aa8', acc: '#d9c27a', belt: '#4a3a5a', pants: '#5a4a7a', boots: '#3a2a3a', robe: 1, bun: 1, glasses: 1 },
  tobin: { skin: '#d9a27a', hair: '#3a2a1a', shirt: '#c8963a', acc: '#7a3a2a', belt: '#5a3a22', pants: '#4a4a5a', boots: '#3a2a1a', hat: '#7a3a2a', beard: '#3a2a1a' },
  dalia: { skin: '#c98a62', hair: '#c0503a', shirt: '#5a5a6a', acc: '#3a3a44', belt: '#7a5634', pants: '#3a3a44', boots: '#2a2a33', bun: 1, apron: '#6a4428' },
  ramiro: { skin: '#e0b090', hair: '#d8d8c8', shirt: '#4a7a3a', acc: '#a8c870', belt: '#5a3a22', pants: '#5a4a2a', boots: '#3a2a1a', robe: 1, beard: '#d8d8c8', beardL: 1 },
  nia: { skin: '#a8714f', hair: '#2a1a12', shirt: '#b8603a', acc: '#e8c878', belt: '#4a2a1a', pants: '#6a5a3a', boots: '#3a2a1a', scarf: '#e0b040', bun: 1 },
  brom: { skin: '#d8a070', hair: '#6a3a1a', shirt: '#9a3a2a', acc: '#3a2a1a', belt: '#3a2a1a', pants: '#4a3a2a', boots: '#2a1a12', beard: '#6a3a1a', beardL: 1, hood: '#3a5a2a' },
  ilse: { skin: '#f0c8a8', hair: '#3a3a5a', shirt: '#2f6a8a', acc: '#e8e0c8', belt: '#1a3a4a', pants: '#2a4a6a', boots: '#1a2a3a', robe: 1, bun: 1, scarf: '#e8e0c8' },
  fenn: { skin: '#c88a64', hair: '#8a8a94', shirt: '#6a4a7a', acc: '#e0c060', belt: '#3a2a3a', pants: '#3a3a4a', boots: '#2a2a2a', glasses: 1, hat: '#3a2a4a' },
  tova: { skin: '#8a5a3a', hair: '#1a1010', shirt: '#c8b48a', acc: '#8a6a4a', belt: '#5a3a22', pants: '#5a5a62', boots: '#3a3a3a', bandana: '#d9463a' },
  gus: { skin: '#e0a87a', hair: '#4a4a4a', shirt: '#8a6a3a', acc: '#e8a040', belt: '#3a2a1a', pants: '#4a4a52', boots: '#2a2a2a', hat: '#e8a040', beard: '#4a4a4a' },
  mara: { skin: '#c8906a', hair: '#2a1a1a', shirt: '#5a6a5a', acc: '#d8b060', belt: '#3a2a1a', pants: '#3a3a3a', boots: '#2a2a2a', bandana: '#3a6aa8', apron: '#7a5a3a' },
  orrin: { skin: '#b87a54', hair: '#1a1a1a', shirt: '#3a3a44', acc: '#ff8a3a', belt: '#5a3a22', pants: '#2a2a33', boots: '#1a1a22', beard: '#1a1a1a', beardL: 1, apron: '#5a3a22' },
  sol: { skin: '#f2d2b8', hair: '#f0f0f0', shirt: '#e8e8f0', acc: '#7fb3ff', belt: '#6a7a9a', pants: '#8a9ab8', boots: '#4a4a5a', robe: 1, hood: '#c8d8f0', beard: '#f0f0f0', beardL: 1 },
  kiri: { skin: '#f2c8a8', hair: '#8a4a2a', shirt: '#c84a5a', acc: '#f0f0f0', belt: '#5a3a2a', pants: '#6a5a5a', boots: '#4a3a2a', scarf: '#f0f0f0', bun: 1 },
  hald: { skin: '#e0b090', hair: '#c8a050', shirt: '#4a5a7a', acc: '#c8d0d8', belt: '#3a2a1a', pants: '#3a3a4a', boots: '#2a2a33', beard: '#c8a050', beardL: 1, hood: '#d8e0e8' },
};
// gente que pasea en cada pueblo (no da encargos: conversa sobre su pueblo)
const GENTE = [
  { id: 'rufina', town: 0, n: 'Rufina la panadera', pal: { skin: '#f0c4a0', hair: '#8a5a2c', shirt: '#e8d8b8', acc: '#d86a4a', belt: '#8a5a2c', pants: '#7a5a3a', boots: '#4a3a22', apron: '#ffffff', bun: 1 },
    t: ['El pan sale a la hora de la fogata. Si vuelves de una mazmorra con hambre, aquí hay.', 'El Maestro Tadeo respira tan hondo que se me apaga el horno cuando pasa.', 'Valka casi me rompe la ventana con esa bola de acero. Igual le regalé un pan.'] },
  { id: 'olmo', town: 1, n: 'Olmo el hongüero', pal: { skin: '#d8a070', hair: '#3a2a1a', shirt: '#6a7a3a', acc: '#c8a060', belt: '#4a3a22', pants: '#4a4a2a', boots: '#3a2a1a', hood: '#4a6a2a', beard: '#3a2a1a' },
    t: ['Los hongos rojos con pintas blancas no se comen. Los grises sí, pero saben a calcetín.', 'En el bosque las cabañas se hacen con troncos enteros. Aquí nadie usa piedra.', 'Si te pierdes en el Bosque Susurro, sigue el musgo: siempre crece hacia la aldea.'] },
  { id: 'celia', town: 1, n: 'Celia la curandera', pal: { skin: '#b07a54', hair: '#1a1010', shirt: '#8a4a7a', acc: '#d8b8e0', belt: '#4a2a3a', pants: '#5a3a5a', boots: '#3a2a2a', robe: 1, glasses: 1, scarf: '#7de38f' },
    t: ['Las raíces de la Raízmadre curaban a medio valle. Ojalá vuelvan a ser buenas.', 'Una poción a tiempo vale más que diez en la bolsa.', 'Respirar hondo también cura, aunque Tadeo exagera un poco.'] },
  { id: 'anselmo', town: 2, n: 'Capitán Anselmo', pal: { skin: '#c8906a', hair: '#e8e0d8', shirt: '#2a3a6a', acc: '#e0c060', belt: '#1a1a2a', pants: '#e8e0d0', boots: '#2a1a12', bandana: '#d9463a', beard: '#e8e0d8', beardL: 1 },
    t: ['Treinta años en el mar y nunca vi un esqueleto que supiera nadar.', 'Las casas del puerto son blancas para que se vean desde lejos al volver.', 'Si el viento sopla del sur, el Coloso de Caelmor canta. O canturreaba, antes.'] },
  { id: 'marina', town: 2, n: 'Marina la redera', pal: { skin: '#e8b996', hair: '#1a2a3a', shirt: '#4a8a9a', acc: '#f0f0f0', belt: '#3a2a1a', pants: '#3a4a5a', boots: '#2a2a33', scarf: '#f0e8d0', bun: 1 },
    t: ['Remiendo redes desde que tengo memoria. La mejor red no atrapa todo: deja pasar lo pequeño.', 'Los peces se esconden de los rayos. Cuando hay tormenta, mejor pesca en el río.', '¿Esa esfera tuya vuelve sola? Me vendría bien para recuperar anzuelos.'] },
  { id: 'tito', town: 3, n: 'Tito el aprendiz', pal: { skin: '#e0a87a', hair: '#3a2a1a', shirt: '#7a5a3a', acc: '#e8a040', belt: '#3a2a1a', pants: '#4a4a52', boots: '#2a2a2a', hat: '#e8a040', lamp: 1 },
    t: ['¡Mi primer casco con lámpara! El capataz dice que no lo pierda o me lo descuenta.', 'En Hondura las casas son de piedra, como la mina. Así aguantan los temblores.', 'Dicen que la Sierpe de Magma nada en la lava como yo en el río.'] },
  { id: 'corina', town: 3, n: 'Abuela Corina', pal: { skin: '#f0c8a8', hair: '#c8c8d0', shirt: '#5a3a5a', acc: '#c8a8d0', belt: '#3a2a3a', pants: '#4a3a4a', boots: '#2a2a2a', robe: 1, glasses: 1, bun: 1, scarf: '#a85a6a' },
    t: ['Mi marido abrió el primer túnel de esta villa. Sesenta años picando piedra.', 'Las vigas de madera en las paredes no son adorno: sostienen la casa cuando la tierra se mueve.', 'Tómate un té de jengibre antes de bajar a la mina. Abre el pecho.'] },
  { id: 'bruma', town: 4, n: 'Bruma la trampera', pal: { skin: '#e8c8b0', hair: '#4a3a2a', shirt: '#8a6a4a', acc: '#f0f0f0', belt: '#3a2a1a', pants: '#5a4a3a', boots: '#3a2a1a', hood: '#f0f0f0', scarf: '#c84a4a' },
    t: ['Si oyes crujir el hielo bajo tus pies, no corras: camina suave.', 'Aquí los techos son empinados para que la nieve resbale. Si no, se hunden.', 'Los espectros de las cumbres odian el fuego. Igual que yo odio el frío.'] },
  { id: 'nestor', town: 4, n: 'Néstor el ermitaño joven', pal: { skin: '#f2d2b8', hair: '#3a3a4a', shirt: '#3a5a8a', acc: '#c8d8f0', belt: '#2a3a5a', pants: '#4a5a7a', boots: '#2a2a3a', robe: 1, beard: '#3a3a4a' },
    t: ['El Ermitaño Sol me enseña a meditar en la nieve. Llevo tres días sin sentir los pies.', 'Dicen que en Alba hay un maestro que respira tan hondo que derrite la escarcha.', 'La Dragona Blanca no siempre fue mala. Antes cuidaba estas montañas.'] },
];
// ---------- maestros de estilo en Alba ----------
const MAESTROS = [
  { id: 'tadeo', town: 0, n: 'Maestro Tadeo', est: 'aliento', pal: { skin: '#c88a5a', hair: '#c88a5a', shirt: '#d8782a', acc: '#ffd27a', belt: '#7a3a1a', pants: '#8a4a1a', boots: '#3a2a1a', robe: 1, beard: '#f0f0f0', beardL: 1 }, spot: [5, -4] },
  { id: 'valka', town: 0, n: 'Valka la Lanzadora', est: 'orbita', pal: { skin: '#e8b996', hair: '#c8402a', shirt: '#4a5a6a', acc: '#c8d0d8', belt: '#2a2a33', pants: '#2a2a33', boots: '#1a1a22', bun: 1, scarf: '#e0a040' }, spot: [-4, 6] },
];
function freeSpot(t, prefs) {
  const busy = (x, y) => npcs.some(n => Math.abs(n.x - (x * 16 + 8)) < 26 && Math.abs(n.y - (y * 16 + 12)) < 26) || (BSPOTS[t.i] && BSPOTS[t.i].some(s => Math.abs(s[0] - x) < 4 && Math.abs(s[1] - y) < 4));
  const ok = (x, y) => inb(x, y) && !solidT(x, y) && !O[idx(x, y)] && !solidT(x, y + 1) && !busy(x, y) && TOWNMAP[idx(x, y)] === t.i + 1;
  for (const [dx, dy] of prefs) if (ok(t.x + dx, t.y + dy)) return [(t.x + dx) * 16 + 8, (t.y + dy) * 16 + 12];
  for (let r = 3; r < 9; r++) for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, x = Math.round(t.x + Math.cos(a) * r), y = Math.round(t.y + Math.sin(a) * r * .8); if (ok(x, y)) return [x * 16 + 8, y * 16 + 12]; }
  return [(t.x + 2) * 16 + 8, (t.y + 4) * 16 + 12];
}
function addTownsfolk() {
  for (const n of npcs) if (NPCPAL[n.id]) n.pal = Object.assign({}, NPCPAL[n.id]);
  for (const m of MAESTROS) { if (npcs.some(n => n.id === m.id)) continue; const t = TOWNS[m.town], p = freeSpot(t, [m.spot, [m.spot[0] + 1, m.spot[1]], [m.spot[0], m.spot[1] + 1], [m.spot[0] - 1, m.spot[1]]]); npcs.push({ id: m.id, role: 'maestro', est: m.est, town: m.town, n: m.n, x: p[0], y: p[1], dir: 0, pal: m.pal, npc: true, hx: p[0], hy: p[1], t: rnd() * 3, fr: 0 }); }
  for (const g of GENTE) { if (npcs.some(n => n.id === g.id)) continue; const t = TOWNS[g.town], p = freeSpot(t, [[-3, 4], [4, -5], [-6, 1], [6, 1], [0, -6], [2, 6]]); npcs.push({ id: g.id, role: 'gente', lines: g.t, town: g.town, n: g.n, x: p[0], y: p[1], dir: 0, pal: g.pal, npc: true, hx: p[0], hy: p[1], t: rnd() * 3, fr: 0, wander: 1 }); }
}
// ---------- conversaciones ----------
{ const _talk = talk; talk = function (n) {
  if (n.role === 'maestro') { TALKN = null; maestroTalk(n); return; }
  if (n.role === 'gente') { TALKN = null; dialog([{ n: n.n, t: pick(n.lines) }]); return; }
  if (n.role === 'smith' && !questTalk(n)) { TALKN = n; herreroTalk(n); return; }
  _talk(n);
}; }
function herreroTalk(n) {
  const nm = n.n, ti = n.town, pages = [];
  if (ti === 0 && !S.dalia) { S.dalia = true; addItem('afilar', 1); pages.push({ n: nm, t: 'Así que tú eres Rocco, el que pelea sin armas. Toma esta Piedra de afilar igual: frotada en los nudillos también sirve, créeme.' }); }
  pages.push({ n: nm, t: 'Tus estilos suben de nivel cada vez que golpeas. Cada nivel te da un punto de mejora para fundir un material: piedras, ascuas, cristales...' });
  pages.push({ n: nm, t: 'Cuando un estilo cumple el nivel y los atributos que pide, evoluciona a una forma nueva del árbol y conserva todo lo ganado. Y no se desgasta nunca: eso es lo bueno de no usar espada.', o: [['Ver el árbol', () => openMenu('arbol')], ['Mis estilos', () => openMenu('armas')], ['Gracias', null]] });
  dialog(pages);
}
function maestroTalk(n) {
  const nm = n.n, ya = !!sty()[n.est];
  if (n.est === 'aliento') {
    if (!ya) {
      dialog([
        { n: nm, t: 'Tú eres el muchacho del espíritu en la espalda. Peleas con los puños, pero respiras como un pajarito asustado.' },
        { n: nm, t: 'Escucha: el aire que entra hondo llega a la sangre, y la sangre llega a los puños. Eso es el Aliento del Alba. Respira conmigo... uno... dos...' },
        { n: 'Rocco', t: '(Un calor dorado sube desde el pecho hasta los nudillos.) ¡Whoa! ¿Qué fue eso?' },
        { n: nm, t: 'Tu barra de Aliento, la dorada. Se llena sola cuando respiras, más rápido si te quedas quieto, y con cada golpe que das. Mientras más llena, más fuerte pegas, más rápido corres y menos te duelen los golpes.' },
        { n: nm, t: 'Si te pegan, pierdes el aire. Y cuando tengas aliento de sobra, mantén Atacar y suelta: el Puño del Alba golpea con luz, quema a los muertos y te devuelve un poco de vida.' },
        { n: nm, t: 'Tus puños tienen su propio árbol, como cualquier arte. Fúndeles materiales y evolucionarán. Ahora ve, y no olvides respirar.' },
      ], () => { sfx('evo'); for (let i = 0; i < 3; i++) burst(P.x, P.y - 9, '#ffe9a0', 20); ringFx(P.x, P.y - 9, '#ffe9a0', 26, .4); banner('Aliento del Alba', '¡Aprendiste a respirar como un maestro!'); });
      ensenar('aliento'); return;
    }
    const t = wTier('aliento'), tips = ['Respirar quieto llena el aliento casi el doble de rápido. Entre golpe y golpe, para un segundo.', 'El Puño del Alba gasta 35 de aliento. Con la barra llena puedes lanzar dos seguidos.', 'Los esqueletos y los espectros le temen a la luz. Ahí el Puño del Alba vale doble.', 'Un Té de jengibre llena el aliento de golpe. Tobin los vende.'];
    dialog([{ n: nm, t: (t >= 3 ? 'Tu aliento ya es más hondo que el mío. Casi. ' : t >= 1 ? 'Bien, tu respiración ya no tiembla. ' : '') + pick(tips), o: [['Respirar con el maestro', () => { P.al = 100; ringFx(P.x, P.y - 9, '#ffe9a0', 22, .35); toast('Tu aliento se llena por completo'); }], ['Ver el árbol del Aliento', () => { treeType = 'aliento'; const i = S.weapons.findIndex(w => node(w).type === 'aliento'); if (i >= 0) menuW = i; openMenu('arbol'); treeType = 'aliento'; if (i >= 0) { menuW = i; menuNode = S.weapons[i].id; } renderMenu(); }], ['Gracias', null]] }]);
    return;
  }
  if (!ya) {
    dialog([
      { n: nm, t: '¿Tú eres Rocco? Ven, mira esto. (Valka lanza una esfera de acero que zumba, atraviesa tres botellas y vuelve sola a su mano.)' },
      { n: nm, t: 'No es magia: es el giro. Si la esfera gira bien, el aire la empuja de vuelta. Atraviesa a todo lo que se ponga en el camino, a la ida y a la vuelta.' },
      { n: 'Rocco', t: '¿Y me vas a enseñar así, sin más?' },
      { n: nm, t: 'Te vi pelear con babosas usando los puños. Me dio pena. Toma: esta Bola de Hierro es tuya.' },
      { n: nm, t: 'Toca Atacar para lanzarla: busca sola al enemigo más cercano. Mantén Atacar y suelta para que se quede girando en el extremo, moliendo todo lo que toque. Y de paso deshace los disparos enemigos.' },
      { n: nm, t: 'Para cambiar entre tus puños y la esfera, toca el botón Estilo, a la derecha, o la tecla X. La esfera también tiene su árbol: más giro, más alcance, más daño.' },
    ], () => { sfx('chest'); banner('Órbita de Acero', '¡Ahora lanzas la esfera! El botón Estilo te devuelve a los puños'); });
    ensenar('orbita'); return;
  }
  const tips = ['Lánzala y muévete: la esfera vuelve a ti, estés donde estés.', 'Cargada, gira un rato en el extremo. Ponla justo encima de un jefe y rompe su guardia.', 'A la vuelta también pega. Párate detrás de los enemigos y que la esfera los atraviese dos veces.', 'Funde Plumas de céfiro en la esfera y la lanzarás más seguido.'];
  dialog([{ n: nm, t: pick(tips), o: [['Ver el árbol de la Órbita', () => { const i = S.weapons.findIndex(w => node(w).type === 'orbita'); openMenu('arbol'); treeType = 'orbita'; if (i >= 0) { menuW = i; menuNode = S.weapons[i].id; } renderMenu(); }], ['Gracias', null]] }]);
}
function ensenar(est) {
  if (est === 'aliento') { S.styl = Object.assign({}, S.styl, { aliento: 1 }); P.al = 100; S.seen.aliento0 = 1; }
  else { if (!hasSty('orbita')) S.weapons.push(newWeapon('orbita0')); S.styl = Object.assign({}, S.styl, { orbita: 1 }); S.seen.orbita0 = 1; S.eq = S.weapons.findIndex(w => node(w).type === 'orbita'); menuW = S.eq; }
  saveGame();
}
function drawMaestrosFx() {
  for (const n of npcs) {
    if (n.id === 'tadeo') { if ((T * 4 | 0) % 2 === 0) { const a = T * 1.5; R(n.x + Math.cos(a) * 8, n.y - 14 + Math.sin(a * 2) * 4, 1, 1, '#ffe9a0'); R(n.x - Math.cos(a) * 7, n.y - 10 - Math.sin(a * 2) * 3, 1, 1, '#fff6d8'); } }
    else if (n.id === 'valka') { const a = T * 4, bx = n.x + Math.cos(a) * 7, by = n.y - 10 + Math.sin(a) * 3; drawBola(bx, by, 2, T * 8, '#e0a040', false); }
  }
}
// ---------- detalles nuevos en los personajes ----------
function humExtra(ox, oy, dir, pal, c) {
  if (pal.hood) { R(ox, oy - 2, 8, 3, c('hood')); if (dir !== 3) { R(ox, oy, 1, 5, c('hood')); R(ox + 7, oy, 1, 5, c('hood')); } else R(ox, oy, 8, 5, c('hood')); }
  if (pal.bandana) { R(ox + 1, oy - 1, 6, 2, c('bandana')); if (dir === 1) R(ox + 7, oy, 1, 2, c('bandana')); else if (dir === 2) R(ox, oy, 1, 2, c('bandana')); }
  if (pal.beard && dir !== 3) { if (dir === 0) R(ox + 1, oy + 4, 6, pal.beardL ? 3 : 2, c('beard')); else R(dir === 1 ? ox + 1 : ox + 4, oy + 4, 3, pal.beardL ? 3 : 2, c('beard')); }
  if (pal.scarf) R(ox + 1, oy + 6, 6, 1, c('scarf'));
  if (pal.apron && dir === 0) R(ox + 2, oy + 7, 4, 6, c('apron'));
  if (pal.glasses && dir === 0) { R(ox + 1, oy + 3, 2, 1, '#d8e8f8'); R(ox + 5, oy + 3, 2, 1, '#d8e8f8'); R(ox + 3, oy + 3, 2, 1, '#3a3a44'); }
  if (pal.lamp && dir !== 3) R(ox + 3, oy - 3, 2, 1, '#fff6a0');
}
// ---------- casas con el estilo de cada pueblo ----------
const HSPR = {};
const TPAL = [
  { muro: ['#e6d2a8', '#d8c294', '#f0dfba'], viga: '#7a5634', techos: [['#c0503a', '#9b3e2c', '#de6e52'], ['#4a6fb3', '#3a5a96', '#6a8fd0'], ['#5a8a3a', '#466e2c', '#7aa85a'], ['#8a5a2c', '#6e4826', '#a8783e']] },
  { muro: ['#8a5a2c', '#6e4826', '#a06a34'], viga: '#4a2e1a', techos: [['#5a8a3a', '#3f6a2a', '#8ab85a'], ['#6a8a3a', '#4a6a2a', '#9ac05a'], ['#c8a050', '#a8803a', '#e0c070'], ['#4a7a4a', '#2f5a34', '#7aa86a']] },
  { muro: ['#f0ece0', '#e0dccc', '#ffffff'], viga: '#2f6a8a', techos: [['#2f8a9a', '#1f6a7a', '#5ab0c0'], ['#3a5a9a', '#2a4078', '#5a7ac0'], ['#d86a4a', '#b04a34', '#f08a6a'], ['#2f8a9a', '#1f6a7a', '#5ab0c0']] },
  { muro: ['#8a8a90', '#74747a', '#a0a0a8'], viga: '#5a3a22', techos: [['#4a4a5a', '#34343f', '#6a6a7a'], ['#5a4a4a', '#3f3434', '#7a6a6a'], ['#4a5060', '#343a46', '#6a7080'], ['#6a5a4a', '#4a3f34', '#8a7a6a']] },
  { muro: ['#5a3a2a', '#4a2e20', '#6e4836'], viga: '#2a1a12', techos: [['#8a3a3a', '#6a2a2a', '#a85a5a'], ['#3a4a6a', '#2a3450', '#5a6a8a'], ['#6a4a7a', '#4a3458', '#8a6a9a'], ['#8a3a3a', '#6a2a2a', '#a85a5a']] },
];
function houseSpr(h) {
  const ti = h ? h[3] : 0, v = h ? h[4] : 0, key = ti + '_' + v; if (HSPR[key]) return HSPR[key];
  if (ti === 0 && v < 2) return (HSPR[key] = OSPR[8][h[2]]);
  const c = mk(48, 50), q = painter(c, 700 + ti * 10 + v), tp = TPAL[ti], roof = tp.techos[v % tp.techos.length], [m0, m1, m2] = tp.muro;
  q.ell(24, 47, 23, 3, 'rgba(0,0,0,.25)');
  // paredes
  q.rect(3, 22, 42, 26, m0);
  if (ti === 1) { for (let y = 23; y < 48; y += 3) { q.rect(3, y, 42, 1, m1); q.p(3, y + 1, m2); q.p(44, y + 1, m2); } q.rect(2, 22, 2, 26, m1); q.rect(44, 22, 2, 26, m1); }
  else if (ti === 3) { for (let y = 22; y < 48; y += 4) for (let x = 3 + ((y / 4) % 2) * 3; x < 45; x += 7) { q.rect(x, y, 6, 3, x % 2 ? m0 : m2); q.rect(x, y + 3, 7, 1, m1); } q.rect(3, 22, 2, 26, tp.viga); q.rect(43, 22, 2, 26, tp.viga); q.rect(3, 22, 42, 2, tp.viga); }
  else if (ti === 2) { q.speck([m1, m2], 30, 42, 24, 3, 23); q.rect(3, 46, 42, 2, '#c8c0a8'); q.rect(3, 35, 42, 1, tp.viga); }
  else if (ti === 4) { for (let x = 3; x < 45; x += 4) q.rect(x, 22, 1, 26, m1); q.rect(3, 22, 2, 26, tp.viga); q.rect(43, 22, 2, 26, tp.viga); }
  else { q.speck([m1, m2], 40, 42, 24, 3, 23); q.rect(3, 22, 2, 26, tp.viga); q.rect(43, 22, 2, 26, tp.viga); q.rect(3, 34, 42, 2, tp.viga); }
  // techo
  if (ti === 4) { // empinado y nevado, con carámbanos
    for (let y = 0; y < 24; y++) { const w = Math.min(25, 2 + y * 1.05); q.rect(24 - w, y, w * 2, 1, y % 3 === 2 ? roof[1] : roof[0]); }
    for (let y = 0; y < 14; y++) { const w = Math.min(25, 2 + y * 1.05); q.rect(24 - w, y, w * 2, 1, y > 11 ? '#d8e8f4' : '#f4f8fc'); }
    q.rect(0, 22, 48, 2, '#e8f2f8'); for (let x = 2; x < 46; x += 3) q.rect(x, 24, 1, 2 + (x % 2), '#bfe6ff');
  } else if (ti === 2) { // tejas en franjas, alero recto
    for (let y = 6; y < 24; y++) { const w = Math.min(25, 12 + (y - 6) * .8); q.rect(24 - w, y, w * 2, 1, (y >> 1) % 2 ? roof[0] : roof[2]); }
    q.rect(0, 22, 48, 2, roof[1]); q.rect(10, 4, 28, 2, roof[1]);
  } else if (ti === 1) { // paja con musgo
    for (let y = 2; y < 24; y++) { const w = Math.min(26, 8 + y * 1.1); q.rect(24 - w, y, w * 2, 1, roof[0]); }
    q.speck([roof[1], roof[2], '#c8b060'], 120, 46, 20, 1, 3); q.rect(0, 22, 48, 2, roof[1]);
    for (let x = 1; x < 47; x += 2) q.p(x, 24, roof[1]);
  } else if (ti === 3) { // pizarra
    for (let y = 2; y < 24; y++) { const w = Math.min(25, 7 + y * 1.1); q.rect(24 - w, y, w * 2, 1, roof[0]); if (y % 3 === 0) for (let x = 24 - w; x < 24 + w; x += 4) q.p(x + (y % 2) * 2, y, roof[1]); }
    q.rect(0, 22, 48, 2, roof[1]);
  } else {
    for (let y = 0; y < 24; y++) { const w = Math.min(25, 6 + y * 1.2); q.rect(24 - w, y, w * 2, 1, y % 4 === 3 ? roof[1] : roof[0]); q.p(24 - w, y, roof[2]); }
    q.rect(0, 22, 48, 2, roof[1]);
  }
  // chimenea
  const chx = v % 2 ? 10 : 33;
  if (ti !== 2) { q.rect(chx, ti === 4 ? 2 : 0, 5, 9, ti === 3 ? '#5a5a62' : '#8a7f74'); q.rect(chx, ti === 4 ? 2 : 0, 5, 2, ti === 4 ? '#f4f8fc' : '#5f564e'); }
  // puerta
  const door = ti === 2 ? '#2f6a8a' : ti === 3 ? '#4a3a2a' : ti === 4 ? '#3a2416' : ti === 1 ? '#5a3a1a' : '#6b4428';
  if (ti === 1) { q.ell(24, 40, 5, 6, door); q.rect(19, 40, 11, 8, door); } else q.rect(20, 36, 9, 12, door);
  q.rect(20, 36, 9, 1, shade(door, -.3)); q.p(27, 42, '#ffcf4a');
  // ventanas
  for (const wx of [8, 33]) {
    if (ti === 2) { q.ell(wx + 4, 30, 3, 3, tp.viga); q.ell(wx + 4, 30, 2, 2, '#8fd0ff'); q.p(wx + 3, 29, '#d6f0ff'); }
    else if (ti === 1) { q.ell(wx + 4, 30, 3, 3, '#4a2e1a'); q.ell(wx + 4, 30, 2, 2, '#ffd27a'); }
    else { q.rect(wx, 27, 8, 6, ti === 3 ? '#3a3a44' : '#5a3a22'); q.rect(wx + 1, 28, 6, 4, ti === 4 ? '#ffd27a' : '#8fd0ff'); q.rect(wx + 1, 28, 2, 2, ti === 4 ? '#fff0b0' : '#d6f0ff'); q.rect(wx, 33, 8, 1, tp.viga); }
  }
  // detalles de cada pueblo
  if (ti === 0) { q.rect(7, 34, 10, 2, '#7a5634'); for (let x = 8; x < 17; x += 2) q.p(x, 33, ['#ff7a9a', '#ffe14a', '#ffffff'][x % 3]); }
  if (ti === 1) { q.rect(41, 41, 3, 7, '#e8dcc8'); q.ell(42, 41, 4, 2, '#d9463a'); q.p(41, 40, '#ffffff'); q.p(43, 41, '#ffffff'); }
  if (ti === 2) { q.rect(36, 37, 6, 6, '#8a5a2c'); q.ell(39, 40, 2, 2, '#e8e0c8'); for (let x = 4; x < 44; x += 6) q.p(x, 36, '#c8a060'); }
  if (ti === 3) { q.rect(16, 37, 2, 4, '#3a2a1a'); q.rect(15, 38, 4, 3, '#ffb238'); q.p(16, 39, '#fff0b0'); q.rect(31, 44, 8, 4, '#5a5a62'); q.rect(31, 44, 8, 1, '#8a8a90'); }
  if (ti === 4) { q.rect(36, 40, 7, 8, '#6a4a2a'); for (let y = 41; y < 48; y += 2) q.rect(36, y, 7, 1, '#8a6a3a'); q.rect(36, 39, 7, 1, '#f4f8fc'); }
  return (HSPR[key] = { c, dx: 0, dy: -34 });
}
// ---------- puestos del mercader con los colores de cada pueblo ----------
const STSPR = {};
const STCOL = [['#d9463a', '#fff3e0', '#9b3e2c'], ['#5a8a3a', '#f0e8c8', '#3f6a2a'], ['#2f6a9a', '#ffffff', '#1f4a7a'], ['#d8782a', '#3a3a44', '#9a5a1a'], ['#7a4a9a', '#f4f8fc', '#5a3478']];
function stallSpr(ti) {
  ti = clamp(ti | 0, 0, 4); if (STSPR[ti]) return STSPR[ti];
  const [a, b, d] = STCOL[ti], c = mk(32, 30), q = painter(c, 640 + ti);
  q.ell(16, 28, 15, 2, 'rgba(0,0,0,.25)'); q.rect(3, 6, 2, 20, '#6e4826'); q.rect(27, 6, 2, 20, '#6e4826');
  for (let i = 0; i < 8; i++) q.rect(1 + i * 4, 3, 4, 7, i % 2 ? b : a); q.rect(1, 9, 32, 1, d);
  if (ti === 4) q.rect(1, 2, 31, 2, '#f4f8fc');
  q.rect(2, 17, 28, 10, '#9b6a3c'); q.rect(2, 17, 28, 2, '#b07c48');
  const goods = [['#ff9e8f', '#7de38f', '#ffe14a'], ['#d9463a', '#c8a060', '#7de38f'], ['#8fd0ff', '#e8e0c8', '#ff9e8f'], ['#ffb238', '#9a9aa8', '#c8b48a'], ['#d8e8f4', '#ff9e8f', '#c8a8e0']][ti];
  q.rect(6, 14, 5, 3, goods[0]); q.rect(13, 14, 4, 3, goods[1]); q.rect(19, 13, 6, 4, goods[2]); q.p(21, 13, '#fff');
  return (STSPR[ti] = { c, dx: 0, dy: -14 });
}
// signo de exclamación sobre el maestro mientras no te haya enseñado su estilo
{ const _qm = questMark; questMark = function (n) {
  if (S && n.role === 'maestro' && !sty()[n.est]) { const b = Math.round(Math.sin(T * 5)), x = Math.round(n.x), y = Math.round(n.y) - 30 + b; R(x - 2, y - 1, 5, 9, '#1a1410'); R(x - 1, y, 3, 7, '#ffe14a'); R(x, y + 1, 1, 3, '#1a1410'); R(x, y + 5, 1, 1, '#1a1410'); return; }
  _qm(n);
}; }
