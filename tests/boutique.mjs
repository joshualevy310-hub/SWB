/* Boutique, bons, fidélité, échange, ensembles, Pass+ : de vrais appuis, puis on relit la sauvegarde. */
import { openGame } from "./commun.mjs";

const { browser, page, errors } = await openGame();
let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "OK " : "NON"} ${name}${detail === "" ? "" : " · " + detail}`);
};
const run = (code) => page.evaluate((code) => window.__T.ev(code), code);
const wait = (ms) => page.waitForTimeout(ms);
const reset = (extra) =>
  page.evaluate((extra) => {
    const { SWB, ev } = window.__T;
    document.getElementById("paySheet")?.remove();
    Object.assign(ev("save"), { coins: 20000, diamonds: 0, fid: 0, bons: {}, ledger: [], owned: {}, keys: 0 }, extra);
    ev("tryOn = armedPurchase = previewEmote = null");
    SWB.engine.persist();
  }, extra);
const open = (tab, aisle = null) =>
  page.evaluate(
    ([tab, aisle]) => {
      const { SWB, ev } = window.__T;
      if (tab === "store") SWB.progress.openAisle(aisle);
      else ev(`shopTab = ${JSON.stringify(tab)}`);
      SWB.ui.show("shop");
      SWB.progress.renderShop();
    },
    [tab, aisle],
  );
const click = (selector) => page.locator(selector).first().click();
const state = () =>
  run("({ coins: save.coins, diamonds: save.diamonds, fid: save.fid, bons: save.bons, owned: { ...save.owned } })");

/* un article n'a qu'un endroit */
const places = await run(`({
  both: ITEMS.filter((item) => isShopItem(item) && isChestItem(item)).length,
  shop: ITEMS.filter(isShopItem).length,
  chest: ITEMS.filter(isChestItem).length,
  aisles: ITEMS.filter((item) => isShopItem(item) && !STORE_AISLES.some((aisle) => aisle.cats.includes(item.cat))).map((i) => i.id),
  sets: storeSets().filter((set) => !set.items.every((id) => isShopItem(ITEM_BY_ID[id]))).map((set) => set.id),
})`);
check("boutique et coffres séparés", !places.both && places.shop > 150 && places.chest > 90, JSON.stringify(places));
check("chaque article a son rayon", !places.aisles.length && !places.sets.length);
const drawn = await run(`(() => {
  const bad = new Set();
  save.owned = {};
  for (const type of [...CHEST_ORDER, "sang"]) for (let i = 0; i < 150; i++)
    for (const item of SWB.chests.rollChest({ t: type, rk: 6, off: true, lv: 15 }).items) if (isShopItem(item)) bad.add(item.id);
  return [...bad];
})()`);
check("aucun coffre ne donne un article de boutique", !drawn.length, drawn.join());

/* trois onglets */
await open("store");
const tabs = await page.locator("#shopNav button:visible").allInnerTexts();
check("trois onglets", tabs.join() === "Cosmétiques,Gemmes,Pièces", tabs.join());

/* vedette, fidélité */
await reset({ fid: 900 });
await open("store");
const deal = await run(
  "({ ...SWB.ui.dailyShop(), price: SWB.ui.priceOf(ITEM_BY_ID[SWB.ui.dailyShop().star]), full: ITEM_BY_ID[SWB.ui.dailyShop().star].price })",
);
check("vedette à −35 %", Math.abs(deal.price / deal.full - 0.65) < 0.03, `${deal.full} → ${deal.price}`);
check("quatre promos différentes", new Set([deal.star, ...deal.promos]).size === 5);
await click(".starCard .priceButton");
await click('#paySheet [data-way="coins"]');
await wait(200);
let now = await state();
const spent = 900 + deal.price;
check("vedette achetée d'un geste", now.owned[deal.star] && now.coins === 20000 - deal.price);
check(
  "fidélité",
  now.fid === spent % 1000 && now.diamonds === Math.floor(spent / 1000) * 5,
  `${now.fid} · ${now.diamonds} gemmes`,
);

/* un appui sur la carte essaie, le bouton achète */
await reset({});
await open("store", "outfit");
await click("#items .storeCard .nm");
check("la carte fait essayer", await run("!!tryOn && !document.getElementById('paySheet')"));

/* filtre « À ma portée » */
await reset({ coins: 300 });
await open("store", "outfit");
await click("[data-reach]");
const reach = await run(
  "[...document.querySelectorAll('#items .storeCard')].map((card) => SWB.ui.priceOf(ITEM_BY_ID[card.dataset.id]))",
);
check(
  "à ma portée",
  reach.length > 0 && reach.every((price) => price <= 300),
  `${reach.length} articles, max ${Math.max(...reach)}`,
);
await click(".aisleBack");
check("retour à la vitrine", await page.locator(".starCard").isVisible());

/* bon */
await reset({ coins: 0, bons: { 3: 1 } });
await open("store", "outfit");
const epic = await run("ITEMS.find((item) => isShopItem(item) && item.cat === 'outfit' && rarityOf(item)[2] === 3).id");
await click(`#items [data-id="${epic}"] .priceButton`);
await click('#paySheet [data-way="bon"]');
await wait(200);
now = await state();
check("bon épique", now.owned[epic] && now.bons[3] === 0 && now.coins === 0);
const legendary = await run(
  "(save.bons = { 3: 1 }, SWB.eco.bonFor(ITEMS.find((item) => isShopItem(item) && rarityOf(item)[2] === 4)) || 0)",
);
check("un bon épique ne paie pas un légendaire", !legendary);

/* ensemble */
await reset({});
await open("store", "sets");
const set = await run(
  "(() => { const set = storeSets()[0]; return { id: set.id, items: set.items, price: SWB.chests.setPrice(set), full: set.items.reduce((sum, id) => sum + ITEM_BY_ID[id].price, 0) }; })()",
);
await page.locator("#items .skillCard").first().locator("button").last().click();
await wait(150);
if (
  !(await page
    .locator("#paySheet")
    .isVisible()
    .catch(() => false))
)
  await page.locator("#items .skillCard").first().locator("button").last().click();
await click('#paySheet [data-way="coins"]');
await wait(300);
now = await state();
check(
  "ensemble à −25 %",
  set.items.every((id) => now.owned[id]) &&
    now.coins === 20000 - set.price &&
    Math.abs(set.price / set.full - 0.75) < 0.03,
  `${set.full} → ${set.price}`,
);

/* échange de gemmes */
for (const [index, gems, coins] of await run("ECO.exchange.map((pack, index) => [index, ...pack])")) {
  await reset({ coins: 0, diamonds: gems });
  await open("coins");
  await click(`[data-exchange="${index}"]`);
  await click('#paySheet [data-way="gems"]');
  await wait(100);
  now = await state();
  check(`${gems} gemmes → ${coins} pièces`, now.coins === coins && now.diamonds === 0);
}
await reset({ diamonds: 20 });
await open("coins");
await click('[data-exchange="0"]');
check("échange refusé sans gemmes", await page.locator('#paySheet [data-way="gems"]').isDisabled());
await page.locator("#paySheet [value=x]").click();

/* Pass+ : gemmes seulement */
await reset({ coins: 999999, diamonds: 499 });
await run("SWB.progress.passState().xp = 1000");
await open("pass");
await click("[data-passbuy]");
const ways = await run(
  "[...document.querySelectorAll('#paySheet [data-way]')].map((way) => way.dataset.way + (way.disabled ? ' non' : ''))",
);
check("Pass+ : pas de prix en pièces", ways.join() === "gems non", ways.join());
await click("[data-go-gems]");
check("vers les gemmes", (await run("shopTab")) === "gems");
await reset({ coins: 0, diamonds: 500 });
await open("pass");
check("récompenses dorées en attente", /10/.test(await page.locator(".passWaiting").innerText()));
await click("[data-passbuy]");
await click('#paySheet [data-way="gems"]');
await wait(300);
check("Pass+ acheté 500 gemmes", (await run("SWB.progress.passState().plus")) && (await state()).diamonds === 0);

/* tout récupérer, palier par palier */
await reset({});
await run("SWB.progress.passState().xp = 99999");
const expected = await run("['f', 'p'].map((line) => SWB.progress.passContent(line))");
await run("SWB.progress.passState().got = {}");
const claims = await run("activePass.tiers.length * 2");
for (let i = 0; i < claims; i++) {
  await open("pass");
  const left = await page.evaluate(() => {
    document.querySelectorAll("dialog").forEach((dialog) => dialog.remove());
    const button = document.querySelector("#items [data-claim]");
    button?.click();
    return !!button;
  });
  if (!left) break;
  await wait(20);
}
now = await state();
const want = (key) => expected[0][key] + expected[1][key];
check(
  "bons du pass",
  (now.bons[3] || 0) + (now.bons[4] || 0) === want("bons"),
  `${JSON.stringify(now.bons)} attendu ${want("bons")}`,
);
check("gemmes du pass", now.diamonds === want("gems"), `${now.diamonds} attendu ${want("gems")}`);
check("pièces du pass", now.coins - 20000 >= want("coins"), `${now.coins - 20000} attendu ${want("coins")}`);

check("aucune erreur", !errors.length, errors.join(" | "));
await browser.close();
console.log(failed ? `${failed} échec(s)` : "tout est bon");
process.exit(failed ? 1 : 0);
