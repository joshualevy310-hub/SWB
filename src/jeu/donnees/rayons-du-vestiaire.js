/* Les familles du vestiaire et l'état des onglets */

const WARDROBE_FAMILIES = [
  { id: "tenue", name: "Tenue", cats: ["outfit", "top", "shorts", "shoes", "extra"] },
  { id: "tete", name: "Tête", cats: ["hair", "hcolor", "head", "mask", "face"] },
  { id: "gants", name: "Gants", cats: ["gloves"] },
  { id: "anim", name: "Animations", cats: ["emote", "entree", "guard", "aura", "aemit"] },
  { id: "corps", name: "Corps", cats: ["skin", "body", "size"] },
];

let wardrobeSection = "all38";
let shopTab = "vest";
let armedPurchase = null;
let previewEmote = null;
let showOwnedOnly = false;
let tryOn = null;
let showEverything = false;
