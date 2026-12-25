/* Événements, bonus et contres du mode Urbain */

const URBAN_EVENTS = {
  clone: ["CLONAGE", "#b46bff", "Deux adversaires : chaque coup est suivi d’un deuxième"],
  rage: ["FOU DE RAGE", "#ff3b2e", "Un combo ultra long et ultra rapide"],
  joga: ["JOGA BONITO", "#ffd23f", "Feintes, feintes, feintes… puis le vrai coup"],
  dark: ["ASSOMBRISSEMENT", "#9aa4b4", "Fumée noire : tu ne vois plus que ses poings"],
};

const URBAN_BOOSTS = {
  ui: ["LE FLOW", "#e6efff", "Il lance une rafale… tu esquives tout"],
  life: ["DOUBLE VIE", "#ff5a7a", "Bouclier de 2 coups"],
  reset: ["RESET", "#7fe9ff", "Retour à ta vitesse d’il y a 20 esquives"],
  inv: ["INVERSION", "#ff9a4f", "12 s : à toi de frapper · glisse = crochets, direct, uppercut"],
};

const COUNTER_BY_DIRECTION = { left: "hookL", right: "hookR", down: "jab", back: "upper" };
