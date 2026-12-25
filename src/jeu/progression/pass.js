/* Pass de saison */

SWB.progress.testerItems = function () {
  if (!(!isTester() || !ghostItems.length)) for (const e of ghostItems.splice(0)) ITEMS.push(e);
};

SWB.progress.passActive = function () {
  return (
    PASSES.filter(isPassAvailable).find((pass) => pass.id === save.passAct) ||
    (pass4Open ? PASS_SEASON4 : pass3Open ? PASS_SEASON3 : pass2Open ? PASS_SEASON2 : PASS_HALLOWEEN)
  );
};

SWB.progress.migratePassXp = function (pass) {
  if (!pass || pass.x100) return pass;
  const t = pass.id === "swb1h" ? 3 : pass.id === "swb2" ? 4.5 : 0;
  if (t) {
    pass.xp = Math.round((pass.xp || 0) / t);
  }
  pass.x100 = true;
  return pass;
};

SWB.progress.passState = function () {
  try {
    SWB.progress.migratePassXp(save.pass);
    if (save.passArc) for (const key in save.passArc) SWB.progress.migratePassXp(save.passArc[key]);
  } catch (err) {
    SWB.engine.reportIncident("progress.passState.1", err);
  }
  if (save.pass && save.pass.id === "swb1" && activePass.id === "swb1h") {
    save.pass = { id: "swb1h", xp: Math.round((save.pass.xp || 0) / 3), got: {}, plus: !!save.pass.plus, x100: true };
  }
  if (!save.pass || save.pass.id !== activePass.id) {
    const pass = save.pass || {};
    save.passArc = save.passArc || {};
    if (pass.id) {
      save.passArc[pass.id] = pass;
    }
    const t = save.passArc[activePass.id];
    save.pass = t || {
      id: activePass.id,
      xp:
        activePass.id === "swb2" && pass.id === "swb1h"
          ? Math.min(activePass.tiers.length * activePass.step, Math.round((pass.xp || 0) * 0.35))
          : 0,
      got: {},
      plus: false,
      x100: true,
    };
  }
  return save.pass;
};

SWB.progress.passLevel = function () {
  return Math.min(activePass.tiers.length, Math.floor(SWB.progress.passState().xp / activePass.step));
};

SWB.progress.addPassXp = function (e, t = false) {
  if (game.free || game.tuto) return;
  const s = activePass;
  activePass = SWB.progress.passActive();
  try {
    SWB.progress.addPassXpBase(e, t);
  } finally {
    activePass = s;
    SWB.progress.passState();
  }
};

SWB.progress.addPassXpBase = function (e, t) {
  if (!t) {
    e = toPassPoints(e);
  }
  e = Math.min(e, activePass.tiers.length * activePass.step - SWB.progress.passState().xp);
  if (e <= 0) return;
  if (game.mode === "over" || game.mode === "play") {
    game.runXP = (game.runXP || 0) + e;
  }
  const passLevel = SWB.progress.passLevel();
  SWB.progress.sessionEconomy().xp += e;
  SWB.progress.passState().xp += e;
  const passLevel2 = SWB.progress.passLevel();
  SWB.engine.persist();
  if (passLevel2 > passLevel) {
    setTimeout(
      () => SWB.ui.toast(`Palier ${passLevel2} atteint`, "Récompense à récupérer : touche Pass sur l’accueil", "Pass"),
      900,
    );
  }
};

SWB.progress.passHtml = function () {
  const passState = SWB.progress.passState();
  const passLevel = SWB.progress.passLevel();
  const s = activePass.main && SWB.progress.passLevel() < activePass.main ? activePass.main : activePass.tiers.length;
  const plus = passState.plus || net.dev;
  const a = Math.max(0, Math.ceil((new Date(activePass.end + "T23:59:59") - new Date()) / 864e5));
  const l = passLevel >= s ? activePass.step : passState.xp - passLevel * activePass.step;
  const start = activePass.start && Date.now() < new Date(activePass.start + "T00:00:00").getTime();
  const dev = (devUnlocked || net.dev) && !pass2Open;
  const f =
    (activePass.quests || []).filter((quest) => !SWB.ui.seasonGoals().done[quest.id] && (!quest.plus || plus)).length +
    SWB.progress.daily().ids.filter((y) => !SWB.progress.daily().done[y]).length;
  const html =
    `<div class="phero ${activePass.theme || ""}"><canvas id="passHero" aria-hidden="true"></canvas><div class="phtop"><span class="phtag">${start ? "Aperçu · toi seul" : `Fin dans ${a} jours`}</span><b class="phname">${activePass.name.replace(" · ", "<br>")}</b></div><div class="phlv"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg" stroke-dasharray="${((l / activePass.step) * 119.4).toFixed(1)} 200"/></svg><b>${passLevel}</b><small>palier</small></div></div><div class="ptabs ${activePass.theme || ""}"><button type="button" data-ptab="rw" aria-pressed="${passTab === "rw"}">Récompenses</button><button type="button" data-ptab="obj" aria-pressed="${passTab === "obj"}">Objectifs${f ? ` <i>${f}</i>` : ""}</button></div>` +
    (() => {
      const passes = PASSES.filter(isPassAvailable);
      const passActive = SWB.progress.passActive();
      const count = activePass.tiers.length;
      return `<div class="ppager">${passes.length > 1 ? `<div class="ppg">${passes.map((pass) => `<button type="button" data-pgo="${pass.id}" aria-pressed="${pass === activePass}">${pass === passActive ? "● " : ""}${pass.short}</button>`).join("")}</div><small>Glisse vers la gauche ou la droite pour changer de saison</small>` : ""}
        <div class="pact">${activePass === passActive ? '<em class="on">✓ Pass actif : ton XP va ici</em>' : '<button type="button" class="cta" data-pact="1">Activer ce pass</button>'}${passLevel < count ? `<button type="button" class="ghost" data-pbuylv="1">+1 niveau ${SWB.eco.tag(SWB.eco.tierPrice(activePass))}</button>` : ""}</div></div>`;
    })();
  const p = !isPassAvailable(activePass);
  const c = (() => {
    const y = save.pass && save.pass.id === PASS_HALLOWEEN.id ? save.pass : (save.passArc || {})[PASS_HALLOWEEN.id];
    return Math.min(30, Math.floor(((y && y.xp) || 0) / PASS_HALLOWEEN.step));
  })();
  const h = p
    ? `<div class="p2lock"><b>\uE100 Pass de Noël verrouillé</b><span>Termine le pass Halloween pour l'ouvrir · palier ${c}/30</span><i><u style="width:${Math.round((c / 30) * 100)}%"></u></i></div>`
    : "";
  if (passTab === "obj") return html + h + SWB.ui.passGoalsHtml();
  let text =
    html +
    `<div class="passhd ${activePass.theme || ""}">${activePass.theme === "s2" ? '<i class="p2snow" aria-hidden="true"></i>' : activePass.theme === "h1" ? '<i class="p1bats" aria-hidden="true"></i>' : ""}<b>${activePass.name}</b><span>${start ? (activePass.theme === "s4" ? "Aperçu · commence le 5 avril · 50 paliers, une récompense à chaque palier" : activePass.theme === "s3" ? "Aperçu · commence le 7 janvier · 23 cosmétiques et 38 clés à gagner" : "Aperçu · commence le 6 décembre · 29 cosmétiques à gagner") : `Fin dans ${a} jours`} · palier ${passLevel}/${s}</span>
    <div class="passbar"><i style="width:${Math.round((l / activePass.step) * 100)}%"></i></div>
    <small>${passLevel >= s ? "Pass terminé, bravo !" : `${l}/${activePass.step} XP vers le palier ${passLevel + 1} · 100 XP = 1 niveau`} · l'onglet Objectifs te dit comment en gagner</small>
    ${plus ? '<em class="passplus on">Pass+ actif · ligne dorée débloquée</em>' : `<div class="passOffer"><button type="button" class="passbuy" data-passbuy="1">Pass+ ${SWB.eco.tag(activePass.price)}</button></div>`}
    ${SWB.progress.videoButtonReward("level", "Passer un palier")}${SWB.progress.videoButtonReward("coins", "+" + ECO.video + " pièces")}
    <small>Les récompenses déjà atteintes sont récupérables.</small></div>`;
  if (p) {
    text = text.replace('<div class="passhd', h + '<div class="passhd');
  }
  let b = false;
  text += `<div class="pperk"><b>Pass+</b> : 1 000 pièces en plus des 500 gratuites · une clé tous les 5 paliers + 4 clés en finale · un <b>5e emplacement de coffre</b>, <b>2 coffres en ouverture</b> en même temps, des coffres <b>20 % plus rapides</b> et des <b>gemmes</b> à chaque palier premium (1 ou 5 tous les 5 paliers) · Solde ${GEM_ICON} <b>${save.diamonds}</b></div>`;
  text += '<div class="pcols"><span></span><b>Gratuit</b><b class="g">Pass+</b></div>';
  activePass.tiers.forEach((tier, index) => {
    if (tier.secret && passLevel < (activePass.main || 30)) {
      if (!b) {
        b = true;
        text += `<div class="prow secretrow"><span class="pn">?</span><div class="pr secret"><span>??? · Récompense secrète</span><b>Atteins le palier ${activePass.main || 30} pour la révéler</b></div><div class="pr secret"><span>??? · Exotique</span><b>5 paliers cachés</b></div></div>`;
      }
      return;
    }
    const A = passLevel >= index + 1;
    const S = (x, k, L) => {
      const R = passState.got[k];
      const I = A && !R && !L;
      return `<div class="pr ${k.endsWith("p") ? "gold" : ""} ${R ? "got" : ""} ${x.item && ITEM_BY_ID[x.item] && ITEM_BY_ID[x.item].exo ? "exo" : ""}"><span>${passRewardLabel(x)}${k.endsWith("p") && !((index + 1) % 5) ? (index + 1 === activePass.tiers.length ? " · 5 clés" : " · 1 clé") : ""}${x.item && ITEM_BY_ID[x.item] && !["emote", "entree"].includes(ITEM_BY_ID[x.item].cat) ? `<button type="button" class="seeItem" data-see-item="${x.item}">Voir</button>` : ""}${k.endsWith("p") ? " · +" + passStepWeight(index + 1) + " " + GEM_ICON : ""}</span>${R ? "<b>Récupéré</b>" : I ? `<button type="button" data-claim="${k}">Récupérer</button>` : `<b>${L && A ? "Pass+" : "Palier " + (index + 1)}</b>`}</div>`;
    };
    const P = (index + 1) * activePass.step - passState.xp;
    text += `<div class="prow ${A ? "ok" : ""} ${index === passLevel ? "cur" : ""} ${(index + 1) % 5 === 0 ? "mile" : ""}"><span class="pn">${index + 1}</span>${S(tier.f, index + "f", false)}${S(tier.p, index + "p", !plus)}${A ? "" : `<em class="pneed">${index === passLevel ? "▶ " : ""}Manque <b>${P.toLocaleString("fr-FR")} XP</b>${index > passLevel ? ` · ${index + 1 - passLevel} niveaux` : ""}</em>`}</div>`;
  });
  return text;
};

SWB.progress.emoSlotsHtml = function () {
  const emoFav = (save.emoFav || [])
    .filter((n) => ITEM_BY_ID[n] && !ITEM_BY_ID[n].fin && isOwned(n))
    .slice(0, MAX_EMOTES);
  const victoryEmote2 = victoryEmote();
  const s = (n, a, l) =>
    `<div class="es ${n ? "on" : ""} ${l ? "fin" : ""}"><small>${l ? "FIN" : a}</small><b>${n ? ITEM_BY_ID[n].name : l ? "Aucune" : "—"}</b></div>`;
  return `<div class="emoslots">${[0, 1, 2, 3, 4].map((n) => s(emoFav[n], n + 1)).join("")}${s(victoryEmote2, 6, true)}</div><p class="emohint">En duel : bouton Emote ou touches 1 à 5. La dernière case joue après ta victoire.</p>`;
};

SWB.progress.grantReward = function (e) {
  SWB.progress.recordTransaction(e, "Bonus");
};

let passTab = "rw";

const isTester = () => {
  try {
    return !!(devUnlocked || net.dev || save.testAcc || save.devTools || save.probaAcc || save.modAcc);
  } catch {
    return devUnlocked;
  }
};

const isPassAvailable = (passSeason1) => {
  const isTester2 = isTester();
  if (isTester2) {
    SWB.progress.testerItems();
  }
  return (
    passSeason1 === PASS_HALLOWEEN ||
    (passSeason1 === PASS_SEASON2 && (pass2Open || isTester2)) ||
    (passSeason1 === PASS_SEASON3 && (pass3Open || isTester2)) ||
    (passSeason1 === PASS_SEASON4 && (pass4Open || isTester2))
  );
};

const passRewardLabel = (reward) =>
  reward.box
    ? `${CHESTS[reward.box] ? CHESTS[reward.box][1] : "Coffre"} · ouvert tout de suite`
    : reward.cry
      ? `${reward.cry} cristal${reward.cry > 1 ? "aux" : ""} d’obsidienne`
      : reward.keys
        ? `${reward.keys} clé${reward.keys > 1 ? "s" : ""} de coffre`
        : reward.coins
          ? `${reward.coins} pièces`
          : reward.xp
            ? `Boost XP · +${reward.xp} niveau${reward.xp > 1 ? "x" : ""}`
            : reward.chest
              ? reward.chest === "leg"
                ? "Coffre légendaire"
                : "Coffre épique+"
              : `${ITEM_BY_ID[reward.item].name} · ${CATEGORIES.find((category) => category.id === ITEM_BY_ID[reward.item].cat).name}`;

const passStepWeight = (o) => (o % 5 === 0 ? 5 : 1);
