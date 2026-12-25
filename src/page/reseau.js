/* Pont entre le jeu et Supabase : profils, classement et salon de duel. La clé est publique par nature ;
   ce sont les règles côté serveur qui protègent les données. */
(function () {
  if (!window.supabase) {
    window.__seNoLib = true;
    return;
  }
  const client = (window.swb41 = window.supabase.createClient(
    "https://lsrtlwapptlwkxcckoya.supabase.co",
    "sb_publishable_ZYTFRBXc3WEU3YEK_dhBGQ_xZ9gimk1",
    {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "swb41-auth" },
      realtime: { params: { eventsPerSecond: 20 } },
    },
  ));
  let userId = null;
  async function currentUser() {
    const uid = (await client.auth.getSession()).data.session?.user.id;
    if (!uid || uid !== window.swbPlayer41) throw Error("Connecte-toi au compte SWB.");
    userId = uid;
    return userId;
  }
  function unwrap(result) {
    if (result.error) throw result.error;
    return result.data;
  }
  const database = {
    doc(path) {
      const [table, id] = path.split("/");
      if (!["players", "runs"].includes(table)) throw Error("Profil inconnu");
      return {
        async get() {
          await currentUser();
          const row = unwrap(await client.from(table).select("*").eq("id", id).maybeSingle());
          return { exists: !!row, data: () => (table === "runs" ? row.doc : row) };
        },
        async set(data) {
          if (id !== (await currentUser())) throw Error("Le compte actif a changé.");
          const row = { id };
          if (table === "runs") row.doc = data;
          else {
            for (const key of ["cc", "hw", "hype", "pw", "ph", "stat", "lk"])
              if (data[key] != null) row[key] = data[key];
            row.updated_at = new Date().toISOString();
          }
          if (table === "runs") unwrap(await client.from(table).upsert(row));
          else unwrap(await client.from(table).update(row).eq("id", id).select("id").single());
        },
      };
    },
    async hasName(name) {
      await currentUser();
      return !!unwrap(await client.from("players").select("id").ilike("name", name.replaceAll("_", "\\_")).limit(1))
        .length;
    },
    collection(table) {
      let col = "elo",
        ascending = false,
        count = 10;
      return {
        orderBy(tabKey, dir) {
          col = tabKey;
          ascending = dir === "asc";
          return this;
        },
        limit(file) {
          count = file;
          return this;
        },
        async get() {
          await currentUser();
          const rows = unwrap(await client.from("players").select("*").order(col, { ascending }).limit(count));
          return { docs: rows.map((shared) => ({ id: shared.id, data: () => shared })) };
        },
        onSnapshot(ok, fail) {
          let active = true;
          async function read() {
            if (!active) return;
            try {
              await currentUser();
              const rows = unwrap(
                await client.from("players").select("*").gt("games", 0).order(col, { ascending }).limit(count),
              );
              ok({ docs: rows.map((shared) => ({ id: shared.id, data: () => shared })) });
            } catch (err) {
              fail?.(err);
            }
            if (active) setTimeout(read, 30000);
          }
          read();
          return () => {
            active = false;
          };
        },
      };
    },
  };
  const userApi = {
    id: currentUser,
    isOwner: async () => false,
    async profiles(ids) {
      await currentUser();
      const rows = unwrap(await client.from("players").select("id,name").in("id", ids));
      return Object.fromEntries(rows.map((row) => [row.id, { name: row.name }]));
    },
  };
  // La file est arbitrée par PostgreSQL. Seuls les deux participants rejoignent le canal de combat.
  const tabKey = crypto.randomUUID().replaceAll("-", "");
  async function join(mid) {
    const uid = await currentUser();
    const ch = client.channel("swb55:" + mid, { config: { broadcast: { self: false, ack: true } } });
    const state = {},
      listeners = {},
      watch = new Set();
    let remote = null,
      active = false,
      timer,
      seq = 0,
      last = 0,
      closed = false;
    const peers = () => [{ peer: tabKey, by: uid, sameTab: true, presence: state }, ...(remote ? [remote] : [])];
    const emit = async (event, data) => {
      if (!active) return;
      const result = await ch.send({ type: "broadcast", event, payload: { mid, peer: tabKey, by: uid, data } });
      if (result !== "ok") throw Error("Transmission interrompue");
    };
    const pulse = () => emit("state", { ...state, seq: ++seq }).catch(() => {});
    for (const event of ["state", "atk", "res", "sync47"]) {
      ch.on("broadcast", { event }, ({ payload: q }) => {
        if (closed || !q || q.mid !== mid || q.by === uid || !q.data) return;
        if (event === "state") {
          if (q.data.seq <= last) return;
          last = q.data.seq;
          const first = !remote;
          remote = { by: q.by, peer: q.peer, presence: q.data, sameTab: false };
          for (const url of watch) url({ peers: peers(), left: [] });
          if (first) pulse();
        } else for (const url of listeners[event] || []) url({ data: q.data, by: q.by, peer: q.peer, sameTab: false });
      });
    }
    try {
      await new Promise((ok, fail) => {
        const deadline = setTimeout(() => fail(Error("Connexion au ring expirée")), 10000);
        ch.subscribe((status) => {
          active = status === "SUBSCRIBED";
          if (active) {
            clearTimeout(deadline);
            ok();
            pulse();
          } else if (["TIMED_OUT", "CHANNEL_ERROR", "CLOSED"].includes(status)) {
            clearTimeout(deadline);
            fail(Error("Realtime indisponible"));
          }
        });
      });
    } catch (blob) {
      await client.removeChannel(ch);
      throw blob;
    }
    timer = setInterval(pulse, 1600);
    return {
      peers,
      emit,
      on(event, url) {
        (listeners[event] ??= []).push(url);
      },
      onPeers(url) {
        watch.add(url);
        if (remote) url({ peers: peers(), left: [] });
        return () => watch.delete(url);
      },
      presence(patch) {
        Object.assign(state, patch);
        return pulse();
      },
      leave() {
        closed = true;
        active = false;
        clearInterval(timer);
        return client.removeChannel(ch);
      },
    };
  }
  const lobby = {
    key: tabKey,
    join,
    leave: async () => {},
    peers: () => [],
    presence: async () => {},
    onPeers: () => () => {},
  };
  window.claude = {
    site: !0,
    use: async function (service) {
      if (service !== "downloads") await currentUser();
      if (service === "db") return database;
      if (service === "user") return userApi;
      if (service === "downloads")
        return {
          save: async function (file) {
            var blob =
              file.data instanceof Blob
                ? file.data
                : new Blob([typeof file.data == "string" ? file.data : JSON.stringify(file.data)], {
                    type: "application/octet-stream",
                  });
            try {
              var shared = new File([blob], file.filename, { type: blob.type || "application/octet-stream" });
              if (navigator.canShare && navigator.canShare({ files: [shared] })) {
                await navigator.share({ files: [shared] });
                return;
              }
            } catch (err) {
              if (err && err.name === "AbortError") {
                var refusal = new Error("declined");
                throw ((refusal.code = "declined"), refusal);
              }
            }
            var url = URL.createObjectURL(blob),
              s = document.createElement("a");
            ((s.href = url),
              (s.download = file.filename),
              document.body.appendChild(s),
              s.click(),
              s.remove(),
              setTimeout(function () {
                URL.revokeObjectURL(url);
              }, 6e4));
          },
        };
      if (service === "room") return lobby;
      throw new Error("indisponible : " + service);
    },
  };
})();
