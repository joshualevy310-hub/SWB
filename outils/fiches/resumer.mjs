/* Regroupe les mesures : node outils/fiches/resumer.mjs <sortie.json> <mesures…> */
import fs from "node:fs";

const [out, ...files] = process.argv.slice(2);
const all = Object.assign({}, ...files.map((file) => JSON.parse(fs.readFileSync(file, "utf8"))));
const sum = (list) => list.reduce((a, b) => a + b, 0);
const mean = (list) => (list.length ? sum(list) / list.length : null);
const quantile = (list, q) => {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};
const total = (o) => sum(Object.values(o || {}).map(Number));
const TYPES = ["jab", "hookL", "hookR", "upper"];

export function group(fights) {
  const minutes = sum(fights.map((f) => f.ms)) / 60000;
  const winds = fights.flatMap((f) =>
    f.winds.map(([t, type, w, feint, pos, len, weak, adv]) => ({ t, type, w, feint, pos, len, weak, adv })),
  );
  const real = winds.filter((w) => !w.feint);
  const starts = winds.filter((w) => w.pos === 0);
  const plain = real.filter((w) => !w.weak && !w.adv);
  const gaps = fights.flatMap((f) => {
    const s = f.winds.filter((w) => w[4] === 0).map((w) => w[0]);
    return s
      .slice(1)
      .map((t, i) => t - s[i])
      .filter((g) => g < 4100);
  });
  const p = (key) => sum(fights.map((f) => f.ps[key] || 0));
  const b = (key) => sum(fights.map((f) => f.bs[key] || 0));
  const tries = sum(fights.map((f) => total(f.ps.tries)));
  const land = sum(fights.map((f) => total(f.ps.land)));
  const grades = {};
  for (const f of fights) for (const k in f.bs.dodgeOK || {}) grades[k] = (grades[k] || 0) + f.bs.dodgeOK[k];
  return {
    combats: fights.length,
    victoires: mean(fights.map((f) => f.win)),
    ko: mean(fights.map((f) => +(f.end === "ko"))),
    duree: mean(fights.map((f) => f.ms)) / 1000,
    pvRestants: mean(fights.map((f) => f.hp)),
    coupsMin: real.length / minutes,
    attaquesMin: starts.length / minutes,
    intervalle: quantile(gaps, 0.5),
    intervalleBas: quantile(gaps, 0.1),
    intervalleHaut: quantile(gaps, 0.9),
    armement: Object.fromEntries(
      TYPES.map((t) => [t, mean(plain.filter((w) => w.type === t && w.pos === 0).map((w) => w.w))]),
    ),
    armementTous: mean(real.map((w) => w.w)),
    choix: Object.fromEntries(TYPES.map((t) => [t, real.filter((w) => w.type === t).length / real.length])),
    feintes: starts.filter((w) => w.feint).length / starts.length,
    feintesMin: winds.filter((w) => w.feint).length / minutes,
    piege: b("feintTrap") / Math.max(1, winds.filter((w) => w.feint).length),
    series: starts.filter((w) => w.len > 1).length / starts.length,
    series3: starts.filter((w) => w.len > 2).length / starts.length,
    feintesAvancees: b("adv") / Math.max(1, real.length),
    feintesAvanceesMin: b("adv") / minutes,
    precision: b("hit") / Math.max(1, b("atk")),
    degatsMin: b("damage") / minutes,
    esquive: b("dodges") / Math.max(1, tries),
    qualite: Object.fromEntries(
      ["just", "perfect", "normal", "early"].map((k) => [k, (grades[k] || 0) / Math.max(1, total(grades))]),
    ),
    parade: b("parry") / Math.max(1, tries),
    pareMin: b("parry") / minutes,
    touche: land / Math.max(1, tries),
    mord: b("bites") / Math.max(1, p("feint")),
    gardeTemps: sum(fights.map((f) => f.guardMs)) / sum(fights.map((f) => f.ms)),
    gardesMin: sum(fights.map((f) => f.foeGuards)) / minutes,
    gardesBrisees: b("breaks") / fights.length,
    faussesEsquives: b("flinch") / fights.length,
    essouffle: b("winded") / fights.length,
    interruptions: p("interrupts") / fights.length,
    coupes: mean(fights.map((f) => f.reads?.cut || 0)),
    joueurDegatsMin: p("dmg") / minutes,
  };
}

const result = Object.fromEntries(Object.entries(all).map(([key, fights]) => [key, group(fights)]));
for (const item of new Set(Object.keys(all).map((k) => k.split("/")[0])))
  result[item] = group(
    Object.keys(all)
      .filter((k) => k.startsWith(item + "/"))
      .flatMap((k) => all[k]),
  );
fs.writeFileSync(
  out,
  JSON.stringify(result, (k, v) => (typeof v === "number" ? Math.round(v * 10000) / 10000 : v), 1),
);
console.log(Object.keys(result).length, "lignes");
