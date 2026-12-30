/* La caméra du vestiaire : chaque onglet cadre la bonne partie du corps, et les boutons (corps entier, dos, pose) répondent. */
import { openGame, check, done } from "./commun.mjs";

const { page, errors } = await openGame({ scale: 2 });
await page.waitForTimeout(1200);

await page.evaluate(() => {
  const { SWB, ev } = window.__T;
  const save = ev("save");
  for (const item of ev("ITEMS")) if (!item.retired && !item.aside) save.owned[item.id] = true;
  save.unlocked48 = { shop: 1, fans: 1, pass: 1, trophies: 1 };
  save.emoFav = ["e-poing", "e-salut"].filter((id) => ev("EMOTES")[id]);
  SWB.ui.unlock = () => {};
  /* où tombe une partie du corps (en têtes depuis le visage) : 0 = haut de la scène, 1 = bas de la partie visible */
  window.__at = (part) => {
    const width = ev("previewW");
    const height = ev("previewH");
    const unit = Math.min(height * 0.152, width * 0.16);
    const camera = SWB.wardrobe.stepCamera(0, unit, SWB.engine.look());
    const y = camera.centerY + (height * 0.325 + part * unit - camera.focusY) * camera.zoom;
    return y / (camera.centerY * 2);
  };
  document.querySelector('#tabbar [data-tab="vest"]').click();
});

const tab = async (family, cat) => {
  await page.click(`.familyTabs [data-section="${family}"]`);
  if (cat) await page.evaluate((c) => document.querySelector(`.chipRow [data-wardrobe-card="${c}"]`).click(), cat);
  await page.waitForTimeout(750);
};
const seen = (part) => page.evaluate((p) => window.__at(p), part).then((y) => y > 0.02 && y < 1.001);
const ev = (code) => page.evaluate((c) => window.__T.ev(c), code);

/* ---- le cadrage, onglet par onglet ---- */
const HEAD = 0;
const HANDS = 0.2;
const WAIST = 1.9;
const FEET = 4.2;
for (const [family, cat, shown, hidden] of [
  ["tenue", null, [HEAD, WAIST, FEET], []],
  ["tenue", "top", [HEAD, WAIST], [FEET]],
  ["tenue", "shorts", [WAIST, FEET], [HEAD]],
  ["tenue", "shoes", [FEET], [HEAD, WAIST]],
  ["tenue", "extra", [HEAD, WAIST, FEET], []],
  ["tete", null, [HEAD], [WAIST, FEET]],
  ["tete", "face", [HEAD], [WAIST, FEET]],
  ["gants", null, [HANDS], [WAIST, FEET]],
  ["anim", "guard", [HEAD, HANDS, WAIST], [FEET]],
  ["anim", "aura", [HEAD, WAIST, FEET], []],
  ["presets", null, [HEAD, WAIST, FEET], []],
]) {
  await tab(family, cat);
  const visible = await Promise.all(shown.map(seen));
  const away = await Promise.all(hidden.map(seen));
  check(`${cat || family} : bien cadré`, visible.every(Boolean) && !away.some(Boolean));
}

/* ---- le côté et la pose de départ ---- */
await tab("tenue", "extra");
check("Dos : montré de dos", (await ev("previewCamera.side")) === 2);
await tab("gants");
check("Gants : de face, en garde", (await ev("previewCamera.side + SWB.wardrobe.previewPose()")) === "0guard");
await tab("tete", "face");
check("Visage : mains baissées", (await ev("SWB.wardrobe.previewPose()")) === "relax");

/* ---- toutes les gardes : les mains restent dans l'image ---- */
await tab("gants");
const lost = await page.evaluate(() => {
  const { SWB, ev } = window.__T;
  const frame = ev("CAMERA_FRAMES").hands;
  return ev("ITEMS")
    .filter((item) => item.cat === "guard" && !item.retired)
    .filter((item) => {
      const mid = ev("HANDS_HEIGHT")[item.id] ?? frame.mid;
      return [-1, 1].some((side) => {
        const hand = SWB.render.guardPose(item.id, side, 0, 0, { x: 0, y: 0.55 }, 0.62, 1, 0)?.gl;
        return hand && (Math.abs(hand.y - mid) > frame.span / 2 - 0.4 || Math.abs(hand.x) > frame.wide / 2);
      });
    })
    .map((item) => item.id);
});
check("gants : les mains sont dans l'image avec chaque garde", !lost.length, lost.join());

/* ---- les boutons ---- */
await page.click("#previewFrame");
await page.waitForTimeout(750);
check("loupe : revoit tout le corps", (await seen(HEAD)) && (await seen(FEET)));
await page.click("#preview", { position: { x: 60, y: 120 } });
await page.waitForTimeout(750);
check("toucher le mannequin : se rapproche", (await seen(HANDS)) && !(await seen(FEET)));
await page.click("#previewBack");
await page.waitForTimeout(400);
check("bouton de dos", (await ev("previewCamera.side")) === 2);
await page.click("#previewBack");
await page.waitForTimeout(400);
check("bouton de dos : revient de face", (await ev("previewCamera.side")) === 0);
await page.click('[data-pose="emote"]');
await page.waitForTimeout(750);
const first = await ev("previewRig.emo?.id");
check("pose emote : elle se joue, vue en entier", !!first && (await seen(FEET)), first);
await page.click('[data-pose="emote"]');
await page.waitForTimeout(200);
const second = await ev("previewRig.emo?.id");
check("toucher encore Emote : la suivante", !!second && second !== first, second);
await page.click('[data-pose="relax"]');
await page.waitForTimeout(750);
check("pose relâchée : les mains restent dans l'image", await seen(1.75));
await tab("tenue");
await tab("gants");
check("changer d'onglet remet la pose et le cadrage prévus", (await ev("SWB.wardrobe.previewPose()")) === "guard");

/* ---- glisser fait tourner ---- */
await page.mouse.move(100, 200);
await page.mouse.down();
await page.mouse.move(180, 200);
await page.mouse.up();
await page.waitForTimeout(400);
check("glisser sur le mannequin le tourne", (await ev("previewCamera.side")) === 3);

/* ---- la fluidité ---- */
const sizes = {};
for (const family of ["tenue", "gants"]) {
  await tab(family);
  sizes[family] = await page.evaluate(() => document.getElementById("preview").width);
}
check("de près, moins de points à peindre", sizes.gants < sizes.tenue, `${sizes.tenue} → ${sizes.gants}`);
const still = await page.evaluate(() => {
  const canvas = document.getElementById("preview");
  let writes = 0;
  const width = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "width");
  Object.defineProperty(canvas, "width", {
    get: () => width.get.call(canvas),
    set: (v) => (writes++, width.set.call(canvas, v)),
    configurable: true,
  });
  const cards = document.querySelectorAll("#wardrobeGrid .wardrobeCard");
  for (const card of [cards[1], cards[2], cards[1]]) card.click();
  return new Promise((resolve) => setTimeout(() => (delete canvas.width, resolve(writes)), 300));
});
check("changer d'article n'efface jamais l'image", still === 0, `${still} effacement(s)`);

/* ---- la boutique garde sa vitrine face et dos ---- */
await page.click('#tabbar [data-tab="shop"]');
await page.waitForTimeout(500);
check("boutique : pas de caméra", (await ev("previewCamera.key")) === null);
done(errors);
