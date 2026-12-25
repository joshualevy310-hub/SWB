/* Sélection du jour et de la semaine */

SWB.emotes.weekKey = function () {
  const date = new Date();
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return dayKey(date);
};

SWB.emotes.weeklyShop = function () {
  const weekKey = SWB.emotes.weekKey();
  const random = SWB.combat.mulberry32(+weekKey.replace(/-/g, "") * 13 + 7);
  const items = ITEMS.filter((item) => (item.src === "week" || item.src === "day") && !item.retired);
  const list = [];
  for (; list.length < 8 && items.length;) list.push(items.splice(Math.floor(random() * items.length), 1)[0]);
  return { key: weekKey, ids: list.map((a) => a.id) };
};

SWB.emotes.untilMonday = function () {
  const date = new Date();
  const date2 = new Date(date);
  date2.setHours(24, 0, 0, 0);
  date2.setDate(date2.getDate() + ((7 - ((date2.getDay() + 6) % 7)) % 7));
  const s = Math.ceil((date2 - date) / 3600000);
  return s >= 24 ? `${Math.floor(s / 24)} j ${s % 24} h` : `${s} h`;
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
  const items = ITEMS.filter(
    (item) =>
      (item.src === "day" || item.src === "week" || item.src === "chest") &&
      !item.ghost &&
      !save.owned[item.id] &&
      rarityOf(item)[2] >= 3,
  );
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

SWB.ui.dailyShop = function () {
  const dayKey2 = dayKey();
  const roll = save.shopRR && save.shopRR.d === dayKey2 ? save.shopRR.n : 0;
  const random = SWB.combat.mulberry32(+dayKey2.replace(/-/g, "") * 7 + 3 + roll * 7919);
  return SWB.progress.rotationStrategy(dayKey2, roll, random);
};

SWB.ui.priceOf = function (item) {
  return SWB.ui.dailyShop().promo === item.id ? Math.round((item.price * 0.8) / 10) * 10 : item.price;
};
