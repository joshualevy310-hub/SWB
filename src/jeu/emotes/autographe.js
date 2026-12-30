/* « Autographe » : l'appareil, la photo, le feutre et la mise en scène (temps : SIGN)
   Les places sont données comme si l'adversaire était à gauche du boxeur ; s'il est à droite, tout est en miroir. */

{
  const { smooth, part, hold, follow, lively, showy, at, puff, shout, noises } = filmKit;

  /* ----- les trajectoires : [moment, x, y, à quel point la main suit], en tailles de boxeur depuis ses pieds ----- */

  /* la main du côté de l'adversaire */
  const NEAR = [
    [SIGN.land, -1.1, -2.4, 0],
    [SIGN.out - 170, -0.5, -1.8, 1],
    [SIGN.out + 30, -1.12, -2.98, 1],
    [SIGN.say, -1.12, -2.92, 1],
    [SIGN.flash - 120, -1.28, -2.5, 1],
    [SIGN.pick, -1.22, -2.72, 1],
    [SIGN.drop - 60, -1.5, -2.5, 1],
    [SIGN.drop + 70, -1.05, -4.5, 1],
    [SIGN.shake + 200, -1.15, -2.3, 1],
    [SIGN.toss - 100, -1.1, -2.3, 1],
    [SIGN.hit, -1.05, -2.1, 1],
    [SIGN.hit + 200, -0.85, -1.95, 1],
    [SIGN.end, -0.85, -1.95, 1],
  ];
  /* l'autre main : c'est elle qui tient la photo */
  const FAR = [
    [SIGN.land, 1.1, -2.4, 0],
    [SIGN.out - 170, 0.5, -1.8, 1],
    [SIGN.out + 30, 0.12, -2.98, 1],
    [SIGN.say, 0.12, -2.92, 1],
    [SIGN.flash - 120, -0.06, -2.74, 1],
    [SIGN.eject + 180, 0, -2.86, 1],
    [SIGN.pick - 30, -0.5, -1.6, 1],
    [SIGN.drop, -0.3, -1.7, 1],
    [SIGN.shake, 1.32, -3.6, 1],
    [SIGN.close, 1.2, -3.2, 1],
    [SIGN.blow - 60, 1.12, -2.95, 1],
    [SIGN.blow + 330, 1.12, -2.95, 1],
    [SIGN.toss - 110, 1.55, -3.7, 1],
    [SIGN.toss, -0.5, -4.1, 1],
    [SIGN.toss + 260, 0.95, -2.5, 1],
    [SIGN.hit + 60, 0.95, -2.4, 1],
    [SIGN.text, 1.72, -2.62, 1],
    [SIGN.end, 1.72, -2.62, 1],
  ];
  /* l'appareil : [moment, x, y, penché, taille] */
  const CAM = [
    [SIGN.out - 130, -0.2, -1.9, 0.6, 0.3],
    [SIGN.out + 40, -0.5, -3.02, 0, 1],
    [SIGN.say, -0.5, -2.96, -0.05, 1],
    [SIGN.flash - 120, -0.68, -2.66, -0.34, 1],
    [SIGN.flash, -0.68, -2.66, -0.34, 1],
    [SIGN.eject + 180, -0.62, -2.86, -0.06, 1],
    [SIGN.drop - 60, -0.9, -2.7, 0.1, 1],
  ];
  /* le cadrage : [moment, vers l'adversaire (0 à 1), zoom (0 = tout le ring, 1 = les deux boxeurs)] */
  const VIEW = [
    [SIGN.leap + 60, 0.5, 0],
    [SIGN.land + 40, 0.4, 0.86],
    [SIGN.say, 0.36, 1],
    [SIGN.flash - 40, 0.46, 1.16],
    [SIGN.pick, 0.3, 1.1],
    [SIGN.shake, 0.12, 1.02],
    [SIGN.back, 0.1, 1.02],
    [SIGN.toss, 0.2, 0.98],
    [SIGN.hit - 60, 0.72, 1.16],
    [SIGN.hit + 60, 0.78, 1.3],
    [SIGN.text - 60, 0.74, 1.3],
    [SIGN.text + 200, 0.46, 0.92],
    [SIGN.end, 0.46, 1],
  ];

  /* ----- la photo : 1 de large, 1,22 de haut, autour de (0, 0) ----- */

  const PAPER = 1.22;
  const FACE = { x: 0, y: -0.14, u: 0.5 };

  /* une ligne au feutre : passe en douceur par tous les points, avec sa longueur à chaque pas */
  const trace = (points) => {
    const line = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b, c, d] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
      for (let n = i ? 1 : 0; n <= 8; n++) {
        const t = n / 8;
        const spot = [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
        );
        const last = line.at(-1);
        line.push([...spot, last ? last[2] + Math.hypot(spot[0] - last[0], spot[1] - last[1]) : 0]);
      }
    }
    return line;
  };
  /* le bout du feutre quand une part `k` de la ligne est faite */
  const tipOf = (line, k) => {
    const done = line.at(-1)[2] * k;
    return line.find(([, , at]) => at >= done) ?? line.at(-1);
  };
  const curl = (side) =>
    [
      [0, 0.005],
      [0.07, -0.022],
      [0.14, 0.014],
      [0.205, 0.004],
      [0.235, -0.05],
      [0.2, -0.082],
      [0.172, -0.052],
    ].map(([x, y]) => [FACE.x + side * x, FACE.y + 0.115 + y]);
  /* [début, fin, ligne, épaisseur] */
  const STROKES = [
    [SIGN.beard, SIGN.beard + 230, trace(curl(-1)), 0.042],
    [SIGN.beard + 280, SIGN.beard + 510, trace(curl(1)), 0.042],
    [
      SIGN.sign,
      SIGN.dot - 100,
      trace([
        [-0.2, 0.02],
        [-0.29, -0.02],
        [-0.35, 0.05],
        [-0.25, 0.11],
        [-0.21, 0.19],
        [-0.31, 0.24],
        [-0.35, 0.18],
        [-0.17, 0.05],
        [-0.13, 0.22],
        [-0.06, 0.08],
        [0, 0.21],
        [0.06, 0.01],
        [0.1, 0.09],
        [0.11, 0.22],
        [0.13, 0.03],
        [0.23, 0.05],
        [0.16, 0.12],
        [0.27, 0.17],
        [0.14, 0.23],
        [0.32, 0.17],
        [0.41, 0.06],
        [0.37, 0.25],
        [0.1, 0.28],
        [-0.36, 0.3],
        [-0.1, 0.27],
        [0.38, 0.29],
      ]).map(([x, y, at]) => [x * 0.96, y * 0.82 + 0.085 - x * 0.1, at]),
      0.034,
    ],
  ];
  const STAR = { x: 0.35, y: 0.02 };

  const buildPhoto = (pen, t, width, height) => {
    const key = [Math.round(width), Math.round(height), lang].join();
    if (t.photo?.key === key) return t.photo;
    const wide = photoWidth(width, height);
    const sharp = Math.min(760, wide * Math.min(2, Math.abs(pen.getTransform().a || 1)) * 1.05);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(sharp);
    canvas.height = Math.ceil(sharp * PAPER);
    const ink = canvas.getContext("2d");
    ink.setTransform(sharp, 0, 0, sharp, sharp / 2, (sharp * PAPER) / 2);
    kitchen.box(ink, -0.49, -0.6, 0.98, PAPER - 0.02, 0.025, "#fbf7ee", 0.02);
    ink.save();
    ink.beginPath();
    ink.rect(-0.43, -0.54, 0.86, 0.86);
    ink.clip();
    /* le fond : le projecteur en plein dessus, et les cordes */
    const light = ink.createRadialGradient(0, -0.12, 0.05, 0, -0.12, 0.72);
    light.addColorStop(0, "#fff6cf");
    light.addColorStop(0.45, "#ffcf5a");
    light.addColorStop(1, "#e0662f");
    ink.fillStyle = light;
    ink.fillRect(-0.5, -0.6, 1, 1);
    ink.fillStyle = "rgba(255,255,255,.3)";
    for (let i = 0; i < 9; i++) {
      ink.beginPath();
      ink.moveTo(0, -0.12);
      ink.arc(0, -0.12, 0.9, i * 0.698, i * 0.698 + 0.26);
      ink.fill();
    }
    ink.save();
    ink.setTransform(1, 0, 0, 1, 0, 0);
    const spot = { x: (0.5 + FACE.x) * sharp, y: (PAPER / 2 + FACE.y) * sharp, u: FACE.u * sharp };
    const down = Math.abs(t.origin?.ang ?? -1.49) > 0.5;
    const them = { ...t.them, aura: null, trail: null };
    SWB.emotes.bodyCinematic(ink, SWB.emotes.actorCinematic(), them, spot.x, spot.y, spot.u, null, 0, 0.09, down);
    ink.restore();
    /* il voit encore des étoiles */
    for (const [x, y, r, turn] of [
      [-0.3, -0.36, 0.075, -0.3],
      [0.31, -0.4, 0.09, 0.25],
      [0.02, -0.47, 0.055, 0],
    ])
      star(ink, x, y, r, turn, "#fff3a8", 0.018);
    ink.restore();
    ink.strokeStyle = "rgba(20,12,30,.55)";
    ink.lineWidth = 0.012;
    ink.strokeRect(-0.43, -0.54, 0.86, 0.86);
    /* la dédicace, lettre par lettre */
    const said = SWB.catalog.translate("À MON FAN N°1");
    ink.font = "italic 800 100px " + COOK_FONT.replace('"Anton", ', "");
    const widths = [...said].map((letter) => ink.measureText(letter).width / 100);
    const size = Math.min(0.17, 0.8 / widths.reduce((sum, value) => sum + value, 0));
    let x = (-widths.reduce((sum, value) => sum + value, 0) * size) / 2;
    const letters = [...said].map((letter, i) => {
      const place = { letter, x, y: 0.465 + 0.012 * Math.sin(i * 2.3), turn: 0.07 * Math.sin(i * 1.7), size };
      x += widths[i] * size;
      return place;
    });
    return (t.photo = { key, canvas, letters, wide });
  };
  const photoWidth = (width, height) => Math.min(width * 0.78, height * 0.52);

  const star = (pen, x, y, r, turn, fill, line) =>
    kitchen.shape(
      pen,
      fill,
      (ink) => {
        for (let i = 0; i < 10; i++) {
          const angle = turn + (i * Math.PI) / 5 - Math.PI / 2;
          const far = i % 2 ? r * 0.46 : r;
          ink.lineTo(x + Math.cos(angle) * far, y + Math.sin(angle) * far);
        }
        ink.closePath();
      },
      line,
    );

  /* la photo telle qu'elle est au moment `r` : encore grise, puis gribouillée, puis signée */
  const paintPhoto = (pen, photo, r) => {
    pen.drawImage(photo.canvas, -0.5, -PAPER / 2, 1, PAPER);
    const grey = 1 - smooth(r, SIGN.shake + 60, SIGN.close + 260);
    if (grey > 0) {
      pen.fillStyle = `rgba(64,54,70,${0.97 * grey})`;
      pen.fillRect(-0.43, -0.54, 0.86, 0.86);
    }
    if (r < SIGN.beard) return;
    pen.lineCap = "round";
    pen.lineJoin = "round";
    /* un liseré blanc d'abord : l'encre se lit sur n'importe quelle tête */
    for (const [color, more] of [
      ["rgba(255,255,255,.92)", 0.03],
      ["#191322", 0],
    ])
      for (const [from, to, line, thick] of STROKES) {
        if (r <= from) continue;
        const done = line.at(-1)[2] * part(r, from, to);
        pen.strokeStyle = color;
        pen.lineWidth = thick + more;
        pen.beginPath();
        for (const [x, y, length] of line) {
          if (length > done) break;
          pen.lineTo(x, y);
        }
        pen.stroke();
      }
    const count = part(r, SIGN.word, SIGN.word + 620) * photo.letters.length;
    pen.fillStyle = "#1c2f8f";
    pen.font = "italic 800 100px " + COOK_FONT.replace('"Anton", ', "");
    pen.textAlign = "left";
    pen.textBaseline = "middle";
    photo.letters.forEach(({ letter, x, y, turn, size }, i) => {
      if (i >= count) return;
      at(pen, x, y, turn, size / 100, () => pen.fillText(letter, 0, 0));
    });
    const pop = part(r, SIGN.dot, SIGN.dot + 90);
    if (pop > 0) star(pen, STAR.x, STAR.y, 0.062 * (1.5 - 0.5 * pop), 0.2, "#ff2f55", 0.022);
  };
  /* où est la pointe du feutre, en unités de photo ; `up` : levée entre deux traits */
  const penSpot = (photo, r) => {
    const { letters } = photo;
    const line = letters.at(-1).x - letters[0].x;
    const legs = [
      ...STROKES.slice(0, 2),
      [SIGN.word, SIGN.word + 620, null],
      STROKES[2],
      [SIGN.dot - 10, SIGN.dot + 90, null, STAR],
    ].map(([from, to, path, , spot]) => ({
      from,
      to,
      spot: (k) => {
        if (path && typeof path === "object" && Array.isArray(path)) return tipOf(path, k);
        if (spot || from > SIGN.sign) return [STAR.x, STAR.y];
        return [letters[0].x + (line + 0.05) * k, 0.46 + 0.05 * Math.sin(k * letters.length * 6.28)];
      },
    }));
    const outside = [1.05, 1.25];
    const enter = part(r, SIGN.beard - 260, SIGN.beard);
    if (enter < 1) {
      const [x, y] = legs[0].spot(0);
      const k = SWB.render.smoothPose(enter);
      return { x: lerp(outside[0], x, k), y: lerp(outside[1], y, k), up: 1 - k };
    }
    let i = 0;
    while (i < legs.length - 1 && r >= legs[i + 1].from) i++;
    const now = legs[i];
    const [x, y] = now.spot(part(r, now.from, now.to));
    if (r <= now.to) return { x, y, up: 0 };
    const next = legs[i + 1];
    const [nx, ny] = next ? next.spot(0) : outside;
    const k = next ? smooth(r, now.to, next.from) : smooth(r, now.to, now.to + 230);
    return { x: lerp(x, nx, k), y: lerp(y, ny, k), up: Math.sin(Math.PI * Math.min(k, 0.999)) };
  };

  /* ----- les objets ----- */

  /* l'appareil photo instantané, large d'environ 1,2, la fente en bas */
  const drawCamera = (pen, flash) => {
    kitchen.box(pen, -0.6, -0.42, 1.2, 0.92, 0.16, "#fff4df", 0.07);
    pen.fillStyle = "rgba(120,80,60,.16)";
    pen.beginPath();
    pen.roundRect(-0.56, 0.2, 1.12, 0.26, 0.1);
    pen.fill();
    ["#ff4d5e", "#ff9d2e", "#ffd83f", "#3cc48f", "#3f8cff"].forEach((color, i) => {
      pen.fillStyle = color;
      pen.fillRect(-0.56 + i * 0.05, -0.385, 0.05, 0.6);
    });
    kitchen.box(pen, -0.5, 0.3, 1, 0.1, 0.05, "#2b2333", 0.03);
    kitchen.dot(pen, 0.08, -0.03, 0.29, "#3a3246", 0.06);
    kitchen.dot(pen, 0.08, -0.03, 0.18, "#101a34", 0.035);
    kitchen.dot(pen, 0.08, -0.03, 0.09, "#4f7dff");
    kitchen.dot(pen, 0.02, -0.1, 0.05, "rgba(255,255,255,.9)");
    kitchen.box(pen, 0.33, -0.36, 0.2, 0.16, 0.03, flash ? "#ffffff" : "#bfe7ff", 0.035);
    kitchen.box(pen, -0.42, -0.53, 0.22, 0.12, 0.04, "#ff3550", 0.04);
  };
  /* le feutre, la pointe en (0, 0) ; il monte vers la droite */
  const drawMarker = (pen) => {
    kitchen.shape(pen, "#0f0b16", (ink) => {
      ink.moveTo(0, 0);
      ink.lineTo(0.06, -0.022);
      ink.lineTo(0.06, 0.022);
      ink.closePath();
    });
    kitchen.shape(
      pen,
      "#cfd6e2",
      (ink) => {
        ink.moveTo(0.05, -0.022);
        ink.lineTo(0.12, -0.052);
        ink.lineTo(0.12, 0.052);
        ink.lineTo(0.05, 0.022);
        ink.closePath();
      },
      0.014,
    );
    kitchen.box(pen, 0.11, -0.055, 0.56, 0.11, 0.025, "#26202f", 0.016);
    pen.fillStyle = "#ff3550";
    pen.fillRect(0.15, -0.047, 0.05, 0.094);
  };

  /* ----- la place de chacun ----- */

  const staging = (t, width, height) => {
    const from = t.origin;
    const big = Math.min(width * 0.2, height * 0.118);
    const u = from?.fu ?? big * 0.62;
    const foe = { x: from?.fx ?? width * 0.27, y: from?.fy ?? height * 0.62, u, angle: from?.ang ?? -1.49 };
    foe.down = Math.abs(foe.angle) > 0.5;
    /* de quel côté du boxeur se trouve l'adversaire : -1 à gauche, 1 à droite */
    const side = foe.down ? (foe.angle < 0 ? -1 : 1) : foe.x + 3.3 * u < width ? -1 : 1;
    foe.ground = foe.down ? foe.y + 0.5 * u : foe.y + 3.6 * u;
    const spot = foe.down
      ? { x: foe.x - side * 1.75 * u, floor: foe.y - 0.12 * u, u }
      : { x: foe.x - side * 2.15 * u, floor: foe.ground + 0.1 * u, u };
    const start = from
      ? { x: from.x, floor: from.y + 3.58 * from.u, u: from.u }
      : { x: width / 2, floor: height * 0.8, u: big };
    const zoom = clamp(Math.min(width / (5 * u), (height * 0.6) / (4.9 * u)), 1, 2.6);
    return { foe, side, spot, start, zoom };
  };
  const heroAt = (r, { spot, start, side }) => {
    const k = part(r, SIGN.leap, SIGN.land);
    const hop = Math.sin(Math.PI * k);
    return {
      x: lerp(start.x, spot.x, k),
      ground: lerp(start.floor, spot.floor, k),
      floor: lerp(start.floor, spot.floor, k) - hop * 2.3 * spot.u,
      u: lerp(start.u, spot.u, k),
      turn: side * Math.PI * 2 * smooth(k, 0.08, 0.92),
      k,
    };
  };
  const frameOf = (r, stage, width, height) => {
    const { foe, side, spot } = stage;
    const [toward, close] = follow(VIEW, r);
    const z = 1 + (stage.zoom - 1) * close;
    const there = foe.down
      ? { x: foe.x - side * 0.5 * foe.u, y: foe.y - 0.5 * foe.u }
      : { x: foe.x, y: foe.y + 1.3 * foe.u };
    const here = { x: spot.x, y: spot.floor - 2.3 * spot.u };
    const k = clamp(close, 0, 1);
    const x = lerp(width / 2, lerp(here.x, there.x, toward), k);
    const y = lerp(height / 2, lerp(here.y, there.y, toward) - 0.2 * foe.u, k);
    return {
      z,
      x: clamp(x, width / 2 / z, width - width / 2 / z),
      y: clamp(y, height / 2 / z, height - height / 2 / z),
    };
  };

  /* la photo dans sa main, dans l'appareil ou en vol : place, angle, taille ; en tailles de boxeur depuis ses pieds */
  const photoInHand = (r) => {
    const [x, y] = follow(FAR, r);
    const swing = hold(r, SIGN.shake - 40, SIGN.shake + 60, SIGN.close - 120, SIGN.close);
    const wave = Math.sin((r - SIGN.shake) / 38);
    const angle = 0.12 + 0.42 * swing * wave;
    const [px, py] = [x + 0.24 * swing * wave, y];
    return { x: px + Math.sin(angle) * 0.62, y: py - Math.cos(angle) * 0.62, angle, w: 0.92, hx: px, hy: py };
  };
  const photoInCamera = (r) => {
    const [x, y, tilt] = follow(CAM, r);
    const out = part(r, SIGN.eject, SIGN.eject + 340);
    const down = lerp(-0.3, 0.86, out);
    return { x: x - Math.sin(tilt) * down, y: y + Math.cos(tilt) * down, angle: tilt, w: 0.82 };
  };
  const mixSpot = (a, b, k) => ({
    x: lerp(a.x, b.x, k),
    y: lerp(a.y, b.y, k),
    angle: lerp(a.angle, b.angle, k),
    w: lerp(a.w, b.w, k),
  });
  const photoOnStage = (r) => {
    if (r < SIGN.pick - 60) return photoInCamera(r);
    return mixSpot(photoInCamera(SIGN.pick - 60), photoInHand(r), smooth(r, SIGN.pick - 60, SIGN.drop));
  };

  /* ----- les bruits ----- */

  const NOISES = [
    ["leap", SIGN.leap, "whoosh", 1],
    ["land", SIGN.land, "thud", 0.7],
    ["out", SIGN.out, "pop", 0.9],
    ["flash", SIGN.flash, "shutter", 1],
    ["eject", SIGN.eject, "motor", 1],
    ["drop", SIGN.drop + 40, "whistle", 0.6],
    ["crash", SIGN.drop + 620, "tin", 1],
    ["crash2", SIGN.drop + 700, "tin", 0.6],
    ["zoom", SIGN.close, "slide", 0.8],
    ["cap", SIGN.beard - 200, "pop", 0.7],
    ["dot", SIGN.dot, "plop", 1],
    ["shine", SIGN.dot + 90, "chime", 0.7],
    ["back", SIGN.back, "slide", 0.7],
    ["blow", SIGN.blow + 40, "puff", 0.9],
    ["toss", SIGN.toss - 30, "whoosh", 1],
    ["fly", SIGN.toss + 200, "whistle", 0.7],
    ["hit", SIGN.hit, "slap", 1],
    ["boing", SIGN.hit + 60, "boing", 0.5],
    ["text", SIGN.text, "thud", 0.9],
    ["ding", SIGN.text + 160, "chime", 0.8],
  ];
  for (let t = SIGN.shake, i = 0; t < SIGN.close - 60; t += 120, i++) NOISES.push(["flap" + i, t, "paper", 1]);
  STROKES.slice(0, 2).forEach(([from], i) => {
    NOISES.push(["curl" + i, from + 20, "squeak", 1], ["curlb" + i, from + 130, "squeak", 0.8]);
  });
  for (let t = SIGN.word + 20, i = 0; t < SIGN.word + 600; t += 85, i++) NOISES.push(["word" + i, t, "squeak", 0.6]);
  for (let t = SIGN.sign + 20, i = 0; t < SIGN.dot - 120; t += 75, i++) NOISES.push(["sign" + i, t, "squeak", 0.9]);

  /* ----- la scène ----- */

  SWB.emotes.signScene = function (pen, t, width, height, ms) {
    const r = Math.min(ms, SIGN.end - 1);
    noises(t, NOISES, r);
    const photo = buildPhoto(pen, t, width, height);
    const stage = staging(t, width, height);
    const view = frameOf(r, stage, width, height);
    const jolt = [
      [SIGN.land, 0.05],
      [SIGN.hit, 0.09],
    ].reduce(
      (sum, [when, force]) => (r >= when && r < when + 240 ? sum + force * (1 - (r - when) / 240) ** 2 : sum),
      0,
    );
    const shake = lively() ? jolt * Math.sin(r * 0.11) * stage.foe.u : 0;
    pen.save();
    try {
      pen.beginPath();
      pen.rect(0, 0, width, height);
      pen.clip();
      pen.save();
      pen.translate(width / 2, height / 2 + shake * view.z);
      pen.scale(view.z, view.z);
      pen.translate(-view.x, -view.y);
      paintStage(pen, t, r, ms, stage, photo, width, height);
      pen.restore();
      paintClose(pen, t, r, ms, stage, view, photo, width, height);
      paintFlash(pen, r, width, height);
      paintWords(pen, r, ms, stage.side, width, height);
    } finally {
      pen.restore();
    }
  };

  const paintBack = (pen, t, width, height) => {
    if (t.bg) return pen.drawImage(t.bg, 0, 0, width, height);
    const night = pen.createLinearGradient(0, 0, 0, height);
    night.addColorStop(0, "#1a1120");
    night.addColorStop(0.5, "#702536");
    night.addColorStop(0.51, "#cfbda5");
    night.addColorStop(1, "#a8876f");
    pen.fillStyle = night;
    pen.fillRect(0, 0, width, height);
    for (let i = 0; i < 3; i++) {
      pen.strokeStyle = i === 1 ? "#e7dcdc" : "#ee384b";
      pen.lineWidth = height * 0.006;
      SWB.engine.line(pen, 0, height * (0.3 + i * 0.075), width, height * (0.3 + i * 0.075));
    }
  };

  const paintStage = (pen, t, r, ms, stage, photo, width, height) => {
    const { foe, side } = stage;
    const u = foe.u;
    const hero = heroAt(r, stage);
    /* une place comptée depuis ses pieds, en points d'écran */
    const place = (x, y) => ({ x: hero.x - side * x * hero.u, y: hero.floor + y * hero.u });
    paintBack(pen, t, width, height);
    const paintFoe = () => {
      const jump =
        Math.sin(Math.PI * part(r, SIGN.land, SIGN.land + 190)) * 0.16 +
        Math.sin(Math.PI * part(r, SIGN.hit, SIGN.hit + 210)) * 0.2;
      if (foe.down) SWB.emotes.shadowCinematic(pen, foe.x - side * u, foe.y + u * 0.48, u * 1.6);
      else SWB.emotes.shadowCinematic(pen, foe.x, foe.ground, u);
      const them = (t.quiet ??= { ...t.them, trail: null });
      SWB.emotes.bodyCinematic(pen, t.foe, them, foe.x, foe.y - jump * u, u, null, 0, foe.angle, foe.down);
    };
    const behind = foe.down && hero.k > 0.55;
    if (!behind) paintFoe();
    paintHero(pen, t, r, ms, stage, hero, place, photo);
    if (behind) paintFoe();
    puff(pen, r, SIGN.land - 20, hero.x, stage.spot.floor, u * 0.8, "rgba(255,244,220,.75)");

    /* l'appareil jeté par-dessus l'épaule */
    const gone = part(r, SIGN.drop, SIGN.drop + 460);
    if (gone > 0 && gone < 1) {
      const at0 = place(-0.9, -2.9);
      const x = at0.x - side * gone * 3.2 * u;
      const y = at0.y - (3.4 * Math.sin(gone * 2.2) - 0.6 * gone) * u;
      at(pen, x, y, -side * gone * 8, u * (1 - 0.35 * gone), () => drawCamera(pen));
    }
    /* la photo qui vole, tourne et retombe comme une feuille */
    if (r >= SIGN.toss) {
      const k = part(r, SIGN.toss, SIGN.hit);
      const from = place(...Object.values(photoInHand(SIGN.toss)).slice(0, 2));
      const fall = k ** 1.5;
      const sway = Math.sin(k * 9.4) * (1 - k) * 0.95 * u;
      const lift = Math.sin(Math.PI * Math.min(1, k * 1.15)) * 1.15 * u;
      const bump = Math.sin(Math.PI * part(r, SIGN.hit, SIGN.hit + 210)) * 0.2 * u;
      const x = lerp(from.x, foe.x, SWB.render.smoothPose(k)) + sway;
      const y = lerp(from.y, foe.y, fall) - lift - bump;
      const flip = k < 1 ? 0.35 + 0.65 * Math.abs(Math.cos(k * 7.8)) : 1;
      pen.save();
      pen.translate(x, y);
      pen.rotate(lerp(0.9 * Math.sin(k * 12), foe.down ? side * -0.22 : 0.1, k ** 3));
      const squash = 1 + 0.14 * Math.sin(Math.PI * part(r, SIGN.hit, SIGN.hit + 140));
      const size = lerp(0.92, 1.16, k) * u;
      pen.scale(size * squash, size * flip);
      paintPhoto(pen, photo, r);
      pen.restore();
    }
    /* l'éclat quand elle lui arrive dessus */
    const burst = part(r, SIGN.hit, SIGN.hit + 260);
    if (burst > 0 && burst < 1 && showy()) {
      pen.save();
      pen.translate(foe.x, foe.y);
      pen.globalAlpha *= 1 - burst;
      pen.strokeStyle = "#fff2b0";
      pen.lineCap = "round";
      pen.lineWidth = 0.09 * u;
      for (let i = 0; i < 9; i++) {
        pen.rotate(Math.PI / 4.5);
        SWB.engine.line(pen, u * (0.85 + 0.5 * burst), 0, u * (1.1 + 0.9 * burst), 0);
      }
      pen.restore();
    }
    pen.save();
    pen.scale(u, u);
    const cry = (from, long, text, spot, size, color, tilt) =>
      shout(pen, r, from, long, text, spot.x / u, spot.y / u, size, color, tilt);
    cry(SIGN.say, 560, "OUISTITI !", place(0.35, -5), 0.86, "#ffffff", -0.07 * side);
    cry(SIGN.flash, 520, "CLIC !", place(-1, -4.35), 0.74, "#ffd84a", 0.1 * side);
    cry(SIGN.hit, 520, "PAF !", { x: foe.x - side * 0.2 * u, y: foe.y - 1.5 * u }, 0.86, "#ffd84a", 0.08 * side);
    pen.restore();
  };

  const paintHero = (pen, t, r, ms, stage, hero, place, photo) => {
    const { side } = stage;
    const u = hero.u;
    const turn = part(r, 1350, SIGN.leap);
    SWB.emotes.shadowCinematic(pen, hero.x, hero.ground + 0.02 * u, u * (1 - 0.35 * Math.sin(Math.PI * hero.k)));
    const hand = (keys) => {
      const [x, y, m] = follow(keys, r);
      return { ...place(x, y), m, r: 0.31 };
    };
    const far = hand(FAR);
    if (r >= SIGN.shake - 40 && r < SIGN.toss) {
      const { hx, hy } = photoInHand(r);
      Object.assign(far, place(hx, hy));
    }
    const near = hand(NEAR);
    t.hero.target452 = { [side]: near, [-side]: far };
    const frame = SWB.emotes.emoteFrame(SIGN.id, r);
    if (side > 0) {
      for (const key of ["hs", "ht", "hdx"]) frame[key] = -(frame[key] || 0);
      [frame.hL, frame.hR] = [frame.hR, frame.hL];
    }
    if (r > SIGN.text) frame.hdy = (frame.hdy || 0) + 0.035 * Math.abs(Math.sin(ms / 190));
    frame.grip = (ink, which) => {
      if (which === -1) paintHeld(ink, r, u, side, place, photo);
    };
    const wear = (t.wear ??= { ...t.me, gfx: null, trail: null });
    const body = { x: hero.x, y: hero.floor - 3.58 * u, u, ground: hero.floor - 0.4 * u };
    pen.save();
    if (hero.k > 0 && hero.k < 1) {
      const middle = hero.floor - 2.2 * u;
      pen.translate(hero.x, middle);
      pen.rotate(hero.turn);
      pen.translate(-hero.x, -middle);
    }
    t.hero.sq = frame.sq;
    const entry = { id: SIGN.id, t0: game.vt - r, loop: true };
    /* il part de dos (sa place en combat) et retombe face à la caméra */
    const back = !!t.origin && hero.k < 0.5;
    SWB.render.drawFighterRaw(pen, t.hero, body, wear, 16, !back, entry, frame);
    pen.restore();
    if (turn <= 0) return;
    /* il souffle sur l'encre */
    const breath = place(0.75, -3.45);
    puff(pen, r, SIGN.blow + 40, breath.x, breath.y, u * 0.42, "rgba(255,255,255,.7)", 420);
  };

  /* ce qu'il tient, glissé sous les gants */
  const paintHeld = (pen, r, u, side, place, photo) => {
    const showPhoto = r >= SIGN.eject && r < SIGN.toss && !(r > SIGN.close && r < SIGN.back + 170);
    if (showPhoto) {
      const spot = photoOnStage(r);
      const { x, y } = place(spot.x, spot.y);
      pen.save();
      if (r < SIGN.pick - 60) {
        /* elle ne dépasse que sous la fente */
        const [cx, cy, tilt] = follow(CAM, r);
        const slot = place(cx, cy);
        pen.translate(slot.x, slot.y);
        pen.rotate(-side * tilt);
        pen.beginPath();
        pen.rect(-u, 0.34 * u, 2 * u, 3 * u);
        pen.rotate(side * tilt);
        pen.translate(-slot.x, -slot.y);
        pen.clip();
      }
      at(pen, x, y, -side * spot.angle, spot.w * u, () => paintPhoto(pen, photo, r));
      pen.restore();
    }
    if (r > SIGN.out - 130 && r < SIGN.drop) {
      const [x, y, tilt, size] = follow(CAM, r);
      const spot = place(x, y);
      const kick = 1 + 0.06 * Math.sin(Math.PI * part(r, SIGN.flash, SIGN.flash + 150));
      const hum = r > SIGN.eject && r < SIGN.eject + 340 && lively() ? 0.014 * Math.sin(r * 0.5) * u : 0;
      at(pen, spot.x + hum, spot.y, -side * tilt, u * size * kick, () =>
        drawCamera(pen, r >= SIGN.flash && r < SIGN.flash + 160),
      );
    }
  };

  /* le gros plan : la photo vient remplir l'écran, le gant arrive avec le feutre */
  const paintClose = (pen, t, r, ms, stage, view, photo, width, height) => {
    const come = smooth(r, SIGN.close, SIGN.close + 240) * (1 - smooth(r, SIGN.back - 60, SIGN.back + 170));
    if (come <= 0) return;
    const { spot, side } = stage;
    const hand = photoInHand(r);
    const start = {
      x: width / 2 + (spot.x - side * hand.x * spot.u - view.x) * view.z,
      y: height / 2 + (spot.floor + hand.y * spot.u - view.y) * view.z,
      angle: -side * hand.angle,
      w: hand.w * spot.u * view.z,
    };
    const sway = lively() ? Math.sin(ms / 420) : 0;
    const middle = { x: width / 2, y: height * 0.47 + sway * 2, angle: -0.05 + 0.008 * sway, w: photo.wide };
    const now = mixSpot(start, middle, come);
    pen.fillStyle = `rgba(16,8,26,${0.68 * come})`;
    pen.fillRect(0, 0, width, height);
    const tap = Math.sin(Math.PI * part(r, SIGN.dot, SIGN.dot + 130)) * 0.02;
    at(pen, now.x, now.y, now.angle, now.w * (1 - tap), () => {
      pen.fillStyle = "rgba(8,3,14,.45)";
      pen.beginPath();
      pen.roundRect(-0.47, -0.57, 1, PAPER, 0.03);
      pen.fill();
      paintPhoto(pen, photo, r);
      shine(pen, r);
    });
    if (r < SIGN.beard - 260 || r > SIGN.dot + 340) return;
    const { x, y, up } = penSpot(photo, r);
    const w = now.w;
    const [cos, sin] = [Math.cos(now.angle), Math.sin(now.angle)];
    const tip = { x: now.x + (x * cos - y * sin) * w, y: now.y + (x * sin + y * cos - up * 0.05) * w };
    const tilt = 0.86 + 0.05 * Math.sin(r / 50);
    const grip = { x: tip.x + Math.cos(tilt) * 0.42 * w, y: tip.y + Math.sin(tilt) * 0.42 * w };
    /* l'avant-bras, de la couleur de sa manche, vient du bas de l'écran */
    const elbow = { x: Math.max(grip.x + 0.5 * w, width * 0.95), y: Math.max(grip.y + 0.7 * w, height * 1.06) };
    pen.save();
    pen.lineCap = "round";
    for (const [color, thick] of [
      [COLORS.ink, 0.27],
      [sleeveOf(t.me), 0.22],
    ]) {
      pen.strokeStyle = color;
      pen.lineWidth = thick * w;
      SWB.engine.line(pen, grip.x + 0.05 * w, grip.y + 0.07 * w, elbow.x, elbow.y);
    }
    pen.restore();
    at(pen, tip.x, tip.y, tilt, w, () => drawMarker(pen));
    SWB.render.drawPlayerGlove(pen, grip.x, grip.y, w * 0.2, t.me, game.vt, 1, Math.PI + tilt, true);
  };
  const sleeveOf = (look) => {
    const outfit = OUTFITS[look.outfit];
    const street = outfit?.rue && STREET_STYLES[outfit.rue].sleeve?.color;
    if (street) return street;
    return outfit?.sleeve === "long" ? outfit.sleeveCol || outfit.top : COLORS.ink;
  };
  /* un reflet passe sur la photo une fois signée */
  const shine = (pen, r) => {
    const k = part(r, SIGN.dot + 90, SIGN.back - 20);
    if (k <= 0 || k >= 1 || !showy()) return;
    pen.save();
    pen.beginPath();
    pen.rect(-0.49, -0.6, 0.98, PAPER - 0.02);
    pen.clip();
    pen.fillStyle = "rgba(255,255,255,.5)";
    const x = lerp(-1.1, 1, k);
    pen.beginPath();
    pen.moveTo(x, -0.62);
    pen.lineTo(x + 0.2, -0.62);
    pen.lineTo(x - 0.1, 0.62);
    pen.lineTo(x - 0.3, 0.62);
    pen.fill();
    pen.restore();
  };

  const paintFlash = (pen, r, width, height) => {
    const k = part(r, SIGN.flash, SIGN.flash + 240);
    if (k <= 0 || k >= 1) return;
    const strong = save.settings.dflash !== "off" && !reducedMotion;
    pen.fillStyle = `rgba(255,253,240,${(strong ? 0.94 : 0.3) * (1 - k) ** 1.4})`;
    pen.fillRect(0, 0, width, height);
  };

  const paintWords = (pen, r, ms, side, width, height) => {
    const said = part(r, SIGN.text, SIGN.text + 220);
    if (said <= 0) return;
    const size = Math.min(width * 0.3, height * 0.17);
    const grow = said < 0.6 ? 0.3 + 1.42 * said : 1.15 - 0.15 * ((said - 0.6) / 0.4);
    pen.save();
    /* téléphone couché : à côté de lui, pour ne pas cacher sa tête */
    const lying = width > height * 1.2;
    pen.translate(width * (lying ? 0.5 - side * 0.29 : 0.5), height * (lying ? 0.32 : 0.16));
    pen.rotate(-0.05 + 0.01 * Math.sin(ms / 420));
    pen.scale(grow, grow);
    kitchen.word(pen, "DE RIEN !", 0, 0, size, "#ffd84a", width * (lying ? 0.36 : 0.88), 0.2);
    pen.restore();
  };
}
