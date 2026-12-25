/* Compte, mot de passe et sauvegarde en ligne */

SWB.account.accountMessage = function (e, t) {
  const accMsgEl = byId("accMsg");
  accMsgEl.textContent = e || "";
  accMsgEl.classList.toggle("err", !!t);
};

SWB.account.accountKey = async function (value, base64ToBytes, keyIterations = 150000) {
  const n = await crypto.subtle.importKey("raw", textEncoder.encode(value), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: base64ToBytes, iterations: keyIterations, hash: "SHA-256" },
    n,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"],
  );
};

SWB.account.accountSeal = async function (accountKey) {
  const base64ToBytes = crypto.getRandomValues(new Uint8Array(12));
  const base64ToBytes2 = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: base64ToBytes },
      accountKey,
      textEncoder.encode(JSON.stringify(save)),
    ),
  );
  return { iv: bytesToBase64(base64ToBytes), data: bytesToBase64(base64ToBytes2) };
};

SWB.account.accountOpen = async function (accountKey, salt, data) {
  const n = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(salt) }, accountKey, base64ToBytes(data));
  return JSON.parse(textDecoder.decode(n));
};

SWB.account.accountApply = function (doc) {
  doc.tuto = true;
  if (!SWB.engine.writeSave(doc)) throw new Error("Sauvegarde locale indisponible");
  try {
    const load = SWB.engine.load();
    for (const key of Object.keys(save)) {
      delete save[key];
    }
    Object.assign(save, load);
    if (!Object.keys(save).length) {
      Object.assign(save, doc);
    }
  } catch (err) {
    SWB.engine.reportIncident("account.accountApply.1", err);
  }
  SWB.ui.expireLoan(false);
  SWB.progress.sessionEconomy();
  save.tuto = true;
  SWB.engine.trophyGifts();
  try {
    SWB.network.developerOfflineUnlock();
  } catch (err) {
    SWB.engine.reportIncident("account.accountApply.2", err);
  }
  SWB.engine.writeSave(save);
  SWB.ui.applySettings();
  SWB.ui.hud();
};

SWB.account.hasProfile = function () {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
  } catch {
    return null;
  }
};

SWB.account.rememberProfile = function () {
  localStorage.setItem(
    PROFILE_KEY,
    JSON.stringify({ id: account.id, revision: account.revision, pseudo: account.pseudo, dirty: account.dirty }),
  );
};

SWB.account.accountRender = function () {
  const e = !!account.id;
  byId("accOut").hidden = e || account.reset;
  byId("accIn").hidden = !e || account.reset;
  byId("passwordReset").hidden = !account.reset;
  byId("accBtn").classList.toggle("on", e);
  byId("accLbl").textContent = e ? account.pseudo || "Mon compte" : "Créer un compte / Se connecter";
  const state = account.state || (e ? "Connexion établie" : "Garde ta progression sur tous tes appareils");
  byId("accSub").textContent = state;
  byId("accState").textContent = state;
  byId("accName").textContent = account.pseudo || "SWB";
  byId("firstRun").hidden = !account.first;
  byId("accSync").hidden = !account.active || account.conflict;
  byId("pullProgress").hidden = !account.check && (!account.cloud || (account.active && !account.conflict));
  byId("accImport").disabled = !!account.id || !!SWB.account.hasProfile();
  byId("pullProgress").textContent = account.check ? "Réessayer la connexion" : "Charger la sauvegarde en ligne";
};

SWB.account.regresses = function (save, doc) {
  const off = save.off || {};
  const off2 = doc.off || {};
  return !off.games && !off.hist?.length && !(off.peak > 1000)
    ? false
    : ["games", "wins", "losses", "draws", "peak"].some((a) => (+off2[a] || 0) < (+off[a] || 0));
};

SWB.account.friendlyResult = function (event) {
  return event.user
    ? event.message
    : event.message?.includes("SWB_REGRESSION")
      ? "Historique incomplet. Les matchs enregistrés sur le serveur sont protégés."
      : event.message?.includes("SWB_WALLET")
        ? "Solde incohérent. Exporte ta sauvegarde locale avant de recharger le profil en ligne."
        : event.code === "23505"
          ? "Ce pseudo est déjà pris. Choisis-en un autre."
          : event.code === "invalid_credentials"
            ? "E-mail ou mot de passe incorrect."
            : event.code === "email_not_confirmed"
              ? "Confirme ton adresse e-mail avant de te connecter."
              : event.status === 429
                ? "Trop de tentatives. Réessaie plus tard."
                : event.message?.includes("SWB_CONFLICT")
                  ? "Une autre sauvegarde est disponible. Exporte ta partie locale avant de charger celle du serveur."
                  : event.code === "PGRST205" || event.code === "PGRST202" || event.code === "42501"
                    ? "Base SWB indisponible. Vérifie l’installation SQL du projet."
                    : "Connexion impossible. Vérifie le réseau et les réglages du compte.";
};

SWB.account.onlineResult = function (e) {
  if (e.error) throw e.error;
  return e.data;
};

SWB.account.accountRun = async function (e) {
  if (!account.busyUI) {
    account.busyUI = true;
    SWB.account.accountMessage("Un instant…");
    try {
      await e();
    } catch (err) {
      SWB.account.accountMessage(SWB.account.friendlyResult(err), true);
    } finally {
      account.busyUI = false;
      SWB.account.accountRender();
    }
  }
};

SWB.account.cloudService = function () {
  if (!cloud) throw userError("Utilise la version du site SWB pour te connecter.");
  if (saveFailureReason) throw userError("Sauvegarde locale indisponible.");
  return cloud;
};

SWB.account.accountSnapshot = function () {
  const e = { ...save };
  for (const t of ["modAcc", "mod", "modEco", "testAcc", "probaAcc", "devTools", "statsRole"]) {
    delete e[t];
  }
  return JSON.parse(JSON.stringify(e));
};

SWB.account.uploadProgress = async function (revision) {
  const t = account.id;
  if (!t || saveFailureReason || save.modAcc || save.testAcc)
    throw userError("Sauvegarde indisponible pour ce profil.");
  const session = SWB.account.onlineResult(await SWB.account.cloudService().auth.getSession()).session;
  if (!session || session.user.id !== t) throw userError("Reconnecte-toi pour sauvegarder.");
  const accountSnapshot = SWB.account.accountSnapshot();
  const list = accountSnapshot.pending44 || [];
  delete accountSnapshot.pending44;
  accountSnapshot.proof44 = revision ? list : [];
  const onlineResult = SWB.account.onlineResult(
    await cloud.rpc("swb_save_41", { p_doc: accountSnapshot, p_revision: revision }),
  );
  if (!Number.isInteger(onlineResult) || t !== account.id) throw userError("Compte modifié. Recharge la page.");
  save.pending44 = (save.pending44 || []).filter((r) => !list.some((d) => d.id === r.id));
  SWB.engine.writeSave(save);
  return onlineResult;
};

SWB.account.pushProgress = function () {
  return account.flight
    ? account.flight
    : !account.active || account.conflict || saveFailureReason
      ? Promise.resolve(false)
      : (clearTimeout(account.timer),
        (account.flight = (async () => {
          try {
            do {
              account.changed = false;
              account.revision = await SWB.account.uploadProgress(account.revision);
              account.dirty = account.changed;
              SWB.account.rememberProfile();
            } while (account.changed);
            account.state = "Synchronisé à " + new Date().toLocaleTimeString("fr-FR");
            return true;
          } catch (err) {
            account.conflict = !!err.message?.includes("SWB_CONFLICT");
            SWB.stats.failureTelemetry(err);
            account.state = err.message?.includes("SWB_WALLET")
              ? "Solde à vérifier"
              : account.conflict
                ? "Conflit de sauvegarde"
                : "Sauvegarde locale en attente";
            SWB.account.accountMessage(SWB.account.friendlyResult(err), true);
            return false;
          } finally {
            account.flight = null;
            SWB.account.accountRender();
          }
        })()),
        account.flight);
};

SWB.account.markDirty = function () {
  if (!saveFailureReason) {
    if (!account.active) {
      try {
        const hasProfile = SWB.account.hasProfile();
        if (hasProfile && !hasProfile.dirty) {
          localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...hasProfile, dirty: true }));
        }
      } catch {}
      return;
    }
    account.dirty = account.changed = true;
    try {
      SWB.account.rememberProfile();
    } catch {}
    clearTimeout(account.timer);
    account.timer = setTimeout(SWB.account.pushProgress, 4000);
  }
};

SWB.account.activateProfile = function (revision, dirty = false) {
  Object.assign(account, {
    revision: revision,
    active: true,
    conflict: false,
    first: false,
    check: false,
    cloud: true,
    dirty: dirty,
    state: dirty ? "Synchronisation en attente" : "Sauvegarde en ligne active",
  });
  SWB.account.rememberProfile();
  SWB.account.accountRender();
  if (!window.swbPlayer41) {
    window.swbPlayer41 = account.id;
    SWB.engine.netRetry();
  }
  SWB.stats.connectTelemetry();
  if (dirty) {
    SWB.account.pushProgress();
  }
};

SWB.account.backupGuest = function () {
  if (!SWB.account.hasProfile()) {
    localStorage.setItem(GUEST_BACKUP_KEY, JSON.stringify(save));
  }
};

SWB.account.readProfile = async function () {
  const e = account.id;
  if (!e) throw userError("Reconnecte-toi.");
  const [t, s] = await Promise.all([
    cloud.from("players").select("name").eq("id", e).maybeSingle(),
    cloud.from("accounts").select("doc,revision").eq("id", e).maybeSingle(),
  ]);
  return { player: SWB.account.onlineResult(t), cloud: SWB.account.onlineResult(s) };
};

SWB.account.openSession = async function (user, t) {
  account.id = user.id;
  account.check = true;
  account.state = "Vérification du profil…";
  SWB.account.accountRender();
  const { player: entry, cloud: n } = await SWB.account.readProfile();
  account.pseudo = entry?.name || user.user_metadata?.pseudo || "";
  account.check = false;
  account.cloud = !!n;
  account.first = !n;
  byId("accountPseudo").value = account.pseudo;
  byId("accountPseudo").disabled = !!entry;
  const a = "swb-pending-" + user.id;
  let hasProfile = SWB.account.hasProfile();
  if (!hasProfile && localStorage.getItem(a)) {
    const data = JSON.parse(localStorage.getItem(a));
    if (data.profile?.id !== user.id || !data.doc) throw userError("Copie locale indisponible.");
    SWB.account.backupGuest();
    SWB.account.accountApply(data.doc);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(data.profile));
    hasProfile = data.profile;
    localStorage.removeItem(a);
  }
  if (hasProfile && hasProfile.id !== user.id) {
    account.first = account.cloud = false;
    account.state = "Une autre partie est active ici";
    SWB.account.accountMessage("Reconnecte-toi au propriétaire de cette partie.", true);
  } else if (n) {
    if (hasProfile?.id === user.id && hasProfile.revision === n.revision) {
      SWB.account.activateProfile(n.revision, hasProfile.dirty);
      SWB.account.accountMessage("Compte connecté.");
    } else {
      account.active = false;
      account.state = "Sauvegarde en ligne disponible";
      SWB.account.accountMessage(
        "Charge la partie en ligne pour activer la synchronisation. Ta partie locale reste disponible en attendant.",
      );
    }
  } else {
    account.state = "Finalise ton profil";
    SWB.account.accountMessage("Choisis ton pseudo et valide la première sauvegarde sur ton appareil principal.");
  }
  if (t || !account.active) {
    SWB.ui.show("account");
  }
  SWB.account.accountRender();
};

SWB.account.accountBoot = async function () {
  SWB.account.accountRender();
  if (!(!cloud || saveFailureReason)) {
    cloud.auth.onAuthStateChange((e, t) => {
      if (account.id && (e === "SIGNED_OUT" || (t && t.user.id !== account.id))) {
        account.active = false;
        clearTimeout(account.timer);
        window.swbPlayer41 = null;
        net.social = null;
        net.err55 = "";
        byId("friendInvite").hidden = true;
        telemetry.on = false;
        telemetry.q = [];
        net.ready = false;
        net.roomOk = false;
        clearInterval(net.timer);
        net.searching = false;
        net.room?.leave?.().catch(() => {});
        net.room = null;
        net.db = null;
        net.unBoard?.();
        net.unPeers?.();
        account.state = "Session modifiée · recharge la page";
        SWB.account.accountRender();
      }
    });
    try {
      const { session: e } = SWB.account.onlineResult(await cloud.auth.getSession());
      if (new URL(location.href).searchParams.has("swb-reset")) {
        history.replaceState(null, "", location.pathname);
        SWB.ui.show("account");
        if (!e) throw userError("Lien expiré. Demande un nouveau lien.");
        account.reset = true;
        SWB.account.accountRender();
        return;
      }
      if (e) {
        await SWB.account.openSession(e.user, false);
      } else {
        if (SWB.account.hasProfile()) {
          account.state = "Reconnecte-toi pour synchroniser";
          SWB.account.accountRender();
        }
      }
    } catch (err) {
      account.state = "Mode local · connexion en attente";
      SWB.account.accountMessage(SWB.account.friendlyResult(err), true);
      SWB.account.accountRender();
    }
  }
};

SWB.account.checkEmail = function () {
  const emailEl = byId("accountEmail");
  if (!emailEl.value.trim() || !emailEl.checkValidity()) throw userError("Indique ton adresse e-mail.");
  return emailEl.value.trim();
};

SWB.account.checkPseudo = function (value) {
  const t = value.trim().normalize("NFC");
  if (!/^[\p{L}\p{N}_. -]{3,16}$/u.test(t))
    throw userError("Pseudo de 3 à 16 lettres, chiffres, espaces, points ou tirets.");
  return t;
};

SWB.account.signIn = async function (e) {
  const cloudService = SWB.account.cloudService();
  const checkEmail = SWB.account.checkEmail();
  const value = byId("accountPassword").value;
  if (value.length < 8) throw userError("Mot de passe de 8 caractères minimum.");
  const a = e
    ? await cloudService.auth.signUp({
        email: checkEmail,
        password: value,
        options: { emailRedirectTo: siteUrl, data: { pseudo: SWB.account.checkPseudo(byId("accPseudo").value) } },
      })
    : await cloudService.auth.signInWithPassword({ email: checkEmail, password: value });
  byId("accountPassword").value = "";
  const onlineResult = SWB.account.onlineResult(a);
  if (!onlineResult.session) {
    SWB.account.accountMessage(
      "Vérifie tes e-mails, puis connecte-toi sur ton appareil principal. Si tu as déjà un compte, utilise Se connecter.",
    );
    return;
  }
  await SWB.account.openSession(onlineResult.session.user, true);
};

const PROFILE_KEY = "swb41-profile";
const account = { id: null, pseudo: null, revision: 0, active: false, busyUI: false, reset: false };

const bytesToBase64 = (base64ToBytes) => {
  let e = "";
  for (let t = 0; t < base64ToBytes.length; t += 32768) {
    e += String.fromCharCode.apply(null, base64ToBytes.subarray(t, t + 32768));
  }
  return btoa(e);
};

const base64ToBytes = (salt) => Uint8Array.from(atob(salt), (text) => text.charCodeAt(0));

const userError = (o) => Object.assign(new Error(o), { user: true });
const GUEST_BACKUP_KEY = "swb41-guest";
