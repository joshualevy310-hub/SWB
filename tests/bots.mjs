/* Les bots se ressemblent-ils ? On en rencontre des centaines : prénoms, looks et emotes doivent changer, sans sortir la réserve. */
import { check, done, openGame } from "./commun.mjs";

const { page, errors } = await openGame();
await page.waitForTimeout(800);

const meet = await page.evaluate(() => {
  const { SWB, ev } = window.__T;
  const ITEM_BY_ID = ev("ITEM_BY_ID");
  const rarityOf = ev("rarityOf");
  const names = [...ev("BOT_NAMES_HER"), ...ev("BOT_NAMES_HIM")];
  const report = { names: names.length, twins: names.length - new Set(names).size, translated: [], ranks: {} };
  const lang = ev("save.settings.lang");
  for (const other of ["en", "es", "pt"]) {
    ev(`(save.settings.lang = "${other}", 0)`);
    report.translated.push(...names.filter((name) => SWB.catalog.translate(name) !== name));
  }
  ev(`(save.settings.lang = ${JSON.stringify(lang)}, 0)`);
  /* le plus petit écart entre deux fois la même chose */
  const closest = (list) => {
    const last = {};
    let gap = Infinity;
    list.forEach((id, index) => {
      if (id === undefined) return;
      if (last[id] !== undefined) gap = Math.min(gap, index - last[id]);
      last[id] = index;
    });
    return gap;
  };
  for (const elo of [700, 1100, 1800, 3100]) {
    const looks = Array.from({ length: 200 }, () => SWB.duel.botLook(elo));
    const worn = looks.flatMap((look) => Object.values(look));
    report.ranks[elo] = {
      same: 200 - new Set(looks.map((look) => JSON.stringify(look))).size,
      outfits: new Set(looks.map((look) => look.outfit)).size,
      outfitGap: closest(looks.map((look) => look.outfit)),
      nameGap: closest(looks.map((look) => SWB.duel.botName(look))),
      auras: looks.filter((look) => look.aura).length / 2,
      auraKinds: new Set(looks.map((look) => look.aura)).size - 1,
      unknown: worn.filter((id) => !ITEM_BY_ID[id]),
      kept: [...new Set(worn.filter((id) => ITEM_BY_ID[id]?.aside || ITEM_BY_ID[id]?.retired))],
      heavy: worn.filter((id) => id === "a-exo").length,
      best: Math.max(...worn.map((id) => rarityOf(ITEM_BY_ID[id])[2])),
      noShoes: looks.filter((look) => look.shoes).length,
    };
  }
  const wins = Array.from({ length: 60 }, () => SWB.duel.botVictory(3));
  report.wins = new Set(wins).size;
  report.winGap = closest(wins);
  const taunts = ["streak", "trap", "lead", "spam"].map((moment) =>
    Array.from({ length: 60 }, () => SWB.duel.botTaunt(moment)),
  );
  report.taunts = taunts.map((list) => [new Set(list).size, closest(list)]);
  report.chatter = [...wins, ...taunts.flat()].filter((id) => id === "e-blabla").length;
  report.gowns = Array.from({ length: 300 }, () => SWB.duel.botLook(1100, Math.random, false).outfit).filter((id) =>
    ev("GOWNS").has(id),
  ).length;
  /* l'adversaire de l'accueil est tiré d'une graine : le même tour montre le même boxeur */
  const seeded = () => JSON.stringify(SWB.duel.botLook(1500, SWB.combat.mulberry32(7)));
  report.stable = seeded() === seeded();
  return report;
});

check(
  "au moins 400 prénoms, tous différents",
  meet.names >= 400 && !meet.twins,
  `${meet.names}, ${meet.twins} double(s)`,
);
check("aucun prénom n'est traduit", !meet.translated.length, meet.translated.join());
for (const [elo, seen] of Object.entries(meet.ranks)) {
  check(`${elo} Elo : 200 bots, 200 looks différents`, seen.same === 0, `${seen.same} jumeau(x)`);
  check(`${elo} Elo : beaucoup de tenues`, seen.outfits >= 25, `${seen.outfits}`);
  check(`${elo} Elo : une tenue ne revient pas avant 10 combats`, seen.outfitGap >= 10, `${seen.outfitGap}`);
  check(`${elo} Elo : un prénom ne revient pas avant 100 combats`, seen.nameGap >= 100, `${seen.nameGap}`);
  check(`${elo} Elo : des auras variées`, seen.auraKinds >= 10, `${seen.auras} % en portent, ${seen.auraKinds} sortes`);
  check(`${elo} Elo : la plupart ont des chaussures`, seen.noShoes > 80, `${seen.noShoes} sur 200`);
  check(
    `${elo} Elo : rien de la réserve`,
    !seen.kept.length && !seen.unknown.length,
    [...seen.kept, ...seen.unknown].join(),
  );
  check(`${elo} Elo : pas d'aura qui fait ramer`, seen.heavy === 0);
}
check("les petits rangs ne portent pas de prestige", meet.ranks[700].best <= 3 && meet.ranks[1100].best <= 4);
check("les hauts rangs en portent", meet.ranks[3100].best >= 7);
check("victoire : emotes variées", meet.wins >= 12 && meet.winGap >= 6, `${meet.wins} sortes, écart ${meet.winGap}`);
check(
  "provocations : au moins 5 par moment, jamais deux fois de suite",
  meet.taunts.every(([kinds, gap]) => kinds >= 5 && gap >= 2),
  JSON.stringify(meet.taunts),
);
check("« Tu parles trop » reste dans la réserve", meet.chatter === 0);
check("Sangsue : pas de robe pour « Le Videur »", meet.gowns === 0);
check("l'adversaire de l'accueil ne change pas à chaque image", meet.stable);

/* ---- en vrai : trois modes, puis le jeu rouvert ---- */
for (const [name, mode, foe] of [
  ["Duel classé", "vs", "ranked"],
  ["Sangsue", "vs", "sangsue"],
  ["Classique", "classic", ""],
  ["Ultime", "ultimate", ""],
]) {
  await page.evaluate(
    ([mode, foe]) =>
      window.__T.ev(
        `(game.sg = null, game.vsKey = "${foe}", SWB.combat.start.picked = true, SWB.combat.start("${mode}"), 0)`,
      ),
    [mode, foe],
  );
  await page.waitForTimeout(500);
  const seen = await page.evaluate(() => {
    const { ev } = window.__T;
    const look = ev("game.vs ? game.vs.look : game.foeLook");
    return {
      outfit: look?.outfit,
      name: ev("game.vs?.d.name"),
      card: document.querySelector("#oppCard .introText b")?.textContent,
    };
  });
  check(`${name} : l'adversaire a sa tenue`, !!seen.outfit && seen.outfit !== "o-aucune", seen.outfit);
  if (foe === "ranked") check(`${name} : son prénom est sur la carte`, seen.name.startsWith(seen.card), seen.card);
}
const before = await page.evaluate(() => localStorage.getItem("swb-bots-vus"));
check("les bots croisés sont retenus", before?.length > 100 && before.length < 6000, `${before?.length} caractères`);
done(errors);
