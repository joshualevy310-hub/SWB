/* Face et dos des tenues : ce qui change quand le boxeur se retourne */

/* `body` : id, neck, hip, hw (demi-largeur aux hanches), u (unité), front, skin, now.
   Repère : x en unités depuis la colonne, y de 0 (cou) à 1 (hanches). */
SWB.render.outfitSide = function (pen, path, J, body) {
  const { id, neck, hip, u, front, skin, now } = body;
  if (u < 9 || J.sol) return;
  const at = (x, y) => [lerp(neck.x, hip.x, y) + x * u, lerp(neck.y, hip.y, y)];
  const line = (color, width, ...points) => {
    pen.strokeStyle = color;
    pen.lineWidth = Math.max(0.7, width * u);
    SWB.engine.line(pen, ...points.flatMap(([x, y]) => at(x, y)));
  };
  const shape = (color, points, edge, width = 0.03) => {
    pen.beginPath();
    points.forEach(([x, y], index) => (index ? pen.lineTo(...at(x, y)) : pen.moveTo(...at(x, y))));
    pen.closePath();
    if (color) {
      pen.fillStyle = color;
      pen.fill();
    }
    if (edge) {
      pen.strokeStyle = edge;
      pen.lineWidth = Math.max(0.7, width * u);
      pen.stroke();
    }
  };
  const dot = (color, x, y, radius, edge) => {
    pen.beginPath();
    pen.arc(...at(x, y), radius * u, 0, Math.PI * 2);
    pen.fillStyle = color;
    pen.fill();
    if (edge) {
      pen.strokeStyle = edge;
      pen.lineWidth = Math.max(0.6, 0.02 * u);
      pen.stroke();
    }
  };
  const text = (value, x, y, size, color, edge) => {
    pen.font = `700 ${Math.max(1, Math.round(size * u))}px "Barlow Condensed", sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    if (edge) {
      pen.strokeStyle = edge;
      pen.lineWidth = 0.08 * u;
      pen.strokeText(value, ...at(x, y));
    }
    pen.fillStyle = color;
    pen.fillText(value, ...at(x, y));
  };
  const seam = "rgba(4,8,22,0.34)";
  const light = "rgba(255,255,255,0.34)";
  const dark = SWB.engine.shade(J.top, 0.72);
  const ninja = !!J.mask;
  const martial = !ninja && J.belt && J.gi && !J.dress;
  pen.save();
  pen.clip(path);
  pen.lineCap = "round";
  pen.lineJoin = "round";

  if (J.street) {
    SWB.render.streetTop(pen, id, { at, line, shape, dot, text }, u, front);
    pen.restore();
    return;
  }
  if (front) {
    if (J.num) {
      if (J.tank) {
        text("SWB", 0, 0.27, 0.24, "#ffffff", COLORS.ink);
        text(J.num, 0, 0.58, 0.4, "#ffffff", COLORS.ink);
      } else text(J.num, 0.17, 0.33, 0.32, "#ffffff", COLORS.ink);
    }
    if (J.puffer && id !== "o-spatial") {
      line(COLORS.ink, 0.085, [0, 0.12], [0, 1.1]);
      line("#d8dee9", 0.035, [0, 0.12], [0, 1.1]);
      shape("#ffd76a", [
        [-0.045, 0.2],
        [0.045, 0.2],
        [0.03, 0.34],
        [-0.03, 0.34],
      ]);
      for (const side of [-1, 1]) line("rgba(0,0,0,0.5)", 0.05, [side * 0.33, 0.62], [side * 0.22, 0.86]);
    }
    if (id === "o-spatial") {
      shape(
        "#2b3550",
        [
          [-0.27, 0.32],
          [0.27, 0.32],
          [0.25, 0.68],
          [-0.25, 0.68],
        ],
        COLORS.ink,
      );
      line("#4fc3ff", 0.05, [-0.17, 0.43], [0.17, 0.43]);
      ["#ff4d4d", "#ffd23f", "#4dff9a"].forEach((color, index) => dot(color, -0.14 + index * 0.14, 0.57, 0.045));
    }
    if (J.flowers) {
      line(dark, 0.05, [0, 0.16], [0, 1]);
      for (const y of [0.36, 0.58, 0.8]) dot("#fffdf2", 0, y, 0.035, dark);
    }
    if (id === "o-docteur") {
      line("#b9c6d6", 0.03, [0, 0.22], [0, 1.6]);
      for (const y of [0.45, 0.72, 1]) dot("#ffffff", 0.07, y, 0.035, "#7f90a6");
      shape(
        "#eaf1f8",
        [
          [0.13, 0.42],
          [0.35, 0.42],
          [0.33, 0.62],
          [0.15, 0.62],
        ],
        "#9fb0c4",
        0.025,
      );
      line("#d6322a", 0.04, [0.21, 0.36], [0.21, 0.48]);
      line("#1d4ed8", 0.04, [0.28, 0.36], [0.28, 0.48]);
    }
    if (id === "o-robe" || id === "o-robe-soiree" || id === "o-mariee") {
      const deep = id === "o-robe-soiree" ? 0.38 : 0.24;
      shape(
        skin,
        [
          [-0.3, -0.1],
          [0.3, -0.1],
          [0.16, deep * 0.72],
          [0, deep],
          [-0.16, deep * 0.72],
        ],
        id === "o-robe-soiree" ? "#c9d3e6" : dark,
        0.035,
      );
      if (id === "o-robe-soiree") {
        for (let i = 0; i < 9; i++) dot("#eaf0ff", -0.42 + (i % 3) * 0.4 + 0.05 * i, 0.95 + i * 0.12, 0.022);
      } else if (id === "o-mariee") {
        for (let i = -2; i <= 2; i++) dot("#e6ebf4", i * 0.1, 0.34 - Math.abs(i) * 0.06, 0.035, "#aab6ca");
      }
    }
    if (J.camo && J.belt) {
      for (const side of [-1, 1])
        shape(
          "#5f7041",
          [
            [side * 0.12, 0.3],
            [side * 0.4, 0.3],
            [side * 0.38, 0.54],
            [side * 0.14, 0.54],
          ],
          COLORS.ink,
        );
    }
    pen.restore();
    return;
  }

  /* ---- dos ---- */
  if (!J.tank && !J.fx && !J.box) line(seam, 0.03, [0, 0.2], [0, J.dress ? 0.95 : 1.02]);
  if (J.num) {
    text("SWB", 0, 0.22, 0.2, "#ffffff", COLORS.ink);
    text(J.num, 0, 0.59, 0.66, "#ffffff", COLORS.ink);
  }
  if (J.bones) {
    /* omoplates, vertèbres, côtes qui retombent */
    for (const side of [-1, 1]) {
      shape(
        null,
        [
          [side * 0.14, 0.17],
          [side * 0.46, 0.14],
          [side * 0.22, 0.46],
        ],
        J.bones,
        0.05,
      );
      for (let i = 0; i < 3; i++)
        line(J.bones, 0.05, [side * 0.05, 0.5 + i * 0.11], [side * (0.3 - i * 0.04), 0.57 + i * 0.11]);
      shape(J.bones, [
        [side * 0.05, 0.86],
        [side * 0.26, 0.84],
        [side * 0.12, 1],
      ]);
    }
    for (let i = 0; i < 8; i++)
      shape(J.bones, [
        [-0.055, 0.1 + i * 0.105],
        [0.055, 0.1 + i * 0.105],
        [0.04, 0.175 + i * 0.105],
        [-0.04, 0.175 + i * 0.105],
      ]);
  }
  if (J.circuit) {
    const pulse = 0.55 + 0.45 * Math.sin(now / 260);
    shape(
      "#1a2036",
      [
        [-0.13, 0.1],
        [0.13, 0.1],
        [0.1, 0.95],
        [-0.1, 0.95],
      ],
      J.circuit,
      0.035,
    );
    for (let i = 0; i < 6; i++) {
      line(J.circuit, 0.045, [-0.06, 0.24 + i * 0.12], [0.06, 0.24 + i * 0.12]);
      if (i % 2 === 0)
        for (const side of [-1, 1])
          line(J.circuit, 0.03, [side * 0.12, 0.28 + i * 0.12], [side * 0.38, 0.2 + i * 0.13]);
    }
    pen.globalAlpha = pulse;
    dot("#ff2bd6", 0, 0.15, 0.075);
    pen.globalAlpha = 1;
  }
  if (J.puffer && id !== "o-spatial") {
    shape(
      SWB.engine.shade(J.top, 0.84),
      [
        [-1, -0.12],
        [1, -0.12],
        [1, 0.2],
        [0, 0.33],
        [-1, 0.2],
      ],
      "rgba(0,0,0,0.42)",
      0.04,
    );
    shape(
      "#f4f6fb",
      [
        [-0.18, 0.06],
        [0.18, 0.06],
        [0.18, 0.23],
        [-0.18, 0.23],
      ],
      COLORS.ink,
      0.025,
    );
    text("SWB", 0, 0.15, 0.18, COLORS.ink);
  }
  if (J.bib) {
    /* bretelles croisées, salopette basse */
    pen.lineCap = "butt";
    line(COLORS.ink, 0.2, [-0.34, 0], [0.24, 0.72]);
    line(J.bib, 0.14, [-0.34, 0], [0.24, 0.72]);
    line(COLORS.ink, 0.2, [0.34, 0], [-0.24, 0.72]);
    line(J.bib, 0.14, [0.34, 0], [-0.24, 0.72]);
    shape(
      J.bib,
      [
        [-1, 0.7],
        [1, 0.7],
        [1, 1.2],
        [-1, 1.2],
      ],
      COLORS.ink,
      0.045,
    );
    line(J.stripe, 0.07, [-1, 0.84], [1, 0.84]);
    dot("#ffd76a", 0, 0.42, 0.06, COLORS.ink);
  }
  if (martial) {
    /* écusson rond brodé */
    pen.beginPath();
    pen.arc(...at(0, 0.44), 0.21 * u, -1.1, Math.PI * 1.5);
    pen.strokeStyle = J.belt;
    pen.lineWidth = 0.065 * u;
    pen.stroke();
  }
  if (J.flowers || (J.collar && !J.lapel && !J.dress)) {
    line(seam, 0.035, [-0.7, 0.19], [0, 0.25], [0.7, 0.19]);
    if (J.collar) for (const side of [-1, 1]) line(seam, 0.025, [side * 0.05, 0.25], [side * 0.07, 1]);
  }
  if (J.lapel) for (const side of [-1, 1]) line(light, 0.025, [side * 0.17, 0.72], [side * 0.19, 1.05]);
  if (id === "o-pirate") {
    dot("#22252d", 0, 0.42, 0.17);
    shape("#22252d", [
      [-0.09, 0.48],
      [0.09, 0.48],
      [0.07, 0.6],
      [-0.07, 0.6],
    ]);
    for (const side of [-1, 1]) {
      dot("#f4f4f0", side * 0.065, 0.42, 0.045);
      line("#22252d", 0.055, [side * 0.27, 0.62], [side * -0.27, 0.78]);
    }
  }
  if (id === "o-champion") {
    text("CHAMPION", 0, 0.27, 0.23, COLORS.ink);
    SWB.render.star(pen, ...at(0, 0.55), 0.17 * u, COLORS.ink, 0);
  }
  if (J.crystal)
    for (let i = 0; i < 4; i++) {
      const y = 0.16 + i * 0.19;
      const size = 0.17 - i * 0.022;
      shape(
        i % 2 ? "#8dffc0" : "#d6fff0",
        [
          [0, y - 0.07],
          [size, y + 0.06],
          [0, y + 0.17],
          [-size, y + 0.06],
        ],
        "#0f3f7a",
        0.03,
      );
    }
  if (J.camo && J.belt) text("SWB", 0, 0.42, 0.36, "#1f2714");
  if (id === "o-docteur") {
    line("#c3cfdd", 0.12, [-0.36, 0.92], [0.36, 0.92]);
    for (const side of [-1, 1]) dot("#ffffff", side * 0.24, 0.92, 0.04, "#7f90a6");
    line("#9fb0c4", 0.03, [0, 1.05], [0, 2]);
  }
  if (id === "o-robe-soiree") {
    shape(
      skin,
      [
        [-0.27, -0.1],
        [0.27, -0.1],
        [0.2, 0.42],
        [0, 0.74],
        [-0.2, 0.42],
      ],
      "#c9d3e6",
      0.035,
    );
    line("#c9d3e6", 0.035, [-0.23, 0.24], [0.23, 0.24]);
  }
  if (id === "o-mariee") {
    line("#c3cbd9", 0.03, [0, 0.12], [0, 1]);
    for (let i = 0; i < 6; i++) dot("#ffffff", 0, 0.16 + i * 0.12, 0.035, "#9aa7bd");
  }
  if (id === "o-robe") line("#ffe3ef", 0.035, [0, 0.12], [0, 0.8]);
  pen.restore();

  /* ---- ce qui dépasse du dos ---- */
  pen.save();
  pen.lineJoin = "round";
  if (id === "o-spatial") {
    shape(
      "#c4ccd8",
      [
        [-0.4, 0.06],
        [0.4, 0.06],
        [0.42, 0.8],
        [-0.42, 0.8],
      ],
      COLORS.ink,
      0.05,
    );
    for (const side of [-1, 1]) {
      shape(
        "#eef2f7",
        [
          [side * 0.07, 0.13],
          [side * 0.33, 0.13],
          [side * 0.33, 0.7],
          [side * 0.07, 0.7],
        ],
        COLORS.ink,
        0.04,
      );
      line("#ff6a1a", 0.07, [side * 0.09, 0.27], [side * 0.31, 0.27]);
      dot("#4fc3ff", side * 0.2, 0.55, 0.06, COLORS.ink);
    }
  }
  if (id === "o-robe" || id === "o-mariee") {
    /* grand nœud à la taille */
    const color = id === "o-robe" ? "#e0528f" : "#ffffff";
    for (const side of [-1, 1]) {
      shape(
        color,
        [
          [0, 0.88],
          [side * 0.36, 0.74],
          [side * 0.38, 1.04],
        ],
        COLORS.ink,
        0.035,
      );
      shape(
        color,
        [
          [side * 0.02, 0.92],
          [side * 0.22, 1.42],
          [side * 0.06, 1.38],
        ],
        COLORS.ink,
        0.03,
      );
    }
    dot(color, 0, 0.9, 0.09, COLORS.ink);
  }
  if (ninja) {
    /* sabre dans le dos : la bretelle se voit de face */
    pen.lineCap = "round";
    line(COLORS.ink, 0.2, [0.5, -0.02], [-0.44, 0.92]);
    line("#3a2430", 0.13, [0.5, -0.02], [-0.44, 0.92]);
    line("#ffffff44", 0.03, [0.44, 0.0], [-0.42, 0.86]);
    line(COLORS.ink, 0.19, [0.56, -0.08], [0.8, -0.32]);
    line(J.belt === "#15171d" ? "#f2c14e" : J.belt, 0.12, [0.56, -0.08], [0.8, -0.32]);
    line(COLORS.ink, 0.1, [0.44, -0.16], [0.66, 0.06]);
    line("#f2c14e", 0.055, [0.45, -0.15], [0.65, 0.05]);
  }
  pen.restore();
};

/* pantalon et jogging : cordon devant, poches derrière */
SWB.render.trouserSide = function (pen, path, hip, u, front) {
  if (u < 9) return;
  pen.save();
  pen.clip(path);
  pen.lineCap = "round";
  if (front) {
    pen.strokeStyle = "rgba(255,255,255,0.75)";
    pen.lineWidth = Math.max(0.8, 0.035 * u);
    for (const side of [-1, 1])
      SWB.engine.line(pen, hip.x + side * 0.02 * u, hip.y - 0.08 * u, hip.x + side * 0.08 * u, hip.y + 0.14 * u);
  } else {
    for (const side of [-1, 1]) {
      const x = hip.x + side * 0.21 * u;
      const y = hip.y + 0.09 * u;
      pen.beginPath();
      pen.moveTo(x - 0.1 * u, y);
      pen.lineTo(x + 0.1 * u, y);
      pen.lineTo(x + 0.09 * u, y + 0.17 * u);
      pen.lineTo(x, y + 0.22 * u);
      pen.lineTo(x - 0.09 * u, y + 0.17 * u);
      pen.closePath();
      pen.fillStyle = "rgba(255,255,255,0.09)";
      pen.fill();
      pen.strokeStyle = "rgba(5,8,20,0.55)";
      pen.lineWidth = Math.max(0.8, 0.045 * u);
      pen.stroke();
      pen.strokeStyle = "rgba(255,255,255,0.3)";
      pen.lineWidth = Math.max(0.6, 0.02 * u);
      pen.stroke();
    }
  }
  pen.restore();
};
