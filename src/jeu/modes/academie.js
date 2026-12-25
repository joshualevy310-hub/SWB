/* Leçons et examens de l'Académie */

SWB.training.academyStart = function (acago) {
  const academyLesson = ACADEMY_LESSONS.find((academyLesson) => academyLesson.id === acago);
  if (!academyLesson) return;
  if (academyLesson.exam) {
    if (!examUnlocked(academyLesson)) {
      SWB.ui.toast("Examen verrouillé", "Il te faut : " + examRequirement(academyLesson), "Académie");
      return;
    }
    SWB.stats.recordEvent("lesson", { id: acago, done: false });
    game.aca = { id: acago, L: academyLesson, c: {}, done: false };
    game.backTo = "academy";
    game.free = null;
    game.vsKey = academyLesson.examKey;
    SWB.combat.start("vs");
    return;
  }
  const academyLevel2 = ACADEMY_LEVELS[academyLevel()];
  const merged = academyLesson.bot.d ? Object.assign({}, academyLesson.bot.d) : null;
  if (merged && academyLesson.bot.type !== "passif") {
    if (merged.wind) {
      merged.wind = Math.round(merged.wind * academyLevel2.w);
    }
    if (merged.idle) {
      merged.idle = merged.idle.map((l) => Math.round(l * academyLevel2.i));
    }
    if (merged.react) {
      merged.react = Math.round(merged.react * academyLevel2.w);
    }
    if (merged.dodgeP != null) {
      merged.dodgeP = clamp(merged.dodgeP + academyLevel2.dp, 0, 0.95);
    }
  }
  const merged2 = Object.assign({ type: academyLesson.bot.type, lvl: "normal", inf: "1" }, { d: merged, aca: acago });
  SWB.stats.recordEvent("lesson", { id: acago, done: false });
  game.aca = { id: acago, L: academyLesson, c: {}, done: false, lvl: academyLevel() };
  game.backTo = "academy";
  save.train = save.train || {};
  game.free = null;
  game.vsKey = "train";
  game.acaCfg = merged2;
  SWB.combat.start("trainvs");
};

SWB.training.academyEvent = function (e, t) {
  const aca = game.aca;
  if (!aca || aca.done || !game.vs || !game.vs.aca || SWB.stats.faultProgress(aca, e, t)) return;
  const n = aca.c;
  if (e === "hit" && /APRÈS DANSE/.test(t.tag)) {
    n.dancehit = (n.dancehit || 0) + 1;
  }
  if (e === "hit" && /PLEINE DANSE/.test(t.tag)) {
    n.foedance = (n.foedance || 0) + 1;
  }
  if (e === "hurt") {
    n._cd = 0;
    return;
  }
  if (e === "parry" && t && t.adv) {
    n.parryadv = (n.parryadv || 0) + 1;
  }
  if (e === "dodge") {
    if (t.adv) {
      n.dodgeadv = (n.dodgeadv || 0) + 1;
    }
    if (t.bit) {
      n.dodgebit = (n.dodgebit || 0) + 1;
    }
    n._cd = t.chainPos === 0 ? 1 : n._cd === t.chainPos ? t.chainPos + 1 : 0;
    if (t.chainLen === 3 && t.chainPos === 2 && n._cd === 3) {
      n.dodgecombo3 = (n.dodgecombo3 || 0) + 1;
    }
  }
  if (e === "hit") {
    n.hit = (n.hit || 0) + 1;
    n.typesSet = n.typesSet || {};
    n.typesSet[t.type] = 1;
    n.types = Object.keys(n.typesSet).length;
    if (/INTERROMPU/.test(t.tag)) {
      n.intr = (n.intr || 0) + 1;
    }
    if (t.tag) {
      n.bonus = (n.bonus || 0) + 1;
    }
    if (t.adv) {
      n.adv = (n.adv || 0) + 1;
    }
  } else if (e === "dodge") {
    n.dodge = (n.dodge || 0) + 1;
    n["dodge:" + t.gr] = (n["dodge:" + t.gr] || 0) + 1;
  } else {
    n[e] = (n[e] || 0) + 1;
  }
  if (aca.L.need.every(([a, l]) => (n[a] || 0) >= l)) {
    SWB.training.academyWin();
  }
};

SWB.training.academyWin = function () {
  const aca = game.aca;
  aca.done = true;
  const t = !academyProgress()[aca.id];
  academyProgress()[aca.id] = Math.max(
    academyProgress()[aca.id] || 0,
    aca.L.exam ? 1 : ACADEMY_LEVELS[aca.lvl || "normal"].s,
  );
  {
    const s = aca.L.exam ? (aca.L.adv ? ["o-swb-surv", "Survêtement SWB"] : ["o-swb", "T-shirt SWB"]) : null;
    if (s && !save.owned[s[0]]) {
      save.owned[s[0]] = true;
      setTimeout(
        () => SWB.ui.toast(s[1] + " débloqué", "Diplômé de l’Académie : il t’attend au vestiaire", "Récompense"),
        2300,
      );
    }
  }
  SWB.engine.persist();
  if (SFX.trophy) {
    SFX.trophy();
  }
  SWB.stats.recordEvent("lesson", { id: aca.id, done: true });
  SWB.ui.fx("LEÇON RÉUSSIE !", viewW / 2, viewH * 0.36, COLORS.gold, 40, 1800);
  if (t && !aca.L.exam) {
    SWB.ui.fx("+" + ECO.lesson + " pièces", viewW / 2, viewH * 0.44, COLORS.gold, 20, 1600);
  }
  if (t && !aca.L.exam)
    try {
      SWB.progress.recordTransaction(ECO.lesson, "Académie", "coins", "aca/" + aca.id);
    } catch (err) {
      SWB.engine.reportIncident("training.academyWin.1", err);
    }
  setTimeout(() => {
    if (game.aca === aca) {
      game.aca = null;
      try {
        SWB.ui.quitGame();
      } catch (err) {
        SWB.engine.reportIncident("training.academyWin.2", err);
      }
      SWB.ui.show("academy");
      SWB.training.renderAcademy();
      const index = ACADEMY_LESSONS.findIndex((academyLesson) => academyLesson.id === aca.id);
      const academyLesson = ACADEMY_LESSONS[index + 1];
      if (academyLesson && !academyProgress()[academyLesson.id]) {
        SWB.training.academyOpen(academyLesson.id);
      }
    }
  }, 2000);
};

SWB.training.academyExamEnd = function (fight, judge) {
  fight.over = true;
  game.mode = "over";
  if (judge) {
    game.player.emo = { id: isOwned(save.equip.emote) ? save.equip.emote : "e-poing", t0: game.vt, win: true };
    SWB.training.academyWin();
    SWB.ui.fx("DIPLÔMÉ !", viewW / 2, viewH * 0.28, COLORS.gold, 34, 1800);
  } else {
    SWB.ui.fx("EXAMEN RATÉ · RÉESSAIE", viewW / 2, viewH * 0.36, COLORS.red, 28, 1800);
    const aca = game.aca;
    setTimeout(() => {
      if (game.aca === aca) {
        game.aca = null;
        try {
          SWB.ui.quitGame();
        } catch (err) {
          SWB.engine.reportIncident("training.academyExamEnd.1", err);
        }
        SWB.ui.show("academy");
        SWB.training.renderAcademy();
      }
    }, 2200);
  }
};

SWB.training.academyBotTick = function (fight, bot, s) {
  if (!(!fight.d.dancer || bot.phase !== "idle" || fight.over || !fight.started)) {
    if (fight.foeEmo && !SWB.emotes.emoteActive(fight.foeEmo)) {
      fight.foeEmo = null;
    }
    if (!fight.danceNext) {
      fight.danceNext = game.t + 1500;
    }
    if (!fight.foeEmo && game.t >= fight.danceNext) {
      const list = ["e-rire", "e-facile", "e-viens"].filter((a) => EMOTES[a]);
      fight.foeEmo = { id: list[Math.floor(Math.random() * list.length)] || "e-rire", t0: game.vt };
      fight.danceNext = game.t + 5200;
    }
    if (fight.foeEmo) {
      bot.dur = s + 400;
    }
  }
};

SWB.training.academyFightEnd = function (fight, judge) {
  fight.over = false;
  game.mode = "play";
  game.hp = fight.pMax || 100;
  game.player.stunUntil = game.t + 700;
  game.player.stance = "center";
  game.player.held = false;
  Object.assign(game.bot, { phase: "idle", start: game.t, dur: 1200, queue: [], att: null });
  SWB.ui.fx("ON SE RELÈVE · CONTINUE", viewW / 2, viewH * 0.4, COLORS.gold, 22, 1200);
};

SWB.training.drawAcademyHud = function () {
  const aca = game.aca;
  if (!aca || game.game !== "vs" || game.mode !== "play") return;
  const pen = ctx;
  const academyLesson = aca.L;
  const y = viewH * 0.205;
  pen.save();
  const a = Math.max(12, Math.round(viewW * 0.034));
  pen.font = `700 ${a}px "Barlow Condensed", sans-serif`;
  const l = academyLesson.need.map(([p, c, h]) => `${h} ${Math.min(c, aca.c[p] || 0)}/${c}`);
  const text = l.join("   ·   ");
  const width = Math.min(viewW - 20, pen.measureText(text).width + a * 2);
  const x = viewW / 2 - width / 2;
  const height = a * 2.3;
  pen.fillStyle = "rgba(8,12,26,0.72)";
  pen.strokeStyle = "rgba(242,193,78,0.6)";
  pen.lineWidth = 1.5;
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(x, y, width, height, 12);
  } else {
    pen.rect(x, y, width, height);
  }
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#f2c14e";
  pen.font = `700 ${Math.round(a * 0.62)}px "Barlow Condensed", sans-serif`;
  pen.textAlign = "center";
  pen.textBaseline = "top";
  pen.fillText(("LEÇON · " + academyLesson.t).toUpperCase(), viewW / 2, y + a * 0.25);
  pen.fillStyle = "#fff";
  pen.font = `700 ${a}px "Barlow Condensed", sans-serif`;
  pen.fillText(text, viewW / 2, y + a * 1.05, viewW - 24);
  if (SWB.stats.limitProgress(academyLesson)) {
    pen.fillStyle = "#111526ee";
    pen.fillRect(10, y + a * 2.35, viewW - 20, a * 1.5);
    pen.fillStyle = "#ffcb62";
    pen.fillText(
      aca.until49 > game.t ? "Reprise · " + aca.reason49 : SWB.stats.limitProgress(academyLesson, aca),
      viewW / 2,
      y + a * 2.52,
      viewW - 32,
    );
  }
  pen.restore();
};

SWB.training.renderAcademy = function () {
  const academyProgress2 = academyProgress();
  const basicLessonsDone2 = basicLessonsDone();
  const basicLessonCount2 = basicLessonCount();
  const advancedLessonsDone2 = advancedLessonsDone();
  const advancedLessonCount2 = advancedLessonCount();
  byId("acaProg").textContent =
    `${basicLessonsDone2 + advancedLessonsDone2}/${basicLessonCount2 + advancedLessonCount2}`;
  byId("acaBar").style.width =
    Math.round(((basicLessonsDone2 + advancedLessonsDone2) / (basicLessonCount2 + advancedLessonCount2)) * 100) + "%";
  let l = 0;
  byId("acaList").innerHTML = ACADEMY_LESSONS.map((academyLesson, index) => {
    const exam = academyLesson.exam && !examUnlocked(academyLesson);
    const u = academyProgress2[academyLesson.id] || 0;
    const p = academyLesson.exam
      ? ""
      : `<u class="st">${[1, 2, 3].map((h) => `<i class="${u >= h ? "on" : ""}"></i>`).join("")}</u>`;
    if (!academyLesson.exam) {
      l++;
    }
    return (
      (academyLesson.adv && !ACADEMY_LESSONS[index - 1].adv ? '<p class="acasect">Leçons avancées</p>' : "") +
      `<button type="button" class="acal ${u ? "ok" : ""} ${academyLesson.exam ? "exam" : ""} ${academyLesson.adv ? "advl" : ""} ${exam ? "lock" : ""}" data-aca="${academyLesson.id}"><span class="an">${u ? "✓" : academyLesson.exam ? (exam ? "\uE100" : "★") : String(l).padStart(2, "0")}</span><span class="at"><small>${academyLesson.k}</small><b>${academyLesson.t}</b><em>${academyLesson.s}</em>${p}</span><i>›</i></button>`
    );
  }).join("");
};

SWB.training.academyOpen = function (aca) {
  const academyLesson = ACADEMY_LESSONS.find((academyLesson) => academyLesson.id === aca);
  if (!academyLesson) return;
  const index = ACADEMY_LESSONS.indexOf(academyLesson);
  const n = !!academyProgress()[aca];
  byId("acaCard").innerHTML =
    `<button class="chfx" type="button" data-acax="1" aria-label="Fermer">✕</button><div class="acahd"><small>Leçon ${index + 1} · ${academyLesson.k}</small><h2>${academyLesson.t}</h2>${n ? '<span class="chip k">✓ Réussie</span>' : ""}</div>
    <div class="acatx">${SWB.stats.limitProgress(academyLesson) ? "<b>" + SWB.stats.limitProgress(academyLesson) + " · sinon reprise</b>" : ""}${academyLesson.x}</div>${
      academyLesson.exam || academyLesson.bot.type === "passif"
        ? ""
        : `<div class="acalv"><small>Difficulté du bot</small><div class="seg s3">${Object.entries(ACADEMY_LEVELS)
            .map(
              ([a, l]) =>
                `<button type="button" data-acalv="${a}" aria-pressed="${academyLevel() === a}">${l.n}${(academyProgress()[aca] || 0) >= l.s ? " ✓" : ""}</button>`,
            )
            .join("")}</div></div>`
    }<div class="acago"><small>Mise en pratique</small>${academyLesson.need.map(([a, l, r]) => `<b>${r} · ${l}</b>`).join("")}<span>${academyLesson.exam ? "Vie normale · pas d’Elo · récompense : " + (academyLesson.adv ? "Survêtement SWB" : "T-shirt SWB") : "Vie illimitée · pas de chrono · pas d'Elo" + (n ? "" : " · +2 pièces la première fois")}</span></div>
    <button class="cta" type="button" data-acago="${aca}">${academyLesson.exam ? (examUnlocked(academyLesson) ? (n ? "Repasser l’examen" : "Passer l’examen") : `\uE100 ${examRequirement(academyLesson)}`) : n ? "Refaire l’exercice" : "S’entraîner"}</button>`;
  byId("acaPop").hidden = false;
};

const basicLessonCount = () =>
  ACADEMY_LESSONS.filter((academyLesson) => !academyLesson.exam && !academyLesson.adv).length;

const basicLessonsDone = () =>
  ACADEMY_LESSONS.filter(
    (academyLesson) => !academyLesson.exam && !academyLesson.adv && academyProgress()[academyLesson.id],
  ).length;

const advancedLessonCount = () =>
  ACADEMY_LESSONS.filter((academyLesson) => !academyLesson.exam && academyLesson.adv).length;

const advancedLessonsDone = () =>
  ACADEMY_LESSONS.filter(
    (academyLesson) => !academyLesson.exam && academyLesson.adv && academyProgress()[academyLesson.id],
  ).length;

const examUnlocked = (academyLesson) =>
  academyLesson.adv
    ? advancedLessonsDone() >= advancedLessonCount() && !!academyProgress().examen
    : basicLessonsDone() >= basicLessonCount();

const examRequirement = (academyLesson) =>
  academyLesson.adv
    ? `examen 01 + ${advancedLessonsDone()}/${advancedLessonCount()} leçons avancées`
    : `${basicLessonsDone()}/${basicLessonCount()} leçons`;

const academyLevel = () => (ACADEMY_LEVELS[save.acaLvl] ? save.acaLvl : "normal");

const academyProgress = () => (save.aca = save.aca || {});
