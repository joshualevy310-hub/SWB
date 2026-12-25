/* Rang Légendaire */

HALLS[7] = {
  out: ["#8878b4", "#4a3b75", "#2a1b5077"],
  back(T, V) {
    const { hw, rnd: c, d } = V;
    const oy = 104;
    T.r(-hw, 0, 2 * hw, 480, T.v(0, 480, "#1a1036", "#33225e", "#2a1b50"));
    /* coupole à caissons, percée d'un oculus */
    T.clip([-hw, 0, hw, 0, hw, 214, -hw, 214], () => {
      const R = (n) => [48 * 1.42 ** n, 17 * 1.5 ** n];
      for (let i = 9; i >= 0; i--) {
        const [a, b] = R(i + 1);
        const v = Math.min(1, i / 6);
        T.e(0, oy, a, b, mixHexColors("#b7a4e6", "#33225e", v), "#160d2e", 2);
      }
      for (let i = 0; i < 9; i++) {
        const [a0, b0] = R(i + 0.16);
        const [a1, b1] = R(i + 0.86);
        for (let j = 0; j < 28; j++) {
          const p = (z, a, b) => [Math.cos(z) * a, oy + Math.sin(z) * b];
          const z0 = ((j + 0.12) * Math.PI) / 14;
          const z1 = ((j + 0.88) * Math.PI) / 14;
          const q = [...p(z0, a0, b0), ...p(z1, a0, b0), ...p(z1, a1, b1), ...p(z0, a1, b1)];
          T.p(mixHexColors("#7a66b0", "#1f1440", Math.min(1, i / 5)), q, "#160d2e", 1.4);
          T.l("#ffffff38", 1.1, [q[4], q[5], q[6], q[7]]);
        }
      }
      T.g(0, oy, 150, "#e9dcff", "99", 0.6);
      T.e(0, oy, 48, 17, "#fbf6ff", "#160d2e", 3);
      T.e(0, oy, 41, 13, T.v(oy - 13, oy + 13, "#bfa8ff", "#ffffff"));
    });
    /* fond : nuit étoilée entre les colonnes */
    T.r(-hw, 240, 2 * hw, 200, T.v(240, 440, "#1c1142", "#5b3aa6", "#a77be0"));
    for (let i = 0; i < hw / 2; i++)
      T.e(
        (c() * 2 - 1) * hw,
        240 + c() * 170,
        0.5 + c(),
        0.5 + c(),
        "#ffffff" + ["55", "99", "ee"][Math.floor(c() * 3)],
      );
    for (let i = 0; i < hw / 22; i++)
      T.p("#3b2578", [-hw + i * 44 - 30, 440, -hw + i * 44 + c() * 20, 384 - c() * 36, -hw + i * 44 + 46, 440]);
    /* colonnes, statues colossales des légendes */
    const statue = (x, m) => {
      const s = 27;
      const y = 296;
      const L = {
        ink: "#160d2e",
        skin: "#c6b9e6",
        top: "#9a8bc6",
        pants: "#7d6cae",
        shoe: "#a99bce",
        glove: "#dcd2f2",
        fist: 0.62,
        face: 0,
      };
      T.b(
        x - 38,
        414,
        76,
        40,
        2,
        T.h(x - 38, x + 38, STONE_COLORS[2], STONE_COLORS[1], STONE_COLORS[2]),
        "#160d2e",
        2.6,
      );
      T.b(x - 43, 406, 86, 11, 2, STONE_COLORS[0], "#160d2e", 2.4);
      T.in(x, 0, () => {
        if (m === 0) {
          drawStickman(T, 0, y + 10, s, { ...L, arms: [-1.25, 1.75, -0.62, 0.62, 1.25, 1.75, 0.72, 0.4] });
        } else if (m === 1) {
          drawStickman(T, 0, y + 10, s, { ...L, behind: 1, arms: [-1.25, 0.4, -1.05, -1, 1.2, 1.8, 0.75, 2.4] });
        } else {
          drawStickman(T, 0, y + 10, s, { ...L, arms: [-1.2, 1.7, -0.5, 1.9, 1.2, 1.7, 0.5, 1.9] });
        }
        T.e(-0.32 * s, y + 8, 4, 2.2, "#4a3b75");
        T.e(0.32 * s, y + 8, 4, 2.2, "#4a3b75");
        T.l("#4a3b75", 2.4, [-7, y + 23, 7, y + 23]);
        drawBelt(T, 0, y + 10 + 2.25 * s, 23, "#ffd98a", "#160d2e", "#5a4596");
        /* couronne de laurier, fissures du temps */
        for (const side of [-1, 1])
          for (let i = 0; i < 5; i++)
            T.in(
              side * s * (0.98 - 0.1 * i * i * 0.4),
              y + 6 - i * 7,
              () => T.e(0, 0, 6, 2.8, "#ffd98a", "#6a4418", 1.1),
              side * (-0.9 - i * 0.2),
            );
        T.p("#ffffff55", [-20, y - 2, -12, y - 12, -6, y - 14, -14, y + 2]);
        drawCrack(T, c, 10, y + 44, 4, 8, 1.4, "#33265c", 1.3);
      });
      T.t(x, 434, 13, ["★", "★ ★ ★", "★ ★"][m], "#ffd98a");
    };
    for (let i = 0; i * 200 < hw + 120; i++)
      for (const k of i ? [-1, 1] : [1]) {
        if (i) {
        }
        drawColumn(T, k * (82 + i * 210) * 1, 240, 448, 26);
        if (i === 0) {
          drawColumn(T, -82, 240, 448, 26);
        }
        drawColumn(T, k * (188 + i * 210), 240, 448, 26);
        if (i === 0) {
          drawColumn(T, -188, 240, 448, 26);
        }
        statue(k * (135 + i * 210), i % 2 ? 2 : 1);
        if (i === 0) {
          statue(-135, 0);
        }
      }
    /* autel du fond : les ailes de la victoire */
    T.in(0, 304, () => {
      for (const side of [-1, 1])
        for (let i = 0; i < 5; i++)
          T.q(
            "#160d2e",
            1.8,
            [
              side * 12,
              8 - i * 2,
              side * (34 + i * 3),
              2 - i * 12,
              side * (58 - i * 3),
              -8 - i * 11,
              side * (38 - i * 2),
              8 - i * 6,
              side * 12,
              14 - i * 2,
            ],
            ["#8f7cc4", "#a593d6", "#bbaae6", "#d2c5f3", "#ece4fb"][i],
          );
      drawBelt(T, 0, 8, 30, "#ffd98a", "#160d2e", "#7a4bd0");
    });
    /* entablement et inscription gravée */
    T.r(-hw, 204, 2 * hw, 36, T.v(204, 240, "#f1eafb", "#a99bce"));
    T.r(-hw, 198, 2 * hw, 8, STONE_COLORS[0]);
    T.l("#160d2e", 2.6, [-hw, 198, hw, 198]);
    T.l("#160d2e", 2, [-hw, 206, hw, 206]);
    T.l("#160d2e", 2.6, [-hw, 240, hw, 240]);
    for (let x = -Math.ceil(hw / 15) * 15; x < hw; x += 15) T.r(x, 206, 7, 5, "#6c5c9988");
    for (const side of [-1, 1])
      for (let x = 118; x < hw; x += 34)
        T.p("#8a7ab8", [side * x, 219, side * x + 7, 225, side * x, 231, side * x - 7, 225]);
    drawCrack(T, c, 104, 206, 5, 8, 1.2, "#4a3b75");
    /* marches */
    for (let i = 0; i < 3; i++) {
      T.r(-hw, 446 + i * 12, 2 * hw, 13, T.v(446 + i * 12, 459 + i * 12, "#d6cbee", "#8878b4"));
      T.l("#160d2e", 1.8, [-hw, 446 + i * 12, hw, 446 + i * 12]);
    }
    /* rayon de l'oculus */
    d.save();
    d.globalCompositeOperation = "lighter";
    T.k(0, oy, 40, 0, 500, 120, "#cdb8ff", "70");
    d.restore();
    if (V.nm) {
      T.t(4, 225, 20, V.name, "#3f2a7c", { sp: 9, hi: "#ffffff", dy: 1.8, max: 190 });
    }
    T.g(0, 385, 150, "#d9c8ff", "55");
  },
  dark(circle, V) {
    const gradient = V.d.createRadialGradient(0, 430, 180, 0, 430, Math.max(580, V.hw));
    gradient.addColorStop(0, "#0d062400");
    gradient.addColorStop(1, "#0d062494");
    circle.r(-V.hw, 0, 2 * V.hw, V.bot, gradient);
  },
  ring: {
    x: 330,
    edge: "#f1eafb",
    skirt: "#6c5c99",
    mat: ["#7868a6", "#cfc3ec", "#9f90c9", "#5d4d8c"],
    deco(T, V, X, F) {
      const rnd = V.rnd;
      const fs = [0.98, 1.2, 1.5, 1.9, 2.45, 3];
      /* dalles de marbre veiné */
      for (let i = 0; i < 5; i++)
        for (let k = -4; k <= 3; k++) {
          const x = (k + (i % 2) * 0.5) * 84;
          const q = [
            ...projectFloor(x, fs[i]),
            ...projectFloor(x + 84, fs[i]),
            ...projectFloor(x + 84, fs[i + 1]),
            ...projectFloor(x, fs[i + 1]),
          ];
          T.p(["#ffffff1f", "#2a1b5024", "#ffffff0a", "#ffd98a12"][Math.floor(rnd() * 4)], q, "#3b2b6bb0", 1.8);
          T.l("#ffffff40", 1.2, [q[0], q[1] + 2, q[2], q[3] + 2]);
          if (rnd() < 0.6) {
            drawCrack(T, rnd, q[0] + (q[2] - q[0]) * rnd(), q[1] + 4, 5, 9 * fs[i], 0.9 + rnd(), "#ffffff30", 1.1);
          }
        }
      T.g(0, 655, 240, "#efe4ff", "99", 0.55);
    },
    logo(T) {
      T.e(0, 0, 124, 124, "#3b2b6b");
      T.e(0, 0, 120, 120, T.v(-120, 120, "#f6f0ff", "#b9aadd"));
      T.e(0, 0, 90, 90, "#4a3585", "#2a1b50", 3);
      for (let i = 0; i < 20; i++)
        T.in(0, 0, () => T.in(0, -105, () => T.e(0, 0, 13, 5.4, "#ffd98a", "#7a5420", 1.6), 0.45), (i * Math.PI) / 10);
      const list = [];
      for (let i = 0; i < 16; i++)
        list.push(Math.sin((i * Math.PI) / 8) * (i % 2 ? 40 : 88), -Math.cos((i * Math.PI) / 8) * (i % 2 ? 40 : 88));
      T.p("#6a50b4", list);
      T.t(0, 6, 60, "SWB", "#ffe9b8", { sk: -0.16, s: "#2a1b50", w: 5 });
    },
    ropes: [
      ["chaine", "#ffd98a", "#d6a14c", 9, 1.15],
      ["chaine", "#ffd98a", "#d6a14c", 9, 1.15],
      ["chaine", "#ffd98a", "#d6a14c", 9, 1.15],
    ],
    post(T) {
      drawColumn(T, 0, 322, 490, 18);
      for (const y of [343, 398, 453]) {
        T.b(-11.5, y - 5, 23, 10, 3, "#ffd98a", "#3a2410", 2);
        T.e(0, y, 2.4, 2.4, "#7a4bd0", "#3a2410", 1);
      }
      T.b(-10, 312, 20, 10, 3, "#ffd98a", "#3a2410", 2.2);
      T.e(0, 309, 8, 7, "#c9a1ff", "#3a2410", 2);
    },
  },
  live(T, V, t) {
    const { d: pen, hw } = V;
    /* poussière dans le rayon */
    for (let i = 0; i < 14; i++) {
      const s = (t / (8000 + i * 410) + i * 0.173) % 1;
      pen.globalAlpha = 0.8 * Math.sin(s * Math.PI);
      T.e(Math.sin(i * 7.3 + t / 2300) * (34 + 70 * (1 - s)), 430 - s * 300, 1.5, 1.5, "#fff3d6");
    }
    pen.globalAlpha = 1;
    /* vasques : flammes violettes */
    for (let i = 0; 82 + i * 210 < hw + 30; i++)
      for (const side of [-1, 1]) {
        const x = side * (82 + i * 210);
        V.spr(x, 326, 62, "#b07aff", 0.75 + 0.15 * Math.sin(t / 110 + x));
        drawFlame(T, x, 339, 23, t + x * 9, ["#7a3df0", "#c08cff", "#fbf0ff"]);
        T.p(
          T.h(x - 18, x + 18, "#8a5a24", "#ffe0a0", "#8a5a24"),
          [x - 18, 336, x + 18, 336, x + 10, 350, x + 4, 354, x + 4, 366, x - 4, 366, x - 4, 354, x - 10, 350],
          "#2a1608",
          2.2,
        );
      }
    /* les anciens : fantômes assis sur les marches */
    for (let i = 0; i < 6; i++) {
      const k = i % 2 ? 1 : -1;
      const x = k * (76 + Math.floor(i / 2) * 32);
      const y = 404 + Math.sin(t / 900 + i * 1.3) * 3.5;
      pen.globalAlpha = 0.5 + 0.2 * Math.sin(t / 1300 + i * 2);
      T.q(
        "#ffffffaa",
        1.6,
        [
          x - 11,
          y + 48,
          x - 15,
          y + 22,
          x - 9,
          y + 14,
          x,
          y + 9,
          x + 9,
          y + 14,
          x + 15,
          y + 22,
          x + 11,
          y + 48,
          x + 6,
          y + 40,
          x,
          y + 47,
          x - 6,
          y + 40,
          x - 11,
          y + 48,
        ],
        "#cbb4ff",
      );
      T.e(x, y, 11, 11, "#ece0ff", "#ffffffcc", 1.6);
      T.l(["#ffd98a", "#ff8a9a", "#8ad6ff"][i % 3], 3, [x - 10.6, y - 4, x + 10.6, y - 4]);
      T.e(x - 3.4 - k * 2.4, y + 1, 1.4, 2, "#3b2578");
      T.e(x + 3.4 - k * 2.4, y + 1, 1.4, 2, "#3b2578");
    }
    pen.globalAlpha = 1;
    drawCat(T, 118, 446, 10.5, { t, col: "#3a2a68", ink: "#160d2e", eye: "#ffe9a8", chest: "#54408c" });
  },
  over(T, V, t) {
    /* brume au ras du ring */
    const { d: pen, hw } = V;
    pen.globalAlpha = 0.34;
    for (let i = 0; i < 7; i++) {
      const w = 2 * hw + 300;
      const x = ((i * 173 + t / (46 + i * 7)) % w) - hw - 150;
      V.spr(x, 486 + (i % 3) * 12, 110, "#dccbff", 0.8);
    }
    pen.globalAlpha = 1;
  },
};
