/* Rangs, trophées et défis */

SWB.progress.renderRanks = function () {
  const country = save.country || "FR";
  const t = (COUNTRIES.find((country2) => country2[0] === country) || [country, country])[1];
  const flagEmoji2 = flagEmoji(country);
  byId("rkFlag").textContent = save.country ? flagEmoji2 + " " + t : "";
  const n = (p) => {
    if (!p) return "avant SWB";
    const c = Math.floor((Date.now() - p) / 864e5);
    return c <= 0 ? "aujourd’hui" : c === 1 ? "hier" : `il y a ${c} j`;
  };
  const a = (p, c, h) => {
    const topList = SWB.engine.topList(p);
    return !topList.length
      ? ""
      : `<ol class="rktop">${topList
          .slice(0, 5)
          .map((b, index) => index)
          .map((b) => {
            const y = topList[b];
            return `<li class="${y ? "" : "empty"}"><span class="pos">${b + 1}</span><b>${y ? y.s : "–"}</b><span>${y ? (y.x != null ? `${h} ${y.x} · ` : "") + n(y.at) : "à toi de jouer"}</span></li>`;
          })
          .join("")}</ol>`;
  };
  const r = (p, c, h, g) =>
    `<div class="rkcard ${c}"><div class="rkhd"><b>${p}</b><span>Ton record</span><em>${h}</em></div>${g || ""}</div>`;
  const d = SWB.stats.statsState().m;
  const boss = (d.boss && d.boss.w) || 0;
  const u = Object.values(save.vsWins || {}).reduce((total, c) => total + c, 0);
  byId("rkBody").innerHTML =
    '<p class="small">Tes meilleurs résultats sur cet appareil. Les records par pays et du monde arrivent avec le classement en ligne.</p>' +
    r("Ultime", "ult", save.bestU || 0, a("topU", "série", "parfaites")) +
    r("Urbain", "urb", save.bestR || 0, a("topR", "points", "vague")) +
    r("Duel en ligne", "rk", `Elo ${net.profile.peak || net.profile.elo}`, "") +
    r("Boss", "boss", `${boss} victoire${boss > 1 ? "s" : ""}`, "") +
    r("Contre les bots", "vs", `${u} victoire${u > 1 ? "s" : ""}`, "") +
    r("Influence", "fan", `${formatFans(save.fans || 0)} fans`, "");
};

SWB.progress.renderTrophies = function () {
  SWB.progress.renderAchievements();
};

SWB.progress.videoAvailable = function (e) {
  const t = window.swbRewarded42;
  if (!t || videoPending || typeof t.show != "function") return false;
  try {
    if (t.ready(e) !== true) return false;
  } catch {
    return false;
  }
  const s = save.videos42 || {};
  const n = s.day === dayKey() ? s : {};
  return (n.total || 0) >= 8
    ? false
    : e === "level"
      ? !activePass.soon &&
        SWB.progress.passLevel() < activePass.tiers.length &&
        (s.week !== SWB.emotes.weekKey() || (s.level || 0) < 2)
      : (n[e] || 0) < ({ coins: 3, chest: 3, continue: 8, wave: 8 }[e] || 0);
};

SWB.progress.videoButtonReward = function (e, t, s = "") {
  return SWB.progress.videoAvailable(e)
    ? `<button type="button" class="watch-video" data-watch-video="${e}" data-slot="${s}">▷ Vidéo facultative · ${t}</button>`
    : "";
};

SWB.progress.renderChallenges = function () {
  const list = TROPHIES.flatMap((event) =>
    SWB.progress.trophyItems(event.id).map((item) => {
      const got = !!save.trophies[event.id];
      const goal = event.key ? event.goal : SWB.stats.requiredMatches(event.id);
      const c = got
        ? goal
        : event.key
          ? Math.min(goal, SWB.progress.lifeVal(event.key))
          : save.proofs49?.[event.id] || 0;
      return { t: event, it: item, got: got, goal: goal, n: c, ratio: c / goal };
    }),
  )
    .concat(
      ITEMS.filter((item) => item.rue).map((item) => {
        const n = Math.min(SWB.progress.streetRuns(), item.runs);
        const t = { id: item.id, name: item.name, desc: item.excl, r: item.runs };
        return { t, it: item, got: !!save.owned[item.id], goal: item.runs, n, ratio: n / item.runs };
      }),
    )
    .sort((d, f) => f.ratio - d.ratio || d.t.r - f.t.r);
  const count = list.length;
  const count2 = list.filter((d) => d.got).length;
  const n = count === count2 ? "done" : count2 ? challengeFilter : "todo";
  const a = (d, f, u) =>
    `<button type="button" data-challenge-filter="${d}" aria-pressed="${d === n}" ${u ? "" : "disabled"}>${f} · ${u}</button>`;
  byId("items").innerHTML =
    `<header class="setsHeader"><div><small>COLLECTION DE DÉFIS</small><strong>${count2} <span>/ ${count}</span></strong></div><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="none" stroke="#ffffff22" stroke-width="5"/><circle cx="40" cy="40" r="34" fill="none" stroke="#ffbf59" stroke-width="5" pathLength="100" stroke-dasharray="${(100 * count2) / (count || 1)} 100" transform="rotate(-90 40 40)"/><path d="M22 24h36l-4 22-14 10-14-10Z" fill="#ffbe58"/><path d="M40 28l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#271c23"/></svg></header>
 <div class="challengeNav">${a("todo", "À gagner", count - count2)}${a("done", "Obtenus", count2)}</div>` +
    list
      .filter((d) => d.got === (n === "done"))
      .map(({ it: item, t: f, n: u, goal: p, ratio: c, got: h }) => {
        const [g, b] = rarityOf(item);
        const y = previewSet === item.id;
        const v = isOwned(item.id)
          ? save.equip[item.cat] === item.id
            ? "Retirer"
            : "Équiper"
          : y
            ? "Fermer"
            : "Essayer";
        return `<button type="button" class="challengeCard" data-id="${item.id}" style="--challenge-tone:${b}">
   <span><small>${g} · ${categoryLabel(item.cat)}</small><b>${item.name}</b>
   <span>${f.desc}${SWB.stats.requiredMatches(f.id) > 1 ? " · " + SWB.stats.requiredMatches(f.id) + " parties distinctes" : ""}</span><progress max="${p}" value="${u}" aria-label="${f.name}"></progress>
   <strong>${h ? (save.trophyDue?.[f.id] ? "À récupérer dans Trophées" : "Obtenu") : p > 1 ? formatNumber(u) + " / " + formatNumber(p) : "À réaliser"}<em>${v}</em></strong></span></button>`;
      })
      .join("");
  SWB.wardrobe.thumbsWardrobe();
  const element = previewSet && byId("items").querySelector('.challengeCard[data-id="' + previewSet + '"]');
  const previewEl = byId("preview");
  previewEl.hidden = !element;
  if (element) {
    element.after(previewEl);
    requestAnimationFrame(() => {
      if (element.isConnected) {
        SWB.wardrobe.sizePreview();
        previewEl.scrollIntoView({ block: "nearest", behavior: reducedMotion ? "instant" : "smooth" });
      }
    });
  }
};

SWB.progress.trophyProgressEconomy = function (trophy) {
  const text = trophy.id;
  const s = save.best43 || {};
  const parseInt2 = parseInt(text.match(/\d+/)?.[0] || 1);
  if (text === "rankOr" || text === "rankDiam")
    return ["Victoires à ce rang ou plus", save.rank49?.[text] || 0, text === "rankOr" ? 5 : 15];
  if (SWB.stats.requiredMatches(text) > 1)
    return ["Parties distinctes", save.proofs49?.[text] || 0, SWB.stats.requiredMatches(text)];
  const a = {
    parfait10: "perfects",
    feintes5: "feintsRead",
    just10: "justs",
    just25: "justs",
    contre10: "counters",
    flow5: "flows",
  };
  const l = {
    kos: "Urbain",
    bosswin: "Boss",
    vswin: "Duel",
    vshits: "Duel",
    dodges: "Esquive",
    perfect: "Esquive",
    just: "Esquive",
    feints: "Esquive",
  };
  return trophy.key && trophy.goal
    ? [(l[trophy.key] || "Combat") + " · cumul", SWB.progress.lifeVal(trophy.key), trophy.goal]
    : text.startsWith("rue") || text === "exo-urb"
      ? ["Urbain · vague terminée", s.wave, text === "exo-urb" ? 25 : parseInt2]
      : text.startsWith("serie")
        ? [
            text === "serie30u" ? "Urbain · série" : "Classique / Ultime · série",
            text === "serie30u" ? s.urban : s.streak,
            parseInt2,
          ]
        : text === "exo-ult" || /^u\d|^umax/.test(text)
          ? [
              "Ultime · série",
              Math.max(save.bestU || 0, s.ultimate || 0),
              text === "exo-ult" ? 100 : text === "umax" ? MAX_SPEED_STREAK : parseInt2,
            ]
          : a[text]
            ? [(text === "contre10" ? "Urbain" : "Esquive") + " · une partie", s[a[text]], parseInt2]
            : text.startsWith("ko")
              ? ["Urbain · cumul", save.kos, parseInt2]
              : text.startsWith("exo-hero")
                ? [
                    "Fans · palier à récupérer",
                    save.fansLvMax,
                    { "exo-hero": 25, "exo-hero2": 35, "exo-hero3": 50 }[text],
                  ]
                : text === "riche"
                  ? ["Économie · cumul", save.total, 500]
                  : text === "login7"
                    ? ["Connexion · série", save.login?.streak, 7]
                    : text === "boss4"
                      ? ["Boss · distincts", Object.keys(save.bossBeat || {}).length, 4]
                      : text.startsWith("shop")
                        ? [
                            "Collection · cumul",
                            Object.keys(save.owned).filter(
                              (key) => save.owned[key] && ITEM_BY_ID[key]?.price > 0 && !save.t3?.[key],
                            ).length,
                            parseInt2,
                          ]
                        : [
                            /boss|b-rage/.test(text)
                              ? "Boss"
                              : /rank|rk-|online|win1|exo-arena/.test(text)
                                ? "Duel classé"
                                : /style|legend|demon/.test(text)
                                  ? "Collection"
                                  : /premier|piege|clean|flow1/.test(text)
                                    ? "Esquive"
                                    : "Duel",
                            0,
                            1,
                          ];
};

/* palmarès : d'abord ce qui est à portée, une ligne par objectif */
let trophyTab = "near";

const trophyGrade = (brush) => clamp(Math.ceil(brush.r / 10), 1, 5);

SWB.progress.renderAchievements = function () {
  const o = ["", "Découverte", "Facile", "Intermédiaire", "Difficile", "Maîtrise"];
  const e = ["#aab6cc", "#8fdcff", "#5fe39a", "#f2c14e", "#ff8a4d", "#c77dff"];
  const list = save.pins43 || (save.pins43 = []);
  const s = (entry) => !!save.trophies[entry.id];
  const list2 = TROPHIES.filter((trophy) => !trophy.off || s(trophy)).map((trophy) => {
    const [where, u, max] = SWB.progress.trophyProgressEconomy(trophy);
    const c = s(trophy) ? max : Math.min(u || 0, max);
    return {
      l: trophy,
      where: where,
      max: max,
      n: c,
      k: c / max,
      got: s(trophy),
      g: trophyGrade(trophy),
      pin: list.includes(trophy.id),
    };
  });
  const count = list2.filter((d) => d.got).length;
  const list3 = [
    ["near", "À portée"],
    ["pin", "Suivis " + list.length + "/3"],
    ["got", "Obtenus"],
    ...[1, 2, 3, 4, 5].map((d) => [d, o[d]]),
  ];
  const due = save.trophyDue || {};
  const waiting = list2.filter((d) => due[d.l.id]);
  const list4 =
    trophyTab === "near"
      ? [
          ...waiting,
          ...list2.filter((d) => d.pin && !d.got),
          ...list2.filter((d) => !d.pin && !d.got).sort((d, f) => f.k - d.k || d.l.r - f.l.r),
        ].slice(0, 10 + waiting.length)
      : trophyTab === "pin"
        ? list2.filter((d) => d.pin)
        : trophyTab === "got"
          ? [...waiting, ...list2.filter((d) => d.got && !due[d.l.id])]
          : list2.filter((d) => d.g === trophyTab).sort((d, f) => d.got - f.got || f.k - d.k);
  byId("tCount").textContent = count + "/" + list2.length;
  SWB.ui.renderTrophyTabs("troph");
  const tListEl = byId("tList");
  const scrollLeft = tListEl.querySelector(".trophyTabs")?.scrollLeft || 0;
  tListEl.innerHTML =
    '<li class="trophyTabs">' +
    list3
      .map(([d, p]) => `<button type="button" data-tt="${d}" aria-pressed="${d === trophyTab}">${p}</button>`)
      .join("") +
    "</li>" +
    (waiting.length > 1
      ? `<li class="claimAll"><button type="button" data-claim-trophy="all">Tout récupérer · ${waiting.length}</button></li>`
      : "") +
    (list4
      .map((d) => {
        const text = SWB.progress
          .trophyItems(d.l.id)
          .map((value) => value.name)
          .join(" · ");
        return `<li class="trophyRow ${due[d.l.id] ? "due" : d.got ? "got" : ""}" style="--tc:${e[d.g]}"><button type="button" class="pinButton" data-tp="${d.l.id}" aria-pressed="${d.pin}" aria-label="${d.pin ? "Retirer" : "Suivre"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg></button>
  <div><strong>${escapeHtml(d.l.name)}</strong><span>${escapeHtml(d.l.desc) + (SWB.stats.requiredMatches(d.l.id) > 1 ? " · " + SWB.stats.requiredMatches(d.l.id) + " parties distinctes" : "")}</span>
  ${d.got ? "" : `<u><s style="width:${Math.round(100 * d.k)}%"></s></u>`}${text ? `<small>${escapeHtml(text)}</small>` : ""}</div>
  <em>${due[d.l.id] ? `<button type="button" class="claimButton" data-claim-trophy="${d.l.id}"><b>${COIN_ICON}${d.l.r}</b>Récupérer</button>` : d.got ? "✓" : `<b>${COIN_ICON}${d.l.r}</b><i>${formatNumber(d.n)}/${formatNumber(d.max)}</i>`}</em></li>`;
      })
      .join("") || '<li class="trophyRow none">Touche une étoile pour suivre jusqu’à trois objectifs.</li>');
  tListEl.querySelector(".trophyTabs").scrollLeft = scrollLeft;
  tListEl.onclick = (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    const claim = target.dataset.claimTrophy;
    if (claim) {
      const ids = claim === "all" ? SWB.progress.dueTrophies().map((trophy) => trophy.id) : [claim];
      return SWB.progress.claimTrophies(ids, target);
    }
    if (target.dataset.tt) trophyTab = +target.dataset.tt || target.dataset.tt;
    else if (target.dataset.tp) {
      const c = target.dataset.tp;
      if (list.includes(c)) list.splice(list.indexOf(c), 1);
      else if (list.length < 3) list.push(c);
      else return SWB.ui.toast("Trois objectifs suivis", "Retire un objectif dans Suivis.", "Palmarès");
      SWB.engine.persist();
    }
    SWB.progress.renderAchievements();
  };
};

let videoPending = false;
let challengeFilter = "todo";
