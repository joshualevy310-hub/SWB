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

(() => {
  const list = ["shop", "vest", "play", "duel", "troph"];
  const element = document.querySelector(".stage");
  const t = (u) => {
    for (let p = u; p && p !== document.body; p = p.parentElement) {
      if (
        p.matches &&
        p.matches("input,select,textarea,.shopnav,[role=tablist],.tabs,.gpsw,.elopop,.offgraph,.stbars,#preview")
      )
        return true;
      const computedStyle = getComputedStyle(p);
      if (/(auto|scroll)/.test(computedStyle.overflowX) && p.scrollWidth > p.clientWidth + 4) return true;
    }
    return false;
  };
  const s = () => SCREENS.map((screen) => byId(screen)).find((element) => element && !element.hidden);
  const n = (u) => byId("tabbar").querySelector(`[data-tab="${u}"]`);
  let a = null;
  let l;
  const r = (u) => "translate3d(" + u + "px,0,0)";
  const d = () => {
    const u = a;
    a = null;
    if (u?.oldSec) {
      cancelAnimationFrame(u.raf);
      u.slide?.remove();
      u.oldSec.style.transform = "";
      u.oldSec.style.willChange = "";
      u.motion?.cancel();
    }
  };
  function f(u) {
    u.raf = 0;
    if (!(u !== a || u.anim || reducedMotion)) {
      u.oldSec.style.transform = r(u.shift);
      u.slide.style.transform = r(u.shift + u.width * u.dir);
    }
  }
  document.addEventListener(
    "touchstart",
    (event) => {
      if (a && a.anim) return;
      d();
      const tabbarEl = byId("tabbar");
      if (tabbarEl.hidden || event.touches.length !== 1 || t(event.target)) return;
      const element = tabbarEl.querySelector('[aria-current="page"]');
      if (!element || list.indexOf(element.dataset.tab) < 0) return;
      const touch = event.touches[0];
      a = { x: touch.clientX, y: touch.clientY, at: Date.now(), lock: null, from: element.dataset.tab, d: 0 };
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (event) => {
      if (!a || a.anim || a.lock === "no") return;
      if (event.touches.length !== 1) {
        d();
        return;
      }
      const touch = event.touches[0];
      const c = touch.clientX - a.x;
      const h = touch.clientY - a.y;
      if (!a.lock) {
        if (Math.abs(h) > 12 && Math.abs(h) > Math.abs(c)) {
          a.lock = "no";
          return;
        }
        if (Math.abs(c) < 14 || Math.abs(c) < Math.abs(h) * 1.3) return;
        const list2 = list.filter((A) => !n(A).hidden);
        const index = list2.indexOf(a.from);
        const y = index + (c < 0 ? 1 : -1);
        if (y < 0 || y >= list2.length) {
          a.lock = "no";
          return;
        }
        const oldSec = s();
        if (!oldSec) {
          a.lock = "no";
          return;
        }
        l?.cancel();
        Object.assign(a, { lock: "h", to: list2[y], dir: c < 0 ? 1 : -1, oldSec: oldSec, width: element.clientWidth });
        if (!reducedMotion) {
          const element2 = document.createElement("div");
          element2.className = "slideRow";
          element2.setAttribute("aria-hidden", "true");
          element2.textContent = n(a.to).textContent.trim();
          element2.style.transform = r(a.width * a.dir);
          element.insertBefore(element2, oldSec.parentElement === element ? oldSec : null);
          oldSec.style.willChange = "transform";
          a.slide = element2;
        }
      }
      if (
        a.lock === "h" &&
        (event.cancelable && event.preventDefault(),
        (a.d = c),
        (a.shift = -a.dir * clamp(-a.dir * c, 0, a.width)),
        !a.raf && !reducedMotion)
      ) {
        const g = a;
        g.raf = requestAnimationFrame(() => f(g));
      }
    },
    { passive: false },
  );
  document.addEventListener(
    "touchend",
    () => {
      const u = a;
      if (u?.anim) return;
      if (u?.lock !== "h" || s() !== u.oldSec) {
        d();
        return;
      }
      const p = -u.dir * u.d;
      const c = p > Math.min(96, u.width * 0.25) || (p > 40 && p / (Date.now() - u.at + 1) > 0.55);
      const h = () => {
        if (u !== a || (d(), !c || s() !== u.oldSec || !n(u.from)?.matches('[aria-current="page"]'))) return;
        n(u.to)?.click();
        const v = s();
        if (v && !reducedMotion && v.animate) {
          l = v.animate(
            [
              { opacity: 0.55, transform: r(u.dir * 30) },
              { opacity: 1, transform: r(0) },
            ],
            { duration: 165, easing: "ease-out" },
          );
        }
      };
      if (reducedMotion || !u.slide || !u.oldSec.animate) {
        h();
        return;
      }
      f(u);
      u.anim = true;
      const g = c ? -u.dir * u.width : 0;
      const b = {
        duration: Math.round(100 + (110 * Math.abs(g - u.shift)) / u.width),
        easing: "cubic-bezier(.18,.7,.27,1)",
        fill: "forwards",
      };
      const y = (v, A) => v.animate([{ transform: r(A + u.shift) }, { transform: r(A + g) }], b);
      y(u.slide, u.width * u.dir);
      u.motion = y(u.oldSec, 0);
      u.motion.finished.then(h, () => {
        if (a === u) {
          d();
        }
      });
    },
    { passive: true },
  );
  document.addEventListener("touchcancel", d, { passive: true });
})();

byId("tabbar").addEventListener("click", (event) => {
  const target = event.target.closest("[data-tab]");
  if (!target || (SWB.engine.audio(), target.hidden)) return;
  const tab = target.dataset.tab;
  if (tab === "shop" || tab === "vest") {
    previewEmote = tryOn = armedPurchase = previewSet = null;
  }
  if (tab === "play") {
    SWB.ui.show("menu");
  } else if (tab === "shop") {
    shopTab = shopTab === "week" ? shopTab : "day";
    SWB.ui.show("shop");
  } else if (tab === "vest") {
    shopTab = "vest";
    SWB.ui.show("shop");
  } else if (tab === "duel") {
    SWB.ui.show("online");
  } else {
    if (tab === "troph") {
      SWB.ui.show("trophies");
    }
  }
});

byId("passW").addEventListener("click", () => {
  if (!(!SWB.ui.menuAccess().pass && !SWB.ui.hasLabAccess())) {
    SWB.engine.audio();
    shopTab = "pass";
    SWB.progress.renderShop.passScrolled = false;
    SWB.ui.show("shop");
  }
});
