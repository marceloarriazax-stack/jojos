// ================= estilos de lucha (reemplazan a las armas) =================
// Rocco no usa armas: pelea con dos estilos que le enseñan los maestros de Alba. Cada estilo tiene su
// propio árbol de 13 formas en cuatro ramas, sube de nivel al golpear, reparte puntos en velocidad, ataque,
// rango y crítico, y suma elementos fundiendo materiales. Los números se pueden cambiar en datos/estadisticas.xlsx, hoja Estilos.
const WTYPES = {
  aliento: { n: 'Aliento del Alba', mul: 1, cd: .3, reach: 20, arc: 1.9, kb: 60, rad: 14, th: 3, al: 1, alGolpe: 5, alRitmo: 10, alQuieto: 9, alCarga: 35,
    d: 'Puñetazos y patadas veloces. Respirar llena la barra de Aliento: mientras más llena, más fuerte pegas, más rápido corres y menos daño recibes. Mantén Atacar para el Puño del Alba.' },
  orbita: { n: 'Órbita de Acero', mul: .85, cd: .5, reach: 0, arc: 0, kb: 70, crit: .1, proj: true, ball: true, alcance: 96, vel: .3, giro: .9,
    d: 'Lanzas una esfera de acero que atraviesa a todos los enemigos y vuelve a tu mano, golpeando otra vez al regresar. Mantén Atacar para que gire en el extremo y muela todo lo que toca.' },
};
// árbol de cada estilo: una forma inicial y tres pisos que se abren de a cuatro, uno por atributo
// (velocidad, ataque, rango, crítico): 4 formas, luego 16 combinaciones y 64 formas finales.
// El primer atributo que eliges pesa más que el segundo, y este más que el tercero. Cada camino termina
// en su propia forma final: las ramas nunca se juntan. Para evolucionar se pide nivel y los atributos del camino;
// los elementos (fuego, hielo, rayo, viento, luz) siguen siendo atributos que dan efectos, pero no piden nada.
const RAMAS = ['vel', 'atq', 'ran', 'cri'], RPESO = [1.2, .9, .6];
const RREQ = [[10], [20, 12], [35, 22, 14]], RLVL = [5, 8, 10], RGAN = [4, 6, 8], RGAT = [2, 3, 4];
const pathIdx = p => p.length === 0 ? 0 : p.length === 1 ? 1 + p[0] : p.length === 2 ? 5 + p[0] * 4 + p[1] : 21 + p[0] * 16 + p[1] * 4 + p[2];
const TPL = [{ t: 0, p: [], req: {}, g: {}, path: [] }];
for (let t = 1; t <= 3; t++) for (let n = 0; n < Math.pow(4, t); n++) {
  const path = []; for (let j = t - 1, q = n; j >= 0; j--) { path[j] = q % 4; q = q / 4 | 0; }
  const req = { lvl: RLVL[t - 1] }; path.forEach((b, j) => { const k = RAMAS[b]; req[k] = (req[k] || 0) + RREQ[t - 1][j]; });
  if (req.atq) req.atq += 4 * t; // el ataque también sube solo con el nivel
  const k = RAMAS[path[t - 1]], g = k === 'atq' ? { atq: RGAN[t - 1] + RGAT[t - 1] } : { [k]: RGAN[t - 1], atq: RGAT[t - 1] };
  TPL[pathIdx(path)] = { t, p: [pathIdx(path.slice(0, -1))], req, g, path };
}
const TPOS = TPL.map(n => [n.t, n.path.length ? n.path[n.path.length - 1] : 1.5]);
