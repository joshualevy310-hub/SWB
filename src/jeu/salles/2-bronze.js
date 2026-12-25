/* Rang Bronze */

/* ========== 1 · BRONZE : la cave voûtée, le premier vrai coin d'entraînement ========== */
HALLS[1] = {
  out: ["#6e4329", "#4a2a1b", "#1d0f0b88"],
  back(T, V) {
    const { hw, rnd: c } = V;
    const pal = ["#7d4a2f", "#6c3e29", "#8a5535", "#5c3424", "#976040"];
    drawBricks(T, c, -hw, 0, hw, 436, 31, 14, ["#3d251e", "#352019", "#472c22", "#2d1b17"], "#170d0c");
    /* arcades de brique : la voûte est la signature du lieu */
    const span = 400;
    const N = Math.ceil(hw / span) + 1;
    for (let n = -N; n <= N; n++) {
      const X = n * span;
      const r = 166;
      const y0 = 262;
      const arch = [];
      for (let i = 0; i <= 24; i++)
        arch.push(X - Math.cos((i / 24) * Math.PI) * r, y0 - Math.sin((i / 24) * Math.PI) * r);
      const inside = [X - r, 436, ...arch, X + r, 436];
      T.clip(inside, () => {
        drawBricks(T, c, X - r, 90, X + r, 436, 29, 13, pal, "#2c1711");
        T.r(X - r, 90, 2 * r, 346, T.v(90, 436, "#1a0b0799", "#1a0b0700", "#1a0b0733"));
        /* bas de mur peint bronze, écaillé */
        T.r(X - r, 336, 2 * r, 100, T.v(336, 436, "#a3683a", "#7c4a29"));
        T.r(X - r, 333, 2 * r, 6, "#d59a5b");
        T.r(X - r, 339, 2 * r, 2, "#2c171199");
        for (let i = 0; i < 16; i++) {
          const x = X - r + c() * 2 * r;
          const y = 345 + c() * 84;
          const s = 3 + c() * 9;
          T.p(c() < 0.5 ? "#5c3424" : "#8a5535", [
            x - s,
            y,
            x - s * 0.3,
            y - s * 0.6,
            x + s,
            y - s * 0.2,
            x + s * 0.6,
            y + s * 0.6,
            x - s * 0.5,
            y + s * 0.5,
          ]);
        }
        /* ombre de la voûte */
        T.d.beginPath();
        T.d.ellipse(X, y0 + 12, r - 8, r - 8, 0, Math.PI, 2 * Math.PI);
        T.d.lineTo(X + r - 8, 440);
        T.d.lineTo(X + r + 9, 440);
        T.d.lineTo(X + r + 9, 60);
        T.d.lineTo(X - r - 9, 60);
        T.d.lineTo(X - r - 9, 440);
        T.d.lineTo(X - r + 8, 440);
        T.d.closePath();
        T.d.fillStyle = "#1206048c";
        T.d.fill();
      });
      for (let i = 0; i < 21; i++) {
        const a = (i / 21) * Math.PI;
        const b = ((i + 0.94) / 21) * Math.PI;
        const R = r + 25;
        T.p(
          ["#a8693f", "#925833", "#b87a4c"][Math.floor(c() * 3)],
          [
            X - Math.cos(a) * r,
            y0 - Math.sin(a) * r,
            X - Math.cos(b) * r,
            y0 - Math.sin(b) * r,
            X - Math.cos(b) * R,
            y0 - Math.sin(b) * R,
            X - Math.cos(a) * R,
            y0 - Math.sin(a) * R,
          ],
          "#1d0f0b",
          1.8,
        );
      }
      /* pilier entre deux arches */
      const P = X + span / 2;
      for (let y = 262; y < 436; y += 22)
        T.b(
          P - 34 + ((y / 22) % 2) * 2,
          y,
          68,
          21,
          2,
          T.h(P - 34, P + 34, "#6d4229", "#a56a41", "#5a3522"),
          "#1d0f0b",
          1.8,
        );
      T.b(P - 42, 250, 84, 13, 2, "#c08450", "#1d0f0b", 2);
    }
    /* soupirail : la rue est au-dessus de nous */
    const win = V.win;
    T.b(win.x - 7, win.y - 7, win.w + 14, win.h + 14, 4, "#2a1611", "#160b08", 2.4);
    T.r(win.x, win.y, win.w, win.h, T.v(win.y, win.y + win.h, "#33477a", "#8093bd"));
    T.r(win.x, win.y + win.h - 7, win.w, 7, "#565b70");
    /* plaque de laiton */
    if (V.nm) {
      T.b(-52, V.sy - 14, 104, 28, 4, T.v(V.sy - 14, V.sy + 14, "#f0b877", "#b06a36", "#7c4424"), "#1d0f0b", 2.4);
      T.b(-48, V.sy - 10, 96, 20, 2, 0, "#5c301c", 1.2);
      T.t(0, V.sy + 1, 17, V.name, "#2c140c", { hi: "#ffdba8", dy: 1.2, max: 88, sp: 1 });
    }
    for (const x of V.nm ? [-46.5, 46.5] : []) T.e(x, V.sy, 1.7, 1.7, "#ffe2b5", "#5c301c", 0.8);
    /* tuyaux de cuivre */
    const pipe = (list, z = 9) => {
      T.l("#200f0a", z + 4, list);
      T.l("#b06a3a", z, list);
      return T.l(
        "#f0b27c",
        z * 0.22,
        list.map((v, index) => (index % 2 ? v - z * 0.2 : v - z * 0.2)),
      );
    };
    pipe([-hw, 88, -164, 88, -164, 206, -186, 206, -186, 436]);
    pipe([-164, 98, 158, 98, 158, 78, hw, 78], 7);
    pipe([-hw, 108, -210, 108, -210, 436], 6);
    for (const [x, y, v] of [
      [-164, 150, 1],
      [-60, 98, 0],
      [100, 98, 0],
      [-186, 330, 1],
      [250, 78, 0],
    ])
      T.b(x - (v ? 8 : 5), y - (v ? 5 : 7.5), v ? 16 : 10, v ? 10 : 15, 2, "#d08a52", "#200f0a", 2);
    T.e(-164, 178, 11, 11, "#efe3cb", "#200f0a", 2.4);
    T.l("#c22f2f", 1.8, [-164, 178, -158, 172]);
    T.e(-186, 268, 12, 12, "#0000", "#200f0a", 6.5);
    T.e(-186, 268, 12, 12, "#0000", "#b5312c", 3.4);
    T.l("#b5312c", 2.6, [-198, 268, -174, 268]);
    T.l("#b5312c", 2.6, [-186, 256, -186, 280]);
    /* étagère : la toute première coupe */
    T.b(98, 252, 72, 7, 1.5, "#8a5b38", "#1d0f0b", 2.2);
    T.p("#5d3a24", [106, 259, 116, 259, 106, 271], "#1d0f0b", 1.8);
    T.p("#5d3a24", [152, 259, 162, 259, 162, 271], "#1d0f0b", 1.8);
    T.g(118, 238, 30, "#ffbf72", "77");
    drawCup(T, 118, 252, 17, "#c97f45", "#8a4d26");
    T.b(138, 238, 9, 14, 1.5, "#e8dcc4", "#1d0f0b", 1.6);
    T.b(149, 241, 13, 11, 1.5, "#7d2a2e", "#1d0f0b", 1.6);
    /* gants pendus à un clou */
    T.e(-104, 262, 2.4, 2.4, "#e9d9bd");
    T.q("#e9d9bd", 1.4, [-104, 262, -113, 272, -112, 283]);
    T.q("#e9d9bd", 1.4, [-104, 262, -95, 274, -95, 289]);
    for (const [x, y] of [
      [-112, 296],
      [-95, 302],
    ]) {
      T.b(x - 6, y - 14, 12, 9, 2, "#e4d3b2", "#1d0f0b", 1.8);
      T.e(x, y + 2, 10, 11.5, T.v(y - 10, y + 13, "#c2593a", "#7e2f22"), "#1d0f0b", 2);
      T.e(x + 8, y - 2, 4, 6, "#b14c30", "#1d0f0b", 1.6);
    }
    /* espalier */
    T.in(150, 0, () => {
      for (let y = 296; y < 432; y += 15) T.b(-31, y, 62, 5.6, 2.5, "#c98f58", "#1d0f0b", 1.6);
      for (const x of [-35, 29]) T.b(x, 286, 7, 150, 1.5, T.h(x, x + 7, "#8f5e38", "#6b4429"), "#1d0f0b", 2);
    });
    /* corde à sauter sur l'espalier */
    T.q("#efe1c4", 2, [126, 300, 118, 372, 128, 402, 140, 420, 138, 372, 134, 340, 133, 300]);
    T.b(123, 292, 6, 15, 2, "#b5312c", "#1d0f0b", 1.4);
    T.b(130, 292, 6, 15, 2, "#b5312c", "#1d0f0b", 1.4);
    /* au large : miroir fêlé, tableau noir, casiers de bois */
    T.b(-452, 196, 104, 150, 3, "#8a5b38", "#1d0f0b", 2.4);
    T.r(-444, 204, 88, 134, T.v(204, 338, "#8f9aa8", "#50545f"));
    T.p("#ffffff26", [-444, 300, -390, 204, -370, 204, -444, 336]);
    for (const q of [
      [-398, 262, -444, 238],
      [-398, 262, -372, 204],
      [-398, 262, -356, 288],
      [-398, 262, -410, 338],
    ])
      T.l("#e8f0ff", 1.3, q);
    T.b(338, 200, 124, 84, 3, "#8a5b38", "#1d0f0b", 2.4);
    T.r(345, 207, 110, 70, "#26332f");
    for (let i = 0; i < 4; i++) {
      T.l("#e9efe4b0", 1.8, [352, 222 + i * 14, 380 + ((i * 13) % 20), 222 + i * 14]);
      T.l("#e9efe4b0", 1.8, [398, 222 + i * 14, 444 - ((i * 17) % 26), 222 + i * 14]);
    }
    /* sol de planches + banc + haltères */
    T.r(-hw, 434, 2 * hw, 46, T.v(434, 480, "#3a2015", "#6e4329"));
    for (let k = -40; k < 40; k++) T.l("#1d0f0b88", 1.3, [...projectFloor(k * 27, 0.8), ...projectFloor(k * 27, 1)]);
    T.r(-hw, 433, 2 * hw, 3, "#160b08");
    T.b(94, 440, 100, 9, 2, "#b67a49", "#1d0f0b", 2.2);
    T.b(103, 449, 8, 27, 1, "#75472a", "#1d0f0b", 2);
    T.b(177, 449, 8, 27, 1, "#75472a", "#1d0f0b", 2);
    T.b(164, 418, 10, 22, 3, "#6fb0c9", "#1d0f0b", 1.8);
    T.b(166, 413, 6, 6, 1, "#e9f4f8", "#1d0f0b", 1.4);
    for (const [x, y, s] of [
      [-172, 474, 1],
      [-128, 477, 0.85],
    ])
      T.in(
        x,
        y,
        () => {
          T.b(-17, -10, 34, 5, 2, "#8c8a92", "#120909", 1.6);
          T.b(-22, -17, 9, 19, 2.5, "#3a3440", "#120909", 2);
          return T.b(13, -17, 9, 19, 2.5, "#3a3440", "#120909", 2);
        },
        0,
        s,
      );
    T.g(0, 366, 185, "#ffb266", "5c", 1.05);
  },
  dark(circle, V) {
    const gradient = V.d.createRadialGradient(0, 440, 130, 0, 440, Math.max(480, V.hw));
    gradient.addColorStop(0, "#12060400");
    gradient.addColorStop(0.55, "#1206043d");
    gradient.addColorStop(1, "#1206048f");
    circle.r(-V.hw, 0, 2 * V.hw, V.bot, gradient);
  },
  ring: {
    x: 320,
    edge: "#5a3422",
    skirt: "#2c1711",
    mat: ["#8f5a37", "#c08553", "#a56a41", "#6d4229"],
    deco(T, V, X, F) {
      const rnd = V.rnd;
      drawFloorLanes(T, X, F, 4, "#4a28184d", 2);
      drawFloorRows(T, X, [1.18, 1.5, 2, 2.6], "#4a281838", 1.4);
      for (const [x, f, w, h] of [
        [-0.52, 1.35, 58, 20],
        [0.5, 1.62, 74, 24],
        [0.62, 1.16, 40, 12],
      ])
        T.in(
          ...projectFloor(x * X, f),
          () => {
            T.b(-w / 2, -h / 2, w, h, 2, "#d3a06d", "#4a2818", 1.6);
            return T.b(-w / 2 + 3, -h / 2 + 2.5, w - 6, h - 5, 1, 0, "#7a4a2b", 1);
          },
          0.05,
        );
      for (let i = 0; i < 150; i++) T.r((rnd() * 2 - 1) * X * 2, 484 + rnd() * 366, 2 + rnd() * 9, 1, "#3b1d1230");
      T.g(0, 660, 260, "#ffdba8", "6b", 0.6);
    },
    logo(T, V) {
      const rnd = V.rnd;
      T.e(0, 0, 104, 104, "#5c301cd9");
      T.e(0, 0, 90, 90, 0, "#efc48e", 5);
      T.t(0, 6, 76, "SWB", "#efc48e", { sk: -0.16 });
      for (let i = 0; i < 46; i++) T.r(-96 + rnd() * 180, -92 + rnd() * 184, 4 + rnd() * 24, 2, "#a56a4188");
    },
    ropes: [
      ["bande", "#8d3b22", "#e2cfa9", 3],
      ["bande", "#d9b98a", "#8d3b22", 3],
      ["bande", "#8d3b22", "#e2cfa9", 3],
    ],
    post(T, k) {
      T.b(-9, 306, 18, 184, 2, T.h(-9, 9, "#5a3522", "#9a643e", "#4a2a1b"), "#160b08", 2.4);
      T.b(-12, 300, 24, 10, 2, "#c98f58", "#160b08", 2.2);
      for (const y of [343, 398, 453]) T.l("#160b08", 3, [0, y, -k * 13, y]);
      T.b(-12, 330, 24, 136, 6, T.h(-12, 12, "#7c4222", "#cf8347", "#8d4f2a"), "#160b08", 2.4);
      for (const y of [352, 414, 440]) {
        T.r(-12, y, 24, 7, "#ded2b8");
        T.r(-12, y + 6, 24, 1, "#0004");
      }
      T.l("#ffd9a0a0", 2, [-6, 338, -6, 458]);
    },
  },
  live(T, V, t) {
    const { d: pen } = V;
    const win = V.win;
    /* des passants, vus de la cave */
    pen.save();
    pen.beginPath();
    pen.rect(win.x, win.y, win.w, win.h);
    pen.clip();
    for (let i = 0; i < 2; i++) {
      const s = ((t / (i ? 7400 : 5600) + i * 0.45) % 1.7) - 0.1;
      const x = i ? win.x + win.w - s * win.w : win.x + s * win.w;
      const a = Math.sin(t / 150 + i) * 7;
      if (s < -0.1 || s > 1.1) continue;
      for (const side of [-1, 1]) {
        T.l(i ? "#5a2f38" : "#1c2238", 5.5, [x, win.y - 3, x + side * a, win.y + win.h - 9]);
        T.b(x + side * a - (i ? 7 : 3), win.y + win.h - 11, 10, 5, 2, i ? "#1c1218" : "#d8d4cc");
      }
    }
    pen.restore();
    for (let i = 1; i < 6; i++) T.r(win.x + (i * win.w) / 6 - 1.6, win.y, 3.2, win.h, "#1a0e0b");
    T.b(win.x, win.y, win.w, win.h, 1, 0, "#1a0e0b", 2.4);
    /* abat-jour : celui de droite fatigue */
    for (const side of [-1, 1]) {
      const x = side * 92;
      const y = 188;
      const alpha = side > 0 && t % 4300 < 420 && Math.floor(t / 70) % 2 ? 0.25 : 1;
      T.l("#160b08", 2.4, [x, 98, x, y - 22]);
      pen.globalAlpha = alpha;
      V.spr(x, y + 6, 66, "#ffb35a", 0.7);
      T.k(x, y + 4, 20, x - side * 14, 440, 92, "#ffb867", "3d");
      pen.globalAlpha = 1;
      T.e(x, y + 1, 22, 5, alpha < 1 ? "#c98a4c" : "#fff0cc");
      T.p(
        T.h(x - 24, x + 24, "#7b4425", "#e09a5a", "#6b391f"),
        [x - 7, y - 22, x + 7, y - 22, x + 24, y + 1, x - 24, y + 1],
        "#160b08",
        2.2,
      );
    }
    /* le sac rafistolé */
    T.in(
      -138,
      100,
      () => {
        for (const side of [-1, 1]) T.l("#160b08", 2, [0, 0, side * 16, 128]);
        T.b(-22, 126, 44, 186, 11, T.h(-22, 22, "#5b2c1c", "#a2592f", "#6e3520", "#431f15"), "#160b08", 2.6);
        T.r(-22, 140, 44, 5, "#e2cfa9");
        T.r(-22, 296, 44, 5, "#e2cfa9");
        for (const [y, r] of [
          [196, 0.12],
          [214, -0.1],
          [252, 0.05],
        ])
          T.in(
            0,
            y,
            () => {
              T.r(-22.5, -6.5, 45, 13, "#b9b6b0");
              return T.r(-22.5, -6.5, 45, 2.4, "#ffffff55");
            },
            r,
          );
        T.t(0, 172, 17, "SWB", "#e2cfa9b0", { sk: -0.16 });
      },
      0.028 * Math.sin(t / 900),
    );
    /* un joint fuit */
    for (let i = 0; i < 4; i++) {
      const s = (t / 1500 + i / 4) % 1;
      pen.globalAlpha = 0.3 * (1 - s) * (Math.sin(t / 2600) > -0.3 ? 1 : 0);
      T.e(100 + s * 22, 104 + s * 26, 4 + s * 13, 3 + s * 9, "#f3e6da");
    }
    pen.globalAlpha = 1;
    drawCat(T, 130, 438, 12, { t, col: "#241c22", ink: "#0d0709" });
  },
};

/* foule dessinée une bonne fois : couleurs déjà fondues dans l'ambiance */
const CROWD_SKINS = ["#e9e2d6", "#d8d0c4", "#f3eee4"];
