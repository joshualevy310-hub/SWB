/* Rire obsidienne, entrée royale et emotes d'Halloween */

const LAUGH_START = 4400;
const LAUGH_LEVELS = 12;
const laughBeats = [];
const LAUGH_MIN_GAP = 300;
const ROYAL_SHATTER_START = 2000;
const ROYAL_SHATTER_END = 2550;
const ROYAL_BUILD_START = 3450;
const ROYAL_BUILD_END = 5250;
const ROYAL_INTRO_END = 5450;
const ROYAL_LENGTH = 6300;

{
  const leg2 = leg(0.62, 0.5, 0.9, 1);
  const leg3 = leg(0.12, 0.5, 0.02, 1);
  const arm2 = arm(0.4, 0.95, 0.3, 0.48);
  const arm3 = arm(0.05, 1.02, 0.18, 0.5);
  const arm4 = arm(0.28, 0.98, 0.22, 0.5, 0.1);
  const list = [];
  for (let i = 0; i < 8; i++)
    list.push(
      pose(1 + i * 230, {
        R: i % 2 ? arm2 : arm3,
        L: i % 2 ? arm3 : arm2,
        LR: i % 2 ? leg2 : leg3,
        LL: i % 2 ? leg3 : leg2,
        bx: -7 + i * 0.95,
        dy: i % 2 ? 0 : -0.06,
        face: "f-sur",
        fx: "obr",
        ease: "lin",
      }),
    );
  const arm5 = arm(-0.42, 0.52, 0.45, 0.32, 0.4);
  const r = arm(1.2, 0.35, 0.68, 0.12, 0.3);
  list.push(
    pose(1850, { R: arm4, L: arm4, bx: 0, face: "f-sur", fx: "obr", ease: "out" }),
    pose(ROYAL_SHATTER_START, { R: arm4, L: arm4, face: "f-sur", fx: "obr" }),
    pose(ROYAL_SHATTER_END, { R: arm4, L: arm4, face: "f-sur", fx: "obr" }),
    pose(ROYAL_BUILD_END, {
      R: r,
      L: r,
      dy: -0.04,
      face: "f-sur",
      hR: "ouverte",
      hL: "ouverte",
      fx: "obr",
      ease: "out",
    }),
    pose(ROYAL_BUILD_END + 450, {
      R: arm5,
      L: r,
      hdy: 0.14,
      ht: 0.06,
      face: "f-clin",
      hL: "ouverte",
      fx: "obr",
      ease: "io",
    }),
    pose(ROYAL_BUILD_END + 800, { R: arm5, L: r, hdy: 0.14, ht: 0.06, face: "f-clin", hL: "ouverte", fx: "obr" }),
    pose(ROYAL_LENGTH - 200, { face: "f-sur", fx: "obr", ease: "io" }),
    pose(ROYAL_LENGTH, { face: "f-sur" }),
  );
  EMOTES["en-obs-royal"] = { loop: 0, len: ROYAL_LENGTH, fx: "obr", f: list };
  EMOTE_SOUNDS["en-obs-royal"] = [
    [ROYAL_SHATTER_START, "imp_light", 0.25],
    [ROYAL_SHATTER_END, "aura", 0.55],
    [ROYAL_SHATTER_END + 10, "imp_light", 0.6],
    [ROYAL_SHATTER_END + 120, "launch", 0.3],
    [ROYAL_BUILD_START, "riffle", 1],
    [ROYAL_BUILD_END, "aura", 1],
    [ROYAL_BUILD_END + 20, "imp_heavy", 0.45],
  ];
}

const ROYAL_SHARDS = (() => {
  const list = [];
  const e = (t, s) =>
    list.push([
      t + (SWB.ui.shardRandom(list.length * 3.1) - 0.5) * 0.12,
      s + (SWB.ui.shardRandom(list.length * 7.7) - 0.5) * 0.1,
    ]);
  for (const side of [-1, 1])
    for (let i = 0; i < 16; i++) {
      const n = i / 15;
      e(side * lerp(0.15, 0.55, n), lerp(1.95, 3.3, n));
    }
  for (let i = 0; i < 30; i++) {
    const s = (i % 10) / 9;
    const n = Math.floor(i / 10) - 1;
    e(n * 0.22, lerp(0.6, 1.95, s));
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const n = i / 10;
      e(side * lerp(0.5, 0.78, n), lerp(0.72, 1.85, n));
    }
  for (let i = 0; i < 34; i++) {
    const s = i * 2.399;
    const n = Math.sqrt((i + 0.5) / 34) * 0.55;
    e(Math.cos(s) * n, Math.sin(s) * n);
  }
  return list
    .map((t, index) => ({
      x: t[0],
      y: t[1],
      rot: (SWB.ui.shardRandom(index + 300) - 0.5) * 1.1,
      a0: SWB.ui.shardRandom(index + 500) * Math.PI * 2,
    }))
    .sort((t, s) => s.y - t.y);
})();

const royalSilhouettes = new Map();

{
  const arm2 = arm(0.28, 0.98, 0.22, 0.5, 0.1);
  const arm3 = arm(-0.34, 0.7, 0.42, 0.42, 0.35);
  const arm4 = arm(0.12, -0.42, 0.6, 0.12, -0.9);
  const arm5 = arm(-0.3, -1.08, 0.55, -0.42, -1.25);
  const n = arm(-0.46, -1.2, 0.5, -0.5, -1.45);
  const leg2 = leg(0.18, 0.52, 0.1, 1);
  const leg3 = leg(1, 0.14, 1.95, 0.2);
  const leg4 = leg(0.55, 0.12, 0.32, 0.6);
  const leg5 = leg(0.5, 0.5, 0.82, 1);
  const f = (v) => Object.assign({ face: "f-grin", fx: "obsL" }, v);
  const list = [pose(0, f({ R: arm2, L: arm2 }))];
  list.push(
    pose(1100, f({ R: arm2, L: arm2, ht: 0.14, hdy: 0.04, ease: "io" })),
    pose(2200, f({ R: arm2, L: arm2, ht: 0.05, hdy: 0.02, dy: -0.02, ease: "io" })),
  );
  list.push(
    pose(2500, f({ R: arm2, L: arm3, hR: "L", ht: 0.05, ease: "io" })),
    pose(3300, f({ R: arm4, L: arm3, hR: "L", ht: 0.08, ease: "io" })),
    pose(4050, f({ R: arm5, L: arm3, hR: "L", ht: 0.02, ease: "io" })),
    pose(4300, f({ R: n, L: arm3, hR: "L", ht: -0.06, hdy: -0.02, ease: "out" })),
  );
  let p = LAUGH_START;
  const list2 = [];
  list.push(pose(p, f({ R: n, L: arm3, hR: "L", sq: 0.25, dy: 0.08, ht: -0.08, ease: "snap" })));
  p += 260;
  const h = (v, A, S) =>
    list.push(
      pose(
        v,
        f({
          R: n,
          L: arm3,
          hR: "L",
          LR: A > 0 ? leg3 : leg2,
          LL: A > 0 ? leg2 : leg3,
          bx: -A * 0.22,
          rot: -A * 0.1,
          dy: -0.1,
          ht: A * 0.06,
          ease: "out",
        }),
      ),
      pose(
        v + Math.round(S * 0.5),
        f({ R: n, L: arm3, hR: "L", LR: leg4, LL: leg4, bx: 0, dy: -0.22, ht: 0, ease: "io" }),
      ),
    );
  let g = 0;
  for (; !(laughGap(g) === LAUGH_MIN_GAP && g % 2 === 0);) {
    g++;
  }
  for (let i = 0; i <= g; i++) {
    const laughGap2 = laughGap(i);
    list2.push(p);
    h(p, i % 2 ? -1 : 1, laughGap2);
    p += laughGap2;
  }
  laughBeats.length = 0;
  laughBeats.push(...list2);
  const loop = list2[g];
  h(p, -1, LAUGH_MIN_GAP);
  p += LAUGH_MIN_GAP;
  h(p, 1, LAUGH_MIN_GAP);
  list.pop();
  EMOTES["e-obs-rictus"] = { loop: loop, inf: true, len: p + 6000, fx: "obsL", f: list };
  const list3 = [
    [LAUGH_START, "aura", 1],
    [LAUGH_START, "imp_heavy", 0.55],
    [LAUGH_START + 30, "laugh0", 0.9],
  ];
  for (let i = 0; i < 4000; i++) {
    const laughBeatTime = SWB.emotes.laughBeatTime(i);
    list3.push([laughBeatTime, "imp_light", Math.min(0.6, 0.3 + i * 0.003)]);
    if (i % 2 === 0 || i > 6) {
      list3.push([
        laughBeatTime + 40,
        "laugh" + Math.min(6, 1 + Math.floor((i * 6) / laughBeats.length)),
        Math.min(1.25, 1 + Math.max(0, i - 100) * 0.003),
      ]);
    }
  }
  EMOTE_SOUNDS["e-obs-rictus"] = list3.sort((v, A) => v[0] - A[0]);
}

{
  const arm2 = arm(0.62, 0.15, 0.55, 0.05, 0.55);
  const arm3 = arm(0.7, 0.3, 0.58, 0.12, 0.7);
  const arm4 = arm(1.05, 0.55, 0.62, 0.15, 0.85);
  const arm5 = arm(1.15, 0.42, 0.65, 0.08, 0.95);
  const leg2 = leg(0.75, 0.42, 0.85, 1);
  const leg3 = leg(0.45, 0.55, 0.7, 1);
  const l = (u, p = {}) =>
    Object.assign(
      {
        R: arm2,
        L: arm2,
        sq: 0.7,
        dy: 0.32,
        lean: 0.38,
        hdy: 0.12,
        ht: 0.18,
        bx: u,
        face: "f-enerve",
        hR: "griffe",
        hL: "griffe",
        fx: "howl",
      },
      p,
    );
  const r = (u, p = {}) =>
    Object.assign(
      {
        R: arm4,
        L: arm4,
        LR: leg3,
        LL: leg3,
        sq: 0.05,
        lean: -0.36,
        dy: -0.06,
        hdy: -0.14,
        ht: -0.78,
        bx: u,
        face: "f-surpris",
        hR: "griffe",
        hL: "griffe",
        fx: "howl",
      },
      p,
    );
  const list = [
    pose(0, { fx: "howl" }),
    pose(380, l(0, { ease: "out" })),
    pose(520, l(0.035)),
    pose(640, l(-0.035)),
    pose(760, l(0.03)),
    pose(880, l(-0.03)),
    pose(1000, l(0, { sq: 0.62, dy: 0.36, hdy: 0.15 })),
    pose(1220, r(0, { ease: "snap" })),
  ];
  let f = 1220;
  for (let i = 0; i < 9; i++) {
    f += 230;
    list.push(
      pose(
        f,
        r(i % 2 ? 0.012 : -0.012, {
          R: i % 2 ? arm5 : arm4,
          L: i % 2 ? arm4 : arm5,
          ht: -0.78 - Math.min(0.1, i * 0.012),
          dy: -0.06 - Math.min(0.025, i * 0.004),
        }),
      ),
    );
  }
  list.push(
    pose(f + 380, l(0, { sq: 0.35, dy: 0.18, lean: 0.2, R: arm3, L: arm3, ease: "io" })),
    pose(f + 900, { R: arm3, L: arm3, face: "f-sur", hR: "griffe", hL: "griffe", fx: "howl", ease: "io" }),
    pose(f + 1300, { face: "f-sur", fx: "howl" }),
  );
  EMOTES["e-h-hurlement"] = { loop: 0, len: f + 1300, fx: "howl", f: list };
}

{
  const arm2 = arm(0.4, 1.3, 0.55, 0.62);
  const arm3 = arm(-0.25, 0.62, 0.55, 0.32);
  const arm4 = arm(1.15, -0.55, 0.65, -0.25, -0.4);
  const arm5 = arm(1, 0.75, 0.7, 0.3);
  const n = arm(0.55, -0.2, 0.75, 0);
  const a = LEG_REST;
  const leg2 = leg(0.25, 0.18, 0.35, 0.6);
  const list = [pose(0, { fx: "haha" })];
  list.push(
    pose(300, { R: n, L: arm3, face: "f-clin", fx: "haha", hR: "index", ease: "out" }),
    pose(700, { R: n, L: arm3, face: "f-langue", fx: "haha", hR: "index" }),
  );
  let d = 900;
  for (let i = 0; i < 6; i++) {
    list.push(
      pose(d, {
        R: arm2,
        L: arm3,
        lean: 0.3,
        sq: 0.25,
        hdy: 0.05,
        LR: i % 2 ? leg2 : a,
        face: "f-rire",
        fx: "haha",
        hR: "ouverte",
        say: "HA HA HA !",
      }),
      pose(d + 160, {
        R: arm(0.5, 0.9, 0.6, 0.45),
        L: arm3,
        lean: 0.24,
        sq: 0.15,
        face: "f-rire",
        fx: "haha",
        say: "HA HA HA !",
      }),
    );
    d += 320;
  }
  for (let i = 0; i < 5; i++) {
    list.push(
      pose(d, {
        R: arm4,
        L: arm4,
        lean: -0.3,
        hdy: -0.06,
        dy: -0.05,
        face: "f-rire",
        fx: "haha",
        hR: "ouverte",
        hL: "ouverte",
        say: "HA HA HA HA !",
      }),
      pose(d + 170, {
        R: arm4,
        L: arm4,
        lean: -0.36,
        hdy: -0.08,
        dy: 0,
        face: "f-rire",
        fx: "haha",
        hR: "ouverte",
        hL: "ouverte",
        say: "HA HA HA HA !",
      }),
    );
    d += 340;
  }
  list.push(
    pose(d, { R: arm4, L: arm4, sx: -1, face: "f-clin", fx: "haha", ease: "io" }),
    pose(d + 300, { R: arm4, L: arm4, sx: 1, face: "f-clin", fx: "haha", ease: "io" }),
  );
  d += 500;
  list.push(
    pose(d, {
      R: arm5,
      L: ARM_FOLDED,
      hdy: 0.3,
      sq: 0.15,
      lean: 0.25,
      ht: 0.2,
      face: "f-sur",
      fx: "haha",
      say: "Fin du spectacle.",
      ease: "out",
    }),
    pose(d + 1100, {
      R: arm5,
      L: ARM_FOLDED,
      hdy: 0.32,
      sq: 0.15,
      lean: 0.25,
      ht: 0.2,
      face: "f-sur",
      fx: "haha",
      say: "Fin du spectacle.",
    }),
    pose(d + 1500, { face: "f-clin", fx: "haha" }),
  );
  EMOTES["e-h-joker"] = { loop: 0, len: d + 1500, f: list };
}

{
  const arm2 = arm(0.55, -0.2, 0.62, 0.15);
  const arm3 = arm(0.5, -1.25, 0.6, -0.5);
  const arm4 = arm(0.3, 0.9, 0.3, 0.45);
  EMOTES["en-h-mort"] = {
    loop: 0,
    len: 4300,
    f: [
      pose(1, { dy: 3.4, R: arm2, L: arm4, pR: "scythe", face: "f-glacial", fx: "reapIn" }),
      pose(1100, { dy: 2.4, R: arm2, L: arm4, pR: "scythe", face: "f-glacial", fx: "reapIn", ease: "io" }),
      pose(2200, { dy: 1.1, R: arm2, L: arm4, pR: "scythe", face: "f-glacial", fx: "reapIn", ease: "io" }),
      pose(2900, { dy: 0, R: arm2, L: arm4, pR: "scythe", face: "f-glacial", fx: "reapIn", ease: "out" }),
      pose(3250, { R: arm3, L: arm4, pR: "scythe", face: "f-tueur", fx: "reapIn", ease: "out" }),
      pose(4000, { R: arm3, L: arm4, pR: "scythe", face: "f-tueur", fx: "reapIn" }),
      pose(4300, { R: arm2, L: arm4, pR: "scythe", face: "f-tueur", fx: "reapIn" }),
    ],
  };
  const arm5 = arm(0.1, -1.5, 0.35, -0.75);
  const n = arm(1.05, 0.6, 0.7, 0.15);
  const a = arm(0.45, 0.85, 0.5, 0.35);
  EMOTES["e-h-mortsonne"] = {
    loop: 0,
    len: 6200,
    f: [
      pose(0, { R: arm2, L: arm4, pR: "scythe", face: "f-glacial", fx: "reapOut" }),
      pose(1800, { R: arm2, L: arm4, pR: "scythe", face: "f-glacial", fx: "reapOut", hdy: 0.06 }),
      pose(2300, { R: arm5, L: arm4, pR: "scythe", lean: -0.15, face: "f-tueur", fx: "reapOut", ease: "out" }),
      pose(2500, { R: arm5, L: arm4, pR: "scythe", lean: -0.18, face: "f-tueur", fx: "reapOut" }),
      pose(2650, { R: n, L: arm4, pR: "scythe", lean: 0.25, sq: 0.2, face: "f-tueur", fx: "reapOut", ease: "snap" }),
      pose(3600, { R: n, L: arm4, pR: "scythe", lean: 0.2, sq: 0.15, face: "f-tueur", fx: "reapOut" }),
      pose(4200, { R: arm2, L: arm4, pR: "scythe", face: "f-glacial", fx: "reapOut", say: "La mort a sonné." }),
      pose(5400, {
        R: arm2,
        L: a,
        pR: "scythe",
        hdy: 0.25,
        ht: 0.15,
        sq: 0.1,
        face: "f-glacial",
        fx: "reapOut",
        say: "La mort a sonné.",
      }),
      pose(6200, { R: arm2, L: arm4, pR: "scythe", face: "f-glacial", fx: "reapOut" }),
    ],
  };
}
