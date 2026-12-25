/* Rang Rookie : la cave */

/* ========== 0 · ROOKIE : un hangar abandonné, une ampoule, un ring bricolé ========== */
HALLS[0] = {
  out: ["#2a2f3e", "#1a1e2b", "#0b0e1755"],
  back(T, V) {
    const { hw, rnd: c, d } = V;
    T.r(-hw, 0, 2 * hw, 480, T.v(0, 430, "#090d18", "#151c2e", "#222a3c"));
    /* plaques de béton */
    for (let x = -Math.ceil(hw / 124) * 124 - 62; x < hw; x += 124)
      for (let y = 0; y < 430; y += 108) {
        T.r(x, y, 124, 108, c() < 0.5 ? "#00000026" : "#8fa6d00b");
        T.r(x, y, 124, 1.6, "#04060d");
        T.r(x, y + 1.6, 124, 1, "#ffffff0c");
        T.r(x, y, 1.6, 108, "#04060d");
        for (const [a, b] of [
          [12, 12],
          [112, 12],
          [12, 96],
          [112, 96],
        ])
          T.e(x + a, y + b, 2.4, 2.4, "#04060d99");
      }
    for (let i = 0; i < hw / 9; i++) {
      const x = (c() * 2 - 1) * hw;
      const y = c() * 260;
      T.r(x, y, 4 + c() * 12, 90 + c() * 140, T.v(y, y + 200, "#05070e55", "#05070e00"));
    }
    /* plâtre tombé : la brique ressort */
    const pat = [
      -196, 268, -176, 262, -160, 272, -141, 268, -126, 283, -132, 300, -118, 318, -130, 342, -122, 362, -138, 386,
      -158, 380, -176, 398, -198, 392, -214, 372, -208, 340, -222, 318, -206, 296,
    ];
    T.clip(pat, () =>
      drawBricks(T, c, -226, 256, -112, 402, 25, 11.5, ["#4a2a28", "#3f2324", "#553330", "#36201f"], "#150e13"),
    );
    T.p(0, pat, "#05070e", 3);
    T.p(
      0,
      pat.map((v, index) => (index % 2 ? v + 2 : v + 1)),
      "#93a3c526",
      1.4,
    );
    drawCrack(T, c, -118, 318, 7, 15, 0.2, "#04060d");
    drawCrack(T, c, -160, 270, 6, 13, -1.4, "#04060d");
    drawCrack(T, c, 60, 120, 9, 15, 1.2, "#04060d");
    drawCrack(T, c, 176, 330, 7, 15, 2.3, "#04060d");
    for (const x of [-420, 330, 560, -610]) drawCrack(T, c, x, 130 + c() * 80, 10, 18, 1.4, "#04060d");
    /* fenêtre cassée, lune, planches */
    const win = (x, y, w, h, moon) => {
      T.b(x - 7, y - 7, w + 14, h + 14, 2, "#070a13", "#04060d", 3);
      T.r(x, y, w, h, T.v(y, y + h, "#1b3a6a", "#5277a8", "#8a9fc0"));
      if (moon) {
        T.g(x + w * 0.62, y + h * 0.24, 62, "#dce9ff", "cc");
        T.e(x + w * 0.62, y + h * 0.24, 15, 15, "#f4f8ff");
        T.e(x + w * 0.62 - 5, y + h * 0.24 - 3, 3, 3, "#c9d7ee");
        T.e(x + w * 0.62 + 5, y + h * 0.24 + 5, 2.2, 2.2, "#c9d7ee");
      }
      for (let i = 0; i < 9; i++) {
        const z = h * (0.24 + 0.13 * c());
        T.r(x + (i * w) / 9, y + h - z, w / 9 + 0.5, z, "#0f1930");
      }
      const pw = w / 3;
      const ph = h / 3;
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          const X = x + i * pw;
          const Y = y + j * ph;
          const z = (i * 5 + j * 7) % 4;
          if (z === 0) {
            T.r(X, Y, pw, ph, "#2a3d5fd9");
            T.p("#ffffff1f", [X, Y + ph, X + pw * 0.5, Y, X + pw * 0.8, Y, X + pw * 0.2, Y + ph]);
          } else if (z === 1)
            T.p(
              "#33486ce6",
              [
                X,
                Y,
                X + pw,
                Y,
                X + pw * 0.62,
                Y + ph * 0.34,
                X + pw * 0.78,
                Y + ph * 0.5,
                X + pw * 0.36,
                Y + ph * 0.46,
                X + pw * 0.24,
                Y + ph * 0.9,
                X,
                Y + ph,
              ],
              "#a9bfe055",
              1,
            );
          else if (z === 3)
            T.p(
              "#33486ce6",
              [
                X + pw,
                Y + ph,
                X,
                Y + ph,
                X + pw * 0.3,
                Y + ph * 0.7,
                X + pw * 0.55,
                Y + ph * 0.8,
                X + pw * 0.7,
                Y + ph * 0.3,
                X + pw,
                Y + ph * 0.1,
              ],
              "#a9bfe055",
              1,
            );
        }
      for (let i = 1; i < 3; i++) {
        T.r(x + i * pw - 2, y, 4, h, "#070a13");
        T.r(x, y + i * ph - 2, w, 4, "#070a13");
      }
      for (const [a, b, r] of [
        [0.3, 0.62, -0.13],
        [0.62, 0.84, 0.09],
      ])
        T.in(
          x + w / 2,
          y + h * b,
          () => {
            T.b(-w * 0.66, -8, w * 1.32, 16, 1.5, T.v(-8, 8, "#5a4434", "#3b2b22"), "#0a0708", 2.4);
            T.l("#0000004a", 1, [-w * 0.6, -2, w * 0.4, -1]);
            T.l("#0000004a", 1, [-w * 0.3, 3, w * 0.6, 3]);
            for (const k of [-0.58, 0.58]) T.e(k * w, 0, 1.8, 1.8, "#a7a2a0");
          },
          r + a * 0,
        );
    };
    win(92, 172, 84, 122, 1);
    win(-452, 150, 96, 132, 0);
    win(470, 150, 96, 132, 1);
    /* poutre brisée */
    for (const [a, b, r, y] of [
      [-hw, 24, 0.02, 92],
      [70, hw - 70, -0.015, 84],
    ])
      T.in(
        a,
        y,
        () => {
          T.r(0, -7, a < 0 ? hw + b : b, 14, T.v(-7, 7, "#3a3134", "#1b171e"));
          T.r(0, -7, a < 0 ? hw + b : b, 3, "#5b4b49");
          return T.r(0, 5, a < 0 ? hw + b : b, 3, "#0a090f");
        },
        r,
      );
    T.p("#2a2329", [24, 84, 46, 92, 34, 98, 52, 106, 22, 104], "#07070d", 2);
    T.l("#07070d", 2, [30, 100, 44, 128, 40, 150]);
    T.l("#07070d", 1.6, [22, 102, 14, 122]);
    /* le nom, à la bombe sur le mur */
    if (V.nm) {
      T.in(
        0,
        V.sy + 6,
        () => {
          T.t(0, 0, 31, V.name, "#c7d2e6b8", { max: 190, sk: -0.1 });
          T.l("#c7d2e680", 1.8, [-88, 21, 40, 18, 96, 20]);
          for (const [x, l] of [
            [-61, 17],
            [-22, 26],
            [34, 14],
            [71, 22],
          ])
            T.l("#c7d2e67a", 1.7, [x, 13, x, 13 + l]);
        },
        -0.045,
      );
    }
    /* l'affiche du champion : le rêve commence ici */
    T.in(
      -139,
      214,
      () => {
        T.p("#00000066", [-31, -40, 33, -40, 35, 44, -29, 46]);
        T.p("#8d8068", [-32, -43, 32, -43, 32, 22, 20, 31, 24, 40, 6, 43, -32, 43], "#0a0a10", 1.8);
        T.r(-28, -39, 56, 11, "#5c1f25");
        T.t(0, -33, 9, "CHAMPION", "#d9c9a4", { max: 50 });
        for (let i = 0; i < 12; i++)
          T.p("#a5946f", [
            0,
            6,
            Math.cos(i * 0.5236) * 30,
            6 + Math.sin(i * 0.5236) * 26,
            Math.cos(i * 0.5236 + 0.24) * 30,
            6 + Math.sin(i * 0.5236 + 0.24) * 26,
          ]);
        drawStickman(T, 0, -2, 8.5, {
          top: "#5c1f25",
          pants: "#2b2a3a",
          skin: "#d8cbb0",
          arms: [-1.7, 0.7, -1.5, -0.7, 1.7, 0.7, 1.5, -0.7],
          glove: "#7d2a2e",
          fist: 0.5,
          crown: 1,
          face: 0,
          bust: 1,
        });
        T.p("#b9ab8b", [32, 22, 20, 31, 24, 40, 33, 32], "#0a0a10", 1.2);
        T.l("#0000003a", 1, [-32, 4, 32, 1]);
        T.l("#0000003a", 1, [3, -43, -2, 43]);
        for (const [x, y, r] of [
          [-30, -41, -0.7],
          [29, -41, 0.7],
          [-30, 40, 0.7],
        ])
          T.in(x, y, () => T.r(-8, -3, 16, 6, "#c9c0a68c"), r);
      },
      -0.07,
    );
    /* les jours comptés à la craie */
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < (i === 3 ? 2 : 4); j++)
        T.l("#c7d2e68f", 1.5, [-86 + i * 21 + j * 3.7, 301 + c() * 2, -87 + i * 21 + j * 3.7, 316]);
      if (i < 3) {
        T.l("#c7d2e68f", 1.5, [-90 + i * 21, 314, -71 + i * 21, 303]);
      }
    }
    /* sol du hangar */
    T.r(-hw, 428, 2 * hw, 52, T.v(428, 480, "#10131f", "#2a2f3e"));
    T.r(-hw, 427, 2 * hw, 3, "#04060d");
    for (let i = 0; i < hw / 6; i++) {
      const x = (c() * 2 - 1) * hw;
      const y = 430 + c() * 14;
      const s = 1.5 + c() * 5;
      T.p(
        c() < 0.5 ? "#3a4154" : "#4c342f",
        [x, y - s, x + s, y - s * 0.3, x + s * 0.7, y + s * 0.5, x - s * 0.7, y + s * 0.4],
        "#06070d",
        0.8,
      );
    }
    /* pneus : le lit du chat */
    const tire = (x, y) => {
      T.e(x, y, 33, 12, "#0a0b11", "#030408", 2);
      T.b(x - 33, y - 12, 66, 13, 4, "#14161f", "#030408", 2);
      T.e(x, y - 12, 33, 11, "#1b1e29", "#030408", 2);
      return T.e(x, y - 12, 18, 5.5, "#05060b");
    };
    tire(-150, 470);
    tire(-146, 453);
    for (let i = 0; i < 7; i++) T.l("#2b303f", 1.4, [-176 + i * 9, 446, -175 + i * 9, 452]);
    /* chaise cassée, seau */
    T.in(
      152,
      470,
      () => {
        for (const q of [
          [-17, -2, -15, -34],
          [13, 0, 11, -33],
          [18, -6, 15, -78],
          [-14, -36, -21, -76],
        ]) {
          T.l("#05060b", 6, q);
          T.l("#4c3a30", 3.6, q);
        }
        T.p("#6a4f3d", [-21, -37, 16, -37, 20, -31, -18, -31], "#05060b", 2);
        T.b(-21, -78, 37, 9, 2, "#6a4f3d", "#05060b", 2);
        T.p("#5a4334", [-19, -62, -3, -60, 3, -55, -18, -54], "#05060b", 1.8);
      },
      0.09,
    );
    T.p(T.h(84, 114, "#4a5468", "#8b97ad", "#39425a"), [84, 452, 114, 452, 110, 478, 88, 478], "#05060b", 2);
    T.e(99, 452, 15, 4.5, "#101725", "#05060b", 2);
    /* au large : rideau de fer, bidons, palettes */
    T.r(-338, 262, 116, 168, "#0c101b");
    [...Array(14)].forEach((_, index) => T.r(-334, 266 + index * 11.7, 108, 9.4, index % 2 ? "#2b3448" : "#242c3e"));
    T.t(-280, 350, 34, "K.O.", "#b14c4c80", { rot: -0.12, sk: -0.2 });
    for (const [x, y, a] of [
      [262, 474, "#5b2d2a"],
      [306, 478, "#2f4a52"],
      [-392, 474, "#4e4030"],
    ]) {
      T.b(x - 22, y - 66, 44, 66, 4, T.h(x - 22, x + 22, "#12131b", a, "#12131b"), "#05060b", 2);
      T.r(x - 22, y - 46, 44, 2.4, "#05060b88");
      T.r(x - 22, y - 24, 44, 2.4, "#05060b88");
      T.e(x, y - 66, 22, 5, "#1c1e29", "#05060b", 2);
    }
    for (let i = 0; i < 4; i++) T.b(390, 466 - i * 13, 96, 8, 1, "#4f3d31", "#05060b", 1.8);
    /* rayon de lune, puis pénombre */
    T.p(T.v(180, 480, "#a8c6ff40", "#a8c6ff00"), [94, 176, 176, 190, 60, 480, -70, 480]);
    T.g(0, 372, 170, "#ffb560", "4d", 1.05);
  },
  dark(circle, V) {
    const { d: pen, hw, bot } = V;
    const gradient = pen.createRadialGradient(0, 470, 90, 0, 470, Math.max(420, hw));
    gradient.addColorStop(0, "#02030a00");
    gradient.addColorStop(0.45, "#02030a4a");
    gradient.addColorStop(1, "#02030aa6");
    circle.r(-hw, 0, 2 * hw, bot, gradient);
  },
  ring: {
    x: 300,
    edge: "#2a2523",
    mat: ["#363946", "#4b4b52", "#33323b"],
    deco(T, V, X, F) {
      const rnd = V.rnd;
      /* tapis de récup, scotchés entre eux */
      const cols = ["#4f6470", "#6b5a4a", "#58606e", "#495a55", "#725e52", "#54586a"];
      const fs = [1.02, 1.22, 1.52, 2, 2.9];
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          const a = -0.96 + j * 0.65 + (i % 2 ? 0.06 : -0.02);
          const b = a + 0.6 + (j === 1 ? 0.04 : 0);
          const q = [
            ...projectFloor(a * X, fs[i]),
            ...projectFloor(b * X, fs[i] + 0.01),
            ...projectFloor((b + 0.01) * X, fs[i + 1] - 0.035 * fs[i]),
            ...projectFloor((a + 0.015) * X, fs[i + 1] - 0.03 * fs[i]),
          ];
          T.p(cols[(i * 3 + j * 2 + 1) % 6], q, "#12121a", 2.4);
          T.p("#ffffff0d", [q[0], q[1], q[2], q[3], q[4], q[5]]);
        }
      for (const [x, f, w, r] of [
        [-0.35, 1.3, 40, 0.1],
        [0.32, 1.27, 36, -0.08],
        [-0.32, 1.72, 60, 1.3],
        [0.36, 1.75, 62, -0.15],
        [0.02, 1.53, 44, 0.05],
        [-0.7, 1.52, 44, 0],
      ])
        T.in(
          ...projectFloor(x * X, f),
          () => {
            T.r(-w / 2, -4 * f, w, 8 * f, "#a9a9a4");
            T.r(-w / 2, -4 * f, w, 2, "#ffffff40");
            return T.r(-w * 0.3, -4 * f, 1.2, 8 * f, "#0002");
          },
          r,
        );
      for (let i = 0; i < 90; i++)
        T.e((rnd() * 2 - 1) * X * 2, 484 + rnd() * 366, 1 + rnd() * 5, 0.6 + rnd() * 2, "#0c0d1338");
      T.e(-0.62 * X, 560, 34, 11, "#10161f70");
      T.g(0, 640, 250, "#ffc070", "70", 0.62);
    },
    logo(T, V) {
      const rnd = V.rnd;
      for (let i = 0; i < 3; i++)
        T.e(
          (rnd() - 0.5) * 5,
          (rnd() - 0.5) * 7,
          102 + rnd() * 4,
          102 + rnd() * 6,
          0,
          "#eef2f8" + ["b0", "66", "40"][i],
          [5, 3.5, 7][i],
          rnd() * 6,
          rnd() * 6 + 5.7,
        );
      T.t(0, 6, 80, "SWB", "#eef2f8b8", { sk: -0.12, rot: -0.04 });
      for (let i = 0; i < 16; i++) T.r(-80 + rnd() * 160, -40 + rnd() * 80, 8 + rnd() * 22, 2.4, "#4d5562a0");
    },
    ropes: [["chanvre", "#a98a5e", "#6d5436", 13], null, ["rubalise", "#e8bd3a", "#17151b", 9]],
    extra(T, V, X) {
      /* la corde du milieu a lâché : un nœud, un bout qui pend */
      const a = -X + X * 0.34;
      drawRope(T, [-X, 398, -X + X * 0.2, 403, a, 404], "chanvre", "#a98a5e", "#6d5436");
      drawRope(T, [a, 404, a + 7, 420, a + 3, 446], "chanvre", "#a98a5e", "#6d5436");
      T.e(a, 404, 6.5, 6, "#a98a5e", "#0d0a0c", 2);
      T.l("#a98a5e", 1.4, [a + 3, 446, a - 2, 456]);
      T.l("#a98a5e", 1.4, [a + 3, 446, a + 7, 457]);
      drawRope(T, [X, 398, X - 13, 412, X - 11, 440], "chanvre", "#a98a5e", "#6d5436");
      T.l("#a98a5e", 1.4, [X - 11, 440, X - 16, 451]);
      T.l("#a98a5e", 1.4, [X - 11, 440, X - 7, 452]);
    },
    post(T, k) {
      if (k < 0) {
        /* un poteau de bois cloué */
        T.p(
          T.h(-9, 9, "#3b2a22", "#765842", "#4a3529"),
          [-9, 316, -3, 311, 3, 317, 9, 313, 9, 486, -9, 486],
          "#0a0709",
          2.4,
        );
        T.l("#00000052", 1.2, [-3, 330, -2, 470]);
        T.l("#00000052", 1.2, [4, 322, 3, 420]);
        for (const y of [343, 453]) {
          T.b(-11, y - 7, 22, 14, 2, "#b9b4a8", "#0a0709", 1.8);
          T.l("#0003", 1, [-10, y, 10, y]);
        }
        T.b(-17, 478, 34, 12, 2, "#5a4334", "#0a0709", 2.2);
      } else {
        /* un tube d'échafaudage planté dans un parpaing */
        T.in(
          0,
          484,
          () => {
            T.b(-6, -166, 12, 166, 3, T.h(-6, 6, "#39404f", "#a4aec0", "#4b5364"), "#07070d", 2.2);
            T.r(-6, -96, 12, 9, "#7c4528");
            return T.r(-6, -40, 12, 14, "#7c452899");
          },
          0.035,
        );
        for (const y of [343, 398, 453]) T.b(-9, y - 5, 18, 10, 3, "#d8d3c6", "#07070d", 1.8);
        T.b(-19, 468, 38, 22, 2, "#6b7080", "#07070d", 2.2);
        T.b(-12, 473, 9, 9, 1, "#20232f");
        T.b(3, 473, 9, 9, 1, "#20232f");
      }
    },
  },
  live(T, V, t) {
    const { d: pen } = V;
    /* le chat dort dans les pneus */
    drawCat(T, -150, 444, 13, { dort: 1, t, col: "#232030", ink: "#05050a" });
    /* l'eau qui goutte dans le seau */
    const p = (t % 1700) / 1700;
    if (p < 0.42) {
      T.e(99, 108 + 344 * (p / 0.42) ** 2, 1.5, 3.4, "#bcd6ff");
    } else {
      if (p < 0.7) {
        T.e(
          99,
          452,
          13 * ((p - 0.42) / 0.28),
          3.8 * ((p - 0.42) / 0.28),
          0,
          "#bcd6ff" + ["aa", "66", "33"][Math.min(2, Math.floor((p - 0.42) * 10.7))],
          1.3,
        );
      }
    }
    /* l'ampoule nue se balance et grésille */
    const a = 0.085 * Math.sin(t / 1050);
    const alpha = t % 5200 < 380 && Math.floor(t / 60) % 2 ? 0.45 : 1;
    T.in(
      0,
      -20,
      () => {
        T.l("#04050a", 3, [0, 0, 0, 228]);
        T.r(-5, 226, 10, 13, "#20222c");
        pen.globalAlpha = alpha;
        V.spr(0, 249, 92, "#ffb75c", 0.75);
        V.spr(0, 249, 30, "#fff2cf", 1);
        T.e(0, 249, 9.5, 11, "#fff6df", "#7a4a1e", 1.6);
        T.q("#ff9d3a", 1.5, [-4, 250, -2, 242, 0, 249, 2, 242, 4, 250]);
        pen.globalAlpha = 1;
      },
      a,
    );
    const x = -Math.sin(a) * 249;
    pen.save();
    pen.globalCompositeOperation = "lighter";
    pen.globalAlpha = 0.5 * alpha;
    T.k(x, 236, 9, x * 2.1, 500, 190, "#ffb55c", "5c");
    pen.restore();
    for (let i = 0; i < 9; i++) {
      const s = (t / (5200 + i * 370) + i * 0.31) % 1;
      pen.globalAlpha = 0.5 * Math.sin(s * Math.PI);
      T.e(x + Math.sin(i * 9.1 + t / 1900) * (30 + i * 9), 270 + s * 180, 1.1, 1.1, "#ffe2b0");
    }
    pen.globalAlpha = 1;
  },
};
