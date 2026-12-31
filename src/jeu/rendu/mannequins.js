/* Boxeur de l'accueil et du vestiaire */

SWB.render.animalTail = function (pen, outfit, look, point, a, l, r, d) {
  pen.save();
  if (d) {
    pen.translate(2 * point.x, 0);
    pen.scale(-1, 1);
  }
  if (look.outfit === "o-dino") {
    pen.save();
    pen.translate(point.x, point.y);
    pen.scale(a, a);
    pen.rotate(0.08 * Math.sin(l / 370) + 0.04 * Math.sin(l / 210));
    pen.lineJoin = "round";
    pen.lineWidth = 0.055;
    pen.strokeStyle = COLORS.ink;
    const path = new Path2D("M-.14 .05 Q.35 .98 1.36 .77 Q.54 .65 .2 -.06 Z");
    const gradient = pen.createLinearGradient(0, 0, 0.2, 0.9);
    gradient.addColorStop(0, outfit.top);
    gradient.addColorStop(1, "#29704c");
    pen.fillStyle = gradient;
    pen.fill(path);
    pen.stroke(path);
    pen.fillStyle = outfit.spikes;
    for (const [p, y] of [
      [0.42, 0.27],
      [0.69, 0.49],
      [0.94, 0.63],
    ]) {
      pen.beginPath();
      pen.moveTo(p - 0.08, y);
      pen.lineTo(p + 0.09, y - 0.14);
      pen.lineTo(p + 0.08, y + 0.12);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.restore();
  }
  if (outfit.tail && outfit.tailKind) {
    const f = outfit.tailKind === "cat";
    const u = f ? Math.sin(l / 380) * 0.18 * a + r * 0.6 : Math.sin(l / 215) * 0.16 * a + r * 0.4;
    const p = f
      ? [
          point.x + 0.18 * a,
          point.y - 0.02 * a,
          point.x + 1.05 * a + u * 0.5,
          point.y + 0.35 * a,
          point.x + 0.95 * a + u,
          point.y - 0.55 * a,
        ]
      : [
          point.x + 0.18 * a,
          point.y - 0.05 * a,
          point.x + 0.6 * a + u * 0.4,
          point.y - 0.05 * a,
          point.x + 0.55 * a + u,
          point.y - 0.55 * a,
        ];
    const c = () => {
      pen.beginPath();
      pen.moveTo(p[0], p[1]);
      pen.quadraticCurveTo(p[2], p[3], p[4], p[5]);
      if (f) {
        pen.quadraticCurveTo(p[4] + 0.05 * a, p[5] - 0.4 * a + u * 0.3, p[4] - 0.3 * a, p[5] - 0.35 * a);
      }
    };
    pen.lineCap = "round";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = a * (f ? 0.21 : 0.26);
    c();
    pen.stroke();
    pen.strokeStyle = outfit.tail;
    pen.lineWidth = a * (f ? 0.13 : 0.17);
    c();
    pen.stroke();
    const h = f ? [p[4] - 0.3 * a, p[5] - 0.35 * a] : [p[4], p[5]];
    pen.fillStyle = f ? outfit.fur || "#c47a1a" : "#f1dcc0";
    pen.beginPath();
    pen.arc(h[0], h[1], a * (f ? 0.075 : 0.095), 0, Math.PI * 2);
    pen.fill();
    if (f) {
      pen.strokeStyle = outfit.fur || "#c47a1a";
      pen.lineWidth = a * 0.05;
      for (const g of [0.45, 0.75]) {
        const b = 1 - g;
        const y = b * b * p[0] + 2 * b * g * p[2] + g * g * p[4];
        const v = b * b * p[1] + 2 * b * g * p[3] + g * g * p[5];
        SWB.engine.line(pen, y - 0.06 * a, v - 0.04 * a, y + 0.06 * a, v + 0.04 * a);
      }
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineCap = "butt";
  } else if (outfit.tail && outfit.hood !== "dino") {
    const f = Math.sin(l / 300) * 0.15 * a + r * 0.8;
    pen.fillStyle = outfit.tail;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = a * 0.05;
    pen.beginPath();
    pen.moveTo(point.x - 0.24 * a, point.y - 0.05 * a);
    pen.quadraticCurveTo(point.x - 0.1 * a + f * 0.5, point.y + 0.9 * a, point.x + 0.6 * a + f, point.y + 1.35 * a);
    pen.quadraticCurveTo(point.x + 0.12 * a + f * 0.4, point.y + 0.7 * a, point.x + 0.24 * a, point.y - 0.05 * a);
    pen.closePath();
    pen.fill();
    pen.stroke();
    if (outfit.spikes) {
      pen.fillStyle = outfit.spikes;
      for (let i = 1; i <= 2; i++) {
        const p = i / 3;
        const lerp2 = lerp(point.x, point.x + 0.6 * a + f, p * p);
        const lerp3 = lerp(point.y, point.y + 1.35 * a, p);
        pen.beginPath();
        pen.arc(lerp2, lerp3, a * 0.07, 0, Math.PI * 2);
        pen.fill();
      }
    }
    if (outfit.miniwings) {
      const x = point.x + 0.6 * a + f;
      const p = point.y + 1.35 * a;
      pen.fillStyle = outfit.spikes;
      pen.beginPath();
      pen.moveTo(x, p - 0.15 * a);
      pen.lineTo(x + 0.22 * a, p + 0.05 * a);
      pen.lineTo(x - 0.05 * a, p + 0.2 * a);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  }
  pen.restore();
};

SWB.render.drawPassHero = function (e) {
  const canvas = document.getElementById("passHero");
  if (!canvas) return;
  const box = canvas.getBoundingClientRect();
  if (box.width < 10) return;
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  const a = Math.round(box.width) + "x" + Math.round(box.height);
  if (passHeroKey !== a || canvas.width !== Math.round(box.width * devicePixelRatio)) {
    passHeroKey = a;
    canvas.width = Math.round(box.width * devicePixelRatio);
    canvas.height = Math.round(box.height * devicePixelRatio);
  }
  const pen = canvas.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const width = box.width;
  const height = box.height;
  const f = game.vt;
  try {
    SWB.render.drawHeroBeta(pen, width, height, f);
  } catch (err) {
    SWB.engine.reportIncident("render.drawPassHero.1", err);
  }
  try {
    if (!passHeroRig.phys) {
      passHeroRig.phys = newHairPhysics();
    }
    const p = height * 0.085;
    const c = width * 0.78;
    const ground = height * 0.86;
    SWB.render.stepStance(passHeroRig, "center", p, e);
    SWB.catalog.drawFighter(
      pen,
      passHeroRig,
      { x: c, y: ground - p * 3.35, u: p, ground: ground },
      SWB.render.passHeroLook(f),
      e,
      true,
    );
  } catch (err) {
    SWB.engine.reportIncident("render.drawPassHero.2", err);
  }
  const gradient = pen.createLinearGradient(0, height * 0.7, 0, height);
  gradient.addColorStop(0, "rgba(8,4,14,0)");
  gradient.addColorStop(1, "rgba(8,4,14,0.7)");
  pen.fillStyle = gradient;
  pen.fillRect(0, height * 0.7, width, height * 0.3);
};

/* le boxeur du bandeau porte les cosmétiques du pass, un style après l'autre */
const PASS_HERO_LOOKS = [
  { outfit: "o-beta", gloves: "g-beta-bandes", shoes: "sh-beta", face: "f-beta-bandana" },
  { outfit: "o-beta-bitume", gloves: "g-beta-bandes", shoes: "sh-beta", extra: "cape-beta" },
  { outfit: "o-aucune", gloves: "g-beta-neon", shoes: "sh-beta", face: "f-beta-enseigne", extra: "cape-beta" },
];
SWB.render.passHeroLook = function (now) {
  const step = reducedMotion ? 1 : Math.floor(now / 3400) % PASS_HERO_LOOKS.length;
  const bare = { head: "t-aucun", mask: "m-aucun", extra: "aucun", aura: "a-aucune", prem: "p-aucun" };
  return SWB.engine.lookFrom({ ...save.equip, ...bare, ...PASS_HERO_LOOKS[step] });
};

/* le décor du pass bêta : une salle vide avant l'ouverture, un faisceau d'or qui attend le boxeur */
SWB.render.drawHeroBeta = function (pen, width, height, now) {
  const sky = pen.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#050914");
  sky.addColorStop(0.62, "#0b1a38");
  sky.addColorStop(1, "#070b16");
  pen.fillStyle = sky;
  pen.fillRect(0, 0, width, height);
  const floor = height * 0.8;
  const x = width * 0.78;
  /* faisceau */
  const sway = reducedMotion ? 0 : Math.sin(now / 2600) * width * 0.02;
  const beam = pen.createLinearGradient(0, 0, 0, floor);
  beam.addColorStop(0, "rgba(255,226,150,.55)");
  beam.addColorStop(1, "rgba(255,206,96,.06)");
  pen.fillStyle = beam;
  pen.beginPath();
  pen.moveTo(x + sway - 10, 0);
  pen.lineTo(x + sway + 10, 0);
  pen.lineTo(x + width * 0.2, height * 0.88);
  pen.lineTo(x - width * 0.2, height * 0.88);
  pen.fill();
  /* tapis et cordes */
  pen.fillStyle = "#101c3a";
  pen.fillRect(0, floor, width, height - floor);
  pen.fillStyle = "rgba(255,214,120,.22)";
  pen.beginPath();
  pen.ellipse(x, height * 0.875, width * 0.2, height * 0.055, 0, 0, 7);
  pen.fill();
  for (const [index, color] of ["#e9b93a", "#f4f7ff", "#3f7dff"].entries()) {
    const y = height * (0.46 + index * 0.11);
    pen.strokeStyle = color;
    pen.globalAlpha = 0.5;
    pen.lineWidth = Math.max(2, height * 0.011);
    pen.beginPath();
    pen.moveTo(0, y - height * 0.02);
    pen.quadraticCurveTo(width * 0.5, y + height * 0.03, width, y - height * 0.02);
    pen.stroke();
  }
  pen.globalAlpha = 1;
  /* poussière dans la lumière */
  for (let i = 0; i < 18; i++) {
    const t = ((reducedMotion ? 0 : now / 9000) + i * 0.137) % 1;
    const dx = (((i * 53) % 100) / 100 - 0.5) * width * 0.34 * (0.3 + 0.7 * (1 - t));
    pen.fillStyle = "rgba(255,232,170," + (0.55 * Math.sin(t * Math.PI)).toFixed(2) + ")";
    SWB.engine.circle(pen, x + dx, height * (0.86 - t * 0.8), 1 + (i % 3) * 0.5);
    pen.fill();
  }
};

SWB.render.drawPreviewScene = function (e) {
  if (previewCanvas.hidden) return;
  if (shopTab === "defi" && !previewEmote) {
    previewRig.emo = null;
    previewRig.ox = previewRig.oy = previewRig.sq = 0;
    previewRig.sc = 1;
    SWB.wardrobe.pairWardrobe(previewCtx, e, SWB.engine.lookFrom(SWB.wardrobe.wornWith(tryOn)));
    return;
  }
  if (PREVIEW_TABS.includes(shopTab) && SWB.emotes.isFilmCinematic(previewEmote))
    return SWB.emotes.previewFilmCinematic(previewEmote);
  filmPreview = null;
  if (game.vt > previewRig.next) {
    previewRig.seq = (previewRig.seq + 1) % PREVIEW_MOVES.length;
    previewRig.next = game.vt + (PREVIEW_MOVES[previewRig.seq] === "center" ? 380 : 620);
  }
  const t = Math.min(previewH * 0.152, previewW * 0.16);
  const vest = shopTab === "vest";
  const pose = vest ? SWB.wardrobe.previewPose() : "";
  const s = pose === "entree" && !previewEmote && save.equip.entree !== "en-aucune";
  const n = pose === "emote" || !!previewEmote || s;
  const full = !vest || SWB.wardrobe.cameraFrame() === "full";
  /* de près, l'aura cacherait l'article et coûterait presque autant que tout le reste */
  const look = SWB.engine.lookFrom({ ...SWB.wardrobe.wornWith(tryOn), ...(full ? {} : { aura: "a-aucune" }) });
  if (pose === "relax" || (vest && !n && pose !== "guard")) look.guard = "gd-relachee";
  const demo = vest && pose === "guard" && look.mec;
  const camera = vest ? SWB.wardrobe.stepCamera(e, t, look) : null;
  SWB.render.stepStance(
    previewRig,
    reducedMotion || shopTab === "store" || n || demo || (vest && (previewRotation || pose !== "guard" || !full))
      ? "center"
      : PREVIEW_MOVES[previewRig.seq],
    t,
    e,
  );
  /* Mecca-2099 en garde : il montre son bouclier, puis ses quatre poings-fusées */
  SWB.render.mecDemo(previewRig, demo && full, { x: previewW / 2, y: previewH * 0.325, u: t }, previewRotation === 2);
  previewCtx.save();
  if (camera) {
    previewCtx.translate(previewW / 2, camera.centerY);
    previewCtx.scale(camera.zoom, camera.zoom);
    previewCtx.translate(-previewW / 2, -camera.focusY);
  }
  const gradient = previewCtx.createLinearGradient(0, 0, 0, previewH);
  if (PREVIEW_TABS.includes(shopTab)) SWB.wardrobe.drawBackdrop(e);
  else {
    gradient.addColorStop(0, "#22315a");
    gradient.addColorStop(1, COLORS.navy);
    previewCtx.fillStyle = gradient;
    previewCtx.fillRect(0, 0, previewW, previewH);
    previewCtx.fillStyle = "rgba(214,223,233,0.12)";
    previewCtx.beginPath();
    previewCtx.ellipse(previewW / 2, previewH * 0.98, previewW * 0.35, previewH * 0.08, 0, 0, Math.PI * 2);
    previewCtx.fill();
  }
  {
    const entree = vest ? SWB.wardrobe.previewClip() : previewEmote || save.equip.emote;
    const r = String(entree).startsWith("en-") ? entranceVariant(entree, save.equip.guard) : entree;
    const d = String(r).startsWith("en-");
    const f = EMOTES[r]
      ? Math.max(SWB.emotes.emoteLength(r), EMOTES[r].f[EMOTES[r].f.length - 1].t) + (d ? 900 : 600)
      : 1;
    if (!previewRig.emo || previewRig.emo.id !== r) {
      previewRig.emoT0 = game.vt;
    }
    previewRig.emo =
      n && EMOTES[r] ? { id: r, t0: game.vt - ((game.vt - (previewRig.emoT0 || 0)) % f), loop: true } : null;
  }
  previewRig.__souls =
    (tryOn ? tryOn.aura : save.equip.aura) === "a-h-fauchement" ? Math.min(1, (game.vt % 10000) / 8000) : 0;
  /* en boutique : de face et de dos, comme on le verra en combat */
  try {
    if (shopTab === "store" && !n) return SWB.wardrobe.pairWardrobe(previewCtx, e, look);
    const l = camera ? previewCamera.side : 0;
    if (l) {
      previewRig.ox = previewRig.oy = previewRig.sq = 0;
    }
    if (camera && camera.turn < 1) {
      previewCtx.translate(previewW / 2, 0);
      previewCtx.scale(camera.turn, 1);
      previewCtx.translate(-previewW / 2, 0);
    }
    mirrorPass = l === 1 ? 1 : l === 3 ? -1 : 0;
    SWB.catalog.drawFighter(
      previewCtx,
      previewRig,
      { x: previewW / 2, y: previewH * 0.325, u: t, ground: previewH * 0.898 },
      look,
      e,
      l !== 2,
    );
  } finally {
    /* toujours refermer : un réglage oublié décale l'image suivante, puis toutes les autres */
    mirrorPass = 0;
    previewCtx.restore();
  }
  if (tryOn && !PREVIEW_TABS.includes(shopTab)) {
    previewCtx.font = "700 12px 'Barlow Condensed',sans-serif";
    const text = "Essai : " + SWB.ui.tryName();
    const width = previewCtx.measureText(text).width + 16;
    previewCtx.fillStyle = "rgba(10,14,30,0.72)";
    previewCtx.fillRect(8, 8, width, 24);
    previewCtx.fillStyle = "#ffe680";
    previewCtx.textBaseline = "middle";
    previewCtx.fillText(text, 16, 20);
  }
};

SWB.wardrobe.sizePreview = function () {
  const box = previewCanvas.getBoundingClientRect();
  /* de près, tout est dessiné bien plus grand : moins de points suffisent, et l'image reste fluide */
  const near = shopTab === "vest" && SWB.wardrobe.cameraFrame() !== "full";
  const sharpness = Math.min(2, window.devicePixelRatio || 1) * (near ? 0.75 : 1);
  const width = Math.max(1, box.width);
  const height = Math.max(1, box.height);
  if (previewCanvas._sharpness === sharpness && previewW === width && previewH === height) return;
  previewCanvas._sharpness = sharpness;
  previewW = width;
  previewH = height;
  previewCanvas.width = width * sharpness;
  previewCanvas.height = height * sharpness;
  previewCtx.setTransform(sharpness, 0, 0, sharpness, 0, 0);
  /* changer la taille efface l'image : on la redessine tout de suite, sans éclair vide */
  if (box.width) SWB.render.drawPreview(0);
};

SWB.wardrobe.drawHero = function (e) {
  const heroPvEl = byId("heroPv");
  const box = heroPvEl.getBoundingClientRect();
  if (!box.width) return;
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  const width = box.width;
  const height = box.height;
  if (heroPvEl._w !== width || heroPvEl._h !== height) {
    heroPvEl._w = width;
    heroPvEl._h = height;
    heroPvEl.width = width * devicePixelRatio;
    heroPvEl.height = height * devicePixelRatio;
  }
  const pen = heroPvEl.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  pen.clearRect(0, 0, width, height);
  SWB.ui.homeShowcase(pen, width, height, e);
};

SWB.wardrobe.drawPrepPreview = function (e) {
  const prepPvEl = byId("prepPv");
  if (!prepPvEl._w) {
    SWB.ui.sizePrep();
  }
  const pen = prepPvEl.getContext("2d");
  const width = prepPvEl._w || 300;
  const a = prepPvEl._h || 190;
  const l = Math.min(a * 0.2, width * 0.17);
  SWB.render.stepStance(previewRig, "center", l, e);
  const gradient = pen.createLinearGradient(0, 0, 0, a);
  gradient.addColorStop(0, "#22315a");
  gradient.addColorStop(1, COLORS.navy);
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, a);
  previewRig.emo = null;
  SWB.catalog.drawFighter(pen, previewRig, { x: width / 2, y: a * 0.33, u: l, ground: a }, SWB.engine.look(), e, true);
};

SWB.render.drawPreview = function (e) {
  if (!PREVIEW_TABS.includes(shopTab) || previewCanvas.hidden) return SWB.render.drawPreviewScene(e);
  /* la caméra est sortie de l'écran : rien à dessiner, le défilement garde toute la puissance */
  if (previewCanvas.getBoundingClientRect().bottom < 0) return;
  const t = previewH;
  const sceneSize = SWB.wardrobe.updateSceneSize();
  if (sceneSize >= t - 1) return SWB.render.drawPreviewScene(e);
  previewCtx.save();
  previewCtx.translate(0, t - sceneSize);
  previewH = sceneSize;
  try {
    SWB.render.drawPreviewScene(e);
  } finally {
    previewH = t;
    previewCtx.restore();
  }
};

const PREVIEW_MOVES = [
  "center",
  "left",
  "center",
  "right",
  "center",
  "down",
  "center",
  "back",
  "center",
  "right",
  "left",
];
let previewRotation = 0;
const ROTATION_LABELS = ["Face", "Profil droit", "Dos", "Profil gauche"];
const passHeroRig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, stun: false, phys: null, emo: null };
let passHeroKey = "";
