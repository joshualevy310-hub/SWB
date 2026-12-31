/* Boutons des réglages et du journal */

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-vault]");
  const fight = game.game === "vs" ? game.vs : game; /* coffre de duel, ou coffre de mode */
  const offerEl = byId("vaultOffer");
  if (!target || !offerEl || !offerEl.contains(target) || !fight?.offer50 || game.mode !== "over") return;
  const n = fight.offer50;
  if (target.dataset.vault !== "yes") {
    delete fight.offer50;
    offerEl.textContent = "Offre refusée · aucun débit";
    return;
  }
  const chestSlots = SWB.chests.chestSlots();
  const list = save.reserve50 || (save.reserve50 = []);
  if (list.length >= 4 || chestSlots.includes(null)) {
    delete fight.offer50;
    offerEl.textContent = "Offre indisponible · aucun débit";
    return;
  }
  SWB.eco.pay(
    SWB.eco.reservePrice(n),
    {
      kind: "Trésorerie",
      title: isModeChest(n) ? chestName(n) : "Coffre mystère",
      note: isModeChest(n) ? "Gardé en réserve" : "Type révélé après achat",
      label: "Trésorerie",
    },
    () => {
      if (fight.offer50 !== n) return;
      delete fight.offer50;
      list.push(n);
      const statisticsBook = SWB.stats.statisticsBook();
      statisticsBook.saved50 = (statisticsBook.saved50 || 0) + 1;
      if (!statisticsBook.received) {
        statisticsBook.received = {};
      }
      statisticsBook.received[n.t] = (statisticsBook.received[n.t] || 0) + 1;
      SWB.engine.persist();
      offerEl.textContent = chestName(n) + " · en réserve";
      SWB.ui.hud();
    },
  );
});

byId("vault").onclick = (event) => {
  const target = event.target.closest("[data-vault-swap]");
  if (!target || !hasPassPlus()) return;
  const chestSlots = SWB.chests.chestSlots();
  const s = +target.dataset.vaultSwap;
  const n = chestSlots.slice(0, s).findLastIndex((a) => a?.st === "lock");
  if (!(n < 0 || chestSlots[s]?.st !== "lock")) {
    [chestSlots[s], chestSlots[n]] = [chestSlots[n], chestSlots[s]];
    SWB.combat.fillChestSlots(chestSlots);
    SWB.engine.persist();
    SWB.chests.renderChests();
  }
};

byId("skipOffers").onchange = (event) => {
  save.skip50 = event.target.checked;
  SWB.engine.persist();
};

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-export],[data-fan-reward]");
  const dataset = target?.dataset;
  if (dataset?.export) {
    SWB.stats.downloadStatistics(dataset.export);
  }
  if (dataset?.fanReward) {
    SWB.stats.claimFanReward(dataset.fanReward, target);
  }
});

byId("settingsOdds").parentElement.addEventListener("toggle", () => {
  byId("settingsOdds").innerHTML =
    "<p>Victoire éligible en duel avec une place libre · 100 %. Entraînement et amical · 0 %. Places pleines : tu peux garder le coffre en trésorerie, au prix de sa valeur moyenne. Contre un smurf, on garde le plus rare de deux tirages. Les taux ci-dessous sont ceux d’un tirage.</p>" +
    CHEST_ORDER.slice()
      .reverse()
      .map(
        (o) =>
          `<div class="statLine"><span>${CHESTS[o][1]}<br><small>${formatDuration(chestDurationMs({ t: o }))}</small></span><b>${CHESTS[o][2].toLocaleString("fr-FR")} %</b></div>`,
      )
      .join("") +
    "<p>Pièces de base du coffre de rang</p>" +
    RANKS.map(
      ([o, e], index) =>
        `<div class="statLine">${e}<b>${SWB.chests.chestCoinRange({ t: "rang", rk: index }).join(" – ")}</b></div>`,
    ).join("") +
    "<p>Coffres de mode · un par partie, au meilleur palier atteint. Chances commun / rare / épique / légendaire.</p>" +
    Object.values(MODE_CHESTS)
      .map(
        (mode) =>
          `<div class="statLine">${CHESTS[mode.t][1]}<b>${SWB.catalog.translate(mode.goal)}${mode.goals.join(" / ")}</b></div>`,
      )
      .join("") +
    MODE_CHEST_STEPS.map(
      (step, index) =>
        `<div class="statLine"><span>Palier ${step}<br><small>${formatDuration(chestDurationMs({ t: "classique", lv: index + 1 }))}</small></span><b>${MODE_CHEST_ODDS[index].join(" / ")} %</b></div>`,
    ).join("") +
    "<p>Sangsue · conversion en coffre hémorragique puis chance d’objet hémorragique par coffre converti, hors garantie.</p>" +
    [3, 10, 18, 23, 50]
      .map(
        (o) =>
          `<div class="statLine">Table ${o}<b>${(100 * continueOdds(o)).toFixed(1)} % / ${(100 * sangsueHemoOdds(o)).toFixed(1)} %</b></div>`,
      )
      .join("");
});

document.addEventListener("click", (event) => {
  const item = ITEM_BY_ID[event.target.closest("[data-see-item]")?.dataset.seeItem];
  if (!item) return;
  const element = document.createElement("dialog");
  element.className = "tryDialog";
  element.innerHTML = `<b>${escapeHtml(item.name)}</b><img alt="Aperçu" src="${SWB.ui.lookThumb(SWB.wardrobe.wornWith({ [item.cat]: item.id }))}"><form method="dialog"><button class="sec">Fermer</button></form>`;
  document.body.append(element);
  element.onclose = () => element.remove();
  element.showModal();
});

byId("betaOptIn").onchange = (event) => {
  if (!telemetry.owner || telemetry.owner !== window.swbPlayer41) return;
  const e = (telemetry.on = event.target.checked);
  telemetry.q = [];
  localStorage.removeItem("swb-queue44:" + telemetry.owner);
  localStorage.setItem("swb-consent44:" + telemetry.owner, e ? "1" : "0");
  if (e) {
    SWB.stats.recordEvent("visit", { load: null, tutorial: !!save.tuto });
  }
  SWB.stats.settingsTelemetry();
};

setInterval(SWB.stats.flushEvents, 30000);
addEventListener("pagehide", SWB.stats.keepTelemetry);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    SWB.stats.keepTelemetry();
    SWB.stats.flushEvents();
  } else {
    if (telemetry.on) {
      SWB.stats.recordEvent("return", {});
    }
  }
});

addEventListener("offline", () => SWB.stats.recordEvent("disconnect", { mode: SWB.stats.modeTelemetry() }));

byId("betaFeedback").onclick = () => {
  const element = document.createElement("dialog");
  element.className = "messageDialog";
  element.innerHTML = `<form><b>TON AVIS · SWB @@VERSION@@</b><select aria-label="Sujet"><option>Bug</option><option>Équilibrage</option><option>Amélioration</option><option>Avis</option></select>
 <textarea aria-label="Message" maxlength="800" required rows="5" placeholder="Que s’est-il passé ? Dans quel mode ? Évite les données personnelles."></textarea>
 <small>Envoi avec ton compte et le dernier mode joué. Fenêtre de consultation de 90 jours.</small>
 <label><input type="checkbox"> Joindre les trois derniers codes d’erreur</label>
 <output aria-live="polite"></output><button type="submit" class="cta">Envoyer</button><button type="button" class="sec">Fermer</button></form>`;
  document.body.append(element);
  element.onclose = () => element.remove();
  element.showModal();
  const element2 = element.querySelector("form");
  const element3 = element2.querySelector("output");
  const transactionId = SWB.stats.transactionId();
  element2.querySelector("[type=button]").onclick = () => element.close();
  element2.onsubmit = async (event) => {
    event.preventDefault();
    if (!window.swbPlayer41 || !account.active) {
      element3.textContent = "Connecte-toi sur le site pour envoyer ton avis.";
      return;
    }
    const text = element2.querySelector("textarea").value.trim();
    if (text) {
      event.submitter.disabled = true;
      try {
        if ((await cloud.auth.getSession()).data.session?.user.id !== account.id) throw Error("session");
        SWB.account.onlineResult(
          await cloud.rpc("swb_events44", {
            batch: [
              {
                id: transactionId,
                kind: "feedback",
                at: Date.now(),
                data: {
                  topic: element2.querySelector("select").value,
                  message: text,
                  mode: SWB.stats.modeTelemetry(),
                  errors: element2.querySelector("input").checked ? [...incidentCounts.keys()].slice(-3) : [],
                },
              },
            ],
            summary: null,
          }),
        );
        element3.textContent = "Merci, ton avis a été reçu.";
        element2.querySelector("textarea").disabled = true;
      } catch {
        element3.textContent = "Échec de l’envoi. Ton message reste ici.";
        event.submitter.disabled = false;
      }
    }
  };
};

byId("countryScope").onclick = async () => {
  if (telemetry.filter) {
    telemetry.filter = false;
    byId("countryScope").textContent = "Afficher mon pays";
    byId("boardRank").textContent = "";
    SWB.network.renderOnline();
    return;
  }
  if (!save.country || !net.ready) {
    byId("boardRank").textContent = "Connecte-toi et choisis ton pays dans ton profil.";
    return;
  }
  try {
    const onlineResult = SWB.account.onlineResult(
      await cloud
        .from("players")
        .select("id,name,cc,elo,games")
        .eq("cc", save.country)
        .gt("games", 0)
        .order("elo", { ascending: false })
        .limit(50),
    );
    telemetry.filter = true;
    telemetry.local = onlineResult;
    byId("countryScope").textContent = "Classement mondial";
    byId("boardRank").textContent = save.country + " · " + onlineResult.length + " joueurs classés";
    SWB.network.renderOnline();
  } catch {
    byId("boardRank").textContent = "Classement indisponible. Réessaie plus tard.";
  }
};

byId("hammerLoan").querySelector("button").onclick = () => {
  if (!(shopTab !== "vest" || save.owned["g-hemo-sentence"] || (!SWB.ui.activeLoan() && !SWB.ui.hasLabAccess()))) {
    if (saveFailureReason) {
      SWB.ui.toast("Essai indisponible", "Sauvegarde verrouillée");
      return;
    }
    if (!save.loan45) {
      save.loan45 = {
        start: serverNow(),
        previous: SWB.wardrobe.hasDemonLoan() ? save.demon451.before.gloves : save.equip.gloves,
      };
    }
    if (SWB.ui.activeLoan()) {
      if (SWB.wardrobe.hasDemonLoan()) {
        save.demon451.before.gloves = "g-hemo-sentence";
      }
      save.equip.gloves = "g-hemo-sentence";
      tryOn = null;
      armedPurchase = null;
      SWB.engine.persist();
    }
    SWB.progress.renderShop();
  }
};

document.addEventListener("visibilitychange", SWB.ui.checkLoan);
setInterval(SWB.ui.checkLoan, 1000);
