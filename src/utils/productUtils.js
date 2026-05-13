
/**
 * Normalizza il nome di un prodotto per il confronto.
 */
export function normalizeForProductMatch(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Calcola un punteggio di somiglianza tra due nomi di prodotti.
 */
export function scoreProductMatch(receiptDesc, productName) {
  const a = normalizeForProductMatch(receiptDesc);
  const b = normalizeForProductMatch(productName);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) && b.length >= 4) return 0.9;
  if (b.includes(a) && a.length >= 4) return 0.85;
  const aWords = a.split(" ").filter((w) => w.length >= 3);
  const bWords = b.split(" ").filter((w) => w.length >= 3);
  if (aWords.length === 0 || bWords.length === 0) return 0;
  
  // Trova i token che hanno una corrispondenza di prefisso sull'altro lato
  const matchedA = aWords.filter((aw) =>
    bWords.some((bw) => aw.startsWith(bw) || bw.startsWith(aw)),
  );
  const matchedB = bWords.filter((bw) =>
    aWords.some((aw) => aw.startsWith(bw) || bw.startsWith(aw)),
  );
  
  // Parole esclusive significative (lunghezza >= 4) presenti solo su UN lato
  const aExclusive = aWords.filter((w) => w.length >= 4 && !matchedA.includes(w));
  const bExclusive = bWords.filter((w) => w.length >= 4 && !matchedB.includes(w));
  if (aExclusive.length > 0 && bExclusive.length > 0) return 0;
  
  // Coefficiente di Dice sul conteggio dei token corrispondenti
  const dice = (2 * matchedA.length) / (aWords.length + bWords.length);
  return Math.min(0.75, dice);
}

/**
 * Ottiene la cronologia dei prezzi per un prodotto.
 */
export function getPriceHistoryForProduct(productName, productPriceHistoryIndex, mode = "similar") {
  const normalizedName = normalizeForProductMatch(productName);
  if (!normalizedName || !productPriceHistoryIndex) return [];

  const byId = new Map();

  // Inseriamo sempre i match esatti per primi (o comunque inclusi)
  const directRows = productPriceHistoryIndex.get(normalizedName) || [];
  directRows.forEach(row => byId.set(row.id, row));

  // Inseriamo i match simili (score >= 0.6) o che puntano allo stesso linkedName
  productPriceHistoryIndex.forEach((rows, key) => {
    const score = scoreProductMatch(productName, key);
    if (score >= 0.6) {
      rows.forEach((row) => byId.set(row.id, row));
    } else {
      // Controllo se tra le righe ce n'è una che punta esplicitamente a questo prodotto
      rows.forEach((row) => {
        if (!byId.has(row.id)) {
          const explicit = [row.description, row.altDescription, row.linkedName]
            .map(normalizeForProductMatch)
            .filter(Boolean);
          if (explicit.includes(normalizedName)) {
            byId.set(row.id, row);
          }
        }
      });
    }
  });

  return Array.from(byId.values()).sort((a, b) => {
    const timeA = Date.parse(a.date || 0) || 0;
    const timeB = Date.parse(b.date || 0) || 0;
    if (timeA !== timeB) return timeB - timeA;
    const storeCompare = a.store.localeCompare(b.store, "it", { sensitivity: "base" });
    if (storeCompare !== 0) return storeCompare;
    return String(a.description || "").localeCompare(String(b.description || ""), "it", { sensitivity: "base" });
  });
}
