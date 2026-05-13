
export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const splitToItems = (raw) => {
  if (!raw) return [];
  let text = raw.toLowerCase().replace(/[.,;:!?\[\]\n\r]+/g, ",");
  text = text.replace(/\se\s/gi, " , ");
  return text
    .split(/[,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
};

export const splitProductNameAndSpecificity = (rawName) => {
  const clean = String(rawName || "").trim().replace(/\s+/g, " ");
  if (!clean) return { baseName: "", note: "" };
  const explicit = clean.match(/^(.+?)\s*\(([^()]+)\)\s*$/);
  if (!explicit) return { baseName: clean, note: "" };
  return {
    baseName: explicit[1].trim(),
    note: explicit[2].trim(),
  };
};

export const normalizeProductSpecificity = (rawName) => {
  const clean = String(rawName || "").trim().replace(/\s+/g, " ");
  if (!clean) return "";

  const explicit = clean.match(/^(.+?)\s*\(([^()]+)\)\s*$/);
  if (explicit) {
    const base = explicit[1].trim();
    const note = explicit[2].trim();
    if (!base || !note) return clean;
    return `${base} (${note})`;
  }

  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length < 2) return clean;

  const firstNumericIdx = words.findIndex((w, idx) => idx > 0 && /\d/.test(w));
  if (firstNumericIdx > 0) {
    const base = words.slice(0, firstNumericIdx).join(" ").trim();
    const note = words.slice(firstNumericIdx).join(" ").trim();
    if (base && note) return `${base} (${note})`;
    return clean;
  }

  return clean;
};

export const normalizeListItemIdentity = (rawName, rawNote = null) => {
  const normalized = normalizeProductSpecificity(rawName);
  const parts = splitProductNameAndSpecificity(normalized);
  const fallbackBase = String(rawName || "").trim().replace(/\s+/g, " ");
  const baseName = (parts.baseName || fallbackBase).trim();
  const manualNote = rawNote !== null ? String(rawNote).trim().replace(/\s+/g, " ") : null;
  const note = manualNote !== null ? manualNote : (parts.note || "");
  return {
    name: baseName,
    note,
    displayName: note ? `${baseName} (${note})` : baseName,
  };
};

export const getListItemBaseName = (item) => {
  if (!item) return "";
  if (String(item.note || "").trim()) {
    return String(item.name || "").trim().replace(/\s+/g, " ");
  }
  const parts = splitProductNameAndSpecificity(item.name);
  return parts.baseName || String(item.name || "").trim();
};

export const getListItemNote = (item) => {
  if (!item) return "";
  const explicitNote = String(item.note || "").trim().replace(/\s+/g, " ");
  if (explicitNote) return explicitNote;
  return splitProductNameAndSpecificity(item.name).note || "";
};

export const getListItemDisplayName = (item) => {
  const name = getListItemBaseName(item);
  const note = getListItemNote(item);
  if (!name) return "";
  return note ? `${name} (${note})` : name;
};

export const formatEuroAmount = (val) => {
  const n = Number(val);
  if (isNaN(n)) return "0,00 €";
  return n.toLocaleString("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const extractExplicitQuantity = (rawQ, rawName, isRecipe = false) => {
  const nameRaw = (rawName || "").trim();
  const qRaw = (rawQ || "").toString().trim();
  const units = "(?:g|kg|gr|gramm|grammi|ml|l|lt|cl|oz|tazza|cup|tbsp|tsp|cucchiaio|cucchiaino|pz|pezzi|x|bustina|scatola|barattolo|busta|confezione|vasetto|lattina)";

  if (qRaw && /\d/.test(qRaw)) return { q: qRaw, name: nameRaw };
  if (qRaw && new RegExp("\\b" + units + "\\b", "i").test(qRaw))
    return { q: qRaw, name: nameRaw };

  const m = nameRaw.match(
    new RegExp("^\\s*(\\d+[\\d\\.\\/\\,]*\\s*(?:" + units + ")?)(?:\\s+(.+))?$", "i"),
  );
  if (m) {
    const extractedQty = m[1].trim();
    const remainingName = (m[2] || "").trim();
    return { q: extractedQty, name: remainingName || nameRaw };
  }

  if (isRecipe && qRaw) return { q: qRaw, name: nameRaw };
  return { q: "", name: nameRaw };
};

export const extractExplicitQuantityForList = (rawQ, rawName, rawInput) => {
  const nameRaw = (rawName || "").trim();
  const qRaw = (rawQ || "").toString().trim();
  const input = (rawInput || "").toLowerCase();
  if (!nameRaw || !input) return { q: "", name: nameRaw };

  const qtyWords = "(?:un|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|mezzo|mezza|un\\s+paio|una\\s+dozzina|mezza\\s+dozzina|un\\s+quarto|un\\s+terzo)";
  // ... more complex logic could go here if needed, but keeping it faithful to original
  return extractExplicitQuantity(rawQ, rawName, false);
};
