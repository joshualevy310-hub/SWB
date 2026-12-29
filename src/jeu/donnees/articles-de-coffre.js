/* Qui vend quoi. Communs : coffres seulement. Rare et plus : boutique du jour. Exotiques et récompenses : ils se gagnent. */

/* Ces articles rares et plus tombent aussi d'un coffre, de temps en temps. Chaque coffre de mode garde ses quatre raretés. */
const CHEST_FINDS = [
  "a-etoiles a-nebuleuse a-orage e-dodo toxique cape-damier meche plaquees m-loup",
  "g-chrome g-acier h-cuisine h-pompons h-crabe s-zebre j-marine j-cargo",
  "o-foot o-travail o-pyjama o-docteur e-tomate o-dragon en-salto",
  "waves h-s2-neige m-doc-polaire f-s4-tetine sh-s4-bottes g-sucre-orge",
  "m-h-clown e-boule-neige g-h-griffes f-s4-gregorious a-s3-printemps chap-sorciere",
  "m-h-demon e-h-bonbons o-casse-noisette g-s4-gregorious a-h-fantomatique en-cadeau",
]
  .join(" ")
  .split(" ");

const SHOP_SOURCES = ["day", "week", "set"];
for (const item of ITEMS) {
  if (SHOP_SOURCES.includes(item.src) && (rarityOf(item)[2] === 1 || CHEST_FINDS.includes(item.id))) {
    item.src = "chest";
  }
}

const onSaleOrInChest = (item) =>
  item?.price > 0 && isOut(item) && !item.ghost && !item.excl && !item.prem && !item.exo;

/* peut passer en boutique un jour ou l'autre : rare, épique ou légendaire */
const isShopItem = (item) =>
  onSaleOrInChest(item) &&
  [...SHOP_SOURCES, "chest"].includes(item.src) &&
  rarityOf(item)[2] >= 2 &&
  rarityOf(item)[2] <= 4;

/* les trois raretés qui ne passent en boutique qu'en vedette, et rarement */
const SHOP_SPECIALS = [
  { id: "ecl", match: (item) => item.ecl },
  { id: "obs", match: (item) => item.obs },
  { id: "hemo", match: (item) => item.hemo && !item.noDrop && !isHammerPiece(item) },
];
const isSpecialItem = (item) => onSaleOrInChest(item) && SHOP_SPECIALS.some((special) => special.match(item));

/* ce qu'un coffre peut donner (hors obsidienne et hémorragique) */
const isChestItem = (item) => item?.src === "chest" && onSaleOrInChest(item) && !item.obs && !item.ecl;

/* la boutique du jour : une vedette, un ensemble, puis ces rangées */
const SHOP_ROWS = [
  { id: "outfit", name: "Tenues", count: 3, cats: ["outfit"] },
  { id: "gloves", name: "Gants", count: 3, cats: ["gloves"] },
  { id: "emote", name: "Emotes", count: 2, cats: ["emote"] },
  {
    id: "more",
    name: "Les surprises",
    count: 2,
    cats: "mask head hair hcolor face skin body aura aemit extra shorts shoes entree guard".split(" "),
  },
];
