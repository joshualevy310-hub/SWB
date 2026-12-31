/* Passage d'un onglet à l'autre : au doigt et à l'appui, la vraie page suivante est là, déjà remplie, à côté de l'ancienne.
   Et tout autour : la caméra de la boutique, les objectifs de l'accueil, les coffres qui n'habillent plus personne. */
import { openGame, PLAYER } from "./commun.mjs";

let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "OK " : "NON"} ${name}${detail === "" ? "" : " · " + detail}`);
};

/* les vignettes se préparent dès qu'un menu est calme (1,5 s environ, plus sur une machine chargée) */
const ready = (page) =>
  page.waitForFunction(
    () => {
      const { SWB } = window.__T;
      return SWB.wardrobe.firstItems().every((item) => SWB.wardrobe.keptThumb(item, false));
    },
    null,
    { timeout: 30000, polling: 200 },
  );

async function start(extra = {}) {
  const game = await openGame({ stored: { ...PLAYER, trophies: { "premier-ko": 1 }, ...extra } });
  await game.page.evaluate(() => {
    const { SWB, ev } = window.__T;
    const save = ev("save");
    save.unlocked48 = { shop: 1, fans: 1, pass: 1, trophies: 1 };
    save.trophies = { ...save.trophies, essai: 1 };
    ev("ITEMS").forEach((item, index) => {
      if (!item.retired && !item.aside && index % 2) save.owned[item.id] = true;
    });
    SWB.ui.unlock = () => {};
    SWB.ui.show("menu");
  });
  await ready(game.page);
  return game;
}

const state = (page) =>
  page.evaluate(() => {
    const { SWB, ev } = window.__T;
    const open = SWB.ui.openPage();
    return {
      id: open.id,
      tab: SWB.ui.currentTab(),
      top: open.scrollTop,
      left: open.getBoundingClientRect().left,
      extra: document.querySelectorAll(".twin, .leaving").length,
      trying: JSON.stringify(ev("tryOn")),
      grid: !!document.querySelector("#shop #wardrobeGrid") === (ev("shopTab") === "vest"),
      turning: SWB.ui.turning(),
    };
  });

/* le passage est fini quand le jeu le dit (0,24 s, plus sur une machine chargée) ; s'il ne finit jamais, le test échoue */
const settled = (page) =>
  page
    .waitForFunction(() => !window.__T.SWB.ui.turning() && !document.querySelector(".leaving, .twin"), null, {
      timeout: 4000,
    })
    .catch(() => {});

/* ce que l'on voit au milieu du geste : deux pages, bord à bord, et des cartes déjà dessinées */
const middle = (page) =>
  page.evaluate(() => {
    const boxes = [...document.querySelectorAll(".stage > section")]
      .filter((element) => getComputedStyle(element).display !== "none")
      .map((element) => element.getBoundingClientRect().left);
    const cards = [...document.querySelectorAll("#items canvas[data-thumb]")].filter(
      (canvas) =>
        !canvas.closest(".twin") &&
        !canvas.closest("[hidden]") &&
        canvas.getBoundingClientRect().top < innerHeight - 80,
    );
    return {
      count: boxes.length,
      gap: Math.round(Math.abs(boxes[0] - boxes[1])),
      width: innerWidth,
      blank: cards.filter((canvas) => canvas.width < 50).length,
      cards: cards.length,
      words: !!document.querySelector(".slideRow"),
    };
  });

async function testSwipe() {
  const { browser, page, errors } = await start();
  const client = await page.context().newCDPSession(page);
  const touch = (type, x, y) =>
    client.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const width = page.viewportSize().width;
  /* dir : 1 pour aller à droite ; keep : lâcher au milieu, ou revenir en arrière avant de lâcher */
  const swipe = async (dir, keep, y = 560) => {
    const from = dir > 0 ? width - 40 : 40;
    await touch("touchStart", from, y);
    for (let i = 1; i <= 8; i++) {
      await touch("touchMove", from - (dir * width * 0.55 * i) / 8, y);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(80);
    const seen = await middle(page);
    if (!keep) {
      await touch("touchMove", from - dir * 20, y);
      await page.waitForTimeout(300);
    }
    await touch("touchEnd");
    await settled(page);
    return { seen, end: await state(page) };
  };
  const twoPages = ({ seen }) => seen.count === 2 && seen.gap === seen.width && !seen.blank && !seen.words;
  const calm = ({ end }) => !end.extra && !end.turning && end.left === 0 && end.grid;

  let result = await swipe(-1, true, 300);
  check("combat → vestiaire", twoPages(result) && calm(result) && result.end.tab === "vest", JSON.stringify(result));
  await page.evaluate(() => (document.getElementById("shop").scrollTop = 260));
  await page.waitForTimeout(200);
  result = await swipe(-1, false);
  check(
    "vestiaire → boutique, puis il change d'avis : le vestiaire revient à la même hauteur",
    twoPages(result) && calm(result) && result.end.tab === "vest" && result.end.top === 260,
    JSON.stringify(result.end),
  );
  result = await swipe(-1, true);
  check("vestiaire → boutique", twoPages(result) && calm(result) && result.end.tab === "shop", JSON.stringify(result));
  await page.evaluate(() => {
    const { SWB, ev } = window.__T;
    SWB.ui.tryOn(ev("ITEMS").find((item) => item.cat === "gloves" && item.price && !item.retired));
    SWB.progress.renderShop();
  });
  const { trying } = await state(page);
  result = await swipe(1, false);
  check(
    "boutique → vestiaire abandonné : l'article essayé est toujours là",
    calm(result) && result.end.tab === "shop" && result.end.trying === trying,
    trying,
  );
  for (const [tab, y] of [
    ["vest", 560],
    ["play", 560],
    ["duel", 300],
    ["troph", 560],
  ]) {
    result = await swipe(1, true, y);
    const { count, gap, width, words } = result.seen;
    check(`au doigt jusqu'à ${tab}`, count === 2 && gap === width && !words && calm(result) && result.end.tab === tab);
  }
  check("au doigt : aucune erreur", !errors.length, errors.join(" | "));
  await browser.close();
}

async function testTap() {
  const { browser, page, errors } = await start();
  const tap = (tab) => page.evaluate((tab) => document.querySelector(`#tabbar [data-tab="${tab}"]`).click(), tab);
  for (const tab of ["shop", "vest", "shop", "play", "troph", "duel", "vest", "play"]) {
    await ready(page);
    await tap(tab);
    const seen = await middle(page);
    await settled(page);
    const end = await state(page);
    check(
      `appui sur ${tab}`,
      seen.count === 2 && !seen.blank && end.tab === tab && !end.extra && end.left === 0 && end.grid,
      `${seen.cards} cartes prêtes`,
    );
  }
  for (const tab of ["shop", "vest", "play", "shop", "vest"]) await tap(tab);
  await settled(page);
  const last = await state(page);
  await page.waitForFunction(() => !window.__T.ev("thumbQueue").size, null, { timeout: 5000 }).catch(() => {});
  const { blank, cards } = await middle(page);
  check(
    "cinq appuis d'un coup : le dernier gagne",
    last.tab === "vest" && !last.extra && last.grid && last.left === 0 && !blank && cards > 0,
    `${cards} cartes remplies`,
  );
  await page.evaluate(() => {
    window.__T.ev("reducedMotion = true");
    document.querySelector('#tabbar [data-tab="shop"]').click();
  });
  const still = await state(page);
  check("sans animations : la page change tout de suite", still.tab === "shop" && !still.extra && !still.turning);
  check("à l'appui : aucune erreur", !errors.length, errors.join(" | "));
  await browser.close();
}

async function testShopCamera() {
  const { browser, page, errors } = await start();
  await page.evaluate(() => document.querySelector('#tabbar [data-tab="shop"]').click());
  await page.waitForTimeout(500);
  const open = await page.evaluate(async () => {
    const pen = window.__T.ev("previewCtx");
    let depth = 0;
    const { save, restore } = pen;
    pen.save = (...args) => (depth++, save.apply(pen, args));
    pen.restore = (...args) => (depth--, restore.apply(pen, args));
    await new Promise((done) => setTimeout(done, 600));
    return depth;
  });
  check("caméra de la boutique : aucun réglage laissé ouvert", open === 0, open);
  /* une emote du jour, touchée dans son rayon */
  const id = await page.evaluate(() => {
    const { SWB, ev } = window.__T;
    const deal = SWB.ui.dailyShop();
    const isEmote = (id) => ev("ITEM_BY_ID")[id].cat === "emote";
    if (!deal.items.some(isEmote)) {
      deal.items[deal.items.length - 1] = ev("ITEMS").find(
        (item) => isEmote(item.id) && item.price && !item.retired,
      ).id;
      SWB.progress.renderShop();
    }
    return deal.items.find(isEmote);
  });
  await page.locator(`#items [data-id="${id}"] canvas`).first().tap();
  await page.waitForTimeout(700);
  const emote = await page.evaluate(() => {
    const box = document.getElementById("preview").getBoundingClientRect();
    return { playing: window.__T.ev("previewEmote"), top: Math.round(box.top), bottom: Math.round(box.bottom) };
  });
  check(
    "une emote touchée en boutique joue dans la caméra, visible à l'écran",
    emote.playing === id && emote.bottom > 200,
    JSON.stringify(emote),
  );
  check("caméra : aucune erreur", !errors.length, errors.join(" | "));
  await browser.close();
}

async function testHome() {
  const { browser, page, errors } = await start();
  const goals = await page.evaluate(() => {
    const seen = () => {
      const box = document.getElementById("homeGoals").getBoundingClientRect();
      return box.height > 0 && getComputedStyle(document.getElementById("homeGoals")).visibility !== "hidden";
    };
    const before = seen();
    document.getElementById("openGoals").click();
    const opened = seen();
    const count = document.getElementById("homeGoals").children.length;
    document.getElementById("goalsSheetClose").click();
    return { before, opened, count, after: seen() };
  });
  check(
    "accueil : les objectifs s'ouvrent à l'appui, et se referment",
    !goals.before && goals.opened && goals.count > 0 && !goals.after,
    JSON.stringify(goals),
  );
  const worn = await page.evaluate(() => {
    const { SWB, ev } = window.__T;
    const save = ev("save");
    save.owned = { "g-rouge": true };
    const before = JSON.stringify(save.equip);
    for (let i = 0; i < 60; i++) SWB.progress.oddsOpen(1);
    const mystery = { same: JSON.stringify(save.equip) === before, got: Object.keys(save.owned).length - 1 };
    for (const type of ["urbain", "ultime", "classique"])
      for (let i = 0; i < 20; i++) SWB.chests.rollChest(SWB.chests.modeChest(type, 3));
    return { ...mystery, all: JSON.stringify(save.equip) === before };
  });
  check("coffres : rien ne se porte tout seul", worn.same && worn.all && worn.got > 10, JSON.stringify(worn));
  check("accueil : aucune erreur", !errors.length, errors.join(" | "));
  await browser.close();
}

await Promise.all([testSwipe(), testTap(), testShopCamera(), testHome()]);
process.exit(failed ? 1 : 0);
