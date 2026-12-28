// RC Radar : fabrique une page par modèle vendu dans plusieurs boutiques.
//
// Lancé chaque nuit par .github/workflows/modeles.yml (gratuit, rien à installer).
// Pour l'essayer à la main : node scripts/generer-modeles.mjs
//
// Ce que fait le script :
//   1. il télécharge le catalogue du jour ;
//   2. il le nettoie et regroupe les boutiques avec rc-radar.js, donc exactement comme le site ;
//   3. il écrit modeles/<nom>.html pour chaque modèle retenu ;
//   4. il met à jour modeles/index.json (liens depuis les cartes) et sitemap.xml.
// Les avis cochés dans le Google Sheet « Avis » sont lus au passage et gardés dans modeles/avis.json.
// Il ne touche à aucun autre fichier du site.
//
// Réglages (nombre de boutiques, noms affichés) : scripts/modeles-reglages.json

import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const RACINE = process.env.RC_RACINE || join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://rc-radar.github.io/rc-radar/";
const DOSSIER = "modeles";
const FICHIER_SUIVI = "scripts/modeles-suivi.json";
const AUJOURDHUI = process.env.RC_AUJOURDHUI || new Date().toISOString().slice(0, 10);

const SECTIONS = {
  voiture: { page: "voitures-rc.html", nom: "Voitures RC", toutes: "Voir toutes les voitures RC", pret: "prêt à rouler" },
  moto: { page: "motos-rc.html", nom: "Motos RC", toutes: "Voir toutes les motos RC", pret: "prêt à rouler" },
  camion: { page: "camions-rc.html", nom: "Camions RC", toutes: "Voir tous les camions RC", pret: "prêt à rouler" },
  chantier: { page: "engins-rc.html", nom: "Engins de chantier RC", toutes: "Voir tous les engins de chantier RC", pret: "prêt à l'emploi" },
  avion: { page: "avions-rc.html", nom: "Avions RC", toutes: "Voir tous les avions RC", pret: "prêt à voler" },
  helicoptere: { page: "helicopteres-rc.html", nom: "Hélicoptères RC", toutes: "Voir tous les hélicoptères RC", pret: "prêt à voler" },
  drone: { page: "drones-fpv.html", nom: "Drones FPV", toutes: "Voir tous les drones", pret: "prêt à voler" },
  bateau: { page: "bateaux-rc.html", nom: "Bateaux RC", toutes: "Voir tous les bateaux RC", pret: "prêt à naviguer" }
};

const TYPES = {
  "Buggy": "un buggy", "Truggy": "un truggy", "Monster Truck": "un monster truck", "Crawler": "un crawler", "Short Course": "un short course",
  "Rallye": "une voiture de rallye", "Drift": "une voiture de drift", "Piste / Touring": "une voiture de piste",
  "Camion": "un camion", "Camion de course": "un camion de course", "Camion benne": "un camion benne", "Routier / Benne": "un camion routier",
  "Engin de chantier": "un engin de chantier", "Hélicoptère": "un hélicoptère", "Planeur / Motoplaneur": "un planeur", "Voilier": "un voilier",
  "Catamaran / Hydro": "un bateau de vitesse", "Offshore / Vitesse": "un bateau de vitesse", "Bateau": "un bateau"
};
const TYPES_PAR_SECTION = {
  voiture: "une voiture", moto: "une moto", camion: "un camion", chantier: "un engin de chantier",
  avion: "un avion", helicoptere: "un hélicoptère", drone: "un drone", bateau: "un bateau"
};

/* ---------- petits outils ---------- */

const chemin = (...p) => join(RACINE, ...p);
const lireJson = async (f, defaut) => (existsSync(chemin(f)) ? JSON.parse(await readFile(chemin(f), "utf8")) : defaut);
const e = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const prix = (n) => `${n.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d),)/g, "\u202f")}\u00a0€`;
const boutiques = (offres) => new Set(offres.map((o) => o.shop)).size;
const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const enSlug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
const joursEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const jour = (d) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
const heure = (d) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).format(d);
// Les photos Shopify existent en plusieurs tailles : on demande la bonne, la page s'ouvre plus vite
const photo = (url, largeur) => {
  try {
    const u = new URL(url);
    if (u.hostname === "cdn.shopify.com") u.searchParams.set("width", String(largeur));
    return u.href;
  } catch { return url; }
};

/* ---------- lecture du catalogue ---------- */

// Ouvre rc-radar.js hors du navigateur et récupère ses outils de nettoyage
async function chargerOutils() {
  let code = await readFile(chemin("rc-radar.js"), "utf8");
  if (!code.includes("__RC_EXPORT")) {
    // rc-radar.js remplacé par une version sans la porte d'entrée : on la rouvre ici
    const repere = 'if (document.readyState === "loading")';
    if (!code.includes(repere)) throw new Error("rc-radar.js a trop changé : outils du site introuvables");
    code = code.replace(repere, `window.__RC_EXPORT({ CatalogService, SearchEngine, ConfigStore, CATEGORY_PAGES, getDisplayTitle, buildOutboundLink }); return;\n  ${repere}`);
  }
  let outils = null;
  const window = { location: { origin: "https://rc-radar.github.io", pathname: "/rc-radar/", search: "", hash: "" }, __RC_EXPORT: (o) => { outils = o; } };
  const document = { body: { dataset: {} }, readyState: "loading", addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
  const contexte = vm.createContext({
    window, document, URL, URLSearchParams, console, setTimeout, clearTimeout,
    localStorage: { getItem: () => null, setItem() {} }
  });
  vm.runInContext(code, contexte, { filename: "rc-radar.js", timeout: 20000 });
  if (!outils) throw new Error("rc-radar.js n'a pas rendu ses outils");
  return outils;
}

async function telechargerCatalogue(outils) {
  if (process.env.RC_CATALOGUE) return JSON.parse(await readFile(process.env.RC_CATALOGUE, "utf8"));
  let erreur;
  for (let essai = 1; essai <= 4; essai++) {
    try {
      const res = await fetch(`${outils.ConfigStore.DEFAULT_API_URL}?action=catalog`, { signal: AbortSignal.timeout(90000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = JSON.parse(await res.text());
      if (!Array.isArray(data.models) || data.models.length === 0) throw new Error("catalogue vide");
      return data;
    } catch (err) {
      erreur = err;
      console.log(`Essai ${essai} : ${err.message}`);
      if (essai < 4) await new Promise((r) => setTimeout(r, essai * 15000));
    }
  }
  throw new Error(`Catalogue injoignable (${erreur.message}). Les pages en ligne restent comme elles sont.`);
}

/* ---------- avis des visiteurs ---------- */

// Avis cochés dans le Google Sheet, rangés par page. S'il ne répond pas, on garde ceux de la veille.
async function lireAvis(reglages) {
  const adresse = reglages.avis_adresse;
  if (!adresse) return new Map();
  let liste = null;
  for (let essai = 1; essai <= 3 && !liste; essai++) {
    try {
      const data = process.env.RC_AVIS ? JSON.parse(await readFile(process.env.RC_AVIS, "utf8"))
        : await (await fetch(adresse, { signal: AbortSignal.timeout(60000) })).json();
      if (data.ok !== true || !Array.isArray(data.avis)) throw new Error("réponse inattendue");
      liste = data.avis;
    } catch (err) {
      console.log(`Avis, essai ${essai} : ${err.message}`);
      if (essai < 3 && !process.env.RC_AVIS) await new Promise((r) => setTimeout(r, essai * 10000));
    }
  }
  if (liste) {
    liste = liste
      .map((a) => ({ id: String(a.id), modele: String(a.modele), note: Number(a.note), texte: String(a.texte).trim().slice(0, 600), nom: String(a.nom).trim().slice(0, 30), achat: String(a.achat), publie: String(a.publie) }))
      .filter((a) => [1, 2, 3, 4, 5].includes(a.note) && a.texte && a.nom && /^(Avant )?20\d\d$/.test(a.achat) && /^\d{4}-\d\d-\d\d$/.test(a.publie))
      .sort((a, b) => b.publie.localeCompare(a.publie) || a.id.localeCompare(b.id));
    await writeFile(chemin(DOSSIER, "avis.json"), `${JSON.stringify({ avis: liste }, null, 1)}\n`);
  } else {
    console.log("::warning::Avis injoignables : ceux de la veille restent en ligne.");
    liste = (await lireJson(`${DOSSIER}/avis.json`, { avis: [] })).avis;
  }
  const parPage = new Map();
  liste.forEach((a) => parPage.set(a.modele, [...(parPage.get(a.modele) || []), a]));
  return parPage;
}

const moyenne = (avis) => avis.reduce((t, a) => t + a.note, 0) / avis.length;
const noteTexte = (avis) => `${moyenne(avis).toFixed(1).replace(".", ",").replace(",0", "")} sur 5`;
const nbAvis = (avis) => `${avis.length} avis`;
const etoiles = (n) => `<span class="et" role="img" aria-label="${n} sur 5">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>`;

const ficheAvis = (a) => `<article><strong>${e(a.nom)}</strong> ${etoiles(a.note)}<p>${e(a.texte)}</p><p class="mu">Publié le ${a.publie.split("-").reverse().join("/")} · modèle acheté ${a.achat.startsWith("Avant") ? e(a.achat.toLowerCase()) : `en ${e(a.achat)}`}</p></article>`;

// Sans avis : une seule ligne à déplier. Avec avis : les deux derniers, les autres au clic.
function blocAvis(d) {
  if (!d.avisAdresse) return "";
  const { avis } = d;
  const an = Number(AUJOURDHUI.slice(0, 4));
  const suite = avis.slice(2);
  const liste = avis.length ? `<div class="tete"><h2>Avis des visiteurs</h2><span><span class="et" aria-hidden="true">★</span> <strong>${noteTexte(avis)}</strong> · ${nbAvis(avis)}</span></div>
${avis.slice(0, 2).map(ficheAvis).join("\n")}
${suite.length ? `<div id="avis-suite">${suite.map(ficheAvis).join("\n")}</div>\n<button type="button" class="btn" id="avis-plus" hidden>${suite.length > 1 ? `Voir les ${suite.length} autres avis` : "Voir l'autre avis"}</button>` : ""}
<p class="mu regle">Du plus récent au plus ancien. Avis relus avant publication, achat non vérifié, sans contrepartie. <a href="../#transparence">En savoir plus</a></p>
` : "";
  return `<section class="avis${avis.length ? " box" : ""}" id="avis" aria-label="Avis des visiteurs">
${liste}<details class="donner" hidden><summary>Vous avez ce modèle ? Donner votre avis</summary>
<form action="${e(d.avisAdresse)}" method="post"><input type="hidden" name="modele" value="${e(d.slug)}">
<fieldset><legend>Votre note</legend><div class="st">${[5, 4, 3, 2, 1].map((i) => `<input type="radio" name="note" id="note${i}" value="${i}" required><label for="note${i}"><span aria-hidden="true">★</span><span class="lu">${i} sur 5</span></label>`).join("")}</div></fieldset>
<label>Votre avis<textarea name="texte" rows="3" minlength="3" maxlength="600" required></textarea></label>
<div class="duo"><label>Prénom ou pseudo<input type="text" name="nom" maxlength="30" autocomplete="off" required></label><label>Acheté en<select name="achat" required><option value="">Choisir</option>${[an, an - 1, an - 2].map((x) => `<option>${x}</option>`).join("")}<option>Avant ${an - 2}</option></select></label></div>
<label class="lu" aria-hidden="true">Ne pas remplir<input type="text" name="site_web" tabindex="-1" autocomplete="off"></label>
<button class="btn">Envoyer</button><p class="mu">Relu avant publication. Aucun e-mail ni compte demandé. <a href="../#confidentialite">Confidentialité</a></p><p class="rate" role="alert"></p></form>
<p class="merci" role="status"></p></details></section>
`;
}

/* ---------- description d'un modèle ---------- */

function reference(m) {
  const trouve = (m._refs || []).map((r) => /^(?:TRX|TAM|HPI|T2M)(.+)$/.exec(r)).find(Boolean);
  return trouve ? trouve[1] : m.sku || "";
}

// Réglage écrit à la main pour ce modèle (nom affiché, type), retrouvé par sa référence
function reglageDe(m, table) {
  const cles = [reference(m), m.sku, ...(m._refs || [])].filter(Boolean).map((k) => k.toUpperCase());
  const cle = Object.keys(table || {}).find((k) => cles.includes(k.toUpperCase()));
  return cle ? table[cle] : null;
}

// « Traxxas Mini Slash 4x4 BL-2S RTR (Accu/Chargeur) 108164-1 » → « Traxxas Mini Slash 4x4 BL-2S »
function nomCourt(m, outils, reglages) {
  const choisi = reglageDe(m, reglages.noms);
  if (choisi) return choisi;
  const refs = [reference(m), m.sku].filter(Boolean).map((r) => r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  let nom = outils.getDisplayTitle(m)
    .replace(/\([^)]*\)/g, " ")
    .replace(new RegExp(`(?:^|\\s)(?:${refs.join("|") || "$^"})(?=\\s|$)`, "gi"), " ")
    .replace(/\b(?:TRX|ARA|LOS|AXI|PRB|HBZ|EFL|BLH|FTX|FMS)-?\d{3,}[\w-]*/g, " ")
    .replace(/(?<![\d.])1\s?[/:]\s?\d{1,3}(?:e|ème)?\b/g, " ")
    .replace(/\b(?:RTR|RTF|Readyset|KIT|Voiture RC|Hélicoptère RC|Avion RC|Bateau RC|Camion RC|Crawler RC)\b/gi, " ")
    .replace(/\s+[-–—|+](?=\s|$)/g, " ").replace(/\s{2,}/g, " ").trim();
  if (m.brand && !nom.toLowerCase().includes(m.brand.toLowerCase())) nom = `${m.brand} ${nom}`;
  return nom.length >= 5 ? nom : outils.getDisplayTitle(m);
}

function decrire(m, outils, reglages) {
  const section = outils.SearchEngine.sectionOf(m);
  const s = SECTIONS[section];
  const nom = nomCourt(m, outils, reglages);
  const ref = reference(m);
  const offres = m.offers.map((o) => ({ ...o, lien: outils.buildOutboundLink(o, {}) })).filter((o) => o.lien && o.priceKnown);
  if (!s || !nom || offres.length === 0) return null;

  // Prix annoncés : ceux qu'on peut acheter, sinon tous
  const achetables = offres.filter((o) => o.in_stock !== false);
  const tarifs = (achetables.length ? achetables : offres).map((o) => o.price_eur);
  const bas = Math.min(...tarifs), haut = Math.max(...tarifs);
  const nbBoutiques = boutiques(offres);
  const enStock = boutiques(offres.filter((o) => o.in_stock === true));
  const vues = new Map();
  m.offers.forEach((o) => { if (o.image_url && !vues.has(o.image_url)) vues.set(o.image_url, o.variant); });
  const images = (m._allImages || []).slice(0, 6).map((url) => ({ url, coloris: vues.get(url) || null }));
  return { m, section, s, nom, ref, offres, achetables, bas, haut, nbBoutiques, enStock, images, type: reglageDe(m, reglages.types) || TYPES[m.style] || TYPES_PAR_SECTION[section] };
}

const avecArticle = (d) => {
  if (/^[aeiouyéè]/i.test(d.nom)) return `L'${d.nom}`;
  return `${d.section === "moto" ? "La" : "Le"} ${d.nom}`;
};

function phrases(d, dateJour) {
  const { m, s } = d;
  const feminin = d.type.startsWith("une ");
  const traction = { "4WD": "à 4 roues motrices", "2WD": "à 2 roues motrices", "6WD": "à 6 roues motrices" }[m.drive];
  const moteur = { Brushless: "moteur brushless", Brushed: "moteur à charbons (brushed)", Thermique: "moteur thermique" }[m.motor];
  const detail = [traction, moteur ? (traction ? `et ${moteur}` : `à ${moteur}`) : ""].filter(Boolean).join(" ");
  const vitesse = m.speed_claim_kmh ? `, ${feminin ? "annoncée" : "annoncé"} à ${m.speed_claim_kmh} km/h` : "";
  const presentation = `${avecArticle(d)} est ${d.type} ${feminin ? "radiocommandée" : "radiocommandé"}${detail ? ` ${detail}` : ""}${vitesse}.`;
  const contenu = {
    ready: ` Ce modèle est livré ${s.pret}.`,
    kit: " Ce modèle est vendu en kit à monter.",
    bind: " Ce modèle est vendu presque prêt : une partie de l'équipement est à prévoir."
  }[m._kind] || "";

  const n = d.nbBoutiques;
  const ecart = d.haut - d.bas;
  const rond = Math.abs(ecart - Math.round(ecart)) < 0.005 ? `${Math.round(ecart)}\u00a0€` : `environ ${Math.round(ecart)}\u00a0€`;
  let tarif;
  if (d.enStock === 0 && d.achetables.length === 0) tarif = `${n > 1 ? `Les ${n} boutiques suivies sont` : "La boutique suivie est"} en rupture pour le moment. Dernier prix affiché : <strong>${prix(d.bas)}</strong>.`;
  else if (ecart < 0.005) tarif = `Au ${dateJour}, il est affiché à <strong>${prix(d.bas)}</strong>.`;
  else if (ecart < 1) tarif = `Au ${dateJour}, les prix se tiennent : de <strong>${prix(d.bas)} à ${prix(d.haut)}</strong> selon la boutique.`;
  else tarif = `Au ${dateJour}, il se trouve entre <strong>${prix(d.bas)} et ${prix(d.haut)}</strong> selon la boutique, soit ${rond} d'écart.`;
  let stock = "";
  if (d.enStock > 0 && n > 1) {
    if (d.enStock === n) stock = ` Les ${n} boutiques l'ont en stock.`;
    else if (d.enStock === 1) stock = ` Une seule boutique sur ${n} l'a en stock.`;
    else stock = ` ${d.enStock} boutiques sur ${n} l'ont en stock.`;
  }
  return { presentation: presentation + contenu, tarif: tarif + stock };
}

function caracteristiques(d) {
  const { m } = d;
  // Le relevé met « Débutant » par défaut : on ne le reprend pas pour un kit, un thermique ou un modèle très rapide
  const niveauFiable = m.level && !(m.level === "Débutant" && (m._kind !== "ready" || m.motor === "Thermique" || (m.speed_claim_kmh || 0) >= 80));
  const mini = /\bmini (slash|xrt|maxx)\b/i.test(d.nom) && m.brand === "Traxxas";
  return [
    ["Marque", m.brand],
    ["Référence", d.ref],
    ["Échelle", m.scale && mini ? `Mini (${m.scale})` : m.scale],
    ["Taille", m.size_mm ? `${m.size_mm} mm` : null],
    ["Motorisation", m.motor],
    ["Transmission", m.drive],
    ["Vitesse annoncée", m.speed_claim_kmh ? `${m.speed_claim_kmh} km/h${m.speed_condition ? ` (${m.speed_condition})` : ""}` : null],
    ["Autonomie", m.autonomy_min ? `${m.autonomy_min} min` : null],
    ["Batterie compatible", m.battery_type],
    ["Étanche", m.waterproof === true ? "Oui (Waterproof)" : m.waterproof === false ? "Non" : null],
    ["Niveau conseillé", niveauFiable ? m.level : null]
  ].filter((l) => l[1]);
}

// Une ligne par boutique. Un coloris vendu à un autre prix garde sa propre ligne.
function lignesOffres(offres) {
  const lignes = new Map();
  offres.forEach((o) => {
    const cle = [o.shop, o.price_eur, o.hasDiscount ? o.old_price_eur : "", o.in_stock].join("|");
    if (!lignes.has(cle)) lignes.set(cle, []);
    if (!lignes.get(cle).some((x) => x.lien === o.lien)) lignes.get(cle).push(o);
  });
  const ordre = [...new Set(offres.map((o) => o.shop))];
  return [...lignes.values()].sort((a, b) => ordre.indexOf(a[0].shop) - ordre.indexOf(b[0].shop));
}

function livraison(o) {
  const note = o.shipping_note || "";
  if (o.shipping_eur === 0) return /^offerte/i.test(note) ? `Livraison ${note.charAt(0).toLowerCase()}${note.slice(1)}` : `Livraison offerte${note ? ` · ${note}` : ""}`;
  if (o.shipping_eur) return `Livraison : ${prix(o.shipping_eur)}${note ? ` · ${note}` : ""}`;
  return `Frais de port à vérifier${note ? ` · ${note}` : ""}`;
}

const SORTANT = 'target="_blank" rel="nofollow noopener noreferrer"';
const etatStock = (o) => (o.in_stock === true ? '<span class="ok">En stock</span>' : `<span class="no">${o.in_stock === false ? "Rupture" : "Stock à vérifier"}</span>`);
const enPromo = (o) => o.hasDiscount && o.in_stock !== false;

function blocOffre(groupe, plusieursLignes) {
  const o = groupe[0];
  let coloris = "";
  if (groupe.length > 1) {
    // Chaque version garde son lien, même quand la boutique n'écrit pas la couleur dans le titre
    const deja = new Map();
    const rangees = [...groupe.filter((x) => x.variant), ...groupe.filter((x) => !x.variant)];
    coloris = `<br>${rangees[0].variant ? "Coloris" : "Versions"} : ${rangees.map((x) => {
      const mot = x.variant || (rangees[0].variant ? "autre version" : "version");
      const n = (deja.get(mot) || 0) + 1;
      deja.set(mot, n);
      return `<a href="${e(x.lien)}" ${SORTANT}>${e(mot)}${n > 1 || mot === "version" ? ` ${n}` : ""}</a>`;
    }).join(", ")}`;
  } else if (o.variant && plusieursLignes) coloris = `<br>Coloris : ${e(o.variant)}`;
  return `<div class="of"><div><h3>${e(o.shop)} · ${etatStock(o)}</h3><p class="mu">${e(livraison(o))}${coloris}</p></div><div class="p"><span class="price">${enPromo(o) ? `<span class="promo">${prix(o.price_eur)}</span>` : prix(o.price_eur)}</span>${enPromo(o) ? `<s>${prix(o.old_price_eur)}</s>` : ""}</div><a class="btn" href="${e(o.lien)}" ${SORTANT}>Voir chez ${e(o.shop)} ↗</a></div>`;
}

function coffret(d) {
  const o = d.offres[0];
  const badge = (val, nom, fin) => (val === true ? `<span class="oui">✓ ${nom} ${fin}</span>` : val === false ? `<span class="non">✕ ${nom} non ${fin}</span>` : `<span class="flou">${nom} : à vérifier</span>`);
  return badge(o.battery_included, "Batterie", "incluse") + badge(o.charger_included, "Chargeur", "inclus") + badge(o.remote_included, "Télécommande", "incluse");
}

/* ---------- modèles proches ---------- */

function ressemblance(x, d) {
  let note = 0;
  if (x.section === d.section) note += 5;
  if (x.m.style === d.m.style) note += 3;
  if (x.m.scale && x.m.scale === d.m.scale) note += 2;
  if (x.m.motor === d.m.motor) note += 1;
  if (x.m._kind === d.m._kind) note += 1;
  return note - Math.min(4, Math.abs(Math.log(x.bas / d.bas)) * 4);
}

// Trois modèles proches par page, et chaque page citée au moins une fois : Google suit ces liens
function relier(toutes) {
  const parRessemblance = (d, liste) => liste
    .filter((x) => x !== d && x.m.category === d.m.category)
    .sort((a, b) => ressemblance(b, d) - ressemblance(a, d) || a.slug.localeCompare(b.slug));
  const voisins = new Map(toutes.map((d) => [d, parRessemblance(d, toutes).slice(0, 3)]));
  const citations = (x) => toutes.filter((d) => voisins.get(d).includes(x)).length;
  toutes.filter((x) => citations(x) === 0).forEach((oubliee) => {
    const hote = parRessemblance(oubliee, toutes).find((d) => {
      const l = voisins.get(d);
      return l.length < 3 || citations(l[2]) > 1;
    });
    if (hote) voisins.set(hote, [...voisins.get(hote).slice(0, 2), oubliee]);
  });
  return voisins;
}

/* ---------- pages HTML ---------- */

const POLICES = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;1,800&amp;family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@600&amp;display=swap">';

const ENTETE = `<header>
<a class="logo" href="../" aria-label="RC Radar, retour à l'accueil"><img src="../logo.svg" alt="RC Radar" width="187" height="44"></a>
<span class="tag">Comparateur modélisme RC</span>
<a class="nav" href="../"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5L12 4l9 7.5M5.5 10v10h13V10"/></svg><span>Accueil</span></a>
<a class="nav" href="../guide-choisir-vehicule-rc.html">Guide<span class="plus">&nbsp;d'achat</span></a>
</header>`;

const RADAR = '<svg class="radar" viewBox="0 0 600 280" fill="none" aria-hidden="true"><g stroke="#1D4ED8" stroke-width="22"><circle cx="470" cy="70" r="80"/><circle cx="470" cy="70" r="150" opacity=".6"/><circle cx="470" cy="70" r="220" opacity=".32"/><circle cx="470" cy="70" r="290" opacity=".15"/></g><circle cx="470" cy="70" r="24" fill="#FACC15"/></svg>';

const PIED = `<footer>
<p>RC Radar compare les prix du modélisme radiocommandé dans des boutiques en France et en Europe : voitures, camions, motos, drones, avions, hélicoptères, bateaux et engins de chantier. Gratuit et indépendant.</p>
<nav aria-label="Catégories RC">${Object.values(SECTIONS).map((s) => `<a href="../${s.page}">${s.nom}</a>`).join("")}<a href="../pieces-rc.html">Pièces et accessoires</a><a href="../promos-rc.html">Promos</a></nav>
<nav aria-label="Informations"><a href="../#a-propos">À propos</a><a href="../#mentions">Mentions légales</a><a href="../#confidentialite">Confidentialité</a><a href="../#transparence">Transparence</a></nav>
</footer>`;

const enJson = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

function tete({ titre, description, slug, extra = "" }) {
  const url = `${SITE}${DOSSIER}/${slug}.html`;
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titre)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" href="../favicon.png?v=2">
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="RC Radar">
<meta property="og:url" content="${url}"><meta property="og:title" content="${e(titre)}"><meta property="og:description" content="${e(description)}">
<meta property="og:image" content="${SITE}partage.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Logo RC Radar">
<meta name="twitter:card" content="summary_large_image">
${POLICES}
<link rel="stylesheet" href="modele.css">
${extra}</head>`;
}

const carteModele = (x) => `<a class="card" href="${x.slug}.html"><div class="im">${x.images[0] ? `<img src="${e(photo(x.images[0].url, 400))}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}</div><div><h3>${e(x.nom)}</h3><span class="price">${enPromo(x.offres[0]) ? `<span class="promo">${prix(x.offres[0].price_eur)}</span>` : prix(x.offres[0].price_eur)}</span><span class="mu">${x.nbBoutiques > 1 ? `${x.nbBoutiques} boutiques comparées` : e(x.offres[0].shop)}</span></div></a>`;

const blocProches = (d, liste) => `<section class="suite"><h2>Modèles proches</h2>${liste.length ? `<div class="near">${liste.map(carteModele).join("")}</div>` : ""}<p class="tous"><a href="../${d.s.page}">${d.s.toutes}</a></p></section>`;

function pageModele(d, voisins, dateJour, dateHeure) {
  const { m, s, nom, ref, offres } = d;
  const n = d.nbBoutiques;
  const meilleure = offres[0];
  const court = n > 1 ? `${nom} : prix dans ${n} boutiques en France et en Europe` : `${nom} : prix et stock en boutique`;
  const titre = court.length <= 65 ? `${court} — RC Radar` : court;
  const fourchette = d.bas === d.haut ? `à ${prix(d.bas)}` : `de ${prix(d.bas)} à ${prix(d.haut)}`;
  const description = `${nom}${ref ? ` (${ref})` : ""} : ${fourchette} ${n > 1 ? `dans ${n} boutiques en France et en Europe` : "en boutique"}. Comparez prix, stock et livraison.`;
  const textes = phrases(d, dateJour);
  const nbColoris = new Set(m.offers.map((o) => o.variant).filter(Boolean)).size;
  const lignes = lignesOffres(offres);
  const url = `${SITE}${DOSSIER}/${d.slug}.html`;

  const donnees = [{
    "@context": "https://schema.org", "@type": "Product", name: nom, url,
    // La note n'existe que si de vrais avis sont affichés sur la page
    ...(d.avisAdresse && d.avis.length ? {
      aggregateRating: { "@type": "AggregateRating", ratingValue: moyenne(d.avis).toFixed(1), reviewCount: d.avis.length, bestRating: 5, worstRating: 1 },
      review: d.avis.map((a) => ({ "@type": "Review", author: { "@type": "Person", name: a.nom }, datePublished: a.publie, reviewBody: a.texte, reviewRating: { "@type": "Rating", ratingValue: a.note, bestRating: 5, worstRating: 1 } }))
    } : {}),
    description: textes.presentation,
    ...(ref ? { mpn: ref } : {}),
    ...(m.brand ? { brand: { "@type": "Brand", name: m.brand } } : {}),
    ...(d.images.length ? { image: d.images.slice(0, 3).map((i) => i.url) } : {}),
    offers: {
      "@type": "AggregateOffer", priceCurrency: "EUR", lowPrice: d.bas.toFixed(2), highPrice: d.haut.toFixed(2), offerCount: n,
      // Stock non communiqué par les boutiques : on ne promet rien
      ...(d.enStock > 0 ? { availability: "https://schema.org/InStock" } : d.achetables.length ? {} : { availability: "https://schema.org/OutOfStock" })
    }
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil RC Radar", item: SITE },
      { "@type": "ListItem", position: 2, name: s.nom, item: SITE + s.page },
      { "@type": "ListItem", position: 3, name: nom, item: url }
    ]
  }];

  const vignettes = d.images.length > 1 ? `<div class="th">${d.images.map((img, i) => `<button type="button" data-photo="${e(photo(img.url, 900))}" aria-pressed="${i === 0}" aria-label="Photo ${i + 1}${img.coloris ? `, coloris ${e(img.coloris)}` : ""}"><img src="${e(photo(img.url, 140))}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`).join("")}</div>` : "";

  return `${tete({ titre, description, slug: d.slug, extra: donnees.map((x) => `<script type="application/ld+json">${enJson(x)}</script>\n`).join("") })}
<body>
${ENTETE}
<div class="band">${RADAR}
<nav aria-label="Fil d'Ariane"><a href="../">Accueil RC Radar</a> › <a href="../${s.page}">${s.nom}</a> › <span aria-current="page">${e(nom)}</span></nav>
<h1>${e(nom)}</h1>
<p>${[ref ? `Réf. ${e(ref)}` : "", n > 1 ? `${n} boutiques comparées` : e(meilleure.shop), nbColoris > 1 ? `${nbColoris} coloris` : ""].filter(Boolean).join(" · ")}</p>${d.avisAdresse && d.avis.length ? `\n<a class="avis-note" href="#avis"><span class="et" aria-hidden="true">★</span> ${noteTexte(d.avis)} · ${nbAvis(d.avis)}</a>` : ""}
</div>
<main>
<div class="top">
<section class="box ph" aria-label="Photos"><div class="big">${d.images[0] ? `<img id="photo" src="${e(photo(d.images[0].url, 900))}" alt="${e(nom)}" referrerpolicy="no-referrer" fetchpriority="high">` : '<span class="mu">Photo non disponible</span>'}</div>${vignettes}</section>
<section class="box best" aria-label="Meilleure offre"><span class="pill">${n > 1 ? "Meilleure offre" : "Offre suivie"}</span>
<div><span class="price">${enPromo(meilleure) ? `<span class="promo">${prix(meilleure.price_eur)}</span>` : prix(meilleure.price_eur)}</span>${enPromo(meilleure) ? `<s>${prix(meilleure.old_price_eur)}</s>` : ""}</div>
<div>${etatStock(meilleure).replace("</span>", ` chez ${e(meilleure.shop)}</span>`)}</div>
<p class="mu">${e(livraison(meilleure))}</p>
<a class="btn" href="${e(meilleure.lien)}" ${SORTANT}>Voir l'offre chez ${e(meilleure.shop)} ↗</a>
<p class="mu">Prix relevés le ${dateHeure}</p></section>
</div>
<section class="box"><h2>Offres des boutiques</h2>
${lignes.map((g) => blocOffre(g, lignes.filter((x) => x[0].shop === g[0].shop).length > 1)).join("\n")}
</section>
<div class="two">
<section class="box"><h2>En bref</h2><p class="txt">${e(textes.presentation)}</p><p class="txt">${textes.tarif}</p>
<h2 class="sous">Contenu du coffret</h2>${{ kit: '<p class="mu">Kit à monter</p>', bind: '<p class="mu">Presque prêt : équipement à prévoir</p>', unknown: '<p class="mu">Contenu à vérifier chez la boutique</p>' }[m._kind] || ""}<div class="eq">${coffret(d)}</div></section>
<section class="box"><h2>Caractéristiques techniques</h2><dl>${caracteristiques(d).map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join("")}</dl></section>
</div>
${blocAvis(d)}${blocProches(d, voisins)}
</main>
${PIED}
<script src="modele.js" defer></script>
</body>
</html>
`;
}

// Modèle disparu des boutiques : la page prévient, sort de Google, puis s'efface au bout d'un mois
function pageRetiree(p, voisins) {
  const s = SECTIONS[p.section] || SECTIONS.voiture;
  return `${tete({ titre: `${p.nom} : plus en vente — RC Radar`, description: `${p.nom} n'est plus proposé par les boutiques suivies par RC Radar.`, slug: p.slug, extra: '<meta name="robots" content="noindex">\n' })}
<body>
${ENTETE}
<div class="band">${RADAR}
<nav aria-label="Fil d'Ariane"><a href="../">Accueil RC Radar</a> › <a href="../${s.page}">${s.nom}</a> › <span aria-current="page">${e(p.nom)}</span></nav>
<h1>${e(p.nom)}</h1><p>Ce modèle n'est plus proposé par les boutiques suivies.</p></div>
<main>${blocProches({ s }, voisins)}</main>
${PIED}
</body>
</html>
`;
}

/* ---------- plan du site ---------- */

async function mettreAJourSitemap(pages) {
  const actuel = await readFile(chemin("sitemap.xml"), "utf8");
  const blocs = (actuel.match(/<url>[\s\S]*?<\/url>/g) || []).filter((b) => !b.includes(`/${DOSSIER}/`));
  if (blocs.length === 0) throw new Error("sitemap.xml illisible");
  const nouveaux = pages.map((p) => `<url>\n    <loc>${SITE}${DOSSIER}/${p.slug}.html</loc>\n    <lastmod>${p.modifie}</lastmod>\n  </url>`);
  await writeFile(chemin("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...blocs, ...nouveaux].map((b) => `  ${b}`).join("\n")}\n</urlset>\n`);
}

/* ---------- déroulé ---------- */

async function main() {
  const reglages = await lireJson("scripts/modeles-reglages.json", {});
  const seuil = reglages.boutiques_minimum || 3;
  const maximum = reglages.pages_maximum || 100;
  const suivi = await lireJson(FICHIER_SUIVI, { modeles_catalogue: 0, pages: [] });
  const outils = await chargerOutils();
  const brut = await telechargerCatalogue(outils);
  const modeles = outils.CatalogService.sanitizeModels(brut.models);

  // Relevé de nuit incomplet : on garde les pages d'hier plutôt que d'en retirer à tort
  if (modeles.length < 0.7 * (suivi.modeles_catalogue || 0)) {
    throw new Error(`Catalogue anormalement petit (${modeles.length} modèles, ${suivi.modeles_catalogue} la dernière fois). Rien n'a été changé.`);
  }
  const maj = new Date(outils.CatalogService.extractCatalogDate(brut, brut.models));
  const dateJour = jour(maj);
  const dateHeure = `${dateJour} à ${heure(maj)}`;

  const eligible = (m) => ["ready", "kit", "bind", "unknown"].includes(m._kind);
  const vendables = modeles.filter(eligible);
  const parId = new Map(), parRef = new Map();
  vendables.forEach((m) => {
    [m.id, ...(m._ids || [])].forEach((id) => parId.set(id, m));
    m._refs.forEach((r) => { if (!parRef.has(`${m._kind}|${r}`)) parRef.set(`${m._kind}|${r}`, m); });
  });

  // 1. Pages déjà en ligne : elles gardent leur adresse tant que le modèle existe, même avec moins de boutiques
  const pris = new Map();
  const pages = [];
  for (const p of suivi.pages) {
    const m = p.ids.map((id) => parId.get(id)).find(Boolean) || p.refs.map((r) => parRef.get(`${p.nature}|${r}`)).find(Boolean);
    const d = m && !pris.has(m) ? decrire(m, outils, reglages) : null;
    if (d) {
      pris.set(m, p.slug);
      pages.push({ ...p, d: Object.assign(d, { slug: p.slug }) });
    } else pages.push({ ...p, d: null });
  }

  // 2. Nouveaux modèles vendus dans assez de boutiques
  const slugs = new Set(pages.map((p) => p.slug));
  const nouveaux = vendables
    .filter((m) => !pris.has(m) && boutiques(m.offers) >= seuil)
    .sort((a, b) => boutiques(b.offers) - boutiques(a.offers));
  for (const m of nouveaux) {
    if (pages.filter((p) => p.d).length >= maximum) break;
    const d = decrire(m, outils, reglages);
    if (!d || d.nbBoutiques < seuil) continue;
    const base = enSlug(d.nom);
    const refSlug = enSlug(d.ref);
    const numero = refSlug.replace(/^(?:mx|los|ftx|ara|hbp|c)-?/, "");
    let slug = refSlug && !base.includes(numero) ? `${base}-${refSlug}` : base;
    for (let i = 2; slugs.has(slug); i++) slug = `${base}-${refSlug || "modele"}-${i}`;
    slugs.add(slug);
    pages.push({ slug, cree: AUJOURDHUI, d: Object.assign(d, { slug }) });
  }

  const actives = pages.filter((p) => p.d);
  const descriptions = actives.map((p) => p.d);
  await mkdir(chemin(DOSSIER), { recursive: true });
  const avisParPage = await lireAvis(reglages);
  descriptions.forEach((d) => Object.assign(d, { avis: avisParPage.get(d.slug) || [], avisAdresse: reglages.avis_adresse || "" }));

  // 3. Écriture
  const nouveauSuivi = [];
  const voisinages = relier(descriptions);
  let ecrites = 0, retirees = 0, effacees = 0;
  for (const p of pages) {
    const fichier = chemin(DOSSIER, `${p.slug}.html`);
    if (p.d) {
      const voisins = voisinages.get(p.d);
      // La date du relevé change chaque nuit : seule une vraie nouveauté (prix, stock, texte) compte pour Google
      const empreinte = createHash("sha256").update(pageModele(p.d, voisins, "JOUR", "HEURE")).digest("hex").slice(0, 16);
      await writeFile(fichier, pageModele(p.d, voisins, dateJour, dateHeure));
      ecrites++;
      nouveauSuivi.push({
        slug: p.slug, nom: p.d.nom, section: p.d.section, nature: p.d.m._kind,
        ids: [...new Set([p.d.m.id, ...(p.d.m._ids || [])])], refs: p.d.m._refs,
        cree: p.cree, modifie: p.empreinte === empreinte ? p.modifie : AUJOURDHUI, empreinte, vu: AUJOURDHUI
      });
      continue;
    }
    const absence = joursEntre(p.vu, AUJOURDHUI);
    const { d, ...reste } = p;
    if (absence < 3) nouveauSuivi.push(reste); // peut-être un simple raté du relevé : on attend
    else if (absence < 33) {
      const semblables = descriptions.filter((x) => x.section === p.section).slice(0, 3);
      await writeFile(fichier, pageRetiree(p, semblables));
      nouveauSuivi.push({ ...reste, retiree: true });
      retirees++;
    } else {
      await rm(fichier, { force: true });
      effacees++;
    }
  }

  // 4. Liens pour le site, plan du site, mémoire du robot
  const enLigne = nouveauSuivi.filter((p) => !p.retiree);
  const liens = {};
  enLigne.forEach((p) => p.ids.forEach((id) => { liens[id] = p.slug; }));
  await writeFile(chemin(DOSSIER, "index.json"), `${JSON.stringify({ pages: liens }, null, 1)}\n`);
  await mettreAJourSitemap(enLigne);
  await writeFile(chemin(FICHIER_SUIVI), `${JSON.stringify({ modeles_catalogue: modeles.length, pages: nouveauSuivi }, null, 1)}\n`);

  console.log(`${ecrites} pages à jour (relevé du ${dateHeure}), ${nouveauSuivi.filter((p) => p.cree === AUJOURDHUI).length} créées aujourd'hui, ${retirees} retirées, ${effacees} effacées.`);
}

main().catch((err) => {
  console.error(`ERREUR : ${err.message}`);
  process.exit(1);
});
