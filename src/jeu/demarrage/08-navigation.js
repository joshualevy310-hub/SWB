/* Boutons de navigation et barre du bas */

let currentNotice = null;
let noticeReadyAt = 0;

document.addEventListener("visibilitychange", () => {
  if (document.hidden && currentNotice?.defer) {
    SWB.ui.holdNotification();
  }
  if (!document.hidden) {
    SWB.ui.nextToast();
  }
});

if (byId("loadScr")) {
  byId("loadTip").textContent = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
  loadingBar.p = 0;
  SWB.ui.loadTo(85, 1100);
  const e = () => {
    SWB.ui.loadTo(100, 260);
    setTimeout(SWB.ui.loadHide, 380);
  };
  let t = false;
  const s = () => {
    if (!t) {
      t = true;
      e();
    }
  };
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : null, new Promise((n) => setTimeout(n, 1100))]),
    new Promise((n) => setTimeout(n, 3500)),
  ]).then(s, s);
}

if (byId("oppCard")) {
  byId("oppCard").addEventListener("pointerdown", (event) => {
    event.stopPropagation();
    SWB.ui.oppCardHide(true);
  });
}

document.querySelectorAll("[data-go]").forEach((element) => {
  element._go = true;
  element.addEventListener("click", () => {
    SWB.engine.audio();
    SWB.ui.show(element.dataset.go);
  });
});

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-go]");
  if (!(!target || target._go)) {
    SWB.engine.audio();
    SWB.ui.show(target.dataset.go === "settings" && save.modAcc && !devUnlocked ? "menu" : target.dataset.go);
  }
});

byId("overBack").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.ui.backAfterGame();
});

for (const o of [
  "academy",
  "rules",
  "replays",
  "account",
  "daily",
  "bossScr",
  "vsPick",
  "train",
  "free",
  "settings",
  "shop",
  "trophies",
  "online",
  "career",
]) {
  const element = byId(o);
  const element2 = element && element.querySelector(".card");
  if (!element2) continue;
  const s = [...element2.querySelectorAll("button")].find(
    (element) => element.id === "accBack" || (element.dataset.go && element.textContent.trim() === "Retour"),
  );
  if (!s) continue;
  const element3 = document.createElement("div");
  element3.className = "topbar";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "backbtn";
  button.setAttribute("aria-label", "Retour");
  button.innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  button.addEventListener("click", () => s.click());
  element3.appendChild(button);
  const element4 = element2.querySelector(":scope > h2, :scope > .headrow");
  if (element4) {
    element3.appendChild(element4);
  }
  element2.prepend(element3);
  s.hidden = true;
  const target = s.closest(".btnrow");
  if (target) {
    target.classList.add("solo");
  }
}

byId("quitBtn").addEventListener("click", () => {
  const quitBtnEl = byId("quitBtn");
  if (!quitBtnEl.dataset.sure) {
    quitBtnEl.dataset.sure = "1";
    quitBtnEl.textContent = game.vs && game.vs.online ? "Abandonner ? (défaite)" : "Quitter ?";
    setTimeout(() => {
      if (quitBtnEl.dataset.sure) {
        delete quitBtnEl.dataset.sure;
        quitBtnEl.textContent = "✕";
      }
    }, 2500);
    return;
  }
  delete quitBtnEl.dataset.sure;
  quitBtnEl.textContent = "✕";
  SWB.ui.quitGame();
});

/* glisser le doigt d'un onglet à l'autre */
(() => {
  const busy = (target) => {
    for (let element = target; element && element !== document.body; element = element.parentElement) {
      if (
        element.matches?.(
          "input,select,textarea,.shopnav,[role=tablist],.tabs,.gpsw,.elopop,.offgraph,.stbars,#preview",
        )
      )
        return true;
      const { overflowX } = getComputedStyle(element);
      if (/(auto|scroll)/.test(overflowX) && element.scrollWidth > element.clientWidth + 4) return true;
    }
    return false;
  };
  let swipe = null;
  const drop = () => {
    if (swipe?.turn && SWB.ui.turning()) {
      SWB.ui.settleTurn(false);
    }
    swipe = null;
  };
  const paint = () => {
    if (!swipe) return;
    swipe.raf = 0;
    if (swipe.turn && SWB.ui.turning()) SWB.ui.moveTurn(swipe.shift);
  };
  document.addEventListener(
    "touchstart",
    (event) => {
      drop();
      const tab = SWB.ui.currentTab();
      if (byId("tabbar").hidden || SWB.ui.turning() || event.touches.length !== 1) return;
      if (!TAB_ORDER.includes(tab) || busy(event.target)) return;
      const touch = event.touches[0];
      swipe = { x: touch.clientX, y: touch.clientY, at: Date.now(), from: tab, d: 0, shift: 0, raf: 0 };
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (event) => {
      if (!swipe) return;
      if (event.touches.length !== 1) return drop();
      const touch = event.touches[0];
      const c = touch.clientX - swipe.x;
      const h = touch.clientY - swipe.y;
      if (!swipe.to) {
        if (Math.abs(h) > 12 && Math.abs(h) > Math.abs(c)) return drop();
        if (Math.abs(c) < 14 || Math.abs(c) < Math.abs(h) * 1.3) return;
        const tabs = TAB_ORDER.filter((tab) => !byId("tabbar").querySelector(`[data-tab="${tab}"]`).hidden);
        swipe.dir = c < 0 ? 1 : -1;
        swipe.to = tabs[tabs.indexOf(swipe.from) + swipe.dir];
        swipe.x = touch.clientX;
        if (!swipe.to) return drop();
        swipe.width = byId("tabbar").parentElement.clientWidth;
        swipe.turn = !reducedMotion && SWB.ui.beginTurn(swipe.to, swipe.dir);
      }
      if (event.cancelable) event.preventDefault();
      swipe.d = touch.clientX - swipe.x;
      swipe.shift = -swipe.dir * clamp(-swipe.dir * swipe.d, 0, swipe.width);
      swipe.raf ||= requestAnimationFrame(paint);
    },
    { passive: false },
  );
  document.addEventListener(
    "touchend",
    () => {
      if (!swipe?.to) return drop();
      const { turn, dir, d, at, width, to, shift } = swipe;
      const far = -dir * d + 14;
      const ok = far > Math.min(96, width * 0.25) || (far > 40 && far / (Date.now() - at + 1) > 0.55);
      swipe = null;
      if (turn && SWB.ui.turning()) {
        SWB.ui.moveTurn(shift);
        SWB.ui.settleTurn(ok);
      } else if (!turn && ok) {
        SWB.ui.openTab(to);
      }
    },
    { passive: true },
  );
  document.addEventListener("touchcancel", drop, { passive: true });
})();

byId("tabbar").addEventListener("click", (event) => {
  const target = event.target.closest("[data-tab]");
  if (!target || target.hidden) return;
  SWB.engine.audio();
  SWB.ui.goTab(target.dataset.tab);
});

byId("passW").addEventListener("click", () => {
  if (!(!SWB.ui.menuAccess().pass && !SWB.ui.hasLabAccess())) {
    SWB.engine.audio();
    shopTab = "pass";
    SWB.progress.renderShop.passScrolled = false;
    SWB.ui.show("shop");
  }
});
