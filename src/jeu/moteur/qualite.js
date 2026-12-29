/* Qualité graphique : un seul tableau, lu partout où l'image peut s'alléger.
   Les règles du combat, les temps et les gestes ne changent jamais d'un niveau à l'autre.

   dpr    netteté maximale (points par pixel d'écran), floor : le minimum si le jeu rame
   plain  auras réduites à un simple voile de couleur pendant les combats
   glow   lueurs autour des gants, des yeux, des tenues (ce qui coûte le plus cher après les auras)
   blur   images rémanentes pendant les esquives
   live   salles vivantes (public, torches, tentures) ; sinon le décor est posé
   crowd  écart entre deux spectateurs, tick : temps entre deux de leurs mouvements
   parts  nombre d'étincelles à l'ouverture des coffres
   calm   menus sans animations, à 30 images par seconde */
const QUALITIES = {
  low: { dpr: 1, floor: 0.75, plain: true, glow: false, blur: false, live: false, crowd: 5.2, tick: 1200, parts: 10 },
  standard: { dpr: 1.5, floor: 1, glow: true, blur: true, live: true, crowd: 3.1, tick: 320, parts: 24 },
  high: { dpr: 2, floor: 1, glow: true, blur: true, live: true, crowd: 2.7, tick: 240, parts: 36 },
  ultra: { dpr: 3, floor: 1.25, glow: true, blur: true, live: true, crowd: 2.35, tick: 120, parts: 56, fine: true },
};
QUALITIES.low.calm = true;

const QUALITY_NOTES = {
  low: "Tout pour le combat : auras très discrètes, décor posé, menus sans animations. Pour les téléphones qui rament.",
  standard: "Le bon équilibre pour la plupart des téléphones.",
  high: "Image plus nette et public plus dense.",
  ultra: "La netteté maximale de ton écran, tous les effets. Pour les téléphones récents.",
};

const QUALITY_KEY = "swb-quality";
const SHARPNESS_KEY = "swb-nettete";

/* les effets du moment : ceux du niveau choisi, ou ceux de « Faible » si l'appareil peine malgré tout */
const detail = () => QUALITIES[perf.light ? "low" : quality];

/* pendant un combat, en Faible : plus rien autour des boxeurs. Dans le vestiaire, on voit toujours son aura. */
const plainAuras = () => !!detail().plain && game.mode !== "menu";

/* premier lancement : un petit appareil démarre en Faible, les autres en Normale */
SWB.engine.firstQuality = function () {
  try {
    const kept = localStorage.getItem(QUALITY_KEY);
    if (Object.hasOwn(QUALITIES, kept)) return kept;
  } catch {}
  return navigator.deviceMemory && navigator.deviceMemory <= 2 ? "low" : "standard";
};

/* la netteté trouvée la dernière fois : pas besoin de ramer à nouveau pour la retrouver */
SWB.engine.firstSharpness = function () {
  try {
    const [kept, value] = (localStorage.getItem(SHARPNESS_KEY) || "").split(":");
    if (kept === quality && +value) return clamp(+value, QUALITIES[quality].floor, QUALITIES[quality].dpr);
  } catch {}
  return QUALITIES[quality].dpr;
};

SWB.engine.keepSharpness = function () {
  try {
    localStorage.setItem(SHARPNESS_KEY, quality + ":" + maxDpr);
  } catch {}
};

SWB.engine.pickQuality = function (id) {
  if (!Object.hasOwn(QUALITIES, id)) return;
  quality = id;
  try {
    localStorage.setItem(QUALITY_KEY, id);
    localStorage.removeItem(FILM_RATE_KEY);
  } catch {}
  perf.ready = perf.light = false;
  SWB.engine.applyQuality();
  SWB.engine.changeDensityControl(QUALITIES[id].dpr);
};

SWB.engine.applyQuality = function () {
  document.documentElement.classList.toggle("lite", !!detail().calm);
  ghostView.k = detail().fine ? 0.34 : 0.2;
  SWB.engine.renderQuality();
};

SWB.engine.renderQuality = function () {
  for (const button of byId("qualityPick").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.quality === quality);
  }
  byId("qualityNote").textContent = SWB.catalog.translate(
    perf.light && quality !== "low"
      ? "Ton appareil peinait : les effets ont été allégés tout seuls. Choisis Faible pour un jeu plus fluide."
      : QUALITY_NOTES[quality],
  );
};

/* sans lueurs, l'écran du combat ignore les flous d'ombre demandés par les tenues */
SWB.engine.tameGlow = function (pen) {
  const glow = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "shadowBlur");
  if (!glow?.set) return;
  Object.defineProperty(pen, "shadowBlur", {
    configurable: true,
    get() {
      return glow.get.call(this);
    },
    set(value) {
      glow.set.call(this, detail().glow ? value : 0);
    },
  });
};
