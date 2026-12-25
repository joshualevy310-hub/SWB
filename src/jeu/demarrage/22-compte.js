/* Boutons du compte */

const cloud = window.swb41;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();
const KEY_ITERATIONS = 600000;
const siteUrl = location.origin + location.pathname;

addEventListener("online", () => {
  if (account.dirty) {
    SWB.account.pushProgress();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && account.dirty) {
    SWB.account.pushProgress();
  }
});

byId("accCreate").onclick = () => SWB.account.accountRun(() => SWB.account.signIn(true));
byId("accLogin").onclick = () => SWB.account.accountRun(() => SWB.account.signIn(false));

byId("forgotPassword").onclick = () =>
  SWB.account.accountRun(async () => {
    SWB.account.onlineResult(
      await SWB.account
        .cloudService()
        .auth.resetPasswordForEmail(SWB.account.checkEmail(), { redirectTo: siteUrl + "?swb-reset=1" }),
    );
    SWB.account.accountMessage("Si ce compte existe, un lien de récupération va arriver par e-mail.");
  });

byId("changePassword").onclick = () =>
  SWB.account.accountRun(async () => {
    const value = byId("newPassword").value;
    if (value.length < 8) throw userError("8 caractères minimum.");
    const user = SWB.account.onlineResult(await SWB.account.cloudService().auth.updateUser({ password: value })).user;
    byId("newPassword").value = "";
    account.reset = false;
    await SWB.account.openSession(user, true);
    SWB.account.accountMessage("Mot de passe modifié.");
  });

byId("sendLink").onclick = () =>
  SWB.account.accountRun(async () => {
    if (!account.first) return;
    const checkPseudo = SWB.account.checkPseudo(byId("accountPseudo").value);
    if (SWB.account.hasProfile() && SWB.account.hasProfile().id !== account.id)
      throw userError("Cette partie appartient à un autre compte. Déconnecte-toi avant de changer de profil.");
    SWB.account.backupGuest();
    if (!byId("accountPseudo").disabled) {
      SWB.account.onlineResult(await cloud.from("players").insert({ id: account.id, name: checkPseudo }));
      byId("accountPseudo").disabled = true;
    }
    account.pseudo = checkPseudo;
    const uploadProgress = await SWB.account.uploadProgress(0);
    SWB.account.activateProfile(uploadProgress);
    SWB.account.accountMessage("Progression enregistrée.");
    SWB.ui.renderMenu();
  });

byId("pullProgress").onclick = () =>
  SWB.account.accountRun(async () => {
    if (account.check) return SWB.account.openSession(SWB.account.onlineResult(await cloud.auth.getUser()).user, true);
    if (account.flight) {
      await account.flight;
    }
    const o = account.id;
    if (!o) throw userError("Reconnecte-toi au compte.");
    if (account.active && !account.conflict) {
      if (account.dirty && !(await SWB.account.pushProgress())) return;
      SWB.account.accountMessage("Ta progression est déjà active sur cet appareil.");
      return;
    }
    const { cloud: e } = await SWB.account.readProfile();
    if (!e) throw userError("Aucune sauvegarde en ligne.");
    const hasProfile = SWB.account.hasProfile();
    if (o !== account.id || (hasProfile && hasProfile.id !== o)) throw userError("Compte différent. Reconnecte-toi.");
    if (hasProfile) {
      const revision = Math.max(hasProfile.revision || 0, account.revision || 0);
      if (e.revision <= revision)
        throw userError("La sauvegarde en ligne ne contient aucune progression plus récente.");
      if (SWB.account.regresses(save, e.doc))
        throw userError("Des matchs locaux manquent au serveur. Exporte ta progression avant de résoudre le conflit.");
    }
    if (
      confirm("Charger la progression de ce compte sur cet appareil ? Exporte d’abord toute partie locale à conserver.")
    ) {
      SWB.account.backupGuest();
      clearTimeout(account.timer);
      account.active = false;
      SWB.account.accountApply(e.doc);
      SWB.account.activateProfile(e.revision);
      SWB.ui.renderMenu();
      SWB.account.accountMessage("Progression chargée.");
    }
  });

byId("accSync").onclick = () =>
  SWB.account.accountRun(async () => {
    if (await SWB.account.pushProgress()) {
      SWB.account.accountMessage("Sauvegarde confirmée par le serveur.");
    }
  });

byId("accOutBtn").onclick = () =>
  SWB.account.accountRun(async () => {
    if (account.flight) {
      await account.flight;
    }
    if (account.active && account.dirty) {
      await SWB.account.pushProgress();
    }
    const hasProfile = SWB.account.hasProfile();
    if (hasProfile?.dirty) {
      if (
        !confirm(
          "Des progrès restent sur cet appareil. Ils seront repris à la prochaine connexion au même compte ici. Continuer ?",
        )
      )
        return;
      localStorage.setItem("swb-pending-" + hasProfile.id, JSON.stringify({ profile: hasProfile, doc: save }));
    }
    SWB.account.onlineResult(await cloud.auth.signOut({ scope: "local" }));
    clearTimeout(account.timer);
    account.active = false;
    if (SWB.account.hasProfile()) {
      const e = localStorage.getItem(GUEST_BACKUP_KEY);
      if (e) {
        localStorage.setItem(SAVE_KEY, e);
      } else {
        localStorage.removeItem(SAVE_KEY);
      }
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem(GUEST_BACKUP_KEY);
    }
    saveFailureReason = true;
    location.reload();
  });

byId("accExport").onclick = () =>
  SWB.account.accountRun(async () => {
    const value = byId("accPass").value;
    if (value.length < 8) throw userError("Choisis un mot de passe de fichier de 8 caractères minimum.");
    const base64ToBytes = crypto.getRandomValues(new Uint8Array(16));
    const accountKey = await SWB.account.accountKey(value, base64ToBytes, KEY_ITERATIONS);
    const accountSeal = await SWB.account.accountSeal(accountKey);
    const n = JSON.stringify({
      game: "stickman-esquive",
      v: 1,
      it: KEY_ITERATIONS,
      pseudo: account.pseudo || "SWB",
      salt: bytesToBase64(base64ToBytes),
      iv: accountSeal.iv,
      data: accountSeal.data,
      at: Date.now(),
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([n], { type: "application/json" }));
    link.download = "SWB-progression.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    byId("accPass").value = "";
    SWB.account.accountMessage("Garde le mot de passe de ce fichier pour le réimporter.");
  });

byId("privWipe").addEventListener("click", async () => {
  if (!confirm("Effacer toute ta progression sur cet appareil ? C’est définitif.")) return;
  telemetry.on = false;
  telemetry.q = [];
  let o = "";
  try {
    const list = [];
    for (let i = 0; i < localStorage.length; i++) {
      const s = localStorage.key(i);
      if (/^(stickman|swb)/i.test(s)) {
        list.push(s);
      }
    }
    list.forEach((t) => localStorage.removeItem(t));
  } catch (err) {
    SWB.engine.reportIncident("privWipe2", err);
  }
  saveFailureReason = true;
  byId("privMsg").textContent = "Données effacées." + o + " Le jeu va redémarrer.";
  setTimeout(() => location.reload(), 1800);
});

byId("accImport").addEventListener("click", () => {
  if (byId("accPass").value.length < 6) {
    SWB.account.accountMessage("Tape d'abord le keypass du fichier, puis choisis le fichier.", true);
    return;
  }
  byId("accFile").value = "";
  byId("accFile").click();
});

byId("accFile").addEventListener("change", () =>
  SWB.account.accountRun(async () => {
    if (account.id || SWB.account.hasProfile()) throw userError("Import réservé aux parties invitées.");
    const file = byId("accFile").files[0];
    if (!file) {
      SWB.account.accountMessage("");
      return;
    }
    let e;
    try {
      e = JSON.parse(await file.text());
    } catch {
      throw userError("Ce fichier n'est pas une sauvegarde SWB.");
    }
    if (!e || e.game !== "stickman-esquive") throw userError("Ce fichier n'est pas une sauvegarde SWB.");
    const accountKey = await SWB.account.accountKey(byId("accPass").value, base64ToBytes(e.salt), +e.it || 150000);
    let doc;
    try {
      doc = await SWB.account.accountOpen(accountKey, e.iv, e.data);
    } catch {
      throw userError("Keypass incorrect pour ce fichier.");
    }
    if (confirm("Remplacer la partie locale par celle du fichier ?")) {
      SWB.account.accountApply(doc);
      SWB.account.markDirty();
      byId("accPass").value = "";
      SWB.ui.toast("Sauvegarde importée", e.pseudo || "", "Compte");
      SWB.ui.show("menu");
    }
  }),
);

byId("accBtn").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.account.accountRender();
  SWB.ui.show("account");
});

byId("accBack").addEventListener("click", () => SWB.ui.show(save.tuto ? "menu" : "welcome"));

byId("wAcc").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.account.accountRender();
  SWB.ui.show("account");
});
