// RC Radar : repère où se trouve le véhicule sur chaque photo, pour agrandir celles qui ont trop de blanc autour.
//
// Lancé chaque nuit par .github/workflows/cadrages.yml. Aucune photo n'est enregistrée : seulement des coordonnées.
//   cadrages.json                 lu par le site (uniquement les photos à agrandir)
//   scripts/cadrages-suivi.json   mémoire du robot (photos déjà vues), pour ne regarder que les nouvelles
// Pour l'essayer à la main : npm install --no-save sharp@0.35.6 puis node scripts/generer-cadrages.mjs

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";
import sharp from "sharp";

const RACINE = process.env.RC_RACINE || join(dirname(fileURLToPath(import.meta.url)), "..");
const FICHIER_SITE = join(RACINE, "cadrages.json");
const FICHIER_SUIVI = join(RACINE, "scripts/cadrages-suivi.json");
const DUREE_MAX_MS = Number(process.env.RC_DUREE_MIN || 30) * 60000; // le reste est fait la nuit suivante
const PAR_BOUTIQUE = 3;         // photos demandées en même temps à un même site
const PAUSE_MS = 150;
const ECHECS_MAX_SITE = 15;     // échecs de suite avant de laisser un site tranquille jusqu'au lendemain
const ECHECS_MAX_PHOTO = 5;     // nuits d'essai pour une même photo
const POIDS_MAX = 15 * 1024 * 1024;
const TAILLE = 400;             // taille de travail, en pixels

/* ---------- analyse d'une photo ---------- */

// Rend [gauche, haut, largeur, hauteur] en millièmes, ou 0 s'il n'y a rien à recadrer.
export async function analyser(octets) {
  const { data, info } = await sharp(octets, { limitInputPixels: 60e6 })
    .flatten({ background: "#ffffff" }).toColourspace("srgb").removeAlpha()
    .resize(TAILLE, TAILLE, { fit: "inside", withoutEnlargement: true })
    .raw().toBuffer({ resolveWithObject: true });
  const { width: L, height: H, channels: C } = info;
  const n = L * H;
  const mini = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let m = 255;
    for (let c = 0; c < Math.min(C, 3); c++) m = Math.min(m, data[i * C + c]);
    mini[i] = m;
  }
  // Le fond doit être blanc dans les quatre coins, sinon on ne touche à rien
  const k = Math.max(3, Math.round(Math.min(L, H) * 0.02));
  for (const [x0, y0] of [[0, 0], [L - k, 0], [0, H - k], [L - k, H - k]]) {
    for (let y = y0; y < y0 + k; y++) for (let x = x0; x < x0 + k; x++) if (mini[y * L + x] < 244) return 0;
  }
  // Taches qui ne sont pas du fond. Les petites taches pâles et isolées (filigrane) ne comptent pas.
  const vu = new Uint8Array(n);
  const pile = new Int32Array(n);
  const taches = [];
  for (let d = 0; d < n; d++) {
    if (vu[d] || mini[d] >= 242) continue;
    let haut = 0, aire = 0, fonce = 0, x0 = L, y0 = H, x1 = -1, y1 = -1;
    pile[haut++] = d; vu[d] = 1;
    while (haut) {
      const p = pile[--haut], x = p % L, y = (p - x) / L;
      aire++;
      if (mini[p] < 150) fonce++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let j = Math.max(0, y - 1); j <= Math.min(H - 1, y + 1); j++) {
        for (let i = Math.max(0, x - 1); i <= Math.min(L - 1, x + 1); i++) {
          const q = j * L + i;
          if (!vu[q] && mini[q] < 242) { vu[q] = 1; pile[haut++] = q; }
        }
      }
    }
    taches.push({ aire, fonce, x0, y0, x1, y1 });
  }
  const grande = taches.reduce((m, t) => Math.max(m, t.aire), 0);
  if (grande < n * 0.003) return 0;
  const gardees = taches.filter((t) => t.aire >= grande * 0.02 || (t.aire >= 6 && t.fonce >= t.aire * 0.15));
  const marge = Math.round(Math.max(L, H) * 0.012) + 1;
  const g = Math.max(0, Math.min(...gardees.map((t) => t.x0)) - marge);
  const h = Math.max(0, Math.min(...gardees.map((t) => t.y0)) - marge);
  const d = Math.min(L, Math.max(...gardees.map((t) => t.x1)) + 1 + marge);
  const b = Math.min(H, Math.max(...gardees.map((t) => t.y1)) + 1 + marge);
  // Le véhicule remplit déjà la photo dans les deux sens : rien à gagner
  if ((d - g) / L > 0.87 && (b - h) / H > 0.87) return 0;
  const x = Math.floor((g / L) * 1000), y = Math.floor((h / H) * 1000);
  return [x, y, Math.min(1000 - x, Math.ceil(((d - g) / L) * 1000)), Math.min(1000 - y, Math.ceil(((b - h) / H) * 1000))];
}

/* ---------- catalogue ---------- */

// Même nettoyage que le site : les adresses des photos sont donc exactement les mêmes
async function chargerOutils() {
  const code = await readFile(join(RACINE, "rc-radar.js"), "utf8");
  let outils = null;
  const window = { location: { origin: "https://rc-radar.github.io", pathname: "/rc-radar/", search: "", hash: "" }, __RC_EXPORT: (o) => { outils = o; } };
  const document = { body: { dataset: {} }, readyState: "loading", addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
  vm.runInContext(code, vm.createContext({
    window, document, URL, URLSearchParams, console, setTimeout, clearTimeout,
    localStorage: { getItem: () => null, setItem() {} }
  }), { filename: "rc-radar.js", timeout: 20000 });
  if (!outils || typeof outils.cleCadrage !== "function") throw new Error("rc-radar.js n'est pas la version avec l'agrandissement des photos");
  return outils;
}

async function telechargerCatalogue(outils) {
  if (process.env.RC_CATALOGUE) return JSON.parse(await readFile(process.env.RC_CATALOGUE, "utf8"));
  let erreur;
  for (let essai = 1; essai <= 4; essai++) {
    try {
      const res = await fetch(`${outils.ConfigStore.DEFAULT_API_URL}?action=catalog`, { signal: AbortSignal.timeout(90000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.models) || data.models.length === 0) throw new Error("catalogue vide");
      return data;
    } catch (err) {
      erreur = err;
      if (essai < 4) await new Promise((r) => setTimeout(r, essai * 15000));
    }
  }
  throw new Error(`Catalogue injoignable (${erreur.message}). Les cadrages en ligne restent comme ils sont.`);
}

/* ---------- téléchargement ---------- */

function adressePhoto(url) {
  const u = new URL(url);
  if (u.hostname === "cdn.shopify.com" && !u.searchParams.has("width")) u.searchParams.set("width", "500"); // plus léger, même cadrage
  return u;
}

async function lirePhoto(url) {
  const res = await fetch(adressePhoto(url), {
    signal: AbortSignal.timeout(20000),
    headers: { "User-Agent": "RC-Radar/1.0 (+https://rc-radar.github.io/rc-radar/)", Accept: "image/*" }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (Number(res.headers.get("content-length")) > POIDS_MAX) throw new Error("photo trop lourde");
  return Buffer.from(await res.arrayBuffer());
}

/* ---------- programme ---------- */

async function principal() {
  const debut = Date.now();
  const outils = await chargerOutils();
  const catalogue = await telechargerCatalogue(outils);
  const modeles = outils.CatalogService.sanitizeModels(catalogue.models);
  const ancien = existsSync(FICHIER_SUIVI) ? JSON.parse(await readFile(FICHIER_SUIVI, "utf8")).photos || {} : {};

  const photos = new Map();
  for (const m of modeles) for (const url of m._allImages || []) if (/^https:\/\//.test(url)) photos.set(outils.cleCadrage(url), url);

  // Valeurs du suivi : [x,y,l,h] à agrandir, 0 rien à faire, -n échec n nuits de suite
  const suivi = {};
  // Catalogue anormalement petit : on garde toute la mémoire
  for (const [cle, v] of Object.entries(ancien)) if (photos.has(cle) || photos.size < Object.keys(ancien).length / 2) suivi[cle] = v;

  const files = new Map();
  for (const [cle, url] of photos) {
    const v = suivi[cle];
    if (v !== undefined && !(typeof v === "number" && v < 0 && v > -ECHECS_MAX_PHOTO)) continue;
    const site = new URL(url).hostname;
    if (!files.has(site)) files.set(site, []);
    files.get(site).push([cle, url]);
  }

  await Promise.all([...files].map(async ([site, file]) => {
    const total = file.length;
    let vues = 0, deSuite = 0, dernier = "";
    let rates = [];
    const ouvrier = async () => {
      while (file.length && deSuite < ECHECS_MAX_SITE && Date.now() - debut < DUREE_MAX_MS) {
        const [cle, url] = file.shift();
        try {
          suivi[cle] = await analyser(await lirePhoto(url));
          vues++; deSuite = 0;
        } catch (err) {
          rates.push(cle); deSuite++; dernier = err.message;
        }
        await new Promise((r) => setTimeout(r, PAUSE_MS));
      }
    };
    await Promise.all(Array.from({ length: PAR_BOUTIQUE }, ouvrier));
    const bloque = deSuite >= ECHECS_MAX_SITE;
    // Site qui refuse le robot : ce n'est pas la faute des photos, on ne leur compte pas d'échec
    if (!bloque) for (const cle of rates) suivi[cle] = (typeof suivi[cle] === "number" ? suivi[cle] : 0) - 1;
    console.log(`${bloque ? "::warning::" : ""}${site} : ${vues} photo(s) analysée(s) sur ${total}, ${rates.length} échec(s)${dernier ? ` (${dernier})` : ""}${bloque ? ", site laissé jusqu'à demain" : ""}`);
  }));

  const trie = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
  const site = trie(Object.fromEntries(Object.entries(suivi).filter(([, v]) => Array.isArray(v))));
  await writeFile(FICHIER_SITE, JSON.stringify({ photos: site }) + "\n");
  await writeFile(FICHIER_SUIVI, JSON.stringify({ photos: trie(suivi) }) + "\n");
  console.log(`${photos.size} photos au catalogue, ${Object.keys(site).length} avec du blanc à retirer.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
