/* Vedette et promos du jour */

SWB.emotes.weekKey = function () {
  const date = new Date();
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return dayKey(date);
};

SWB.ui.checkShop = function () {
  const count = Object.keys(save.owned).filter(
    (key) => save.owned[key] && ITEM_BY_ID[key] && ITEM_BY_ID[key].price > 0 && !(save.t3 || {})[key],
  ).length;
  if (count >= 1) {
    SWB.ui.unlock("shop1");
  }
  if (count >= 5) {
    SWB.ui.unlock("shop5");
  }
  if (count >= 15) {
    SWB.ui.unlock("shop15");
  }
  if (count >= 40) {
    SWB.ui.unlock("shop40");
  }
  if (
    Object.keys(save.owned).some(
      (key) => save.owned[key] && ITEM_BY_ID[key] && rarityOf(ITEM_BY_ID[key])[2] === 4 && !(save.t3 || {})[key],
    )
  ) {
    SWB.ui.unlock("legend1");
  }
  if (
    ["hair", "hcolor", "gloves", "shorts", "extra"].every(
      (t) => ITEM_BY_ID[save.equip[t]] && ITEM_BY_ID[save.equip[t]].price > 0 && !(save.t3 || {})[save.equip[t]],
    )
  ) {
    SWB.ui.unlock("style");
  }
};

SWB.ui.chestTier = function () {
  let roll = Math.random();
  for (const [t, s] of CHEST_TIER_ODDS) {
    roll -= s;
    if (roll <= 0) return t;
  }
  return 1;
};

SWB.ui.obsidianRoll = function (e) {
  const items = ITEMS.filter((item) => item.obs && (e || !save.owned[item.id]));
  return items.length && Math.random() < MYTHIC_ODDS ? items[Math.floor(Math.random() * items.length)] : null;
};

SWB.ui.passChest = function (chest) {
  {
    const obsidianRoll = SWB.ui.obsidianRoll();
    if (obsidianRoll) return obsidianRoll;
  }
  const items = ITEMS.filter((item) => isChestItem(item) && !save.owned[item.id] && rarityOf(item)[2] >= 3);
  if (!items.length) return null;
  const list = items.filter((item) => rarityOf(item)[2] === 4);
  const list2 = items.filter((item) => rarityOf(item)[2] === 3);
  const count = chest === "leg" || !list2.length || (list.length && Math.random() < 0.25);
  if (chest === "leg" && !list.length) return null;
  const l = count && list.length ? list : list2.length ? list2 : list;
  return l[Math.floor(Math.random() * l.length)];
};

SWB.ui.mysteryItem = function (entry) {
  return !!entry && isHammerPiece(entry) && !isOwned(entry.id) && !carmoBeaten() && !SWB.ui.hasLabAccess();
};

SWB.ui.pathMenu = function (item) {
  return item.id === "en-sentence"
    ? "Réunis le smoking de la mort, le sourire écarlate et le marteau."
    : (carmoBeaten() ? "Carmoniaque vaincu. " : "Bats Carmoniaque. ") +
        "Tirage en coffre hémorragique de niveau " +
        (item.hemoLv || 23) +
        " ou plus.";
};

/* une vedette épique ou légendaire et quatre promos, tirées de la date : les mêmes toute la journée */
SWB.ui.dailyShop = function () {
  const date = dayKey();
  const roll = save.shopRR && save.shopRR.d === date ? save.shopRR.n : 0;
  const deal = save.deal66;
  if (
    deal?.date === date &&
    deal.roll === roll &&
    deal.promos?.length === 4 &&
    [deal.star, ...deal.promos].every((id) => isShopItem(ITEM_BY_ID[id]))
  )
    return deal;
  const random = SWB.combat.mulberry32(+date.replace(/-/g, "") * 7 + 3 + roll * 7919);
  const seen = new Set(deal ? [deal.star, ...(deal.promos || [])] : []);
  const items = ITEMS.filter(isShopItem);
  const cats = new Set();
  /* d'abord ce qui manque au joueur, puis du neuf, puis un autre rayon */
  const pick = (match) => {
    let best = null;
    let bestScore = -1;
    for (const item of items) {
      if (!match(item) || item === best) continue;
      const score =
        random() * 2 + (isOwned(item.id) ? 0 : 12) + (seen.has(item.id) ? 0 : 5) + (cats.has(item.cat) ? 0 : 3);
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    items.splice(items.indexOf(best), 1);
    cats.add(best.cat);
    return best.id;
  };
  const visible = ["outfit", "gloves", "aura", "extra", "mask", "head"];
  const star = pick((item) => rarityOf(item)[2] >= 3 && visible.includes(item.cat));
  const promos = [2, 3, 1, 2].map((tier) => pick((item) => rarityOf(item)[2] === tier));
  save.deal66 = { date: date, roll: roll, star: star, promos: promos };
  SWB.engine.writeSave(save);
  return save.deal66;
};

SWB.ui.priceOf = function (item) {
  const deal = SWB.ui.dailyShop();
  const cut = deal.star === item.id ? ECO.promo.star : deal.promos.includes(item.id) ? ECO.promo.day : 0;
  return cut ? SWB.eco.round(item.price * (1 - cut)) : item.price;
};
