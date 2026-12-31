/* La garde-robe des bots : chaque adversaire reçoit un prénom, un look et des emotes à lui, accordés à son rang.
   Un bot ne porte que des articles sortis : ce qui attend dans la réserve reste une surprise, et le portera dès sa sortie. */

/* chances selon le rang, de Rookie à Royale */
const BOT_WARDROBE = {
  /* rareté la plus haute qu'il peut porter */
  cap: [3, 3, 4, 4, 6, 6, 7, 8, 8],
  /* part de pièces simples (commun à rare) puis de pièces de prestige (obsidienne et au-delà) ; le reste entre les deux */
  plain: [0.88, 0.82, 0.72, 0.64, 0.5, 0.44, 0.3, 0.25, 0.2],
  grand: [0, 0, 0, 0, 0.07, 0.1, 0.26, 0.34, 0.4],
  aura: [0.4, 0.5, 0.6, 0.66, 0.76, 0.82, 0.9, 0.92, 0.95],
  extra: [0.12, 0.15, 0.18, 0.22, 0.25, 0.28, 0.3, 0.32, 0.34],
  /* la tenue de son propre rang */
  badge: 0.09,
};

/* trop lourd à dessiner pour un adversaire, ou réservé au joueur ; Mecca-2099 se porte seul, ses porteurs seraient tous pareils */
const BOT_SKIPS = new Set([
  ...["a-exo", "g-perso", "h-perso", "e-studio"],
  ...Object.keys(OUTFITS).filter((id) => OUTFITS[id].whole),
]);

const GOWNS = new Set(["o-robe", "o-robe-soiree", "o-pompom"]);

const BOT_GUARDS = [
  ["gd-classique", 0.6],
  ["gd-peekaboo", 0.17],
  ["gd-muay", 0.17],
  ["gd-ui", 0.06],
];

/* ses provocations selon le moment ; seules celles qui sont sorties servent */
const BOT_TAUNTS = {
  /* il enchaîne les touches */
  streak: "e-viens e-rire e-dab e-flex e-moonwalk e-danse e-salut e-facile e-chut e-coeur",
  /* tu viens de mordre à sa feinte */
  trap: "e-rire e-tomate e-ouin e-dab e-violon e-danse e-pet e-bravo",
  /* il mène largement */
  lead: "e-ignore e-tomate e-sieste e-danse e-scuba e-moonwalk e-salut e-radar e-dodo e-coeur",
  /* tu répètes toujours le même coup */
  spam: "e-ignore e-violon e-sieste e-ouin e-rire e-viens e-scuba e-blabla e-regarde",
};

/* ----- ne pas revoir toujours les mêmes ----- */

const BOTS_SEEN_KEY = "swb-bots-vus";
/* combien des derniers on évite ; 2 pour le reste (short, chaussures…) */
const BOTS_SEEN = {
  name: 150,
  outfit: 16,
  gloves: 10,
  aura: 8,
  top: 14,
  face: 4,
  extra: 5,
  hcolor: 4,
  skin: 3,
  win: 9,
  taunt: 5,
  entree: 4,
};
let botsSeen = null;

/* les derniers de ce genre qu'on a croisés ; il reste toujours au moins un quart du choix */
const recentBots = (kind, choices) => {
  if (!botsSeen)
    try {
      botsSeen = JSON.parse(localStorage.getItem(BOTS_SEEN_KEY)) || {};
    } catch {
      botsSeen = {};
    }
  const seen = Array.isArray(botsSeen[kind]) ? botsSeen[kind] : [];
  const depth = Math.min(BOTS_SEEN[kind] ?? 2, Math.floor(choices * 0.75));
  return depth ? seen.slice(-depth) : [];
};

const rememberBot = (kind, id) => {
  const seen = Array.isArray(botsSeen[kind]) ? botsSeen[kind] : [];
  botsSeen[kind] = [...seen.filter((other) => other !== id), id].slice(-(BOTS_SEEN[kind] ?? 2));
};

SWB.duel.fresh = function (kind, list, random = Math.random) {
  /* un tirage imposé (l'accueil) ne compte pas comme une rencontre */
  const real = random === Math.random;
  const recent = real ? recentBots(kind, list.length) : [];
  const left = list.filter((id) => !recent.includes(id));
  const id = left[Math.floor(random() * left.length)];
  if (real) rememberBot(kind, id);
  return id;
};

SWB.duel.keepSeen = function () {
  try {
    localStorage.setItem(BOTS_SEEN_KEY, JSON.stringify(botsSeen || {}));
  } catch {}
};

/* ----- accorder les couleurs ----- */

/* la famille d'une couleur : "" pour un noir, un blanc, un gris */
const toneOf = (color) => {
  if (!/^#[0-9a-f]{6}$/i.test(color || "")) return "";
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255);
  const high = Math.max(r, g, b);
  const gap = high - Math.min(r, g, b);
  if (high < 0.2 || gap / (high || 1) < 0.24) return "";
  const hue = (((high === r ? (g - b) / gap : high === g ? 2 + (b - r) / gap : 4 + (r - g) / gap) + 6) % 6) * 60;
  return hue < 14 || hue > 335 ? "red" : hue < 62 ? "gold" : hue < 170 ? "green" : hue < 245 ? "blue" : "violet";
};

const itemTone = (item) => toneOf(item.color) || toneOf(item.tint);

const outfitTones = (outfit) => {
  const seams = OUTFITS[outfit] || {};
  return ["top", "stripe", "belt", "collar2", "shortcol", "sleeveCol", "tie", "circuit"]
    .map((part) => toneOf(seams[part]))
    .filter(Boolean);
};

/* ----- composer un look ----- */

const botShelf = {};
/* tout ce qu'un bot peut porter dans une catégorie, sans les cases vides ; les looks de l'Urbain restent aux joueurs */
SWB.duel.botShelf = function (cat) {
  return (botShelf[cat] ??= ITEMS.filter(
    (item) =>
      item.cat === cat &&
      item.price &&
      isOut(item) &&
      !item.ghost &&
      !item.prem &&
      !item.rue &&
      !BOT_SKIPS.has(item.id),
  ));
};

const rarityLevel = (item) => rarityOf(item)[2];
/* 0 simple, 1 recherché, 2 prestige */
const prestige = (item) => (rarityLevel(item) >= 6 ? 2 : rarityLevel(item) >= 3 ? 1 : 0);

/* `gowns` à faux : pas de robe, pour les adversaires qui ont déjà un nom d'homme */
SWB.duel.botLook = function (elo, random = Math.random, gowns = true) {
  const rank = rankIndexOf(elo);
  const cap = BOT_WARDROBE.cap[rank];
  const chance = (share) => random() < share;
  /* tire un article ; `likes` dit ce qui irait bien, suivi trois fois sur quatre */
  const pick = (kind, cat, likes, taste = 0.76) => {
    const all = (Array.isArray(cat) ? cat : SWB.duel.botShelf(cat)).filter((item) => rarityLevel(item) <= cap);
    const recent = random === Math.random ? recentBots(kind, all.length) : [];
    const shelf = all.filter((item) => !recent.includes(item.id));
    const level = random();
    const wanted = level < BOT_WARDROBE.plain[rank] ? 0 : level > 1 - BOT_WARDROBE.grand[rank] ? 2 : 1;
    const matching = likes && chance(taste) ? shelf.filter(likes) : shelf;
    const pool = matching.length ? matching : shelf;
    const best = pool.filter((item) => prestige(item) === wanted);
    const from = best.length ? best : pool.filter((item) => prestige(item) < 2);
    return SWB.duel.fresh(
      kind,
      (from.length ? from : pool).map((item) => item.id),
      random,
    );
  };

  /* la tenue donne le ton */
  const outfits = SWB.duel.botShelf("outfit").filter((item) => OUTFITS[item.id] && (gowns || !GOWNS.has(item.id)));
  const worn = random === Math.random ? recentBots("outfit", outfits.length) : [];
  const badges = outfits.filter((item) => {
    const seams = OUTFITS[item.id];
    return seams.fx === "rank" && seams.tier <= rank && seams.tier >= rank - 1 && !worn.includes(item.id);
  });
  const outfit =
    badges.length && chance(BOT_WARDROBE.badge)
      ? SWB.duel.fresh("outfit", [badges[badges.length - 1].id], random)
      : pick(
          "outfit",
          outfits.filter((item) => OUTFITS[item.id].fx !== "rank"),
        );
  const seams = OUTFITS[outfit];
  const item = ITEM_BY_ID[outfit];
  const tones = outfitTones(outfit);
  const grand = prestige(item) === 2;
  /* une tenue de prestige se porte avec ses pièces assorties */
  const sameSet = (other) => rarityLevel(other) === rarityLevel(item);
  const suits = (other) =>
    grand ? sameSet(other) : !tones.length || !itemTone(other) || tones.includes(itemTone(other));

  const look = { outfit, gloves: pick("gloves", "gloves", suits) };
  const glove = itemTone(ITEM_BY_ID[look.gloves]);
  if (chance(BOT_WARDROBE.aura[rank])) {
    look.aura = pick("aura", "aura", grand ? sameSet : (aura) => itemTone(aura) === (glove || tones[0]), 0.6);
    if (!ITEM_BY_ID[look.aura].style && chance(0.3)) look.aemit = pick("aemit", "aemit");
  }

  /* la tête : masque, chapeau, coiffure ou crâne nu ; certaines tenues ont déjà leur coiffe */
  if (!(seams.mask || seams.hood || seams.xhat || seams.hhat)) {
    const top = random();
    const hair = () => {
      look.hair = pick("top", "hair", grand ? sameSet : null, 0.35);
      const usual = !chance(0.2);
      const colors = ["noir", ...SWB.duel.botShelf("hcolor").map((color) => color.id)].filter((id) => {
        const rarity = rarityLevel(ITEM_BY_ID[id]);
        return rarity <= cap && rarity <= 1 === usual;
      });
      look.hcolor = SWB.duel.fresh("hcolor", colors, random);
    };
    if (top < 0.17) look.mask = pick("top", "mask", grand ? sameSet : null, 0.6);
    else if (top < 0.38) {
      look.head = pick("top", "head");
      if (chance(0.5)) hair();
    } else if (top < 0.9) hair();
  }
  if (!look.mask && chance(0.92)) look.face = pick("face", "face", grand ? sameSet : null, 0.5);

  /* le corps */
  const skins = ITEMS.filter((skin) => skin.cat === "skin" && isOut(skin) && rarityLevel(skin) <= cap);
  const plain = chance(0.88);
  look.skin = SWB.duel.fresh(
    "skin",
    skins.filter((skin) => !skin.price === plain).map((skin) => skin.id),
    random,
  );
  const size = random();
  look.size = size < 0.2 ? "z-petit" : size > 0.78 ? "z-grand" : "z-moyen";
  const body = random();
  look.body = body < 0.22 ? "b-fin" : body > 0.76 ? "b-muscle" : "b-normal";

  /* le bas, les chaussures, ce qu'il porte dans le dos, sa garde */
  if (!seams.pants && !seams.shortcol && !seams.dress && !seams.skirt)
    look.shorts = pick("shorts", "shorts", (shorts) => !itemTone(shorts) || itemTone(shorts) === glove, 0.5);
  if (!seams.long && chance(0.65)) look.shoes = pick("shoes", "shoes");
  if (chance(BOT_WARDROBE.extra[rank])) {
    look.extra = pick("extra", "extra", grand ? null : suits, 0.6);
    if (look.extra === "bandeau" && (look.mask || look.head)) delete look.extra;
  }
  let guard = random();
  look.guard = BOT_GUARDS.find(([id, share]) => (guard -= share) < 0 && isOut(ITEM_BY_ID[id]))?.[0] || "gd-classique";
  if (look.guard === "gd-ui" && rank < 4) look.guard = "gd-classique";
  return look;
};

/* un prénom qu'on n'a pas croisé depuis longtemps */
SWB.duel.botName = function (equip) {
  const gown = GOWNS.has(equip?.outfit);
  return SWB.duel.fresh("name", gown ? BOT_NAMES_HER : [...BOT_NAMES_HER, ...BOT_NAMES_HIM]);
};

/* ----- ses gestes ----- */

SWB.duel.botTaunt = function (moment) {
  const list = BOT_TAUNTS[moment].split(" ").filter((id) => EMOTES[id] && isOut(ITEM_BY_ID[id]));
  return SWB.duel.fresh("taunt", list);
};

/* l'emote qu'il joue quand il gagne : plus il est haut, plus elles sont rares */
SWB.duel.botVictory = function (rank) {
  const cap = rank < 3 ? 3 : rank < 6 ? 4 : 8;
  const list = ITEMS.filter(
    (item) =>
      item.cat === "emote" &&
      EMOTES[item.id] &&
      isOut(item) &&
      !item.fin &&
      !item.prem &&
      !item.needHam &&
      !BOT_SKIPS.has(item.id) &&
      rarityLevel(item) <= cap,
  );
  return SWB.duel.fresh(
    "win",
    list.map((item) => item.id),
  );
};

/* son entrée en scène ; les plus grandes sont pour les hauts rangs */
SWB.duel.botEntrance = function (rank) {
  return SWB.duel.fresh(
    "entree",
    BOT_ENTRANCES.filter((id) => EMOTES[id] && (rank >= 5 || rarityLevel(ITEM_BY_ID[id]) <= 4)),
  );
};

/* le rang d'un adversaire hors ligne, même quand le mode n'en affiche pas */
SWB.duel.botRank = function (fight) {
  if (fight.ranked) return rankIndexOf(fight.ranked.opp);
  if (fight.sg) return rankIndexOf(850 + 110 * (game.sg?.n || 1));
  return Math.min(8, fight.d.rank ?? 3);
};
