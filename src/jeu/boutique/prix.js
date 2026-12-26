/* Prix et paiement (pièces, gemmes) */

/* `chestSlot` : un coffre de mode ne pioche que dans ses rayons */
const chestPool = (chestSlot) =>
  ITEMS.filter(
    (item) =>
      (item.src === "day" || item.src === "week" || item.src === "chest") &&
      !item.ghost &&
      !item.obs &&
      !item.retired &&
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
  const items = ITEMS.filter(o);
  const list = items.filter((item) => !save.owned[item.id]);
  const list2 = list.length ? list : items;
  return list2.length
    ? (list2.reduce((total, item) => total + item.price, 0) / list2.length) * (list.length ? 1 : ECO.dup)
    : 0;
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
              : s.chest
                ? SWB.eco.tierMean(s.chest === "leg" ? 4 : 3)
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
    Math.round((SWB.eco.passValue(passSeason1) - passSeason1.price) / passSeason1.tiers.length / 50) * 50,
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

/* les moyens de payer un prix : pièces, gemmes, ou les deux */
SWB.eco.ways = function (coins, claim) {
  const coins2 = Math.max(0, save.coins || 0);
  const diamonds = Math.max(0, save.diamonds || 0);
  const gemsFor2 = gemsFor(coins);
  const list = [{ k: "coins", coins: coins, gems: 0, ok: coins2 >= coins }];
  const gemsFor3 = gemsFor(coins - coins2);
  const coins3 = coins - gemsFor3 * ECO.gem;
  if (!claim && coins2 < coins && coins3 > 0 && coins2 > 0 && diamonds > 0) {
    list.push({ k: "mix", coins: coins3, gems: gemsFor3, ok: diamonds >= gemsFor3 });
  }
  list.push({ k: "gems", coins: 0, gems: gemsFor2, ok: diamonds >= gemsFor2 });
  return list;
};

const COIN_ICON = '<i class="coin" aria-hidden="true"></i>';

/* feuille d'achat unique : le même geste pour tout ce qui se paie */
SWB.eco.pay = function (coins, e, t) {
  if (SWB.eco.free() || coins <= 0) {
    t({ k: "free", coins: 0, gems: 0 });
    return;
  }
  byId("paySheet")?.remove();
  const element = document.createElement("dialog");
  const ways = SWB.eco.ways(coins, e.claim);
  const a = ways.some((way) => way.ok);
  const l = (r) =>
    (r.coins ? COIN_ICON + "<b>" + formatNumber(r.coins) + "</b>" : "") +
    (r.coins && r.gems ? "<u>+</u>" : "") +
    (r.gems ? GEM_ICON + "<b>" + formatNumber(r.gems) + "</b>" : "");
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
          l(way) +
          "</span><small>" +
          (way.ok
            ? { coins: "Payer en pièces", gems: "Payer en gemmes", mix: "Compléter en gemmes" }[way.k]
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
    (a ? "" : '<p class="paylow">Gagne des combats, ouvre tes coffres et finis tes défis du jour pour compléter.</p>') +
    '<button class="ghost" value="x">Annuler</button></form>';
  element.addEventListener("click", (event) => {
    const target = event.target.closest("[data-way]");
    if (event.target === element) return element.close();
    if (!target || target.disabled || element.dataset.done) return;
    const way = ways.find((way) => way.k === target.dataset.way);
    if (!way || (save.coins || 0) < way.coins || (save.diamonds || 0) < way.gems) return element.close();
    element.dataset.done = "1";
    if (way.coins) {
      SWB.progress.recordTransaction(-way.coins, e.label, "coins", e.claim || null);
    }
    if (way.gems) {
      SWB.progress.recordTransaction(-way.gems, e.label, "diamonds", e.claim || null);
    }
    element.close();
    t(way);
    SWB.engine.persist();
    SWB.ui.hud();
  });
  element.addEventListener("close", () => {
    element.remove();
    return e.cancel && !element.dataset.done && e.cancel();
  });
  document.body.append(element);
  element.showModal();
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

/* onglet Gemmes de la boutique */
SWB.eco.gemsHTML = function () {
  const o = (e) => "<li>" + e + "</li>";
  return (
    '<div class="gemhd">' +
    GEM_ICON +
    "<b>" +
    formatNumber(save.diamonds || 0) +
    "</b><span>gemmes</span><p>1 gemme = " +
    ECO.gem +
    ' pièces, partout dans le jeu.</p></div><p class="todayhd">Packs de gemmes</p><div class="packs">' +
    ECO.packs
      .map(
        (pack, index) =>
          '<button type="button" class="pack p' +
          index +
          '" disabled><i>' +
          GEM_ICON.repeat(Math.min(5, index + 1)) +
          "</i><b>" +
          formatNumber(pack) +
          "</b><small>= " +
          formatNumber(pack * ECO.gem) +
          " pièces</small><em>Bientôt</em></button>",
      )
      .join("") +
    '</div><p class="todayhd">En gagner en jouant</p><ul class="gemli">' +
    o("<span>Paliers du Pass+</span><b>" + GEM_ICON + "1</b>") +
    o("<span>Tous les 5 paliers du Pass+</span><b>" + GEM_ICON + "5</b>") +
    o("<span>Tous les 25 niveaux de fans</span><b>" + GEM_ICON + "10</b>") +
    '</ul><p class="todayhd">À quoi elles servent</p><div class="gemuse">' +
    ["Boutique", "Ensembles", "Coffre mystère", "Ouvrir un coffre", "Palier de pass", "Pass+", "Sangsue", "Trésorerie"]
      .map((e) => "<span>" + e + "</span>")
      .join("") +
    "</div>"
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
