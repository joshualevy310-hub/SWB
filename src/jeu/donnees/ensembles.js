/* Ensembles d'articles : uniquement des articles vendus en boutique (sauf les exotiques, qui se gagnent) */

const ITEM_SETS = [
  { id: "carton", name: "Ensemble Carton", items: ["o-carton", "m-carton", "g-carton"] },
  { id: "chat", name: "Ensemble Chat", items: ["o-chat", "m-chat", "g-patte-chat"] },
  { id: "chien", name: "Ensemble Chien", items: ["o-chien", "m-chien", "g-patte-chien"] },
  { id: "dino", name: "Ensemble Dino", items: ["o-dino", "m-dino", "g-vert"] },
  { id: "pirate", name: "Ensemble Pirate", items: ["o-pirate", "m-pirate", "g-dore"] },
  { id: "dojo", name: "Ensemble Dojo", items: ["o-combat", "bandeau", "gd-muay"] },
  { id: "quartier", name: "Ensemble Quartier", items: ["o-doudoune-noire", "casquette", "h-americain", "e-dab"] },
  { id: "gala", name: "Ensemble Gala", items: ["o-costume-blanc", "f-lunettes", "g-blanc"] },
  { id: "vacances", name: "Ensemble Vacances", items: ["o-hawai", "bonnet-rouge", "e-sieste"] },
  { id: "squelette", name: "Ensemble Cimetière", items: ["o-squelette", "g-squel", "citrouille"] },
  { id: "mariage", name: "Ensemble Mariage", items: ["o-mariee", "couronne-fleurs", "a-sakura"] },
  { id: "supporter", name: "Ensemble Tribune", items: ["o-pompom", "queue", "e-bravo"] },
  { id: "sport", name: "Ensemble Musculation", items: ["o-jogging", "b-athlete", "e-flex"] },
  { id: "royaume", name: "Ensemble Royaume", items: ["cape-royale", "diademe", "g-or", "s-or"] },
  { id: "givre", name: "Ensemble Givre", items: ["a-glace", "g-glace", "h-glace", "crete"] },
  { id: "tonnerre", name: "Ensemble Tonnerre", items: ["cape-eclair", "g-elec", "a-eclairs", "em-elec"] },
  { id: "espace", name: "Ensemble Espace", items: ["o-spatial", "a-cosmos", "g-galaxie"] },
  { id: "paradis", name: "Ensemble Paradis", items: ["ailes-ange", "halo", "a-lune", "s-blanc"] },
  { id: "enfer", name: "Ensemble Enfer", items: ["ailes-demon", "cornes", "a-feu", "s-flammes"] },
  { id: "nuit", name: "Ensemble Ombre", items: ["o-ninja-rouge", "m-oni", "a-noire"] },
  { id: "instinct", name: "Ensemble Instinct", items: ["o-gi", "gd-ui", "f-glacial"] },
  { id: "cyber", name: "Ensemble Cyberpunk", items: ["o-cyber", "m-cyber", "g-cyber"] },
  { id: "legende", name: "Ensemble Légende", exo: true, items: ["o-hero", "cape-legende", "en-hero", "e-depart"] },
  { id: "reflexe", name: "Ensemble Réflexe", exo: true, items: ["o-reflex", "g-reflex", "a-reflex"] },
].filter((o) => o.items.every((item) => ITEM_BY_ID[item] && !isHiddenGhost(item)));

/* en rayon : les ensembles qu'on peut vraiment acheter */
const storeSets = () => ITEM_SETS.filter((itemSet) => !itemSet.exo);
