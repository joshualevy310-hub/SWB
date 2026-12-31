/* Places de coffres et file d’ouverture */

SWB.combat.fillChestSlots = function (list, t = serverNow()) {
  const hasPassPlus2 = hasPassPlus();
  const n = save;
  let a = false;
  /* les coffres gardés en trésorerie avant la 6.19 rejoignent la première place libre */
  for (; save.reserve50?.length && list.includes(null);) {
    list[list.indexOf(null)] = save.reserve50.shift();
    a = true;
  }
  for (const l of list) {
    if (l?.st === "lock" && l.start50 != null) {
      if (l.start50 <= t) {
        l.st = "open";
        a = true;
      } else {
        if (!hasPassPlus2) {
          delete l.start50;
          delete l.end;
          a = true;
        }
      }
    }
  }
  if (hasPassPlus2) {
    const list2 = list.filter((r) => r?.st === "open" && r.end > t).map((r) => r.end);
    for (; list2.length < 2;) list2.push(t);
    for (const r of list)
      if (r?.st === "lock") {
        list2.sort((u, p) => u - p);
        const d = list2[0];
        const end = d + chestDurationMs(r);
        if (r.start50 !== d || r.end !== end) {
          Object.assign(r, { start50: d, end: end, fast49: true, st: d <= t ? "open" : "lock" });
          a = true;
        }
        list2[0] = end;
      }
  }
  if (a) {
    queueMicrotask(() => {
      if (save === n) {
        SWB.engine.persist();
      }
    });
  }
};

/* Pass + : ce coffre passe devant tous ceux qui attendent */
SWB.combat.chestFirst = function (index) {
  const chestSlots = SWB.chests.chestSlots();
  const waiting = chestSlots.flatMap((chestSlot, i) => (chestSlot?.st === "lock" ? [i] : []));
  if (!hasPassPlus() || !waiting.includes(index)) return;
  const order = [chestSlots[index], ...waiting.filter((i) => i !== index).map((i) => chestSlots[i])];
  waiting.forEach((i, rank) => (chestSlots[i] = order[rank]));
  SWB.combat.fillChestSlots(chestSlots);
  SWB.engine.persist();
  SWB.chests.renderChests();
};

/* sous le coffre : prêt, ou le temps avant de pouvoir l'ouvrir */
const chestClock = (chestSlot) =>
  isChestReady(chestSlot)
    ? "Prêt !"
    : formatDuration(chestSlot.end ? Math.max(0, chestSlot.end - serverNow()) : chestDurationMs(chestSlot));

const chestShortName = (chestSlot) =>
  chestSlot.t === "rang"
    ? `Rang ${RANKS[chestSlot.rk || 0][1]}`
    : isModeChest(chestSlot)
      ? `${CHESTS[chestSlot.t][1].replace("Coffre ", "").replace(/^./, (letter) => letter.toUpperCase())} ${MODE_CHEST_STEPS[modeChestStep(chestSlot)]}`
      : {
          or: "Coffre d’or",
          perdu: "Perdu",
          luxe: "Luxe",
          interdit: "Interdit",
          gros: "Gros",
          intelligent: "Intelligent",
          legendaire: "Légendaire",
          obsidienne: "Obsidienne",
          sang: `Sangsue ${chestSlot.lv || 1}`,
          hemo: `Hémo ${chestSlot.lv || 1}`,
        }[chestSlot.t];
