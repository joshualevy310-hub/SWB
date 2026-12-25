/* Boutons des fantômes */

SWB.engine.fixGhosts();

byId("ghName").addEventListener("change", () => {
  save.ghostName = byId("ghName").value.trim().slice(0, 16);
  SWB.engine.persist();
});

byId("ghShare").addEventListener("click", async () => {
  if (!SWB.combat.styleProfile().ready) {
    SWB.network.ghostMessage("Ton fantôme n'est pas encore prêt : fais quelques combats ci-dessous.", true);
    return;
  }
  save.ghostName = byId("ghName").value.trim().slice(0, 16);
  SWB.engine.persist();
  if (!ghostName()) {
    SWB.network.ghostMessage("Donne d'abord un nom à ton fantôme.", true);
    byId("ghName").focus();
    return;
  }
  await SWB.network.shareText(
    `Affronte mon fantôme sur SWB (Stickman World Boxing) ! Copie ce code dans Fantômes :
${SWB.network.myGhostCode()}`,
    byId("ghOut"),
    (e) => SWB.network.ghostMessage(e),
  );
});

byId("ghAdd").addEventListener("click", () => {
  try {
    const parseGhost = SWB.network.parseGhost(byId("ghIn").value);
    save.ghosts = (save.ghosts || []).filter((ghost) => ghost.name.toLowerCase() !== parseGhost.name.toLowerCase());
    save.ghosts.unshift(Object.assign(parseGhost, { w: 0, l: 0 }));
    const e = (save.ghostRec || {})[parseGhost.name.toLowerCase()];
    if (e) {
      parseGhost.w = e.w;
      parseGhost.l = e.l;
    }
    save.ghosts = save.ghosts.slice(0, 20);
    SWB.engine.persist();
    byId("ghIn").value = "";
    SWB.network.ghostMessage(`Fantôme de ${parseGhost.name} ajouté (${parseGhost.style}).`);
    SWB.network.renderGhosts();
    SWB.ui.hud();
  } catch (err) {
    SWB.network.ghostMessage(err.message, true);
  }
});

byId("ghResult").addEventListener("click", () => {
  const lastGhost = game.lastGhost;
  if (!lastGhost) return;
  const e =
    SWB.combat.styleProfile().ready && ghostName()
      ? `
À toi de battre le mien :
${SWB.network.myGhostCode()}`
      : "";
  SWB.network.shareText(
    `${lastGhost.win ? `J'ai battu ton fantôme ${lastGhost.score} sur SWB \uE123` : `Ton fantôme m'a battu ${lastGhost.score} sur SWB… je reviens.`}${e}`,
    byId("ghResOut"),
    (text) => {
      byId("ghResult").textContent = text;
    },
  );
});
