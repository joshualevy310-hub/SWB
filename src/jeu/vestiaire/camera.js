/* Caméra du vestiaire : elle se cadre sur ce que montre l'onglet ; le joueur peut reculer, voir de dos et changer la pose */

/* mesures en têtes, depuis le centre du visage (les pieds sont à 4,2) :
   mid = ce qui est au milieu de l'image, span = ce qu'on voit de haut en bas, wide = ce qui doit tenir en largeur */
const CAMERA_FRAMES = {
  full: { mid: 1.6, span: 6.3, wide: 5 },
  bust: { mid: 0.75, span: 3.8, wide: 3.4 },
  head: { mid: -0.15, span: 2.8, wide: 2.4 },
  face: { mid: 0.02, span: 1.85, wide: 1.6 },
  hands: { mid: 0.2, span: 2.7, wide: 3.1 },
  chest: { mid: 1.05, span: 3, wide: 2.8 },
  legs: { mid: 2.95, span: 3.3, wide: 2.8 },
  feet: { mid: 3.85, span: 1.8, wide: 2.2 },
};
const CAMERA_FEET = 4.17;

/* onglet → cadrage, pose de départ et côté montré (sans cadrage : tout le corps) */
const CAMERA_SHOTS = {
  gloves: { frame: "hands", pose: "guard" },
  guard: { frame: "bust", pose: "guard" },
  emote: { pose: "emote" },
  entree: { pose: "entree" },
  tete: { frame: "head" },
  hair: { frame: "head" },
  hcolor: { frame: "head" },
  head: { frame: "head" },
  mask: { frame: "face" },
  face: { frame: "face" },
  top: { frame: "chest" },
  shorts: { frame: "legs" },
  shoes: { frame: "feet" },
  extra: { turn: 2 },
};

/* hauteur des mains quand la garde ne les met pas au visage */
const HANDS_HEIGHT = {
  "gd-relachee": 1.75,
  "gd-philly": 0.85,
  "gd-longue": 0.25,
  "gd-muay": -0.1,
  "gd-gaucher": 0.45,
  "gd-ui": 1.95,
  "gd-boxeur": 1.5,
  "gd-obs-croise": 1.4,
  "gd-obs-dos": 1.85,
};

const previewCamera = {
  key: null,
  near: true,
  pose: "",
  emote: 0,
  worn: "",
  /* ce qui est affiché, qui rejoint doucement ce qui est demandé */
  mid: 0,
  span: 0,
  wide: 0,
  punch: 0,
  turn: 1,
  side: 0,
};

/* ce que montre l'onglet ouvert : une catégorie, une famille, ou "" pour tout le reste */
SWB.wardrobe.cameraSubject = function () {
  if (shopTab !== "vest") return null;
  if (byId("bodySheet") || wardrobeSection === "presets" || wardrobeFilter.worn) return "";
  const cats = wardrobeFilter.cats;
  if (cats.length === 1) return cats[0];
  const family = WARDROBE_FAMILIES.find((entry) => entry.id === wardrobeFamily);
  return cats.length && cats.every((cat) => family.cats.includes(cat)) ? family.id : "";
};

/* un nouvel onglet remet la caméra, la pose et le côté prévus pour lui */
SWB.wardrobe.syncCamera = function () {
  const key = SWB.wardrobe.cameraSubject();
  const worn = JSON.stringify([save.equip, tryOn]);
  if (key !== previewCamera.key) {
    previewCamera.key = key;
    previewCamera.near = true;
    previewCamera.pose = "";
    previewRotation = CAMERA_SHOTS[key]?.turn || 0;
  } else if (worn !== previewCamera.worn) previewCamera.punch = 1;
  previewCamera.worn = worn;
  SWB.wardrobe.showCameraButtons();
};

SWB.wardrobe.previewPose = function () {
  if (previewEmote) return previewEmote.startsWith("en-") ? "entree" : "emote";
  return previewCamera.pose || CAMERA_SHOTS[previewCamera.key]?.pose || "relax";
};

/* les emotes du joueur : celle de fin de combat, puis ses préférées */
SWB.wardrobe.previewEmotes = () =>
  [...new Set([save.equip.emote, ...SWB.emotes.favoriteEmotes()])].filter((id) => EMOTES[id] && ITEM_BY_ID[id]);

SWB.wardrobe.previewClip = function () {
  if (previewEmote) return previewEmote;
  if (SWB.wardrobe.previewPose() === "entree") return save.equip.entree;
  const list = SWB.wardrobe.previewEmotes();
  return previewCamera.pose === "emote" ? list[previewCamera.emote % list.length] : save.equip.emote;
};

/* toucher « Emote » plusieurs fois fait défiler ses emotes */
SWB.wardrobe.setPose = function (pose) {
  if (pose === "emote") previewCamera.emote = previewCamera.pose === "emote" ? previewCamera.emote + 1 : 0;
  previewEmote = null;
  previewCamera.pose = pose;
  SWB.wardrobe.showCameraButtons();
};

SWB.wardrobe.toggleFrame = function () {
  previewCamera.near = !previewCamera.near;
  SWB.wardrobe.showCameraButtons();
};

SWB.wardrobe.turnPreview = function (step) {
  previewRotation = (previewRotation + step + 4) % 4;
  SWB.wardrobe.showCameraButtons();
};

/* sur un onglet qui montre déjà tout le corps, la loupe rapproche du buste */
SWB.wardrobe.cameraFrame = function () {
  const pose = SWB.wardrobe.previewPose();
  if (pose === "emote" || pose === "entree") return "full";
  const frame = CAMERA_SHOTS[previewCamera.key]?.frame;
  if (frame) return previewCamera.near ? frame : "full";
  return previewCamera.near ? "full" : "bust";
};

SWB.wardrobe.showCameraButtons = function () {
  if (shopTab !== "vest") return;
  const pose = SWB.wardrobe.previewPose();
  for (const element of byId("poseTabs").children) {
    element.setAttribute("aria-pressed", element.dataset.pose === pose);
  }
  const full = SWB.wardrobe.cameraFrame() === "full";
  const frameEl = byId("previewFrame");
  frameEl.classList.toggle("far", full);
  frameEl.disabled = pose === "emote" || pose === "entree";
  frameEl.setAttribute("aria-label", SWB.catalog.translate(full ? "Rapprocher" : "Corps entier"));
  byId("previewBack").setAttribute("aria-pressed", previewRotation === 2);
  const label =
    previewCamera.pose === "emote" && !previewEmote
      ? ITEM_BY_ID[SWB.wardrobe.previewClip()]?.name
      : previewRotation % 2
        ? ROTATION_LABELS[previewRotation]
        : "";
  byId("pvLbl").hidden = !label;
  byId("pvLbl").textContent = SWB.catalog.translate(label || "");
  SWB.wardrobe.sizePreview();
};

/* avance la caméra d'une image, et rend de quoi dessiner : `unit` = la taille d'une tête dans le dessin d'origine */
SWB.wardrobe.stepCamera = function (elapsed, unit, look) {
  const camera = previewCamera;
  const name = SWB.wardrobe.cameraFrame();
  const frame = CAMERA_FRAMES[name];
  const size = BODY_SCALES[look.size] || 1;
  let mid = name === "hands" ? (HANDS_HEIGHT[look.guard] ?? frame.mid) : frame.mid;
  let span = frame.span * (name === "full" ? Math.max(1, size) : size);
  if (name !== "full") mid = CAMERA_FEET + (mid - CAMERA_FEET) * size;
  const speed = reducedMotion || !camera.span ? 1 : 1 - Math.exp(-elapsed / 110);
  camera.mid = lerp(camera.mid, mid, speed);
  camera.span = lerp(camera.span, span, speed);
  camera.wide = lerp(camera.wide, frame.wide * size, speed);
  camera.punch = reducedMotion ? 0 : camera.punch * Math.exp(-elapsed / 90);
  /* demi-tour : le mannequin pivote au lieu de changer d'un coup */
  if (camera.side === previewRotation) camera.turn = Math.min(1, camera.turn + elapsed / 130);
  else if ((camera.turn -= elapsed / 90) <= 0 || reducedMotion) {
    camera.side = previewRotation;
    camera.turn = reducedMotion ? 1 : 0;
  }
  /* la rangée de boutons du bas ne cache pas les pieds ; elle s'efface quand on descend dans la liste */
  const room = previewH - CAMERA_BUTTONS * +(byId("previewScene")._o ?? 1);
  const scale = Math.min(room / camera.span, previewW / camera.wide) * (1 + 0.05 * camera.punch);
  return {
    zoom: scale / unit,
    centerY: room / 2,
    focusY: previewH * 0.325 + camera.mid * unit,
    turn: Math.max(0.05, Math.sin((camera.turn * Math.PI) / 2)),
  };
};

const CAMERA_BUTTONS = 54;
