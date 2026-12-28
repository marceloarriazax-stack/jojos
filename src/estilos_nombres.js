// nombres de las 85 formas de cada estilo: 4 por atributo, 16 combinaciones de dos y 64 finales,
// que juntan la combinación con un título según el primer y el tercer atributo (vel, atq, ran, cri)
const NOMBRES_EST = {
  aliento: {
    n0: 'Aliento Novato', n1: ['Paso Ligero', 'Puño Firme', 'Onda Corta', 'Golpe Preciso'],
    n2: ['Ráfaga de Puños', 'Puño Torbellino', 'Estela Danzante', 'Aguijón Veloz',
      'Martillo Veloz', 'Puño de Roca', 'Puño Sísmico', 'Puño Quebrador',
      'Onda Fugaz', 'Onda de Choque', 'Onda Expansiva', 'Onda Certera',
      'Corte Relámpago', 'Golpe Rompehuesos', 'Disparo de Aliento', 'Golpe Certero'],
    t3: [['del Viento Eterno', 'del Huracán', 'del Horizonte Fugaz', 'del Instante'],
      ['del Trueno', 'del Mediodía', 'del Terremoto', 'del Titán'],
      ['de la Marea', 'del Volcán', 'del Horizonte', 'del Halcón'],
      ['del Rayo Oculto', 'del Verdugo', 'de la Estrella Fugaz', 'del Instante Único']],
  },
  orbita: {
    n0: 'Bola de Hierro', n1: ['Esfera Veloz', 'Esfera Pesada', 'Esfera Lejana', 'Esfera Afilada'],
    n2: ['Esfera Zumbante', 'Bala de Acero', 'Cometa Giratorio', 'Esfera Aguja',
      'Mazo Rodante', 'Esfera de Plomo', 'Bola Demoledora', 'Esfera Rompecorazas',
      'Órbita Fugaz', 'Órbita de Asedio', 'Esfera Errante', 'Órbita Vigía',
      'Esfera de Filo', 'Esfera Cortante', 'Órbita Francotiradora', 'Esfera Letal'],
    t3: [['del Zumbido Eterno', 'del Ciclón', 'de la Estela Larga', 'del Parpadeo'],
      ['del Alud', 'del Coloso', 'del Meteoro', 'del Yunque'],
      ['del Cometa', 'del Asteroide', 'del Horizonte Lejano', 'del Ojo de Águila'],
      ['del Destello', 'del Verdugo', 'de la Luna Fría', 'del Golpe Fatal']],
  },
};
const WNAMES = {};
for (const t in NOMBRES_EST) { const D = NOMBRES_EST[t]; WNAMES[t] = TPL.map(n => { const p = n.path; return !p.length ? D.n0 : p.length === 1 ? D.n1[p[0]] : p.length === 2 ? D.n2[p[0] * 4 + p[1]] : D.n2[p[0] * 4 + p[1]] + ' ' + D.t3[p[0]][p[2]]; }); }
const WSTART = { aliento: { atq: 6, vel: 0, ran: 0, cri: 0 }, orbita: { atq: 6, vel: 0, ran: 0, cri: 0 } };
const WEAP = {};
