/* « Prépare ta défaite » : la mise en scène (temps : COOK ; dessins : cuisine-decor.js) */

{
  const OVEN_X = 4.35;
  const COUNTER_TOP = -1.8;
  const BOARD = { x: 0, y: -6.35 };
  const TIN_SPOT = [1.5, COUNTER_TOP - 0.24];
  const smooth = (t, from, to) => SWB.render.smoothPose((t - from) / (to - from));
  const part = (t, from, to) => clamp((t - from) / (to - from), 0, 1);
  /* un aller-retour : monte de `a` à `b`, redescend de `c` à `d` */
  const hold = (t, a, b, c, d) => smooth(t, a, b) * (1 - smooth(t, c, d));
  /* une valeur le long d'images clés [moment, ...valeurs] */
  const follow = (keys, t) => {
    let i = 0;
    while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
    const k = smooth(t, keys[i][0], keys[i + 1][0]);
    return keys[i].slice(1).map((value, n) => lerp(value, keys[i + 1][n + 1], k));
  };
  const lively = () => !reducedMotion && save.settings.dshake !== "off";
  const showy = () => save.settings.dfx !== "off";
  const at = (pen, x, y, angle, size, draw) => {
    pen.save();
    pen.translate(x, y);
    if (angle) pen.rotate(angle);
    pen.scale(size, size);
    draw();
    pen.restore();
  };

  /* ----- les trajectoires, en unités de corps ; les mains se comptent depuis les pieds du boxeur ----- */

  /* [moment, x, y visé, où il tombe dans l'écran (0 en haut, 1 en bas), zoom] */
  const CAMERA = [
    [COOK.hat, 0, 0, 0.8, 1],
    [COOK.crack - 160, 0.15, -2.75, 0.66, 1.5],
    [COOK.beat, 0.15, -2.7, 0.66, 1.56],
    [COOK.flour, 0.1, -2.9, 0.65, 1.42],
    [COOK.salt - 60, 0.1, -2.9, 0.65, 1.42],
    [COOK.salt + 160, 0.18, -3.3, 0.6, 1.62],
    [COOK.salt + 440, 0.18, -3.3, 0.6, 1.7],
    [COOK.mix, 0.1, -2.8, 0.65, 1.6],
    [COOK.pour - 60, 0.1, -2.75, 0.65, 1.72],
    [COOK.pour + 60, 0.55, -2.7, 0.65, 1.45],
    [COOK.grab, 0.4, -2.6, 0.66, 1.4],
    [COOK.throw - 60, 0.1, 0, 0.8, 1.12],
    [COOK.throw + 30, 0.4, 0, 0.8, 1.12],
    [COOK.oven - 40, 3.75, 0, 0.8, 1.2],
    [COOK.land + 60, 3.35, 0, 0.8, 1.16],
    [COOK.ring - 40, 2.95, -2.6, 0.64, 1.32],
    [COOK.ring + 90, 3.25, 0, 0.82, 1.08],
    [COOK.open - 60, 3.3, 0, 0.82, 1.12],
    [COOK.take, 3.45, -1.7, 0.62, 1.42],
    [COOK.take + 180, 2.7, -2.7, 0.62, 1.5],
    [COOK.ouch - 30, 2.6, -2.8, 0.62, 1.62],
    [COOK.ouch + 120, 2.35, 0, 0.82, 1.08],
    [9500, 1.2, 0, 0.82, 1.08],
    [9900, 1.75, 0, 0.82, 1.08],
    [COOK.toss, 1.35, 0, 0.83, 1.12],
    [COOK.splat, 1.25, 0, 0.83, 1.16],
    [COOK.splat + 200, 1.25, 0, 0.83, 1.16],
    [COOK.end, 1.25, -2.9, 0.4, 1.2],
  ];
  /* [moment, x, saut, taille] */
  const HERO = [
    [COOK.throw + 40, 0, 0, 1],
    [COOK.throw + 250, 1, 2.25, 1],
    [COOK.land, 2.1, 0, 1],
    [COOK.ring, 2.1, 0, 1],
    [COOK.ring + 130, 2.1, 1.15, 1],
    [COOK.ring + 260, 2.1, 0.95, 1],
    [8140, 2.2, 0, 1],
    [COOK.open - 40, 2.55, 0, 1],
    [COOK.take, 2.75, 0, 1],
    [COOK.take + 200, 2.55, 0, 1],
    ...COOK_JUGGLE.map(([t, x], i) => [t, x, 0, 1 + (0.24 * i) / (COOK_JUGGLE.length - 1)]),
    [COOK.end, 1.25, 0, 1.24],
  ];
  const GRAB_R = [1.32, -2.08, 1];
  const GRAB_L = [-1.32, -2.08, 1];
  const RIM_L = [-0.82, -2.5, 1];
  const RIGHT = [
    [1500, 0.95, -2.5, 0],
    [COOK.snap - 80, 0.92, -4.15, 1],
    [COOK.snap + 80, 1, -4.35, 1],
    [COOK.wall, 1.05, -2.5, 1],
    [COOK.hat, 1, -2.35, 1],
    [COOK.crack - 230, ...GRAB_R],
    [COOK.crack - 100, 0.95, -3.4, 1],
    [COOK.crack, 0.8, -2.72, 1],
    [COOK.crack + 90, 0.74, -2.98, 1],
    [COOK.crack + 250, 0.74, -3.02, 1],
    [COOK.crack + 330, 1.35, -3.95, 1],
    [COOK.beat, 0.52, -3.02, 1],
    [COOK.flour - 60, 0.52, -3.02, 1],
    [COOK.tears - 130, ...GRAB_R],
    [COOK.tears, 0.56, -3.06, 1],
    [COOK.tears + 210, 0.52, -3, 1],
    [COOK.tears + 330, ...GRAB_R],
    [COOK.salt - 120, ...GRAB_R],
    [COOK.salt + 60, 1.02, -4.05, 1],
    [COOK.salt + 440, 1.02, -4.05, 1],
    [COOK.mix - 20, 0.52, -3.02, 1],
  ];
  const LEFT = [
    [1500, -0.95, -2.5, 0],
    [COOK.wall, -1.05, -2.5, 1],
    [COOK.hat, -1, -2.35, 1],
    [COOK.crack - 230, ...GRAB_L],
    [COOK.crack - 100, -0.95, -3.4, 1],
    [COOK.crack, -0.8, -2.72, 1],
    [COOK.crack + 90, -0.74, -2.98, 1],
    [COOK.crack + 250, -0.74, -3.02, 1],
    [COOK.crack + 330, -1.35, -3.95, 1],
    [COOK.beat, ...RIM_L],
    [COOK.flour - 230, ...RIM_L],
    [COOK.flour - 110, ...GRAB_L],
    [COOK.flour, -0.56, -3.08, 1],
    [COOK.flour + 190, -0.52, -3.02, 1],
    [COOK.flour + 310, ...GRAB_L],
    [COOK.sauce - 110, ...GRAB_L],
    [COOK.sauce, -0.56, -3.06, 1],
    [COOK.sauce + 200, -0.52, -3, 1],
    [COOK.sauce + 310, ...GRAB_L],
    [COOK.salt + 60, ...RIM_L],
    [COOK.mix, ...RIM_L],
  ];
  const LATE_RIGHT = [
    [COOK.pour + 390, 1.1, -2.9, 1],
    [COOK.grab, 1.5, -1.98, 1],
    [COOK.throw - 100, -0.35, -3.15, 1],
    [COOK.throw, 1.5, -3.1, 1],
    [COOK.throw + 140, 1.3, -4.4, 1],
    [COOK.land, 1.3, -2.6, 1],
    [COOK.land + 130, 0.4, -2.5, 0],
    [COOK.ring - 10, 0.4, -2.5, 0],
    [COOK.ring + 70, 1.2, -4.75, 1],
    [8060, 1.25, -4.6, 1],
    [8160, 1.1, -2.9, 1],
    [COOK.open, 1.2, -2.25, 1],
    [COOK.open + 90, 1.25, -0.95, 1],
    [COOK.take - 40, 1.75, -1.25, 1],
    [COOK.take + 160, 0.52, -2.5, 1],
    [COOK.ouch, 0.52, -2.45, 1],
  ];
  const LATE_LEFT = [
    [COOK.pour + 390, -1.45, -3.5, 1],
    [COOK.grab, -1, -2.7, 1],
    [COOK.throw - 100, -1.15, -2.6, 1],
    [COOK.throw, -1.2, -2.9, 1],
    [COOK.throw + 140, -1.3, -4.4, 1],
    [COOK.land, -1.3, -2.6, 1],
    [COOK.land + 130, -0.4, -2.5, 0],
    [COOK.ring - 10, -0.4, -2.5, 0],
    [COOK.ring + 70, -1.2, -4.75, 1],
    [8060, -1.25, -4.6, 1],
    [8160, -1.1, -2.9, 1],
    [COOK.open + 90, -0.95, -2.7, 1],
    [COOK.take - 40, 1, -1.25, 1],
    [COOK.take + 160, -0.52, -2.5, 1],
    [COOK.ouch, -0.52, -2.45, 1],
  ];
  /* une fois le moule parti : les bras en l'air, « oups », puis il s'en lave les mains */
  const OOPS = (side) => [
    [COOK.toss, 0.5 * side, -2.3, 1],
    [COOK.toss + 110, 0.75 * side, -4.4, 1],
    [COOK.splat - 60, 0.85 * side, -4.25, 1],
    [COOK.splat + 120, 0.5 * side, -3.25, 1],
    [COOK.text + 60, 0.5 * side, -3.25, 1],
    [COOK.text + 260, 1.35 * side, -3.05, 1],
    [COOK.end, 1.35 * side, -3.1, 1],
  ];
  const OOPS_RIGHT = OOPS(1);
  const OOPS_LEFT = OOPS(-1);

  /* le bol : posé, puis soulevé et penché, puis jeté par-dessus l'épaule */
  const BOWL = [
    [COOK.pour - 90, 0, COUNTER_TOP, 0],
    [COOK.pour + 70, 0.5, -2.95, 0.98],
    [COOK.pour + 300, 0.5, -3, 1.16],
    [COOK.pour + 390, -0.9, -3.1, -0.4],
    [COOK.pour + 560, -3.6, -4.6, -3.4],
  ];

  /* ----- le moule ----- */

  const tinSpot = (t, hero) => {
    if (t < COOK.grab) return { x: TIN_SPOT[0], y: TIN_SPOT[1], angle: 0 };
    if (t < COOK.throw) {
      const [x, y] = follow(LATE_RIGHT, t);
      return { x: x + 0.05, y: y - 0.12, angle: -0.5 * smooth(t, COOK.grab, COOK.throw - 100) };
    }
    if (t < COOK.oven) {
      const k = part(t, COOK.throw, COOK.oven);
      return {
        x: lerp(1.55, OVEN_X, k),
        y: lerp(-3.2, -1.17, k) - Math.sin(k * Math.PI) * 1.25,
        angle: k * Math.PI * 2 - 0.5 * (1 - k),
      };
    }
    if (t < COOK.take) return null;
    if (t < COOK.ouch) {
      const k = smooth(t, COOK.take, COOK.take + 160);
      return { x: lerp(OVEN_X - 0.2, hero.x, k), y: lerp(-1.17, -2.6, k) - Math.sin(k * Math.PI) * 0.2, angle: 0 };
    }
    let i = 0;
    while (i < COOK_JUGGLE.length - 2 && t >= COOK_JUGGLE[i + 1][0]) i++;
    if (t >= COOK.toss) {
      const k = (t - COOK.toss) / 330;
      return { x: hero.x, y: hero.floor + (-2.5 - 9.5 * k) * hero.size, angle: k * 5 };
    }
    const [from, to] = [COOK_JUGGLE[i], COOK_JUGGLE[i + 1]];
    const k = part(t, from[0], to[0]);
    const [a, b] = [catchSpot(from, i), catchSpot(to, i + 1)];
    return {
      x: lerp(a.x, b.x, k),
      y: lerp(a.y, b.y, k) - 4 * 1.05 * k * (1 - k),
      angle: k * Math.PI * 2 * (b.x > a.x ? 1 : -1),
    };
  };
  const catchSpot = ([, x, hand, y], i) => {
    const size = 1 + (0.24 * i) / (COOK_JUGGLE.length - 1);
    const floor = 0.5 * (i / (COOK_JUGGLE.length - 1));
    return { x: x + (hand === "tete" ? 0 : hand) * 1.08 * size, y: floor + (y - 0.28) * size };
  };
  /* pendant la jonglerie, chaque main va chercher son prochain rattrapage et se secoue entre deux */
  const juggleHand = (t, side, hero) => {
    const mine = COOK_JUGGLE.filter(([, , hand]) => hand === side || hand === 0);
    const next = mine.find(([when]) => when >= t);
    const last = mine.filter(([when]) => when < t).at(-1);
    const rest = {
      x: hero.x + side * 1.18 * hero.size,
      y: hero.floor + (-3.75 + 0.22 * Math.sin(t / 26 + side)) * hero.size,
    };
    const spot = (shot) => {
      const place = catchSpot(shot, COOK_JUGGLE.indexOf(shot));
      return { x: shot[2] ? place.x : place.x + side * 0.5 * hero.size, y: place.y + 0.3 * hero.size };
    };
    let point = rest;
    if (last) point = SWB.render.mixPose(spot(last), point, smooth(t, last[0] + 20, last[0] + 130));
    if (next) point = SWB.render.mixPose(point, spot(next), smooth(t, next[0] - 130, next[0] - 15));
    return point;
  };

  /* ----- petits effets ----- */

  /* un nuage : farine, poussière, vapeur */
  const puff = (pen, t, from, x, y, size, color, long = 620) => {
    const k = (t - from) / long;
    if (k <= 0 || k >= 1 || !showy()) return;
    const out = 1 - (1 - k) ** 3;
    const left = k < 0.25 ? 0.6 + 1.6 * k : 1 - ((k - 0.25) / 0.75) ** 1.6;
    pen.fillStyle = color;
    pen.beginPath();
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.4 + from;
      const far = size * (0.2 + out * (0.55 + (i % 3) * 0.26));
      const px = x + Math.cos(angle) * far;
      const py = y + Math.sin(angle) * far * 0.6 - out * size * 0.35;
      const pr = size * 0.36 * left * (1 - (i % 3) * 0.2);
      pen.moveTo(px + pr, py);
      pen.arc(px, py, pr, 0, Math.PI * 2);
    }
    pen.fill();
  };
  /* un cri écrit en gros, qui surgit puis s'en va */
  const shout = (pen, t, from, long, text, x, y, size, color, tilt = 0) => {
    const k = (t - from) / long;
    if (k <= 0 || k >= 1) return;
    const pop = k < 0.2 ? 1.25 - 0.25 * (k / 0.2) : 1;
    pen.save();
    pen.globalAlpha *= 1 - smooth(k, 0.75, 1);
    pen.translate(x, y - 0.25 * k);
    pen.rotate(tilt);
    pen.scale(pop * Math.min(1, k * 12), pop * Math.min(1, k * 12));
    kitchen.word(pen, text, 0, 0, size, color, 99, 0.2);
    pen.restore();
  };

  /* ----- le décor, peint une seule fois par scène ----- */

  const buildSet = (pen, t, width, height, u) => {
    const key = [Math.round(width), Math.round(height), lang].join();
    if (t.set?.key === key) return t.set;
    const wide = width / u / 2 + 0.7;
    const box = { x0: -wide, x1: 3.75 + wide, top: -(height * 0.86) / u - 0.5, bottom: (height * 0.3) / u + 0.4 };
    const area = (box.x1 - box.x0) * (box.bottom - box.top);
    const sharp = Math.min(Math.abs(pen.getTransform().a || 1) * u * 1.3, Math.sqrt(4.2e6 / area));
    const sheet = (top, bottom, paint) => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil((box.x1 - box.x0) * sharp);
      canvas.height = Math.ceil((bottom - top) * sharp);
      const ink = canvas.getContext("2d");
      ink.setTransform(sharp, 0, 0, sharp, -box.x0 * sharp, -top * sharp);
      paint(ink);
      return { canvas, x: box.x0, y: top, w: canvas.width / sharp, h: canvas.height / sharp };
    };
    const wall = sheet(box.top, -0.5, (ink) => {
      kitchen.wall(ink, box.x0, box.x1, box.top);
      kitchen.fridge(ink, -3.9);
      kitchen.window(ink, 7.4, -3.2);
      kitchen.shelf(ink, -1.55, -5.1, 1.9);
      kitchen.jar(ink, -2.15, -5.1, 0.44, 0.62, "#ffb43c", "#c22a3a");
      kitchen.jar(ink, -1.6, -5.1, 0.44, 0.8, "#7ec850", "#2b7f8c");
      kitchen.jar(ink, -1.06, -5.1, 0.42, 0.56, "#ff6f8d", "#c98a12");
      ink.strokeStyle = COLORS.ink;
      ink.lineWidth = 0.13;
      SWB.engine.line(ink, -2.6, -7.5, 2.3, -7.5);
      ink.strokeStyle = COOK_STEEL;
      ink.lineWidth = 0.06;
      SWB.engine.line(ink, -2.6, -7.5, 2.3, -7.5);
      kitchen.pan(ink, -2.1, -7.5, 0.36, "#d98b4a");
      kitchen.pan(ink, -1.25, -7.5, 0.28, "#4d5c70");
      kitchen.pan(ink, 1.3, -7.5, 0.3, "#d98b4a");
      kitchen.pan(ink, 2.05, -7.5, 0.38, "#4d5c70");
      kitchen.board(ink, BOARD.x, BOARD.y);
      /* le portrait de l'adversaire, sonné, au milieu de l'ardoise */
      ink.save();
      ink.beginPath();
      ink.rect(BOARD.x - 0.66, BOARD.y - 0.46, 1.32, 0.92);
      ink.clip();
      ink.setTransform(1, 0, 0, 1, 0, 0);
      const spot = { x: (BOARD.x - box.x0) * sharp, y: (BOARD.y + 0.02 - box.top) * sharp };
      const head = SWB.emotes.actorCinematic();
      SWB.emotes.bodyCinematic(ink, head, { ...t.them, aura: null }, spot.x, spot.y, 0.62 * sharp, null, 0, 0.12, true);
      ink.restore();
      kitchen.hood(ink, OVEN_X);
    });
    const floor = sheet(-0.5, box.bottom, (ink) => kitchen.floor(ink, box.x0, box.x1, box.bottom));
    return (t.set = { key, wall, floor });
  };
  const putSheet = (pen, sheet, lift) => pen.drawImage(sheet.canvas, sheet.x, sheet.y + lift, sheet.w, sheet.h);

  /* ----- le gâteau écrasé sur la caméra ----- */

  /* une éclaboussure : des bras de longueurs inégales, bien ronds au bout */
  const splatShape = (random, x, y, r, points, wild) => {
    const path = new Path2D();
    const edge = Array.from({ length: points }, (_, i) => {
      const angle = ((i - 0.5 + (random() - 0.5) * 0.5) / points) * Math.PI * 2;
      /* un creux tout en haut : quand le gâteau glisse, on voit la tête du cuisinier */
      const low = Math.abs(i - points * 0.77) < points * 0.06 ? 0.72 : 1;
      const far = r * low * (i % 2 ? 1 - wild * (0.75 + random() * 0.35) : 0.86 + random() * wild);
      return [x + Math.cos(angle) * far, y + Math.sin(angle) * far * 1.12];
    });
    edge.forEach(([px, py], i) => {
      const [nx, ny] = edge[(i + 1) % points];
      if (!i) {
        const [lx, ly] = edge[points - 1];
        path.moveTo((px + lx) / 2, (py + ly) / 2);
      }
      path.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
    });
    path.closePath();
    return path;
  };
  const buildSplat = (pen, t, width, height) => {
    const key = [Math.round(width), Math.round(height)].join();
    if (t.mess?.key === key) return t.mess;
    const sharp = Math.min(Math.abs(pen.getTransform().a || 1), 2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * sharp);
    /* une marge en haut : le gâteau glisse, son bord ne doit pas être coupé */
    const above = height * 0.16;
    canvas.height = Math.ceil((height + above) * sharp);
    const ink = canvas.getContext("2d");
    ink.scale(sharp, sharp);
    ink.translate(0, above);
    const random = SWB.combat.mulberry32(614);
    const [x, y, r] = [width / 2, height * 0.42, Math.min(width * 0.7, height * 0.38)];
    ink.lineJoin = "round";
    const outer = splatShape(random, x, y, r, 30, 0.34);
    const drops = Array.from({ length: 26 }, (_, i) => {
      const angle = i * 2.4 + random();
      const far = r * (1.02 + random() * 0.55);
      return [x + Math.cos(angle) * far, y + Math.sin(angle) * far * 1.15, r * (0.02 + random() * 0.055)];
    }).filter(([dx, dy, dr]) => dy - dr * 1.6 > -above && !(dy < y && Math.abs(dx - x) < r * 0.5));
    ink.strokeStyle = COLORS.ink;
    ink.lineWidth = r * 0.05;
    ink.stroke(outer);
    for (const [dx, dy, dr] of drops) kitchen.dot(ink, dx, dy, dr, BATTER, r * 0.03);
    ink.fillStyle = BATTER;
    ink.fill(outer);
    ink.fillStyle = CAKE_CRUST;
    ink.fill(splatShape(random, x, y - r * 0.02, r * 0.72, 22, 0.22));
    ink.fillStyle = "#ffc2d3";
    ink.fill(splatShape(random, x - r * 0.04, y - r * 0.05, r * 0.5, 16, 0.16));
    /* la mie et les miettes */
    for (let i = 0; i < 70; i++) {
      const angle = random() * Math.PI * 2;
      const far = r * 0.86 * Math.sqrt(random());
      ink.fillStyle = ["#e2587b", "#fff0f4", "#ffa9c0"][i % 3];
      ink.beginPath();
      ink.ellipse(
        x + Math.cos(angle) * far,
        y + Math.sin(angle) * far,
        r * (0.012 + random() * 0.028),
        r * (0.01 + random() * 0.018),
        random() * 3,
        0,
        Math.PI * 2,
      );
      ink.fill();
    }
    ink.strokeStyle = "rgba(255,255,255,.8)";
    ink.lineCap = "round";
    ink.lineWidth = r * 0.035;
    for (const [from, to, far] of [
      [3.5, 4.1, 0.8],
      [4.25, 4.35, 0.8],
      [0.4, 0.75, 0.74],
    ]) {
      ink.beginPath();
      ink.arc(x, y, r * far, from, to);
      ink.stroke();
    }
    const drips = [-0.72, -0.47, -0.22, 0.06, 0.3, 0.55, 0.76].map((side) => ({
      x: x + side * r,
      y: y + r * Math.sqrt(1 - side * side) * 0.62,
      w: r * (0.05 + random() * 0.045),
      long: r * (0.35 + random() * 0.75),
      late: random() * 500,
    }));
    return (t.mess = { key, canvas, above, drips });
  };
  /* le dessus du moule qui fonce sur la caméra */
  const cakeTop = (pen, x, y, r, angle, flat) => {
    pen.save();
    pen.translate(x, y);
    pen.rotate(angle);
    pen.scale(1, flat);
    kitchen.dot(pen, 0, 0, r, COOK_STEEL, r * 0.07);
    kitchen.dot(pen, 0, 0, r * 0.88, CAKE_CRUST, r * 0.05);
    kitchen.dot(pen, -r * 0.12, -r * 0.14, r * 0.6, "rgba(255,190,208,.8)");
    pen.strokeStyle = "rgba(150,30,60,.55)";
    pen.lineCap = "round";
    pen.lineWidth = r * 0.045;
    SWB.engine.line(pen, -r * 0.4, r * 0.08, -r * 0.12, -r * 0.04, r * 0.1, r * 0.12, r * 0.42, -r * 0.02);
    pen.restore();
  };
  const lens = (pen, t, width, height, ms, idle) => {
    const coming = part(ms, COOK.splat - 330, COOK.splat);
    const reach = Math.min(width * 0.6, height * 0.4);
    if (coming > 0 && coming < 1) {
      pen.fillStyle = `rgba(20,4,10,${0.42 * coming})`;
      pen.fillRect(0, 0, width, height);
      cakeTop(
        pen,
        width * (0.5 + 0.1 * Math.sin(coming * 5)),
        lerp(-height * 0.2, height * 0.42, coming ** 0.8),
        reach * lerp(0.16, 1.02, coming ** 2.2),
        coming * 5.4,
        lerp(0.45, 1, Math.abs(Math.cos(coming * Math.PI * 1.5 + Math.PI / 2)) ** 0.6),
      );
    }
    if (ms < COOK.splat) return;
    const since = ms - COOK.splat;
    const mess = buildSplat(pen, t, width, height);
    const pop = 1 + 0.16 * (1 - part(since, 0, 130)) ** 2;
    /* il glisse doucement vers le bas : on découvre le cuisinier derrière */
    const slip = height * (0.27 * smooth(since, 420, 1650) + 0.004 * Math.sin(idle / 700));
    pen.save();
    pen.translate(width / 2, height * 0.42 + slip);
    pen.scale(pop, pop * (1 + 0.03 * smooth(since, 200, 1500)));
    pen.translate(-width / 2, -height * 0.42);
    /* les coulures passent sous la pâte */
    pen.lineCap = "round";
    for (const [line, color] of [
      [1.5, COLORS.ink],
      [1, BATTER],
    ])
      for (const drip of mess.drips) {
        const long = drip.long * (1 - (1 - part(since, 150 + drip.late, 1900 + drip.late)) ** 2);
        if (long < 1) continue;
        pen.strokeStyle = color;
        pen.lineWidth = drip.w * 2 * line;
        SWB.engine.line(pen, drip.x, drip.y, drip.x, drip.y + long);
      }
    pen.drawImage(mess.canvas, 0, -mess.above, width, height + mess.above);
    pen.restore();
    if (since < 640) {
      /* le moule reste collé un instant, puis tombe */
      const off = Math.max(0, since - 200) / 440;
      tinBottom(pen, width * (0.5 + off * 0.06), height * (0.42 + off * off * 1.05), reach * 0.86, 5.4 + off * 0.5);
    }
    if (since < 110 && save.settings.dflash !== "off" && !reducedMotion) {
      pen.fillStyle = `rgba(255,240,244,${0.6 * (1 - since / 110)})`;
      pen.fillRect(0, 0, width, height);
    }
    const said = part(ms, COOK.text, COOK.text + 220);
    if (said > 0) {
      const words = SWB.catalog.translate("DÉFAITE SERVIE !").split(" ");
      const lines = [words[0], words.slice(1).join(" ")];
      const size = Math.min(width * 0.25, height * 0.15);
      pen.save();
      pen.translate(width / 2, height * 0.65);
      pen.rotate(-0.07 + 0.01 * Math.sin(idle / 420));
      const grow = said < 0.6 ? 0.3 + 1.42 * said : 1.15 - 0.15 * ((said - 0.6) / 0.4);
      pen.scale(grow, grow);
      lines.forEach((text, i) =>
        kitchen.word(pen, text, 0, (i - 0.5) * size * 1.05, size, i ? "#ffd84a" : "#ffffff", width * 0.84, 0.2),
      );
      pen.restore();
    }
  };
  /* le fond du moule, vu de dessous */
  const tinBottom = (pen, x, y, r, angle) => {
    pen.save();
    pen.translate(x, y);
    pen.rotate(angle);
    kitchen.dot(pen, 0, 0, r, "#aeb9c6", r * 0.06);
    kitchen.dot(pen, 0, 0, r * 0.82, COOK_STEEL, r * 0.03);
    pen.strokeStyle = "rgba(255,255,255,.8)";
    pen.lineCap = "round";
    pen.lineWidth = r * 0.07;
    pen.beginPath();
    pen.arc(0, 0, r * 0.62, 3.4, 4.5);
    pen.stroke();
    pen.restore();
  };

  /* ----- les bruits ----- */

  const NOISES = [
    ["snap", COOK.snap, "tin", 0.9],
    ["wall", COOK.wall, "thud", 1],
    ["counter", COOK.counter, "thud", 0.6],
    ["hat", COOK.hat, "pop", 0.8],
    ["crack", COOK.crack, "egg", 1],
    ["yolk", COOK.crack + 210, "plop", 0.9],
    ["flour", COOK.flour + 30, "puff", 1],
    ["tear1", COOK.tears + 60, "plop", 0.6],
    ["tear2", COOK.tears + 150, "plop", 0.5],
    ["sauce", COOK.sauce + 30, "puff", 0.7],
    ["pour1", COOK.pour + 60, "pour", 1],
    ["pour2", COOK.pour + 140, "pour", 1],
    ["pour3", COOK.pour + 220, "pour", 1],
    ["pour4", COOK.pour + 300, "pour", 1],
    ["throw", COOK.throw, "whoosh", 1],
    ["door", COOK.oven, "door", 1],
    ["land", COOK.land, "thud", 0.5],
    ["ring", COOK.ring, "ring", 0.9],
    ["jump", COOK.ring + 30, "boing", 0.8],
    ["down", 8140, "thud", 0.5],
    ["open", COOK.open + 60, "door", 0.6],
    ["steam", COOK.open + 90, "puff", 0.9],
    ["take", COOK.take + 120, "chime", 0.6],
    ["whistle", COOK.toss + 60, "whistle", 1],
    ["splat", COOK.splat, "splat", 1],
    ["slip", COOK.splat + 260, "slide", 0.6],
    ["text", COOK.text, "thud", 0.9],
  ];
  for (let t = COOK.beat + 40, i = 0; t < COOK.flour - 80; t += 95, i++) NOISES.push(["beat" + i, t, "whisk", 1]);
  for (let t = COOK.salt + 60, i = 0; t < COOK.salt + 430; t += 75, i++) NOISES.push(["salt" + i, t, "grains", 1]);
  for (let t = COOK.mix, i = 0; t < COOK.pour - 80; t += 55, i++) NOISES.push(["mix" + i, t, "whisk", 1.15]);
  for (let t = COOK.land + 180, i = 0; t < COOK.ring - 60; t += 110, i++) NOISES.push(["tick" + i, t, "tick", 1]);
  COOK_JUGGLE.forEach(([t, , hand, , cry], i) => {
    NOISES.push(["hot" + i, t, hand === "tete" ? "boing" : "hot", 1], ["tin" + i, t, "tin", 0.7]);
    if (cry) NOISES.push(["cry" + i, t + 30, "yelp", 1]);
  });

  /* ----- la scène ----- */

  SWB.emotes.cookScene = function (pen, t, width, height, ms) {
    const r = Math.min(ms, COOK.end - 1);
    const u = Math.min(width * 0.2, height * 0.118);
    const base = height * 0.8;
    for (const [key, when, sound, loud] of NOISES)
      SWB.emotes.cueCinematic(t, key, r, when, () => {
        if (sound === "whoosh") SFX.whoosh();
        else SWB.engine.toonSound(sound, loud);
      });
    const set = buildSet(pen, t, width, height, u);
    pen.save();
    try {
      pen.beginPath();
      pen.rect(0, 0, width, height);
      pen.clip();
      paintRing(pen, t, width, height, r, u);
      /* la caméra */
      const [cx, fy, anchor, zoom] = follow(CAMERA, r);
      const jolt = [
        [COOK.wall, 0.16],
        [COOK.counter, 0.08],
        [COOK.oven, 0.15],
        [COOK.land, 0.06],
        [COOK.splat, 0.2],
      ].reduce(
        (sum, [when, force]) => (r >= when && r < when + 260 ? sum + force * (1 - (r - when) / 260) ** 2 : sum),
        0,
      );
      const rattle = r >= COOK.mix && r < COOK.pour - 90 ? 0.022 : r >= COOK.ring && r < COOK.ring + 520 ? 0.03 : 0;
      const shake = lively() ? jolt * Math.sin(r * 0.11) + rattle * Math.sin(r * 0.21) : 0;
      pen.translate(width / 2, lerp(base, height * anchor, clamp(part(r, COOK.hat, COOK.hat + 1), 0, 1)));
      pen.scale(zoom, zoom);
      pen.translate(-cx * u + shake * u * 0.4, -fy * u + shake * u);
      paintStage(pen, t, r, u, set, width, height, ms);
    } finally {
      pen.restore();
    }
    if (r > COOK.splat - 340) {
      pen.save();
      pen.beginPath();
      pen.rect(0, 0, width, height);
      pen.clip();
      lens(pen, t, width, height, r, ms);
      pen.restore();
    }
  };

  /* le ring, tant que le mur n'est pas tombé */
  const paintRing = (pen, t, width, height, r, u) => {
    if (r >= COOK.wall + 40) return;
    if (t.bg) pen.drawImage(t.bg, 0, 0, width, height);
    else {
      const night = pen.createLinearGradient(0, 0, 0, height);
      night.addColorStop(0, "#1a1120");
      night.addColorStop(0.7, "#702536");
      night.addColorStop(0.71, "#cfbda5");
      night.addColorStop(1, "#776477");
      pen.fillStyle = night;
      pen.fillRect(0, 0, width, height);
    }
    const from = t.origin;
    const x = from?.fx ?? width * 0.27;
    const y = from?.fy ?? height * 0.66;
    const size = from?.fu ?? u * 0.62;
    /* après une victoire sans K.O., il est encore debout */
    const angle = from?.ang ?? -1.49;
    const down = Math.abs(angle) > 0.5;
    if (down) SWB.emotes.shadowCinematic(pen, x + (angle > 0 ? -size : size), y + size * 0.48, size * 1.6);
    else SWB.emotes.shadowCinematic(pen, x, y + size * 3.6, size);
    SWB.emotes.bodyCinematic(pen, t.foe, t.them, x, y, size, null, 0, angle, down);
  };

  /* tout ce qui est vu par la caméra ; ici 1 unité = `u` points, (0, 0) = aux pieds du boxeur derrière le plan de travail */
  const paintStage = (pen, t, r, u, set, width, height, ms) => {
    const [x, lift, size] = follow(HERO, r);
    const juggling = r >= COOK.ouch && r < COOK.toss;
    const hop = juggling ? hopOf(r) : 0;
    const floor = 0.5 * clamp((size - 1) / 0.24, 0, 1);
    const hero = { x, size, floor: floor - (lift + hop) * size, ground: floor };
    const tin = tinSpot(r, hero);
    const front = r >= COOK.throw + 210;
    const fall = part(r, COOK.wall - 250, COOK.wall);
    const away = height / u;
    const units = (paint) => {
      pen.save();
      pen.scale(u, u);
      paint();
      pen.restore();
    };
    if (fall > 0) {
      const bounce =
        r > COOK.wall ? -0.1 * Math.abs(Math.sin((r - COOK.wall) / 55)) * (1 - part(r, COOK.wall, COOK.wall + 220)) : 0;
      units(() => {
        putSheet(pen, set.floor, away * 0.5 * (1 - fall) ** 2);
        putSheet(pen, set.wall, -away * (1 - fall * fall) + bounce);
        if (fall >= 1) kitchen.clock(pen, 2.5, -5.75, 0.1 + 9 * smooth(r, COOK.land, COOK.ring));
        const heavy = part(r, COOK.wall - 130, COOK.wall + 110);
        if (heavy > 0) {
          const ringing = r >= COOK.ring && r < COOK.ring + 620;
          const thump = 0.12 * (1 - part(r, COOK.oven, COOK.oven + 240)) * Number(r >= COOK.oven) * Math.sin(r * 0.08);
          pen.save();
          pen.translate(0, -away * (1 - heavy * heavy));
          pen.translate(OVEN_X, 0);
          pen.rotate(lively() ? thump * 0.35 + (ringing ? 0.012 * Math.sin(r * 0.19) : 0) : 0);
          pen.translate(-OVEN_X, 0);
          kitchen.oven(pen, {
            x: OVEN_X,
            open:
              r < COOK.oven - 40
                ? 1
                : r < COOK.open
                  ? 1 - part(r, COOK.oven - 40, COOK.oven + 10)
                  : part(r, COOK.open, COOK.open + 110),
            glow: r < COOK.oven ? 0 : smooth(r, COOK.oven, COOK.oven + 250) * (1 - 0.35 * smooth(r, 9400, 10200)),
            rise: smooth(r, COOK.oven + 250, COOK.ring - 200),
            inside: r >= COOK.open && r < COOK.take,
            clang: ringing ? 0.42 * Math.sin(r * 0.13) : 0,
          });
          pen.restore();
        }
      });
    }
    if (!front) paintCook(pen, t, r, u, hero, width, height, tin, ms);
    units(() => {
      const up = part(r, COOK.counter - 170, COOK.counter);
      if (up > 0) {
        pen.save();
        pen.translate(0, 3.4 * (1 - up) ** 2 - 0.16 * Math.sin(part(r, COOK.counter, COOK.counter + 170) * Math.PI));
        kitchen.counter(pen);
        paintWorktop(pen, r, tin, front);
        pen.restore();
      }
    });
    if (front) paintCook(pen, t, r, u, hero, width, height, tin, ms);
    units(() => {
      if (tin && r >= COOK.grab && r < COOK.splat - 320) {
        const hot = r < COOK.take ? 0 : 0.35 + 0.65 * smooth(r, COOK.ouch - 90, COOK.ouch + 60);
        at(pen, tin.x, tin.y, tin.angle, r < COOK.ouch ? 1 : hero.size, () =>
          kitchen.tin(pen, r < COOK.take ? "batter" : "cake", hot, 1),
        );
        if (r > COOK.take) {
          /* la vapeur du gâteau */
          for (let i = 0; showy() && i < 3; i++) {
            const k = (ms / 420 + i / 3) % 1;
            pen.fillStyle = `rgba(255,255,255,${0.6 * (1 - k)})`;
            pen.beginPath();
            pen.arc(tin.x + 0.2 * Math.sin(k * 5 + i * 2), tin.y - 0.55 - k * 0.9, 0.09 + 0.16 * k, 0, Math.PI * 2);
            pen.fill();
          }
        }
      }
      paintAir(pen, r, hero);
    });
  };
  /* il sautille à chaque rattrapage */
  const hopOf = (r) => {
    let i = 0;
    while (i < COOK_JUGGLE.length - 2 && r >= COOK_JUGGLE[i + 1][0]) i++;
    return 0.34 * Math.sin(Math.PI * part(r, COOK_JUGGLE[i][0], COOK_JUGGLE[i + 1][0]));
  };

  const paintCook = (pen, t, r, u, hero, width, height, tin, ms) => {
    /* il vient de sa place sur le ring, et se retourne vers la caméra */
    const from = t.origin;
    const come = smooth(r, 1350, 1680);
    const size = lerp(from ? from.u / u : 1, hero.size, come) * u;
    const x = lerp(from ? from.x - width / 2 : 0, hero.x * u, come);
    const y = lerp(from ? from.y - height * 0.8 : hero.floor * u - 3.58 * size, hero.floor * u - 3.58 * size, come);
    if (r > COOK.wall || !from) {
      pen.fillStyle = "rgba(30,6,14,.34)";
      pen.beginPath();
      pen.ellipse(hero.x * u, (hero.ground + 0.02) * u, size * 0.95, size * 0.13, 0, 0, Math.PI * 2);
      pen.fill();
    }
    const hands = handsOf(r, hero, tin);
    const target = (point) => ({ x: point.x * u, y: point.y * u, m: point.m * come, r: 0.31 });
    t.hero.target452 = { "-1": target(hands[-1]), 1: target(hands[1]) };
    const drop = part(r, COOK.hat - 240, COOK.hat);
    const jump = Math.sin(Math.PI * part(r, COOK.ring + 20, COOK.ring + 420));
    const thrown = Math.sin(Math.PI * part(r, COOK.toss + 20, COOK.toss + 330)) * 0.35;
    const bonk = COOK_JUGGLE.find(([, , hand]) => hand === "tete")[0];
    const pressed =
      (r >= COOK.hat ? 1 - part(r, COOK.hat, COOK.hat + 200) : 0) +
      hold(r, bonk - 20, bonk + 15, bonk + 40, bonk + 150);
    const frame = SWB.emotes.emoteFrame(COOK.id, r);
    if (r > COOK.text + 200) {
      frame.ht += 0.05 * Math.sin(ms / 130);
      frame.hdy += 0.04 * Math.abs(Math.sin(ms / 95));
    }
    frame.chef = {
      toque: drop > 0 ? 5.5 * (1 - drop * drop) + 0.9 * jump + thrown : null,
      squash: pressed * 0.8,
      tilt: 0.05 * Math.sin(r / 210) + 0.3 * jump * Math.sin(r / 60),
      apron: smooth(r, COOK.hat, COOK.hat + 130),
      mess:
        r > COOK.mix + 170
          ? [
              [0.2, 0.28, 0.09],
              [-0.28, 0.4, 0.06],
              [0.06, 0.5, 0.05],
            ]
          : [],
    };
    frame.grip = (ink, side, point) => holdTool(ink, r, side, point, size, hands.whisk);
    const wear = (t.wear ??= {
      ...t.me,
      gfx: null,
      aura: null,
      trail: null,
      head: "t-aucun",
      hair: hairUnderHat(t.me.hair, "casquette"),
    });
    /* endormi : les yeux fermés, sauf pour une tête de l'Urbain, qui garde la sienne */
    if (r > COOK.sleep && r < COOK.ring)
      t.nap ??= { ...wear, face: wear.face.startsWith("f-rue-") ? wear.face : "f-zen" };
    const seen = r > COOK.sleep && r < COOK.ring ? t.nap : wear;
    const turn = part(r, 1350, 1680);
    pen.save();
    pen.translate(x, 0);
    pen.scale(from ? 0.16 + 0.84 * Math.abs(2 * turn - 1) : 1, 1);
    pen.translate(-x, 0);
    const body = { x, y, u: size, ground: y + 3.18 * size };
    t.hero.sq = frame.sq;
    const entry = { id: COOK.id, t0: game.vt - r, loop: true };
    SWB.render.drawFighterRaw(pen, t.hero, body, seen, 16, !(from && turn < 0.5), entry, frame);
    pen.restore();
  };

  /* où vont les deux mains, en unités de scène */
  const handsOf = (r, hero, tin) => {
    const place = ([x, y, m]) => ({ x: hero.x + x * hero.size, y: hero.floor + y * hero.size, m });
    const hands = {};
    if (r >= COOK.ouch && r < COOK.toss) {
      for (const side of [-1, 1]) hands[side] = { ...juggleHand(r, side, hero), m: 1 };
      return hands;
    }
    if (r >= COOK.toss) return { "-1": place(follow(OOPS_LEFT, r)), 1: place(follow(OOPS_RIGHT, r)) };
    if (r >= COOK.pour + 390) {
      hands[-1] = place(follow(LATE_LEFT, r));
      hands[1] = place(follow(LATE_RIGHT, r));
      return hands;
    }
    hands[-1] = place(follow(LEFT, r));
    hands[1] = place(follow(RIGHT, r));
    /* le fouet tourne */
    const slow = hold(r, COOK.beat - 40, COOK.beat + 60, COOK.flour - 160, COOK.flour - 60);
    const fast = hold(r, COOK.mix - 40, COOK.mix + 40, COOK.pour - 150, COOK.pour - 90);
    const angle = slow > 0 ? r / 42 : r / 21;
    const reach = 0.2 * slow + 0.27 * fast;
    hands[1].x += Math.cos(angle) * reach;
    hands[1].y += Math.sin(angle) * reach * 0.45;
    hands.whisk = { x: Math.cos(angle) * reach, on: Math.max(slow, fast) };
    const shake = hold(r, COOK.salt + 40, COOK.salt + 80, COOK.salt + 400, COOK.salt + 440);
    hands[1].y += 0.06 * shake * Math.sin(r / 17);
    /* il soulève le bol à deux mains */
    const lift = smooth(r, COOK.pour - 150, COOK.pour - 40);
    if (lift > 0) {
      const [x, y, tilt] = follow(BOWL, r);
      for (const side of [-1, 1]) {
        const [gx, gy] = side > 0 ? [0.72, -0.62] : [-0.5, -0.12];
        const grip = {
          x: x + Math.cos(tilt) * gx - Math.sin(tilt) * gy,
          y: y + Math.sin(tilt) * gx + Math.cos(tilt) * gy,
        };
        hands[side] = { ...SWB.render.mixPose(hands[side], grip, lift), m: 1 };
      }
    }
    return hands;
  };

  /* ce que tient chaque main : glissé sous le gant */
  const holdTool = (pen, r, side, point, u, whisk) => {
    const tool = (dx, dy, angle, draw) => at(pen, point.x + dx * u, point.y + dy * u, angle, u, draw);
    if (side > 0) {
      if (whisk && ((r > COOK.beat - 40 && r < COOK.flour + 20) || (r > COOK.mix - 70 && r < COOK.pour - 90)))
        tool(0, 0, 0.24 + whisk.x * 1.1, () => kitchen.whisk(pen));
      if (r > COOK.tears - 130 && r < COOK.tears + 330)
        tool(-0.1, 0.1, 2.4 - 1.65 * smooth(r, COOK.tears - 110, COOK.tears + 20), () => {
          kitchen.bottle(pen, "#7fd0f2", "#2d6fae");
          kitchen.word(pen, "LARMES", 0, -0.75, 0.2, "#1f5e9c", 0.5);
        });
      if (r > COOK.salt - 120 && r < COOK.salt + 480)
        tool(-0.02, 0.08, 0.2, () => {
          kitchen.salt(pen);
          kitchen.word(pen, "SEL", 0, -0.62, 0.27, "#1c2438", 0.44);
        });
      return;
    }
    if (r > COOK.flour - 110 && r < COOK.flour + 310)
      tool(0.1, 0.1, -2.4 + 1.65 * smooth(r, COOK.flour - 110, COOK.flour + 20), () => {
        kitchen.flour(pen);
        kitchen.word(pen, "FARINE", 0, -0.6, 0.27, "#8a5a1f", 0.6);
      });
    if (r > COOK.sauce - 110 && r < COOK.sauce + 310)
      tool(0.1, 0.1, -2.4 + 1.65 * smooth(r, COOK.sauce - 110, COOK.sauce + 20), () => {
        kitchen.bottle(pen, "#e23247", "#ffd23f", 0.32);
        kitchen.word(pen, "SAUCE K.O.", 0, -0.75, 0.2, "#c01f35", 0.56);
      });
  };

  /* ce qui est posé sur le plan de travail, et ce qui tombe dans le bol */
  const paintWorktop = (pen, r, tin, front) => {
    /* la boîte à œufs, à gauche */
    for (let i = 0; i < 3; i++) at(pen, -1.75 + i * 0.27, COUNTER_TOP - 0.2, 0, 0.62, () => kitchen.egg(pen));
    kitchen.box(pen, -1.94, COUNTER_TOP - 0.18, 0.94, 0.18, 0.04, "#b9a58a", 0.05);
    if (tin && r < COOK.grab) {
      const full = smooth(r, COOK.pour + 90, COOK.pour + 330);
      at(pen, tin.x, tin.y, 0, 1, () => kitchen.tin(pen, full > 0.1 ? "batter" : "empty"));
    }
    if (front || r > COOK.pour + 560) return;
    const [x, y, tilt] = follow(BOWL, r);
    const mixed = smooth(r, COOK.beat + 60, COOK.beat + 300);
    const red = smooth(r, COOK.sauce + 60, COOK.sauce + 200) * 0.55 + smooth(r, COOK.mix, COOK.mix + 200) * 0.45;
    const color =
      r < COOK.crack + 200 ? null : SWB.render.mixHex(SWB.render.mixHex("#ffb81f", "#ffe08a", mixed), BATTER, red);
    const wobble = lively()
      ? 0.05 * hold(r, COOK.mix, COOK.mix + 60, COOK.pour - 160, COOK.pour - 90) * Math.sin(r / 16)
      : 0;
    const stirred = r / 90;
    at(pen, x + wobble, y, tilt, 1, () => {
      kitchen.bowlBack(pen, color, 1);
      if (color && r < COOK.pour) {
        pen.strokeStyle = "rgba(255,255,255,.5)";
        pen.lineWidth = 0.045;
        pen.beginPath();
        pen.ellipse(0.06, -0.76, 0.4, 0.075, 0, stirred, stirred + 4);
        pen.stroke();
      }
    });
    paintPouring(pen, r, x);
    at(pen, x + wobble, y, tilt, 1, () => kitchen.bowlFront(pen));
    /* les éclaboussures du grand coup de fouet */
    const wild = hold(r, COOK.mix + 30, COOK.mix + 90, COOK.pour - 170, COOK.pour - 90);
    if (wild > 0 && showy())
      for (let i = 0; i < 9; i++) {
        const k = (r / 260 + i / 9) % 1;
        const way = Math.cos(i * 2.4) * 1.5;
        kitchen.dot(
          pen,
          way * k,
          COUNTER_TOP - 0.8 - 2.6 * k + 2.9 * k * k,
          (0.05 + (i % 3) * 0.025) * wild,
          SWB.render.mixHex("#ffe08a", BATTER, red),
          0.025,
        );
      }
  };

  const paintPouring = (pen, r, bowlX) => {
    const rim = COUNTER_TOP - 0.72;
    /* les œufs */
    for (const side of [-1, 1]) {
      const [hx, hy] = follow(side > 0 ? RIGHT : LEFT, Math.min(r, COOK.crack + 300));
      const inner = hx - side * 0.24;
      if (r > COOK.crack - 230 && r < COOK.crack + 60)
        at(pen, inner, hy + 0.14, side * -0.5, 1, () => kitchen.egg(pen));
      if (r >= COOK.crack + 60 && r < COOK.crack + 900) {
        const open = smooth(r, COOK.crack + 60, COOK.crack + 150);
        const gone = Math.max(0, r - COOK.crack - 300) / 600;
        for (const half of [-1, 1]) {
          const px = inner + (gone ? side * gone * (2 + half) : 0);
          const py = hy + 0.05 + (gone ? -2.6 * gone + 5.4 * gone * gone : 0);
          at(pen, px + half * 0.2 * open, py, half * (1.15 * open + gone * 6), 1.15, () => kitchen.shell(pen, half));
        }
        const drop = part(r, COOK.crack + 100, COOK.crack + 230);
        if (drop > 0 && drop < 1) {
          const dx = lerp(inner, side * 0.3, drop);
          const dy = lerp(hy + 0.1, rim, drop * drop);
          kitchen.oval(pen, dx, dy, 0.16, 0.2 + 0.08 * drop, "rgba(255,255,255,.9)", 0.03);
          kitchen.dot(pen, dx, dy + 0.04, 0.11, "#ffb21a", 0.035);
        }
      }
    }
    /* un filet qui tombe : farine, sauce, pâte */
    const stream = (x0, y0, x1, y1, wide, color, amount) => {
      if (amount <= 0) return;
      pen.lineCap = "round";
      for (const [line, ink] of [
        [wide + 0.09, COLORS.ink],
        [wide, color],
      ]) {
        pen.strokeStyle = ink;
        pen.lineWidth = line * amount;
        pen.beginPath();
        pen.moveTo(x0, y0);
        pen.quadraticCurveTo(x1, lerp(y0, y1, 0.3), x1, y1);
        pen.stroke();
      }
    };
    stream(
      -0.42,
      -2.94,
      -0.34,
      rim,
      0.26,
      "#fff8ec",
      hold(r, COOK.flour + 10, COOK.flour + 50, COOK.flour + 150, COOK.flour + 200),
    );
    stream(
      -0.42,
      -2.92,
      -0.34,
      rim,
      0.1,
      "#d4152e",
      hold(r, COOK.sauce + 10, COOK.sauce + 40, COOK.sauce + 170, COOK.sauce + 210),
    );
    for (let i = 0; i < 4; i++) {
      const k = part(r, COOK.tears + 20 + i * 52, COOK.tears + 130 + i * 52);
      if (k <= 0 || k >= 1) continue;
      kitchen.shape(
        pen,
        "#5cc3f5",
        (ink) => {
          const [dx, dy] = [lerp(0.44, 0.34, k), lerp(-2.9, rim, k * k)];
          ink.moveTo(dx, dy - 0.17);
          ink.quadraticCurveTo(dx + 0.12, dy, dx, dy + 0.06);
          ink.quadraticCurveTo(dx - 0.12, dy, dx, dy - 0.17);
        },
        0.035,
      );
    }
    if (r > COOK.salt + 60 && r < COOK.salt + 640) {
      /* le sel rebondit sur l'avant-bras, comme chez les grands chefs */
      for (let i = 0; i < 34; i++) {
        const k = (r - COOK.salt - 70 - i * 10) / 230;
        if (k <= 0 || k >= 1) continue;
        const bend = k < 0.45 ? k / 0.45 : (k - 0.45) / 0.55;
        const sx = k < 0.45 ? lerp(0.86, 1.02, bend) : lerp(1.02, 0.2 + (i % 5) * 0.09, bend);
        const sy =
          k < 0.45 ? lerp(-3.8, -3.05, bend * bend) : lerp(-3.05, rim, bend ** 1.6) - 0.35 * Math.sin(bend * Math.PI);
        const wide = 0.08 + (i % 3) * 0.02;
        kitchen.box(pen, sx - wide / 2 + (i % 4) * 0.03, sy - wide / 2, wide, wide, 0.015, "#ffffff", 0.024);
      }
    }
    const flow = hold(r, COOK.pour + 50, COOK.pour + 110, COOK.pour + 270, COOK.pour + 340);
    stream(bowlX + 1.02, -2.72, TIN_SPOT[0], TIN_SPOT[1] - 0.12, 0.3, BATTER, flow);
  };

  /* poussière, vapeur, cris */
  const paintAir = (pen, r, hero) => {
    const dust = "#fff3df";
    for (const x of [-1.8, -0.6, 0.7, 1.9]) puff(pen, r, COOK.wall, x, 0, 0.85, dust, 520);
    puff(pen, r, COOK.wall + 110, OVEN_X, 0, 1, dust);
    puff(pen, r, COOK.hat, 0, -2.6, 0.95, "#ffffff", 360);
    puff(pen, r, COOK.flour + 50, -0.2, -2.6, 0.95, "#ffffff", 400);
    puff(pen, r, COOK.oven, OVEN_X, -0.4, 0.95, dust);
    puff(pen, r, COOK.land, hero.x, 0, 0.75, dust, 420);
    puff(pen, r, COOK.open + 50, OVEN_X - 0.2, -1.7, 1, "#fff1e6", 520);
    puff(pen, r, COOK.open + 130, OVEN_X + 0.2, -2.7, 0.9, "#fff1e6", 560);
    shout(pen, r, COOK.snap - 20, 260, "CLAC !", 1.35, -4.85, 0.5, "#ffd84a", 0.12);
    shout(pen, r, COOK.oven, 420, "BAM !", OVEN_X - 0.1, -4.2, 0.85, "#ffd84a", -0.1);
    /* il s'endort */
    const nap = hold(r, COOK.sleep, COOK.sleep + 160, COOK.ring - 20, COOK.ring);
    if (nap > 0) {
      const breath = 0.5 + 0.5 * Math.sin((r - COOK.sleep) / 105);
      kitchen.dot(pen, hero.x + 0.32, -3.12, (0.1 + 0.16 * breath) * nap, "rgba(150,220,255,.75)", 0.03);
      for (let i = 0; i < 3; i++) {
        const k = ((r - COOK.sleep) / 620 + i / 3) % 1;
        pen.save();
        pen.globalAlpha *= nap * (1 - k);
        kitchen.word(pen, "Z", hero.x + 0.55 + k * 0.7, -4.1 - k * 1.1, 0.3 + 0.3 * k, "#ffffff", 9, 0.16);
        pen.restore();
      }
    }
    if (r >= COOK.ring && r < COOK.ring + 660) {
      const buzz = lively() ? 0.04 * Math.sin(r * 0.23) : 0;
      shout(pen, r, COOK.ring, 660, "DRIIING !", OVEN_X - 0.25 + buzz, -4.75, 0.8, "#ffd84a", -0.08 + buzz);
      pen.strokeStyle = "#ffd84a";
      pen.lineCap = "round";
      pen.lineWidth = 0.08;
      for (let i = 0; i < 5; i++) {
        const angle = -Math.PI * (0.12 + i * 0.19);
        const far = 0.55 + 0.1 * Math.sin(r * 0.05 + i);
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        SWB.engine.line(
          pen,
          OVEN_X + 0.62 + c * far,
          -3.25 + s * far,
          OVEN_X + 0.62 + c * (far + 0.22),
          -3.25 + s * (far + 0.22),
        );
      }
    }
    COOK_JUGGLE.forEach((shot, i) => {
      const [when, , hand, , cry] = shot;
      if (r < when || r > when + 640) return;
      const spot = catchSpot(shot, i);
      if (hand !== "tete") puff(pen, r, when, spot.x, spot.y + 0.1, 0.5, "#ffffff", 380);
      /* le gant rougit */
      const burn = 1 - part(r, when, when + 260);
      if (burn > 0 && hand) {
        pen.strokeStyle = "#ff5a2c";
        pen.lineCap = "round";
        pen.lineWidth = 0.1 * burn;
        for (let ray = 0; ray < 6; ray++) {
          const angle = Math.PI * (0.02 + ray * 0.192);
          const far = 0.46 + 0.4 * (1 - burn);
          const [c, d] = [Math.cos(angle), Math.sin(angle)];
          SWB.engine.line(
            pen,
            spot.x + c * far,
            spot.y + 0.3 + d * far,
            spot.x + c * (far + 0.2),
            spot.y + 0.3 + d * (far + 0.2),
          );
        }
      }
      if (cry) {
        const side = hand === -1 || (hand === 0 && i) ? -1 : 1;
        const long = cry.length > 9;
        shout(
          pen,
          r,
          when,
          430,
          cry,
          hero.x + side * (long ? 0.15 : SWB.catalog.translate(cry).length > 6 ? 0.6 : 0.95),
          hero.floor - (5.55 + 0.25 * (i % 2)) * hero.size,
          long ? 0.62 : 0.78,
          i % 4 ? "#ffd84a" : "#ffffff",
          side * 0.1,
        );
      }
    });
  };
}
