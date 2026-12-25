/* Personnalités des bots et finitions de la statue */

byId("mindPanel").innerHTML =
  '<option value="-1">Surprise</option>' +
  STRATEGIES.map(([o], index) => `<option value="${index}">${o}</option>`).join("");

byId("mindPanel").onchange = (event) => {
  save.style46 = Number(event.target.value);
  SWB.engine.persist();
  SWB.duel.renderProfilePicker();
};

byId("mindForget").onclick = () => {
  delete save.mem46;
  SWB.engine.persist();
  SWB.duel.renderProfilePicker();
  byId("mindHint").textContent = "Les sept adversaires repartent sans souvenir de tes duels.";
};

byId("mindLevel").onchange = SWB.duel.recordsStrategy;

document.addEventListener("click", (event) => {
  const who = event.target.closest("[data-rematch]")?.dataset.rematch;
  if (who) {
    if (!(net.match || net.searching)) {
      SWB.ui.show("online");
      net.cancel55 = false;
      net.expect55 = true;
      SWB.network.friendLobby("invite", who);
    }
  }
});

const STATUE_FINISHES = [
  ...STATUE_MATERIALS.slice(0, 6),
  ["Obsidienne", 0, ["#ce96ff", "#311451"]],
  ["Hémorragique", 0, ["#ff7063", "#65071e"]],
  ["Royale", 0, ["#fffaca", "#dd8618"]],
];

byId("tutorialRetry").onclick = (event) => {
  event.stopPropagation();
  const tuto = game.tuto;
  if (!(!tuto || tuto.i >= 8 || game.mode !== "play")) {
    game.flowUntil = 0;
    SWB.training.tutorialStart(tuto.i);
  }
};
