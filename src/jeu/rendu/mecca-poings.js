/* Mecca-2099 : les poings-fusées et le bouclier. Rien ici ne change le combat : mêmes temps, même portée, mêmes dégâts
   que n'importe quel gant. Le poing part, touche, ricoche, puis rentre se verrouiller sur l'avant-bras. */

/* RÉGLAGE : le retour du poing après le choc, et l'ouverture du bouclier (ms) */
const MEC_BACK = 440;
const MEC_STICK = 45;
const MEC_DOCK = 170;
const MEC_SHIELD = 150;

MEC_FORGES.push(() => {
  /* le poing de profil : les phalanges vers la droite, le pouce en bas */
  mecPaint("fist", [-2.05, -1.35, 1.5, 1.35], 118, (pen) => {
    pen.lineJoin = pen.lineCap = "round";
    /* la manchette et sa tuyère */
    mecPiece(
      pen,
      [
        [-0.62, -0.62],
        [-1.5, -0.56],
        [-1.62, -0.36],
        [-1.62, 0.36],
        [-1.5, 0.56],
        [-0.62, 0.62],
      ],
      0.05,
    );
    pen.beginPath();
    pen.ellipse(-1.62, 0, 0.1, 0.34, 0, 0, Math.PI * 2);
    pen.fillStyle = mecInk.port;
    pen.fill();
    mecRim(pen, 0.03);
    for (const x of [-1.32, -1.06])
      mecLine(
        pen,
        [
          [x, -0.52],
          [x - 0.05, 0],
          [x, 0.52],
        ],
        0.045,
      );
    /* le dos de la main */
    mecPiece(
      pen,
      [
        [-0.82, -0.62],
        [-0.55, -0.86],
        [0.3, -0.94],
        [0.62, -0.78],
        [0.62, 0.62],
        [0.2, 0.8],
        [-0.55, 0.78],
        [-0.82, 0.58],
      ],
      0.05,
    );
    mecPanel(
      pen,
      [
        [-0.62, -0.5],
        [-0.42, -0.68],
        [0.14, -0.72],
        [0.3, -0.5],
        [0.3, 0.34],
        [-0.5, 0.44],
        [-0.62, 0.3],
      ],
      mecInk.plate,
      0.04,
    );
    /* quatre doigts d'acier, repliés */
    for (let i = 0; i < 4; i++) {
      const y = -0.72 + i * 0.38;
      const out = [1.06, 1.16, 1.14, 1.0][i];
      mecPiece(
        pen,
        [
          [0.34, y - 0.15],
          [out - 0.14, y - 0.17],
          [out, y - 0.08],
          [out, y + 0.1],
          [out - 0.14, y + 0.17],
          [0.34, y + 0.15],
        ],
        0.03,
      );
      mecPanel(
        pen,
        [
          [0.44, y - 0.09],
          [0.7, y - 0.1],
          [0.7, y + 0.1],
          [0.44, y + 0.09],
        ],
        mecInk.fold,
        0.025,
      );
      mecDot(pen, 0.84, y, 0.055, mecInk.dot);
      mecDot(pen, 0.84, y, 0.028, mecInk.white);
    }
    /* le pouce */
    mecPiece(
      pen,
      [
        [-0.3, 0.52],
        [0.24, 0.6],
        [0.7, 0.7],
        [0.76, 0.86],
        [0.6, 0.99],
        [0.02, 0.96],
        [-0.36, 0.82],
      ],
      0.035,
    );
    mecPanel(
      pen,
      [
        [-0.16, 0.64],
        [0.2, 0.7],
        [0.18, 0.86],
        [-0.18, 0.8],
      ],
      mecInk.fold,
      0.025,
    );
    pen.save();
    pen.translate(-0.17, -0.12);
    pen.scale(0.2, 0.2);
    mecPut(pen, "disc");
    pen.restore();
  });
  /* le poing de face, tel que l'adversaire le voit arriver */
  mecPaint("fistFront", [-1.35, -1.35, 1.35, 1.35], 150, (pen) => {
    pen.lineJoin = pen.lineCap = "round";
    mecPiece(
      pen,
      [
        [-0.68, -0.94],
        [0.68, -0.94],
        [1, -0.6],
        [1, 0.44],
        [0.68, 0.9],
        [-0.68, 0.9],
        [-1, 0.44],
        [-1, -0.6],
      ],
      0.055,
    );
    for (let i = 0; i < 4; i++) {
      const x = -0.72 + i * 0.48;
      const top = [-0.72, -0.84, -0.82, -0.7][i];
      mecPiece(
        pen,
        [
          [x - 0.17, top],
          [x + 0.17, top],
          [x + 0.2, top + 0.14],
          [x + 0.2, -0.04],
          [x - 0.2, -0.04],
          [x - 0.2, top + 0.14],
        ],
        0.03,
      );
      mecPanel(
        pen,
        [
          [x - 0.12, top + 0.14],
          [x + 0.12, top + 0.14],
          [x + 0.12, -0.14],
          [x - 0.12, -0.14],
        ],
        mecInk.fold,
        0.025,
      );
      mecDot(pen, x, top + 0.33, 0.06, mecInk.dot);
      mecDot(pen, x, top + 0.33, 0.03, mecInk.white);
      mecPiece(
        pen,
        [
          [x - 0.19, 0.03],
          [x + 0.19, 0.03],
          [x + 0.17, 0.4],
          [x - 0.17, 0.4],
        ],
        0.022,
      );
    }
    mecPiece(
      pen,
      [
        [-0.84, 0.34],
        [-0.5, 0.28],
        [0.36, 0.44],
        [0.46, 0.6],
        [0.3, 0.76],
        [-0.6, 0.72],
        [-0.86, 0.56],
      ],
      0.032,
    );
    mecPanel(
      pen,
      [
        [-0.62, 0.4],
        [-0.12, 0.46],
        [-0.12, 0.64],
        [-0.62, 0.6],
      ],
      mecInk.fold,
      0.025,
    );
  });
  /* la flamme du réacteur, vers la gauche : longue de 1, demi-hauteur 1 */
  mecPaint("flame", [-1.05, -1, 0.12, 1], 150, (pen) => {
    pen.globalCompositeOperation = "lighter";
    for (const [i, [long, wide]] of [
      [1, 0.95],
      [0.82, 0.66],
      [0.6, 0.42],
      [0.42, 0.24],
    ].entries()) {
      const color = mecInk.flame[i];
      const fire = pen.createLinearGradient(-long, 0, 0.05, 0);
      fire.addColorStop(0, `rgba(${color},0)`);
      fire.addColorStop(0.55, `rgba(${color},.5)`);
      fire.addColorStop(1, `rgba(${color},.95)`);
      pen.fillStyle = fire;
      pen.beginPath();
      pen.moveTo(0.05, -wide * 0.55);
      pen.bezierCurveTo(-long * 0.25, -wide, -long * 0.6, -wide * 0.35, -long, 0);
      pen.bezierCurveTo(-long * 0.6, wide * 0.35, -long * 0.25, wide, 0.05, wide * 0.55);
      pen.closePath();
      pen.fill();
    }
  });
  /* le choc : un anneau brisé, des éclats, des étoiles */
  mecPaint("shock", [-1.2, -1.2, 1.2, 1.2], 130, (pen) => {
    pen.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      pen.beginPath();
      pen.arc(0, 0, 0.72, i * 1.047 + 0.1, i * 1.047 + 0.85);
      mecRim(pen, 0.035);
    }
    for (let i = 0; i < 12; i++) {
      const angle = i * 0.5236 + 0.2 * mecRandom(i);
      const long = 0.86 + 0.26 * mecRandom(i + 5);
      mecTrace(pen, [
        [Math.cos(angle - 0.06) * 0.44, Math.sin(angle - 0.06) * 0.44],
        [Math.cos(angle) * long, Math.sin(angle) * long],
        [Math.cos(angle + 0.06) * 0.44, Math.sin(angle + 0.06) * 0.44],
      ]);
      pen.fillStyle = mecInk.shard[i % 3 ? 0 : 1];
      pen.fill();
    }
    for (let i = 0; i < 7; i++) {
      const angle = i * 0.9 + 0.4;
      mecStar(pen, Math.cos(angle) * 0.98, Math.sin(angle) * 0.98, 0.1, i % 2 ? 5 : 4, i, "#ffffff");
    }
  });
  /* le sol fendu sous le poing, et la poussière qui saute */
  mecPaint("crater", [-1.5, -1.5, 1.5, 1.5], 110, (pen) => {
    const pit = pen.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    const [deep, mid, rim] = mecInk.pit;
    pit.addColorStop(0, `rgba(${deep},.92)`);
    pit.addColorStop(0.5, `rgba(${mid},.6)`);
    pit.addColorStop(1, `rgba(${rim},0)`);
    pen.fillStyle = pit;
    pen.fillRect(-1.2, -1.2, 2.4, 2.4);
    pen.lineCap = pen.lineJoin = "round";
    for (let i = 0; i < 11; i++) {
      const angle = i * 0.571 + 0.25 * mecRandom(i + 2);
      const long = 0.8 + 0.6 * mecRandom(i + 9);
      const points = [[0.12 * Math.cos(angle), 0.12 * Math.sin(angle)]];
      for (let k = 1; k <= 3; k++) {
        const turn = angle + 0.3 * (mecRandom(i * 5 + k) - 0.5);
        points.push([Math.cos(turn) * long * (k / 3), Math.sin(turn) * long * (k / 3)]);
      }
      mecLine(pen, points, 0.03);
    }
  });
  mecPaint("dust", [-1.6, -1.3, 1.6, 0.35], 80, (pen) => {
    for (let i = 0; i < 16; i++) {
      const angle = Math.PI + (i / 15) * Math.PI;
      const far = 0.55 + 0.75 * mecRandom(i + 3);
      const r = 0.12 + 0.17 * mecRandom(i + 31);
      pen.globalAlpha = 0.5;
      mecDot(pen, Math.cos(angle) * far, Math.sin(angle) * far * 0.75, r, mecInk.dust[i % 3 ? 0 : 1]);
    }
    pen.globalAlpha = 1;
    for (let i = 0; i < 9; i++) {
      const angle = Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5);
      const far = 0.8 + 0.45 * mecRandom(i + 60);
      const [x, y] = [Math.cos(angle) * far, Math.sin(angle) * far];
      mecTrace(pen, [
        [x - 0.06, y + 0.03],
        [x, y - 0.07],
        [x + 0.07, y + 0.02],
        [x, y + 0.06],
      ]);
      pen.fillStyle = mecInk.stone;
      pen.strokeStyle = mecInk.spark;
      pen.lineWidth = 0.02;
      pen.fill();
      pen.stroke();
    }
  });
  /* un pétale du bouclier : six pareils, dépliés autour du gant, font l'hexagone */
  mecPaint("petal", [0.2, -0.66, 1.12, 0.66], 190, (pen) => {
    const polar = (r, angle) => [Math.cos(angle) * r, Math.sin(angle) * r];
    const half = Math.PI / 6 - 0.02;
    mecPiece(pen, [polar(0.36, -half), polar(1, -half), polar(1, half), polar(0.36, half)], 0.02);
    mecPanel(
      pen,
      [polar(0.45, -half * 0.8), polar(0.9, -half * 0.88), polar(0.9, half * 0.88), polar(0.45, half * 0.8)],
      mecInk.plate,
      0.014,
    );
    mecPanel(
      pen,
      [polar(0.58, -half * 0.55), polar(0.8, -half * 0.7), polar(0.8, half * 0.7), polar(0.58, half * 0.55)],
      mecInk.fold,
      0.012,
    );
    mecLine(pen, [polar(0.52, 0), polar(0.6, 0)], 0.016);
    for (const side of [-1, 1]) mecLine(pen, [polar(0.86, side * half * 0.6), polar(0.92, side * half * 0.8)], 0.016);
  });
});

/* ----- le gant à sa place ----- */

SWB.render.mecGlove = function (pen, x, y, r, angle, side, facing) {
  pen.save();
  pen.translate(x, y);
  pen.save();
  if (!facing) pen.rotate(angle);
  r *= 0.93;
  pen.scale(r, facing ? r : -r * (side || 1));
  mecPut(pen, facing ? "fistFront" : "fist");
  /* le ciel passe aussi dans les gants : sur le dos de la main et la manchette */
  mecTrace(pen, facing ? FIST_FACE : FIST_BACK);
  pen.restore();
  if (r > 4) {
    const fill = (ink) => {
      pen.fillStyle = ink;
      pen.fill();
    };
    /* la petite éclipse du dos de la main */
    const [dx, dy] = facing ? [0, 0] : [-0.17 * r, 0.12 * r * (side || 1)];
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    mecCosmos(pen, 0, 3 * r, 3 * r, fill, { x: dx * cos - dy * sin, y: dx * sin + dy * cos, u: 1.33 * r });
  }
  pen.restore();
};
const FIST_BACK = [
  [-1.5, -0.56],
  [-0.8, -0.6],
  [-0.55, -0.86],
  [0.3, -0.94],
  [0.4, -0.7],
  [0.4, 0.6],
  [0.2, 0.8],
  [-0.55, 0.78],
  [-0.8, 0.58],
  [-1.5, 0.56],
];
const FIST_FACE = [
  [-0.68, -0.9],
  [0.68, -0.9],
  [0.96, -0.58],
  [0.96, 0.44],
  [0.66, 0.86],
  [-0.66, 0.86],
  [-0.96, 0.44],
  [-0.96, -0.58],
];

/* une manchette d'acier au poignet */
const mecCuff = function (pen, wrist, angle, size) {
  pen.save();
  pen.translate(wrist.x, wrist.y);
  pen.rotate(angle);
  pen.scale(size, size);
  mecPiece(
    pen,
    [
      [-0.42, -0.42],
      [0.1, -0.36],
      [0.1, 0.36],
      [-0.42, 0.42],
    ],
    0.05,
  );
  mecLine(
    pen,
    [
      [-0.16, -0.3],
      [-0.16, 0.3],
    ],
    0.05,
  );
  pen.restore();
};

/* main ouverte, pour les emotes : le poing se déplie, le robot n'a rien à enlever */
const mecHandLooks = new WeakMap();
SWB.render.mecHand = function (pen, rig, look, side, pose, wrist, size, angle, thumb) {
  const { open } = mecStateOf(rig);
  if (pose === "glove") {
    open[side] = 0;
    return false;
  }
  let hand = mecHandLooks.get(look);
  if (!hand) mecHandLooks.set(look, (hand = { ...look, gtype: "bare", gfx: null, ...mecInk.hand }));
  open[side] ||= game.vt;
  const grown = reducedMotion ? 1 : 0.62 + 0.38 * SWB.render.smoothPose((game.vt - open[side]) / 160);
  SWB.render.drawHandShape(pen, wrist, angle, size * grown, hand, thumb, pose, null);
  mecCuff(pen, wrist, angle, size);
  return true;
};

/* ----- où en sont les poings et le bouclier d'un boxeur ----- */

const mecStates = new WeakMap();
const freshState = () => ({
  at: game.vt,
  k: 0,
  /* un poing qui a quitté sa garde, par côté */
  hands: {},
  docked: {},
  /* l'adversaire : où sont ses poignets */
  socket: {},
  /* depuis quand une main est ouverte */
  open: {},
  shield: 0,
  block: -1e9,
});
const mecStateOf = (rig) => {
  const key = rig.phys || rig;
  let state = mecStates.get(key);
  if (!state) mecStates.set(key, (state = freshState()));
  return state;
};

/* le poing est-il en vol ? */
SWB.render.mecAway = (rig, side) => !!mecStateOf(rig).hands[side]?.gone;

/* ce que dit la jauge du coup : l'élan (0 à 1), puis le vol (0 à 1) */
const mecClock = (k, wind) => ({
  pre: wind ? clamp(k / wind, 0, 1) : 1,
  go: wind ? clamp((k - wind) / (1 - wind), 0, 1) : clamp(k, 0, 1),
});

/* l'uppercut plonge d'abord vers le sol : pendant l'élan quand il y en a un, sinon au début du coup */
const mecDive = ({ pre, go }, wind) =>
  wind
    ? { down: clamp((pre - 0.4) / 0.6, 0, 1), up: go }
    : { down: clamp(go / 0.4, 0, 1), up: clamp((go - 0.4) / 0.6, 0, 1) };

const mecSound = (name, gain) => SWB.engine.mecSound(name, gain);

/* lève-t-il sa garde ? En duel, la vraie ; au vestiaire, la pose choisie */
SWB.render.mecGuarding = function (rig, emote) {
  const mine = rig === game.player || Object.getPrototypeOf(rig) === game.player;
  const fight = mine && game.game === "vs" && game.mode !== "menu" ? game.vs : null;
  return {
    guarding: !emote && (fight ? !!fight.guard : !!rig.mecGuard),
    level: fight ? guardLevel(fight, "p") : 1,
    quiet: game.mode === "menu",
  };
};

/* fait avancer l'état d'une image ; à appeler une fois par image et par boxeur. `striking` : le côté d'un coup adverse */
SWB.render.mecStep = function (rig, { guarding = false, level = 1, quiet = false, striking = 0 } = {}) {
  const state = mecStateOf(rig);
  const now = game.vt;
  const elapsed = now - state.at;
  if (!elapsed) return state;
  state.at = now;
  if (elapsed < 0 || elapsed > 900) Object.assign(state, { hands: {}, docked: {} });
  const k = rig.punchK || 0;
  const wind = rig.punchWind || 0;
  /* hors duel, la jauge monte puis redescend : passé son sommet, le poing revient */
  if (k !== state.k) state.falling = k < state.k;
  state.k = k;
  const scythe = game.scythe && rig === game.player;
  const live = k > 0 && rig.punchTarget && !rig.fake31 && !rig.punchReturn && !state.falling && !scythe;
  for (const side of [-1, 1]) {
    let hand = state.hands[side];
    if (hand && side === rig.punchSide) hand.miss ||= rig.punchMiss;
    if (live && side === rig.punchSide) {
      if (!hand || hand.back != null) {
        /* il repart avant d'être rentré : il finit son retour pendant l'élan */
        hand = state.hands[side] = {
          side,
          type: rig.punchType || "jab",
          rush: hand?.spot ? { ...hand.spot, at: now } : null,
        };
      }
      hand.type = rig.punchType || "jab";
      hand.clock = mecClock(k, wind);
      hand.dive = mecDive(hand.clock, wind);
      hand.target = { ...rig.punchTarget };
      hand.size = rig.punchR || 0;
      const gone = hand.type === "upper" ? hand.dive.down > 0 : hand.clock.go > 0;
      if (gone && !hand.gone && !quiet) mecSound("launch", 1);
      hand.gone ||= gone;
      if (hand.type === "upper" && hand.dive.down >= 1 && !hand.slam) {
        hand.slam = now;
        if (!quiet) mecSound("slam", 1);
      }
    } else if (hand && hand.back == null && side !== striking) {
      if (hand.gone) hand.back = now;
      else hand = state.hands[side] = null;
    }
    if (hand?.back != null && now - hand.back > MEC_BACK) {
      state.hands[side] = null;
      state.docked[side] = now;
      if (!quiet) mecSound("dock", 1);
    }
  }
  if (guarding && !state.guarding && !quiet) mecSound("shield", 1);
  if (guarding && state.guarding && level < state.level - 0.03) state.block = now;
  state.guarding = guarding;
  state.level = level;
  state.shield = clamp(state.shield + ((guarding ? 1 : -1) * elapsed) / MEC_SHIELD, 0, 1);
  return state;
};

/* ----- les trajectoires ----- */

const quadAt = (a, b, c, p) => ({
  x: (1 - p) * (1 - p) * a.x + 2 * (1 - p) * p * b.x + p * p * c.x,
  y: (1 - p) * (1 - p) * a.y + 2 * (1 - p) * p * b.y + p * p * c.y,
});
const cubicAt = (a, b, c, d, p) => {
  const q = 1 - p;
  const [i, j, k, l] = [q * q * q, 3 * q * q * p, 3 * q * p * p, p * p * p];
  return { x: i * a.x + j * b.x + k * c.x + l * d.x, y: i * a.y + j * b.y + k * c.y + l * d.y };
};

/* l'aller, de 0 à 1 */
const mecOut = (hand, socket, u, p) => {
  const { side, target, type } = hand;
  if (type === "hookL" || type === "hookR")
    return cubicAt(
      socket,
      { x: socket.x + side * 1.7 * u, y: lerp(socket.y, target.y, 0.12) },
      { x: target.x + side * 1.9 * u, y: lerp(socket.y, target.y, 0.8) },
      target,
      p,
    );
  return quadAt(
    socket,
    { x: lerp(socket.x, target.x, 0.5) + side * 0.2 * u, y: lerp(socket.y, target.y, 0.5) },
    target,
    p,
  );
};

/* l'uppercut : il bondit, percute le sol, puis remonte à la verticale */
const mecSlam = (hand, socket, u) => {
  const { side, target, dive, floor } = hand;
  const ground = floor;
  if (dive.up <= 0) {
    const top = { x: lerp(socket.x, ground.x, 0.5) + side * 0.6 * u, y: Math.min(socket.y, ground.y) - 0.9 * u };
    return (p) => quadAt(socket, top, ground, clamp(p, 0, 1));
  }
  return (p) =>
    quadAt(ground, { x: ground.x + side * 0.1 * u, y: lerp(ground.y, target.y, 0.6) }, target, clamp(p, 0, 1));
};

/* le retour : il ricoche sur la cible, part en vrille, puis revient se poser dans son logement. Esquivé, il file tout
   droit et fait demi-tour */
const mecHome = (hand, socket, u, p) => {
  const { side, target, type, hitAngle = 0 } = hand;
  const bounce = hand.miss
    ? { x: target.x + Math.cos(hitAngle) * 2.6 * u, y: target.y + Math.sin(hitAngle) * 2.6 * u }
    : type === "upper"
      ? { x: target.x + side * 1.1 * u, y: target.y - 1.9 * u }
      : type === "jab"
        ? { x: target.x + side * 2.1 * u, y: target.y - 1.3 * u }
        : { x: target.x + side * 2.3 * u, y: target.y - 0.7 * u };
  return cubicAt(target, bounce, { x: socket.x + side * 1.25 * u, y: socket.y - 1.35 * u }, socket, p);
};

const heading = (path, p) => {
  const from = path(Math.max(0, p - 0.03));
  const to = path(Math.min(1, p + 0.03));
  return { angle: Math.atan2(to.y - from.y, to.x - from.x), speed: Math.hypot(to.x - from.x, to.y - from.y) / 0.06 };
};

/* où est le poing, dans quel sens, de quelle taille. `sizes` : à la main, puis sur la cible */
const mecSpot = function (hand, socket, u, angle, sizes) {
  const [near, far] = sizes;
  if (hand.back == null) {
    const slam = hand.type === "upper";
    const path = slam ? mecSlam(hand, socket, u) : (p) => mecOut(hand, socket, u, p);
    const p = slam ? (hand.dive.up > 0 ? hand.dive.up : hand.dive.down ** 1.5) : hand.clock.go;
    const { angle: turn, speed } = heading(path, p);
    const whole = slam ? (hand.dive.up > 0 ? 0.45 + 0.55 * p : 0.45 * p) : p;
    const start = slam && hand.dive.up > 0 ? 1 : SWB.render.smoothPose(p / 0.22);
    return { ...path(p), angle: lerpAngle(angle, turn, start), size: lerp(near, far, whole), heat: 1, speed };
  }
  hand.hitAngle ??= hand.spot?.angle ?? angle;
  const since = game.vt - hand.back;
  const t = clamp((since - MEC_STICK) / (MEC_BACK - MEC_STICK), 0, 1);
  /* vif au ricochet, doux à l'arrivée */
  const p = t < 0.5 ? 1.24 * t - 0.32 * t * t : lerp(0.54, 1, SWB.render.smoothPose((t - 0.5) / 0.5) * 0.5 + (t - 0.5));
  const path = (q) => mecHome(hand, socket, u, q);
  const spin = 1 - (1 - Math.min(1, t / 0.86)) ** 2;
  return {
    ...path(p),
    angle: hand.hitAngle + (angleGap(hand.hitAngle, angle) + hand.side * Math.PI * 2) * spin,
    size: lerp(far, near, p) * (since < MEC_STICK ? 1.12 : 1),
    heat: 0.5 * Math.sin(Math.PI * t) + 0.12,
    speed: 0,
    path,
    p,
  };
};
const angleGap = (from, to) => ((((to - from + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;

/* ----- le dessin d'un poing en vol ----- */

const mecFlame = (pen, spot, long, near) => {
  const flick = reducedMotion ? 1 : 1 + 0.16 * Math.sin(game.vt / 23) + 0.09 * Math.sin(game.vt / 9);
  pen.save();
  pen.globalCompositeOperation = "lighter";
  pen.globalAlpha *= clamp(spot.heat * 1.15, 0, 1);
  pen.translate(spot.x, spot.y);
  pen.rotate(spot.angle);
  pen.translate(-near * spot.size, 0);
  pen.scale(long * flick * spot.size, 0.72 * spot.size);
  mecPut(pen, "flame");
  pen.restore();
};

/* le sol fendu, sous le poing */
const mecCrater = function (pen, { slam, floor, size }) {
  const since = game.vt - slam;
  if (!slam || since > 620) return;
  const grow = 1 - (1 - Math.min(1, since / 110)) ** 3;
  const left = 1 - SWB.render.smoothPose((since - 260) / 360);
  pen.save();
  pen.translate(floor.x, floor.y);
  pen.globalAlpha *= left;
  pen.save();
  pen.scale(size * 1.15 * grow, size * 0.42 * grow);
  mecPut(pen, "crater");
  pen.restore();
  const high = 1 - (1 - Math.min(1, since / 420)) ** 2;
  pen.globalAlpha *= 0.95 - 0.6 * high;
  pen.scale(size * (0.5 + 0.8 * high), size * (0.4 + 0.75 * high));
  mecPut(pen, "dust");
  pen.restore();
};

/* l'éclat du choc, puis la traînée du ricochet */
const mecShock = function (pen, { back, target, size, miss }) {
  const since = game.vt - back;
  if (since > 260 || miss) return;
  const grow = 1 - (1 - since / 260) ** 3;
  pen.save();
  pen.globalCompositeOperation = "lighter";
  pen.globalAlpha *= 1 - (since / 260) ** 2;
  pen.translate(target.x, target.y);
  pen.rotate(0.5 * grow);
  pen.scale(size * (0.55 + 1.05 * grow), size * (0.55 + 1.05 * grow));
  mecPut(pen, "shock");
  pen.restore();
};

/* des étincelles d'étoiles semées sur le chemin du retour */
const mecSparks = function (pen, spot, u) {
  if (!spot.path || reducedMotion) return;
  pen.save();
  pen.globalCompositeOperation = "lighter";
  const alpha = pen.globalAlpha;
  for (let i = 1; i <= 4; i++) {
    const q = spot.p - i * 0.07;
    if (q <= 0) break;
    const { x, y } = spot.path(q);
    pen.globalAlpha = alpha * (0.8 - i * 0.17) * (1 - spot.p * 0.6);
    mecStar(
      pen,
      x,
      y + 0.05 * i * u,
      u * (0.13 - i * 0.018),
      i % 2 ? 4 : 5,
      i + game.vt / 160,
      i % 2 ? "#ffffff" : mecInk.dot,
    );
  }
  pen.restore();
};

/* un poing parti, avec tout ce qu'il laisse derrière lui */
const mecFly = function (pen, hand, spot, u, { front = false } = {}) {
  if (hand.slam) mecCrater(pen, hand);
  mecSparks(pen, spot, u);
  mecFlame(pen, spot, hand.back == null ? clamp(1.7 + spot.speed / (9 * u), 1.7, 3) : 1.5, front ? 0.55 : 1.35);
  SWB.render.mecGlove(pen, spot.x, spot.y, spot.size, spot.angle, front ? 1 : -hand.side, front);
  if (hand.back != null) mecShock(pen, hand);
};

/* ----- le joueur (et le vestiaire) ----- */

/* la pose du bras qui tire : il recule, claque vers l'avant, puis attend son poing */
SWB.render.mecArmPose = function (rig, side, rest, u, shield = 0, front = true) {
  const state = mecStateOf(rig);
  const hand = state.hands[side];
  if (shield && !hand) {
    /* il porte le bouclier devant lui */
    const lift = SWB.render.smoothPose(shield);
    return {
      hand: {
        x: rest.hand.x + side * (front ? -0.26 : 0.16) * u * lift,
        y: rest.hand.y + (front ? 0.42 : 0.24) * u * lift,
      },
      elbow: { x: rest.elbow.x + side * 0.06 * u * lift, y: rest.elbow.y + 0.12 * u * lift },
    };
  }
  const since = game.vt - (state.docked[side] ?? -1e9);
  if (!hand) {
    /* le verrou claque : un petit recul à l'arrivée */
    const kick = since < MEC_DOCK ? Math.sin((since / MEC_DOCK) * Math.PI) * (1 - since / MEC_DOCK) : 0;
    if (!kick) return null;
    return {
      hand: { x: rest.hand.x + side * 0.05 * u * kick, y: rest.hand.y + 0.2 * u * kick },
      elbow: { x: rest.elbow.x + side * 0.05 * u * kick, y: rest.elbow.y + 0.09 * u * kick },
    };
  }
  const upper = hand.type === "upper";
  const jab = hand.type === "jab";
  let reach;
  if (hand.back != null) reach = 1 - 0.62 * SWB.render.smoothPose((game.vt - hand.back) / MEC_BACK);
  else {
    const fired = upper ? hand.dive.down : hand.clock.go;
    const pull = -0.42 * SWB.render.smoothPose(hand.clock.pre * (upper ? 1.8 : 1));
    reach = fired > 0 ? lerp(pull, 1, SWB.render.smoothPose(fired * 2.4)) : pull;
  }
  /* de quoi la main s'écarte de sa garde quand le bras est tendu */
  const [ox, oy] = jab ? [side * 0.02, -0.52] : upper ? [side * 0.34, 0.42] : [side * 0.62, -0.1];
  const [ex, ey] = jab ? [side * 0.2, -0.34] : upper ? [side * 0.22, 0.02] : [side * 0.34, -0.5];
  /* le logement tremble tant que le poing est dehors */
  const shake = reducedMotion || hand.back == null ? 0 : 0.012 * Math.sin(game.vt / 19);
  const point = {
    x: rest.hand.x + (ox * reach + shake) * u,
    y: rest.hand.y + (oy * reach + (jab && reach < 0 ? 0.1 * reach : 0)) * u,
  };
  return { hand: point, elbow: { x: rest.elbow.x + ex * reach * u, y: rest.elbow.y + ey * reach * u } };
};

/* le poing qui vole, dessiné à la place du gant. `ground` : la hauteur du sol ; sinon, celui sous la cible */
SWB.render.mecThrow = function (pen, rig, side, socket, angle, u, size, ground) {
  const hand = mecStateOf(rig).hands[side];
  if (!hand?.gone) return;
  hand.size ||= 0.4 * u;
  hand.floor = { x: hand.target.x + side * 0.75 * hand.size, y: ground ?? hand.target.y + 6.8 * hand.size };
  const spot = mecSpot(hand, socket, u, angle, [size, Math.min(size * 0.92, Math.max(size * 0.72, hand.size * 0.8))]);
  if (hand.rush && hand.back == null) {
    const late = 1 - SWB.render.smoothPose((game.vt - hand.rush.at) / 120);
    if (late > 0) Object.assign(spot, { x: lerp(spot.x, hand.rush.x, late), y: lerp(spot.y, hand.rush.y, late) });
  }
  hand.spot = { x: spot.x, y: spot.y, angle: spot.angle };
  mecFly(pen, hand, spot, u, { front: !!rig.mecToward && hand.back == null });
};

/* ----- l'adversaire ----- */

/* RÉGLAGE : la part du coup où l'uppercut d'un adversaire touche le sol */
const MEC_FOE_SLAM = 0.44;

/* une image d'un adversaire Mecca : son bouclier, ses poings partis. `strike` : son coup, vu par le moteur (attackGlove).
   Mêmes départs, mêmes arrivées, mêmes temps que les autres ; seul l'uppercut touche le sol en chemin */
SWB.render.mecFoe = function (rig, look, strike) {
  const fight = game.game === "vs" && game.vs?.look === look ? game.vs : null;
  const flying = strike?.mec ? strike.side : 0;
  const state = SWB.render.mecStep(rig, {
    guarding: !!fight?.bGuard,
    level: fight ? guardLevel(fight, "b") : 1,
    striking: strike?.mec && !strike.mec.done ? flying : 0,
  });
  if (!flying) return state;
  const { from, bend, to, p, done, miss, near, far, unit } = strike.mec;
  let hand = state.hands[flying];
  if (!done && (!hand || hand.back != null)) {
    hand = state.hands[flying] = { side: flying, type: strike.type, gone: true };
    mecSound("launch", 0.7);
  }
  if (!hand) return state;
  Object.assign(hand, { from, target: to, size: far, miss, unit });
  if (hand.back != null) return state;
  const upper = strike.type === "upper";
  if (upper) hand.floor = { x: to.x + flying * 0.95 * unit, y: to.y + 1.75 * unit };
  let path = (q) => quadAt(from, bend, to, clamp(q, 0, 1));
  let q = p;
  if (upper) {
    const { floor } = hand;
    if (p < MEC_FOE_SLAM) {
      const top = { x: lerp(from.x, floor.x, 0.5) + flying * 0.8 * unit, y: Math.min(from.y, floor.y) - 0.5 * unit };
      path = (n) => quadAt(from, top, floor, clamp(n, 0, 1));
      q = p / MEC_FOE_SLAM;
    } else {
      if (!hand.slam) {
        hand.slam = game.vt;
        mecSound("slam", 0.8);
      }
      const rise = { x: floor.x + flying * 0.1 * unit, y: lerp(floor.y, to.y, 0.6) };
      path = (n) => quadAt(floor, rise, to, clamp(n, 0, 1));
      q = (p - MEC_FOE_SLAM) / (1 - MEC_FOE_SLAM);
    }
  }
  const { angle, speed } = heading(path, q);
  hand.spot = { ...path(q), angle, size: lerp(near, far, p), heat: 1, speed };
  return state;
};

/* la main d'un bras qui a tiré : tendue vers le joueur, puis ramenée en garde ; et le logement où le poing reviendra */
SWB.render.mecFoeReach = function (rig, side, rest) {
  const hand = mecStateOf(rig).hands[side];
  if (!hand?.gone) return null;
  const back = hand.back == null ? 0 : SWB.render.smoothPose((game.vt - hand.back) / MEC_BACK);
  const out = SWB.render.mixPose(hand.from, hand.target, 0.13);
  return { ...SWB.render.mixPose(out, rest, back), r: rest.r };
};
SWB.render.mecSocket = (rig, side, spot) => (mecStateOf(rig).socket[side] = spot);

/* par-dessus le joueur : les poings en vol d'un adversaire Mecca */
SWB.render.mecFoeFists = function (pen, look, u) {
  mecTint(look.mec);
  const { hands, socket } = mecStateOf(SWB.render.foeRig(look));
  for (const side of [-1, 1]) {
    const hand = hands[side];
    if (!hand?.gone || !hand.spot) continue;
    if (hand.back == null) {
      mecFly(pen, hand, hand.spot, u, { front: true });
      /* l’analyse du duel entoure le poing là où il est vraiment */
      if (game.vs?.zB) game.vs.zB.g = [[hand.spot.x, hand.spot.y]];
    } else if (socket[side]) {
      const { r, angle } = socket[side];
      mecFly(pen, hand, mecSpot(hand, socket[side], lerp(hand.unit, u, 0.5), angle, [r, hand.size]), u);
    }
  }
};

/* ----- le bouclier ----- */

/* le gant droit s'ouvre en six pétales autour de l'éclipse */
SWB.render.mecShield = function (pen, rig, x, y, r, u) {
  const { shield, level = 1, block } = mecStateOf(rig);
  if (!shield) return;
  const open = SWB.render.smoothPose(shield);
  const over = 1 + 0.12 * Math.sin(open * Math.PI);
  const hit = clamp(1 - (game.vt - block) / 260, 0, 1);
  pen.save();
  pen.translate(x, y);
  pen.rotate((1 - open) * -1.9 + 0.02 * Math.sin(game.vt / 700));
  pen.scale(r * over * (1 - 0.05 * hit), r * over * (1 - 0.05 * hit));
  for (let i = 0; i < 6; i++) {
    /* chaque pétale sort à son tour */
    const out = SWB.render.smoothPose(clamp(shield * 1.7 - i * 0.12, 0, 1));
    if (!out) continue;
    pen.save();
    pen.rotate(i * (Math.PI / 3) + Math.PI / 6);
    pen.translate(-0.3 * (1 - out), 0);
    pen.scale(0.35 + 0.65 * out, 0.35 + 0.65 * out);
    mecPut(pen, "petal");
    pen.restore();
  }
  const hexagon = () => {
    pen.beginPath();
    for (let i = 0; i < 6; i++) pen.lineTo(Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3));
    pen.closePath();
  };
  if (open > 0.6) {
    pen.globalAlpha *= (open - 0.6) / 0.4;
    const fill = (ink) => {
      pen.fillStyle = ink;
      hexagon();
      pen.fill();
    };
    mecCosmos(pen, 0, 0.6, u / r, fill, { x: 0, y: 0, u: 1 });
    /* le bord dit l'état de la garde : sa couleur, puis or, puis rouge et brisé */
    pen.save();
    pen.lineJoin = "round";
    pen.strokeStyle = hit > 0.3 ? "#ffffff" : level > 0.5 ? mecInk.dot : level > 0.3 ? "#ffd23f" : "#ff5a5f";
    pen.lineWidth = 0.05 + 0.05 * hit;
    if (level < 0.35) pen.setLineDash([0.2, 0.12]);
    hexagon();
    pen.stroke();
    pen.restore();
  }
  if (hit > 0) {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    pen.globalAlpha *= hit;
    pen.scale(1.25 - 0.3 * hit, 1.25 - 0.3 * hit);
    mecPut(pen, "halo");
    pen.restore();
  }
  pen.restore();
  SWB.render.mecCore(pen, x, y, r * 0.27 * (0.4 + 0.6 * open));
};

SWB.render.mecShielding = (rig) => mecStateOf(rig).shield;

/* ----- la démonstration du vestiaire ----- */

const MEC_DEMO = { shield: 1900, punch: 1250 };
const MEC_PUNCHES = ["jab", "hookL", "hookR", "upper"];

SWB.render.mecDemo = function (rig, on, body, back) {
  if (!on && !rig.mecDemo) return;
  if (!on) {
    Object.assign(rig, { mecDemo: 0, mecGuard: false, mecToward: false, punchK: 0, punchSide: 0, punchType: null });
    return;
  }
  rig.mecDemo ||= game.vt;
  const turn = (game.vt - rig.mecDemo) % (MEC_DEMO.shield + MEC_DEMO.punch * MEC_PUNCHES.length);
  const at = turn - MEC_DEMO.shield;
  rig.mecGuard = at < -350;
  rig.punchK = 0;
  if (at < 0) return;
  const type = MEC_PUNCHES[Math.floor(at / MEC_DEMO.punch)];
  const ms = at % MEC_DEMO.punch;
  const left = type === "jab" || type === "hookL";
  const side = (left ? -1 : 1) * (back ? 1 : -1);
  const { x, y, u } = body;
  Object.assign(rig, {
    punchType: type,
    punchSide: side,
    /* de face, il tire vers l'écran ; de dos, devant lui */
    punchTarget: back ? { x: x + side * 0.5 * u, y: y - 0.9 * u } : { x: x + side * 0.35 * u, y: y + 0.95 * u },
    punchR: (back ? 0.4 : 0.62) * u,
    mecToward: !back,
    punchWind: 0.12,
    punchReturn: ms >= 500,
    punchK:
      ms < 260
        ? (0.12 * ms) / 260
        : ms < 500
          ? 0.12 + 0.88 * easeInQuad((ms - 260) / 240)
          : ms < 760
            ? 1 - (ms - 500) / 260
            : 0,
  });
};
