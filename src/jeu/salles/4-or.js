/* Rang Or */

HALLS[3] = {
  out: ["#b0743a", "#7c4c26", "#4a281488"],
  back(T, V) {
    const { hw, rnd: c } = V;
    const vp = 318;
    const sc = (x, y, s) => [x * s, vp + (y - vp) * s];
    T.r(-hw, 0, 2 * hw, 480, T.v(0, 430, "#2a1a14", "#5b3a22", "#7c5430"));
    /* lambris du toit et des murs, vers le fond */
    const E = 330;
    const eave = 96;
    const ridge = -70;
    const S = [1.5, 1.05, 0.76, 0.56, 0.42];
    for (const side of [-1, 1]) {
      T.p(T.v(0, 250, "#6b4223", "#c98a45"), [
        ...sc(0, ridge, 2.2),
        ...sc(side * E, eave, 2.2),
        ...sc(side * E, eave, 0.36),
        ...sc(0, ridge, 0.36),
      ]);
      for (let i = 0; i <= 9; i++)
        T.l("#3a201288", 1.4, [
          ...sc((side * E * i) / 9, ridge + ((eave - ridge) * i) / 9, 2.2),
          ...sc((side * E * i) / 9, ridge + ((eave - ridge) * i) / 9, 0.36),
        ]);
      T.p(T.h(0, side * 300, "#d9a45c", "#8a5c34"), [
        ...sc(side * E, eave, 2.2),
        ...sc(side * E, 480, 2.2),
        ...sc(side * E, 480, 0.36),
        ...sc(side * E, eave, 0.36),
      ]);
      /* fenêtres hautes : lumière dorée */
      for (let i = 0; i < 4; i++) {
        const a = S[i] * 0.96;
        const b = S[i + 1] * 1.07;
        T.p(
          T.v(120, 230, "#fff3c4", "#ffc65c"),
          [...sc(side * E, 128, a), ...sc(side * E, 206, a), ...sc(side * E, 206, b), ...sc(side * E, 128, b)],
          "#3a2012",
          2,
        );
        T.l("#3a2012", 1.6, [...sc(side * E, 167, a), ...sc(side * E, 167, b)]);
      }
    }
    /* mur du fond */
    T.p(
      T.v(180, 420, "#e2b06a", "#a8723c"),
      [...sc(0, ridge, 0.36), ...sc(E, eave, 0.36), ...sc(E, 480, 0.36), ...sc(-E, 480, 0.36), ...sc(-E, eave, 0.36)],
      "#3a2012",
      2.4,
    );
    for (let k = -5; k <= 5; k++) T.l("#3a201244", 1.2, [k * 21, 230, k * 21, 372]);
    /* fermes de bois lamellé : le toit en V est la signature du palais */
    for (const s of [0.42, 0.56, 0.76, 1.05, 1.5]) {
      const list = [...sc(-E, 480, s), ...sc(-E, eave, s), ...sc(0, ridge, s), ...sc(E, eave, s), ...sc(E, 480, s)];
      const w = 21 * s;
      T.d.save();
      T.d.lineJoin = "miter";
      T.d.lineCap = "butt";
      T.l("#24120a", w + 4, list);
      T.l("#b87838", w, list);
      T.l(
        "#efb768",
        w * 0.26,
        list.map((v, index) => (index % 2 ? v - w * 0.2 : v)),
      );
      T.d.restore();
      const y = sc(0, 20, s)[1];
      const x = E * s * 0.545;
      T.l("#24120a", 6.4 * s + 2, [-x, y, x, y]);
      T.l("#c9d0d8", 3.6 * s, [-x, y, x, y]);
      T.l("#24120a", 5 * s + 2, [0, sc(0, ridge, s)[1] + 8 * s, 0, y]);
      T.l("#c9d0d8", 3 * s, [0, sc(0, ridge, s)[1] + 8 * s, 0, y]);
    }
    /* bannières et fanions du premier gala */
    for (const side of [-1, 1]) {
      T.p(
        side < 0 ? "#a3272c" : "#2f4a7a",
        [side * 45, 236, side * 83, 236, side * 83, 328, side * 64, 344, side * 45, 328],
        "#24120a",
        2,
      );
      T.p("#ffd876", [side * 45, 236, side * 83, 236, side * 83, 243, side * 45, 243]);
      T.in(side * 64, 285, () => {
        const list = [];
        for (let i = 0; i < 10; i++)
          list.push(Math.sin(i * 0.6283) * (i % 2 ? 6.5 : 15), -Math.cos(i * 0.6283) * (i % 2 ? 6.5 : 15));
        T.p("#ffd876", list, "#24120a", 1.6);
      });
      const q = (p) => [side * (196 - 110 * p), 196 + 62 * p * (1 - p) + 24 * p];
      T.l("#24120a", 1.4, [0, 0.2, 0.4, 0.6, 0.8, 1].flatMap(q));
      for (let i = 0; i < 7; i++) {
        const [x, y] = q((i + 0.5) / 7);
        T.p(["#d8413f", "#fff3cf", "#f4bf3c"][i % 3], [x - 6, y - 1, x + 6, y - 1, x, y + 13], "#24120a", 1.4);
      }
    }
    /* gradins des deux côtés, premier vrai public */
    const far = 0.42;
    for (const side of [-1, 1])
      for (let i = 5; i >= 0; i--) {
        const X = 150 + i * 34;
        const Y = 452 - i * 27;
        const pt = (s) => sc(side * X, Y, s);
        const a = pt(far);
        const b = pt(2.4);
        T.p(i % 2 ? "#7a4e2c" : "#8d5c34", [...a, ...b, b[0], b[1] + 90, a[0], a[1] + 14], "#24120a", 1.4);
        T.l("#f0c078", 1.4, [...a, ...b]);
        for (let s = far + 0.03; s < 2.3; s *= 1.105 + 0.03 * c()) {
          const [x, y] = pt(s);
          if (Math.abs(x) > hw + 20) break;
          if (c() < 0.1) continue;
          const u = 8.4 * s;
          const crowdClothe = CROWD_CLOTHES[Math.floor(c() * 7)];
          if (c() < 0.2)
            for (const side of [-1, 1])
              T.l(crowdClothe, 0.5 * u, [x + side * 0.8 * u, y - 1.2 * u, x + side * 1.25 * u, y - 3.3 * u]);
          T.e(x, y - 0.5 * u, 1.05 * u, 1.5 * u, crowdClothe, "#24120a", 1);
          T.e(x, y - 2.35 * u, 0.92 * u, 0.92 * u, CROWD_SKINS[Math.floor(c() * 3)], "#24120a", 1);
          if (u > 6) {
            T.e(x - side * 0.5 * u, y - 2.4 * u, 0.1 * u, 0.14 * u, "#24120a");
            T.e(x - side * 0.05 * u, y - 2.4 * u, 0.1 * u, 0.14 * u, "#24120a");
            if (c() < 0.35) {
              T.e(
                x,
                y - 2.5 * u,
                0.95 * u,
                0.85 * u,
                ["#3a2418", "#8a5a2a", "#1f1a22"][Math.floor(c() * 3)],
                "#24120a",
                0.8,
                Math.PI,
                2 * Math.PI,
              );
            }
          }
        }
      }
    /* parquet verni */
    T.p(T.v(382, 480, "#d59c55", "#b0743a"), [-60, 384, 60, 384, 240, 480, -240, 480]);
    for (let k = -8; k <= 8; k++) T.l("#6b3f2055", 1.2, [k * 7.4, 384, k * 29, 480]);
    drawSpectators(T, -62, 62, 372, 6, { rnd: c, pal: CROWD_CLOTHES, skin: CROWD_SKINS, up: 0.25, hair: "#3a2418" });
    T.p("#24120a", [-70, 386, 70, 386, 72, 394, -72, 394]);
    /* câbles du tableau d'affichage */
    const y = V.sy;
    for (const x of [-70, 70]) T.l("#17100d", 2.4, [x, 0, x, y - 16]);
    T.b(-96, y - 22, 192, 88, 5, "#17120f", "#0a0706", 3);
    T.b(-91, y - 17, 182, 78, 3, "#0b0908", "#5b4a34", 1.4);
    T.r(-96, y - 22, 192, 4, "#4a3b2a");
    for (const x of [-88, 88]) T.e(x, y - 19.5, 1.4, 1.4, "#c9b48a");
    /* rampe de projecteurs */
    T.r(-hw, 78, 2 * hw, 3, "#c9d0d8");
    T.r(-hw, 92, 2 * hw, 3, "#9aa3ae");
    for (let x = -Math.ceil(hw / 16) * 16; x < hw; x += 16) T.l("#aab3be", 1.6, [x, 80, x + 8, 93, x + 16, 80]);
    for (let n = -Math.ceil(hw / 62); n <= hw / 62; n++) {
      if (!n) continue;
      const x = n * 62;
      T.in(
        x,
        99,
        () => {
          T.b(-8, -3, 16, 17, 3, "#1b1614", "#0a0706", 2);
          return T.e(0, 14, 8, 3.4, "#fff6d8", "#0a0706", 1.6);
        },
        -Math.sign(n) * 0.35,
      );
    }
    T.g(0, 380, 200, "#ffe0a0", "66");
  },
  dark(brush, V) {
    const gradient = V.d.createRadialGradient(0, 430, 170, 0, 430, Math.max(540, V.hw));
    gradient.addColorStop(0, "#1a090300");
    gradient.addColorStop(1, "#1a090388");
    brush.r(-V.hw, 0, 2 * V.hw, V.bot, gradient);
  },
  ring: {
    x: 330,
    edge: "#a87420",
    skirt: "#5c1c1c",
    mat: ["#c89a4c", "#f3d793", "#e4b45a", "#a8722e"],
    deco(T, V, X, F) {
      drawFloorLanes(T, X, F, 2, "#8a5c2055", 2);
      drawFloorRows(T, X, [1.5, 2.2], "#8a5c2040", 1.6);
      for (const side of [-1, 1]) {
        T.p("#a3272c", [
          ...projectFloor(side * X, 1),
          ...projectFloor(side * X * 0.9, 1),
          ...projectFloor(side * X * 0.9, F),
          ...projectFloor(side * X, F),
        ]);
        T.p("#fff3cf", [
          ...projectFloor(side * X * 0.89, 1),
          ...projectFloor(side * X * 0.875, 1),
          ...projectFloor(side * X * 0.875, F),
          ...projectFloor(side * X * 0.89, F),
        ]);
      }
      T.g(0, 660, 260, "#fff6da", "90", 0.55);
    },
    logo: (T) => {
      T.e(0, 0, 122, 122, 0, "#b98428", 5);
      return drawClubButton(T);
    },
    ropes: [
      ["cable", "#f4bf3c", "#fff3c0"],
      ["cable", "#ffffff", "#ffffff"],
      ["cable", "#d8413f", "#ffb0a4"],
    ],
    post(T, k) {
      T.b(-8, 308, 16, 182, 4, T.h(-8, 8, "#7a4f1c", "#ffe39a", "#a8722a"), "#1c0e07", 2.4);
      T.e(0, 306, 8.5, 8.5, T.v(298, 315, "#fff0b8", "#c98a2c"), "#1c0e07", 2.2);
      for (const y of [343, 398, 453]) {
        T.l("#1c0e07", 5, [0, y, -k * 16, y]);
        T.l("#ffd876", 2.4, [0, y, -k * 15, y]);
      }
      T.b(-14, 332, 28, 132, 8, T.h(-14, 14, "#fff1cc", "#ffffff", "#e0c48c"), "#1c0e07", 2.4);
      T.p("#d8413f", [-14, 356, 14, 340, 14, 362, -14, 378]);
      T.p("#f4bf3c", [-14, 384, 14, 368, 14, 380, -14, 396]);
      T.b(-14, 332, 28, 132, 8, 0, "#1c0e07", 2.4);
      T.in(1, 428, () => T.t(0, 0, 16, "SWB", "#a3272c", { sp: 1 }), -Math.PI / 2);
    },
  },
  live(T, V, t) {
    const { d: pen, hw } = V;
    const y = V.sy;
    /* tableau à diodes : la première technologie de la carrière */
    pen.imageSmoothingQuality = "high";
    if (V.nm) {
      const ledText2 = ledText(V.name, "#ffb52e");
      pen.drawImage(ledText2, -84, y - 13, 168, 22);
    }
    const clockText =
      "R" +
      (1 + (Math.floor(t / 9000) % 3)) +
      "  " +
      String(Math.floor(((((90000 - t) % 90000) + 90000) % 90000) / 30000)) +
      ":" +
      String(Math.floor(((((90000 - t) % 30000) + 30000) % 30000) / 1000)).padStart(2, "0");
    drawLedClock(pen, clockText, "#ff5a3c", -46, y + 17, 92, 24);
    for (let i = 0; i < 30; i++)
      T.r(-86.5 + i * 5.9, y + 52, 2.6, 2.6, (i + Math.floor(t / 110)) % 5 < 2 ? "#ffcf4a" : "#4a2f14");
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++)
        T.e(side * (62 + i * 9), y + 29, 2.8, 2.8, i <= Math.floor(t / 3000) % 3 ? "#6dff8a" : "#1d3a22");
    /* faisceaux qui balaient doucement */
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let n = -3; n <= 3; n++) {
      if (n) {
        T.k(n * 62 - Math.sign(n) * 5, 112, 7, n * 24 + Math.sin(t / 1900 + n) * 30, 490, 50, "#ffdf9a", "33");
      }
    }
    pen.restore();
    /* flashs dans les gradins */
    for (let i = 0; i < 6; i++) {
      const k = Math.floor(t / 900 + i * 0.37);
      const pulseAt2 = pulseAt(t, 900, i * 333, 0.14);
      const s = i % 2 ? 1 : -1;
      if (pulseAt2) {
        V.spr(
          s * (100 + ((k * 67 + i * 31) % Math.max(100, hw - 110))),
          322 + ((k * 29 + i * 17) % 90),
          20 * pulseAt2,
          "#ffffff",
          1,
        );
        drawGlint(
          T,
          s * (100 + ((k * 67 + i * 31) % Math.max(100, hw - 110))),
          322 + ((k * 29 + i * 17) % 90),
          9,
          pulseAt2,
        );
      }
    }
    /* le caméraman : premier combat filmé */
    drawStickman(T, 136, 368, 18, {
      top: "#2a2f3a",
      pants: "#1d212b",
      cap: "#d8413f",
      arms: [-1.3, 1.6, -1.5, 0.9, 0.9, 1.8, 0, 1.4],
      look: -0.8,
    });
    T.l("#15100e", 4, [102, 400, 86, 478]);
    T.l("#15100e", 4, [102, 400, 102, 480]);
    T.l("#15100e", 4, [102, 400, 120, 478]);
    T.in(
      102,
      382,
      () => {
        T.b(-11, -11, 32, 21, 3, "#39404d", "#100c0b", 2.2);
        T.p("#22262f", [-11, -7, -22, -11, -22, 9, -11, 6], "#100c0b", 2);
        T.b(-3, -20, 16, 9, 2, "#22262f", "#100c0b", 1.8);
        T.e(15, -6, 2.4, 2.4, t % 1100 < 620 ? "#ff3b30" : "#5a1512");
        return T.t(5, 2, 8, "TV", "#f4bf3c");
      },
      -0.03 + 0.03 * Math.sin(t / 1700),
      1.25,
    );
    /* la table des juges, la cloche et le chat */
    drawStickman(T, -130, 388, 17, {
      bust: 1,
      top: "#f3eee4",
      mark: "#1d1a22",
      hair: "#8d8a92",
      look: 0.7,
      blink: t % 4300 < 130,
    });
    T.p(T.v(426, 480, "#c23a3a", "#7e1f26"), [-200, 426, -74, 426, -68, 482, -204, 482], "#1c0e07", 2.4);
    T.b(-204, 420, 135, 9, 2, "#8a5a30", "#1c0e07", 2.2);
    T.t(-118, 446, 20, "JURY", "#ffd876");
    T.e(-152, 420, 10, 10, "#ffd55a", "#1c0e07", 2, Math.PI, 2 * Math.PI);
    T.e(-152, 408, 2, 2, "#1c0e07");
    drawCat(T, -88, 419, 11, { t, col: "#1e1822", ink: "#0c080c" });
  },
};

/* texte en points lumineux */
const ledCache = new Map();

const ledText = (name, c, glyph = false) => {
  const key = name + c + glyph + isFontReady('700 14px "Barlow Condensed"');
  if (ledCache.has(key)) return ledCache.get(key);
  const height = 13;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  pen.font = '700 14px "Barlow Condensed", "Arial Narrow", sans-serif';
  const width = glyph
    ? Math.ceil(pen.measureText(name).width) + 1
    : Math.max(24, Math.ceil(pen.measureText(name).width) + 4);
  canvas.width = width;
  canvas.height = height;
  pen.font = '700 14px "Barlow Condensed", "Arial Narrow", sans-serif';
  pen.textBaseline = "middle";
  pen.fillStyle = "#fff";
  pen.fillText(name, glyph ? 0.5 : 2, height / 2 + 1);
  const data = pen.getImageData(0, 0, width, height).data;
  const canvas2 = document.createElement("canvas");
  const pen2 = canvas2.getContext("2d");
  canvas2.width = width * 4;
  canvas2.height = height * 4;
  for (let i = 0; i < height; i++)
    for (let j = 0; j < width; j++) {
      const v = data[(i * width + j) * 4 + 3];
      pen2.beginPath();
      pen2.fillStyle = v > 105 ? c : c + "1c";
      pen2.arc(j * 4 + 2, i * 4 + 2, 1.75, 0, 7);
      pen2.fill();
    }
  if (ledCache.size > 40) {
    ledCache.clear();
  }
  ledCache.set(key, canvas2);
  return canvas2;
};

/* une horloge change chaque seconde : ses chiffres sont peints une seule fois, tous ensemble, puis assemblés */
const LED_DIGITS = "R0123456789: ";
const drawLedClock = (pen, text, c, x, y, width, height) => {
  const digits = {};
  for (const digit of LED_DIGITS) digits[digit] = ledText(digit, c, true);
  const glyphs = [...text].map((digit) => digits[digit]);
  const scale = width / glyphs.reduce((sum, glyph) => sum + glyph.width, 0);
  for (const glyph of glyphs) {
    pen.drawImage(glyph, x, y, glyph.width * scale, height);
    x += glyph.width * scale;
  }
};
