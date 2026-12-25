/* Tenues assorties */

const CLOTHING_SETS = [
  { name: "Ensemble Aube", items: ["aube", "g-aube", "a-aube"] },
  { name: "Ensemble Minuit", items: ["minuit", "g-minuit", "a-minuit"] },
  { name: "Ensemble Flamme bleue", items: ["bleuflamme", "g-bleuflamme", "a-bleuflamme"] },
].filter((o) => o.items.every((item) => ITEM_BY_ID[item] && !isHiddenGhost(item)));
