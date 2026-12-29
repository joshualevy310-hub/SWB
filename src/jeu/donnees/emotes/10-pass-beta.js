/* Emote du pass bêta : la capuche se relève, puis les yeux s'allument (temps : CAPUCHE dans rendu/pass-beta.js) */

{
  const grab = arm(0.44, -0.72, 0.9, -0.2);
  const nape = arm(0.46, -0.16, 0.98, 0.12);
  const over = arm(0.32, -1.16, 0.84, -0.56);
  const pull = arm(0.46, -0.5, 0.9, 0.02);
  const low = arm(0.52, 0.86, 0.62, 0.34);
  const wide = leg(0.45, 0.48, 0.66, 0.98);
  const stand = (extra) => Object.assign({ LR: wide, LL: wide, hR: "griffe", hL: "griffe" }, extra);
  EMOTES["e-beta-capuche"] = {
    loop: 0,
    len: CAPUCHE.end,
    fx: "capuche",
    thumb: 0.62,
    f: [
      pose(0),
      pose(CAPUCHE.off, stand({ R: grab, L: grab, face: "f-zen", ease: "out" })),
      pose(CAPUCHE.off + 340, stand({ R: nape, L: nape, hdy: -0.03, face: "f-zen", ease: "io" })),
      pose(CAPUCHE.down, stand({ R: nape, L: nape, hdy: -0.03, face: "f-zen" })),
      pose(CAPUCHE.up - 160, stand({ R: over, L: over, dy: -0.03, face: "f-zen", ease: "io" })),
      pose(CAPUCHE.up + 180, stand({ R: pull, L: pull, hdy: 0.12, sq: 0.12, face: "f-zen", ease: "out" })),
      pose(CAPUCHE.up + 420, stand({ R: pull, L: pull, hdy: 0.15, sq: 0.14, face: "f-zen" })),
      pose(CAPUCHE.dark, { R: low, L: low, LR: wide, LL: wide, hdy: 0.17, sq: 0.1, face: "f-zen", ease: "io" }),
      pose(CAPUCHE.lit, { R: low, L: low, LR: wide, LL: wide, hdy: -0.02, face: "f-tueur", ease: "snap" }),
      pose(CAPUCHE.end - 1000, { R: low, L: low, LR: wide, LL: wide, hdy: 0.01, lean: 0.05, face: "f-tueur" }),
      pose(CAPUCHE.end - 380, { R: low, L: low, LR: wide, LL: wide, hdy: 0, face: "f-tueur" }),
      pose(CAPUCHE.end),
    ],
  };
}
