/* Assemble le jeu.
     node construire.mjs              → site/   (à mettre en ligne ; minifié)
     node construire.mjs --brouillage → site/   (en plus : cache les textes — coûte quelques FPS, à éviter)
     node construire.mjs --essai      → essai/  (même jeu, non réduit, avec window.__T pour les tests)
   Le jeu tient dans une seule page : les fichiers de src/jeu sont mis bout à bout dans l'ordre de src/jeu/ordre.json. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import JsObf from "javascript-obfuscator";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const VERSION = JSON.parse(read("package.json")).version.replace(/\.0$/, "");

/* ce que les tests ont le droit de voir du jeu */
const TEST_HOOK = "window.__T = { SWB, ev: (code) => eval(code) };\n";

export function gameSource() {
  return JSON.parse(read("src/jeu/ordre.json"))
    .map((file) => `/* ---- ${file}.js ---- */\n${read(`src/jeu/${file}.js`)}`)
    .join("\n");
}

export function styleSource() {
  return fs
    .readdirSync(path.join(ROOT, "src/styles"))
    .sort()
    .map((file) => read(`src/styles/${file}`))
    .join("\n");
}

export const pageSource = (html = read("src/page/page.html")) =>
  html.replace(/@@FICHIER (\S+)@@/g, (_, file) =>
    file === "mp4-muxer.js" ? read(`src/page/${file}`) : reduce(read(`src/page/${file}`), true),
  );

export function reduce(code, names) {
  return esbuild
    .transformSync(code, {
      minifyWhitespace: true,
      minifySyntax: names,
      minifyIdentifiers: names,
      target: "es2022",
      charset: "utf8",
      legalComments: "none",
    })
    .code.trim();
}

const reduceStyles = (css) =>
  esbuild.transformSync(css, { loader: "css", minifyWhitespace: true, charset: "utf8", legalComments: "none" }).code;

/* Brouillage OPTIONNEL (--brouillage) : par-dessus la réduction esbuild (déjà des noms d'une lettre),
   cache surtout les textes dans un tableau. OFF par défaut car mesuré à −5 à −9 % de FPS pour un gain
   de protection faible (le site est déjà minifié). EXCLUS : aplatissement du flux, code mort, auto-défense.
   `reserved` protège les quelques noms que le crochet de test (window.__T.ev) lit ; vide en ligne. */
const OBF_BASE = {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  selfDefending: false,
  numbersToExpressions: false,
  simplify: true,
  renameGlobals: false,
  target: "browser",
  stringArray: true,
  stringArrayThreshold: 0.75,
  stringArrayEncoding: [] /* pas de base64 : évite un décodage à chaque lecture de texte (FPS) */,
  stringArrayCallsTransform: false /* lecture directe du tableau, sans couche d'appels (FPS) */,
  stringArrayWrappersCount: 0,
  splitStrings: false,
  identifierNamesGenerator: "mangled",
};

export function obfuscate(code, { reserved = [], override = {} } = {}) {
  return JsObf.obfuscate(code, {
    ...OBF_BASE,
    ...override,
    reservedNames: reserved.map((name) => `^${name}$`),
  }).getObfuscatedCode();
}

export function assemble({ code, styles, page, names, obf = false, obfReserved = [], obfOverride = {} }) {
  let game = reduce(`(() => {\n${code}\n})();`, names);
  if (obf) game = obfuscate(game, { reserved: obfReserved, override: obfOverride });
  if (/<\/script/i.test(game)) throw Error("« </script » dans le code du jeu");
  const html = page
    .replace("@@JEU@@", () => game)
    .replace("@@STYLES@@", () => reduceStyles(styles).trim())
    .replaceAll("@@VERSION@@", VERSION);
  if (html.includes("@@"))
    throw Error("repère non remplacé : " + html.slice(html.indexOf("@@"), html.indexOf("@@") + 40));
  return html;
}

export function writeSite(folder, html, { test = false } = {}) {
  const out = path.join(ROOT, folder);
  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, "public"), out, { recursive: true });
  fs.writeFileSync(path.join(out, "index.html"), html);
  /* la règle de sécurité n'autorise que les scripts de la page, reconnus à leur empreinte */
  const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
    (match) => `'sha256-${crypto.createHash("sha256").update(match[1]).digest("base64")}'`,
  );
  const patch = (file, mark, value) => {
    const target = path.join(out, file);
    fs.writeFileSync(
      target,
      fs.readFileSync(target, "utf8").replace(mark, () => value),
    );
  };
  patch("_headers", "@@EMPREINTES@@", [...new Set(hashes)].join(" ") + (test ? " 'unsafe-eval'" : ""));
  /* le cache du téléphone change de nom dès que la page change */
  patch("sw.js", "@@EMPREINTE@@", `${VERSION}-${crypto.createHash("sha256").update(html).digest("hex").slice(0, 12)}`);
  return Buffer.byteLength(html);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const test = process.argv.includes("--essai");
  const brouille =
    process.argv.includes("--brouillage"); /* option : cache les textes (coûte quelques FPS) ; off par défaut */
  const code = gameSource() + (test ? "\n" + TEST_HOOK : "");
  const html = assemble({ code, styles: styleSource(), page: pageSource(), names: !test, obf: !test && brouille });
  const size = writeSite(test ? "essai" : "site", html, { test });
  console.log(
    `${test ? "essai" : "site"}/index.html : ${(size / 1e6).toFixed(2)} Mo (version ${VERSION})` +
      (!test && brouille ? " · brouillé" : ""),
  );
}
