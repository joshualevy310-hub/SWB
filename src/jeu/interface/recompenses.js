/* Récompenses à prendre soi-même : trophées du palmarès et paliers de fans */

/* trophées réussis dont la récompense attend */
SWB.progress.dueTrophies = function () {
  const due = save.trophyDue || {};
  return TROPHIES.filter((trophy) => due[trophy.id]);
};

SWB.progress.trophyItems = (id) => ITEMS.filter((item) => item.troph === id && !item.retired);

/* verse la récompense d'un trophée, une seule fois ; renvoie les cosmétiques gagnés */
SWB.progress.payTrophy = function (id) {
  const trophy = TROPHIES.find((entry) => entry.id === id);
  if (!trophy || !save.trophyDue?.[id]) return null;
  delete save.trophyDue[id];
  SWB.progress.recordTransaction(trophy.r, "Palmarès · " + trophy.name, "coins", "tro/" + id);
  const items = ITEMS.filter((item) => item.troph === id);
  for (const item of items) save.owned[item.id] = true;
  if (save.total >= 500 && id !== "riche") {
    SWB.ui.unlock("riche");
  }
  return { coins: trophy.r, items: items.filter((item) => !item.retired) };
};

SWB.progress.claimTrophies = function (ids, source) {
  const paid = ids.map(SWB.progress.payTrophy).filter(Boolean);
  if (!paid.length) return;
  const coins = paid.reduce((total, reward) => total + reward.coins, 0);
  const items = paid.flatMap((reward) => reward.items);
  SWB.engine.persist();
  SWB.ui.rewardBurst(source, "+" + formatNumber(coins), "coin");
  setTimeout(
    () => {
      SWB.progress.renderAchievements();
      SWB.ui.hud();
      SWB.ui.trophyBadge();
      SWB.ui.showWonItems(items, "Palmarès");
    },
    reducedMotion ? 0 : 620,
  );
};

/* les cosmétiques gagnés s'ouvrent comme un coffre */
SWB.ui.showWonItems = function (items, sub) {
  if (!items.length) return;
  if (items.length === 1) return SWB.chests.chestFx(items[0], sub);
  SWB.chests.showStart(
    { t: "legendaire", won: "Trophées gagnés" },
    items.map((it) => ({ kind: "item", it, dup: false, back: 0 })),
  );
};

/* pastille de l'onglet Palmarès */
SWB.ui.trophyBadge = function () {
  const count = SWB.progress.dueTrophies().length;
  const badge = byId("trBadge");
  badge.hidden = !count;
  badge.textContent = count;
};

/* les pièces (ou les gemmes) jaillissent de la récompense touchée, puis retombent */
SWB.ui.rewardBurst = function (source, label, kind) {
  try {
    SFX.buy();
    if (navigator.vibrate) {
      navigator.vibrate(18);
    }
  } catch (err) {
    SWB.engine.reportIncident("ui.rewardBurst.1", err);
  }
  if (!source?.isConnected || !source.animate) return;
  const box = source.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "rewardBurst";
  layer.setAttribute("aria-hidden", "true");
  layer.style.left = box.left + box.width / 2 + "px";
  layer.style.top = box.top + box.height / 2 + "px";
  const text = document.createElement("b");
  text.textContent = label;
  layer.append(text);
  document.body.append(layer);
  source.classList.add("taken");
  const end = text.animate(
    [
      { transform: "translate(-50%, -50%) scale(.4)", opacity: 0 },
      { transform: "translate(-50%, -170%) scale(1.25)", opacity: 1, offset: 0.25 },
      { transform: "translate(-50%, -210%) scale(1)", opacity: 1, offset: 0.75 },
      { transform: "translate(-50%, -260%) scale(1)", opacity: 0 },
    ],
    { duration: 1100, easing: "ease-out", fill: "both" },
  );
  end.onfinish = () => layer.remove();
  if (reducedMotion) return;
  for (let i = 0; i < 16; i++) {
    const piece = document.createElement("i");
    piece.className = kind === "gem" ? "burstGem" : "coin";
    layer.append(piece);
    const angle = -Math.PI * (0.08 + 0.84 * Math.random());
    const reach = 60 + 90 * Math.random();
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach;
    piece.animate(
      [
        { transform: "translate(-50%, -50%) scale(.5)", opacity: 1, easing: "cubic-bezier(.1,.7,.4,1)" },
        {
          transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1.1) rotate(${x * 2}deg)`,
          opacity: 1,
          offset: 0.42,
          easing: "cubic-bezier(.5,0,.9,.6)",
        },
        {
          transform: `translate(calc(-50% + ${x * 1.5}px), calc(-50% + ${y + 210}px)) scale(.8) rotate(${x * 5}deg)`,
          opacity: 0,
        },
      ],
      { duration: 820 + 260 * Math.random(), fill: "both" },
    );
  }
};
