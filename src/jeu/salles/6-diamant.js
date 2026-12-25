/* Rang Diamant */

HALLS[5] = {
  out: ["#3c7fe0", "#1c4bb0", "#dff6ff55"],
  back(T, V) {
    const { hw, rnd: rnd } = V;
    const cy = V.sy + 92;
    T.r(-hw, 0, 2 * hw, 480, "#12307f");
    /* parois taillées : triangles irréguliers, clairs vers la pierre centrale */
    const S = 62;
    const nx = Math.ceil(hw / S) + 1;
    const list = [];
    for (let i = 0; i <= 8; i++) {
      const list2 = [];
      for (let k = -nx; k <= nx; k++)
        list2.push([(k + (i % 2) * 0.5) * S + (rnd() - 0.5) * 34, i * 58 + (rnd() - 0.5) * 30 - 10]);
      list.push(list2);
    }
    const face = (a, b, e) => {
      const x = (a[0] + b[0] + e[0]) / 3;
      const y = (a[1] + b[1] + e[1]) / 3;
      const l = Math.max(0, 1 - Math.hypot(x * 0.9, y - cy) / 330);
      const v = Math.min(
        1,
        Math.max(0, l * 0.85 + (rnd() - 0.5) * 0.34 + (b[0] > a[0] === e[1] > a[1] ? 0.05 : -0.05)),
      );
      const mixHexColors2 =
        v < 0.5 ? mixHexColors("#0d2468", "#2f77e0", v * 2) : mixHexColors("#2f77e0", "#c4ecff", (v - 0.5) * 2);
      T.p(mixHexColors2, [...a, ...b, ...e], mixHexColors2, 0.8);
      T.p(0, [...a, ...b, ...e], v > 0.55 ? "#ffffff70" : "#8fd0ff2e", 0.9);
    };
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < list[i].length - 1; j++) {
        const o = i % 2;
        face(list[i][j], list[i][j + 1], list[i + 1][j + o]);
        if (list[i + 1][j + o + 1]) {
          face(list[i + 1][j + o], list[i + 1][j + o + 1], list[i][j + 1]);
        }
      }
    /* la lumière se décompose */
    const list2 = ["#ff6a7a", "#ffb35a", "#fff27a", "#7dffb0", "#6ad0ff", "#b58aff"];
    for (const side of [-1, 1])
      list2.forEach((o, index) =>
        T.p(T.h(side * 30, side * 330, o + "80", o + "10"), [
          side * 26,
          cy + 2,
          side * 420,
          cy + 40 + index * 17,
          side * 420,
          cy + 57 + index * 17,
        ]),
      );
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 + 0.12;
      T.p("#ffffff1c", [
        0,
        cy,
        Math.cos(a) * 520,
        cy + Math.sin(a) * 520,
        Math.cos(a + 0.1) * 520,
        cy + Math.sin(a + 0.1) * 520,
      ]);
    }
    T.g(0, cy, 150, "#e9f9ff", "c8");
    /* stalactites */
    for (const [x, w, h, r] of [
      [-150, 26, 150, 0.12],
      [-104, 15, 108, 0.04],
      [-190, 24, 200, 0.05],
      [158, 24, 158, -0.1],
      [112, 14, 112, -0.05],
      [194, 25, 206, -0.04],
      [-268, 30, 190, 0],
      [276, 32, 170, 0],
      [-360, 24, 130, 0.1],
      [372, 26, 150, -0.1],
      [-470, 34, 200, 0],
      [480, 30, 180, 0],
    ])
      T.in(x, 0, () => drawCrystalShard(T, 0, 0, w, h, 0), Math.PI + r);
    /* terrasses de cristal et public */
    for (let i = 0; i < 4; i++) {
      const y0 = 372 + i * 24;
      const list = [];
      for (let k = -nx - 1; k <= nx + 1; k++) list.push(k * 66 + (i % 2) * 33, y0 - (k & 1 ? 9 : 0) - Math.abs(k) * 5);
      const at = (x) => {
        for (let k = 2; k < list.length; k += 2)
          if (x <= list[k])
            return list[k - 1] + ((list[k + 1] - list[k - 1]) * (x - list[k - 2])) / (list[k] - list[k - 2]);
        return y0;
      };
      drawSpectators(T, -hw, hw, (x) => at(x) - 13, 5.6 + i * 0.5, {
        rnd: rnd,
        pal: ["#143a92", "#1d50b8", "#3a78dc", "#0f2a70", "#5a5fd0"],
        skin: ["#dff2ff", "#b5daf8", "#f2fbff"],
        up: 0.12,
        arm: "#b5daf8",
        skip: (x) => Math.abs(x) > hw + 9,
      });
      T.p(T.v(y0 - 14, y0 + 30, "#cdeeffd9", "#3c7fe0f2"), [...list, nx * 80, 480, -nx * 80, 480], "#0b1c52", 2);
      T.l("#ffffff", 1.6, list);
      for (let k = 0; k < list.length; k += 2) T.l("#ffffff66", 1, [list[k], list[k + 1], list[k] + 10, y0 + 24]);
    }
    /* grands cristaux de chaque côté */
    for (const [x, y, w, h, r] of [
      [-214, 486, 34, 300, 0.1],
      [214, 486, 34, 290, -0.1],
      [-168, 486, 27, 208, -0.02],
      [170, 486, 27, 222, 0.03],
      [-128, 484, 17, 116, 0.1],
      [130, 484, 17, 124, -0.09],
      [-300, 486, 46, 260, 0.05],
      [306, 486, 44, 250, -0.06],
      [-410, 486, 40, 330, 0.08],
      [420, 486, 42, 320, -0.08],
      [-520, 486, 46, 230, 0],
      [540, 486, 48, 240, 0],
    ])
      drawCrystalShard(T, x, y, w, h, r);
    T.g(0, 396, 170, "#dff6ff", "5c");
    /* nom gravé */
    if (V.nm) {
      const y = V.sy;
      T.p(
        T.v(y - 17, y + 17, "#ffffffe6", "#a9dcffd9"),
        [-86, y, -70, y - 17, 70, y - 17, 86, y, 70, y + 17, -70, y + 17],
        "#0b1c52",
        2.6,
      );
      T.p("#ffffff99", [-86, y, -70, y - 17, -62, y]);
      T.t(0, y + 1, 20, V.name, "#1d3f9c", { sp: 5, hi: "#ffffff", dy: 1.4, max: 130 });
    }
  },
  dark(circle, V) {
    const gradient = V.d.createRadialGradient(0, 420, 200, 0, 420, Math.max(620, V.hw));
    gradient.addColorStop(0, "#050f3c00");
    gradient.addColorStop(1, "#050f3c80");
    circle.r(-V.hw, 0, 2 * V.hw, V.bot, gradient);
  },
  ring: {
    x: 330,
    edge: "#e4f7ff",
    skirt: "#1c4bb0",
    mat: ["#2a63cf", "#a9dcff", "#5b9ff0", "#2453b8"],
    deco(T, V, X, F) {
      const rnd = V.rnd;
      const list = [];
      for (let i = 0; i <= 7; i++) {
        const list2 = [];
        for (let k = -5; k <= 5; k++)
          list2.push(
            projectFloor((k + (i % 2) * 0.5) * 82 + (rnd() - 0.5) * 30, 0.98 + i * 0.27 + (rnd() - 0.5) * 0.08),
          );
        list.push(list2);
      }
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 10; j++)
          for (const q of [
            [list[i][j], list[i][j + 1], list[i + 1][j + (i % 2)]],
            [list[i + 1][j + (i % 2)], list[i + 1][j + (i % 2) + 1], list[i][j + 1]],
          ]) {
            if (q[1]) {
              T.p(
                ["#ffffff24", "#ffffff0a", "#0b2a8026", "#0b2a8010", "#ffffff40"][Math.floor(rnd() * 5)],
                q.flat(),
                "#ffffff4d",
                1,
              );
            }
          }
      /* reflet de la grande pierre */
      T.p(T.v(486, 640, "#ffffff70", "#ffffff00"), [-58, 484, 58, 484, 96, 560, 0, 700, -96, 560]);
      T.g(0, 660, 260, "#ffffff", "66", 0.55);
    },
    logo(T) {
      const q = (r, o = 0) =>
        [...Array(8)].flatMap((_, index) => [
          Math.cos(((index + 0.5) * Math.PI) / 4 + o) * r,
          Math.sin(((index + 0.5) * Math.PI) / 4 + o) * r,
        ]);
      T.p(
        "#123489",
        q(120).map((v, index) => (index % 2 ? v + 16 : v)),
      );
      T.p(T.v(-116, 116, "#ffffff", "#9cd6ff", "#3a78dc"), q(120), "#123489", 3);
      const a = q(120);
      const b = q(84);
      for (let i = 0; i < 8; i++)
        T.p(
          ["#ffffff66", "#12348933", "#ffffff33", "#1234891a"][i % 4],
          [
            a[2 * i],
            a[2 * i + 1],
            a[(2 * i + 2) % 16],
            a[(2 * i + 3) % 16],
            b[(2 * i + 2) % 16],
            b[(2 * i + 3) % 16],
            b[2 * i],
            b[2 * i + 1],
          ],
          "#ffffffaa",
          1.6,
        );
      T.p(T.v(-84, 84, "#2f6fe0", "#173f9e"), b, "#ffffff", 3);
      T.t(0, 6, 68, "SWB", "#ffffff", { sk: -0.16 });
    },
    ropes: [
      ["perles", "#bfe9ff", "#1c4bb0"],
      ["perles", "#ffffff", "#1c4bb0"],
      ["perles", "#bfe9ff", "#1c4bb0"],
    ],
    post(T, k) {
      drawCrystalShard(T, 0, 490, 15, 196, 0, { n: 0.88 });
      drawCrystalShard(T, -k * 13, 490, 8, 62, -k * 0.2);
      drawCrystalShard(T, k * 12, 490, 8, 46, k * 0.24);
    },
  },
  live(T, V, t) {
    const { d: pen, hw } = V;
    const cy = V.sy + 92 + Math.sin(t / 1500) * 4;
    const W = 70;
    /* le diamant : table, couronne, culasse ; les facettes s'allument tour à tour */
    T.in(0, cy, () => {
      const top = [-W * 0.55, -W * 0.52, -W * 0.2, -W * 0.52, W * 0.2, -W * 0.52, W * 0.55, -W * 0.52];
      const mid = [-W, -W * 0.14, -W * 0.42, -W * 0.14, 0, -W * 0.14, W * 0.42, -W * 0.14, W, -W * 0.14];
      const tip = [0, W * 0.86];
      const P = (a, k) => [a[2 * k], a[2 * k + 1]];
      const col = (n) => {
        const v = 0.5 + 0.5 * Math.sin(t / 700 + n * 1.9);
        return mixHexColors("#4f9cf5", "#ffffff", v * 0.95);
      };
      T.p("#0b1c52", [...P(top, 0), ...P(top, 3), ...P(mid, 4), ...tip, ...P(mid, 0)], "#0b1c52", 6);
      const list = [
        [P(top, 0), P(mid, 0), P(mid, 1)],
        [P(top, 0), P(top, 1), P(mid, 1)],
        [P(top, 1), P(mid, 1), P(mid, 2)],
        [P(top, 1), P(top, 2), P(mid, 2)],
        [P(top, 2), P(mid, 2), P(mid, 3)],
        [P(top, 2), P(top, 3), P(mid, 3)],
        [P(top, 3), P(mid, 3), P(mid, 4)],
        [P(mid, 0), P(mid, 1), tip],
        [P(mid, 1), P(mid, 2), tip],
        [P(mid, 2), P(mid, 3), tip],
        [P(mid, 3), P(mid, 4), tip],
      ];
      list.forEach((f, index) => T.p(col(index), f.flat(), "#ffffff", 1.2));
    });
    for (const [x, y, n] of [
      [-52, -30, 0],
      [40, -34, 700],
      [0, 30, 1500],
      [-20, -8, 2300],
    ])
      drawGlint(T, x, cy + y, 20, pulseAt(t, 3000, n, 0.16));
    /* éclats sur les parois, poussière de glace */
    for (let i = 0; i < 12; i++)
      drawGlint(T, ((i * 97) % (2 * hw)) - hw, 92 + ((i * 61) % 300), 8 + (i % 3) * 4, pulseAt(t, 4200, i * 911, 0.09));
    for (let i = 0; i < 16; i++) {
      const s = (t / (9000 + i * 300) + i * 0.137) % 1;
      pen.globalAlpha = 0.8 * Math.sin(s * Math.PI);
      T.p("#ffffff", [
        ((i * 83) % (2 * hw)) - hw + Math.sin(t / 1300 + i) * 9,
        100 + s * 330,
        ((i * 83) % (2 * hw)) - hw + 2 + Math.sin(t / 1300 + i) * 9,
        103 + s * 330,
        ((i * 83) % (2 * hw)) - hw + Math.sin(t / 1300 + i) * 9,
        106 + s * 330,
        ((i * 83) % (2 * hw)) - hw - 2 + Math.sin(t / 1300 + i) * 9,
        103 + s * 330,
      ]);
    }
    pen.globalAlpha = 1;
    drawCat(T, -104, 438, 10, { t, col: "#17204a", ink: "#070d2a", eye: "#bff0ff", chest: "#27356e" });
  },
};
