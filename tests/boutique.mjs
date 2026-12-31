/* Boutique du jour, éclipse, bons, fidélité, clés, échange, pass bêta : de vrais appuis, puis on relit la sauvegarde. */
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
const open = (tab) =>
  page.evaluate((tab) => {
    const { SWB, ev } = window.__T;
    ev(`shopTab = ${JSON.stringify(tab)}`);
    SWB.ui.show("shop");
    SWB.progress.renderShop();
  }, tab);
const click = (selector) => page.locator(selector).first().click();
const state = () =>
  run("({ coins: save.coins, diamonds: save.diamonds, fid: save.fid, bons: save.bons, owned: { ...save.owned } })");

/* chaque article au bon endroit */
const places = await run(`(() => {
  const ids = (list) => list.map((item) => item.id);
  const alive = ITEMS.filter((item) => !item.retired && !item.ghost && item.price > 0);
  const shop = alive.filter((item) => isShopItem(item) || isSpecialItem(item));
  return {
    shop: shop.length,
    chest: alive.filter(isChestItem).length,
    commons: ids(shop.filter((item) => rarityOf(item)[2] < 2)),
    earned: ids(shop.filter((item) => item.exo || item.excl || item.prem || item.troph)),
    eclipse: ids(alive.filter((item) => item.ecl && (isChestItem(item) || item.price !== 8000))),
    lost: ids(alive.filter((item) => rarityOf(item)[2] === 1 && ["day", "week", "set"].includes(item.src))),
    seasons: ids(alive.filter((item) => item.pass)),
    pass: ids(alive.filter((item) => item.src === "pass")),
    leak: ids(ITEMS.filter((item) => (item.src === "pass" || item.aside) && (isShopItem(item) || isSpecialItem(item) || isChestItem(item)))),
  };
})()`);
check(
  "assez d'articles",
  places.shop > 110 && places.chest > 80,
  `${places.shop} en boutique, ${places.chest} en coffre`,
);
check("aucun commun en boutique", !places.commons.length && !places.lost.length, places.commons + places.lost);
check("aucune récompense en boutique", !places.earned.length, places.earned.join());
check("éclipse : 8 000 pièces, hors coffres", !places.eclipse.length, places.eclipse.join());
check("plus aucun article de saison", !places.seasons.length, places.seasons.join());
check("9 exclusivités du pass", places.pass.length === 9, places.pass.join());
check("ni pass ni réserve en boutique ou en coffre", !places.leak.length, places.leak.join());

/* le vestiaire, avec « ceux à débloquer » : rien de la réserve, sauf ce que le joueur a déjà */
const locked = await run(`(() => {
  const keep = save.owned;
  save.owned = { "o-dino": true };
  shopTab = "vest";
  SWB.ui.show("shop");
  Object.assign(wardrobeFilter, { text: "", cats: [], levels: [], worn: false });
  showEverything = true;
  const seen = [];
  /* un rayon à la fois : une famille entière n'en montre que le début */
  for (const cat of WARDROBE_FAMILIES.flatMap((family) => family.cats)) {
    wardrobeFilter.cats = [cat];
    SWB.progress.renderShop();
    seen.push(...[...document.querySelectorAll("#items [data-id]")].map((card) => card.dataset.id));
  }
  const out = { shown: new Set(seen).size, aside: [...new Set(seen)].filter((id) => ITEM_BY_ID[id]?.aside) };
  showEverything = false;
  save.owned = keep;
  return out;
})()`);
check(
  "réserve cachée au vestiaire",
  locked.shown > 200 && locked.aside.join() === "o-dino",
  `${locked.shown} · ${locked.aside}`,
);

/* 30 comptes pendant 100 jours, avec une collection qui grandit */
const days = await run(`(() => {
  const keep = { owned: save.owned, seed: save.shopSeed };
  const all = ITEMS.filter((item) => isShopItem(item));
  const out = { days: 0, bad: [], ecl: 0, obs: 0, hemo: 0, cut: 0, maxOwned: 0, same: 0 };
  const note = (text) => out.bad.length < 6 && out.bad.push(text);
  let first = null;
  for (let account = 0; account < 30; account++) {
    save.shopSeed = 1000003 * (account + 7);
    save.owned = Object.fromEntries(all.filter((_, i) => (i * 7919 + account * 31) % 100 < account * 2).map((item) => [item.id, true]));
    let last = null;
    const at = {};
    for (let i = 0; i < 100; i++) {
      const date = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
      const deal = SWB.ui.drawShop(date, last);
      const ids = [deal.star, ...deal.items, deal.set];
      const star = ITEM_BY_ID[deal.star];
      out.days++;
      if (ids.length !== 12 || new Set(ids).size !== 12 || ids.includes(null)) note(date + " : " + ids.length + " offres");
      for (const id of deal.items) if (!isShopItem(ITEM_BY_ID[id])) note(id + " ne se vend pas");
      const left = all.filter((item) => !save.owned[item.id] && !(i - (at[item.id] ?? -99) < ECO.shop.rest));
      if (save.owned[deal.star] && left.length) note("vedette déjà possédée " + deal.star);
      if (deal.cut && isSpecialItem(star)) note("promo interdite sur " + deal.star);
      const set = ITEM_SETS.find((entry) => entry.id === deal.set);
      const owned = [deal.star, ...deal.items].filter((id) => save.owned[id]).length + set.items.every((id) => save.owned[id]);
      /* sous 60 % de collection, la règle des 6 et le repos des articles doivent toujours tenir */
      const young = all.filter((item) => save.owned[item.id]).length < all.length * 0.6;
      if (young) out.maxOwned = Math.max(out.maxOwned, owned);
      for (const id of ids) {
        if (young && i - (at[id] ?? -99) < ECO.shop.rest) note(id + " revient après " + (i - at[id]) + " jours");
        at[id] = i;
      }
      for (const key of ["ecl", "obs", "hemo"]) out[key] += +!!star[key];
      out.cut += +!!deal.cut;
      if (i % 2) save.owned[deal.items[i % 10]] = true;
      if (i % 2 && !isSpecialItem(star)) save.owned[deal.star] = true;
      last = deal;
      if (!i) {
        const text = ids.join();
        if (first === text) out.same++;
        first = first || text;
      }
    }
  }
  save.owned = keep.owned;
  save.shopSeed = keep.seed;
  for (const key of ["ecl", "obs", "hemo", "cut"]) out[key] = +((100 * out[key]) / out.days).toFixed(1);
  return out;
})()`);
check("3 000 jours sans règle cassée", !days.bad.length, days.bad.join(" | "));
check("jamais plus de 6 offres déjà possédées", days.maxOwned <= 6, `${days.maxOwned}`);
check("deux comptes, deux boutiques", !days.same);
console.log(
  `    vedettes : éclipse ${days.ecl} %, obsidienne ${days.obs} %, hémorragique ${days.hemo} %, promo ${days.cut} %`,
);

/* trois onglets */
await open("store");
const tabs = await page.locator("#shopNav button:visible").allInnerTexts();
check("trois onglets", tabs.join() === "Cosmétiques,Gemmes,Pièces", tabs.join());

/* vedette, fidélité */
const stage = (star, cut) =>
  run(`(() => { const deal = SWB.ui.dailyShop(); deal.star = "${star}"; deal.cut = ${cut}; return 0; })()`);
await reset({ fid: 900 });
await stage("o-dragon", 0.3);
await open("store");
const deal = await run('({ full: ITEM_BY_ID["o-dragon"].price, price: SWB.ui.priceOf(ITEM_BY_ID["o-dragon"]) })');
check("vedette à −30 %", Math.abs(deal.price / deal.full - 0.7) < 0.03, `${deal.full} → ${deal.price}`);
await click(".starCard .starText");
check("la carte fait essayer", await run("!!tryOn && !document.getElementById('paySheet')"));
await click(".starCard .priceButton");
await click('#paySheet [data-way="coins"]');
await wait(200);
let now = await state();
const spent = 900 + deal.price;
check("vedette achetée d'un geste", now.owned["o-dragon"] && now.coins === 20000 - deal.price);
check(
  "fidélité",
  now.fid === spent % 1000 && now.diamonds === Math.floor(spent / 1000) * 5,
  `${now.fid} · ${now.diamonds} gemmes`,
);

/* éclipse : 800 gemmes, puis la révélation */
await reset({ coins: 0, diamonds: 800, bons: { 4: 1 } });
await stage("o-ecl", 0);
await open("store");
await click(".starCard .priceButton");
check("pas de bon pour une éclipse", !(await page.locator('#paySheet [data-way="bon"]').count()));
await click('#paySheet [data-way="gems"]');
await wait(400);
now = await state();
check("éclipse achetée 800 gemmes", now.owned["o-ecl"] && now.diamonds === 0);
check("révélation jouée", await page.locator("#oba").isVisible());
await run("SWB.render.obsidianRevealEnd()");

/* bon épique */
await reset({ coins: 0, bons: { 3: 1 } });
await stage("o-dragon", 0);
const epic = await run(
  "(() => { const deal = SWB.ui.dailyShop(); const item = ITEMS.find((i) => isShopItem(i) && i.cat === 'outfit' && rarityOf(i)[2] === 3 && i.id !== deal.star); deal.items[0] = item.id; return item.id; })()",
);
await open("store");
await click(`#items [data-id="${epic}"] .priceButton`);
await click('#paySheet [data-way="bon"]');
await wait(200);
now = await state();
check("bon épique", now.owned[epic] && now.bons[3] === 0 && now.coins === 0);
const legendary = await run("(save.bons = { 3: 1 }, SWB.eco.bonFor(ITEM_BY_ID['o-dragon']) || 0)");
check("un bon épique ne paie pas un légendaire", !legendary);

/* ensemble du jour */
await reset({});
await open("store");
const set = await run(
  "(() => { const set = ITEM_SETS.find((entry) => entry.id === SWB.ui.dailyShop().set); return { items: set.items, price: SWB.chests.setPrice(set), full: set.items.reduce((sum, id) => sum + ITEM_BY_ID[id].price, 0) }; })()",
);
check("un seul ensemble", (await page.locator("#items .setCard").count()) === 1);
await click("#items .setCard .priceButton");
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

/* attend que l'achat soit passé, même si la machine est chargée */
const settled = async (code) => {
  for (let i = 0; i < 40 && !(await run(code)); i++) await wait(50);
};

/* clés */
for (const [index, count, price] of await run("ECO.key.packs.map((pack, index) => [index, ...pack])")) {
  await reset({ keys: 0 });
  await open("store");
  await click(`[data-key-pack="${index}"]`);
  await click('#paySheet [data-way="coins"]');
  await settled("save.keys > 0");
  now = await run("({ keys: save.keys, coins: save.coins })");
  check(`${count} clé(s) à ${price} pièces`, now.keys === count && now.coins === 20000 - price);
}

/* un article absent du jour ne s'achète pas */
await reset({});
const away = await run("ITEMS.find((item) => isShopItem(item) && !SWB.ui.inShopToday(item.id)).id");
await open("store");
check("article absent de la boutique", !(await page.locator(`#items [data-id="${away}"]`).count()), away);

/* échange de gemmes */
for (const [index, gems, coins] of await run("ECO.exchange.map((pack, index) => [index, ...pack])")) {
  await reset({ coins: 0, diamonds: gems });
  await open("coins");
  await click(`[data-exchange="${index}"]`);
  await click('#paySheet [data-way="gems"]');
  await settled("save.coins > 0");
  now = await state();
  check(`${gems} gemmes → ${coins} pièces`, now.coins === coins && now.diamonds === 0);
}
await reset({ diamonds: 20 });
await open("coins");
await click('[data-exchange="0"]');
check("échange refusé sans gemmes", await page.locator('#paySheet [data-way="gems"]').isDisabled());
await page.locator("#paySheet [value=x]").click();

/* pass bêta : une seule ligne gratuite, 20 paliers à récupérer */
await reset({ diamonds: 0, coins: 0, pass: null });
await run("SWB.progress.passState().xp = 200 * 3 + 50");
await open("pass");
check("3 paliers atteints", (await run("SWB.progress.passLevel()")) === 3);
check("20 paliers affichés", (await page.locator(".passRoad li").count()) === 20);
check("3 récompenses à prendre", (await page.locator(".passRoad [data-claim]").count()) === 3);
check("rien à acheter", !(await page.locator("[data-passbuy], [data-pbuylv]").count()));
check("aucune mention du Pass+", !/Pass\+/.test(await page.locator("#items").innerText()));
/* le palier 11 donne un niveau : 19 paliers d'XP suffisent */
await run("SWB.progress.passState().xp = 200 * 19");
await open("pass");
const epics = await run(
  "ITEMS.filter((item) => save.owned[item.id] && rarityOf(item)[2] === 3 && item.src !== 'pass').length",
);
for (let step = 0; step < 20; step++) {
  await click(`.passRoad [data-claim="${step}f"]`);
  await wait(120);
  if (await page.locator("#chx").isVisible()) await run("SWB.chests.showEnd()");
}
now = await run(`({
  got: Object.keys(SWB.progress.passState().got).length,
  items: ITEMS.filter((item) => item.src === "pass" && save.owned[item.id]).length,
  epics: ITEMS.filter((item) => save.owned[item.id] && rarityOf(item)[2] === 3 && item.src !== "pass").length,
  coins: save.coins, gems: save.diamonds, keys: save.keys, bons: save.bons, left: SWB.ui.passClaimable(),
})`);
check(
  "20 paliers récupérés",
  now.got === 20 && now.items === 9 && now.epics === epics + 1 && now.keys === 6 && now.gems === 15 && !now.left,
  JSON.stringify(now),
);
/* lu dans le journal : un autre gain (la connexion du jour, par exemple) peut tomber pendant le test */
const paid = await run(`save.ledger43.filter((line) => line.unit === "coins" && line.delta > 0)
  .reduce((sum, { label, delta }) => ({ ...sum, [label]: (sum[label] || 0) + delta }), {})`);
check(
  "450 pièces, plus celles du coffre",
  paid["Pass bêta"] === 450 && paid.Coffre >= 50 && paid.Coffre <= 90,
  JSON.stringify(paid),
);
check("un bon rare, un bon épique", now.bons[2] === 1 && now.bons[3] === 1);
const rareBon = await run(`(() => {
  const pick = (tier) => ITEMS.find((item) => isShopItem(item) && rarityOf(item)[2] === tier);
  save.bons = { 2: 1 };
  return [SWB.eco.bonFor(pick(2)) || 0, SWB.eco.bonFor(pick(3)) || 0];
})()`);
check("un bon rare ne paie qu'un rare", rareBon.join() === "2,0", rareBon.join());

/* clés sur la fiche d'un coffre : −45 min, puis achat de celles qui manquent */
const chest = (minutes) =>
  run(`(() => {
    save.chSlots = [{ t: "legendaire", rk: 2, off: true, fast49: true, st: "open", at: Date.now(), end: Date.now() + ${minutes} * 60000 }, null, null, null];
    SWB.ui.show("menu");
    SWB.chests.chestDetail(0);
    return 0;
  })()`);
const minutesLeft = () => run("Math.round((save.chSlots[0].end - Date.now()) / 60000)");
await reset({ keys: 1 });
await chest(300);
await click("[data-chh]");
await wait(150);
check(
  "une clé = 45 min",
  (await minutesLeft()) === 255 && (await run("save.keys")) === 0,
  `${await minutesLeft()} min`,
);
await reset({ keys: 2 });
await chest(300);
check("7 clés pour 5 h", /7 clés/.test(await page.locator("[data-chk]").innerText()));
await click("[data-chk]");
await click('#paySheet [data-way="coins"]');
await wait(400);
now = await run(
  "({ keys: save.keys, coins: save.coins, ready: !save.chSlots[0] || save.chSlots[0].end <= Date.now() })",
);
check(
  "clés manquantes achetées, coffre ouvert",
  now.ready && now.keys === 0 && now.coins >= 19300 && now.coins <= 19300 + 300,
  JSON.stringify(now),
);

check("aucune erreur", !errors.length, errors.join(" | "));
await browser.close();
console.log(failed ? `${failed} échec(s)` : "tout est bon");
process.exit(failed ? 1 : 0);
