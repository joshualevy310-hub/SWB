/* Dessin des trois coffres de mode. Repère : largeur de -96 à 96, sol à 63, charnière à -10. */

SWB.chests.drawModeChestBody = function (pen, t, state) {
  const ink = "#0b0818";
  const tools = {
    poly(points, fill, stroke, width = 3) {
      pen.beginPath();
      for (let i = 0; i < points.length; i += 2) pen.lineTo(points[i], points[i + 1]);
      pen.closePath();
      tools.paint(fill, stroke, width);
    },
    box(x, y, width, height, radius, fill, stroke, line = 3) {
      pen.beginPath();
      pen.roundRect(x, y, width, height, radius);
      tools.paint(fill, stroke, line);
    },
    disc(x, y, radius, fill, stroke, line = 2) {
      pen.beginPath();
      pen.arc(x, y, radius, 0, Math.PI * 2);
      tools.paint(fill, stroke, line);
    },
    path(text, fill, stroke, width = 3) {
      const shape = new Path2D(text);
      if (fill) {
        pen.fillStyle = fill;
        pen.fill(shape);
      }
      if (stroke) {
        pen.strokeStyle = stroke;
        pen.lineWidth = width;
        pen.stroke(shape);
      }
    },
    paint(fill, stroke, width) {
      if (fill) {
        pen.fillStyle = fill;
        pen.fill();
      }
      if (stroke) {
        pen.strokeStyle = stroke;
        pen.lineWidth = width;
        pen.stroke();
      }
    },
    fade(y0, y1, ...colors) {
      const gradient = pen.createLinearGradient(0, y0, 0, y1);
      colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
      return gradient;
    },
    /* dessine le couvercle, soulevé et écrasé à mesure qu'il s'ouvre */
    lid(draw) {
      pen.save();
      pen.translate(0, -10 - state.lift);
      pen.scale(1, 1 - 0.38 * state.open);
      draw();
      pen.restore();
    },
  };
  pen.save();
  ({
    classique: SWB.chests.drawClassicChest,
    urbain: SWB.chests.drawUrbanChest,
    ultime: SWB.chests.drawUltimateChest,
  })[t](pen, tools, ink, state);
  pen.restore();
};

/* Classique : un petit ring. Tapis blanc, trois cordes, coins rouge et bleu, une paire de gants pendue devant. */
SWB.chests.drawClassicChest = function (pen, { poly, box, disc, path, fade, lid }, ink, { now, alive, open }) {
  const posts = [
    [-1, "#ff5a66", "#c01830", "#6d0a1c"],
    [1, "#74b4ff", "#2a6fe0", "#123a86"],
  ];
  /* caisse : la jupe du ring */
  box(-88, -10, 176, 73, 7, fade(-10, 63, "#ffffff", "#d3dcea", "#8f9db6"), ink, 5);
  poly([-85, 39, 85, 39, 85, 60, -85, 60], fade(39, 60, "#2f6fd6", "#173c85"));
  poly([-85, 36, 85, 36, 85, 41, -85, 41], "#f2c14e", ink, 1.6);
  pen.fillStyle = "rgba(255,255,255,.75)";
  for (let x = -76; x <= 76; x += 19) SWB.render.star(pen, x, 50.5, 5, "rgba(255,255,255,.85)");
  /* couvercle : le tapis bombé et ses cordes */
  lid(() => {
    path("M-92 0 V-24 Q-92 -45 -70 -45 H70 Q92 -45 92 -24 V0 Z", fade(-45, 0, "#31497f", "#1b2a52", "#0f1833"), ink, 5);
    path("M-30 -42 H30 L58 -3 H-58 Z", "rgba(255,246,214,.2)");
    path("M-12 -42 H12 L26 -3 H-26 Z", "rgba(255,246,214,.22)");
    ["#e02a44", "#ffffff", "#2a6fe0"].forEach((color, i) => {
      const y = -33 + i * 11;
      pen.lineCap = "round";
      pen.strokeStyle = ink;
      pen.lineWidth = 8;
      SWB.engine.line(pen, -80, y, 80, y);
      pen.strokeStyle = color;
      pen.lineWidth = 4.6;
      SWB.engine.line(pen, -80, y, 80, y);
      pen.strokeStyle = "rgba(255,255,255,.55)";
      pen.lineWidth = 1.2;
      SWB.engine.line(pen, -76, y - 1.2, 76, y - 1.2);
    });
    for (const [side, light, mid, dark] of posts) {
      const x = side * 86 - 11;
      box(x, -49, 22, 51, 6, fade(-49, 2, light, mid, dark), ink, 3.4);
      box(x + 4, -45, 4, 40, 2, "rgba(255,255,255,.4)");
    }
  });
  for (const [side, light, mid, dark] of posts) {
    const x = side * 86 - 11;
    box(x, -10, 22, 74, 6, fade(-10, 64, light, mid, dark), ink, 3.4);
    box(x + 4, -5, 4, 60, 2, "rgba(255,255,255,.35)");
    for (const y of [4, 48]) box(x - 1, y, 24, 6, 2, "#f2c14e", ink, 1.8);
  }
  /* la paire de gants, qui se balance un peu */
  const swing = alive ? Math.sin(now / 520) * 0.07 : 0;
  pen.save();
  pen.translate(0, -12 - 10 * open);
  disc(0, 0, 7, "#f2c14e", ink, 2.4);
  for (const side of [1, -1]) {
    pen.save();
    pen.rotate(side * (0.42 + 0.3 * open) + swing);
    pen.strokeStyle = ink;
    pen.lineWidth = 5;
    SWB.engine.line(pen, 0, 0, 0, 15);
    pen.strokeStyle = "#fff6df";
    pen.lineWidth = 2.4;
    SWB.engine.line(pen, 0, 0, 0, 15);
    pen.scale(side, 1);
    box(-9, 13, 18, 12, 3, "#fff6df", ink, 2.6);
    path(
      "M-10 24 Q-19 34 -16 47 Q-12 60 3 59 Q17 57 17 42 Q17 34 11 25 Z",
      fade(24, 60, "#ff6270", "#d7263d", "#86101f"),
      ink,
      3,
    );
    path("M-11 28 Q-23 29 -21 40 Q-18 48 -8 42", "#e8384e", ink, 2.6);
    path("M3 31 Q12 34 11 45", null, "rgba(255,255,255,.7)", 3);
    pen.restore();
  }
  pen.restore();
};

/* Urbain : une benne de rue. Tôle ondulée, bande de chantier, une couronne taguée qui coule, un cadenas. */
SWB.chests.drawUrbanChest = function (pen, { poly, box, disc, path, fade, lid }, ink, { now, alive, pulse, open }) {
  const stripes = (x, y, width, height) => {
    pen.save();
    pen.beginPath();
    pen.rect(x, y, width, height);
    pen.fillStyle = "#ffc93c";
    pen.fill();
    pen.clip();
    for (let k = x - height; k < x + width + height; k += 20)
      poly([k, y + height, k + 10, y + height, k + 10 + height, y, k + height, y], "#1a1712");
    pen.restore();
    pen.strokeStyle = ink;
    pen.lineWidth = 2;
    pen.strokeRect(x, y, width, height);
  };
  for (const side of [-1, 1]) {
    disc(side * 66, 63, 9, "#3a4350", ink, 3.4);
    disc(side * 66, 63, 3, "#aeb8c4");
  }
  poly([-94, -10, 94, -10, 86, 60, -86, 60], fade(-10, 60, "#3fb3a6", "#23756f", "#0f3f40"), ink, 5);
  /* tôle ondulée */
  for (let i = 0; i < 9; i++) {
    const x = -76 + i * 19;
    pen.strokeStyle = "rgba(5,30,32,.45)";
    pen.lineWidth = 4;
    SWB.engine.line(pen, x, -4, x * 0.92, 44);
    pen.strokeStyle = "rgba(190,255,244,.35)";
    pen.lineWidth = 1.6;
    SWB.engine.line(pen, x + 3.4, -4, (x + 3.4) * 0.92, 44);
  }
  stripes(-86, 45, 172, 12);
  /* poignées de levage */
  for (const side of [-1, 1]) box(side * 91 - 9, 8, 18, 22, 4, fade(8, 30, "#dfe6ec", "#7f8b98"), ink, 3);
  /* le tag : une couronne à la bombe, qui coule */
  pen.save();
  pen.translate(0, 18);
  pen.rotate(-0.07);
  const crown = "M-36 17 L-41 -14 L-19 3 L0 -24 L19 3 L41 -14 L36 17 Z";
  pen.lineJoin = "round";
  path(crown, null, "rgba(255,72,150,.45)", 15);
  path(crown, "#ff4f9a", "#fff2f8", 4);
  path("M-30 11 L-32 -2 L-18 9 L0 -13 L18 9 L32 -2 L30 11 Z", "rgba(255,221,87,.95)");
  pen.lineCap = "round";
  for (const [x, length] of [
    [-27, 13],
    [-6, 20],
    [14, 10],
    [29, 17],
  ]) {
    const drop = length + (alive ? 2.5 * Math.sin(now / 900 + x) : 0);
    pen.strokeStyle = "#ff4f9a";
    pen.lineWidth = 4;
    SWB.engine.line(pen, x, 16, x, 16 + drop);
    disc(x, 16 + drop, 2.9, "#ff4f9a");
  }
  pen.restore();
  /* couvercle de benne, en deux pans */
  lid(() => {
    path(
      "M-97 0 L-90 -24 Q-88 -31 -79 -31 H79 Q88 -31 90 -24 L97 0 Z",
      fade(-31, 0, "#566273", "#343d4b", "#1c222d"),
      ink,
      5,
    );
    path("M-83 -26 H83 L86 -19 H-86 Z", "rgba(255,255,255,.28)");
    pen.strokeStyle = ink;
    pen.lineWidth = 3.4;
    SWB.engine.line(pen, 0, -30, 0, -2);
    for (const side of [-1, 1]) {
      box(side * 48 - 17, -19, 34, 9, 4, "#aeb8c4", ink, 2.6);
      box(side * 48 - 13, -17, 26, 2.4, 1, "rgba(255,255,255,.7)");
    }
    /* autocollants */
    pen.save();
    pen.translate(-73, -11);
    pen.rotate(-0.3);
    box(-8, -6, 16, 12, 2, "#ffe14d", ink, 1.6);
    pen.restore();
    pen.save();
    pen.translate(74, -10);
    pen.rotate(0.24);
    SWB.render.star(pen, 0, 0, 9.5, ink);
    SWB.render.star(pen, 0, 0, 7, "#7dffe9");
    pen.restore();
  });
  /* cadenas : il pend, puis s'ouvre */
  pen.save();
  pen.translate(0, -8);
  pen.rotate(open * 0.5 + (alive ? 0.05 * Math.sin(now / 600) : 0));
  path("M-7 4 V-5 A7 7 0 0 1 7 -5 V4", null, ink, 8);
  path("M-7 4 V-5 A7 7 0 0 1 7 -5 V4", null, "#dbe3ea", 4);
  box(-12, 2, 24, 18, 4, fade(2, 20, "#ffe58a", "#e0a524", "#94600c"), ink, 3);
  disc(0, 10, 3, ink);
  pen.restore();
  if (alive) {
    /* le néon d'une enseigne se reflète sur le bord */
    pen.strokeStyle = `rgba(125,255,233,${0.25 + 0.45 * pulse})`;
    pen.lineWidth = 2;
    SWB.engine.line(pen, -88, -7, 88, -7);
  }
};

/* Ultime : un réacteur profilé. Coque sombre, ailettes de vitesse, un éclair sous verre qui pulse. */
SWB.chests.drawUltimateChest = function (pen, { poly, box, disc, path, fade, lid }, ink, state) {
  const { now, alive, pulse, charge, open } = state;
  const bolt = "M7 -27 L-17 4 L-3 4 L-9 27 L17 -6 L3 -6 Z";
  /* traînées de vitesse derrière la coque */
  if (alive)
    for (let i = 0; i < 5; i++) {
      const run = (now / 620 + i * 0.37) % 1;
      const y = -30 + i * 19;
      const streak = pen.createLinearGradient(-132 + 40 * run, 0, -84, 0);
      streak.addColorStop(0, "rgba(163,92,255,0)");
      streak.addColorStop(1, `rgba(214,178,255,${0.75 * (1 - run)})`);
      pen.strokeStyle = streak;
      pen.lineWidth = 3.4;
      pen.lineCap = "round";
      SWB.engine.line(pen, -128 + 34 * run, y, -88, y);
      SWB.engine.line(pen, 128 - 34 * run, y + 6, 98, y + 6);
    }
  /* ailettes */
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    for (let i = 0; i < 3; i++)
      poly(
        [80, 6 + i * 17, 112 - i * 6, -6 + i * 17, 106 - i * 6, 8 + i * 17, 80, 20 + i * 17],
        i % 2 ? "#ffd84d" : "#8a45ff",
        ink,
        3,
      );
    pen.restore();
  }
  path(
    "M-86 -10 H86 L92 14 L74 58 Q72 63 66 63 H-66 Q-72 63 -74 58 L-92 14 Z",
    fade(-10, 63, "#4c2b86", "#24123f", "#0e0620"),
    ink,
    5,
  );
  path("M-80 -6 H80 L84 9 L-84 9 Z", "rgba(214,178,255,.22)");
  /* filets de lumière */
  const glow = 0.55 + 0.45 * pulse;
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    path("M36 52 L64 52 L79 15 L62 -2", null, ink, 7);
    path("M36 52 L64 52 L79 15 L62 -2", null, `rgba(196,140,255,${glow})`, 3.4);
    for (let i = 0; i < 3; i++)
      poly([46 + i * 9, 24, 52 + i * 9, 24, 46 + i * 9, 40, 40 + i * 9, 40], "#ffd84d", ink, 1.4);
    pen.restore();
  }
  lid(() => {
    path(
      "M-90 0 L-80 -31 Q-76 -43 -62 -43 H62 Q76 -43 80 -31 L90 0 Z",
      fade(-43, 0, "#7a45cf", "#3b1f6d", "#190b33"),
      ink,
      5,
    );
    path("M-70 -32 Q-68 -38 -58 -38 H58 Q68 -38 70 -32 L72 -26 H-72 Z", "rgba(255,255,255,.34)");
    for (const side of [-1, 1]) {
      pen.save();
      pen.scale(side, 1);
      poly([34, -43, 48, -43, 66, 0, 52, 0], "#ffd84d", ink, 2.6);
      poly([37, -41, 41, -41, 58, -1, 54, -1], "#fff3b5");
      pen.restore();
    }
    box(-92, -5, 184, 8, 3, `rgba(196,140,255,${glow})`, ink, 2.4);
  });
  /* le cœur : un éclair sous un hublot */
  pen.save();
  pen.translate(0, 16);
  disc(0, 0, 36, fade(-36, 36, "#fff3b5", "#ffd84d", "#9a6410"), ink, 4);
  disc(0, 0, 28, fade(-28, 28, "#2a1254", "#5a2ab0"), ink, 2.6);
  if (alive) {
    pen.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const angle = now / 300 + (i * Math.PI) / 2;
      pen.strokeStyle = "rgba(255,246,201,.8)";
      pen.lineWidth = 2;
      pen.beginPath();
      pen.arc(0, 0, 24, angle, angle + 0.5 + charge);
      pen.stroke();
    }
  }
  const size = 0.82 + (alive ? 0.07 * pulse : 0) + 0.25 * charge * (1 - open);
  pen.scale(size, size);
  pen.shadowColor = "#ffe66b";
  pen.shadowBlur = alive ? 14 * pulse + 20 * charge : 0;
  path(bolt, "#ffe66b", ink, 3.4);
  pen.shadowBlur = 0;
  path("M5 -20 L-11 1 L-2 1", null, "rgba(255,255,255,.9)", 2.4);
  pen.restore();
};
