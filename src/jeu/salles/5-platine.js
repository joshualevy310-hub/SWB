/* Rang Platine */

/* ========== 4 · PLATINE : le dôme de verre, l'arène connectée ========== */
HALLS[4] = {
  out: ["#06202b", "#0b3140", "#4fd6cb3a"],
  dome(V) {
    /* nœuds de la verrière géodésique */
    const RX = Math.max(300, V.hw * 1.06);
    const RY = 372;
    const Y = 420;
    const N = 8;
    const list = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 6.6) * (Math.PI / 2) * 0.98;
      const list2 = [];
      for (let k = -N; k <= N; k++) {
        const b = ((k + (i % 2) * 0.5) / N) * (Math.PI / 2) * 1.12;
        list2.push([RX * Math.cos(a) * Math.sin(b), Y - RY * Math.sin(a) - 46 * Math.cos(a) * Math.cos(b)]);
      }
      list.push(list2);
    }
    return list;
  },
  back(T, V) {
    const { hw, rnd: c, d } = V;
    const SKY = T.v(0, 430, "#04121f", "#0a3140", "#14606a", "#2f9a94");
    T.r(-hw, 0, 2 * hw, 480, SKY);
    for (let i = 0; i < hw / 2.6; i++)
      T.e(
        (c() * 2 - 1) * hw,
        c() * 300,
        0.5 + c() * 1.1,
        0.5 + c() * 1.1,
        "#e9fffb" + ["55", "99", "dd"][Math.floor(c() * 3)],
      );
    /* aurore */
    for (let i = 0; i < 3; i++) {
      const y = 120 + i * 52;
      for (let x = -hw; x < hw; x += 7) {
        const z = y + Math.sin(x / 62 + i * 2) * 26 + Math.sin(x / 23 + i) * 7;
        const h = 60 + 30 * Math.sin(x / 41 + i * 3);
        T.r(x, z - h, 7.4, h, T.v(z - h, z, "#5cf2d600", i === 1 ? "#8f9bff40" : "#5cf2d64a"));
      }
    }
    /* la ville derrière le verre */
    for (let i = 0; i < hw / 9; i++) {
      const x = -hw + i * 18;
      const h = 24 + c() * 78;
      T.r(x, 372 - h, 17, h + 60, i % 2 ? "#0b3a46" : "#0d4450");
      if (c() < 0.3) {
        T.r(x + 7, 372 - h - 14, 2, 14, "#0d4450");
      }
      for (let i = 0; i < h / 9; i++) {
        if (c() < 0.45) {
          T.r(x + 3 + Math.floor(c() * 4) * 3, 376 - h + i * 9, 2, 3, "#a8fff066");
        }
      }
    }
    /* verrière : triangles réguliers, la signature du dôme */
    const g = this.dome(V);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < g[i].length - 1; j++) {
        const a = g[i][j];
        const b = g[i][j + 1];
        const e = i % 2 ? g[i + 1][j + 1] : g[i + 1][j];
        const z = c();
        if (z < 0.2) {
          T.p("#c9fff626", [...a, ...b, ...e]);
        } else {
          if (z < 0.34) {
            T.p("#02101a4d", [...a, ...b, ...e]);
          }
        }
      }
    const net = (col, w) => {
      for (let i = 0; i < 7; i++) {
        T.l(col, w, g[i].flat());
        if (i < 6)
          for (let j = 0; j < g[i].length; j++) {
            const o = i % 2 ? [j, j + 1] : [j - 1, j];
            for (const n of o) {
              if (g[i + 1][n]) {
                T.l(col, w, [...g[i][j], ...g[i + 1][n]]);
              }
            }
          }
      }
    };
    net("#02121a", 5.4);
    net("#7fd9d0", 2.3);
    net("#e9fffb", 0.7);
    for (const q of g.slice(0, 5)) for (const [x, y] of q) T.e(x, y, 3.4, 3.4, "#d9fffa", "#02121a", 1.5);
    /* gradins en cercle, ceints d'écrans */
    const arc = (x, y0, b) => y0 - b * (x / 200) ** 2 * (200 / Math.max(200, hw * 0.8)) ** 2;
    for (let i = 0; i < 6; i++) {
      const y0 = 372 + i * 15;
      const b = 46 - i * 5;
      const u = 4.6 + i * 0.75;
      const list = [];
      for (let i = 0; i <= 24; i++) list.push(-hw + (i * hw) / 12, arc(-hw + (i * hw) / 12, y0 - 6, b));
      T.p(i % 2 ? "#0b2c38" : "#0e3440", [...list, hw, 480, -hw, 480]);
      T.l("#4fd6cb55", 1.2, list);
      drawSpectators(T, -hw, hw, (x) => arc(x, y0, b), u, {
        rnd: c,
        pal: ["#123f4d", "#1c5564", "#2a6f78", "#0c2f3c", "#2c4a72", "#5fa9a6"],
        skin: ["#6ba3a6", "#4f878d", "#8fc0bf"],
        up: 0.1,
        arm: "#4f878d",
      });
    }
    const list = [];
    for (let i = 0; i <= 24; i++) list.push(-hw + (i * hw) / 12, arc(-hw + (i * hw) / 12, 447, 20));
    T.p("#04141d", [...list, hw, 480, -hw, 480]);
    T.l(
      "#04141d",
      17,
      list.map((v, index) => (index % 2 ? v + 4 : v)),
    );
    V.arc = arc;
    /* cube d'écrans suspendu */
    const y = V.sy;
    for (const x of [-52, 52]) T.l("#02121a", 2.6, [x, 0, x, y - 14]);
    for (const side of [-1, 1])
      T.p(
        side < 0 ? "#0a2a38" : "#0d3341",
        [side * 78, y - 18, side * 108, y - 27, side * 108, y + 62, side * 78, y + 78],
        "#02121a",
        2.6,
      );
    T.b(-80, y - 20, 160, 100, 4, "#06202c", "#02121a", 3);
    T.b(-75, y - 15, 150, 90, 2, T.v(y - 15, y + 75, "#0f5b66", "#0a2c40"));
    T.r(-80, y - 20, 160, 3.4, "#7fd9d0");
    T.g(0, 380, 200, "#7ff5e6", "4d");
    /* bornes holographiques */
    for (const side of [-1, 1]) {
      T.b(side * 128 - 24, 440, 48, 9, 3, "#dff8f5", "#02121a", 2.4);
      T.b(side * 128 - 17, 449, 34, 30, 2, "#1b5663", "#02121a", 2.2);
      T.r(side * 128 - 17, 456, 34, 3, "#7ff5e6");
    }
  },
  dark(circle, V) {
    const gradient = V.d.createRadialGradient(0, 430, 170, 0, 430, Math.max(560, V.hw));
    gradient.addColorStop(0, "#010c1400");
    gradient.addColorStop(1, "#010c148a");
    circle.r(-V.hw, 0, 2 * V.hw, V.bot, gradient);
  },
  ring: {
    x: 330,
    edge: "#bff7ef",
    skirt: "#0a2c38",
    mat: ["#0d3a47", "#1f7d82", "#155763", "#0a2f3d"],
    deco(T, V, X, F) {
      /* dalle de verre : alvéoles lumineuses */
      for (let i = 0; i < 14; i++) {
        const f = 1 + i * 0.135;
        for (let k = -9; k <= 9; k++) {
          const x = (k + (i % 2) * 0.5) * 46;
          const w = 23;
          const list = [];
          for (const [a, b] of [
            [-1, 0.045],
            [0, 0],
            [1, 0.045],
            [1, 0.135],
            [0, 0.18],
            [-1, 0.135],
          ])
            list.push(...projectFloor(x + a * w, f + b));
          T.p(
            (k * 7 + i * 5) % 11 === 0 ? "#7ff5e62e" : (k * 3 + i) % 7 === 0 ? "#010c1433" : 0,
            list,
            "#7ff5e63d",
            1.1,
          );
        }
      }
      for (const side of [-1, 1]) {
        T.p("#7ff5e633", [
          ...projectFloor(side * X, 1),
          ...projectFloor(side * X * 0.9, 1),
          ...projectFloor(side * X * 0.9, F),
          ...projectFloor(side * X, F),
        ]);
        T.l("#e9fffb", 3, [...projectFloor(side * X * 0.95, 1), ...projectFloor(side * X * 0.95, F)]);
      }
      T.l("#e9fffb", 2, [...projectFloor(-X, 1.03), ...projectFloor(X, 1.03)]);
      T.g(0, 660, 260, "#b9fff4", "70", 0.55);
    },
    logo(T) {
      T.e(0, 0, 112, 112, "#06222e");
      T.g(0, 0, 150, "#7ff5e6", "80");
      T.e(0, 0, 112, 112, "#06222ee6");
      T.e(0, 0, 108, 108, 0, "#7ff5e6", 4);
      for (let i = 0; i < 48; i++) {
        const a = (i * Math.PI) / 24;
        const r = i % 4 ? 99 : 94;
        T.l("#d9fffa", 2.4, [Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * 104, Math.sin(a) * 104]);
      }
      T.e(0, 0, 84, 84, 0, "#7ff5e688", 2);
      T.t(0, 6, 72, "SWB", "#eafffc", { sk: -0.16 });
    },
    ropes: [
      ["laser", "#5cf2d6", "#fff"],
      ["laser", "#a7c4ff", "#fff"],
      ["laser", "#5cf2d6", "#fff"],
    ],
    post(T) {
      T.b(-13, 462, 26, 26, 4, "#dff8f5", "#02121a", 2.4);
      T.b(-9, 312, 18, 154, 9, T.h(-9, 9, "#2f9a94", "#d9fffa", "#4fd6cb"), "#02121a", 2.4);
      T.r(-3.4, 320, 3.4, 138, "#ffffff");
      for (const y of [343, 398, 453]) {
        T.b(-12, y - 7, 24, 14, 4, "#0d3a47", "#02121a", 2);
        T.e(0, y, 3.2, 3.2, "#eafffc");
      }
      T.b(-12, 306, 24, 9, 3, "#dff8f5", "#02121a", 2.2);
    },
  },
  live(T, V, t) {
    const { d: pen, hw } = V;
    const y = V.sy;
    const arc = V.arc || (V.arc = (x, a, b) => a - b * (x / 200) ** 2 * (200 / Math.max(200, hw * 0.8)) ** 2);
    /* écran du cube : nom, puis ralenti, puis la caméra trouve le chat */
    pen.save();
    pen.beginPath();
    pen.rect(-75, y - 15, 150, 90);
    pen.clip();
    const n = V.nm ? 0 : 1;
    if (V.nm) {
      T.t(0, y - 2, 19, V.name, "#eafffc", { max: 138, sp: 1 });
      T.r(-64, y + 12, 128, 1.6, "#7ff5e6");
    }
    const p = Math.floor(t / 4600) % 3;
    if (p === 0) {
      for (const side of [-1, 1])
        T.in(side * 34, y + 40, () => {
          T.b(-26, -20, 52, 40, 3, side < 0 ? "#1f5fd0" : "#d0343f", "#02121a", 1.6);
          return drawStickman(T, 0, -4, 9.5, {
            bust: 1,
            top: side < 0 ? "#123a86" : "#7e1522",
            look: -side * 0.6,
            arms: [-1.2, 1.5, -0.6, 0.5, 1.2, 1.5, 0.6, 0.5],
            glove: side < 0 ? "#4b9bff" : "#ff5a5f",
            fist: 0.5,
          });
        });
      T.t(0, y + 42, 15, "VS", "#ffffff", { s: "#02121a", w: 3 });
    } else if (p === 1) {
      for (let i = 0; i < 15; i++) {
        const h = 8 + 26 * Math.abs(Math.sin(t / 420 + i * 0.8) * Math.sin(i * 1.3 + 1));
        T.r(-66 + i * 9, y + 64 - h, 6, h, i % 5 === 2 ? "#a7c4ff" : "#7ff5e6");
      }
      T.l(
        "#ffffff",
        1.6,
        [...Array(16)].flatMap((_, index) => [-66 + index * 8.8, y + 34 + 9 * Math.sin(t / 380 + index * 0.7)]),
      );
    } else {
      drawCat(T, 0, y + 74, 19, { t, col: "#122b36", ink: "#02121a", eye: "#ffe27a" });
      T.l("#eafffc", 1.8, [-44, y + 22, -44, y + 16, -36, y + 16]);
      T.l("#eafffc", 1.8, [44, y + 22, 44, y + 16, 36, y + 16]);
      T.l("#eafffc", 1.8, [-44, y + 62, -44, y + 68, -36, y + 68]);
      T.l("#eafffc", 1.8, [44, y + 62, 44, y + 68, 36, y + 68]);
      T.e(-52, y + 20, 3, 3, t % 1000 < 550 ? "#ff4b4b" : "#5a1a20");
    }
    T.r(-75, y - 15 + ((t / 22) % 110) - 10, 150, 7, "#ffffff12");
    pen.restore();
    /* anneau de lumière */
    const z = y + 104;
    T.e(0, z, 118, 14, 0, "#02121a", 8);
    T.e(0, z, 118, 14, 0, "#4fd6cb", 4.6);
    T.e(0, z, 118, 14, 0, "#eafffc", 1.6);
    T.e(0, z, 118, 14, 0, "#ffffff", 5, t / 700, t / 700 + 0.8);
    T.e(0, z, 118, 14, 0, "#ffffff", 5, t / 700 + 3.14, t / 700 + 3.94);
    for (const side of [-1, 1]) T.l("#02121a", 1.6, [side * 76, y + 80, side * 104, z - 7]);
    /* bandeau d'écrans qui défile */
    for (let x = -Math.ceil(hw / 74) * 74 + ((t / 30) % 148) - 148; x < hw + 74; x += 74) {
      const arc2 = arc(x, 451, 20);
      T.t(x, arc2, 11, Math.round((x - ((t / 30) % 148)) / 74) % 2 ? "SWB" : "◆", "#7ff5e6");
    }
    /* hologrammes */
    for (const side of [-1, 1]) {
      const x = side * 128;
      const alpha = 0.86 + 0.12 * Math.sin(t / 130 + side) * (t % 2600 < 260 ? 2 : 0.4);
      T.k(x, 440, 17, x, 330, 34, "#7ff5e6", "55");
      pen.globalAlpha = alpha;
      T.in(x, 388 + Math.sin(t / 800 + side) * 3, () => {
        const w = Math.cos(t / 1300 + side);
        pen.scale(Math.abs(w) < 0.15 ? 0.15 : w, 1);
        if (side < 0) {
          T.b(-15, -26, 30, 34, 13, "#7ff5e670", "#d9fffa", 2);
          T.e(-15, -6, 7, 11, "#7ff5e670", "#d9fffa", 2);
          T.b(-11, 11, 23, 13, 3, "#7ff5e670", "#d9fffa", 2);
        } else {
          drawBelt(T, 0, -4, 36, "#7ff5e688", "#d9fffa", "#7ff5e655");
        }
      });
      for (let i = 0; i < 5; i++) T.r(x - 26, 356 + ((i * 15 + t / 28) % 76), 52, 1.2, "#d9fffa66");
      pen.globalAlpha = 1;
    }
    /* drones */
    for (let i = 0; i < 2; i++) {
      const x = (i ? 1 : -1) * 142 + Math.sin(t / 2100 + i * 2) * 26;
      const Y = 214 + i * 34 + Math.sin(t / 900 + i) * 7;
      T.k(x, Y + 5, 3, x * 0.4, Y + 190, 34, "#d9fffa", "3a");
      T.in(
        x,
        Y,
        () => {
          T.l("#02121a", 3.4, [-15, -3, 15, -3]);
          for (const side of [-1, 1]) {
            T.e(side * 15, -6, 9 * Math.abs(Math.cos(t / 24)) + 2, 1.6, "#d9fffa88");
            T.l("#02121a", 2.4, [side * 15, -6, side * 15, -2]);
          }
          T.b(-8, -6, 16, 10, 4, "#dff8f5", "#02121a", 2);
          T.e(0, 1, 2.6, 2.6, t % 900 < 450 ? "#ff5a5f" : "#5cf2d6");
        },
        Math.cos(t / 2100 + i * 2) * 0.12,
      );
    }
  },
};

/* ceinture de champion */
const drawBelt = function (T, x, y, w, a = "#ffd55a", b = "#3a1a14", c = "#a3272c") {
  T.in(x, y, () => {
    for (const side of [-1, 1]) {
      T.p(
        c,
        [side * 0.3 * w, -0.26 * w, side * 0.98 * w, -0.17 * w, side * 0.98 * w, 0.2 * w, side * 0.3 * w, 0.3 * w],
        b,
        0.05 * w,
      );
      T.b(side * 0.68 * w - 0.13 * w, -0.17 * w, 0.26 * w, 0.36 * w, 0.06 * w, a, b, 0.045 * w);
    }
    T.e(0, 0, 0.44 * w, 0.42 * w, a, b, 0.055 * w);
    T.e(0, 0, 0.32 * w, 0.3 * w, 0, b, 0.03 * w);
    const list = [];
    for (let i = 0; i < 10; i++)
      list.push(
        Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.1 : 0.23) * w,
        -Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.1 : 0.23) * w,
      );
    T.p(b, list);
  });
};

/* ========== 5 · DIAMANT : l'arène taillée dans un cristal ========== */
const drawCrystalShard = function (T, x, y, w, h, r, o = {}) {
  /* éclat à trois faces : ombre, milieu, lumière */
  T.in(
    x,
    y,
    () => {
      const t = -h;
      const n = -h * (o.n || 0.74);
      T.p(T.v(t, 0, "#dff6ff", "#7cc7ff", "#2d6fe0"), [
        -w,
        0,
        -w * 0.86,
        n * 0.96,
        -w * 0.12,
        t,
        -w * 0.3,
        n * 0.86,
        -w * 0.34,
        0,
      ]);
      T.p(T.v(t, 0, "#ffffff", "#b4e4ff", "#4f97f2"), [
        -w * 0.34,
        0,
        -w * 0.3,
        n * 0.86,
        -w * 0.12,
        t,
        w * 0.42,
        n * 0.9,
        w * 0.4,
        0,
      ]);
      T.p(T.v(t, 0, "#8fcbff", "#2f66d6", "#153a96"), [w * 0.4, 0, w * 0.42, n * 0.9, -w * 0.12, t, w * 0.9, n, w, 0]);
      T.p(0, [-w, 0, -w * 0.86, n * 0.96, -w * 0.12, t, w * 0.9, n, w, 0], o.ink || "#0b1c52", 2.6);
      T.l("#ffffffcc", 1.4, [-w * 0.34, 0, -w * 0.3, n * 0.86, -w * 0.12, t]);
      T.l("#ffffff80", 1.1, [w * 0.4, 0, w * 0.42, n * 0.9, -w * 0.12, t]);
      T.p("#ffffff66", [-w * 0.16, n * 0.2, w * 0.1, n * 0.34, w * 0.1, n * 0.5, -w * 0.16, n * 0.36]);
    },
    r,
  );
};
