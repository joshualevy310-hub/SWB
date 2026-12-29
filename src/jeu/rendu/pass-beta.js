/* Cosmétiques du pass bêta : « De la rue au ring » */

const TAR = "#17181d"; // le noir mat de Bitume
const SPRAY = "#f4f1e8"; // bombe blanche
const SIGN_BLUE = "#3df0ff";
const SIGN_PINK = "#ff4fc3";
const SIGN_RED = "#ff2438";

/* hasard fixe : même tache à chaque image */
const grit = (n) => {
  const value = Math.sin(n * 91.7 + 4.3) * 43758.5453;
  return value - Math.floor(value);
};

/* un rond, sans rayon minimum : les dessins d'ici travaillent en unités de tête ou de poing */
const streetDisc = (pen, x, y, r) => {
  pen.beginPath();
  pen.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
};

/* ce que le combat raconte à la face Enseigne et aux gants Néon, un état par boxeur */
const streetStates = new WeakMap();
let signNow = null;
let tubesNow = null;

/* un tube de néon : le verre éteint, puis la lumière. `power` : 0 éteint, 1 allumé */
const neonTube = (pen, w, color, power = 1) => {
  pen.lineCap = "round";
  pen.lineJoin = "round";
  for (const [tint, width, alpha] of [
    ["#3b4056", 1.25, 1],
    [color, 5.4, 0.13 * power],
    [color, 2.9, 0.32 * power],
    [color, 1.25, power],
    ["#ffffff", 0.5, 0.95 * power],
  ]) {
    if (alpha <= 0.01) continue;
    pen.save();
    pen.globalAlpha *= Math.min(1, alpha);
    pen.strokeStyle = tint;
    pen.lineWidth = w * width;
    pen.stroke();
    pen.restore();
  }
};

/* un néon qui grésille : `bad` = part du temps où il décroche */
const neonBuzz = (now, seed, bad) => {
  if (reducedMotion) return 1;
  const beat = grit(Math.floor(now / 65) + seed * 17);
  return beat < bad ? 0.12 + 0.3 * grit(beat * 99) : 0.93 + 0.07 * Math.sin(now / 47 + seed);
};

/* les yeux selon l'humeur : trace un œil par côté, puis appelle `paint(plein)` */
const streetEyes = (pen, mood, now, paint) => {
  const blink = !reducedMotion && !["out", "hit"].includes(mood) && now % 4300 < 110;
  for (const side of [-1, 1]) {
    pen.beginPath();
    if (mood === "out") {
      pen.moveTo(side * 0.36 - 0.13, -0.18);
      pen.lineTo(side * 0.36 + 0.13, 0.08);
      pen.moveTo(side * 0.36 + 0.13, -0.18);
      pen.lineTo(side * 0.36 - 0.13, 0.08);
      paint(false);
    } else if (mood === "hit") {
      pen.moveTo(side * 0.52, -0.2);
      pen.lineTo(side * 0.22, -0.04);
      pen.lineTo(side * 0.52, 0.1);
      paint(false);
    } else if (blink || mood === "breath") {
      pen.moveTo(side * 0.18, -0.03);
      pen.lineTo(side * 0.54, -0.05);
      paint(false);
    } else if (mood === "joy" || mood === "grin") {
      pen.moveTo(side * 0.17, 0.03);
      pen.quadraticCurveTo(side * 0.36, -0.27, side * 0.56, 0.03);
      paint(false);
    } else {
      const open = mood === "shock" ? 0.2 : mood === "sad" ? 0.1 : 0.14;
      const tilt = mood === "sad" ? 0.13 : mood === "hard" ? -0.2 : -0.1;
      pen.moveTo(side * 0.15, 0.01 - tilt * 0.35);
      pen.quadraticCurveTo(side * 0.33, -0.04 - open, side * 0.58, -0.05 + tilt);
      pen.quadraticCurveTo(side * 0.44, 0.02 + open * 0.8, side * 0.15, 0.01 - tilt * 0.35);
      pen.closePath();
      paint(true);
    }
  }
};

/* ---------- Capuche : tenue Bitume et emote Capuche ---------- */

/* `up` : 0 = rabattue derrière la nuque, 1 = sur la tête. `eyes` : lumière des yeux */
SWB.render.streetHood = function (pen, x, y, r, { front, side = 0, up = 1, eyes = 1, mood = "base", now = 0 }) {
  if (up <= 0.02) return;
  /* `rise` : le tissu monte derrière la tête ; `close` : le bord se referme sur le visage */
  const rise = easeInOutQuad(clamp(up / 0.62, 0, 1));
  const close = easeInOutQuad(clamp((up - 0.5) / 0.5, 0, 1));
  const drop = (1 - close) * 0.12;
  const outer = (path) => {
    path.moveTo(-0.92, 1.02);
    path.bezierCurveTo(-1.3, 0.5, -1.34, -0.42, -0.86, -0.98 + drop);
    path.quadraticCurveTo(-0.42, -1.4 + drop, 0.06, -1.36 + drop);
    path.quadraticCurveTo(0.56, -1.36 + drop, 0.9, -0.94 + drop);
    path.bezierCurveTo(1.34, -0.4, 1.3, 0.5, 0.92, 1.02);
    path.quadraticCurveTo(0, 1.36, -0.92, 1.02);
    path.closePath();
  };
  pen.save();
  pen.translate(x, y);
  pen.scale(r, r);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  const cloth = pen.createLinearGradient(-1.1, -1, 1.1, 1);
  cloth.addColorStop(0, "#2c2e36");
  cloth.addColorStop(0.42, TAR);
  cloth.addColorStop(1, "#0d0e12");
  const wide = lerp(1.05, 0.8, close);
  const tall = lerp(1.08, 0.86, close);
  const shift = side * 0.4;
  if (rise < 1) {
    const edge = lerp(0.66, -1.5, rise);
    if (!front) {
      /* rabattue : elle pend dans le dos */
      pen.save();
      pen.globalAlpha *= clamp(up * 8, 0, 1) * (1 - rise);
      pen.fillStyle = cloth;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = 0.075;
      pen.beginPath();
      pen.ellipse(0, 1.24, 0.82, 0.5, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    pen.beginPath();
    pen.moveTo(-1.7, edge);
    pen.quadraticCurveTo(0, edge + 0.3, 1.7, edge);
    pen.lineTo(1.7, 1.8);
    pen.lineTo(-1.7, 1.8);
    pen.closePath();
    pen.clip();
  }
  const shape = new Path2D();
  outer(shape);
  if (front) {
    if (close > 0.2) {
      /* l'ombre avale le visage */
      pen.save();
      pen.globalAlpha *= clamp((close - 0.2) * 1.4, 0, 1);
      const dark = pen.createRadialGradient(shift, 0.1, 0.1, shift, 0.1, 0.95);
      dark.addColorStop(0, "#0b0c10");
      dark.addColorStop(1, "#010102");
      pen.fillStyle = dark;
      pen.beginPath();
      pen.arc(0, 0, 1, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
      if (eyes > 0) {
        pen.save();
        pen.beginPath();
        pen.arc(0, 0, 1, 0, Math.PI * 2);
        pen.clip();
        pen.translate(shift, 0.04);
        pen.scale(side ? 0.78 : 1, 1);
        pen.globalAlpha *= Math.min(1, eyes);
        streetEyes(pen, mood, now, (full) => {
          pen.save();
          pen.globalAlpha *= 0.2;
          pen.strokeStyle = "#ffffff";
          pen.lineWidth = 0.24 * Math.max(1, eyes);
          pen.stroke();
          pen.restore();
          pen.strokeStyle = pen.fillStyle = "#ffffff";
          pen.lineWidth = full ? 0.035 : 0.09;
          pen.stroke();
          if (full) pen.fill();
        });
        pen.restore();
      }
    }
    shape.moveTo(shift + (side ? wide * 0.72 : wide), 0.06);
    shape.ellipse(shift, 0.06, side ? wide * 0.72 : wide, tall, 0, 0, Math.PI * 2);
  }
  pen.fillStyle = cloth;
  pen.fill(shape, "evenodd");
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.075;
  pen.stroke(shape);
  pen.save();
  pen.clip(shape, "evenodd");
  pen.strokeStyle = "rgba(255,255,255,.13)";
  pen.lineWidth = 0.05;
  if (front) {
    /* couture du bord et deux plis */
    pen.beginPath();
    pen.ellipse(shift, 0.06, (side ? wide * 0.72 : wide) + 0.11, tall + 0.11, 0, Math.PI * 0.94, Math.PI * 2.06);
    pen.setLineDash([0.12, 0.09]);
    pen.stroke();
    pen.setLineDash([]);
    pen.strokeStyle = "rgba(0,0,0,.5)";
    pen.beginPath();
    pen.moveTo(-1.1, 0.34);
    pen.quadraticCurveTo(-0.92, 0.72, -0.5, 1.02);
    pen.moveTo(1.1, 0.34);
    pen.quadraticCurveTo(0.92, 0.72, 0.5, 1.02);
    pen.stroke();
  } else {
    /* de dos : la couture du milieu et les plis de la nuque */
    pen.beginPath();
    pen.moveTo(0.04, -1.4);
    pen.quadraticCurveTo(-0.03, -0.3, 0.02, 1.2);
    pen.stroke();
    pen.strokeStyle = "rgba(0,0,0,.55)";
    for (const [a, b] of [
      [0.42, 0.16],
      [0.74, 0.1],
    ]) {
      pen.beginPath();
      pen.moveTo(-0.96, a);
      pen.quadraticCurveTo(0, a + b * 2.4, 0.96, a);
      pen.stroke();
    }
  }
  pen.restore();
  pen.restore();
};

/* l'emote : la capuche se rabat, reste baissée, puis les yeux s'allument */
const CAPUCHE = { off: 420, down: 900, up: 1500, dark: 2350, lit: 2560, end: 4700 };
SWB.render.capucheState = (ms, worn) => ({
  up:
    !worn && ms > CAPUCHE.end - 380
      ? clamp((CAPUCHE.end - ms) / 380, 0, 1)
      : ms < CAPUCHE.down
        ? worn
          ? 1 - 0.92 * clamp((ms - CAPUCHE.off) / 380, 0, 1)
          : 0.08 * clamp(ms / 300, 0, 1)
        : lerp(0.08, 1, clamp((ms - CAPUCHE.down) / (CAPUCHE.up - CAPUCHE.down), 0, 1)),
  eyes:
    ms < CAPUCHE.dark
      ? 0
      : 1 + 1.3 * Math.max(0, 1 - (ms - CAPUCHE.dark) / 620) + 0.12 * Math.sin((ms - CAPUCHE.dark) / 160),
});

/* la capuche de ce boxeur, à cette image de l'emote (`frame`) */
SWB.render.hoodie = function (look, frame) {
  const worn = OUTFITS[look.outfit]?.hood === "street" && !/^m-(dino|ninja)/.test(look.mask || "");
  if (frame?.fx === "capuche") return SWB.render.capucheState(frame.ms, worn);
  return { up: worn ? 1 : 0, eyes: 1 };
};

/* ---------- Tenues ---------- */

/* `tools` : at, line, shape, dot et text, dans le repère du torse (voir face-et-dos.js) */
SWB.render.streetTop = function (pen, id, tools, u, front) {
  const { at, line, shape, dot, text } = tools;
  if (id === "o-beta") {
    /* gris chiné */
    for (let i = 0; i < 46; i++) {
      const x = -0.72 + 1.44 * grit(i);
      const y = 0.02 + 1.2 * grit(i + 50);
      line(i % 3 ? "rgba(255,255,255,.22)" : "rgba(26,30,40,.28)", 0.022, [x, y], [x + 0.05, y + 0.012]);
    }
    if (front) {
      line("#5c626d", 0.045, [0, 0.18], [0, 1.1]);
      shape(
        "rgba(38,43,54,.24)",
        [
          [-0.3, 0.66],
          [0.3, 0.66],
          [0.42, 0.98],
          [-0.42, 0.98],
        ],
        "#5c626d",
        0.032,
      );
      for (const side of [-1, 1]) {
        line("#f4f6fa", 0.04, [side * 0.1, 0.06], [side * 0.13, side > 0 ? 0.42 : 0.34]);
        dot("#f4f6fa", side * 0.13, side > 0 ? 0.43 : 0.35, 0.032);
      }
      text("SWB", 0.27, 0.4, 0.2, "#ffffff", "#3b414d");
    } else {
      /* BÊTA à la bombe, souligné, avec ses coulures */
      const [x, y] = at(0, 0.45);
      pen.save();
      pen.translate(x, y);
      pen.rotate(-0.09);
      pen.scale(1, 1.25);
      pen.font = `400 ${Math.max(1, Math.round(0.4 * u))}px "Anton", "Barlow Condensed", sans-serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.strokeStyle = "rgba(20,22,30,.85)";
      pen.lineWidth = 0.1 * u;
      pen.lineJoin = "round";
      pen.strokeText("BÊTA", 0, 0);
      pen.fillStyle = "#ffffff";
      pen.fillText("BÊTA", 0, 0);
      pen.restore();
      line("#ffffff", 0.06, [-0.42, 0.78], [0.44, 0.7]);
      for (const [dx, length] of [
        [-0.27, 0.16],
        [0.05, 0.24],
        [0.3, 0.13],
      ])
        line("#ffffff", 0.03, [dx, 0.74], [dx, 0.76 + length]);
    }
    return;
  }
  /* Bitume : noir sur noir, rien ne brille */
  line("rgba(255,255,255,.1)", 0.05, [-0.42, 0.1], [-0.3, 1.1]);
  line("rgba(0,0,0,.5)", 0.06, [0.36, 0.2], [0.46, 1.1]);
  if (front) {
    line("#000000", 0.06, [0, 0.1], [0, 1.15]);
    line("rgba(255,255,255,.16)", 0.022, [0.03, 0.14], [0.03, 1.1]);
    for (const side of [-1, 1]) {
      line("#34363f", 0.036, [side * 0.12, 0.04], [side * 0.15, side > 0 ? 0.5 : 0.4]);
      line("rgba(0,0,0,.65)", 0.05, [side * 0.42, 0.66], [side * 0.24, 0.92]);
    }
    shape("#0c0d11", [
      [0.16, 0.3],
      [0.4, 0.3],
      [0.4, 0.37],
      [0.16, 0.37],
    ]);
  } else {
    text("SWB", 0, 0.44, 0.5, "#23252c", "#0f1014");
    line("rgba(0,0,0,.55)", 0.05, [-0.5, 0.84], [0.5, 0.84]);
  }
};

/* ---------- Chaussures usées ---------- */

SWB.render.wornShoe = function (pen, limb, side, n, a, front) {
  const { fx: x, fy: y } = limb;
  const lean = side * 0.05 * n;
  const top = { x: lerp(limb.kx, x, 0.6), y: lerp(limb.ky, y, 0.6) };
  for (const [color, width] of [
    [COLORS.ink, 0.42],
    ["#1f2127", 0.32],
  ]) {
    pen.strokeStyle = color;
    pen.lineWidth = n * width * a;
    SWB.engine.line(pen, top.x, top.y, x, y - 0.08 * n);
  }
  pen.lineWidth = Math.max(1, n * 0.05);
  pen.strokeStyle = COLORS.ink;
  pen.fillStyle = "#1f2127";
  pen.beginPath();
  pen.ellipse(x + lean, y - 0.05 * n, 0.28 * n, 0.16 * n, 0, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  /* semelle blanche jaunie, bout râpé */
  const sole = [x + lean - 0.3 * n, y + 0.02 * n, 0.6 * n, 0.1 * n];
  pen.fillStyle = "#e6dfcd";
  pen.beginPath();
  if (pen.roundRect) pen.roundRect(...sole, 0.04 * n);
  else pen.rect(...sole);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "rgba(96,78,52,.75)";
  for (let i = 0; i < 5; i++) {
    pen.fillRect(sole[0] + (0.05 + 0.48 * grit(i + side)) * n, sole[1] + 0.05 * n, 0.045 * n, 0.035 * n);
  }
  if (front) {
    pen.fillStyle = "#e6dfcd";
    pen.beginPath();
    pen.ellipse(x + lean, y - 0.01 * n, 0.17 * n, 0.075 * n, 0, Math.PI, 0);
    pen.fill();
  }
  pen.strokeStyle = "rgba(190,196,208,.7)";
  pen.lineWidth = Math.max(0.8, n * 0.022);
  SWB.engine.line(pen, x + lean - 0.22 * n, y - 0.1 * n, x + lean - 0.1 * n, y - 0.06 * n);
  SWB.engine.line(pen, x + lean + 0.14 * n, y - 0.13 * n, x + lean + 0.22 * n, y - 0.07 * n);
  /* lacets, dont un défait */
  pen.strokeStyle = "#efeadd";
  pen.lineWidth = Math.max(1, n * 0.032);
  for (let k = 0.18; k < 0.85; k += 0.2) {
    const px = lerp(top.x, x, k);
    const py = lerp(top.y, y, k) - 0.05 * n;
    SWB.engine.line(pen, px - 0.09 * n, py - 0.02 * n, px + 0.09 * n, py + 0.025 * n);
  }
  if (front && side > 0) {
    pen.beginPath();
    pen.moveTo(x + 0.06 * n, y - 0.16 * n);
    pen.quadraticCurveTo(x + 0.3 * n, y - 0.14 * n, x + 0.36 * n, y + 0.09 * n);
    pen.stroke();
  }
};

/* ---------- Cape taguée ---------- */

/* le tag suit le tissu : F(x, y) donne le point de la cape, x de -1 à 1, y de 0 à 1 */
const CAPE_TAG = {
  crown: [
    [-0.34, 0.27],
    [-0.42, 0.13],
    [-0.18, 0.21],
    [0, 0.08],
    [0.18, 0.21],
    [0.42, 0.13],
    [0.34, 0.27],
    [-0.34, 0.27],
  ],
  letters: [
    [
      [-0.3, 0.37],
      [-0.5, 0.34],
      [-0.66, 0.38],
      [-0.62, 0.45],
      [-0.4, 0.49],
      [-0.36, 0.56],
      [-0.52, 0.61],
      [-0.7, 0.57],
    ],
    [
      [-0.24, 0.35],
      [-0.16, 0.6],
      [-0.02, 0.43],
      [0.1, 0.6],
      [0.2, 0.34],
    ],
    [
      [0.34, 0.6],
      [0.32, 0.36],
      [0.54, 0.35],
      [0.62, 0.41],
      [0.36, 0.47],
      [0.64, 0.5],
      [0.64, 0.58],
      [0.32, 0.61],
    ],
  ],
  swoosh: [
    [-0.72, 0.71],
    [-0.2, 0.67],
    [0.4, 0.68],
    [0.76, 0.64],
  ],
  drips: [
    [-0.52, 0.6, 0.1],
    [-0.16, 0.6, 0.17],
    [0.34, 0.6, 0.13],
    [0.05, 0.68, 0.12],
  ],
};
SWB.render.capeTag = function (pen, point, size) {
  /* le haut de la cape se plisse sur les épaules : le tag commence plus bas */
  const F = (x, y) => point(x * 0.9, lerp(0.26, 0.9, (y - 0.08) / 0.77));
  const trace = (points) => {
    const list = points.map(([x, y]) => F(x, y));
    pen.beginPath();
    pen.moveTo(...list[0]);
    for (let i = 1; i < list.length - 1; i++) {
      const [ax, ay] = list[i];
      const [bx, by] = list[i + 1];
      pen.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
    }
    pen.lineTo(...list.at(-1));
  };
  pen.save();
  pen.lineCap = "round";
  pen.lineJoin = "round";
  /* voile de bombe, puis le trait */
  for (const [color, width, alpha] of [
    ["#ff3d6e", 0.3, 0.13],
    [SPRAY, 0.2, 0.14],
    [SPRAY, 0.105, 1],
  ]) {
    pen.globalAlpha = alpha;
    pen.strokeStyle = color;
    pen.lineWidth = size * width;
    for (const letter of CAPE_TAG.letters) {
      trace(letter);
      pen.stroke();
    }
  }
  pen.globalAlpha = 1;
  pen.strokeStyle = "#ff3d6e";
  pen.lineWidth = size * 0.075;
  pen.beginPath();
  CAPE_TAG.crown.forEach(([x, y], index) => (index ? pen.lineTo(...F(x, y)) : pen.moveTo(...F(x, y))));
  pen.stroke();
  trace(CAPE_TAG.swoosh);
  pen.stroke();
  for (const [x, y, length] of CAPE_TAG.drips) {
    const low = F(x, y + length);
    pen.strokeStyle = x === 0.05 ? "#ff3d6e" : SPRAY;
    pen.lineWidth = size * 0.045;
    pen.beginPath();
    pen.moveTo(...F(x, y));
    pen.lineTo(...low);
    pen.stroke();
    streetDisc(pen, low[0], low[1], size * 0.036);
    pen.fillStyle = pen.strokeStyle;
    pen.fill();
  }
  /* éclaboussures */
  pen.fillStyle = SPRAY;
  for (let i = 0; i < 9; i++) {
    const [x, y] = F(-0.8 + 1.6 * grit(i + 7), 0.3 + 0.42 * grit(i + 23));
    streetDisc(pen, x, y, size * (0.012 + 0.018 * grit(i + 40)));
    pen.fill();
  }
  pen.restore();
};

/* ---------- Bandana ---------- */

/* posé sur le bas du visage ; les yeux restent ceux du joueur */
SWB.render.bandana = function (pen, x, y, r, now) {
  pen.save();
  pen.translate(x, y);
  pen.scale(r, r);
  pen.beginPath();
  pen.arc(0, 0, 0.99, 0, Math.PI * 2);
  pen.clip();
  const breath = reducedMotion ? 0 : 0.012 * Math.sin(now / 420);
  pen.beginPath();
  pen.moveTo(-1.05, 0.06);
  pen.quadraticCurveTo(-0.5, 0.26, 0, 0.13 + breath);
  pen.quadraticCurveTo(0.5, 0.26, 1.05, 0.06);
  pen.lineTo(1.05, 1.1);
  pen.lineTo(-1.05, 1.1);
  pen.closePath();
  const cloth = pen.createLinearGradient(0, 0.1, 0, 1);
  cloth.addColorStop(0, "#25272f");
  cloth.addColorStop(1, "#0d0e12");
  pen.fillStyle = cloth;
  pen.fill();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.07;
  pen.stroke();
  pen.clip();
  pen.strokeStyle = SPRAY;
  pen.lineWidth = 0.035;
  pen.setLineDash([0.09, 0.07]);
  pen.beginPath();
  pen.moveTo(-1.05, 0.17);
  pen.quadraticCurveTo(-0.5, 0.37, 0, 0.24 + breath);
  pen.quadraticCurveTo(0.5, 0.37, 1.05, 0.17);
  pen.stroke();
  pen.setLineDash([]);
  /* motif cachemire : gouttes et points */
  pen.fillStyle = SPRAY;
  for (const [px, py, turn, size] of [
    [-0.46, 0.55, 0.5, 1],
    [0.46, 0.55, -0.5, 1],
    [0, 0.66, 0, 1.15],
  ]) {
    pen.save();
    pen.translate(px, py);
    pen.rotate(turn);
    pen.scale(size, size);
    pen.lineWidth = 0.035;
    pen.beginPath();
    pen.moveTo(0, -0.15);
    pen.bezierCurveTo(0.17, -0.02, 0.13, 0.15, 0, 0.15);
    pen.bezierCurveTo(-0.13, 0.15, -0.13, 0, 0, -0.15);
    pen.stroke();
    streetDisc(pen, 0, 0.05, 0.035);
    pen.fill();
    pen.restore();
  }
  for (const [px, py] of [
    [-0.24, 0.47],
    [0.24, 0.47],
    [-0.7, 0.4],
    [0.7, 0.4],
    [-0.25, 0.79],
    [0.25, 0.79],
  ]) {
    streetDisc(pen, px, py, 0.032);
    pen.fill();
  }
  pen.strokeStyle = "rgba(0,0,0,.45)";
  pen.lineWidth = 0.045;
  pen.beginPath();
  pen.moveTo(-0.95, 0.42);
  pen.quadraticCurveTo(-0.72, 0.6, -0.62, 0.9);
  pen.moveTo(0.95, 0.42);
  pen.quadraticCurveTo(0.72, 0.6, 0.62, 0.9);
  pen.stroke();
  pen.restore();
};

/* de dos : le tissu fait le tour, le nœud et ses deux pans flottent */
SWB.render.bandanaKnot = function (pen, x, y, r, now, sway) {
  const flap = reducedMotion ? 0 : Math.sin(now / 280) * 0.07;
  pen.save();
  pen.translate(x, y);
  pen.scale(r, r);
  pen.lineJoin = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.06;
  pen.fillStyle = TAR;
  pen.save();
  pen.beginPath();
  pen.arc(0, 0, 1.02, 0, Math.PI * 2);
  pen.clip();
  pen.beginPath();
  pen.moveTo(-1.1, 0.1);
  pen.quadraticCurveTo(0, 0.36, 1.1, 0.1);
  pen.lineTo(1.1, 0.44);
  pen.quadraticCurveTo(0, 0.62, -1.1, 0.44);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.restore();
  for (const side of [-1, 1]) {
    const tip = side * 0.34 + (sway || 0) / r + flap * side;
    pen.beginPath();
    pen.moveTo(0, 0.4);
    pen.quadraticCurveTo(side * 0.36, 0.66, tip + side * 0.16, 1.18);
    pen.lineTo(tip - side * 0.12, 1.24);
    pen.quadraticCurveTo(side * 0.06, 0.8, 0, 0.4);
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  pen.beginPath();
  pen.ellipse(0, 0.42, 0.17, 0.13, 0, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.restore();
};

/* ---------- Gants ---------- */

/* le poing vu de face (rond) ou de profil (ovale) */
const streetFist = (pen, facing) => {
  pen.beginPath();
  if (facing) pen.arc(0, 0, 0.98, 0, Math.PI * 2);
  else pen.ellipse(0, 0, 1.02, 0.87, 0, 0, Math.PI * 2);
};

/* Bandes de rue : des mains bandées, du tissu usé et rien d'autre */
SWB.render.wrapGlove = function (pen, x, y, s, angle, side, facing) {
  const flip = facing ? 1 : -(side || 1);
  pen.save();
  pen.translate(x, y);
  pen.rotate(facing ? 0 : angle);
  pen.scale(s, s);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.13;
  const cloth = pen.createLinearGradient(0, -1, 0, 1);
  cloth.addColorStop(0, "#f3ecdb");
  cloth.addColorStop(0.55, "#dccfb4");
  cloth.addColorStop(1, "#a89a7c");
  pen.fillStyle = cloth;
  if (!facing) {
    pen.beginPath();
    pen.moveTo(-0.6, -0.56);
    pen.lineTo(-1.62, -0.46);
    pen.lineTo(-1.62, 0.46);
    pen.lineTo(-0.6, 0.56);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.save();
    pen.lineWidth = 0.055;
    pen.strokeStyle = "rgba(92,76,48,.75)";
    for (let i = 0; i < 4; i++) {
      pen.beginPath();
      pen.moveTo(-1.5 + i * 0.24, -0.5);
      pen.lineTo(-1.36 + i * 0.24, 0.5);
      pen.stroke();
    }
    pen.restore();
  }
  streetFist(pen, facing);
  pen.fill();
  pen.stroke();
  pen.save();
  streetFist(pen, facing);
  pen.clip();
  /* tours de bande, un peu de travers */
  pen.lineWidth = 0.06;
  pen.strokeStyle = "rgba(92,76,48,.72)";
  for (let i = -3; i <= 3; i++) {
    pen.beginPath();
    pen.moveTo(i * 0.3 - 0.14, -1.1);
    pen.quadraticCurveTo(i * 0.3 + 0.1, 0, i * 0.3 + (i % 2 ? 0.16 : -0.06), 1.1);
    pen.stroke();
  }
  /* poussière du bitume sur les phalanges */
  pen.fillStyle = "rgba(66,58,48,.34)";
  for (let i = 0; i < 9; i++) {
    const px = facing ? -0.6 + 1.2 * grit(i + 3) : 0.35 + 0.6 * grit(i + 3);
    const py = facing ? -0.5 + 0.7 * grit(i + 13) : -0.6 + 1.2 * grit(i + 13);
    streetDisc(pen, px, py, 0.06 + 0.09 * grit(i + 30));
    pen.fill();
  }
  pen.restore();
  if (!facing) {
    /* le pouce, et le bout de bande qui dépasse */
    pen.lineWidth = 0.1;
    pen.beginPath();
    pen.ellipse(0.02, flip * 0.6, 0.48, 0.26, flip * 0.24, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(-1.5, flip * -0.4);
    pen.quadraticCurveTo(-1.95, flip * -0.75, -2.15, flip * -0.45);
    pen.lineTo(-2.02, flip * -0.24);
    pen.quadraticCurveTo(-1.85, flip * -0.5, -1.55, flip * -0.12);
    pen.closePath();
    pen.fill();
    pen.lineWidth = 0.075;
    pen.stroke();
  }
  pen.restore();
};

/* gants Néon : cuir noir et tubes ; ils grésillent au repos et flashent au coup */
SWB.render.tubeGlove = function (pen, x, y, s, angle, now, side, facing) {
  const flip = facing ? 1 : -(side || 1);
  /* un gant vu de face arrive droit sur toi : il est toujours allumé */
  const hot = facing && game.mode === "play" ? 1 : !tubesNow?.side || tubesNow.side === side ? tubesNow?.punch || 0 : 0;
  const flash = clamp(hot * 1.25 - 0.2, 0, 1);
  const blue = Math.max(neonBuzz(now, 3 + (side || 0), 0.05), flash);
  const pink = Math.max(neonBuzz(now, 8 + (side || 0), 0.09), flash);
  pen.save();
  pen.translate(x, y);
  pen.rotate(facing ? 0 : angle);
  pen.scale(s, s);
  const reach = 1.75 + 0.9 * flash;
  const glow = pen.createRadialGradient(0, 0, 0.7, 0, 0, reach);
  glow.addColorStop(0, `rgba(61,240,255,${0.34 * blue + 0.5 * flash})`);
  glow.addColorStop(0.55, `rgba(255,79,195,${0.16 * pink + 0.3 * flash})`);
  glow.addColorStop(1, "rgba(255,79,195,0)");
  pen.fillStyle = glow;
  pen.fillRect(-reach, -reach, reach * 2, reach * 2);
  pen.strokeStyle = COLORS.ink;
  pen.lineJoin = "round";
  if (!facing) {
    pen.fillStyle = "#14151c";
    pen.lineWidth = 0.1;
    pen.beginPath();
    pen.moveTo(-0.7, -0.6);
    pen.lineTo(-1.5, -0.52);
    pen.lineTo(-1.5, 0.52);
    pen.lineTo(-0.7, 0.6);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(-1.2, -0.52);
    pen.quadraticCurveTo(-1.3, 0, -1.2, 0.52);
    neonTube(pen, 0.085, SIGN_PINK, pink);
  }
  streetFist(pen, facing);
  const leather = pen.createRadialGradient(0.3, -0.4, 0.05, 0, 0, 1.05);
  leather.addColorStop(0, flash > 0.3 ? "#5b6c86" : "#343748");
  leather.addColorStop(0.45, "#15161e");
  leather.addColorStop(1, "#07070b");
  pen.fillStyle = leather;
  pen.lineWidth = 0.11;
  pen.fill();
  pen.stroke();
  if (!facing) {
    pen.beginPath();
    pen.ellipse(0, flip * 0.61, 0.5, 0.26, flip * 0.24, 0, Math.PI * 2);
    pen.fillStyle = "#101118";
    pen.lineWidth = 0.08;
    pen.fill();
    pen.stroke();
  }
  /* le tube fait le tour du poing, l'éclair est dessus */
  pen.beginPath();
  if (facing) pen.arc(0, 0, 0.78, 0.35, Math.PI * 2 - 0.1);
  else pen.ellipse(0.04, 0, 0.8, 0.66, 0, -2.5, 2.3);
  neonTube(pen, 0.085, SIGN_BLUE, blue);
  pen.beginPath();
  const cx = facing ? 0 : 0.16;
  const cy = facing ? 0 : -flip * 0.1;
  pen.moveTo(cx + 0.16, cy - 0.42);
  pen.lineTo(cx - 0.17, cy + 0.04);
  pen.lineTo(cx + 0.13, cy + 0.02);
  pen.lineTo(cx - 0.14, cy + 0.44);
  neonTube(pen, 0.09, SIGN_PINK, pink);
  if (flash > 0.45 && !facing) {
    pen.save();
    pen.globalAlpha *= flash;
    pen.strokeStyle = "#ffffff";
    pen.lineWidth = 0.07;
    for (const turn of [-0.7, -0.25, 0.25, 0.7]) {
      pen.beginPath();
      pen.moveTo(Math.cos(turn) * 1.2, Math.sin(turn) * 1.2);
      pen.lineTo(Math.cos(turn) * (1.5 + 0.35 * flash), Math.sin(turn) * (1.5 + 0.35 * flash));
      pen.stroke();
    }
    pen.restore();
  }
  pen.restore();
};

/* ---------- Visage Enseigne ---------- */

/* ce que vit ce boxeur : il touche, il encaisse, il va perdre */
const signRead = (rig, state, now) => {
  const fight = game.game === "vs" && game.mode === "play" && game.vs?.started ? game.vs : null;
  let mine = 1;
  let theirs = 1;
  if (fight) {
    const player = game.hp / (fight.pMax || 100);
    const bot = fight.botHp / (fight.botMax || 100);
    [mine, theirs] = rig === game.player ? [player, bot] : [bot, player];
  }
  if (theirs < state.theirs - 0.001) state.smile = now;
  if (mine < state.mine - 0.001 || rig.hit > 0.6) state.fizz = now;
  Object.assign(state, { mine, theirs, low: !!fight && mine < 0.3 });
};

/* appelé une fois par boxeur et par image, juste avant de le dessiner */
SWB.render.streetTick = function (rig, now, look) {
  signNow = tubesNow = null;
  if (look.face !== "f-beta-enseigne" && look.gfx !== "tubes") return;
  let state = streetStates.get(rig);
  if (!state || now < state.now - 50) {
    state = { mine: 1, theirs: 1, smile: -1e9, fizz: -1e9, low: false, punch: 0, side: 0 };
    streetStates.set(rig, state);
  }
  state.now = now;
  if (look.face === "f-beta-enseigne") {
    signRead(rig, state, now);
    signNow = state;
  }
  if (look.gfx !== "tubes") return;
  tubesNow = state;
  if (game.mode === "menu" && !(rig.punchK > 0)) {
    /* vitrine : un poing flashe, puis l'autre */
    const beat = now % 2600;
    state.punch = reducedMotion ? 0 : Math.max(0, 1 - Math.abs((beat % 1300) - 200) / 200);
    state.side = beat < 1300 ? 1 : -1;
    return;
  }
  const striking = rig !== game.player && game.mode === "play" && game.bot?.phase === "strike";
  state.punch = Math.max(striking ? 1 : 0, clamp(rig.punchK || 0, 0, 1));
  state.side = striking ? 0 : rig.punchSide || 0;
};

SWB.render.signFace = function (pen, x, y, s, now, expressionMood) {
  const state = signNow || { smile: -1e9, fizz: -1e9, low: false };
  const smile = now - state.smile < 1200 && now >= state.smile;
  const fizz = now - state.fizz < 650 && now >= state.fizz;
  const mood =
    expressionMood === "base" && smile ? "joy" : expressionMood === "grin" ? "joy" : expressionMood || "base";
  const bad = mood === "out" ? 0.8 : fizz ? 0.5 : state.low ? 0.2 : 0.035;
  const eyes = state.low ? SIGN_RED : SIGN_BLUE;
  const line = state.low ? SIGN_RED : SIGN_PINK;
  const joy = mood === "joy";
  pen.save();
  pen.translate(x, y);
  pen.scale(s, s);
  /* le cadre : un tube coupé en deux, comme sur une vraie enseigne */
  for (const [from, to, seed] of [
    [-Math.PI * 0.44, Math.PI * 0.42, 1],
    [Math.PI * 0.56, Math.PI * 1.44, 2],
  ]) {
    pen.beginPath();
    pen.arc(0, 0, 0.84, from, to);
    neonTube(pen, 0.05, line, neonBuzz(now, seed, bad));
  }
  const light = neonBuzz(now, 5, bad);
  streetEyes(pen, mood, now, () => neonTube(pen, 0.075, eyes, light));
  pen.beginPath();
  if (joy) {
    pen.moveTo(-0.4, 0.26);
    pen.quadraticCurveTo(0, 0.78, 0.4, 0.26);
    pen.closePath();
  } else if (mood === "shock") {
    pen.ellipse(0, 0.42, 0.12, 0.15, 0, 0, Math.PI * 2);
  } else if (mood === "hit" || mood === "out" || state.low) {
    pen.moveTo(-0.34, 0.42);
    for (let i = 1; i <= 6; i++) pen.lineTo(-0.34 + (0.68 * i) / 6, 0.42 + (i % 2 ? -0.1 : 0.08));
  } else if (mood === "sad") {
    pen.moveTo(-0.26, 0.5);
    pen.quadraticCurveTo(0, 0.3, 0.26, 0.5);
  } else {
    pen.moveTo(-0.24, 0.4);
    pen.quadraticCurveTo(0.02, 0.5, 0.28, 0.34);
  }
  neonTube(pen, 0.07, line, neonBuzz(now, 9, bad));
  if (fizz && !reducedMotion) {
    pen.fillStyle = "#fff6c9";
    for (let i = 0; i < 5; i++) {
      const life = ((now - state.fizz) / 650 + i * 0.2) % 1;
      const turn = grit(i + Math.floor(now / 650)) * Math.PI * 2;
      pen.globalAlpha = 1 - life;
      streetDisc(pen, Math.cos(turn) * (0.8 + 0.5 * life), Math.sin(turn) * (0.8 + 0.5 * life), 0.045);
      pen.fill();
    }
  }
  pen.restore();
};

/* le boîtier : une tête noire et le reflet du tube sur le bord */
SWB.render.signSkull = function (pen, x, y, r) {
  const color = signNow?.low ? "255,36,56" : "255,79,195";
  const glass = pen.createRadialGradient(x, y, r * 0.5, x, y, r);
  glass.addColorStop(0, `rgba(${color},0)`);
  glass.addColorStop(1, `rgba(${color},.3)`);
  pen.fillStyle = glass;
  streetDisc(pen, x, y, r * 0.97);
  pen.fill();
};

/* de dos : les fixations et le câble de l'enseigne */
SWB.render.signBack = function (pen, x, y, r, now) {
  pen.save();
  pen.translate(x, y);
  pen.scale(r, r);
  pen.beginPath();
  pen.arc(0, 0, 0.84, -2.7, -0.44);
  neonTube(pen, 0.045, signNow?.low ? SIGN_RED : SIGN_PINK, neonBuzz(now, 2, signNow?.low ? 0.2 : 0.035));
  pen.strokeStyle = "#4b5068";
  pen.lineWidth = 0.07;
  pen.beginPath();
  pen.moveTo(0, -0.05);
  pen.bezierCurveTo(0.3, 0.25, -0.25, 0.5, 0.05, 1.05);
  pen.stroke();
  pen.fillStyle = "#2a2d3b";
  pen.fillRect(-0.26, -0.26, 0.52, 0.34);
  pen.strokeStyle = "#565c78";
  pen.lineWidth = 0.04;
  pen.strokeRect(-0.26, -0.26, 0.52, 0.34);
  pen.fillStyle = "#ffd23f";
  for (const side of [-1, 1]) {
    streetDisc(pen, side * 0.17, -0.09, 0.035);
    pen.fill();
  }
  pen.restore();
};
