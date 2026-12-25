/* Reconnaissance : cinq combats dans la salle Rookie, observés en entier, puis l'Elo tombe d'un seul coup */

const SCOUT_MATCHES = 5;
const SCOUT_BASE = 1000; /* valeur interne pendant la reconnaissance, jamais montrée */
const SCOUT_FLOOR = 600;
const SCOUT_ROOF = 1690; /* juste sous Diamant : à partir de là, le rang se gagne en classé */
/* niveau de l'adversaire, caché au joueur : il monte ou descend selon les combats précédents */
const SCOUT_FIRST = 1;
const SCOUT_TOP = 5;
const SCOUT_RIVAL_ELO = [700, 925, 1075, 1275, 1550, 1850];
/* les derniers combats sont les mieux calibrés : ils comptent plus */
const SCOUT_WEIGHTS = [1, 1.2, 1.4, 1.6, 1.8];

SWB.network.scouting = function () {
  return SWB.network.offlineStats().games < SCOUT_MATCHES;
};

/* rang à montrer : aucun tant que la reconnaissance n'est pas finie (la salle est alors celle de Rookie) */
SWB.network.shownRank = function () {
  const online = net.ready && net.profile && net.profile.games > 0;
  return !online && SWB.network.scouting() ? 0 : rankIndexOf(displayElo());
};

/* combats déjà observés ; une partie commencée avant la 6.4 garde ses résultats, avec une note moyenne */
SWB.network.scoutBook = function () {
  const off = SWB.network.offlineStats();
  if (!Array.isArray(off.scout)) {
    off.scout = off.hist
      .slice(-off.games)
      .slice(0, SCOUT_MATCHES)
      .map((duel) => ({ r: duel.r, k: rankIndexOf(duel.o), speed: 0.4, guard: 0.4, aim: 0.4, hp: 0.4 }));
  }
  return off.scout;
};

SWB.network.scoutRival = function () {
  let rank = SCOUT_FIRST;
  for (const duel of SWB.network.scoutBook()) {
    const score = SWB.network.scoutScore(duel);
    rank = clamp(duel.k + (duel.r === 1 ? (score >= 0.62 ? 2 : 1) : duel.r === 0 ? -1 : 0), 0, SCOUT_TOP);
  }
  return rank;
};

/* tout ce que le combat montre du joueur, de 0 à 1 */
SWB.network.scoutLook = function (fight, r) {
  const mine = fight.ps || {};
  const sum = (counts) => Object.values(counts || {}).reduce((total, n) => total + n, 0);
  const seconds = (fight.elapsed481 || 0) / 1000;
  const avoided = sum(mine.dodgeOK) + (mine.parry || 0);
  const faced = avoided + (mine.taken || 0);
  const tries = sum(mine.tries);
  const ko = fight.botHp <= 0;
  return {
    r,
    k: fight.ranked.level,
    s: Math.round(seconds),
    /* vitesse : un K.O. en moins de 15 s vaut tout, une décision des juges ne vaut rien */
    speed: r === 1 ? (ko ? clamp((72 - seconds) / 57, 0.05, 1) : 0) : 0,
    /* défense : part des coups esquivés ou parés */
    guard: faced ? clamp((avoided / faced - 0.25) / 0.6, 0, 1) : r === 1 ? 0.6 : 0,
    /* précision : part des coups qui touchent */
    aim: tries ? clamp((sum(mine.land) / tries - 0.2) / 0.6, 0, 1) : 0,
    /* marge : PV gardés si on gagne, dégâts faits si on perd */
    hp: r === 1 ? clamp(game.hp / 100, 0, 1) : clamp(1 - fight.botHp / 100, 0, 1),
  };
};

SWB.network.scoutScore = (duel) => 0.3 * duel.speed + 0.3 * duel.guard + 0.2 * duel.aim + 0.2 * duel.hp;

/* Elo que vaut un combat : le niveau du rival, puis la manière */
SWB.network.scoutWorth = function (duel) {
  const rival = SCOUT_RIVAL_ELO[clamp(duel.k, 0, SCOUT_TOP)];
  return rival + (duel.r === 1 ? -150 : duel.r === 0 ? -430 : -290) + 330 * SWB.network.scoutScore(duel);
};

SWB.network.scoutResult = function (book) {
  let total = 0;
  let weight = 0;
  book.forEach((duel, index) => {
    total += SWB.network.scoutWorth(duel) * SCOUT_WEIGHTS[index];
    weight += SCOUT_WEIGHTS[index];
  });
  const mean = (key) => book.reduce((sum, duel) => sum + duel[key], 0) / book.length;
  const won = book.filter((duel) => duel.r === 1);
  return {
    elo: Math.round(clamp(total / weight, SCOUT_FLOOR, SCOUT_ROOF)),
    wins: won.length,
    marks: [
      ["Victoires", won.length / SCOUT_MATCHES, won.length + "/" + SCOUT_MATCHES],
      ["Vitesse", won.length ? won.reduce((sum, duel) => sum + duel.speed, 0) / won.length : 0],
      ["Coups évités", mean("guard")],
      ["Précision", mean("aim")],
      ["Niveau des rivaux", mean("k") / SCOUT_TOP],
    ],
  };
};

/* Elo choisi à la main (modérateur) : la reconnaissance n'a plus lieu d'être */
SWB.network.setOfflineElo = function (elo) {
  const off = SWB.network.offlineStats();
  off.elo = elo;
  off.peak = Math.max(off.peak || 0, elo);
  off.games = Math.max(off.games, SCOUT_MATCHES);
  delete off.scout;
};

/* fin d'un combat de reconnaissance : rien ne bouge avant le cinquième */
SWB.network.scoutSettle = function (fight, r) {
  const off = SWB.network.offlineStats();
  const book = SWB.network.scoutBook();
  book.push(SWB.network.scoutLook(fight, r));
  off.games++;
  off[r === 1 ? "wins" : r === 0 ? "losses" : "draws"]++;
  const done = off.games >= SCOUT_MATCHES;
  const result = done ? SWB.network.scoutResult(book) : null;
  off.elo = done ? result.elo : SCOUT_BASE;
  if (done) {
    off.peak = off.ratedPeak = result.elo;
    off.placed = { elo: result.elo, wins: result.wins, at: Date.now() };
    delete off.scout;
    setTimeout(SWB.network.rankRewards, 1200);
  }
  off.hist.push({
    provisional: !done,
    placed: done,
    peak: off.elo,
    smurf: false,
    e: off.elo,
    d: 0,
    o: fight.ranked.opp,
    r,
    at: Date.now(),
  });
  off.hist = off.hist.slice(-200);
  SWB.engine.persist();
  return { scout: off.games, before: off.elo, after: off.elo, result };
};

/* cinq ronds : gagné, perdu, nul, à jouer */
SWB.network.scoutPips = function () {
  const book = SWB.network.scoutBook();
  return (
    '<span class="scoutPips">' +
    Array.from({ length: SCOUT_MATCHES }, (_, index) => {
      const duel = book[index];
      return `<i class="${!duel ? (index === book.length ? "next" : "") : duel.r === 1 ? "won" : duel.r === 0 ? "lost" : "even"}"></i>`;
    }).join("") +
    "</span>"
  );
};

/* blason sans rang : le même écusson, avec un point d'interrogation */
const scoutEmblem = () =>
  '<svg viewBox="0 0 64 64" style="--ek:#83b5bc" aria-hidden="true"><path class="a" d="M32 2 56 10v21c0 15-10 25-24 31C18 56 8 46 8 31V10z"/><path class="b" d="M32 6 52 13v18c0 13-8 21-20 26.5C20 52 12 44 12 31V13z"/><path class="c" d="M32 6 52 13v8L12 36v-5V13z"/><path d="M25 25a7 7 0 1 1 10.500 6c-2.500 1.500-3.500 2.800-3.500 5.500" fill="none" stroke="#1b2c33" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="45" r="3.200" fill="#1b2c33"/></svg>';

const scoutLine = () => "Reconnaissance " + SWB.network.offlineStats().games + "/" + SCOUT_MATCHES;

/* ===== LA RÉVÉLATION : les critères se remplissent, le compteur monte, le blason tombe ===== */
SWB.network.scoutReveal = function (result) {
  const box = byId("scoutReveal");
  const rank = rankIndexOf(result.elo);
  const [, name, color] = RANKS[rank];
  const translate = SWB.catalog.translate;
  box.style.setProperty("--rk", color);
  box.className = "scoutReveal";
  box.innerHTML = `<div class="scoutBox"><small>${translate("Reconnaissance terminée")}</small>
    <ul>${result.marks.map(([label, value, text], index) => `<li style="--v:${Math.round(100 * value)}%;--d:${index * 420}ms"><span>${translate(label)}</span><b>${text || Math.round(100 * value)}</b><i><u></u></i></li>`).join("")}</ul>
    <div class="scoutCrest"><i class="rankEmblem">${SWB.ui.rankEmblem(rank)}</i></div>
    <strong id="scoutElo">0</strong><em>${translate("Rang")} ${translate(name)} · ${translate(HALL_NAMES[rank][0])}</em>
    <button type="button" class="cta" id="scoutGo">${translate("Continuer")}</button></div>`;
  box.hidden = false;
  const eloEl = byId("scoutElo");
  const bars = reducedMotion ? 0 : result.marks.length * 420 + 350;
  const count = reducedMotion ? 1 : 1300;
  const t0 = performance.now();
  let landed = false;
  const tick = () => {
    if (box.hidden || !eloEl.isConnected) return;
    const ratio = clamp((performance.now() - t0 - bars) / count, 0, 1);
    eloEl.textContent = Math.round(result.elo * (1 - Math.pow(1 - ratio, 3)));
    if (ratio > 0) {
      box.classList.add("counting");
    }
    if (ratio < 1) return void requestAnimationFrame(tick);
    if (!landed) {
      landed = true;
      box.classList.add("landed");
      try {
        SFX.trophy();
        SWB.engine.soundPlay("imp_heavy", { gain: 0.5 });
      } catch (err) {
        SWB.engine.reportIncident("network.scoutReveal.1", err);
      }
    }
  };
  requestAnimationFrame(tick);
  byId("scoutGo").onclick = () => {
    box.hidden = true;
    box.innerHTML = "";
  };
};
