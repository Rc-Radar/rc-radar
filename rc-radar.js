(function () {
  "use strict";

  // SI true, AFFICHE UN CATALOGUE FICTIF DE DÉMONSTRATION LORSQUE L'API NE RÉPOND PAS (APERÇU CANVAS).
  // SI false, N'AFFICHE JAMAIS DE FAUSSES DONNÉES AUX VISITEURS (UTILISE LE CACHE INDEXEDDB OU UN ÉCRAN D'INDISPONIBILITÉ).
  const MODE_APERCU_DEMO = false; // true UNIQUEMENT pour prévisualiser dans le Canvas ; doit rester false en ligne

  const PAGE_MODE = (document.body && document.body.dataset && document.body.dataset.rcPage) || "home";
  const INITIAL_CATEGORY_KEY = (document.body && document.body.dataset && document.body.dataset.rcCategory) || "";
  const BASE_HREF = (document.body && document.body.dataset && document.body.dataset.rcBase) || "./";
  const IS_PARTS_PAGE = PAGE_MODE === "parts";
  const IS_CATEGORY_PAGE = PAGE_MODE === "category" && Boolean(INITIAL_CATEGORY_KEY);

  /* ======================================================================
     1. DONNÉES DE DÉMONSTRATION (utilisées uniquement si MODE_APERCU_DEMO = true)
     ====================================================================== */
  function buildPreviewCatalog() {
    const nowIso = new Date().toISOString();
    return [
      {
        id: "traxxas-68154-4", category: "Terre", brand: "Traxxas",
        model: "Slash 4x4 BL-2s Brushless 1/10 RTR", sku: "68154-4", kit_type: "RTR",
        style: "Short Course", scale: "1/10", motor: "Brushless", drive: "4WD",
        battery_type: "LiPo", speed_claim_kmh: 55, speed_condition: "2S", waterproof: true, level: "Débutant",
        offers: [
          { shop: "RC Team", price_eur: 359.90, price_30d_ref: 419.90, ref_age_days: 15, promo_source: "Il y a 2 sem.", shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://www.rcteam.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Traxxas+Slash+4x4+BL-2s", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso },
          { shop: "Breizh Modélisme", price_eur: 364.90, shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://breizh-modelisme.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Traxxas+Slash+4x4+BL-2s", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso },
          { shop: "JMR Modélisme", price_eur: 369.00, shipping_eur: 6.90, shipping_note: "Expédition France ou retrait Angers", in_stock: true, url: "https://angersjmr.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Traxxas+Slash+4x4+BL-2s", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "arrma-ara8608v6", category: "Terre", brand: "Arrma",
        model: "Kraton 6S BLX V6 4WD 1/8 RTR", sku: "ARA8608V6", kit_type: "RTR",
        style: "Truggy", scale: "1/8", motor: "Brushless", drive: "4WD",
        battery_type: "LiPo", speed_claim_kmh: 105, speed_condition: "6S", waterproof: true, level: "Expert",
        offers: [
          { shop: "Breizh Modélisme", price_eur: 649.90, price_30d_ref: 739.90, ref_age_days: 29, promo_source: "Il y a 1 mois", shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://breizh-modelisme.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Arrma+Kraton+6S+BLX", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso },
          { shop: "RC Team", price_eur: 659.90, shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://www.rcteam.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Arrma+Kraton+6S+BLX", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "kamikaze-rdx-conversion", category: "Terre", brand: "Kamikaze factory",
        model: "Conversion graphite Type-K-SUKE pour RDX", sku: "K-SUKE-RDX", kit_type: "Option",
        style: "Drift", scale: "1/10",
        offers: [
          { shop: "DriftParadiZ", price_eur: 79.90, old_price_eur: 144.90, promo_source: "Promo boutique", shipping_eur: 4.90, in_stock: true, url: "https://driftparadiz.fr", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Conversion+RDX+(Piece)", scraped_at: nowIso }
        ]
      },
      {
        id: "axial-axi03027", category: "Terre", brand: "Axial",
        model: "SCX10 III Base Camp 4WD 1/10 Crawler RTR", sku: "AXI03027", kit_type: "RTR",
        style: "Crawler", scale: "1/10", motor: "Brushed", drive: "4WD",
        battery_type: "LiPo", speed_claim_kmh: 20, waterproof: true, level: "Intermédiaire",
        offers: [
          { shop: "MyModelisme", price_eur: 399.00, shipping_eur: 0, shipping_note: "Expédition France", in_stock: true, url: "https://www.mymodelisme.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Axial+SCX10+III+Crawler", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso },
        ]
      },
      {
        id: "mst-rmx25-rtr", category: "Terre", brand: "MST",
        model: "RMX 2.5 Brushless 2WD Drift 1/10 RTR", sku: "533901", kit_type: "RTR",
        style: "Drift", scale: "1/10", motor: "Brushless", drive: "2WD",
        battery_type: "LiPo", waterproof: false, level: "Intermédiaire",
        offers: [
          { shop: "DriftParadiZ", price_eur: 389.00, old_price_eur: 414.00, shipping_eur: 0, shipping_note: "Expédition France (spécialiste RC Drift)", in_stock: true, url: "https://driftparadiz.fr", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=MST+RMX+2.5+Drift+RTR", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "losi-los06000", category: "Terre", brand: "Losi",
        model: "Promoto-MX 1/4 FXR Motocross Brushless RTR + Batterie", sku: "LOS06000", kit_type: "RTR",
        style: "Moto", scale: "1/4", motor: "Brushless", drive: "2WD",
        battery_type: "LiPo", speed_claim_kmh: 65, speed_condition: "2S", waterproof: true, level: "Intermédiaire",
        offers: [
          { shop: "RC Team", price_eur: 599.90, price_30d_ref: 679.90, ref_age_days: 22, promo_source: "Il y a 3 sem.", shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://www.rcteam.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Losi+Promoto-MX+1%2F4+RTR", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso },
          { shop: "Breizh Modélisme", price_eur: 609.90, shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://breizh-modelisme.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Losi+Promoto-MX+1%2F4+RTR", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "amewi-scania-6x4", category: "Terre", brand: "Amewi",
        model: "Camion Tracteur Routier 6x4 1/14 RTR", sku: "AMW22540", kit_type: "RTR",
        style: "Camion", scale: "1/14", motor: "Brushed", drive: "2WD",
        battery_type: "Li-ion", waterproof: false, level: "Débutant",
        offers: [
          { shop: "RC Team", price_eur: 229.90, price_30d_ref: 254.90, ref_age_days: 14, promo_source: "Il y a 2 sem.", shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://www.rcteam.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Camion+Tracteur+1%2F14+RTR", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "tamiya-man-tgs-race", category: "Terre", brand: "Tamiya",
        model: "Camion de Course MAN TGS Team Hahn Racing 1/14 RTR", sku: "58632-RTR", kit_type: "RTR",
        style: "Camion de course", scale: "1/14", motor: "Brushed", drive: "4WD",
        battery_type: "NiMH", waterproof: false, level: "Débutant",
        offers: [
          { shop: "Breizh Modélisme", price_eur: 249.90, shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://breizh-modelisme.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Camion+de+Course+MAN+TGS", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "t2m-t806-volvo-a40g", category: "Terre", brand: "T2M",
        model: "Camion Benne articulé Volvo A40G T806", sku: "T806", kit_type: "RTR",
        style: "Camion benne", scale: "1/16", motor: "Brushed", drive: "6WD",
        battery_type: "Li-ion", waterproof: false, level: "Débutant",
        offers: [
          { shop: "RC Team", price_eur: 178.90, shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://www.rcteam.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=T2M+Camion+Benne+Volvo+A40G", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "t2m-t805-benne-pro", category: "Terre", brand: "T2M",
        model: "Camion Benne Pro T805", sku: "T805", kit_type: "RTR",
        style: "Camion benne", scale: "1/16", motor: "Brushed", drive: "4WD",
        battery_type: "Li-ion", waterproof: false, level: "Débutant",
        offers: [
          { shop: "RC Team", price_eur: 179.90, shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://www.rcteam.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=T2M+Camion+Benne+Pro+T805", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "huina-1593", category: "Terre", brand: "Huina",
        model: "Pelleteuse Excavatrice 1593 Métal 22 Voies 1/14 RTR", sku: "CY1593", kit_type: "RTR",
        style: "Engin de chantier", scale: "1/14", motor: "Brushed",
        battery_type: "Li-ion", waterproof: false, level: "Débutant",
        offers: [
          { shop: "Breizh Modélisme", price_eur: 119.90, price_30d_ref: 159.90, ref_age_days: 30, promo_source: "Il y a 1 mois", shipping_eur: 4.90, shipping_note: "Offerte dès 149 €", in_stock: true, url: "https://breizh-modelisme.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Huina+1593+Pelleteuse+1%2F14", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso },
          { shop: "Miniplanes", price_eur: 124.90, shipping_eur: 5.90, shipping_note: "Expédition France", in_stock: true, url: "https://www.miniplanes.fr", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Huina+1593+Pelleteuse+1%2F14", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "eflite-hbz310001", category: "Air", brand: "HobbyZone",
        model: "Apprentice STOL S 700mm SAFE RTF", sku: "HBZ310001", kit_type: "RTF",
        style: "Avion Débutant", size_mm: 700, motor: "Brushless", battery_type: "LiPo",
        level: "Débutant", fpv: false, autonomy_min: 12, range_m: 400,
        offers: [
          { shop: "Flash RC", price_eur: 219.90, price_30d_ref: 269.90, ref_age_days: 28, promo_source: "Il y a 1 mois", shipping_eur: 0, shipping_note: "Expédition France (spécialiste aéro)", in_stock: true, url: "https://www.flashrc.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Apprentice+STOL+S+RTF", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso },
          { shop: "Miniplanes", price_eur: 224.90, shipping_eur: 0, shipping_note: "Expédition France", in_stock: true, url: "https://www.miniplanes.fr", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Apprentice+STOL+S+RTF", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "goosky-s1-rtf", category: "Air", brand: "Goosky",
        model: "S1 Hélicoptère Brushless 3D Mode 2 RTF", sku: "GSK-S1-RTF", kit_type: "RTF",
        style: "Hélicoptère", size_mm: 278, motor: "Brushless", battery_type: "LiPo",
        level: "Intermédiaire", fpv: false, autonomy_min: 8, range_m: 300,
        offers: [
          { shop: "Flash RC", price_eur: 289.00, shipping_eur: 0, shipping_note: "Expédition France", in_stock: true, url: "https://www.flashrc.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Goosky+S1+Helico+RTF", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "betafpv-cetus-pro-rtf", category: "Air", brand: "BetaFPV",
        model: "Cetus Pro FPV Kit Complet (Drone + Radio + Masque VR) RTF", sku: "CETUS-PRO-RTF", kit_type: "RTF",
        style: "Drone / FPV", size_mm: 75, motor: "Brushless", battery_type: "LiPo",
        level: "Débutant", fpv: true, autonomy_min: 5, range_m: 150, video_quality: "Analogique",
        offers: [
          { shop: "Drone-FPV-Racer (DFR)", price_eur: 239.90, old_price_eur: 299.90, promo_source: "Promo boutique", shipping_eur: 0, shipping_note: "Expédition France (Strasbourg)", in_stock: true, url: "https://www.drone-fpv-racer.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=BetaFPV+Cetus+Pro+FPV+Kit", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso },
          { shop: "La Caméra Embarquée", price_eur: 244.90, shipping_eur: 0, shipping_note: "Offerte dès 49 €", in_stock: true, url: "https://www.lacameraembarquee.fr", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=BetaFPV+Cetus+Pro+FPV+Kit", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso },
          { shop: "All Drones Racers", price_eur: 249.00, shipping_eur: 4.90, shipping_note: "Expédition France (Nantes)", in_stock: false, url: "https://all-drones-racers.fr", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=BetaFPV+Cetus+Pro+FPV+Kit", battery_included: true, charger_included: true, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "proboat-prb08032v2", category: "Eau", brand: "Pro Boat",
        model: "Sonicwake 36 V2 Deep-V Auto-redressable Brushless RTR", sku: "PRB08032V2", kit_type: "RTR",
        style: "Offshore / Vitesse", size_mm: 914, motor: "Brushless", battery_type: "LiPo",
        speed_claim_kmh: 80, speed_condition: "6S", waterproof: true, level: "Intermédiaire",
        offers: [
          { shop: "RC Team", price_eur: 499.90, price_30d_ref: 589.90, ref_age_days: 20, promo_source: "Il y a 3 sem.", shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://www.rcteam.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Pro+Boat+Sonicwake+36+V2", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso },
          { shop: "Breizh Modélisme", price_eur: 509.90, shipping_eur: 0, shipping_note: "Offerte en relais (≥ 149 €)", in_stock: true, url: "https://breizh-modelisme.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Pro+Boat+Sonicwake+36+V2", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "traxxas-57046-4", category: "Eau", brand: "Traxxas",
        model: "DCB M41 Widebody Catamaran Brushless 6S RTR", sku: "57046-4", kit_type: "RTR",
        style: "Catamaran / Hydro", size_mm: 1030, motor: "Brushless", battery_type: "LiPo",
        speed_claim_kmh: 80, speed_condition: "6S", waterproof: true, level: "Expert",
        offers: [
          { shop: "JMR Modélisme", price_eur: 549.00, shipping_eur: 0, shipping_note: "Expédition France ou retrait Angers", in_stock: true, url: "https://angersjmr.com", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Traxxas+DCB+M41+Catamaran", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso }
        ]
      },
      {
        id: "joysway-df65-v6", category: "Eau", brand: "Joysway",
        model: "DragonForce 65 V6 Voilier Compétition RTR", sku: "JW8815V6", kit_type: "RTR",
        style: "Voilier", size_mm: 650, waterproof: true, level: "Débutant",
        offers: [
          { shop: "Miniplanes", price_eur: 259.00, shipping_eur: 0, shipping_note: "Expédition France", in_stock: true, url: "https://www.miniplanes.fr", image_url: "https://placehold.co/640x420/F2F2EE/16171A?text=Joysway+DragonForce+65+V6", battery_included: false, charger_included: false, remote_included: true, scraped_at: nowIso }
        ]
      }
    ];
  }

  /* ======================================================================
     2. CONFIGURATION & STOCKAGE LOCAL
     ====================================================================== */
  const ConfigStore = {
    DEFAULT_API_URL: "https://script.google.com/macros/s/AKfycbzj4okhBow25eT4DW-9rPXWiAYyUK_348-WFBu66wl2tTh9uPVfYAANbOpT3R4tiqxZ/exec",
    ALERT_EMAIL: "",
    FETCH_TIMEOUT_MS: MODE_APERCU_DEMO ? 3000 : 20000,
    FETCH_MAX_ATTEMPTS: MODE_APERCU_DEMO ? 1 : 3,
    FETCH_RETRY_DELAYS_MS: [2000, 4000],
    KEYS: {
      FAVORITES: "rc_radar_favorites_v2",
      COMPARE: "rc_radar_compare_v2"
    },
    AFFILIATE: {
      "RC Team": { param: "", value: "" },
      "Breizh Modélisme": { param: "", value: "" },
      "JMR Modélisme": { param: "", value: "" },
      "MyModelisme": { param: "", value: "" },
      "DriftParadiZ": { param: "", value: "" },
      "Drone-FPV-Racer": { param: "", value: "" },
      "Flash RC": { param: "", value: "" },
      "studioSPORT": { param: "", value: "" },
      "Horizon Hobby": { param: "", value: "" }
    },
    FRENCH_SHOPS: [
      { name: "RC Team", specialty: "Voitures, Avions, Bateaux RC", url: "https://www.rcteam.com", origin: "Boutique française" },
      { name: "Breizh Modélisme", specialty: "Voitures, Aéromodélisme, Bateaux RC", url: "https://breizh-modelisme.com", origin: "Boutique française" },
      { name: "JMR Modélisme", specialty: "Boutique RC Angers / Cholet", url: "https://angersjmr.com", origin: "Boutique française" },
      { name: "MyModelisme", specialty: "Voitures & Modélisme RC France", url: "https://www.mymodelisme.com", origin: "Boutique française" },
      { name: "DriftParadiZ", specialty: "Spécialiste RC Drift France", url: "https://driftparadiz.fr", origin: "Boutique française · livre en Europe" },
      { name: "Drone-FPV-Racer", specialty: "Drones FPV, pièces et équipements", url: "https://www.drone-fpv-racer.com", origin: "Boutique française · livre en Europe" },
      { name: "Flash RC", specialty: "Aéromodélisme, hélicoptères & RC", url: "https://www.flashrc.com", origin: "Boutique française" },
      { name: "studioSPORT", specialty: "Drones, FPV & caméras", url: "https://www.studiosport.fr", origin: "Boutique française · livre en Europe" },
      { name: "Horizon Hobby", specialty: "Arrma, Losi, Axial, E-flite (boutique de la marque)", url: "https://www.horizonhobby.com", origin: "Boutique allemande (marques américaines) · livre en Europe" },
    ],
    safeHttpUrl(url) {
      if (!url || typeof url !== "string") return null;
      let raw = url.trim();
      if (raw.startsWith("//")) raw = "https:" + raw;
      if (/^http:\/\//i.test(raw)) raw = raw.replace(/^http:\/\//i, "https://");
      try {
        const parsed = new URL(raw, window.location.origin);
        if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) return null;
        if (!parsed.hostname || parsed.hostname === "localhost" || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(parsed.hostname)) return null;
        return parsed.href;
      } catch (_e) { return null; }
    },
    normalizedHost(host) {
      return String(host || "").toLowerCase().replace(/^www\./, "");
    },
    isAllowedStoreUrl(url, shop) {
      const safe = this.safeHttpUrl(url);
      if (!safe) return null;
      try {
        const candidate = new URL(safe);
        const store = this.FRENCH_SHOPS.find((item) => item.name.toLowerCase() === String(shop || "").trim().toLowerCase());
        if (!store) return null;
        const expected = new URL(store.url);
        return this.normalizedHost(candidate.hostname) === this.normalizedHost(expected.hostname) ? safe : null;
      } catch (_e) { return null; }
    },
    isAllowedImageUrl(url, productUrl) {
      const safe = this.safeHttpUrl(url);
      if (!safe) return null;
      try {
        const image = new URL(safe);
        const product = this.safeHttpUrl(productUrl);
        if (product && this.normalizedHost(image.hostname) === this.normalizedHost(new URL(product).hostname)) return safe;
        return ["cdn.shopify.com", "placehold.co", "bfbr-prd.my.commercecloud.salesforce.com"].includes(image.hostname.toLowerCase()) ? safe : null;
      } catch (_e) { return null; }
    },
    loadJson(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_e) { return fallback; }
    },
    saveJson(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (_e) {}
    }
  };

  /* ======================================================================
     2A. LIENS SORTANTS (AFFILIATION & SUIVI ANONYME)
     ====================================================================== */
  function buildOutboundLink(offer, context) {
    const rawUrl = offer && offer.url;
    const baseUrl = ConfigStore.isAllowedStoreUrl(rawUrl, offer && (offer.shop || offer.name));
    if (!baseUrl) return "";

    const shopName = offer && (offer.shop || offer.name) ? String(offer.shop || offer.name).trim() : "";
    const cfg = shopName && ConfigStore.AFFILIATE ? ConfigStore.AFFILIATE[shopName] : null;
    const paramName = cfg && cfg.param ? String(cfg.param).trim() : "";
    const paramValue = cfg && cfg.value !== undefined && cfg.value !== null ? String(cfg.value).trim() : "";

    if (paramName !== "" && paramValue !== "") {
      try {
        const parsedUrl = new URL(baseUrl);
        parsedUrl.searchParams.set(paramName, paramValue);
        return parsedUrl.toString();
      } catch (_e) {
        return baseUrl;
      }
    }
    return baseUrl;
  }

  function trackOutboundClick({ shop, modelId, category, price, source }) {
    if (typeof window.plausible === "function") {
      window.plausible("Clic marchand", {
        props: {
          shop: shop || "",
          modelId: modelId || "",
          category: category || "",
          price: typeof price === "number" && Number.isFinite(price) ? price : null,
          source: source || ""
        }
      });
    }
  }

  /* ======================================================================
     2B. CACHE INDEXEDDB DU DERNIER BON CATALOGUE
     ====================================================================== */
  const CatalogCache = {
    DB_NAME: "rc_radar_catalog_db",
    STORE_NAME: "catalog_store",
    CACHE_KEY: "rc_radar_catalog_cache_v1",
    DB_TIMEOUT_MS: 2000,

    isAvailable() {
      try {
        return typeof window !== "undefined" && typeof window.indexedDB !== "undefined" && window.indexedDB !== null;
      } catch (_e) {
        return false;
      }
    },

    openDb() {
      return new Promise((resolve) => {
        if (!this.isAvailable()) {
          resolve(null);
          return;
        }
        let settled = false;
        const done = (db) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(db);
        };
        const timer = setTimeout(() => done(null), this.DB_TIMEOUT_MS);
        try {
          const req = window.indexedDB.open(this.DB_NAME, 1);
          req.onupgradeneeded = () => {
            try {
              const db = req.result;
              if (!db.objectStoreNames.contains(this.STORE_NAME)) {
                db.createObjectStore(this.STORE_NAME);
              }
            } catch (_e) {}
          };
          req.onsuccess = () => done(req.result);
          req.onerror = () => done(null);
          req.onblocked = () => done(null);
        } catch (_e) {
          done(null);
        }
      });
    },

    async load() {
      const db = await this.openDb();
      if (!db) return null;
      return new Promise((resolve) => {
        let settled = false;
        const done = (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          try { db.close(); } catch (_e) {}
          resolve(val);
        };
        const timer = setTimeout(() => done(null), this.DB_TIMEOUT_MS);
        try {
          const tx = db.transaction(this.STORE_NAME, "readonly");
          const store = tx.objectStore(this.STORE_NAME);
          const req = store.get(this.CACHE_KEY);
          req.onsuccess = () => done(req.result || null);
          req.onerror = () => done(null);
          tx.onerror = () => done(null);
          tx.onabort = () => done(null);
        } catch (_e) {
          done(null);
        }
      });
    },

    async save(rawModels, updatedAt) {
      if (!Array.isArray(rawModels) || rawModels.length === 0) return;
      const db = await this.openDb();
      if (!db) return;
      return new Promise((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          try { db.close(); } catch (_e) {}
          resolve();
        };
        const timer = setTimeout(done, this.DB_TIMEOUT_MS);
        try {
          const tx = db.transaction(this.STORE_NAME, "readwrite");
          const store = tx.objectStore(this.STORE_NAME);
          const nowIso = new Date().toISOString();
          store.put(
            {
              rawModels,
              savedAt: nowIso,
              updatedAt: updatedAt || nowIso
            },
            this.CACHE_KEY
          );
          tx.oncomplete = done;
          tx.onerror = done;
          tx.onabort = done;
        } catch (_e) {
          done();
        }
      });
    }
  };

  /* ======================================================================
     3. NORMALISATION DU CATALOGUE & CHARGEMENT API + SECOURS
     ====================================================================== */
  const CatalogService = {
    normalizeText(str) {
      return String(str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
    },
    // Rayons de boutique enregistrés par erreur comme des marques : jamais proposés dans le filtre
    BRAND_NOISE: new Set([
      "non renseigne", "non renseignee", "inconnu", "inconnue", "n/a", "na", "unknown", "-",
      "place a prendre", "produits arretes", "produits sur commande", "packs shippingbo", "top produit / modeles rc"
    ]),
    // Même marque écrite de plusieurs façons, ou nom à présenter correctement
    BRAND_LABELS: {
      "corally": "Team Corally", "team corally": "Team Corally", "yokomo": "Team Yokomo", "team yokomo": "Team Yokomo",
      "losi": "Losi", "team losi": "Losi", "fg": "FG", "fms": "FMS", "cen": "CEN", "cen racing": "CEN", "hpi": "HPI", "mst": "MST", "mjx": "MJX",
      "hb racing": "HB Racing", "rc4wd": "RC4WD", "xray": "XRAY", "atomic rc mini": "Atomic RC", "cross rc": "Cross RC",
      "action": "Action", "rastar": "Rastar", "siva": "Siva", "df models": "DF Models", "killer body": "Killerbody", "killerbody": "Killerbody",
      "eflite": "E-flite", "e flite": "E-flite", "max speed technology": "MST", "pro boat": "Pro Boat", "proboat": "Pro Boat", "revell": "Revell",
      "ez wings": "EZ-Wings", "doublee": "Double E", "double e": "Double E"
    },
    // Marque absente de la boutique mais écrite dans le titre
    TITLE_BRANDS: [
      [/\b(team )?corally\b/, "Team Corally"], [/\bcross[ -]?rc\b/, "Cross RC"], [/\bpro ?boat\b/, "Pro Boat"], [/\be-?flite\b/, "E-flite"],
      [/\bfm[ -]electrics?\b/, "FM Electrics"], [/\bdouble ?e\b/, "Double E"], [/\bdf[ -]models\b/, "DF Models"], [/\bturbo racing\b/, "Turbo Racing"],
      [/\bheng long\b/, "Heng Long"], [/\bmhd(pro|fly|3s)?\b/, "MHD"], [/\bblackzon\b/, "Blackzon"], [/\byikong\b/, "Yikong"], [/\bhoshi\b/, "Hoshi"],
      [/\bpichler\b/, "Pichler"], [/\bkavan\b/, "Kavan"], [/\bbilling\b/, "Billing Boats"], [/\bdumas\b/, "Dumas"], [/\bturkmodel\b/, "Turkmodel"],
      [/\bkrick\b/, "Krick"], [/\bromarin\b/, "Romarin"], [/\bmantua\b/, "Mantua"], [/\bvolantex\b/, "Volantex"], [/\bjoysway\b/, "Joysway"],
      [/\bhobby ?plus\b/, "Hobby Plus"], [/\bfuntek\b/, "Funtek"], [/\be-?zee\b/, "E-Zee"], [/\bsparko\b/, "Sparko"], [/\bveko\b/, "Veko"],
      [/\bcarisma\b/, "Carisma"], [/\bhobao\b/, "Hobao"], [/\budi\b/, "UDI"], [/\bamewi\b/, "Amewi"], [/\bhuina\b/, "Huina"], [/\bderbee\b/, "Derbee"],
      [/\bzd racing\b/, "ZD Racing"], [/\btfl\b/, "TFL"], [/\bkootai\b/, "Kootai"], [/\bcarrera\b/, "Carrera"], [/\bafx\b/, "AFX"],
      [/\bftx\b/, "FTX"], [/\bfms\b/, "FMS"], [/\bmjx\b/, "MJX"], [/\bxray\b/, "XRAY"], [/\bcen\b/, "CEN"], [/\bhbz\d+/, "HobbyZone"],
      [/\b(scx10|scx24|scx30|ax24|axi-?\d+)\b/, "Axial"], [/\btraxxas\b/, "Traxxas"], [/\btamiya\b/, "Tamiya"], [/\bkyosho\b/, "Kyosho"], [/\bt2m\b/, "T2M"], [/\bhpi\b/, "HPI"]
    ],
    // Marque propre : celle de la boutique, sinon celle du titre
    brandOf(m) {
      const clean = this.cleanBrand(m.brand);
      if (clean) return clean;
      const t = this.normalizeText(m.model);
      const hit = this.TITLE_BRANDS.find(([re]) => re.test(t));
      return hit ? hit[1] : null;
    },
    // Échelles contrôlées une par une dans les boutiques et chez les fabricants (25/12/2026), par référence fabricant.
    // Elles passent avant le relevé, qui confond parfois l'échelle du véhicule avec celle de ses pièces (« transmission 1/10 »).
    CHECKED_SCALES: {
      "1/5": ["TRX109076-4"],
      "1/6": ["TRX77097-4", "TRX77036-4"],
      "1/7": ["TRX85086-4"],
      "1/8": ["COR00285"],
      "1/10": [
        "TRX58214-4", "TRX58434-4", "TRX74154-4", "TRX82256-4", "TRX88086-84", "TRX136454-4", "COR00293", "MST532207",
        "HPI118000", "HPI120098", "HPI120102", "HPI160781", "KYO34419T2",
        "TAM47372", "TAM47512", "TAM47517", "TAM58346", "TAM58452", "TAM58568", "TAM58587", "TAM58613", "TAM58623", "TAM58630",
        "TAM58643", "TAM58650", "TAM58674", "TAM58721", "TAM58746", "TAM58747", "TAM58749", "TAM58750"
      ],
      "1/16": ["TRX107154-1", "TRX107454-1", "TRX108076-1", "TRX108164-1"], // gamme « Mini » de Traxxas
      "1/20": ["T2MT805", "T2MT806"]
    },
    checkedScale(m) {
      const refs = this.refsOf(m);
      const hit = Object.keys(this.CHECKED_SCALES).find((scale) => this.CHECKED_SCALES[scale].some((r) => refs.includes(r)));
      if (hit) return hit;
      const t = this.normalizeText(`${m.brand || ""} ${m.model || ""}`);
      if (/\btraxxas\b/.test(t) && /\bmini (slash|xrt|maxx)\b/.test(t)) return "1/16";
      if (/\bcrx2\b/.test(t)) return "1/10";
      if (/\bventure ?18/.test(t)) return "1/18";
      return null;
    },
    // Transmission : sans objet pour un bateau ou une moto ; toute la gamme TRX-4M est en 4 roues motrices
    driveOf(m) {
      const t = this.normalizeText(`${m.brand || ""} ${m.model || ""}`);
      if (this.fixCategory(m) === "Eau" || SearchEngine.classifyTerreText(t) === "moto") return null;
      if (/\btrx-?4mt?\b/.test(t)) return "4WD";
      return m.drive || null;
    },
    // Vitesse contrôlée : la XO-1 dépasse 160 km/h, le relevé en lisait 96
    speedOf(m) {
      if (this.refsOf(m).includes("TRX64077-3")) return 160;
      return typeof m.speed_claim_kmh === "number" ? m.speed_claim_kmh : null;
    },
    // Échelle écrite dans le titre (« 1/10 », « 1:14 ») ou évidente d'après la gamme
    scaleOf(m) {
      const checked = this.checkedScale(m);
      if (checked) return checked;
      const t = this.normalizeText(`${m.model || ""}`);
      const found = Array.from(t.matchAll(/(?:^|[^\d.,\/])1\s?[\/:]\s?(\d{1,3})(?![\d\/]|[.,]\d)/g)).map((x) => Number(x[1])).filter((n) => n >= 4 && n <= 150);
      if (new Set(found).size === 1) return `1/${found[0]}`;
      if (m.scale) return m.scale;
      if (/\b(trx-?4mt?|txc-4m)\b/.test(t)) return "1/18";
      if (/\b(scx24|ax24)\b/.test(t)) return "1/24";
      if (/\bscx30\b/.test(t)) return "1/30";
      if (/\bmini-?z\b/.test(t) && !/\b(buggy|4x4|moto|monster|jimny|jeep|wrangler|4runner|hilux|optima|inferno|mx-01|mb-010)\b/.test(t)) return "1/28";
      return null;
    },
    brandKey(raw) {
      return this.normalizeText(raw).replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
    },
    isBrandNoise(raw) {
      const n = this.normalizeText(raw);
      return !n || this.BRAND_NOISE.has(n);
    },
    // Nom de marque unique, utilisé par le filtre « Marque »
    cleanBrand(raw) {
      if (this.isBrandNoise(raw)) return null;
      const txt = String(raw).trim();
      const known = this.BRAND_LABELS[this.brandKey(txt)];
      if (known) return known;
      if (txt !== txt.toLowerCase()) return txt;
      return txt.replace(/[-_]+/g, " ").replace(/(^|\s)(\S)/g, (_m, sp, c) => sp + c.toUpperCase());
    },

    isMerchOrNonRcProduct(m) {
      // La Volkswagen Polo n'est pas un vêtement ; « XXL » ou « XS » est une taille d'avion, pas de t-shirt
      let title = this.normalizeText(`${m.brand || ""} ${m.model || ""}`)
        .replace(/\b(volkswagen|vw) polo\b/g, "volkswagen").replace(/\bpolo r wrc\b/g, "wrc");
      if (m.category === "Air") title = title.replace(/\b(xs|xxl|xxxl)\b/g, " ");
      if (/\b(test product|produit test|produit de test|pokemon)\b/.test(title)) return true;
      const meta = this.normalizeText(`${m.style || ""} ${m.kit_type || ""}`);

      if (/\b(merch|merchandising|vetement|vetements|textile|apparel|clothing|goodies|lifestyle|wear)\b/.test(meta)) {
        return true;
      }

      const strictMerchPattern = new RegExp(
        "\\b(" +
          "pull|pulls|hoodie|hoodies|sweat|sweatshirt|a capuche|capuche|" +
          "t-shirt|tshirt|tee-shirt|tee shirt|polo|polos|chemise|veste|blouson|parka|doudoune|coupe-vent|gilet|" +
          "pantalon|jogging|casquette|casquettes|snapback|trucker|beanie|bonnet|bonnets|chapeau|" +
          "chaussette|chaussettes|chaussure|chaussures|basket|baskets|gant|gants|" +
          "vetement|vetements|textile|apparel|clothing|merch|merchandising|goodies|" +
          "porte-cle|porte-cles|porte cle|porte cles|keychain|lanyard|tour de cou|" +
          "mug|mugs|tasse|gourde|gobelet|poster|affiche|drapeau|parapluie|serviette|" +
          "tapis de stand|pit mat|carte cadeau|bon d'achat|cheque cadeau|gift card|calendrier|lunettes de soleil" +
        ")\\b"
      );
      if (strictMerchPattern.test(title)) {
        return true;
      }

      const hasCompleteRcMarker = /\b(rtr|rtf|bnf|pnp|artr|kit complet)\b/.test(`${title} ${meta}`);
      if (!hasCompleteRcMarker) {
        const softMerchPattern = /\b(sticker|stickers|autocollant|autocollants|decal|decals|ecusson|banniere|banner|taille\s+(xs|s|m|l|xl|xxl|xxxl)|xs|xxl|xxxl)\b/;
        if (softMerchPattern.test(title)) {
          return true;
        }
      }

      return false;
    },
    // Garde-fou : une voiture étiquetée « Air » par erreur repasse en « Terre »
    fixCategory(m) {
      const cat = m.category === "Air" || m.category === "Eau" ? m.category : "Terre";
      const t = CatalogService.normalizeText(`${m.brand || ""} ${m.model || ""}`);
      if (cat !== "Eau" && /\b(bateau|race boat|wave chopper|rc surfer|chalutier|turkmodel|traxxas disruptor)\b/.test(t)) return "Eau";
      if (cat === "Terre" && (/\b(sky ?watcher)\b/.test(t) || (/\bmultiplex\b/.test(t) && !/\b(voiture|crawler|buggy|truck)\b/.test(t)))) return "Air";
      if (cat !== "Air") return cat;
      if (/\b(bateau|racent atomic)\b/.test(t)) return "Eau";
      const carCue = /\b(voiture|hobao|hyper vse?|hyper vte?|buggy|truggy|monster truck|monster|crawler|short course|touring|drift|2wd|4wd|4x4|6x6|6wd|carrosserie|porsche|gt3|rally|rallye)\b/.test(t);
      const airCue = /\b(avion|planeur|drone|fpv|helico|helicoptere|quadri|quadricoptere|whoop|cinewhoop|tinywhoop|warbird|glider|biplan|spitfire|cessna|aile volante|multirotor|hexacopter|jet|edf|vtol)\b/.test(t);
      return carCue && !airCue ? "Terre" : cat;
    },
    // Garde-fou : corrige les types que le relevé des boutiques classe mal
    fixStyle(m) {
      const style = m.style || null;
      const t = CatalogService.normalizeText(`${m.brand || ""} ${m.model || ""}`);
      // Une voiture rangée en « Avion » retrouve un type de voiture
      if (m.category === "Air" && CatalogService.fixCategory(m) === "Terre" && (!style || /^(avion|planeur)/i.test(style))) {
        if (/\b(buggy|hyper vse?)\b/.test(t)) return "Buggy";
        if (/\b(truggy|hyper vte?)\b/.test(t)) return "Truggy";
        return null;
      }
      const category = CatalogService.fixCategory(m);
      if (category === "Eau" && m.category !== "Eau") return /\b(race boat|disruptor)\b/.test(t) ? "Offshore / Vitesse" : "Bateau";
      if (category === "Eau") return CatalogService.fixBoatStyle(t, style);
      if (category === "Air") {
        const sub = SearchEngine.classifyAirSub(m);
        if (sub === "drone") return CatalogService.droneStyle(t);
        if (sub === "helicoptere") return "Hélicoptère";
        return CatalogService.fixPlaneStyle(t, /^(avion|planeur)/i.test(style || "") ? style : "Avion");
      }
      const sub = SearchEngine.computeTerreSub(m);
      return sub === "voiture" ? CatalogService.fixCarStyle(t, style) : CatalogService.fixTruckStyle(t, style, sub);
    },
    // Trois familles de drones, lues dans le nom du modèle (« drone » reste dans chaque nom : classifyAirSub s'en sert)
    droneStyle(t) {
      // Pilotage en immersion : Avata, modèles vendus avec lunettes, marques de racers et de whoops
      if (/\b(avata|lunettes|goggles|racer|\w*whoops?|betafpv|cetus|iflight|nazgul|geprc|emax|tinyhawk|foxeer|diatone|flywoo|happymodel|mobula\w*|fpv|bnf|pnp|elrs|crossfire|crsf|analog|analogique|axisflying|deepspace|ratefpv|sub250|hglrc|caddx|newbeedrone|darwinfpv|oddityrc|droneer|speedybee|by dfr)\b/.test(t)) return "Drone FPV";
      if (/\b(dji|mavic|autel|hubsan|fimi|potensic|hoverair|antigravity)\b/.test(t)) return "Drone photo / vidéo";
      return "Drone loisir";
    },
    fixBoatStyle(t, style) {
      if (/\b(voilier|dragon rc|dragon 1\/12|polar ship fram|colin archer)\b/.test(t)) return "Voilier";
      if (/\b(catamaran|hydroplane|slo[ -]?mo|racent atomic|mad shark|mad flow)\b/.test(t)) return "Catamaran / Hydro";
      // Une coque en V (deep-V) est un offshore, jamais un catamaran
      if (style === "Catamaran / Hydro" && /\bdeep[ -]?v\b/.test(t)) return "Offshore / Vitesse";
      // Bateaux de travail, vedettes et yachts à moteur
      if (/\b(tug|tug boat|remorqueur|sauvetage|fishing boat|shrimp boat|chalutier|patrol|brise glace|speed yacht|salina yacht|mega yacht|san diego|kit yacht|yacht electrique|najade|katja|lisa m|victoria de krick|fairmount|calypso|mercantic|smit rotterdam|zeeland)\b/.test(t)) return "Bateau";
      // Ces marques vendent des maquettes navigantes, pas des bateaux de vitesse
      if (style === "Offshore / Vitesse" && /\b(billing|turkmodel|dumas|romarin|krick)\b/.test(t)) return "Bateau";
      return style;
    },
    fixPlaneStyle(t, style) {
      if (!/^avion/i.test(style || "")) return style;
      if (/\b(planeur|motoplaneur|glider|freeman|radian|conscendo)\b/.test(t)) return "Planeur / Motoplaneur";
      if (/\b(boeing|787|beechcraft|ec-?1500|air tractor)\b/.test(t)) return "Avion";
      // Jets et avions de chasse
      if (/\b(edf|jet|viper|f-?16|f-?86|mig|rafale|scorpion|l-?39|habu|marlin|v1200|b-?25|raf fighter|usaaf fighter|acromaster|learjet|slick x360|parkmaster)\b/.test(t)) return "Avion Voltige / Warbird";
      // Ailes hautes et avions-écoles : le même modèle garde le même type dans toutes les boutiques
      if (/\b(skytrainer|gyro trainer|sport cub|mini cub|carbon cub|super cub|pa-?18|champ|aeroscout|apprentice|trainstar|sport flyer|school fighter|funcub|funnycub|beaver|maule|ranger|timber(?! x\b))\b/.test(t)) return "Avion Débutant";
      if (/\bstol\b/.test(t)) return "Avion";
      return style;
    },
    // Types évidents d'après le nom du modèle : le même modèle garde le même type dans toutes les boutiques
    fixCarStyle(t, style) {
      if (/\b(maxx slash|slash)\b/.test(t)) return "Short Course";
      if (/\b(savage|xrt|widemaxx|wide-maxx)\b/.test(t)) return "Monster Truck";
      if (/\b(infraction|felony|vendetta|limitless)\b/.test(t)) return "Piste / Touring";
      if (/\b(fazer|rs4|sport 3)\b/.test(t) && !/\b(drift|mad van|madvan)\b/.test(t)) return "Piste / Touring";
      if (/\binferno\b/.test(t) && !/\b(truggy|mp10t|st)\b/.test(t)) return "Buggy";
      if (style === "Truggy" && /\bbuggy\b/.test(t) && !/\btruggy\b/.test(t)) return "Buggy";
      if (style === "Buggy" && /\btruggy\b/.test(t) && !/\bbuggy\b/.test(t)) return "Truggy";
      if (style) return style;
      const rules = [
        ["Rallye", /\b(wrc|rally|rallye)\b/],
        ["Short Course", /\b(short course|desert truck|sc[ -]?truck|sc|jumpshot|raptor|apache|x-sc|vyper|pirate shooter|kb10l)\b/],
        ["Truggy", /\b(truggy|fightertruggy|stadium truck|rustler|furago|carnage|rc10t|t7|spryte st|bullet st|venom)\b/],
        ["Crawler", /\b(crawler|land cruiser|bronco|venture18|gs02f?|buffalo|vrd|g63|axp8|jeep|willys|mogrich|rock racer|trail truck|fcx10\w*|lc80|g6-01)\b/],
        ["Monster Truck", /\b(monster\w*|mt|m\. ?truck|mt10|mt18|bigfoot|stampede|hoss|hooss|maxx|punisher|kagama|quantum|gorgon|ramraider|drakuro|khaos|fasttruck\w*|tb8|midnight pumpkin|lunch box|wild willy|clod buster|mad zombie|bad beetle|crusher|gunner|hyper rapide|df-?06|stx)\b/],
        ["Buggy", /\b(buggy|desert b\.?|sand car|sand master|axxe|hornet|grasshopper|frog|astute|avante|hotshot|spark xb-?6|syncro-?\d?|asuga|jato|hyper vs\w*|vse|8ight\w*|spirit nxt|rc10|fun cross|marder|fast attack|snake|mad ?max|reeper|hyper go|frenzy|raptor ii|stinger|kansas|pirate|mud mad|n51[78])\b/],
        ["Piste / Touring", /\b(nano[ -]?ttr|rs4|sport 3|fazer|micro sport|micro muscle|1\/76\w*|1\/87|rookie speed|tcr(-m)?|rc28r|rc12l|a12x|f-?104|formule 1|x1 2027|sportsline|sportline|challenge line|tt-?01e?|xm-01|c11|imsa|gt3\w*|gt24|plazma|fantom|vte2|amg|on road|ravaglia|warsteiner|porsche|subaru|panther racing|g4 e-class|disruptor)\b/]
      ];
      const hit = rules.find(([, re]) => re.test(t));
      return hit ? hit[0] : null;
    },
    fixTruckStyle(t, style, sub) {
      if (/\bxrt\b/.test(t) && style === "Camion de course") return "Monster Truck";
      if (sub === "chantier") {
        // Un camion routier à benne reste un camion ; un tombereau est une machine de chantier
        if (/\b(tombereaux?|a40g|a60h|articule)\b/.test(t)) return "Engin de chantier";
        if (/\b(bennes?|kipper|dump truck|camion-benne)\b/.test(t) && !/\b(pelleteuse|chargeuse)\b/.test(t)) return "Camion benne";
        return style === "Crawler" || !style ? "Engin de chantier" : style;
      }
      if (sub !== "camion") return style;
      if (/\bkipper\b/.test(t)) return "Camion benne";
      if (/\b(reinert|hahn|tankpool\d*|buggyra)\b/.test(t)) return "Camion de course";
      // Camions militaires et tout-terrain
      if (/\b(militaire|cross[ -]?rc|unimog|hummer)\b/.test(t)) return style === "Crawler" && !/\bmc8\b/.test(t) ? style : "Camion";
      // Un camion routier n'est pas un engin de chantier
      const isRoadTruck = /\b(scania|volvo fh ?\d*|man tg[asx]|actros|arocs|aeromax|globe liner|king hauler|grand hauler|globetrotter|depanneur|depanneuse|semi-remorque|remorque)\b/.test(t);
      if (isRoadTruck || style === "Engin de chantier") return "Routier / Benne";
      return style;
    },
    /* ------------------------------------------------------------------
       NATURE DU PRODUIT : ce que la boutique vend réellement.
         ready   = prêt à rouler / voler / naviguer (PROUVÉ)
         bind    = presque prêt (BNF, PNP, ARTR... : radio ou récepteur à prévoir)
         kit     = véhicule complet à monter
         unknown = rien ne prouve le contenu -> « Contenu à vérifier »
         body    = carrosserie seule
         part    = pièce, accessoire, outillage, électronique
       Règle : sans preuve, on ne dit JAMAIS « prêt à rouler ».
       kit_type, style et remote_included ne sont pas des preuves : le backend
       les remplit par défaut (RTR / Buggy / true) quand la boutique ne dit rien.
       ------------------------------------------------------------------ */
    KIND_LABELS: {
      ready: "Prêt à l'emploi",
      bind: "Presque prêt : équipement à prévoir",
      kit: "Kit à monter",
      unknown: "Contenu à vérifier chez la boutique",
      body: "Carrosserie seule",
      part: "Pièce / accessoire",
      trailer: "Remorque seule, vendue sans camion"
    },
    // Boutiques dont le catalogue est surtout fait de pièces : sans preuve = pas une voiture
    PARTS_FIRST_SHOPS: ["driftparadiz"],
    // Boutiques aux titres trop vagues pour se fier à la marque seule
    VAGUE_TITLE_SHOPS: ["mymodelisme"],

    // Coupe le titre avant la liste de ce qui est fourni ou non (« + Batterie », « sans radio »...)
    coreTitle(txt) {
      return txt
        .replace(/\([^)]*\)?/g, " ")
        .replace(/\s(\+|avec|sans|pas de|pas batterie|et chargeur)\s.*$/, " ")
        .replace(/\s[-\u2013\u2014]\s+(moteur|batterie|accu|chargeur|pas|sans|avec)\b.*$/, " ")
        .replace(/\s+/g, " ")
        .trim();
    },

    kindFromTitle(brand, title, url, shop) {
      const norm = (x) => CatalogService.normalizeText(x).replace(/[\u2019`]/g, "'");
      const shopKey = norm(shop);
      const partsFirst = this.PARTS_FIRST_SHOPS.includes(shopKey);
      // « Mustang RTR » est le nom d'un préparateur, pas la mention « prêt à rouler »
      const dropRtrName = (x) => x.replace(/\bmustang(\s+gt)?\s+rtr\b/g, "mustang").replace(/\brtr\s+(s650|spec)\b/g, "$1");
      const brandKey = norm(brand).replace(/-/g, " ");
      // Mots qui ressemblent à des pièces mais n'en sont pas
      let name = dropRtrName(norm(title)).replace(/^[^a-z0-9]+/, "")
        .replace(/\bchargeuses? sur (pneus|roues)\b/g, "chargeuse").replace(/\b\d roues motrices\b/g, "4wd")
        .replace(/\bideal pour .*$/, " ").replace(/\b(avec )?trains? (electriques?|rentrants?)\b/g, " ")
        .replace(/^(dji (?:avata|neo|fpv|flip)\b.*?)\s*(?:et|with|avec|\+)\s+goggles\b.*$/, "$1")
        .replace(/\b\d+ axes\b/g, " ").replace(/\brouleau compresseur\b/g, "engin rouleau").replace(/\btoyo tires\b/g, "toyo").trim();
      // La boutique répète souvent la marque au début du titre (« DJI Batterie... »)
      if (brandKey && name.replace(/-/g, " ").startsWith(brandKey + " ")) name = name.slice(brandKey.length + 1).trim();
      const full = `${norm(brand)} ${name}`.trim();
      const core = this.coreTitle(name);
      const slug = dropRtrName(norm(String(url || "").split(/[?#]/)[0].split("/").filter(Boolean).pop() || "").replace(/[-_]+/g, " "));

      // 1. Le titre commence par le nom d'une pièce : c'est une pièce, quoi qu'il dise ensuite
      if (/^(carrosserie|carrosseries|body|coque)\b/.test(core) || /\b(carrosserie seule|body set|body shell|autoscale)\b/.test(core)) return "body";
      const componentStart = /^(moteur|variateur|esc|servo|servomoteur|batterie|accu|lipo|lihv|nimh|chargeur|station|radiocommande|radio|recepteur|emetteur|gyro|gyroscope|controleur|camera|vtx|lunettes|masque|antenne|frame|telecommande|protection|protections|adaptateur|cable|housse|sacoche|etui|filtre|filtres|helice|helices|pales|support|supports|dragonne|hub|platine|amortisseur|amortisseurs|pneu|pneus|jante|jantes|roue|roues|pignon|couronne|cardan|cardans|fusee|fusees|direction|compteur|dongle|cle usb|simulateur|goggles|fuselage|circuit|boite|sac|kit (de|d'|led|\d+ led|vis|roulements?|decoration|liaison|etriers|interieur|treuil|hydra))(?=\s|$|[a-z])/;
      if (componentStart.test(core)) return "part";
      // Lot, pack, combo : pièce seulement s'il contient des composants
      if (/^(set|pack|lot|combo|ensemble)\b/.test(core) && /\b(variateur|moteur|batterie|accu|lipo|servo|servos|outil|outils|tournevis|platines?|couleurs|filtres?|triangles?|pneus?|jantes?|baies?|esc|brushless \d+ ?amp|fusees|souder|transformation)\b/.test(core)) return "part";
      // Remorque vendue seule : rangée avec les camions
      if (!/^camion\b/.test(core)) {
        if (/^(?:\S+\s+){0,3}(semi[ -]?remorques?|remorques?|semi[ -]citerne|semi porte|plateau (remorque|de chantier)|porte-engins|pole trailer|trailer)\b/.test(core) || /\b(semi trailer|pole trailer|tank trailer|flatbed)\b/.test(core)) return "trailer";
      }

      // 2. Preuves écrites par la boutique
      const readyRe = /\b(rtr|rtf|readyset|ready set|ready to run|ready to fly|prete? a (rouler|voler|naviguer|l'emploi)|kit complet|first mini-?z)\b/;
      const bindRe = /\b(bnf|pnp|artr|arts|artf|arf|atr|rr|bind and fly|plug and play|almost rtr|almost ready)\b/;
      const kitRe = /\b(kit|kits|roller|arr|a monter|chassis kit|kit chassis|semi-assemble|xsa)\b/;
      const vehicleRe = /\b(voiture|buggy|truggy|monster|crawler|short course|truck|camion|touring|pan ?car|chassis|moto|bateau|voilier|avion|planeur|helicoptere|drone|pelleteuse|tracteur|scale|on road|4wd|2wd|rwd|awd|fwd)\b/;
      const partRe = new RegExp(
        "\\b(" +
          "station de recharge|hub de charge|charging hub|chargeurs?|aio|4en1|4-en-1|4in1|controleur|flight controller|stack|pdb|bec|ubec|osd|" +
          "conversion|upper deck|lower deck|main deck|chassis nu|carrosseries?|body|lexan|pneus?|jantes?|roues?|wheel|tires?|" +
          "amort|amortisseurs?|ressorts?|triangles?|bras (de suspension|inferieurs?|superieurs?)|fusees?|porte-fusees?|moyeux?|cardans?|carden|noix de cardan|axes?|hexagones?|" +
          "pignons?|couronne|differentiel|cellule|boites? (de|a) vitesses?|aileron|pare-chocs?|pare chocs?|bumper|support|" +
          "biellettes?|palonnier|sauve-servo|courroie|roulements?|visserie|echappement|echap|resonateur|bougie|filtres?|reservoir|" +
          "pieces?|spares?|upgrade|option parts|platines?|bulkhead|spur gear|helices?|pales|canopy|bulle|fuselage|train d'atterrissage|" +
          "gouvernail|safran|peintures?|bombe|huile|graisse|outils?|tournevis|sac|valise|mallette|etui|servos?|variateur|recepteur|gyroscope seul|" +
          "adaptateurs?|adapter|cables?|housse|sacoche|dragonne|protecteur|carte sd|microsd|pare-soleil|rallonge|connecteurs?|ventilateur|" +
          "simulateur|realflight|aerofly|game commander|interlink|goggles|rc motion|air unit|accastillages?|grand prix 50|melangeur|mixeur|pince mecanique|" +
          "decoration|autocollante?s?|stickers?|compresseur|etau|planche de reglage|banc de reglage|vibreurs?|pokemon|coffret|supports? de|low profile" +
        ")\\b"
      );
      const hasPart = partRe.test(core);

      if (partsFirst) {
        if (/\bartr\b/.test(name)) return "bind";
        if (readyRe.test(name)) return "ready";
        if ((hasPart || /\b(graphite|carbone)\b/.test(core)) && !/\bcombo kit over-d10\b/.test(core)) return /\b(carrosseries?|body|lexan)\b/.test(core) ? "body" : "part";
        if (/\b(chassis kit|kit chassis|kit competition|kit assemble|kit "assemble")\b/.test(`${core} | ${slug}`) || /\b(drift kit|spec kit|kit over-d10|kit rmx)\b/.test(core)) return "kit";
        if (/^(rc drift|voiture|(mst )?(rmx|fxx|frx|mrx|tcr|cfx)\b(?!.*\b(aluminium|carbone)\b)|stage-d\d+)/.test(core)) return "unknown";
        // Reste du catalogue : carrosserie si le titre est un nom de voiture, sinon pièce
        const carName = /\b(nissan|toyota|mazda|bmw|mercedes|audi|porsche|honda|subaru|mitsubishi|lexus|ford|dodge|chevy|chevrolet|chevelle|camaro|lancia|alfa|ferrari|lamborghini|mclaren|volkswagen|vw|volvo|hyundai|suzuki|daihatsu|datsun|infiniti|tesla|silvia|skyline|supra|soarer|chaser|cresta|laurel|cefiro|crown|sprinter|trueno|corolla|celica|impreza|lancer|evo|hilux|mustang|charger|challenger|corvette|pickup|sedan|gtr?|gt-r|gt86|gr86|s1[345]|180sx|240sx|350z|370z|rx-?[378]|mx-?5|jzx\d+|jza\d+|ae86|eg6|ek9|civic|prius|lbmt|jz3|rs73|r3[2345]|e30|e36|e46|e92|delorean)\b/;
        const bodyBrand = /^(aplastics|addiction|pandora|killer ?body|d'like|tetsujin|bodyart|rc art|abc hobby|team yokomo|yokomo|overdose|shibata|tamiya|kyosho|max speed|rhino|topline|hpi)/.test(norm(brand));
        if (/^ps-taka/.test(norm(brand))) return "part"; // planches de stickers
        if (/^aplastics/.test(norm(brand)) || /^pandora/.test(norm(brand)) || /^killer ?body/.test(norm(brand)) || /^addiction/.test(norm(brand))) return "body";
        return carName.test(name) && !/\b(aluminium|alu|moteur|servo|gyro|yd-?2|rdx|galm|grk\d?)\b/.test(name) && (bodyBrand || !/\d{4,}kv/.test(name)) ? "body" : "part";
      }

      const partial = /\b(sans radio|sans carrosserie|voiture uniquement|uniquement voiture|seule)\b/.test(name);
      if (readyRe.test(name) || /\brts\b/.test(name)) return partial ? "bind" : "ready";
      if (bindRe.test(core)) return kitRe.test(core) && /\barr\b/.test(core) ? "kit" : "bind";
      if (kitRe.test(core) || (!hasPart && /\bkit( \S+)?$/.test(name))) return hasPart && !vehicleRe.test(core) ? "part" : "kit";
      // « Porsche 911 (carrosserie pré-peinte) » Tamiya : voiture en kit avec carrosserie peinte
      if (hasPart) return /\b(carrosseries?|body|lexan)\b/.test(core) ? "body" : "part";
      if (/^(futaba|spektrum|flysky|sanwa|real-?flight)\b/.test(full) || /\b(futaba|spektrum) (t|r|radio|combo)/.test(name) || /\b(pour|for|compatible)\s+(?!enfants?|debutants?)[a-z0-9]/.test(core)) return "part";
      if (/\bchassis\b/.test(core)) return "kit";
      if (readyRe.test(slug)) return partial ? "bind" : "ready";

      // 3. Fabricants dont l'usage est constant quand le titre ne dit rien
      if (!this.VAGUE_TITLE_SHOPS.includes(shopKey)) {
        if (/\btamiya\b/.test(full) || /\b(creator edition|edition createur)\b/.test(core)) return "kit";
        if (/\b(dumas|billing|krick|turkmodel|mantua|romarin|aero-naut|scientific-mhd)\b/.test(full)) return "kit";
        if (!partial && /\b(traxxas|trx-?4m?|trx-?6|x-maxx|widemaxx|rustler|hoss|unlimited desert racer|arrma|ftx|maverick|huina|mjx|hyper go|volantex|wltoys|funtek|turbo racing|blackzon|amewi|e-zee|double ?e|rastar|hpi|pirate|pro-?boat)\b/.test(full)) return "ready";
      }
      return "unknown";
    },

    // Nature lue par le backend dans le rayon de la boutique (champ shop_kind, backend V3.9)
    kindFromShopType(offer) {
      return { pret: "ready", kit: "kit", carrosserie: "body", piece: "part" }[offer.shop_kind] || null;
    },

    // Motorisation lue dans le titre. Même règle que detectMotorFromTitle_() du backend.
    titleMotor(title, category) {
      const t = CatalogService.normalizeText(title);
      const thermalWord = category === "Air"
        ? /\b(moteur (thermique|essence|nitro)|avion thermique|nitro|essence|gasoline)\b/
        : /\b(thermique|nitro|essence|gasoline|gas|gaz)\b/;
      const electricWord = /\b(electrique|electric|electro|brushless|brushed|lipo)\b/;
      if (thermalWord.test(t) && !electricWord.test(t) && !/\bdissipateur\b/.test(t)) return "Thermique";
      if (/\b(zenoah|ke21\w*|picco|2[0-9] ?cc|3[0-9] ?cc|mach 28|savage x(l)? (4\.6|5\.9))\b/.test(t) && !electricWord.test(t)) return "Thermique";
      if (/\b(brushless|sans charbons?|blx\w*|bl-?\d?s|bl|vxl|vx3|flux|velineon)\b/.test(t)) return "Brushless";
      if (/\b(brushed|charbons?|mega ?\d{3}|xl-?5|titan)\b/.test(t)) return "Brushed";
      return null;
    },

    // « Bateau Exocet Graphix », « Drone WiFi CX-10W » : le titre nomme un véhicule, même au rayon pièces.
    // Même règle que isVehicleTitle_() du backend.
    namesVehicle(title) {
      const t = this.normalizeText(title);
      return /^(?:\S+ ){0,2}(?:drone|dronne|bateau|voiture|helicoptere|avion)\b/.test(t)
        && !/\b(pour|helices?|batteries?|accus?|chargeurs?|moteurs?|carrosseries?|pieces?|support|sac|valise|radio|radiocommande|telecommande seule|remorque|simulateur)\b/.test(t);
    },

    kindOf(model) {
      if (model._kind) return model._kind;
      const offers = Array.isArray(model.offers) && model.offers.length ? model.offers : [{}];
      const allPartsFirst = offers.every((o) => this.PARTS_FIRST_SHOPS.includes(CatalogService.normalizeText(o.shop)));
      const kinds = offers
        // Une boutique « pièces » ne tranche pas seule si une boutique généraliste vend la même référence
        .filter((o) => allPartsFirst || !this.PARTS_FIRST_SHOPS.includes(CatalogService.normalizeText(o.shop)))
        .map((o) => {
          const byTitle = this.kindFromTitle(model.brand, o.title_raw || model.model, o.url, o.shop);
          const byShop = this.kindFromShopType(o);
          // FG : une voiture complète rangée par la boutique avec les pièces
          if (byShop === "part" && this.namesVehicle(o.title_raw || model.model)) return byTitle === "part" || byTitle === "body" ? "unknown" : byTitle;
          if (byShop === "part" && byTitle === "unknown" && /^fg (challenge|sport)s?[ -]?line \d{3}e?\b/.test(CatalogService.normalizeText(`${model.brand || ""} ${model.model || ""}`))) return "unknown";
          if (!byShop || byTitle === "trailer") return byTitle;
          // Le rayon « pièces / carrosserie » de la boutique l'emporte, sauf preuve écrite dans le titre
          if (byShop === "body" || byShop === "part") return byTitle === "ready" || byTitle === "kit" ? (byShop === "body" && byTitle === "kit" ? "body" : byTitle) : byTitle === "body" ? "body" : byShop;
          return byTitle === "unknown" ? byShop : byTitle;
        });
      let kind;
      const isLoose = (k) => k === "body" || k === "part";
      if (kinds.includes("trailer")) kind = "trailer";
      else if (kinds.every(isLoose)) kind = kinds[0];
      else if (kinds.some(isLoose)) kind = "unknown"; // les boutiques se contredisent : on ne promet rien
      else kind = ["kit", "bind", "ready"].find((k) => kinds.includes(k)) || "unknown"; // en cas de désaccord, le moins complet
      if (this.isMerchOrNonRcProduct(model)) kind = "part";
      return kind;
    },

    isPartOrAccessory(model) {
      const kind = this.kindOf(model);
      return kind === "part" || kind === "body";
    },

    // 0 = prêt · 0.5 = presque prêt · 1 = kit · 1.5 = à vérifier · 2 = pièce ou carrosserie
    getCompletenessRank(model) {
      return { ready: 0, bind: 0.5, kit: 1, unknown: 1.5, trailer: 1.8, body: 2, part: 2 }[this.kindOf(model)];
    },
    compareOffers(a, b) {
      if (a.stockRank !== b.stockRank) return a.stockRank - b.stockRank;
      if (a.deliveredPrice !== b.deliveredPrice) return a.deliveredPrice - b.deliveredPrice;
      return a.catalogPrice - b.catalogPrice;
    },
    sanitizeModels(rawList) {
      if (!Array.isArray(rawList)) return [];
      const models = rawList
        .filter((m) => m && typeof m === "object" && Array.isArray(m.offers) && m.offers.length > 0)
        .filter((m) => !this.isMerchOrNonRcProduct(m))
        .map((m) => {
          const offers = m.offers
            .filter((o) => o && ConfigStore.isAllowedStoreUrl(o.url, o.shop))
            .map((o) => {
              const priceEur = typeof o.price_eur === "number" && o.price_eur > 0 ? o.price_eur : null;
              const shippingEur = typeof o.shipping_eur === "number" && o.shipping_eur >= 0 ? o.shipping_eur : null;
              const priceKnown = priceEur !== null;
              const deliveredPrice = priceKnown ? priceEur + (shippingEur || 0) : Infinity;
              const inStock = typeof o.in_stock === "boolean" ? o.in_stock : null;
              const stockRank = inStock === true ? 0 : inStock === null ? 1 : 2;
              const refPrice = Number(o.price_30d_ref || o.old_price_eur || o.compare_at_price || 0);
              const hasDiscount = priceKnown && refPrice > priceEur + 1;
              const discountRatio = hasDiscount ? (refPrice - priceEur) / refPrice : 0;
              const discountPct = hasDiscount ? Math.max(1, Math.round(discountRatio * 100)) : 0;
              const savingsEur = hasDiscount ? refPrice - priceEur : 0;

              return {
                shop: String(o.shop || "Boutique").trim(),
                price_eur: priceEur,
                old_price_eur: hasDiscount ? refPrice : null,
                promoOriginLabel: o.promo_source || (hasDiscount ? "Promo boutique" : ""),
                hasDiscount,
                discountRatio,
                discountPct,
                savingsEur,
                shipping_eur: shippingEur,
                shipping_note: o.shipping_note || null,
                in_stock: inStock,
                url: ConfigStore.isAllowedStoreUrl(o.url, o.shop),
                image_url: ConfigStore.isAllowedImageUrl(o.image_url, o.url),
                variant: this.colorOf(o.title_raw),
                battery_included: typeof o.battery_included === "boolean" ? o.battery_included : null,
                charger_included: typeof o.charger_included === "boolean" ? o.charger_included : null,
                // Le backend met « true » par défaut : on ne l'affiche que pour un modèle prouvé prêt à l'emploi
                remote_included: typeof o.remote_included === "boolean" && CatalogService.kindOf(m) === "ready" ? o.remote_included : null,
                priceKnown,
                catalogPrice: priceKnown ? priceEur : Infinity,
                deliveredPrice,
                stockRank
              };
            })
            .sort((a, b) => this.compareOffers(a, b));

          if (offers.length === 0) return null;
          const allImages = Array.from(new Set(offers.map((o) => o.image_url).filter(Boolean)));
          const primaryImg = allImages[0] || null;
          const brand = this.brandOf(m);
          const searchIndex = this.normalizeText([
            m.brand, brand, m.model, m.sku, CatalogService.fixStyle(m), m.motor, m.scale, m.category,
            offers.map((o) => o.shop).join(" "),
            this.fixCategory(m) === "Air" && SearchEngine.classifyAirSub(m) === "drone" ? "Drone / FPV" : null
          ].filter(Boolean).join(" "));

          const rawRange = m.range_m ?? m.radio_range_m ?? m.portee_m ?? m.portee_radio ?? null;
          let parsedRangeM = null;
          if (typeof rawRange === "number" && Number.isFinite(rawRange) && rawRange > 0) {
            parsedRangeM = Math.round(rawRange);
          } else if (typeof rawRange === "string" && rawRange.trim()) {
            const kmMatch = rawRange.match(/(\d+(?:[.,]\d+)?)\s*km\b/i);
            const mMatch = rawRange.match(/(\d+(?:[.,]\d+)?)\s*m?\b/i);
            if (kmMatch) parsedRangeM = Math.round(parseFloat(kmMatch[1].replace(",", ".")) * 1000);
            else if (mMatch) parsedRangeM = Math.round(parseFloat(mMatch[1].replace(",", ".")));
          }

          const rawVideoQuality = m.video_quality || m.video_resolution || m.qualite_video || null;
          let parsedVideoQuality = rawVideoQuality ? String(rawVideoQuality).trim() : null;
          if (!parsedVideoQuality && m.model) {
            const vMatch = String(m.model).match(/\b(4K|2\.7K|1080p|720p|HDZero|Walksnail|DJI\s*O[34]|O[34]\s*Air\s*Unit|Analogique)\b/i);
            if (vMatch) parsedVideoQuality = vMatch[1];
          }

          const kind = CatalogService.kindOf(m);

          return {
            _kind: kind,
            id: String(m.id || Math.random().toString(36).slice(2)),
            category: CatalogService.fixCategory(m),
            brand,
            _brand: brand,
            model: m.model || "Modèle RC",
            sku: m.sku || null,
            kit_type: m.kit_type || null,
            style: kind === "trailer" ? "Remorque" : CatalogService.fixStyle(m),
            scale: this.scaleOf(m),
            size_mm: typeof m.size_mm === "number" ? m.size_mm : null,
            motor: kind === "body" || kind === "part" || kind === "trailer" ? null
              : m.motor === "Thermique" ? m.motor
              : this.titleMotor(`${m.model || ""} ${m.offers.map((o) => o.title_raw || "").join(" ")}`, m.category) || m.motor || null,
            drive: this.driveOf(m),
            battery_type: m.battery_type || null,
            speed_claim_kmh: this.speedOf(m),
            speed_condition: m.speed_condition || null,
            waterproof: typeof m.waterproof === "boolean" ? m.waterproof : null,
            level: m.level || null,
            fpv: typeof m.fpv === "boolean" ? m.fpv : null,
            range_m: parsedRangeM,
            autonomy_min: typeof m.autonomy_min === "number" ? m.autonomy_min : null,
            video_quality: parsedVideoQuality,
            offers,
            _primaryImg: primaryImg,
            _allImages: allImages,
            _refs: this.refsOf(m),
            ...this.searchKeys(searchIndex)
          };
        })
        .filter(Boolean);
      return this.mergeSameProducts(models);
    },

    searchKeys(index) {
      return {
        _searchIndex: index,
        _searchWords: ` ${index.replace(/[^a-z0-9\/]+/g, " ")} `,
        _searchJoined: index.replace(/-/g, "")
      };
    },

    /* ------------------------------------------------------------------
       MÊME PRODUIT, PLUSIEURS BOUTIQUES
       Le backend relie les offres par le numéro de la boutique ; deux boutiques
       l'écrivent souvent autrement (« TRX97054-1-GRN », « 97054-1 »). Ici on lit la
       référence du fabricant et on réunit les fiches, coloris compris.
       ------------------------------------------------------------------ */
    refsOf(m) {
      const txt = [m.brand, m.model, m.sku].concat((m.offers || []).flatMap((o) => [o.title_raw, o.offer_sku])).filter(Boolean).join(" | ").toUpperCase();
      const refs = new Set();
      const add = (prefix, re, clean) => {
        for (const x of txt.matchAll(re)) refs.add(prefix + (clean ? clean(x[1]) : x[1]));
      };
      if (/TRAXXAS|\bTRX/.test(txt)) add("TRX", /(?:^|[^\dA-Z]|TRX)(\d{5,6}-\d{1,2})(?!\d)/g);
      if (/TAMIYA/.test(txt)) add("TAM", /(?:^|[^\dA-Z])(4[67]\d{3}|5[678]\d{3})(?![\dA-Z])/g);
      if (/\bHPI\b/.test(txt)) add("HPI", /(?:^|[^\dA-Z]|HP)(1[0-6]\d{4})(?!\d)/g);
      if (/\bT2M\b/.test(txt)) add("T2M", /\b(T\d{3,4}[A-Z]{0,3})\b/g, (r) => r.replace(/(OR|GR|GY|RD|BK)$/, ""));
      if (/CORALLY/.test(txt)) add("COR", /\bC-?(00\d{3})(?!\d)/g);
      if (/KYOSHO/.test(txt)) add("KYO", /(?:^|[^\dA-Z]|K\.)(3\d{4}(?:T\d)?[A-Z]{0,6})(?![\dA-Z])/g, (r) => r.replace(/(T\d)[BSM]$/, "$1").replace(/(\d)[BT]$/, "$1"));
      if (/\bXRAY\b/.test(txt)) add("XRY", /(?:^|[^\dA-Z])(3\d{5})(?!\d)/g);
      if (/\bMST\b|MAX SPEED/.test(txt)) add("MST", /(?:^|[^\dA-Z])(53[0-9]{4})(?![\dA-Z])/g);
      if (/\bMJX\b|HYPER GO/.test(txt)) add("MJX", /(?:^|[^\dA-Z]|MX-?)(1[0-6]\d{3}|43\d{3})(?!\d)/g);
      add("", /\b((?:ARA|AXI|LOS|PRB|HBZ|EFLU|EFL|BLH)-?\d{4,6}(?:[A-SU-Z]{1,2}(?!\d))?(?:V\d)?)(?=T\d|[^A-Z0-9]|$)/g, (r) => r.replace(/-/g, ""));
      add("", /\b(CRO\d{8}|HBP\d{7}|YK-?\d{4}|VK\d{5}|CA\d{5})(?!\d)/g, (r) => r.replace(/-/g, ""));
      return Array.from(refs);
    },
    COLOR_RE: /\b(rouge|bleu ciel|bleu|vert|verte|noir|noire|orange|jaune|gris|grise|rose|fushia|fuchsia|blanc|blanche|violet|violette|marron|sable|tan|camo|rock ?.?n.?roll|40th)\b/i,
    colorOf(title) {
      const x = String(title || "").match(this.COLOR_RE);
      return x ? x[1].toLowerCase() : null;
    },
    mergeSameProducts(models) {
      const byRef = new Map();
      models.forEach((m) => m._refs.forEach((r) => byRef.set(r, (byRef.get(r) || []).concat(m))));
      const isBundle = (m) => /\b(combo|pack|bundle|premium)\b/.test(CatalogService.normalizeText(m.model));
      const replacedBy = new Map();
      const gone = new Set();
      byRef.forEach((list) => {
        // Un lot avec batteries, un kit et un prêt à rouler ne sont pas le même achat
        const groups = new Map();
        list.filter((m) => !gone.has(m) && !replacedBy.has(m) && m._kind !== "part" && m._kind !== "body").forEach((m) => {
          const key = isBundle(m) ? "lot" : m._kind;
          groups.set(key, (groups.get(key) || []).concat(m));
        });
        const unsure = groups.get("unknown");
        const known = ["ready", "bind", "kit"].filter((k) => groups.has(k));
        if (unsure && known.length === 1) {
          groups.set(known[0], groups.get(known[0]).concat(unsure));
          groups.delete("unknown");
        }
        groups.forEach((cards, key) => {
          if (key === "lot" || cards.length < 2) return;
          if (countShops(cards.flatMap((m) => m.offers)) < 2) return; // coloris d'une seule boutique : fiches gardées
          if (new Set(cards.map((m) => SearchEngine.sectionOf(m))).size > 1) return;
          if (this.namesConflict(cards)) return;
          const prices = cards.flatMap((m) => m.offers).filter((o) => o.priceKnown).map((o) => o.price_eur);
          if (prices.length > 1 && Math.max(...prices) > 2 * Math.min(...prices)) return; // écart suspect : sans doute deux versions
          const merged = this.mergeCards(cards);
          cards.forEach((m) => gone.add(m));
          replacedBy.set(cards.reduce((a, b) => (models.indexOf(a) <= models.indexOf(b) ? a : b)), merged);
        });
      });
      return models.map((m) => replacedBy.get(m) || (gone.has(m) ? null : m)).filter(Boolean);
    },
    // Même numéro mais carrosserie ou version différente (Corvette / Mustang, « PE » / « Pro ») : on ne réunit pas
    namesConflict(cards) {
      const re = /\b(mustang|corvette|camaro|porsche|bmw|supra|bronco|defender|chevy|chevrolet|ford|jeep|wrangler|gladiator|cherokee|tacoma|tundra|4runner|land cruiser|hilux|nissan|mazda|honda|subaru|mercedes|audi|dodge|toyota|cadillac|lancia|citroen|volkswagen)\b/g;
      const sets = cards.map((m) => new Set(CatalogService.normalizeText(m.model).match(re) || [])).filter((x) => x.size);
      const texts = cards.map((m) => CatalogService.normalizeText(m.model));
      if (texts.some((t) => /\bpe\b/.test(t)) && texts.some((t) => /\bpro\b/.test(t))) return true;
      return sets.some((a, i) => sets.slice(i + 1).some((b) => !Array.from(a).some((x) => b.has(x))));
    },
    mergeCards(cards) {
      const score = (m) => (this.COLOR_RE.test(m.model) ? 0 : 4) + (m.scale ? 1 : 0) + (m._kind === "ready" || m._kind === "kit" ? 1 : 0)
        + (m.model === m.model.toUpperCase() ? 0 : 1) + (m.model.length > 24 ? 1 : 0) - (m.model.length > 75 ? 1 : 0);
      const base = cards.slice().sort((a, b) => score(b) - score(a))[0];
      const common = (key) => {
        const counts = new Map();
        cards.forEach((m) => { if (m[key] !== null && m[key] !== undefined) counts.set(m[key], (counts.get(m[key]) || 0) + 1); });
        const top = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || (b[0] === base[key]) - (a[0] === base[key]))[0];
        return top ? top[0] : null;
      };
      const merged = Object.assign({}, base);
      ["brand", "_brand", "style", "scale", "size_mm", "motor", "drive", "battery_type", "speed_claim_kmh", "speed_condition", "waterproof", "level", "fpv", "range_m", "autonomy_min", "video_quality"]
        .forEach((key) => { merged[key] = common(key); });
      merged._kind = cards.map((m) => m._kind).find((k) => k !== "unknown") || "unknown";
      merged._ids = cards.map((m) => m.id);
      merged.sku = cards.map((m) => m.sku).filter(Boolean).sort((x, y) => x.length - y.length)[0] || null; // sans le code du coloris
      // Plusieurs coloris sur la fiche : le titre n'en cite plus un seul
      const colors = new Set(cards.flatMap((m) => m.offers).map((o) => o.variant).filter(Boolean));
      if (colors.size > 1) merged.model = merged.model.replace(new RegExp(`\\s+(?:${this.COLOR_RE.source.slice(3, -3)}|blue|red|green|black)(?=\\s|$)`, "gi"), "").trim() || merged.model;
      merged.offers = cards.flatMap((m) => m.offers).sort((a, b) => this.compareOffers(a, b));
      merged._allImages = Array.from(new Set(base.offers.concat(merged.offers).map((o) => o.image_url).filter(Boolean)));
      merged._primaryImg = merged._allImages[0] || null;
      return Object.assign(merged, this.searchKeys(cards.map((m) => m._searchIndex).join(" ")));
    },

    extractCatalogDate(data, rawModels) {
      if (data && typeof data === "object") {
        const topKeys = ["updated_at", "updatedAt", "generated_at", "generatedAt", "last_updated", "lastUpdated", "scraped_at", "scrapedAt", "date", "timestamp"];
        for (const key of topKeys) {
          if (!data[key]) continue;
          const parsed = new Date(data[key]);
          if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
        }
      }
      if (Array.isArray(rawModels)) {
        let latestMs = 0;
        for (const m of rawModels) {
          if (!m || !Array.isArray(m.offers)) continue;
          for (const o of m.offers) {
            const rawDate = o && (o.scraped_at || o.updated_at);
            if (!rawDate) continue;
            const ms = new Date(rawDate).getTime();
            if (!Number.isNaN(ms) && ms > latestMs) latestMs = ms;
          }
        }
        if (latestMs > 0) return new Date(latestMs).toISOString();
      }
      return new Date().toISOString();
    },

    reportFetchFailure(errorReason, attempts) {
      try {
        const params = new URLSearchParams({
          action: "report_error",
          reason: "catalog_fetch_failed",
          attempts: String(attempts || ConfigStore.FETCH_MAX_ATTEMPTS),
          page_url: window.location.origin + window.location.pathname
        });
        const reportUrl = `${ConfigStore.DEFAULT_API_URL}?${params.toString()}`;
        fetch(reportUrl, { mode: "no-cors", keepalive: true }).catch(() => {});
      } catch (_e) {}
    },

    async fetchLiveOrFallback(onResult, onProgress) {
      const maxAttempts = ConfigStore.FETCH_MAX_ATTEMPTS;
      const timeoutMs = ConfigStore.FETCH_TIMEOUT_MS;
      const retryDelays = ConfigStore.FETCH_RETRY_DELAYS_MS;
      let lastError = `Délai d'attente dépassé (${timeoutMs / 1000} s)`;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        if (typeof onProgress === "function") {
          onProgress({ attempt, maxAttempts, phase: "fetching" });
        }

        const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = setTimeout(() => {
          if (controller) {
            try { controller.abort(); } catch (_e) {}
          }
        }, timeoutMs);

        try {
          const url = `${ConfigStore.DEFAULT_API_URL}?action=catalog`;
          const res = await fetch(url, controller ? { signal: controller.signal } : {});
          clearTimeout(timer);
          if (!res.ok) throw new Error("HTTP " + res.status);
          const contentType = (res.headers.get("content-type") || "").toLowerCase();
          if (contentType.indexOf("json") === -1) {
            throw new Error("Réponse non JSON (déploiement Apps Script non public ?)");
          }
          const data = await res.json();
          const rawModels = data && Array.isArray(data.models) ? data.models : [];
          const cleaned = this.sanitizeModels(rawModels);
          if (cleaned.length > 0) {
            const updatedAt = this.extractCatalogDate(data, rawModels);
            CatalogCache.save(rawModels, updatedAt);
            onResult({
              models: cleaned,
              isPreviewDemo: false,
              failed: false,
              updatedAt,
              attempts: attempt
            });
            return;
          }
          throw new Error("Catalogue vide");
        } catch (err) {
          clearTimeout(timer);
          lastError = err && err.name === "AbortError"
            ? `Délai d'attente dépassé (${timeoutMs / 1000} s)`
            : (err && err.message ? err.message : "Erreur réseau");

          if (attempt < maxAttempts) {
            const delayMs = Array.isArray(retryDelays) && typeof retryDelays[attempt - 1] === "number"
              ? retryDelays[attempt - 1]
              : 2000;
            if (typeof onProgress === "function") {
              onProgress({ attempt, maxAttempts, phase: "retrying", error: lastError, delayMs });
            }
            await new Promise((resolve) => setTimeout(resolve, delayMs));
          }
        }
      }

      if (!MODE_APERCU_DEMO) {
        this.reportFetchFailure(lastError, maxAttempts);
      }

      if (MODE_APERCU_DEMO) {
        const demoRaw = buildPreviewCatalog();
        onResult({
          models: this.sanitizeModels(demoRaw),
          isPreviewDemo: true,
          failed: true,
          updatedAt: this.extractCatalogDate(null, demoRaw),
          errorReason: lastError,
          attempts: maxAttempts
        });
        return;
      }

      onResult({
        models: null,
        isPreviewDemo: false,
        failed: true,
        updatedAt: null,
        errorReason: lastError,
        attempts: maxAttempts
      });
    }
  };

  /* ======================================================================
     4. MOTEUR DE RECHERCHE, FILTRAGE & EXCLUSION PIÈCES DÉTACHÉES
     ====================================================================== */
  const CATEGORY_META = {
    all: { slug: "all", category: "ALL", terreSub: "ALL", airSub: "ALL", dealsOnly: false, title: "Tout le catalogue RC" },
    deals: { slug: "deals", category: "ALL", terreSub: "ALL", airSub: "ALL", dealsOnly: true, title: "Tous les bons plans du jour" },
    voiture: { slug: "voiture", category: "Terre", terreSub: "voiture", airSub: "ALL", dealsOnly: false, title: "Voitures" },
    camion: { slug: "camion", category: "Terre", terreSub: "camion", airSub: "ALL", dealsOnly: false, title: "Camions" },
    chantier: { slug: "chantier", category: "Terre", terreSub: "chantier", airSub: "ALL", dealsOnly: false, title: "Engins de chantier" },
    moto: { slug: "moto", category: "Terre", terreSub: "moto", airSub: "ALL", dealsOnly: false, title: "Motos" },
    avion: { slug: "avion", category: "Air", terreSub: "ALL", airSub: "avion", dealsOnly: false, title: "Avions" },
    helicoptere: { slug: "helicoptere", category: "Air", terreSub: "ALL", airSub: "helicoptere", dealsOnly: false, title: "Hélicoptères" },
    drone: { slug: "drone", category: "Air", terreSub: "ALL", airSub: "drone", dealsOnly: false, title: "Drones / Drones FPV" },
    bateau: { slug: "bateau", category: "Eau", terreSub: "ALL", airSub: "ALL", dealsOnly: false, title: "Bateaux" }
  };

  function countShops(offers) {
    return new Set((offers || []).map((o) => o.shop)).size;
  }

  // Coloris connus d'une fiche, toutes boutiques réunies (« vert » et « verte » comptent pour un)
  function countColors(offers) {
    const same = { verte: "vert", noire: "noir", grise: "gris", blanche: "blanc", violette: "violet", fushia: "fuchsia" };
    return new Set((offers || []).map((o) => o.variant).filter(Boolean).map((c) => same[c] || c)).size;
  }

  const NO_VALUE = "__AUCUN__"; // option « Non précisé » d'un filtre

  const SearchEngine = {
    isPartOrAccessory(model) {
      return CatalogService.isPartOrAccessory(model);
    },

    getCompletenessRank(model) {
      return CatalogService.getCompletenessRank(model);
    },

    isKit(model) {
      return CatalogService.kindOf(model) === "kit";
    },

    // Pièces et carrosseries : jamais mélangées aux véhicules, elles ont leur propre page.
    // Seuls d'anciens favoris peuvent encore en contenir.
    hidesParts(c) {
      return !c.favoritesOnly;
    },

    _terreSubCache: new WeakMap(),
    classifyTerreSub(m) {
      let sub = this._terreSubCache.get(m);
      if (!sub) {
        sub = this.computeTerreSub(m);
        this._terreSubCache.set(m, sub);
      }
      return sub;
    },
    computeTerreSub(m) {
      if (m._kind === "trailer") return "camion";
      // Le titre (marque + modèle) prime ; le champ "style" ne sert qu'en secours.
      const titleTxt = CatalogService.normalizeText(`${m.brand || ""} ${m.model || ""}`);
      const styleTxt = CatalogService.normalizeText(m.style || "");
      const styleSub = styleTxt.startsWith("routier") ? "camion" : this.classifyTerreText(styleTxt);
      return this.classifyTerreText(titleTxt) || styleSub || "voiture";
    },
    classifyTerreText(txt) {
      if (!txt) return null;
      if (/\b(moto|motocross|supermoto|promoto|dirt bike|superbike)\b/.test(txt)) return "moto";

      if (/\b(crawler|crawlers|truggy|truggies|buggy|buggies|monster truck|stadium truck|short course|desert truck|drift|touring|piste|rallye|rally|basher|voiture|trx-4|trx4|trx-6|trx6|xrt|scx10|scx24|capra|kraton|talion|sledge|maxx|x-maxx|e-revo|rustler)\b/.test(txt)) {
        return "voiture";
      }

      // Engins de travaux : machines et bennes
      const isMachine = /\b(chantier|camion benne|camions bennes|benne|bennes|tombereau|tombereaux|dumper|dump truck|articule|a40g|a60h|toupie|betonniere|camion grue|camion-grue|grue|crane|pelleteuse|excavatrice|excavator|chargeuse|wheel loader|bulldozer|bouteur|tractopelle|niveleuse|compacteur|rouleau compresseur|chariot elevateur|forklift|chenillard|foreuse)\b/.test(txt);
      if (isMachine) return "chantier";

      // Camions routiers, tracteurs routiers et toutes les remorques / semi-remorques
      if (/\b(camion|camions|semi-remorque|semi remorque|semi-remorques|remorque|remorques|trailer|plateau|porte-engins|porte engins|porte-char|tracteur routier|tracteurs routiers|poids lourd|race truck|hauler|scania|man tgx|man tgs|man tga|actros|arocs|volvo fh ?\d*|aeromax|globe liner|globetrotter|peterbilt|kenworth|freightliner|buggyra|unimog)\b/.test(txt)) {
        return "camion";
      }

      // Tracteurs agricoles / autres tracteurs
      if (/\btracteur(s)?\b/.test(txt)) return "chantier";

      return null;
    },
    // Page où le modèle est rangé
    sectionOf(m) {
      return m.category === "Terre" ? this.classifyTerreSub(m) : m.category === "Air" ? this.classifyAirSub(m) : "bateau";
    },
    // Un camion benne se trouve dans « Engins de chantier » et dans « Camions »
    inCategory(m, c) {
      if (c.category === "ALL") return true;
      if (m.category !== c.category) return false;
      if (c.category === "Terre" && c.terreSub !== "ALL") {
        const sub = this.classifyTerreSub(m);
        return sub === c.terreSub || (c.terreSub === "camion" && sub === "chantier" && m.style === "Camion benne");
      }
      if (c.category === "Air" && c.airSub !== "ALL") return this.classifyAirSub(m) === c.airSub;
      return true;
    },
    classifyAirSub(m) {
      const title = CatalogService.normalizeText(`${m.brand || ""} ${m.model || ""}`);
      if (/\b(spyrit|sky ?watcher)\b/.test(title)) return "drone";
      // Le titre parle d'un avion : il l'emporte sur l'étiquette de la boutique
      if (/\b(avions?|aile volante|opterra|kingfisher|beaver|super cub|planeur|motoplaneur)\b/.test(title) && !/\b(drone|quadricoptere|helicoptere|helico)\b/.test(title)) return "avion";
      const txt = CatalogService.normalizeText(`${m.style || ""} ${m.brand || ""} ${m.model || ""}`);
      if (/\b(helicoptere|helico|goosky|omphobby|flywing)\b/.test(txt)) return "helicoptere";
      if (/\b(drone|fpv|whoop|betafpv|dji)\b/.test(txt) || m.fpv === true) return "drone";
      return "avion";
    },
    matchesBudget(offer, budget) {
      if (budget === "ALL") return true;
      if (budget.indexOf("|") !== -1) return budget.split("|").some((b) => this.matchesBudget(offer, b));
      if (budget === "UNKNOWN") return !offer.priceKnown;
      if (!offer.priceKnown) return false;
      const p = offer.price_eur;
      if (budget === "UNDER_100") return p < 100;
      if (budget === "100_200") return p >= 100 && p < 200;
      if (budget === "200_400") return p >= 200 && p < 400;
      if (budget === "400_600") return p >= 400 && p < 600;
      if (budget === "600_800") return p >= 600 && p < 800;
      if (budget === "800_1000") return p >= 800 && p < 1000;
      if (budget === "1000_1300") return p >= 1000 && p < 1300;
      if (budget === "OVER_1300") return p >= 1300;
      return true;
    },
    // Un filtre peut porter plusieurs valeurs cochées (« Rallye|Buggy ») : une seule suffit pour garder le modèle
    matchesChoice(choice, value) {
      return choice === "ALL" || choice.split("|").includes(value || NO_VALUE);
    },
    // Offres du modèle qui passent tous les critères, ou null si le modèle est écarté
    matchModel(m, c, tokens, favSet, hideParts) {
      // Les favoris sont toujours montrés en entier, quelle que soit la page ouverte
      const inScope = !favSet;
      if (favSet && !favSet.has(m.id)) return null;
      if (inScope && (c.dealsOnly || hideParts) && this.isPartOrAccessory(m)) return null;
      if (c.readyOnly && this.getCompletenessRank(m) !== 0) return null;
      if (c.kitOnly && !this.isKit(m)) return null;
      if (inScope && !this.inCategory(m, c)) return null;
      if (c.style !== "ALL" && !this.matchesChoice(c.style, m.style)) return null;
      if (c.brand !== "ALL" && !this.matchesChoice(c.brand, m._brand)) return null;
      if (c.motor !== "ALL" && !this.matchesChoice(c.motor, m.motor)) return null;

      if (c.category !== "Air") {
        if (c.speedMin > 0 && (typeof m.speed_claim_kmh !== "number" || m.speed_claim_kmh < c.speedMin)) return null;
        if ((c.category === "Terre" || c.category === "ALL") && c.drive !== "ALL" && m.drive !== c.drive) return null;
        if (c.scale !== "ALL" && !this.matchesChoice(c.scale, m.scale)) return null;
        if (c.waterproofOnly && m.waterproof !== true) return null;
      }
      if (c.category === "Air" || c.category === "ALL") {
        if (c.fpv === "YES" && m.fpv !== true) return null;
        if (c.fpv === "NO" && m.fpv !== false) return null;
        if (c.autonomyMin > 0 && (typeof m.autonomy_min !== "number" || m.autonomy_min < c.autonomyMin)) return null;
      }
      if (tokens.length > 0 && !tokens.every((t) => this.matchesToken(m, t, tokens.length))
        && !(tokens.length > 1 && m._searchJoined.includes(tokens.join("").replace(/-/g, "")))) return null;

      const matchingOffers = m.offers.filter((o) => {
        if (inScope && c.dealsOnly && (!o.hasDiscount || o.in_stock === false)) return false;
        if (c.shop !== "ALL" && !this.matchesChoice(c.shop, o.shop)) return false;
        if (c.inStockOnly && o.in_stock !== true) return false;
        if (c.batteryIncluded && o.battery_included !== true) return false;
        if (c.chargerIncluded && o.charger_included !== true) return false;
        if (!this.matchesBudget(o, c.budget)) return false;
        return true;
      });
      return matchingOffers.length > 0 ? matchingOffers : null;
    },
    // « x-maxx », « xmaxx » et « mini z » trouvent les mêmes modèles, avec ou sans tiret
    matchesToken(m, t, tokenCount) {
      const plain = t.replace(/-/g, "");
      if (!plain) return true;
      if (plain.length === 1 && tokenCount > 1) return m._searchWords.includes(` ${plain} `);
      if (plain.length <= 2) return m._searchWords.includes(` ${plain}`);
      return m._searchIndex.includes(t) || m._searchJoined.includes(plain);
    },
    searchContext(c) {
      return {
        tokens: CatalogService.normalizeText(c.search).split(" ").filter(Boolean),
        favSet: c.favoritesOnly ? new Set(c.favorites) : null,
        hideParts: this.hidesParts(c)
      };
    },
    // Nombre de modèles derrière chaque option d'un filtre, tous les autres filtres restant actifs
    countBy(models, c, key, neutral, valuesOf) {
      const criteria = Object.assign({}, c, { [key]: neutral });
      const ctx = this.searchContext(criteria);
      const counts = new Map();
      for (const m of models) {
        const offers = this.matchModel(m, criteria, ctx.tokens, ctx.favSet, ctx.hideParts);
        if (!offers) continue;
        new Set(valuesOf(m, offers)).forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
      }
      return counts;
    },
    filterAndSort(models, c) {
      const ctx = this.searchContext(c);
      const entries = [];

      for (const m of models) {
        const matchingOffers = this.matchModel(m, c, ctx.tokens, ctx.favSet, ctx.hideParts);
        if (!matchingOffers) continue;
        const bestOffer = c.dealsOnly
          ? matchingOffers.slice().sort((a, b) => b.discountRatio - a.discountRatio)[0]
          : matchingOffers[0];
        entries.push({
          model: m,
          matchingOffers,
          bestOffer,
          shopCount: countShops(matchingOffers),
          completenessRank: this.getCompletenessRank(m)
        });
      }

      entries.sort((a, b) => {
        // D'anciens favoris de pièces restent après les véhicules ; sinon le tri choisi s'applique à toute la liste
        const looseA = a.completenessRank >= 2 ? 1 : 0;
        const looseB = b.completenessRank >= 2 ? 1 : 0;
        if (looseA !== looseB) return looseA - looseB;
        if (c.sort === "price_asc" && a.bestOffer.catalogPrice !== b.bestOffer.catalogPrice) return a.bestOffer.catalogPrice - b.bestOffer.catalogPrice;
        if (c.sort === "price_desc") {
          const diff = (b.bestOffer.priceKnown ? b.bestOffer.price_eur : -1) - (a.bestOffer.priceKnown ? a.bestOffer.price_eur : -1);
          if (diff) return diff;
        }
        if (c.sort === "shops_desc" && a.shopCount !== b.shopCount) return b.shopCount - a.shopCount;
        if (c.dealsOnly) return b.bestOffer.discountRatio - a.bestOffer.discountRatio;
        if (a.completenessRank !== b.completenessRank) return a.completenessRank - b.completenessRank;
        if (a.bestOffer.stockRank !== b.bestOffer.stockRank) return a.bestOffer.stockRank - b.bestOffer.stockRank;
        if (b.shopCount !== a.shopCount) return b.shopCount - a.shopCount;
        return a.bestOffer.deliveredPrice - b.bestOffer.deliveredPrice;
      });

      return entries;
    },

    getTopDailyDeals(models, limit = 8) {
      const deals = [];
      for (const m of models) {
        if (this.isPartOrAccessory(m) || m._kind === "trailer") continue;
        const best = m.offers
          .filter((o) => o.hasDiscount && o.in_stock !== false)
          .sort((a, b) => b.discountRatio - a.discountRatio)[0];
        if (best) deals.push({ model: m, bestOffer: best });
      }
      return deals.sort((a, b) => b.bestOffer.discountRatio - a.bestOffer.discountRatio).slice(0, limit);
    }
  };

  /* ======================================================================
     5. ÉTAT APPLICATIF & UTILITAIRES D'AFFICHAGE
     ====================================================================== */
  const state = {
    view: "home",
    categorySlug: "voiture",
    category: "Terre",
    terreSub: "ALL",
    airSub: "ALL",
    dealsOnly: false,
    models: [],
    isLoading: true,
    loadingStatusText: "Chargement...",
    isPreviewDemo: false,
    hasCache: false,
    cacheDate: null,
    catalogUpdatedAt: null,
    isStaleCache: false,
    isUnavailable: false,
    isRetrying: false,
    lastFetchError: null,
    homeSearch: "",
    homeMode: "auto", // « parts » ou « vehicles » quand le visiteur choisit lui-même
    homeShown: 24, // résultats affichés sous la recherche de l'accueil
    search: "",
    style: "ALL",
    brand: "ALL",
    budget: "ALL",
    shop: "ALL",
    motor: "ALL",
    speedMin: 0,
    drive: "ALL",
    scale: "ALL",
    fpv: "ALL",
    autonomyMin: 0,
    inStockOnly: false,
    batteryIncluded: false,
    chargerIncluded: false,
    readyOnly: false,
    kitOnly: false,
    waterproofOnly: false,
    favoritesOnly: false,
    sort: "relevance",
    currentPage: 1, // nombre de lots affichés (bouton « Voir plus de modèles »)
    pageSize: window.matchMedia && window.matchMedia("(min-width: 768px)").matches ? 48 : 24,
    activeDetailModelId: null,
    favorites: ConfigStore.loadJson(ConfigStore.KEYS.FAVORITES, []),
    compareIds: ConfigStore.loadJson(ConfigStore.KEYS.COMPARE, [])
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatCount(n) {
    return String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  }

  function formatPrice(val) {
    if (typeof val !== "number" || !Number.isFinite(val)) return "Prix non communiqué";
    return val.toFixed(2).replace(".", ",") + " €";
  }

  function formatDateTimeFr(value) {
    if (!value) return "";
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    const datePart = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
    const timePart = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    return `${datePart} à ${timePart}`;
  }

  function getCatalogShopNames() {
    const names = new Set();
    (state.models || []).forEach((m) => {
      (m.offers || []).forEach((o) => {
        if (o && o.shop) names.add(String(o.shop).trim());
      });
    });
    return names;
  }

  function shopCountPhrase() {
    const n = getCatalogShopNames().size;
    return n > 0 ? `${n} boutique${n > 1 ? "s" : ""}` : "plusieurs boutiques";
  }

  function refreshShopCountLabels() {
    const phrase = shopCountPhrase();
    const cap = phrase.charAt(0).toUpperCase() + phrase.slice(1);
    const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    setText("header-shop-count", phrase.toUpperCase());
    setText("home-reassure-count", cap);
    setText("footer-shop-count", phrase);
    setText("band-shop-count", phrase);
    setText("footer-shops-btn", cap);
    if (getCatalogShopNames().size > 0) setText("info-shop-count", phrase);
    setText("shops-modal-title", `${cap} suivies`);
  }

  function showToast(msg) {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add("hidden"), 2800);
  }

  function getDisplayTitle(m) {
    const brand = String(m.brand || "").trim();
    let model = String(m.model || "").trim().replace(/^non renseign[eé]e?\s+/i, "");
    if (!brand) return model;
    // La marque n'est écrite qu'une fois, avec sa bonne orthographe
    const names = [brand].concat(brand.replace(/^Team /, ""), brand.replace(/ Boats$/, "")).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[ -]/g, "[ -]?"));
    const word = `(?:${Array.from(new Set(names)).join("|")})`;
    model = model.replace(new RegExp(`(\\S.*?\\S)\\s+(?:de\\s+)?${word}\\s*$`, "i"), "$1").trim();
    const first = new RegExp(`^${word}(?=$|[^A-Za-z0-9])\\s*(?:[-\u2013\u2014]\\s+)?`, "i");
    if (first.test(model)) {
      const rest = model.replace(first, "").replace(new RegExp(`(^|\\s)${word}(?=\\s)`, "ig"), "$1").replace(/\s{2,}/g, " ").trim();
      return `${brand} ${rest}`.trim();
    }
    return new RegExp(`(^|[^A-Za-z0-9])${word}($|[^A-Za-z0-9])`, "i").test(model) ? model : `${brand} ${model}`;
  }

  // Titre allégé pour les cartes : retire la référence placée après un tiret en fin de titre
  // (ex. "… RTR noir - FTX5493BK"). Le titre complet reste affiché dans la fiche détail.
  function getCardTitle(m) {
    const full = getDisplayTitle(m);
    const match = full.match(/^(.*\S)\s+[-\u2013\u2014]\s+([A-Za-z0-9][A-Za-z0-9._\/-]{2,24})\s*$/);
    if (!match) return full;
    const head = match[1];
    const ref = match[2];
    const hasDigit = /\d/.test(ref);
    const hasLetter = /[A-Za-z]/.test(ref);
    const looksLikeRef = hasDigit && (hasLetter || /^\d{5,}$/.test(ref));
    // Caractéristiques à ne jamais retirer : échelle, éléments, roues motrices, unités, dimensions
    const isSpec = /^(\d+\/\d+|\d+s|\d+wd|\d+x\d+|\d+(?:[.,]\d+)?(?:km\/h|mah|v|g|kg|mm|cm|ghz|mhz|ch|cc|w|a|po|pouces?|voies?|canaux))$/i.test(ref);
    if (!looksLikeRef || isSpec || head.length < 8) return full;
    return head;
  }

  window.__rcHandleImgError = function (imgEl) {
    if (!imgEl) return;
    let fallbacks = [];
    try {
      fallbacks = imgEl.dataset.fallbacks ? JSON.parse(imgEl.dataset.fallbacks) : [];
    } catch (_e) {
      fallbacks = [];
    }
    if (Array.isArray(fallbacks) && fallbacks.length > 0) {
      const nextUrl = fallbacks.shift();
      imgEl.dataset.fallbacks = JSON.stringify(fallbacks);
      if (nextUrl && nextUrl !== imgEl.src) {
        imgEl.src = nextUrl;
        return;
      }
    }
    imgEl.style.display = "none";
    if (imgEl.nextElementSibling) {
      imgEl.nextElementSibling.classList.remove("hidden");
    }
  };

  function buildProductImgHtml(model, altText, imgClass, placeholderClass, imgAttrs = "") {
    const images = Array.isArray(model._allImages) && model._allImages.length > 0
      ? model._allImages
      : (model._primaryImg ? [model._primaryImg] : []);
    if (images.length === 0) {
      return `<div class="${placeholderClass || "text-xs ed-dim"}">Photo produit</div>`;
    }
    const firstImg = images[0];
    const remaining = images.slice(1);
    return `<img src="${escapeHtml(firstImg)}" alt="${escapeHtml(altText)}" loading="lazy" referrerpolicy="no-referrer" data-fallbacks="${escapeHtml(JSON.stringify(remaining))}" class="${imgClass}" ${imgAttrs} onerror="window.__rcHandleImgError(this)" />
            <div class="hidden ${placeholderClass || "text-xs ed-dim"}">Photo produit</div>`;
  }

  // Étiquette affichée dès que le produit n'est pas prouvé « prêt à l'emploi »
  // Seule bulle gardée sur la photo : « Kit à monter ». Le reste s'écrit dans « Contenu du coffret »
  function renderKindBadge(m) {
    const badge = { kit: CatalogService.KIND_LABELS.kit, trailer: "Remorque seule" }[m._kind];
    if (!badge) return "";
    return `<div class="absolute bottom-2.5 left-3"><span class="text-xs font-semibold px-2 py-1 rounded-[5px]" style="background:#FFFFFF;color:#0F172A;border:1px solid #CBD5E1;">${escapeHtml(badge)}</span></div>`;
  }

  function renderCardOfferCta(best, model, source) {
    const modelId = model ? model.id : null;
    const category = model ? model.category : null;
    const href = buildOutboundLink(best, {
      modelId,
      category,
      price: best.price_eur,
      source
    });
    if (!href) {
      return `
        <button
          type="button"
          disabled
          aria-disabled="true"
          class="ed-btn-offer ed-btn-offer-disabled text-xs sm:text-sm"
        >
          <span class="truncate">Voir chez ${escapeHtml(best.shop)}</span>
          <span class="shrink-0" aria-hidden="true">↗</span>
        </button>
      `;
    }
    return `
      <a
        href="${escapeHtml(href)}"
        target="_blank"
        rel="nofollow noopener noreferrer"
        data-outbound-link="true"
        data-outbound-shop="${escapeHtml(best.shop)}"
        data-outbound-model-id="${escapeHtml(modelId || "")}"
        data-outbound-category="${escapeHtml(category || "")}"
        data-outbound-price="${best.priceKnown ? escapeHtml(String(best.price_eur)) : ""}"
        data-outbound-source="${escapeHtml(source || "")}"
        class="ed-btn-offer text-xs sm:text-sm"
      >
        <span class="truncate">Voir chez ${escapeHtml(best.shop)}</span>
        <span class="shrink-0" aria-hidden="true">↗</span>
      </a>
    `;
  }

  /* ======================================================================
     6. RENDU DES CARTES, TIROIR ET MODALES
     ====================================================================== */
  // Photos des cartes : agrandit seulement celles qui ont beaucoup de blanc autour du véhicule.
  // cadrages.json (tenu à jour par scripts/generer-cadrages.mjs) dit où se trouve le véhicule :
  // [gauche, haut, largeur, hauteur] en millièmes de la photo. Photo absente du fichier : rien ne change.
  const ZOOM_ATTRS = 'data-cadre onload="window.__rcCadrer(this)"';
  const ZOOM_MIN_GAIN = 1.15; // en dessous, la photo est déjà à la bonne taille
  let cadrages = {};
  function cleCadrage(url) {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < url.length; i++) {
      const c = url.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  function cadrerPhoto(img) {
    img.style.transform = "";
    const url = img.getAttribute("src") || "";
    const cle = cleCadrage(url);
    const zone = Object.prototype.hasOwnProperty.call(cadrages, cle) ? cadrages[cle] : null;
    const natW = img.naturalWidth, natH = img.naturalHeight;
    const boxW = img.offsetWidth, boxH = img.offsetHeight;
    if (!Array.isArray(zone) || zone.length !== 4 || !natW || !natH || !boxW || !boxH) return;
    const [x, y, w, h] = zone.map((v) => Number(v) / 1000);
    if (!(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 1.001 && y + h <= 1.001)) return;
    const now = Math.min(boxW / natW, boxH / natH);
    // Jamais au-delà de la taille réelle de la photo, pour rester net
    const target = Math.min(boxW / (w * natW), boxH / (h * natH), Math.max(1, now));
    const gain = target / now;
    if (gain < ZOOM_MIN_GAIN) return;
    const dx = (0.5 - x - w / 2) * natW * target;
    const dy = (0.5 - y - h / 2) * natH * target;
    img.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${gain.toFixed(3)})`;
  }
  window.__rcCadrer = cadrerPhoto;
  function cadrerToutes() {
    document.querySelectorAll("img[data-cadre]").forEach((img) => { if (img.complete) cadrerPhoto(img); });
  }
  function loadCadrages() {
    if (typeof fetch !== "function") return;
    fetch(`${BASE_HREF}cadrages.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.photos || typeof data.photos !== "object") return;
        cadrages = data.photos;
        cadrerToutes();
        let attente = 0;
        window.addEventListener("resize", () => {
          clearTimeout(attente);
          attente = setTimeout(cadrerToutes, 150);
        });
      })
      .catch(() => {});
  }

  // Pages par modèle (dossier « modeles », tenu à jour par scripts/generer-modeles.mjs).
  // Si la liste ne répond pas, le site marche exactement comme sans elle.
  let modelPages = {};
  function loadModelPages() {
    if (typeof fetch !== "function") return;
    fetch(`${BASE_HREF}modeles/index.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.pages || typeof data.pages !== "object") return;
        modelPages = data.pages;
        if (state.models.length > 0) renderAll();
      })
      .catch(() => {});
  }
  function modelPageHref(m) {
    const slug = [m.id].concat(m._ids || []).map((id) => (Object.prototype.hasOwnProperty.call(modelPages, id) ? modelPages[id] : "")).find(Boolean);
    return slug && /^[a-z0-9-]+$/.test(slug) ? `${BASE_HREF}modeles/${slug}.html` : "";
  }
  // Le nom du modèle devient un vrai lien quand il a sa page. Un clic normal ouvre toujours la fiche.
  function renderCardTitle(m, title) {
    const href = modelPageHref(m);
    const attrs = `data-action="open-details" data-id="${escapeHtml(m.id)}" class="line-clamp-2 w-full text-left hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--cobalt)] rounded-[5px]" aria-label="Voir la fiche de ${escapeHtml(title)}"`;
    return href
      ? `<a href="${escapeHtml(href)}" ${attrs}>${escapeHtml(title)}</a>`
      : `<button type="button" ${attrs}>${escapeHtml(title)}</button>`;
  }

  function renderModelCard(entry) {
    const m = entry.model;
    const best = entry.bestOffer;
    const isFav = state.favorites.includes(m.id);
    const isComp = state.compareIds.includes(m.id);
    const isDetailsOpen = state.activeDetailModelId === m.id;
    const title = getCardTitle(m);

    const stockBadge = best.in_stock === true
      ? `<span class="ed-stock-badge">En stock</span>`
      : best.in_stock === false
        ? `<span class="ed-stock-out">Rupture</span>`
        : `<span class="ed-stock-out">Stock à vérifier</span>`;

    const shops = countShops(m.offers);
    // Une promo en rupture n'est plus une promo : prix neutre
    const isPromo = best.hasDiscount && best.in_stock !== false;
    const colors = countColors(m.offers);
    const subInfoText = (isPromo
      ? `Économie : ${formatPrice(best.savingsEur)} · ${shops > 1 ? `${shops} boutiques` : best.shop}`
      : shops > 1
        ? `${shops} boutiques comparées`
        : best.shop) + (colors > 1 ? ` · ${colors} coloris` : "");

    return `
      <article class="ed-surface h-full overflow-hidden flex flex-col cursor-pointer transition-all hover:border-[var(--border-strong)] hover:shadow-md ${isDetailsOpen ? "ring-2 ring-[var(--text-primary)]" : ""}" data-model-id="${escapeHtml(m.id)}">
        <div class="relative w-full h-44 bg-[#F4F7FB] border-b border-[var(--border)] flex items-center justify-center p-3.5 overflow-hidden shrink-0">
          ${buildProductImgHtml(m, title, "w-full h-full object-contain mix-blend-multiply", "text-xs ed-dim", ZOOM_ATTRS)}
          ${isPromo ? `<div class="absolute top-3 left-3"><span class="ed-promo-badge">-${best.discountPct} %</span></div>` : ""}
          ${renderKindBadge(m)}
        </div>

        <div class="p-4 flex flex-col gap-2.5 flex-1">
          <h3 class="font-sans text-[1.05rem] font-medium leading-snug text-[#475569] min-h-[2.75rem]">${renderCardTitle(m, title)}</h3>

          <div class="space-y-1">
            <div class="flex items-baseline justify-between gap-x-2 gap-y-1 flex-wrap">
              <div class="ed-price">
                ${isPromo ? `<span class="ed-price-promo">${escapeHtml(formatPrice(best.price_eur))}</span>` : escapeHtml(formatPrice(best.price_eur))}
              </div>
              ${stockBadge}
            </div>
            ${isPromo ? `<div class="text-sm ed-dim line-through leading-tight">${escapeHtml(formatPrice(best.old_price_eur))}</div>` : ""}
            <div class="text-xs ${isPromo ? "ed-saving" : "ed-muted"} leading-snug ${colors > 1 ? "" : "truncate "}pt-0.5">${escapeHtml(subInfoText)}</div>
          </div>

          <div class="pt-3 mt-auto border-t border-[var(--border)] flex flex-col gap-1">
            ${renderCardOfferCta(best, m, "carte")}
            <div class="flex items-center justify-between gap-2 ed-muted">
              <button type="button" data-action="toggle-compare" data-id="${escapeHtml(m.id)}" aria-pressed="${isComp}" class="min-h-[44px] px-1 inline-flex items-center text-sm font-medium hover:text-[var(--text-primary)] hover:underline ${isComp ? "font-semibold text-[var(--text-primary)]" : ""}">
                ${isComp ? "Comparé ✓" : "+ Comparer"}
              </button>
              <button type="button" data-action="toggle-fav" data-id="${escapeHtml(m.id)}" aria-pressed="${isFav}" aria-label="${isFav ? "Retirer des favoris" : "Ajouter aux favoris"}" class="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-2xl leading-none transition-transform hover:scale-110 ${isFav ? "font-bold text-[#C81E2D]" : ""}">
                ${isFav ? "♥" : "♡"}
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderDealCard(entry) {
    const m = entry.model;
    const best = entry.bestOffer;
    const isFav = state.favorites.includes(m.id);
    const isComp = state.compareIds.includes(m.id);
    const isDetailsOpen = state.activeDetailModelId === m.id;
    const title = getCardTitle(m);

    return `
      <article class="ed-surface h-full overflow-hidden flex flex-col cursor-pointer transition-all hover:border-[var(--border-strong)] hover:shadow-md ${isDetailsOpen ? "ring-2 ring-[var(--text-primary)]" : ""}" data-model-id="${escapeHtml(m.id)}">
        <div class="relative w-full h-44 bg-[#F4F7FB] border-b border-[var(--border)] flex items-center justify-center p-3.5 overflow-hidden shrink-0">
          ${buildProductImgHtml(m, title, "w-full h-full object-contain mix-blend-multiply", "text-xs ed-dim", ZOOM_ATTRS)}
          <div class="absolute top-3 left-3"><span class="ed-promo-badge">-${best.discountPct} %</span></div>
          ${renderKindBadge(m)}
        </div>

        <div class="p-4 flex flex-col gap-2.5 flex-1">
          <h3 class="font-sans text-[1.05rem] font-medium leading-snug text-[#475569] min-h-[2.75rem]">${renderCardTitle(m, title)}</h3>

          <div class="space-y-1">
            <div class="flex items-baseline justify-between gap-x-2 gap-y-1 flex-wrap">
              <div class="ed-price">
                <span class="ed-price-promo">${escapeHtml(formatPrice(best.price_eur))}</span>
              </div>
              <span class="ed-stock-badge">En stock</span>
            </div>
            <div class="text-sm ed-dim line-through leading-tight">${escapeHtml(formatPrice(best.old_price_eur))}</div>
            <div class="text-xs ed-saving leading-snug truncate pt-0.5">Économie : ${escapeHtml(formatPrice(best.savingsEur))} · ${escapeHtml(best.shop)}</div>
          </div>

          <div class="pt-3 mt-auto border-t border-[var(--border)] flex flex-col gap-1">
            ${renderCardOfferCta(best, m, "bon-plan")}
            <div class="flex items-center justify-between gap-2 ed-muted">
              <button type="button" data-action="toggle-compare" data-id="${escapeHtml(m.id)}" aria-pressed="${isComp}" class="min-h-[44px] px-1 inline-flex items-center text-sm font-medium hover:text-[var(--text-primary)] hover:underline ${isComp ? "font-semibold text-[var(--text-primary)]" : ""}">${isComp ? "Comparé ✓" : "+ Comparer"}</button>
              <button type="button" data-action="toggle-fav" data-id="${escapeHtml(m.id)}" aria-pressed="${isFav}" aria-label="${isFav ? "Retirer des favoris" : "Ajouter aux favoris"}" class="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-2xl leading-none transition-transform hover:scale-110 ${isFav ? "font-bold text-[#C81E2D]" : ""}">${isFav ? "♥" : "♡"}</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function openDetailDrawer(modelId) {
    const m = state.models.find((x) => x.id === modelId);
    if (!m) return;
    state.activeDetailModelId = modelId;

    const titleEl = document.getElementById("detail-drawer-title");
    const subEl = document.getElementById("detail-drawer-subtitle");
    const bodyEl = document.getElementById("detail-drawer-body");

    titleEl.textContent = getDisplayTitle(m);
    subEl.textContent = [m.sku ? `Réf. ${m.sku}` : null, countShops(m.offers) > 1 ? `${countShops(m.offers)} boutiques comparées` : "1 boutique"].filter(Boolean).join(" · ");

    const equipBadge = (val, label) => {
      const included = label === "Chargeur" ? "inclus" : "incluse";
      if (val === true) return `<span class="ed-equip-yes text-xs px-2.5 py-1 rounded-[5px] font-medium">✓ ${label} ${included}</span>`;
      if (val === false) return `<span class="ed-equip-no text-xs px-2.5 py-1 rounded-[5px] font-medium">✕ ${label} non ${included}</span>`;
      return `<span class="ed-equip-unknown text-xs px-2.5 py-1 rounded-[5px]">${label} : à vérifier</span>`;
    };

    const best = m.offers[0];
    const isDrone = m.category === "Air" && SearchEngine.classifyAirSub(m) === "drone";


    const formatRangeDisplay = (meters) => {
      if (typeof meters !== "number" || !Number.isFinite(meters) || meters <= 0) {
        return "Non renseignée";
      }
      if (meters >= 1000) {
        const km = (meters / 1000).toFixed(meters % 1000 === 0 ? 0 : 1).replace(".", ",");
        return `${km} km (${meters} m)`;
      }
      return `${meters} m`;
    };

    const specsRows = [
      ["Marque", m.brand],
      ["Échelle", m.scale],
      ["Taille", m.size_mm ? `${m.size_mm} mm` : null],
      ["Motorisation", m.motor],
      ["Transmission", m.drive],
      ["Vitesse annoncée", m.speed_claim_kmh ? `${m.speed_claim_kmh} km/h${m.speed_condition ? " (" + m.speed_condition + ")" : ""}` : null],
      ["Autonomie", m.autonomy_min ? `${m.autonomy_min} min` : null],
      ...(isDrone ? [["Portée radio", formatRangeDisplay(m.range_m)]] : []),
      ...(isDrone ? [["Qualité vidéo annoncée", m.video_quality || "Non renseignée"]] : []),
      ["Batterie compatible", m.battery_type],
      ["Étanche", m.waterproof === true ? "Oui (Waterproof)" : m.waterproof === false ? "Non" : null],
      ["Niveau conseillé", m.level]
    ].filter((r) => r[1]);

    const allPhotos = Array.isArray(m._allImages) && m._allImages.length > 0
      ? m._allImages
      : (m._primaryImg ? [m._primaryImg] : []);
    const extraPhotos = allPhotos.slice(1);

    const photoGalleryHtml = allPhotos.length > 0 ? `
      <div id="detail-img-card" class="ed-surface p-2.5 flex flex-col items-center justify-center bg-white overflow-hidden gap-2.5">
        <div id="detail-img-stage" data-img-src="${escapeHtml(allPhotos[0])}" class="relative flex items-center justify-center w-full overflow-hidden">
          <img
            id="detail-drawer-img"
            src="${escapeHtml(allPhotos[0])}"
            alt="${escapeHtml(getDisplayTitle(m))}"
            referrerpolicy="no-referrer"
            data-fallbacks="${escapeHtml(JSON.stringify(extraPhotos))}"
            onerror="window.__rcHandleImgError(this)"
            class="max-h-[195px] max-w-full w-auto h-auto object-contain"
          />
          <div class="hidden text-xs ed-dim py-8">Photo produit non disponible</div>
        </div>
        ${allPhotos.length > 1 ? `
          <div class="w-full pt-2 border-t border-[var(--border)] flex items-center gap-2 overflow-x-auto" aria-label="Toutes les photos disponibles">
            ${allPhotos.map((imgUrl, idx) => {
              const matchingOffer = m.offers.find((o) => o.image_url === imgUrl);
              const shopTitle = matchingOffer ? matchingOffer.shop : `Photo ${idx + 1}`;
              return `
                <button
                  type="button"
                  data-detail-thumb="${escapeHtml(imgUrl)}"
                  title="${escapeHtml(shopTitle)}"
                  class="w-14 h-14 p-1 rounded-[5px] border ${idx === 0 ? "border-[#1D4ED8] ring-1 ring-[#1D4ED8]" : "border-[var(--border)] hover:border-[var(--border-strong)]"} bg-[#F4F7FB] shrink-0 flex items-center justify-center overflow-hidden"
                >
                  <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(shopTitle)}" loading="lazy" referrerpolicy="no-referrer" class="max-h-full max-w-full object-contain mix-blend-multiply" onerror="this.closest('button').style.display='none'" />
                </button>
              `;
            }).join("")}
          </div>
        ` : ""}
      </div>
    ` : "";

    bodyEl.innerHTML = `
      ${photoGalleryHtml}

      <div class="ed-surface p-3.5 space-y-2">
        <h3 class="font-display text-lg font-bold tracking-tight">OFFRES DES BOUTIQUES FRANÇAISES</h3>
        <div class="divide-y divide-[var(--border)]">
          ${m.offers.map((o, i) => `
            <div class="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 flex-wrap">
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  ${i === 0 ? `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-[5px] bg-[#1D4ED8] text-white">Meilleure offre</span>` : ""}
                  ${o.in_stock === true ? `<span class="ed-stock-badge">En stock</span>` : `<span class="ed-stock-out">${o.in_stock === false ? "Rupture" : "Stock à vérifier"}</span>`}
                  ${o.variant && m.offers.some((x) => x !== o && x.shop === o.shop) ? `<span class="text-sm ed-muted">Coloris ${escapeHtml(o.variant)}</span>` : ""}
                </div>
                <div class="text-xs ed-dim mt-1">
                  ${o.shipping_eur === 0 ? "Livraison offerte" : o.shipping_eur ? `Livraison : ${formatPrice(o.shipping_eur)}` : "Frais de port à vérifier"}
                  ${o.shipping_note ? ` · ${escapeHtml(o.shipping_note)}` : ""}
                </div>
              </div>
              <div class="ed-offer-side flex items-center gap-3 ml-auto">
                <div class="ed-offer-price text-right">
                  <div class="ed-price ed-price-sm">${o.hasDiscount && o.in_stock !== false ? `<span class="ed-price-promo">${escapeHtml(formatPrice(o.price_eur))}</span>` : escapeHtml(formatPrice(o.price_eur))}</div>
                  ${o.hasDiscount && o.in_stock !== false ? `<div class="text-xs ed-dim line-through">${escapeHtml(formatPrice(o.old_price_eur))}</div>` : ""}
                </div>
                ${(() => {
                  const detailHref = buildOutboundLink(o, { modelId: m.id, category: m.category, price: o.price_eur, source: "detail" });
                  if (!detailHref) {
                    return `
                      <button type="button" disabled aria-disabled="true" class="ed-btn-offer ed-btn-offer-compact ed-btn-offer-disabled text-sm whitespace-nowrap">
                        <span>Voir l'offre chez ${escapeHtml(o.shop)}</span>
                        <span class="shrink-0" aria-hidden="true">↗</span>
                      </button>
                    `;
                  }
                  return `
                    <a
                      href="${escapeHtml(detailHref)}"
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      data-outbound-link="true"
                      data-outbound-shop="${escapeHtml(o.shop)}"
                      data-outbound-model-id="${escapeHtml(m.id)}"
                      data-outbound-category="${escapeHtml(m.category)}"
                      data-outbound-price="${o.priceKnown ? escapeHtml(String(o.price_eur)) : ""}"
                      data-outbound-source="detail"
                      class="ed-btn-offer ed-btn-offer-compact text-sm whitespace-nowrap"
                    >
                      <span>Voir l'offre chez ${escapeHtml(o.shop)}</span>
                      <span class="shrink-0" aria-hidden="true">↗</span>
                    </a>
                  `;
                })()}
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      ${m._kind === "body" || m._kind === "part" || m._kind === "trailer" ? `
      <div class="ed-surface p-3.5 space-y-1">
        <h3 class="font-display text-lg font-bold tracking-tight">CONTENU DU COFFRET</h3>
        <p class="text-sm font-semibold">${escapeHtml(CatalogService.KIND_LABELS[m._kind])}</p>
        <p class="text-sm ed-muted">Ce n'est pas un véhicule complet${m._kind === "body" ? " : la photo peut montrer la carrosserie peinte et montée sur un châssis vendu à part" : m._kind === "trailer" ? " : il faut déjà un camion pour la tirer" : ""}.</p>
      </div>
      ` : `
      <div class="ed-surface p-3.5 space-y-2">
        <h3 class="font-display text-lg font-bold tracking-tight">CONTENU DU COFFRET</h3>
        ${CatalogService.KIND_LABELS[m._kind] ? `<p class="text-sm font-semibold">${escapeHtml(CatalogService.KIND_LABELS[m._kind])}</p>` : ""}
        <div class="flex flex-wrap gap-2">
          ${equipBadge(best.battery_included, "Batterie")}
          ${equipBadge(best.charger_included, "Chargeur")}
          ${equipBadge(best.remote_included, "Télécommande")}
        </div>
      </div>
      `}

      ${specsRows.length ? `
        <div class="ed-surface p-3.5 space-y-2">
          <h3 class="font-display text-lg font-bold tracking-tight">CARACTÉRISTIQUES TECHNIQUES</h3>
          <dl class="divide-y divide-[var(--border)] text-sm">
            ${specsRows.map(([k, v]) => `
              <div class="py-1.5 flex items-center justify-between gap-4">
                <dt class="ed-dim">${escapeHtml(k)}</dt>
                <dd class="font-medium text-right">${escapeHtml(v)}</dd>
              </div>
            `).join("")}
          </dl>
        </div>
      ` : ""}
    `;

    showModalDialog("detail-drawer-modal", "button");
    if (allPhotos.length > 0) {
      smartFitDetailImage(allPhotos[0]);
    }
  }

  function switchDetailDrawerImage(imgUrl, activeBtn) {
    const cardEl = document.getElementById("detail-img-card");
    const stageEl = document.getElementById("detail-img-stage");
    if (!cardEl || !stageEl || !imgUrl) return;

    stageEl.style.width = "";
    stageEl.style.height = "";
    stageEl.dataset.imgSrc = imgUrl;
    stageEl.innerHTML = `
      <img
        id="detail-drawer-img"
        src="${escapeHtml(imgUrl)}"
        alt="Photo produit"
        referrerpolicy="no-referrer"
        class="max-h-[195px] max-w-full w-auto h-auto object-contain"
      />
    `;

    cardEl.querySelectorAll("[data-detail-thumb]").forEach((btn) => {
      const isCurrent = btn === activeBtn;
      btn.classList.toggle("border-[#1D4ED8]", isCurrent);
      btn.classList.toggle("ring-1", isCurrent);
      btn.classList.toggle("ring-[#1D4ED8]", isCurrent);
      btn.classList.toggle("border-[var(--border)]", !isCurrent);
    });

    smartFitDetailImage(imgUrl);
  }

  function smartFitDetailImage(imgUrl) {
    const stageEl = document.getElementById("detail-img-stage");
    const imgEl = document.getElementById("detail-drawer-img");
    if (!stageEl || !imgEl) return;

    const applyNaturalRatioCap = (natW, natH) => {
      if (!natW || !natH) return;
      const ratio = natW / natH;
      if (ratio >= 2.1) imgEl.style.maxHeight = "120px";
      else if (ratio >= 1.6) imgEl.style.maxHeight = "145px";
    };

    if (imgEl.complete && imgEl.naturalWidth > 0) {
      applyNaturalRatioCap(imgEl.naturalWidth, imgEl.naturalHeight);
    } else {
      imgEl.addEventListener("load", () => applyNaturalRatioCap(imgEl.naturalWidth, imgEl.naturalHeight), { once: true });
    }

    const probe = new Image();
    probe.referrerPolicy = "no-referrer";
    probe.crossOrigin = "anonymous";
    probe.onload = function () {
      if (!document.body.contains(stageEl) || stageEl.dataset.imgSrc !== imgUrl) return;
      const natW = probe.naturalWidth;
      const natH = probe.naturalHeight;
      if (!natW || !natH) return;

      try {
        const maxDim = 180;
        const scale = Math.min(1, maxDim / Math.max(natW, natH));
        const cw = Math.max(1, Math.round(natW * scale));
        const ch = Math.max(1, Math.round(natH * scale));
        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(probe, 0, 0, cw, ch);

        const data = ctx.getImageData(0, 0, cw, ch).data;
        const px = (x, y) => {
          const i = (y * cw + x) * 4;
          return [data[i], data[i + 1], data[i + 2], data[i + 3]];
        };

        const corners = [px(0, 0), px(cw - 1, 0), px(0, ch - 1), px(cw - 1, ch - 1)];
        const nearWhiteCorners = corners.filter(([r, g, b, a]) => a < 20 || (r >= 238 && g >= 238 && b >= 238));
        if (nearWhiteCorners.length < 3) return;

        const bgR = nearWhiteCorners.reduce((s, c) => s + c[0], 0) / nearWhiteCorners.length;
        const bgG = nearWhiteCorners.reduce((s, c) => s + c[1], 0) / nearWhiteCorners.length;
        const bgB = nearWhiteCorners.reduce((s, c) => s + c[2], 0) / nearWhiteCorners.length;

        let minX = cw, minY = ch, maxX = -1, maxY = -1;
        for (let y = 0; y < ch; y++) {
          for (let x = 0; x < cw; x++) {
            const i = (y * cw + x) * 4;
            const a = data[i + 3];
            if (a < 25) continue;
            const diff = Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB);
            if (diff > 28) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) return;

        const rawWFrac = (maxX - minX + 1) / cw;
        const rawHFrac = (maxY - minY + 1) / ch;

        if (rawWFrac >= 0.84 && rawHFrac >= 0.84) return;
        if (rawWFrac < 0.08 || rawHFrac < 0.08) return;

        const padX = rawWFrac * 0.07;
        const padY = rawHFrac * 0.07;
        const x0 = Math.max(0, minX / cw - padX);
        const x1 = Math.min(1, (maxX + 1) / cw + padX);
        const y0 = Math.max(0, minY / ch - padY);
        const y1 = Math.min(1, (maxY + 1) / ch + padY);

        const wFrac = x1 - x0;
        const hFrac = y1 - y0;
        const cropAspect = (wFrac * natW) / (hFrac * natH);

        const availW = Math.max(stageEl.clientWidth || 0, 280);
        const maxH = cropAspect >= 1.8 ? 135 : 185;
        const minH = 84;

        let dispW = availW;
        let dispH = dispW / cropAspect;
        if (dispH > maxH) {
          dispH = maxH;
          dispW = dispH * cropAspect;
        }
        if (dispH < minH) {
          dispH = minH;
          dispW = Math.min(availW, dispH * cropAspect);
        }

        const fullW = dispW / wFrac;
        const fullH = dispH / hFrac;

        stageEl.style.width = `${Math.round(dispW)}px`;
        stageEl.style.height = `${Math.round(dispH)}px`;

        imgEl.style.position = "absolute";
        imgEl.style.maxWidth = "none";
        imgEl.style.maxHeight = "none";
        imgEl.style.width = `${Math.round(fullW)}px`;
        imgEl.style.height = `${Math.round(fullH)}px`;
        imgEl.style.left = `${Math.round(-x0 * fullW)}px`;
        imgEl.style.top = `${Math.round(-y0 * fullH)}px`;
      } catch (_err) {}
    };
    probe.src = imgUrl;
  }

  const modalReturnFocus = new Map();

  function lockPageScroll() {
    const open = Boolean(document.querySelector('[role="dialog"]:not(.hidden)'));
    if (open === document.body.classList.contains("ed-modal-lock")) return;
    const bar = window.innerWidth - document.documentElement.clientWidth;
    document.body.classList.toggle("ed-modal-lock", open);
    document.body.style.paddingRight = open && bar > 0 ? `${bar}px` : "";
  }

  function showModalDialog(id, initialFocusSelector, returnFocusEl) {
    const modal = document.getElementById(id);
    if (!modal || !modal.classList.contains("hidden")) return;
    const opener = returnFocusEl || document.activeElement;
    const card = opener && opener.closest ? opener.closest("[data-model-id]") : null;
    modalReturnFocus.set(id, {
      element: opener,
      modelId: card ? card.getAttribute("data-model-id") : ""
    });
    modal.classList.remove("hidden");
    lockPageScroll();
    const target = (initialFocusSelector && modal.querySelector(initialFocusSelector)) || modal;
    requestAnimationFrame(() => { if (target && typeof target.focus === "function") target.focus(); });
  }

  function closeModal(id, restoreFocus) {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
    lockPageScroll();
    if (id === "detail-drawer-modal") {
      state.activeDetailModelId = null;
      renderAll();
    }
    if (restoreFocus === false) return;
    const record = modalReturnFocus.get(id);
    modalReturnFocus.delete(id);
    let target = record && record.element;
    if ((!target || !target.isConnected) && record && record.modelId) {
      target = Array.from(document.querySelectorAll('[data-action="open-details"]'))
        .find((button) => button.getAttribute("data-id") === record.modelId);
    }
    if (target && target.isConnected && typeof target.focus === "function") target.focus();
  }

  // Valeurs proposées par chaque filtre dans la catégorie ouverte
  const facetValues = { style: [], brand: [], shop: [], scale: [] };

  // 1/5 avant 1/8 avant 1/10 : de la plus grande à la plus petite voiture
  function scaleRank(scale) {
    const m = String(scale).match(/^\s*1\s*[\/:]\s*(\d+(?:[.,]\d+)?)/);
    return m ? parseFloat(m[1].replace(",", ".")) : 9999;
  }

  const CATEGORY_TILES = {
    voiture: [
      { label: "Monster Truck / Truggy", styles: "Monster Truck|Truggy", img: "tuile-monster-truck.webp", tint: "#F8C9BB", place: "center" },
      { label: "Buggy", styles: "Buggy", img: "tuile-voiture-buggy.webp", tint: "#FBE08A" },
      { label: "Crawler", styles: "Crawler", img: "tuile-voiture-crawler.webp", tint: "#CFE0B4" },
      { label: "Short Course / Rallye", styles: "Short Course|Rallye", img: "tuile-voiture-short-course.webp", tint: "#E3D2BC" },
      { label: "Piste / Drift", styles: "Piste / Touring|Drift", img: "tuile-voiture-piste.webp", tint: "#BBD9F2" }
    ],
    bateau: [
      { label: "Bateau", styles: "Bateau", img: "tuile-bateau-bateau.webp", tint: "#E3D2BC" },
      { label: "Catamaran / Hydro", styles: "Catamaran / Hydro", img: "tuile-bateau-catamaran.webp", tint: "#F8C9BB" },
      { label: "Offshore / Vitesse", styles: "Offshore / Vitesse", img: "tuile-bateau-offshore.webp", tint: "#CFE0B4" },
      { label: "Voilier", styles: "Voilier", img: "tuile-bateau-voilier.webp", tint: "#FBE08A", place: "tall" }
    ],
    avion: [
      { label: "Avion", styles: "Avion", img: "tuile-avion-avion.webp", tint: "#BBD9F2" },
      { label: "Avion Débutant", styles: "Avion Débutant", img: "tuile-avion-debutant.webp", tint: "#FBE08A" },
      { label: "Avion Voltige / Warbird", styles: "Avion Voltige / Warbird", img: "tuile-avion-voltige.webp", tint: "#CFE0B4" },
      { label: "Planeur / Motoplaneur", styles: "Planeur / Motoplaneur", img: "tuile-avion-planeur.webp", tint: "#F8C9BB" }
    ],
    camion: [
      { label: "Camion", styles: "Camion", img: "tuile-camion-militaire.webp", tint: "#BBD9F2" },
      { label: "Camion de course", styles: "Camion de course", img: "tuile-camion-course.webp", tint: "#E3D2BC" },
      { label: "Crawler", styles: "Crawler", img: "tuile-camion-crawler.webp", tint: "#CFE0B4" },
      { label: "Routier / Benne", styles: "Routier / Benne|Camion benne", img: "tuile-camion-routier.webp", tint: "#FBE08A" }
    ],
    drone: [
      { label: "FPV", styles: "Drone FPV", img: "tuile-drone-fpv.webp", tint: "#F8C9BB", place: "center" },
      { label: "Photo / Vidéo", styles: "Drone photo / vidéo", img: "tuile-drone-photo.webp", tint: "#BBD9F2", place: "center" },
      { label: "Loisir", styles: "Drone loisir", img: "tuile-drone-loisir.webp", tint: "#FBE08A", place: "center" }
    ]
  };

  function currentTiles() {
    return (IS_CATEGORY_PAGE && CATEGORY_TILES[state.categorySlug]) || [];
  }

  function readyLabel() {
    const byCategory = { Terre: "Prêt à rouler", Air: "Prêt à voler", Eau: "Prêt à naviguer" };
    return (IS_CATEGORY_PAGE && byCategory[state.category]) || "Prêt à l'emploi";
  }

  // Filtres à cases à cocher : les choix d'un même filtre s'ajoutent, « ALL » = rien de coché
  const MULTI_FILTERS = {
    style: { id: "filter-style", all: "Tous les types", chip: "Type" },
    budget: { id: "filter-budget", all: "Tous les prix", chip: "Prix" },
    scale: { id: "filter-scale", all: "Toutes les échelles", chip: "Échelle" },
    brand: { id: "filter-brand", all: "Toutes les marques", chip: "Marque" },
    motor: { id: "filter-motor", all: "Toutes", chip: "Motorisation" },
    shop: { id: "filter-shop", all: "Toutes les boutiques", chip: "Boutique" }
  };

  function choicesOf(key) {
    return state[key] === "ALL" ? [] : state[key].split("|");
  }

  function setChoices(key, list) {
    state[key] = list.length > 0 ? Array.from(new Set(list)).join("|") : "ALL";
  }

  // Ajoute les valeurs au filtre, ou les retire si elles y sont déjà toutes
  function toggleChoices(key, values) {
    const current = choicesOf(key);
    const allOn = values.every((v) => current.includes(v));
    setChoices(key, allOn ? current.filter((v) => !values.includes(v)) : current.concat(values));
  }

  function choiceLabel(key, value) {
    if (value === NO_VALUE) return key === "brand" || key === "scale" ? "Non précisée" : "Non précisé";
    const list = key === "budget" ? BUDGET_LABELS : key === "motor" ? MOTOR_LABELS : [];
    const known = list.find((b) => b[0] === value);
    return known ? known[1] : value;
  }

  function renderCategoryTiles() {
    const wrap = document.getElementById("category-tiles");
    if (!wrap) return;
    const tiles = currentTiles();
    if (!wrap.children.length && tiles.length) {
      wrap.style.setProperty("--tiles", tiles.length);
      wrap.innerHTML = tiles.map((t) => `
        <button type="button" class="ed-tile${t.place ? ` ed-tile-${t.place}` : ""}" data-tile-style="${escapeHtml(t.styles)}" aria-pressed="false" style="--tint:${t.tint}">
          <span>${escapeHtml(t.label)}</span>
          <img src="${escapeHtml(BASE_HREF + t.img)}" alt="" width="190" height="86" />
        </button>`).join("");
    }
    wrap.querySelectorAll("[data-tile-style]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-tile-style").split("|").every((v) => choicesOf("style").includes(v))));
    });
  }

  const BUDGET_LABELS = [
    ["UNDER_100", "Moins de 100 €"], ["100_200", "100 € à 199,99 €"], ["200_400", "200 € à 399,99 €"], ["400_600", "400 € à 599,99 €"],
    ["600_800", "600 € à 799,99 €"], ["800_1000", "800 € à 999,99 €"], ["1000_1300", "1 000 € à 1 299,99 €"], ["OVER_1300", "1 300 € et plus"],
    ["UNKNOWN", "Prix non communiqué"]
  ];
  const MOTOR_LABELS = [["Brushless", "Brushless"], ["Brushed", "Brushed"], ["Thermique", "Thermique (essence, nitro)"]];

  // Remplit les listes avec le nombre de modèles derrière chaque choix
  function updateFacetOptions() {
    if (state.models.length === 0) return;
    const fill = (key, options, valuesOf, hideEmpty) => {
      const list = document.getElementById(`${MULTI_FILTERS[key].id}-list`);
      if (!list) return;
      const chosen = choicesOf(key);
      const counts = SearchEngine.countBy(state.models, state, key, "ALL", valuesOf);
      const rows = options.slice();
      if (counts.get(NO_VALUE) || chosen.includes(NO_VALUE)) rows.push([NO_VALUE, choiceLabel(key, NO_VALUE)]);
      const html = rows
        .map(([value, label]) => [value, label, counts.get(value) || 0])
        .filter(([value, , n]) => n > 0 || !hideEmpty || chosen.includes(value))
        .map(([value, label, n]) => `<label class="ed-ms-row"><input type="checkbox" data-ms-key="${key}" value="${escapeHtml(value)}" /><span>${escapeHtml(label)}</span><span class="ed-ms-n">${n}</span></label>`)
        .join("");
      if (list._rcHtml !== html) {
        // Liste refaite pendant qu'on s'en sert : on retrouve la case et la position
        const focused = list.contains(document.activeElement) ? document.activeElement.value : null;
        const top = list.scrollTop;
        list.innerHTML = html;
        list._rcHtml = html;
        list.scrollTop = top;
        const again = focused === null ? null : Array.from(list.querySelectorAll("input")).find((i) => i.value === focused);
        if (again) again.focus({ preventScroll: true });
      }
      syncMultiFilter(key);
    };
    const same = (list) => list.map((v) => [v, v]);
    // Un style par ligne : les familles doubles (« Monster Truck / Truggy ») ne sont que dans les cases de couleur

    fill("budget", BUDGET_LABELS, (_m, offers) =>
      BUDGET_LABELS.map((b) => b[0]).filter((b) => offers.some((o) => SearchEngine.matchesBudget(o, b))), false);
    fill("style", same(facetValues.style), (m) => [m.style || NO_VALUE], false);
    fill("scale", same(facetValues.scale), (m) => [m.scale || NO_VALUE], true);
    fill("brand", same(facetValues.brand), (m) => [m._brand || NO_VALUE], true);
    fill("motor", MOTOR_LABELS, (m) => [m.motor], false);
    fill("shop", same(facetValues.shop), (_m, offers) => offers.map((o) => o.shop), false);
  }

  // Cases cochées et texte du bouton d'un filtre à choix multiples
  function syncMultiFilter(key) {
    const conf = MULTI_FILTERS[key];
    const btn = document.getElementById(conf.id);
    const list = document.getElementById(`${conf.id}-list`);
    if (!btn || !list) return;
    const chosen = choicesOf(key);
    list.querySelectorAll("input").forEach((i) => { i.checked = chosen.includes(i.value); });
    btn.classList.toggle("is-set", chosen.length > 0);
    btn.children[0].textContent = chosen.length > 0 ? chosen.map((v) => choiceLabel(key, v)).join(", ") : conf.all;
  }

  // Ouvre la liste demandée et ferme les autres (sans clé : ferme tout)
  function openMultiFilter(key) {
    Object.keys(MULTI_FILTERS).forEach((k) => {
      const btn = document.getElementById(MULTI_FILTERS[k].id);
      const list = document.getElementById(`${MULTI_FILTERS[k].id}-list`);
      if (!btn || !list) return;
      btn.setAttribute("aria-expanded", String(k === key));
      list.hidden = k !== key;
    });
    const aside = document.getElementById("filters-sidebar");
    if (aside) aside.classList.toggle("has-list", Boolean(key));
  }

  // Panneau de filtres commun aux pages catégorie et à la vue « Tous les modèles » de l'accueil
  function mountFiltersPanel() {
    const aside = document.getElementById("filters-sidebar");
    if (!aside) return;
    const select = (id, label, options) => `
      <div id="wrap-${id}">
        <label for="${id}" class="ed-flt-label">${label}</label>
        <select id="${id}" class="ed-control ed-flt-select">${options}</select>
      </div>`;
    const multi = (key, label) => {
      const { id, all } = MULTI_FILTERS[key];
      return `
      <div id="wrap-${id}" class="ed-ms">
        <div id="${id}-label" class="ed-flt-label">${label}</div>
        <button id="${id}" type="button" class="ed-control ed-ms-btn" data-ms-toggle="${key}" aria-expanded="false" aria-controls="${id}-list" aria-labelledby="${id}-label ${id}-value"><span id="${id}-value">${all}</span></button>
        <div id="${id}-list" class="ed-ms-list" role="group" aria-labelledby="${id}-label" hidden></div>
      </div>`;
    };
    const check = (id, label) => `<label class="ed-flt-check"><input id="${id}" type="checkbox" /><span>${label}</span></label>`;
    aside.className = "ed-flt";
    aside.innerHTML = `
      <div class="ed-flt-head">
        <h2>Filtres</h2>
        <button id="reset-filters-btn" type="button" class="ed-flt-link">Réinitialiser</button>
        <button id="filters-close-btn" type="button" class="ed-flt-close" aria-label="Fermer les filtres">✕</button>
      </div>
      <div class="ed-flt-body">
        ${multi("style", "Type")}
        ${multi("budget", "Prix")}
        ${multi("scale", "Échelle")}
        <div role="group" aria-labelledby="kind-choice-label">
          <div id="kind-choice-label" class="ed-flt-label">État du véhicule</div>
          <div class="ed-seg">
            <button type="button" data-kind-choice="all" aria-pressed="true">Tous</button>
            <button type="button" data-kind-choice="ready" aria-pressed="false">${readyLabel()}</button>
            <button type="button" data-kind-choice="kit" aria-pressed="false">Kit</button>
          </div>
        </div>
        ${check("filter-stock", "En stock uniquement")}
        <button id="more-filters-btn" type="button" class="ed-flt-more" aria-expanded="false" aria-controls="more-filters"><span>Plus de filtres</span><span aria-hidden="true">+</span></button>
        <div id="more-filters" class="ed-flt-extra" hidden>
          ${multi("brand", "Marque")}
          ${multi("motor", "Motorisation")}
          ${select("filter-speed", "Vitesse minimale", `<option value="0">Toutes les vitesses</option><option value="30">30 km/h et plus</option><option value="50">50 km/h et plus</option><option value="70">70 km/h et plus</option><option value="90">90 km/h et plus</option>`)}
          ${select("filter-fpv", "Retour vidéo FPV", `<option value="ALL">Tous</option><option value="YES">FPV uniquement</option><option value="NO">Sans FPV</option>`)}
          ${select("filter-autonomy", "Autonomie minimale", `<option value="0">Toutes les autonomies</option><option value="5">5 min et plus</option><option value="10">10 min et plus</option><option value="15">15 min et plus</option>`)}
          ${multi("shop", "Boutique")}
          <div>
            ${check("filter-battery", "Batterie incluse")}
            ${check("filter-charger", "Chargeur inclus")}
          </div>
        </div>
        ${partsHintHtml()}
      </div>
      <div class="ed-flt-foot"><button id="filters-apply-btn" type="button" class="ed-flt-apply">Voir les modèles</button></div>
    `;
  }

  // Ligne discrète vers la page des pièces, au bas des filtres
  function partsHintHtml() {
    const forWhat = {
      voiture: "pour voitures", moto: "pour motos", camion: "pour camions", chantier: "et accessoires", avion: "et accessoires",
      helicoptere: "et accessoires", drone: "et accessoires", bateau: "et accessoires"
    }[state.categorySlug] || "et accessoires";
    return `<p class="ed-flt-parts">Vous cherchez une pièce ? <a href="${BASE_HREF}pieces-rc.html">Voir les pièces ${forWhat}</a></p>`;
  }

  function setMoreFilters(open) {
    const box = document.getElementById("more-filters");
    const btn = document.getElementById("more-filters-btn");
    const aside = document.getElementById("filters-sidebar");
    if (!box || !btn) return;
    box.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.children[0].textContent = open ? "Moins de filtres" : "Plus de filtres";
    btn.children[1].textContent = open ? "−" : "+";
    if (aside) aside.classList.toggle("is-more", open);
  }

  // Téléphone : les filtres s'ouvrent en plein écran
  function setFiltersOpen(open) {
    const aside = document.getElementById("filters-sidebar");
    const btn = document.getElementById("mobile-filters-toggle-btn");
    if (!aside || aside.classList.contains("is-open") === open) return;
    aside.classList.toggle("is-open", open);
    document.body.classList.toggle("ed-flt-lock", open);
    if (btn) btn.setAttribute("aria-expanded", String(open));
    const target = open ? document.getElementById("filters-close-btn") : btn;
    if (target) target.focus({ preventScroll: true });
  }

  function populateFilters() {
    const hideParts = SearchEngine.hidesParts(state);
    const scoped = state.models.filter((m) => {
      if (state.favoritesOnly) return state.favorites.includes(m.id);
      if (hideParts && SearchEngine.isPartOrAccessory(m)) return false;
      if (state.dealsOnly && (SearchEngine.isPartOrAccessory(m) || !m.offers.some((o) => o.hasDiscount && o.in_stock !== false))) return false;
      return SearchEngine.inCategory(m, state);
    });

    // Les choix en cours sont gardés s'ils existent encore dans cette catégorie
    const listOf = (values) => Array.from(new Set(values.filter(Boolean)));
    const keep = (key, list) => setChoices(key, choicesOf(key).filter((v) => v === NO_VALUE || list.includes(v)));
    const byName = (a, b) => a.localeCompare(b, "fr", { sensitivity: "base" });

    const uniqueStyles = listOf(scoped.map((m) => m.style)).sort(byName);
    facetValues.style = uniqueStyles;
    facetValues.brand = listOf(scoped.map((m) => m._brand)).sort(byName);
    facetValues.shop = listOf(scoped.flatMap((m) => m.offers.map((o) => o.shop))).sort(byName);
    facetValues.scale = listOf(scoped.map((m) => m.scale)).sort((a, b) => scaleRank(a) - scaleRank(b) || byName(a, b));
    if (state.models.length > 0) {
      ["style", "brand", "shop", "scale"].forEach((key) => keep(key, facetValues[key]));
    }

    const isAir = state.category === "Air";
    const isAll = state.category === "ALL";
    const isDrone = state.categorySlug === "drone" || state.airSub === "drone";
    const hasSingleOrNoStyle = uniqueStyles.length <= 1;
    const toggle = (id, hide) => { const el = document.getElementById(id); if (el) el.classList.toggle("hidden", hide); };

    toggle("wrap-filter-style", hasSingleOrNoStyle);
    if (hasSingleOrNoStyle) {
      if (state.models.length > 0) state.style = "ALL";
    }

    toggle("wrap-filter-speed", isAir);
    toggle("wrap-filter-scale", isAir);

    toggle("wrap-filter-fpv", !isDrone);
    if (!isDrone) {
      state.fpv = "ALL";
      const fpvSel = document.getElementById("filter-fpv");
      if (fpvSel) fpvSel.value = "ALL";
    }

    toggle("wrap-filter-autonomy", !isAir && !isAll);
  }

  function renderCompareBar() {
    const bar = document.getElementById("compare-floating-bar");
    const countEl = document.getElementById("compare-count");
    const itemsEl = document.getElementById("compare-bar-items");
    const clearBtn = document.getElementById("compare-bar-clear-btn");
    if (!bar || !countEl || !itemsEl || !clearBtn) return;

    const selected = state.compareIds.map((id) => state.models.find((m) => m.id === id)).filter(Boolean);

    // La barre n'apparaît qu'une fois un premier modèle comparé ou mis en favori
    const favCount = countSavedFavorites();
    const isOpen = selected.length > 0 || favCount > 0;
    bar.classList.toggle("hidden", !isOpen);
    bar.classList.toggle("is-fav-only", favCount > 0 && selected.length === 0);
    bar.classList.toggle("is-both", favCount > 0 && selected.length > 0);
    document.body.classList.toggle("ed-has-bar", isOpen);
    const favBtn = document.getElementById("favorites-toggle-btn");
    if (favBtn) {
      const label = state.favoritesOnly ? "Quitter mes favoris" : "Voir mes favoris";
      favBtn.classList.toggle("hidden", favCount === 0);
      favBtn.setAttribute("aria-pressed", String(state.favoritesOnly));
      favBtn.setAttribute("aria-label", `${label} (${favCount})`);
      document.getElementById("favorites-label").textContent = label;
      document.getElementById("favorites-count").textContent = String(favCount);
    }
    const actionsEl = document.getElementById("compare-bar-actions");
    if (actionsEl) actionsEl.classList.toggle("hidden", selected.length === 0);
    countEl.textContent = String(selected.length);
    countEl.classList.toggle("hidden", selected.length < 2);
    clearBtn.classList.toggle("hidden", selected.length === 0);
    const openBtn = document.getElementById("compare-open-btn");
    if (openBtn) openBtn.disabled = selected.length < 2;

    itemsEl.className = selected.length ? "ed-cmp-items" : "hidden";
    itemsEl.innerHTML = selected.map((m) => `
      <button type="button" data-compare-remove="${escapeHtml(m.id)}" class="ed-cmp-item" aria-label="Retirer ${escapeHtml(m.model)}">
        <span>${escapeHtml(m.model)}</span><span aria-hidden="true">✕</span>
      </button>
    `).join("") + (selected.length > 0 ? `<span class="ed-cmp-hint">${selected.length === 1 ? "Ajoutez un 2e modèle" : `${selected.length} modèles sur 3`}</span>` : "");
  }

  function openCompareModal() {
    const body = document.getElementById("compare-modal-body");
    if (!body) return;
    const selected = state.compareIds.map((id) => state.models.find((m) => m.id === id)).filter(Boolean);
    if (selected.length === 0) {
      body.innerHTML = `<p class="text-sm ed-muted py-6 text-center">Cliquez sur « + Comparer » sur 2 ou 3 modèles pour les comparer côte à côte.</p>`;
    } else {
      const rows = [
        ["Meilleur prix", (m) => `${formatPrice(m.offers[0].price_eur)} (${m.offers[0].shop})`],
        ["Boutiques", (m) => String(countShops(m.offers))],
        ["Marque", (m) => m.brand || "—"],
        ["Type", (m) => m.style || "—"],
        ["Échelle / Taille", (m) => m.scale || (m.size_mm ? `${m.size_mm} mm` : "—")],
        ["Motorisation", (m) => m.motor || "—"],
        ["Transmission", (m) => m.drive || "—"],
        ["Vitesse", (m) => m.speed_claim_kmh ? `${m.speed_claim_kmh} km/h` : "—"],
        ["Étanche", (m) => m.waterproof === true ? "Oui" : m.waterproof === false ? "Non" : "—"]
      ];
      body.innerHTML = `
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="border-b border-[var(--border)]">
              <th class="py-2 pr-4 text-xs ed-dim w-40 align-bottom">Critère</th>
              ${selected.map((m) => {
                const title = getDisplayTitle(m);
                return `
                  <th class="py-2.5 px-3 align-top min-w-[200px]">
                    <div data-compare-img-stage data-img-src="${escapeHtml(m._primaryImg || "")}" class="relative w-full h-32 sm:h-36 bg-[#F4F7FB] border border-[var(--border)] rounded-[5px] flex items-center justify-center mb-2.5 overflow-hidden">
                      ${buildProductImgHtml(m, title, "w-full h-full object-contain mix-blend-multiply scale-[1.55] transition-transform duration-150", "text-[11px] font-normal ed-dim")}
                    </div>
                    <div class="font-display text-lg font-bold leading-snug">${escapeHtml(title)}</div>
                    <button type="button" data-remove-compare="${escapeHtml(m.id)}" class="text-xs font-normal ed-dim underline mt-1">Retirer</button>
                  </th>
                `;
              }).join("")}
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            ${rows.map(([label, fn]) => `
              <tr>
                <td class="py-2.5 pr-4 text-xs ed-dim">${escapeHtml(label)}</td>
                ${selected.map((m) => `<td class="py-2.5 px-3 font-medium">${escapeHtml(fn(m))}</td>`).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    }
    showModalDialog("compare-modal", "button");
    if (selected.length > 0) {
      requestAnimationFrame(() => fitAllCompareImages());
    }
  }

  function fitAllCompareImages() {
    document.querySelectorAll("[data-compare-img-stage]").forEach((stageEl) => {
      const imgUrl = stageEl.getAttribute("data-img-src");
      const imgEl = stageEl.querySelector("img");
      if (!imgUrl || !imgEl) return;

      const probe = new Image();
      probe.referrerPolicy = "no-referrer";
      probe.crossOrigin = "anonymous";
      probe.onload = function () {
        if (!document.body.contains(stageEl) || stageEl.getAttribute("data-img-src") !== imgUrl) return;
        const natW = probe.naturalWidth;
        const natH = probe.naturalHeight;
        if (!natW || !natH) return;

        try {
          const maxDim = 160;
          const scale = Math.min(1, maxDim / Math.max(natW, natH));
          const cw = Math.max(1, Math.round(natW * scale));
          const ch = Math.max(1, Math.round(natH * scale));
          const canvas = document.createElement("canvas");
          canvas.width = cw;
          canvas.height = ch;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          ctx.drawImage(probe, 0, 0, cw, ch);

          const data = ctx.getImageData(0, 0, cw, ch).data;
          const px = (x, y) => {
            const i = (y * cw + x) * 4;
            return [data[i], data[i + 1], data[i + 2], data[i + 3]];
          };

          const corners = [px(0, 0), px(cw - 1, 0), px(0, ch - 1), px(cw - 1, ch - 1)];
          const nearWhiteCorners = corners.filter(([r, g, b, a]) => a < 20 || (r >= 238 && g >= 238 && b >= 238));
          if (nearWhiteCorners.length < 3) {
            imgEl.style.transform = "scale(1.05)";
            return;
          }

          const bgR = nearWhiteCorners.reduce((s, c) => s + c[0], 0) / nearWhiteCorners.length;
          const bgG = nearWhiteCorners.reduce((s, c) => s + c[1], 0) / nearWhiteCorners.length;
          const bgB = nearWhiteCorners.reduce((s, c) => s + c[2], 0) / nearWhiteCorners.length;

          let minX = cw, minY = ch, maxX = -1, maxY = -1;
          for (let y = 0; y < ch; y++) {
            for (let x = 0; x < cw; x++) {
              const i = (y * cw + x) * 4;
              if (data[i + 3] < 25) continue;
              const diff = Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB);
              if (diff > 28) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }

          if (maxX <= minX || maxY <= minY) return;

          const rawWFrac = (maxX - minX + 1) / cw;
          const rawHFrac = (maxY - minY + 1) / ch;

          if (rawWFrac >= 0.84 && rawHFrac >= 0.84) {
            imgEl.style.transform = "scale(1)";
            return;
          }
          if (rawWFrac < 0.08 || rawHFrac < 0.08) return;

          const padX = rawWFrac * 0.06;
          const padY = rawHFrac * 0.06;
          const x0 = Math.max(0, minX / cw - padX);
          const x1 = Math.min(1, (maxX + 1) / cw + padX);
          const y0 = Math.max(0, minY / ch - padY);
          const y1 = Math.min(1, (maxY + 1) / ch + padY);

          const wFrac = x1 - x0;
          const hFrac = y1 - y0;
          const cropAspect = (wFrac * natW) / (hFrac * natH);

          const availW = stageEl.clientWidth || 220;
          const availH = stageEl.clientHeight || 136;
          const targetW = Math.max(availW - 10, 160);
          const targetH = Math.max(availH - 10, 110);

          let dispW = targetW;
          let dispH = dispW / cropAspect;
          if (dispH > targetH) {
            dispH = targetH;
            dispW = dispH * cropAspect;
          }

          const fullW = dispW / wFrac;
          const fullH = dispH / hFrac;
          const offsetX = (availW - dispW) / 2 - x0 * fullW;
          const offsetY = (availH - dispH) / 2 - y0 * fullH;

          imgEl.style.position = "absolute";
          imgEl.style.maxWidth = "none";
          imgEl.style.maxHeight = "none";
          imgEl.style.width = `${Math.round(fullW)}px`;
          imgEl.style.height = `${Math.round(fullH)}px`;
          imgEl.style.left = `${Math.round(offsetX)}px`;
          imgEl.style.top = `${Math.round(offsetY)}px`;
          imgEl.style.transform = "none";
        } catch (_err) {}
      };
      probe.src = imgUrl;
    });
  }

  function openShopsModal() {
    const listEl = document.getElementById("shops-modal-list");
    if (!listEl) return;
    const activeShops = getCatalogShopNames();
    const shopsToShow = activeShops.size > 0
      ? ConfigStore.FRENCH_SHOPS.filter((s) => activeShops.has(s.name))
      : ConfigStore.FRENCH_SHOPS;
    refreshShopCountLabels();
    listEl.innerHTML = shopsToShow.map((s) => `
      <div class="py-3 flex items-center justify-between gap-4">
        <div>
          <div class="font-semibold text-sm">${escapeHtml(s.name)}</div>
          <div class="text-xs ed-dim">${escapeHtml(s.specialty)}</div>
          <div class="text-xs ed-dim">${escapeHtml(s.origin)}</div>
        </div>
        <a
          href="${escapeHtml(buildOutboundLink({ shop: s.name, url: s.url }, { modelId: null, category: null, price: null, source: "boutiques" }))}"
          target="_blank"
          rel="nofollow noopener noreferrer"
          data-outbound-link="true"
          data-outbound-shop="${escapeHtml(s.name)}"
          data-outbound-model-id=""
          data-outbound-category=""
          data-outbound-price=""
          data-outbound-source="boutiques"
          class="ed-btn-offer w-auto px-4 text-sm shrink-0"
        >
          <span>Visiter</span>
          <span class="shrink-0" aria-hidden="true">↗</span>
        </a>
      </div>
    `).join("");
    showModalDialog("shops-modal", "button");
  }

  function openInfoModal(type) {
    const titleEl = document.getElementById("info-modal-title");
    const bodyEl = document.getElementById("info-modal-body");
    if (!titleEl || !bodyEl) return;

    const activeTab = ["about", "privacy", "transparency"].includes(type) ? type : "mentions";

    document.querySelectorAll("[data-info-tab]").forEach((btn) => {
      const isCurrent = btn.getAttribute("data-info-tab") === activeTab;
      btn.classList.toggle("ed-btn-active", isCurrent);
      btn.setAttribute("aria-selected", String(isCurrent));
    });

    if (activeTab === "about") {
      titleEl.textContent = "À propos de RC Radar";
      bodyEl.innerHTML = `
        <section class="space-y-1">
          <p>RC Radar compare les prix des véhicules radiocommandés vendus par des boutiques en France et en Europe : voitures, motos, camions, engins de chantier, avions, hélicoptères, drones et bateaux. Une <a href="${BASE_HREF}pieces-rc.html" class="text-[#1D4ED8] underline underline-offset-2">page à part</a> compare aussi les pièces et accessoires : batteries, chargeurs, moteurs, pneus, carburant, huiles, radios et carrosseries.</p>
        </section>

        <section class="space-y-1">
          <p>L'idée est simple : trouver le bon modèle, voir qui le vend et à quel prix, puis partir chez le marchand.</p>
        </section>

        <section class="space-y-1">
          <p>Le site est gratuit et tenu par un particulier. Il ne rapporte pas d'argent : pas de publicité, pas de lien affilié, pas de partenariat. Aucune boutique ne paie pour apparaître ou pour être mieux placée.</p>
        </section>

        <section class="space-y-1">
          <p>Une erreur de prix, une fiche mal classée, une boutique à suggérer ? Écrivez à <a href="mailto:rcradar.pro@gmail.com" class="text-[#1D4ED8] underline underline-offset-2">rcradar.pro@gmail.com</a>.</p>
        </section>
      `;
    } else if (activeTab === "mentions") {
      titleEl.textContent = "Mentions légales";
      bodyEl.innerHTML = `
        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Éditeur du site</h3>
          <p>RC Radar est édité à titre non professionnel par un particulier, qui a choisi de ne pas rendre publique son identité.</p>
          <p>Contact : <a href="mailto:rcradar.pro@gmail.com" class="text-[#1D4ED8] underline underline-offset-2">rcradar.pro@gmail.com</a></p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Hébergement</h3>
          <p>GitHub, Inc. (<a href="https://pages.github.com" target="_blank" rel="noopener noreferrer" class="text-[#1D4ED8] underline underline-offset-2">GitHub Pages</a>), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>
          <p>Le catalogue est fourni par Google Apps Script, service de Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlande.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Nature du service</h3>
          <p>RC Radar est un comparateur gratuit. Il ne vend rien et n'intervient pas dans les commandes. La vente, le paiement, la livraison, les garanties et le service après-vente relèvent de la boutique choisie.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Prix et informations</h3>
          <p>Les prix, stocks et caractéristiques sont relevés automatiquement et peuvent contenir des erreurs ou avoir changé. Seules les informations affichées par la boutique au moment de la commande font foi.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Images et marques</h3>
          <p>Les photos de la page d'accueil ont été créées par l'éditeur ou proviennent du domaine public. Les visuels des tuiles de catégories sont des photos de produits détourées, utilisées avec l'accord des boutiques. Dans les fiches, les photos appartiennent aux boutiques ou aux fabricants et sont chargées depuis les serveurs des boutiques ou de leur prestataire.</p>
          <p>Les marques citées appartiennent à leurs propriétaires et servent uniquement à identifier les produits.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Signaler un contenu ou exercer un droit de réponse</h3>
          <p>Pour une correction ou le retrait d'une image, écrivez à <a href="mailto:rcradar.pro@gmail.com" class="text-[#1D4ED8] underline underline-offset-2">rcradar.pro@gmail.com</a>. L'éditeur étant anonyme, une demande de droit de réponse peut être adressée à l'hébergeur, qui la transmet.</p>
        </section>
      `;
    } else if (activeTab === "privacy") {
      titleEl.textContent = "Politique de confidentialité";
      bodyEl.innerHTML = `
        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">En bref</h3>
          <p>Pas de compte, pas de publicité, pas de mesure d'audience. RC Radar ne dépose aucun cookie. Le seul formulaire sert à donner un avis, si vous le souhaitez.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Responsable</h3>
          <p>L'éditeur du site, joignable à <a href="mailto:rcradar.pro@gmail.com" class="text-[#1D4ED8] underline underline-offset-2">rcradar.pro@gmail.com</a>.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Ce qui reste sur votre appareil</h3>
          <p>Vos favoris, votre liste de comparaison et une copie du catalogue sont enregistrés dans votre navigateur (<code>localStorage</code>, <code>IndexedDB</code>). Ils servent au fonctionnement du site et ne nous sont pas envoyés. Vous pouvez les effacer en supprimant les données du site dans votre navigateur.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Services contactés par votre navigateur</h3>
          <ul class="list-disc pl-5 space-y-1"><li>GitHub Pages : hébergement. GitHub enregistre l'adresse IP des visiteurs pour des raisons de sécurité.</li><li>Google Fonts : polices.</li><li>Tailwind CSS (cdn.tailwindcss.com) : mise en forme.</li><li>Google Apps Script : catalogue et envoi des avis.</li><li>Les boutiques et Shopify : photos des produits.</li><li>placehold.co : image de remplacement, si une photo ne se charge pas.</li></ul>
          <p>Ces services reçoivent votre adresse IP et des informations techniques sur votre navigateur. Certains sont situés hors de l'Union européenne, notamment aux États-Unis. RC Radar n'a pas accès à leurs journaux.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Si le catalogue ne se charge pas</h3>
          <p>Le site envoie un signalement technique : type de panne, nombre d'essais et adresse de la page. Il ne contient ni nom ni e-mail. Il est conservé 90 jours au plus.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Si vous donnez un avis</h3>
          <p>La note, le texte, le pseudo, l'année d'achat et la date d'envoi sont enregistrés dans un tableur Google, avec votre accord, pour relire puis publier l'avis. Aucun e-mail n'est demandé, et un pseudo suffit. Un avis non publié est effacé après 60 jours environ, un avis publié après 5 ans au plus. Pour le faire retirer avant, écrivez-nous en indiquant le modèle et le pseudo.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Si vous nous écrivez</h3>
          <p>Votre adresse et votre message, reçus sur Gmail, servent uniquement à vous répondre, sur la base de l'intérêt légitime. Ils sont supprimés 12 mois après le dernier échange.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Quand vous cliquez vers une boutique</h3>
          <p>Vous quittez RC Radar. La politique de confidentialité et les cookies de la boutique s'appliquent.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Vos droits</h3>
          <p>Vous pouvez demander l'accès à vos données, leur rectification, leur effacement ou la limitation de leur usage, et vous opposer à leur utilisation, en écrivant à <a href="mailto:rcradar.pro@gmail.com" class="text-[#1D4ED8] underline underline-offset-2">rcradar.pro@gmail.com</a>. Vous pouvez aussi adresser une réclamation à la <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" class="text-[#1D4ED8] underline underline-offset-2">CNIL</a>.</p>
        </section>

        <section class="space-y-1">
          <p>Dernière mise à jour : 27 décembre 2026.</p>
        </section>
      `;
    } else {
      titleEl.textContent = "Transparence et méthodologie";
      bodyEl.innerHTML = `
        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Notre indépendance</h3>
          <p>RC Radar ne touche aucune rémunération : ni commission, ni lien affilié, ni publicité, ni partenariat. Les boutiques ne paient pas pour être présentes et n'influencent pas le classement. Si cela changeait un jour, ce serait indiqué ici avant la mise en place.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Boutiques suivies</h3>
          <p>RC Radar suit <button type="button" id="info-shop-count" data-open-shops-from-info="true" class="font-semibold text-[#1D4ED8] underline underline-offset-2">${getCatalogShopNames().size > 0 ? shopCountPhrase() : "plusieurs boutiques"}</button>, qui ont toutes accepté de figurer sur le site. Il ne couvre pas tout le marché : une meilleure offre peut exister ailleurs.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Relevé des prix</h3>
          <p>Les offres sont relevées automatiquement une fois par nuit, vers 3 h pour les véhicules et 5 h pour les pièces. La date du dernier relevé figure en bas de page.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Classement des offres d'un modèle</h3>
          <p>D'abord les offres en stock, puis celles dont le stock est inconnu, enfin les ruptures. À stock égal, de la moins chère à la plus chère, frais de port compris quand ils sont connus. Sinon, ils sont notés « à vérifier » et ne sont pas comptés. « Meilleure offre » désigne la première de cette liste.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Ordre des modèles</h3>
          <p>Le tri « pertinence » place d'abord les véhicules prêts à l'emploi, puis tient compte du stock, du nombre de boutiques et du prix. Vous pouvez trier par prix ou par nombre de boutiques.</p>
          <p>Pour les pièces, le tri « pertinence » tient compte du stock, puis du nombre de boutiques et du prix. Les pièces propres à un seul modèle ne sont pas suivies.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Promotions</h3>
          <p>Le prix barré vient du site marchand : c'est celui que la boutique affiche elle-même, ou un prix plus élevé que RC Radar y avait relevé dans les semaines précédentes.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Avis des visiteurs</h3>
          <p>Chaque avis est relu avant publication, mais l'achat n'est pas vérifié. Les avis négatifs sont publiés comme les autres. Rien n'est offert en échange d'un avis. Ils sont classés du plus récent au plus ancien, et la note affichée est leur moyenne.</p>
          <p>Un avis accepté paraît sous 30 jours et reste en ligne 5 ans au plus. Il est refusé s'il est injurieux, illégal, publicitaire, hors sujet, manifestement faux, ou s'il contient des données personnelles.</p>
          <p>L'auteur ne peut pas modifier son avis en ligne, mais peut en demander le retrait ou la correction par e-mail. Il n'est pas possible de contacter l'auteur d'un avis. Une marque ou une boutique qui doute de l'authenticité d'un avis peut le signaler gratuitement, en expliquant pourquoi, à <a href="mailto:rcradar.pro@gmail.com" class="text-[#1D4ED8] underline underline-offset-2">rcradar.pro@gmail.com</a>.</p>
        </section>

        <section class="space-y-1">
          <h3 class="font-semibold text-[var(--text-primary)]">Limites</h3>
          <p>Le regroupement et le classement des produits sont automatiques. Quand le contenu n'est pas certain, la fiche indique « Contenu à vérifier ». Signalez une erreur à <a href="mailto:rcradar.pro@gmail.com" class="text-[#1D4ED8] underline underline-offset-2">rcradar.pro@gmail.com</a>.</p>
        </section>
      `;
    }
    showModalDialog("info-modal", "button");
  }

  // Liens « À propos » et mentions du guide : ils ouvrent la bonne fenêtre sur l'accueil
  function openInfoFromHash() {
    const tab = { "#a-propos": "about", "#mentions": "mentions", "#confidentialite": "privacy", "#transparence": "transparency" }[window.location.hash];
    if (tab) openInfoModal(tab);
  }

  function getActiveFilterChips() {
    const chips = [];
    if (state.favoritesOnly) chips.push({ key: "favoritesOnly", label: "Mes favoris, toutes catégories" });
    if (state.search.trim()) chips.push({ key: "search", label: `Recherche : "${state.search.trim()}"` });
    ["style", "brand", "budget", "scale", "shop", "motor"].forEach((key) => choicesOf(key).forEach((value) => {
      const label = choiceLabel(key, value);
      chips.push({ key, value, label: `${MULTI_FILTERS[key].chip} : ${value === NO_VALUE ? label.toLowerCase() : label}` });
    }));
    if (state.inStockOnly) chips.push({ key: "inStockOnly", label: "En stock uniquement" });
    if (state.batteryIncluded) chips.push({ key: "batteryIncluded", label: "Batterie incluse" });
    if (state.chargerIncluded) chips.push({ key: "chargerIncluded", label: "Chargeur inclus" });
    if (state.readyOnly) chips.push({ key: "readyOnly", label: readyLabel() });
    if (state.kitOnly) chips.push({ key: "kitOnly", label: "À monter (kit)" });
    if (state.speedMin > 0) chips.push({ key: "speedMin", label: `Vitesse ≥ ${state.speedMin} km/h` });
    if (state.fpv === "YES") chips.push({ key: "fpv", label: "FPV uniquement" });
    if (state.fpv === "NO") chips.push({ key: "fpv", label: "Sans FPV" });
    if (state.autonomyMin > 0) chips.push({ key: "autonomyMin", label: `Autonomie ≥ ${state.autonomyMin} min` });
    return chips;
  }

  function clearSingleFilter(key, value) {
    if (key === "favoritesOnly") {
      state.favoritesOnly = false;
      populateFilters();
    }
    else if (key === "search") state.search = "";
    else if (MULTI_FILTERS[key]) setChoices(key, choicesOf(key).filter((v) => v !== value));
    else if (key === "inStockOnly") state.inStockOnly = false;
    else if (key === "batteryIncluded") state.batteryIncluded = false;
    else if (key === "chargerIncluded") state.chargerIncluded = false;
    else if (key === "readyOnly") state.readyOnly = false;
    else if (key === "kitOnly") state.kitOnly = false;
    else if (key === "speedMin") state.speedMin = 0;
    else if (key === "fpv") state.fpv = "ALL";
    else if (key === "autonomyMin") state.autonomyMin = 0;

    syncFilterControlsFromState();
    state.currentPage = 1;
    renderAll();
  }

  function renderActiveFilterChips() {
    const bar = document.getElementById("active-filters-bar");
    const quickResetBtn = document.getElementById("quick-reset-btn");
    const mobileCountEl = document.getElementById("mobile-filters-count");
    const chips = getActiveFilterChips();

    if (quickResetBtn) quickResetBtn.classList.toggle("hidden", chips.length === 0);
    if (mobileCountEl) {
      mobileCountEl.textContent = String(chips.length);
      mobileCountEl.classList.toggle("hidden", chips.length === 0);
    }
    if (!bar) return;

    bar.innerHTML = chips.map((c) => `
      <button type="button" data-clear-filter="${escapeHtml(c.key)}" data-clear-value="${escapeHtml(c.value || "")}" class="ed-filter-chip">
        <span>${escapeHtml(c.label)}</span>
        <span aria-hidden="true" class="font-bold">✕</span>
      </button>
    `).join("");
  }

  function renderPagination(totalItems) {
    const wrap = document.getElementById("pagination-wrap");
    if (!wrap) return;
    const shown = Math.min(totalItems, state.currentPage * state.pageSize);
    const hasMore = shown < totalItems;
    wrap.classList.toggle("hidden", !hasMore);
    wrap.setAttribute("aria-label", "Suite des résultats");
    wrap.innerHTML = hasMore
      ? `<div class="ed-more"><p>${shown} modèles affichés sur ${formatCount(totalItems)}</p><button type="button" data-load-more class="ed-more-btn">Voir plus de modèles</button></div>`
      : "";
  }

  // Met à jour la grille sans redessiner les fiches inchangées (pas de clignotement des photos)
  function patchGrid(grid, items) {
    const active = document.activeElement;
    const focused = active && grid.contains(active) && active.getAttribute("data-action")
      ? { action: active.getAttribute("data-action"), id: active.getAttribute("data-id") }
      : null;
    const previous = grid._rcItems || [];
    const holder = document.createElement("template");
    items.forEach((html, i) => {
      const current = grid.children[i];
      if (current && previous[i] === html) return;
      holder.innerHTML = html.trim();
      const node = holder.content.firstElementChild;
      if (current) current.replaceWith(node);
      else grid.appendChild(node);
    });
    while (grid.children.length > items.length) grid.lastElementChild.remove();
    grid._rcItems = items;
    if (focused && !grid.contains(document.activeElement)) {
      const again = Array.from(grid.querySelectorAll(`[data-action="${focused.action}"]`)).find((b) => b.getAttribute("data-id") === focused.id);
      if (again) again.focus({ preventScroll: true });
    }
  }

  function syncFilterControlsFromState() {
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = String(val); };
    const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = Boolean(val); };

    setVal("search-input", state.search);
    const clearSearchBtn = document.getElementById("clear-search-btn");
    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle("hidden", !state.search.trim());
      clearSearchBtn.classList.toggle("flex", Boolean(state.search.trim()));
    }

    Object.keys(MULTI_FILTERS).forEach(syncMultiFilter);
    setVal("filter-speed", state.speedMin);
    setVal("filter-fpv", state.fpv);
    setVal("filter-autonomy", state.autonomyMin);
    setVal("sort-select", state.sort);

    setChk("filter-stock", state.inStockOnly);
    setChk("filter-battery", state.batteryIncluded);
    setChk("filter-charger", state.chargerIncluded);
    const kind = state.readyOnly ? "ready" : state.kitOnly ? "kit" : "all";
    document.querySelectorAll("[data-kind-choice]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-kind-choice") === kind)));
  }

  /* ---------- Accueil mobile : phrase « Je cherche… » ---------- */
  const PHRASE = { cat: "ALL", equip: "ALL", budget: "ALL" };
  const PHRASE_CATS = {
    ALL: { fem: false, verb: "" },
    voiture: { fem: true, verb: "rouler" },
    moto: { fem: true, verb: "rouler" },
    camion: { fem: false, verb: "rouler" },
    chantier: { fem: false, verb: "rouler" },
    bateau: { fem: false, verb: "naviguer" },
    avion: { fem: false, verb: "voler" },
    helicoptere: { fem: false, verb: "voler" },
    drone: { fem: false, verb: "voler" }
  };

  function phraseCriteria() {
    const meta = CATEGORY_META[PHRASE.cat === "ALL" ? "all" : PHRASE.cat] || CATEGORY_META.all;
    return Object.assign({}, state, {
      category: meta.category, terreSub: meta.terreSub, airSub: meta.airSub, dealsOnly: false,
      search: "", style: "ALL", brand: "ALL", budget: PHRASE.budget, shop: "ALL", motor: "ALL",
      speedMin: 0, drive: "ALL", scale: "ALL", fpv: "ALL", autonomyMin: 0,
      inStockOnly: false, batteryIncluded: false, chargerIncluded: false,
      readyOnly: PHRASE.equip === "READY", kitOnly: PHRASE.equip === "KIT", waterproofOnly: false, favoritesOnly: false, sort: "relevance"
    });
  }

  function updatePhraseCount() {
    const btn = document.getElementById("phrase-go-btn");
    if (!btn) return;
    if (state.isLoading || state.isUnavailable) {
      btn.textContent = "Chargement...";
      btn.disabled = true;
      return;
    }
    const n = SearchEngine.filterAndSort(state.models, phraseCriteria()).length;
    btn.disabled = n === 0;
    btn.textContent = n === 0 ? "Aucun modèle trouvé" : n === 1 ? "Voir le modèle →" : `Voir les ${formatCount(n)} modèles →`;
  }

  function syncPhraseUi() {
    const readySel = document.getElementById("phrase-ready");
    if (!readySel) return;
    const c = PHRASE_CATS[PHRASE.cat] || PHRASE_CATS.ALL;
    const readyLabel = c.verb ? `${c.fem ? "prête" : "prêt"} à ${c.verb}` : "prêt à l'emploi";
    readySel.innerHTML = `<option value="READY">${readyLabel}</option><option value="ALL">tous les modèles</option><option value="KIT">à monter (kit)</option>`;
    readySel.value = PHRASE.equip;
    ["phrase-cat", "phrase-ready", "phrase-budget"].forEach((id) => {
      const sel = document.getElementById(id);
      const label = document.getElementById(`${id}-label`);
      if (sel && label && sel.selectedOptions[0]) label.textContent = sel.selectedOptions[0].textContent;
    });
    updatePhraseCount();
  }

  /* ---------- Recherche : pièce ou véhicule ? ----------
     Un mot de pièce (« batterie ») désigne une famille, et parfois un type précis dans la famille.
     Le reste de la phrase (« traxxas 3s ») sert à filtrer dedans. */
  const TYRES = "Roues complètes (pneus + jantes)";
  const PART_WORDS = [
    // [mots, titre affiché, familles visées, mot souvent employé pour un véhicule]
    [["chauffe-bougie", "chauffe-bougies", "chauffe bougie", "chauffe bougies", "soquet"], "Chauffe-bougies", [["thermique", ["Chauffe-bougie"]]]],
    [["bougie", "bougies"], "Bougies", [["thermique", ["Bougie", "Chauffe-bougie"]]]],
    [["kit de demarrage", "banc de demarrage", "demarreur", "demarreurs", "lanceur", "tirette", "tirettes", "roto start", "rotostart"], "Démarrage", [["thermique", ["Kit de démarrage", "Banc de démarrage", "Tirette et démarreur", "Chauffe-bougie"]]]],
    [["moteur thermique", "moteurs thermiques", "moteur nitro", "moteur essence"], "Moteurs thermiques", [["thermique", ["Moteur"]]]],
    [["filtre a carburant", "filtres a carburant"], "Filtres à carburant", [["carburant", ["Filtre à carburant"]]]],
    [["bidon", "bidons", "pipette", "pipettes"], "Pipettes et bidons", [["carburant", ["Pipette et bidon"]]]],
    [["durite", "durites"], "Durites", [["carburant", ["Durite"]]]],
    [["carburant", "carburants", "nitromethane"], "Carburant", [["carburant", ["Carburant"]]]],
    [["alimentation", "alimentations"], "Alimentations", [["batteries", ["Alimentation"]]]],
    [["cable de charge", "cordon de charge", "cordons de charge"], "Câbles de charge", [["batteries", ["Câble et accessoire"]]]],
    [["chargeur", "chargeurs"], "Chargeurs", [["batteries", ["Chargeur"]]], true],
    [["batterie", "batteries", "accu", "accus", "pile", "piles"], "Batteries", [["batteries", ["Batterie"]]], true],
    [["huile", "huiles"], "Huiles", [["huiles", ["Huile d'amortisseur", "Huile de différentiel", "Entretien"]]]],
    [["graisse", "graisses"], "Graisses", [["huiles", ["Graisse"]]]],
    [["frein filet", "frein-filet", "colle", "colles", "cyano"], "Colles et frein-filet", [["huiles", ["Colle et frein-filet"]]]],
    [["variateur", "variateurs", "esc"], "Variateurs", [["electrique", ["Variateur", "Ensemble moteur + variateur"]]]],
    [["moteur electrique", "moteurs electriques"], "Moteurs électriques", [["electrique", ["Moteur", "Ensemble moteur + variateur"]]]],
    [["moteur", "moteurs"], "Moteurs", [["electrique", ["Moteur", "Ensemble moteur + variateur"]], ["thermique", ["Moteur"]]], true],
    [["palonnier", "palonniers"], "Palonniers de servo", [["radio", ["Palonnier de servo"]]]],
    [["servo", "servos", "servomoteur", "servomoteurs"], "Servos", [["radio", ["Servo"]]]],
    [["recepteur", "recepteurs"], "Récepteurs", [["radio", ["Récepteur"]]]],
    [["gyro", "gyros", "gyroscope", "gyroscopes"], "Gyroscopes", [["radio", ["Gyroscope"]]]],
    [["radiocommande", "radiocommandes", "telecommande", "telecommandes", "emetteur", "emetteurs", "radio", "radios"], "Radios", [["radio", ["Radio"]]], true],
    [["pneu", "pneus"], "Pneus", [["pneus", ["Pneus", TYRES]]]],
    [["jante", "jantes"], "Jantes", [["pneus", ["Jantes", TYRES]]]],
    [["roue", "roues"], "Roues", [["pneus", [TYRES]]]],
    [["insert", "inserts"], "Inserts de pneus", [["pneus", ["Mousses et inserts"]]]],
    [["carrosserie", "carrosseries", "autoscale"], "Carrosseries", [["carrosseries", null]]],
    [["piece", "pieces", "piece detachee", "pieces detachees", "accessoire", "accessoires"], "Pièces et accessoires",
      ["batteries", "carburant", "thermique", "huiles", "electrique", "radio", "pneus", "carrosseries"].map((f) => [f, null])],
    // Mots gardés pour le filtre du texte : « lipo 3s » cherche bien « lipo »
    [["lipo", "nimh", "ni-mh", "li-ion"], "Batteries", [["batteries", ["Batterie"]]], true, true]
  ];
  const VEHICLE_WORD = /\b(voitures?|buggys?|buggies|truggys?|monster|crawlers?|camions?|motos?|avions?|planeurs?|helicopteres?|helicos?|drones?|bateaux?|voiliers?|tracteurs?|pelleteuses?|engins?|rtr|rtf|kits?)\b/;

  function partIntent(query) {
    const text = ` ${CatalogService.normalizeText(query).replace(/[\u2019`]/g, "'")} `;
    if (text.trim().length < 3) return null;
    const build = (row, word) => ({
      label: row[1],
      targets: row[2].map(([family, subs]) => ({ family, subs })),
      rest: row[4] ? text.trim() : text.replace(` ${word} `, " ").trim()
    });
    for (const row of PART_WORDS) {
      const word = row[0].find((w) => text.includes(` ${w} `));
      if (!word) continue;
      const before = text.slice(0, text.indexOf(` ${word} `) + 1);
      if (/^roues?$/.test(word) && /roues? (motrices|directrices)/.test(text)) return null;
      // « voiture avec batterie », « camion télécommande » : c'est le véhicule qu'on cherche
      if (VEHICLE_WORD.test(before) && (row[3] || /\b(avec|sans|et)\b/.test(before))) return null;
      // « moteur brushless 1/10 » : « brushless » reste dans la recherche et écarte les moteurs thermiques
      if (/^moteurs?$/.test(word) && /\b(brushless|brushed|charbons?|\d+ ?kv|540|550)\b/.test(text)) {
        return { label: "Moteurs électriques", targets: [{ family: "electrique", subs: ["Moteur", "Ensemble moteur + variateur"] }], rest: text.replace(` ${word} `, " ").trim() };
      }
      return build(row, word);
    }
    // Mot encore en cours de frappe : « batt », « carros »
    const typed = text.trim();
    if (typed.length >= 4 && !typed.includes(" ")) {
      for (const row of PART_WORDS) {
        const word = row[0].find((w) => w.length > typed.length && w.startsWith(typed) && !w.includes(" "));
        if (word) return Object.assign(build(row, typed), { partial: true });
      }
    }
    return null;
  }

  // Le code des pièces n'est chargé que lorsqu'on en cherche une
  let piecesScript = null;
  function loadPiecesScript() {
    if (piecesScript) return piecesScript;
    piecesScript = new Promise((resolve, reject) => {
      if (window.RcPieces) { resolve(); return; }
      const s = document.createElement("script");
      s.src = `${BASE_HREF}rc-pieces.js?v=1`;
      s.onload = () => { if (window.RcPieces) window.RcPieces.onChange(renderAll); resolve(); };
      s.onerror = () => { piecesScript = null; s.remove(); reject(new Error("rc-pieces.js")); };
      document.head.appendChild(s);
    });
    return piecesScript;
  }

  // Pièces montrées à la place des véhicules ? Le lien au-dessus des résultats inverse le choix.
  function homeWantsParts() {
    if (state.homeMode !== "auto") return state.homeMode === "parts";
    const intent = partIntent(state.homeSearch);
    return Boolean(intent) && !(intent.partial && state.homeSearch.trim().length < 5 && countVehicles(state.homeSearch) > 0);
  }

  function homeCriteria(search) {
    return {
      category: "ALL", terreSub: "ALL", airSub: "ALL", dealsOnly: false, favoritesOnly: false, favorites: [], search,
      style: "ALL", brand: "ALL", budget: "ALL", shop: "ALL", motor: "ALL", speedMin: 0, drive: "ALL", scale: "ALL", fpv: "ALL", autonomyMin: 0,
      inStockOnly: false, batteryIncluded: false, chargerIncluded: false, waterproofOnly: false, sort: "relevance"
    };
  }
  function countVehicles(search) {
    return SearchEngine.filterAndSort(state.models, homeCriteria(search)).length;
  }

  // Remplit la zone de résultats de l'accueil, pièces ou véhicules
  function paintHomeResults({ title, count, items, total, unit, empty, switchHtml, dateText }) {
    const set = (id, txt) => { const el = document.getElementById(id); if (el && el.textContent !== txt) el.textContent = txt; };
    set("home-search-results-title", title);
    set("home-search-results-count", count);
    const line = document.getElementById("home-search-switch");
    if (line && line._rcHtml !== switchHtml) { line.innerHTML = switchHtml; line._rcHtml = switchHtml; }
    const grid = document.getElementById("home-search-results-grid");
    if (grid) grid.innerHTML = items;
    const more = document.getElementById("home-search-more");
    const shown = Math.min(total, state.homeShown);
    if (more) {
      more.innerHTML = shown < total
        ? `<div class="ed-more"><p>${shown} ${unit}s affiché${unit === "pièce" ? "e" : ""}s sur ${formatCount(total)}</p><button type="button" data-home-more class="ed-more-btn">Voir plus de ${unit}s</button></div>`
        : "";
    }
    const emptyEl = document.getElementById("home-search-empty");
    if (emptyEl) {
      emptyEl.classList.toggle("hidden", !empty);
      if (empty) emptyEl.querySelectorAll("p").forEach((p, i) => { p.textContent = empty[i]; });
    }
    if (dateText) {
      const pill = document.querySelector("#home-catalog-date .ed-price-freshness-text");
      if (pill) pill.textContent = dateText;
    }
  }

  function renderHomeResults() {
    const query = state.homeSearch.trim();
    const asked = `« ${escapeHtml(query)} »`;
    const partsUrl = `${BASE_HREF}pieces-rc.html?q=${encodeURIComponent(query)}`;
    if (homeWantsParts()) {
      if (!window.RcPieces) {
        loadPiecesScript().then(renderAll, () => { state.homeMode = "vehicles"; renderAll(); });
        paintHomeResults({ title: "Pièces et accessoires", count: "Chargement...", items: "", total: 0, unit: "pièce", switchHtml: "" });
        return;
      }
      const found = window.RcPieces.search(query);
      const waiting = found.loading && found.items.length === 0;
      paintHomeResults({
        title: found.label,
        count: waiting ? "Chargement..." : `${formatCount(found.items.length)} pièce${found.items.length > 1 ? "s" : ""}${found.loading ? "…" : ""}`,
        items: waiting ? window.RcPieces.skeleton(4) : found.items.slice(0, state.homeShown).map(window.RcPieces.card).join(""),
        total: found.items.length,
        unit: "pièce",
        empty: waiting || found.loading || found.items.length ? null
          : found.failed ? ["Les pièces sont momentanément indisponibles", "Connexion au serveur impossible pour le moment. Réessayez dans quelques instants."]
            : ["Aucune pièce trouvée pour cette recherche", "Essayez avec un mot plus court, une marque ou une référence."],
        switchHtml: `<a href="${escapeHtml(partsUrl)}">Ouvrir dans la page Pièces et accessoires</a><span aria-hidden="true"> · </span><button type="button" data-home-mode="vehicles">Voir plutôt les véhicules pour ${asked}</button>`,
        dateText: found.updatedAt ? `Dernière mise à jour des prix : ${formatDateTimeFr(found.updatedAt)}` : null
      });
      return;
    }
    const matches = SearchEngine.filterAndSort(state.models, homeCriteria(query));
    paintHomeResults({
      title: "Résultats de recherche",
      count: state.isLoading ? "Chargement..." : `${formatCount(matches.length)} modèle${matches.length > 1 ? "s" : ""}`,
      items: matches.slice(0, state.homeShown).map(renderModelCard).join(""),
      total: matches.length,
      unit: "modèle",
      empty: matches.length || state.isLoading ? null : ["Aucun modèle trouvé pour cette recherche", "Essayez avec un autre nom de marque, une référence ou un mot-clé plus court."],
      switchHtml: `Vous cherchez une pièce ? <button type="button" data-home-mode="parts">Chercher ${asked} dans les pièces</button>`
    });
  }

  function renderHome() {
    updatePhraseCount();
    const catSlugs = ["voiture", "moto", "camion", "avion", "bateau", "drone", "helicoptere", "chantier"];
    for (const slug of catSlugs) {
      const el = document.getElementById(`home-count-${slug}`);
      if (!el) continue;
      if (state.isLoading) {
        el.textContent = state.loadingStatusText || "Chargement...";
        continue;
      }
      const meta = CATEGORY_META[slug];
      const count = state.models.filter((m) => {
        return !SearchEngine.isPartOrAccessory(m) && SearchEngine.inCategory(m, meta);
      }).length;
      el.textContent = `${formatCount(count)} modèle${count > 1 ? "s" : ""}`;
    }

    const hasHomeQuery = Boolean(state.homeSearch.trim());
    document.querySelectorAll("[data-home-search-clear]").forEach((btn) => {
      btn.classList.toggle("hidden", !hasHomeQuery);
      btn.classList.toggle("flex", hasHomeQuery);
    });
    document.querySelectorAll("[data-home-search-input]").forEach((inp) => {
      if (inp.value !== state.homeSearch) inp.value = state.homeSearch;
    });
    document.body.classList.toggle("is-searching", hasHomeQuery);
    const universHead = document.getElementById("home-univers-head");
    if (universHead) universHead.classList.toggle("hidden", hasHomeQuery);

    const resultsSection = document.getElementById("home-search-results-section");
    const categoriesGrid = document.getElementById("home-categories-grid");
    const dealsSection = document.getElementById("home-daily-deals-section");

    if (state.homeSearch.trim()) {
      if (resultsSection) resultsSection.classList.remove("hidden");
      if (categoriesGrid) categoriesGrid.classList.add("hidden");
      if (dealsSection) dealsSection.classList.add("hidden");

      renderHomeResults();
    } else {
      if (resultsSection) resultsSection.classList.add("hidden");
      if (categoriesGrid) categoriesGrid.classList.remove("hidden");
      if (dealsSection) dealsSection.classList.remove("hidden");
    }

    const dealsGrid = document.getElementById("home-daily-deals-grid");
    const dealsEmpty = document.getElementById("home-daily-deals-empty");
    if (dealsGrid && dealsEmpty) {
      if (state.isLoading) {
        dealsGrid.innerHTML = Array.from({ length: 4 }).map(() => `
          <div class="ed-surface h-80 p-4 animate-pulse space-y-3">
            <div class="w-full h-40 bg-[var(--bg-subtle)] rounded-[5px]"></div>
            <div class="h-5 bg-[var(--bg-subtle)] rounded-[5px] w-3/4"></div>
            <div class="h-6 bg-[var(--bg-subtle)] rounded-[5px] w-1/3"></div>
          </div>
        `).join("");
        dealsEmpty.classList.add("hidden");
      } else {
        const topDeals = SearchEngine.getTopDailyDeals(state.models, 8);
        if (topDeals.length === 0) {
          dealsGrid.innerHTML = "";
          dealsEmpty.classList.remove("hidden");
        } else {
          dealsEmpty.classList.add("hidden");
          dealsGrid.innerHTML = topDeals.map(renderDealCard).join("");
        }
      }
    }
  }

  function renderUniverse() {
    const loadingEl = document.getElementById("loading-state");
    const gridEl = document.getElementById("models-grid");
    const emptyEl = document.getElementById("empty-state");
    const countEl = document.getElementById("results-count");

    if (state.isLoading) {
      if (countEl) countEl.textContent = state.loadingStatusText || "Chargement...";
      if (loadingEl) {
        loadingEl.classList.remove("hidden");
        loadingEl.innerHTML = Array.from({ length: 6 }).map(() => `
          <div class="ed-surface h-80 p-4 animate-pulse space-y-3">
            <div class="w-full h-40 bg-[var(--bg-subtle)] rounded-[5px]"></div>
            <div class="h-5 bg-[var(--bg-subtle)] rounded-[5px] w-3/4"></div>
            <div class="h-6 bg-[var(--bg-subtle)] rounded-[5px] w-1/3"></div>
          </div>
        `).join("");
      }
      if (gridEl) patchGrid(gridEl, []);
      if (emptyEl) emptyEl.classList.add("hidden");
      renderPagination(0);
      return;
    }

    if (loadingEl) {
      loadingEl.classList.add("hidden");
      loadingEl.innerHTML = "";
    }

    const entries = SearchEngine.filterAndSort(state.models, state);
    const countText = `${formatCount(entries.length)} modèle${entries.length > 1 ? "s" : ""}`;
    if (countEl) countEl.textContent = countText;
    const applyBtn = document.getElementById("filters-apply-btn");
    if (applyBtn) applyBtn.textContent = entries.length ? `Voir ${countText}` : "Aucun modèle";

    updateFacetOptions();
    renderCategoryTiles();
    renderActiveFilterChips();

    if (entries.length === 0) {
      if (gridEl) patchGrid(gridEl, []);
      if (emptyEl) {
        const noFavorites = state.favoritesOnly && getActiveFilterChips().length === 1;
        const texts = emptyEl.querySelectorAll("p");
        if (texts.length > 1) {
          texts[0].textContent = noFavorites ? "Vous n'avez pas encore de favoris" : "Aucun modèle ne correspond à ces critères";
          texts[1].textContent = noFavorites
            ? "Touchez le cœur d'une fiche pour la retrouver ici, quelle que soit sa catégorie."
            : "Essayez d'élargir le budget, de changer de marque ou de réinitialiser vos filtres.";
        }
        const emptyBtn = document.getElementById("empty-reset-btn");
        if (emptyBtn) emptyBtn.textContent = noFavorites ? "Revenir aux modèles" : "Réinitialiser les filtres";
        emptyEl.classList.remove("hidden");
      }
      renderPagination(0);
      return;
    }

    if (emptyEl) emptyEl.classList.add("hidden");
    if (gridEl) patchGrid(gridEl, entries.slice(0, state.currentPage * state.pageSize).map(renderModelCard));
    renderPagination(entries.length);
  }

  function renderAll() {
    const demoFixedBanner = document.getElementById("demo-fixed-banner");
    const showDemoBanner = state.isPreviewDemo && !state.isLoading;
    if (demoFixedBanner) {
      demoFixedBanner.classList.toggle("hidden", !showDemoBanner);
      document.body.classList.toggle("ed-has-demo-banner", showDemoBanner);
      document.body.style.paddingTop = showDemoBanner ? `${demoFixedBanner.offsetHeight}px` : "";
    }

    const staleBanner = document.getElementById("stale-cache-banner");
    const staleText = document.getElementById("stale-cache-banner-text");
    const staleRetryBtn = document.getElementById("stale-cache-retry-btn");
    const showStaleBanner = !state.isPreviewDemo && state.isStaleCache && !state.isUnavailable && state.models.length > 0;
    if (staleBanner) {
      staleBanner.classList.toggle("hidden", !showStaleBanner);
      if (showStaleBanner && staleText) {
        const formattedDate = formatDateTimeFr(state.cacheDate || state.catalogUpdatedAt);
        staleText.textContent = `Données du ${formattedDate}. Connexion au serveur impossible, les prix ont peut-être changé.`;
      }
      if (staleRetryBtn) {
        staleRetryBtn.disabled = state.isRetrying;
        staleRetryBtn.textContent = state.isRetrying ? "Nouvelle tentative..." : "Réessayer";
      }
    }

    const unavailableScreen = document.getElementById("catalog-unavailable-screen");
    const unavailableRetryBtn = document.getElementById("unavailable-retry-btn");
    const showUnavailable = !state.isLoading && state.isUnavailable;
    if (unavailableScreen) {
      unavailableScreen.classList.toggle("hidden", !showUnavailable);
    }
    if (unavailableRetryBtn) {
      unavailableRetryBtn.disabled = state.isRetrying;
      unavailableRetryBtn.textContent = state.isRetrying ? "Nouvelle tentative..." : "Réessayer";
    }

    refreshShopCountLabels();
    const footerDateEl = document.getElementById("footer-catalog-date");
    if (footerDateEl) {
      const showFooterDate = Boolean(state.catalogUpdatedAt) && !showUnavailable && !state.isLoading;
      footerDateEl.classList.toggle("hidden", !showFooterDate);
      if (showFooterDate) {
        footerDateEl.textContent = `Dernière mise à jour des prix : ${formatDateTimeFr(state.catalogUpdatedAt)}`;
      }
      ["home-catalog-date"].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.toggle("hidden", !showFooterDate);
        const txt = el.querySelector(".ed-price-freshness-text");
        if (showFooterDate && txt) txt.textContent = `Dernière mise à jour des prix : ${formatDateTimeFr(state.catalogUpdatedAt)}`;
      });
    }

    const homeView = document.getElementById("view-home");
    const universeView = document.getElementById("view-universe");
    if (homeView) homeView.classList.toggle("hidden", showUnavailable || state.view !== "home");
    document.body.classList.toggle("is-home", Boolean(homeView) && !showUnavailable && state.view === "home");
    if (universeView) universeView.classList.toggle("hidden", showUnavailable || state.view !== "universe");

    if (showUnavailable) {
      const compareBar = document.getElementById("compare-floating-bar");
      if (compareBar) compareBar.classList.add("hidden");
      document.body.classList.remove("ed-has-bar");
      return;
    }

    if (state.view === "home") {
      renderHome();
    } else {
      renderUniverse();
    }

    renderCompareBar();
    syncUrl();
  }

  function resetFilters(silent = false) {
    state.search = "";
    state.style = "ALL";
    state.brand = "ALL";
    state.budget = "ALL";
    state.shop = "ALL";
    state.motor = "ALL";
    state.speedMin = 0;
    state.drive = "ALL";
    state.scale = "ALL";
    state.fpv = "ALL";
    state.autonomyMin = 0;
    state.inStockOnly = false;
    state.batteryIncluded = false;
    state.chargerIncluded = false;
    state.readyOnly = false;
    state.kitOnly = false;
    state.waterproofOnly = false;
    state.favoritesOnly = false;
    state.sort = "relevance";
    state.currentPage = 1;

    syncFilterControlsFromState();
    if (!silent) renderAll();
  }

  const CATEGORY_PAGES = {
    all: "catalogue-rc.html", deals: "promos-rc.html",
    voiture: "voitures-rc.html", moto: "motos-rc.html", camion: "camions-rc.html", avion: "avions-rc.html",
    drone: "drones-fpv.html", bateau: "bateaux-rc.html", helicoptere: "helicopteres-rc.html", chantier: "engins-rc.html"
  };

  // Filtres gardés dans l'adresse : la page se recharge, se partage et se retrouve avec « Retour »
  const URL_TEXT = { q: "search", type: "style", marque: "brand", budget: "budget", echelle: "scale", boutique: "shop", moteur: "motor", fpv: "fpv", tri: "sort" };
  const URL_NUMBER = { vitesse: "speedMin", autonomie: "autonomyMin", lot: "currentPage" };
  const URL_FLAG = { ready: "readyOnly", kit: "kitOnly", stock: "inStockOnly", batterie: "batteryIncluded", chargeur: "chargerIncluded", favoris: "favoritesOnly" };
  const URL_DEFAULTS = { search: "", sort: "relevance", speedMin: 0, autonomyMin: 0, currentPage: 1 };
  const URL_ALLOWED = {
    budget: () => BUDGET_LABELS.map((b) => b[0]),
    moteur: () => MOTOR_LABELS.map((b) => b[0]),
    fpv: () => ["YES", "NO"],
    tri: () => ["price_asc", "price_desc", "shops_desc"]
  };

  function readUrlState() {
    try {
      const qp = new URLSearchParams(window.location.search);
      if (!IS_CATEGORY_PAGE) {
        state.homeSearch = (qp.get("q") || "").slice(0, 100);
        return;
      }
      Object.keys(URL_TEXT).forEach((p) => {
        const v = (qp.get(p) || "").slice(0, MULTI_FILTERS[URL_TEXT[p]] ? 1000 : 100);
        if (!v) return;
        const parts = MULTI_FILTERS[URL_TEXT[p]] ? v.split("|").filter(Boolean) : [v];
        const valid = URL_ALLOWED[p] ? parts.filter((x) => URL_ALLOWED[p]().includes(x)) : parts;
        if (valid.length > 0) state[URL_TEXT[p]] = Array.from(new Set(valid)).join("|");
      });
      Object.keys(URL_NUMBER).forEach((p) => {
        const n = parseInt(qp.get(p), 10);
        if (n > 0) state[URL_NUMBER[p]] = Math.min(n, 100);
      });
      Object.keys(URL_FLAG).forEach((p) => { if (qp.get(p) === "1") state[URL_FLAG[p]] = true; });
      if (state.readyOnly) state.kitOnly = false;
    } catch (_e) { /* adresse illisible : page sans filtre */ }
  }

  function syncUrl() {
    if (state.isLoading) return;
    try {
      const qp = new URLSearchParams(window.location.search);
      const put = (p, value, neutral) => (value === neutral ? qp.delete(p) : qp.set(p, String(value)));
      if (IS_CATEGORY_PAGE) {
        [URL_TEXT, URL_NUMBER].forEach((map) => Object.keys(map).forEach((p) => {
          const key = map[p];
          put(p, key === "search" ? state.search.trim() : state[key], key in URL_DEFAULTS ? URL_DEFAULTS[key] : "ALL");
        }));
        Object.keys(URL_FLAG).forEach((p) => put(p, state[URL_FLAG[p]] ? "1" : "", ""));
      } else {
        put("q", state.homeSearch.trim(), "");
      }
      const qs = qp.toString();
      const next = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
      if (next !== window.location.pathname + window.location.search + window.location.hash) window.history.replaceState(null, "", next);
    } catch (_e) { /* navigateur qui limite les changements d'adresse */ }
  }

  // Favoris encore présents dans le catalogue du jour
  function countSavedFavorites() {
    if (state.models.length === 0) return state.favorites.length;
    return state.models.reduce((n, m) => n + (state.favorites.includes(m.id) ? 1 : 0), 0);
  }

  // Une fiche regroupée garde les favoris et comparaisons enregistrés sous ses anciens numéros
  function migrateSavedIds() {
    const alias = new Map();
    state.models.forEach((m) => (m._ids || []).forEach((id) => alias.set(id, m.id)));
    [["favorites", ConfigStore.KEYS.FAVORITES], ["compareIds", ConfigStore.KEYS.COMPARE]].forEach(([key, storageKey]) => {
      const next = Array.from(new Set(state[key].map((id) => alias.get(id) || id)));
      if (next.join("|") === state[key].join("|")) return;
      state[key] = next;
      ConfigStore.saveJson(storageKey, next);
    });
  }

  function toggleFavorite(modelId) {
    const idx = state.favorites.indexOf(modelId);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast("Retiré des favoris");
    } else {
      state.favorites.push(modelId);
      showToast("Ajouté aux favoris");
    }
    ConfigStore.saveJson(ConfigStore.KEYS.FAVORITES, state.favorites);
    renderAll();
  }

  function toggleCompare(modelId) {
    const idx = state.compareIds.indexOf(modelId);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        showToast("Maximum 3 modèles en comparaison");
        return;
      }
      state.compareIds.push(modelId);
    }
    ConfigStore.saveJson(ConfigStore.KEYS.COMPARE, state.compareIds);
    renderAll();
  }

  function loadLiveCatalog(options) {
    if (state.isRetrying) return;
    const background = Boolean(options && options.background);

    state.isRetrying = true;
    state.lastFetchError = null;
    if (!background) {
      state.isLoading = true;
      state.isUnavailable = false;
      state.loadingStatusText = "Chargement...";
    }
    renderAll();

    CatalogService.fetchLiveOrFallback(
      (res) => {
        state.isRetrying = false;
        state.isLoading = false;
        state.loadingStatusText = "Chargement...";

        if (!res.failed && Array.isArray(res.models) && res.models.length > 0) {
          state.models = res.models;
          migrateSavedIds();
          state.isPreviewDemo = false;
          state.isStaleCache = false;
          state.isUnavailable = false;
          state.hasCache = true;
          state.cacheDate = res.updatedAt || new Date().toISOString();
          state.catalogUpdatedAt = res.updatedAt || state.cacheDate;
          state.lastFetchError = null;
          populateFilters();
          renderAll();
          return;
        }

        if (res.isPreviewDemo && Array.isArray(res.models)) {
          state.models = res.models;
          state.isPreviewDemo = true;
          state.isStaleCache = false;
          state.isUnavailable = false;
          state.catalogUpdatedAt = res.updatedAt || new Date().toISOString();
          state.lastFetchError = res.errorReason || "Serveur injoignable";
          populateFilters();
          renderAll();
          return;
        }

        state.isPreviewDemo = false;
        state.lastFetchError = res.errorReason || "Serveur injoignable";
        if (state.hasCache && state.models.length > 0) {
          state.isStaleCache = true;
          state.isUnavailable = false;
        } else {
          state.models = [];
          state.isStaleCache = false;
          state.isUnavailable = true;
          state.catalogUpdatedAt = null;
        }
        renderAll();
      },
      (progress) => {
        if (!progress || background) return;
        if (progress.attempt > 1 || progress.phase === "retrying") {
          const nextAttempt = Math.min(progress.attempt + (progress.phase === "retrying" ? 1 : 0), progress.maxAttempts);
          state.loadingStatusText = `Tentative ${nextAttempt}/${progress.maxAttempts}...`;
          renderAll();
        }
      }
    );
  }

  function mountCategoryPageShell() {
    if (!IS_CATEGORY_PAGE) return;
    const mount = document.getElementById("rc-catalog-mount");
    if (!mount) return;

    // La recherche se place dans le bandeau (repli : au-dessus des résultats)
    const searchHtml = `
      <div class="ed-band-search">
        <div class="ed-band-field">
          <input id="search-input" type="search" autocomplete="off" placeholder="Rechercher un modèle…" aria-label="Rechercher un modèle RC" />
          <button id="clear-search-btn" type="button" class="hidden" aria-label="Effacer la recherche">✕</button>
        </div>
      </div>`;
    const band = document.getElementById("band-search");
    if (band) band.innerHTML = searchHtml;

    mount.innerHTML = `
      ${band ? "" : searchHtml}
      <div id="category-tiles" class="ed-tiles" role="group" aria-label="Choisir un type"></div>
      <div class="ed-cat-layout">
        <aside id="filters-sidebar" aria-label="Filtres de recherche"></aside>

        <div class="ed-cat-results">
          <h2 class="ed-vh">Offres comparées</h2>
          <div class="ed-cat-bar">
            <button id="mobile-filters-toggle-btn" type="button" aria-expanded="false" aria-controls="filters-sidebar" class="ed-cat-filters-btn">
              <span>Filtres</span>
              <span id="mobile-filters-count" class="hidden">0</span>
            </button>
            <strong id="results-count" aria-live="polite">Chargement...</strong>
            <select id="sort-select" class="ed-control ed-flt-select" aria-label="Trier par">
              <option value="relevance">Tri : pertinence</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
              <option value="shops_desc">Plus de boutiques</option>
            </select>
          </div>
          <div id="active-filters-bar" class="ed-cat-chips"></div>

          <div id="loading-state" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch" aria-hidden="true"></div>
          <div id="models-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"></div>

          <nav id="pagination-wrap" aria-label="Suite des résultats" class="hidden"></nav>

          <div id="empty-state" class="hidden ed-surface py-12 px-6 text-center">
            <p class="font-medium text-base mb-1.5">Aucun modèle ne correspond à ces critères</p>
            <p class="text-sm ed-muted max-w-md mx-auto mb-5">Essayez d'élargir le budget, de changer de marque ou de réinitialiser vos filtres.</p>
            <button id="empty-reset-btn" type="button" class="ed-btn px-4 py-2 text-sm font-medium">Réinitialiser les filtres</button>
          </div>
        </div>
      </div>
    `;
    renderCategoryTiles();
    mountOverlays();
  }

  // Fiche détail, comparaison, boutiques et informations : communes aux catégories et aux pièces
  function mountOverlays() {
    if (!document.getElementById("detail-drawer-modal")) {
      const overlays = document.createElement("div");
      overlays.innerHTML = `
        <aside id="compare-floating-bar" aria-label="Favoris et comparaison" class="hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[94vw]">
          <div class="ed-compare-bar px-5 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-6 min-w-[260px] sm:min-w-[460px]">
            <button id="favorites-toggle-btn" type="button" class="ed-bar-fav hidden" aria-pressed="false"><span class="ed-bar-heart" aria-hidden="true">♥</span><span id="favorites-label" class="ed-bar-fav-txt">Voir mes favoris</span><span id="favorites-count" class="ed-bar-fav-n">0</span></button>
            <div id="compare-bar-items" class="hidden sm:flex items-center gap-2.5 flex-1"></div>
            <div id="compare-bar-actions" class="flex items-center gap-3.5 shrink-0 ml-auto">
              <button id="compare-open-btn" type="button" class="ed-btn-cobalt px-6 py-2.5 text-sm sm:text-base font-semibold rounded-none inline-flex items-center gap-2.5 whitespace-nowrap shadow-sm">
                <span>Comparer</span>
                <span id="compare-count" class="hidden px-2 py-0.5 text-xs bg-white text-[#1D4ED8] rounded-[5px] font-bold leading-none">0</span>
              </button>
              <button id="compare-bar-clear-btn" type="button" class="hidden text-xs sm:text-sm ed-muted hover:text-[var(--text-primary)] underline underline-offset-4 whitespace-nowrap pr-1">Vider</button>
            </div>
          </div>
        </aside>
        <div id="detail-drawer-modal" class="fixed inset-0 z-50 hidden bg-black/40 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="detail-drawer-title" tabindex="-1">
          <div id="detail-drawer-panel" class="ed-drawer-panel w-full max-w-2xl h-full flex flex-col">
            <div class="px-5 py-3.5 border-b border-[var(--border)] flex items-start justify-between gap-3 shrink-0 bg-[var(--bg-surface)]">
              <div class="min-w-0">
                <h2 id="detail-drawer-title" class="font-display text-2xl font-bold leading-snug"></h2>
                <p id="detail-drawer-subtitle" class="text-xs ed-dim mt-0.5"></p>
              </div>
              <button id="detail-drawer-close-btn" type="button" class="ed-btn px-3.5 py-1.5 text-[13.25px] shrink-0" aria-label="Fermer la fiche">Fermer ✕</button>
            </div>
            <div id="detail-drawer-body" class="p-4 overflow-y-auto flex-1 space-y-2.5 bg-[var(--bg-page)]"></div>
          </div>
        </div>

        <div id="compare-modal" class="hidden fixed inset-0 z-50 bg-black/50 p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="compare-modal-title" tabindex="-1">
          <div class="ed-surface max-w-4xl mx-auto my-8 p-5 sm:p-6">
            <div class="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
              <h2 id="compare-modal-title" class="font-display text-2xl font-bold">Comparaison côte à côte</h2>
              <div class="flex items-center gap-3">
                <button id="compare-clear-btn" type="button" class="text-xs ed-muted underline">Vider la sélection</button>
                <button id="compare-close-btn" type="button" class="ed-btn w-8 h-8 inline-flex items-center justify-center text-sm" aria-label="Fermer">✕</button>
              </div>
            </div>
            <div id="compare-modal-body" class="mt-4 overflow-x-auto"></div>
          </div>
        </div>

        <div id="shops-modal" class="hidden fixed inset-0 z-50 bg-black/50 p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="shops-modal-title" tabindex="-1">
          <div class="ed-surface max-w-2xl mx-auto my-8 p-5 sm:p-6">
            <div class="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
              <h2 id="shops-modal-title" class="font-display text-2xl font-bold">Boutiques suivies</h2>
              <button id="shops-close-btn" type="button" class="ed-btn w-8 h-8 inline-flex items-center justify-center text-sm" aria-label="Fermer">✕</button>
            </div>
            <p class="text-sm ed-muted mt-3 mb-4">
              Les offres sont relevées automatiquement chaque nuit auprès de boutiques spécialisées en France, puis triées par type : véhicule prêt à l'emploi, kit à monter, ou pièce sur sa page dédiée.
            </p>
            <div id="shops-modal-list" class="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]"></div>
          </div>
        </div>

        <div id="info-modal" class="hidden fixed inset-0 z-50 bg-black/50 p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="info-modal-title" tabindex="-1">
          <div class="ed-surface max-w-2xl mx-auto my-8 sm:my-12 p-5 sm:p-6">
            <div class="flex items-center justify-between gap-4 pb-3 border-b border-[var(--border)]">
              <h2 id="info-modal-title" class="font-display text-2xl font-bold">À propos &amp; Informations légales</h2>
              <button id="info-close-btn" type="button" class="ed-btn w-8 h-8 inline-flex items-center justify-center text-sm" aria-label="Fermer">✕</button>
            </div>
            <div id="info-modal-tabs" role="tablist" aria-label="Sections d'information" class="flex flex-wrap gap-2 mt-4 pb-3 border-b border-[var(--border)]">
              <button type="button" role="tab" data-info-tab="about" class="ed-btn px-3 py-1.5 text-xs sm:text-sm font-medium">À propos</button>
              <button type="button" role="tab" data-info-tab="mentions" class="ed-btn px-3 py-1.5 text-xs sm:text-sm font-medium">Mentions légales</button>
              <button type="button" role="tab" data-info-tab="privacy" class="ed-btn px-3 py-1.5 text-xs sm:text-sm font-medium">Confidentialité</button>
              <button type="button" role="tab" data-info-tab="transparency" class="ed-btn px-3 py-1.5 text-xs sm:text-sm font-medium">Transparence &amp; méthodologie</button>
            </div>
            <div id="info-modal-body" class="mt-4 text-sm ed-muted space-y-4 leading-relaxed"></div>
          </div>
        </div>

        <div id="toast-banner" role="status" aria-live="polite" class="hidden fixed bottom-5 right-5 z-50 ed-surface px-4 py-2.5 text-sm font-medium"></div>
      `;
      while (overlays.firstChild) {
        document.body.appendChild(overlays.firstChild);
      }
    }
  }

  function bindEvents() {
    const staleRetryBtn = document.getElementById("stale-cache-retry-btn");
    if (staleRetryBtn) {
      staleRetryBtn.addEventListener("click", () => {
        loadLiveCatalog({ background: state.hasCache && state.models.length > 0 });
      });
    }
    const unavailableRetryBtn = document.getElementById("unavailable-retry-btn");
    if (unavailableRetryBtn) {
      unavailableRetryBtn.addEventListener("click", () => {
        loadLiveCatalog({ background: false });
      });
    }

    const homeSearchForms = document.querySelectorAll("[data-home-search-form]");
    const homeSearchInputs = document.querySelectorAll("[data-home-search-input]");
    const homeClearBtns = document.querySelectorAll("[data-home-search-clear]");
    const homeResultsResetBtn = document.getElementById("home-results-reset-btn");
    const homeEmptyResetBtn = document.getElementById("home-empty-reset-btn");

    const clearHomeSearch = () => {
      state.homeSearch = "";
      state.homeMode = "auto";
      state.homeShown = 24;
      homeSearchInputs.forEach((inp) => { inp.value = ""; });
      renderAll();
    };

    homeSearchForms.forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = form.querySelector("[data-home-search-input]");
        state.homeSearch = inp ? inp.value : "";
        renderAll();
      });
    });
    homeSearchInputs.forEach((inp) => {
      inp.addEventListener("input", () => {
        state.homeSearch = inp.value;
        state.homeMode = "auto";
        state.homeShown = 24;
        renderAll();
      });
    });
    homeClearBtns.forEach((btn) => btn.addEventListener("click", clearHomeSearch));
    if (homeResultsResetBtn) homeResultsResetBtn.addEventListener("click", clearHomeSearch);
    if (homeEmptyResetBtn) homeEmptyResetBtn.addEventListener("click", clearHomeSearch);

    const phraseCat = document.getElementById("phrase-cat");
    const phraseReady = document.getElementById("phrase-ready");
    const phraseBudget = document.getElementById("phrase-budget");
    const phraseGo = document.getElementById("phrase-go-btn");
    if (phraseCat) phraseCat.addEventListener("change", () => { PHRASE.cat = phraseCat.value; syncPhraseUi(); });
    if (phraseReady) phraseReady.addEventListener("change", () => { PHRASE.equip = phraseReady.value; syncPhraseUi(); });
    if (phraseBudget) phraseBudget.addEventListener("change", () => { PHRASE.budget = phraseBudget.value; syncPhraseUi(); });
    if (phraseGo) {
      phraseGo.addEventListener("click", () => {
        const page = CATEGORY_PAGES[PHRASE.cat] || CATEGORY_PAGES.all;
        const qs = new URLSearchParams();
        if (PHRASE.budget !== "ALL") qs.set("budget", PHRASE.budget);
        if (PHRASE.equip === "READY") qs.set("ready", "1");
        if (PHRASE.equip === "KIT") qs.set("kit", "1");
        const q = qs.toString();
        window.location.href = page + (q ? "?" + q : "");
      });
    }
    syncPhraseUi();

    const mobileFiltersBtn = document.getElementById("mobile-filters-toggle-btn");
    if (mobileFiltersBtn) mobileFiltersBtn.addEventListener("click", () => setFiltersOpen(true));
    ["filters-close-btn", "filters-apply-btn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => setFiltersOpen(false));
    });
    const moreFiltersBtn = document.getElementById("more-filters-btn");
    if (moreFiltersBtn) moreFiltersBtn.addEventListener("click", () => setMoreFilters(moreFiltersBtn.getAttribute("aria-expanded") !== "true"));
    // Écran agrandi ou téléphone tourné : le panneau plein écran n'a plus lieu d'être
    if (window.matchMedia) {
      const wide = window.matchMedia("(min-width: 768px)");
      if (wide.addEventListener) wide.addEventListener("change", (e) => { if (e.matches) setFiltersOpen(false); });
    }

    // Page ressortie telle quelle par « Retour » : on relit les cœurs et la comparaison faits entre-temps
    window.addEventListener("pageshow", (e) => {
      if (!e.persisted) return;
      state.favorites = ConfigStore.loadJson(ConfigStore.KEYS.FAVORITES, []);
      state.compareIds = ConfigStore.loadJson(ConfigStore.KEYS.COMPARE, []);
      renderAll();
    });

    const favToggleBtn = document.getElementById("favorites-toggle-btn");
    if (favToggleBtn) {
      favToggleBtn.addEventListener("click", () => {
        // Depuis l'accueil, les favoris s'ouvrent dans le catalogue complet
        if (!IS_CATEGORY_PAGE) {
          window.location.href = `${BASE_HREF}${CATEGORY_PAGES.all}?favoris=1`;
          return;
        }
        const show = !state.favoritesOnly;
        resetFilters(true);
        state.favoritesOnly = show;
        populateFilters();
        renderAll();
        window.scrollTo({ top: 0 });
      });
    }

    const quickResetBtn = document.getElementById("quick-reset-btn");
    const resetFiltersBtn = document.getElementById("reset-filters-btn");
    const emptyResetBtn = document.getElementById("empty-reset-btn");
    if (quickResetBtn) quickResetBtn.addEventListener("click", () => resetFilters(false));
    if (resetFiltersBtn) resetFiltersBtn.addEventListener("click", () => resetFilters(false));
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", () => resetFilters(false));

    const searchInput = document.getElementById("search-input");
    const clearSearchBtn = document.getElementById("clear-search-btn");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.search = searchInput.value;
        state.currentPage = 1;
        syncFilterControlsFromState();
        renderAll();
      });
    }
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => {
        state.search = "";
        state.currentPage = 1;
        syncFilterControlsFromState();
        renderAll();
      });
    }

    const bindSelect = (id, key, isNumeric = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        state[key] = isNumeric ? Number(el.value) || 0 : el.value;
        state.currentPage = 1;
        renderAll();
      });
    };
    const bindCheckbox = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        state[key] = el.checked;
        state.currentPage = 1;
        renderAll();
      });
    };

    const filtersAside = document.getElementById("filters-sidebar");
    if (filtersAside) {
      filtersAside.addEventListener("change", (e) => {
        const key = e.target.getAttribute("data-ms-key");
        if (!key) return;
        toggleChoices(key, [e.target.value]);
        state.currentPage = 1;
        renderAll();
      });
    }
    bindSelect("filter-speed", "speedMin", true);
    bindSelect("filter-fpv", "fpv");
    bindSelect("filter-autonomy", "autonomyMin", true);
    bindSelect("sort-select", "sort");

    bindCheckbox("filter-stock", "inStockOnly");
    bindCheckbox("filter-battery", "batteryIncluded");
    bindCheckbox("filter-charger", "chargerIncluded");

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".ed-ms")) openMultiFilter(null);
      if (e.target.closest("[data-demo-disabled]")) {
        e.preventDefault();
        e.stopPropagation();
        showToast("Mode aperçu : redirection boutique désactivée");
        return;
      }

      const outboundLink = e.target.closest("a[data-outbound-link]");
      if (outboundLink) {
        const rawPrice = outboundLink.getAttribute("data-outbound-price");
        const parsedPrice = rawPrice !== null && rawPrice !== "" && Number.isFinite(Number(rawPrice))
          ? Number(rawPrice)
          : null;
        trackOutboundClick({
          shop: outboundLink.getAttribute("data-outbound-shop") || "",
          modelId: outboundLink.getAttribute("data-outbound-model-id") || "",
          category: outboundLink.getAttribute("data-outbound-category") || "",
          price: parsedPrice,
          source: outboundLink.getAttribute("data-outbound-source") || ""
        });
        return;
      }

      const thumbBtn = e.target.closest("[data-detail-thumb]");
      if (thumbBtn) {
        e.preventDefault();
        e.stopPropagation();
        switchDetailDrawerImage(thumbBtn.getAttribute("data-detail-thumb"), thumbBtn);
        return;
      }

      const clearChipBtn = e.target.closest("[data-clear-filter]");
      if (clearChipBtn) {
        e.preventDefault();
        clearSingleFilter(clearChipBtn.getAttribute("data-clear-filter"), clearChipBtn.getAttribute("data-clear-value"));
        return;
      }

      const modeBtn = e.target.closest("[data-home-mode]");
      if (modeBtn) {
        state.homeMode = modeBtn.getAttribute("data-home-mode");
        state.homeShown = 24;
        renderAll();
        return;
      }

      if (e.target.closest("[data-home-more]")) {
        e.preventDefault();
        const homeGrid = document.getElementById("home-search-results-grid");
        const before = homeGrid ? homeGrid.children.length : 0;
        state.homeShown += 24;
        renderAll();
        const next = homeGrid && homeGrid.children[before] && homeGrid.children[before].querySelector('[data-action="open-details"], [data-piece-open]');
        if (next) next.focus({ preventScroll: true });
        return;
      }

      if (e.target.closest("[data-load-more]")) {
        e.preventDefault();
        const grid = document.getElementById("models-grid");
        const before = grid ? grid.children.length : 0;
        state.currentPage += 1;
        renderAll();
        const next = grid && grid.children[before] && grid.children[before].querySelector('[data-action="open-details"]');
        if (next) next.focus({ preventScroll: true });
        return;
      }

      const multiBtn = e.target.closest("[data-ms-toggle]");
      if (multiBtn) {
        openMultiFilter(multiBtn.getAttribute("aria-expanded") === "true" ? null : multiBtn.getAttribute("data-ms-toggle"));
        return;
      }

      const tileBtn = e.target.closest("[data-tile-style]");
      if (tileBtn) {
        toggleChoices("style", tileBtn.getAttribute("data-tile-style").split("|"));
        state.currentPage = 1;
        renderAll();
        return;
      }

      const kindBtn = e.target.closest("[data-kind-choice]");
      if (kindBtn) {
        const kind = kindBtn.getAttribute("data-kind-choice");
        state.readyOnly = kind === "ready";
        state.kitOnly = kind === "kit";
        state.currentPage = 1;
        syncFilterControlsFromState();
        renderAll();
        return;
      }

      const actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        // Ctrl, Cmd ou Maj + clic sur le nom : le navigateur ouvre la page du modèle dans un autre onglet
        if (actionBtn.tagName === "A" && (e.ctrlKey || e.metaKey || e.shiftKey)) return;
        e.preventDefault();
        e.stopPropagation();
        const action = actionBtn.getAttribute("data-action");
        const id = actionBtn.getAttribute("data-id");
        if (action === "open-details" && id) openDetailDrawer(id);
        else if (action === "toggle-fav" && id) toggleFavorite(id);
        else if (action === "toggle-compare" && id) toggleCompare(id);
        return;
      }

      const removeBarBtn = e.target.closest("[data-compare-remove]");
      if (removeBarBtn) {
        e.preventDefault();
        const id = removeBarBtn.getAttribute("data-compare-remove");
        if (id) toggleCompare(id);
        return;
      }

      const removeModalBtn = e.target.closest("[data-remove-compare]");
      if (removeModalBtn) {
        e.preventDefault();
        const id = removeModalBtn.getAttribute("data-remove-compare");
        if (id) {
          toggleCompare(id);
          openCompareModal();
        }
        return;
      }

      if (!e.target.closest("a")) {
        const card = e.target.closest("[data-model-id]");
        if (card) {
          const id = card.getAttribute("data-model-id");
          if (id) openDetailDrawer(id);
          return;
        }
      }
    });

    const compareOpenBtn = document.getElementById("compare-open-btn");
    const compareBarClearBtn = document.getElementById("compare-bar-clear-btn");
    const compareClearBtn = document.getElementById("compare-clear-btn");
    const compareCloseBtn = document.getElementById("compare-close-btn");
    const compareModal = document.getElementById("compare-modal");

    const clearComparison = () => {
      state.compareIds = [];
      ConfigStore.saveJson(ConfigStore.KEYS.COMPARE, state.compareIds);
      renderAll();
      if (compareModal && !compareModal.classList.contains("hidden")) {
        openCompareModal();
      }
    };

    if (compareOpenBtn) compareOpenBtn.addEventListener("click", openCompareModal);
    if (compareBarClearBtn) compareBarClearBtn.addEventListener("click", clearComparison);
    if (compareClearBtn) compareClearBtn.addEventListener("click", clearComparison);
    if (compareCloseBtn) compareCloseBtn.addEventListener("click", () => closeModal("compare-modal"));
    if (compareModal) {
      compareModal.addEventListener("click", (e) => {
        if (e.target === compareModal) closeModal("compare-modal");
      });
    }

    const detailModal = document.getElementById("detail-drawer-modal");
    const detailCloseBtn = document.getElementById("detail-drawer-close-btn");
    if (detailCloseBtn) detailCloseBtn.addEventListener("click", () => closeModal("detail-drawer-modal"));
    if (detailModal) {
      detailModal.addEventListener("click", (e) => {
        if (e.target === detailModal) closeModal("detail-drawer-modal");
      });
    }

    const headerAboutBtn = document.getElementById("header-about-btn");
    if (headerAboutBtn) headerAboutBtn.addEventListener("click", () => openInfoModal("about"));

    const footerShopsBtn = document.getElementById("footer-shops-btn");
    const shopsModal = document.getElementById("shops-modal");
    const shopsCloseBtn = document.getElementById("shops-close-btn");
    if (footerShopsBtn) footerShopsBtn.addEventListener("click", openShopsModal);
    if (shopsCloseBtn) shopsCloseBtn.addEventListener("click", () => closeModal("shops-modal"));
    if (shopsModal) {
      shopsModal.addEventListener("click", (e) => {
        if (e.target === shopsModal) closeModal("shops-modal");
      });
    }

    document.querySelectorAll("[data-legal]").forEach((btn) => {
      btn.addEventListener("click", () => openInfoModal(btn.getAttribute("data-legal")));
    });
    document.querySelectorAll("[data-info-tab]").forEach((btn) => {
      btn.addEventListener("click", () => openInfoModal(btn.getAttribute("data-info-tab")));
    });
    const infoModal = document.getElementById("info-modal");
    const infoCloseBtn = document.getElementById("info-close-btn");
    if (infoCloseBtn) infoCloseBtn.addEventListener("click", () => closeModal("info-modal"));
    if (infoModal) {
      infoModal.addEventListener("click", (e) => {
        if (e.target === infoModal) {
          closeModal("info-modal");
          return;
        }
        if (e.target.closest("[data-open-shops-from-info]")) {
          closeModal("info-modal");
          openShopsModal();
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      const openList = e.key === "Escape" && document.querySelector('[data-ms-toggle][aria-expanded="true"]');
      if (openList) {
        e.preventDefault();
        openMultiFilter(null);
        openList.focus({ preventScroll: true });
        return;
      }
      const openModal = [detailModal, compareModal, shopsModal, infoModal]
        .find((modal) => modal && !modal.classList.contains("hidden"))
        || document.querySelector(".ed-flt.is-open");
      if (!openModal) return;
      if (e.key === "Escape") {
        e.preventDefault();
        if (openModal.id === "filters-sidebar") setFiltersOpen(false);
        else if (openModal.id === "pieces-filters") window.RcPieces.closePanel();
        else closeModal(openModal.id);
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = Array.from(openModal.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((node) => node.getClientRects().length > 0);
      if (!focusables.length) {
        e.preventDefault();
        openModal.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !openModal.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !openModal.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    });
  }

  async function init() {
    window.RcRadar = {
      escapeHtml, formatPrice, formatCount, formatDateTimeFr, buildOutboundLink, showModalDialog, patchGrid, partIntent, ConfigStore,
      normalizeText: (t) => CatalogService.normalizeText(t),
      searchKeys: (t) => CatalogService.searchKeys(t),
      matchesToken: (m, t, n) => SearchEngine.matchesToken(m, t, n)
    };
    // Page des pièces : pas de catalogue de véhicules à charger, rc-pieces.js fait le reste
    if (IS_PARTS_PAGE) {
      mountOverlays();
      bindEvents();
      refreshShopCountLabels();
      openInfoFromHash();
      loadPiecesScript().catch(() => {
        const box = document.getElementById("pieces-mount");
        if (box) box.innerHTML = '<p class="ed-surface py-12 px-6 text-center">Les pièces sont momentanément indisponibles. Rechargez la page dans quelques instants.</p>';
      });
      return;
    }
    if (IS_CATEGORY_PAGE) {
      const meta = CATEGORY_META[INITIAL_CATEGORY_KEY] || CATEGORY_META.all;
      state.view = "universe";
      state.categorySlug = meta.slug;
      mountCategoryPageShell();
      state.category = meta.category;
      state.terreSub = meta.terreSub;
      state.airSub = meta.airSub;
      state.dealsOnly = meta.dealsOnly;
      mountFiltersPanel();
      populateFilters();
      readUrlState();
      if (state.brand !== "ALL" || state.batteryIncluded || state.chargerIncluded || state.motor !== "ALL"
        || state.shop !== "ALL" || state.fpv !== "ALL" || state.speedMin > 0 || state.autonomyMin > 0) setMoreFilters(true);
      syncFilterControlsFromState();
    } else {
      readUrlState();
    }
    bindEvents();
    openInfoFromHash();
    loadModelPages();
    loadCadrages();
    state.isLoading = true;
    state.loadingStatusText = "Chargement...";
    renderAll();

    const cached = await CatalogCache.load();
    if (cached && Array.isArray(cached.rawModels)) {
      const cachedModels = CatalogService.sanitizeModels(cached.rawModels);
      if (cachedModels.length > 0) {
        state.models = cachedModels;
        migrateSavedIds();
        state.hasCache = true;
        state.cacheDate = cached.savedAt || cached.updatedAt || null;
        state.catalogUpdatedAt = cached.updatedAt || cached.savedAt || null;
        state.isLoading = false;
        state.isStaleCache = false;
        state.isUnavailable = false;
        populateFilters();
        renderAll();
        loadLiveCatalog({ background: true });
        return;
      }
    }

    loadLiveCatalog({ background: false });
  }

  // Utilisé par scripts/generer-modeles.mjs et scripts/generer-cadrages.mjs : ne pas retirer
  if (typeof window.__RC_EXPORT === "function") {
    window.__RC_EXPORT({ CatalogService, SearchEngine, ConfigStore, CATEGORY_PAGES, getDisplayTitle, buildOutboundLink, cleCadrage });
    return;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
