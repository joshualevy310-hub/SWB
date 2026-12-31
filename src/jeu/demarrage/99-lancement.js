/* Lance le jeu */

let lastFrameAt = performance.now();
SWB.ui.applySettings();
SWB.engine.betaGate(); /* bêta fermée ? écran de fin tout de suite (date gravée + dernière heure connue) */
const isReturningPlayer =
  save.total > 0 ||
  save.bestC ||
  save.bestU ||
  save.bestR ||
  Object.keys(save.owned).length ||
  (save.rank && save.rank.games);

if (!save.tuto && SWB.ui.boundedStyleIndex(save.tutoStep484)) {
  byId("wGo").querySelector("span").innerHTML = "Reprendre<small>Étape " + (save.tutoStep484 + 1) + " sur 9</small>";
}

if (!save.tuto && !save.tutoStep484 && isReturningPlayer) {
  save.tuto = true;
  SWB.engine.persist();
}

if (location.hash === "#vestiaire") {
  shopTab = "vest";
  SWB.ui.show("shop");
  showEverything = true;
  SWB.wardrobe.selectWardrobe(["hair"], []);
  tryOn = { hair: "longs" };
  SWB.progress.renderShop();
} else if (save.tuto) {
  SWB.ui.show("menu");
  SWB.engine.checkDay();
} else {
  SWB.ui.show("welcome");
}

requestAnimationFrame(SWB.engine.frame);

/* les parties d'Urbain jouées avant la 6.13 comptent aussi */
SWB.progress.streetRewards();

if (lang !== "fr") {
  SWB.catalog.applyLang();
}

try {
  SWB.network.developerOfflineUnlock();
} catch (err) {
  SWB.engine.reportIncident("099-boucle.1", err);
}

try {
  SWB.tools.modApply();
} catch (err) {
  SWB.engine.reportIncident("099-boucle.2", err);
}

setTimeout(() => {
  try {
    SWB.network.rankRewards();
  } catch (err) {
    SWB.engine.reportIncident("099-boucle.3", err);
  }
}, 2500);

SWB.ui.expireLoan();
SWB.account.accountBoot();

/* l'heure du site : au lancement, au retour dans le jeu, puis tous les quarts d'heure */
SWB.engine.syncClock();
setInterval(() => {
  if (!document.hidden) SWB.engine.syncClock();
}, 15 * 60000);
setInterval(() => SWB.engine.checkDay(), 20000);

addEventListener("online", () => {
  SWB.engine.netRetry();
  SWB.engine.syncClock();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  SWB.engine.syncClock();
  if (!net.db) SWB.engine.netRetry();
});
