/* Onglet Cosmétiques : vedette et promos du jour, rayons, ensembles */

let storeAisle = null; // rayon ouvert (null : la vitrine)
let storeCategory = null; // type choisi dans le rayon
let storeReach = false; // « À ma portée »

const storeItems = (aisle) =>
  ITEMS.filter((item) => isShopItem(item) && (!aisle.cats.length || aisle.cats.includes(item.cat)));

/* ce que le joueur peut payer maintenant : pièces, gemmes ou bon */
const withinReach = (item) => SWB.eco.canPay(SWB.ui.priceOf(item)) || !!SWB.eco.bonFor(item);

const discountOf = (item) => {
  const deal = SWB.ui.dailyShop();
  return deal.star === item.id ? ECO.promo.star : deal.promos.includes(item.id) ? ECO.promo.day : 0;
};
const percent = (value) => "−" + Math.round(value * 100) + " %";

SWB.progress.openAisle = function (id, itemId) {
  shopTab = "store";
  storeAisle = STORE_AISLES.find((aisle) => aisle.id === id) || null;
  storeCategory = null;
  storeReach = false;
  tryOn = armedPurchase = previewEmote = null;
  if (itemId) {
    armedPurchase = itemId;
    SWB.ui.tryOn(ITEM_BY_ID[itemId]);
  }
};

/* « Voir en boutique » depuis une autre page */
SWB.progress.showInStore = function (itemId) {
  const item = ITEM_BY_ID[itemId];
  SWB.progress.openAisle(STORE_AISLES.find((aisle) => aisle.cats.includes(item.cat))?.id, itemId);
  SWB.ui.show("shop");
  requestAnimationFrame(() =>
    [...byId("items").querySelectorAll("[data-id]")]
      .find((element) => element.dataset.id === itemId)
      ?.scrollIntoView({ block: "center" }),
  );
};

/* carte d'article : grande vignette, nom, puis un vrai bouton de prix */
SWB.progress.itemCard = function (item) {
  const [rarityName, rarityColor, tier] = rarityOf(item);
  const price = SWB.ui.priceOf(item);
  const owned = isOwned(item.id);
  const worn = itemState(item).eq;
  const armed = armedPurchase === item.id;
  const bon = !owned && SWB.eco.bonFor(item);
  const poor = !owned && !withinReach(item);
  const tried = tryOn && Object.values(tryOn)[0] === item.id;
  const discount = owned ? 0 : discountOf(item);
  const html = owned
    ? '<span class="priceButton own">' + (worn ? "Porté ✓" : item.cat === "emote" ? "Ajouter" : "Porter") + "</span>"
    : '<span class="priceButton">' +
      (discount ? "<s>" + formatNumber(item.price) + "</s>" : "") +
      SWB.eco.tag(price) +
      "</span>";
  const tag = discount
    ? '<i class="cornerTag cut">' + percent(discount) + "</i>"
    : bon
      ? '<i class="cornerTag bon">Bon</i>'
      : item.cat === "emote" && item.fin
        ? '<i class="cornerTag fin">Fin de combat</i>'
        : "";
  return (
    '<button type="button" class="item storeCard r' +
    tier +
    (worn ? " eq" : "") +
    (armed ? " pend" : "") +
    (tried ? " try" : "") +
    (poor ? " poor" : "") +
    '" data-id="' +
    item.id +
    '" style="--rc:' +
    (tier ? rarityColor : "#8fa0c4") +
    '">' +
    tag +
    '<span class="nm">' +
    item.name +
    '</span><span class="rr">' +
    (tier ? rarityName : "Commun") +
    " · " +
    CATEGORY_SINGULAR[wardrobeCategory(item)] +
    "</span>" +
    html +
    "</button>"
  );
};

/* la vedette : le mannequin la porte, un seul geste pour l'acheter */
SWB.progress.starCard = function (item) {
  const [rarityName, rarityColor] = rarityOf(item);
  const owned = isOwned(item.id);
  return (
    '<button type="button" class="starCard" data-id="' +
    item.id +
    '" style="--rc:' +
    rarityColor +
    '"><span class="starText"><small>Vedette du jour</small><strong>' +
    item.name +
    "</strong><em>" +
    rarityName +
    " · " +
    CATEGORY_SINGULAR[wardrobeCategory(item)] +
    '</em></span><span class="starBuy">' +
    (owned
      ? '<span class="priceButton own">' + (itemState(item).eq ? "Porté ✓" : "Porter") + "</span>"
      : '<u class="starCut">' +
        percent(ECO.promo.star) +
        '</u><span class="priceButton"><s>' +
        formatNumber(item.price) +
        "</s>" +
        SWB.eco.tag(SWB.ui.priceOf(item)) +
        "</span>") +
    "</span></button>"
  );
};

/* fidélité : ce qu'on dépense en pièces finit par rapporter des gemmes */
SWB.progress.loyaltyBar = function () {
  const { coins, gems } = ECO.loyalty;
  const done = Math.min(coins, Math.max(0, +save.fid || 0));
  return (
    '<div class="loyalty"><span><b>Fidélité</b><small>' +
    formatNumber(done) +
    " / " +
    formatNumber(coins) +
    " pièces dépensées</small></span><em>+" +
    gems +
    " " +
    GEM_ICON +
    '</em><i><u style="width:' +
    Math.round((done / coins) * 100) +
    '%"></u></i></div>'
  );
};

SWB.progress.bonBanner = function () {
  const list = [4, 3].filter(bonCount);
  if (!list.length) return "";
  return list
    .map(
      (tier) =>
        '<div class="bonBanner" style="--rc:' +
        BASE_RARITIES[tier][1] +
        '"><b>' +
        bonCount(tier) +
        " × " +
        SWB.catalog.translate(BON_NAMES[tier]) +
        "</b><span>" +
        (tier === 4 ? "Choisis n’importe quel article de la boutique." : "Choisis un article rare ou épique.") +
        "</span></div>",
    )
    .join("");
};

SWB.progress.storeFront = function () {
  const deal = SWB.ui.dailyShop();
  const star = ITEM_BY_ID[deal.star];
  const rolled = !!(save.shopRR && save.shopRR.d === dayKey() && save.shopRR.n);
  const aisles = STORE_AISLES.map((aisle) => {
    const sets = aisle.id === "sets";
    const left = sets
      ? storeSets().filter((itemSet) => itemSet.items.some((item) => !isOwned(item))).length
      : storeItems(aisle).filter((item) => !isOwned(item.id)).length;
    return (
      '<button type="button" class="aisle a-' +
      aisle.id +
      '" data-aisle="' +
      aisle.id +
      '"><canvas data-aisle-thumb="' +
      aisle.id +
      '" width="9" height="8" aria-hidden="true"></canvas><b>' +
      aisle.name +
      "</b><small>" +
      (sets
        ? percent(ECO.promo.set) + " · " + left + (left > 1 ? " ensembles" : " ensemble")
        : left
          ? left + (left > 1 ? " articles" : " article")
          : "Complet ✓") +
      "</small></button>"
    );
  }).join("");
  return (
    SWB.progress.starCard(star) +
    SWB.progress.bonBanner() +
    SWB.progress.loyaltyBar() +
    '<p class="todayhd"><b>Promos du jour</b> · ' +
    SWB.ui.untilMidnight() +
    (rolled ? "" : '<button type="button" class="devall" data-shoprr="1">↻ Changer · gratuit</button>') +
    "</p>" +
    deal.promos.map((id) => SWB.progress.itemCard(ITEM_BY_ID[id])).join("") +
    '<p class="todayhd"><b>Tous les rayons</b></p><div class="aisles">' +
    aisles +
    '</div><p class="storeNote">Ici tu choisis : un article de la boutique ne tombe jamais d’un coffre.</p>' +
    SWB.progress.oddsStrategy()
  );
};

SWB.progress.renderAisle = function (aisle) {
  const back =
    '<div class="aisleHead"><button type="button" class="aisleBack" data-aisle="" aria-label="Retour à la boutique">‹</button><b>' +
    aisle.name +
    "</b>" +
    (aisle.id === "sets"
      ? "<small>" + percent(ECO.promo.set) + " sur ce qui te manque</small>"
      : '<button type="button" class="reach" data-reach aria-pressed="' + storeReach + '">À ma portée</button>') +
    "</div>";
  if (aisle.id === "sets") {
    return (
      back +
      storeSets()
        .map((itemSet) => ({ itemSet, missing: itemSet.items.filter((item) => !isOwned(item)) }))
        .sort((e, t) => !e.missing.length - !t.missing.length)
        .map(({ itemSet, missing }) =>
          SWB.wardrobe.cardHammer(
            itemSet,
            missing,
            SWB.chests.setPrice(itemSet),
            SWB.wardrobe.setWorn(itemSet),
            armedPurchase === "set:" + itemSet.id,
          ),
        )
        .join("")
    );
  }
  const all = storeItems(aisle);
  const cats = aisle.cats.filter((cat) => all.some((item) => item.cat === cat));
  const category = cats.includes(storeCategory) ? storeCategory : null;
  const chips =
    cats.length > 1
      ? '<div class="chipRow setChips"><button type="button" data-store-cat="" aria-pressed="' +
        !category +
        '">Tout</button>' +
        cats
          .map(
            (cat) =>
              '<button type="button" data-store-cat="' +
              cat +
              '" aria-pressed="' +
              (category === cat) +
              '">' +
              CATEGORIES.find((entry) => entry.id === cat).name +
              "</button>",
          )
          .join("") +
        "</div>"
      : "";
  const list = all
    .filter((item) => (!category || item.cat === category) && (!storeReach || (!isOwned(item.id) && withinReach(item))))
    .sort(
      (e, t) =>
        isOwned(e.id) - isOwned(t.id) ||
        discountOf(t) - discountOf(e) ||
        rarityOf(t)[2] - rarityOf(e)[2] ||
        t.price - e.price ||
        e.name.localeCompare(t.name),
    );
  return (
    back +
    chips +
    (list.length
      ? list.map((item) => SWB.progress.itemCard(item)).join("")
      : '<p class="storeNote">Rien à ta portée ici pour l’instant. Encore quelques combats !</p>')
  );
};

/* vignettes des rayons : un article fort de chaque rayon */
SWB.progress.paintAisles = function () {
  const wanted = {
    sets: { outfit: "o-cyber", mask: "m-cyber", gloves: "g-cyber" },
    outfit: { outfit: "o-dragon" },
    gloves: { gloves: "g-feu", shorts: "s-flammes" },
    head: { mask: "m-oni", hair: "flamme" },
    fx: { extra: "ailes-ange", aura: "a-lune" },
    anim: { guard: "gd-philly", outfit: "o-smoking-bord" },
  };
  for (const canvas of byId("items").querySelectorAll("[data-aisle-thumb]")) {
    const id = canvas.dataset.aisleThumb;
    canvas.width = 220;
    canvas.height = 150;
    const rig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, phys: newHairPhysics(), punchK: 0, stance: "center" };
    if (id === "anim" && EMOTES["e-dab"]) {
      rig.emo = { id: "e-dab", t0: game.vt - SWB.emotes.emoteLength("e-dab") * 0.4, loop: true, go: true };
    }
    const u = { head: 56, gloves: 46 }[id] || 34;
    const y = { head: 78, gloves: 44 }[id] || 40;
    SWB.catalog.drawFighter(
      canvas.getContext("2d"),
      rig,
      { x: 110, y: y, u: u, ground: y + u * 3.77 },
      SWB.engine.lookFrom({ ...DEFAULT_SAVE.equip, ...wanted[id] }),
      16,
      true,
    );
  }
};
