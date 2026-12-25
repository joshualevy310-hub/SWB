/* L'adversaire entraîné raconte ce qu'il a trouvé : ses habitudes les plus fréquentes, et ce que chacune rapporte.
   Usage : node outils/failles/raconter.mjs <adversaire.json> [combats] [corrige] */
import fs from "node:fs";
import { openGame } from "../../tests/commun.mjs";
import { HUMANS, LEARNER } from "./adversaire.mjs";

const [file, count = "250", fix = ""] = process.argv.slice(2);
const state = JSON.parse(fs.readFileSync(file));
const COUPS = { jab: "direct", hookL: "crochet gauche", hookR: "crochet droit", upper: "uppercut" };
const QUAND = {
  rien: "il ne se passe rien",
  esquive: "je viens d'esquiver",
  parade: "je viens de parer",
  leurre: "sa feinte vient d'échouer",
  mordu: "il a mordu à ma feinte",
  touche: "je viens de toucher",
  pris: "je viens d'encaisser",
  rate: "il vient de m'esquiver",
  pare: "il vient de me parer",
  piege: "sa feinte m'a eu",
  feintelue: "il a lu ma feinte",
};
const GESTES = {
  simple: "un seul",
  feinte: "une feinte de",
  fa: "une feinte avancée depuis",
  x2: "un combo qui part en",
  x3: "un combo de trois qui part en",
};
const { browser, page, errors } = await openGame();
await page.evaluate((code) => window.__T.ev(code), LEARNER);
const { list } = await page.evaluate(
  ({ book, rank, human, ban, style, count, fix }) => {
    window.fixFeint = fix;
    window.setBook(book);
    return window.learnBatch(rank, { heat: 1.1, human, ban, style, frozen: true, trace: true }, count);
  },
  {
    book: state.book,
    rank: state.rank,
    human: HUMANS[state.level],
    ban: state.ban,
    style: state.style,
    count: +count,
    fix: !!fix,
  },
);
await browser.close();
const mean = (get) => list.reduce((total, fight) => total + get(fight), 0) / list.length;
console.log(
  `Victoires : ${(100 * mean((f) => f.win)).toFixed(0)} % · PV restants ${mean((f) => f.hp).toFixed(0)} contre ${mean((f) => f.foe).toFixed(0)} · ${mean((f) => f.ms / 1000).toFixed(0)} s par combat`,
);

const DEFENSE = [
  "ne bouge pas",
  ...[10, 30, 50, 75, 105, 145].map((ms) => `esquive ${ms} ms avant l'impact`),
  ...[25, 55, 85].map((ms) => `pare, garde lâchée ${ms} ms avant`),
  "bloque",
];
const DEFAULT = ["simple", "feinte", "fa", "x2", "x3"];
const habits = {};
for (const fight of list)
  for (const [parts, out, hurt] of fight.story) {
    const [[key, pick]] = parts;
    const k = key.split("|");
    let when, what;
    if (k[0] === "D") {
      when = `il arme ${k[1] === "upper" ? "un uppercut" : "un " + COUPS[k[1]]}${k[2] === "fa" ? " (feinte avancée)" : +k[2] ? " en combo" : ""}`;
      what = DEFENSE[pick];
    } else if (k[0] === "A" && parts.length > 1) {
      const type = Object.keys(COUPS)[parts[1][1]];
      when = QUAND[k[1].replace(/\d$/, "")];
      what = `${GESTES[DEFAULT[pick - 2]]} ${COUPS[type]}`;
    } else continue;
    const group = (habits[when] ??= { n: 0, ways: {} });
    group.n++;
    const way = (group.ways[what] ??= [0, 0, 0]);
    way[0]++;
    way[1] += out;
    way[2] += hurt;
  }
/* PV mis et PV perdus dans les 1,6 s qui suivent */
for (const [when, { n, ways }] of Object.entries(habits)
  .sort((a, b) => b[1].n - a[1].n)
  .slice(0, 18)) {
  console.log(`\nQuand ${when} (${(n / list.length).toFixed(1)} fois par combat) :`);
  for (const [what, [times, out, hurt]] of Object.entries(ways)
    .sort((a, b) => b[1][0] - a[1][0])
    .slice(0, 3))
    if (times > 0.08 * n)
      console.log(
        `   ${((100 * times) / n).toFixed(0).padStart(3)} %  ${what} → +${(out / times).toFixed(1)} PV / −${(hurt / times).toFixed(1)} PV`,
      );
}
if (errors.length) console.log("erreurs", errors.slice(0, 3));
