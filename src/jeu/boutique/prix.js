/* Prix et paiement (pièces, gemmes) */

/* `chestSlot` : un coffre de mode ne pioche que dans ses rayons */
const chestPool = (chestSlot) =>
  ITEMS.filter(
    (item) =>
      (isChestItem(item) || (chestSlot?.t === "epique" && isShopItem(item))) &&
      (!isModeChest(chestSlot) || MODE_CHEST_THEMES[chestSlot.t].includes(item.cat)),
  );

const gemsFor = (coins) => Math.ceil(coins / ECO.gem);

/* prix moyen d'un cosmétique tiré à ce palier, avec la collection actuelle du joueur */
SWB.eco.tierValue = function (o, e, chestSlot) {
  const chestPool2 = chestPool(chestSlot).filter((l) => rarityOf(l)[2] === o);
  let s = 0;
  let n = 0;
  let a = 0;
  let l = 0;
  for (const r of chestPool2) {
    const d = 1 / Math.max(20, r.price || 20);
    if (save.owned[r.id]) {
      a += d;
      l += d * r.price;
    } else {
      s += d;
      n += d * r.price;
    }
  }
  const r = s ? n / s : 0;
  const d = a ? l / a : 0;
  if (e) return s ? r : d * ECO.dup;
  if (!s) return d * ECO.dup;
  const f = s / (s + a);
  return f * r + (1 - f) * (0.6 * r + 0.4 * ECO.dup * d);
};

/* compensation quand un tirage inédit est impossible : la même part qu'un doublon */
SWB.eco.missing = function (chestSlot) {
  const chestOdds = SWB.chests.chestOdds(chestSlot);
  const minimumRarity = Math.max(1, SWB.chests.minimumRarity(chestSlot));
  let s = 0;
  for (let i = 1; i <= 4; i++) {
    s += (chestOdds[i - 1] / 100) * SWB.eco.tierMean(Math.max(i, minimumRarity), chestSlot);
  }
  return Math.max(10, Math.round((s * ECO.dup) / 10) * 10);
};

SWB.eco.tierMean = function (o, chestSlot) {
  const chestPool2 = chestPool(chestSlot).filter((s) => rarityOf(s)[2] === o);
  let t = 0;
  for (const s of chestPool2) {
    t += 1 / Math.max(20, s.price || 20);
  }
  return chestPool2.length ? chestPool2.length / t : 0;
};

/* objet garanti « inédit d'abord » (obsidienne, hémorragique) : plein prix tant qu'il en manque, sinon un doublon */
SWB.eco.meanPrice = function (o) {
  const items = ITEMS.filter((item) => isOut(item) && o(item));
  const list = items.filter((item) => !save.owned[item.id]);
  const list2 = list.length ? list : items;
  return list2.length
    ? (list2.reduce((total, item) => total + item.price, 0) / list2.length) * (list.length ? 1 : ECO.dup)
    : 0;
};

/* prix moyen d'un article de boutique de cette rareté : la valeur d'un bon */
SWB.eco.shopMean = function (tier) {
  const items = ITEMS.filter((item) => isShopItem(item) && rarityOf(item)[2] === tier);
  return items.length ? items.reduce((total, item) => total + item.price, 0) / items.length : 0;
};

/* un palier de pass : tout acheter (Pass+ et paliers) coûte la valeur exacte de tout le contenu */
SWB.eco.passValue = function (passSeason1) {
  const e = (s) =>
    s
      ? s.item
        ? ITEM_BY_ID[s.item].price
        : s.coins ||
          (s.keys
            ? s.keys * 120
            : s.cry
              ? s.cry * 950
              : s.bon
                ? SWB.eco.shopMean(s.bon)
                : s.gems
                  ? s.gems * ECO.gem
                  : s.box
                    ? 550
                    : s.arena
                      ? 600
                      : 0)
      : 0;
  const count = passSeason1.tiers.length;
  return passSeason1.tiers.reduce(
    (total, n, a) =>
      total + e(n.f) + e(n.p) + passStepWeight(a + 1) * ECO.gem + ((a + 1) % 5 ? 0 : 120 * (a + 1 === count ? 5 : 1)),
    0,
  );
};

SWB.eco.tierPrice = (passSeason1) =>
  (passSeason1.tierPrice ??= Math.max(
    300,
    Math.round((SWB.eco.passValue(passSeason1) - passSeason1.gems * ECO.gem) / passSeason1.tiers.length / 50) * 50,
  ));

/* valeur moyenne d'un coffre en pièces : pièces + cosmétiques au prix de la boutique */
SWB.eco.chestValue = function (chestSlot) {
  if (!chestSlot) return 0;
  const chestCoinRange = SWB.chests.chestCoinRange(chestSlot);
  const t = chestSlot.off ? 0.5 : 1;
  const meanPrice = SWB.eco.meanPrice((l) => l.obs);
  if (chestSlot.t === "or") return chestCoinRange[0] + (chestCoinRange[1] - chestCoinRange[0]) * 0.25;
  let n = (chestCoinRange[0] + chestCoinRange[1]) / 2;
  if (chestSlot.t === "obsidienne") return n + meanPrice;
  n += (HEMO_ODDS[chestSlot.t] || 0) * t * meanPrice + (HEMO_ODDS_BASE[chestSlot.t] || 0) * t * (meanPrice / 4);
  if (chestSlot.t === "hemo") {
    n +=
      sangsueHemoOdds(chestSlot.lv || 1) *
      SWB.eco.meanPrice((l) => l.hemo && !l.noDrop && (l.hemoLv || 0) <= (chestSlot.lv || 1));
  }
  const chestCount = SWB.chests.chestCount(chestSlot) || [1, 1];
  const l = (chestCount[0] + chestCount[1]) / 2;
  const chestOdds = SWB.chests.chestOdds(chestSlot);
  const minimumRarity = SWB.chests.minimumRarity(chestSlot);
  const f = SPECIAL_CHESTS[chestSlot.t] ? 1 : 0;
  const u = [1, 2, 3, 4].map((c) => SWB.eco.tierValue(c, f, chestSlot));
  const p = (c) => chestOdds.reduce((total, g, b) => total + (g / 100) * u[Math.max(b + 1, c) - 1], 0);
  return n + p(minimumRarity) + (l - 1) * p(0);
};

SWB.eco.chestFallback = (chest) => SWB.eco.round(SWB.eco.tierMean(chest === "leg" ? 4 : 3) * ECO.dup);

/* valeur moyenne d'un coffre mystère gagné en duel */
SWB.eco.mysteryValue = function (o, off) {
  return CHEST_ORDER.reduce(
    (total, s) => total + (CHESTS[s][2] / 100) * SWB.eco.chestValue({ t: s, rk: o || 0, off: off }),
    0,
  );
};

SWB.eco.round = (o) => Math.max(ECO.gem, Math.round(o / ECO.gem) * ECO.gem);

SWB.eco.reservePrice = (o) =>
  SWB.eco.round(isModeChest(o) ? SWB.eco.chestValue(o) : SWB.eco.mysteryValue(o?.rk, o?.off));

SWB.eco.free = () => !!(net.dev || modFreeShop());

SWB.eco.canPay = (o) => SWB.eco.free() || (save.coins || 0) + (save.diamonds || 0) * ECO.gem >= o;

/* ----- bons et fidélité ----- */
const BON_NAMES = { 2: "Bon rare", 3: "Bon épique", 4: "Bon légendaire" };
const bonCount = (tier) => Math.max(0, Math.trunc(+save.bons?.[tier]) || 0);

SWB.eco.giveBon = function (tier) {
  save.bons = { ...save.bons, [tier]: bonCount(tier) + 1 };
};

/* le plus petit bon qui paie cet article (un bon ne se gâche pas sur un article commun) */
SWB.eco.bonFor = (item) =>
  [2, 3, 4].find((tier) => rarityOf(item)[2] >= 2 && rarityOf(item)[2] <= tier && bonCount(tier));

/* fidélité : seules les pièces dépensées en cosmétiques comptent */
SWB.eco.loyalty = function (coins) {
  const total = Math.max(0, +save.fid || 0) + coins;
  const steps = Math.floor(total / ECO.loyalty.coins);
  save.fid = total - steps * ECO.loyalty.coins;
  if (steps) {
    SWB.progress.recordTransaction(steps * ECO.loyalty.gems, "Fidélité", "diamonds");
    setTimeout(
      () => SWB.ui.toast("+" + steps * ECO.loyalty.gems + " gemmes", "Carte de fidélité remplie", "Fidélité"),
      700,
    );
  }
};

/* les moyens de payer un prix : bon, pièces, gemmes, ou pièces et gemmes */
SWB.eco.ways = function (coins, { claim, gemsOnly, bon } = {}) {
  const coins2 = Math.max(0, save.coins || 0);
  const diamonds = Math.max(0, save.diamonds || 0);
  if (gemsOnly) return [{ k: "gems", coins: 0, gems: gemsOnly, ok: diamonds >= gemsOnly }];
  const gemsFor2 = gemsFor(coins);
  const list = bon ? [{ k: "bon", coins: 0, gems: 0, bon: bon, ok: bonCount(bon) > 0 }] : [];
  list.push({ k: "coins", coins: coins, gems: 0, ok: coins2 >= coins });
  const gemsFor3 = gemsFor(coins - coins2);
  const coins3 = coins - gemsFor3 * ECO.gem;
  if (!claim && coins2 < coins && coins3 > 0 && coins2 > 0 && diamonds > 0) {
    list.push({ k: "mix", coins: coins3, gems: gemsFor3, ok: diamonds >= gemsFor3 });
  }
  list.push({ k: "gems", coins: 0, gems: gemsFor2, ok: diamonds >= gemsFor2 });
  return list;
};

const COIN_ICON = '<i class="coin" aria-hidden="true"></i>';

/* feuille d'achat unique : le même geste pour tout ce qui se paie.
   `gemsOnly` : prix en gemmes seulement · `bon` : bon utilisable · `loyal` : compte pour la fidélité */
SWB.eco.pay = function (coins, e, t) {
  if (SWB.eco.free() || (coins <= 0 && !e.gemsOnly)) {
    t({ k: "free", coins: 0, gems: 0 });
    return;
  }
  byId("paySheet")?.remove();
  const element = document.createElement("dialog");
  const ways = SWB.eco.ways(coins, e);
  const payable = ways.some((way) => way.ok);
  const price = (way) =>
    way.bon
      ? "<b>" + SWB.catalog.translate(BON_NAMES[way.bon]) + "</b>"
      : (way.coins ? COIN_ICON + "<b>" + formatNumber(way.coins) + "</b>" : "") +
        (way.coins && way.gems ? "<u>+</u>" : "") +
        (way.gems ? GEM_ICON + "<b>" + formatNumber(way.gems) + "</b>" : "");
  const missing = e.gemsOnly
    ? '<p class="paylow">Il te manque ' + formatNumber(Math.max(0, e.gemsOnly - (save.diamonds || 0))) + " gemmes.</p>"
    : '<p class="paylow">Gagne des combats, ouvre tes coffres et finis tes défis du jour pour compléter.</p>';
  element.id = "paySheet";
  element.setAttribute("aria-label", SWB.catalog.translate("Payer"));
  if (e.color) {
    element.style.setProperty("--pc", e.color);
  }
  element.innerHTML =
    '<form method="dialog"><header><small>' +
    escapeHtml(e.kind || "Achat") +
    "</small><h2>" +
    escapeHtml(e.title) +
    "</h2>" +
    (e.note ? "<p>" + escapeHtml(e.note) + "</p>" : "") +
    '</header><div class="payw">' +
    ways
      .map(
        (way) =>
          '<button type="button" class="payb ' +
          way.k +
          '" data-way="' +
          way.k +
          '" ' +
          (way.ok ? "" : "disabled") +
          "><span>" +
          price(way) +
          "</span><small>" +
          (way.ok
            ? {
                bon: "Utiliser mon bon",
                coins: "Payer en pièces",
                gems: "Payer en gemmes",
                mix: "Compléter en gemmes",
              }[way.k]
            : "Solde insuffisant") +
          "</small></button>",
      )
      .join("") +
    '</div><p class="payhave"><span>Ton solde</span>' +
    COIN_ICON +
    "<b>" +
    formatNumber(save.coins || 0) +
    "</b>" +
    GEM_ICON +
    "<b>" +
    formatNumber(save.diamonds || 0) +
    "</b></p>" +
    (payable ? "" : missing) +
    (e.gemsOnly && !payable
      ? '<button type="button" class="payb gems" data-go-gems><span>' +
        GEM_ICON +
        "</span><small>Comment avoir des gemmes</small></button>"
      : "") +
    '<button class="ghost" value="x">Annuler</button></form>';
  element.addEventListener("click", (event) => {
    if (event.target === element) return element.close();
    if (event.target.closest("[data-go-gems]")) {
      element.close();
      openGems();
      return;
    }
    const target = event.target.closest("[data-way]");
    if (!target || target.disabled || element.dataset.done) return;
    const way = ways.find((way) => way.k === target.dataset.way);
    if (!way || (save.coins || 0) < way.coins || (save.diamonds || 0) < way.gems || (way.bon && !bonCount(way.bon)))
      return element.close();
    element.dataset.done = "1";
    if (way.bon) {
      save.bons = { ...save.bons, [way.bon]: bonCount(way.bon) - 1 };
    }
    if (way.coins) {
      SWB.progress.recordTransaction(-way.coins, e.label, "coins", e.claim || null);
    }
    if (way.gems) {
      SWB.progress.recordTransaction(-way.gems, e.label, "diamonds", e.claim || null);
    }
    element.close();
    t(way);
    if (e.loyal && way.coins) {
      SWB.eco.loyalty(way.coins);
    }
    SWB.engine.persist();
    SWB.ui.hud();
    if (e.loyal && !byId("shop").hidden) {
      SWB.progress.renderShop();
    }
  });
  element.addEventListener("close", () => {
    element.remove();
    return e.cancel && !element.dataset.done && e.cancel();
  });
  document.body.append(element);
  element.showModal();
};

/* prix de plusieurs clés, avec les lots de la boutique quand ils sont plus avantageux */
SWB.eco.keysPrice = (count) => {
  let total = 0;
  for (const [size, cost] of [...ECO.key.packs].reverse()) {
    total += Math.floor(count / size) * cost;
    count %= size;
  }
  return total;
};

/* prix affiché : pièces, et l'équivalent en gemmes */
SWB.eco.tag = (coins) =>
  COIN_ICON + formatNumber(coins) + '<span class="orgem">' + GEM_ICON + formatNumber(gemsFor(coins)) + "</span>";

const openGems = () => {
  SWB.engine.audio();
  previewEmote = tryOn = armedPurchase = previewSet = null;
  shopTab = "gems";
  SWB.ui.show("shop");
};

/* onglet Gemmes : les packs, puis comment en gagner */
SWB.eco.gemsHTML = function () {
  const row = (text, gems) => "<li><span>" + text + "</span><b>" + GEM_ICON + gems + "</b></li>";
  const free = activePass.tiers.reduce((total, tier) => total + (tier.f.gems || 0), 0);
  const open = !activePass.soon;
  const plus = open && !activePass.free;
  return (
    '<div class="gemhd">' +
    GEM_ICON +
    "<b>" +
    formatNumber(save.diamonds || 0) +
    "</b><span>gemmes</span><p>Avec les gemmes : n’importe quel article, des clés ou des pièces.</p></div>" +
    (plus
      ? '<button type="button" class="passTeaser" data-open-pass><i>' +
        GEM_ICON.repeat(3) +
        "</i><span><b>Pass+</b><small>" +
        escapeHtml(activePass.name) +
        "</small></span><em>" +
        GEM_ICON +
        ECO.passGems +
        "</em></button>"
      : "") +
    '<p class="todayhd"><b>Packs de gemmes</b></p><div class="packs">' +
    ECO.packs
      .map(
        (pack, index) =>
          '<button type="button" class="pack p' +
          index +
          '" disabled><i>' +
          GEM_ICON.repeat(Math.min(5, index + 1)) +
          "</i><b>" +
          formatNumber(pack) +
          "</b><em>Bientôt</em></button>",
      )
      .join("") +
    '</div><p class="todayhd"><b>En gagner en jouant</b></p><ul class="gemli">' +
    (open ? row(plus ? "Pass gratuit" : activePass.name, free) : "") +
    row("Fidélité, toutes les 1 000 pièces dépensées", ECO.loyalty.gems) +
    row("Tous les 25 niveaux de fans", 10) +
    (plus ? row("Paliers du Pass+", 1) + row("Tous les 5 paliers du Pass+", 5) : "") +
    "</ul>"
  );
};

/* onglet Pièces : on change des gemmes en pièces, jamais l'inverse */
SWB.eco.coinsHTML = function () {
  const row = (text, value) => "<li><span>" + text + "</span><b>" + value + "</b></li>";
  const base = ECO.exchange[0][1] / ECO.exchange[0][0];
  return (
    '<div class="gemhd coinhd">' +
    COIN_ICON +
    "<b>" +
    formatNumber(save.coins || 0) +
    "</b><span>pièces</span><p>Change tes gemmes en pièces. Plus tu en changes, plus tu en reçois.</p></div>" +
    '<div class="packs coinPacks">' +
    ECO.exchange
      .map(([gems, coins], index) => {
        const bonus = Math.round((coins / gems / base - 1) * 100);
        return (
          '<button type="button" class="pack coinPack p' +
          index +
          '" data-exchange="' +
          index +
          '">' +
          (bonus > 0 ? '<u class="packBonus">+' + bonus + " %</u>" : "") +
          "<i>" +
          COIN_ICON.repeat(Math.min(5, index + 1)) +
          "</i><b>" +
          formatNumber(coins) +
          "</b><small>pièces</small><em>" +
          GEM_ICON +
          gems +
          "</em></button>"
        );
      })
      .join("") +
    '</div><p class="todayhd"><b>En gagner en jouant</b></p>' +
    SWB.progress.videoButtonReward("coins", "+" + ECO.video + " pièces") +
    '<ul class="gemli coinli">' +
    row("Une heure de combat", ECO.combat.base + " à " + (ECO.combat.base + ECO.combat.win)) +
    row("Coffre d’or", ECO.chestCoins.or.join(" à ")) +
    row("Un doublon", "50 %") +
    (activePass.soon
      ? ""
      : row(
          activePass.free ? activePass.name : "Pass gratuit",
          activePass.tiers.reduce((total, tier) => total + (tier.f.coins || 0), 0),
        )) +
    "</ul>"
  );
};

SWB.eco.exchange = function (index) {
  const pack = ECO.exchange[index];
  if (!pack) return;
  const [gems, coins] = pack;
  SWB.eco.pay(
    0,
    {
      kind: "Échange",
      title: formatNumber(coins) + " " + SWB.catalog.translate("pièces"),
      note: "L’échange est définitif.",
      label: "Échange de gemmes",
      color: "#f2c14e",
      gemsOnly: gems,
    },
    (way) => {
      if (way.k === "free") return;
      SWB.progress.recordTransaction(coins, "Échange de gemmes");
      SWB.engine.persist();
      SFX.buy();
      SWB.ui.toast("+" + formatNumber(coins) + " pièces", "Échange réussi", "Boutique");
      SWB.ui.hud();
      SWB.progress.renderShop();
    },
  );
};

const modFreeShop = () => {
  try {
    return !!(save.modAcc && modEconomy().free);
  } catch {
    return false;
  }
};

const priceCategory = (item) => (item.cat === "outfit" && isTopOnly(item) ? "top" : item.cat);
