// ================= zombis y el Conde Morvane =================
// Los enemigos ahora son zombis al servicio del Conde Morvane, un vampiro que apagó la Llama del Alba para que la
// noche no termine nunca. Con su mordida levantó a los muertos y convirtió a los cinco guardianes del valle en sus
// lugartenientes. Los ids y los números no cambian (sirven las partidas y la planilla); cambian nombres, dibujos e historia.
// Los dibujos salen de herramientas/zombis.py (sprites/zombis.json).
const ZNOMBRES = {
  babosa: ['Babosa', 'Zombi reptante'], liebre: ['Liebrecuerno', 'Zombi corredor'], lobo: ['Lobo sombrío', 'Perro zombi'],
  hongo: ['Hongo saltarín', 'Zombi musgoso'], esqueleto: ['Esqueleto', 'Zombi lanzahuesos'], armadura: ['Armadura errante', 'Zombi acorazado'],
  murcielago: ['Murciélago', 'Murciélago de sangre'], golem: ['Gólem de roca', 'Zombi coloso'], salamandra: ['Salamandra', 'Zombi de ceniza'],
  espectro: ['Espectro helado', 'Ánima helada'], yeti: ['Yeti', 'Zombi de las nieves'], escarabajo: ['Escarabajo geoda', 'Zombi geoda'],
  polilla: ['Polilla cenicienta', 'Cuervo podrido'], topo: ['Topo zapador', 'Zombi minero'],
};
const ZJEFES = {
  b1: ['Rey Gelatino', 'Glotón, el Hinchado'], b2: ['Raízmadre', 'La Viuda de las Raíces'], b3: ['Coloso de Caelmor', 'Sir Osario, el Caballero sin Paz'],
  b4: ['Sierpe de Magma', 'Verdugo de Magma'], b5: ['Nivaria, la Dragona Blanca', 'Nivaria, la Dragona sin Muerte'], b6: ['Umbra, el Eco sin Alba', 'Conde Morvane, Señor de la Noche Roja'],
};
// el nombre cambia solo si sigue siendo el de antes: un nombre que pusiste en la planilla se respeta
for (const k in ZNOMBRES) if (EN[k] && (EN[k].n === ZNOMBRES[k][0] || !EN[k].n)) EN[k].n = ZNOMBRES[k][1];
for (const b of BOSSES.concat([FINALB])) if (ZJEFES[b.id] && b.n === ZJEFES[b.id][0]) b.n = ZJEFES[b.id][1];
// escupitajos y huesos en vez de esporas y rayos
{ const SH = { hongo: '#a8e05a', esqueleto: '#efe6cc', salamandra: '#ff7a2a', espectro: '#bfefff', polilla: '#8ad04a' }; for (const k in SH) if (EN[k] && EN[k].shot) EN[k].shot.c = SH[k]; }
FINALB.col = '#d81a3a'; FINALB.minion = 'murcielago'; // el Conde llama a sus murciélagos de sangre
const ZBOSSFX = { dragon: 'sepia(.55) hue-rotate(55deg) saturate(1.25) brightness(.9)' }; // Nivaria, verde y gris de dragona sin muerte

// ---------- historia ----------
STORY.intro = ['Rocco, despierta. Anoche el Conde Morvane, un vampiro que odia el amanecer, apagó la Llama del Alba.',
  'Sin la Llama, la noche no termina: su mordida levantó a los muertos del valle como zombis, y mordió también a los cinco guardianes. Ahora son sus lugartenientes y cerraron con sellos de niebla roja los caminos entre los pueblos.',
  'Cada lugarteniente se llevó un Fragmento de la Llama a lo más hondo de su caverna.'];
STORY.lore = [
  'Hace siglos, los forjadores del valle encendieron la Llama del Alba con cinco reliquias. Mientras ardía, ningún vampiro podía entrar a nuestro valle. Por eso Morvane esperó siglos a que se debilitara.',
  'Las raíces del bosque recuerdan el primer árbol. La guardiana que lo cuidaba quedó clavada a él después de la mordida: ahora la llaman la Viuda de las Raíces.',
  'Caelmor fue el reino que juró proteger la Llama. Su último caballero murió de pie en la muralla, y Morvane lo despertó sin darle paz: Sir Osario.',
  'En estas minas se forjó el brasero de la Llama. El herrero mayor de la fragua cuidaba el fuego; ahora es el Verdugo de Magma y su hacha nunca se enfría.',
  'Nivaria era la guardiana más antigua. Morvane la mordió en su palacio de hielo y su frío de muerta congela las cumbres.',
];
STORY.hint = ['Glotón, el Hinchado, odia el fuego y salta para aplastarte. No te quedes quieto.', 'La Viuda de las Raíces no se mueve, pero llena la sala de espinas. El fuego la quema.',
  'Sir Osario embiste con fuerza; el rayo atraviesa su armadura y la luz lo debilita.', 'El Verdugo de Magma lanza brasas; el hielo lo debilita.', 'Nivaria respira escarcha; el fuego la derrite.'];
STORY.freed = ['Gracias... la mordida de Morvane me había vuelto un muerto con hambre. Toma el fragmento que guardaba y sigue al bosque.',
  'Mis raíces vuelven a respirar y la niebla roja se levanta. El camino a Caelmor ya no tiene sello.',
  'Por fin... descanso. Recuerdo mi juramento. Lleva el fragmento a la Llama, joven, y no dejes que el Conde se lo lleve.',
  'La fragua vuelve a dormir tranquila y mi hacha se enfría. Sube a las cumbres; Nivaria te necesita.',
  'Por fin libre... El santuario está al oeste. El Conde Morvane te esperará allí, Rocco. No mires sus ojos rojos demasiado tiempo.'];
STORY.altar = [['Altar del Alba', 'Colocas los cinco Fragmentos en el brasero y las cinco reliquias a su alrededor.'],
  ['Altar del Alba', 'La Brasa Dormida se enciende, la Semilla brota, la Corona brilla, el Martillo golpea solo y la Lágrima se convierte en lluvia tibia.'],
  ['Conde Morvane', 'Qué conmovedor. Cinco chispas y un muchacho que respira fuerte. Esperé trescientos años esta noche; no vas a quitármela con una fogata.']];
STORY.final = [['Conde Morvane', '¡No! Esa luz... me quema la sangre... ¡esto no es el final de la noche!'],
  ['Llama del Alba', 'La Llama del Alba vuelve a arder, más alta que nunca. Amanece en los cinco pueblos y los zombis caen dormidos para siempre.'],
  ['Anciana Merel', 'Lo lograste, Rocco. Los guardianes descansan, los muertos también, y los caminos están abiertos.'],
  ['Rocco', 'Todavía quedan formas de estilo por aprender. Creo que seguiré un rato más.']];
BINTRO.b1 = [['Glotón, el Hinchado', '¡Más! ¡Tengo hambre! El Conde me prometió que nunca se me iba a acabar la comida... y tú hueles a pan recién hecho.'], ['Rocco', 'Eras el guardián más alegre del valle. Voy a sacarte esa mordida, aunque sea a puñetazos.']];
BINTRO.b2 = [['La Viuda de las Raíces', 'Shhh... las raíces me abrazan y la noche me canta. El Conde dice que así nunca voy a estar sola.'], ['Rocco', 'Recuerda quién eras: la que cuidaba el primer árbol. Aguanta un poco más.']];
BINTRO.b3 = [['Sir Osario', 'POR ORDEN DEL CONDE. NADIE CRUZA. NADIE DESCANSA. NI SIQUIERA YO.'], ['Rocco', 'Entonces vengo a darte el descanso que te quitaron.']];
BINTRO.b4 = [['Verdugo de Magma', 'El Conde me dio un hacha y una lista. Tu nombre está al final, muchacho.'], ['Rocco', 'Pues tacha el tuyo primero.']];
BINTRO.b5 = [['Nivaria', 'Pequeño... ¿vienes a romper la mordida o a quedarte helado junto a mí?'], ['Rocco', 'A romperla. El valle te necesita de vuelta.']];
BINTRO.b6 = [['Conde Morvane', 'Así que tú eres el que respira como amanecer. Qué molesto. Arrodíllate y te dejaré ser mi sirviente favorito.'], ['Rocco', 'Ni de rodillas ni de sirviente. Vengo con la luz de los cinco pueblos.']];
{ const sb = id => SECRETB.find(b => b.id === id);
  const ren = (id, n, intro) => { const b = sb(id); if (b) { b.n = n; b.intro = intro; } };
  ren('sb1', 'Glotón de la Tormenta', [['Glotón de la Tormenta', '¡GLUUUP! ¿Quién pesca bajo MI lluvia? Todo lo que cae al agua es mío.'], ['Rocco', 'Eso no es un pez...']]);
  ren('sb2', 'Sombra de Sir Osario', [['Sombra de Sir Osario', 'Soy la armadura que el Conde dejó sin dueño. La niebla me dice a quién golpear.'], ['Rocco', 'Entonces voy a despejarla.']]);
  ren('sb3', 'Verdugo del Abismo', [['Verdugo del Abismo', 'Llevo mil años esperando bajo la lava. Tu anzuelo me hizo cosquillas.'], ['Rocco', 'Perdón por despertarte... más o menos.']]);
  ren('sb4', 'Reflejo de Morvane', [['Reflejo de Morvane', 'La Llama arde... pero toda luz deja una sombra. Mi sangre quedó en el brasero, muchacho.'], ['Rocco', 'Entonces te venceré otra vez.']]);
  const s4 = sb('sb4'); if (s4) s4.hint = 'El Ermitaño Sol dice que, aun con la Llama encendida, el brasero guarda una gota de sangre del Conde.'; }

// ---------- dibujos ----------
const SPRB = {};
{ const D = typeof ZOMBIS_SPR === 'object' ? ZOMBIS_SPR : {};
  for (const k in D) { const s = D[k], a = new Image(), b = new Image(); a.src = s.src; b.src = s.blanco; const o = { img: a, imgB: b, tam: s.tam, ancla: s.ancla, anims: s.anims };
    if (k.startsWith('jefe:')) SPRB[k.slice(5)] = o; else SPRX[k] = o; } }
function drawSprB(e, s) {
  const fl = e.hurt > 0, im = fl ? s.imgB : s.img; if (!im.complete) return false;
  const mov = Math.hypot(e.x - (e._sx ?? e.x), e.y - (e._sy ?? e.y)) > .02; e._sx = e.x; e._sy = e.y;
  const an = fl ? 'golpe' : e.dazed > 0 || e.frz > 0 ? 'quieto' : e.st && e.st !== 'idle' && e.st !== 'walk' ? 'ataque' : mov ? 'caminar' : 'quieto';
  const [row, n] = s.anims[an] || s.anims.quieto, fr = Math.floor((e.t || 0) * (an === 'ataque' ? 9 : 6)) % n, T_ = s.tam;
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y - (e.z || 0))); if ((e.face || 1) < 0) ctx.scale(-1, 1);
  ctx.drawImage(im, fr * T_, row * T_, T_, T_, -s.ancla[0], -s.ancla[1], T_, T_); ctx.restore(); return true;
}
{ const _db = drawBoss; drawBoss = function (e) {
  const s = SPRB[e.b.kind]; if (s && drawSprB(e, s)) return;
  const fx = ZBOSSFX[e.b.kind]; if (fx && !e.b.hue) { const f0 = ctx.filter; ctx.filter = fx; try { _db(e); } finally { ctx.filter = f0 || 'none'; } return; }
  _db(e); }; }
