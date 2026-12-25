/* Boutons du vestiaire et de l'onglet Duel */

byId("items").addEventListener(
  "click",
  (event) => {
    const target = event.target.closest("[data-store-category]");
    if (target) {
      showEverything = target.dataset.storeCategory === "1";
      tryOn = null;
      return SWB.progress.renderShop();
    }
    const target2 = event.target.closest("[data-wardrobe-card]");
    if (target2) return SWB.wardrobe.pickItem(target2.dataset.wardrobeCard, true);
    const target3 = event.target.closest(".wardrobeCard");
    if (target3) {
      SWB.wardrobe.markSeen(target3.dataset.id);
    }
  },
  true,
);

byId("tabs").addEventListener("click", (event) => {
  const target = event.target.closest("[data-wardrobe-card]");
  if (target) {
    SWB.wardrobe.pickItem(target.dataset.wardrobeCard);
  }
});

byId("openBody").onclick = () => {
  SWB.engine.audio();
  return SWB.wardrobe.openBodySheet();
};

byId("previewZoom").onclick = () => {
  SWB.engine.audio();
  return SWB.wardrobe.launchStudio(true);
};

const duelSceneFoe = { cv: document.createElement("canvas"), rig: null, look: null };

byId("duelTabs").onclick = (event) => {
  const target = event.target.closest("[data-dt]");
  if (target) {
    SWB.engine.audio();
    duelTab = target.dataset.dt;
    SWB.ui.renderDuelTab();
  }
};

byId("items").addEventListener("click", (event) => {
  const target = event.target.closest("[data-store-set]");
  if (target) {
    SWB.engine.audio();
    shopSetsTab = target.dataset.storeSet;
    previewEmote = tryOn = armedPurchase = null;
    SWB.progress.renderShop();
  }
});

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-trophy-tab]");
  if (!target || target.getAttribute("aria-pressed") === "true") return;
  SWB.engine.audio();
  previewEmote = tryOn = armedPurchase = previewSet = null;
  if (target.dataset.trophyTab === "defi") {
    shopTab = "defi";
    SWB.ui.show("shop");
    SWB.ui.renderTrophyTabs("defi");
  } else {
    SWB.ui.show("trophies");
    SWB.ui.renderTrophyTabs("troph");
  }
});

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-share-card]")) {
    SWB.engine.audio();
    SWB.ui.shareBoxerCard();
  }
});
