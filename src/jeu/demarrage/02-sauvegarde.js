/* Charge la sauvegarde et la met à jour */

const DEFAULT_SAVE = {
  settings: {
    mix: "mix",
    pad: false,
    counter: "auto",
    perf: "off",
    txt: "n",
    hc: "off",
    motion: "full",
    blur: "on",
    joy: "on",
    rec: "on",
    vol: 80,
    dvol: 100,
    mvol: 55,
    cvol: 70,
    feedback37: "compact",
    dtext: "on",
    dhint: "on",
    dring: "on",
    dshake: "on",
    dkeys: "on",
    dflash: "on",
    lca: "on",
    dfx: "on",
    dauraf: "off",
    lang: "fr",
    coach: "off",
    cHint: "on",
    cGauge: "on",
    cFeint: "on",
    cTip: "on",
  },
  diamonds: 0,
  coins: 0,
  total: 0,
  owned: {},
  equip: {
    outfit: "o-aucune",
    body: "b-normal",
    size: "z-moyen",
    entree: "en-aucune",
    hair: "rase",
    hcolor: "noir",
    head: "t-aucun",
    aura: "a-aucune",
    gloves: "g-bleu",
    shorts: "s-bleu",
    extra: "aucun",
    trail: "tr-aucune",
    face: "f-neutre",
    skin: "c-clair",
    prem: "p-aucun",
    emote: "e-poing",
    mask: "m-aucun",
    guard: "gd-classique",
    aemit: "em-classique",
    shoes: "sh-aucune",
  },
  trophies: {},
  bestC: 0,
  bestU: 0,
  bestR: 0,
  kos: 0,
};

let save = SWB.engine.load();
SWB.engine.setClock(save.clock);
ownedGhosts = save.owned;
SWB.catalog.ghostOwned();
SWB.wardrobe.settleWhole();

if (save.equip && save.equip.guard === "gd-levitation") {
  save.equip.guard = "gd-classique";
}

if (save.owned) {
  delete save.owned["gd-levitation"];
}

if (!save.modOff238) {
  if (save.mod) {
    save.mod.on = false;
  }
  save.modOff238 = 1;
}

if (!save.keyOff239) {
  if (save.modEco) {
    save.modEco.keys = false;
  }
  save.keyOff239 = 1;
}

if (!save.eco230) {
  const list = [
    "diamonds",
    "settings",
    "tuto",
    "modAcc",
    "mod",
    "modEco",
    "testAcc",
    "devTools",
    "probaAcc",
    "lang",
    "emoFav",
    "presets",
  ];
  const e = {};
  list.forEach((t) => {
    if (save[t] !== undefined) {
      e[t] = save[t];
    }
  });
  save = Object.assign(JSON.parse(JSON.stringify(DEFAULT_SAVE)), e, {
    e43: {},
    eco230: Date.now(),
    presets: Array.isArray(e.presets) ? e.presets : [],
  });
  ownedGhosts = save.owned;
  SWB.engine.writeSave(save);
}

if (labLocked) {
  for (const o of ["modAcc", "mod", "modEco", "testAcc", "probaAcc", "devTools", "statsRole"]) {
    delete save[o];
  }
  try {
    localStorage.removeItem("swb-ghost");
    localStorage.removeItem("swb-mod-backup");
  } catch {}
}

if (!save.ctr34) {
  save.ctr34 = 1;
  save.settings = save.settings || {};
  save.settings.counter = "auto";
}

/* réglages retirés en 6.19 : difficulté, vitesse du combat, offres de trésorerie */
delete save.settings?.diff;
delete save.settings?.cSlow;
delete save.skip50;

SWB.engine.trophyGifts();

const HAMMER_SET = [
  "f-hemo-ecarlate",
  "g-hemo-sentence",
  "o-hemo-mort",
  "en-sentence",
  "e-hemo-verdict",
  "e-hemo-switch",
  "a-hemo-rage",
  "cape-abysses",
  "hemo-sauvagerie",
];

/* il manque des pièces dans la réserve : le trophée de l'ensemble complet attend aussi */
if (!HAMMER_SET.every((id) => isOut(ITEM_BY_ID[id]))) {
  Object.assign(
    TROPHIES.find((trophy) => trophy.id === "demon-all"),
    { off: true, aside: true },
  );
}

for (const o of HAMMER_SET) {
  const item = ITEMS.find((item) => item.id === o);
  if (item) {
    item.note =
      (item.note ? item.note + " " : "") +
      "Obtenable seulement après avoir vaincu Carmoniaque (Défi ultime), dans un coffre hémorragique niv. " +
      (item.hemoLv || 23) +
      " ou plus.";
  }
}
