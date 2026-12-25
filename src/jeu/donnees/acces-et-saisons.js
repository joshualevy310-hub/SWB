/* Dates d'ouverture des saisons et accès de test */

const GHOST_ACCESS_HASH = "bc22c50a83362e78ffcaf59826a2cbae4da2ce3f6cd9f5379ae8477681e47c65";
const labLocked = true;
let devUnlocked = false;

if (!labLocked)
  try {
    devUnlocked = localStorage.getItem("swb-ghost") === GHOST_ACCESS_HASH;
  } catch (err) {
    SWB.engine.reportIncident("008-swb-50-cosmetiques-visibles-le.1", err);
  }

const ghostItems = [];
const PASS2_START = "2026-12-06T00:00:00";
const pass2Open = Date.now() >= new Date(PASS2_START).getTime();
const PASS3_START = "2027-01-07T00:00:00";
const pass3Open = Date.now() >= new Date(PASS3_START).getTime();
const PASS4_START = "2027-04-05T00:00:00";
const pass4Open = Date.now() >= new Date(PASS4_START).getTime();

{
  const o = { "a-colosse": "colosse", "a-ombre2": "ombre", "a-furieux": "furieux", "a-maitre": "maitre" };
  for (const item of ITEMS) {
    if (item.cat === "trail") {
      item.retired = true;
      delete item.troph;
      item.src = "retired";
      continue;
    }
    if (item.src === "pass" && !item.h1 && !item.s2 && !item.s3 && !item.s4) {
      item.src = "chest";
      item.pass = false;
      item.note = "Uniquement dans les coffres";
      if (item.exo) {
        item.src = "defi";
        item.troph = "exo-storm";
        item.excl = "Lire 500 feintes au total";
      }
    } else {
      if (item.src === "soon") {
        if (o[item.id]) {
          item.src = "defi";
          item.bossAura = o[item.id];
          item.excl = "Battre " + item.excl.replace("Boss : ", "") + " (boss de la semaine)";
        } else if (/^Connexion/.test(item.excl || "")) {
          item.src = "defi";
          item.excl += " d'affilée";
        } else {
          item.src = "week";
        }
      }
    }
  }
}

for (const item of ITEMS) {
  if ((item.s2 && !pass2Open) || (item.s3 && !pass3Open) || (item.s4 && !pass4Open)) {
    item.ghost = true;
  }
}

SWB.catalog.ghostApply();
let ownedGhosts = null;
for (const trophy of TROPHIES) trophy.r = Math.max(5, Math.round(trophy.r / 4 / 5) * 5);
