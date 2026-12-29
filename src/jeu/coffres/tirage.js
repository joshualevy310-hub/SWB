/* Tirage au sort et chances */

SWB.chests.minimumRarity = function (chestSlot) {
  return chestSlot.t === "hemo" ? (chestSlot.lv >= 23 ? 3 : 2) : 0;
};

SWB.chests.sangsueChestOdds = function (e) {
  const t = Math.max(1, e.lv || 1);
  const s = t / (t + 18);
  const list = e.t === "hemo" ? [0, 64, 34, 2] : [88, 11, 1, 0];
  const a = e.t === "hemo" ? [0, 25, 55, 20] : [40, 40, 17, 3];
  return list.map((l, index) => l + (a[index] - l) * s);
};

SWB.chests.chestCount = function (chestSlot) {
  if (chestSlot.t === "rang") {
    return [1, 1];
  }
  if (chestSlot.t === "sang" || chestSlot.t === "hemo") {
    const t = 1 + +(chestSlot.lv >= 15) + +(chestSlot.lv >= 35);
    return [t, t];
  }
  return CHEST_ITEM_COUNT[chestSlot.t];
};

SWB.chests.chestSlots = function () {
  for (const s of save.chSlots || []) {
    if (s?.st === "open" && !s.fast49) {
      s.end = Math.min(s.end, serverNow() + Math.max(0, s.end - serverNow()) / 2);
      s.fast49 = true;
    }
  }
  const list = (save.chSlots = save.chSlots || [null, null, null, null]);
  const t = hasPassPlus() ? 5 : 4;
  for (; list.length < t;) list.push(null);
  for (
    list.length > t && list.includes(null) && list.splice(list[t] === null ? t : list.indexOf(null), 1);
    save.chGift > 0 && list.indexOf(null) >= 0;
  ) {
    list[list.indexOf(null)] = {
      t: "hemo",
      lv: 23,
      dur: sangsueChestMinutes("hemo", 23),
      off: false,
      st: "lock",
      at: serverNow(),
      gift: true,
    };
    save.chGift--;
  }
  for (; save.sgPending42?.length && list.includes(null);) list[list.indexOf(null)] = save.sgPending42.shift();
  SWB.combat.fillChestSlots(list);
  return list;
};

SWB.chests.chestOdds = function (e) {
  return e.t === "sang" || e.t === "hemo"
    ? SWB.chests.sangsueChestOdds(e)
    : e.t === "rang"
      ? RANK_CHEST_ODDS[chestRankIndex(e)]
      : isModeChest(e)
        ? MODE_CHEST_ODDS[modeChestStep(e)]
        : (e.off ? CHEST_ODDS_PLUS : CHEST_ODDS)[e.t];
};

SWB.chests.chestCoinRange = function (e) {
  if (e.t === "sang" || e.t === "hemo") {
    const t = Math.min(60, e.lv || 1);
    const s = e.t === "hemo" ? 25 : 8;
    return [s + t, s * 2 + 2 * t];
  }
  if (isModeChest(e)) return ECO.chestCoins.mode[modeChestStep(e)];
  return e.t === "rang" ? ECO.chestCoins.rang[chestRankIndex(e)] : ECO.chestCoins[e.t] || [0, 0];
};

SWB.chests.dropChest = function (fight) {
  if (game.tuto || game.free || (fight && fight.online && fight.online.friendly)) return null;
  const chestSlots = SWB.chests.chestSlots();
  const index = chestSlots.indexOf(null);
  function n() {
    let f = Math.random() * 100;
    return CHEST_ORDER.find((u) => (f -= CHESTS[u][2]) <= 0) || "rang";
  }
  const a = fight?.ranked?.smurf ? [n(), n()].sort((f, u) => CHEST_ORDER.indexOf(f) - CHEST_ORDER.indexOf(u))[0] : n();
  if (index < 0) {
    const statisticsBook = SWB.stats.statisticsBook();
    statisticsBook.full = (statisticsBook.full || 0) + 1;
    if (fight && !save.skip50 && (save.reserve50 || []).length < 4) {
      fight.offer50 = {
        t: a,
        rk: SWB.chests.slotRank(fight.online),
        off: !fight.online,
        st: "lock",
        at: serverNow(),
      };
    }
    return null;
  }
  const statisticsBook = SWB.stats.statisticsBook();
  if (!statisticsBook.received) {
    statisticsBook.received = {};
  }
  statisticsBook.received[a] = (statisticsBook.received[a] || 0) + 1;
  const r = !!(fight && fight.online);
  chestSlots[index] = { t: a, rk: SWB.chests.slotRank(r), off: !r, st: "lock", at: serverNow() };
  SWB.combat.fillChestSlots(chestSlots);
  SWB.engine.persist();
  return chestSlots[index];
};

/* rang du coffre : celui du joueur ; Rookie tant que la reconnaissance n'est pas finie */
SWB.chests.slotRank = function (online) {
  if (online) return rankIndexOf(net.profile?.elo || 1000);
  return SWB.network.scouting() ? 0 : rankIndexOf(SWB.network.offlineStats().elo);
};

SWB.chests.pickTier = function (chestOdds) {
  let t = Math.random() * 100;
  let s = 4;
  for (let i = 0; i < 4; i++) {
    t -= chestOdds[i];
    if (t <= 0) {
      s = i + 1;
      break;
    }
  }
  return s;
};

SWB.chests.weightedPick = function (list) {
  let t = 0;
  const s = list.map((a) => {
    const l = 1 / Math.max(20, a.price || 20);
    t += l;
    return l;
  });
  let n = Math.random() * t;
  for (let i = 0; i < list.length; i++) {
    n -= s[i];
    if (n <= 0) return list[i];
  }
  return list[list.length - 1];
};

SWB.chests.pickItem = function (tier, t, known, chestSlot) {
  const chestPool2 = chestPool(chestSlot).filter((d) => !known.has(d.id));
  let list = chestPool2.filter((d) => rarityOf(d)[2] === tier);
  for (let i = 1; !list.length && i < 4; i++)
    list = chestPool2.filter((f) => rarityOf(f)[2] === tier - i || rarityOf(f)[2] === tier + i);
  const list2 = list.filter((d) => !save.owned[d.id]);
  if (t) {
    if (list2.length) return SWB.chests.weightedPick(list2);
    if (t === "any") {
      const list = chestPool2.filter((f) => !save.owned[f.id]);
      if (list.length) return SWB.chests.weightedPick(list);
    }
    return null;
  }
  let weightedPick = list.length ? SWB.chests.weightedPick(list) : null;
  if (weightedPick && save.owned[weightedPick.id] && list2.length && Math.random() < 0.3) {
    weightedPick = SWB.chests.weightedPick(list2);
  }
  return weightedPick || null;
};

SWB.chests.rollChest = function (chestSlot) {
  if (chestSlot.t === "or") {
    const chestCoins2 = chestCoins(chestSlot);
    return {
      coins: chestCoins2[0] + Math.round((chestCoins2[1] - chestCoins2[0]) * Math.pow(Math.random(), 3)),
      items: [],
    };
  }
  const t = chestSlot.off ? 0.5 : 1;
  const coins = ((y, v) => y + Math.floor(Math.random() * (v - y + 1)))(...SWB.chests.chestCoinRange(chestSlot));
  const list = [];
  const known = new Set();
  let cry = 0;
  let comp = 0;
  if (chestSlot.t === "obsidienne") {
    const obsidianItem = drawObsidianItem();
    if (obsidianItem) {
      list.push(obsidianItem);
    }
    return { coins: coins, items: list, cry: cry };
  }
  let d = false;
  const carmoBeaten2 = chestSlot.t === "hemo" && carmoBeaten() && (chestSlot.lv || 1) >= 18;
  const u = carmoBeaten2 && (save.hemoDry || 0) >= HEMO_PITY;
  if (
    chestSlot.t === "hemo" &&
    (u || Math.random() < sangsueHemoOdds(chestSlot.lv || 1) * ((save.modAcc && +modEconomy().obsK) || 1))
  ) {
    const hemoItem = drawHemoItem(chestSlot.lv || 1);
    if (hemoItem) {
      list.push(hemoItem);
      known.add(hemoItem.id);
      d = true;
    }
  }
  if (carmoBeaten2) {
    save.hemoDry = d ? 0 : (save.hemoDry || 0) + 1;
  }
  if (!d && Math.random() < HEMO_ODDS[chestSlot.t] * t * ((save.modAcc && +modEconomy().obsK) || 1)) {
    const obsidianItem = drawObsidianItem();
    if (obsidianItem) {
      list.push(obsidianItem);
      known.add(obsidianItem.id);
    }
  }
  const chestCount = SWB.chests.chestCount(chestSlot) || [1, 1];
  const c = chestCount[0] + Math.floor(Math.random() * (chestCount[1] - chestCount[0] + 1));
  const chestOdds = SWB.chests.chestOdds(chestSlot);
  const g = SPECIAL_CHESTS[chestSlot.t] ? (chestSlot.t === "intelligent" ? "any" : true) : false;
  for (let i = 0; i < c; i++) {
    const item = SWB.chests.pickItem(
      Math.max(i === 0 ? SWB.chests.minimumRarity(chestSlot) : 0, SWB.chests.pickTier(chestOdds)),
      g,
      known,
      chestSlot,
    );
    if (item) {
      list.push(item);
      known.add(item.id);
    } else {
      comp++;
    }
  }
  let coins2 = coins;
  if (comp) {
    coins2 += comp * SWB.eco.missing(chestSlot);
    for (let i = 0; i < comp; i++) {
      if (Math.random() < 0.02) {
        cry++;
      }
    }
  }
  if (Math.random() < (HEMO_ODDS_BASE[chestSlot.t] || 0) * t) {
    cry++;
  }
  return { coins: coins2, items: list, cry: Math.min(1, cry), comp: comp };
};

SWB.chests.openChest = function (e) {
  const chestSlots = SWB.chests.chestSlots();
  const chestSlot = chestSlots[e];
  if (!chestSlot || !isChestReady(chestSlot)) return;
  chestSlots[e] = null;
  SWB.chests.chestSlots();
  SWB.chests.openChestNow(chestSlot);
};

const KEY_MS = ECO.key.minutes * 60000;

/* temps qu'il reste à attendre, que l'ouverture soit lancée ou non */
const chestWaitMs = (chestSlot) =>
  isChestReady(chestSlot) ? 0 : chestSlot.st === "open" ? chestTimeLeft(chestSlot) : chestDurationMs(chestSlot);

/* clés qu'il faut pour ouvrir ce coffre tout de suite */
SWB.chests.keysNeeded = (chestSlot) => Math.ceil(chestWaitMs(chestSlot) / KEY_MS);

/* une clé avance un coffre en cours d'ouverture ; assez de clés l'ouvrent */
SWB.chests.spendKeys = function (e, count) {
  const chestSlot = SWB.chests.chestSlots()[e];
  if (!chestSlot || isChestReady(chestSlot)) return;
  const needed = SWB.chests.keysNeeded(chestSlot);
  const spent = Math.min(count, needed);
  if (spent < needed && chestSlot.st !== "open") return;
  if (!hasFreeKeys()) {
    if ((save.keys || 0) < spent) return;
    save.keys -= spent;
  }
  chestSlot.keys = (chestSlot.keys || 0) + spent;
  if (spent === needed) {
    Object.assign(chestSlot, { st: "ready", end: serverNow() });
    SWB.chests.openChest(e);
    return;
  }
  chestSlot.end -= spent * KEY_MS;
  SWB.engine.persist();
  SFX.ui("tab");
  SWB.chests.chestDetail(e);
  SWB.chests.renderChests();
};

SWB.chests.openChestNow = function (chestSlot) {
  var l;
  const rollChest = SWB.chests.rollChest(chestSlot);
  byId("chPop").hidden = true;
  const openings = (l = SWB.stats.statisticsBook()).openings ?? (l.openings = []);
  const n = {
    at: serverNow(),
    type: chestSlot.t,
    rank: chestSlot.rk,
    table: chestSlot.lv,
    keys: chestSlot.keys || 0,
    coins: rollChest.coins,
    duplicates: 0,
    items: rollChest.items.map((item) => item.id),
  };
  openings.unshift(n);
  if (openings.length > 100) {
    openings.length = 100;
  }
  SWB.progress.recordTransaction(rollChest.coins, "Coffre");
  const list = [];
  if (rollChest.coins) {
    list.push({ kind: "coins", n: rollChest.coins });
  }
  rollChest.items.forEach((item) => {
    const dup = !!save.owned[item.id];
    const f = dup ? duplicateRefund(item) : 0;
    save.owned[item.id] = true;
    if (dup) {
      n.duplicates += f;
      SWB.progress.recordTransaction(f, "Doublon");
    }
    list.push({ kind: "item", it: item, dup: dup, back: f });
  });
  if (
    rollChest.cry &&
    ((save.obsCry = (save.obsCry || 0) + rollChest.cry),
    list.push({ kind: "cry", n: rollChest.cry, have: Math.min(4, save.obsCry) }),
    save.obsCry >= 4)
  ) {
    save.obsCry -= 4;
    const obsidianItem = drawObsidianItem();
    if (obsidianItem) {
      const d = !!save.owned[obsidianItem.id];
      save.owned[obsidianItem.id] = true;
      list.push({ kind: "item", it: obsidianItem, dup: false, back: 0, cry4: true });
    }
  }
  SWB.engine.persist();
  try {
    SWB.ui.hud();
  } catch (err) {
    SWB.engine.reportIncident("chests.openChestNow.1", err);
  }
  SWB.chests.renderChests();
  SWB.chests.showStart(chestSlot, list);
};

SWB.chests.startChest = function (e) {
  if (hasPassPlus()) {
    SWB.chests.renderChests();
    return;
  }
  const chestSlots = SWB.chests.chestSlots();
  const count = chestSlots.filter(
    (chestSlot) => chestSlot && chestSlot.st === "open" && chestTimeLeft(chestSlot) > 0,
  ).length;
  const n = hasPassPlus() ? 2 : 1;
  if (count >= n) {
    SWB.ui.toast(
      n > 1 ? "Deux coffres s’ouvrent déjà" : "Un coffre s’ouvre déjà",
      n > 1
        ? "Pass+ : deux déverrouillages à la fois"
        : activePass.free
          ? "Un seul déverrouillage à la fois"
          : "Un seul déverrouillage à la fois (deux avec le Pass+)",
      "Coffres",
    );
    return;
  }
  const chestSlot = chestSlots[e];
  if (!(!chestSlot || chestSlot.st !== "lock")) {
    chestSlot.st = "open";
    chestSlot.fast49 = true;
    chestSlot.start50 = serverNow();
    chestSlot.end = chestSlot.start50 + chestDurationMs(chestSlot);
    SWB.engine.persist();
    byId("chPop").hidden = true;
    SWB.chests.renderChests();
  }
};

const chestRankIndex = (o) => clamp(Math.trunc(o.rk || 0), 0, RANK_CHEST_ODDS.length - 1);

const drawHemoItem = (o = 99) => {
  const items = ITEMS.filter(
    (item) =>
      item.hemo && isOut(item) && !item.noDrop && (item.hemoLv || 0) <= o && (!isHammerPiece(item) || carmoBeaten()),
  );
  const list = items.filter((item) => !save.owned[item.id]);
  const list2 = list.length ? list : items;
  if (list2.length) {
    const r = (entry) => (isHammerPiece(entry) ? HAMMER_SET_WEIGHT : 1);
    const d = list2.reduce((total, p) => total + r(p), 0);
    let f = Math.random() * d;
    for (const u of list2) {
      f -= r(u);
      if (f <= 0) return u;
    }
    return list2[list2.length - 1];
  }
  const items2 = ITEMS.filter((item) => item.hemo && isOut(item) && !item.noDrop && !item.hemoLv);
  const list3 = items2.filter((r) => !save.owned[r.id]);
  const l = list3.length ? list3 : items2;
  return l.length ? l[Math.floor(Math.random() * l.length)] : null;
};

const chestCoins = (chestSlot) => ECO.chestCoins.or;

const drawObsidianItem = () => {
  const items = ITEMS.filter((item) => item.obs && isOut(item));
  const list = items.filter((item) => !save.owned[item.id]);
  const t = list.length ? list : items;
  return t.length ? t[Math.floor(Math.random() * t.length)] : null;
};
