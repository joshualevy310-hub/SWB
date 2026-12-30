/* « Cœur » : il fouille sa poche, sort un cœur qui bat et le donne (dessin : emotes/coeur.js) */

/* RÉGLAGE : les moments de l'emote, en millisecondes */
const HEART = {
  id: "e-coeur",
  dig: 300 /* la main est dans la poche */,
  junk: [470, 760, 1040] /* ce qui en sort par erreur : une pièce, un bonbon, une arête */,
  found: 1240,
  out: 1620 /* le cœur éclot dans la main */,
  give: 2420 /* il quitte la main */,
  land: 2960 /* il arrive */,
  end: 3900,
};

{
  const stand = leg(0.42, 0.49, 0.58, 1);
  const base = (extra) => ({ LR: stand, LL: stand, L: arm(0.12, 1.24, 0.66, 0.66), ...extra });
  const pocket = (x, y) => arm(-0.12 + x, 1.34 + y, 0.6, 0.72);
  const held = arm(-0.16, 0.34, 0.42, 0.74);
  const dig = (t, x, y, hs, extra) =>
    pose(t, base({ R: pocket(x, y), hs, hdy: 0.1, ht: 0.1, sq: 0.08, face: "f-neutre", ...extra }));
  EMOTES[HEART.id] = {
    loop: 0,
    len: HEART.end,
    fx: "coeur",
    f: [
      pose(0),
      dig(HEART.dig, 0, 0, 0, { say: "Attends…" }),
      dig(420, 0.06, -0.12, 0.05, { say: "Attends…" }),
      dig(560, -0.04, 0.1, -0.03, { say: "Attends…" }),
      dig(710, 0.07, -0.14, 0.07, { say: "Attends…", face: "f-zen" }),
      dig(850, -0.05, 0.1, -0.02, { say: "Attends…", face: "f-zen" }),
      dig(990, 0.07, -0.13, 0.07, { say: "Attends…" }),
      dig(1120, 0, 0.12, 0),
      pose(HEART.found, base({ R: pocket(0, 0.06), hdy: -0.06, dy: -0.05, face: "f-surpris" })),
      pose(1400, base({ R: pocket(0.02, 0), hdy: -0.04, face: "f-heureux", ease: "out" })),
      pose(HEART.out - 40, base({ R: held, hdy: 0.04, ht: 0.06, face: "f-heureux", hR: "ouverte" })),
      pose(1960, base({ R: held, hdy: 0.02, ht: 0.09, dy: -0.03, face: "f-heureux", hR: "ouverte" })),
      pose(
        HEART.give - 180,
        base({ R: arm(-0.3, 0.5, 0.36, 0.8), sq: 0.12, hdy: 0.05, face: "f-heureux", hR: "ouverte", ease: "in" }),
      ),
      pose(
        HEART.give,
        base({ R: arm(0.12, -0.42, 0.5, 0.12), dy: -0.08, hdy: -0.05, face: "f-heureux", hR: "ouverte", ease: "out" }),
      ),
      pose(HEART.land, base({ R: arm(0.2, -0.3, 0.55, 0.2), hdy: 0, face: "f-clin", hR: "ouverte" })),
      pose(3300, base({ R: arm(0.4, 0.05, 0.62, 0.46), ht: -0.14, face: "f-clin", hR: "ouverte" })),
      pose(HEART.end, base({ R: arm(0.36, 0.1, 0.6, 0.5), ht: -0.12, face: "f-clin", hR: "ouverte" })),
    ],
  };
  EMOTE_SOUNDS[HEART.id] = [
    [HEART.dig, "rummage", 0.8],
    [HEART.junk[0], "rummage", 0.9],
    [HEART.junk[1], "rummage", 0.9],
    [HEART.junk[2], "rummage", 1],
    [HEART.found, "pop", 0.6],
    [HEART.out, "chime", 0.9],
    [HEART.out + 120, "beat", 0.9],
    [HEART.out + 560, "beat", 0.9],
    [HEART.give, "slide", 0.7],
    [HEART.land, "chime", 0.8],
    [HEART.land + 20, "beat", 0.7],
  ];
}
