
/**
 * Normalizza un'entrata relativa a un negozio o una tessera fedeltà.
 */
export const normalizeStoreEntry = (entry) => {
  if (!entry) return null;

  if (typeof entry === "string") {
    const onlyName = entry.trim();
    if (!onlyName) return null;
    return {
      name: onlyName,
      address: "",
      phone: "",
      logoUrl: "",
      barcode: "",
      barcodeFormat: "",
      distanceKm: null,
      storeType: "",
      latitude: null,
      longitude: null,
      taxCode: "",
      fidelityFrontPhoto: "",
      fidelityBackPhoto: "",
      fidelityFrontPhotoKey: "",
      fidelityBackPhotoKey: "",
    };
  }

  if (typeof entry !== "object") return null;

  const name = (entry.name || entry.store_name || "").toString().trim();
  if (!name) return null;

  const address = (entry.address || entry.indirizzo || "").toString().trim();
  const phone = (entry.phone || entry.telephone || entry.telefono || "").toString().trim();
  const logoUrl = (entry.logo_url || entry.logoUrl || entry.logo || "").toString().trim();
  const taxCode = (entry.tax_code || entry.taxCode || entry.codice_fiscale || entry.codiceFiscale || "").toString().trim();
  const barcode = (entry.barcode || entry.store_barcode || entry.fidelity_barcode || "")
    .toString()
    .trim();
  const barcodeFormat = (
    entry.barcode_format ||
    entry.barcodeFormat ||
    entry.barcodeType ||
    entry.fidelity_barcode_type ||
    ""
  )
    .toString()
    .trim();
  const distanceRaw = entry.distance_km ?? entry.distanceKm;
  const distanceKm = Number.isFinite(Number(distanceRaw)) ? Number(distanceRaw) : null;
  const storeType = (entry.store_type || entry.storeType || "").toString().trim();
  const latitudeRaw = entry.latitude ?? entry.lat;
  const longitudeRaw = entry.longitude ?? entry.lon ?? entry.lng;
  const latitude = Number.isFinite(Number(latitudeRaw)) ? Number(latitudeRaw) : null;
  const longitude = Number.isFinite(Number(longitudeRaw)) ? Number(longitudeRaw) : null;
  const fidelityFrontPhoto = (entry.fidelity_front_photo || entry.fidelityFrontPhoto || "")
    .toString()
    .trim();
  const fidelityBackPhoto = (entry.fidelity_back_photo || entry.fidelityBackPhoto || "")
    .toString()
    .trim();
  const fidelityFrontPhotoKey = (
    entry.fidelity_front_photo_key ||
    entry.fidelityFrontPhotoKey ||
    ""
  )
    .toString()
    .trim();
  const fidelityBackPhotoKey = (entry.fidelity_back_photo_key || entry.fidelityBackPhotoKey || "")
    .toString()
    .trim();
  const selectionCountRaw =
    entry.selection_count ?? entry.selectionCount ?? entry.selected_count ?? entry.selectedCount;
  const selectionCount = Math.max(
    0,
    Number.isFinite(Number(selectionCountRaw)) ? Math.round(Number(selectionCountRaw)) : 0,
  );
  const lastSelectedAt = (entry.last_selected_at || entry.lastSelectedAt || "")
    .toString()
    .trim();

  const preferred = Boolean(entry.preferred);

  return {
    name,
    address,
    phone,
    logoUrl,
    barcode,
    barcodeFormat,
    distanceKm,
    storeType,
    latitude,
    longitude,
    taxCode,
    fidelityFrontPhoto,
    fidelityBackPhoto,
    fidelityFrontPhotoKey,
    fidelityBackPhotoKey,
    selectionCount,
    lastSelectedAt,
    preferred,
  };
};

/**
 * Unisce due entrate di negozi, preferendo i dati più recenti o completi.
 */
export const mergeStoreEntry = (existingStore, incomingStore) => {
  const merged = {
    ...existingStore,
    address: incomingStore.address || existingStore.address || "",
    phone: incomingStore.phone || existingStore.phone || "",
    logoUrl: incomingStore.logoUrl || existingStore.logoUrl || "",
    taxCode: incomingStore.taxCode || existingStore.taxCode || "",
    barcode: incomingStore.barcode || existingStore.barcode || "",
    barcodeFormat: incomingStore.barcodeFormat || existingStore.barcodeFormat || "",
    distanceKm: Number.isFinite(Number(incomingStore.distanceKm))
      ? Number(incomingStore.distanceKm)
      : (existingStore.distanceKm ?? null),
    storeType: incomingStore.storeType || existingStore.storeType || "",
    latitude: Number.isFinite(Number(incomingStore.latitude))
      ? Number(incomingStore.latitude)
      : (existingStore.latitude ?? null),
    longitude: Number.isFinite(Number(incomingStore.longitude))
      ? Number(incomingStore.longitude)
      : (existingStore.longitude ?? null),
    fidelityFrontPhoto: incomingStore.fidelityFrontPhoto || existingStore.fidelityFrontPhoto || "",
    fidelityBackPhoto: incomingStore.fidelityBackPhoto || existingStore.fidelityBackPhoto || "",
    fidelityFrontPhotoKey:
      incomingStore.fidelityFrontPhotoKey || existingStore.fidelityFrontPhotoKey || "",
    fidelityBackPhotoKey:
      incomingStore.fidelityBackPhotoKey || existingStore.fidelityBackPhotoKey || "",
    selectionCount: Math.max(
      Number.isFinite(Number(existingStore.selectionCount)) ? Number(existingStore.selectionCount) : 0,
      Number.isFinite(Number(incomingStore.selectionCount)) ? Number(incomingStore.selectionCount) : 0,
    ),
    lastSelectedAt: incomingStore.lastSelectedAt || existingStore.lastSelectedAt || "",
    preferred: Boolean(existingStore.preferred || incomingStore.preferred),
  };

  // Se incomingStore ha un barcode esplicito e valido (diverso da vuoto o dal default XXXXXXXXXX),
  // e existingStore non lo ha o ha quello di default, forziamo l'aggiornamento.
  // In generale, se stiamo assegnando una card, vogliamo il suo barcode.
  if (incomingStore.barcode && incomingStore.barcode !== "XXXXXXXXXX") {
    merged.barcode = incomingStore.barcode;
    if (incomingStore.barcodeFormat) {
      merged.barcodeFormat = incomingStore.barcodeFormat;
    }
  }

  return merged;
};

/**
 * Verifica se un negozio ha dati relativi a una tessera fedeltà.
 */
export const hasLoyaltyCardData = (store) => {
  if (!store) return false;
  const logoUrl = (store.logoUrl || "").trim();
  const hasCardLogo =
    /(^|\/)cards\//i.test(logoUrl) && !/no_card\.(jpg|jpeg)$/i.test(logoUrl);

  return Boolean(
    (store.storeType || "").toLowerCase() === "cartafedelta" ||
    (store.barcode || "").trim() ||
    hasCardLogo ||
    (store.fidelityFrontPhoto || "").trim() ||
    (store.fidelityBackPhoto || "").trim() ||
    (store.fidelityFrontPhotoKey || "").trim() ||
    (store.fidelityBackPhotoKey || "").trim(),
  );
};

export const normalizeCardIdentityValue = (value) => (value || "").toString().trim().toLowerCase();

export const loyaltyCardPatchFromStore = (store) => ({
  barcode: store?.barcode || "",
  barcodeFormat: store?.barcodeFormat || "",
  logoUrl: store?.logoUrl || "",
  taxCode: store?.taxCode || "",
  fidelityFrontPhoto: store?.fidelityFrontPhoto || "",
  fidelityBackPhoto: store?.fidelityBackPhoto || "",
  fidelityFrontPhotoKey: store?.fidelityFrontPhotoKey || "",
  fidelityBackPhotoKey: store?.fidelityBackPhotoKey || "",
});

export const loyaltyCardIdentityKey = (store) => {
  if (!store) return "";
  const patch = loyaltyCardPatchFromStore(store);
  const signatureParts = [
    normalizeCardIdentityValue(patch.barcode),
    normalizeCardIdentityValue(patch.barcodeFormat),
    normalizeCardIdentityValue(patch.logoUrl),
    normalizeCardIdentityValue(patch.taxCode),
    normalizeCardIdentityValue(patch.fidelityFrontPhotoKey),
    normalizeCardIdentityValue(patch.fidelityBackPhotoKey),
    normalizeCardIdentityValue(patch.fidelityFrontPhoto),
    normalizeCardIdentityValue(patch.fidelityBackPhoto),
  ];
  const hasSignatureData = signatureParts.some(Boolean);
  if (hasSignatureData) {
    return signatureParts.join("|");
  }
  return `name:${normalizeCardIdentityValue(store.name)}`;
};

export const loyaltyCardEntryScore = (store) => {
  if (!store) return 0;
  const patch = loyaltyCardPatchFromStore(store);
  let score = 0;
  if ((store.storeType || "").toLowerCase() === "cartafedelta") score += 20;
  if ((patch.barcode || "").trim()) score += 8;
  if ((patch.barcodeFormat || "").trim()) score += 2;
  if ((patch.logoUrl || "").trim()) score += 4;
  if ((patch.taxCode || "").trim()) score += 4;
  if ((patch.fidelityFrontPhotoKey || "").trim()) score += 2;
  if ((patch.fidelityBackPhotoKey || "").trim()) score += 2;
  if ((patch.fidelityFrontPhoto || "").trim()) score += 1;
  if ((patch.fidelityBackPhoto || "").trim()) score += 1;
  return score;
};

export const normalizeStoreBrandKey = (value) => {
  const normalized = (value || "")
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return "";
  const stopWords = new Set([
    "supermercato", "supermercati", "market", "mini", "iper", "ipermercato",
    "express", "city", "store", "spesa", "discount", "negozio", "alimentari",
    "cash", "and", "carry", "di", "del", "della", "dei", "da", "il", "la", "le",
    "lo", "low",
  ]);
  const tokens = normalized
    .split(" ")
    .map((token) => token.trim())
    .filter((token) => token.length >= 3 && !stopWords.has(token));
  if (tokens.length === 0) return normalized.replace(/\s+/g, "");
  return tokens.slice(0, 3).join(" ");
};

export const normalizeBarcodeFormatValue = (value) => {
  if (value === null || value === undefined) return "";
  const raw = String(value).trim();
  if (!raw) return "";

  if (/^\d+$/.test(raw) && window.ZXingBrowser?.BarcodeFormat) {
    const enumName = window.ZXingBrowser.BarcodeFormat[Number(raw)];
    if (typeof enumName === "string" && enumName) {
      return normalizeBarcodeFormatValue(enumName);
    }
  }

  const map = {
    "aztec": "aztec",
    "codabar": "codabar",
    "code128": "code_128",
    "code39": "code_39",
    "code93": "code_93",
    "datamatrix": "data_matrix",
    "ean13": "ean_13",
    "ean8": "ean_8",
    "itf": "itf",
    "maxicode": "maxicode",
    "pdf417": "pdf_417",
    "qrcode": "qr_code",
    "rss14": "rss_14",
    "rssexpanded": "rss_expanded",
    "upca": "upc_a",
    "upce": "upc_e",
    "upceanextension": "upc_ean_extension"
  };

  const key = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  return map[key] || raw.toLowerCase().replace(/[^a-z0-9_]/g, "_");
};

/**
 * Valida un codice fiscale italiano.
 */
export const validateItalianTaxCode = (cf) => {
  if (!cf) return false;
  const cfReg = /^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/;
  const normalized = cf.toUpperCase().trim();
  if (!cfReg.test(normalized)) return false;

  const setDisp = {
    '0': 1, '1': 0, '2': 5, '3': 7, '4': 9, '5': 13, '6': 15, '7': 17, '8': 19, '9': 21,
    'A': 1, 'B': 0, 'C': 5, 'D': 7, 'E': 9, 'F': 13, 'G': 15, 'H': 17, 'I': 19, 'J': 21,
    'K': 2, 'L': 4, 'M': 18, 'N': 20, 'O': 11, 'P': 3, 'Q': 6, 'R': 8, 'S': 9, 'T': 14,
    'U': 15, 'V': 10, 'W': 22, 'X': 25, 'Y': 24, 'Z': 23
  };
  const setPari = {
    '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
    'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5, 'G': 6, 'H': 7, 'I': 8, 'J': 9,
    'K': 10, 'L': 11, 'M': 12, 'N': 13, 'O': 14, 'P': 15, 'Q': 16, 'R': 17, 'S': 18, 'T': 19,
    'U': 20, 'V': 21, 'W': 22, 'X': 23, 'Y': 24, 'Z': 25
  };

  let sum = 0;
  for (let i = 0; i < 15; i++) {
    const char = normalized[i];
    if (i % 2 === 0) {
      sum += setDisp[char];
    } else {
      sum += setPari[char];
    }
  }

  const checkChar = String.fromCharCode((sum % 26) + 65);
  return checkChar === normalized[15];
};

export const getBestMatchingStandaloneLoyaltyCard = (storeName, sourceStores) => {
  const MIN_STANDALONE_LOYALTY_MATCH_SCORE = 900;
  const normalizedTarget = (storeName || "")
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (!normalizedTarget) return null;

  const candidates = (sourceStores || []).filter(
    (store) =>
      (store.storeType || "").toLowerCase() === "cartafedelta" && hasLoyaltyCardData(store),
  );

  let best = null;
  let bestScore = 0;

  candidates.forEach((cardStore) => {
    const normalizedCardName = (cardStore.name || "")
      .toString()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const logoFile = ((cardStore.logoUrl || "").split("/").pop() || "").replace(/\.[^.]+$/, "");
    const normalizedLogo = logoFile.toLowerCase().replace(/[^a-z0-9]/g, "");

    let score = 0;
    if (normalizedCardName && normalizedCardName === normalizedTarget) score += 1000;
    if (
      normalizedCardName &&
      (normalizedCardName.includes(normalizedTarget) ||
        normalizedTarget.includes(normalizedCardName))
    )
      score += 450;
    if (normalizedLogo && normalizedLogo === normalizedTarget) score += 900;
    if (
      normalizedLogo &&
      (normalizedLogo.includes(normalizedTarget) || normalizedTarget.includes(normalizedLogo))
    )
      score += 380;

    if (score > bestScore) {
      best = cardStore;
      bestScore = score;
    }
  });

  return bestScore >= MIN_STANDALONE_LOYALTY_MATCH_SCORE ? best : null;
};

export const getBestReusableLoyaltySourceForStore = (storeName, sourceStores) => {
  const MIN_REUSABLE_LOYALTY_MATCH_SCORE = 1000;
  const targetName = (storeName || "").toString().trim();
  if (!targetName) return null;

  const standaloneCard = getBestMatchingStandaloneLoyaltyCard(targetName, sourceStores);
  if (standaloneCard) return standaloneCard;

  const targetBrand = normalizeStoreBrandKey(targetName);
  if (!targetBrand) return null;

  let best = null;
  let bestScore = 0;

  (sourceStores || []).forEach((candidate) => {
    if (!candidate || !hasLoyaltyCardData(candidate)) return;
    if ((candidate.storeType || "").toLowerCase() === "cartafedelta") return;
    if ((candidate.name || "").toLowerCase() === targetName.toLowerCase()) return;

    const candidateBrand = normalizeStoreBrandKey(candidate.name);
    if (!candidateBrand) return;

    let score = 0;
    if (candidateBrand === targetBrand) score += 1000;
    if (
      candidateBrand &&
      (candidateBrand.includes(targetBrand) || targetBrand.includes(candidateBrand))
    ) {
      score += 600;
    }
    if ((candidate.barcode || "").trim()) score += 50;
    if ((candidate.logoUrl || "").trim()) score += 20;
    if (Number.isFinite(Number(candidate.selectionCount)) && Number(candidate.selectionCount) > 0) {
      score += Math.min(25, Number(candidate.selectionCount));
    }

    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  });

  return bestScore >= MIN_REUSABLE_LOYALTY_MATCH_SCORE ? best : null;
};

export const DEFAULT_CARD_LIBRARY_ENTRIES = [
  { name: "A&O", file: "a&o.jpg" },
  { name: "Agora", file: "agora.jpg" },
  { name: "Carrefour", file: "carrefour.png" },
  { name: "Conad", file: "conad.jpg" },
  { name: "Coop", file: "coop.jpg" },
  { name: "Crai", file: "crai.png" },
  { name: "Esselunga", file: "esselunga.jpg" },
  { name: "Eurospar", file: "eurospar.jpg" },
  { name: "Eurospin", file: "eurospin.jpg" },
  { name: "Famila", file: "famila.png" },
  { name: "Interspar", file: "interspar.png" },
  { name: "Lidl", file: "lidl.jpg" },
  { name: "MD", file: "md.png" },
  { name: "Oasi", file: "oasi.png" },
  { name: "Pam", file: "pam.jpg" },
  { name: "Panorama", file: "panorama.png" },
  { name: "Pewex", file: "pewex.jpg" },
  { name: "Pim", file: "pim.png" },
  { name: "Tigre", file: "tigre.png" },
  { name: "Todis", file: "todis.jpg" },
  { name: "Tuodi", file: "tuodi.png" },
];
