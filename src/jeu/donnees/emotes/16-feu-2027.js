/* « Feu d'artifice 2027 » : emote de fin festive — il arme, propulse ses mains vers le ciel,
   le ciel s'embrase et « 2027 » s'écrit en feux d'artifice (dessin : fx "feu2027" dans emotes/effets-saisons.js) */

/* RÉGLAGE : les moments de la scène, en millisecondes */
const FEU2027 = {
  id: "e-feu-2027",
  crouch: 300 /* il s'accroupit pour armer */,
  fire: 520 /* il propulse ses mains vers le ciel : première fusée */,
  burst1: 1150 /* premier bouquet */,
  fire2: 1500,
  burst2: 2050,
  year: 1900 /* « 2027 » commence à s'allumer */,
  cheer: 2600 /* il saute de joie, bras en V */,
  end: 5400,
};

{
  const stand = leg(0.42, 0.49, 0.58, 1);
  const base = (extra) => ({ LR: stand, LL: stand, ...extra });
  /* bras levés en V : le droit part à droite, le gauche à gauche */
  const V = (hx = 0.5, hy = -1.34) => ({
    R: arm(hx, hy, hx * 0.5, hy * 0.5 - 0.1),
    L: arm(-hx, hy, -hx * 0.5, hy * 0.5 - 0.1),
  });
  EMOTES[FEU2027.id] = {
    loop: 0,
    len: FEU2027.end,
    fx: "feu2027",
    /* poster : l'image qui sert de carte au vestiaire et en boutique */
    poster: FEU2027.cheer + 500,
    f: [
      pose(0, { face: "f-neutre" }),
      pose(
        FEU2027.crouch,
        base({ sq: 0.34, R: arm(0.2, 0.5, 0.42, 0.5), L: arm(-0.2, 0.5, -0.42, 0.5), dy: 0.05, face: "f-sur", ease: "in" }),
      ),
      pose(FEU2027.fire, base({ ...V(0.52, -1.42), dy: -0.12, sq: 0, face: "f-sur", ease: "out" })),
      pose(FEU2027.fire + 220, base({ ...V(0.5, -1.3), dy: -0.02, face: "f-heureux" })),
      pose(FEU2027.burst1, base({ ...V(0.56, -1.36), dy: -0.05, face: "f-heureux" })),
      /* salut : il agite une main vers la foule */
      pose(1350, base({ R: arm(0.62, -1.3, 0.5, -0.6), L: arm(-0.3, -0.2, -0.42, 0.2), dy: 0, face: "f-clin" })),
      pose(FEU2027.fire2, base({ ...V(0.56, -1.42), dy: -0.1, sq: 0, face: "f-sur", ease: "out" })),
      pose(FEU2027.fire2 + 260, base({ ...V(0.5, -1.32), dy: -0.02, face: "f-heureux" })),
      pose(FEU2027.burst2, base({ ...V(0.58, -1.38), dy: -0.06, face: "f-rire" })),
      /* cheer : il saute, bras en grand V, puis balance d'un côté à l'autre */
      pose(FEU2027.cheer, base({ ...V(0.62, -1.4), dy: -0.14, face: "f-rire", ease: "out" })),
      pose(FEU2027.cheer + 360, base({ ...V(0.5, -1.28), dy: 0, face: "f-heureux" })),
      pose(3350, base({ R: arm(0.66, -1.34, 0.52, -0.6), L: arm(-0.66, -1.2, -0.52, -0.5), dy: -0.05, lean: 0.06, face: "f-clin" })),
      pose(3750, base({ R: arm(0.5, -1.2, 0.5, -0.5), L: arm(-0.7, -1.34, -0.52, -0.6), dy: -0.05, lean: -0.06, face: "f-clin" })),
      pose(4150, base({ ...V(0.6, -1.4), dy: -0.12, face: "f-rire", ease: "out" })),
      pose(4550, base({ ...V(0.52, -1.3), dy: 0, face: "f-heureux" })),
      pose(4950, base({ ...V(0.58, -1.36), dy: -0.08, face: "f-clin" })),
      pose(FEU2027.end, base({ ...V(0.54, -1.34), dy: -0.04, face: "f-clin" })),
    ],
  };
  EMOTE_SOUNDS[FEU2027.id] = [
    [FEU2027.fire, "launch", 0.8],
    [FEU2027.burst1, "crater", 0.5],
    [FEU2027.burst1 + 30, "cheer", 0.4],
    [FEU2027.fire2, "launch", 0.8],
    [FEU2027.burst2, "crater", 0.5],
    [FEU2027.burst2 + 30, "aura", 0.3],
    [FEU2027.cheer, "crater", 0.45],
    [FEU2027.cheer + 20, "crowd", 0.5],
    [3350, "launch", 0.55],
    [3700, "crater", 0.4],
    [4150, "launch", 0.6],
    [4500, "crater", 0.45],
    [4520, "cheer", 0.4],
  ];
}
