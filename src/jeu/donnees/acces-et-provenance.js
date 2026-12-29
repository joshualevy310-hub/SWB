/* Accès de test et provenance des articles */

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
/* d'où vient chaque article : boutique, coffre ou défi */
{
  const o = { "a-colosse": "colosse", "a-ombre2": "ombre", "a-furieux": "furieux", "a-maitre": "maitre" };
  for (const item of ITEMS) {
    if (item.cat === "trail") {
      item.retired = true;
      delete item.troph;
      item.src = "retired";
    } else if (item.src === "chest" && item.exo) {
      /* défini ici, et pas dans ses données : la liste des trophées est déjà distribuée */
      item.src = "defi";
      item.troph = "exo-storm";
      item.excl = "Lire 500 feintes au total";
    } else if (item.src === "soon") {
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

SWB.catalog.ghostApply();
let ownedGhosts = null;
for (const trophy of TROPHIES) trophy.r = Math.max(5, Math.round(trophy.r / 4 / 5) * 5);
