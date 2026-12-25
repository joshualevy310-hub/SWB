/* Choisit la langue et traduit la page */

let lang = ["fr", "en", "es", "pt"].includes(save.settings.lang) ? save.settings.lang : "fr";

new MutationObserver((o) => {
  if (lang !== "fr")
    for (const e of o) {
      if (e.type === "characterData") {
        SWB.catalog.translateNode(e.target);
      } else {
        e.addedNodes.forEach(SWB.catalog.translateNode);
      }
    }
}).observe(document.body, { childList: true, subtree: true, characterData: true });
