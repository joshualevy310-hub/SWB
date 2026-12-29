/* Petites fonctions utilisées partout (byId, clamp, rarityOf, formatNumber…) */

const cssVar = (o) => rootStyle.getPropertyValue(o).trim();

const byId = (o) => document.getElementById(o);

const lerp = (o, e, t) => o + (e - o) * t;

const clamp = (o, e, t) => Math.max(e, Math.min(t, o));

const easeOutQuad = (ratio) => 1 - (1 - ratio) * (1 - ratio);

const easeInQuad = (ratio) => ratio * ratio;

const randomBetween = (o, e) => o + Math.random() * (e - o);
/* tirage en cloche : le plus souvent au milieu, rarement près des bords, jamais au-delà */
const bellBetween = (low, high) => low + ((high - low) * (Math.random() + Math.random() + Math.random())) / 3;

const rarityByPrice = (price) =>
  price <= 0
    ? ["Base", "#8e9db8", 0]
    : price < 100
      ? ["Commun", "#aab6cc", 1]
      : price < 250
        ? ["Rare", "#4fc3ff", 2]
        : price < 450
          ? ["Épique", "#b46bff", 3]
          : ["Légendaire", "#f2c14e", 4];

const rarityOf = (item) =>
  item && item.ecl
    ? ["Éclipse", "#ffb21a", 8]
    : item && item.hemo
      ? ["Hémorragique", "#ff1f3d", 7]
      : item && item.obs
        ? ["Obsidienne", "#cfe3ff", 6]
        : item && item.exo
          ? ["Exotique", "#5fe3c8", 5]
          : item && item.prem && item.price
            ? ["Premium", "#cfe9ff", 4]
            : item && item.rar
              ? BASE_RARITIES[item.rar]
              : rarityByPrice(item ? item.price : 0);

const priceJitter = (o) => {
  let e = 2166136261;
  for (const t of o) e = Math.imul(e ^ t.charCodeAt(0), 16777619);
  return (e >>> 0) % 10;
};

const isHiddenGhost = (o, e) =>
  !!(ITEM_BY_ID[o] && ITEM_BY_ID[o].ghost && !devUnlocked && !(e || ownedGhosts || {})[o]);

const isOwned = (o) =>
  !isHiddenGhost(o) &&
  (ITEM_BY_ID[o].price === 0 ||
    !!save.owned[o] ||
    (o === "g-hemo-sentence" && SWB.ui.activeLoan()) ||
    (["g-hemo-sentence", "f-hemo-ecarlate", "o-hemo-mort"].includes(o) && SWB.wardrobe.hasDemonLoan()) ||
    (typeof net < "u" && net.dev));

const flagEmoji = (o) =>
  o && /^[A-Z]{2}$/.test(o) ? String.fromCodePoint(...[...o].map((e) => 127462 + e.charCodeAt(0) - 65)) : "";

const flowActive = () => game.game !== "duel" && game.mode === "play" && game.flowUntil > performance.now();

const newHairPhysics = () => ({ ox: 0, oy: 0, vx: 0, vy: 0, lx: null, ly: null, t: 0 });

const sangsueCurve = (o) => 0.02 + (0.68 * o) / (o + 40);

const sangsueHemoOdds = (o) => sangsueCurve(o) + (carmoBeaten() && o >= 18 ? 0.03 : 0);

const isHammerPiece = (entry) => HAMMER_SET.includes(entry.id);

const chestDurationMs = (chestSlot) =>
  (chestSlot.dur || (isModeChest(chestSlot) ? MODE_CHEST_MINUTES[modeChestStep(chestSlot)] : CHESTS[chestSlot.t][3])) *
  30000 *
  (hasPassPlus() ? 0.8 : 1);

/* coffre gagné en Classique, Urbain ou Ultime, et son palier (0, 1 ou 2) */
const isModeChest = (chestSlot) => !!MODE_CHEST_THEMES[chestSlot?.t];
const modeChestStep = (chestSlot) => clamp(Math.trunc(chestSlot.lv || 1), 1, MODE_CHEST_STEPS.length) - 1;

const displayElo = () => {
  try {
    return net.ready && net.profile && net.profile.games > 0 ? net.profile.elo : SWB.network.offlineStats().elo;
  } catch {
    return 1000;
  }
};

const rankIndexOf = (elo) => {
  let e = 0;
  RANKS.forEach((rank, index) => {
    if (elo >= rank[0]) {
      e = index;
    }
  });
  return e;
};

const hasPassPlus = () => !!(save.pass && save.pass.plus);

const chestName = (o) =>
  o.won
    ? o.won /* récompenses de trophées ou de fans */
    : o.shop44
      ? "Coffre mystère"
      : o.pass42
        ? o.pass42 === "leg"
          ? "Coffre légendaire du pass"
          : "Coffre épique du pass"
        : (o.t === "sang" || o.t === "hemo"
            ? `${CHESTS[o.t][1]} · niv. ${o.lv || 1}`
            : isModeChest(o)
              ? `${CHESTS[o.t][1]} ${MODE_CHEST_STEPS[modeChestStep(o)]}`
              : o.t === "rang"
                ? `Coffre de rang ${RANKS[o.rk || 0][1]}`
                : CHESTS[o.t][1]) + (o.off ? " · hors ligne" : "");

const pose = (o, e) =>
  Object.assign(
    {
      t: o,
      R: ARM_REST,
      L: ARM_REST,
      LR: LEG_REST,
      LL: LEG_REST,
      bx: 0,
      dy: 0,
      lean: 0,
      sq: 0,
      rot: 0,
      sx: 1,
      hs: 0,
      hdx: 0,
      hdy: 0,
      ht: 0,
    },
    e,
  );

const arm = (o, e, t, s, n = 0) => ({ h: [o, e], e: [t, s], w: n });

const leg = (o, e, t, s) => ({ k: [o, e], f: [t, s] });

/* une danse filmée une fois, jouée deux fois de suite : les images sont recréées, jamais partagées */
const loopTwice = (o, e) => [
  ...e(),
  ...e().map((t) => {
    t.t += o;
    return t;
  }),
];

const blackHoleZoom = (o) =>
  o < BLACK_HOLE.open
    ? 0
    : o < BLACK_HOLE.open + 500
      ? easeInOutQuad((o - BLACK_HOLE.open) / 500)
      : o < BLACK_HOLE.peel1
        ? 1 + 0.25 * clamp((o - BLACK_HOLE.peel0) / (BLACK_HOLE.peel1 - BLACK_HOLE.peel0), 0, 1)
        : Math.max(0, 1.25 - (o - BLACK_HOLE.peel1) / 400);

const easeInOutQuad = (ratio) => (ratio < 0.5 ? 2 * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 2) / 2);

const emoteAllowed = (emote) =>
  !(ITEM_BY_ID[emote] && ITEM_BY_ID[emote].needHam) || save.equip.gloves === "g-hemo-sentence";

/* gros soldes en court (98,7 M) : la barre du haut garde toujours sa place */
const shortNumber = (count) =>
  count < 100000
    ? formatNumber(count)
    : count < 1000000
      ? Math.floor(count / 1000) + " k"
      : (Math.floor(count / (count < 1e9 ? 100000 : 1e8)) / 10).toLocaleString(lang || "fr", {
          maximumFractionDigits: 1,
        }) + (count < 1e9 ? " M" : " Md");

const pushPresence = (o) => {
  if (net.room) {
    net.room.presence(Object.assign({ nm: displayName() }, o)).catch((err) => SWB.engine.reportIncident("P9072", err));
  }
};

const playerNameOf = (oppId) => (oppId && net.names[oppId]) || "Joueur anonyme";

const isBeginner = () => save.settings.diff === "debutant" && !game.tuto;

const dayKey = (o = new Date()) =>
  `${o.getFullYear()}-${String(o.getMonth() + 1).padStart(2, "0")}-${String(o.getDate()).padStart(2, "0")}`;

const formatNumber = (o) => Math.round(o).toLocaleString("fr-FR");

const escapeHtml = (o) =>
  String(o).replace(/[&<>"]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e]);

const statueLevelSum = (statueState) =>
  statueState ? (statueState.m || 0) + (statueState.s || 0) + (statueState.l || 0) + (statueState.z || 0) : 0;

const weeklyBoss = () => BOSSES[((SWB.combat.weekIndex() % BOSSES.length) + BOSSES.length) % BOSSES.length];

const guardLevel = (fight, e) => (e === "b" ? (fight.bG != null ? fight.bG : 1) : fight.pG != null ? fight.pG : 1);

const winStreaks = () => save.stk || (save.stk = { w: 0, l: 0, bw: 0 });

const entranceVariant = (entree, guard) => (entree === "en-aura" && guard === "gd-ui" ? "en-aura-ui" : entree);

const dodgeDirection = (type) => ({ left: "right", right: "left" })[ATTACKS[type].dodge] || ATTACKS[type].dodge;

const displayFont = (o, e = 400) => `${e} ${o}px "Anton", "Barlow Condensed", "Impact", "Arial Narrow", sans-serif`;

const carmoBeaten = () => !!(save.trophies && save.trophies.carmo);

const stanceSide = (hand) => (hand === "Gp" || hand === "Gv" ? "Gp" : "Dp");
const DEFAULT_MOD_ECONOMY = { keys: false, free: false, obsK: 1 };

const modEconomy = () => (save.modEco = Object.assign({}, DEFAULT_MOD_ECONOMY, save.modEco || {}));

const DEFAULT_MOD = {
  on: false,
  god: false,
  ts: 1,
  wave: 1,
  arena: "",
  et: {},
  vsd: {},
  uStart: 0,
  uSpeed: 0,
  momOn: true,
  momEvery: 18,
  momForce: "",
  momFall: 2100,
  uiN: 30,
  lifeN: 2,
  invS: 12,
  resetK: 2,
  advOn: true,
  advEvery: 24,
  advForce: "",
};

const modSettings = () => (save.mod = Object.assign({}, DEFAULT_MOD, save.mod || {}));

const isModRun = () => !!game.modRun;

const formatInfinite = (uShield) => (uShield === Infinity ? "∞" : uShield);

const hexToRgb = (text) => {
  const text2 = text.replace("#", "");
  const parseInt2 = parseInt(
    text2.length === 3
      ? text2
          .split("")
          .map((part) => part + part)
          .join("")
      : text2,
    16,
  );
  return (0.299 * ((parseInt2 >> 16) & 255) + 0.587 * ((parseInt2 >> 8) & 255) + 0.114 * (parseInt2 & 255)) / 255;
};

const rainbow = (o, e = 0) => `hsl(${(((o / 6 + e) % 360) + 360) % 360},100%,62%)`;

const lerpAngle = (o, e, ratio) => o + (((((e - o) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * ratio;

const auraColorOf = (look) =>
  look
    ? look.aura && look.aura.col
      ? look.aura.col
      : (look.prem && { ui: "#cfe9ff", foudre: "#ff2d3d", phenix: "#ff7a1a" }[look.prem]) || null
    : null;

const clipTorso = (pen) => (torsoPath ? pen.clip(torsoPath) : pen.clip());
