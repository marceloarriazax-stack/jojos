// ======= héroe: Rocco Valente (abrigo largo de cuello alto, copete enorme y cadena dorada) =======
// x,y = pies. dir: 0 abajo, 1 izquierda, 2 derecha, 3 arriba. pose: 1 = pose dramática.
function heroJ(x, y, dir, fr, pal, fl, pose, opt) {
  const c = k => fl ? '#ffffff' : (pal[k] || pal.shirt);
  x = Math.round(x); y = Math.round(y);
  if (!NOSH && (!opt || !opt.noShadow)) pell(x, y, 5, 1, 'rgba(0,0,0,.3)');
  const coat = c('shirt'), coatH = c('coatH'), coatD = c('coatD'), inner = c('inner'), gold = c('acc'), skin = c('skin'), skinD = c('skinD'), hair = c('hair'), hairH = c('hairH'), eye = fl ? '#fff' : '#1a1424';
  const b = (fr === 1 || fr === 3) ? 1 : 0, l1 = fr === 1 ? 1 : 0, l2 = fr === 3 ? 1 : 0;
  const yb = y - 7 - b, hy = yb - 12; // cintura y parte alta de la cabeza
  if (pose && dir !== 3) dir = 0;
  if (dir === 0 || dir === 3) {
    // piernas y botas blancas
    R(x - 3, y - 6 - l1, 2, 4, c('pants')); R(x + 1, y - 6 - l2, 2, 4, c('pants'));
    R(x - 4, y - 3 - l1, 3, 3, c('boots')); R(x - 4, y - 1 - l1, 3, 1, c('bootsD')); R(x + 1, y - 3 - l2, 3, 3, c('boots')); R(x + 1, y - 1 - l2, 3, 1, c('bootsD'));
    if (pose) { R(x + 1, y - 6, 2, 4, c('pants')); R(x + 2, y - 3, 3, 3, c('boots')); R(x + 2, y - 1, 3, 1, c('bootsD')); }
    // faldones del abrigo
    const wv = Math.round(Math.sin(T * 4 + x) * .6);
    R(x - 5, yb - 5, 2, 9 + wv, coat); R(x + 3, yb - 5, 2, 9 - wv, coat); R(x - 5, yb - 5, 1, 9 + wv, coatH); R(x + 4, yb + 2, 1, 2 - wv, coatD);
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
      const k = (P.poseK || 0) % 2;
      if (k) { // mano sobre la frente, la otra en la cadera
        R(x - 6, yb - 8, 2, 3, coat); R(x - 5, yb - 10, 3, 2, coat); R(x - 3, hy + 1, 3, 2, skin); R(x - 3, hy + 3, 3, 1, gold);
        R(x + 4, yb - 6, 2, 3, coat); R(x + 3, yb - 3, 2, 1, coat); R(x + 2, yb - 2, 1, 1, skin);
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
    if (dir === 0) { R(x - 5, yb - 9, 1, 1, gold); R(x + 4, yb - 9, 1, 1, '#ff5a8a'); R(x + 4, yb - 8, 1, 1, shade('#ff5a8a', -.3)); }
    else R(x - 4, yb - 10, 8, 2, coatD);
    // cabeza
    const tilt = pose ? ((P.poseK || 0) % 2 ? -1 : 1) : 0, hx = x + tilt;
    if (dir === 0) {
      R(hx - 3, hy, 6, 6, skin); R(hx - 3, hy + 4, 1, 2, skinD); R(hx + 2, hy + 3, 1, 3, skinD); R(hx - 1, hy + 6, 2, 1, skinD);
      R(hx - 3, hy + 2, 2, 1, hair); R(hx + 1, hy + 2, 2, 1, hair); R(hx - 2, hy + 3, 1, 1, eye); R(hx + 1, hy + 3, 1, 1, eye);
      R(hx - 1, hy + 5, 2, 1, '#9a4a4a'); R(hx + 3, hy + 4, 1, 1, gold);
      // copete
      R(hx - 4, hy - 1, 8, 2, hair); R(hx - 4, hy + 1, 1, 3, hair); R(hx + 3, hy + 1, 1, 3, hair);
      R(hx - 4, hy - 3, 9, 2, hair); R(hx - 3, hy - 4, 8, 1, hair); R(hx - 2, hy - 5, 6, 1, hair); R(hx - 1, hy - 6, 4, 1, hair); R(hx + 5, hy - 2, 1, 2, hair);
      R(hx - 3, hy - 3, 2, 1, hairH); R(hx - 2, hy - 4, 3, 1, hairH); R(hx, hy - 5, 2, 1, hairH); R(hx + 3, hy - 2, 2, 1, shade(hair, -.3));
      R(hx, hy + 1, 1, 2, hair); R(hx + 1, hy + 2, 1, 1, hair);
    } else {
      R(hx - 3, hy, 6, 6, hair); R(hx - 4, hy - 1, 8, 3, hair); R(hx - 4, hy + 2, 1, 3, hair); R(hx + 3, hy + 2, 1, 3, hair);
      R(hx - 4, hy - 3, 9, 2, hair); R(hx - 3, hy - 4, 8, 1, hair); R(hx - 2, hy - 5, 6, 1, hair); R(hx - 1, hy - 6, 4, 1, hair);
      R(hx - 2, hy - 4, 3, 1, hairH); R(hx, hy - 5, 2, 1, hairH); R(hx - 2, hy + 1, 4, 1, hairH);
    }
  } else {
    const f = dir === 2 ? 1 : -1, Rf = (dx, dy, w, h, col) => R(f > 0 ? x + dx : x - dx - w, dy, w, h, col);
    const st = fr === 1 ? 2 : fr === 3 ? -2 : 0;
    // piernas en zancada
    Rf(-2 - st, y - 6, 2, 4, shade(c('pants'), -.2)); Rf(-3 - st, y - 3, 3, 3, c('bootsD'));
    Rf(-1 + st, y - 6, 2, 4, c('pants')); Rf(-1 + st, y - 3, 4, 3, c('boots')); Rf(-1 + st, y - 1, 4, 1, c('bootsD'));
    // faldón al viento detrás
    const wv = Math.round(Math.sin(T * 6) * 1) + (fr ? 1 : 0);
    Rf(-5 - wv, yb - 4, 3, 8, coat); Rf(-6 - wv, yb + 1, 2, 3, coatD); Rf(-4 - wv, yb - 4, 1, 7, coatH);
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
    Rf(-3, hy, 3, 4, hair); Rf(-3, hy + 4, 1, 2, hair);
    Rf(-3, hy - 2, 8, 2, hair); Rf(-2, hy - 4, 9, 2, hair); Rf(0, hy - 5, 6, 1, hair); Rf(7, hy - 3, 1, 2, hair); Rf(6, hy - 1, 1, 1, hair);
    Rf(-1, hy - 4, 3, 1, hairH); Rf(2, hy - 5, 3, 1, hairH); Rf(5, hy - 4, 2, 1, hairH); Rf(4, hy - 2, 3, 1, shade(hair, -.3));
  }
}
