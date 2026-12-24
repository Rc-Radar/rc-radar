/* RC Radar : pièces et accessoires.
   Chargé par la page pieces-rc.html, et par l'accueil seulement quand on y cherche une pièce.
   S'appuie sur les outils communs exposés par rc-radar.js (window.RcRadar). */
(function () {
  "use strict";
  if (window.RcPieces || !window.RcRadar) return;

  const R = window.RcRadar;
  const { escapeHtml, formatPrice, formatCount, formatDateTimeFr, normalizeText, matchesToken, searchKeys, ConfigStore } = R;
  const NO_VALUE = "__AUCUN__";
  const PAGE_SIZE = window.matchMedia && window.matchMedia("(min-width: 768px)").matches ? 48 : 24;

  /* ======================================================================
     1. FAMILLES, FILTRES ET LIBELLÉS
     ====================================================================== */
  const ICONS = {
    batteries: '<rect x="8" y="16" width="30" height="18" rx="3"/><path d="M38 21h4v8h-4M16 21v8M22 21v8"/>',
    carburant: '<path d="M12 15v24a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3V19l-8-9H19"/><path d="M10 10h9v5h-9zM18 23l14 13M32 23L18 36"/>',
    thermique: '<path d="M13 10h24v5H13zM13 19h24M13 24h24M15 15v14h20V15"/><path d="M18 29v11h14V29M25 10V5"/><circle cx="25" cy="35" r="3"/>',
    huiles: '<path d="M25 8c7 10 11 15 11 21a11 11 0 0 1-22 0c0-6 4-11 11-21z"/><path d="M20 30a5 5 0 0 0 5 5"/>',
    electrique: '<rect x="8" y="15" width="26" height="20" rx="3"/><path d="M34 25h9M14 15v20M20 15v20"/>',
    radio: '<rect x="10" y="20" width="30" height="20" rx="4"/><path d="M31 20l5-12"/><circle cx="19" cy="30" r="4"/><circle cx="32" cy="30" r="4"/>',
    pneus: '<circle cx="25" cy="25" r="17"/><circle cx="25" cy="25" r="8"/><path d="M25 8v9M25 33v9M8 25h9M33 25h9"/>',
    carrosseries: '<path d="M6 32v-7l7-2 6-8h13l6 8 6 2v7zM19 15v8M13 23h25"/><circle cx="15" cy="33" r="4"/><circle cx="36" cy="33" r="4"/>'
  };

  // main : filtres toujours visibles ; more : derrière « Plus de filtres »
  const FAMILIES = {
    batteries: { label: "Batteries et chargeurs", hint: "LiPo, NiMH, chargeurs", tint: "#FAE08A", main: ["sub", "tech", "cell", "cap", "chg", "watt"], more: ["plug", "use"] },
    carburant: { label: "Carburant et accessoires", hint: "Carburant, pipettes, filtres", tint: "#F8C5BA", main: ["sub", "nitro", "vol"], more: [] },
    thermique: { label: "Moteurs thermiques", hint: "Moteurs, bougies, démarrage", tint: "#E2D2BC", main: ["sub", "cc", "heat", "plugtype"], more: [] },
    huiles: { label: "Huiles et graisses", hint: "Amortisseurs, différentiels", tint: "#CFE0B4", main: ["sub", "visc"], more: [] },
    electrique: { label: "Moteurs électriques", hint: "Brushed, brushless, variateurs", tint: "#BBDAF3", main: ["sub", "tech", "scale"], more: ["kv", "amp"] },
    radio: { label: "Radios et servos", hint: "Radios, récepteurs, servos", tint: "#E2D2BC", main: ["sub", "ch", "kg", "size"], more: ["use", "rx", "water", "spline"] },
    pneus: { label: "Pneus et jantes", hint: "Tout-terrain, piste, drift", tint: "#CFE0B4", main: ["sub", "scale", "veh"], more: [] },
    carrosseries: { label: "Carrosseries", hint: "Peintes ou à peindre", tint: "#FAE08A", main: ["scale", "veh", "paint"], more: ["width"] }
  };
  const FAMILY_KEYS = Object.keys(FAMILIES);

  // [titre du filtre, « tout », libellé court pour les étiquettes]
  const FIELDS = {
    sub: ["Type", "Tous les types"],
    price: ["Prix", "Tous les prix"],
    tech: ["Technologie", "Toutes"],
    cell: ["Éléments ou tension", "Tous"],
    cap: ["Capacité", "Toutes les capacités"],
    plug: ["Prise", "Toutes les prises"],
    use: ["Usage", "Tous les usages"],
    chg: ["Genre de chargeur", "Tous"],
    watt: ["Puissance", "Toutes"],
    nitro: ["Taux de nitro", "Tous"],
    vol: ["Contenance", "Toutes"],
    cc: ["Cylindrée", "Toutes"],
    heat: ["Température de la bougie", "Toutes"],
    plugtype: ["Genre de bougie", "Tous"],
    visc: ["Viscosité", "Toutes"],
    scale: ["Échelle", "Toutes les échelles"],
    kv: ["Régime (kV)", "Tous"],
    amp: ["Intensité du variateur", "Toutes"],
    ch: ["Nombre de voies", "Tous"],
    kg: ["Force du servo", "Toutes"],
    size: ["Format du servo", "Tous"],
    rx: ["Récepteur fourni", "Tous"],
    water: ["Étanche", "Tous"],
    spline: ["Cannelures", "Toutes"],
    veh: ["Type de véhicule", "Tous"],
    paint: ["Finition", "Toutes"],
    width: ["Largeur", "Toutes"],
    brand: ["Marque", "Toutes les marques"],
    shop: ["Boutique", "Toutes les boutiques"]
  };
  const FAMILY_FIELD_LABELS = { huiles: { sub: "Usage" }, electrique: { tech: "Motorisation" } };

  const BUCKETS = {
    price: [["0_10", "Moins de 10 €", 0, 10], ["10_25", "10 € à 24,99 €", 10, 25], ["25_50", "25 € à 49,99 €", 25, 50], ["50_100", "50 € à 99,99 €", 50, 100], ["100_200", "100 € à 199,99 €", 100, 200], ["200_400", "200 € à 399,99 €", 200, 400], ["400_", "400 € et plus", 400, Infinity]],
    cap: [["0", "Moins de 1 000 mAh", 0, 1000], ["1000", "1 000 à 1 999 mAh", 1000, 2000], ["2000", "2 000 à 2 999 mAh", 2000, 3000], ["3000", "3 000 à 3 999 mAh", 3000, 4000], ["4000", "4 000 à 4 999 mAh", 4000, 5000], ["5000", "5 000 à 5 999 mAh", 5000, 6000], ["6000", "6 000 mAh et plus", 6000, Infinity]],
    watt: [["0", "Moins de 50 W", 0, 50], ["50", "50 à 99 W", 50, 100], ["100", "100 à 199 W", 100, 200], ["200", "200 à 399 W", 200, 400], ["400", "400 W et plus", 400, Infinity]]
  };

  // Caractéristiques écrites sous le titre des fiches, dans cet ordre
  const SPEC_ORDER = ["tech", "cell", "cap", "watt", "plug", "nitro", "vol", "cc", "heat", "visc", "scale", "veh", "kv", "amp", "ch", "kg", "size", "paint", "width"];

  const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
  const fieldLabel = (family, key) => (FAMILY_FIELD_LABELS[family] && FAMILY_FIELD_LABELS[family][key]) || FIELDS[key][0];

  function valueLabel(key, value) {
    if (value === NO_VALUE) return "Non précisé";
    const b = BUCKETS[key] && BUCKETS[key].find((x) => x[0] === value);
    return b ? b[1] : value;
  }

  function showSpec(key, raw) {
    const vals = list(raw);
    if (!vals.length) return "";
    const unit = key === "cap" ? " mAh" : key === "watt" ? " W" : "";
    if (vals.length > 3) return `${vals.length} choix`;
    return vals.map((v) => (unit ? formatCount(v) + unit : String(v))).join(" ou ");
  }

  // « Moins de… » d'abord, puis l'ordre des nombres (1/5 avant 1/10, 2S avant 3S), puis l'alphabet
  function rankOf(label) {
    if (/^Moins/.test(label)) return -1;
    const scale = /^1\/(\d+)/.exec(label);
    if (scale) return Number(scale[1]);
    const n = /\d+(?:,\d+)?/.exec(String(label).replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g, "$1"));
    return n ? parseFloat(n[0].replace(",", ".")) + (/V$/.test(label) ? 100 : 0) : 1e9;
  }

  /* ======================================================================
     2. CHARGEMENT D'UNE FAMILLE À LA FOIS
     ====================================================================== */
  const store = {}; // famille -> { status: "loading" | "ready" | "failed", items, updatedAt }
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => fn());

  const Disk = {
    open() {
      return new Promise((resolve) => {
        let done = false;
        const end = (v) => { if (!done) { done = true; resolve(v); } };
        setTimeout(() => end(null), 1500);
        try {
          const rq = window.indexedDB.open("rc_radar_pieces_db", 1);
          rq.onupgradeneeded = () => { try { rq.result.createObjectStore("familles"); } catch (_e) {} };
          rq.onsuccess = () => end(rq.result);
          rq.onerror = rq.onblocked = () => end(null);
        } catch (_e) { end(null); }
      });
    },
    async get(key) {
      const db = await this.open();
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const rq = db.transaction("familles", "readonly").objectStore("familles").get(key);
          rq.onsuccess = () => { resolve(rq.result || null); db.close(); };
          rq.onerror = () => { resolve(null); db.close(); };
        } catch (_e) { resolve(null); }
      });
    },
    async put(key, value) {
      const db = await this.open();
      if (!db) return;
      try {
        const tx = db.transaction("familles", "readwrite");
        tx.objectStore("familles").put(value, key);
        tx.oncomplete = tx.onerror = tx.onabort = () => db.close();
      } catch (_e) {}
    }
  };

  function readPayload(data, family) {
    if (!data || !Array.isArray(data.items) || !Array.isArray(data.shops)) return null;
    const items = [];
    data.items.forEach((raw) => {
      if (!raw || !raw.t || !Array.isArray(raw.o)) return;
      const offers = raw.o.map((o) => {
        const shop = data.shops[o[0]];
        if (!shop || !(o[1] > 0)) return null;
        const url = ConfigStore.isAllowedStoreUrl(/^https:/.test(o[4]) ? o[4] : shop[1] + o[4], shop[0]);
        if (!url) return null;
        let img = String(o[5] || "");
        if (img.charAt(0) === "~") img = `${data.img}${img.slice(1)}?width=360`;
        else if (img.charAt(0) === "/") img = shop[1] + img;
        const off = o[2] > o[1] + 0.5 ? Math.round((1 - o[1] / o[2]) * 100) : 0;
        return {
          shop: shop[0], url, price_eur: o[1], priceKnown: true, image_url: ConfigStore.isAllowedImageUrl(img, url),
          in_stock: o[3] === 1 ? true : o[3] === 0 ? false : null, versions: o[6] === 1, date: o[7] || null,
          old_price_eur: off > 0 ? o[2] : null, discountPct: off, stockRank: o[3] === 1 ? 0 : o[3] === 0 ? 2 : 1
        };
      }).filter(Boolean).sort((a, b) => a.stockRank - b.stockRank || a.price_eur - b.price_eur);
      if (!offers.length) return;
      const attrs = raw.a || {};
      const words = [raw.t, raw.b, raw.r, raw.s, Object.keys(attrs).map((k) => list(attrs[k]).map((v) => `${v}${k === "cap" ? "mah" : k === "watt" ? "w" : ""}`).join(" ")).join(" ")];
      items.push(Object.assign({
        id: String(raw.i), family, title: String(raw.t), brand: raw.b || null, ref: raw.r || null, sub: raw.s, attrs, offers,
        images: Array.from(new Set(offers.map((o) => o.image_url).filter(Boolean)))
      }, searchKeys(normalizeText(words.filter(Boolean).join(" ")))));
    });
    return items;
  }

  async function fetchFamily(family) {
    let error = null;
    for (let i = 0; i < 3; i++) {
      const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctl) ctl.abort(); }, 25000);
      try {
        const res = await fetch(`${ConfigStore.DEFAULT_API_URL}?action=parts&family=${encodeURIComponent(family)}`, ctl ? { signal: ctl.signal } : {});
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data || data.family !== family || !Array.isArray(data.items)) throw new Error("Réponse inattendue");
        return data;
      } catch (err) {
        error = err;
        if (i < 2) await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
      } finally { clearTimeout(timer); }
    }
    throw error;
  }

  async function load(family) {
    if (store[family]) return; // déjà là, en cours, ou en échec (seul « Réessayer » relance)
    store[family] = { status: "loading", items: [], updatedAt: null };
    notify();
    const accept = (data) => {
      const items = readPayload(data, family);
      if (!items || !items.length) return false;
      store[family] = { status: "ready", items, updatedAt: data.updated_at || null };
      notify();
      return true;
    };
    const saved = await Disk.get(family);
    const age = saved && saved.savedAt ? Date.now() - saved.savedAt : Infinity;
    const shown = age < 4 * 86400000 && accept(saved.data);
    if (shown && age < 3 * 3600000) return; // relevé une fois par nuit : inutile de redemander tout de suite
    try {
      const data = await fetchFamily(family);
      if (accept(data)) Disk.put(family, { savedAt: Date.now(), data });
      else if (!shown) throw new Error("Famille vide");
    } catch (_e) {
      if (!shown) { store[family] = { status: "failed", items: [], updatedAt: null }; notify(); }
    }
  }

  const statusOf = (families) => ({
    loading: families.some((f) => !store[f] || store[f].status === "loading"),
    failed: families.length > 0 && families.every((f) => store[f] && store[f].status === "failed"),
    updatedAt: families.map((f) => store[f] && store[f].updatedAt).filter(Boolean).sort()[0] || null
  });

  /* ======================================================================
     3. RECHERCHE ET TRI
     ====================================================================== */
  const STOP = new Set(["de", "du", "des", "la", "le", "les", "un", "une", "pour", "et", "a", "au", "avec", "rc", "d", "l", "en", "piece", "pieces", "accessoire", "accessoires"]);
  const tokensOf = (txt) => normalizeText(txt).replace(/['’]/g, " ").split(" ").filter((w) => w && !STOP.has(w));

  function relevance(a, b) {
    const x = a.offers[0];
    const y = b.offers[0];
    return x.stockRank - y.stockRank || shopsOf(b) - shopsOf(a) || (b.images.length > 0) - (a.images.length > 0) || x.price_eur - y.price_eur;
  }
  const shopsOf = (it) => new Set(it.offers.map((o) => o.shop)).size;

  /** Recherche écrite : le mot de pièce (« batterie ») choisit la famille, le reste (« traxxas 3s ») filtre dedans. */
  function searchText(query) {
    const intent = R.partIntent(query);
    const families = intent ? intent.targets.map((t) => t.family) : FAMILY_KEYS;
    const tokens = tokensOf(intent ? intent.rest : query);
    const pool = families.flatMap((f) => (store[f] ? store[f].items : []).map((it) => ({ it, target: intent && intent.targets.find((t) => t.family === f) })));
    const byText = pool.filter(({ it }) => tokens.every((t) => matchesToken(it, t, tokens.length)));
    const narrow = byText.filter(({ it, target }) => !target || !target.subs || target.subs.includes(it.sub));
    const items = (narrow.length ? narrow : byText).map((x) => x.it).sort(relevance);
    return Object.assign({ items, families, label: intent ? intent.label : "Pièces et accessoires", intent }, statusOf(families));
  }

  /* ======================================================================
     4. FICHES
     ====================================================================== */
  function photo(it, cls) {
    if (!it.images.length) return '<div class="text-xs ed-dim">Photo produit</div>';
    return `<img src="${escapeHtml(it.images[0])}" alt="${escapeHtml(it.title)}" loading="lazy" referrerpolicy="no-referrer" data-fallbacks="${escapeHtml(JSON.stringify(it.images.slice(1)))}" class="${cls}" onerror="window.__rcHandleImgError(this)" /><div class="hidden text-xs ed-dim">Photo produit</div>`;
  }

  function outLink(o, it, source, cls, text) {
    const href = R.buildOutboundLink(o, {});
    if (!href) return "";
    return `<a href="${escapeHtml(href)}" target="_blank" rel="nofollow noopener noreferrer" data-outbound-link="true" data-outbound-shop="${escapeHtml(o.shop)}" data-outbound-model-id="${escapeHtml(it.id)}" data-outbound-category="Pièces" data-outbound-price="${o.price_eur}" data-outbound-source="${source}" class="${cls}"><span class="truncate">${escapeHtml(text)}</span><span class="shrink-0" aria-hidden="true">↗</span></a>`;
  }

  const stockHtml = (o) => (o.in_stock === true ? '<span class="ed-stock-badge">En stock</span>' : `<span class="ed-stock-out">${o.in_stock === false ? "Rupture" : "Stock à vérifier"}</span>`);
  const priceText = (o) => `${o.versions ? "dès " : ""}${formatPrice(o.price_eur)}`;

  function specLine(it) {
    const parts = SPEC_ORDER.map((k) => showSpec(k, it.attrs[k])).filter(Boolean).slice(0, 4);
    return parts.length ? parts.join(" · ") : it.sub;
  }

  function card(it, offer) {
    const o = offer || it.offers[0];
    const promo = o.discountPct > 0 && o.in_stock !== false;
    const shops = shopsOf(it);
    return `
      <article class="ed-surface h-full overflow-hidden flex flex-col cursor-pointer transition-all hover:border-[var(--border-strong)] hover:shadow-md" data-piece-card="${escapeHtml(it.id)}">
        <div class="relative w-full h-40 bg-[#F4F7FB] border-b border-[var(--border)] flex items-center justify-center p-3.5 overflow-hidden shrink-0">
          ${photo(it, "w-full h-full object-contain mix-blend-multiply")}
          ${promo ? `<div class="absolute top-3 left-3"><span class="ed-promo-badge">-${o.discountPct} %</span></div>` : ""}
        </div>
        <div class="p-4 flex flex-col gap-2 flex-1">
          <h3 class="font-sans text-[1.02rem] font-medium leading-snug text-[#475569] min-h-[2.75rem]"><button type="button" data-piece-open="${escapeHtml(it.id)}" class="line-clamp-2 w-full text-left hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--cobalt)] rounded-[5px]" aria-label="Voir la fiche de ${escapeHtml(it.title)}">${escapeHtml(it.title)}</button></h3>
          <p class="ed-piece-specs">${escapeHtml(specLine(it))}</p>
          <div class="space-y-1 mt-auto">
            <div class="flex items-baseline justify-between gap-x-2 gap-y-1 flex-wrap">
              <div class="ed-price">${promo ? `<span class="ed-price-promo">${escapeHtml(priceText(o))}</span>` : escapeHtml(priceText(o))}</div>
              ${stockHtml(o)}
            </div>
            ${promo ? `<div class="text-sm ed-dim line-through leading-tight">${escapeHtml(formatPrice(o.old_price_eur))}</div>` : ""}
            <div class="text-xs ed-muted leading-snug truncate pt-0.5">${escapeHtml(shops > 1 ? `${shops} boutiques comparées` : o.shop)}</div>
          </div>
          <div class="pt-3 border-t border-[var(--border)]">${outLink(o, it, "piece", "ed-btn-offer text-xs sm:text-sm", `Voir chez ${o.shop}`)}</div>
        </div>
      </article>`;
  }

  const skeleton = (n) => Array.from({ length: n }).map(() => '<div class="ed-surface h-80 p-4 animate-pulse space-y-3"><div class="w-full h-40 bg-[var(--bg-subtle)] rounded-[5px]"></div><div class="h-5 bg-[var(--bg-subtle)] rounded-[5px] w-3/4"></div><div class="h-6 bg-[var(--bg-subtle)] rounded-[5px] w-1/3"></div></div>').join("");

  function findItem(id) {
    for (const f of FAMILY_KEYS) {
      const hit = store[f] && store[f].items.find((x) => x.id === id);
      if (hit) return hit;
    }
    return null;
  }

  function openPiece(id) {
    const it = findItem(id);
    const title = document.getElementById("detail-drawer-title");
    const sub = document.getElementById("detail-drawer-subtitle");
    const body = document.getElementById("detail-drawer-body");
    if (!it || !title || !sub || !body) return;
    const shops = shopsOf(it);
    title.textContent = it.title;
    sub.textContent = [it.ref ? `Réf. ${it.ref}` : null, shops > 1 ? `${shops} boutiques comparées` : "1 boutique"].filter(Boolean).join(" · ");
    const keys = FAMILIES[it.family].main.concat(FAMILIES[it.family].more).filter((k) => k !== "sub");
    const specs = [["Famille", FAMILIES[it.family].label], ["Type", it.sub], ["Marque", it.brand]]
      .concat(keys.map((k) => [fieldLabel(it.family, k), list(it.attrs[k]).length > 3 ? list(it.attrs[k]).join(", ") : showSpec(k, it.attrs[k])]))
      .filter((r) => r[1]);
    body.innerHTML = `
      ${it.images.length ? `<div class="ed-surface p-2.5 flex items-center justify-center bg-white overflow-hidden">${photo(it, "max-h-[195px] max-w-full w-auto h-auto object-contain")}</div>` : ""}
      <div class="ed-surface p-3.5 space-y-2">
        <h3 class="font-display text-lg font-bold tracking-tight">OFFRES DES BOUTIQUES FRANÇAISES</h3>
        <div class="divide-y divide-[var(--border)]">
          ${it.offers.map((o, i) => `
            <div class="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 flex-wrap">
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">${i === 0 && it.offers.length > 1 ? '<span class="text-[11px] font-semibold px-2 py-0.5 rounded-[5px] bg-[#1D4ED8] text-white">Meilleure offre</span>' : ""}${stockHtml(o)}</div>
                <div class="text-xs ed-dim mt-1">Frais de port à vérifier${o.versions ? " · Plusieurs versions, prix de la moins chère" : ""}${o.date ? ` · Prix relevé le ${escapeHtml(o.date.split("-").reverse().join("/"))}` : ""}</div>
              </div>
              <div class="ed-offer-side flex items-center gap-3 ml-auto">
                <div class="ed-offer-price text-right">
                  <div class="ed-price ed-price-sm">${o.discountPct > 0 && o.in_stock !== false ? `<span class="ed-price-promo">${escapeHtml(priceText(o))}</span>` : escapeHtml(priceText(o))}</div>
                  ${o.discountPct > 0 && o.in_stock !== false ? `<div class="text-xs ed-dim line-through">${escapeHtml(formatPrice(o.old_price_eur))}</div>` : ""}
                </div>
                ${outLink(o, it, "piece-detail", "ed-btn-offer ed-btn-offer-compact text-sm whitespace-nowrap", `Voir l'offre chez ${o.shop}`)}
              </div>
            </div>`).join("")}
        </div>
      </div>
      <div class="ed-surface p-3.5 space-y-2">
        <h3 class="font-display text-lg font-bold tracking-tight">CARACTÉRISTIQUES</h3>
        <dl class="divide-y divide-[var(--border)] text-sm">
          ${specs.map(([k, v]) => `<div class="py-1.5 flex items-center justify-between gap-4"><dt class="ed-dim">${escapeHtml(k)}</dt><dd class="font-medium text-right">${escapeHtml(v)}</dd></div>`).join("")}
        </dl>
        <p class="text-xs ed-dim">Informations lues automatiquement dans le titre de la boutique. Vérifiez la compatibilité avec votre modèle avant de commander.</p>
      </div>`;
    R.showModalDialog("detail-drawer-modal", "button");
  }

  document.addEventListener("click", (e) => {
    const open = e.target.closest("[data-piece-open]");
    const cardEl = open || (!e.target.closest("a, button") && e.target.closest("[data-piece-card]"));
    if (cardEl) openPiece(cardEl.getAttribute("data-piece-open") || cardEl.getAttribute("data-piece-card"));
  });

  /* ======================================================================
     5. PAGE « PIÈCES ET ACCESSOIRES »
     ====================================================================== */
  const page = { family: null, search: "", picks: {}, stock: false, sort: "relevance", shown: 1, open: null, more: false };
  const $ = (id) => document.getElementById(id);
  const picksOf = (key) => page.picks[key] || [];

  function offerInPrice(o, id) {
    const b = BUCKETS.price.find((x) => x[0] === id);
    return Boolean(b) && o.price_eur >= b[2] && o.price_eur < b[3];
  }

  // Valeurs d'une pièce pour un filtre
  function valuesFor(it, key, offers) {
    if (key === "sub") return [it.sub];
    if (key === "brand") return [it.brand || NO_VALUE];
    if (key === "shop") return offers.map((o) => o.shop);
    if (key === "price") return BUCKETS.price.filter((b) => offers.some((o) => o.price_eur >= b[2] && o.price_eur < b[3])).map((b) => b[0]);
    const raw = list(it.attrs[key]);
    if (!raw.length) return [NO_VALUE];
    if (BUCKETS[key]) return BUCKETS[key].filter((b) => raw.some((v) => v >= b[2] && v < b[3])).map((b) => b[0]);
    return raw;
  }

  // Offres d'une pièce qui passent tous les filtres (sauf « skip »), ou null
  function passes(it, tokens, skip) {
    if (tokens.length && !tokens.every((t) => matchesToken(it, t, tokens.length))) return null;
    for (const key of Object.keys(page.picks)) {
      if (key === skip || key === "price" || key === "shop" || !page.picks[key].length) continue;
      if (!valuesFor(it, key, it.offers).some((v) => page.picks[key].includes(v))) return null;
    }
    const shops = skip === "shop" ? [] : picksOf("shop");
    const prices = skip === "price" ? [] : picksOf("price");
    const offers = it.offers.filter((o) => (!page.stock || o.in_stock === true) && (!shops.length || shops.includes(o.shop)) && (!prices.length || prices.some((p) => offerInPrice(o, p))));
    return offers.length ? offers : null;
  }

  function visibleFields() {
    const conf = FAMILIES[page.family];
    return { main: conf.main, more: conf.more.concat(["brand", "shop"]) };
  }

  function fieldHtml(key) {
    const label = fieldLabel(page.family, key);
    return `
      <div class="ed-ms" data-pf-wrap="${key}">
        <div id="pf-${key}-label" class="ed-flt-label">${escapeHtml(label)}</div>
        <button id="pf-${key}" type="button" class="ed-control ed-ms-btn" data-pf-toggle="${key}" aria-expanded="false" aria-controls="pf-${key}-list" aria-labelledby="pf-${key}-label pf-${key}-value"><span id="pf-${key}-value">${escapeHtml(FIELDS[key][1])}</span></button>
        <div id="pf-${key}-list" class="ed-ms-list" role="group" aria-labelledby="pf-${key}-label" hidden></div>
      </div>`;
  }

  function mountFilters() {
    const aside = $("pieces-filters");
    if (!aside || !page.family) return;
    const { main, more } = visibleFields();
    const top = main[0] === "sub" ? [main[0], "price"].concat(main.slice(1)) : ["price"].concat(main);
    aside.innerHTML = `
      <div class="ed-flt-head"><h2>Filtres</h2><button type="button" class="ed-flt-link" data-pf-reset>Réinitialiser</button><button type="button" class="ed-flt-close" data-pf-close aria-label="Fermer les filtres">✕</button></div>
      <div class="ed-flt-body">
        ${top.map(fieldHtml).join("")}
        <label class="ed-flt-check"><input id="pf-stock" type="checkbox" /><span>En stock uniquement</span></label>
        <button type="button" class="ed-flt-more" data-pf-more aria-expanded="false" aria-controls="pf-more"><span>Plus de filtres</span><span aria-hidden="true">+</span></button>
        <div id="pf-more" class="ed-flt-extra" hidden>${more.map(fieldHtml).join("")}</div>
      </div>
      <div class="ed-flt-foot"><button type="button" class="ed-flt-apply" data-pf-close>Voir les pièces</button></div>`;
    page.open = null;
    setMore(page.more || more.some((k) => picksOf(k).length > 0));
  }

  function setMore(open) {
    page.more = open;
    const box = $("pf-more");
    const btn = document.querySelector("[data-pf-more]");
    if (!box || !btn) return;
    box.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.children[0].textContent = open ? "Moins de filtres" : "Plus de filtres";
    btn.children[1].textContent = open ? "−" : "+";
    $("pieces-filters").classList.toggle("is-more", open);
  }

  function setOpen(key) {
    page.open = key;
    document.querySelectorAll("[data-pf-toggle]").forEach((b) => {
      const on = b.getAttribute("data-pf-toggle") === key;
      b.setAttribute("aria-expanded", String(on));
      const l = $(`pf-${b.getAttribute("data-pf-toggle")}-list`);
      if (l) l.hidden = !on;
    });
    const aside = $("pieces-filters");
    if (aside) aside.classList.toggle("has-list", Boolean(key));
  }

  function setPanel(open) {
    const aside = $("pieces-filters");
    if (!aside || aside.classList.contains("is-open") === open) return;
    aside.classList.toggle("is-open", open);
    document.body.classList.toggle("ed-flt-lock", open);
    const btn = $("pieces-filters-btn");
    if (btn) btn.setAttribute("aria-expanded", String(open));
    const target = open ? aside.querySelector("[data-pf-close]") : btn;
    if (target) target.focus({ preventScroll: true });
  }

  function fillFilters(items, tokens) {
    const { main, more } = visibleFields();
    const subs = picksOf("sub");
    const inSub = items.filter((it) => !subs.length || subs.includes(it.sub));
    main.concat(["price"], more).forEach((key) => {
      const box = $(`pf-${key}-list`);
      const btn = $(`pf-${key}`);
      const wrap = document.querySelector(`[data-pf-wrap="${key}"]`);
      if (!box || !btn || !wrap) return;
      const chosen = picksOf(key);
      const counts = new Map();
      items.forEach((it) => {
        const offers = passes(it, tokens, key);
        if (offers) new Set(valuesFor(it, key, offers)).forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
      });
      const known = new Set();
      let filled = 0;
      inSub.forEach((it) => { const v = valuesFor(it, key, it.offers).filter((x) => x !== NO_VALUE); if (v.length) filled++; v.forEach((x) => known.add(x)); });
      chosen.forEach((v) => known.add(v));
      known.delete(NO_VALUE);
      // Sans type choisi, seuls les filtres communs restent ; ceux d'un type (« Puissance » des chargeurs)
      // apparaissent quand on le coche. Un filtre qui ne trie rien reste caché.
      const useful = chosen.length > 0 || (known.size > 1 && filled >= inSub.length * (subs.length ? 0.08 : 0.3));
      wrap.hidden = !useful;
      const order = BUCKETS[key] ? BUCKETS[key].map((b) => b[0]) : null;
      const values = Array.from(known).sort(order ? (a, b) => order.indexOf(a) - order.indexOf(b)
        : key === "brand" || key === "shop" || key === "sub" ? (a, b) => (key === "sub" ? (counts.get(b) || 0) - (counts.get(a) || 0) : 0) || a.localeCompare(b, "fr", { sensitivity: "base" })
        : (a, b) => rankOf(a) - rankOf(b) || a.localeCompare(b, "fr"));
      if (counts.get(NO_VALUE) || chosen.includes(NO_VALUE)) values.push(NO_VALUE);
      const html = values.filter((v) => (counts.get(v) || 0) > 0 || chosen.includes(v))
        .map((v) => `<label class="ed-ms-row"><input type="checkbox" data-pf-key="${key}" value="${escapeHtml(v)}" /><span>${escapeHtml(valueLabel(key, v))}</span><span class="ed-ms-n">${counts.get(v) || 0}</span></label>`).join("");
      if (box._html !== html) {
        const focused = box.contains(document.activeElement) ? document.activeElement.value : null;
        const top = box.scrollTop;
        box.innerHTML = html;
        box._html = html;
        box.scrollTop = top;
        const again = focused === null ? null : Array.from(box.querySelectorAll("input")).find((i) => i.value === focused);
        if (again) again.focus({ preventScroll: true });
      }
      box.querySelectorAll("input").forEach((i) => { i.checked = chosen.includes(i.value); });
      btn.classList.toggle("is-set", chosen.length > 0);
      btn.children[0].textContent = chosen.length ? chosen.map((v) => valueLabel(key, v)).join(", ") : FIELDS[key][1];
    });
    const stock = $("pf-stock");
    if (stock) stock.checked = page.stock;
  }

  function chipsList() {
    const out = [];
    if (page.search.trim()) out.push({ key: "search", label: `Recherche : "${page.search.trim()}"` });
    Object.keys(page.picks).forEach((key) => picksOf(key).forEach((v) => out.push({ key, value: v, label: `${fieldLabel(page.family, key)} : ${v === NO_VALUE ? "non précisé" : valueLabel(key, v)}` })));
    if (page.stock) out.push({ key: "stock", label: "En stock uniquement" });
    return out;
  }

  function renderTiles() {
    const box = $("pieces-families");
    if (!box) return;
    box.classList.toggle("is-small", Boolean(page.family || page.search.trim()));
    if (!box.children.length) {
      box.innerHTML = FAMILY_KEYS.map((k) => {
        const f = FAMILIES[k];
        return `<a href="pieces-rc.html?famille=${k}" class="ed-fam" data-family="${k}" style="--tint:${f.tint}"><strong>${escapeHtml(f.label)}</strong><span>${escapeHtml(f.hint)}</span><svg viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[k]}</svg></a>`;
      }).join("");
    }
    box.querySelectorAll("[data-family]").forEach((a) => {
      if (a.getAttribute("data-family") === page.family) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    // Téléphone : la ligne des familles défile, on amène la famille choisie à l'écran
    const current = box.querySelector("[aria-current]");
    if (current && box._shown !== page.family) box.scrollLeft = current.offsetLeft - (box.clientWidth - current.offsetWidth) / 2;
    box._shown = page.family;
  }

  function sortItems(entries) {
    const by = {
      price_asc: (a, b) => a.offer.price_eur - b.offer.price_eur,
      price_desc: (a, b) => b.offer.price_eur - a.offer.price_eur,
      shops_desc: (a, b) => shopsOf(b.it) - shopsOf(a.it)
    }[page.sort];
    return entries.sort((a, b) => (by ? by(a, b) : 0) || a.offer.stockRank - b.offer.stockRank || relevance(a.it, b.it));
  }

  function setHeading() {
    const h1 = $("category-h1");
    const crumb = $("pieces-crumb");
    const desc = document.querySelector(".ed-band-desc");
    const label = page.family ? FAMILIES[page.family].label : "Pièces et accessoires";
    if (h1 && h1.textContent !== label) h1.textContent = label;
    if (desc) desc.textContent = page.family ? `${FAMILIES[page.family].hint} : comparez les prix des boutiques.` : "Batteries, moteurs, pneus, carburant : comparez les prix des pièces RC.";
    if (crumb) {
      crumb.innerHTML = page.family
        ? `<a href="pieces-rc.html" data-family-clear>Pièces et accessoires</a><span aria-hidden="true"> › </span><span aria-current="page">${escapeHtml(label)}</span>`
        : '<span aria-current="page">Pièces et accessoires</span>';
    }
    document.title = page.family ? `${label} RC : comparateur de prix — RC Radar` : "Pièces et accessoires RC : comparateur de prix — RC Radar";
  }

  function render() {
    if (!$("pieces-mount")) return;
    renderTiles();
    setHeading();
    const text = page.search.trim();
    const layout = $("pieces-layout");
    const aside = $("pieces-filters");
    const active = Boolean(page.family || text);
    layout.hidden = !active;
    const clear = $("pieces-clear");
    if (clear) { clear.classList.toggle("hidden", !text); clear.classList.toggle("flex", Boolean(text)); }
    if (!active) { syncUrl(); setFooterDate(null); return; }

    const grid = $("pieces-grid");
    const empty = $("pieces-empty");
    const count = $("pieces-count");
    let entries;
    let st;
    if (page.family) {
      load(page.family);
      st = statusOf([page.family]);
      const items = store[page.family].items;
      const tokens = tokensOf(text);
      if (items.length) fillFilters(items, tokens);
      entries = sortItems(items.map((it) => { const offers = passes(it, tokens); return offers ? { it, offer: offers[0] } : null; }).filter(Boolean));
      aside.hidden = false;
    } else {
      const found = searchText(text);
      found.families.forEach(load);
      st = statusOf(found.families);
      entries = sortItems(found.items.map((it) => ({ it, offer: it.offers[0] })));
      aside.hidden = true; // les filtres dépendent de la famille : on la choisit avec les cases
    }
    $("pieces-filters-btn").hidden = !page.family;

    const total = entries.length;
    const label = `${formatCount(total)} pièce${total > 1 ? "s" : ""}`;
    count.textContent = st.loading && !total ? "Chargement..." : label + (st.loading ? "…" : "");
    const apply = aside.querySelector(".ed-flt-apply");
    if (apply) apply.textContent = total ? `Voir ${label}` : "Aucune pièce";

    const chips = chipsList();
    $("pieces-chips").innerHTML = chips.map((c) => `<button type="button" class="ed-filter-chip" data-pf-clear="${escapeHtml(c.key)}" data-pf-value="${escapeHtml(c.value || "")}"><span>${escapeHtml(c.label)}</span><span aria-hidden="true" class="font-bold">✕</span></button>`).join("");
    const badge = $("pieces-filters-count");
    badge.textContent = String(chips.length);
    badge.classList.toggle("hidden", chips.length === 0);

    const loadingOnly = st.loading && !total;
    const shown = Math.min(total, page.shown * PAGE_SIZE);
    if (loadingOnly) { grid.innerHTML = skeleton(6); grid._rcItems = []; }
    else {
      if (grid.querySelector(".animate-pulse")) grid.innerHTML = "";
      R.patchGrid(grid, entries.slice(0, shown).map((e) => card(e.it, e.offer)));
    }
    empty.classList.toggle("hidden", loadingOnly || total > 0 || st.loading);
    if (!loadingOnly && !total) {
      const [a, b] = empty.querySelectorAll("p");
      const btn = $("pieces-empty-btn");
      a.textContent = st.failed ? "Ces pièces sont momentanément indisponibles" : "Aucune pièce ne correspond à ces critères";
      b.textContent = st.failed ? "Connexion au serveur impossible pour le moment. Réessayez dans quelques instants." : "Essayez un mot plus court, une autre marque, ou retirez un filtre.";
      btn.textContent = st.failed ? "Réessayer" : "Réinitialiser";
      btn.setAttribute("data-pf-empty", st.failed ? "retry" : "reset");
    }
    $("pieces-more").innerHTML = shown < total ? `<div class="ed-more"><p>${shown} pièces affichées sur ${formatCount(total)}</p><button type="button" class="ed-more-btn" data-pf-next>Voir plus de pièces</button></div>` : "";
    setFooterDate(st.updatedAt);
    syncUrl();
  }

  function setFooterDate(iso) {
    const el = $("footer-catalog-date");
    if (!el) return;
    el.classList.toggle("hidden", !iso);
    if (iso) el.textContent = `Dernière mise à jour des prix : ${formatDateTimeFr(iso)}`;
  }

  /* ---- Adresse de la page : elle se partage et se retrouve avec « Retour » ---- */
  const URL_KEYS = { sub: "type", price: "prix", brand: "marque", shop: "boutique", scale: "echelle", tech: "techno" };
  function urlFor() {
    const qp = new URLSearchParams();
    if (page.family) qp.set("famille", page.family);
    if (page.search.trim()) qp.set("q", page.search.trim());
    Object.keys(page.picks).forEach((k) => { if (page.picks[k].length) qp.set(URL_KEYS[k] || k, page.picks[k].join("|")); });
    if (page.stock) qp.set("stock", "1");
    if (page.sort !== "relevance") qp.set("tri", page.sort);
    const qs = qp.toString();
    return window.location.pathname + (qs ? `?${qs}` : "");
  }
  function syncUrl(push) {
    try {
      const next = urlFor() + (push ? "" : window.location.hash);
      if (next === window.location.pathname + window.location.search + window.location.hash) return;
      window.history[push ? "pushState" : "replaceState"](null, "", next);
    } catch (_e) { /* navigateur qui limite les changements d'adresse */ }
  }
  function readUrl() {
    const qp = new URLSearchParams(window.location.search);
    const f = qp.get("famille");
    page.family = FAMILIES[f] ? f : null;
    page.search = (qp.get("q") || "").slice(0, 100);
    page.picks = {};
    page.stock = qp.get("stock") === "1";
    page.sort = ["price_asc", "price_desc", "shops_desc"].includes(qp.get("tri")) ? qp.get("tri") : "relevance";
    page.shown = 1;
    if (page.family) {
      const { main, more } = visibleFields();
      main.concat(["price"], more).forEach((k) => {
        const v = (qp.get(URL_KEYS[k] || k) || "").slice(0, 1000).split("|").filter(Boolean);
        const ok = BUCKETS[k] ? v.filter((x) => BUCKETS[k].some((b) => b[0] === x)) : v;
        if (ok.length) page.picks[k] = Array.from(new Set(ok));
      });
    }
    const input = $("pieces-search");
    if (input) input.value = page.search;
    const sort = $("pieces-sort");
    if (sort) sort.value = page.sort;
  }

  function chooseFamily(family) {
    page.family = family;
    page.picks = {};
    page.stock = false;
    page.shown = 1;
    page.more = false;
    syncUrl(true);
    mountFilters();
    render();
  }

  function toggle(key, value) {
    const cur = picksOf(key);
    const next = cur.includes(value) ? cur.filter((v) => v !== value) : cur.concat(value);
    if (next.length) page.picks[key] = next;
    else delete page.picks[key];
    // Changer de type retire les filtres qui n'ont plus de sens (« 2S » pour des chargeurs)
    if (key === "sub" && next.length) {
      const items = store[page.family].items.filter((it) => next.includes(it.sub));
      Object.keys(page.picks).forEach((k) => {
        if (["sub", "price", "brand", "shop"].includes(k)) return;
        const left = page.picks[k].filter((v) => items.some((it) => valuesFor(it, k, it.offers).includes(v)));
        if (left.length) page.picks[k] = left; else delete page.picks[k];
      });
    }
    page.shown = 1;
    render();
  }

  function resetPage() {
    page.picks = {};
    page.stock = false;
    page.search = "";
    page.sort = "relevance";
    page.shown = 1;
    $("pieces-search").value = "";
    $("pieces-sort").value = "relevance";
    render();
  }

  function mountPage() {
    const mount = $("pieces-mount");
    if (!mount) return;
    const band = $("band-search");
    if (band) band.innerHTML = `
      <div class="ed-band-search"><div class="ed-band-field">
        <input id="pieces-search" type="search" autocomplete="off" placeholder="Rechercher une pièce, une référence…" aria-label="Rechercher une pièce ou un accessoire" />
        <button id="pieces-clear" type="button" class="hidden" aria-label="Effacer la recherche">✕</button>
      </div></div>`;
    mount.innerHTML = `
      <nav id="pieces-families" class="ed-fams" aria-label="Familles de pièces"></nav>
      <div id="pieces-layout" class="ed-cat-layout" hidden>
        <aside id="pieces-filters" class="ed-flt" aria-label="Filtres de recherche"></aside>
        <div class="ed-cat-results">
          <h2 class="ed-vh">Offres comparées</h2>
          <div class="ed-cat-bar">
            <button id="pieces-filters-btn" type="button" aria-expanded="false" aria-controls="pieces-filters" class="ed-cat-filters-btn"><span>Filtres</span><span id="pieces-filters-count" class="hidden ed-flt-n">0</span></button>
            <strong id="pieces-count" aria-live="polite">Chargement...</strong>
            <select id="pieces-sort" class="ed-control ed-flt-select" aria-label="Trier par"><option value="relevance">Tri : pertinence</option><option value="price_asc">Prix croissant</option><option value="price_desc">Prix décroissant</option><option value="shops_desc">Plus de boutiques</option></select>
          </div>
          <div id="pieces-chips" class="ed-cat-chips"></div>
          <div id="pieces-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"></div>
          <div id="pieces-more"></div>
          <div id="pieces-empty" class="hidden ed-surface py-12 px-6 text-center">
            <p class="font-medium text-base mb-1.5"></p><p class="text-sm ed-muted max-w-md mx-auto mb-5"></p>
            <button id="pieces-empty-btn" type="button" class="ed-btn px-4 py-2 text-sm font-medium" data-pf-empty="reset">Réinitialiser</button>
          </div>
        </div>
      </div>`;
    readUrl();
    mountFilters();

    let typing = null;
    $("pieces-search").addEventListener("input", (e) => {
      page.search = e.target.value;
      page.shown = 1;
      clearTimeout(typing);
      typing = setTimeout(render, 180);
    });
    $("pieces-search").addEventListener("keydown", (e) => { if (e.key === "Enter") { clearTimeout(typing); render(); } });
    $("pieces-clear").addEventListener("click", () => { page.search = ""; $("pieces-search").value = ""; page.shown = 1; render(); $("pieces-search").focus(); });
    $("pieces-sort").addEventListener("change", (e) => { page.sort = e.target.value; page.shown = 1; render(); });
    $("pieces-filters-btn").addEventListener("click", () => setPanel(true));
    $("pieces-filters").addEventListener("change", (e) => {
      const key = e.target.getAttribute("data-pf-key");
      if (key) toggle(key, e.target.value);
      else if (e.target.id === "pf-stock") { page.stock = e.target.checked; page.shown = 1; render(); }
    });

    document.addEventListener("click", (e) => {
      const plain = !(e.metaKey || e.ctrlKey || e.shiftKey || e.button);
      const tile = e.target.closest("[data-family], [data-family-clear]");
      if (tile && plain) {
        e.preventDefault();
        const f = tile.getAttribute("data-family");
        chooseFamily(f && f !== page.family ? f : null);
        return;
      }
      if (!e.target.closest(".ed-ms")) setOpen(null);
      const tog = e.target.closest("[data-pf-toggle]");
      if (tog) { const k = tog.getAttribute("data-pf-toggle"); setOpen(page.open === k ? null : k); return; }
      if (e.target.closest("[data-pf-more]")) { setMore(!page.more); return; }
      if (e.target.closest("[data-pf-close]")) { setPanel(false); return; }
      if (e.target.closest("[data-pf-reset]")) { resetPage(); return; }
      const chip = e.target.closest("[data-pf-clear]");
      if (chip) {
        const k = chip.getAttribute("data-pf-clear");
        if (k === "search") { page.search = ""; $("pieces-search").value = ""; page.shown = 1; render(); }
        else if (k === "stock") { page.stock = false; page.shown = 1; render(); }
        else toggle(k, chip.getAttribute("data-pf-value"));
        return;
      }
      const em = e.target.closest("[data-pf-empty]");
      if (em) { if (em.getAttribute("data-pf-empty") === "retry") { FAMILY_KEYS.forEach((f) => { if (store[f] && store[f].status === "failed") delete store[f]; }); render(); } else resetPage(); return; }
      if (e.target.closest("[data-pf-next]")) {
        const g = $("pieces-grid");
        const before = g.children.length;
        page.shown++;
        render();
        const next = g.children[before] && g.children[before].querySelector("[data-piece-open]");
        if (next) next.focus({ preventScroll: true });
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !page.open) return;
      const btn = $(`pf-${page.open}`);
      setOpen(null);
      if (btn) btn.focus({ preventScroll: true });
      e.stopImmediatePropagation();
    }, true);
    if (window.matchMedia) {
      const wide = window.matchMedia("(min-width: 768px)");
      if (wide.addEventListener) wide.addEventListener("change", (e) => { if (e.matches) setPanel(false); });
    }
    window.addEventListener("popstate", () => { readUrl(); mountFilters(); render(); });
    listeners.add(render);
    render();
  }

  window.RcPieces = {
    mountPage,
    onChange: (fn) => listeners.add(fn),
    search(query) {
      const found = searchText(query);
      found.families.forEach(load);
      return Object.assign(found, statusOf(found.families));
    },
    card: (it) => card(it),
    skeleton,
    closePanel: () => setPanel(false)
  };
  mountPage();
})();
