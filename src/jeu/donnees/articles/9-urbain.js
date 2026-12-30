/* Les tenues et les têtes de l'Urbain. Elles se gagnent seulement en y jouant : ni boutique, ni coffre, ni bot. */

/* RÉGLAGE : combien de parties d'Urbain il faut finir pour chaque type (la tenue et la tête arrivent ensemble).
   Une partie abandonnée ne compte pas ; celles jouées avant la 6.13 comptent. */
const STREET_REWARDS = [
  {
    rue: "voyou",
    runs: 3,
    rar: 2,
    name: "Malfrat",
    outfit: "Débardeur, chaîne et une seule jambe retroussée.",
    head: "Casquette à l’envers. Le début des ennuis.",
  },
  {
    rue: "bagarreur",
    runs: 8,
    rar: 2,
    name: "Bandit",
    outfit: "Chemise à carreaux ouverte, pantalon large à poches.",
    head: "Un bandana, une balafre, aucune explication.",
  },
  {
    rue: "rapide",
    runs: 15,
    rar: 2,
    name: "Voleur",
    outfit: "Tout noir, sacoche en travers. Tu ne l’as pas vu partir.",
    head: "Une capuche, deux yeux. C’est tout ce que tu sauras.",
  },
  {
    rue: "costaud",
    runs: 25,
    rar: 3,
    name: "Brute",
    outfit: "Long manteau, col en fourrure. Il fait froid, pas lui.",
    head: "Une cagoule de laine. Pas besoin de se présenter.",
  },
  {
    rue: "impulsif",
    runs: 40,
    rar: 3,
    name: "Impulsif",
    outfit: "Teddy rose vif, RAGE écrit en grand dans le dos.",
    head: "Rouge de colère. La fumée sort des oreilles.",
  },
  {
    rue: "peureux",
    runs: 60,
    rar: 3,
    name: "Peureux",
    outfit: "Sweat trop grand. On lui a collé une cible dans le dos.",
    head: "Bonnet à pompon, grands yeux, bouche qui tremble.",
  },
  {
    rue: "indecis",
    runs: 80,
    rar: 4,
    name: "Indécis",
    outfit: "Moitié bleu, moitié blanc. Un « ? » devant, un « ! » derrière.",
    head: "Aucun visage. Ton adversaire n’a rien à lire.",
  },
  {
    rue: "profiteur",
    runs: 100,
    rar: 4,
    name: "Profiteur",
    outfit: "Survêtement satiné, grosse chaîne, couronne dans le dos.",
    head: "Bob, lunettes fumées, dent en or.",
  },
];

for (const { rue, runs, rar, name, outfit, head } of STREET_REWARDS) {
  const style = STREET_STYLES[rue];
  OUTFITS["o-rue-" + rue] = { top: style.sleeve?.color || "#f5f6f8", rue };
  const of = /^[IÉ]/.test(name) ? "d’" : "de ";
  for (const [id, cat, kind, note] of [
    ["o-rue-", "outfit", "Tenue ", outfit],
    ["f-rue-", "face", "Tête ", head],
  ])
    ITEMS.push({
      id: id + rue,
      cat,
      name: kind + of + name,
      price: { 2: 600, 3: 1200, 4: 2500 }[rar],
      rar,
      color: style.tone,
      note,
      src: "rue",
      excl: `Jouer ${runs} parties d’Urbain`,
      rue,
      runs,
    });
}
