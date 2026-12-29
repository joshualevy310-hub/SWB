/* Onglet Cosmétiques : la boutique du jour, les clés et la fidélité */

/* ce que le joueur peut payer maintenant : pièces, gemmes ou bon */
const withinReach = (item) => SWB.eco.canPay(SWB.ui.priceOf(item)) || !!SWB.eco.bonFor(item);

const percent = (value) => "−" + Math.round(value * 100) + " %";

/* « Voir en boutique » depuis une autre page */
SWB.progress.showInStore = function (itemId) {
  shopTab = "store";
  previewEmote = null;
  armedPurchase = itemId;
  SWB.ui.tryOn(ITEM_BY_ID[itemId]);
  SWB.ui.show("shop");
  requestAnimationFrame(() => {
    const cards = [...byId("items").querySelectorAll("[data-id]")];
    /* l'article peut n'être vendu que dans l'ensemble du jour */
    const card = cards.find((element) => element.dataset.id === itemId) || byId("items").querySelector(".setCard");
    card?.scrollIntoView({ block: "center" });
  });
};

/* carte d'article : grande vignette, nom, puis un vrai bouton de prix */
SWB.progress.itemCard = function (item) {
  const [rarityName, rarityColor, tier] = rarityOf(item);
  const owned = isOwned(item.id);
  const worn = itemState(item).eq;
  const armed = armedPurchase === item.id;
  const bon = !owned && SWB.eco.bonFor(item);
  const poor = !owned && !withinReach(item);
  const tried = tryOn && Object.values(tryOn)[0] === item.id;
  const html = owned
    ? '<span class="priceButton own">' + (worn ? "Porté ✓" : item.cat === "emote" ? "Ajouter" : "Porter") + "</span>"
    : '<span class="priceButton">' + SWB.eco.tag(SWB.ui.priceOf(item)) + "</span>";
  const tag = owned
    ? '<i class="cornerTag mine">À toi</i>'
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
    '<span class="kind"> · ' +
    CATEGORY_SINGULAR[wardrobeCategory(item)] +
    "</span></span>" +
    html +
    "</button>"
  );
};

/* la vedette : le mannequin la porte, un seul geste pour l'acheter */
SWB.progress.starCard = function (item) {
  const [rarityName, rarityColor, tier] = rarityOf(item);
  const { cut } = SWB.ui.dailyShop();
  const owned = isOwned(item.id);
  const note = SWB.wardrobe.noteWardrobe(item);
  return (
    '<button type="button" class="starCard r' +
    tier +
    (tryOn && Object.values(tryOn)[0] === item.id ? " try" : "") +
    '" data-id="' +
    item.id +
    '" style="--rc:' +
    rarityColor +
    '"><span class="starText"><small>Vedette du jour</small><strong>' +
    item.name +
    '</strong><em class="rarityBadge">' +
    rarityName +
    "</em>" +
    (note ? "<span>" + note + "</span>" : "") +
    '</span><span class="starBuy">' +
    (owned
      ? '<span class="priceButton own">' + (itemState(item).eq ? "Porté ✓" : "Porter") + "</span>"
      : (cut ? '<u class="starCut">' + percent(cut) + "</u>" : "") +
        '<span class="priceButton">' +
        (cut ? "<s>" + formatNumber(item.price) + "</s>" : "") +
        SWB.eco.tag(SWB.ui.priceOf(item)) +
        "</span>") +
    "</span></button>"
  );
};

/* l'ensemble du jour : toutes ses pièces d'un coup, moins cher */
SWB.progress.setCard = function (itemSet) {
  const missing = itemSet.items.filter((id) => !isOwned(id));
  const full = missing.reduce((total, id) => total + ITEM_BY_ID[id].price, 0);
  const tier = Math.max(...itemSet.items.map((id) => rarityOf(ITEM_BY_ID[id])[2]));
  return (
    '<button type="button" class="setCard' +
    (tryOn?.__n === itemSet.name ? " try" : "") +
    '" data-set="' +
    itemSet.id +
    '" style="--rc:' +
    BASE_RARITIES[tier][1] +
    '"><img alt="" src="' +
    SWB.chests.setThumb(itemSet) +
    '"><span class="setText"><strong>' +
    itemSet.name.replace("Ensemble ", "") +
    "</strong>" +
    itemSet.items
      .map((id) => {
        const item = ITEM_BY_ID[id];
        return (
          '<span class="' +
          (isOwned(id) ? "got" : "") +
          '" style="--pc:' +
          rarityOf(item)[1] +
          '"><i></i>' +
          CATEGORY_SINGULAR[wardrobeCategory(item)] +
          " · " +
          item.name +
          "</span>"
        );
      })
      .join("") +
    (missing.length
      ? '<span class="priceButton"><s>' +
        formatNumber(full) +
        "</s>" +
        SWB.eco.tag(SWB.chests.setPrice(itemSet)) +
        "</span>"
      : '<span class="priceButton own">' + (SWB.wardrobe.setWorn(itemSet) ? "Porté ✓" : "Porter") + "</span>") +
    "</span>" +
    (missing.length ? '<i class="cornerTag cut">' + percent(ECO.shop.set) + "</i>" : "") +
    "</button>"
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
  const list = [4, 3, 2].filter(bonCount);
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
        (tier === 4
          ? "Choisis un article rare, épique ou légendaire du jour."
          : tier === 3
            ? "Choisis un article rare ou épique du jour."
            : "Choisis un article rare du jour.") +
        "</span></div>",
    )
    .join("");
};

/* les clés : la seule façon d'ouvrir un coffre plus tôt */
SWB.progress.keyShelf = function () {
  const { minutes, price, packs } = ECO.key;
  return (
    '<section class="keyShelf"><header><i>' +
    KEY_ICON +
    "</i><span><b>Clés de coffre</b><small>Une clé avance un coffre de " +
    minutes +
    " min.</small></span><em>" +
    formatNumber(save.keys || 0) +
    " à toi</em></header><div>" +
    packs
      .map(
        ([count, cost], index) =>
          '<button type="button" data-key-pack="' +
          index +
          '">' +
          (cost < count * price ? '<u class="packBonus">' + percent(1 - cost / (count * price)) + "</u>" : "") +
          "<b>" +
          count +
          (count > 1 ? " clés" : " clé") +
          '</b><span class="priceButton">' +
          SWB.eco.tag(cost) +
          "</span></button>",
      )
      .join("") +
    "</div></section>"
  );
};

SWB.progress.buyKeys = function (index) {
  const [count, cost] = ECO.key.packs[index] || [];
  if (!count) return;
  SWB.eco.pay(
    cost,
    {
      kind: "Coffres",
      title: count + (count > 1 ? " clés de coffre" : " clé de coffre"),
      note: "Chaque clé avance un coffre de " + ECO.key.minutes + " min.",
      label: "Clés",
      color: "#ffd76a",
    },
    () => {
      save.keys = (save.keys || 0) + count;
      SWB.engine.persist();
      SFX.buy();
      SWB.ui.toast("+" + count + (count > 1 ? " clés" : " clé"), "Utilise-les sur tes coffres", "Boutique");
      SWB.ui.hud();
      SWB.progress.renderShop();
    },
  );
};

SWB.progress.storeFront = function () {
  const deal = SWB.ui.dailyShop();
  const itemSet = ITEM_SETS.find((entry) => entry.id === deal.set);
  const shelves = SHOP_ROWS.map((row) => {
    const list = deal.items.map((id) => ITEM_BY_ID[id]).filter((item) => row.cats.includes(item.cat));
    return list.length
      ? '<h3 class="shelfName">' +
          row.name +
          '</h3><div class="shelf n' +
          row.count +
          " " +
          row.id +
          '">' +
          list.map((item) => SWB.progress.itemCard(item)).join("") +
          "</div>"
      : "";
  });
  if (itemSet) {
    shelves.splice(2, 0, '<h3 class="shelfName">L’ensemble du jour</h3>' + SWB.progress.setCard(itemSet));
  }
  return (
    SWB.progress.starCard(ITEM_BY_ID[deal.star]) +
    SWB.progress.bonBanner() +
    '<p class="todayhd"><b>Ta boutique du jour</b><span class="shopClock">Change dans ' +
    SWB.ui.untilMidnight() +
    "</span></p>" +
    shelves.join("") +
    SWB.progress.keyShelf() +
    SWB.progress.loyaltyBar() +
    SWB.progress.oddsStrategy()
  );
};
