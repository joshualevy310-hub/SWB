/* Boutons de l'atelier du marteau */

const HAMMER_GLOVES = "g-hemo-sentence";
const HAMMER_OUTFIT = { gloves: HAMMER_GLOVES, outfit: "o-hemo-mort", face: "f-hemo-ecarlate" };

byId("forgeWear").onclick = () => {
  if (!(saveFailureReason || shopTab !== "vest")) {
    SWB.ui.expireLoan();
    if (!save.demon451 && !Object.values(HAMMER_OUTFIT).every((value) => save.owned[value])) {
      if (!SWB.ui.hasLabAccess()) return;
      save.demon451 = {
        start: Date.now(),
        before: Object.fromEntries(Object.keys(HAMMER_OUTFIT).map((key) => [key, save.equip[key]])),
      };
    }
    if (Object.values(HAMMER_OUTFIT).every(isOwned)) {
      Object.assign(save.equip, HAMMER_OUTFIT);
      tryOn = null;
      armedPurchase = null;
      SWB.engine.persist();
      SWB.progress.renderShop();
    }
  }
};

const forgeDialog = byId("forge");
const forgeStage = byId("forgeStage");
byId("openSkills").onclick = SWB.wardrobe.openHammer;

byId("skillGrid").innerHTML = HAMMER_MOVE_NAMES.map(
  (hammerMoveName, index) =>
    `<div><button data-demo="${index}"><canvas width="112" height="116"></canvas><small>${HAMMER_ATTACK_LABELS[index % 4]}</small>${hammerMoveName}</button><button data-move="${index}"></button></div>`,
).join("");

forgeDialog.onclick = (event) => {
  const target = event.target.closest("button");
  if (target) {
    if (target.id === "forgeClose") return forgeDialog.close();
    if (target.id === "forgeFlip") {
      forgeBackView = !forgeBackView;
      target.textContent = forgeBackView ? "Voir de dos" : "Voir de face";
    }
    if (target.id === "forgeReplay") {
      forgeStartedAt = performance.now();
    }
    if (target.dataset.demo != null) {
      forgeMove = +target.dataset.demo;
      forgeStartedAt = performance.now();
    }
    if (target.dataset.move != null || target.dataset.all != null) {
      if (target.dataset.move != null && +target.dataset.move >= 8 && !SWB.wardrobe.fullHammer()) return;
      const known = new Set(save.off451 || []);
      for (let i = 0; i < 12; i++) {
        if (!(target.dataset.move != null && i !== +target.dataset.move)) {
          if (target.dataset.all === "1" || (target.dataset.move != null && known.has(i))) {
            known.delete(i);
          } else {
            known.add(i);
          }
        }
      }
      save.off451 = [...known];
      SWB.engine.persist();
    }
    SWB.wardrobe.forgeSyncHammer();
  }
};

byId("forgeRate").onchange = () => (forgeStartedAt = performance.now());
let longPressTimer;
let longPressOrigin;
let longPressUntil = 0;

byId("items").addEventListener("pointerdown", (event) => {
  if (event.target.closest('[data-id="g-hemo-sentence"]')) {
    longPressOrigin = [event.clientX, event.clientY];
    longPressTimer = setTimeout(() => {
      longPressUntil = performance.now() + 800;
      SWB.wardrobe.openHammer();
    }, 510);
  }
});

document.addEventListener(
  "pointermove",
  (event) => {
    if (longPressOrigin && Math.hypot(event.clientX - longPressOrigin[0], event.clientY - longPressOrigin[1]) > 9) {
      clearTimeout(longPressTimer);
    }
  },
  { passive: true },
);

for (const o of ["pointercancel", "pointerup"])
  document.addEventListener(
    o,
    () => {
      clearTimeout(longPressTimer);
      longPressOrigin = null;
    },
    true,
  );

byId("items").addEventListener(
  "click",
  (event) => {
    if (performance.now() < longPressUntil && event.target.closest('[data-id="g-hemo-sentence"]')) {
      event.stopImmediatePropagation();
    }
  },
  true,
);

byId("items").addEventListener("click", (event) => {
  const fit = event.target.closest("[data-fit]")?.dataset.fit;
  if (!fit) return;
  if (shopTab === "day") {
    shopTab = "sets";
  }
  const itemSet = ITEM_SETS.find((itemSet) => itemSet.id === fit);
  tryOn = { __n: itemSet.name, ...Object.fromEntries(itemSet.items.map((item) => [ITEM_BY_ID[item].cat, item])) };
  mirrorLocked = false;
  armedPurchase = null;
  previewEmote = null;
  SWB.progress.renderShop();
  previewCanvas.scrollIntoView({ block: "nearest" });
});

byId("forgeMirror").onclick = (event) => {
  const e = event.target.id;
  if (e === "forgeRotate") {
    mirrorMode = (mirrorMode + 1) % 5;
    mirrorLocked = false;
  }
  if (e === "forgeCompare") {
    mirrorLocked = !mirrorLocked;
  }
  if (e === "forgeAction") {
    mirrorMode = 5;
    mirrorLocked = false;
  }
  if (e === "forgeDance") {
    mirrorMode = 6;
    mirrorLocked = false;
  }
};
