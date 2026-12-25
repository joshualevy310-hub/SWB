/* Hype et profil public */

SWB.progress.hypeState = function () {
  const weekKey = SWB.emotes.weekKey();
  let hype = save.hype;
  if (!hype) {
    hype = save.hype = { w: weekKey, p: 0, b: {} };
  }
  if (hype.w !== weekKey) {
    if (hype.p > 0) {
      save.hypePrev = { w: hype.w, p: hype.p, paid: false };
    }
    hype = save.hype = { w: weekKey, p: 0, b: {} };
    SWB.engine.persist();
    setTimeout(() => {
      try {
        SWB.progress.publishProfile();
        SWB.progress.hypeReward();
      } catch (err) {
        SWB.engine.reportIncident("progress.hypeState.1", err);
      }
    }, 2500);
  }
  return hype;
};

SWB.progress.addHype = function (e) {
  if (!e || game.free || game.tuto) return;
  const hypeState = SWB.progress.hypeState();
  hypeState.p += e;
  SWB.engine.persist();
  SWB.progress.publishProfile();
};

SWB.progress.publicProfile = function (profile) {
  const statueState = SWB.progress.statueState();
  const hype = save.hype || {};
  const hypePrev = save.hypePrev || {};
  return {
    elo: profile.elo,
    games: profile.games,
    wins: profile.wins,
    losses: profile.losses,
    draws: profile.draws,
    peak: profile.peak,
    at: profile.at,
    name: account.pseudo || ghostName() || "",
    cc: save.country || "",
    stat: {
      ...SWB.ui.publicStatue(),
      m: statueState.m,
      s: statueState.s,
      l: statueState.l,
      z: statueState.z,
      v: statueState.v,
    },
    hw: hype.w || "",
    hype: hype.p || 0,
    pw: hypePrev.w || "",
    ph: hypePrev.p || 0,
    lk: {
      outfit: save.equip.outfit,
      hair: save.equip.hair,
      hcolor: save.equip.hcolor,
      skin: save.equip.skin,
      face: save.equip.face,
      gloves: save.equip.gloves,
      shorts: save.equip.shorts,
      head: save.equip.head,
    },
  };
};

SWB.progress.publishProfile = function () {
  clearTimeout(publishTimer);
  publishTimer = setTimeout(() => {
    try {
      if (net.ready && net.db && net.me) {
        net.db
          .doc("players/" + net.me)
          .set(SWB.progress.publicProfile(net.profile))
          .catch((err) => SWB.engine.reportIncident("P9845", err));
      }
    } catch (err) {
      SWB.engine.reportIncident("progress.publishProfile.1", err);
    }
  }, 800);
};

SWB.progress.hypeTop = async function () {
  if (!net.db) return null;
  const weekKey = SWB.emotes.weekKey();
  return (await net.db.collection("players").orderBy("hype", "desc").limit(40).get()).docs
    .map((doc) => Object.assign({ id: doc.id }, doc.data()))
    .filter((s) => s.hw === weekKey && s.hype > 0)
    .slice(0, 10);
};

SWB.progress.hypeReward = async function () {
  const hypePrev = save.hypePrev;
  if (!hypePrev || hypePrev.paid || !(hypePrev.p > 0) || !net.db) return;
  const [t, s] = await Promise.all([
    net.db.collection("players").orderBy("hype", "desc").limit(60).get(),
    net.db.collection("players").orderBy("ph", "desc").limit(60).get(),
  ]);
  const known = new Map();
  for (const r of [t, s])
    for (const doc of r.docs) {
      const data = doc.data();
      const u = data.hw === hypePrev.w ? data.hype : data.pw === hypePrev.w ? data.ph : 0;
      if (u > 0 && doc.id !== net.me) {
        known.set(doc.id, u);
      }
    }
  const rank = 1 + [...known.values()].filter((r) => r > hypePrev.p).length;
  const hypeAward2 = hypeAward(rank, hypePrev.p);
  hypePrev.paid = true;
  hypePrev.rank = rank;
  if (hypeAward2) {
    save.title43 = hypeAward2;
  }
  SWB.engine.persist();
  setTimeout(() => {
    try {
      SFX.trophy();
    } catch (err) {
      SWB.engine.reportIncident("progress.hypeReward.1", err);
    }
    SWB.ui.toast(
      `Classement de la semaine : ${rank}${rank === 1 ? "er" : "e"}`,
      hypeAward2
        ? `Titre · ${hypeAward2} · ${formatNumber(hypePrev.p)} de hype`
        : `${formatNumber(hypePrev.p)} de hype · il faut le top 10 et ${formatNumber(HYPE_MINIMUM)} de hype pour une récompense`,
      "Influence",
    );
  }, 900);
};

SWB.progress.hypeRender = function () {
  const hypeBoxEl = byId("hypeBox");
  if (!hypeBoxEl) return;
  const hypeState = SWB.progress.hypeState();
  hypeBoxEl.innerHTML = `<h4>Hype · ${escapeHtml(save.title43 || "Circuit hebdomadaire")}</h4><p class="small">Victoire classée +15 · adversaire à plus de 75 Elo au-dessus +5 · combat attendu +10. Top 10 dès 100 points pour gagner un titre. Fin dans ${SWB.emotes.untilMonday()}.</p>
    <div class="hyme"><span>Ta hype cette semaine</span><b>${formatNumber(hypeState.p)}</b></div>
    <div class="hypecamps">${[50, 150, 350].map((s, index) => `<button data-camp="${s}" ${hypeState.p < s || hypeState.b[s] ? "disabled" : ""}>${s} hype · ${hypeState.b[s] ? "Validé" : "+" + (index + 1) * 5 + " XP"}</button>`).join("")}</div>
    <ol class="hyrank" id="hyRank"><li><span>${net.db ? "Chargement du classement…" : "Classement disponible en ligne uniquement."}</span></li></ol>`;
  if (net.db) {
    SWB.progress
      .hypeTop()
      .then((list) => {
        const hyRankEl = byId("hyRank");
        if (!hyRankEl || !list) return;
        const a = net.me;
        hyRankEl.innerHTML = list.length
          ? list
              .map(
                (l, index) =>
                  `<li class="${l.id === a ? "me" : ""}"><span>${index === 0 ? "\uE105" : index + 1 + "."} ${l.cc ? flagEmoji(l.cc) + " " : ""}${escapeHtml(l.name || "Joueur")}</span><b>${formatNumber(l.hype)}</b></li>`,
              )
              .join("")
          : "<li><span>Aucun point cette semaine.</span></li>";
      })
      .catch(() => {
        const hyRankEl = byId("hyRank");
        if (hyRankEl) {
          hyRankEl.innerHTML = "<li><span>Classement indisponible pour l’instant.</span></li>";
        }
      });
  }
};

SWB.progress.buyCampaign = function (camp) {
  const hypeState = SWB.progress.hypeState();
  const index = [50, 150, 350].indexOf(+camp);
  if (!(index < 0 || hypeState.p < +camp || hypeState.b[camp])) {
    hypeState.b[camp] = 1;
    SWB.progress.addPassXp((index + 1) * 5, true);
    SWB.engine.persist();
    SWB.progress.hypeRender();
  }
};

const hypeAward = (rank, e = 100) =>
  e < 100 || rank > 10 ? "" : rank === 1 ? "Tête d’affiche" : rank <= 3 ? "Podium" : "Top 10";
