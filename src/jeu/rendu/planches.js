/* Planches : un morceau de boxeur (tenue, tête, gant, chaussure) est peint une seule fois sur une petite image, puis
   posé à chaque image du combat. Une tenue demande jusqu'à 200 coups de crayon, la poser n'en demande qu'un : c'est ce
   qui tient les 60 images par seconde sur un téléphone. Rien n'est repeint tout seul : une planche n'est peinte que
   pour une allure ou une pose jamais vue dans ce combat, et elle ressert ensuite. */

/* place gardée autour du point d'attache, en unités du morceau : gauche, haut, droite, bas */
const PLATE_BOXES = {
  trunk: [-2.6, -1.5, 2.6, 4.4],
  head: [-4.4, -5, 4.4, 4.6],
  glove: [-2.5, -2.5, 2.5, 2.5],
  shoe: [-1.1, -1.6, 1.1, 0.8],
  mask: [-1, -1.15, 1, 0.9],
  vest: [-1.15, 0.2, 1.15, 3.1],
  body: [-1.15, 0.2, 1.15, 3.75],
  fist: [-1.6, -1.6, 1.6, 1.6],
};

/* ce qui change l'allure d'un boxeur */
const PLATE_LOOK = [
  ..."outfit hair hcolor hrain face mask head extra skinHead bodyCol body shorts jog spat shoes solar39 abHood".split(
    " ",
  ),
  ..."gid gloves gtype gfx gpat gcuff gwrist ghemo tierGlove39 tierOut39 tierMask39".split(" "),
];
const PLATE_PEN = ["lineCap", "lineJoin", "lineWidth", "strokeStyle", "fillStyle"];
const PLATE_POSES = 6; /* poses gardées par morceau */
const PLATE_MAX = 60; /* au-delà, on reprend l'image d'un boxeur parti */
const PLATE_REST = 400; /* une planche servie il y a moins longtemps ne se reprend pas */
const PLATE_TIME = 900; /* l'instant où les reflets des tenues sont figés : le même pour toutes les poses */

const plateOwners = new WeakMap();
const plateStock = [];

/* les planches d'un boxeur, ou rien s'il faut le dessiner en direct (menus, vitrines, silhouettes de passage) */
SWB.render.plateSet = function (rig, look) {
  const owner = rig.twin || rig;
  if (game.mode === "menu" || ctx.canvas !== ringCanvas || !(owner === game.player || owner.torsoOnly2)) return null;
  let own = plateOwners.get(owner);
  if (!own) plateOwners.set(owner, (own = {}));
  /* une silhouette d'esquive reprend les planches de son boxeur, sans jamais en peindre */
  return { own, twin: !!rig.twin, sign: PLATE_LOOK.map((key) => look[key]).join("|") + "/" + maxDpr + quality };
};

/* une image à peindre : neuve, ou celle qui n'a pas servi depuis le plus longtemps. Rien si toutes servent encore. */
const takePlate = function (poses) {
  const full = poses.length >= PLATE_POSES ? poses : plateStock.length >= PLATE_MAX ? plateStock : null;
  let plate;
  if (full) {
    plate = full.reduce((a, b) => (a.used < b.used ? a : b));
    if (Math.abs(game.vt - plate.used) < PLATE_REST) return null;
    plate.poses.splice(plate.poses.indexOf(plate), 1);
  } else {
    const canvas = document.createElement("canvas");
    plate = { cv: canvas, pen: canvas.getContext("2d") };
    SWB.engine.tameGlow(plate.pen);
    plateStock.push(plate);
  }
  plate.poses = poses;
  poses.push(plate);
  return plate;
};

/* la pose est-elle assez proche de celle qui a été peinte pour que l'image suive sans se déformer ? */
const isNearPose = function (from, to) {
  const size = to.unit / from.unit;
  if (size < 0.72 || size > 1.3) return false;
  if (!to.hip) return true;
  const tall = to.hip.y / from.hip.y;
  const wide = to.wide / from.wide;
  const lean = Math.abs(to.hip.x - from.hip.x) / from.hip.y;
  return tall > 0.82 && tall < 1.22 && wide > 0.75 && wide < 1.33 && lean < 0.4;
};

/* la planche `name` pour cette pose ; `paint` ne sert que si elle n'existe pas encore.
   pose : { x, y, unit } et, au choix, angle (gant) ou hip et wide (buste : du cou aux hanches, chaussure : la jambe) */
SWB.render.plate = function (pen, set, name, box, pose, mood, paint) {
  const poses = set.own[name] || (set.own[name] = []);
  const key = set.sign + "/" + mood;
  let plate = poses.find((one) => one.key === key && isNearPose(one.pose, pose));
  if (!plate) {
    if (set.twin) return null;
    plate = takePlate(poses);
    if (!plate) return null;
    plate.key = null;
    SWB.render.paintPlate(pen, plate, box, pose, paint);
    plate.key = key;
  }
  plate.used = game.vt;
  return plate;
};

SWB.render.paintPlate = function (pen, plate, box, pose, paint) {
  const matrix = pen.getTransform();
  const sharp = Math.hypot(matrix.a, matrix.b);
  const ink = plate.pen;
  const left = Math.floor((pose.x + box[0] * pose.unit) * sharp);
  const top = Math.floor((pose.y + box[1] * pose.unit) * sharp);
  const width = 16 * Math.ceil(((box[2] - box[0]) * pose.unit * sharp + 1) / 16);
  const height = 16 * Math.ceil(((box[3] - box[1]) * pose.unit * sharp + 1) / 16);
  /* donner sa taille à une image l'efface aussi */
  plate.cv.width = width;
  plate.cv.height = height;
  ink.setTransform(sharp, 0, 0, sharp, -left, -top);
  for (const key of PLATE_PEN) ink[key] = pen[key];
  const now = game.vt;
  game.vt = PLATE_TIME;
  try {
    plate.mark = paint(ink);
  } finally {
    game.vt = now;
  }
  Object.assign(plate, { pose, sharp, left: left / sharp - pose.x, top: top / sharp - pose.y });
};

/* le mouvement du boxeur depuis que la planche a été peinte */
SWB.render.plateMatrix = function (plate, pose) {
  const from = plate.pose;
  const matrix = new DOMMatrix().translateSelf(pose.x, pose.y);
  if (pose.hip) {
    const wide = pose.wide / from.wide;
    const lean = (pose.hip.x - from.hip.x * wide) / from.hip.y;
    matrix.multiplySelf(new DOMMatrix([wide, 0, lean, pose.hip.y / from.hip.y, 0, 0]));
  } else {
    if (pose.angle !== from.angle) matrix.rotateSelf(((pose.angle - from.angle) * 180) / Math.PI);
    matrix.scaleSelf(pose.unit / from.unit);
  }
  return matrix.translateSelf(-from.x, -from.y);
};

/* pose la planche là où en est le boxeur */
SWB.render.putPlate = function (pen, plate, pose) {
  const { a, b, c, d, e, f } = SWB.render.plateMatrix(plate, pose);
  const { cv, sharp, left, top, pose: from } = plate;
  pen.save();
  pen.transform(a, b, c, d, e, f);
  pen.drawImage(cv, from.x + left, from.y + top, cv.width / sharp, cv.height / sharp);
  pen.restore();
};

/* la tenue se pose en deux morceaux : le haut suit l'axe cou-hanches, et ce qui dépasse sous la taille (jupe, queue,
   pans de veste) tombe droit depuis les hanches au lieu de partir de travers */
SWB.render.putTrunk = function (pen, plate, pose) {
  const { cv, sharp, left, top, pose: from } = plate;
  const wide = pose.wide / from.wide;
  const size = pose.unit / from.unit;
  const waist = Math.round((from.hip.y - top) * sharp);
  const width = cv.width / sharp;
  pen.save();
  pen.transform(wide, 0, 0, size, pose.x + pose.hip.x, pose.y + pose.hip.y);
  pen.drawImage(
    cv,
    0,
    waist,
    cv.width,
    cv.height - waist,
    left - from.hip.x,
    waist / sharp + top - from.hip.y,
    width,
    (cv.height - waist) / sharp,
  );
  pen.restore();
  const { a, b, c, d, e, f } = SWB.render.plateMatrix(plate, pose);
  /* un point de recouvrement, pour ne pas voir la couture */
  const upper = waist + 1;
  pen.save();
  pen.transform(a, b, c, d, e, f);
  pen.drawImage(cv, 0, 0, cv.width, upper, from.x + left, from.y + top, width, upper / sharp);
  pen.restore();
};

/* Les jambes d'une tenue (armure, bottes, contour) plient avec les genoux : elles ne vont pas sur la planche du buste.
   La tenue est lue une seule fois pour garder ses coups de crayon de jambes, rejoués ensuite sur les vrais genoux.
   Une silhouette d'esquive s'en passe : son pantalon suffit. */
SWB.render.putOutfitLegs = function (pen, set, outfit, frame) {
  if (set.twin) return;
  const { hip, neck, u, LEGP } = frame;
  let legs = set.own.legs;
  if (legs?.key !== set.sign || legs.pen !== pen) {
    legs = set.own.legs = { key: set.sign, pen, unit: u, strokes: [] };
    const now = game.vt;
    game.vt = PLATE_TIME;
    pen.save();
    try {
      pen.beginPath();
      pen.rect(-1e5, -1e5, 1, 1);
      pen.clip();
      pen.beginPath();
      SWB.render.drawOutfitFx(pen, outfit, {
        ...frame,
        neck: { x: neck.x - hip.x, y: neck.y - hip.y },
        hip: { x: 0, y: 0 },
        cbx: frame.cbx - hip.x,
        bot: frame.bot - hip.y,
        t: PLATE_TIME,
        keepLegs: (stroke) => legs.strokes.push(stroke),
      });
    } finally {
      pen.restore();
      game.vt = now;
    }
  }
  if (!legs.strokes.length) return;
  const size = u / legs.unit;
  pen.save();
  pen.translate(hip.x, hip.y);
  pen.scale(size, size);
  for (const stroke of legs.strokes)
    for (const side of [-1, 1]) {
      const { kx, ky, fx, fy } = LEGP[side];
      stroke(
        {
          kx: (kx - hip.x) / size,
          ky: (ky - hip.y) / size,
          fx: (fx - hip.x) / size,
          fy: (fy - hip.y) / size,
        },
        side,
      );
    }
  pen.restore();
};

/* un gant : même dessin que drawPlayerGlove, par planche quand c'est possible. `strong` : la main forte, cerclée d'or */
SWB.render.gloveOn = function (pen, rig, name, x, y, r, look, side, angle, { front = false, strong = false } = {}) {
  if (look.gfx === "mecca") {
    /* déjà peint une fois pour toutes, et son ciel bouge */
    if (strong) SWB.combat.drawHandGlow(pen, x, y, r);
    mecTint(look.mec);
    SWB.render.mecGlove(pen, x, y, r, angle, side, front);
    return;
  }
  const paint = (ink) => {
    if (strong) SWB.combat.drawHandGlow(ink, x, y, r);
    SWB.render.drawPlayerGlove(ink, x, y, r, look, game.vt, side, angle, front);
  };
  const set = rig && SWB.render.plateSet(rig, look);
  const pose = { x, y, unit: r, angle };
  const plate = set && SWB.render.plate(pen, set, name + side, PLATE_BOXES.glove, pose, strong, paint);
  if (plate) SWB.render.putPlate(pen, plate, pose);
  else paint(pen);
};

/* un morceau d'adversaire de rue ou de boss : la tête, le haut ou le corps entier */
SWB.render.rivalPlate = function (pen, rig, look, pose, part, mood = "") {
  const { rival, variant } = rig;
  const paint = (ink) =>
    SWB.combat.drawRivalPortrait(ink, { x: pose.x, hy: pose.y, u: pose.unit }, rival, variant, part, mood);
  const set = SWB.render.plateSet(rig, look);
  const plate = set && SWB.render.plate(pen, set, part, PLATE_BOXES[part], pose, rival + !!variant + mood, paint);
  if (plate) SWB.render.putPlate(pen, plate, pose);
  else paint(pen);
};
