// Jugador automático para calibrar el simulador: entra a la guarida de cada jefe con el equipo de
// PERFILES, lo persigue con el joystick, pega todo el tiempo, usa ráfaga y técnica, no esquiva
// (se cura solo para no morir). Mide cuánto daño por segundo logra en el juego de verdad.
// Lo usa: python3 herramientas/simulador.py --calibrar
module.exports = async (t) => {
  const cierra = () => t.ev('for (let i=0;i<20 && dlgOpen;i++){ dq=[]; showPage(); } if (typeof CAPON !== "undefined" && CAPON) { CAPON.remove(); CAPON = null; updPause(); }');
  t.ev('beginPlay(null)'); t.frames(5); cierra(); t.frames(30);
  const out = [];
  for (const c of JSON.parse(process.env.CASOS)) {
    const k = c.jefe;
    t.ev(`S.lvl=${c.nivel}; S.hp=maxHp(); S.weapons = [newWeapon('${c.arma}0')]; S.eq = 0; S.weapons[0].s.atq=${c.atq}; S.styl = { aliento: 1, orbita: 1 }; P.al = 60; S.minions=[]; S.mq=-1; S.mq2=-1; S.bosses={}; for (let i = 0; i < Math.min(5, ${k + 1}); i++) S.bosses[RIVALES[i].id] = 1; S.capVisto = 6;
      giveMin('${c.espiritu}',true); S.minions[S.mq].lvl=${c.mlvl}; S.minions[S.mq].f=mfId('${c.espiritu}', Array(gRankFor(${c.mlvl})).fill(MDEF['${c.espiritu}']));
      { const w = S.weapons[0], m = S.minions[S.mq]; ${c.extra || ''} } spawnMin();
      DUN={z:${k + 1},fl:DFL[${k}],key:false,ret:[P.x,P.y],elite:false}; buildFloor(); enemies=[]; boss=null;
      P.x = DUN.bossRoom[0]; P.y = DUN.bossRoom[1] + 36; P.inv = 0; P.en = 100; P.spCd = 0;`);
    let tt = 0, visto = false, max = 0, fin = false; const N = 60 * (+process.env.SEG || 45);
    for (let i = 0; i < N; i++) {
      cierra();
      t.ev(`const B = boss; if (B && B.hp > 0) { const dx = B.x - P.x, dy = B.y - P.y, L = Math.hypot(dx, dy) || 1; const near = L < 10 + B.r * .8; input.mx = near ? 0 : dx / L; input.my = near ? 0 : dy / L; input.atk = L < 60; input.gb = (P.en > 60 || P.bar > 0) && L < 50; if (P.spCd <= 0 && !P.bar && L < 50) { input.gsDown = true; input.gsUp = true; } if ((P.fus || 0) >= 100 && L < 50) fusionar(); } if (S.hp < maxHp() * .4) S.hp = maxHp(); for (const e of enemies) e.hp = 0;`);
      t.frames(1);
      const b = t.ev('boss ? [boss.hp, boss.max] : null');
      if (b) { if (!visto) { visto = true; max = b[1]; } tt += 16.7; if (b[0] <= 0) { fin = true; break; } }
      else if (visto) { fin = true; break; }
    }
    const quedo = fin ? 0 : t.ev('boss ? Math.max(0, boss.hp) : 0');
    out.push({ jefe: k, vida: max, seg: tt / 1000, dps: tt > 0 ? (max - quedo) / (tt / 1000) : 0, termino: fin });
  }
  t.ok('bot', true, JSON.stringify(out)); t.ok('sin errores', t.errores.length === 0, t.errores.slice(0, 3).join('\n'));
};
