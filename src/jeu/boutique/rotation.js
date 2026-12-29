/* La boutique du jour */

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

/* graine propre au compte : deux joueurs n'ont pas la même boutique */
SWB.ui.shopSeed = function () {
  if (!save.shopSeed) {
    save.shopSeed = 1 + Math.floor(Math.random() * 2147483646);
  }
  return save.shopSeed;
};

const setOwned = (itemSet) => itemSet.items.every((id) => isOwned(id));

/* La boutique du jour : 12 offres tirées au sort pour ce compte, les mêmes toute la journée.
   Le hasard ne regarde pas la collection, avec trois limites : la vedette est nouvelle pour le joueur,
   au plus ECO.shop.owned offres déjà à lui, et rien ne revient avant ECO.shop.rest jours.
   Quand la collection est presque complète, c'est le repos des articles qui passe avant. */
SWB.ui.dailyShop = function () {
  const date = dayKey();
  const last = save.shop67;
  if (last?.date === date && [last.star, ...last.items].every((id) => ITEM_BY_ID[id])) return last;
  save.shop67 = SWB.ui.drawShop(date, last);
  SWB.engine.writeSave(save);
  return save.shop67;
};

SWB.ui.drawShop = function (date, last) {
  const day = Math.floor(Date.parse(date) / 864e5);
  const random = SWB.combat.mulberry32((SWB.ui.shopSeed() ^ Math.imul(+date.replace(/-/g, ""), 2654435761)) >>> 0);
  const seen = Object.fromEntries(
    Object.entries(last?.seen || {}).filter(([, at]) => at < day && day - at < ECO.shop.rest),
  );
  const mine = (entry) => (entry.items ? setOwned(entry) : isOwned(entry.id));
  const any = (list) => list[Math.floor(random() * list.length)];
  const items = ITEMS.filter(isShopItem);
  const fresh = (list) => list.filter((entry) => !mine(entry) && !seen[entry.id]);

  /* la vedette : éclipse, obsidienne ou hémorragique certains jours, sinon épique ou légendaire */
  let roll = random();
  const special = SHOP_SPECIALS.find((entry) => (roll -= ECO.shop.odds[entry.id]) < 0);
  const rare = special ? fresh(ITEMS.filter((item) => isSpecialItem(item) && special.match(item))) : [];
  const visible = ["outfit", "gloves", "aura", "extra", "mask", "head"];
  const wanted = random() < 0.55 ? 4 : 3;
  const stars = items.filter((item) => rarityOf(item)[2] >= 3 && visible.includes(item.cat));
  const choices = [
    rare,
    fresh(stars.filter((item) => rarityOf(item)[2] === wanted)),
    fresh(stars),
    fresh(items),
    stars,
  ];
  const star = any(choices.find((list) => list.length));
  const cut = !rare.length && random() < ECO.shop.cutChance ? ECO.shop.cut : 0;

  /* onze offres au hasard, sans regarder la collection */
  const offers = [];
  const taken = (entry) => entry === star || offers.some((offer) => offer.entry === entry);
  const draw = (list) => {
    const free = list.filter((entry) => !taken(entry));
    const rested = free.filter((entry) => !seen[entry.id]);
    return any(rested.length ? rested : free);
  };
  const put = (list) => {
    const entry = draw(list);
    if (entry) offers.push({ entry, list });
  };
  for (const row of SHOP_ROWS) {
    const shelf = items.filter((item) => row.cats.includes(item.cat));
    for (let i = 0; i < row.count; i++) put(shelf);
  }
  /* un ensemble qui ne répète pas une offre déjà sortie aujourd'hui */
  const sets = storeSets();
  const apart = sets.filter((itemSet) => !itemSet.items.some((id) => taken(ITEM_BY_ID[id])));
  put(apart.length ? apart : sets);

  /* trop d'offres déjà à lui : on en remplace, là où il reste le plus de nouveautés */
  for (let owned = offers.filter(({ entry }) => mine(entry)).length; owned > ECO.shop.owned; owned--) {
    const swap = offers
      .filter(({ entry }) => mine(entry))
      .map((offer) => ({ offer, list: fresh(offer.list).filter((entry) => !taken(entry)) }))
      .sort((one, two) => two.list.length - one.list.length)[0];
    if (!swap.list.length) break;
    swap.offer.entry = any(swap.list);
  }
  const ids = offers.map(({ entry }) => entry.id);
  for (const id of [star.id, ...ids]) seen[id] = day;
  return { date, star: star.id, cut, set: ids.pop(), items: ids, seen };
};

/* en vente aujourd'hui, pour ce compte */
SWB.ui.inShopToday = function (id) {
  const deal = SWB.ui.dailyShop();
  return (
    deal.star === id ||
    deal.items.includes(id) ||
    ITEM_SETS.some((itemSet) => itemSet.id === deal.set && itemSet.items.includes(id))
  );
};

SWB.ui.priceOf = function (item) {
  const deal = SWB.ui.dailyShop();
  return deal.cut && deal.star === item.id ? SWB.eco.round(item.price * (1 - deal.cut)) : item.price;
};
