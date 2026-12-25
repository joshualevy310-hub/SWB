/* Mise en page des fiches : une page de la taille d'un écran de téléphone, aux couleurs du jeu */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "../..");
const font = (name) => pathToFileURL(path.join(root, "public/fonts", name)).href;
export const photo = (name) => pathToFileURL(path.join(root, "docs/photos", name + ".jpg")).href;

/* un nom précédé du dessin de son coffre */
export const avecCoffre = (name, text) =>
  `<span class="ligne"><img src="${pathToFileURL(path.join(root, "docs/photos/coffre-" + name + ".png")).href}">${text}</span>`;

export const BLEU = "#338ced";
export const ORANGE = "#e76624";
export const VERT = "#00a888";
const VERSION = JSON.parse(fs.readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version.replace(
  /\.0$/,
  "",
);
export const NIVEAUX = { debutant: "#1757ac", regulier: "#338ced", fort: "#9dc8f7", champion: "#e6f2ff" };

export const nb = (value, digits = 0) =>
  value == null
    ? "–"
    : value
        .toFixed(digits)
        .replace(/\B(?=(\d{3})+(?!\d))/g, " ")
        .replace(".", ",");
export const pct = (value, digits = 0) => (value == null ? "–" : nb(value * 100, digits) + " %");
export const ms = (value) => nb(Math.round(value / 5) * 5) + " ms";
export const sec = (value, digits = 1) => nb(value / 1000, digits) + " s";

export const table = (head, rows, { wide = true, note = "", cls = "" } = {}) =>
  `<table class="${wide ? "wide" : ""} ${cls}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((row) => `<tr>${row.map((cell, i) => (i ? `<td>${cell}</td>` : `<th>${cell}</th>`)).join("")}</tr>`)
    .join("")}</tbody></table>${note ? `<p class="note">${note}</p>` : ""}`;

export const tiles = (list) =>
  `<div class="tiles">${list.map(([label, value, sub]) => `<div><span>${label}</span><b>${value}</b>${sub ? `<i>${sub}</i>` : ""}</div>`).join("")}</div>`;

export const tip = (title, text) => `<div class="tip"><b>${title}</b><p>${text}</p></div>`;

export const points = (list) => `<ul>${list.map((item) => `<li>${item}</li>`).join("")}</ul>`;

export const dot = (color) => `<i class="dot" style="background:${color}"></i>`;

/* barres horizontales : [nom, valeur, texte] */
export const bars = (rows, { max = Math.max(...rows.map((r) => r[1])), color = BLEU } = {}) =>
  `<div class="bars">${rows
    .map(
      ([name, value, text]) =>
        `<div><span>${name}</span><em><u style="width:${((value / max) * 82).toFixed(1)}%;background:${color}"></u><b>${text}</b></em></div>`,
    )
    .join("")}</div>`;

/* courbes : séries {nom, couleur, valeurs 0..1}, une étiquette par point en abscisse */
export const lines = (labels, series, { height = 196 } = {}) => {
  const W = 420,
    L = 40,
    R = 104,
    T = 12,
    B = 30;
  const x = (i) => L + (i * (W - L - R)) / (labels.length - 1);
  const y = (v) => T + (1 - v) * (height - T - B);
  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map(
      (v) =>
        `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2a3552"/><text x="${L - 7}" y="${y(v) + 4}" text-anchor="end">${v * 100} %</text>`,
    )
    .join("");
  const names = labels.map((l, i) => `<text x="${x(i)}" y="${height - 9}" text-anchor="middle">${l}</text>`).join("");
  /* étiquettes de fin : jamais l'une sur l'autre, on les empile du bas vers le haut */
  const places = new Map();
  let floor = Infinity;
  for (const { nom, valeurs } of [...series].sort((a, b) => a.valeurs.at(-1) - b.valeurs.at(-1))) {
    floor = Math.min(y(valeurs.at(-1)) + 4, floor - 15);
    places.set(nom, floor);
  }
  const paths = series
    .map(({ nom, couleur, valeurs }) => {
      const end = valeurs.at(-1);
      return `<polyline fill="none" stroke="${couleur}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${valeurs.map((v, i) => x(i).toFixed(1) + "," + y(v).toFixed(1)).join(" ")}"/>${valeurs
        .map(
          (v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4.5" fill="${couleur}" stroke="#131b30" stroke-width="2"/>`,
        )
        .join(
          "",
        )}<path d="M${W - R + 6} ${y(end)}L${W - R + 15} ${places.get(nom) - 4}" stroke="${couleur}" fill="none"/><text class="end" x="${W - R + 19}" y="${places.get(nom)}">${nom} <tspan class="val">${pct(end)}</tspan></text>`;
    })
    .join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${height}">${grid}${names}${paths}</svg>`;
};

/* une page : titre, corps, et parfois une photo en haut */
export const page = (
  title,
  body,
  { sur = "", image = "", accent = "#ff4350", place = "50% 38%", haut = 58, cls = "" } = {},
) =>
  `<section class="${image ? "photo " : ""}${cls}" style="--accent:${accent}">${
    image
      ? `<div class="band" style="background-image:url('${image}');background-position:${place};height:${haut}mm"></div>`
      : ""
  }<header>${sur ? `<small>${sur}</small>` : ""}<h1>${title}</h1></header><main>${body}</main></section>`;

export const cover = (title, text, image, place = "50% 40%") =>
  `<section class="cover"><div class="full" style="background-image:url('${image}');background-position:${place}"></div><footer><small>SWB · STICKMAN WORLD BOXING · VERSION ${VERSION}</small><h1>${title}</h1><p>${text}</p></footer></section>`;

export const full = (image, title, sub, text, accent) =>
  `<section class="cover plate" style="--accent:${accent}"><div class="full" style="background-image:url('${image}');background-position:50% 50%"></div><footer><small>${sub}</small><h1>${title}</h1><p>${text}</p></footer></section>`;

/* jamais de « : » ou de « ms » seuls en début de ligne */
const espaces = (html) =>
  html
    .replace(/ ([:;?!%»])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0")
    .replace(/(\d(?:<\/strong>)?) (ms|s|mm|h|min|PV|Elo|coups?|pièces|gemmes|points?|souffle)\b/g, "$1\u00a0$2");

export const document = (
  title,
  sections,
  height = 213,
) => `<!doctype html><html lang="fr"><meta charset="utf-8"><title>${title}</title><style>
@font-face{font-family:Anton;src:url(${font("anton-400-latin.woff2")})}
@font-face{font-family:Barlow;font-weight:500;src:url(${font("barlow-condensed-500-latin.woff2")})}
@font-face{font-family:Barlow;font-weight:600;src:url(${font("barlow-condensed-600-latin.woff2")})}
@font-face{font-family:Barlow;font-weight:700;src:url(${font("barlow-condensed-700-latin.woff2")})}
@page{size:120mm ${height}mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:500 12.2pt/1.32 Barlow,sans-serif;color:#e8eefb;background:#0d1322;font-variant-numeric:tabular-nums}
section{position:relative;width:120mm;height:${height}mm;overflow:hidden;break-after:page;background:#0d1322;padding:9mm 7.5mm 8mm;display:flex;flex-direction:column}
section:last-child{break-after:auto}
header{border-left:1.3mm solid var(--accent);padding-left:3.2mm;margin-bottom:4.5mm}
header small,.cover small{display:block;font:700 9.6pt/1.2 Barlow;letter-spacing:.07em;text-transform:uppercase;color:#a9b7d6}
h1{font:400 23pt/1.12 Anton;text-transform:uppercase;letter-spacing:.01em}
h2{font:700 14.5pt/1.15 Barlow;margin:4.5mm 0 1.8mm;color:#fff}
main>h2:first-child{margin-top:0}
p{margin-bottom:2.2mm}
strong{font-weight:700;color:#fff}
ul{list-style:none;margin-bottom:2mm}
li{padding-left:4.2mm;margin-bottom:1.9mm;position:relative}
li:before{content:"";position:absolute;left:0;top:2mm;width:1.8mm;height:1.8mm;border-radius:.5mm;background:var(--accent,#ff4350);transform:rotate(45deg)}
table{width:100%;border-collapse:separate;border-spacing:0;background:#131b30;border-radius:2.6mm;overflow:hidden;font-size:11.6pt;margin-bottom:2.6mm}
thead th{font:700 9.4pt/1.15 Barlow;color:#a9b7d6;text-align:right;padding:2.2mm 1.6mm 1.6mm;vertical-align:bottom;background:#1a2440}
thead th:first-child,tbody th{text-align:left;padding-left:2.8mm}
tbody th{font-weight:700;color:#fff;white-space:nowrap}
sup{font-size:.62em;line-height:0;vertical-align:.42em}
.dense td,.dense tbody th{padding:1.35mm 1.6mm!important}
.dense tbody th{padding-left:2.8mm!important}
.ligne{display:flex;align-items:center;gap:2mm}
.ligne img{width:12mm;height:8mm;margin:-1mm 0 -1mm -1mm}
td,tbody th{padding:1.75mm 1.6mm;border-top:.2mm solid #253150}
tbody tr:first-child>*{border-top:0}
td{text-align:right;white-space:nowrap}
td:last-child,thead th:last-child{padding-right:2.8mm}
td.t,table.text td{text-align:left;white-space:normal}
table.text thead th{text-align:left}
.dot{display:inline-block;width:2.5mm;height:2.5mm;border-radius:50%;margin-right:1.6mm;vertical-align:.1mm}
.note{font-size:10.4pt;line-height:1.28;color:#a9b7d6}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:1.8mm;margin-bottom:3.2mm}
.tiles div{background:#131b30;border-radius:2.4mm;padding:2.1mm 2.4mm 1.9mm;min-height:17.5mm}
.tiles span{display:block;font:600 9.6pt/1.12 Barlow;color:#a9b7d6}
.tiles b{display:block;font:700 17pt/1.15 Barlow;color:#fff;white-space:nowrap}
.tiles i{display:block;font:500 9.2pt/1.1 Barlow;color:#a9b7d6}
.tip{background:#1a2440;border-radius:2.6mm;padding:3mm 3.6mm 1.4mm;margin-top:auto}
.tip b{font:700 11pt/1.2 Barlow;letter-spacing:.04em;text-transform:uppercase;color:#f2c14e}
.tip p{margin-top:.8mm}
main{flex:1;display:flex;flex-direction:column;min-height:0}
main>*{flex-shrink:0}
.bars{background:#131b30;border-radius:2.6mm;padding:2.4mm 2.8mm;margin-bottom:2.6mm}
.bars div{display:flex;align-items:center;height:6.9mm}
.bars span{width:24mm;font-weight:600;font-size:11.4pt;white-space:nowrap}
.bars em{flex:1;display:flex;align-items:center;font-style:normal}
.bars u{display:block;height:3.9mm;border-radius:0 1mm 1mm 0}
.bars b{font:700 11pt Barlow;margin-left:1.6mm;white-space:nowrap}
.chart{display:block;width:100%;background:#131b30;border-radius:2.6mm;margin-bottom:2.6mm}
.chart text{font:500 12px Barlow;fill:#a9b7d6}
.chart text.end{font:700 13.5px Barlow;fill:#e8eefb}
.chart .val{font-weight:600;fill:#c9d5ee}
.chart text.w{fill:#fff;font-weight:700}
.legend{display:flex;gap:5mm;flex-wrap:wrap;font-weight:600;font-size:11pt;margin-bottom:2mm}
.photo{padding-top:0}
.band{margin:0 -7.5mm;background-size:cover;position:relative;flex-shrink:0}
.band:after{content:"";position:absolute;inset:0;background:linear-gradient(#0d132200 40%,#0d1322d0 78%,#0d1322 96%)}
.photo header{margin-top:-10mm;position:relative}
.photo h1{text-shadow:0 .5mm 2mm #0009}
.cover{padding:0;justify-content:flex-end}
.full{position:absolute;inset:0;background-size:cover}
.cover .full:after{content:"";position:absolute;inset:0;background:linear-gradient(#0d132200 42%,#0d1322e8 74%,#0d1322)}
.cover footer{position:relative;padding:0 8mm 11mm}
h1,.cover p{text-wrap:balance}
.cover h1{font-size:33pt;margin:1.5mm 0 2.5mm}
.cover p{font-size:13.4pt;color:#d6e0f5}
.plate .full{background-size:100% auto;background-repeat:no-repeat;background-position:50% 0!important}
.plate .full:after{background:linear-gradient(#0d132200 74%,#0d1322d8 86%,#0d1322 93%)}
.plate h1{font-size:27pt;margin:.5mm 0 1mm;color:#fff}
.plate small{color:var(--accent);font-size:11pt}
.plate p{font-size:13.4pt;color:#e8eefb}
</style><body>${espaces(sections.join(""))}</body></html>`;
