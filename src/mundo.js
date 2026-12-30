// ================= el mundo del Eclipse: cinco países y una historia nueva =================
// El terreno caminable es el mismo de siempre (sirven las partidas guardadas), pero cada región se pinta con su
// país: Inglaterra (páramos con niebla y lápidas), Japón (bambú, cerezos y faroles), Italia (ruinas de mármol y
// un puerto de canales), Egipto (desierto con palmeras y una pirámide) y Estados Unidos (un pueblo minero bajo
// la nieve). Al noroeste está la Ciudadela del Eclipse. Además, en cada país hay una aldea nueva.
// La historia: Leandro Valente, el padre de Rocco, desapareció en Egipto hace diez años. Ahora la Orden del
// Eclipse caza a quienes llevan un espíritu, y su líder enmascarado, el Sol Negro, quiere apagar el sol.
// Los ids de todo (enemigos, jefes, pueblos, gente) no cambian; cambian nombres, dibujos y textos.

// ---------- regiones ----------
const PAIS = ['Inglaterra', 'Japón', 'Italia', 'Egipto', 'Estados Unidos', 'La Ciudadela'];
const regAt = (tx, ty) => (ty < 0 || ty >= WH || tx < 0 || tx >= MW) ? -1 : cellReg(tx, ty);
const regAqui = () => DUN ? -1 : regAt(clamp(P.x / 16 | 0, 0, MW - 1), clamp(P.y / 16 | 0, 0, MH - 1));

Object.assign(ZONES.pueblo, { n: 'Wexmoor' });
Object.assign(ZONES.pradera, { n: 'Páramos de Wexmoor', s: 'Inglaterra · nivel recomendado 1 a 5' });
Object.assign(ZONES.bosque, { n: 'Bosque de Bambú de Kiriyama', s: 'Japón · nivel recomendado 5 a 9' });
Object.assign(ZONES.ruinas, { n: 'Ruinas de Vallombra', s: 'Italia · nivel recomendado 9 a 13' });
Object.assign(ZONES.cueva, { n: 'Desierto de Khemaru', s: 'Egipto · nivel recomendado 13 a 17' });
Object.assign(ZONES.cumbres, { n: 'Sierra de Silver Creek', s: 'Estados Unidos · nivel recomendado 17 a 22' });
Object.assign(ZONES.santuario, { n: 'Ciudadela del Eclipse', s: 'El final del camino' });
Object.assign(DNAMES, { 1: 'Catacumbas de Saint Hollow', 2: 'Cueva de los Mil Faroles', 3: 'Cisternas del Emperador', 4: 'Pirámide del Rey sin Rostro', 5: 'Mina de Plata Maldita' });
[['Reloj de Bolsillo Detenido', 'El reloj de tu padre, Leandro Valente. Se detuvo a las 3:17, la hora exacta del último eclipse.'],
 ['Farol de Papel Eterno', 'Un farol que alumbra sin fuego. Los monjes de Kagerō dicen que ninguna sombra puede apagarlo.'],
 ['Moneda del Emperador Hundido', 'Una moneda de oro con dos caras: en una, un sol; en la otra, un sol negro.'],
 ['Escarabajo de Lapislázuli', 'Lo tenía tu padre en la mano cuando salió de la pirámide. Late despacio, como un corazón dormido.'],
 ['Pepita del Primer Amanecer', 'Una pepita de plata que brilla sola. Dicen que se formó con la luz del primer día del mundo.']].forEach(([n, d], i) => { if (RELICS[i]) Object.assign(RELICS[i], { n, d }); });

// pueblos: los ids de la gente no cambian (amistad y encargos se guardan por id)
const TOWNN = [
  ['Wexmoor', 'Inglaterra · la ciudad de la niebla', ['Lady Ophelia Thorne', 'Barnaby el tendero', 'Agnes la herrera']],
  ['Hanagiri', 'Japón · el pueblo de los faroles', ['Anciana Tsuru', 'Kenta el buhonero', 'Masa la forjadora']],
  ['Porto Veraldi', 'Italia · el puerto de los canales', ['Donna Lucrezia', 'Enzo el anticuario', 'Gianna la fundidora']],
  ['Khemaru', 'Egipto · la ciudad de las estatuas', ['Sacerdotisa Neferu', 'Tariq el mercader', 'Hapu el orfebre']],
  ['Silver Creek', 'Estados Unidos · el pueblo de la plata', ['Sheriff Martha Cole', 'Ezra el almacenero', 'Big Jo la herrera']],
];
TOWNS.forEach((t, i) => { const d = TOWNN[i]; if (!d) return; t.n = d[0]; t.sub = d[1]; d[2].forEach((nm, k) => { if (t.npc[k]) t.npc[k][2] = nm; }); });

// ---------- enemigos: los Eclipsados, con la forma de cada país ----------
const ENOMBRES = {
  babosa: 'Reptante del páramo', liebre: 'Deshollinador eclipsado', polilla: 'Cuervo de la abadía',
  lobo: 'Komainu de piedra', hongo: 'Ronin eclipsado',
  esqueleto: 'Legionario de hueso', armadura: 'Gladiador de bronce', topo: 'Excavador perdido',
  murcielago: 'Murciélago de la tumba', golem: 'Momia colosal', salamandra: 'Sacerdote momia', escarabajo: 'Guardián de lapislázuli',
  espectro: 'Fantasma minero', yeti: 'Leñador congelado',
};
{ const viejos = new Set(Object.values(ZNOMBRES).flat());
  for (const k in ENOMBRES) if (EN[k] && (!EN[k].n || viejos.has(EN[k].n))) EN[k].n = ENOMBRES[k];
  const SH = { hongo: '#e8e8ff', esqueleto: '#f3ecd8', salamandra: '#ff8a2a', espectro: '#d8f4ff', polilla: '#b0a0c8' };
  for (const k in SH) if (EN[k] && EN[k].shot) EN[k].shot.c = SH[k]; }

// ---------- los Heraldos del Eclipse y el Sol Negro ----------
const HERALDOS = {
  b1: 'Barón Glouster, el Insaciable', b2: 'Yoru, la Dama del Cerezo Negro', b3: 'Centurión de Hierro',
  b4: 'Embalsamador de Khemaru', b5: 'Alaplata, la Dragona de la Mina', b6: 'Nadir, el Sol Negro',
};
{ const viejos = new Set(Object.values(ZJEFES).flat());
  for (const b of BOSSES.concat([FINALB])) if (HERALDOS[b.id] && (!b.n || viejos.has(b.n))) b.n = HERALDOS[b.id]; }
FINALB.col = '#f0c040';
ZBOSSFX.dragon = 'saturate(.55) brightness(1.08) hue-rotate(-8deg)'; // Alaplata: blanca y plateada
{ const sb = id => SECRETB.find(b => b.id === id);
  const ren = (id, o) => { const b = sb(id); if (b) Object.assign(b, o); };
  ren('sb1', { n: 'Barón de la Marea', where: 'Páramos de Wexmoor', hint: 'Molly la panadera dice que en días de lluvia algo con sombrero de copa muerde los anzuelos del páramo.',
    intro: [['Barón de la Marea', '¡Ajá, un pescador! ¿Sabías que el Barón Glouster tenía un hermano gemelo? Yo me comí el barco en que venía.'], ['Rocco', 'Eso explica el sombrero mojado...']] });
  ren('sb2', { n: 'Sombra del Centurión', where: 'Ruinas de Vallombra', hint: 'El profesor Rinaldi jura que en las ruinas, de noche y con niebla, una armadura vacía sigue marchando.',
    intro: [['Sombra del Centurión', 'El Centurión se rindió. Yo soy la parte de él que nunca lo hará.'], ['Rocco', 'Entonces te gano a ti también.']] });
  ren('sb3', { n: 'Embalsamador del Abismo', where: 'Desierto de Khemaru', hint: 'Kafele el aguador cuenta que los que pescan en la arena hirviente a veces sacan algo que no es un pez.',
    intro: [['Embalsamador del Abismo', 'Mil años enterrado bajo la arena hirviente... y tu anzuelo me hizo cosquillas.'], ['Rocco', 'Perdón por despertarte... más o menos.']] });
  ren('sb4', { n: 'Reflejo del Sol Negro', where: 'Ciudadela del Eclipse', hint: 'La Sheriff Martha dice que, aun con el sol de vuelta, el altar de la Ciudadela proyecta una sombra que no debería estar ahí.',
    intro: [['Reflejo del Sol Negro', 'Nadir se fue... pero toda luz deja una sombra. Y yo me quedé en el altar.'], ['Rocco', '¡Entonces te apago otra vez!']] }); }

// ---------- historia ----------
STORY.intro = [
  '¡Rocco! Despierta y no hagas ruido. Hay hombres con máscaras negras alrededor de la casa.',
  'Son la Orden del Eclipse. Hace diez años que cazan, en cinco países, a quienes llevan un espíritu de combate. Esta noche vinieron por el tuyo.',
  'Hace diez años tu padre, Leandro Valente, desapareció en una excavación en Egipto. Esa misma semana empezaron las desapariciones. Nunca creí que fuera casualidad.',
  'Su líder se hace llamar el Sol Negro. Tiene cinco Heraldos, cada uno con un espíritu robado, y cerró los caminos entre los países con sellos de sombra. Cada Heraldo guarda un Fragmento del Alba en lo más hondo de su caverna.',
  'Con seis espíritus, el Sol Negro podrá apagar el sol para siempre. Ya tiene cinco. El sexto... lo llevas en la espalda.'];
STORY.lore = [
  'Fui compañera de expedición de tu padre. Juntos fundamos los Vigilantes del Alba, para proteger a los portadores de espíritus. Las Catacumbas de Saint Hollow guardan al primer Heraldo: el Barón Glouster, que se come todo lo que brilla.',
  'En la Cueva de los Mil Faroles, los monjes encendían una luz por cada alma perdida. Yoru, la Dama del Cerezo Negro, los apagó todos. Dicen que la Orden mató a su prometido... y que después le ofreció vengarse.',
  'Bajo los canales hay cisternas más viejas que la ciudad. Ahí marcha el Centurión de Hierro con una legión de huesos. Su espíritu le hace creer que el Imperio nunca cayó y que el Sol Negro es su emperador.',
  'Aquí desapareció tu padre, muchacho. Entró a la Pirámide del Rey sin Rostro buscando una tumba que no sale en ningún mapa. Salió una semana después... pero no salió solo. El Embalsamador sabe lo que traía puesto en la cara.',
  'Hace un año unos mineros abrieron una veta de plata que brillaba de noche. Esa noche algo enorme despertó en la Mina de Plata Maldita. La Orden la llama Alaplata, y la tiene encadenada sobre el último Fragmento.',
];
STORY.hint = ['El Barón Glouster salta con todo su peso. Después de caer tarda en levantarse. El fuego lo debilita.',
  'Yoru no se mueve de su árbol, pero llena la sala de espinas. El fuego la quema; el hielo casi no le hace nada.',
  'El Centurión embiste en línea recta. El rayo atraviesa su armadura y la luz lo debilita.',
  'El Embalsamador lanza brasas y no le teme al fuego. El hielo lo debilita.', 'Alaplata respira escarcha y el hielo no le hace nada. El fuego la derrite.'];
STORY.freed = [
  '¡Puaj... qué sabor! El espíritu de la Orden... se fue. Escucha, muchacho: el Sol Negro me lo dio a cambio de una promesa: llevarle tu espalda. Toma el fragmento. Y otra cosa: el Sol Negro conoce tu nombre. Lo dijo con cariño. Eso fue lo que más miedo me dio.',
  'Mis flores vuelven a ser rosadas... La Orden mató a mi prometido y después me ofreció vengarme. Qué tonta fui. Toma el fragmento. El Sol Negro usa una máscara de oro y nunca se la quita. Nadie le ha visto la cara.',
  'El Imperio... cayó hace mil años, ¿verdad? Lo siento, muchacho. Te diré lo único que sé: el Sol Negro no nació con ese poder. Lo encontró en Egipto, dentro de una tumba sin nombre. Algo vivía ahí, esperando un cuerpo.',
  'Yo vendé su cara, Valente. Hace diez años, un arqueólogo abrió la cámara de Nadir, el espíritu que se comió el sol de los faraones. Nadir entró en él como el agua entra en la arena. Ese arqueólogo se llamaba Leandro Valente. El Sol Negro es tu padre.',
  'Pequeño humano... gracias. Nadir lleva diez años dentro de tu padre, pero un padre no se borra tan fácil: cada vez que el Sol Negro dice tu nombre, su mano tiembla. La Ciudadela del Eclipse te espera al oeste. Ve, y devuélvele la cara.'];
STORY.altar = [['Altar del Alba', 'Colocas los cinco Fragmentos sobre el altar y las cinco reliquias a su alrededor. Por primera vez en diez años, la luz del sol toca la Ciudadela.'],
  ['Altar del Alba', 'El Reloj vuelve a andar, el Farol se enciende, la Moneda gira sola, el Escarabajo late y la Pepita brilla como un amanecer pequeño.'],
  ['Nadir, el Sol Negro', 'Rocco. Hijo. Qué grande estás... No. Tu padre ya no vive aquí, muchacho. Solo yo. Y gracias a ti, por fin tengo a la mano el sexto espíritu.'],
  ['Rocco', '(Esa voz es la de papá. Y al mismo tiempo no lo es.) ¡Entonces voy a sacarte de él, Sol Negro! ¡A puñetazos, si hace falta!']];
STORY.final = [['Nadir, el Sol Negro', '¡¿Qué es esa luz?! ¡No... el espíritu del muchacho y el del padre están empujando juntos! ¡Suéltame, Leandro!'],
  ['Rocco', '¡Ya lo oíste, eclipse! ¡Suelta a mi padre!'],
  ['Llama del Alba', 'La máscara de oro se parte en dos. Nadir se deshace como una sombra al mediodía, y el sol vuelve a salir sobre los cinco países.'],
  ['Leandro Valente', 'Rocco... te vi crecer a través de sus ojos. Cada pelea. Cada vez que te levantaste. Perdóname por llegar tan tarde.'],
  ['Lady Ophelia Thorne', 'Bienvenido a casa, Leandro. Y tú, Rocco: la Orden cayó, pero todavía quedan Eclipsados en las cavernas. Los Vigilantes del Alba necesitan a alguien con buenos puños.'],
  ['Rocco', '¿Una misión nueva? Bueno... ¡todavía me quedan formas de estilo por aprender!']];
BINTRO.b1 = [['Barón Glouster', '¡Ah, el joven Valente! Llegas justo para la cena. Yo soy el plato principal... y tú, el postre.'], ['Rocco', '(Cada vez que salta, la tierra tiembla y tarda en moverse. Ese es mi turno.) ¡Lo siento, Barón, pero hoy usted está a dieta!']];
BINTRO.b2 = [['Yoru', 'Mil faroles se apagaron en esta cueva. Uno por cada nombre que la Orden me quitó. ¿Quieres ver cómo se apaga el tuyo?'], ['Rocco', '(No se mueve: todo lo hace con las ramas. Si me quedo quieto, estoy perdido.) ¡Mi farol no se apaga tan fácil, señora!']];
BINTRO.b3 = [['Centurión de Hierro', '¡ALTO, CIUDADANO! ¡LAS CISTERNAS DEL EMPERADOR NO SE CRUZAN SIN SU PERMISO! ¡Y EL EMPERADOR ESTÁ MUY OCUPADO!'], ['Rocco', '(Su armadura chirría antes de cada embestida. Si escucho bien, lo esquivo.) ¡Tu emperador lleva mil años muerto, soldado!']];
BINTRO.b4 = [['El Embalsamador', 'Shhh... Esta es la casa del Rey sin Rostro, Valente. Aquí se viene a callar. Yo envolví al último que habló demasiado.'], ['Rocco', '¿Al último...? (Habla como si supiera algo de papá.) ¡Entonces vas a tener que hablar tú!']];
BINTRO.b5 = [['Alaplata', 'Otro humano con hambre de plata... No. Tú no hueles a minero. Hueles a sol. ¿Vienes a romper mis cadenas o a quedarte congelado junto a ellas?'], ['Rocco', '¡A romperlas! (Me mira como si esperara a alguien hace mucho.) ¡Aguanta un poco, dragona!']];
BINTRO.b6 = [['Nadir, el Sol Negro', 'Durante diez años miré el mundo con los ojos de tu padre. Hoy lo apagaré con los tuyos. Arrodíllate, Rocco: los Valente siempre terminan de rodillas ante mí.'], ['Rocco', '¡Los Valente se levantan, Sol Negro! ¡Y yo vengo a llevarme a uno de vuelta a casa!']];
TINTRO[1] = [['Anciana Tsuru', 'Bienvenido a Hanagiri, viajero. Antes cada farol del pueblo se encendía con una oración. Desde que llegó la Dama del Cerezo Negro, se apagan solos a medianoche. Tú traes luz en la espalda... quédate un rato.']];
TINTRO[2] = [['Donna Lucrezia', 'Porto Veraldi te saluda, ragazzo. Barcos de todo el mundo... y ahora, cada noche, pasos de soldados bajo los canales. Botas de hace mil años. Nadie duerme en esta ciudad.']];
TINTRO[3] = [['Sacerdotisa Neferu', 'Khemaru, la ciudad de las estatuas. Mira sus caras, Valente: a todas les falta la nariz, menos a una. Esa es la del Rey sin Rostro. Y desde hace diez años, sonríe.']];
TINTRO[4] = [['Sheriff Martha Cole', 'Bienvenido a Silver Creek, forastero. Regla número uno: nadie baja a la mina después del anochecer. Regla número dos: si oyes cadenas bajo la nieve, no sigas el ruido.']];
[['Niebla sobre Wexmoor', 'La Orden del Eclipse vino por tu espíritu. Se encontró con tus puños.', '#9ab0d8'],
 ['Mil Faroles Apagados', 'En Japón, una dama de luto florece en un árbol que no da sombra.', '#ff6ab0'],
 ['La Legión Hundida', 'Bajo los canales de Italia marcha una legión que nunca se rindió.', '#ffcf4a'],
 ['El Rey sin Rostro', 'En las arenas de Egipto, la verdad sobre tu padre te espera vendada.', '#5affd8'],
 ['Plata y Ventisca', 'Al otro lado del mar, una dragona encadenada duerme sobre la última luz.', '#cfe8ff'],
 ['El Sol Negro', 'Seis espíritus. Un eclipse. Y el rostro detrás de la máscara.', '#f0c040']].forEach(([t, frase, col], i) => { if (CAPS[i]) Object.assign(CAPS[i], { t, frase, col }); });
Object.assign(PENSAR, {
  b1: ['(Cada salto lo deja temblando un momento... ¡ese es mi turno!)', '(Se le cayó el monóculo. Está perdiendo la compostura.)', 'Barón Glouster: ¡MI SOMBRERO! ¡NADIE TOCA MI SOMBRERO!'],
  b2: ['(Las espinas salen en círculo. Si me pego a ella, quedo entre los huecos.)', '(Sus flores se ponen rosadas por momentos. Está recordando.)', 'Yoru: ¡No me mires así! ¡Él también me miraba así!'],
  b3: ['(Chirrido. Embestida. Chirrido. Embestida. ¡Ya tengo su ritmo!)', '(Ni siquiera él cree ya en su emperador.)', 'Centurión: ¡EL IMPERIO... NO... CAE! ¡FORMACIÓN, LEGIÓN!'],
  b4: ['(Las brasas caen donde estuve, no donde estoy. ¡No pares de moverte!)', '(Dijo "el último que habló demasiado"... ¿hablaba de papá?)', 'Embalsamador: ¡SILENCIO! ¡EN ESTA TUMBA NADIE GRITA MÁS QUE YO!'],
  b5: ['(Su aliento congela el suelo... pero también la deja quieta un instante.)', '(Siento algo detrás de mí... ¿Eco Pálido está temblando?)', 'Alaplata: ¡Las cadenas me queman! ¡Termina de una vez, pequeño sol!'],
  b6: ['(Sus murciélagos lo protegen. Primero ellos, después él.)', '(Debajo de esa máscara está papá. No puedo caer aquí.)', 'Nadir: ¡¿CÓMO PUEDE UN MOCOSO HACER TEMBLAR AL SOL?!'],
});
Object.assign(SONIDOS, { b1: ['GLUP', 'BOING', 'ÑAM'], b2: ['SHHH', 'KRRR', 'FUU'], b3: ['CLANK', 'TARAAA', 'KLONG'], b4: ['FSSSH', 'SHHH', 'CHAS'], b5: ['GRRR', 'KSSSH', 'CLANK'], b6: ['DOM', 'VUUM', 'ZZZT'] });
{ const c = COLECCIONES; const N = { z1: 'Eclipsados de Inglaterra', z2: 'Eclipsados de Japón', z3: 'Eclipsados de Italia', z4: 'Eclipsados de Egipto', z5: 'Eclipsados de Estados Unidos', jefes: 'Los Heraldos y el Sol Negro', rivales: 'Portadores de espíritu' };
  for (const k of c) if (N[k.id]) k.n = N[k.id];
  MARCO.zombi[1] = 'Eclipsado'; }

// ---------- rivales: un portador de espíritu en cada país ----------
{ const rv = (id, o) => { const r = RIVALES.find(x => x.id === id); if (r) Object.assign(r, o); };
  rv('rv1', { n: 'Archie Pemberton', reto: '¡Alto ahí, el del copete! Archie Pemberton, de los Pemberton de Wexmoor. Mi Remolino Cobalto es el espíritu más rápido de Inglaterra. ¿Te atreves a un duelo, caballero?',
    intro: [['Archie Pemberton', '¡Remolino, a girar! Con elegancia, como corresponde.'], ['Rocco', '(Gira como un trompo... si lo rodeo, se marea.) ¡Vamos!']],
    gana: 'Me venciste limpio, Valente. Me quedo en Wexmoor a entrenar con el Maestro Tadeo. Toma: un truco para moverte como el viento.',
    lineas: ['El Remolino se aburre si no lo saco a correr. Igual que yo.', 'Si te rodean, no pelees quieto: gira alrededor y golpea al que queda solo.'] });
  rv('rv2', { n: 'Rin Kagami', reto: 'Mi maestra fue Yoru, antes de que la Orden la cambiara. Soy Rin Kagami, y mi Dama del Musgo quiere saber si tu espíritu es capaz de traerla de vuelta.',
    intro: [['Rin Kagami', 'Las raíces me avisan dónde vas a pisar. Dama, enrédalo.'], ['Rocco', '(Elegante y peligrosa. Mejor no quedarme quieto.)']],
    gana: 'Tu espíritu no le tiene miedo a nada. Me quedo en Hanagiri. Te enseño a respirar con el bosque: te cura de a poco.',
    lineas: ['Si un jefe se pone rojo, aléjate un momento. Esa es su furia.', 'Yoru me enseñó a cuidar los cerezos. Quiero que vuelva a ser ella.'] });
  rv('rv3', { n: 'Bruno Malatesta', reto: '¡Ecco! ¡El famoso Valente en mi puerto! Bruno Malatesta, fundidor de día y peleador de noche. Mi Yunque Andante golpea como cien martillos. ¿Le entras?',
    intro: [['Bruno Malatesta', '¡Yunque, al frente! Golpe a golpe, como se forja una campana.'], ['Rocco', '(Pega fuerte pero lento. Esquivar primero, golpear después.)']],
    gana: 'Pegas como martillo de diez kilos. Me instalo en Porto Veraldi. Te enseño a aguantar: cuerpo de yunque.',
    lineas: ['Una buena armadura vale más que diez pociones. Bueno, casi.', 'El Centurión de Hierro forjaba las mejores espadas de Vallombra antes de unirse a la Orden.'] });
  rv('rv4', { n: 'Zahra Sefet', reto: 'Crucé el desierto entero buscando a alguien que aguante el calor de mi Salamandra Granate. Soy Zahra Sefet. Dicen que los Valente arden por dentro. ¡Demuéstralo!',
    intro: [['Zahra Sefet', '¡Salamandra, quema todo! Bueno, todo menos ese copete. Me cae bien.'], ['Rocco', '(Sus llamas siguen mis pasos. ¡No me quedo quieto!)']],
    gana: 'Nunca había perdido en mis arenas. Me quedo en Khemaru. Te enseño a encender a tu espíritu: pega más fuerte.',
    lineas: ['El Embalsamador odia el hielo. Todo el mundo lo sabe menos él.', 'Si tu espíritu brilla en amarillo, ya puede despertar. Míralo en el menú.'] });
  rv('rv5', { n: 'Eli Walker', reto: 'Llegas justo cuando mi Reloj de Hielo dijo que llegarías: ni un segundo antes, ni uno después. Soy Eli Walker. Antes de bajar a la mina, tendrás que vencer al tiempo.',
    intro: [['Eli Walker', 'Tic. Tac. Cada segundo que dudes, te lo cobro con hielo.'], ['Rocco', '(Cuenta el tiempo... entonces cambio el ritmo.)']],
    gana: 'Así que este era el futuro que vio mi Reloj. Me quedo en Silver Creek. Te enseño el golpe exacto: más daño en cada golpe.',
    lineas: ['El Sol Negro no duerme. Dicen que solo cierra los ojos detrás de la máscara.', 'Mi Reloj se detiene cuando estás cerca. Creo que te tiene respeto.'] }); }

// ---------- vecinos atrapados en las cavernas ----------
{ const vc = (id, o) => { const r = RESCATES.find(x => x.id === id); if (r) Object.assign(r, o); };
  vc('pina', { n: 'Penny la pastelera', ayuda: '¡Ay, por fin alguien! Los Eclipsados olieron mis pasteles y me arrastraron a estas catacumbas.',
    gracias: 'Gracias, muchacho. Me vuelvo a Wexmoor: abriré una pastelería junto a la plaza. Pasa cada día y te guardo algo para el camino.',
    lineas: ['Un pastel de crema cura más que cualquier poción. Bueno, casi.', 'Desde que me rescataste duermo con el horno prendido. A los Eclipsados no les gusta el olor a canela.'] });
  vc('lina', { n: 'Aiko la herbolaria', ayuda: 'Shhh... no hagas ruido. Vine a buscar raíces y los faroles se apagaron todos de golpe.',
    gracias: 'Te debo la vida. Me quedo en Hanagiri preparando tés. Ven cada día a buscar el tuyo.',
    lineas: ['El jengibre despierta el aliento. Tadeo dice que exagero, pero funciona.', 'Los faroles de la cueva vuelven a encenderse. Gracias a ti.'] });
  vc('fausto', { n: 'Fausto el sastre', ayuda: '¡Cuidado con mi traje! Bueno, ya qué... sácame de esta jaula, per favore.',
    gracias: 'Un héroe con tanto estilo merece ropa a su altura. En Porto Veraldi coseré para ti, y lo primero ya es tuyo.',
    lineas: ['Un cuello alto bien planchado asusta más a un legionario que una espada.', 'Probé coser con hilo de plata. Los Eclipsados no se acercan a la tienda.'] });
  vc('oriana', { n: 'Amira la domadora', ayuda: 'Mi espíritu se agotó peleando contra tantas momias. Ayúdame y te enseño a domar al tuyo.',
    gracias: 'Me quedo en Khemaru. Trae a tu espíritu cada día y lo entreno contigo.',
    lineas: ['Un espíritu se hace fuerte peleando, pero también descansando bien.', 'Tu espíritu me mira raro. Creo que le caigo bien.'] });
  vc('teo', { n: 'Teddy el mercader de rarezas', ayuda: '¡Psst! Si me sacas de esta mina te vendo lo que nadie más tiene. Palabra de mercader.',
    gracias: 'Trato hecho, muchacho. Me instalo en Silver Creek. Cada día traigo una rareza distinta.',
    lineas: ['Esta perla la saqué de un lago congelado. O me la vendió un pingüino. No me acuerdo.', 'La sierra está tranquila. Eso es bueno para los negocios.'] }); }

// ---------- gente de los pueblos ----------
{ const P_ = (skin, hair, shirt, acc, pants, extra) => Object.assign({ skin, hair, shirt, acc, belt: shade(pants, -.25), pants, boots: '#2a2220' }, extra || {});
  Object.assign(NPCPAL, {
    merel: P_('#f0d0b8', '#c8c8d0', '#3a3a5a', '#c8a050', '#2a2a40', { robe: 1, bun: 1, glasses: 1, scarf: '#8a1a2a' }),
    tobin: P_('#e0b090', '#5a3a22', '#7a5a3a', '#c8a050', '#4a4040', { hat: '#3a3030', beard: '#5a3a22', apron: '#e8e0d0' }),
    dalia: P_('#e8c0a0', '#8a3a2a', '#5a5a6a', '#3a3a44', '#3a3a44', { bun: 1, apron: '#4a3020' }),
    ramiro: P_('#f0d0b0', '#e8e8f0', '#6a2a3a', '#e8c878', '#3a2a3a', { robe: 1, bun: 1, scarf: '#e8e0d0' }),
    nia: P_('#e8c098', '#1a1418', '#2f4a8a', '#e8c878', '#2a2a3a', { hat: '#d8b870', scarf: '#c8302a' }),
    brom: P_('#d8a880', '#1a1418', '#4a3a2a', '#c8302a', '#2a2a2a', { bandana: '#e8e0d0', apron: '#3a2a1a' }),
    ilse: P_('#e8c098', '#2a1a14', '#6a1a3a', '#e8c060', '#3a1a2a', { robe: 1, bun: 1, glasses: 1 }),
    fenn: P_('#d8a880', '#3a3a40', '#4a6a5a', '#e0c060', '#3a3a30', { hat: '#5a4a2a', glasses: 1, beard: '#3a3a40' }),
    tova: P_('#c8906a', '#1a1010', '#e8d8c0', '#c87a3a', '#4a3a3a', { bandana: '#2f6a9a', apron: '#6a4a2a' }),
    gus: P_('#a8714f', '#1a1410', '#f0ece0', '#e0b040', '#e0d8c8', { robe: 1, hood: '#2a4aa0', glasses: 0 }),
    mara: P_('#b07a54', '#1a1010', '#e8dcc0', '#2a4aa0', '#4a3a2a', { hood: '#c8302a', beard: '#1a1010' }),
    orrin: P_('#9a6a4a', '#1a1010', '#f0ece0', '#e0b040', '#d8c8a0', { apron: '#2a4aa0', beard: '#1a1010' }),
    sol: P_('#e8c0a0', '#8a5a3a', '#6a4a2a', '#e8d060', '#3a3a4a', { hat: '#4a3020', scarf: '#c8302a' }),
    kiri: P_('#e0b090', '#3a2a1a', '#3a5a8a', '#f0f0f0', '#4a4a5a', { hat: '#6a5a4a', apron: '#e8e0d0', beard: '#3a2a1a' }),
    hald: P_('#c8906a', '#d8a050', '#a8302a', '#3a3a44', '#3a3a4a', { bandana: '#3a3a44', apron: '#4a3020' }),
  });
  const g = (id, n, pal, t) => { const x = GENTE.find(q => q.id === id); if (x) Object.assign(x, { n, pal, t }); };
  g('rufina', 'Molly la panadera', P_('#f0c4a0', '#8a5a2c', '#6a5a7a', '#e8e0d0', '#4a4040', { apron: '#ffffff', bun: 1 }),
    ['El pan sale a la hora del té. En Wexmoor hasta los fantasmas respetan la hora del té.', 'La niebla de esta semana no es normal. Huele a hierro.', 'El Maestro Tadeo respira tan hondo que se me apaga el horno cuando pasa.']);
  g('olmo', 'Sota el farolero', P_('#e8c098', '#1a1418', '#3a4a6a', '#e8c060', '#2a2a3a', { hat: '#d8b870' }),
    ['Enciendo los faroles al atardecer y la Dama los apaga a medianoche. Llevamos un año con ese juego.', 'Los bambúes de Kiriyama crecen un palmo por día. Si te pierdes, espera un poco y tendrás una escalera.', 'Los komainu cuidaban los templos. Desde el eclipse, muerden a quien entra.']);
  g('celia', 'Yume la curandera', P_('#f0d0b0', '#1a1418', '#e8e0f0', '#c8302a', '#c8302a', { robe: 1, bun: 1, scarf: '#ff9ec7' }),
    ['Un té de cerezo para el cuerpo y una buena siesta para el alma.', 'Los ronin del bosque no tienen señor. Ahora sirven a la Orden y ni siquiera lo saben.', 'Una poción a tiempo vale más que diez en la bolsa.']);
  g('anselmo', 'Capitán Anselmo', P_('#c8906a', '#e8e0d8', '#2a3a6a', '#e0c060', '#e8e0d0', { hat: '#1a1a2a', beard: '#e8e0d8', beardL: 1 }),
    ['Treinta años en el mar y nunca vi un legionario que supiera nadar.', 'Las casas del puerto son de colores para que cada marinero encuentre la suya, aunque vuelva de noche.', 'Por las noches, el agua de los canales tiembla. Son botas. Miles de botas.']);
  g('marina', 'Marina la gondolera', P_('#e8b996', '#1a2a3a', '#f0f0f0', '#c8302a', '#2a2a3a', { scarf: '#c8302a', hat: '#d8b870', bun: 1 }),
    ['Remo por estos canales desde que tengo memoria. El agua nunca había estado tan fría.', 'Bajo el puente viejo se escuchan trompetas de guerra. Nadie toca trompeta en Porto Veraldi.', '¿Esa esfera tuya vuelve sola? Me vendría bien para recuperar remos.']);
  g('tito', 'Kafele el aguador', P_('#8a5a3a', '#1a1010', '#f0ece0', '#2a4aa0', '#e0d8c8', { hood: '#f0ece0' }),
    ['Agua fresca del oasis de Sefet, dos monedas. Para ti, una: llevas cara de pelea.', 'Las casas de Khemaru son de adobe y tienen el techo plano. Por la noche dormimos arriba, mirando las estrellas.', 'Las momias de la pirámide se mueven cuando no las miras. Créeme, las miré mucho.']);
  g('corina', 'Abuela Nebet', P_('#9a6a4a', '#c8c8d0', '#2a4aa0', '#e0b040', '#e8dcc0', { robe: 1, hood: '#e8dcc0', glasses: 1 }),
    ['Mi abuelo pintó las estatuas de la avenida. A todas les quitó la nariz, por miedo a que respiraran.', 'Hace diez años vi salir al extranjero de la pirámide. Caminaba como si alguien más le moviera las piernas.', 'Tómate un té de menta antes de cruzar el desierto. El calor engaña.']);
  g('bruma', 'Annie la trampera', P_('#e8c8b0', '#8a4a2a', '#8a6a4a', '#f0f0f0', '#4a3a2a', { hat: '#6a4a2a', scarf: '#c84a4a' }),
    ['Si oyes crujir el hielo bajo tus pies, no corras: camina suave.', 'Aquí las casas tienen un frente alto de madera para que se vea el letrero. El viento igual se lo lleva.', 'Los leñadores que se perdieron en la ventisca volvieron. Congelados. Y con el hacha en la mano.']);
  g('nestor', 'Ned el buscador de plata', P_('#e0b090', '#6a6a6a', '#4a5a7a', '#c8d0d8', '#3a3a4a', { hat: '#8a6a3a', beard: '#8a8a8a', beardL: 1 }),
    ['Llevo veinte años buscando plata, y la única veta que encontré tenía una dragona encima.', 'Dicen que en Wexmoor hay un maestro que respira tan hondo que derrite la escarcha.', 'La dragona no ataca al pueblo. Llora. Se oye por las noches desde la mina.']);
}

// ================= aspecto: suelos, árboles, casas y ambiente de cada país =================
const TZ = [{}, {}, {}, {}, {}, {}], TDUN = {}, FRZ = [{}, {}, {}, {}, {}, {}];
const mkTz = (fn, n = 4, seed = 1) => { const a = []; for (let v = 0; v < n; v++) { const c = mk(16, 16); fn(painter(c, seed * 131 + v), v); a.push(c); } return a; };
function mPasto(P, base, sp, blade) { P.rect(0, 0, 16, 16, base); P.speck(sp, 24); for (let i = 0; i < 3; i++) { const x = 1 + P.r() * 13 | 0, y = 3 + P.r() * 11 | 0; P.p(x, y, blade); P.p(x, y - 1, blade); P.p(x + 1, y - 2, blade); } }
function mFlores(P, cols, n = 3) { for (let i = 0; i < n; i++) { const x = 2 + P.r() * 12, y = 2 + P.r() * 12, c = cols[P.r() * cols.length | 0]; P.p(x, y, c); P.p(x + 1, y, c); P.p(x, y + 1, shade(c, -.25)); } }
function mAdoquin(P, base, pied, luz, junta) { P.rect(0, 0, 16, 16, junta); for (const [x, y, rx, ry] of [[4, 4, 3, 3], [11, 3, 3, 2], [3, 11, 3, 3], [11, 11, 3, 3], [8, 8, 2, 2]]) { const jx = P.r() * 2 - 1, jy = P.r() * 2 - 1; P.ell(x + jx, y + jy + 1, rx, ry, base); P.ell(x + jx, y + jy, rx, ry, pied); P.p(x + jx - 1, y + jy - 1, luz); } }
function mLosas(P, base, junta, sp, v) { P.rect(0, 0, 16, 16, base); P.speck(sp, 18); P.rect(0, 0, 16, 1, junta); P.rect(0, 0, 1, 16, junta); P.rect(0, 8, 8, 1, junta); P.rect(8, 8, 1, 8, junta); if (v === 2) P.rect(3 + P.r() * 8, 3 + P.r() * 3, 3, 1, junta); }
function mTierra(P, base, sp) { P.rect(0, 0, 16, 16, base); P.speck(sp, 30); }
function mFranjas(base, alto) { // orillas de pasto del color de cada país sobre caminos
  return [0, 1, 2, 3].map(side => { const c = mk(16, 16), P = painter(c, 900 + side + base.length), [col, hi] = [base, alto];
    for (let i = 0; i < 16; i++) { const h = 1 + (P.r() * 3 | 0) + (i % 5 === 0 ? 1 : 0);
      if (side === 0) { P.rect(i, 0, 1, h, col); if (h > 2) P.p(i, h - 1, hi); } if (side === 1) P.rect(i, 16 - h, 1, h, col);
      if (side === 2) P.rect(0, i, h, 1, col); if (side === 3) P.rect(16 - h, i, h, 1, col); }
    return c; });
}
function mundoTiles() {
  // Inglaterra: páramo verde apagado con brezo morado, caminos de turba y adoquín gris
  TZ[0][0] = mkTz(P => mPasto(P, '#5e8a4e', ['#6a9858', '#557c46', '#4e7442'], '#86a868'), 4, 1);
  TZ[0][1] = mkTz(P => { mPasto(P, '#5e8a4e', ['#6a9858', '#557c46'], '#86a868'); mFlores(P, ['#9a6ab8', '#b88ad8', '#7a4a98'], 4); }, 4, 2);
  TZ[0][2] = mkTz(P => mTierra(P, '#7a6448', ['#6a5640', '#8a7454', '#5e4a36', '#84705a']), 4, 3);
  TZ[0][3] = mkTz(P => mAdoquin(P, '#5e5e66', '#84848c', '#a4a4ac', '#4a4a52'), 4, 4);
  TZ[0][5] = mkTz(P => { mTierra(P, '#a09a6a', ['#948e5e', '#aca676', '#8a845a']); if (P.r() < .5) mFlores(P, ['#9a6ab8', '#7a4a98'], 2); }, 4, 25);
  FRZ[0][0] = mFranjas('#5e8a4e', '#86a868');
  // Japón: musgo con pétalos de cerezo, grava rastrillada y losas de piedra
  TZ[1][0] = mkTz(P => { mPasto(P, '#5aa04c', ['#66ac56', '#4e9042', '#72b860'], '#88c870'); if (P.r() < .6) mFlores(P, ['#ffb0d0', '#ff8ab8'], 2); }, 4, 5);
  TZ[1][1] = mkTz(P => { mPasto(P, '#5aa04c', ['#66ac56', '#4e9042'], '#88c870'); mFlores(P, ['#ffb0d0', '#ffd0e4', '#ff8ab8'], 5); }, 4, 6);
  TZ[1][6] = mkTz(P => { mPasto(P, '#3e8a48', ['#4a9a52', '#347a3e', '#56a85e'], '#6cc06a'); if (P.r() < .5) mFlores(P, ['#ffb0d0', '#ff8ab8'], 2); }, 4, 7);
  TZ[1][2] = mkTz((P, v) => { P.rect(0, 0, 16, 16, '#d8d0c0'); P.speck(['#c8c0b0', '#e8e0d0', '#bcb4a4'], 26); for (let y = 2 + v % 2; y < 16; y += 4) P.rect(0, y, 16, 1, '#c4bcac'); }, 4, 8);
  TZ[1][3] = mkTz((P, v) => mLosas(P, '#a8a49a', '#7a766e', ['#b8b4aa', '#98948a'], v), 4, 9);
  FRZ[1][0] = mFranjas('#5aa04c', '#88c870'); FRZ[1][6] = mFranjas('#3e8a48', '#6cc06a');
  // Italia: pasto dorado de la Toscana, amapolas, travertino y adoquín de terracota
  TZ[2][0] = mkTz(P => mPasto(P, '#98a64e', ['#a8b458', '#8a9a44', '#b0b460'], '#c0c870'), 4, 10);
  TZ[2][1] = mkTz(P => { mPasto(P, '#98a64e', ['#a8b458', '#8a9a44'], '#c0c870'); mFlores(P, ['#e8402a', '#ff6a4a', '#ffffff'], 3); }, 4, 11);
  TZ[2][2] = mkTz(P => mTierra(P, '#c89a5a', ['#b88a4c', '#d8aa6a', '#bc9050', '#dcb478']), 4, 12);
  TZ[2][3] = mkTz(P => mAdoquin(P, '#9a5434', '#c0704a', '#dc9068', '#7a3e24'), 4, 13);
  TZ[2][7] = mkTz((P, v) => mLosas(P, '#dccaa4', '#b4a07c', ['#e8d8b4', '#ccb890', '#d4c098'], v), 4, 14);
  FRZ[2][0] = mFranjas('#98a64e', '#c0c870');
  // Egipto: arena con ondas, roca arenisca y baldosas de piedra caliza
  TZ[3][8] = mkTz((P, v) => { P.rect(0, 0, 16, 16, '#e2c48a'); P.speck(['#d4b47a', '#ecd09a', '#dcbc80'], 26); for (let k = 0; k < 2; k++) { const y = 3 + k * 7 + v % 3; for (let x = 0; x < 16; x++) P.p(x, y + Math.round(Math.sin((x + v * 3) * .6)), '#cfae70'); } }, 4, 15);
  TZ[3][9] = mkTz(P => { P.rect(0, 0, 16, 16, '#b8864a'); P.speck(['#a87a40', '#c8985a', '#9a6e3a', '#d4a868'], 34); P.rect(0, 0, 16, 1, '#d4a868'); }, 4, 16);
  TZ[3][3] = mkTz((P, v) => mLosas(P, '#dcbc80', '#a88a4a', ['#e8cc94', '#ccac70'], v), 4, 17);
  TZ[3][2] = TZ[3][8]; TZ[3][0] = TZ[3][8]; TZ[3][1] = TZ[3][8];
  TZ[3][18] = mkTz((P, v) => { P.rect(0, 0, 16, 16, '#a87848'); P.speck(['#b88a58', '#986a3a', '#c89a68', '#8a5e34'], 46); P.ell(4 + v * 2, 5, 3, 2, '#c09060'); }, 4, 18);
  // la Ciudadela: ceniza negra con chispas de oro y losas de obsidiana
  TZ[5][0] = mkTz(P => mTierra(P, '#4a4450', ['#3e3844', '#56505c', '#5a4a5e', '#423c48']), 4, 19);
  TZ[5][1] = mkTz(P => { mTierra(P, '#4a4450', ['#3e3844', '#56505c']); mFlores(P, ['#e0b040', '#f0d070'], 2); }, 4, 20);
  TZ[5][2] = mkTz(P => mTierra(P, '#6a6070', ['#5a5262', '#7a7080', '#625a6a']), 4, 21);
  TZ[5][3] = mkTz(P => mAdoquin(P, '#2e2834', '#4a4452', '#6a6474', '#1e1a24'), 4, 22);
  TZ[5][7] = mkTz((P, v) => { mLosas(P, '#2a2430', '#141018', ['#342e3a', '#221e28'], v); if (v === 1) P.p(12, 4, '#f0c040'); }, 4, 23);
  TZ[5][18] = mkTz((P, v) => { P.rect(0, 0, 16, 16, '#3a3440'); P.speck(['#2e2834', '#4a4452', '#56505e'], 46); }, 4, 24);
  FRZ[5][0] = mFranjas('#4a4450', '#5a5262');
  // mazmorras: cripta, cueva de faroles, cisterna, pirámide y mina
  const DT = { 1: [['#6a6a70', '#4a4a50', ['#74747a', '#606066']], ['#34343c', ['#3e3e46', '#2c2c34'], '#4a4a54']],
    2: [['#5a4a3e', '#3e3028', ['#64544a', '#52443a']], ['#2e2228', ['#3a2a30', '#261c22'], '#4a2a30']],
    3: [['#4a5a56', '#34423e', ['#54665e', '#3e6a4a']], ['#5a4634', ['#6a5640', '#4a3a2a'], '#7a6046']],
    4: [['#b08850', '#8a6a3a', ['#bc9460', '#a07c46']], ['#8a6434', ['#9a7440', '#7a5628'], '#a87a44']],
    5: [['#4a4442', '#34302e', ['#545050', '#403c3a']], ['#2e2a2a', ['#383434', '#262222'], '#6a4a2a']] };
  for (const z in DT) { const [[fb, fj, fs], [wb, ws, wt]] = DT[z];
    TDUN[z] = { 16: mkTz((P, v) => { mLosas(P, fb, fj, fs, v); if (z === '4' && v === 1) { P.rect(5, 4, 1, 4, fj); P.rect(4, 5, 3, 1, fj); } if (z === '1' && v === 3) { P.p(9, 12, '#d8cfc0'); P.p(10, 12, '#d8cfc0'); } }, 4, 30 + +z),
      17: mkTz(P => { P.rect(0, 0, 16, 16, wb); P.speck(ws, 30); P.rect(0, 0, 16, 1, wt); }, 4, 40 + +z), face: [wb, wt] }; }
  // arena hirviente en vez de lava (se pesca algo raro en ella)
  TILE[12] = [0, 1, 2].map(f => { const c = mk(16, 16), P = painter(c, 970 + f); P.rect(0, 0, 16, 16, '#c8642a'); P.speck(['#b05420', '#d87a34', '#a84a1a'], 30);
    for (let i = 0; i < 3; i++) { const x = (i * 5 + f * 4) % 13, y = (i * 6 + f * 3) % 13; P.ell(x + 2, y + 2, 2, 1, '#ffb04a'); P.p(x + 2, y + 1, '#ffe08a'); } return c; });
}
{ const _gt = genTiles; genTiles = function () { _gt(); mundoTiles(); }; }
const RIDGEC = { 0: ['#5e6458', '#8a9282', '#4a5046'], 1: ['#4e6a44', '#7a9a6a', '#3e5436'], 2: ['#a89070', '#d4c098', '#8a7456'], 3: ['#8a5e34', '#c09060', '#6a4424'], 5: ['#2a2430', '#4a4452', '#141018'] };

// ---------- árboles y adornos de cada país ----------
const OTEMA = { 0: [1, 2, 3, 6, 16, 17], 1: [1, 2, 3, 6, 12, 16, 17], 2: [1, 2, 3, 4, 5, 16, 17, 18], 3: [2, 3, 15], 5: [1, 2, 4, 16, 17] };
const OZC = {};
function arbolRedondo(P, tronco, cop) { P.ell(15, 33, 10, 2, 'rgba(0,0,0,.25)'); P.rect(13, 22, 5, 12, tronco); P.rect(16, 22, 2, 12, shade(tronco, -.3)); P.ell(15, 14, 13, 11, cop[0]); P.ell(14, 12, 12, 10, cop[1]); P.ell(12, 10, 9, 7, cop[2]); P.ell(10, 8, 5, 4, cop[3]); P.speck([cop[3], cop[2]], 30, 22, 16, 4, 3); P.speck([cop[0]], 20, 24, 8, 3, 15); }
function ozSpr(r, o) {
  const key = r + '_' + o; if (key in OZC) return OZC[key];
  const L = (n, w, h, dx, dy, fn) => Array.from({ length: n }, (_, v) => { const c = mk(w, h), P = painter(c, 1200 + r * 50 + o * 3 + v); fn(P, v); return { c, dx, dy }; });
  let s = null;
  if (r === 0) {
    if (o === 1) s = L(2, 30, 36, -7, -20, (P, v) => arbolRedondo(P, '#4a3424', v ? ['#1e4a2c', '#2a5e36', '#36703e', '#4a8248'] : ['#24502e', '#2e6236', '#3a7440', '#508a4a']));
    if (o === 2) s = L(2, 18, 38, -1, -22, P => { P.ell(9, 35, 6, 2, 'rgba(0,0,0,.25)'); P.rect(8, 31, 3, 5, '#3a2a1a'); for (let y = 4; y < 33; y++) { const w = Math.round(Math.sin(Math.min(1, y / 26) * Math.PI * .5) * 7); P.rect(9 - w, y, w * 2 + 1, 1, '#1e4030'); P.rect(9 - w, y, Math.max(1, w / 2), 1, '#2e5a40'); } P.speck(['#2a5038', '#16302a'], 50, 12, 28, 3, 4); });
    if (o === 3) s = L(2, 14, 20, 1, -6, (P, v) => { P.ell(7, 18, 6, 2, 'rgba(0,0,0,.3)'); if (v) { P.rect(5, 3, 4, 15, '#8a8a90'); P.rect(2, 6, 10, 3, '#8a8a90'); P.rect(5, 3, 1, 15, '#a8a8b0'); P.rect(2, 6, 10, 1, '#a8a8b0'); } else { P.rect(2, 6, 10, 12, '#7e7e86'); P.ell(7, 6, 5, 4, '#7e7e86'); P.rect(2, 6, 2, 12, '#9a9aa2'); P.rect(5, 9, 4, 1, '#5a5a62'); P.rect(6, 11, 2, 1, '#5a5a62'); } P.speck(['#6a8a5a', '#5a7a4a'], 6, 10, 4, 2, 14); });
    if (o === 6) s = L(2, 16, 14, 0, 2, P => { P.ell(8, 12, 7, 2, 'rgba(0,0,0,.25)'); P.rect(1, 3, 14, 9, '#2a5e34'); P.rect(1, 3, 14, 2, '#3a7444'); P.speck(['#357040', '#22502c'], 20, 14, 9, 1, 3); });
    if (o === 16) s = L(3, 8, 6, 4, 8, (P, v) => { const col = v === 2 ? '#7a8a5a' : '#9aa868'; P.rect(1, 3, 1, 3, col); P.rect(3, 1, 1, 5, col); P.rect(5, 2, 1, 4, col); });
    if (o === 17) s = L(3, 8, 6, 4, 8, (P, v) => { const fc = ['#9a6ab8', '#b88ad8', '#7a4a98'][v]; P.rect(3, 3, 1, 3, '#4a6a3a'); P.rect(2, 1, 3, 2, fc); P.rect(6, 4, 1, 2, '#4a6a3a'); P.p(6, 3, fc); });
  } else if (r === 1) {
    if (o === 1) s = L(2, 32, 36, -8, -20, (P, v) => { P.ell(16, 33, 11, 2, 'rgba(0,0,0,.25)'); P.rect(14, 20, 4, 14, '#4a2e2a'); P.rect(11, 20, 3, 2, '#4a2e2a'); P.rect(18, 18, 3, 2, '#4a2e2a');
      const cop = v ? ['#d880a8', '#f0a0c0', '#ffc0d8', '#ffe0ec'] : ['#c8709a', '#e898b8', '#ffb8d0', '#ffd8e8']; P.ell(16, 13, 14, 10, cop[0]); P.ell(15, 11, 13, 9, cop[1]); P.ell(13, 9, 9, 6, cop[2]); P.ell(11, 7, 5, 3, cop[3]); P.speck([cop[3], '#ffffff'], 26, 24, 14, 4, 3); P.speck([cop[0]], 16, 26, 6, 3, 16); });
    if (o === 2) s = L(2, 18, 40, -1, -24, (P, v) => { P.ell(9, 37, 7, 2, 'rgba(0,0,0,.22)'); for (const [x, h, c] of [[3, 30, '#5a9a3e'], [8, 36, '#6ab04a'], [13, 32, '#4e8a38']]) { P.rect(x, 38 - h, 2, h, c); for (let y = 38 - h + 3; y < 38; y += 6) P.rect(x, y, 2, 1, '#8ad06a'); P.rect(x + 2, 38 - h + 4, 3, 1, '#6aa84a'); P.rect(x - 2, 38 - h + 9, 2, 1, '#6aa84a'); } if (v) P.speck(['#8ad06a', '#4a8a38'], 20, 16, 12, 1, 2); });
    if (o === 3) s = L(2, 16, 13, 0, 3, P => { P.ell(8, 10, 7, 2, 'rgba(0,0,0,.25)'); P.ell(8, 7, 7, 5, '#6a6a68'); P.ell(7, 6, 6, 4, '#8a8a86'); P.ell(7, 4, 5, 2, '#4a8a42'); P.speck(['#5aa04c', '#3a7a36'], 8, 10, 3, 2, 3); });
    if (o === 6) s = L(2, 16, 13, 0, 3, P => { P.ell(8, 11, 7, 2, 'rgba(0,0,0,.25)'); P.ell(8, 7, 7, 5, '#2f7d3a'); P.ell(7, 6, 6, 4, '#3f9a45'); P.speck(['#ff8ab8', '#ffb0d0', '#ffffff'], 9, 10, 6, 3, 3); });
    if (o === 12) s = L(1, 8, 12, 4, 2, P => { P.rect(2, 10, 4, 2, '#7a7a80'); P.rect(3, 6, 2, 4, '#8a8a90'); P.rect(1, 3, 6, 3, '#9a9aa0'); P.rect(2, 4, 4, 1, '#ffd27a'); P.rect(0, 2, 8, 1, '#6a6a70'); P.p(3, 0, '#6a6a70'); P.p(4, 1, '#6a6a70'); });
    if (o === 16) s = L(3, 8, 6, 4, 8, (P, v) => { const col = v === 2 ? '#4a9a42' : '#6ab858'; P.rect(1, 3, 1, 3, col); P.rect(3, 1, 1, 5, col); P.rect(5, 2, 1, 4, col); P.p(2, 2, col); P.p(4, 0, col); });
    if (o === 17) s = L(3, 8, 6, 4, 8, (P, v) => { P.p(1 + v, 4, '#ffb0d0'); P.p(4, 2 + v, '#ff8ab8'); P.p(6, 5, '#ffd0e4'); P.p(2, 1, '#ffd0e4'); });
  } else if (r === 2) {
    if (o === 1) s = L(2, 34, 38, -9, -22, P => { P.ell(17, 35, 10, 2, 'rgba(0,0,0,.25)'); P.rect(15, 12, 3, 24, '#6a4a34'); P.rect(17, 12, 1, 24, '#4a3424'); P.rect(12, 14, 4, 1, '#6a4a34'); P.rect(18, 12, 5, 1, '#6a4a34');
      P.ell(17, 9, 16, 6, '#2e5a2e'); P.ell(16, 7, 15, 5, '#3a6a3a'); P.ell(14, 5, 10, 3, '#4a7c44'); P.speck(['#5a8a4c', '#2a4a28'], 40, 30, 10, 2, 2); });
    if (o === 2) s = L(2, 12, 40, 2, -24, P => { P.ell(6, 37, 5, 2, 'rgba(0,0,0,.25)'); P.rect(5, 33, 2, 5, '#4a3424'); for (let y = 1; y < 34; y++) { const w = Math.round(Math.sin(Math.min(1, y / 30) * Math.PI) * 3.6 + .6); P.rect(6 - w, y, w * 2, 1, '#1f4a2e'); P.rect(6 - w, y, 1, 1, '#2e6a40'); } P.speck(['#2e6a40', '#163a24'], 30, 8, 30, 2, 3); });
    if (o === 3) s = L(2, 16, 13, 0, 3, P => { P.ell(8, 10, 7, 2, 'rgba(0,0,0,.25)'); P.ell(8, 7, 7, 5, '#a08a6a'); P.ell(7, 6, 6, 4, '#c0aa88'); P.ell(6, 5, 4, 2, '#d8c4a0'); });
    if (o === 4) s = L(1, 14, 28, 1, -11, P => { P.ell(7, 26, 6, 2, 'rgba(0,0,0,.28)'); P.rect(2, 5, 10, 20, '#e8e4dc'); for (let x = 3; x < 12; x += 2) P.rect(x, 6, 1, 18, '#c8c4bc'); P.rect(2, 5, 2, 20, '#f8f4ee'); P.rect(1, 2, 12, 3, '#f0ece4'); P.rect(1, 22, 12, 3, '#d0ccc4'); P.rect(1, 4, 12, 1, '#c8c4bc'); });
    if (o === 18) s = L(1, 14, 16, 1, 1, P => { P.ell(7, 14, 6, 2, 'rgba(0,0,0,.28)'); P.rect(2, 4, 10, 9, '#e8e4dc'); for (let x = 3; x < 12; x += 2) P.rect(x, 5, 1, 8, '#c8c4bc'); P.rect(1, 11, 12, 3, '#d0ccc4'); P.p(4, 3, '#e8e4dc'); P.p(9, 2, '#e8e4dc'); });
    if (o === 5) s = L(2, 16, 28, 0, -12, (P, v) => { P.rect(0, 0, 16, 11, '#e0d0aa'); P.speck(['#ecdcb8', '#cfbe98'], 18, 16, 10); P.rect(0, 11, 16, 17, '#c8b68c'); for (let y = 13; y < 28; y += 4) { P.rect(0, y, 16, 1, '#a89670'); const q = (y / 4 | 0) % 2 ? 4 : 10; P.rect(q, y - 3, 1, 3, '#a89670'); } if (v) { P.ell(8, 22, 4, 6, '#3a2e22'); P.rect(4, 22, 9, 6, '#3a2e22'); } P.rect(0, 10, 16, 1, '#b8a680'); });
    if (o === 16) s = L(3, 8, 6, 4, 8, (P, v) => { const col = v === 2 ? '#a8a058' : '#c0b868'; P.rect(1, 3, 1, 3, col); P.rect(3, 1, 1, 5, col); P.rect(5, 2, 1, 4, col); });
    if (o === 17) s = L(3, 8, 6, 4, 8, (P, v) => { P.rect(3, 3, 1, 3, '#5a7a3a'); P.rect(2, 1, 3, 2, v === 2 ? '#ffffff' : '#e8402a'); P.p(3, 1, '#2a1a1a'); P.rect(6, 4, 1, 2, '#5a7a3a'); P.p(6, 3, '#e8402a'); });
  } else if (r === 3) {
    if (o === 15 || o === 2) s = L(2, 30, 40, -7, -24, (P, v) => { P.ell(15, 37, 8, 2, 'rgba(0,0,0,.25)'); for (let y = 12; y < 38; y++) { const x = 14 + Math.round(Math.sin(y * .12 + v) * 2); P.rect(x, y, 3, 1, y % 3 ? '#9a7040' : '#7a5430'); }
      const top = 13 + Math.round(Math.sin(12 * .12 + v) * 2); for (const [ax, ay] of [[-12, 4], [12, 5], [-9, -5], [9, -6], [0, -9], [-13, 0]]) { for (let k = 0; k < 10; k++) { const t = k / 10; P.rect(top + ax * t, 12 + ay * t + t * t * 6, 2, 1, k % 2 ? '#4a8a3a' : '#6aa84a'); } } P.ell(top + 1, 13, 2, 2, '#5a3a1a'); P.p(top, 12, '#8a6a3a'); });
    if (o === 3) s = L(2, 16, 13, 0, 3, P => { P.ell(8, 10, 7, 2, 'rgba(0,0,0,.25)'); P.ell(8, 7, 7, 5, '#a87a44'); P.ell(7, 6, 6, 4, '#c8985a'); P.ell(6, 5, 4, 2, '#e0b878'); });
  } else if (r === 5) {
    if (o === 1) s = L(2, 30, 36, -7, -20, P => { P.ell(15, 33, 9, 2, 'rgba(0,0,0,.3)'); P.rect(14, 12, 3, 22, '#1a141e'); for (const [x0, y0, x1, y1] of [[15, 18, 5, 8], [15, 15, 25, 5], [15, 22, 24, 14], [15, 13, 10, 2]]) { const n = 10; for (let k = 0; k <= n; k++) P.rect(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, 2, 1, '#1a141e'); P.p(x1, y1, '#f0c040'); } });
    if (o === 2) s = L(2, 14, 40, 1, -24, P => { P.ell(7, 37, 6, 2, 'rgba(0,0,0,.3)'); for (let y = 2; y < 38; y++) { const w = Math.round(y / 38 * 6) + 1; P.rect(7 - w, y, w * 2, 1, '#221c28'); P.rect(7 - w, y, 1, 1, '#4a3a5a'); } P.rect(6, 1, 2, 2, '#f0c040'); });
    if (o === 4) s = L(1, 14, 28, 1, -11, P => { P.ell(7, 26, 6, 2, 'rgba(0,0,0,.3)'); P.rect(2, 5, 10, 20, '#2a2430'); P.rect(2, 5, 2, 20, '#4a4052'); P.rect(1, 2, 12, 3, '#3a3242'); P.rect(1, 22, 12, 3, '#1e1a24'); P.rect(2, 12, 10, 2, '#f0c040'); });
    if (o === 16) s = L(3, 8, 6, 4, 8, P => { P.rect(1, 3, 1, 3, '#6a6070'); P.rect(3, 1, 1, 5, '#7a7080'); P.rect(5, 2, 1, 4, '#5a5262'); });
    if (o === 17) s = L(3, 8, 6, 4, 8, P => { P.rect(3, 3, 1, 3, '#2a2430'); P.rect(2, 1, 3, 2, '#141018'); P.p(3, 1, '#f0c040'); });
  }
  return (OZC[key] = s);
}

// ---------- casas con el estilo de cada país ----------
const HSPRZ = {};
function casaPais(ti, v) {
  const key = ti + '_' + v; if (HSPRZ[key]) return HSPRZ[key];
  const c = mk(48, 50), q = painter(c, 1500 + ti * 10 + v); q.ell(24, 47, 23, 3, 'rgba(0,0,0,.25)');
  const techo = (y0, y1, wmax, k, cols) => { for (let y = y0; y < y1; y++) { const w = Math.min(wmax, 4 + (y - y0) * k); q.rect(24 - w, y, w * 2, 1, (y - y0) % 3 === 2 ? cols[1] : cols[0]); q.p(24 - w, y, cols[2]); } };
  if (ti === 0) { // Inglaterra: entramado de madera, techo de pizarra o paja, ventanas de rombos
    q.rect(3, 22, 42, 26, '#ece4d0'); q.speck(['#e0d8c2', '#f4eedc'], 30, 42, 24, 3, 23);
    const vg = '#3a2a20'; for (const x of [3, 14, 33, 43]) q.rect(x, 22, 2, 26, vg); q.rect(3, 22, 42, 2, vg); q.rect(3, 34, 42, 2, vg);
    for (let k = 0; k < 10; k++) { q.p(5 + k, 24 + k, vg); q.p(42 - k, 24 + k, vg); }
    techo(0, 24, 25, 1.1, v % 2 ? ['#a8884a', '#8a6c34', '#c8a860'] : ['#4a4e5a', '#3a3e48', '#5e6270']);
    q.rect(0, 22, 48, 2, v % 2 ? '#8a6c34' : '#3a3e48'); q.rect(34, 1, 5, 9, '#8a4a3a'); q.rect(34, 1, 5, 2, '#5a2a20');
    q.rect(20, 37, 8, 11, '#4a2e1a'); q.ell(24, 37, 4, 2, '#4a2e1a'); q.p(26, 42, '#e0b040');
    for (const wx of [6, 35]) { q.rect(wx, 26, 7, 7, vg); q.rect(wx + 1, 27, 5, 5, '#a8c8d8'); q.p(wx + 3, 27, vg); q.p(wx + 2, 28, vg); q.p(wx + 4, 28, vg); q.p(wx + 1, 29, vg); q.p(wx + 5, 29, vg); q.p(wx + 2, 30, vg); q.p(wx + 4, 30, vg); q.p(wx + 3, 31, vg); }
    if (v === 2) for (let x = 6; x < 14; x += 2) q.p(x, 34, ['#ff7a9a', '#ffe14a', '#ffffff'][x % 3]);
  } else if (ti === 1) { // Japón: madera oscura, paneles de papel y techo curvo de tejas
    q.rect(5, 24, 38, 24, '#5a3a2a'); for (const x of [7, 17, 30]) { q.rect(x, 27, 9, 14, '#f0e8d8'); for (let y = 30; y < 41; y += 4) q.rect(x, y, 9, 1, '#8a6a4a'); q.rect(x + 4, 27, 1, 14, '#8a6a4a'); }
    q.rect(3, 44, 42, 4, '#8a8a90'); q.rect(3, 44, 42, 1, '#a8a8b0');
    for (let y = 6; y < 24; y++) { const w = Math.min(26, 10 + (y - 6) * 1.1); q.rect(24 - w, y, w * 2, 1, y % 2 ? '#3a3e48' : '#4a4e5a'); }
    q.rect(0, 22, 48, 2, '#2a2e38'); q.rect(0, 20, 3, 2, '#2a2e38'); q.rect(45, 20, 3, 2, '#2a2e38'); q.p(0, 19, '#2a2e38'); q.p(47, 19, '#2a2e38');
    q.rect(12, 4, 24, 2, '#2a2e38'); q.rect(10, 3, 3, 2, '#2a2e38'); q.rect(35, 3, 3, 2, '#2a2e38');
    q.rect(19, 34, 10, 10, '#3a2418'); q.rect(23, 34, 1, 10, '#8a6a4a');
    q.ell(40, 33, 3, 4, '#d8302a'); q.rect(39, 28, 2, 1, '#2a2a2a'); q.p(39, 33, '#ffd27a'); q.rect(38, 36, 4, 1, '#2a2a2a');
    if (v % 2) { q.rect(5, 46, 3, 2, '#c8302a'); }
  } else if (ti === 2) { // Italia: paredes de colores, techo bajo de terracota y persianas verdes
    const muros = ['#e8b860', '#f0b8a0', '#e8907a', '#f0d890'], m = muros[v % 4];
    q.rect(3, 14, 42, 34, m); q.speck([shade(m, -.08), shade(m, .08)], 50, 42, 34, 3, 14);
    for (let y = 8; y < 16; y++) { const w = Math.min(26, 18 + (y - 8) * 1.2); q.rect(24 - w, y, w * 2, 1, y % 2 ? '#c8603a' : '#b0502e'); }
    for (let x = 1; x < 47; x += 3) q.p(x, 15, '#8a3a20');
    for (const [wx, wy] of [[7, 20], [33, 20], [7, 32], [33, 32]]) { q.rect(wx, wy, 8, 7, '#3a2a22'); q.rect(wx - 2, wy, 2, 7, '#3a7a4a'); q.rect(wx + 8, wy, 2, 7, '#3a7a4a'); for (let y = wy; y < wy + 7; y += 2) { q.p(wx - 2, y, '#2a5a3a'); q.p(wx + 9, y, '#2a5a3a'); } if (wy === 20) for (let x = wx; x < wx + 8; x += 2) q.p(x, wy + 7, ['#e8402a', '#ffffff', '#e8402a'][x % 3]); }
    q.rect(19, 34, 10, 14, '#6a3a22'); q.ell(24, 34, 5, 3, '#6a3a22'); q.p(27, 41, '#e0b040'); q.rect(18, 31, 12, 1, shade(m, -.2));
    if (v === 1) { q.rect(18, 26, 12, 1, '#2a2a2a'); for (let x = 18; x < 30; x += 2) q.rect(x, 27, 1, 3, '#2a2a2a'); }
  } else if (ti === 3) { // Egipto: adobe, techo plano con parapeto y franja pintada
    q.rect(3, 12, 42, 36, '#d8b07a'); q.speck(['#c89a62', '#e8c890', '#d0a46c'], 60, 42, 36, 3, 12);
    q.rect(3, 8, 42, 5, '#e8c890'); q.rect(3, 12, 42, 2, '#b8905a'); for (let x = 3; x < 45; x += 6) q.rect(x, 6, 3, 2, '#d8b07a');
    for (let x = 3; x < 45; x += 4) { q.rect(x, 16, 2, 2, '#2a6ab0'); q.rect(x + 2, 16, 2, 2, '#e0b040'); }
    for (const wx of [8, 34]) { q.rect(wx, 22, 6, 6, '#3a2a1a'); q.rect(wx - 1, 21, 8, 1, '#e8c890'); }
    q.rect(19, 30, 10, 18, '#4a3220'); q.rect(17, 28, 14, 2, '#e8c890');
    const aw = [['#c8302a', '#f0e8d0'], ['#2a6ab0', '#f0e8d0'], ['#3a8a4a', '#f0e8d0'], ['#e0b040', '#8a3a20']][v % 4]; for (let i = 0; i < 6; i++) q.rect(15 + i * 3, 25, 3, 3, aw[i % 2]);
    if (v === 2) { q.rect(40, 0, 2, 9, '#8a6a3a'); for (const [ax, ay] of [[-6, 3], [6, 3], [-4, -1], [4, -1]]) q.rect(41 + ax / 2, 1 + ay / 2, 3, 1, '#4a8a3a'); }
  } else { // Estados Unidos: madera, frente alto con letrero, porche y nieve
    q.rect(3, 20, 42, 28, '#8a5a3a'); for (let y = 21; y < 48; y += 3) q.rect(3, y, 42, 1, '#6a4028'); q.speck(['#a06a44', '#7a4a2e'], 30, 42, 26, 3, 21);
    const alto = [4, 2, 6, 3][v % 4]; q.rect(3, alto, 42, 18, '#9a6a44'); for (let y = alto + 1; y < 20; y += 3) q.rect(3, y, 42, 1, '#7a4a2e'); q.rect(3, alto, 42, 2, '#f4f8fc'); q.rect(2, alto + 1, 44, 1, '#d8e8f4');
    q.rect(9, alto + 5, 30, 7, '#3a2a1a'); for (let x = 12; x < 36; x += 3) q.rect(x, alto + 7, 2, 3, '#e8d8a0');
    q.rect(3, 30, 42, 2, '#5a3a22'); q.rect(3, 29, 42, 1, '#f4f8fc'); q.rect(5, 32, 2, 16, '#5a3a22'); q.rect(41, 32, 2, 16, '#5a3a22');
    q.rect(20, 34, 8, 14, '#3a2416'); q.p(26, 41, '#e0b040');
    for (const wx of [9, 32]) { q.rect(wx, 35, 7, 6, '#3a2a1a'); q.rect(wx + 1, 36, 5, 4, '#ffd27a'); q.rect(wx + 1, 36, 2, 2, '#fff0b0'); }
    q.rect(3, 46, 42, 2, '#e8f0f8');
  }
  return (HSPRZ[key] = { c, dx: 0, dy: -34 });
}
houseSpr = function (h) { const ti = h ? h[3] : 0, v = h ? h[4] : 0; return casaPais(clamp(ti | 0, 0, 4), v | 0); };
STCOL.splice(0, 5, ['#3a4a6a', '#e8e0d0', '#2a3450'], ['#c8302a', '#f0e8d8', '#8a2020'], ['#2f6a4a', '#f0ece0', '#1f4a34'], ['#2a6ab0', '#e0b040', '#1a4a80'], ['#8a5a3a', '#e8d8a0', '#5a3a22']);
for (const k in STSPR) delete STSPR[k];

// ---------- edificios de las aldeas ----------
const ASPR = {};
function aldSpr(k) {
  if (ASPR[k]) return ASPR[k];
  let c, q, dx = 0, dy = -34;
  if (k === 'capilla') { c = mk(48, 66); q = painter(c, 1601); dy = -50;
    q.ell(24, 63, 23, 3, 'rgba(0,0,0,.25)'); q.rect(4, 34, 40, 30, '#8a8a92'); for (let y = 36; y < 64; y += 4) for (let x = 4 + (y / 4 % 2) * 4; x < 44; x += 8) q.rect(x, y, 1, 3, '#6a6a72');
    for (let y = 24; y < 36; y++) { const w = Math.min(24, (y - 24) * 2.2 + 2); q.rect(24 - w, y, w * 2, 1, '#4a4e5a'); }
    q.rect(17, 6, 14, 30, '#9a9aa2'); for (let y = 0; y < 8; y++) q.rect(24 - y, y, y * 2, 1, '#4a4e5a'); q.rect(23, 0, 2, 4, '#e0c060'); q.rect(21, 1, 6, 1, '#e0c060');
    q.ell(24, 18, 4, 4, '#3a3a44'); q.ell(24, 18, 3, 3, '#c84a8a'); q.p(24, 18, '#ffe14a'); q.p(23, 16, '#6ab0ff'); q.p(25, 20, '#6ab0ff');
    q.ell(24, 50, 5, 4, '#3a2416'); q.rect(19, 50, 11, 14, '#3a2416'); q.p(27, 57, '#e0b040');
    for (const wx of [9, 35]) { q.ell(wx + 2, 44, 2, 3, '#3a3a44'); q.rect(wx, 44, 5, 6, '#3a3a44'); q.rect(wx + 1, 44, 3, 5, '#8a6ac8'); } }
  else if (k === 'templo') { c = mk(48, 54); q = painter(c, 1602); dy = -38;
    q.ell(24, 51, 23, 3, 'rgba(0,0,0,.25)'); q.rect(2, 46, 44, 6, '#8a8a90'); q.rect(2, 46, 44, 1, '#a8a8b0');
    for (const x of [6, 16, 30, 40]) q.rect(x, 28, 3, 18, '#c8302a'); q.rect(9, 30, 31, 14, '#3a2418'); q.rect(19, 32, 10, 12, '#f0e8d8'); q.rect(23, 32, 1, 12, '#8a6a4a');
    for (let y = 4; y < 28; y++) { const w = Math.min(26, 6 + (y - 4) * 1.2); q.rect(24 - w, y, w * 2, 1, y % 2 ? '#2e3240' : '#3e4250'); }
    q.rect(0, 26, 48, 2, '#1e2230'); q.rect(0, 24, 3, 2, '#1e2230'); q.rect(45, 24, 3, 2, '#1e2230'); q.rect(18, 2, 12, 3, '#1e2230'); q.rect(22, 8, 4, 4, '#e0b040'); }
  else if (k === 'torii') { c = mk(48, 44); q = painter(c, 1603); dy = -28;
    q.ell(8, 42, 4, 1, 'rgba(0,0,0,.25)'); q.ell(40, 42, 4, 1, 'rgba(0,0,0,.25)');
    q.rect(6, 6, 4, 37, '#c8302a'); q.rect(38, 6, 4, 37, '#c8302a'); q.rect(6, 6, 1, 37, '#e04a3a'); q.rect(38, 6, 1, 37, '#e04a3a'); q.rect(5, 40, 6, 3, '#2a2a2a'); q.rect(37, 40, 6, 3, '#2a2a2a');
    q.rect(0, 2, 48, 3, '#1e1a1e'); q.rect(1, 5, 46, 2, '#c8302a'); q.p(0, 1, '#1e1a1e'); q.p(47, 1, '#1e1a1e'); q.rect(3, 12, 42, 2, '#c8302a'); q.rect(22, 7, 4, 5, '#c8302a'); }
  else if (k === 'carpa' || k === 'jaima') { c = mk(48, 50); q = painter(c, 1604 + (k === 'jaima' ? 1 : 0));
    const [a, b] = k === 'carpa' ? ['#e8dcc0', '#c8b890'] : ['#5a3a2a', '#e8d8b0'];
    q.ell(24, 47, 23, 3, 'rgba(0,0,0,.25)');
    for (let y = 14; y < 48; y++) { const w = Math.min(22, 4 + (y - 14) * 0.9); q.rect(24 - w, y, w * 2, 1, ((y - 14) >> 2) % 2 && k === 'jaima' ? b : a); }
    if (k === 'carpa') for (let x = 6; x < 44; x += 6) q.rect(x, 30, 1, 18, b);
    q.rect(23, 8, 2, 8, '#6a4a2a'); q.p(24, 7, '#c8302a'); q.ell(24, 42, 5, 6, '#2a1e16'); q.rect(19, 42, 11, 6, '#2a1e16');
    if (k === 'carpa') { q.rect(34, 40, 8, 6, '#8a6a3a'); q.rect(35, 38, 6, 2, '#e8e0d0'); } }
  else if (k === 'estacion') { c = mk(48, 50); q = painter(c, 1606);
    q.ell(24, 47, 23, 3, 'rgba(0,0,0,.25)'); q.rect(3, 20, 42, 28, '#a85a3a'); for (let y = 21; y < 48; y += 3) q.rect(3, y, 42, 1, '#8a4228');
    for (let y = 4; y < 22; y++) { const w = Math.min(26, 8 + (y - 4) * 1.1); q.rect(24 - w, y, w * 2, 1, y % 3 ? '#3a3a44' : '#4a4a54'); } q.rect(0, 20, 48, 2, '#f4f8fc'); q.rect(14, 4, 20, 1, '#f4f8fc');
    q.ell(24, 13, 4, 4, '#f0ece0'); q.ell(24, 13, 3, 3, '#ffffff'); q.p(24, 11, '#2a2a2a'); q.p(24, 12, '#2a2a2a'); q.p(25, 13, '#2a2a2a');
    q.rect(9, 26, 30, 5, '#2a2a2a'); for (let x = 11; x < 37; x += 3) q.rect(x, 27, 2, 3, '#e8d8a0');
    q.rect(20, 34, 8, 14, '#3a2416'); for (const wx of [8, 33]) { q.rect(wx, 35, 7, 7, '#3a2a1a'); q.rect(wx + 1, 36, 5, 5, '#ffd27a'); } }
  else if (k === 'locomotora') { c = mk(64, 40); q = painter(c, 1607); dy = -24;
    q.ell(32, 37, 30, 3, 'rgba(0,0,0,.3)'); q.rect(0, 34, 64, 2, '#5a4a3a');
    q.rect(6, 14, 34, 16, '#2a2a30'); q.rect(6, 14, 34, 2, '#4a4a54'); q.rect(8, 22, 30, 1, '#c8a050'); q.rect(38, 8, 18, 22, '#3a1a1a'); q.rect(40, 11, 6, 6, '#ffd27a'); q.rect(48, 11, 6, 6, '#ffd27a'); q.rect(36, 6, 22, 3, '#1a1a1e');
    q.rect(10, 4, 6, 10, '#2a2a30'); q.rect(8, 2, 10, 3, '#1a1a1e'); q.rect(24, 8, 6, 6, '#c8a050'); q.ell(3, 26, 3, 4, '#ffe8a0'); q.rect(0, 28, 6, 4, '#8a1a1a');
    for (const [wx, r] of [[12, 5], [26, 5], [46, 4]]) { q.ell(wx, 31, r, r, '#c8302a'); q.ell(wx, 31, r - 2, r - 2, '#2a2a30'); q.p(wx, 31, '#c8a050'); }
    q.rect(10, 30, 38, 1, '#9a9aa2'); q.rect(6, 12, 4, 2, '#f4f8fc'); q.rect(38, 6, 20, 2, '#f4f8fc'); }
  return (ASPR[k] = { c, dx, dy });
}

// ================= aldeas nuevas: una en cada país =================
const ALDEAS = [
  { id: 'hollowmere', r: 0, n: 'Cementerio de Hollowmere', s: 'Inglaterra · la aldea de los sepultureros', piso: [2, 3],
    edif: [['capilla', -1, -3], ['casa', -7, 1, 0, 2], ['casa', 5, 1, 0, 3]], props: [[3, -4, 4], [3, -2, 4], [3, 0, 4], [3, 2, 4], [3, 4, 4], [3, -5, -3], [3, 5, -3]],
    gente: [{ id: 'ald_silas', n: 'Silas el sepulturero', pal: { skin: '#e0c8b0', hair: '#5a5a5a', shirt: '#3a3a40', acc: '#8a8a90', belt: '#2a2a2a', pants: '#2a2a30', boots: '#1a1a1a', hat: '#2a2a2a', beard: '#5a5a5a' }, cura: 0,
      t: ['Cavo tumbas desde los doce años. Desde el eclipse, algunas amanecen cavadas... desde adentro.', 'La lápida más vieja del cementerio no tiene nombre. Solo una fecha y un sol tachado.', 'Las catacumbas de Saint Hollow corren bajo todo el páramo. Yo no bajo. Ya no.'] },
      { id: 'ald_prudence', n: 'Hermana Prudence', pal: { skin: '#f0d0b8', hair: '#2a2a2a', shirt: '#1e1e26', acc: '#f0f0f0', belt: '#1e1e26', pants: '#1e1e26', boots: '#1a1a1a', robe: 1, hood: '#1e1e26', scarf: '#f0f0f0' }, cura: 1,
      t: ['Descansa, hijo. La capilla está abierta para cualquiera que pelee contra la oscuridad.', 'Tu padre rezó aquí antes de partir a Egipto. No pidió protección. Pidió que tú no tuvieras que seguirlo.'] }],
    llegada: [['Hermana Prudence', 'Bienvenido al Cementerio de Hollowmere. Aquí enterramos a los que la niebla se lleva. Si necesitas descansar, la capilla tiene una banca para ti.'], ['Rocco', '(Tantas tumbas nuevas... la Orden lleva mucho tiempo trabajando aquí.)']] },
  { id: 'kagero', r: 1, n: 'Santuario Kagerō', s: 'Japón · el templo de la montaña', piso: [2, 3],
    edif: [['templo', -1, -3], ['torii', -1, 4], ['casa', -7, 0, 1, 2], ['casa', 5, 0, 1, 3]], props: [[12, -3, 1], [12, 3, 1], [12, -3, 3], [12, 3, 3]],
    gente: [{ id: 'ald_ren', n: 'Monje Ren', pal: { skin: '#e8c098', hair: '#e8c098', shirt: '#d8782a', acc: '#e8c060', belt: '#8a3a1a', pants: '#8a3a1a', boots: '#3a2a1a', robe: 1 }, cura: 1,
      t: ['Cada farol que se apaga es una oración que nadie escuchó. Ayúdanos a encenderlos otra vez.', 'Tu espíritu está inquieto. Respira. Un puño tranquilo golpea más hondo.'] },
      { id: 'ald_asuka', n: 'Asuka la guardiana del templo', pal: { skin: '#f0d0b0', hair: '#1a1418', shirt: '#f4f4f4', acc: '#c8302a', belt: '#c8302a', pants: '#c8302a', boots: '#2a2a2a', bun: 1 }, cura: 0,
      t: ['Yoru venía a este templo cada primavera con su prometido. Dejaban un farol encendido para cada uno.', 'Los komainu de piedra cuidaban esta puerta. Desde el eclipse, persiguen a los monjes.', 'Dicen que el Sol Negro vino a Japón buscando un espíritu que pudiera tocar el tiempo.'] }],
    llegada: [['Asuka la guardiana del templo', 'Pasa bajo el torii con respeto, viajero. El Santuario Kagerō es el único lugar del bosque donde los faroles todavía se encienden.'], ['Rocco', '(Aquí el aire está quieto. Hasta mi espíritu se calma.)']] },
  { id: 'anfiteatro', r: 2, n: 'Excavación del Anfiteatro', s: 'Italia · el campamento de los arqueólogos', piso: [7, 3],
    edif: [['carpa', -7, -2], ['carpa', 5, -2]], props: [[4, -3, 3], [4, -1, 3], [4, 1, 3], [4, 3, 3], [18, 5, 3], [18, -5, 3]],
    gente: [{ id: 'ald_rinaldi', n: 'Profesor Ottavio Rinaldi', pal: { skin: '#e8c098', hair: '#c8c8c8', shirt: '#c8b890', acc: '#5a4a2a', belt: '#5a3a22', pants: '#8a7a5a', boots: '#3a2a1a', hat: '#c8b890', glasses: 1, beard: '#c8c8c8' }, cura: 0,
      t: ['Trabajé con tu padre en tres excavaciones. Leandro leía las piedras como quien lee un periódico.', 'Bajo este anfiteatro encontramos una moneda con un sol negro. Mil años de antigüedad. La Orden es más vieja de lo que crees.', 'Las ruinas de noche no son lugar para arqueólogos. Ni para nadie, la verdad.'] },
      { id: 'ald_pia', n: 'Pia la cartógrafa', pal: { skin: '#f0c8a8', hair: '#6a3a1a', shirt: '#4a6a8a', acc: '#e8e0d0', belt: '#3a2a1a', pants: '#3a3a4a', boots: '#2a2a2a', bun: 1, scarf: '#e8a040' }, cura: 1,
      t: ['Siéntate en la carpa y descansa un rato. Tengo té y un mapa nuevo de las cisternas... con más agujeros que mapa.', 'Las cisternas del Emperador llegan hasta debajo de Porto Veraldi. Por ahí suben los legionarios.'] }],
    llegada: [['Profesor Ottavio Rinaldi', '¡Un Valente! Tienes la misma frente terca que tu padre. Bienvenido a la excavación. Cuidado con las columnas: algunas tienen dos mil años y muy mal humor.'], ['Rocco', '(¿Conocía a papá? Tengo que preguntarle más.)']] },
  { id: 'sefet', r: 3, n: 'Oasis de Sefet', s: 'Egipto · el descanso de las caravanas', piso: [8, 3], agua: [3, 1],
    edif: [['jaima', -7, -2], ['jaima', -7, 3]], props: [[15, 1, -2], [15, 6, -1], [15, 6, 3], [15, 1, 4]],
    gente: [{ id: 'ald_layla', n: 'Layla la caravanera', pal: { skin: '#a8714f', hair: '#1a1010', shirt: '#2a4aa0', acc: '#e0b040', belt: '#5a3a22', pants: '#e8dcc0', boots: '#5a3a22', hood: '#2a4aa0', scarf: '#e0b040' }, cura: 1,
      t: ['Bebe, descansa, y después decide si quieres morir en la pirámide. En ese orden.', 'Mi caravana encontró a tu padre perdido en el desierto, hace diez años. Hablaba con alguien que no estaba ahí.'] },
      { id: 'ald_omar', n: 'Omar el guía', pal: { skin: '#9a6a4a', hair: '#1a1010', shirt: '#f0ece0', acc: '#c8302a', belt: '#5a3a22', pants: '#e8dcc0', boots: '#5a3a22', hood: '#f0ece0', beard: '#1a1010' }, cura: 0,
      t: ['Las palmeras del oasis marcan el camino a Khemaru. Si no ves palmeras, estás perdido.', 'La arena hirviente no es lava, pero quema igual. No la pises descalzo. Ni calzado.', 'La Pirámide del Rey sin Rostro no tiene entrada en ningún mapa. Y sin embargo, todos los que buscan la encuentran.'] }],
    llegada: [['Layla la caravanera', '¡Agua, sombra y dátiles! Bienvenido al Oasis de Sefet, extranjero. Aquí nadie pregunta de dónde vienes... aunque tu espíritu llama bastante la atención.'], ['Rocco', '(Papá pasó por aquí. Lo siento en la espalda.)']] },
  { id: 'halloway', r: 4, n: 'Estación Halloway', s: 'Estados Unidos · el último tren de la sierra', piso: [15, 3],
    edif: [['estacion', -2, -3], ['locomotora', -6, 3], ['casa', 5, 1, 4, 2]], props: [],
    gente: [{ id: 'ald_moe', n: 'Jefe de estación Moe', pal: { skin: '#e0b090', hair: '#5a5a5a', shirt: '#2a3a6a', acc: '#e0c060', belt: '#2a2a2a', pants: '#2a3a6a', boots: '#1a1a1a', hat: '#2a3a6a', beard: '#5a5a5a', beardL: 1 }, cura: 0,
      t: ['El último tren salió hace un año. Desde que despertó la dragona, nadie quiere subir a la sierra.', 'Esta locomotora se congeló en una sola noche. Con el maquinista adentro. Todavía toca el silbato a medianoche.', 'Silver Creek está al otro lado del paso. Si oyes cadenas, cambia de camino.'] },
      { id: 'ald_clara', n: 'Clara la telegrafista', pal: { skin: '#f0d0b8', hair: '#c8803a', shirt: '#e8e0f0', acc: '#3a3a5a', belt: '#3a3a5a', pants: '#3a3a5a', boots: '#2a2a2a', bun: 1, glasses: 1 }, cura: 1,
      t: ['Calienta las manos junto a la estufa, muchacho. Te preparo un café que resucita muertos. Bueno, no a los de la mina.', 'Ayer llegó un telegrama sin remitente. Decía solo: "Tic, tac, Valente". No me gustó nada.'] }],
    llegada: [['Jefe de estación Moe', '¡Pasajero a la vista! Bueno, no hay trenes, pero igual: bienvenido a la Estación Halloway. Tenemos estufa, café y una locomotora embrujada. Elige.'], ['Rocco', '(¿Una locomotora embrujada? Mejor no le pregunto.)']] },
];
const ALDH = new Map(); // casilla del ancla -> edificio de aldea
function ubicarAldea(a) {
  const R = REG[a.r], ox = R.cx * 64, oy = R.cy * 72, t = TOWNS[a.r], d0 = DPOS[a.r];
  let best = null, bs = 1e9;
  for (let cy = oy + 12; cy <= oy + 60; cy += 2) for (let cx = ox + 12; cx <= ox + 52; cx += 2) {
    const dt = Math.hypot(cx - t.x, cy - t.y); if (dt < 21) continue;
    if (Math.hypot(cx - d0[0], cy - d0[1]) < 13) continue;
    if (GATES.some(g => Math.hypot(g.x - cx, g.y - cy) < 13) || Math.hypot(ALTAR[0] - cx, ALTAR[1] - cy) < 14) continue;
    let mal = 0, bloq = false;
    for (let y = cy - 7; y <= cy + 7 && !bloq; y++) for (let x = cx - 9; x <= cx + 9; x++) {
      if (!inb(x, y) || y >= WH) { bloq = true; break; } const i = idx(x, y);
      if (G[i] === 18 || TOWNMAP[i] || [11, 22, 23, 24].includes(O[i]) || Z[i] !== R.z) { bloq = true; break; }
      if (GSOLID[G[i]]) mal += 2; else if (O[i] && !ODECO[O[i]]) mal += 1; if (!REACH[i] && !GSOLID[G[i]]) mal += 1;
    }
    if (bloq) continue;
    const sc = mal + Math.abs(dt - 25) * .8; if (sc < bs) { bs = sc; best = [cx, cy]; }
  }
  return best;
}
function construirAldea(a) {
  const p = ubicarAldea(a); if (!p) { a.x = -99; a.y = -99; return; }
  const cx = p[0], cy = p[1]; a.x = cx; a.y = cy;
  for (let y = cy - 7; y <= cy + 7; y++) for (let x = cx - 9; x <= cx + 9; x++) {
    const d = Math.hypot((x - cx) / 9, (y - cy) / 7); if (d > 1) continue; const i = idx(x, y);
    if (O[i] && !ODECO[O[i]]) O[i] = 0; if (GSOLID[G[i]] || G[i] === 13) G[i] = a.piso[0];
    if (d < .45) G[i] = a.piso[1]; else if (d < .8 && (a.r === 0 || a.r === 4)) G[i] = a.piso[0];
  }
  if (a.agua) { const [ax, ay] = [cx + a.agua[0], cy + a.agua[1]]; for (let y = ay - 2; y <= ay + 2; y++) for (let x = ax - 2; x <= ax + 3; x++) if (Math.hypot((x - ax - .5) / 2.6, (y - ay) / 1.8) < 1) { G[idx(x, y)] = 4; O[idx(x, y)] = 0; } }
  for (const [k, dx, dy, ti, v] of a.edif) {
    const hx = cx + dx, hy = cy + dy, w = k === 'locomotora' ? 4 : 3;
    for (let yy = -1; yy <= 0; yy++) for (let xx = 0; xx < w; xx++) { const i = idx(hx + xx, hy + yy); O[i] = 9; PATH[i] = 0; }
    if (k === 'torii') { O[idx(hx + 1, hy - 1)] = 0; O[idx(hx + 1, hy)] = 0; O[idx(hx, hy - 1)] = 0; O[idx(hx + 2, hy - 1)] = 0; }
    O[idx(hx, hy)] = 8; ALDH.set(idx(hx, hy), { k, ti, v, a: a.id });
  }
  for (const [o, dx, dy] of a.props) O[idx(cx + dx, cy + dy)] = o;
  // camino de tierra hasta el pueblo del país
  const t = TOWNS[a.r], pathT = a.r === 3 ? 8 : a.r === 4 ? 15 : 2, L = Math.hypot(t.x - cx, t.y - cy);
  for (let s = 6; s < L; s += .5) {
    const x = cx + (t.x - cx) * s / L, y = cy + (t.y - cy) * s / L + Math.sin(s * .25) * 1.5;
    for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) {
      const X = Math.round(x + xx), Y = Math.round(y + yy); if (!inb(X, Y) || Y >= WH) continue; const i = idx(X, Y);
      if (Math.hypot(X - x, Y - y) > 1.2 || G[i] === 18 || TOWNMAP[i] || [8, 9, 10, 11, 13, 14, 22, 23, 24].includes(O[i])) continue;
      if (O[i] && !ODECO[O[i]]) O[i] = 0; PATH[i] = 1;
      if (G[i] === 4 || G[i] === 12) G[i] = 13; else if (G[i] !== 3 && G[i] !== 13) G[i] = pathT;
    }
  }
}
{ const _gw = genWorld; genWorld = function () { _gw(); ALDH.clear(); for (const a of ALDEAS) construirAldea(a); floodReach(); }; }
const aldeaEn = (px, py) => ALDEAS.find(a => Math.hypot(px / 16 - a.x - .5, (py / 16 - a.y - .5) * 1.25) < 8.5);
{ const _td = townD; townD = function (x, y) { const b = _td(x, y); if (y >= WH * 16) return b; let m = b; for (const a of ALDEAS) { const d = Math.hypot(x / 16 - a.x - .5, (y / 16 - a.y - .5) * 1.25) - 8; if (d < m) m = d; } return m; }; }
{ const _nt = nearTown; nearTown = function (tx, ty, r) { return _nt(tx, ty, r) || ALDEAS.some(a => Math.hypot(a.x - tx, a.y - ty) < r * .8); }; }
XSAN.push(s => { if (!s.aldeas || typeof s.aldeas !== 'object' || Array.isArray(s.aldeas)) s.aldeas = {}; });
function gentedeAldeas() {
  for (const a of ALDEAS) { if (a.x < 0) continue;
    a.gente.forEach((g, k) => { if (npcs.some(n => n.id === g.id)) return;
      let px = (a.x + (k ? 2 : -2)) * 16 + 8, py = (a.y + 1) * 16 + 12;
      for (let r = 0; r < 6; r++) { const x = a.x + (k ? 1 : -2) + (r % 3), y = a.y + 1 + (r / 3 | 0); if (!solidT(x, y) && !O[idx(x, y)] && !solidT(x, y + 1)) { px = x * 16 + 8; py = y * 16 + 12; break; } }
      npcs.push({ id: g.id, role: 'aldea', ald: a.id, cura: g.cura, lines: g.t, town: a.r, n: g.n, x: px, y: py, dir: 0, pal: Object.assign({}, g.pal), npc: true, hx: px, hy: py, t: rnd() * 3, fr: 0, wander: 1 }); }); }
}
{ const _at = addTownsfolk; addTownsfolk = function () { _at(); gentedeAldeas(); }; }
{ const _talk = talk; talk = function (n) {
  if (n.role !== 'aldea') { _talk(n); return; }
  TALKN = null; const linea = pick(n.lines);
  if (!n.cura) { dialog([{ n: n.n, t: linea }]); return; }
  dialog([{ n: n.n, t: linea, o: [['Descansar', () => { S.hp = maxHp(); saveGame(); sfx('heal'); burst(P.x, P.y - 8, '#ffcf4a', 16); dialog([{ n: n.n, t: 'Descansas un rato. Recuperas toda tu vida y la partida queda guardada.' }]); }], ['Seguir camino', () => { }]] }]);
}; }
// al entrar a una aldea: su nombre en grande y, la primera vez, la bienvenida
{ let enA = null, tA = 0; const _um = updMinion; updMinion = function (dt) {
  _um(dt); if (!S || !started || DUN || (CO.on && CO.role === 'guest')) { enA = null; return; }
  if ((tA -= dt) > 0) return; tA = .3;
  if (!npcs.some(n => n.role === 'aldea')) gentedeAldeas();
  const a = aldeaEn(P.x, P.y), id = a ? a.id : null; if (id === enA) return; enA = id; if (!a) return;
  banner(a.n, a.s);
  if (!S.aldeas) S.aldeas = {};
  if (!S.aldeas[a.id] && !boss && !SCENE) { S.aldeas[a.id] = 1; saveGame(); setTimeout(() => { if (!dlgOpen && !boss) dialog(a.llegada.map(([n, t]) => ({ n, t }))); }, 900); }
}; }
// el letrero de cada pueblo dice su país
{ const _bn = banner; banner = function (t, s) { if (s === 'Un refugio seguro') { const tw = TOWNS.find(x => x.n === t); if (tw && tw.sub) s = tw.sub; } return _bn(t, s); }; }

// ---------- dibujar: suelos y objetos con el tema del país ----------
{ const _do = drawObj; drawObj = function (o, tx, ty) {
  if (o === 8) { const b = ALDH.get(idx(tx, ty)); if (b) { const s = b.k === 'casa' ? casaPais(b.ti, b.v) : aldSpr(b.k); ctx.drawImage(s.c, tx * 16 + s.dx, ty * 16 + s.dy); if (b.k === 'templo' || b.k === 'capilla') LIGHTS.push([tx * 16 + 24, ty * 16 + 4, 40]); return; } }
  if (ty < WH) { const r = cellReg(tx, ty); if (OTEMA[r] && OTEMA[r].includes(o)) { const a = ozSpr(r, o); if (a) { const s = a[(hash2(tx, ty, 13) * a.length) | 0]; ctx.drawImage(s.c, tx * 16 + s.dx, ty * 16 + s.dy); if (o === 12 && r === 1 && NIGHT > .3) LIGHTS.push([tx * 16 + 8, ty * 16 + 6, 26]); return; } } }
  _do(o, tx, ty);
}; }
buildChunk = function (a, b) {
  const c = mk(256, 256), anim = [], torch = [], m = ctx; ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.setTransform(1, 0, 0, 1, -a * 256, -b * 256);
  const dz = DUN && TDUN[DUN.z];
  try {
    for (let ty = b * 16; ty < Math.min(MH, b * 16 + 16); ty++) for (let tx = a * 16; tx < Math.min(MW, a * 16 + 16); tx++) {
      const i = idx(tx, ty), g = G[i], r = ty < WH ? cellReg(tx, ty) : -1, tz = r >= 0 ? TZ[r] : dz || {}, arr = tz[g] || TILE[g];
      const cc = (g === 4 || g === 12) ? TILE[g][0] : arr[(hash2(tx, ty, 9) * arr.length) | 0]; if (g === 4 || g === 12) anim.push([tx, ty, g]);
      const X = tx * 16, Y = ty * 16; ctx.drawImage(cc, X, Y);
      if (FRT[g]) { const fz = r >= 0 ? FRZ[r] : {}, F = k => fz[k] || FR[k];
        if (ty > 0) { const k = fkey(G[i - MW]); if (k >= 0) ctx.drawImage(F(k)[0], X, Y); }
        if (ty < MH - 1) { const k = fkey(G[i + MW]); if (k >= 0) ctx.drawImage(F(k)[1], X, Y); }
        if (tx > 0) { const k = fkey(G[i - 1]); if (k >= 0) ctx.drawImage(F(k)[2], X, Y); }
        if (tx < MW - 1) { const k = fkey(G[i + 1]); if (k >= 0) ctx.drawImage(F(k)[3], X, Y); } }
      if (g === 4 && ty > 0 && G[i - MW] !== 4 && G[i - MW] !== 13) { R(X, Y, 16, 3, 'rgba(20,40,30,.35)'); R(X, Y + 3, 16, 1, 'rgba(180,230,255,.5)'); }
      if (g === 12 && ty > 0 && G[i - MW] !== 12) R(X, Y, 16, 2, '#7a3a14');
      if (g === 18 && ty < MH - 1 && G[i + MW] !== 18) { const rc = RIDGEC[r] || ['#6e6355', '#a89a86', '#5a5045']; R(X, Y + 7, 16, 9, rc[0]); R(X, Y + 7, 16, 1, rc[1]); R(X + 2 + (tx % 3) * 4, Y + 9, 1, 5, rc[2]); R(X + 9, Y + 11, 4, 1, rc[2]); R(X, Y + 15, 16, 1, 'rgba(0,0,0,.25)'); }
      if (g === 17 && ty < MH - 1 && G[i + MW] !== 17) { const f = dz ? dz.face : ['#4a3f38', '#655649']; R(X, Y + 6, 16, 10, f[0]); for (let by = Y + 6; by < Y + 16; by += 4) { R(X, by, 16, 1, 'rgba(0,0,0,.35)'); R(X + ((by >> 2) % 2 ? 4 : 11), by, 1, 4, 'rgba(0,0,0,.35)'); } R(X, Y + 6, 16, 1, f[1]);
        if (DUN && DUN.z === 5 && tx % 5 === 0) { R(X + 6, Y + 6, 3, 10, '#6a4a2a'); R(X + 6, Y + 6, 1, 10, '#8a6a3a'); }
        if (DUN && DUN.z === 4 && hash2(tx, ty, 77) < .3) { R(X + 4, Y + 9, 1, 4, '#5a3a1a'); R(X + 7, Y + 10, 3, 1, '#5a3a1a'); R(X + 11, Y + 9, 2, 2, '#5a3a1a'); }
        if (DUN && DUN.z === 2 && hash2(tx, ty, 78) < .12) { R(X + 7, Y + 7, 3, 4, '#d8302a'); R(X + 8, Y + 8, 1, 2, '#ffd27a'); torch.push([tx, ty]); } }
      if (g === 9 && ty < MH - 1 && G[i + MW] !== 9) { const sd = r === 3; R(X, Y + 9, 16, 7, sd ? '#8a5a2a' : '#221c27'); R(X, Y + 9, 16, 1, sd ? '#a87040' : '#2c2433'); R(X + 3, Y + 11, 1, 3, sd ? '#a87040' : '#2c2433'); R(X + 11, Y + 12, 1, 2, sd ? '#a87040' : '#2c2433'); }
      const o = O[i]; if (ODECO[o]) { const th = r >= 0 && OTEMA[r] && OTEMA[r].includes(o) && ozSpr(r, o), aa = th || OSPR[o], s = aa[(hash2(tx, ty, 13) * aa.length) | 0]; ctx.drawImage(s.c, X + s.dx, Y + s.dy); }
    }
  } finally { ctx = m; }
  const ch = { c, anim, torch }; if (PERF.eco) return ch;
  const o2 = mk(256, 256), g2 = o2.getContext('2d'); g2.imageSmoothingEnabled = false;
  try { g2.filter = ZSUELO; g2.drawImage(c, 0, 0); g2.filter = 'none'; } catch (e) { return ch; }
  if (g2.filter !== 'none' && g2.filter !== ZSUELO) return ch;
  return Object.assign(ch, { c: o2 });
};

// ---------- luz y clima de cada país ----------
const ZPALR = { 0: ['#b8c8e0', '#6a7a9a', .30], 1: ['#ffb0d8', '#40c8a8', .32], 2: ['#ffd27a', '#ff7a3a', .32], 3: ['#ffd060', '#20b0c0', .32], 4: ['#cfe8ff', '#ffb04a', .30], 5: ['#f0c040', '#3a1060', .42] };
Object.assign(ZDUN, { 1: ['#9ab0c8', '#3a2a5a', .28], 2: ['#ff6a8a', '#2a1a4a', .30], 3: ['#5ad8b0', '#2a3a6a', .28], 4: ['#ffd060', '#6a2a10', .30], 5: ['#cfe8ff', '#3a2a6a', .28] });
drawGrade = function () {
  if (PERF.eco || !started) return;
  const r = regAqui(), p = DUN ? ZDUN[DUN.z] || ZDUN[1] : ZPALR[r]; if (!p) return;
  const vw = view.w, vh = view.h;
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = p[2] * (DUN ? 1 : 1 - NIGHT * .4); ctx.drawImage(gradPara(p), 0, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (r === 0 && !DUN) { ctx.globalAlpha = .10 + NIGHT * .06; R(0, 0, vw, vh, '#c8d4e0'); ctx.globalAlpha = 1; } // niebla inglesa
  if (!DUN && NIGHT < .4 && r !== 0 && r !== 5) { const rc = rayos(), off = (T * 6) % vw; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .045 * (1 - NIGHT * 2.5); ctx.drawImage(rc, -off, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  if (r === 5 && !DUN) { const k = .5 + Math.sin(T * .7) * .5; ctx.globalAlpha = .18; pell(vw - 40, 34, 22, 22, '#f0c040'); ctx.globalAlpha = 1; pell(vw - 40, 34, 19, 19, '#0a060e'); ctx.globalAlpha = .25 + k * .2; R(vw - 41, 13, 2, 2, '#ffe27a'); ctx.globalAlpha = 1; }
};
const AMB = [];
drawAmbient = function () {
  if (!started || DUN) { AMB.length = 0; return; }
  const r = regAqui(), vw = view.w, vh = view.h, dt = 1 / 60, eco = PERF.eco ? .35 : 1;
  const want = Math.round(({ 0: 10, 1: 22, 2: 14, 3: 26, 4: 70, 5: 20 }[r] || 0) * eco);
  while (AMB.length < want) AMB.push({ x: rnd() * vw, y: rnd() * vh, s: rnd(), t: rnd() * 10 }); if (AMB.length > want) AMB.length = want;
  for (const a of AMB) {
    const tw = Math.sin(T * 3 + a.t);
    if (r === 0) { // jirones de niebla y llovizna fina
      if (a.s < .45) { a.x += (6 + a.s * 8) * dt; ctx.globalAlpha = .07 + a.s * .08; pell(a.x, a.y, 26 + a.s * 30, 6 + a.s * 6, '#e4ecf4'); ctx.globalAlpha = 1; if (a.x > vw + 60) { a.x = -60; a.y = rnd() * vh; } continue; }
      a.y += 140 * dt; a.x -= 30 * dt; ctx.globalAlpha = .35; R(a.x, a.y, 1, 3, '#c8d8e8'); ctx.globalAlpha = 1;
    } else if (r === 1) { // pétalos de cerezo
      a.x += (12 + a.s * 10) * dt; a.y += (8 + Math.sin(T * 1.5 + a.t) * 10) * dt; ctx.globalAlpha = .9; R(a.x, a.y, tw > 0 ? 2 : 1, 1, a.s > .5 ? '#ffb0d0' : '#ffe0ec'); ctx.globalAlpha = 1;
    } else if (r === 2) { // polvo dorado y mariposas blancas
      a.y -= 3 * dt; a.x += Math.cos(T * .7 + a.t) * 5 * dt;
      if (a.s > .8) { const w = (T * 9 + a.t) % 2 < 1; R(a.x, a.y, 1, 1, '#ffffff'); R(a.x - (w ? 2 : 1), a.y - 1, w ? 2 : 1, 1, '#f4f0e0'); R(a.x + 1, a.y - 1, w ? 2 : 1, 1, '#f4f0e0'); }
      else { ctx.globalAlpha = .4 + tw * .3; R(a.x, a.y, 1, 1, '#ffe08a'); ctx.globalAlpha = 1; }
    } else if (r === 3) { // arena que vuela con el viento
      a.x += (60 + a.s * 70) * dt; a.y += Math.sin(T * 2 + a.t) * 6 * dt; ctx.globalAlpha = .35 + a.s * .3; R(a.x, a.y, 2 + (a.s * 4 | 0), 1, a.s > .6 ? '#f0d8a0' : '#d8b878'); ctx.globalAlpha = 1;
    } else if (r === 4) { // nieve
      a.y += (20 + a.s * 25) * dt; a.x += (-8 + Math.sin(T + a.t) * 6) * dt; R(a.x, a.y, a.s > .7 ? 2 : 1, a.s > .7 ? 2 : 1, '#ffffff');
    } else if (r === 5) { // ceniza negra y chispas de oro
      a.y += (10 + a.s * 8) * dt; a.x += Math.sin(T * 2 + a.t) * 12 * dt; if (a.s > .75) { ctx.globalAlpha = .5 + tw * .4; R(a.x, a.y, 1, 1, '#f0c040'); ctx.globalAlpha = 1; } else R(a.x, a.y, 2, 1, '#1a141e');
    }
    if (a.y > vh + 4) { a.y = -4; a.x = rnd() * vw; } if (a.y < -6) { a.y = vh + 4; a.x = rnd() * vw; } if (a.x < -8) a.x = vw + 4; if (a.x > vw + 8) a.x = -4;
  }
};

// ---------- dibujos de los enemigos y de los Heraldos ----------
{ const D = typeof MUNDO_SPR === 'object' ? MUNDO_SPR : {};
  for (const k in D) { const s = D[k], a = new Image(), b = new Image(); a.src = s.src; b.src = s.blanco; const o = { img: a, imgB: b, tam: s.tam, ancla: s.ancla, anims: s.anims };
    if (k.startsWith('jefe:')) SPRB[k.slice(5)] = o; else SPRX[k] = o; } }
// el Sol Negro lleva un eclipse detrás: un disco negro con anillo de oro que late
{ const _db = drawBoss; drawBoss = function (e) {
  if (e.b && (e.b.id === FINALB.id || e.b.id === 'sb4')) { const x = Math.round(e.x), y = Math.round(e.y - (e.z || 0)) - 44, k = .5 + Math.sin(T * 2.2) * .5;
    ctx.globalAlpha = .22 + k * .18; pell(x, y, 22, 22, '#f0c040'); ctx.globalAlpha = .9; pell(x, y, 17, 17, '#0a060e'); ctx.globalAlpha = 1; LIGHTS.push([x, y, 50]); }
  _db(e); }; }

// ---------- vecinos con encargos ----------
{ const nb = (id, n) => { const x = NEIGH.find(q => q.id === id); if (x) x.n = n; };
  nb('fermin', 'Daichi el apicultor'); nb('olga', 'Livia la pintora'); nb('bruno', 'Sefu el picapedrero'); nb('runa', 'Rosie la ranchera');
  Object.assign((NEIGH.find(q => q.id === 'runa') || {}).pal || {}, { hat: '#8a6a3a', hair: '#c8803a' });
  const qu = (id, o) => { const x = QUESTS.find(q => q.id === id); if (x) Object.assign(x, o); };
  qu('alba1', { ask: 'Mis rodillas ya no me dejan llegar al río. ¿Me traerías 3 Peces plateados? Se pescan en los ríos del páramo.' });
  qu('alba2', { ask: 'Mi difunto marido decía que las truchas del bosque de bambú de Kiriyama son las más sabrosas. ¿Me traes 2? Te daré algo que él guardaba.' });
  qu('pipo1', { ask: '¡Los reptantes del páramo se comieron mis zanahorias! ¿Vences a 10 por mí? ¡Porfa!' });
  qu('lia1', { ask: 'Los deshollinadores eclipsados asustan a mi gato. Si vences a 6, te doy mis plumas más lindas.' });
  qu('mus1', { ask: 'Los komainu de piedra rondan mis colmenas por la noche. Vence a 8 y te pago bien.' });
  qu('cae1', { ask: 'No puedo pintar las ruinas con tanto legionario de hueso suelto. Vence a 10 y te regalo un plano que encontré.', done: 'Por fin terminé el cuadro de Vallombra. Este plano de taller es tuyo.' });
  qu('cae2', { ask: 'Dicen que las carpas doradas solo viven en el agua de las ruinas. Tráeme 2 para pintarlas.' });
  qu('hon1', { ask: 'Necesito 8 de piedra para reforzar el pozo de agua antes de que se venga abajo.', done: 'El pozo aguanta. Encontré este rubí mientras picaba, quédatelo.' });
  qu('hon2', { ask: 'Las momias colosales aplastan a mis picapedreros. Vence a 6, por favor.', done: 'Ya podemos trabajar tranquilos. Toma este amuleto de los viejos orfebres.' });
  qu('niv1', { ask: 'Los leñadores congelados espantan a mis vacas. Vence a 5 y te daré algo que brilla con todos los colores.', done: 'Mis vacas vuelven a mugir tranquilas. El prisma es tuyo.' });
  qu('niv2', { ask: 'Para el invierno necesito 3 Peces de escarcha de los lagos de la sierra.' }); }
