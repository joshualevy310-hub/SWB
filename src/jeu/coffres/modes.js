/* Coffres de mode : gagnés en Classique, en Urbain et en Ultime */

/* le mode de la partie en cours, si elle peut donner un coffre */
SWB.chests.modeChestRule = function () {
  if (game.boss || game.free || game.tuto || game.coachRun || game.modRun) return null;
  return MODE_CHESTS[game.game] || null;
};

/* palier atteint dans cette partie : 0 (rien) à 3 */
SWB.chests.modeChestReached = function (mode) {
  const reached = mode.reached();
  return Math.max(game.chestStep || 0, mode.goals.filter((goal) => reached >= goal).length);
};

SWB.chests.modeChest = (t, lv) => ({
  t,
  lv,
  dur: MODE_CHEST_MINUTES[lv - 1],
  off: false,
  st: "lock",
  at: serverNow(),
});

/* pendant la partie : on annonce le coffre dès qu'il est acquis */
SWB.chests.modeChestWatch = function () {
  const mode = SWB.chests.modeChestRule();
  if (!mode || game.mode !== "play") return;
  const step = SWB.chests.modeChestReached(mode);
  if (step <= (game.chestStep || 0)) return;
  game.chestStep = step;
  const chest = SWB.chests.modeChest(mode.t, step);
  const size = Math.min(26, viewW * 0.062);
  SWB.ui.fx(
    SWB.catalog.translate(chestName(chest)).toUpperCase(),
    viewW / 2,
    viewH * 0.27,
    chestColor(chest),
    size,
    1700,
  );
  SWB.ui.fx(
    step > 1 ? "IL GROSSIT !" : "GAGNÉ !",
    viewW / 2,
    viewH * 0.27 + size * 1.25,
    COLORS.text,
    size * 0.62,
    1700,
  );
  SFX.trophy();
};

/* fin de partie (K.O. ou abandon) : un seul coffre, au meilleur palier */
SWB.chests.dropModeChest = function (quit = false) {
  const mode = SWB.chests.modeChestRule();
  if (!mode || game.chestRun === game.runId) return null;
  const step = SWB.chests.modeChestReached(mode);
  if (!step) return null;
  game.chestRun = game.runId;
  const best = save.modeChests || (save.modeChests = {});
  best[mode.t] = Math.max(best[mode.t] || 0, step);
  const chest = SWB.chests.modeChest(mode.t, step);
  const chestSlots = SWB.chests.chestSlots();
  const index = chestSlots.indexOf(null);
  const statisticsBook = SWB.stats.statisticsBook();
  if (index < 0) {
    statisticsBook.full = (statisticsBook.full || 0) + 1;
    if (!save.skip50 && (save.reserve50 || []).length < 4) {
      game.offer50 = chest;
    }
    if (quit) {
      SWB.ui.toast("Coffres pleins", "Libère une place avant ta prochaine partie", "Coffres");
    }
    SWB.engine.persist();
    return null;
  }
  chestSlots[index] = game.chestWon = chest;
  const received = statisticsBook.received || (statisticsBook.received = {});
  received[chest.t] = (received[chest.t] || 0) + 1;
  SWB.combat.fillChestSlots(chestSlots);
  SWB.engine.persist();
  setTimeout(
    () =>
      SWB.ui.toast(
        chestName(chest),
        `Coffre gagné · ouverture en ${formatDuration(chestDurationMs(chest))}`,
        "Coffres",
      ),
    1300,
  );
  return chest;
};

/* écran de fin : le coffre gagné, l'offre si tout est plein, ou ce qu'il fallait atteindre */
SWB.chests.renderModeChest = function () {
  const modeChestEl = byId("modeChest");
  const mode = SWB.chests.modeChestRule();
  modeChestEl.hidden = !mode;
  if (!mode) return;
  const translate = SWB.catalog.translate;
  const step = SWB.chests.modeChestReached(mode);
  const chest = game.chestWon || SWB.chests.modeChest(mode.t, Math.max(1, step));
  const goal = mode.goals[step];
  const next = goal
    ? `${translate(mode.goal)}${goal} : ${translate(step ? "coffre plus gros" : CHESTS[mode.t][1].toLowerCase())}`
    : translate("Palier maximum");
  modeChestEl.style.setProperty("--cc", chestColor(chest));
  modeChestEl.style.setProperty("--p", goal ? Math.round((100 * mode.reached()) / goal) + "%" : "100%");
  modeChestEl.classList.toggle("won", !!game.chestWon);
  if (game.offer50) {
    modeChestEl.innerHTML = SWB.combat.reserveOfferMarkup(game);
    return;
  }
  const title = game.chestWon
    ? translate(chestName(chest))
    : step
      ? translate("Coffres pleins")
      : `${mode.reached()}/${goal}`;
  const detail = game.chestWon
    ? `${translate("Gagné")} · ${translate("ouverture en")} ${formatDuration(chestDurationMs(chest))}`
    : step
      ? translate("Libère une place avant ta prochaine partie")
      : "";
  modeChestEl.innerHTML = `<canvas width="176" height="132"></canvas><div><b>${title}</b>${detail ? `<small>${detail}</small>` : ""}<em>${next}</em><u><s></s></u></div>`;
  const pen = modeChestEl.querySelector("canvas").getContext("2d");
  SWB.chests.drawChestArt(pen, chest.t, 88, 74, 150, { t: 0, col: chestColor(chest) });
};
