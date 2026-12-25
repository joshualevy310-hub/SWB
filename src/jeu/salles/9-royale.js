/* Rang Royale */

/* ========== 8 · ROYALE : la salle du trône ========== */
HALLS[8] = {
  out: ["#8a1430", "#560a1c", "#ffcf6a44"],
  back(T, V) {
    const { hw, rnd: c, d } = V;
    const ry = V.sy + 92;
    const G = T.v(0, 480, "#fff0b8", "#ffd055", "#b8741e");
    T.r(-hw, 0, 2 * hw, 480, T.v(0, 440, "#4a0a1e", "#8a1430", "#6a0f26"));
    /* damas */
    for (let i = 0; i < 15; i++)
      for (let k = -Math.ceil(hw / 40); k <= hw / 40; k++) {
        const x = k * 40 + (i % 2) * 20;
        const y = 20 + i * 30;
        T.q("#ffcf6a30", 1.5, [x, y - 13, x + 13, y - 3, x, y + 13, x - 13, y - 3, x, y - 13]);
        T.e(x, y, 2.2, 3.6, "#ffcf6a30");
      }
    /* rosace */
    T.g(0, ry, 190, "#ffdc8a", "88");
    T.e(0, ry, 92, 92, G, "#3a1408", 3);
    T.e(0, ry, 82, 82, "#3a1408");
    const GL = ["#ff5a5f", "#ffb03a", "#ffe27a", "#5ac8ff", "#7a7dff", "#e05ad0"];
    for (let i = 0; i < 12; i++)
      T.in(
        0,
        ry,
        () => {
          T.q(0, 0, [0, -30, 19, -50, 13, -68, 0, -84, -13, -68, -19, -50, 0, -30], GL[i % 6]);
          T.q("#ffffff66", 1.2, [-3, -40, -11, -54, -6, -68]);
          T.e(20, -72, 5.4, 5.4, GL[(i + 3) % 6]);
        },
        (i * Math.PI) / 6,
      );
    for (let i = 0; i < 12; i++) T.in(0, ry, () => T.l("#3a1408", 3, [0, -24, 0, -82]), ((i + 0.5) * Math.PI) / 6);
    T.e(0, ry, 27, 27, "#ffe9a8", "#3a1408", 3);
    drawCrown(T, 0, ry + 11, 32);
    /* colonnes d'or et de marbre */
    for (const X of [112, 310, 500])
      for (const side of [-1, 1]) {
        if (X - 40 < hw) {
          T.r(
            side * X - 13,
            96,
            26,
            340,
            T.h(side * X - 13, side * X + 13, "#c9b8a8", "#fffaf0", "#e6d8c8", "#a08c7c"),
          );
          T.l("#3a1408", 2.4, [side * X - 13, 96, side * X - 13, 436]);
          T.l("#3a1408", 2.4, [side * X + 13, 96, side * X + 13, 436]);
          [0, 1, 2, 3, 4, 5].forEach((n) =>
            T.q("#b89a8a66", 1.3, [
              side * X - 12,
              120 + n * 52,
              side * X + 2,
              130 + n * 52,
              side * X + 12,
              112 + n * 52,
            ]),
          );
          T.b(side * X - 20, 92, 40, 15, 3, G, "#3a1408", 2.4);
          T.b(side * X - 17, 107, 34, 7, 2, "#d8973a", "#3a1408", 2);
          T.b(side * X - 20, 420, 40, 16, 3, G, "#3a1408", 2.4);
          T.b(side * X - 16, 262, 32, 9, 2, G, "#3a1408", 2);
        }
      }
    /* loges dorées et cour royale */
    for (const [X, W] of [
      [163, 72],
      [212 + 198, 150],
      [600, 150],
    ])
      for (const side of [-1, 1]) {
        if (X - W / 2 > hw) continue;
        const x = side * X;
        T.p(
          "#3a0716",
          [
            x - W / 2,
            304,
            x - W / 2,
            232,
            x - W / 2 + 8,
            214,
            x,
            206,
            x + W / 2 - 8,
            214,
            x + W / 2,
            232,
            x + W / 2,
            304,
          ],
          "#e8b040",
          3.4,
        );
        T.g(x, 258, W * 0.6, "#ffcf7a", "80");
        for (let i = 0, N = Math.round(W / 25); i < N; i++) {
          const z = x + (i - (N - 1) / 2) * 24;
          const q = c();
          drawStickman(T, z, 266 + (i % 2) * 5, 9.5, {
            bust: 1,
            top: ["#5a3a9a", "#1f5a8a", "#e8e0d0", "#2a7a5a"][Math.floor(q * 4)],
            crown: i % 2 === 0,
            hair: i % 2 ? "#e9e2d6" : 0,
            look: -side * 0.6,
            mark: "#ffd55a",
          });
        }
        T.b(x - W / 2 - 5, 296, W + 10, 7, 2, G, "#3a1408", 2.2);
        T.b(x - W / 2 - 5, 326, W + 10, 8, 2, G, "#3a1408", 2.2);
        for (let z = x - W / 2 + 4; z < x + W / 2; z += 10) T.e(z, 314.5, 3.6, 11, "#ffe9b0", "#3a1408", 1.6);
        T.p("#b3152f", [x - 13, 334, x + 13, 334, x + 13, 372, x, 384, x - 13, 372], "#3a1408", 2);
        drawCrown(T, x, 362, 18);
      }
    /* rideaux de velours et cantonnière */
    for (const side of [-1, 1]) {
      const e = Math.max(196, hw);
      T.p(
        T.h(side * (e - 34), side * e, "#7e0f28", "#c4203e", "#6a0c22"),
        [
          side * e,
          60,
          side * (e - 46),
          60,
          side * (e - 40),
          220,
          side * (e - 14),
          300,
          side * (e - 26),
          440,
          side * e,
          440,
        ],
        "#2a0610",
        2.6,
      );
      for (let i = 1; i < 4; i++)
        T.q("#4a081a", 2, [side * (e - i * 11), 74, side * (e - i * 9), 190, side * (e - i * 3.6), 300]);
      T.b(side * (e - 9) - 14, 294, 28, 10, 4, G, "#3a1408", 2);
      T.l("#e8b040", 3, [side * (e - 14), 304, side * (e - 14), 326]);
      T.p(
        "#ffd55a",
        [side * (e - 14) - 5, 326, side * (e - 14) + 5, 326, side * (e - 14) + 7, 344, side * (e - 14) - 7, 344],
        "#3a1408",
        1.6,
      );
    }
    T.r(-hw, 0, 2 * hw, 78, "#7e0f28");
    for (let k = -Math.ceil(hw / 98); k <= hw / 98; k++) {
      const x = k * 98;
      T.q("#2a0610", 2.6, [x - 49, 74, x, 128, x + 49, 74], T.v(70, 104, "#c4203e", "#7e0f28"));
      T.q("#5a0a1e", 1.8, [x - 32, 74, x, 108, x + 32, 74]);
      T.q("#e8b040", 3.4, [x - 48, 78, x, 131, x + 48, 78]);
      T.e(x + 49, 78, 6.5, 6.5, "#ffd55a", "#3a1408", 2);
      T.p("#ffd55a", [x + 45, 84, x + 53, 84, x + 56, 104, x + 42, 104], "#3a1408", 1.8);
    }
    T.b(-hw - 4, 64, 2 * hw + 8, 9, 2, G, "#3a1408", 2.2);
    /* cartouche du nom */
    if (V.nm) {
      const y = V.sy;
      T.q(
        "#3a1408",
        2.6,
        [
          -94,
          y,
          -102,
          y - 17,
          -84,
          y - 15,
          0,
          y - 24,
          84,
          y - 15,
          102,
          y - 17,
          94,
          y,
          102,
          y + 17,
          84,
          y + 15,
          0,
          y + 24,
          -84,
          y + 15,
          -102,
          y + 17,
          -94,
          y,
        ],
        G,
      );
      T.q(
        "#3a1408",
        1.4,
        [
          -84,
          y,
          -84,
          y - 11,
          -70,
          y - 11,
          0,
          y - 17,
          70,
          y - 11,
          84,
          y - 11,
          84,
          y,
          84,
          y + 11,
          70,
          y + 11,
          0,
          y + 17,
          -70,
          y + 11,
          -84,
          y + 11,
          -84,
          y,
        ],
        "#8a1430",
      );
      T.t(0, y + 1, 15.5, V.name, "#ffe9a8", { max: 142, sp: 0.6 });
    }
    /* estrade et trône */
    for (let i = 0; i < 4; i++) {
      T.b(
        -92 - i * 15,
        410 + i * 17,
        184 + i * 30,
        18,
        2,
        T.v(410 + i * 17, 428 + i * 17, "#fff6e6", "#c9b09a"),
        "#3a1408",
        2.4,
      );
      T.r(-92 - i * 15, 410 + i * 17, 184 + i * 30, 3, "#ffd055");
    }
    T.p(T.v(404, 480, "#e0263f", "#9a1230"), [-34, 410, 34, 410, 50, 480, -50, 480], "#3a1408", 2);
    for (const side of [-1, 1]) T.l("#ffd055", 2.4, [side * 30, 411, side * 45, 480]);
    T.in(0, 0, () => {
      T.q("#3a1408", 3, [-40, 412, -46, 340, -38, 316, -30, 292, 0, 282, 30, 292, 38, 316, 46, 340, 40, 412], G);
      T.q(
        "#3a1408",
        2,
        [-29, 392, -33, 340, -27, 322, -20, 304, 0, 297, 20, 304, 27, 322, 33, 340, 29, 392],
        T.v(297, 392, "#e0263f", "#7e0f28"),
      );
      for (const [x, y] of [
        [-14, 326],
        [14, 326],
        [0, 344],
        [-15, 362],
        [15, 362],
        [0, 380],
      ])
        T.e(x, y, 2.6, 2.6, "#ffd055", "#3a1408", 1);
      for (const side of [-1, 1]) {
        T.b(side * 45 - 9, 368, 18, 11, 5, G, "#3a1408", 2.4);
        T.b(side * 45 - 6, 378, 12, 34, 2, "#d8973a", "#3a1408", 2.2);
        T.e(side * 39, 306, 7, 7, "#e0263f", "#3a1408", 2);
      }
      T.b(-38, 390, 76, 15, 5, "#c4203e", "#3a1408", 2.4);
    });
    T.g(0, 380, 170, "#ffe0a0", "59");
  },
  dark(circle, V) {
    const gradient = V.d.createRadialGradient(0, 430, 200, 0, 430, Math.max(620, V.hw));
    gradient.addColorStop(0, "#1a040a00");
    gradient.addColorStop(1, "#1a040a80");
    circle.r(-V.hw, 0, 2 * V.hw, V.bot, gradient);
  },
  ring: {
    x: 330,
    edge: "#ffd055",
    skirt: "#7e0f28",
    mat: ["#c9a07a", "#fff3dc", "#efd6b4", "#b98a5c"],
    deco(T, V, X, F) {
      /* damier de marbre rouge et ivoire, joints d'or */
      const list = [0.98];
      while (list[list.length - 1] < 3) list.push(1 / (1 / list[list.length - 1] - 0.062));
      for (let i = 0; i < list.length - 1; i++)
        for (let k = -8; k < 8; k++) {
          if ((k + i) % 2) {
            T.p(
              "#8a1430e6",
              [
                ...projectFloor(k * 46, list[i]),
                ...projectFloor(k * 46 + 46, list[i]),
                ...projectFloor(k * 46 + 46, list[i + 1]),
                ...projectFloor(k * 46, list[i + 1]),
              ],
              "#e8b040",
              1.4,
            );
          }
        }
      for (const side of [-1, 1])
        T.p(
          "#ffd055",
          [
            ...projectFloor(side * X, 1),
            ...projectFloor(side * X * 0.95, 1),
            ...projectFloor(side * X * 0.95, F),
            ...projectFloor(side * X, F),
          ],
          "#7a4a10",
          1.6,
        );
      T.g(0, 660, 270, "#fff3d0", "8c", 0.55);
    },
    logo(T) {
      const list = [];
      for (let i = 0; i < 64; i++)
        list.push(
          Math.cos((i * Math.PI) / 32) * [156, 122, 138, 122][i % 4],
          Math.sin((i * Math.PI) / 32) * [156, 122, 138, 122][i % 4],
        );
      T.p(
        "#6a3a0c",
        list.map((v, index) => (index % 2 ? v + 14 : v)),
      );
      T.p(T.v(-150, 150, "#fff6cc", "#ffd055", "#c07a1c"), list, "#6a3a0c", 3);
      T.e(0, 0, 112, 112, "#6a3a0c");
      T.e(0, 0, 108, 108, T.v(-108, 108, "#d42a46", "#7e0f28"));
      T.e(0, 0, 96, 96, 0, "#ffd055", 4);
      drawCrown(T, 0, -14, 74);
      T.t(0, 40, 56, "SWB", "#ffe9a8", { sk: -0.16 });
    },
    ropes: [
      ["velours", "#c4203e", "#ff8a96", 17],
      ["velours", "#c4203e", "#ff8a96", 17],
      ["velours", "#c4203e", "#ff8a96", 17],
    ],
    post(T, k) {
      const G = T.h(-10, 10, "#8a4f14", "#fff0b8", "#ffc93c", "#8a4f14");
      T.b(-15, 474, 30, 16, 3, G, "#2a1006", 2.6);
      T.b(-9, 322, 18, 154, 4, G, "#2a1006", 2.6);
      T.b(-13, 312, 26, 12, 4, G, "#2a1006", 2.4);
      for (const y of [343, 398, 453]) {
        T.b(-13, y - 7, 26, 14, 6, G, "#2a1006", 2.2);
        T.l("#2a1006", 9, [-k * 12, y, -k * 20, y + 2]);
        T.l("#ffd055", 6, [-k * 12, y, -k * 20, y + 2]);
        T.e(0, y, 3.2, 3.2, "#e0263f", "#2a1006", 1.2);
      }
      drawCrown(T, 0, 313, 30);
    },
  },
  live(T, V, t) {
    const { d: pen, hw } = V;
    /* la couronne flotte au-dessus du trône : elle t'attend */
    const y = 292 + Math.sin(t / 900) * 5;
    V.spr(0, y - 16, 66, "#fff0b0", 0.85);
    drawCrown(T, 0, y, 56);
    drawGlint(T, -20 + ((t / 24) % 60), y - 16, 15, pulseAt(t, 2600, 0, 0.22));
    /* gardes royaux */
    for (const side of [-1, 1]) {
      const s = Math.sin(t / 1500 + side) * 0.7;
      T.l("#2a1006", 6, [side * 112, 352, side * 112, 478]);
      T.l("#e8b040", 3.4, [side * 112, 352, side * 112, 478]);
      T.p("#f3eee4", [side * 112 - 6, 354, side * 112, 334, side * 112 + 6, 354], "#2a1006", 2);
      drawStickman(T, side * 138, 384 + s, 17, {
        ink: "#1a0a10",
        top: "#d42a46",
        mark: "#ffd055",
        pants: "#1d1a2a",
        shoe: "#1d1a2a",
        bear: 1,
        glove: "#ffd055",
        fist: 0.48,
        look: -side * 0.2,
        arms:
          side > 0 ? [-1.25, 1.5, -1.5, 1.1, 1.15, 1.75, 0.85, 2.5] : [-1.15, 1.75, -0.85, 2.5, 1.25, 1.5, 1.5, 1.1],
        blink: (t + side * 900) % 5100 < 130,
      });
    }
    /* lustres */
    for (let i = 0; 112 + i * 199 < hw + 30; i++)
      for (const side of [-1, 1]) {
        const x = side * (112 + i * 199);
        const Y = 178;
        T.l("#3a1408", 2.4, [x, 96, x, Y - 14]);
        V.spr(x, Y, 58, "#ffd98a", 0.8 + 0.1 * Math.sin(t / 170 + x));
        T.q("#3a1408", 5.4, [x - 26, Y - 4, x, Y + 22, x + 26, Y - 4]);
        T.q("#ffd055", 3, [x - 26, Y - 4, x, Y + 22, x + 26, Y - 4]);
        T.b(x - 5, Y - 16, 10, 26, 4, "#ffd055", "#3a1408", 2);
        for (const m of [-26, -13, 0, 13, 26]) {
          T.r(x + m - 2, Y - 13 + (m ? 0 : -8), 4, 9, "#fffaf0");
          drawFlame(T, x + m, Y - 13 + (m ? 0 : -8), 5.4, t + m * 60, ["#ffb03a", "#fff6cc"]);
          T.p(
            "#e6f6ff",
            [
              x + m - 2.4,
              Y + 10 - Math.abs(m) * 0.3,
              x + m,
              Y + 6 - Math.abs(m) * 0.3,
              x + m + 2.4,
              Y + 10 - Math.abs(m) * 0.3,
              x + m,
              Y + 18 - Math.abs(m) * 0.3,
            ],
            "#7a9ab8",
            0.8,
          );
        }
        drawGlint(
          T,
          x + ((i + 1) * 13 * (Math.floor(t / 1900) % 3) - 13),
          Y + 9,
          10,
          pulseAt(t, 1900, side * 500, 0.2),
        );
      }
    /* le chat a trouvé son coussin, et sa couronne */
    T.b(-107, 424, 38, 12, 6, "#5a3a9a", "#2a1006", 2.2);
    T.e(-107, 430, 3, 3, "#ffd055");
    T.e(-69, 430, 3, 3, "#ffd055");
    T.b(-101, 436, 26, 34, 2, "#d8973a", "#2a1006", 2.2);
    drawCat(T, -88, 425, 10.5, { t, crown: 1, ink: "#0a0508" });
    /* poussière d'or */
    for (let i = 0; i < 16; i++) {
      const s = (t / (7600 + i * 330) + i * 0.157) % 1;
      pen.globalAlpha = Math.sin(s * Math.PI) * (0.55 + 0.45 * Math.sin(t / 210 + i));
      T.e(((i * 79) % Math.round(2 * hw)) - hw + Math.sin(t / 1100 + i) * 12, 110 + s * 340, 1.6, 1.6, "#ffe9a8");
    }
    pen.globalAlpha = 1;
  },
};
