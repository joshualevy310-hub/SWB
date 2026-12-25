/* Rang Argent */

/* ========== 2 · ARGENT : le gym du quartier, grandes baies d'usine, trois fidèles ========== */
HALLS[2] = {
  out: ["#99a6b5", "#66758a", "#40506a55"],
  back(T, V) {
    const { hw, rnd: c } = V;
    T.r(-hw, 0, 2 * hw, 480, T.v(0, 430, "#5b6a7c", "#8a99ab", "#a3b0bf"));
    /* briques peintes en blanc */
    for (let i = 0; i < 34; i++)
      for (let x = -Math.ceil(hw / 30) * 30 - (i % 2) * 15; x < hw; x += 30) {
        if (c() < 0.34) {
          T.r(x + 1, i * 13 + 1, 28, 11, c() < 0.5 ? "#ffffff12" : "#2b3a4c14");
        } else {
        }
      }
    for (let i = 0; i < 34; i++) T.r(-hw, i * 13, 2 * hw, 1, "#33425430");
    /* trois baies d'usine */
    const bay = (x, w, y, h) => {
      T.b(x - 7, y - 7, w + 14, h + 14, 2, "#39465a", "#141b28", 2.6);
      T.r(x, y, w, h, T.v(y, y + h, "#8fb6dc", "#cfe2f2", "#fff1dc"));
      T.clip([x, y, x + w, y, x + w, y + h, x, y + h], () => {
        const z = y + h * 0.66;
        T.g(x + w * 0.72, z - 34, 90, "#fff6de", "dd");
        T.e(x + w * 0.72, z - 34, 11, 11, "#fffdf4");
        for (let i = 0; i < 4; i++) {
          T.e(x + w * (0.1 + 0.27 * i), y + h * (0.2 + 0.07 * (i % 2)), 30, 5, "#ffffff9c");
          T.e(x + w * (0.1 + 0.27 * i) + 13, y + h * (0.2 + 0.07 * (i % 2)) - 4, 16, 5, "#ffffff9c");
        }
        for (let i = 0; i < w / 15; i++) {
          const H = 14 + c() * 46;
          T.r(x + i * 15, z - H, 13, H, "#9db4ca");
          if (c() < 0.35) {
            T.r(x + i * 15 + 3, z - H - 9, 5, 9, "#9db4ca");
          }
        }
        for (let i = 0; i < w / 26; i++) {
          const H = 8 + c() * 22;
          T.r(x + i * 26 - 4, z - H, 22, H, "#7c94ae");
          [0, 1, 2].forEach((n) => T.r(x + i * 26 + n * 6 - 1, z - H + 5, 3, 3, "#dbe8f388"));
        }
        /* passerelle de fer */
        T.q("#4a5d74", 4, [x - 10, z + 3, x + w / 2, z - 44, x + w + 10, z + 3]);
        T.l("#4a5d74", 4.6, [x - 10, z - 3, x + w + 10, z - 3]);
        for (let i = 0; i <= 12; i++) {
          const a = i / 12;
          const X = x + a * w;
          const Y = z + 3 - 47 * 2 * a * (1 - a);
          T.l("#4a5d74", 1.8, [X, Y, X, z - 3]);
        }
        T.r(x, z, w, h, T.v(z, y + h, "#b9d0e2", "#6f8fae"));
        T.r(x, z, w, 2, "#e9f4fb");
      });
    };
    V.bay = [-128, 256, V.sy + 26, 318 - V.sy - 26];
    bay(...V.bay);
    for (let i = 1; i * 310 - 128 < hw; i++) for (const side of [-1, 1]) bay(side * i * 310 - 116, 232, 142, 176);
    /* charpente d'acier et poutre au nom du gym */
    for (let x = -Math.ceil(hw / 56) * 56; x < hw; x += 56) {
      T.l("#1a2331", 6, [x, 96, x + 28, 70, x + 56, 96]);
      T.l("#66768b", 3, [x, 96, x + 28, 70, x + 56, 96]);
    }
    T.r(-hw, 92, 2 * hw, 10, T.v(92, 102, "#8d9cb0", "#3f4c5f"));
    T.r(-hw, 101, 2 * hw, 2, "#141b28");
    if (V.nm) {
      const y = V.sy;
      for (const x of [-82, 82]) T.l("#141b28", 3.4, [x, 100, x, y - 14]);
      T.r(-104, y - 15, 208, 30, "#141b28");
      T.r(-102, y - 13, 204, 26, T.v(y - 13, y + 13, "#44546a", "#2b3749"));
      T.r(-104, y - 15, 208, 4, "#8d9cb0");
      T.r(-104, y + 11, 208, 4, "#5d6c80");
      T.t(0, y + 1, 18, V.name, "#f4f8fc", { max: 186, sp: 1.6 });
      for (const x of [-97, 97]) {
        T.e(x, y - 6, 1.6, 1.6, "#c4d0dd");
        T.e(x, y + 6, 1.6, 1.6, "#c4d0dd");
      }
    }
    /* horloge */
    T.e(-162, 226, 19, 19, "#f6f8fa", "#141b28", 3);
    T.e(-162, 226, 15.5, 15.5, 0, "#b9c4d0", 1);
    for (let i = 0; i < 12; i++)
      T.l("#2b3749", i % 3 ? 1 : 2, [
        -162 + Math.sin(i * 0.5236) * 13,
        226 - Math.cos(i * 0.5236) * 13,
        -162 + Math.sin(i * 0.5236) * 15.5,
        226 - Math.cos(i * 0.5236) * 15.5,
      ]);
    T.l("#141b28", 2.4, [-162, 226, -168, 219]);
    T.l("#141b28", 1.8, [-162, 226, -161, 214]);
    /* casiers d'acier */
    const locker = (X, n) => {
      for (let i = 0; i < n; i++) {
        const x = X + i * 27;
        T.b(x, 292, 26, 142, 1.5, T.h(x, x + 26, "#6d7e93", "#b2bfcd", "#77889c"), "#141b28", 2.2);
        [0, 1, 2].forEach((z) => T.l("#2b3749", 1.6, [x + 7, 303 + z * 5, x + 19, 303 + z * 5]));
        T.b(x + 19, 356, 3.4, 12, 1, "#2b3749");
        if (i % 3 === 1) {
          T.p("#5a6a7e", [x + 5, 396, x + 14, 390, x + 17, 402, x + 8, 407]);
        }
      }
    };
    locker(-197, 3);
    T.b(-192, 284, 26, 8, 2, "#d9563f", "#141b28", 1.8);
    T.b(-160, 279, 16, 13, 2, "#e9edf2", "#141b28", 1.8);
    for (let x = -620; x < -260; x += 190) {
      if (-x < hw + 100) {
        locker(x, 4);
      }
    }
    /* ventilateur : cadre */
    T.b(-185, 142, 46, 46, 3, "#39465a", "#141b28", 2.6);
    T.e(-162, 165, 19.5, 19.5, "#1b2534", "#0d131d", 1.6);
    /* plinthe + sol béton poli */
    T.r(-hw, 410, 2 * hw, 22, "#40506a");
    T.r(-hw, 408, 2 * hw, 3, "#c9d3df");
    T.r(-hw, 431, 2 * hw, 50, T.v(431, 480, "#6f7d8e", "#99a6b5"));
    T.r(-hw, 430, 2 * hw, 2.4, "#141b28");
    for (let k = -14; k < 14; k++) T.l("#40506a55", 1.4, [...projectFloor(k * 70, 0.79), ...projectFloor(k * 70, 1)]);
    /* la lumière du matin traverse la salle */
    T.p(T.v(190, 480, "#fff3da66", "#fff3da00"), [-120, 190, 100, 190, 10, 480, -290, 480]);
    T.g(20, 330, 210, "#fff2d8", "4a");
    /* gradin de bois à droite */
    T.b(66, 424, 124, 9, 1.5, "#b98a5c", "#141b28", 2.2);
    T.b(74, 433, 8, 34, 1, "#8a6240", "#141b28", 2);
    T.b(150, 433, 8, 34, 1, "#8a6240", "#141b28", 2);
  },
  dark(circle, V) {
    const gradient = V.d.createRadialGradient(0, 440, 190, 0, 440, Math.max(560, V.hw));
    gradient.addColorStop(0, "#0d152400");
    gradient.addColorStop(1, "#0d152470");
    circle.r(-V.hw, 0, 2 * V.hw, V.bot, gradient);
  },
  ring: {
    x: 330,
    edge: "#2f3d52",
    skirt: "#22304a",
    mat: ["#7d8ea3", "#b4c1cf", "#94a4b6", "#5f7087"],
    deco(T, V, X, F) {
      const rnd = V.rnd;
      drawFloorLanes(T, X, F, 2, "#4b5b7055", 2);
      drawFloorRows(T, X, [1.4, 2.1], "#4b5b7044", 1.6);
      /* les carreaux de la fenêtre se posent sur le tapis */
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 4; j++) {
          const f = 1.1 + i * 0.33;
          const g = f + 0.29;
          const x = -150 + j * 58 - i * 26;
          T.p("#fff6e252", [
            ...projectFloor(x, f),
            ...projectFloor(x + 52, f),
            ...projectFloor(x + 34, g),
            ...projectFloor(x - 18, g),
          ]);
        }
      for (let i = 0; i < 70; i++) T.r((rnd() * 2 - 1) * X * 2, 490 + rnd() * 360, 3 + rnd() * 12, 1, "#3a495e33");
      for (const side of [-1, 1])
        T.p("#2f5f9e", [
          ...projectFloor(side * X, 1),
          ...projectFloor(side * X * 0.93, 1),
          ...projectFloor(side * X * 0.93, F),
          ...projectFloor(side * X, F),
        ]);
    },
    logo(T) {
      T.e(0, 14, 104, 104, "#24344c");
      T.e(0, 0, 104, 104, T.v(-104, 104, "#f4f8fb", "#c3ceda", "#8fa0b3"));
      T.e(0, 0, 82, 82, T.v(-82, 82, "#4b7fc4", "#2b5795"));
      T.e(0, 0, 82, 82, 0, "#24344c", 3);
      T.t(0, 6, 64, "SWB", "#ffffff", { sk: -0.16 });
    },
    ropes: [
      ["cable", "#3b78c8", "#c9e2ff"],
      ["cable", "#f3f6fa", "#ffffff"],
      ["cable", "#3b78c8", "#c9e2ff"],
    ],
    post(T, k) {
      T.b(-7, 312, 14, 178, 4, T.h(-7, 7, "#56657a", "#eef3f8", "#6d7d92"), "#111826", 2.4);
      T.e(0, 312, 9, 5, "#dfe7ef", "#111826", 2.2);
      for (const y of [343, 398, 453]) {
        T.l("#111826", 4.6, [0, y, -k * 15, y]);
        T.l("#b7c4d2", 2.2, [0, y, -k * 14, y]);
      }
      T.b(-13, 334, 26, 128, 7, T.h(-13, 13, "#24508e", "#4c8ada", "#2a5a9c"), "#111826", 2.4);
      T.r(-9, 341, 3, 112, "#ffffff4d");
      T.in(1, 398, () => T.t(0, 0, 17, "SWB", "#ffffff", { sp: 2 }), -Math.PI / 2);
    },
  },
  live(T, V, t) {
    const { d: pen } = V;
    const [x, w, y, height] = V.bay || (V.bay = [-128, 256, V.sy + 26, 318 - V.sy - 26]);
    const z = y + height * 0.66;
    /* le canal : reflets et péniche */
    pen.save();
    pen.beginPath();
    pen.rect(x, y, w, height);
    pen.clip();
    for (let i = 0; i < 10; i++)
      T.r(
        x + ((i * 53 + 16 * Math.sin(t / 1400 + i)) % w),
        z + 7 + ((i * 7) % Math.max(8, height * 0.3)),
        18 + (i % 4) * 9,
        1.6,
        "#f4fbff99",
      );
    const b = x - 90 + ((t / 90) % (w + 190));
    T.in(b, z + 14 + Math.sin(t / 700), () => {
      T.p("#2a3648", [-44, -7, 44, -7, 35, 8, -38, 8], "#141b28", 1.6);
      T.r(-42, -4, 82, 2.6, "#c74b3c");
      T.b(16, -22, 20, 15, 1.5, "#e8edf2", "#141b28", 1.6);
      T.r(20, -18, 5, 5, "#3a5a80");
      T.r(28, -18, 5, 5, "#3a5a80");
      return T.b(-32, -13, 40, 6, 1, "#a8794c", "#141b28", 1.4);
    });
    for (let i = 0; i < 3; i++) {
      const X = x + ((t / 34 + i * 26 + 40) % (w * 2.4));
      const Y = y + 22 + i * 7 + Math.sin(t / 500 + i) * 3;
      const a = Math.sin(t / 95 + i) * 3;
      T.q("#4a5d74", 1.5, [X - 6, Y - a, X - 2, Y - 2, X, Y, X + 2, Y - 2, X + 6, Y - a]);
    }
    pen.restore();
    for (let i = 1; i < 6; i++) T.r(x + (i * w) / 6 - 1.7, y, 3.4, height, "#2f3b4d");
    for (let i = 1; i < 4; i++) T.r(x, y + (i * height) / 4 - 1.7, w, 3.4, "#2f3b4d");
    /* ventilateur, trotteuse */
    T.in(
      -162,
      165,
      () => {
        for (let i = 0; i < 4; i++) {
          pen.rotate(Math.PI / 2);
          T.p("#8d9cb0", [2, 0, 7, -15, 14, -10, 5, 2], "#0d131d", 1);
        }
        T.e(0, 0, 4, 4, "#c9d3df", "#0d131d", 1.2);
      },
      t / 210,
    );
    for (const k of [-10, 0, 10]) T.l("#141b28", 1.4, [-182, 165 + k, -142, 165 + k]);
    const a = Math.floor(t / 1000) * 0.10472;
    T.l("#d9402f", 1.2, [-162, 226, -162 + Math.sin(a) * 14, 226 - Math.cos(a) * 14]);
    /* sac de frappe tout neuf */
    T.in(
      158,
      102,
      () => {
        T.l("#141b28", 2, [0, 0, -12, 120]);
        T.l("#141b28", 2, [0, 0, 12, 120]);
        T.b(-17, 118, 34, 168, 9, T.h(-17, 17, "#1f2f49", "#43608c", "#1b2a42"), "#0d131d", 2.4);
        T.r(-17, 134, 34, 4, "#dfe7ef");
        T.r(-17, 268, 34, 4, "#dfe7ef");
        return T.t(0, 158, 14, "SWB", "#dfe7ef", { sk: -0.16 });
      },
      0.02 * Math.sin(t / 1100),
    );
    /* le coach, accoudé aux cordes, chrono en main */
    const n = Math.abs(Math.sin(t / 640)) * 1.6;
    const clap = Math.max(0, Math.sin(t / 150)) * (t % 5200 < 1500 ? 1 : 0);
    drawStickman(T, -118, 366 + n * 0.6, 22, {
      top: "#3a4458",
      mark: "#f3f6fa",
      cap: "#c93b36",
      arms: [-1.35, 1.85, -0.5, 1.5, 1.35, 1.85, 0.8, 1.45],
      look: 0.7,
      blink: t % 3900 < 130,
    });
    T.q("#141122", 9.5, [-131, 389, -118, 401, -105, 389]);
    T.q("#f3f6fa", 6.5, [-131, 389, -118, 401, -105, 389]);
    T.e(-99, 396 + n * 0.6, 6, 6, "#ffd55a", "#141122", 1.8);
    T.l("#141122", 1.2, [-99, 396 + n * 0.6, -97, 392 + n * 0.6]);
    /* le gamin debout sur le banc, le chat dans les bras */
    const j = t % 6100 < 900 ? Math.abs(Math.sin(t / 110)) * 5 : 0;
    drawStickman(T, 90, 371 - j, 14.5, {
      top: "#ffb03a",
      pants: "#2f4a7a",
      hair: "#4a2c1c",
      arms: [-1.2, 1.7, -0.3, 1.95, 1.2, 1.7, 0.3, 1.95],
      look: -0.7,
      open: j > 0,
    });
    drawCat(T, 90, 403 - j, 8, { t, col: "#1d1a26", ink: "#0b0a12" });
    /* l'ancien, qui a vu passer tout le monde */
    drawStickman(T, 137, 378, 17.5, {
      sit: 1,
      top: "#7a5a44",
      pants: "#4c5668",
      cap: "#8b7a64",
      arms: [-1.15, 1.7, -0.18 - 0.3 * clap, 1.75, 1.15, 1.7, 0.18 + 0.3 * clap, 1.75],
      look: -0.6,
      blink: t % 4700 < 130,
    });
    T.q("#ffffff", 4.4, [126, 386, 132, 382, 133.4, 386, 135.4, 382, 141.5, 386]);
  },
};

/* ========== 3 · OR : premier vrai gala, première technologie ========== */
const CROWD_CLOTHES = ["#8a5a3a", "#a3402f", "#3d5a7a", "#c79a3c", "#5a4a6a", "#e0d2b8", "#4d6b52"];
