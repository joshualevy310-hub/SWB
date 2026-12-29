/* Boutique et affichage des chances */

SWB.progress.renderShop = function () {
  if (byId("items").contains(byId("preview"))) {
    byId("previewScene").prepend(byId("preview"));
  }
  if (shopTab === "vest") {
    SWB.wardrobe.syncFamily();
  }
  if (shopTab !== "defi" && previewSet) {
    previewEmote = tryOn = null;
    previewSet = null;
  }
  byId("shop").classList.toggle("challengeList", shopTab === "defi");
  const store = shopTab === "store";
  const setsAisle = store && storeAisle?.id === "sets";
  byId("shop").classList.toggle("forgeSets", setsAisle);
  byId("forgeMirror").hidden = !setsAisle;
  requestAnimationFrame(SWB.wardrobe.sizePreview);
  SWB.ui.expireLoan();
  if (shopTab === "vest" && wardrobeSection !== "presets") {
    wardrobeSection = wardrobeFilter.cats.length === 1 ? wardrobeFilter.cats[0] : "all38";
  }
  SWB.ui.panelLoan();
  delete byId("pvRot").dataset.trying;
  byId("fittingOpen").hidden = labLocked || shopTab !== "vest";
  byId("shopCoins").innerHTML =
    (net.dev ? "∞" : formatNumber(save.coins)) +
    ' <span class="passWallet">' +
    GEM_ICON +
    formatNumber(save.diamonds) +
    "</span>";
  document.querySelectorAll("#shopNav [data-view]").forEach((element) => {
    element.setAttribute("aria-pressed", element.dataset.view === shopTab);
  });
  byId("shopNav").hidden = shopTab === "vest" || shopTab === "pass" || shopTab === "defi";
  SWB.ui.renderTrophyTabs(shopTab === "defi" ? "defi" : "troph");
  const e = shopTab === "vest";
  if (byId("preview").classList.contains("big") !== e) {
    byId("preview").classList.toggle("big", e);
    requestAnimationFrame(SWB.wardrobe.sizePreview);
  }
  byId("shop").classList.toggle("stickyPreview", PREVIEW_TABS.includes(shopTab));
  byId("preview").hidden = ["arena", "gems", "coins", "pass"].includes(shopTab);
  byId("pvRot").hidden = byId("preview").hidden || shopTab !== "vest";
  SWB.ui.syncTabs("shop");
  {
    const shopEl = byId("shop");
    shopEl.classList.toggle("v-vest", shopTab === "vest");
    shopEl.classList.toggle("v-pass", shopTab === "pass");
    shopEl.classList.toggle("storeFront", store && !storeAisle);
    shopEl.classList.toggle("th-h1", shopTab === "pass" && activePass.theme === "h1");
    shopEl.classList.toggle("th-s2", shopTab === "pass" && activePass.theme === "s2");
    shopEl.classList.toggle("th-s3", shopTab === "pass" && activePass.theme === "s3");
    shopEl.classList.toggle("th-s4", shopTab === "pass" && activePass.theme === "s4");
    shopEl.classList.toggle("v-store", shopTab !== "vest" && shopTab !== "pass");
  }
  byId("shopTitle").textContent = {
    vest: "Vestiaire",
    store: "Boutique",
    defi: "Palmarès",
    arena: "Boutique",
    gems: "Boutique",
    coins: "Boutique",
    pass: "Pass",
  }[shopTab];
  byId("chestWrap").hidden = !store || !!storeAisle;
  byId("tabs").hidden = shopTab !== "vest";
  byId("resetLook").hidden = shopTab !== "vest" || wardrobeSection !== "presets";
  const chestItems = ITEMS.filter((item) => isChestItem(item) || (item.obs && save.owned[item.id]));
  const got = chestItems.filter((item) => save.owned[item.id]).length;
  byId("chestBtn").disabled = !save.probaAcc && !SWB.eco.canPay(CHEST_KEY_PRICE);
  byId("chestBtn").innerHTML = save.probaAcc ? "Gratuit" : SWB.eco.tag(CHEST_KEY_PRICE);
  try {
    SWB.progress.oddsRender();
  } catch (err) {
    SWB.engine.reportIncident("progress.renderShop.1", err);
  }
  byId("chestInfo").textContent = save.probaAcc
    ? `Compte probabilité : coffres gratuits et illimités. Doublon : la moitié de son prix. ${got}/${chestItems.length}`
    : `Un objet qu’on ne trouve que dans les coffres. ${got}/${chestItems.length} à toi`;
  if (shopTab === "pass") {
    byId("items").innerHTML = SWB.progress.passHtml();
    SWB.wardrobe.thumbsWardrobe();
    requestAnimationFrame(() => {
      const element = document.querySelector(".prow.cur");
      if (element && SWB.progress.passLevel() > 2 && !SWB.progress.renderShop.passScrolled) {
        SWB.progress.renderShop.passScrolled = true;
        element.scrollIntoView({ block: "center" });
      }
    });
    return;
  }
  let list = [];
  let text = "";
  if (shopTab === "gems" || shopTab === "coins") {
    byId("items").innerHTML = shopTab === "gems" ? SWB.eco.gemsHTML() : SWB.eco.coinsHTML();
    SWB.wardrobe.renderTryOn();
    return;
  }
  if (store) {
    if (!storeAisle && !tryOn && !previewEmote) {
      /* la vitrine : le mannequin porte la vedette */
      const star = ITEM_BY_ID[SWB.ui.dailyShop().star];
      if (save.equip[star.cat] !== star.id) {
        SWB.ui.tryOn(star);
      }
    }
    byId("items").innerHTML = storeAisle ? SWB.progress.renderAisle(storeAisle) : SWB.progress.storeFront();
    SWB.wardrobe.thumbsWardrobe();
    SWB.progress.paintAisles();
    SWB.wardrobe.renderTryOn();
    return;
  }
  if (shopTab === "vest" && wardrobeSection === "presets") {
    byId("tabs").innerHTML = SWB.wardrobe.vestBars();
    byId("tabs").classList.add("vb");
    const presets = save.presets || [];
    byId("items").innerHTML =
      `<p class="todayhd">Jusqu'à 10 tenues, à remettre en une touche.</p>` +
      (presets.length < 10
        ? '<button type="button" class="cta presetsave" data-psave="1">Enregistrer la tenue actuelle</button>'
        : '<p class="emptyhd">10 tenues enregistrées : supprime-en une pour en ajouter.</p>') +
      '<button type="button" class="ghost storeCategory" data-share-card>Partager ma carte de boxeur</button>' +
      presets
        .map(
          (preset, index) =>
            `<div class="preset"><img alt="" src="${SWB.ui.lookThumb(preset.equip)}"><b>${preset.name}</b><button type="button" class="ghost" data-pwear="${index}">Porter</button><button type="button" class="ghost" data-pdel="${index}" aria-label="Supprimer">✕</button></div>`,
        )
        .join("");
    return;
  }
  if (shopTab === "vest") {
    byId("tabs").innerHTML = SWB.wardrobe.vestBars();
    byId("tabs").classList.add("vb");
    SWB.wardrobe.scrollChipIntoView();
    const d = (item) =>
      (item.id !== "e-studio" || (save.studioDraft && save.studioDraft.f)) &&
      (!item.obs || save.owned[item.id] || (net.dev && showOwnedOnly)) &&
      (!item.price ||
        save.owned[item.id] ||
        (Object.values(HAMMER_OUTFIT).includes(item.id) && isOwned(item.id)) ||
        showEverything ||
        (net.dev && showOwnedOnly));
    list = ITEMS.filter(
      (item) =>
        !item.retired &&
        (item.src !== "atelier" || isOwned(item.id)) &&
        d(item) &&
        WARDROBE_FAMILIES.some((wardrobeFamily) => wardrobeFamily.cats.includes(wardrobeCategory(item))) &&
        SWB.wardrobe.visibleWardrobe(item),
    );
    const f = !SWB.ui.menuAccess().fans;
    const u = (h) => (f && h.src === "atelier" ? 1 : 0);
    list.sort(
      (h, g) =>
        Number(isOwned(g.id)) - Number(isOwned(h.id)) ||
        u(h) - u(g) ||
        rarityRank(g) - rarityRank(h) ||
        h.name.localeCompare(g.name),
    );
    if (byId("lookCount")) {
      byId("lookCount").textContent = SWB.catalog.translate(
        list.length + (list.length === 1 ? " cosmétique" : " cosmétiques"),
      );
    }
    const count = ITEMS.filter((item) => item.price && save.owned[item.id]).length;
    text =
      (wardrobeSection === "emote"
        ? SWB.progress.emoSlotsHtml() + `<button type="button" class="ghost" data-studio="1" >Créer mon emote</button>`
        : "") +
      `<p class="todayhd">${count} cosmétique${count > 1 ? "s" : ""} à toi${net.dev ? ` · <button type="button" class="devall" data-devall="1">${showOwnedOnly ? "Dév : tout affiché" : "Dév : afficher tout"}</button>` : ""}</p>`;
    if (wardrobeSection === "hcolor" && save.equip.hcolor === "h-perso") {
      text += SWB.engine.hairAtelier();
    }
    if (wardrobeSection === "guard" && save.equip.guard === "gd-ui") {
      text += SWB.chests.dodgeRow();
    }
    if (wardrobeSection === "extra" && save.equip.extra === "cape-abysses") {
      text += SWB.chests.abyssHoodRow();
    }
    if (wardrobeSection === "gloves" && save.equip.gloves === "g-perso") {
      const customGlove = SWB.engine.customGlove(save.equip.gc);
      text += `<div class="atelier"><b>Atelier · Gants perso</b><span>Couleur</span><div class="gpsw">${GLOVE_COLORS.map((gloveColor) => `<button type="button" data-gpm="${gloveColor}" style="--sw:${gloveColor}" class="${customGlove.col === gloveColor ? "on" : ""}" aria-label="Couleur"></button>`).join("")}</div><span>Manchette</span><div class="gpsw">${GLOVE_COLORS.map((gloveColor) => `<button type="button" data-gpc="${gloveColor}" style="--sw:${gloveColor}" class="${customGlove.cuff === gloveColor ? "on" : ""}" aria-label="Manchette"></button>`).join("")}</div><span>Motif</span><div class="gpmo">${GLOVE_PATTERNS.map(([g, b]) => `<button type="button" data-gpo="${g}" class="${customGlove.motif === g ? "on" : ""}">${b}</button>`).join("")}</div></div>`;
    }
    if (!net.dev) {
      text = text.replace(/<p class="todayhd">.*?<\/p>/, "");
    }
    if (wardrobeSection === "aura" || wardrobeSection === "aemit") {
      text += SWB.render.rangeOutfit();
    }
    SWB.wardrobe.renderList(list, text);
    SWB.wardrobe.renderTryOn();
    return;
  } else if (shopTab === "defi") {
    SWB.progress.renderChallenges();
    return;
  }
};

SWB.progress.chestRoll = function () {
  const items = ITEMS.filter(isChestItem);
  if (!items.length) return null;
  const chestTier = SWB.ui.chestTier();
  const list = items.filter((item) => rarityOf(item)[2] === chestTier);
  const n = list.length ? list : items;
  let a = n[Math.floor(Math.random() * n.length)];
  {
    const obsidianRoll = SWB.ui.obsidianRoll(true);
    if (obsidianRoll) {
      a = obsidianRoll;
    }
  }
  return a;
};

SWB.progress.oddsState = function () {
  return save.proba || (save.proba = { n: 0, since: 0, hits: [] });
};

SWB.progress.oddsOpen = function (e) {
  const oddsState = SWB.progress.oddsState();
  let item = null;
  let n = false;
  let item2 = null;
  let l = false;
  let r = 0;
  let d = 0;
  let f = 0;
  for (; r < Math.max(1, e); r++) {
    const chestRoll = SWB.progress.chestRoll();
    if (!chestRoll) break;
    oddsState.n++;
    oddsState.since++;
    const c = !!save.owned[chestRoll.id];
    save.owned[chestRoll.id] = true;
    if (e <= 1 && !c) {
      save.equip[chestRoll.cat] = chestRoll.id;
    }
    if (c) {
      d++;
      const duplicateRefund2 = duplicateRefund(chestRoll);
      f += duplicateRefund2;
      SWB.progress.recordTransaction(duplicateRefund2, "Doublon");
    }
    if (chestRoll.obs) {
      item2 = chestRoll;
      l = c;
      oddsState.hits.push(oddsState.since);
      oddsState.since = 0;
      r++;
      break;
    }
    if (
      !item ||
      rarityOf(chestRoll)[2] > rarityOf(item)[2] ||
      (rarityOf(chestRoll)[2] === rarityOf(item)[2] && n && !c)
    ) {
      item = chestRoll;
      n = c;
    }
  }
  SWB.engine.persist();
  SFX.trophy();
  if (f) {
    setTimeout(() => {
      try {
        SFX.coin();
      } catch (err) {
        SWB.engine.reportIncident("progress.oddsOpen.1", err);
      }
    }, 1250);
  }
  const u = e > 1 && d ? ` · ${d} doublon${d > 1 ? "s" : ""} : +${f} pièces` : "";
  if (item2) {
    const hit = oddsState.hits[oddsState.hits.length - 1];
    const duplicateRefund2 = duplicateRefund(item2);
    SWB.chests.chestFx(
      item2,
      l
        ? `Doublon · +${duplicateRefund2} pièces (valeur ${item2.price}) · coffre n° ${hit}`
        : `Obsidienne au coffre n° ${hit} · valeur ${item2.price}`,
      l ? { back: duplicateRefund2, val: item2.price } : null,
    );
    SWB.ui.toast(
      "Obsidienne !",
      `Au bout de ${hit} coffre${hit > 1 ? "s" : ""} · ${oddsState.hits.length} obsidienne${oddsState.hits.length > 1 ? "s" : ""} en ${oddsState.n} coffres${u}`,
      "Probabilité",
    );
  } else if (item) {
    const duplicateRefund2 = duplicateRefund(item);
    SWB.chests.chestFx(
      item,
      e > 1
        ? `${r} coffres ouverts · meilleur tirage${u}`
        : n
          ? `Doublon · +${duplicateRefund2} pièces · coffre n° ${oddsState.n}`
          : `${CATEGORIES.find((category) => category.id === item.cat).name} · valeur ${item.price || 0} · coffre n° ${oddsState.n}`,
      n ? { back: duplicateRefund2, val: item.price || 0 } : null,
    );
  }
  wardrobeSection = (item2 || item || {}).cat || wardrobeSection;
  armedPurchase = null;
  SWB.ui.checkShop();
  SWB.ui.hud();
  SWB.progress.renderShop();
};

SWB.progress.oddsRender = function () {
  const probaBarEl = byId("probaBar");
  if (!probaBarEl || ((probaBarEl.hidden = !(save.probaAcc && shopTab === "store" && !storeAisle)), probaBarEl.hidden))
    return;
  const oddsState = SWB.progress.oddsState();
  const hits = oddsState.hits;
  const n = hits.length ? Math.round(hits.reduce((total, l) => total + l, 0) / hits.length) : 0;
  byId("probaTxt").innerHTML =
    `<b>${oddsState.since}</b> coffre${oddsState.since > 1 ? "s" : ""} depuis la dernière obsidienne · <b>${oddsState.n}</b> au total<br>Obsidiennes : <b>${hits.length}</b>${hits.length ? ` (au coffre ${hits.join(", ")} · moyenne ${n})` : ""} · théorie : 1 sur ${Math.round(1 / MYTHIC_ODDS)}`;
};

SWB.progress.oddsStrategy = function () {
  const e = (s) => (100 * s).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " %";
  const t = ITEMS.some((item) => item.obs) ? MYTHIC_ODDS : 0;
  return `<details class="storeOdds"><summary>Chances de tirage et doublons</summary><b>Coffre de la boutique · 1 objet</b>
 ${CHEST_TIER_ODDS.map(([s, n]) => `<div>${BASE_RARITIES[s][0]} <strong>${e(n * (1 - t))}</strong></div>`).join("")}<div>Obsidienne <strong>${e(t)}</strong></div>
 <p>Un doublon rend la moitié de son prix en pièces, quelle que soit sa rareté.</p>
 <b>Sangsue · coffre hémorragique</b><p>Chance de tirer un objet hémorragique selon la table atteinte.</p>
 ${[1, 10, 18, 23, 40].map((s) => `<div>Table ${s}<strong>${e(sangsueHemoOdds(s))}</strong></div>`).join("")}
 <p>${carmoBeaten() ? "Bonus de Carmoniaque inclus. Après " + HEMO_PITY + " échecs éligibles, le prochain coffre éligible garantit un hémorragique. Compteur actuel " + (save.hemoDry || 0) + "/" + HEMO_PITY + "." : "Bats Carmoniaque pour obtenir 3 points de pourcentage de plus et une garantie après " + HEMO_PITY + " échecs."} Seuls les coffres hémorragiques de table 18 et plus comptent après sa défaite.</p></details>`;
};

const duplicateRefund = (item) => Math.max(5, Math.round(((item.price || 0) * ECO.dup) / 5) * 5);
