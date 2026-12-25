/* Emotes de la saison 3 et de Noël */

const HERO_SHARDS = Array.from({ length: 26 }, (o, e) => {
  const random = SWB.combat.mulberry32(911 + e * 31);
  return {
    vx: (random() - 0.5) * 2 * (2.2 + random() * 3.6),
    vy: -(4 + random() * 7),
    s: 0.14 + random() * 0.3,
    rot: random() * 6,
    vr: (random() - 0.5) * 14,
    n: 5 + Math.floor(random() * 3),
    c: random() < 0.5 ? "#7d7466" : random() < 0.5 ? "#5f574c" : "#9a8f7e",
  };
});

{
  const arm2 = arm(0.35, -1.35, 0.55, -0.6, 0.2);
  const arm3 = arm(-0.25, 0.62, 0.55, 0.32);
  const arm4 = arm(0.3, 0.45, 0.55, 0.05);
  const arm5 = arm(-0.08, -1.32, 0.42, -0.72, 0.6);
  const n = LEG_REST;
  const leg2 = leg(0.35, 0.2, 0.12, 0.62);
  const l = [
    pose(0, { face: "f-heureux" }),
    pose(350, { R: arm2, L: arm4, hR: "ouverte", say: "3…", face: "f-heureux", ease: "out" }),
    pose(950, { R: arm2, L: arm4, hR: "ouverte", say: "3…", face: "f-heureux" }),
    pose(1100, { R: arm2, L: arm4, hR: "v", say: "2…", face: "f-heureux", dy: -0.02 }),
    pose(1750, { R: arm2, L: arm4, hR: "v", say: "2…", face: "f-heureux" }),
    pose(1900, { R: arm2, L: arm4, hR: "index", say: "1…", face: "f-clin", dy: -0.02 }),
    pose(2550, { R: arm2, L: arm4, hR: "index", say: "1…", face: "f-clin" }),
    pose(2700, {
      R: arm2,
      L: arm2,
      sq: 0.25,
      dy: 0.08,
      face: "f-heureux",
      say: "BONNE ANNÉE !",
      fx: "confet",
      hR: "ouverte",
      hL: "ouverte",
      ease: "snap",
    }),
    pose(3000, {
      R: arm2,
      L: arm2,
      LR: leg2,
      LL: leg2,
      dy: -0.45,
      face: "f-heureux",
      say: "BONNE ANNÉE !",
      fx: "confet",
      hR: "ouverte",
      hL: "ouverte",
      ease: "out",
    }),
    pose(3350, {
      R: arm2,
      L: arm2,
      dy: 0,
      sq: 0.15,
      face: "f-heureux",
      say: "BONNE ANNÉE !",
      fx: "confet",
      hR: "ouverte",
      hL: "ouverte",
    }),
    pose(4400, {
      R: arm2,
      L: arm2,
      face: "f-heureux",
      say: "BONNE ANNÉE !",
      fx: "confet",
      hR: "ouverte",
      hL: "ouverte",
    }),
    pose(4800, { face: "f-heureux", fx: "confet" }),
  ];
  EMOTES["e-s3-decompte"] = { loop: 0, len: 4800, f: l };
  const list = [
    pose(0, { face: "f-heureux" }),
    pose(300, { R: arm5, L: arm5, hR: "v", hL: "v", face: "f-heureux", fx: "eggs", ease: "out" }),
  ];
  let d = 450;
  for (let i = 0; i < 6; i++) {
    const u = i % 2 ? -1 : 1;
    list.push(
      pose(d, {
        R: arm5,
        L: arm5,
        hR: "v",
        hL: "v",
        sq: 0.22,
        dy: 0.06,
        face: "f-heureux",
        fx: "eggs",
        say: i > 2 ? "Joyeuses Pâques !" : "",
        bx: u * 0.08,
      }),
      pose(d + 180, {
        R: arm5,
        L: arm5,
        hR: "v",
        hL: "v",
        LR: leg2,
        LL: leg2,
        dy: -0.32,
        sq: -0.05,
        face: "f-heureux",
        fx: "eggs",
        say: i > 2 ? "Joyeuses Pâques !" : "",
        bx: u * 0.18,
        ease: "out",
      }),
    );
    d += 380;
  }
  list.push(
    pose(d, {
      R: arm5,
      L: arm5,
      hR: "v",
      hL: "v",
      sq: 0.18,
      dy: 0.04,
      face: "f-clin",
      fx: "eggs",
      say: "Joyeuses Pâques !",
    }),
    pose(d + 600, { face: "f-heureux", fx: "eggs" }),
  );
  EMOTES["e-s3-lapin"] = { loop: 0, len: d + 600, f: list };
}

{
  const arm2 = arm(-0.25, 0.62, 0.55, 0.32);
  const arm3 = arm(0.6, -1.25, 0.75, -0.35, 0.5);
  const arm4 = arm(0.85, -1.1, 0.8, -0.3, -0.5);
  const s = LEG_REST;
  const n = (r, say, f) =>
    pose(r, {
      R: arm2,
      L: arm2,
      lean: -0.1,
      dy: f ? -0.07 : 0,
      sq: f ? 0.05 : 0.14,
      hs: f ? 0.06 : -0.06,
      face: "f-heureux",
      say: say,
      fx: "xsnow",
      hR: "ouverte",
      hL: "ouverte",
    });
  const list = [
    pose(0, { fx: "xsnow" }),
    pose(300, {
      R: arm2,
      L: arm2,
      lean: -0.04,
      face: "f-heureux",
      fx: "xsnow",
      hR: "ouverte",
      hL: "ouverte",
      ease: "out",
    }),
  ];
  let l = 420;
  for (const [r, d] of [
    ["HO !", 4],
    ["HO HO !", 5],
    ["HO HO HO !", 7],
  ])
    for (let i = 0; i < d; i++) {
      list.push(n(l, r, i % 2 === 0));
      l += 140;
    }
  list.push(
    pose(l + 150, {
      R: arm3,
      L: arm2,
      lean: 0.04,
      face: "f-clin",
      say: "Joyeux Noël !",
      fx: "xsnow",
      hR: "ouverte",
      hL: "ouverte",
      ease: "out",
    }),
    pose(l + 450, {
      R: arm4,
      L: arm2,
      face: "f-clin",
      say: "Joyeux Noël !",
      fx: "xsnow",
      hR: "ouverte",
      hL: "ouverte",
    }),
    pose(l + 750, {
      R: arm3,
      L: arm2,
      face: "f-clin",
      say: "Joyeux Noël !",
      fx: "xsnow",
      hR: "ouverte",
      hL: "ouverte",
    }),
    pose(l + 1050, {
      R: arm4,
      L: arm2,
      face: "f-heureux",
      say: "Joyeux Noël !",
      fx: "xsnow",
      hR: "ouverte",
      hL: "ouverte",
    }),
    pose(l + 1450, { fx: "xsnow", face: "f-heureux" }),
  );
  EMOTES["e-hohoho"] = { loop: 0, len: l + 1450, f: list };
}

{
  const arm2 = arm(0.5, -1.32, 0.58, -0.52, 0.4);
  const arm3 = arm(0.72, -1.16, 0.66, -0.44, -0.4);
  const arm4 = arm(1.25, -0.25, 0.65, -0.12, 0.5);
  const arm5 = arm(1.1, -0.55, 0.62, -0.25, -0.5);
  const n = arm(-0.2, 0.15, 0.45, 0.35, 0.3);
  const leg2 = leg(0.25, 0.18, 0.35, 0.6);
  const l = LEG_REST;
  const leg3 = leg(0.55, 0.5, 0.8, 1);
  const d = arm(0.85, -1.25, 0.6, -0.5);
  const f = (c, h) => pose(c, Object.assign({ pR: "bell", pL: "bell", fx: "notes", face: "f-heureux" }, h));
  const list = [pose(0)];
  let p = 200;
  for (let i = 0; i < 8; i++) {
    const h = i % 2;
    list.push(
      f(p, {
        R: h ? arm2 : arm3,
        L: h ? arm3 : arm2,
        LR: h ? leg2 : l,
        LL: h ? l : leg2,
        dy: -0.12,
        hs: h ? 0.1 : -0.1,
        ease: "out",
      }),
      f(p + 125, { R: h ? arm3 : arm2, L: h ? arm2 : arm3, sq: 0.12, dy: 0.02, ease: "in" }),
    );
    p += 250;
  }
  for (let i = 0; i < 4; i++) {
    const h = i % 2 ? 1 : -1;
    list.push(
      f(p, {
        R: h > 0 ? arm4 : n,
        L: h > 0 ? n : arm4,
        LR: leg3,
        LL: leg3,
        bx: h * 0.35,
        hs: h * 0.16,
        ht: h * 0.1,
        lean: h * 0.05,
        ease: "io",
      }),
      f(p + 250, {
        R: h > 0 ? arm5 : n,
        L: h > 0 ? n : arm5,
        LR: leg3,
        LL: leg3,
        bx: h * 0.38,
        hs: -h * 0.12,
        sq: 0.1,
      }),
    );
    p += 500;
  }
  list.push(
    f(p, { R: arm4, L: arm4, sx: 1, face: "f-heureux" }),
    f(p + 220, { R: arm4, L: arm4, sx: -1, dy: -0.06 }),
    f(p + 440, { R: arm4, L: arm4, sx: 1 }),
    f(p + 660, { R: arm4, L: arm4, sx: -1, dy: -0.06 }),
    f(p + 880, { R: arm4, L: arm4, sx: 1 }),
  );
  p += 1050;
  list.push(
    f(p, { R: n, L: n, sq: 0.45, dy: 0.06, ease: "in" }),
    f(p + 260, { R: d, L: d, dy: -0.45, LR: leg2, LL: l, say: "Jingle bells !", ease: "out" }),
    f(p + 560, { R: d, L: d, sq: 0.2, say: "Jingle bells !", ease: "in" }),
    f(p + 1300, { R: d, L: d, say: "Jingle bells !" }),
    pose(p + 1650, {}),
  );
  EMOTES["e-jingle"] = { loop: 0, len: p + 1650, f: list };
}

{
  const arm2 = arm(-0.95, 0.36, 0.12, 0.55, 0.9);
  const arm3 = arm(-0.9, 0.52, 0.15, 0.64, 0.9);
  const arm4 = arm(0.9, 0.1, 0.6, 0.2);
  const arm5 = arm(0.2, -0.5, 0.55, -0.1);
  const n = arm(0.3, 1.5, 0.4, 0.8);
  const leg2 = leg(0.12, 0.5, -0.2, 1);
  const l = LEG_REST;
  const leg3 = leg(0.5, 0.5, 0.72, 1);
  const leg4 = leg(0.95, 0.55, 1.45, 0.82);
  const leg5 = leg(0.55, 0.35, 0.2, 0.75);
  const u = leg(0.7, 0.45, 1.25, 0.6);
  const p = leg(0.45, 0.45, 0.9, 0.75);
  const c = arm(0.05, 1.35, 0.1, 0.68);
  const h = ARM_FOLDED;
  const list = [pose(0)];
  let b = 200;
  for (let i = 0; i < 6; i++) {
    const v = i % 2;
    list.push(
      pose(b, {
        R: v ? arm4 : arm5,
        L: v ? arm5 : arm4,
        LR: v ? leg2 : leg3,
        LL: v ? leg3 : leg2,
        bx: v ? 0.2 : -0.2,
        lean: v ? 0.12 : -0.12,
        hs: v ? 0.12 : -0.12,
        face: "f-sur",
        ease: "io",
      }),
    );
    b += 300;
  }
  list.push(pose(b, { R: n, L: n, sq: 0.85, dy: 0.32, lean: 0.15, face: "f-sur", fx: "dust", ease: "in" }));
  b += 300;
  for (let i = 0; i < 6; i++) {
    const v = i % 2;
    list.push(
      pose(b, {
        R: n,
        L: n,
        sq: 0.85,
        dy: 0.35,
        LR: v ? leg4 : leg5,
        LL: v ? leg5 : leg4,
        bx: v ? 0.15 : -0.15,
        lean: v ? 0.25 : -0.05,
        face: "f-sur",
        ease: "io",
      }),
    );
    b += 220;
  }
  for (let i = 0; i < 10; i++) {
    list.push(
      pose(b, {
        R: h,
        L: h,
        rot: -1.45,
        bx: 2,
        dy: -0.3,
        sx: i % 2 ? -1 : 1,
        LR: i % 2 ? u : p,
        LL: i % 2 ? p : u,
        face: "f-sur",
        fx: "speedh",
        ease: "lin",
      }),
    );
    b += 170;
  }
  list.push(
    pose(b, { R: c, L: h, rot: -0.95, bx: 1.15, dy: -0.05, LR: u, LL: leg5, face: "f-tueur", ease: "snap" }),
    pose(b + 900, { R: c, L: h, rot: -0.95, bx: 1.15, dy: -0.05, LR: u, LL: leg5, face: "f-tueur" }),
  );
  b += 1100;
  list.push(
    pose(b, { R: arm2, L: arm3, top: "R", sq: 0.2, face: "f-sur", say: "B-boy !", ease: "out" }),
    pose(b + 300, { R: arm2, L: arm3, top: "R", lean: -0.08, ht: 0.15, face: "f-sur", say: "B-boy !" }),
    pose(b + 1200, { R: arm2, L: arm3, top: "R", lean: -0.08, ht: 0.15, face: "f-sur", say: "B-boy !" }),
    pose(b + 1500, { face: "f-sur" }),
  );
  EMOTES["e-breakdance"] = { loop: 0, len: b + 1500, f: list };
}

{
  const arm2 = arm(-0.2, -0.95, 0.72, -0.55);
  const leg2 = leg(0.25, 0.5, 0.2, 1);
  const leg3 = leg(0.75, 0.05, 0.85, 0.75);
  const arm3 = arm(0.45, 0.55, 0.55, 0.2);
  const arm4 = arm(0.3, 0.9, 0.55, 0.45);
  const arm5 = arm(0.35, -1.38, 0.45, -0.7);
  const l = arm(0.2, -1.5, 0.3, -0.8);
  const r = arm(-0.15, -0.55, 0.6, -0.1);
  const d = arm(-0.05, 0.15, 0.55, 0.3);
  const f = (p) =>
    Object.assign({ R: arm2, L: arm2, LR: leg2, LL: leg2, rot: -1.45, bx: 2, dy: -0.71, face: "f-zen", fx: "lit" }, p);
  const u = (p) => Object.assign({ fx: "lit" }, p);
  EMOTES["en-lit"] = {
    loop: 0,
    len: 5600,
    f: [
      pose(0, f({})),
      pose(700, f({ dy: -0.75 })),
      pose(1400, f({})),
      pose(1600, f({ dy: -0.9, face: "f-surpris", ease: "out" })),
      pose(1800, f({ face: "f-surpris" })),
      pose(
        2350,
        u({
          R: arm4,
          L: arm4,
          LR: leg3,
          LL: leg3,
          bx: 1.15,
          dy: 0.1,
          sq: 0.55,
          lean: 0.1,
          face: "f-neutre",
          ease: "io",
        }),
      ),
      pose(
        2750,
        u({ R: arm3, L: arm3, LR: leg3, LL: leg3, bx: 1.15, dy: 0.1, sq: 0.55, lean: 0.18, hdy: 0.08, face: "f-zen" }),
      ),
      pose(3100, u({ R: arm5, L: arm5, bx: 0.55, dy: -0.04, lean: -0.08, face: "f-surpris", ease: "out" })),
      pose(3500, u({ R: l, L: l, bx: 0.5, dy: -0.08, lean: -0.12, ht: -0.25, face: "f-surpris", say: "Ouaaah…" })),
      pose(3900, u({ R: r, L: r, bx: 0.4, hdy: 0.05, face: "f-zen" })),
      pose(4050, u({ R: r, L: r, bx: 0.4, hdy: 0.05, ht: 0.06, face: "f-zen" })),
      pose(4200, u({ R: r, L: r, bx: 0.4, hdy: 0.05, ht: -0.06, face: "f-zen" })),
      pose(4450, u({ R: d, L: d, bx: 0.2, ht: 0.22, face: "f-neutre" })),
      pose(4650, u({ R: d, L: d, bx: 0.15, ht: -0.22, face: "f-neutre" })),
      pose(4950, u({ R: d, L: d, sq: 0.25, dy: 0.05, face: "f-tueur", ease: "snap" })),
      pose(5600, u({ face: "f-tueur" })),
    ],
  };
  EMOTE_SOUNDS["en-lit"] = [
    [1400, "alarm", 0.7],
    [2300, "fall", 0.25],
    [4950, "imp_light", 0.45],
  ];
}

{
  const arm2 = arm(0.3, 1.5, 0.4, 0.8);
  const arm3 = arm(-0.15, 0.35, 0.45, 0.4);
  const arm4 = arm(-0.05, 0.45, 0.5, 0.45);
  const arm5 = arm(0.55, -1.05, 0.8, -0.25);
  const n = arm(-0.15, -0.85, 0.45, -0.55);
  const a = arm(0.1, 0.1, 0.55, 0.35);
  const leg2 = leg(0.62, 0.55, 0.78, 1);
  EMOTES["e-boule-neige"] = {
    loop: 0,
    len: 2700,
    fx: "snowball",
    f: [
      pose(0),
      pose(350, {
        R: arm2,
        L: arm2,
        sq: 0.6,
        dy: 0.12,
        lean: 0.12,
        LR: leg2,
        LL: leg2,
        face: "f-sur",
        hR: "ouverte",
        hL: "ouverte",
      }),
      pose(650, { R: arm3, L: arm4, sq: 0.25, face: "f-langue", hR: "ouverte", hL: "ouverte" }),
      pose(800, { R: arm4, L: arm3, sq: 0.2, face: "f-langue", hR: "ouverte", hL: "ouverte" }),
      pose(950, { R: arm3, L: arm4, sq: 0.25, face: "f-langue", hR: "ouverte", hL: "ouverte" }),
      pose(1150, { R: arm5, L: arm(0.3, -0.2, 0.7, 0.3), lean: -0.18, sq: 0.15, face: "f-sur" }),
      pose(1300, { R: n, L: arm(0.35, 0.3, 0.7, 0.4), lean: 0.22, face: "f-sur", ease: "out" }),
      pose(1600, { R: a, L: arm(0.35, 0.3, 0.7, 0.4), lean: 0.08 }),
      pose(1900, { R: ARM_FOLDED, L: ARM_FOLDED, face: "f-langue", dy: -0.04 }),
      pose(2700, { R: ARM_FOLDED, L: ARM_FOLDED, face: "f-langue" }),
    ],
  };
}

{
  const arm2 = arm(0.85, -1.25, 0.6, -0.5);
  const arm3 = arm(0.85, 0.85, 0.6, 0.35);
  const leg2 = leg(0.78, 0.6, 0.86, 1);
  const leg3 = leg(0.42, 0.22, 0.25, 0.5);
  const arm4 = arm(0.25, 0.3, 0.45, 0.1);
  EMOTES["en-cadeau"] = {
    loop: 0,
    len: 3600,
    f: [
      pose(0, { sq: 0.95, dy: 1.8, R: arm4, L: arm4, LR: leg3, LL: leg3, fx: "giftbox", face: "f-sur" }),
      pose(1300, {
        sq: 0.95,
        dy: 1.8,
        R: arm4,
        L: arm4,
        LR: leg3,
        LL: leg3,
        fx: "giftbox",
        face: "f-sur",
        ease: "snap",
      }),
      pose(1650, {
        dy: -1.5,
        R: arm2,
        L: arm2,
        LR: leg3,
        LL: leg3,
        fx: "giftbox",
        face: "f-heureux",
        hR: "ouverte",
        hL: "ouverte",
        ease: "out",
      }),
      pose(1950, {
        dy: 0.3,
        sq: 0.4,
        R: arm3,
        L: arm3,
        LR: leg2,
        LL: leg2,
        fx: "giftbox",
        face: "f-heureux",
        ease: "in",
      }),
      pose(2300, {
        R: arm2,
        L: arm2,
        fx: "giftbox",
        face: "f-heureux",
        say: "Surprise !",
        hR: "ouverte",
        hL: "ouverte",
        ease: "out",
      }),
      pose(3000, {
        R: arm2,
        L: arm2,
        fx: "giftbox",
        face: "f-heureux",
        say: "Surprise !",
        hR: "ouverte",
        hL: "ouverte",
      }),
      pose(3600, { face: "f-tueur", fx: "giftbox" }),
    ],
  };
}
