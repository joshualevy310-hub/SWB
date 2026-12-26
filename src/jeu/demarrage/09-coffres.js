/* Boutons des coffres */

byId("chx").addEventListener("pointerdown", (event) => {
  if (!chestShow || event.target.closest("#chxSum, #chxSkip, .cxb")) return;
  event.preventDefault();
  const now = performance.now();
  if (chestShow.ph === "intro") {
    if (now - chestShow.t0 < (reducedMotion ? 0 : 280)) return;
    chestShow.ph = "open";
    chestShow.o0 = now;
    byId("chxHint").hidden = true;
    try {
      SFX.whoosh();
    } catch (err) {
      SWB.engine.reportIncident("025-ouverture-un-seul-ecran-une-an.1", err);
    }
    return;
  }
  if (chestShow.ph === "cards") {
    if (obsidianReveal || now - chestShow.tap < 260) return;
    chestShow.tap = now;
    const t = chestShow.r;
    /* premier toucher : révéler tout de suite ; ensuite : la suite */
    if (t) {
      if (t.on) {
        if (now - t.on > 420) {
          SWB.chests.showNext();
        }
      } else {
        t.charge = Math.min(t.charge, now - t.t0);
      }
    }
  }
});

byId("chxSkip").addEventListener("click", (event) => {
  event.stopPropagation();
  if (!(!chestShow || chestShow.ph === "sum")) {
    chestShow.shake = chestShow.flash = 0;
    chestShow.c0 = chestShow.c0 || performance.now();
    chestShow.k = 1;
    chestShow.pt.length = 0;
    if (chestShow.rw.length > 1) {
      chestShow.r = null;
      SWB.chests.showSummary();
    } else {
      chestShow.ph = "cards";
      chestShow.i = 0;
      byId("chxHint").hidden = byId("chxSkip").hidden = true;
      SWB.chests.startReveal(chestShow.rw[0], true);
    }
  }
});

byId("chPop").addEventListener("click", (event) => {
  const target = event.target.closest("[data-mclv]");
  if (target) {
    byId("mcLv").value = target.dataset.mclv;
    return;
  }
  {
    const target = event.target.closest("[data-chm],[data-mct]");
    if (target) {
      SWB.engine.audio();
      if (target.dataset.chm) SWB.tools.modChestPick(+target.dataset.chm);
      else {
        const [s, n, step] = target.dataset.mct.split(":");
        const chestSlots = SWB.chests.chestSlots();
        const l = +(byId("mcRk") ? byId("mcRk").value : 3);
        const off = byId("mcOff") ? byId("mcOff").checked : false;
        chestSlots[+s] = { t: n, rk: l, off: off, st: "ready", at: Date.now() };
        if (step) {
          Object.assign(chestSlots[+s], SWB.chests.modeChest(n, +step), { st: "ready" });
        }
        if (n === "sang" || n === "hemo") {
          const d = clamp(Math.round(+byId("mcLv")?.value) || 1, 1, 100);
          save.mcLv60 = d;
          Object.assign(chestSlots[+s], { lv: d, off: false, dur: sangsueChestMinutes(n, d) });
        }
        SWB.engine.persist();
        byId("chPop").hidden = true;
        SWB.chests.renderChests();
        SWB.ui.toast(chestName(chestSlots[+s]), "Prêt à ouvrir (double-tape)", "Modérateur");
      }
      return;
    }
  }
  const target2 = event.target.closest("[data-cho],[data-chs],[data-chk],[data-chx],[data-chh]");
  if (!target2) {
    if (event.target === byId("chPop")) {
      byId("chPop").hidden = true;
    }
    return;
  }
  SWB.engine.audio();
  if (target2.dataset.chh) {
    const t = +target2.dataset.chh;
    const s = SWB.chests.chestSlots()[t];
    if (!s || s !== byId("chPopCard").currentChest || s.st !== "open") return;
    const instantPrice = SWB.chests.instantPrice(s);
    SWB.eco.pay(
      instantPrice,
      {
        kind: "Coffres",
        title: "Ouvrir maintenant",
        note: "Gratuit si tu attends la fin du délai.",
        label: "Accélération",
        color: chestColor(s),
      },
      (a) => {
        if (SWB.chests.chestSlots()[t] !== s) return;
        if (a.k !== "free") {
          s.acceleration = instantPrice;
        }
        s.end = Date.now();
        SWB.chests.openChest(t);
      },
    );
    return;
  }
  if (target2.dataset.cho) {
    SWB.chests.openChest(+target2.dataset.cho);
  } else if (target2.dataset.chs) {
    SWB.chests.startChest(+target2.dataset.chs);
  } else if (target2.dataset.chk) {
    SWB.chests.openChest(+target2.dataset.chk, true);
  } else {
    byId("chPop").hidden = true;
  }
});

let pendingSlotTap = null;

{
  let o = 0;
  let e = 0;
  let t = false;
  const shopEl = byId("shop");
  shopEl.addEventListener(
    "touchstart",
    (event) => {
      if (!(shopTab !== "pass" || !event.touches[0])) {
        t = true;
        o = event.touches[0].clientX;
        e = event.touches[0].clientY;
      }
    },
    { passive: true },
  );
  shopEl.addEventListener(
    "touchend",
    (event) => {
      if (!t || shopTab !== "pass") return;
      t = false;
      const changedTouch = event.changedTouches[0];
      if (!changedTouch) return;
      const l = changedTouch.clientX - o;
      const r = changedTouch.clientY - e;
      if (Math.abs(l) < 70 || Math.abs(l) < Math.abs(r) * 1.6) return;
      const passes = PASSES.filter(isPassAvailable);
      const index = passes.indexOf(activePass);
      const u = clamp(index + (l < 0 ? 1 : -1), 0, passes.length - 1);
      if (!(u === index || index < 0)) {
        activePass = passes[u];
        SWB.progress.passState();
        SWB.progress.renderShop.passScrolled = false;
        SWB.progress.renderShop();
        try {
          SFX.ui("tab");
        } catch (err) {
          SWB.engine.reportIncident("025-ouverture-un-seul-ecran-une-an.2", err);
        }
      }
    },
    { passive: true },
  );
}

byId("chSlots").addEventListener("click", (event) => {
  const target = event.target.closest("[data-slot]");
  if (!target) return;
  SWB.engine.audio();
  const t = +target.dataset.slot;
  const chestSlot = SWB.chests.chestSlots()[t];
  if (!chestSlot) {
    if (save.modAcc) {
      SWB.tools.modChestPick(t);
    }
    return;
  }
  if (pendingSlotTap && pendingSlotTap.i === t) {
    clearTimeout(pendingSlotTap.to);
    pendingSlotTap = null;
    if (isChestReady(chestSlot)) {
      SWB.chests.openChest(t);
    } else if (hasFreeKeys() || save.keys > 0) {
      SWB.chests.openChest(t, true);
    } else {
      SWB.chests.chestDetail(t);
    }
    return;
  }
  if (pendingSlotTap) {
    clearTimeout(pendingSlotTap.to);
  }
  pendingSlotTap = {
    i: t,
    to: setTimeout(() => {
      pendingSlotTap = null;
      SWB.chests.chestDetail(t);
    }, 280),
  };
});

setInterval(() => {
  try {
    if (!byId("chPop").hidden) {
      const element = byId("chPopCard").querySelector("[data-chh]");
      if (element) {
        const e = +element.dataset.chh;
        const chestSlot = SWB.chests.chestSlots()[e];
        if (!chestSlot || chestSlot !== byId("chPopCard").currentChest) {
          byId("chPop").hidden = true;
        } else if (isChestReady(chestSlot)) {
          SWB.chests.chestDetail(e);
        } else {
          if (element.dataset.px !== String(SWB.chests.instantPrice(chestSlot))) {
            element.dataset.px = SWB.chests.instantPrice(chestSlot);
            element.innerHTML = "Ouvrir maintenant " + SWB.eco.tag(SWB.chests.instantPrice(chestSlot));
          }
        }
      }
    }
    if (!byId("menu").hidden) {
      const chestSlots = SWB.chests.chestSlots();
      const chSlotsEl = byId("chSlots");
      SWB.combat.renderReserve(chestSlots);
      chestSlots.forEach((chestSlot, index) => {
        const element = chSlotsEl.children[index] && chSlotsEl.children[index].querySelector("small");
        if (chestSlot && element) {
          const isChestReady2 = isChestReady(chestSlot);
          element.textContent = isChestReady2
            ? "Prêt !"
            : chestSlot.st === "open"
              ? formatDuration(chestTimeLeft(chestSlot))
              : formatDuration(chestDurationMs(chestSlot));
          chSlotsEl.children[index].classList.toggle("ready", isChestReady2);
        }
      });
    }
  } catch (err) {
    SWB.engine.reportIncident("025-ouverture-un-seul-ecran-une-an.3", err);
  }
}, 1000);

requestAnimationFrame(SWB.chests.chestTick);

byId("chestFx").addEventListener("click", () => {
  const chestFxEl = byId("chestFx");
  if (
    chestFxEl.dataset.ready &&
    ((chestFxEl.hidden = true), chestFxEl.classList.remove("go"), typeof pendingChests < "u" && pendingChests.length)
  ) {
    const pendingChest = pendingChests.shift();
    setTimeout(() => SWB.chests.chestFx(pendingChest[0], pendingChest[1], pendingChest[2]), 120);
  }
});
