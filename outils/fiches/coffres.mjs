/* Dessine chaque coffre du jeu sur fond transparent, pour la fiche des coffres.
   Usage : node outils/fiches/coffres.mjs [dossier] */
import fs from "node:fs";
import path from "node:path";
import { openGame } from "../../tests/commun.mjs";

const folder = process.argv[2] || "docs/photos";
const { browser, page, errors } = await openGame();
const images = await page.evaluate(() =>
  JSON.parse(
    window.__T.ev(`JSON.stringify(Object.fromEntries(
      [...Object.keys(CHESTS).filter((kind) => kind !== "rang").map((kind) => [kind, { t: kind, lv: 10 }]),
       ...RANKS.map((rank, i) => ["rang-" + i, { t: "rang", rk: i }])].map(([name, chest]) => {
        const canvas = document.createElement("canvas");
        canvas.width = 264;
        canvas.height = 176;
        const look = { t: 0, col: chestColor(chest), rn: RANKS[chest.rk || 0][1] };
        SWB.chests.drawChestArt(canvas.getContext("2d"), chest.t, 132, 94, 190, look);
        return [name, canvas.toDataURL("image/png")];
      })))`),
  ),
);
for (const [name, url] of Object.entries(images)) {
  fs.writeFileSync(path.join(folder, `coffre-${name}.png`), Buffer.from(url.split(",")[1], "base64"));
}
console.log(Object.keys(images).join(" "), errors.slice(0, 2));
await browser.close();
