/* ÉCONOMIE : l'unique grille de prix, de gains et de gemmes */

/* ===== ÉCONOMIE SWB : une seule ligne de valeur =====
     Tout se compte en pièces. 1 gemme = ECO.gem pièces, dans toutes les dépenses.
     Une dépense rend toujours à peu près ce qu'elle coûte : boutique, coffres, paliers, réserve.
     Pour régler le rythme du jeu, ne changer que ce bloc. */
const ECO = {
  gem: 10, // 1 gemme = 10 pièces, partout
  dup: 0.5, // un doublon rend la moitié de son prix
  combat: { base: 200, win: 80 }, // pièces par heure de combat actif, + bonus de victoire
  login: 10,
  login7: 50,
  lesson: 10,
  tutorial: 100,
  video: 25,
  chest: 150, // coffre mystère de la boutique
  passCoins: 5000, // Pass+ (500 gemmes)
  chestCoins: {
    rang: [
      [5, 10],
      [6, 12],
      [8, 14],
      [10, 18],
      [13, 22],
      [17, 27],
      [21, 33],
      [26, 40],
      [32, 50],
    ],
    or: [40, 80],
    gros: [20, 35],
    perdu: [10, 20],
    luxe: [25, 40],
    intelligent: [15, 30],
    interdit: [40, 60],
    legendaire: [40, 60],
    obsidienne: [80, 120],
    mode: [
      [6, 14],
      [20, 34],
      [36, 60],
    ],
  },
  packs: [50, 100, 250, 500, 1000], // packs de gemmes, tous au même prix par gemme
};
