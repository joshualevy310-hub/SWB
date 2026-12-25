/* Étapes du tutoriel */

const TUTORIAL_GRADES = {
  just: ["JUSTESSE", "#ff7a5f"],
  perfect: ["PARFAITE", COLORS.gold],
  normal: ["NORMALE", "#7fb4ff"],
  early: ["TROP TÔT", COLORS.muted],
};

const TUTORIAL_STEPS = [
  {
    kind: "basic",
    title: "Esquiver",
    text: "Glisse sur le ring dans le sens de la flèche. Au clavier, utilise les flèches.",
    goal: 3,
    hints: true,
    P: { wind: 1500, upper: false },
  },
  {
    kind: "grade",
    grade: "early",
    title: "Esquive trop tôt",
    text: "Glisse dès que le bras se lève, dans la zone grise.",
    goal: 1,
    hints: true,
    gauge: true,
  },
  {
    kind: "grade",
    grade: "normal",
    title: "Esquive normale",
    text: "Attends la zone bleue, puis glisse.",
    goal: 1,
    hints: true,
    gauge: true,
  },
  {
    kind: "grade",
    grade: "perfect",
    title: "Esquive parfaite",
    text: "Vise le doré juste avant le choc. En Urbain, ton contre inflige 2 dégâts.",
    goal: 1,
    hints: true,
    gauge: true,
  },
  {
    kind: "grade",
    grade: "just",
    title: "Esquive de justesse",
    text: "Vise le rouge au dernier instant. En Urbain, ton contre inflige 3 dégâts.",
    goal: 1,
    hints: true,
    gauge: true,
  },
  {
    kind: "feint",
    title: "Les feintes",
    text: "Le bras s’arrête en chemin. Ne bouge pas, même quand il se lève.",
    goal: 2,
    hints: false,
    P: { wind: 1100, feint: 1 },
  },
  {
    kind: "flow",
    title: "Le flow",
    text: "Esquive trois coups de suite pour ralentir le temps pendant 3 secondes.",
    goal: 1,
    hints: true,
    P: { wind: 900, idle: 1300 },
  },
  {
    kind: "test",
    title: "Test 1/2",
    text: "Sans flèches, évite au moins deux des quatre coups.",
    attacks: 4,
    maxHits: 2,
    hints: false,
    P: { wind: 1000, idle: 700 },
  },
  { kind: "vs", title: "Test 2/2", text: "Esquive et riposte. Mets ton partenaire K.O. pour finir.", hints: false },
];

const TUTORIAL_FIRST_TEST = 7;

const SPARRING_BOT = {
  name: "Sparring",
  wind: 950,
  idle: [1000, 1800],
  react: 460,
  dodgeP: 0.3,
  biteP: 0.6,
  feint: 0.04,
  combo: 0.08,
  dmg: 0.6,
  hp: 50,
  reward: 0,
  stia: 0.1,
};
