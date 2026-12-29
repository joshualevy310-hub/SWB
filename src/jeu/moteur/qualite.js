/* Qualité graphique : un seul tableau, lu partout où l'image peut s'alléger.
   Les règles du combat, les temps et les gestes ne changent jamais d'un niveau à l'autre.

   dpr    netteté (points par pixel d'écran), au plus celle de l'écran
   plain  auras réduites à un simple voile de couleur pendant les combats
   glow   lueurs autour des gants, des yeux, des tenues (ce qui coûte le plus cher après les auras)
   blur   images rémanentes pendant les esquives : 1 simples, 2 avec leur halo
   live   salles vivantes (public, torches, tentures) ; sinon le décor est posé
   parts  nombre d'étincelles à l'ouverture des coffres
   calm   menus sans animations */
const QUALITIES = {
  low: { dpr: 1, plain: true, glow: false, blur: 0, live: false, parts: 10 },
  standard: { dpr: 1.5, glow: true, blur: 1, live: true, parts: 24 },
  high: { dpr: 2, glow: true, blur: 2, live: true, parts: 36 },
  ultra: { dpr: 3, glow: true, blur: 2, live: true, parts: 56, fine: true },
};
QUALITIES.low.calm = true;

const QUALITY_NOTES = {
  low: "Tout pour le combat : auras très discrètes, décor posé, menus sans animations. Pour les téléphones qui rament.",
  standard: "Le bon équilibre pour la plupart des téléphones.",
  high: "Image plus nette. Pour les bons téléphones.",
  ultra: "La netteté maximale de ton écran, tous les effets. Pour les téléphones récents.",
};

const QUALITY_KEY = "swb-quality";

/* les effets du niveau choisi */
const detail = () => QUALITIES[quality];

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

SWB.engine.pickQuality = function (id) {
  if (!Object.hasOwn(QUALITIES, id)) return;
  quality = id;
  try {
    localStorage.setItem(QUALITY_KEY, id);
    localStorage.removeItem(FILM_RATE_KEY);
  } catch {}
  SWB.engine.applyQuality();
  SWB.engine.setSharpness();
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
  byId("qualityNote").textContent = SWB.catalog.translate(QUALITY_NOTES[quality]);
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
