/* « Autographe » : il prend l'adversaire en photo, la lui gribouille, la signe et la lui jette à la figure
   (mise en scène et dessins : emotes/autographe.js) */

/* RÉGLAGE : les moments de la scène, en millisecondes. Les 1350 premières montrent encore le ring. */
const SIGN = {
  id: "e-autographe",
  leap: 1620 /* il saute par-dessus l'adversaire */,
  land: 2080,
  out: 2440 /* l'appareil photo sort de derrière son dos */,
  say: 2700 /* « OUISTITI ! » */,
  flash: 3320,
  eject: 3480 /* la photo sort de l'appareil */,
  pick: 3960,
  drop: 4120 /* l'appareil vole par-dessus son épaule */,
  shake: 4240 /* il secoue la photo pour la faire apparaître */,
  close: 4900 /* gros plan sur la photo */,
  beard: 5420 /* la moustache */,
  word: 6020 /* la dédicace */,
  sign: 6860 /* la signature */,
  dot: 7640 /* le point final */,
  back: 7960,
  blow: 8260 /* il souffle sur l'encre */,
  toss: 8900,
  hit: 9760 /* en pleine figure */,
  text: 10180,
  end: 11400,
};

{
  const wide = leg(0.46, 0.48, 0.62, 1);
  const apart = leg(0.78, 0.38, 1.02, 0.86);
  const tuck = leg(0.62, 0.16, 0.44, 0.46);
  const work = { LR: wide, LL: wide };
  const bent = { LR: apart, LL: apart };
  const shake = (t, side) => pose(t, { ...work, hs: 0.05 * side, ht: 0.1 * side, dy: -0.03 * side, face: "f-heureux" });
  EMOTES[SIGN.id] = {
    len: SIGN.end,
    /* poster : l'image qui sert de carte au vestiaire et en boutique */
    poster: SIGN.dot + 160,
    f: [
      pose(0),
      pose(1350),
      pose(SIGN.leap - 40, { ...bent, sq: 0.42, hdy: 0.08, face: "f-sur", ease: "in" }),
      pose(SIGN.leap + 90, { LR: wide, LL: wide, face: "f-heureux", ease: "out" }),
      pose(SIGN.leap + 230, { LR: tuck, LL: tuck, face: "f-heureux" }),
      pose(SIGN.land - 40, { LR: wide, LL: wide, face: "f-heureux" }),
      pose(SIGN.land + 60, { ...bent, sq: 0.5, hdy: 0.08, face: "f-heureux", ease: "out" }),
      pose(SIGN.land + 230, { ...work, face: "f-heureux" }),
      pose(SIGN.out - 80, { ...work, hs: 0.1, ht: -0.12, face: "f-clin" }),
      pose(SIGN.out + 60, { ...work, hdy: -0.05, face: "f-heureux", ease: "out" }),
      pose(SIGN.say, { ...bent, sq: 0.2, ht: -0.16, hdx: -0.1, face: "f-heureux" }),
      pose(SIGN.flash - 120, { ...bent, sq: 0.34, ht: -0.2, hdx: -0.14, face: "f-clin" }),
      pose(SIGN.flash, { ...bent, sq: 0.3, ht: -0.2, hdx: -0.12, hdy: -0.04, face: "f-clin", ease: "out" }),
      pose(SIGN.eject + 60, { ...work, ht: -0.08, face: "f-surpris" }),
      pose(SIGN.pick, { ...work, ht: -0.12, face: "f-heureux" }),
      pose(SIGN.drop, { ...work, ht: 0.08, face: "f-heureux" }),
      shake(SIGN.shake, 1),
      shake(SIGN.shake + 150, -1),
      shake(SIGN.shake + 300, 1),
      shake(SIGN.shake + 450, -1),
      pose(SIGN.close, { ...work, ht: 0.14, face: "f-heureux" }),
      pose(SIGN.back, { ...work, ht: 0.14, hdx: 0.04, face: "f-rire" }),
      pose(SIGN.blow - 60, { ...work, hs: 0.05, hdy: -0.05, ht: 0.05, face: "f-zen" }),
      pose(SIGN.blow + 60, { ...work, hs: 0.1, hdx: 0.12, ht: 0.14, face: "f-sur" }),
      pose(SIGN.blow + 330, { ...work, hs: 0.08, hdx: 0.1, ht: 0.12, face: "f-sur" }),
      pose(SIGN.toss - 130, { ...work, hs: 0.18, hdx: 0.12, sq: 0.14, face: "f-heureux", ease: "in" }),
      pose(SIGN.toss, { ...work, hs: -0.14, hdx: -0.12, face: "f-heureux", ease: "out" }),
      pose(SIGN.toss + 260, { ...work, ht: -0.16, hdx: -0.05, face: "f-heureux" }),
      pose(SIGN.hit, { ...work, ht: -0.22, hdx: -0.08, hdy: 0.05, face: "f-heureux" }),
      pose(SIGN.hit + 160, { ...work, ht: -0.18, hdy: -0.06, face: "f-rire", ease: "out" }),
      pose(SIGN.text, { ...work, ht: 0.06, face: "f-clin", hR: "pouce" }),
      pose(SIGN.end, { ...work, ht: 0.1, face: "f-clin", hR: "pouce" }),
    ],
  };
}
