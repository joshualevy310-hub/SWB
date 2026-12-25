/* Couleurs des gants, des cheveux et looks premium */

const DEFAULT_SKIN = "#efe6da";
const GLOVE_COLORS = [
  "#d6322a",
  "#ff8a3d",
  "#ffd23f",
  "#7dd36a",
  "#2fa36b",
  "#2de1ff",
  "#2e6be0",
  "#7b4ae0",
  "#ff6fd8",
  "#f1f3f6",
  "#8a919c",
  "#15171d",
];

const GLOVE_PATTERNS = [
  ["none", "Aucun"],
  ["eclair", "Éclair"],
  ["etoile", "Étoile"],
  ["flamme", "Flamme"],
  ["rayures", "Rayures"],
  ["damier", "Damier"],
  ["coeur", "Cœur"],
  ["crane", "Crâne"],
];

const HATS_COVERING_HAIR = new Set([
  "bonnet",
  "bonnet-rouge",
  "bob",
  "casquette",
  "citrouille",
  "bonnet-bebe",
  "bonnet-camo",
]);
const TALL_HAIRSTYLES = new Set([
  "crete",
  "pointes",
  "flamme",
  "afro",
  "chignon",
  "hightop",
  "twists",
  "meche",
  "undercut",
]);

const HAIR_COLORS = [
  "#15171d",
  "#2b1d14",
  "#4a2f1d",
  "#6b4423",
  "#a8743a",
  "#d9b26a",
  "#f1e3b8",
  "#e8e2d4",
  "#9aa4b4",
  "#c94a2a",
  "#ff5a1a",
  "#ff3d81",
  "#b46bff",
  "#2e6be0",
  "#2de1ff",
  "#2fa36b",
  "#7dff3a",
  "#ffd23f",
];

const NON_LOOK_KEYS = ["solar39", "hcx", "gc", "abHood", "gdv", "aemit", "emote"];

const PREMIUM_LOOKS = {
  ui: { bodyCol: "#dfe8f5", skinHead: "#eef3fa", hcolor: "#f4f9ff", hglow: true, gloves: "#c9e4ff", face: "f-flow" },
  foudre: {
    bodyCol: "#15171d",
    skinHead: "#2a2d36",
    hcolor: "#ff2d3d",
    hglow: true,
    gloves: "#8b0000",
    face: "f-tueur",
  },
  phenix: { hcolor: "#ffb02e", hglow: true, gloves: "#ff7a1a" },
};
