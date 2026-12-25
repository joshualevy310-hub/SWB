/* Dessine chaque article porté, de face et de dos, à plusieurs instants : aucun ne doit lever d'erreur ni rester vide. */
import { openGame } from "./commun.mjs";

const { browser, page, errors } = await openGame();
const report = await page.evaluate(() => {
  const { SWB, ev } = window.__T;
  const [ITEMS, EMOTES, game, save] = ["ITEMS", "EMOTES", "game", "save"].map(ev);
  const canvas = Object.assign(document.createElement("canvas"), { width: 300, height: 320 });
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const problems = [];
  let drawings = 0;
  const original = SWB.engine.reportIncident;
  let current = "";
  SWB.engine.reportIncident = (where, error) => problems.push(`${current} : ${where} ${error?.message}`);
  for (const item of ITEMS)
    for (const t of [-900, 0, 777, 2600])
      for (const back of [true, false]) {
        current = item.id;
        drawings++;
        pen.clearRect(0, 0, 300, 320);
        pen.save();
        try {
          const look = SWB.engine.lookFrom({ ...save.equip, [item.cat]: item.id });
          const rig = Object.assign(SWB.render.foeRig(look), { hit: 0, hitDir: 1, sq: 0, ox: 0, oy: 0 });
          if (EMOTES[item.id]) rig.emo = { id: item.id, t0: game.vt - Math.abs(t), loop: true, go: true };
          SWB.catalog.drawFighter(pen, rig, { x: 150, y: 120, u: 34, ground: 260 }, look, t, back);
        } catch (error) {
          problems.push(`${item.id} : ${error.message}`);
        }
        pen.restore();
        const data = pen.getImageData(0, 0, 300, 320).data;
        let filled = 0;
        for (let k = 3; k < data.length; k += 40) if (data[k]) filled++;
        /* les entrées en scène commencent sur un ring vide : on les juge une fois le boxeur arrivé */
        if (filled < 150 && !(item.id.startsWith("en-") && t < 2600))
          problems.push(`${item.id} : dessin vide à ${t} ms`);
      }
  SWB.engine.reportIncident = original;
  return { articles: ITEMS.length, drawings, problems: [...new Set(problems)] };
});
console.log(JSON.stringify({ ...report, errors }, null, 1));
await browser.close();
process.exit(report.problems.length || errors.length ? 1 : 0);
