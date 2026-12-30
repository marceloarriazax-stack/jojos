// ======= héroe: Rocco Valente (abrigo largo de cuello alto, copete enorme y cadena dorada) =======
// x,y = pies. dir: 0 abajo, 1 izquierda, 2 derecha, 3 arriba. pose: 1 = pose dramática.
function heroJ(x, y, dir, fr, pal, fl, pose, opt) {
  const tint = opt && opt.tint, c = k => tint || (fl ? '#ffffff' : (pal[k] || pal.shirt));
  x = Math.round(x); y = Math.round(y);
  if (!NOSH && (!opt || !opt.noShadow)) pell(x, y, 5, 1, 'rgba(0,0,0,.3)');
  const coat = c('shirt'), coatH = c('coatH'), coatD = c('coatD'), inner = c('inner'), gold = c('acc'), skin = c('skin'), skinD = c('skinD'), hair = c('hair'), hairH = c('hairH'), eye = tint || (fl ? '#fff' : '#1a1424');
  const b = (fr === 1 || fr === 3) ? 1 : 0, l1 = fr === 1 ? 1 : 0, l2 = fr === 3 ? 1 : 0;
  const yb = y - 7 - b, hy = yb - 12; // cintura y parte alta de la cabeza
  if (pose && dir !== 3) dir = 0;
  if (dir === 0 || dir === 3) {
    // piernas y botas blancas
    R(x - 3, y - 6 - l1, 2, 4, c('pants')); R(x + 1, y - 6 - l2, 2, 4, c('pants'));
    R(x - 4, y - 3 - l1, 3, 3, c('boots')); R(x - 4, y - 1 - l1, 3, 1, c('bootsD')); R(x + 1, y - 3 - l2, 3, 3, c('boots')); R(x + 1, y - 1 - l2, 3, 1, c('bootsD'));
    if (pose) { const pk = heroPoseK(), ab = pk === 2 || pk === 5 ? 1 : pk === 4 ? -1 : 0; R(x + 1 + ab, y - 6, 2, 4, c('pants')); R(x + 2 + ab, y - 3, 3, 3, c('boots')); R(x + 2 + ab, y - 1, 3, 1, c('bootsD')); if (ab > 0) { R(x - 4 - ab, y - 6, 2, 4, c('pants')); R(x - 5 - ab, y - 3, 3, 3, c('boots')); } }
    // faldones del abrigo
    const wv = Math.round(Math.sin(T * 4 + x) * .6);
    const lg = pal.corto ? 3 : 9;
    R(x - 5, yb - 5, 2, lg + wv, coat); R(x + 3, yb - 5, 2, lg - wv, coat); R(x - 5, yb - 5, 1, lg + wv, coatH); if (!pal.corto) R(x + 4, yb + 2, 1, 2 - wv, coatD);
    if (pal.pat && !fl) heroPat(pal, x, yb, lg, wv);
    if (dir === 3) { R(x - 5, yb - 6, 10, 9, coat); R(x - 1, yb - 1, 2, 5, coatD); R(x - 3, yb - 6, 1, 6, coatH); R(x, yb - 5, 1, 1, gold); R(x - 1, yb - 4, 3, 1, gold); R(x - 1, yb - 3, 1, 1, gold); R(x + 1, yb - 3, 1, 1, gold); R(x - 5, yb - 1, 10, 1, c('belt')); }
    else {
      R(x - 2, yb - 6, 4, 6, inner); R(x - 2, yb - 6, 4, 1, shade(inner, .25));
      R(x - 4, yb - 6, 2, 7, coat); R(x + 2, yb - 6, 2, 7, coat); R(x - 3, yb - 6, 1, 4, coatH); R(x + 2, yb - 6, 1, 3, coatD);
      R(x - 2, yb, 4, 1, c('belt')); R(x - 1, yb, 2, 1, gold);
      R(x - 2, yb - 6, 1, 2, gold); R(x + 1, yb - 6, 1, 2, gold); R(x - 1, yb - 4, 2, 1, gold); R(x - 1, yb - 3, 2, 1, shade(gold, -.3)); // cadena con colgante
    }
    // hombros
    R(x - 5, yb - 7, 10, 2, coat); R(x - 5, yb - 7, 10, 1, coatH);
    // brazos
    const sw = fr === 1 ? 1 : fr === 3 ? -1 : 0;
    if (pose && dir === 0) {
      const k = heroPoseK();
      if (k === 1) { // mano sobre la frente, la otra en la cadera
        R(x - 6, yb - 8, 2, 3, coat); R(x - 5, yb - 10, 3, 2, coat); R(x - 3, hy + 1, 3, 2, skin); R(x - 3, hy + 3, 3, 1, gold);
        R(x + 4, yb - 6, 2, 3, coat); R(x + 3, yb - 3, 2, 1, coat); R(x + 2, yb - 2, 1, 1, skin);
      } else if (k === 2) { // brazos cruzados, echado hacia atrás
        R(x - 5, yb - 5, 10, 2, coat); R(x - 5, yb - 5, 10, 1, coatH); R(x - 4, yb - 3, 8, 1, coatD); R(x - 5, yb - 4, 2, 2, skin); R(x + 3, yb - 5, 2, 2, skin);
      } else if (k === 3) { // las dos manos enmarcando la cara, codos afuera
        R(x - 7, yb - 9, 2, 4, coat); R(x + 5, yb - 9, 2, 4, coat); R(x - 6, hy + 2, 2, 3, coat); R(x + 4, hy + 2, 2, 3, coat);
        R(x - 4, hy + 3, 1, 3, skin); R(x + 3, hy + 3, 1, 3, skin); R(x - 7, yb - 9, 1, 4, coatH);
      } else if (k === 4) { // torcido de lado: un brazo cruza el pecho, el otro detrás de la cabeza
        R(x - 5, yb - 6, 9, 2, coat); R(x + 3, yb - 7, 2, 2, skin); R(x + 4, yb - 9, 2, 4, coat); R(x + 4, hy - 1, 3, 3, coat); R(x + 3, hy, 2, 2, skin);
      } else if (k === 5) { // victoria: puño en alto y el abrigo al viento
        R(x + 4, yb - 10, 2, 4, coat); R(x + 5, hy - 2, 2, 6, coat); R(x + 5, hy - 5, 3, 3, skin); R(x + 5, hy - 2, 3, 1, gold);
        R(x - 6, yb - 6, 2, 3, coat); R(x - 4, yb - 3, 2, 1, coat); R(x - 3, yb - 2, 1, 1, skin);
        for (let i = 0; i < 3; i++) R(x - 7 - i, yb - 4 + i * 2, 1, 2, coatH);
      } else { // brazo estirado señalando, el otro en el pecho
        R(x + 4, yb - 8, 5, 2, coat); R(x + 9, yb - 9, 2, 2, skin); R(x + 8, yb - 8, 1, 1, gold);
        R(x - 6, yb - 6, 2, 3, coat); R(x - 4, yb - 4, 3, 1, coat); R(x - 1, yb - 5, 2, 2, skin);
      }
    } else {
      R(x - 6, yb - 6 + sw, 2, 5, coat); R(x + 4, yb - 6 - sw, 2, 5, coat); R(x - 6, yb - 6 + sw, 1, 5, coatH);
      R(x - 6, yb - 2 + sw, 2, 1, gold); R(x + 4, yb - 2 - sw, 2, 1, gold);
      R(x - 6, yb - 1 + sw, 2, 2, skin); R(x + 4, yb - 1 - sw, 2, 2, skin);
    }
    // cuello alto del abrigo con insignias
    R(x - 5, yb - 10, 2, 3, coatD); R(x + 3, yb - 10, 2, 3, coatD); R(x - 6, yb - 11, 1, 2, coatD); R(x + 5, yb - 11, 1, 2, coatD);
    if (dir === 0) { const p1 = fl ? '#fff' : pal.pin1 || gold, p2 = fl ? '#fff' : pal.pin2 || '#ff5a8a'; R(x - 5, yb - 9, 1, 1, p1); R(x + 4, yb - 9, 1, 1, p2); R(x + 4, yb - 8, 1, 1, shade(p2, -.3)); }
    else R(x - 4, yb - 10, 8, 2, coatD);
    // cabeza
    const tilt = pose ? [1, -1, -1, 0, 2, -1][heroPoseK()] : 0, hx = x + tilt;
    if (dir === 0) {
      R(hx - 3, hy, 6, 6, skin); R(hx - 3, hy + 4, 1, 2, skinD); R(hx + 2, hy + 3, 1, 3, skinD); R(hx - 1, hy + 6, 2, 1, skinD);
      R(hx - 3, hy + 2, 2, 1, hair); R(hx + 1, hy + 2, 2, 1, hair); R(hx - 2, hy + 3, 1, 1, eye); R(hx + 1, hy + 3, 1, 1, eye);
      R(hx - 1, hy + 5, 2, 1, '#9a4a4a'); R(hx + 3, hy + 4, 1, 1, gold);
      heroPelo(pal.pe, 0, hx, hy, hair, hairH, R);
    } else {
      R(hx - 3, hy, 6, 6, hair); heroPelo(pal.pe, 3, hx, hy, hair, hairH, R);
    }
  } else {
    const f = dir === 2 ? 1 : -1, Rf = (dx, dy, w, h, col) => R(f > 0 ? x + dx : x - dx - w, dy, w, h, col);
    const st = fr === 1 ? 2 : fr === 3 ? -2 : 0;
    // piernas en zancada
    Rf(-2 - st, y - 6, 2, 4, shade(c('pants'), -.2)); Rf(-3 - st, y - 3, 3, 3, c('bootsD'));
    Rf(-1 + st, y - 6, 2, 4, c('pants')); Rf(-1 + st, y - 3, 4, 3, c('boots')); Rf(-1 + st, y - 1, 4, 1, c('bootsD'));
    // faldón al viento detrás
    const wv = Math.round(Math.sin(T * 6) * 1) + (fr ? 1 : 0);
    if (pal.corto) { Rf(-4, yb - 4, 2, 4, coat); } else { Rf(-5 - wv, yb - 4, 3, 8, coat); Rf(-6 - wv, yb + 1, 2, 3, coatD); Rf(-4 - wv, yb - 4, 1, 7, coatH); }
    // torso
    Rf(-3, yb - 7, 6, 8, coat); Rf(1, yb - 6, 2, 6, inner); Rf(-3, yb - 7, 6, 1, coatH); Rf(-3, yb, 6, 1, c('belt')); Rf(1, yb, 1, 1, gold);
    Rf(1, yb - 5, 1, 1, gold); Rf(2, yb - 4, 1, 1, gold);
    // brazo
    const sw = fr === 1 ? 2 : fr === 3 ? -2 : 0;
    Rf(-1 + sw, yb - 6, 2, 5, coatH); Rf(-1 + sw, yb - 2, 2, 1, gold); Rf(-1 + sw, yb - 1, 2, 2, skin);
    // cuello alto
    Rf(-4, yb - 10, 3, 4, coatD); Rf(-4, yb - 11, 1, 1, coatD); Rf(-1, yb - 9, 1, 1, gold);
    // cabeza de perfil
    Rf(-2, hy, 5, 6, skin); Rf(3, hy + 3, 1, 1, skin); Rf(-2, hy + 5, 4, 1, skinD); Rf(1, hy + 5, 2, 1, '#9a4a4a');
    Rf(0, hy + 2, 3, 1, hair); Rf(1, hy + 3, 1, 1, eye); Rf(-1, hy + 4, 1, 1, gold);
    heroPelo(pal.pe, 2, 0, hy, hair, hairH, Rf);
  }
}

// pose actual: 6 poses dramáticas (0 a 5); la 5 es la de victoria
const NPOSES = 6;
function heroPoseK() { return P.vicPose > 0 ? 5 : ((P.poseK || 0) % 5 + 5) % 5; }
// dibujo del abrigo: rayas, puntos o zigzag sobre los faldones y los hombros
function heroPat(pal, x, yb, lg, wv) {
  const c = pal.patC || shade(pal.shirt, .35);
  for (const [px, h] of [[x - 5, lg + wv], [x + 3, lg - wv]]) for (let i = 0; i < h; i++) {
    if (pal.pat === 'rayas' && i % 3 === 0) R(px, yb - 5 + i, 2, 1, c);
    else if (pal.pat === 'puntos' && i % 3 === 1) R(px + (i % 2), yb - 5 + i, 1, 1, c);
    else if (pal.pat === 'zigzag') R(px + (i % 2), yb - 5 + i, 1, 1, c);
  }
  if (pal.pat === 'rayas') { R(x - 5, yb - 7, 1, 2, c); R(x + 4, yb - 7, 1, 2, c); }
  else if (pal.pat === 'puntos') { R(x - 4, yb - 7, 1, 1, c); R(x + 3, yb - 7, 1, 1, c); }
  else if (pal.pat === 'zigzag') { R(x - 3, yb - 7, 1, 1, c); R(x - 1, yb - 6, 1, 1, c); R(x + 1, yb - 7, 1, 1, c); }
}
// peinados. v: 0 de frente, 2 de perfil (con Rf), 3 de espaldas. hx es el centro de la cabeza (0 en perfil, porque Rf ya lo corre)
function heroPelo(pe, v, hx, hy, hair, hairH, Q) {
  const hD = shade(hair, -.3);
  if (v === 2) {
    Q(-3, hy, 3, 4, hair); Q(-3, hy + 4, 1, 2, hair);
    if (pe === 'punta') { Q(-3, hy - 2, 7, 2, hair); for (let i = 0; i < 4; i++) Q(-3 + i * 2, hy - 4 - (i % 2) * 2, 2, 2 + (i % 2) * 2, i % 2 ? hairH : hair); }
    else if (pe === 'melena') { Q(-3, hy - 2, 7, 3, hair); Q(-4, hy, 3, 8, hair); Q(-3, hy - 1, 5, 1, hairH); Q(-5, hy + 6, 2, 2, hD); }
    else if (pe === 'cresta') { Q(-2, hy - 1, 5, 1, hD); for (let i = 0; i < 5; i++) Q(-2 + i, hy - 6 + Math.abs(i - 2), 1, 5 - Math.abs(i - 2), i === 2 ? hairH : hair); }
    else if (pe === 'rizos') { for (const [dx, dy] of [[-4, -3], [-1, -5], [2, -4], [-5, 0], [4, -2]]) { Q(dx, hy + dy, 4, 4, hair); Q(dx + 1, hy + dy, 1, 1, hairH); } }
    else if (pe === 'coleta') { Q(-3, hy - 2, 7, 2, hair); Q(-2, hy - 3, 5, 1, hairH); Q(-6, hy - 3, 3, 2, hair); Q(-8, hy - 1, 2, 6, hair); Q(-8, hy + 4, 1, 2, hD); }
    else if (pe === 'flequillo') { Q(-3, hy - 2, 7, 3, hair); Q(1, hy + 1, 4, 3, hair); Q(2, hy, 3, 1, hairH); }
    else if (pe === 'trenza') { Q(-3, hy - 2, 7, 2, hair); Q(-1, hy - 3, 4, 1, hairH); for (let i = 0; i < 4; i++) Q(-4 - (i % 2), hy + 4 + i * 2, 2, 2, i % 2 ? hairH : hair); }
    else { // copete
      Q(-3, hy - 2, 8, 2, hair); Q(-2, hy - 4, 9, 2, hair); Q(0, hy - 5, 6, 1, hair); Q(7, hy - 3, 1, 2, hair); Q(6, hy - 1, 1, 1, hair);
      Q(-1, hy - 4, 3, 1, hairH); Q(2, hy - 5, 3, 1, hairH); Q(5, hy - 4, 2, 1, hairH); Q(4, hy - 2, 3, 1, hD);
    }
    return;
  }
  const front = v === 0;
  if (pe === 'punta') {
    Q(hx - 4, hy - 1, 8, 2, hair); Q(hx - 4, hy + 1, 1, 2, hair); Q(hx + 3, hy + 1, 1, 2, hair);
    for (let i = 0; i < 5; i++) { const h = i % 2 ? 4 : 2 + (i === 2 ? 3 : 0); Q(hx - 5 + i * 2, hy - 1 - h, 2, h, i % 2 ? hair : hairH); }
    if (front) { Q(hx - 1, hy + 1, 2, 1, hair); }
  } else if (pe === 'melena') {
    Q(hx - 4, hy - 2, 8, 3, hair); Q(hx - 3, hy - 3, 6, 1, hair); Q(hx - 2, hy - 2, 4, 1, hairH);
    Q(hx - 5, hy, 2, 8, hair); Q(hx + 3, hy, 2, 8, hair); Q(hx - 5, hy + 6, 1, 2, hD); Q(hx + 4, hy + 6, 1, 2, hD);
    if (!front) Q(hx - 4, hy, 8, 8, hair);
    else { Q(hx - 3, hy + 1, 2, 1, hair); }
  } else if (pe === 'cresta') {
    Q(hx - 3, hy, 1, 3, hD); Q(hx + 2, hy, 1, 3, hD);
    for (let i = 0; i < 4; i++) Q(hx - 1, hy - 1 - i * 2, 2, 2, i % 2 ? hairH : hair);
    Q(hx - 1, hy - 8, 2, 1, hairH);
  } else if (pe === 'rizos') {
    for (const [dx, dy] of [[-6, -2], [-4, -5], [-1, -6], [2, -5], [3, -2], [-6, 1], [3, 1]]) { Q(hx + dx, hy + dy, 4, 4, hair); Q(hx + dx + 1, hy + dy, 2, 1, hairH); }
    if (front) Q(hx - 3, hy + 1, 6, 1, hair);
  } else if (pe === 'coleta') {
    Q(hx - 4, hy - 2, 8, 3, hair); Q(hx - 3, hy - 3, 6, 1, hairH); Q(hx - 4, hy + 1, 1, 2, hair); Q(hx + 3, hy + 1, 1, 2, hair);
    const sw = Math.round(Math.sin(T * 5)); Q(hx + 3, hy - 5, 2, 3, hair); Q(hx + 5 + sw, hy - 4, 2, 7, hair); Q(hx + 5 + sw, hy + 2, 1, 2, hD);
  } else if (pe === 'flequillo') {
    Q(hx - 4, hy - 2, 8, 3, hair); Q(hx - 3, hy - 3, 7, 1, hairH); Q(hx + 3, hy + 1, 1, 3, hair);
    if (front) { Q(hx - 4, hy + 1, 4, 3, hair); Q(hx - 3, hy + 1, 2, 1, hairH); Q(hx - 4, hy + 4, 2, 1, hD); } else Q(hx - 4, hy + 1, 1, 3, hair);
  } else if (pe === 'trenza') {
    Q(hx - 4, hy - 2, 8, 3, hair); Q(hx - 2, hy - 3, 5, 1, hairH); Q(hx - 4, hy + 1, 1, 2, hair); Q(hx + 3, hy + 1, 1, 2, hair);
    const bx = front ? hx + 3 : hx - 1; for (let i = 0; i < 5; i++) Q(bx + (i % 2 ? 1 : 0), hy + 4 + i * 2, 2, 2, i % 2 ? hairH : hair);
    Q(bx, hy + 14, 3, 1, shade(hair, .4));
  } else { // copete
    if (front) {
      Q(hx - 4, hy - 1, 8, 2, hair); Q(hx - 4, hy + 1, 1, 3, hair); Q(hx + 3, hy + 1, 1, 3, hair);
      Q(hx - 4, hy - 3, 9, 2, hair); Q(hx - 3, hy - 4, 8, 1, hair); Q(hx - 2, hy - 5, 6, 1, hair); Q(hx - 1, hy - 6, 4, 1, hair); Q(hx + 5, hy - 2, 1, 2, hair);
      Q(hx - 3, hy - 3, 2, 1, hairH); Q(hx - 2, hy - 4, 3, 1, hairH); Q(hx, hy - 5, 2, 1, hairH); Q(hx + 3, hy - 2, 2, 1, hD);
      Q(hx, hy + 1, 1, 2, hair); Q(hx + 1, hy + 2, 1, 1, hair);
    } else {
      Q(hx - 4, hy - 1, 8, 3, hair); Q(hx - 4, hy + 2, 1, 3, hair); Q(hx + 3, hy + 2, 1, 3, hair);
      Q(hx - 4, hy - 3, 9, 2, hair); Q(hx - 3, hy - 4, 8, 1, hair); Q(hx - 2, hy - 5, 6, 1, hair); Q(hx - 1, hy - 6, 4, 1, hair);
      Q(hx - 2, hy - 4, 3, 1, hairH); Q(hx, hy - 5, 2, 1, hairH); Q(hx - 2, hy + 1, 4, 1, hairH);
    }
  }
}
