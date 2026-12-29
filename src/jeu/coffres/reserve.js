/* Réserve et offres après un combat */

SWB.combat.fillChestSlots = function (list, t = serverNow()) {
  const hasPassPlus2 = hasPassPlus();
  const n = save;
  let a = false;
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

SWB.combat.reserveOfferMarkup = function (fight) {
  return fight.offer50
    ? `<section class="vault" id="vaultOffer"><strong>Trésorerie · ${isModeChest(fight.offer50) ? chestName(fight.offer50) : "coffre mystère"}</strong>
 <small>Places pleines${isModeChest(fight.offer50) ? "" : " · type révélé après achat"} · ${4 - (save.reserve50 || []).length} places de réserve</small>
 <button data-vault="yes" ${SWB.eco.canPay(SWB.eco.reservePrice(fight.offer50)) ? "" : "disabled"}>Garder ${SWB.eco.tag(SWB.eco.reservePrice(fight.offer50))}</button> <button data-vault="no">Refuser</button></section>`
    : "";
};

SWB.combat.renderReserve = function (chestSlots) {
  const vaultEl = byId("vault");
  const s = save.reserve50 || [];
  const list = chestSlots.flatMap((chestSlot, index) => (chestSlot?.st === "lock" ? [index] : []));
  byId("chSlots").classList.toggle("fiveSlots", chestSlots.length === 5);
  const a =
    (hasPassPlus() && list.length
      ? "<strong>File d’attente</strong>" +
        list
          .map(
            (l, index) =>
              '<div class="vaultRow"><span>' +
              (index + 1) +
              " · " +
              escapeHtml(chestShortName(chestSlots[l])) +
              "</span><time>Prêt vers " +
              new Date(chestSlots[l].end).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) +
              "</time>" +
              (index ? '<button data-vault-swap="' + l + '" aria-label="Avancer dans la file">↑</button>' : "") +
              "</div>",
          )
          .join("")
      : "") +
    (chestSlots.includes(null)
      ? ""
      : "<strong>Trésorerie · " +
        s.length +
        '/4</strong><small>Transfert automatique dès qu’une place se libère.</small><div class="vaultSlots">' +
        Array.from(
          { length: 4 },
          (l, r) => "<span>" + (s[r] ? escapeHtml(chestShortName(s[r])) : "Libre") + "</span>",
        ).join("") +
        "</div>");
  if (vaultEl._last !== a) {
    vaultEl.hidden = !a;
    vaultEl.innerHTML = a;
    vaultEl._last = a;
  }
};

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
