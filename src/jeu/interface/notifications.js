/* Notifications */

SWB.ui.menuNotification = function () {
  return (
    !!noticeKey &&
    !["over", "rules", "welcome", "wait"].includes(noticeKey) &&
    game.mode === "menu" &&
    byId("over").hidden &&
    byId("loadScr").hidden &&
    byId("dsPop").hidden &&
    !document.hidden &&
    performance.now() >= noticeReadyAt
  );
};

SWB.ui.toast = function (name, sub, label = "Trophée débloqué") {
  noticeQueue.push({
    name: name,
    sub: sub,
    label: label,
    award: label === "Trophée débloqué",
    defer:
      label === "Trophée débloqué" ||
      [
        "Palmarès",
        "Défi du boss réussi",
        "Défi du jour réussi",
        "Défi XP Pass+",
        "Défi XP de la semaine",
        "Fans",
        "Coffres",
        "Look de l’Urbain",
      ].includes(label),
  });
  SWB.ui.nextToast();
};

SWB.ui.holdNotification = function () {
  const toastEl = byId("toast");
  if (currentNotice?.defer && !currentNotice.read) {
    noticeQueue.unshift(currentNotice);
  }
  clearTimeout(noticeTimer);
  noticeTimer = 0;
  currentNotice = null;
  toastEl.hidden = true;
  toastEl.classList.remove("show");
};

SWB.ui.nextToast = function () {
  if (currentNotice || !noticeQueue.length) return;
  clearTimeout(noticeTimer);
  noticeTimer = 0;
  const menuNotification = SWB.ui.menuNotification();
  const index = noticeQueue.findIndex((a) =>
    a.defer ? menuNotification : noticeKey !== "welcome" && (save.tuto || game.tuto || menuNotification),
  );
  if (index < 0) {
    if (
      noticeKey &&
      noticeKey !== "over" &&
      noticeKey !== "welcome" &&
      noticeKey !== "wait" &&
      noticeKey !== "rules" &&
      game.mode === "menu" &&
      !document.hidden
    ) {
      noticeTimer = setTimeout(SWB.ui.nextToast, 200);
    }
    return;
  }
  const s = (currentNotice = noticeQueue.splice(index, 1)[0]);
  const toastEl = byId("toast");
  if (s.award && !s.group48) {
    const noticeQueue2 = noticeQueue.filter((l) => l.award);
    if (noticeQueue2.length) {
      for (const l of noticeQueue2) noticeQueue.splice(noticeQueue.indexOf(l), 1);
      s.name = noticeQueue2.length + 1 + " trophées débloqués";
      s.label = "Palmarès";
      s.sub = "Récompenses à récupérer · Voir le palmarès";
      s.group48 = true;
    }
  }
  toastEl.dataset.badge = s.label === "Fans" ? "fan" : s.award ? "rank" : "info";
  toastEl.classList.toggle("earnedRow", s.award);
  toastEl.style.setProperty(
    "--award",
    s.label === "Fans" ? "#ff92bc" : s.award ? (parseInt(s.sub, 10) >= 100 ? "#e1acff" : "#ffce61") : "#76dbff",
  );
  toastEl.querySelector("b").textContent = s.name;
  toastEl.querySelector("span").textContent = s.sub;
  toastEl.querySelector("small").textContent = s.label;
  toastEl.hidden = false;
  toastEl.classList.remove("show");
  toastEl.offsetWidth;
  toastEl.classList.add("show");
  if (!s.rang && (s.award || ["Défi du boss réussi", "Défi du jour réussi"].includes(s.label))) {
    s.rang = true;
    SFX.trophy();
  }
  noticeTimer = setTimeout(() => {
    s.read = true;
    toastEl.classList.remove("show");
    noticeTimer = setTimeout(() => {
      toastEl.hidden = true;
      currentNotice = null;
      SWB.ui.nextToast();
    }, 260);
  }, 2300);
};

const noticeQueue = [];
let noticeTimer = 0;
let noticeKey = "";
