/* Les ensembles complets, comme Mecca-2099 (`whole` dans OUTFITS) : ils habillent tout le corps et se portent seuls.
   En enfiler un range l'ancien look ; y ajouter une pièce, ou l'enlever, rend ce look. */

/* ce qu'on garde avec un ensemble complet : son corps, ses emotes, son entrée */
const WHOLE_KEEPS = ["outfit", "body", "size", "skin", "emote", "entree"];
const isWhole = (equip) => !!OUTFITS[equip?.outfit]?.whole;
const pieceKeys = () => Object.keys(DEFAULT_SAVE.equip).filter((key) => !WHOLE_KEEPS.includes(key));
let lastWorn = null;

/* l'ancien look, avec ce que le joueur a choisi depuis */
const lookBehind = function (equip) {
  const back = { ...DEFAULT_SAVE.equip, ...save.whole };
  for (const key in back) if (ITEM_BY_ID[back[key]] && !isOwned(back[key])) back[key] = DEFAULT_SAVE.equip[key];
  const plain = isWhole(equip) || equip.outfit === DEFAULT_SAVE.equip.outfit;
  for (const key in equip) {
    const chosen = pieceKeys().includes(key) ? equip[key] !== DEFAULT_SAVE.equip[key] : key !== "outfit" || !plain;
    if (chosen) back[key] = equip[key];
  }
  return back;
};

/* à chaque sauvegarde : le look tient-il encore debout ? */
SWB.wardrobe.settleWhole = function () {
  const { equip } = save;
  if (isWhole(equip)) {
    const added = pieceKeys().filter((key) => equip[key] !== DEFAULT_SAVE.equip[key]);
    if (!save.whole) {
      save.whole = { ...(lastWorn && !isWhole(lastWorn) ? lastWorn : DEFAULT_SAVE.equip) };
      for (const key of added) equip[key] = DEFAULT_SAVE.equip[key];
    } else if (added.length) {
      const { name } = ITEM_BY_ID[equip.outfit];
      save.equip = lookBehind(equip);
      save.whole = null;
      SWB.ui.toast(name, "Il se porte seul : ton look d’avant est revenu", "Vestiaire");
    }
  } else if (save.whole) {
    save.equip = lookBehind(equip);
    save.whole = null;
  }
  lastWorn = { ...save.equip };
};

/* le look porté, avec ces pièces en plus : un ensemble complet laisse la place à l'ancien look */
SWB.wardrobe.wornWith = function (extra) {
  const pieces = extra && !isWhole(extra) && Object.keys(extra).some((key) => pieceKeys().includes(key));
  const worn = pieces && save.whole && isWhole(save.equip) ? lookBehind(save.equip) : save.equip;
  return { ...worn, ...extra };
};
