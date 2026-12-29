/* Calcule le prix de chaque article selon sa rareté */

const PRICE_RANGES = {
  1: [50, 150],
  2: [200, 450],
  3: [500, 1200],
  4: [1500, 4000],
  6: [15000, 35000],
  7: [40000, 100000],
};

const CATEGORY_PRICE_FACTORS = {
  outfit: 1.5,
  top: 0.8,
  aura: 1.5,
  gloves: 1.25,
  emote: 1.25,
  entree: 1.25,
  guard: 1,
  extra: 1,
  aemit: 1,
  shoes: 1,
  shorts: 0.8,
  hair: 0.8,
  mask: 0.8,
  head: 0.8,
  face: 0.6,
  hcolor: 0.6,
  skin: 0.6,
  body: 0.6,
};

const PRICED_SOURCES = new Set(["base", "day", "week", "set", "chest", "obs", "hemo"]);

(function () {
  ITEMS.forEach((item) => {
    if (item.price > 0 && !item.rar && !item.exo && !item.obs && !item.hemo && !item.ecl) {
      item.rar = rarityByPrice(item.price)[2];
    }
    item.price0 = item.price;
  });
  const e = {};
  ITEMS.forEach((item) => {
    if (
      !(item.price > 0) ||
      item.exo ||
      !PRICED_SOURCES.has(item.src || "base") ||
      !CATEGORY_PRICE_FACTORS[priceCategory(item)]
    )
      return;
    const n = rarityOf(item)[2];
    if (PRICE_RANGES[n]) {
      (e[priceCategory(item) + ":" + n] = e[priceCategory(item) + ":" + n] || []).push(item);
    }
  });
  const t = (s) => (s < 1000 ? Math.round(s / 5) * 5 : s < 10000 ? Math.round(s / 50) * 50 : Math.round(s / 500) * 500);
  for (const key in e) {
    const [n, a] = key.split(":");
    const list = e[key].sort((p, c) => p.price0 - c.price0);
    const priceRange = PRICE_RANGES[a];
    const categoryPriceFactor = CATEGORY_PRICE_FACTORS[n];
    const f = priceRange[0] * categoryPriceFactor;
    const u = priceRange[1] * categoryPriceFactor;
    list.forEach((p, index) => {
      const h =
        list.length > 1
          ? (list.filter((g) => g.price0 < p.price0).length +
              list.filter((g) => g.price0 === p.price0).length / 2 -
              0.5) /
            (list.length - 1)
          : 0.2;
      p.price = t(f + (u - f) * 0.5 * clamp(h, 0, 1));
    });
  }
})();

for (const o of new Set([...ITEMS, ...ghostItems])) {
  if (!o.price || o.retired) continue;
  const rar = rarityOf(o)[2];
  const [t, s] = [
    [0, 0],
    [40, 100],
    [150, 350],
    [400, 800],
    [900, 1600],
    [1800, 2500],
    [3000, 4000],
    [4500, 6000],
    [8000, 8000],
  ][rar];
  if (rar <= 4) {
    o.rar = rar;
  }
  const n = ["outfit", "entree"].includes(o.cat)
    ? 1
    : ["gloves", "emote", "aura", "extra", "guard", "prem"].includes(o.cat)
      ? 0.75
      : ["mask", "hair", "head", "body", "shorts", "shoes", "trail", "aemit"].includes(o.cat)
        ? 0.5
        : 0;
  o.price = Math.round((t + (s - t) * n + Math.min(s, Math.max(t, o.price))) / 20) * 10;
}
