/* Rang Champion */

/* ========== 6 · CHAMPION : la nuit du titre, dans un stade à ciel ouvert ========== */
HALLS[6] = {
  out: ["#4a1020", "#2a0812", "#ff8a7a22"],
  back(T, V) {
    const { hw, rnd: c } = V;
    T.r(-hw, 0, 2 * hw, 480, T.v(0, 300, "#07040f", "#22081c", "#5e1424"));
    for (let i = 0; i < hw / 2.4; i++)
      T.e((c() * 2 - 1) * hw, c() * 220, 0.5 + c(), 0.5 + c(), "#ffe9e0" + ["44", "88", "cc"][Math.floor(c() * 3)]);
    T.g(0, 250, 300, "#ff4b3c", "70", 0.7);
    /* deux tribunes en virage ; le public tient des cartons : une étoile de chaque côté */
    const K = 1 / (200 * Math.max(1, hw / 260)) ** 2;
    const arc = (x, y0, b) => y0 - b * x * x * K * 1.0;
    const star = (x, y, X, Y, r) => {
      const angle = Math.atan2(x - X, Y - y);
      const distance = Math.hypot(x - X, y - Y);
      const w = (((angle + Math.PI * 2) % 1.2566) + 1.2566) % 1.2566;
      const f = Math.abs(w - 0.6283) / 0.6283;
      return distance < r * (0.4 + 0.6 * f ** 1.5);
    };
    const tier = (y0, n, dy, b, u0, u1, back, tifo) => {
      const list = [];
      for (let i = 0; i <= 30; i++) list.push(-hw + (i * hw) / 15, arc(-hw + (i * hw) / 15, y0 - 12, b));
      T.p(back, [...list, hw, 480, -hw, 480]);
      for (let i = 0; i < n; i++) {
        const y = y0 + i * dy;
        const u = u0 + ((u1 - u0) * i) / n;
        for (let x = -hw + c() * u; x < hw; x += u * 2.05) {
          const Y = arc(x, y, b) + (c() - 0.5) * 1.4;
          const star2 = tifo && star(Math.abs(x), Y, 137, tifo, 44);
          T.e(
            x,
            Y + 1.7 * u,
            u,
            1.25 * u,
            ["#7d1a28", "#a82833", "#51101f", "#c8434a", "#3a1226"][Math.floor(c() * 5)],
          );
          if (tifo)
            T.b(
              x - 0.98 * u,
              Y - 0.95 * u,
              1.96 * u,
              1.75 * u,
              0.6,
              star2 ? (c() < 0.9 ? "#fff1d6" : "#ffd98a") : c() < 0.86 ? "#c4242f" : "#e2473f",
              "#3a0a16",
              0.6,
            );
          else T.e(x, Y, 0.8 * u, 0.8 * u, ["#e9c8b8", "#caa193", "#f6e6da"][Math.floor(c() * 3)]);
        }
      }
      return list;
    };
    const tier2 = tier(234, 9, 8.4, 58, 4.2, 5, "#2a0a18", 254);
    T.l("#ffd55a", 2.2, tier2);
    /* toit en casquette du stade */
    const lip = [];
    for (let i = 0; i <= 30; i++) lip.push(-hw + (i * hw) / 15, arc(-hw + (i * hw) / 15, 214, 74));
    const rim = [...lip].map((v, index) => (index % 2 ? v - 22 : v));
    const rev = [];
    for (let k = rim.length - 2; k >= 0; k -= 2) rev.push(rim[k], rim[k + 1]);
    T.p("#1a0712", [...lip, ...rev], "#0a0308", 2.4);
    T.l("#ff6a5f", 2, lip);
    T.l("#5e1f30", 2, rim);
    for (let i = 0; i <= 30; i++) {
      T.l("#3b1422", 1.6, [lip[2 * i], lip[2 * i + 1], rim[2 * i], rim[2 * i + 1]]);
      T.e(lip[2 * i], lip[2 * i + 1] - 5, 2.6, 2.6, "#fff6de");
    }
    /* bandeau publicitaire + tribune basse */
    const list = [];
    for (let i = 0; i <= 30; i++) list.push(-hw + (i * hw) / 15, arc(-hw + (i * hw) / 15, 326, 34));
    tier(346, 8, 12.4, 26, 5.6, 8.2, "#1f0713", 0);
    T.l("#0a0308", 17, list);
    T.l("#c9202d", 13, list);
    for (let x = -Math.ceil(hw / 62) * 62 + 31; x < hw; x += 62) {
      const angle = Math.atan2(arc(x + 4, 326, 34) - arc(x - 4, 326, 34), 8);
      T.t(x, arc(x, 326, 34) + 0.6, 10.5, Math.round(x / 62) % 2 ? "SWB" : "★ ★ ★", "#fff3dc", { rot: angle });
    }
    /* pylônes */
    for (const side of [-1, 1])
      for (const X of [150, 420, 700]) {
        const x = side * X;
        if (X - 60 > hw) continue;
        T.p("#1a0712", [x - 5, 128, x + 5, 128, x + 9, 236, x - 9, 236], "#0a0308", 1.6);
        [0, 1, 2, 3, 4].forEach((n) => T.l("#5e1f30", 1.4, [x - 6, 140 + n * 20, x + 6, 152 + n * 20]));
        T.b(x - 36, 86, 72, 44, 3, "#1a0712", "#0a0308", 2.4);
        T.g(x, 108, 88, "#fff0d0", "b8");
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 3; j++) T.e(x - 27 + i * 13.5, 94 + j * 14, 5, 5, "#fffdf2", "#ffcf8a", 1.2);
        T.k(x, 120, 26, x * 0.1, 470, 120, "#fff0d0", "40");
      }
    /* écran géant : la ceinture à prendre */
    const y = V.sy;
    T.b(-88, y - 22, 176, 112, 4, "#12050c", "#050104", 3);
    T.b(-82, y - 16, 164, 100, 2, T.v(y - 16, y + 84, "#8e1522", "#3a0a16"));
    for (let i = 0; i < 14; i++)
      T.p(
        "#ffb43c22",
        [
          0,
          y + 44,
          Math.cos(i * 0.4488) * 96,
          y + 44 + Math.sin(i * 0.4488) * 96,
          Math.cos(i * 0.4488 + 0.2) * 96,
          y + 44 + Math.sin(i * 0.4488 + 0.2) * 96,
        ].map((v, index) => (index % 2 ? Math.max(y - 16, Math.min(y + 84, v)) : Math.max(-82, Math.min(82, v)))),
      );
    if (V.nm) {
      T.t(0, y - 3, 16.5, V.name, "#fff3dc", { max: 154, sp: 0.6 });
    }
    T.in(0, y + 46, () => drawBelt(T, 0, 0, 62));
    for (let i = 0; i < 25; i++) T.r(-82, y - 16 + i * 4, 164, 0.8, "#00000033");
    for (const x of [-60, 60]) T.p("#12050c", [x - 6, y + 90, x + 6, y + 90, x + 10, 372, x - 10, 372], "#050104", 2);
    /* rampe d'entrée */
    T.p(T.v(330, 480, "#3a0f1c", "#7e1a28"), [-30, 340, 30, 340, 92, 480, -92, 480], "#0a0308", 2.4);
    T.l("#ffd55a", 3, [-26, 340, -80, 480]);
    T.l("#ffd55a", 3, [26, 340, 80, 480]);
    for (let i = 0; i < 5; i++)
      T.p("#ffffff1c", [
        -5 - i * 2,
        352 + i * 26,
        0,
        344 + i * 26,
        5 + i * 2,
        352 + i * 26,
        5 + i * 2,
        358 + i * 26,
        0,
        350 + i * 26,
        -5 - i * 2,
        358 + i * 26,
      ]);
    T.b(-34, 306, 68, 36, 4, "#12050c", "#ffd55a", 2);
    T.g(0, 330, 60, "#ffcf7a", "aa");
    T.g(0, 385, 190, "#ffb27a", "5c");
    /* barrières du premier rang */
    for (const side of [-1, 1]) {
      T.p(
        T.v(446, 480, "#c9202d", "#7e1522"),
        [side * 96, 446, side * (hw + 10), 446, side * (hw + 10), 480, side * 104, 480],
        "#0a0308",
        2.4,
      );
      T.r(side > 0 ? 96 : -hw, 443, hw - 96, 4, "#ffd55a");
      for (let x = 146; x < hw; x += 80) T.t(side * x, 463, 15, "SWB", "#fff3dc", { sk: -0.16 });
    }
  },
  dark(circle, V) {
    const gradient = V.d.createRadialGradient(0, 430, 200, 0, 430, Math.max(600, V.hw));
    gradient.addColorStop(0, "#0a020800");
    gradient.addColorStop(1, "#0a020880");
    circle.r(-V.hw, 0, 2 * V.hw, V.bot, gradient);
  },
  ring: {
    x: 330,
    edge: "#ffd55a",
    skirt: "#5a0f1c",
    mat: ["#93222e", "#e8505a", "#c5303c", "#7a1826"],
    deco(T, V, X, F) {
      /* un grand soleil part du centre du tapis */
      T.in(
        0,
        669,
        () => {
          for (let i = 0; i < 24; i++)
            T.p(i % 2 ? "#ffffff17" : "#5a0f1c26", [
              0,
              0,
              Math.cos((i * Math.PI) / 12) * 900,
              Math.sin((i * Math.PI) / 12) * 900,
              Math.cos(((i + 1) * Math.PI) / 12) * 900,
              Math.sin(((i + 1) * Math.PI) / 12) * 900,
            ]);
        },
        0,
        1,
        0.43,
      );
      for (const side of [-1, 1]) {
        T.p("#fff3dc", [
          ...projectFloor(side * X, 1),
          ...projectFloor(side * X * 0.93, 1),
          ...projectFloor(side * X * 0.93, F),
          ...projectFloor(side * X, F),
        ]);
        T.p("#ffd55a", [
          ...projectFloor(side * X * 0.915, 1),
          ...projectFloor(side * X * 0.895, 1),
          ...projectFloor(side * X * 0.895, F),
          ...projectFloor(side * X * 0.915, F),
        ]);
      }
      T.g(0, 660, 260, "#ffe0c8", "80", 0.55);
    },
    logo(T) {
      const list = [];
      for (let i = 0; i < 40; i++)
        list.push(
          Math.cos((i * Math.PI) / 20) * (i % 2 ? 118 : 138),
          Math.sin((i * Math.PI) / 20) * (i % 2 ? 118 : 138),
        );
      T.p(
        "#7a4a10",
        list.map((v, index) => (index % 2 ? v + 14 : v)),
      );
      T.p(T.v(-138, 138, "#fff0b0", "#ffd04a", "#d08a20"), list, "#7a4a10", 3);
      drawClubButton(T, 98);
    },
    ropes: [
      ["cable", "#e8313c", "#ffb3a8", 0, 1.25],
      ["cable", "#ffffff", "#ffffff", 0, 1.25],
      ["cable", "#e8313c", "#ffb3a8", 0, 1.25],
    ],
    post(T, k) {
      T.b(-9, 306, 18, 184, 4, T.h(-9, 9, "#8a8f9a", "#ffffff", "#9aa0ab"), "#0a0308", 2.6);
      T.b(-13, 300, 26, 9, 4, "#ffd55a", "#0a0308", 2.4);
      for (const y of [343, 398, 453]) T.l("#0a0308", 6, [0, y, -k * 17, y]);
      T.b(-17, 326, 34, 142, 10, T.h(-17, 17, "#b51a2f", "#ff5a55", "#a8162a"), "#0a0308", 2.6);
      T.r(-11, 334, 3.4, 124, "#ffffff55");
      T.in(1, 404, () => T.t(0, 0, 24, "SWB", "#ffffff", { sp: 2 }), -Math.PI / 2);
      const list = [];
      for (let i = 0; i < 10; i++)
        list.push(Math.sin(i * 0.6283) * (i % 2 ? 4 : 9), 345 - Math.cos(i * 0.6283) * (i % 2 ? 4 : 9));
      T.p("#ffd55a", list, "#0a0308", 1.4);
    },
  },
  live(T, V, t) {
    const { d: pen, hw } = V;
    /* feux d'artifice */
    for (let i = 0; i < 3; i++) {
      const p = 2600 + i * 530;
      const k = Math.floor(t / p + i * 0.4);
      const s = (t / p + i * 0.4) % 1;
      const x = ((k + i) % 2 ? 1 : -1) * (128 + ((k * 83 + i * 131) % Math.max(40, hw - 128)));
      const y = 92 + ((k * 47 + i * 29) % 60);
      const r = 46 * (1 - (1 - Math.min(1, s * 1.6)) ** 3);
      if (s > 0.62) continue;
      pen.globalAlpha = Math.max(0, 1 - s * 1.62);
      for (let j = 0; j < 14; j++) {
        const w = (j * Math.PI) / 7;
        T.l(["#ffd55a", "#ff7a6a", "#fff3dc"][(k + i) % 3], 1.9, [
          x + Math.cos(w) * r * 0.62,
          y + Math.sin(w) * r * 0.62 + s * 9,
          x + Math.cos(w) * r,
          y + Math.sin(w) * r + s * 13,
        ]);
      }
      pen.globalAlpha = 1;
    }
    /* le stade scintille de flashs */
    for (let i = 0; i < 12; i++) {
      const k = Math.floor(t / 700 + i * 0.29);
      const pulseAt2 = pulseAt(t, 700, i * 203, 0.2);
      const x = ((k * 131 + i * 71) % Math.round(2 * hw)) - hw;
      if (pulseAt2 && Math.abs(x) > 40) {
        V.spr(x, 352 + ((k * 37 + i * 23) % 84), 13 * pulseAt2, "#ffffff", 1);
        T.e(x, 352 + ((k * 37 + i * 23) % 84), 1.8, 1.8, "#fff");
      }
    }
    /* le reflet passe sur la ceinture */
    const g = V.sy + 46;
    drawGlint(T, 0, g - 4, 24, pulseAt(t, 3200, 0, 0.2));
    drawGlint(T, 42, g - 4, 14, pulseAt(t, 3200, -300, 0.16));
    drawGlint(T, -42, g + 2, 14, pulseAt(t, 3200, -500, 0.16));
    /* flammes de la rampe */
    const b = t % 5200 < 1500 ? 1.55 : 1;
    for (const side of [-1, 1]) {
      T.b(side * 78 - 12, 420, 24, 26, 3, "#1a0712", "#0a0308", 2.2);
      V.spr(side * 78, 398, 64 * b, "#ff8a3c", 0.8);
      drawFlame(T, side * 78, 421, 23 * b, t + side * 400, ["#ff5a2c", "#ffb03a", "#fff3b8"]);
    }
    /* les fidèles du premier rang : le gamin a grandi avec toi, le chat porte l'écharpe */
    const j = Math.abs(Math.sin(t / 230)) * 6;
    const m = Math.abs(Math.sin(t / 230 + 1.2)) * 6;
    drawStickman(T, -146, 402 - j, 14, {
      bust: 1,
      top: "#ffb03a",
      hair: "#4a2c1c",
      open: 1,
      look: 0.7,
      arms: [-1.5, 0.4, -1.3, -1.1, 1.5, 0.4, 1.3, -1.1],
    });
    drawCat(T, -112, 445, 9.5, { t, scarf: "#ffd55a", ink: "#0a0308" });
    drawStickman(T, 122, 404 - m, 13.5, {
      bust: 1,
      top: "#f6e6da",
      cap: "#e8313c",
      open: 1,
      look: -0.7,
      arms: [-1.5, 0.4, -1.2, -1.2, 1.4, 1.7, 0.8, 2.2],
    });
    drawStickman(T, 158, 404 - j, 13.5, {
      bust: 1,
      top: "#3d5a9a",
      hair: "#1f1a22",
      open: 1,
      look: -0.7,
      arms: [-1.4, 0.4, -1.3, -1, 1.4, 0.4, 1.3, -1],
    });
  },
  over(T, V, t) {
    /* confettis, devant le ring */
    const { hw } = V;
    for (let i = 0; i < 26; i++) {
      const s = (t / (5200 + (i % 7) * 520) + i * 0.139) % 1;
      const x = ((i * 71) % Math.round(2 * hw)) - hw + Math.sin(t / 600 + i) * 10;
      T.in(
        x,
        84 + s * 380,
        () => T.r(-3, -1.8, 6, 3.6, ["#ffd55a", "#ffffff", "#ff5a55", "#ff9a3c"][i % 4]),
        t / 300 + i,
        1,
        Math.max(0.2, Math.abs(Math.cos(t / 210 + i))),
      );
    }
  },
};

/* ========== 7 · LÉGENDAIRE : le temple où les anciens regardent ========== */
const STONE_COLORS = ["#e6def5", "#a99bce", "#6c5c99", "#33265c"];

const drawColumn = function (T, x, y0, y1, w) {
  T.b(
    x - w * 0.72,
    y1 - 12,
    w * 1.44,
    13,
    2,
    T.h(x - w * 0.7, x + w * 0.7, STONE_COLORS[2], STONE_COLORS[0], STONE_COLORS[2]),
    "#160d2e",
    2.2,
  );
  T.r(
    x - w / 2,
    y0 + 16,
    w,
    y1 - y0 - 28,
    T.h(x - w / 2, x + w / 2, "#55457f", STONE_COLORS[0], STONE_COLORS[1], "#4a3b75"),
  );
  for (let i = 1; i < 5; i++) {
    T.l("#33265c88", 1.6, [x - w / 2 + (i * w) / 5, y0 + 20, x - w / 2 + (i * w) / 5, y1 - 14]);
    T.l("#ffffff40", 0.9, [x - w / 2 + (i * w) / 5 + 1.4, y0 + 20, x - w / 2 + (i * w) / 5 + 1.4, y1 - 14]);
  }
  T.l("#160d2e", 2.2, [x - w / 2, y0 + 16, x - w / 2, y1 - 12]);
  T.l("#160d2e", 2.2, [x + w / 2, y0 + 16, x + w / 2, y1 - 12]);
  T.b(x - w * 0.8, y0, w * 1.6, 8, 1.5, STONE_COLORS[0], "#160d2e", 2.2);
  T.p(
    STONE_COLORS[1],
    [x - w * 0.74, y0 + 8, x + w * 0.74, y0 + 8, x + w * 0.5, y0 + 18, x - w * 0.5, y0 + 18],
    "#160d2e",
    2,
  );
  for (const side of [-1, 1]) T.e(x + side * w * 0.62, y0 + 11, 4.4, 4.4, STONE_COLORS[0], "#160d2e", 1.7);
};
