/* Emotes et entrées de la saison 4 */

const PREMIUM_SHOES = {
  "sh-beta": { kind: "worn", col: "#1f2127" },
  "sh-pulse483": { kind: "ring", col: "#143a48", acc: "#55ffcd", pulse: true },
  "sh-club482": { kind: "ring", col: "#f7f0dd", acc: "#da342c" },
  "sh-night482": { kind: "ring", col: "#31415d", acc: "#f2be54" },
  "sh-obs-panyta": { kind: "high", col: "#6a2fc0", acc: "#2a0b55", scar: true },
  "sh-s4-rangers": { kind: "boot", col: "#1d1f1a", laces: true },
  "sh-s4-montantes": { kind: "high", col: "#f4f4f0", acc: "#15171d" },
  "sh-s4-bebe": { kind: "baby", col: "#d6322a" },
  "sh-s4-bottes": { kind: "boot", col: "#3a2a1e" },
  "sh-s4-une": { kind: "one", col: "#d6322a", acc: "#ffffff" },
};

const STROLLER_ENTER_END = 1700;
const STROLLER_PUSH_START = 2550;
const STROLLER_PUSH_END = 2900;
const STROLLER_GONE = 4050;
const STROLLER_LENGTH = 4500;

{
  const leg2 = leg(0.42, 0.22, 0.25, 0.5);
  const arm2 = arm(0.55, 0.45, 0.55, 0.05);
  const arm3 = arm(0.75, -1.25, 0.7, -0.5);
  const arm4 = arm(1, -1, 0.75, -0.45);
  const arm5 = arm(0.85, -1.25, 0.6, -0.5);
  const a = arm(0.85, 0.85, 0.6, 0.35);
  const leg3 = leg(0.78, 0.6, 0.86, 1);
  const leg4 = leg(0.42, 0.22, 0.25, 0.5);
  const d = (b) =>
    Object.assign(
      {
        R: arm2,
        L: arm2,
        LR: leg2,
        LL: leg2,
        dy: 0.42,
        fx: "stroller",
        face: "f-heureux",
        hR: "ouverte",
        hL: "ouverte",
      },
      b,
    );
  EMOTES["en-s4-poussette"] = {
    loop: 0,
    len: STROLLER_LENGTH,
    f: [
      pose(0, d({ bx: 6, ease: "out" })),
      pose(STROLLER_ENTER_END, d({ bx: 0 })),
      pose(1850, d({ R: arm3, say: "Areuh !" })),
      pose(2000, d({ R: arm4, say: "Areuh !" })),
      pose(2150, d({ R: arm3, say: "Areuh !" })),
      pose(2300, d({ R: arm4, say: "Areuh !" })),
      pose(2450, d({ dy: 0.62, sq: 0.3, R: a, L: a, face: "f-sur" })),
      pose(STROLLER_PUSH_START, d({ dy: 0.6, sq: 0.35, R: a, L: a, face: "f-sur", ease: "out" })),
      pose(2730, {
        dy: -0.95,
        R: arm5,
        L: arm5,
        LR: leg4,
        LL: leg4,
        fx: "stroller",
        face: "f-heureux",
        hR: "ouverte",
        hL: "ouverte",
        ease: "in",
      }),
      pose(STROLLER_PUSH_END, {
        dy: 0.25,
        sq: 0.45,
        R: a,
        L: a,
        LR: leg3,
        LL: leg3,
        fx: "stroller",
        face: "f-heureux",
      }),
      pose(3250, { R: arm3, fx: "stroller", face: "f-heureux", hR: "ouverte", say: "Bye maman !" }),
      pose(3450, { R: arm4, fx: "stroller", face: "f-heureux", hR: "ouverte", say: "Bye maman !" }),
      pose(3650, { R: arm3, fx: "stroller", face: "f-heureux", hR: "ouverte" }),
      pose(4100, { fx: "stroller", face: "f-tueur" }),
      pose(STROLLER_LENGTH, { face: "f-tueur" }),
    ],
  };
  const f = arm(0.2, 0.6, 0.5, 0.22);
  const leg5 = leg(0.5, 0.48, 0.75, 1);
  const p = leg(0.25, 0.52, 0.3, 1);
  const c = arm(0.7, -1.2, 0.7, -0.45);
  const h = arm(0.95, -0.95, 0.75, -0.4);
  const list = [];
  for (let b = 0; b <= STROLLER_ENTER_END; b += 283) {
    const y = (b / 283) % 2 === 0;
    list.push(
      pose(b, { R: f, L: f, LR: y ? leg5 : p, LL: y ? p : leg5, dy: y ? 0 : -0.04, face: "f-heureux", ease: "io" }),
    );
  }
  list.push(
    pose(1900, { R: c, L: f, face: "f-heureux", say: "Sois sage, mon bébé !", hR: "ouverte" }),
    pose(2100, { R: h, L: f, face: "f-heureux", say: "Sois sage, mon bébé !", hR: "ouverte" }),
    pose(2300, { R: c, L: f, face: "f-heureux", say: "Sois sage, mon bébé !", hR: "ouverte" }),
    pose(STROLLER_PUSH_START, { R: f, L: f, face: "f-sur" }),
    pose(STROLLER_PUSH_END, { R: f, L: f, lean: -0.12, face: "f-heureux" }),
  );
  for (let b = STROLLER_PUSH_END + 283, y = 0; b <= STROLLER_GONE; b += 283, y++) {
    const v = y % 2 === 0;
    list.push(
      pose(b, { R: y % 2 ? c : h, L: f, LR: v ? leg5 : p, LL: v ? p : leg5, face: "f-heureux", hR: "ouverte" }),
    );
  }
  list.push(pose(STROLLER_LENGTH, { R: f, L: f }));
  EMOTES["x-maman"] = { loop: 0, len: STROLLER_LENGTH, f: list };
}

let strollerDadLook = null;
let strollerDadRig = null;

{
  const arm2 = arm(0.16, 1.32, 0.24, 0.66);
  const arm3 = arm(-0.05, -0.62, 0.72, -0.42);
  const leg2 = leg(0.22, 0.5, 0.18, 1);
  const leg3 = leg(0.35, 0.3, 0.3, 0.62);
  const leg4 = leg(0.4, 0.35, 0.35, 0.7);
  const leg5 = leg(0.2, 0.52, 0.22, 1);
  const l = (d) => Object.assign({ R: arm2, L: arm2, LR: leg2, LL: leg2, face: "f-sur", hR: "plate", hL: "plate" }, d);
  EMOTES["e-s4-garde"] = {
    loop: 900,
    len: 3400,
    f: [
      pose(0),
      pose(250, l({ LR: leg3, dy: -0.03, ease: "out" })),
      pose(420, l({ say: "Garde à vous !" })),
      pose(900, l({ say: "Garde à vous !" })),
      pose(1150, l({ R: arm3, face: "f-tueur", say: "Garde à vous !", ease: "out" })),
      pose(1900, l({ R: arm3, face: "f-tueur" })),
      pose(2150, l({ face: "f-tueur" })),
      pose(2600, l({ face: "f-tueur" })),
      pose(3400, l({ face: "f-tueur" })),
    ],
  };
  const list = [
    pose(0),
    pose(250, l({ LR: leg3, ease: "out" })),
    pose(450, l({ say: "Sergent !" })),
    pose(700, l({ R: arm3, face: "f-tueur", say: "Sergent !", ease: "out" })),
    pose(1500, l({ R: arm3, face: "f-tueur" })),
    pose(1700, l({ face: "f-tueur", say: "Rétractation !" })),
    pose(2050, l({ face: "f-tueur", say: "Rétractation !", sx: 0.05, ease: "in" })),
    pose(2300, l({ face: "f-tueur", say: "Rétractation !", sx: -1, ease: "out" })),
  ];
  for (let d = 0, f = 2550; f <= 5200; f += 220, d++)
    list.push(
      pose(
        f,
        l({
          sx: -1,
          bx: ((f - 2550) / 2650) * 7.5,
          LR: d % 2 ? leg4 : leg5,
          LL: d % 2 ? leg5 : leg4,
          R: d % 2 ? arm(0.25, 1.1, 0.3, 0.55) : arm(0.1, 1.3, 0.2, 0.65),
          L: d % 2 ? arm(0.1, 1.3, 0.2, 0.65) : arm(0.25, 1.1, 0.3, 0.55),
          face: "f-tueur",
          ease: "lin",
        }),
      ),
    );
  list.push(pose(5600, l({ sx: -1, bx: 9, face: "f-tueur" })));
  EMOTES["e-s4-sergent"] = { loop: 0, len: 5600, f: list };
}

{
  const arm2 = arm(-0.25, 0.42, 0.45, 0.3);
  const arm3 = arm(0.55, 1, 0.5, 0.45);
  const leg2 = leg(1, 0.75, 1.75, 0.98);
  const leg3 = leg(0.55, 0.62, 0.45, 1);
  const leg4 = leg(0.62, 0.55, 0.8, 1);
  const list = [
    pose(0),
    pose(250, { R: arm3, L: arm3, sq: 0.7, dy: 0.25, LR: leg4, LL: leg4, face: "f-tueur", ease: "in" }),
  ];
  for (let i = 0; i < 6; i++) {
    const r = 420 + i * 170;
    list.push(
      pose(r, {
        R: arm3,
        L: arm(0.9, 0.2, 0.6, 0.1),
        sq: 0.85,
        dy: 0.42,
        LR: i % 2 ? leg3 : leg2,
        LL: i % 2 ? leg2 : leg3,
        sx: i % 2 ? -1 : 1,
        lean: 0.15,
        face: "f-tueur",
        fx: "sweep",
        ease: "lin",
      }),
    );
  }
  list.push(
    pose(1550, { R: arm3, L: arm3, sq: 0.6, dy: 0.2, LR: leg4, LL: leg4, face: "f-tueur", ease: "out" }),
    pose(1900, { R: arm2, L: arm2, face: "f-tueur", say: "Au sol.", hR: "plate", hL: "plate", ease: "out" }),
    pose(3200, { R: arm2, L: arm2, face: "f-tueur", say: "Au sol.", hR: "plate", hL: "plate" }),
    pose(3600, { R: arm2, L: arm2, face: "f-tueur", hR: "plate", hL: "plate" }),
  );
  EMOTES["e-s4-balayage"] = { loop: 0, len: 3600, f: list };
}

const STROLLER_WALK_END = 1300;
const SHOW_WALK_END = 2900;
const SHOW_BACKDROP_END = 3400;
const SHOW_LENGTH = 8200;

{
  const leg2 = leg(0.45, 0.4, 0.4, 0.85);
  const leg3 = leg(0.25, 0.52, 0.3, 1);
  const arm2 = arm(0.25, 0.25, 0.55, 0.05);
  const leg4 = leg(0.6, 0.12, 0.62, 1);
  const arm3 = arm(-0.1, 0.42, 0.45, 0.25);
  const arm4 = arm(-0.18, -0.4, 0.55, -0.1);
  const arm5 = arm(-0.12, 0.3, 0.5, 0.18);
  const list = [pose(0), pose(250, { sx: -1, ease: "in" })];
  for (let d = 0, f = 420; f <= STROLLER_WALK_END; f += 220, d++)
    list.push(
      pose(f, {
        sx: -1,
        bx: ((f - 420) / (STROLLER_WALK_END - 420)) * 6,
        LR: d % 2 ? leg2 : leg3,
        LL: d % 2 ? leg3 : leg2,
        R: arm(0.25, 1.15, 0.3, 0.55),
        L: arm(0.15, 1.25, 0.25, 0.6),
        face: "f-zen",
        fx: "show",
        ease: "lin",
      }),
    );
  list.push(pose(1800, { bx: 6.5, fx: "show", face: "f-zen" }));
  for (let d = 0, f = 1900; f <= SHOW_WALK_END; f += 220, d++)
    list.push(
      pose(f, {
        bx: 6.5 - ((f - 1900) / (SHOW_WALK_END - 1900)) * 6.5,
        LR: d % 2 ? leg2 : leg3,
        LL: d % 2 ? leg3 : leg2,
        R: arm2,
        L: arm2,
        face: "f-zen",
        fx: "show",
        ease: "lin",
      }),
    );
  list.push(
    pose(3150, { R: arm2, L: arm2, sq: 0.35, dy: 0.1, fx: "show", face: "f-zen", ease: "io" }),
    pose(SHOW_BACKDROP_END, { sq: 0.2, fx: "show", face: "f-zen" }),
    pose(3700, { dy: 0.62, LR: leg4, LL: leg4, R: arm3, L: arm3, fx: "show", face: "f-zen", ease: "out" }),
  );
  for (let d = 0, f = 4000; f <= 7600; f += 450, d++)
    list.push(
      pose(f, {
        dy: 0.62,
        LR: leg4,
        LL: leg4,
        R: d % 2 ? arm4 : arm5,
        L: arm3,
        fx: "show",
        face: d % 2 ? "f-heureux" : "f-zen",
        say: d >= 2 && d < 6 ? "Le spectacle…" : "",
        hR: "ouverte",
        ease: "io",
      }),
    );
  list.push(pose(SHOW_LENGTH, { dy: 0.62, LR: leg4, LL: leg4, R: arm3, L: arm3, fx: "show", face: "f-heureux" }));
  EMOTES["e-s4-spectacle"] = { loop: 4000, len: SHOW_LENGTH, f: list };
}
