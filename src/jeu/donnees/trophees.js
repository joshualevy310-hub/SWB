/* Trophées et leurs conditions */

const TROPHIES = [
  { id: "premier", name: "Premier réflexe", desc: "Esquiver un premier coup", r: 5 },
  { id: "serie10", name: "Dans le rythme", desc: "10 esquives d'affilée", r: 10 },
  { id: "serie25", name: "Insaisissable", desc: "25 esquives d'affilée", r: 25 },
  { id: "serie50", name: "Fantôme", desc: "50 esquives d'affilée", r: 50 },
  { id: "parfait10", name: "Timing parfait", desc: "10 esquives parfaites en une partie", r: 20 },
  { id: "feintes5", name: "Pas dupe", desc: "Lire 5 feintes en une partie", r: 20 },
  { id: "piege", name: "Tombé dans le panneau", desc: "Mordre à une feinte", r: 5 },
  { id: "clean", name: "Sans une égratignure", desc: "Finir un round sans prendre de coup", r: 15 },
  { id: "round5", name: "Tenace", desc: "Atteindre le round 5 en Classique", r: 20, off: true },
  { id: "round10", name: "Vétéran du ring", desc: "Atteindre le round 10 en Classique", r: 60, off: true },
  { id: "u30", name: "Échauffé", desc: "Série de 30 en Ultime", r: 20 },
  { id: "umax", name: "Vitesse folle", desc: "Atteindre la vitesse maximale en Ultime", r: 50 },
  { id: "u75", name: "Supersonique", desc: "Série de 75 en Ultime", r: 80 },
  { id: "u120", name: "Légende", desc: "Série de 120 en Ultime", r: 150 },
  { id: "rue1", name: "Premier baston", desc: "Nettoyer une vague en Urbain", r: 10 },
  { id: "rue3", name: "On parle de toi", desc: "Nettoyer la vague 3 en Urbain", r: 30 },
  { id: "rue5", name: "Roi du quartier", desc: "Nettoyer la vague 5, à 4 contre 1", r: 80 },
  { id: "rue8", name: "Intouchable de la rue", desc: "Nettoyer la vague 8 en Urbain", r: 150 },
  { id: "rue10", name: "Patron du quartier", desc: "Nettoyer la vague 10 en Urbain", r: 200 },
  { id: "rue15", name: "Roi de la rue", desc: "Nettoyer la vague 15 en Urbain", r: 400 },
  { id: "serie30u", name: "Sang-froid", desc: "30 esquives d'affilée en Urbain", r: 80 },
  { id: "just25", name: "Œil du tigre", desc: "25 esquives de justesse en une partie", r: 120 },
  { id: "flow5", name: "Dans la zone", desc: "Entrer 5 fois en flow dans une partie", r: 80 },
  { id: "ko200", name: "Fléau des rues", desc: "Mettre 200 adversaires K.O. au total", r: 150 },
  { id: "premUI", name: "Intouchable", desc: "Battre le Champion du monde sans encaisser un seul coup", r: 1000 },
  { id: "serie100", name: "Foudre noire", desc: "100 esquives d'affilée sans être touché", r: 800 },
  { id: "rue20", name: "Légende de la rue", desc: "Nettoyer la vague 20 en Urbain", r: 1000 },
  { id: "champion", name: "Champion du monde", desc: "Battre le fantôme Champion du monde", r: 500 },
  { id: "boss4", name: "Chasseur de légendes", desc: "Vaincre les 4 boss de la semaine", r: 300 },
  { id: "contre10", name: "Main de fer", desc: "Réussir 10 contres en une partie", r: 25 },
  { id: "ko50", name: "Terreur de la rue", desc: "Mettre 50 adversaires K.O. au total", r: 60 },
  { id: "online1", name: "Premier duel", desc: "Terminer un match classé", r: 10 },
  { id: "win1", name: "Première victoire", desc: "Gagner un match classé", r: 15 },
  { id: "rankOr", name: "Médaille d'or", desc: "Atteindre 1300 Elo (rang Or)", r: 40 },
  { id: "rankDiam", name: "Diamant brut", desc: "Atteindre 1700 Elo (rang Diamant)", r: 100 },
  { id: "flow1", name: "État de flow", desc: "Entrer en flow : 3 esquives en un éclair", r: 20 },
  { id: "just10", name: "Au millimètre", desc: "10 esquives de justesse en une partie", r: 30 },
  { id: "vs1", name: "Premier combat", desc: "Gagner un combat 1v1", r: 20, off: true },
  { id: "vsleg", name: "Légende du ring", desc: "Gagner un combat 1v1 en Légende", r: 200, off: true },
  { id: "boss1", name: "Chasseur de boss", desc: "Vaincre un boss de la semaine", r: 60 },
  { id: "login7", name: "Fidèle", desc: "Se connecter 7 jours d'affilée", r: 50 },
  { id: "shop1", name: "Nouveau look", desc: "Acheter un premier cosmétique", r: 5 },
  { id: "shop5", name: "Collectionneur", desc: "Posséder 5 cosmétiques achetés", r: 25 },
  { id: "shop15", name: "Garde-robe", desc: "Posséder 15 cosmétiques", r: 50 },
  { id: "shop40", name: "Fashion week", desc: "Posséder 40 cosmétiques", r: 150 },
  { id: "legend1", name: "Objet légendaire", desc: "Posséder un cosmétique légendaire", r: 60 },
  {
    id: "style",
    name: "Tenue complète",
    desc: "Porter un article acheté en coiffure, couleur, gants, short et dos",
    r: 40,
  },
  { id: "riche", name: "Bourse pleine", desc: "Gagner 500 pièces au total", r: 30 },
  { id: "l-dodge1", name: "Réflexes", desc: "Esquiver 250 coups au total", r: 20, key: "dodges", goal: 250 },
  { id: "l-perf1", name: "Horloger", desc: "100 esquives parfaites au total", r: 30, key: "perfect", goal: 100 },
  {
    id: "l-ctr1",
    name: "Contre-attaquant",
    desc: "Réussir 100 contres en Urbain au total",
    r: 30,
    key: "counters",
    goal: 100,
  },
  { id: "l-feint1", name: "Détecteur de mensonges", desc: "Lire 30 feintes au total", r: 30, key: "feints", goal: 30 },
  { id: "l-hit1", name: "Frappeur", desc: "Placer 100 coups en 1v1 au total", r: 30, key: "vshits", goal: 100 },
  { id: "l-flow1", name: "Moine Shaolin", desc: "Entrer 25 fois en flow au total", r: 40, key: "flow", goal: 25 },
  {
    id: "l-win1",
    name: "Bagarreur confirmé",
    desc: "Gagner 10 combats 1v1 (bots ou duels)",
    r: 50,
    key: "vswin",
    goal: 10,
  },
  { id: "l-dodge2", name: "Mur de verre", desc: "Esquiver 1 000 coups au total", r: 60, key: "dodges", goal: 1000 },
  { id: "l-just1", name: "Lame de rasoir", desc: "100 esquives de justesse au total", r: 60, key: "just", goal: 100 },
  { id: "l-boss1", name: "Tueur de géants", desc: "Vaincre 5 fois un boss", r: 150, key: "bosswin", goal: 5 },
  { id: "l-perf2", name: "Métronome", desc: "500 esquives parfaites au total", r: 100, key: "perfect", goal: 500 },
  { id: "l-ctr2", name: "Puncheur", desc: "400 contres en Urbain au total", r: 100, key: "counters", goal: 400 },
  {
    id: "exo-nebula",
    name: "Cœur de nébuleuse",
    desc: "Gagner 50 combats 1v1 (bots ou duels)",
    r: 300,
    key: "vswin",
    goal: 50,
  },
  { id: "exo-storm", name: "Œil de la tempête", desc: "Lire 500 feintes au total", r: 300, key: "feints", goal: 500 },
  { id: "l-feint2", name: "Lecteur d'âmes", desc: "Lire 100 feintes au total", r: 100, key: "feints", goal: 100 },
  { id: "l-dodge3", name: "Spectre", desc: "Esquiver 3 000 coups au total", r: 200, key: "dodges", goal: 3000 },
  { id: "l-just2", name: "Chirurgien", desc: "400 esquives de justesse au total", r: 200, key: "just", goal: 400 },
  { id: "l-win2", name: "Gladiateur", desc: "Gagner 40 combats 1v1", r: 200, key: "vswin", goal: 40 },
  { id: "l-flow2", name: "Transcendance", desc: "Entrer 100 fois en flow au total", r: 250, key: "flow", goal: 100 },
  {
    id: "l-hit2",
    name: "Machine à frapper",
    desc: "Placer 1 000 coups en 1v1 au total",
    r: 300,
    key: "vshits",
    goal: 1000,
  },
  {
    id: "l-ko3",
    name: "Apocalypse urbaine",
    desc: "Mettre 500 adversaires K.O. au total",
    r: 300,
    key: "kos",
    goal: 500,
  },
  {
    id: "l-dodge4",
    name: "Dieu de l'esquive",
    desc: "Esquiver 10 000 coups au total",
    r: 600,
    key: "dodges",
    goal: 10000,
  },
  { id: "b-crocheteur", name: "Brise-crochets", desc: "Battre le bot Crocheteur", r: 40, bot: "crocheteur" },
  { id: "b-feinteur", name: "Anti-bluff", desc: "Battre le bot Feinteur", r: 40, bot: "feinteur" },
  { id: "b-sniper", name: "Contre-sniper", desc: "Battre le bot Sniper", r: 50, bot: "sniper" },
  { id: "b-contreur", name: "Patience d'acier", desc: "Battre le bot Contreur", r: 50, bot: "contreur" },
  { id: "b-interrupteur", name: "Cadence cassée", desc: "Battre le bot Interrupteur", r: 50, bot: "interrupteur" },
  { id: "b-mur", name: "Démolisseur", desc: "Battre le bot Mur", r: 50, bot: "mur" },
  { id: "b-agresseur", name: "Survivant", desc: "Battre le bot Agresseur", r: 40, bot: "agresseur" },
  { id: "b-cogneur", name: "Menton d'acier", desc: "Battre le bot Cogneur", r: 40, bot: "cogneur" },
  { id: "b-chaos", name: "Ordre dans le chaos", desc: "Battre le bot Chaotique", r: 50, bot: "chaos" },
  { id: "b-tous", name: "Maître des styles", desc: "Battre les 9 bots spéciaux", r: 300 },
  {
    id: "provoc",
    name: "Roi de la provoc",
    desc: "Battre le Champion du monde sans encaisser un seul coup, en le narguant avec au moins 3 emotes pendant le combat",
    r: 2000,
  },
  { id: "exo-urb", name: "Aurore de la rue", desc: "Nettoyer la vague 25 en Urbain", r: 1500 },
  { id: "exo-ult", name: "Au-delà du temps", desc: "Série de 100 en Ultime", r: 1200 },
  { id: "exo-boss", name: "Cœur de cristal", desc: "Vaincre 10 fois un boss", r: 1200, key: "bosswin", goal: 10 },
  { id: "exo-hero", name: "Élite", desc: "Atteindre le niveau 25 d’Influence", r: 500 },
  { id: "exo-meteor", name: "Impact", desc: "Mettre 300 adversaires K.O.", r: 1200, key: "kos", goal: 300 },
  { id: "exo-clone", name: "Légion", desc: "Gagner 150 combats 1v1", r: 1000, key: "vswin", goal: 150 },
  { id: "exo-hero2", name: "Légende vivante", desc: "Atteindre le niveau 35 d’Influence", r: 800 },
  { id: "exo-hero3", name: "Mythe", desc: "Atteindre le niveau 50 d’Influence", r: 1500 },
  { id: "exo-rx-g", name: "Réflexe pur", desc: "Réussir 750 esquives parfaites", r: 800, key: "perfect", goal: 750 },
  { id: "exo-rx-a", name: "Ombre fantôme", desc: "Réussir 600 esquives de justesse", r: 1000, key: "just", goal: 600 },
  { id: "exo-rx-o", name: "Intouchable", desc: "Esquiver 6 000 coups au total", r: 1200, key: "dodges", goal: 6000 },
  { id: "exo-joker", name: "Maître du bluff", desc: "Lire 1 000 feintes au total", r: 1500, key: "feints", goal: 1000 },
  {
    id: "exo-faucheur",
    name: "La Faucheuse",
    desc: "Mettre 1 000 adversaires K.O. au total",
    r: 1500,
    key: "kos",
    goal: 1000,
  },
  { id: "exo-gong", name: "Le dernier gong", desc: "Gagner 250 combats 1v1", r: 1500, key: "vswin", goal: 250 },
  {
    id: "exo-poings",
    name: "Poings de brume",
    desc: "Placer 3 000 coups en 1v1 au total",
    r: 1200,
    key: "vshits",
    goal: 3000,
  },
  {
    id: "exo-horloge",
    name: "Horloge parfaite",
    desc: "Réussir 1 500 esquives parfaites au total",
    r: 1500,
    key: "perfect",
    goal: 1500,
  },
  {
    id: "exo-contre",
    name: "Feu d’artifice",
    desc: "Réussir 1 000 contres en Urbain au total",
    r: 1500,
    key: "counters",
    goal: 1000,
  },
  { id: "rk-bronze", name: "Rang Bronze", desc: "Atteindre le rang Bronze en duel classé", r: 60 },
  { id: "rk-argent", name: "Rang Argent", desc: "Atteindre le rang Argent en duel classé", r: 100 },
  { id: "rk-or", name: "Rang Or", desc: "Atteindre le rang Or en duel classé", r: 150 },
  { id: "rk-platine", name: "Rang Platine", desc: "Atteindre le rang Platine en duel classé", r: 250 },
  { id: "rk-diamant", name: "Rang Diamant", desc: "Atteindre le rang Diamant en duel classé", r: 400 },
  { id: "rk-champion", name: "Rang Champion", desc: "Atteindre le rang Champion en duel classé", r: 800 },
  { id: "rk-legendaire", name: "Rang Légendaire", desc: "Atteindre le rang Légendaire en duel classé", r: 1200 },
  { id: "rk-royale", name: "Rang Royale", desc: "Atteindre le rang Royale en duel classé", r: 2000 },
  {
    id: "exo-arena",
    name: "Sommet du Diamant",
    desc: "Atteindre 1 850 Elo en duel classé (le haut du rang Diamant)",
    r: 2000,
  },
  { id: "b-rage", name: "Dompteur", desc: "Vaincre un boss enragé sans prendre de coup après sa rage", r: 150 },
  { id: "carmo", name: "Jusqu’où tu peux aller ?", desc: "Vaincre Carmoniaque, le démon du Défi ultime", r: 0 },
  {
    id: "demon-all",
    name: "Chanceux ou bosseur ?",
    desc: "Avoir obtenu tout l’ensemble démoniaque (cape et cheveux compris)",
    r: 60000,
  },
].map((o) => {
  o.r = Math.max(5, Math.round(o.r / 3 / 5) * 5);
  if (o.bot || o.id === "b-tous") {
    o.off = true;
  }
  return o;
});

{
  const trophies = TROPHIES.filter((event) => (event.key || event.bot || event.id === "b-tous") && !event.off).sort(
    (a, l) => a.r - l.r,
  );
  const e = { "m-squelette": "l-dodge3", "m-alien": "l-dodge4" };
  for (const [key, value] of Object.entries(e)) {
    const item = ITEMS.find((item) => item.id === key);
    if (item) {
      item.troph = value;
      item.excl = TROPHIES.find((trophy) => trophy.id === value).desc;
    }
  }
  const known = new Set(Object.values(e));
  const list = trophies.filter((trophy) => !known.has(trophy.id) && !ITEMS.some((item) => item.troph === trophy.id));
  ITEMS.filter((item) => item.src === "defi" && !item.troph)
    .sort((a, l) => a.price - l.price)
    .forEach((item, index) => {
      const r = list[index];
      if (r) {
        item.troph = r.id;
        item.excl = r.desc;
      } else {
        item.src = "soon";
      }
    });
}
