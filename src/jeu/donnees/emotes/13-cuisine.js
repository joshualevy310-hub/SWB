/* « Prépare ta défaite » : une cuisine tombe sur le ring, il fait un gâteau et le lâche sur la caméra
   (mise en scène : emotes/cuisine.js, décor et ustensiles : emotes/cuisine-decor.js) */

/* RÉGLAGE : les moments de la scène, en millisecondes. Les 1350 premières montrent encore le ring. */
const COOK = {
  id: "e-defaite",
  snap: 1720 /* il claque des doigts : le décor tombe */,
  wall: 1960,
  counter: 2100,
  hat: 2260,
  crack: 2640 /* les deux œufs sur le bord du bol */,
  beat: 3040 /* premier coup de fouet */,
  flour: 3560,
  tears: 3860,
  sauce: 4140,
  salt: 4440,
  mix: 5000 /* à toute vitesse */,
  pour: 5440,
  grab: 5880,
  throw: 6160,
  oven: 6460 /* le moule est dedans, la porte claque */,
  land: 6680,
  sleep: 7120,
  ring: 7760 /* DRIIING ! */,
  open: 8260,
  take: 8480,
  ouch: 8800 /* …ah, c'est brûlant */,
  toss: 10320 /* il lui échappe pour de bon */,
  splat: 10900,
  text: 11420,
  end: 12500,
};

/* RÉGLAGE : le moule passe de main en main. [moment, où en est le boxeur, main (-1 gauche, 1 droite, 0 les deux,
   "tete" sur la toque), hauteur, cri] */
const COOK_JUGGLE = [
  [COOK.ouch, 2.55, 0, -2.55, "AÏE !"],
  [9050, 2.1, 1, -2.35],
  [9280, 1.35, -1, -2.95, "CHAUD !"],
  [9490, 0.75, 1, -2.2],
  [9690, 1.5, -1, -3.1, "OUÏE !"],
  [9880, 2.1, "tete", -5.05],
  [10090, 1.5, 1, -2.5, "AÏE AÏE AÏE !"],
  [COOK.toss, 1.25, 0, -2.3],
];

{
  const wide = leg(0.46, 0.48, 0.62, 1);
  const apart = leg(0.78, 0.38, 1.02, 0.86);
  const kick = leg(0.7, 0.3, 0.62, 0.72);
  const tap = leg(0.4, 0.46, 0.52, 0.95);
  const work = { LR: wide, LL: wide };
  const folded = arm(-0.72, 0.78, 0.3, 0.86);
  const steps = [
    pose(0),
    pose(1350),
    pose(1600, { ...work, face: "f-sur" }),
    pose(COOK.snap, { ...work, sq: 0.1, face: "f-sur" }),
    pose(COOK.wall, { ...work, face: "f-heureux" }),
    pose(COOK.hat, { ...work, sq: 0.18, hdy: 0.1, face: "f-heureux" }),
    pose(2380, { ...work, face: "f-heureux" }),
    pose(COOK.crack - 40, { ...work, hdy: 0.06, face: "f-heureux", ease: "in" }),
    pose(COOK.crack, { ...work, sq: 0.14, hdy: 0.12, face: "f-heureux", ease: "out" }),
    pose(COOK.beat, { ...work, hdy: 0.08, face: "f-enerve" }),
    pose(COOK.beat + 140, { ...work, hdy: 0.1, hs: 0.06, ht: 0.07, face: "f-enerve" }),
    pose(COOK.beat + 280, { ...work, hdy: 0.08, hs: -0.06, ht: -0.07, face: "f-enerve" }),
    pose(COOK.beat + 420, { ...work, hdy: 0.1, hs: 0.05, ht: 0.05, face: "f-enerve" }),
    pose(COOK.flour, { ...work, ht: -0.12, hdx: -0.06, face: "f-heureux" }),
    pose(COOK.tears, { ...work, ht: 0.14, hdx: 0.06, face: "f-pleure" }),
    pose(COOK.sauce, { ...work, ht: -0.12, hdx: -0.05, face: "f-enerve" }),
    pose(COOK.salt, { ...work, ht: 0.16, hdx: -0.1, hs: -0.08, face: "f-sur" }),
    pose(COOK.salt + 420, { ...work, ht: 0.2, hdx: -0.12, hs: -0.08, face: "f-sur" }),
    pose(COOK.mix, { ...work, sq: 0.1, hdy: 0.12, face: "f-enerve" }),
    pose(COOK.mix + 340, { ...work, sq: 0.16, hdy: 0.16, face: "f-enerve" }),
    pose(COOK.pour, { ...work, ht: 0.12, hdx: -0.16, hdy: 0.04, face: "f-heureux" }),
    pose(COOK.grab - 100, { ...work, ht: 0.1, hdx: -0.16, face: "f-heureux" }),
    pose(COOK.grab, { ...work, ht: 0.1, face: "f-heureux" }),
    pose(COOK.throw - 90, { ...work, hs: -0.22, hdx: -0.16, sq: 0.2, face: "f-enerve", ease: "in" }),
    pose(COOK.throw, { LR: wide, LL: apart, hs: 0.16, hdx: 0.14, face: "f-enerve", ease: "out" }),
    pose(COOK.throw + 230, { LR: kick, LL: kick, face: "f-heureux" }),
    pose(COOK.land, { LR: wide, LL: wide, sq: 0.62, hdy: 0.08, face: "f-heureux", ease: "out" }),
    pose(COOK.land + 130, { R: folded, L: folded, LR: wide, LL: tap, top: "L", face: "f-zen" }),
    pose(6930, { R: folded, L: folded, LR: tap, LL: wide, ht: 0.12, top: "L", face: "f-zen" }),
    pose(COOK.sleep, { R: folded, L: folded, ...work, hdy: 0.06, ht: 0.12, top: "L", face: "f-zen" }),
    pose(7420, { R: folded, L: folded, ...work, sq: 0.12, hdy: 0.3, ht: 0.3, hdx: 0.1, top: "L", face: "f-zen" }),
    pose(COOK.ring - 50, {
      R: folded,
      L: folded,
      ...work,
      sq: 0.06,
      hdy: 0.24,
      ht: 0.24,
      hdx: 0.08,
      top: "L",
      face: "f-zen",
    }),
    pose(COOK.ring + 40, { LR: apart, LL: apart, hdy: -0.2, face: "f-surpris", ease: "out" }),
    pose(8060, { LR: apart, LL: apart, hdy: -0.12, face: "f-surpris" }),
    pose(8150, { LR: wide, LL: wide, sq: 0.4, face: "f-surpris", ease: "out" }),
    pose(COOK.open, { LR: wide, LL: wide, hs: 0.16, hdx: 0.16, ht: 0.12, sq: 0.18, face: "f-heureux" }),
    pose(COOK.take - 40, { LR: wide, LL: wide, hs: 0.3, hdx: 0.34, hdy: 0.4, ht: 0.18, sq: 0.6, face: "f-heureux" }),
    pose(COOK.take + 140, { ...work, face: "f-heureux", ease: "out" }),
    pose(COOK.ouch - 70, { ...work, hdy: 0.05, face: "f-heureux", ease: "snap" }),
    pose(COOK.ouch, { LR: apart, LL: apart, hdy: -0.16, face: "f-surpris", ease: "out" }),
  ];
  COOK_JUGGLE.forEach(([t], i) => {
    if (!i || t >= COOK.toss) return;
    const flip = i % 2 ? 1 : -1;
    const up = flip > 0 ? { LR: kick, LL: wide } : { LR: wide, LL: kick };
    steps.push(
      pose(t - 90, { ...up, hs: 0.12 * flip, ht: -0.14 * flip, hdy: -0.05, face: "f-surpris", ease: "in" }),
      pose(t, {
        LR: apart,
        LL: wide,
        hs: -0.1 * flip,
        ht: 0.18 * flip,
        sq: 0.3,
        face: i % 3 ? "f-surpris" : "f-pleure",
        ease: "out",
      }),
    );
  });
  steps.push(
    pose(COOK.toss - 60, { ...work, sq: 0.34, hdy: 0.1, face: "f-surpris", ease: "in" }),
    pose(COOK.toss + 60, { LR: apart, LL: apart, hdy: -0.2, face: "f-surpris", ease: "out" }),
    pose(COOK.splat, { ...work, hdy: -0.1, face: "f-surpris" }),
    pose(COOK.splat + 320, { ...work, hdy: 0.02, face: "f-surpris" }),
    pose(COOK.text, { ...work, hdy: 0.05, ht: 0.12, face: "f-rire" }),
    pose(12000, { ...work, sq: 0.1, ht: -0.1, face: "f-rire" }),
    pose(COOK.end, { ...work, ht: 0.1, face: "f-rire" }),
  );
  /* poster : l’image qui sert de carte au vestiaire et en boutique */
  EMOTES[COOK.id] = { len: COOK.end, poster: COOK.sauce + 60, f: steps };
}
