/* Mentions affichées selon la version (en ligne ou hors ligne) et mise en cache du jeu */
(function () {
  var byId = function (id) {
    return document.getElementById(id);
  };
  var online = !!(window.claude && window.claude.site);
  if (!online)
    ["accBtn", "wAcc"].forEach(function (id) {
      var element = byId(id);
      if (element) element.hidden = true;
    });
  var onlinePage = byId("online");
  if (onlinePage && !online) {
    onlinePage.classList.add("offline");
    var notice = document.createElement("div");
    notice.className = "soon-duel";
    notice.innerHTML =
      "<b>Duels contre de vrais joueurs : bientôt !</b><span>Classement Elo, rangs de Bronze à Champion… En attendant, les duels classés solo se lancent depuis l’accueil.</span>";
    byId("duelRing").append(notice);
  }
  var settingsPage = byId("settings");
  if (settingsPage) {
    var version = document.createElement("p");
    version.className = "small";
    version.style.textAlign = "center";
    version.textContent = "Version @@VERSION@@ bêta" + (online ? " · en ligne" : " · hors ligne");
    settingsPage.querySelector(".card").appendChild(version);
  }
  if ("serviceWorker" in navigator && location.protocol === "https:")
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
})();
