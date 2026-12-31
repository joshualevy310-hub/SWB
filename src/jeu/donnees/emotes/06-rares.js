/* Emotes hémorragiques, trou noir et Halloween */

const harvestSprites = {};
let rageSprites = null;
let nefariousLayer = null;
const PANYTA_ARRIVAL = 2550;
const PANYTA_LENGTH = 3400;

{
  const arm2 = arm(0.3, 0.02, 0.18, 0.66);
  const leg2 = leg(0.62, 0.55, 0.8, 1);
  EMOTES["en-obs-ineffrayable"] = {
    loop: 0,
    len: PANYTA_LENGTH,
    f: [
      pose(1, { dy: -14, fx: "pyTp", ease: "lin" }),
      pose(PANYTA_ARRIVAL - 20, { dy: -14, fx: "pyTp", ease: "snap" }),
      pose(PANYTA_ARRIVAL, {
        dy: 0.3,
        sq: 0.6,
        R: arm2,
        L: arm2,
        LR: leg2,
        LL: leg2,
        face: "f-glacial",
        fx: "pyTp",
        ease: "out",
      }),
      pose(2900, { R: arm2, L: arm2, face: "f-glacial", fx: "pyTp", say: "Même pas peur.", ease: "io" }),
      pose(3250, { face: "f-glacial", fx: "pyTp", say: "Même pas peur." }),
      pose(PANYTA_LENGTH, { face: "f-glacial" }),
    ],
  };
}

const BLACK_HOLE = {
  open: 400,
  suck: 900,
  gone: 2200,
  peel0: 2300,
  peel1: 4400,
  float: 4300,
  rocket: 5600,
  len: 11000,
};

{
  const arm2 = arm(0.6, -1.05, 0.68, -0.4);
  const arm3 = arm(-0.35, -0.95, -0.2, -0.45);
  const list = [
    pose(0, { fx: "hemoHr", pv: 1.8 }),
    pose(350, { R: arm2, L: ARM_FOLDED, face: "f-glacial", hR: "index", fx: "hemoHr", pv: 1.8, ease: "out" }),
    pose(2200, { R: arm2, L: ARM_FOLDED, face: "f-glacial", hR: "index", fx: "hemoHr", pv: 1.8 }),
    pose(2700, {
      R: arm3,
      L: arm(0.35, -0.95, 0.2, -0.45),
      face: "f-surpris",
      hR: "ouverte",
      hL: "ouverte",
      say: "Euh…",
      fx: "hemoHr",
      pv: 1.8,
      ease: "io",
    }),
    pose(BLACK_HOLE.float, {
      R: arm3,
      L: arm(0.35, -0.95, 0.2, -0.45),
      face: "f-surpris",
      hR: "ouverte",
      hL: "ouverte",
      fx: "hemoHr",
      pv: 1.8,
    }),
  ];
  /* en apesanteur : tout ondule lentement et sans à-coup, chaque jambe reste de son côté.
     Le tour complet dure exactement le temps de la boucle : la reprise ne se voit pas. */
  const start = BLACK_HOLE.float + 600;
  const span = BLACK_HOLE.len - start;
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const turn = (i / steps) * Math.PI * 2;
    const wave = (count, late) => Math.sin(turn * count + late);
    const reach = (late) =>
      arm(1.02 + 0.12 * wave(3, late), -0.42 + 0.5 * wave(3, late + 0.9), 0.78, -0.02 + 0.3 * wave(3, late + 1.7));
    const kick = (late) =>
      leg(
        0.33 + 0.08 * wave(2, late),
        0.47 - 0.05 * wave(2, late),
        0.46 + 0.14 * wave(2, late - 0.8),
        0.93 + 0.05 * wave(2, late - 0.8),
      );
    list.push(
      pose(start + (span * i) / steps, {
        R: reach(0),
        L: reach(2.3),
        LR: kick(0),
        LL: kick(2.6),
        dy: -2.2 - 0.35 * wave(1, 0),
        bx: 0.5 * wave(2, 0.4),
        rot: 0.35 + turn + 0.3 * wave(1, 0),
        pv: 1.8,
        face: i % 13 > 8 ? "f-pleure" : "f-surpris",
        say: i >= 6 && i < 12 ? "Heuuu… quelqu’un ?" : i >= 23 && i < 30 ? "Je contrôle plus rien !" : undefined,
        hR: "ouverte",
        hL: "ouverte",
        fx: "hemoHr",
        ease: "lin",
      }),
    );
  }
  /* `inf` : il flotte jusqu'à ce qu'on passe, au lieu de se remettre debout dans le vide */
  EMOTES["e-hemo-trou"] = { loop: start, inf: true, len: BLACK_HOLE.len, f: list };
}

const spaceBackdrop = { k: "", cv: null };
const VORTEX_OPEN = 500;
const VORTEX_PULL_START = 1300;
const VORTEX_PULL_END = 3000;
const VORTEX_CLOSE = 3600;
const VORTEX_LENGTH = 5200;

{
  const arm2 = arm(0.6, -1.05, 0.68, -0.4);
  const arm3 = arm(-0.05, 0.62, 0.42, 0.3);
  const arm4 = arm(0.08, 0.55, 0.45, 0.25);
  EMOTES["e-obs-tourbillon"] = {
    loop: 0,
    len: VORTEX_LENGTH,
    f: [
      pose(0, { fx: "obsVx" }),
      pose(350, { R: arm2, L: ARM_FOLDED, face: "f-glacial", hR: "ouverte", fx: "obsVx", ease: "out" }),
      pose(1300, { R: arm2, L: ARM_FOLDED, face: "f-glacial", hR: "ouverte", fx: "obsVx", lean: -0.05 }),
      pose(2200, {
        R: arm(0.72, -0.95, 0.7, -0.35),
        L: ARM_FOLDED,
        face: "f-glacial",
        hR: "ouverte",
        fx: "obsVx",
        lean: -0.08,
      }),
      pose(3000, { R: arm2, L: ARM_FOLDED, face: "f-glacial", hR: "ouverte", fx: "obsVx" }),
      pose(3700, { R: arm3, L: arm4, face: "f-glacial", hR: "ouverte", hL: "ouverte", fx: "obsVx", ease: "io" }),
      pose(3900, { R: arm4, L: arm3, face: "f-glacial", hR: "ouverte", hL: "ouverte", fx: "obsVx" }),
      pose(4100, { R: arm3, L: arm4, face: "f-glacial", hR: "ouverte", hL: "ouverte", say: "Suivant.", fx: "obsVx" }),
      pose(4700, { R: ARM_FOLDED, L: ARM_FOLDED, face: "f-glacial", say: "Suivant.", fx: "obsVx" }),
      pose(VORTEX_LENGTH, { R: ARM_FOLDED, L: ARM_FOLDED, face: "f-glacial" }),
    ],
  };
}

{
  const arm2 = arm(0.35, -1.45, 0.5, -0.7);
  const arm3 = arm(0.6, -1.3, 0.55, -0.6);
  const arm4 = arm(-0.12, -0.95, 0.55, -0.42);
  const arm5 = arm(1.25, -0.35, 0.68, -0.15);
  const n = arm(1.15, 0.35, 0.65, 0.15);
  const a = arm(0.9, -1.05, 0.6, -0.5);
  const l = arm(0.9, 0.95, 0.6, 0.45);
  const r = arm(-0.05, -0.42, 0.5, -0.15);
  const d = arm(0.55, -0.3, 0.7, 0.25);
  const f = ARM_FOLDED;
  const leg2 = leg(0.6, 0.22, 0.38, 0.55);
  const leg3 = leg(0.85, 0.55, 1.2, 1);
  const leg4 = leg(0.65, 0.55, 0.8, 1);
  const leg5 = leg(0.4, 0.45, 0.62, 0.92);
  EMOTES["e-s4-esquive"] = {
    loop: 0,
    len: 4300,
    f: [
      pose(0),
      pose(220, {
        R: arm2,
        L: arm3,
        dy: -0.18,
        LR: leg5,
        LL: leg5,
        face: "f-sur",
        hR: "ouverte",
        hL: "ouverte",
        say: "Aaah !",
        ease: "out",
      }),
      pose(420, { R: arm3, L: arm2, dy: -0.05, face: "f-sur", hR: "ouverte", hL: "ouverte", say: "Aaah !" }),
      pose(650, { R: arm4, L: arm4, sq: 0.85, dy: 0.15, lean: 0.25, LR: leg4, LL: leg4, face: "f-sur", ease: "in" }),
      pose(950, { R: arm4, L: arm4, sq: 0.8, dy: 0.12, lean: 0.22, bx: 0.05, LR: leg4, LL: leg4, face: "f-sur" }),
      pose(1150, {
        R: a,
        L: l,
        LR: leg2,
        LL: LEG_REST,
        dy: -0.1,
        face: "f-langue",
        hR: "ouverte",
        hL: "ouverte",
        ease: "out",
      }),
      pose(1330, { R: l, L: a, LR: leg2, LL: LEG_REST, dy: -0.1, face: "f-langue", hR: "ouverte", hL: "ouverte" }),
      pose(1510, { R: a, L: l, LR: LEG_REST, LL: leg2, dy: -0.1, face: "f-langue", hR: "ouverte", hL: "ouverte" }),
      pose(1700, {
        R: arm5,
        L: arm5,
        bx: -0.7,
        LR: leg3,
        LL: leg3,
        sq: 0.35,
        dy: 0.1,
        face: "f-sur",
        hR: "ouverte",
        hL: "ouverte",
        ease: "out",
      }),
      pose(2000, {
        R: n,
        L: arm2,
        bx: -0.45,
        lean: 0.38,
        rot: 0.22,
        LR: leg5,
        LL: leg2,
        face: "f-sur",
        hR: "ouverte",
        hL: "ouverte",
        say: "Oups…",
      }),
      pose(2250, {
        R: arm5,
        L: n,
        bx: -0.2,
        lean: -0.15,
        rot: -0.12,
        face: "f-sur",
        hR: "ouverte",
        hL: "ouverte",
        say: "Oups…",
      }),
      pose(2450, { R: arm4, L: arm4, sq: 0.7, dy: 0.1, LR: leg4, LL: leg4, face: "f-sur" }),
      pose(2800, { R: r, L: arm4, sq: 0.55, dy: 0.06, LR: leg4, LL: leg4, face: "f-langue", hR: "ouverte" }),
      pose(3150, { R: d, L: f, lean: -0.06, face: "f-heureux", hR: "pouce", say: "Même pas touché !", ease: "out" }),
      pose(3900, { R: d, L: f, lean: -0.06, face: "f-heureux", hR: "pouce", say: "Même pas touché !" }),
      pose(4300, {}),
    ],
  };
  EMOTE_SOUNDS["e-s4-esquive"] = [[2000, "imp_light", 0.35]];
}

{
  const arm2 = arm(0.75, -1, 0.95, -0.2, 0.6);
  const arm3 = arm(0.7, 0.6, 0.85, 0.05, -0.6);
  const arm4 = arm(1, -0.3, 0.7, 0.2, 0.3);
  const leg2 = leg(0.12, 0.5, 0.5, 1);
  const leg3 = leg(0.7, 0.5, 0.5, 1);
  const leg4 = leg(0.3, 0.2, 0.4, 0.55);
  const l = LEG_REST;
  const list = [pose(0)];
  let d = 150;
  for (let i = 0; i < 8; i++) {
    const u = i % 2;
    list.push(
      pose(d, {
        R: u ? arm2 : arm3,
        L: u ? arm3 : arm2,
        LR: u ? leg2 : leg3,
        LL: u ? leg3 : leg2,
        hs: u ? 0.16 : -0.16,
        ht: u ? 0.22 : -0.22,
        hdy: 0.04,
        face: "f-surpris",
        fx: "rattle",
        ease: "snap",
      }),
      pose(d + 200, {
        R: u ? arm2 : arm3,
        L: u ? arm3 : arm2,
        LR: u ? leg2 : leg3,
        LL: u ? leg3 : leg2,
        hs: u ? 0.16 : -0.16,
        ht: u ? 0.22 : -0.22,
        hdy: 0.04,
        face: "f-surpris",
        fx: "rattle",
      }),
    );
    d += 300;
  }
  for (let i = 0; i < 6; i++) {
    const u = i % 2;
    list.push(
      pose(d, {
        R: arm4,
        L: arm4,
        LR: u ? leg4 : l,
        LL: u ? l : leg4,
        dy: -0.08,
        bx: u ? 0.25 : -0.25,
        ht: u ? 0.3 : -0.3,
        face: "f-langue",
        fx: "rattle",
        ease: "snap",
      }),
      pose(d + 180, { R: arm4, L: arm4, sq: 0.15, bx: u ? 0.25 : -0.25, face: "f-langue", fx: "rattle" }),
    );
    d += 300;
  }
  list.push(
    pose(d, { R: arm2, L: arm2, LR: leg2, LL: leg2, sq: 0.3, ht: 0.4, face: "f-surpris", fx: "rattle", ease: "snap" }),
    pose(d + 700, { R: arm2, L: arm2, LR: leg2, LL: leg2, sq: 0.3, ht: 0.4, face: "f-surpris", fx: "rattle" }),
    pose(d + 1000, {}),
  );
  EMOTES["e-h-skeleton"] = { loop: 0, len: d + 1000, f: list };
}

{
  const arm2 = arm(0.85, -0.12, 0.55, -0.02);
  const arm3 = arm(0.92, 0.02, 0.6, 0.05);
  const leg2 = leg(0.35, 0.5, 0.15, 1);
  const leg3 = leg(0.55, 0.45, 0.75, 0.95);
  const list = [pose(0, { fx: "zmist" })];
  let a = 300;
  let l = 0.5;
  for (let i = 0; i < 8; i++) {
    const d = i % 2;
    l -= 0.14;
    list.push(
      pose(a, {
        R: d ? arm2 : arm3,
        L: d ? arm3 : arm2,
        LR: d ? leg3 : leg2,
        LL: d ? leg2 : leg3,
        bx: l,
        ht: 0.35 + (d ? 0.08 : -0.05),
        hdy: 0.08,
        lean: 0.08,
        hs: d ? 0.08 : -0.04,
        face: "f-glacial",
        fx: "zmist",
        say: i > 2 && i < 7 ? "Grrraaah…" : undefined,
        ease: "io",
      }),
    );
    a += 560;
  }
  list.push(
    pose(a + 200, { R: arm2, L: arm2, ht: -0.4, hdy: 0.05, face: "f-glacial", fx: "zmist", ease: "snap" }),
    pose(a + 650, { R: arm2, L: arm2, ht: 0.45, hdy: 0.1, face: "f-glacial", fx: "zmist", ease: "snap" }),
    pose(a + 1100, { fx: "zmist" }),
  );
  EMOTES["e-h-zombie"] = { loop: 0, len: a + 1100, f: list };
}

{
  const arm2 = arm(0.55, 0.62, 0.62, 0.22);
  const arm3 = arm(1.05, -0.2, 0.62, 0);
  const arm4 = arm(0.6, 0.5, 0.65, 0.18);
  const arm5 = arm(1.2, -0.55, 0.65, -0.25, -0.3);
  const n = arm(0.95, -0.95, 0.6, -0.4, 0.3);
  EMOTES["e-h-bonbons"] = {
    loop: 0,
    len: 4400,
    f: [
      pose(0),
      pose(300, { L: arm2, R: arm3, pL: "bucket", face: "f-heureux", hR: "ouverte" }),
      pose(600, { L: arm4, R: arm3, pL: "bucket", face: "f-heureux", hR: "ouverte", say: "Des bonbons…", fx: "candy" }),
      pose(800, { L: arm2, R: arm3, pL: "bucket", face: "f-heureux", hR: "ouverte", say: "Des bonbons…", fx: "candy" }),
      pose(1000, {
        L: arm4,
        R: arm3,
        pL: "bucket",
        face: "f-heureux",
        hR: "ouverte",
        say: "Des bonbons…",
        fx: "candy",
      }),
      pose(1500, {
        L: arm2,
        R: arm3,
        pL: "bucket",
        face: "f-heureux",
        hR: "ouverte",
        say: "Des bonbons…",
        fx: "candy",
      }),
      pose(1900, {
        L: arm2,
        R: n,
        pL: "bucket",
        face: "f-sur",
        hR: "ouverte",
        say: "… ou un sort !",
        lean: -0.08,
        fx: "spell",
      }),
      pose(2300, {
        L: arm2,
        R: arm5,
        pL: "bucket",
        face: "f-sur",
        hR: "ouverte",
        say: "… ou un sort !",
        lean: 0.12,
        fx: "spell",
        ease: "out",
      }),
      pose(3600, {
        L: arm2,
        R: arm5,
        pL: "bucket",
        face: "f-clin",
        hR: "ouverte",
        say: "… ou un sort !",
        lean: 0.1,
        fx: "spell",
      }),
      pose(4400, { L: arm2, pL: "bucket", face: "f-clin" }),
    ],
  };
}
