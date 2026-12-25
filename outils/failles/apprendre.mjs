/* Entraîne un adversaire contre un bot classé.
   Usage : npm run essai, puis node outils/servir.mjs essai 8101,
           puis node outils/failles/apprendre.mjs <sortie.json> <rang 0 à 8> <secondes> <humain> [départ.json] [actions interdites] [attend | entreprend] [corrige]
   attend : il n'attaque qu'après une esquive, une parade ou une ouverture · entreprend : jamais juste après une esquive ou une parade, il doit créer ses ouvertures lui-même
   corrige : la faille de la feinte du direct est bouchée dans la simulation, pas dans le jeu */
import fs from "node:fs";
import { openGame } from "../../tests/commun.mjs";
import { HUMANS, LEARNER } from "./adversaire.mjs";

const [out, rank = "8", seconds = "50", level = "tresfort", from = "", ban = "", style = "", fix = ""] =
  process.argv.slice(2);
const WORKERS = +(process.env.OUVRIERS || 3);
const human = HUMANS[level];
let state =
  from && fs.existsSync(from) ? JSON.parse(fs.readFileSync(from)) : { book: {}, seen: {}, fights: 0, curve: [] };
const games = await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    const game = await openGame();
    await game.page.evaluate((code) => window.__T.ev(code), LEARNER);
    await game.page.evaluate((fix) => (window.fixFeint = fix), !!fix);
    return game;
  }),
);
const stop = Date.now() + 1000 * +seconds;
let recent = [];
/* repartir d'un adversaire déjà entraîné : il doit réessayer un peu de tout, mais pas tout réapprendre */
const warm = from ? 7000 - state.fights : 0;
if (from) for (const key in state.seen) state.seen[key] = state.seen[key].map((n) => Math.min(n, 60));
if (from) state.curve = [];
while (Date.now() < stop) {
  /* au début il essaie de tout ; plus il sait, plus il joue ce qui rapporte (sans devenir prévisible) */
  const heat = Math.max(1.1, 5 * Math.pow(0.5, (state.fights + warm) / 9000));
  const rules = { heat, human, ban: ban ? ban.split(",") : [], style };
  const results = await Promise.all(
    games.map(({ page }) =>
      page.evaluate(
        ({ rank, rules, book }) => {
          window.setBook(book);
          return window.learnBatch(rank, rules, 50);
        },
        { rank: +rank, rules, book: state.book },
      ),
    ),
  );
  const total = {};
  for (const { list, sums } of results) {
    recent.push(...list.map((fight) => [fight.win, fight.hp - fight.foe]));
    state.fights += list.length;
    for (const key in sums) {
      const row =
        total[key] ||
        (total[key] = { n: sums[key].n, sum: Array(sums[key].n).fill(0), count: Array(sums[key].n).fill(0) });
      for (let i = 0; i < row.n; i++) {
        row.sum[i] += sums[key].sum[i];
        row.count[i] += sums[key].count[i];
      }
    }
  }
  for (const key in total) {
    const { n, sum, count } = total[key];
    const notes = state.book[key] || (state.book[key] = Array(n).fill(null));
    const seen = state.seen[key] || (state.seen[key] = Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      if (!count[i]) continue;
      /* moyenne qui oublie doucement : le bot s'adapte, les vieilles notes ne valent plus rien */
      const old = Math.min(seen[i], 500);
      notes[i] = +(((notes[i] || 0) * old + sum[i]) / (old + count[i])).toFixed(3);
      seen[i] += count[i];
    }
  }
  if (recent.length >= 1500) {
    const wins = recent.reduce((a, b) => a + b[0], 0) / recent.length;
    const gap = recent.reduce((a, b) => a + b[1], 0) / recent.length;
    state.curve.push([state.fights, +wins.toFixed(3), +gap.toFixed(1), +heat.toFixed(2)]);
    recent = [];
  }
}
state.rank = +rank;
state.level = level;
state.ban = ban ? ban.split(",") : [];
state.style = style;
fs.writeFileSync(out, JSON.stringify(state));
console.log(
  out,
  state.fights,
  "combats,",
  Object.keys(state.book).length,
  "situations, erreurs",
  games.flatMap((game) => game.errors).slice(0, 2),
);
console.log(
  state.curve
    .slice(-12)
    .map((c) => c.join(" "))
    .join("\n"),
);
const incidents = await games[0].page.evaluate(() =>
  window.swbDiagnostics ? window.swbDiagnostics().slice(0, 3) : [],
);
if (incidents.length) console.log(JSON.stringify(incidents).slice(0, 400));
await Promise.all(games.map((game) => game.browser.close()));
