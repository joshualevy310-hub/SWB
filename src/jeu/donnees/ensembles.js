/* Ensembles d'articles */

const ITEM_SETS = [
  { id: "cyber", name: "Ensemble Cyberpunk", items: ["o-cyber", "m-cyber", "g-cyber"] },
  { id: "instinct", name: "Ensemble Instinct", items: ["o-gi", "gd-ui", "f-glacial"] },
  { id: "nuit", name: "Ensemble Ombre", items: ["o-ninja-rouge", "m-oni", "a-noire"] },
  { id: "legende", name: "Ensemble Légende", exo: true, items: ["o-hero", "cape-legende", "en-hero", "e-depart"] },
  { id: "reflexe", name: "Ensemble Réflexe", exo: true, items: ["o-reflex", "g-reflex", "a-reflex"] },
].filter((o) => o.items.every((item) => ITEM_BY_ID[item] && !isHiddenGhost(item)));
