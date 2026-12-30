/* « Même sans gants » : il jette ses gants, déchire son haut, contracte tout et son aura éclate
   (dessin et règles : emotes/sans-gants.js) */

/* RÉGLAGE : les moments de l'emote, en millisecondes. Sans gants, on saute de `look` à `shirt` ; déjà torse nu, de `shirt`
   à `wide`. */
const STRIP = {
  id: "e-sans-gants",
  look: 600 /* il regarde ses gants (en duel, il s'avance et se tourne vers la caméra) */,
  offR: 1000 /* premier gant tiré… */,
  dropR: 1260 /* … et lâché */,
  offL: 1640,
  dropL: 1900,
  shirt: 2100,
  collar: 2340 /* il attrape son col */,
  rip: 2900 /* le haut cède */,
  wide: 3020,
  breath: 3380 /* bras en l'air, il inspire */,
  slam: 3800 /* il contracte vers le bas : l'aura éclate */,
  say: 4500,
  end: 6200,
};

{
  /* d'un côté à l'autre, le même geste en miroir */
  const both = (t, main, other, extra) => [
    pose(t, { R: main, L: other, top: "L", ...extra }),
    pose(t, { R: other, L: main, ...extra }),
  ];
  const ready = arm(-0.22, 0.5, 0.2, 0.74);
  const held = arm(-0.37, 0.5, 0.16, 0.78);
  const grab = arm(-0.72, 0.5, -0.02, 0.82);
  const tugged = arm(-0.24, 0.52, 0.26, 0.76);
  const freed = arm(0.3, 0.62, 0.42, 0.42);
  const carry = arm(-0.1, 0.4, 0.34, 0.62);
  const toss = arm(0.44, 0.66, 0.42, 0.3);
  const collar = arm(-0.42, 0.08, 0.34, 0.56);
  const strain = arm(-0.24, 0.2, 0.5, 0.42);
  const torn = arm(0.86, 0.12, 0.46, 0.2);
  const high = arm(0.62, -0.62, 0.62, 0.02);
  const crab = arm(-0.4, 0.98, 0.5, 0.56);
  const crush = arm(-0.44, 1.06, 0.48, 0.62);
  const firm = leg(0.44, 0.48, 0.62, 1);
  const stand = (extra) => ({ LR: firm, LL: firm, ...extra });
  const look = stand({ hdy: 0.05, sq: 0.06, face: "f-zen" });
  const glove = (grabAt, off, drop, side) =>
    [
      both(grabAt, held, grab, { ...look, ease: "out" }),
      both(off - 60, held, grab, { ...look, sq: 0.1, ease: "in" }),
      both(off, tugged, grab, { ...look, ease: "out" }),
      both(off + 130, freed, carry, { ...look, ease: "in" }),
      both(drop, freed, toss, { ...look, hdy: 0.02, face: "f-glacial", ease: "out" }),
    ].map((pair) => pair[side]);
  const flex = [];
  for (let t = STRIP.slam + 700, k = 0; t <= STRIP.end; t += 350, k++)
    flex.push(
      pose(
        t,
        stand({
          R: k % 2 ? crab : crush,
          L: k % 2 ? crab : crush,
          sq: k % 2 ? 0.14 : 0.18,
          dy: 0.1,
          hdy: 0.08,
          face: "f-grin",
        }),
      ),
    );
  EMOTES[STRIP.id] = {
    loop: STRIP.slam + 700,
    inf: true,
    len: STRIP.end,
    fx: "strip",
    f: [
      pose(0),
      pose(STRIP.look, { ...look, R: ready, L: ready }),
      ...glove(820, STRIP.offR, STRIP.dropR, 0),
      ...glove(1470, STRIP.offL, STRIP.dropL, 1),
      pose(STRIP.shirt, { ...look, R: ready, L: ready }),
      pose(STRIP.collar, stand({ R: collar, L: collar, hdy: 0.02, face: "f-glacial", ease: "io" })),
      pose(STRIP.rip - 330, stand({ R: collar, L: collar, sq: 0.12, hdy: 0.05, face: "f-enerve", ease: "in" })),
      pose(STRIP.rip - 40, stand({ R: strain, L: strain, sq: 0.2, hdy: -0.02, face: "f-enerve", ease: "out" })),
      pose(STRIP.wide, stand({ R: torn, L: torn, sq: 0.02, hdy: -0.08, face: "f-enerve", ease: "io" })),
      pose(STRIP.breath, stand({ R: high, L: high, dy: -0.05, hdy: -0.1, face: "f-zen" })),
      pose(STRIP.slam - 130, stand({ R: high, L: high, dy: -0.06, hdy: -0.12, face: "f-zen", ease: "in" })),
      pose(STRIP.slam, stand({ R: crush, L: crush, sq: 0.26, dy: 0.14, hdy: 0.12, face: "f-tueur", ease: "out" })),
      ...flex,
    ],
  };
}

/* les bruits : `hand` et `cloth` ne se jouent que s'il y a des gants à jeter ou un haut à déchirer */
{
  const sounds = [
    [STRIP.offR, "imp_light", 0.3, "hand"],
    [STRIP.dropR + 520, "imp_light", 0.5, "hand"],
    [STRIP.offL, "imp_light", 0.3, "hand"],
    [STRIP.dropL + 520, "imp_light", 0.5, "hand"],
    [STRIP.rip - 40, "rip", 1, "cloth"],
    [STRIP.slam, "crater", 0.7],
    [STRIP.slam + 20, "aura", 1],
  ];
  for (const hand of [true, false])
    for (const cloth of [true, false])
      EMOTE_SOUNDS[STRIP.id + (hand ? "" : ":nues") + (cloth ? "" : ":torse")] = sounds.filter(
        ([, , , kind]) => !(kind === "hand" && !hand) && !(kind === "cloth" && !cloth),
      );
}
