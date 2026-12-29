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
    ${SWB.progress.videoButtonReward("level", "Passer un palier")}
    </div>`;
  if (p) {
    text = text.replace('<div class="passhd', h + '<div class="passhd');
  }
  let b = false;
  text += SWB.progress.passOffer(plus, passLevel);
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
    const S = (reward, k, locked) => {
      const got = passState.got[k];
      const gold = k.endsWith("p");
      const item = reward.item && ITEM_BY_ID[reward.item];
      const milestone = gold && (index + 1) % 5 === 0;
      const extra = gold
        ? "+" +
          passStepWeight(index + 1) +
          " " +
          GEM_ICON +
          (milestone ? " · " + (index + 1 === activePass.tiers.length ? "5 clés" : "1 clé") : "")
        : "";
      const action = got
        ? "<b>Récupéré</b>"
        : A && !locked
          ? `<button type="button" data-claim="${k}">Récupérer</button>`
          : `<b>${locked && A ? "Pass+" : "Palier " + (index + 1)}</b>`;
      return `<div class="pr ${gold ? "gold" : ""} ${got ? "got" : ""} ${item && item.exo ? "exo" : ""}" style="--rc:${item && rarityOf(item)[2] ? rarityOf(item)[1] : "#8fa0c4"}">${passRewardIcon(reward)}<span>${passRewardLabel(reward)}${extra ? `<small>${extra}</small>` : ""}</span>${action}</div>`;
    };
    const P = (index + 1) * activePass.step - passState.xp;
    text += `<div class="prow ${A ? "ok" : ""} ${index === passLevel ? "cur" : ""} ${(index + 1) % 5 === 0 ? "mile" : ""}"><span class="pn">${index + 1}</span>${S(tier.f, index + "f", false)}${S(tier.p, index + "p", !plus)}${A ? "" : `<em class="pneed">${index === passLevel ? "▶ " : ""}Manque <b>${P.toLocaleString("fr-FR")} XP</b>${index > passLevel ? ` · ${index + 1 - passLevel} niveaux` : ""}</em>`}</div>`;
  });
  return text;
};

/* ce que contient une ligne du pass, compté */
SWB.progress.passContent = function (line) {
  const total = { items: 0, bons: 0, gems: 0, keys: 0, coins: 0, boxes: 0 };
  activePass.tiers.forEach((tier, index) => {
    const reward = tier[line];
    if (reward.item) total.items++;
    if (reward.bon) total.bons++;
    if (reward.box) total.boxes++;
    total.gems += reward.gems || 0;
    total.keys += reward.keys || 0;
    total.coins += reward.coins || 0;
    if (line === "p") {
      total.gems += passStepWeight(index + 1);
      if ((index + 1) % 5 === 0) total.keys += index + 1 === activePass.tiers.length ? 5 : 1;
    }
  });
  return total;
};

/* les deux lignes côte à côte : ce qu'on a déjà, ce que le Pass+ ajoute */
SWB.progress.passOffer = function (plus, passLevel) {
  const passState = SWB.progress.passState();
  const list = (line) => {
    const total = SWB.progress.passContent(line);
    return [
      [total.items, "cosmétiques"],
      [total.bons, "bons à dépenser en boutique"],
      [total.boxes, "coffres ouverts tout de suite"],
      [total.gems, "gemmes"],
      [total.keys, "clés de coffre"],
      [formatNumber(total.coins), "pièces"],
    ]
      .filter((entry) => entry[0] && entry[0] !== "0")
      .map(([count, text]) => "<li><b>" + count + "</b> " + text + "</li>")
      .join("");
  };
  const waiting = activePass.tiers.filter((_, index) => index < passLevel && !passState.got[index + "p"]).length;
  const best = activePass.tiers
    .map((tier) => tier.p.item && ITEM_BY_ID[tier.p.item])
    .filter((item) => item && !["emote", "entree"].includes(item.cat))
    .sort((e, t) => rarityOf(t)[2] - rarityOf(e)[2] || (t.price || 0) - (e.price || 0))
    .slice(0, 4);
  return `<div class="passDuo"><section class="passFree"><h4>Gratuit</h4><ul>${list("f")}</ul></section><section class="passGold"><h4>Pass+</h4><ul>${list("p")}</ul></section></div>
    <section class="passOffer ${plus ? "owned" : ""}"><div class="passShow">${best.map((item) => `<figure style="--rc:${rarityOf(item)[1]}"><canvas data-thumb="${item.id}" width="9" height="8" aria-hidden="true"></canvas><figcaption>${item.name}</figcaption></figure>`).join("")}</div>
    <p class="passPerks"><span>5e emplacement de coffre</span><span>2 coffres en ouverture</span><span>Coffres 20 % plus rapides</span></p>
    ${plus ? '<em class="passplus on">Pass+ actif · ligne dorée débloquée</em>' : `${waiting ? `<p class="passWaiting"><b>${waiting}</b> ${waiting > 1 ? "récompenses dorées déjà gagnées t’attendent" : "récompense dorée déjà gagnée t’attend"}</p>` : ""}<button type="button" class="passbuy" data-passbuy="1">Pass+ ${GEM_ICON}${ECO.passGems}</button><small>Tout ce qui est déjà atteint se récupère aussitôt.</small>`}</section>`;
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
        : reward.gems
          ? `${reward.gems} gemmes`
          : reward.bon
            ? BON_NAMES[reward.bon]
            : reward.coins
              ? `${reward.coins} pièces`
              : reward.xp
                ? `Boost XP · +${reward.xp} niveau${reward.xp > 1 ? "x" : ""}`
                : `${ITEM_BY_ID[reward.item].name} · ${CATEGORIES.find((category) => category.id === ITEM_BY_ID[reward.item].cat).name}`;

const KEY_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffd76a" d="M8 3a6 6 0 1 0 4.6 9.8l1.9-1.9H17v-2.6h2.6V6h2.6V3h-4l-6.4 4A6 6 0 0 0 8 3Zm-1.6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"/></svg>';

/* vignette d'une récompense : l'article dessiné, ou un symbole */
const passRewardIcon = (reward) => {
  const item = reward.item && ITEM_BY_ID[reward.item];
  if (item) {
    const canvas = `<canvas data-thumb="${item.id}" width="9" height="8" aria-hidden="true"></canvas>`;
    /* toucher la vignette montre l'article en grand */
    return ["emote", "entree"].includes(item.cat)
      ? `<i class="prIcon">${canvas}</i>`
      : `<button type="button" class="prIcon" data-see-item="${item.id}" aria-label="Voir ${item.name}">${canvas}</button>`;
  }
  const symbol = reward.gems
    ? GEM_ICON
    : reward.coins
      ? COIN_ICON
      : reward.keys
        ? KEY_ICON
        : reward.bon
          ? `<em class="bonMark b${reward.bon}">Bon</em>`
          : reward.xp
            ? "<em>XP</em>"
            : reward.cry
              ? "<em>◆</em>"
              : "<em>▣</em>";
  return `<i class="prIcon">${symbol}</i>`;
};

const passStepWeight = (o) => (o % 5 === 0 ? 5 : 1);
