/* Un article n'a qu'un seul endroit : la boutique (on choisit) ou les coffres (on tire au sort) */

/* Ces articles quittent la boutique pour les coffres. Chaque rayon de coffre de mode garde ses quatre raretés.
   Tous les épiques et légendaires de la boutique restent en boutique : ils ne tombent jamais d'un coffre. */
const CHEST_ITEMS = [
  "a-vert a-violet a-toxique em-v e-facile menthe lavande cuivre platine",
  "cape-dechiree cape-noire f-langue f-surpris f-zen undercut mulet couettes carre",
  "bonnet bob casque m-crabe m-hockey m-fantome m-panda",
  "o-maillot9 o-maillot11 o-basket3 o-basket o-survet-bord o-survet-ciel o-debardeur o-tee",
  "g-wrist-bleu g-wrist-rouge g-wrist-noir g-wrist-or h-quotidien h-mitaines h-nus h-bandages",
  "s-camo s-cyan s-violet j-gris j-blanc c-violet c-vert",
  "a-etoiles a-nebuleuse a-orage e-dodo toxique cape-damier meche plaquees m-loup",
  "g-chrome g-acier h-cuisine h-pompons h-crabe s-zebre j-marine j-cargo",
  "o-foot o-travail o-pyjama o-docteur",
]
  .join(" ")
  .split(" ");

for (const id of CHEST_ITEMS) {
  const item = ITEM_BY_ID[id];
  if (item && ["day", "week"].includes(item.src)) {
    item.src = "chest";
  }
}

/* en vente en boutique, tout le temps */
const isShopItem = (item) =>
  ["day", "week", "set"].includes(item?.src) &&
  item.price > 0 &&
  !item.retired &&
  !item.ghost &&
  !item.excl &&
  !item.prem &&
  !item.exo &&
  !item.obs &&
  !item.pass;

/* ce qu'un coffre peut donner (hors obsidienne et hémorragique) */
const isChestItem = (item) => item?.src === "chest" && !item.ghost && !item.obs && !item.retired;

/* rayons de la boutique */
const STORE_AISLES = [
  { id: "sets", name: "Ensembles", cats: [], icon: "looks" },
  { id: "outfit", name: "Tenues", cats: ["outfit"], icon: "tenue" },
  { id: "gloves", name: "Gants et shorts", cats: ["gloves", "shorts", "shoes"], icon: "gants" },
  { id: "head", name: "Tête et corps", cats: ["mask", "head", "hair", "face", "hcolor", "skin", "body"], icon: "tete" },
  { id: "fx", name: "Auras et capes", cats: ["aura", "extra", "aemit"], icon: "anim" },
  { id: "anim", name: "Danses et gardes", cats: ["emote", "entree", "guard"], icon: "anim" },
];
