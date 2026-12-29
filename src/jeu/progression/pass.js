/* Pass : progression, page et récompenses */

/* l'état du pass ; ce que le joueur avait dans un ancien pass reste rangé dans passArc */
SWB.progress.passState = function () {
  if (save.pass?.id !== activePass.id) {
    save.passArc = save.passArc || {};
    if (save.pass?.id) {
      save.passArc[save.pass.id] = save.pass;
    }
    save.pass = save.passArc[activePass.id] || { id: activePass.id, xp: 0, got: {}, plus: false };
  }
  return save.pass;
};

/* la ligne Pass+ est-elle ouverte pour ce joueur ? Jamais dans un pass d'une seule ligne gratuite */
SWB.progress.plusOn = () => !activePass.free && !!(SWB.progress.passState().plus || net.dev);

SWB.progress.passLevel = function () {
  return Math.min(activePass.tiers.length, Math.floor(SWB.progress.passState().xp / activePass.step));
};

SWB.progress.addPassXp = function (e, t = false) {
  if (game.free || game.tuto) return;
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
      () =>
        SWB.ui.toast(
          `Palier ${passLevel2} atteint`,
          activePass.soon
            ? "Ton avance est gardée pour l’ouverture du pass"
            : "Récompense à récupérer : touche Pass sur l’accueil",
          "Pass",
        ),
      900,
    );
  }
};

SWB.progress.passHtml = function () {
  const passState = SWB.progress.passState();
  const passLevel = SWB.progress.passLevel();
  const count = activePass.tiers.length;
  const plus = SWB.progress.plusOn();
  const l = passLevel >= count ? activePass.step : passState.xp - passLevel * activePass.step;
  const f =
    activePass.quests.filter((quest) => !SWB.ui.seasonGoals().done[quest.id] && (!quest.plus || plus)).length +
    SWB.progress.daily().ids.filter((y) => !SWB.progress.daily().done[y]).length;
  const html = `<div class="phero"><canvas id="passHero" aria-hidden="true"></canvas><div class="phtop"><span class="phtag">Sans date de fin</span><b class="phname">${activePass.name.replace(" ", "<br>")}</b></div><div class="phlv"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg" stroke-dasharray="${((l / activePass.step) * 119.4).toFixed(1)} 200"/></svg><b>${passLevel}</b><small>palier</small></div></div><div class="ptabs"><button type="button" data-ptab="rw" aria-pressed="${passTab === "rw"}">Récompenses</button><button type="button" data-ptab="obj" aria-pressed="${passTab === "obj"}">Objectifs${f ? ` <i>${f}</i>` : ""}</button></div>`;
  if (passTab === "obj") return html + SWB.ui.passGoalsHtml();
  const progress = `<div class="passbar"><i style="width:${Math.round((l / activePass.step) * 100)}%"></i></div>
    <small>${passLevel >= count ? "Pass terminé, bravo !" : `${l}/${activePass.step} XP vers le palier ${passLevel + 1} `} · l'onglet Objectifs te dit comment en gagner</small>`;
  if (activePass.soon)
    return (
      html +
      `<section class="passSoon"><b>Le pass bêta arrive</b><p>Un seul pass, ouvert jusqu’à la sortie officielle du jeu.</p><ul><li>Ses cosmétiques ne seront jamais en boutique.</li><li>Ils ne tomberont jamais d’un coffre.</li><li>Ton XP compte déjà : tes paliers seront gardés.</li></ul>${progress}</section>`
    );
  if (activePass.free) return html + SWB.progress.passRoad(passState, passLevel, progress);
  let text =
    html +
    `<div class="passhd"><b>${activePass.name}</b><span>Palier ${passLevel}/${count}</span>${progress}
    ${passLevel < count ? `<button type="button" class="ghost" data-pbuylv="1">+1 niveau ${SWB.eco.tag(SWB.eco.tierPrice(activePass))}</button>` : ""}
    ${SWB.progress.videoButtonReward("level", "Passer un palier")}
    </div>`;
  text += SWB.progress.passOffer(plus, passLevel);
  text += '<div class="pcols"><span></span><b>Gratuit</b><b class="g">Pass+</b></div>';
  activePass.tiers.forEach((tier, index) => {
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

/* où se gagne un cosmétique du pass : « Pass bêta, palier 8 » */
SWB.progress.passSource = function (item) {
  const index = activePass.tiers.findIndex((tier) => tier.f.item === item.id || tier.p.item === item.id);
  return index < 0 ? "Pass bêta" : `${activePass.name}, palier ${index + 1}`;
};

/* le pass d'une seule ligne : une route, un palier après l'autre */
SWB.progress.passRoad = function (passState, passLevel, progress) {
  const steps = activePass.tiers.map((tier, index) => {
    const reward = tier.f;
    const item = reward.item && ITEM_BY_ID[reward.item];
    const reached = passLevel > index;
    const got = passState.got[index + "f"];
    const missing = (index + 1) * activePass.step - passState.xp;
    const action = got
      ? '<em class="stepGot" aria-label="Récupéré">✓</em>'
      : reached
        ? `<button type="button" data-claim="${index}f">Récupérer</button>`
        : `<em class="stepWait">${index === passLevel ? "Encore " : ""}${missing.toLocaleString("fr-FR")} XP</em>`;
    const [title, detail] = item
      ? [item.name, `${CATEGORY_SINGULAR[item.cat]} · ${rarityOf(item)[0]}`]
      : passRewardLabel(reward).split(" · ");
    const name = `<b>${title}</b>${detail ? `<small>${detail}</small>` : ""}`;
    const state = got ? "got" : reached ? "ready" : index === passLevel ? "next" : "";
    return `<li class="${state} ${item ? "big" : ""} ${item?.exo ? "exo" : ""}" style="--rc:${item ? rarityOf(item)[1] : "#8fa0c4"}"><i class="stepNo">${index + 1}</i><div class="stepCard">${passRewardIcon(reward)}<span>${name}</span>${action}</div></li>`;
  });
  return `<section class="passRoadHead"><b>${activePass.theme}</b><p>Gratuit pour tout le monde. Ses cosmétiques sont exclusifs : jamais en boutique, jamais dans un coffre.</p>${progress}</section><ol class="passRoad">${steps.join("")}</ol>`;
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
                ? `Boost XP · +${reward.xp} palier${reward.xp > 1 ? "s" : ""}`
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
  if (reward.box)
    return `<i class="prIcon"><canvas data-chest="${reward.box}" width="9" height="8" aria-hidden="true"></canvas></i>`;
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
