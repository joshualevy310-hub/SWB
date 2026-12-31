/* Passage d'un onglet à l'autre.
   La vraie page suivante est dessinée avant de bouger, puis elle glisse à côté de l'ancienne, qui reste figée.
   La boutique et le vestiaire partagent le même écran : l'ancien y laisse une copie de lui-même. */

const TAB_PAGES = { shop: "shop", vest: "shop", play: "menu", duel: "online", troph: "trophies" };
const TAB_ORDER = Object.keys(TAB_PAGES);
const TURN_MS = 240;
const TURN_EASE = "cubic-bezier(.2,.72,.26,1)";
let tabTurn = null;

SWB.ui.turning = () => !!tabTurn;

SWB.ui.currentTab = () => byId("tabbar").querySelector('[aria-current="page"]')?.dataset.tab;

SWB.ui.openPage = () => SCREENS.map(byId).find((element) => element && !element.hidden);

SWB.ui.openTab = function (tab) {
  if (TAB_PAGES[tab] === "shop") {
    previewEmote = tryOn = armedPurchase = previewSet = null;
    shopTab = tab === "vest" ? "vest" : "store";
  }
  SWB.ui.show(TAB_PAGES[tab]);
};

/* copie figée de la boutique ou du vestiaire : les cartes déjà dessinées y passent telles quelles */
SWB.ui.freezeShop = function () {
  const shop = byId("shop");
  const top = shop.scrollTop;
  const chipsLeft = shop.querySelector(".chipRow")?.scrollLeft;
  const canvas = byId("preview");
  const still = canvas.cloneNode(false);
  if (!canvas.hidden) {
    still.getContext("2d").drawImage(canvas, 0, 0);
  }
  canvas.replaceWith(still);
  const cards = document.createDocumentFragment();
  cards.append(...byId("items").childNodes);
  const twin = shop.cloneNode(true);
  twin.querySelector("#items").append(cards);
  if (shop.contains(still)) {
    still.replaceWith(canvas);
    twin.querySelector("#preview").replaceWith(still);
  } else {
    byId("previewScene").prepend(canvas);
  }
  twin.classList.add("twin");
  const chips = twin.querySelector(".chipRow");
  /* la copie se place après l'original : les recherches par nom trouvent toujours le vrai */
  twin.place = () => {
    shop.after(twin);
    twin.scrollTop = top;
    if (chips) chips.scrollLeft = chipsLeft;
  };
  return twin;
};

/* ouvre l'onglet demandé et prépare les deux pages côte à côte ; dir : 1 vers la droite, -1 vers la gauche */
SWB.ui.beginTurn = function (tab, dir) {
  SWB.ui.endTurn();
  const page = SWB.ui.openPage();
  if (!page) return null;
  const back = { id: page.id, top: page.scrollTop, shopTab, previewEmote, tryOn, previewSet };
  const twin = page.id === TAB_PAGES[tab] && page.id === "shop" ? SWB.ui.freezeShop() : null;
  const old = twin || page;
  const next = byId(TAB_PAGES[tab]);
  old.classList.add("leaving");
  next.classList.add("arrived");
  SWB.ui.openTab(tab);
  if (next === old || next.hidden) {
    old.classList.remove("leaving");
    return null;
  }
  twin?.place();
  if (next.id === "shop") SWB.wardrobe.fillFirstThumbs();
  tabTurn = { tab, dir, back, twin, old, next, width: byId("tabbar").parentElement.clientWidth, shift: 0, moves: [] };
  old.inert = true;
  old.style.willChange = next.style.willChange = "transform";
  SWB.ui.moveTurn(0);
  return tabTurn;
};

/* shift : déplacement du doigt, de 0 (rien n'a bougé) à -dir × largeur (la page suivante est en place) */
SWB.ui.moveTurn = function (shift) {
  const { old, next, width, dir } = tabTurn;
  tabTurn.shift = shift;
  old.style.transform = `translate3d(${shift}px,0,0)`;
  next.style.transform = `translate3d(${shift + dir * width}px,0,0)`;
};

/* termine le mouvement : ok, la nouvelle page reste ; sinon on revient à l'ancienne */
SWB.ui.settleTurn = function (ok) {
  const turn = tabTurn;
  if (!turn) return;
  const { old, next, width, dir, shift } = turn;
  const goal = ok ? -dir * width : 0;
  const options = {
    duration: Math.round(TURN_MS * (0.45 + (0.55 * Math.abs(goal - shift)) / width)),
    easing: TURN_EASE,
    fill: "forwards",
  };
  const slide = (element, from) =>
    element.animate(
      [{ transform: `translate3d(${from + shift}px,0,0)` }, { transform: `translate3d(${from + goal}px,0,0)` }],
      options,
    );
  turn.ok = ok;
  next.inert = !ok;
  turn.moves = [slide(old, 0), slide(next, dir * width)];
  turn.moves[0].finished.then(
    () => {
      if (tabTurn === turn) SWB.ui.endTurn();
    },
    () => {},
  );
};

/* tout de suite à l'arrivée : la page qui part disparaît, l'autre reprend sa place normale */
SWB.ui.endTurn = function () {
  const turn = tabTurn;
  if (!turn) return;
  tabTurn = null;
  const { old, next, twin, back, ok, moves } = turn;
  /* un combat a pu commencer entre-temps : on ne revient alors nulle part */
  if (ok === false && SWB.ui.openPage() === next && game.mode === "menu") {
    ({ shopTab, previewEmote, tryOn, previewSet } = back);
    /* les cartes prêtées à la copie reviennent à leur place */
    if (twin) byId("items").replaceChildren(...twin.querySelector("#items").childNodes);
    old.classList.add("arrived");
    SWB.ui.show(back.id);
    byId(back.id).scrollTop = back.top;
    if (twin) SWB.wardrobe.fillFirstThumbs();
  }
  for (const move of moves) move.cancel();
  for (const element of [old, next]) {
    element.style.transform = element.style.willChange = "";
  }
  old.inert = next.inert = false;
  old.classList.remove("leaving");
  twin?.remove();
  SWB.wardrobe.prepareThumbs();
};

/* un doigt sur la barre du bas : la page demandée arrive du bon côté */
SWB.ui.goTab = function (tab) {
  const from = SWB.ui.currentTab();
  if (tab === from || reducedMotion || detail().calm || !byId("menu").animate) {
    SWB.ui.endTurn();
    SWB.ui.openTab(tab);
    return;
  }
  const dir = TAB_ORDER.indexOf(tab) > TAB_ORDER.indexOf(from) ? 1 : -1;
  if (SWB.ui.beginTurn(tab, dir)) SWB.ui.settleTurn(true);
};
