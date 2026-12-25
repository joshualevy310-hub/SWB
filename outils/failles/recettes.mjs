/* Une faille qu'un joueur ordinaire peut exploiter vaut plus qu'une faille de robot.
   On prend un joueur ordinaire, on lui donne une consigne simple, et on regarde combien de combats il gagne en plus.
   Usage : node outils/failles/recettes.mjs <sortie.json> <rang> <combats> <humains> [corrige] */
import fs from "node:fs";
import { openGame } from "../../tests/commun.mjs";
import { HUMANS, LEARNER } from "./adversaire.mjs";

const [out, rank = "8", count = "300", levels = "moyen,bon,tresfort", fix = ""] = process.argv.slice(2);
const RECIPES = {
  rien: [],
  patient: ["patient"],
  uppercut: ["uppercut"],
  pare: ["pare"],
  tard: ["tard"],
  feintedirect: ["feintedirect"],
  "feintedirect+uppercut": ["feintedirect", "uppercut"],
  "pare+uppercut": ["pare", "uppercut"],
  "pare+tard+uppercut": ["pare", "tard", "uppercut"],
  "pare+tard+uppercut+patient": ["pare", "tard", "uppercut", "patient"],
  tout: ["feintedirect", "pare", "tard", "uppercut"],
};
const { browser, page, errors } = await openGame();
await page.evaluate((code) => window.__T.ev(code), LEARNER);
const all = {};
for (const level of levels.split(","))
  for (const name in RECIPES) {
    const list = await page.evaluate(
      ({ rank, human, habits, count, fix }) => {
        window.fixFeint = fix;
        window.setBook({});
        return window
          .learnBatch(rank, { heat: 1, human, habits, frozen: true, trace: true }, count)
          .list.map((f) => [f.win, f.hp - f.foe, f.ps.feint, f.ps.bit, f.ps.parry, f.ms]);
      },
      { rank: +rank, human: HUMANS[level], habits: RECIPES[name], count: +count, fix: !!fix },
    );
    const mean = (i) => list.reduce((a, b) => a + b[i], 0) / list.length;
    all[level + "/" + name] = {
      victoires: mean(0),
      ecart: mean(1),
      feintes: mean(2),
      mordues: mean(3),
      parades: mean(4),
      duree: mean(5) / 1000,
    };
    console.log(
      (level + "/" + name).padEnd(38),
      (100 * mean(0)).toFixed(0).padStart(4) + " %",
      "écart PV",
      mean(1).toFixed(0).padStart(4),
      "feintes",
      mean(2).toFixed(1),
      "mordues",
      mean(3).toFixed(1),
      "parades",
      mean(4).toFixed(1),
    );
  }
fs.writeFileSync(out, JSON.stringify(all));
console.log("erreurs", errors.length, errors.slice(0, 2));
await browser.close();
