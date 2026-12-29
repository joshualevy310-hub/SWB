/* Boutons de la boutique et des défis */

byId("probaBar").addEventListener("click", (event) => {
  const target = event.target.closest("[data-pn]");
  if (!target || !save.probaAcc) return;
  SWB.engine.audio();
  const t = +target.dataset.pn;
  if (!t) {
    if (!target.dataset.sure) {
      target.dataset.sure = "1";
      target.textContent = "Sûr ?";
      setTimeout(() => {
        delete target.dataset.sure;
        target.textContent = "Remettre à zéro";
      }, 3000);
      return;
    }
    delete target.dataset.sure;
    target.textContent = "Remettre à zéro";
    save.proba = { n: 0, since: 0, hits: [] };
    SWB.engine.persist();
    SWB.progress.oddsRender();
    return;
  }
  SWB.progress.oddsOpen(t);
});

byId("chestBtn").addEventListener("click", () => {
  if (save.probaAcc) {
    SWB.progress.oddsOpen(1);
    return;
  }
  const items = ITEMS.filter(isChestItem);
  if (!items.length) return;
  SWB.eco.pay(
    CHEST_KEY_PRICE,
    {
      kind: "Boutique",
      title: "Coffre mystère",
      note: "Un objet qu’on ne trouve que dans les coffres",
      label: "Coffre",
      color: "#c06bff",
    },
    () => {
      const chestTier = SWB.ui.chestTier();
      const list = items.filter((item) => rarityOf(item)[2] === chestTier);
      const s = list.length ? list : items;
      let item = s[Math.floor(Math.random() * s.length)];
      {
        const obsidianRoll = SWB.ui.obsidianRoll(true);
        if (obsidianRoll) {
          item = obsidianRoll;
        }
      }
      SWB.progress.addFans(20, "chest");
      const dup = !!save.owned[item.id] && !net.dev;
      const back = dup ? duplicateRefund(item) : 0;
      if (dup) {
        SWB.progress.recordTransaction(back, "Doublon");
        save.dupes = (save.dupes || 0) + 1;
      } else {
        save.owned[item.id] = true;
        save.equip[item.cat] = item.id;
      }
      SWB.engine.persist();
      SFX.trophy();
      const rarityOf2 = rarityOf(item);
      SWB.chests.showStart({ t: "luxe", shop44: true }, [{ kind: "item", it: item, dup: dup, back: back }]);
      wardrobeSection = item.cat;
      armedPurchase = null;
      SWB.ui.checkShop();
      SWB.ui.hud();
      SWB.progress.renderShop();
    },
  );
});

byId("shopNav").addEventListener("click", (event) => {
  const target = event.target.closest("[data-view]");
  if (target) {
    shopTab = target.dataset.view;
    storeAisle = null;
    previewSet = armedPurchase = null;
    previewEmote = null;
    tryOn = null;
    SWB.progress.renderShop();
  }
});

byId("resetLook").addEventListener("click", () => {
  const resetLookEl = byId("resetLook");
  if (!resetLookEl.dataset.sure) {
    resetLookEl.dataset.sure = "1";
    resetLookEl.textContent = "Sûr ? Touche encore pour remettre la tenue de base";
    setTimeout(() => {
      delete resetLookEl.dataset.sure;
      resetLookEl.textContent = "Réinitialiser le stickman";
    }, 3500);
    return;
  }
  delete resetLookEl.dataset.sure;
  resetLookEl.textContent = "Réinitialiser le stickman";
  save.equip = Object.assign({}, DEFAULT_SAVE.equip);
  SWB.engine.persist();
  SWB.progress.renderShop();
});

byId("items").addEventListener("input", (event) => {
  if (event.target.id === "hcxPick") {
    save.equip.hcx = event.target.value;
    save.equip.hcolor = "h-perso";
    SWB.engine.persist();
  }
});

byId("items").addEventListener("change", (event) => {
  if (event.target.id === "hcxPick") {
    SWB.progress.renderShop();
  }
});

byId("tabs").addEventListener("click", (event) => {
  const target = event.target.closest("[data-vm]");
  if (target) {
    showEverything = target.dataset.vm === "1";
    tryOn = null;
    SWB.progress.renderShop();
    return;
  }
  const target2 = event.target.closest("[data-cat]");
  if (target2) {
    wardrobeSection = target2.dataset.cat;
    armedPurchase = null;
    previewEmote = null;
    tryOn = null;
    SWB.progress.renderShop();
  }
});

byId("items").addEventListener("click", (event) => {
  {
    const target = event.target.closest("[data-hcx]");
    if (target) {
      save.equip.hcx = target.dataset.hcx;
      save.equip.hcolor = "h-perso";
      SWB.engine.persist();
      SWB.progress.renderShop();
      return;
    }
  }
  {
    const target = event.target.closest("[data-fav]");
    if (target) {
      event.stopPropagation();
      const fav = target.dataset.fav;
      const emoFav = (save.emoFav || []).filter((p) => p !== fav);
      if (emoFav.length === (save.emoFav || []).length) {
        if (emoFav.length >= 4) {
          emoFav.shift();
        }
        emoFav.push(fav);
      }
      save.emoFav = emoFav;
      SWB.engine.persist();
      SWB.progress.renderShop();
      return;
    }
  }
  {
    const target = event.target.closest("[data-gdv]");
    if (target) {
      save.equip.gdv = target.dataset.gdv;
      SWB.engine.persist();
      SWB.progress.renderShop();
      return;
    }
  }
  {
    const target = event.target.closest("[data-abh]");
    if (target) {
      save.equip.abHood = target.dataset.abh;
      SWB.engine.persist();
      SWB.progress.renderShop();
      return;
    }
  }
  if (event.target.closest("[data-studio]")) {
    SWB.ui.openStudio(previewEmote || save.equip.emote);
    return;
  }
  {
    const target = event.target.closest("[data-aisle],[data-store-cat],[data-reach],[data-exchange],[data-open-pass]");
    if (target) {
      SWB.engine.audio();
      const { aisle, storeCat, exchange } = target.dataset;
      if (exchange !== undefined) {
        SWB.eco.exchange(+exchange);
        return;
      }
      if (aisle !== undefined) {
        SWB.progress.openAisle(aisle);
        byId("shop").scrollTop = 0;
      } else if (storeCat !== undefined) storeCategory = storeCat || null;
      else if ("reach" in target.dataset) storeReach = !storeReach;
      else {
        shopTab = "pass";
        SWB.progress.renderShop.passScrolled = true;
        byId("shop").scrollTop = 0;
      }
      SWB.progress.renderShop();
      return;
    }
  }
  if (event.target.closest("[data-shoprr]")) {
    const dayKey2 = dayKey();
    const f = save.shopRR && save.shopRR.d === dayKey2 ? save.shopRR : (save.shopRR = { d: dayKey2, n: 0 });
    if (f.n) return;
    f.n++;
    tryOn = armedPurchase = null;
    SWB.engine.persist();
    SWB.progress.renderShop();
    return;
  }
  if (event.target.closest("[data-devall]")) {
    showOwnedOnly = !showOwnedOnly;
    SWB.progress.renderShop();
    return;
  }
  if (event.target.closest("[data-vestall]")) {
    showEverything = !showEverything;
    tryOn = null;
    SWB.progress.renderShop();
    return;
  }
  const target = event.target.closest("[data-gpm],[data-gpc],[data-gpo]");
  if (target) {
    const customGlove = SWB.engine.customGlove(save.equip.gc);
    if (target.dataset.gpm) {
      customGlove.col = target.dataset.gpm;
    }
    if (target.dataset.gpc) {
      customGlove.cuff = target.dataset.gpc;
    }
    if (target.dataset.gpo) {
      customGlove.motif = target.dataset.gpo;
    }
    save.equip.gc = [customGlove.col, customGlove.cuff, customGlove.motif].join("|");
    save.equip.gloves = "g-perso";
    SWB.engine.persist();
    SWB.progress.renderShop();
    return;
  }
  const target2 = event.target.closest("[data-set]");
  if (target2) {
    const itemSet = ITEM_SETS.find((itemSet) => itemSet.id === target2.dataset.set);
    const setPrice = SWB.chests.setPrice(itemSet);
    const items = itemSet.items.filter((item) => !isOwned(item));
    const p = () => SWB.wardrobe.wearSet(itemSet);
    if (items.length && armedPurchase !== "set:" + itemSet.id && tryOn?.__n !== itemSet.name) {
      tryOn = Object.assign(
        { __n: itemSet.name },
        Object.fromEntries(itemSet.items.map((item) => [ITEM_BY_ID[item].cat, item])),
      );
      armedPurchase = itemSet.exo ? null : "set:" + itemSet.id;
      SWB.progress.renderShop();
      return;
    }
    tryOn = null;
    if (
      itemSet.exo &&
      items.length &&
      !(
        net.tools &&
        SWB.ui.tripleTap("set:" + itemSet.id) === 3 &&
        (items.forEach((item) => (save.owned[item] = true)), p(), SWB.engine.persist(), SWB.progress.renderShop(), true)
      )
    ) {
      SWB.ui.toast(
        itemSet.name,
        "Exotique : chaque pièce se gagne. " +
          items.map((item) => ITEM_BY_ID[item].name + " : " + (ITEM_BY_ID[item].excl || "")).join(" · "),
        "Ensemble",
      );
      SWB.progress.renderShop();
      return;
    }
    if (net.tools && items.length && SWB.ui.tripleTap("set:" + itemSet.id) === 3) {
      items.forEach((item) => {
        save.owned[item] = true;
        save.t3 = Object.assign({}, save.t3, { [item]: 1 });
      });
      p();
      armedPurchase = null;
      SWB.engine.persist();
      SFX.trophy();
      SWB.ui.toast(itemSet.name, "Débloqué · astuce testeur", "Testeur");
      SWB.ui.checkShop();
      SWB.progress.renderShop();
      return;
    }
    if (!items.length) {
      p();
      armedPurchase = null;
      SWB.engine.persist();
      SWB.ui.checkShop();
      SWB.progress.renderShop();
      return;
    }
    SWB.eco.pay(
      setPrice,
      {
        kind: "Ensemble",
        title: itemSet.name,
        note: items.length + " à réunir · " + percent(ECO.promo.set),
        label: "Ensemble",
        loyal: true,
      },
      () => {
        SWB.progress.addFans(40, "set");
        items.forEach((item) => (save.owned[item] = true));
        p();
        armedPurchase = null;
        SWB.engine.persist();
        SFX.buy();
        SWB.ui.toast(itemSet.name, "Débloqué et enfilé", "Ensemble");
        SWB.ui.checkShop();
        SWB.ui.hud();
        SWB.progress.renderShop();
      },
    );
    return;
  }
  if (event.target.closest("[data-psave]")) {
    save.presets = (save.presets || []).slice(0, 9);
    const d = save.presets.length + 1;
    save.presets.push({ name: "Tenue " + d, equip: Object.assign({}, save.equip) });
    SWB.engine.persist();
    SFX.buy();
    SWB.progress.renderShop();
    return;
  }
  const target3 = event.target.closest("[data-pwear]");
  if (target3) {
    const d = (save.presets || [])[+target3.dataset.pwear];
    if (d) {
      SWB.ui.wearPreset(d.equip);
      SWB.ui.toast(d.name, "Tenue enfilée", "Vestiaire");
      SWB.progress.renderShop();
    }
    return;
  }
  const target4 = event.target.closest("[data-pdel]");
  if (target4) {
    if (!target4.dataset.sure) {
      target4.dataset.sure = "1";
      target4.textContent = "Sûr ?";
      setTimeout(() => {
        if (target4.isConnected) {
          delete target4.dataset.sure;
          target4.textContent = "✕";
        }
      }, 2500);
      return;
    }
    save.presets.splice(+target4.dataset.pdel, 1);
    save.presets.forEach((preset, index) => {
      if (/^Tenue \d+$/.test(preset.name)) {
        preset.name = "Tenue " + (index + 1);
      }
    });
    SWB.engine.persist();
    SWB.progress.renderShop();
    return;
  }
  {
    const target = event.target.closest("[data-ptab]");
    if (target) {
      passTab = target.dataset.ptab;
      SWB.progress.renderShop();
      try {
        document.querySelector(".ptabs").scrollIntoView({ block: "start", behavior: "smooth" });
      } catch (err) {
        SWB.engine.reportIncident("040-pass-de-saison.1", err);
      }
      return;
    }
  }
  {
    const target = event.target.closest("[data-pgo]");
    if (target) {
      const pass = PASSES.find((pass) => pass.id === target.dataset.pgo);
      if (pass && isPassAvailable(pass)) {
        activePass = pass;
        SWB.progress.passState();
        SWB.progress.renderShop.passScrolled = false;
        SWB.progress.renderShop();
      }
      return;
    }
  }
  if (event.target.closest("[data-pact]")) {
    save.passAct = activePass.id;
    SWB.engine.persist();
    SFX.trophy();
    SWB.ui.toast(activePass.name, "Pass activé : toute ton XP va maintenant ici", "Pass");
    SWB.progress.renderShop();
    try {
      SWB.ui.hud();
    } catch (err) {
      SWB.engine.reportIncident("040-pass-de-saison.2", err);
    }
    return;
  }
  if (event.target.closest("[data-pbuylv]")) {
    const passState = SWB.progress.passState();
    if (SWB.progress.passLevel() >= activePass.tiers.length) return;
    SWB.eco.pay(
      SWB.eco.tierPrice(activePass),
      {
        kind: activePass.name,
        title: "Palier " + (SWB.progress.passLevel() + 1),
        note: "Récompense à récupérer tout de suite",
        label: "Palier",
      },
      () => {
        SWB.progress.tierXPEconomy(passState, activePass.step);
        SWB.engine.persist();
        SFX.buy();
        SWB.ui.toast(`Palier ${SWB.progress.passLevel()} atteint`, "Récompense à récupérer", "Pass");
        SWB.ui.hud();
        SWB.progress.renderShop();
      },
    );
    return;
  }
  const target5 = event.target.closest("[data-claim]");
  if (target5) {
    const claim = target5.dataset.claim;
    const tier = activePass.tiers[parseInt(claim)];
    const reward = claim.endsWith("p") ? tier.p : tier.f;
    const passState = SWB.progress.passState();
    if (
      !isPassAvailable(activePass) ||
      passState.got[claim] ||
      SWB.progress.passLevel() < parseInt(claim) + 1 ||
      (claim.endsWith("p") && !(passState.plus || net.dev))
    )
      return;
    passState.got[claim] = Date.now();
    SWB.stats.recordEvent("pass", { season: activePass.id, key: claim });
    let sub = "Récompense du pass récupérée";
    let passRewardLabel2 = passRewardLabel(reward);
    if (claim.endsWith("p")) {
      const g = parseInt(claim) + 1;
      SWB.progress.recordTransaction(passStepWeight(g), "Pass+", "diamonds", passState.id + "/" + claim);
      if (g % 5 === 0) {
        save.keys = (save.keys || 0) + 1 + (g === activePass.tiers.length ? 4 : 0);
      }
    }
    if (reward.coins)
      SWB.progress.recordTransaction(
        reward.coins,
        claim.endsWith("p") ? "Pass+" : "Pass gratuit",
        "coins",
        passState.id + "/" + claim,
      );
    else if (reward.keys) {
      save.keys = (save.keys || 0) + reward.keys;
      sub = "À utiliser sur tes coffres de duel (accueil)";
    } else if (reward.xp) {
      SWB.progress.tierXPEconomy(passState, reward.xp * activePass.step);
      sub = `Tu passes au palier ${SWB.progress.passLevel()}`;
    } else if (reward.box) {
      SWB.engine.persist();
      SWB.ui.hud();
      SWB.progress.renderShop();
      SWB.chests.openChestNow({ t: reward.box, rk: rankIndexOf(displayElo()), off: false });
      return;
    } else if (reward.cry) {
      save.obsCry = (save.obsCry || 0) + reward.cry;
      sub = `Tu as ${Math.min(4, save.obsCry)}/4 cristaux`;
      if (save.obsCry >= 4) {
        save.obsCry -= 4;
        const obsidianItem = drawObsidianItem();
        if (obsidianItem) {
          save.owned[obsidianItem.id] = true;
          SWB.engine.persist();
          SWB.ui.hud();
          SWB.progress.renderShop();
          try {
            SWB.render.obsidianRevealStart(obsidianItem, "4 cristaux d’obsidienne réunis");
          } catch (err) {
            SWB.engine.reportIncident("040-pass-de-saison.3", err);
          }
          return;
        }
      }
    } else if (reward.gems) {
      SWB.progress.recordTransaction(
        reward.gems,
        claim.endsWith("p") ? "Pass+" : "Pass gratuit",
        "diamonds",
        passState.id + "/" + claim,
      );
      sub = "Pour le Pass+, des pièces ou un article";
    } else if (reward.bon) {
      SWB.eco.giveBon(reward.bon);
      sub = "Choisis ton article en boutique";
    } else save.owned[reward.item] = true;
    SWB.engine.persist();
    SFX.trophy();
    SWB.ui.toast(passRewardLabel2, sub, "Pass");
    SWB.ui.hud();
    SWB.progress.renderShop();
    return;
  }
  if (event.target.closest("[data-passbuy]") && !isPassAvailable(activePass)) {
    SWB.ui.toast("Pass de Noël verrouillé", "Termine le pass Halloween (palier 30) pour l'ouvrir", "Pass");
    return;
  }
  if (event.target.closest("[data-passbuy]")) {
    const passState = SWB.progress.passState();
    const u = activePass;
    if (passState.plus) return;
    SWB.eco.pay(
      0,
      {
        gemsOnly: activePass.gems,
        kind: activePass.name,
        title: "Pass+",
        note: "Les récompenses déjà atteintes sont récupérables.",
        label: "Achat Pass+",
        claim: passState.id + "/plus",
        color: "#ffd23f",
      },
      () => {
        SWB.progress.addFans(60, "pass");
        passState.plus = true;
        SWB.engine.persist();
        SWB.ui.hud();
        activePass = u;
        SWB.progress.renderShop();
        SWB.render.passPlusRevealStart();
      },
    );
    return;
  }
  const l = event.target.closest("[data-id]");
  if (!l) return;
  const item = ITEM_BY_ID[l.dataset.id];
  if (item) {
    if (SWB.ui.mysteryItem(item)) {
      SWB.ui.toast(item.name, SWB.ui.pathMenu(item), "Défi ultime");
      return;
    }
    if (net.tools && !isOwned(item.id)) {
      const tripleTap = SWB.ui.tripleTap(item.id);
      if (tripleTap === 3) {
        save.owned[item.id] = true;
        save.t3 = Object.assign({}, save.t3, { [item.id]: 1 });
        armedPurchase = null;
        SWB.engine.persist();
        SFX.trophy();
        SWB.ui.toast(item.name, "Débloqué · astuce testeur", "Testeur");
        SWB.progress.renderShop();
        return;
      }
      if (tripleTap === 2) return;
    }
    if (item.id === "e-imprevisibilite" && !emoteAllowed(item.id) && save.equip.emote !== item.id) {
      SWB.ui.toast("Imprévisibilité", "Équipe le Marteau de la sentence pour cette emote.", "Fin de combat");
      return;
    }
    if (SWB.emotes.isFilmCinematic(item.id)) {
      filmPreview = null;
    }
    previewEmote = item.cat === "emote" || item.cat === "entree" ? item.id : null;
    if (shopTab === "defi" && !isOwned(item.id)) {
      armedPurchase = null;
      if (previewSet === item.id) {
        previewSet = previewEmote = tryOn = null;
      } else {
        previewSet = item.id;
        SWB.ui.tryOn(item);
        if (item.cat === "hcolor" && save.equip.hair === "rase") {
          tryOn.hair = "longs";
        }
      }
      SWB.progress.renderShop();
      return;
    }
    if (isOwned(item.id)) {
      previewSet = tryOn = null;
    } else {
      SWB.ui.tryOn(item);
    }
    if (item.src === "soon" || (shopTab === "vest" && !isOwned(item.id))) {
      SWB.progress.renderShop();
      return;
    }
    if (item.excl && !item.prem && !isOwned(item.id)) {
      SWB.progress.renderShop();
      return;
    }
    if (isOwned(item.id)) {
      if (item.cat === "emote") {
        SWB.emotes.pickEmote(item);
      } else if (save.equip[item.cat] === item.id) {
        save.equip[item.cat] = DEFAULT_SAVE.equip[item.cat];
        previewEmote = null;
        if (item.cat === "gloves" && save.equip.emote === "e-imprevisibilite") {
          save.equip.emote = "e-poing";
        }
      } else {
        save.equip[item.cat] = item.id;
      }
      armedPurchase = null;
      SWB.engine.persist();
      SWB.ui.checkShop();
    } else if (armedPurchase === item.id || (shopTab === "store" && event.target.closest(".priceButton, .starCard"))) {
      /* en boutique, le bouton de prix achète tout de suite ; le reste de la carte fait essayer */
      armedPurchase = item.id;
      SWB.eco.pay(
        SWB.ui.priceOf(item),
        {
          loyal: true,
          bon: SWB.eco.bonFor(item),
          kind: item.prem ? "Premium" : rarityOf(item)[0] + " · " + categoryLabel(item.cat),
          title: item.name,
          note: SWB.wardrobe.noteWardrobe(item),
          label: "Boutique",
          color: rarityOf(item)[1],
        },
        () => {
          if (!save.owned[item.id]) {
            SWB.progress.addFans(10 + rarityOf(item)[2] * 7, "buy");
            save.owned[item.id] = true;
            SWB.wardrobe.markSeen(item.id);
            if (item.cat === "emote") {
              SWB.emotes.pickEmote(item);
            } else {
              save.equip[item.cat] = item.id;
            }
            armedPurchase = null;
            tryOn = null;
            SWB.engine.persist();
            SFX.buy();
            SWB.ui.checkShop();
            SWB.ui.hud();
            SWB.progress.renderShop();
          }
        },
      );
    } else {
      armedPurchase = item.id;
    }
    SWB.progress.renderShop();
  }
});

document.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-watch-video]");
  if (!target) return;
  const t = target.dataset.watchVideo;
  const runId = game.runId;
  if (!SWB.progress.videoAvailable(t)) return;
  const owned = save.owned;
  const slot = Number(target.dataset.slot);
  const chSlot = save.chSlots?.[slot];
  const r = game.sg;
  const d = activePass.id;
  videoPending = true;
  target.disabled = true;
  try {
    if ((await window.swbRewarded42.show(t))?.completed !== true || owned !== save.owned) return;
    const dayKey2 = dayKey();
    const weekKey = SWB.emotes.weekKey();
    const c = save.videos42 || {};
    const h = (save.videos42 =
      c.day === dayKey2 ? c : { day: dayKey2, week: weekKey, level: c.week === weekKey ? c.level : 0 });
    if (h.week !== weekKey) {
      h.week = weekKey;
      h.level = 0;
    }
    if (t === "wave") {
      if (game.mode !== "chance" || game.game !== "urban" || game.runId !== runId || game.second) return;
      game.skipped42 = true;
      byId("chanceYes").click();
      game.waveClearAt = 0;
      SWB.combat.spawnWave(game.wave + 1);
    } else if (t === "continue") {
      if (!r || game.sg !== r || r.cont || byId("sgContPop").hidden) return;
      SWB.combat.sangsueResumeReward(true);
    } else if (t === "chest") {
      if (!chSlot || save.chSlots?.[slot] !== chSlot || chSlot.st !== "open") return;
      chSlot.end -= 7200000;
    } else if (t === "level") {
      if (activePass.id !== d || SWB.progress.passLevel() >= activePass.tiers.length) return;
      SWB.progress.tierXPEconomy(SWB.progress.passState(), activePass.step);
    } else {
      if (t === "coins") {
        SWB.progress.recordTransaction(ECO.video, "Vidéo facultative");
        SWB.ui.toast("+" + ECO.video + " pièces", "Vidéo terminée", "Récompense");
      }
    }
    h.total = (h.total || 0) + 1;
    h[t] = (h[t] || 0) + 1;
    SWB.engine.persist();
    SWB.ui.hud();
  } catch {
    SWB.ui.toast("Vidéo indisponible", "Tu peux continuer à jouer.", "Vidéo");
  } finally {
    videoPending = false;
    target.disabled = false;
    if (!byId("shop").hidden) {
      SWB.progress.renderShop();
    }
    if (t === "chest" && !byId("chPop").hidden && save.chSlots?.[slot] === chSlot) {
      SWB.chests.renderChests();
      SWB.chests.chestDetail(slot);
    }
  }
});

let previewSet = null;

byId("items").addEventListener("click", (event) => {
  const target = event.target.closest("[data-challenge-filter]");
  if (target) {
    challengeFilter = target.dataset.challengeFilter;
    previewSet = armedPurchase = tryOn = previewEmote = null;
    SWB.progress.renderShop();
  }
});
