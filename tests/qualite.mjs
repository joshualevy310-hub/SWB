/* Les quatre niveaux de qualité : netteté, auras, réglage gardé, et rien qui change tout seul, même quand le jeu rame. */
import { check, done, openGame } from "./commun.mjs";

const { page, browser, errors } = await openGame({ scale: 3 });
const ev = (code) => page.evaluate((c) => window.__T.ev(c), code);

/* ----- l'écran de réglages ----- */
await ev("(SWB.ui.show('settings'), SWB.ui.renderSettings(), 0)");
await page.click("summary:has-text('Image et confort')");
const names = await page.$$eval("#qualityPick button", (list) => list.map((button) => button.textContent));
check("quatre niveaux", names.join() === "Faible,Normale,Élevée,Ultra", names.join());
const width = async () => +(await ev("ringCanvas.width / viewW")).toFixed(1);
const sharp = [];
for (const id of ["low", "standard", "high", "ultra"]) {
  await page.click(`[data-quality=${id}]`);
  sharp.push(await width());
}
check("netteté de chaque niveau", sharp.join() === "1,1.5,2,3", sharp.join());
await page.click("[data-quality=low]");
await page.reload();
await page.waitForFunction(() => window.__T);
check("le choix reste après un rechargement", (await ev("quality")) === "low");
check("menus sans animations en Faible", await ev("document.documentElement.classList.contains('lite')"));

/* ----- en combat ----- */
const drawn = (id) =>
  ev(`(() => {
    SWB.engine.pickQuality("${id}");
    game.mode = "play";
    let auras = 0;
    const base = SWB.render.drawAuraFxBase;
    SWB.render.drawAuraFxBase = () => auras++;
    const pen = document.createElement("canvas").getContext("2d");
    const rig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, phys: newHairPhysics() };
    SWB.catalog.drawFighter(pen, rig, { x: 100, y: 60, u: 30, ground: 240 }, SWB.engine.lookFrom({ aura: "a-feu" }), 16, true);
    SWB.render.drawAuraFxBase = base;
    ctx.shadowBlur = 20;
    const glow = ctx.shadowBlur;
    ctx.shadowBlur = 0;
    game.mode = "menu";
    return [auras, glow, SWB.render.auraSetting()].join();
  })()`);
const low = (await drawn("low")).split(",");
const ultra = (await drawn("ultra")).split(",");
check("Faible : ni aura animée, ni lueur", low[0] === "0" && low[1] === "0", low.join());
check("Ultra : auras et lueurs", +ultra[0] > 0 && ultra[1] === "20", ultra.join());
check("le réglage des auras du joueur ne bouge pas", low[2] === ultra[2], low[2]);

/* ----- le jeu ne touche jamais au réglage du joueur, avec de fausses cadences ----- */
const pace = (id, seconds, ms) =>
  ev(`(() => {
    SWB.engine.pickQuality("${id}");
    const made = [];
    const resize = SWB.engine.resize;
    SWB.engine.resize = () => made.push("taille");
    game.mode = "play";
    for (let t = 0, k = 0; t < ${seconds * 1000}; k++) {
      const e = (${ms})(k);
      t += e;
      SWB.engine.perfTick(e);
    }
    game.mode = "menu";
    SWB.engine.resize = resize;
    return [maxDpr, quality, made.length].join();
  })()`);
check("fluide : rien ne change", (await pace("ultra", 5, "() => 16.7")) === "3,ultra,0");
check(
  "lent pendant 30 s : rien ne change non plus",
  (await pace("ultra", 30, "(k) => (k % 3 ? 33 : 50)")) === "3,ultra,0",
);
check("lent en Faible : rien ne change non plus", (await pace("low", 30, "() => 45")) === "1,low,0");
await page.evaluate(() => {
  localStorage.setItem("swb-quality", "ultra");
  localStorage.setItem("swb-nettete", "ultra:1");
});
await page.reload();
await page.waitForFunction(() => window.__T);
check("la netteté baissée par la 6.9.0 est oubliée", (await ev("maxDpr")) === 3);

await browser.close();
done(errors);
