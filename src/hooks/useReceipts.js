import { useState, useMemo, useCallback, useEffect } from "react";
import { normalizeForProductMatch, scoreProductMatch, getPriceHistoryForProduct } from "../utils/productUtils";
import { fileToResizedDataUrl, fileToBase64Data } from "../utils/fileUtils";
import { fetchNearbyStores } from "../utils/geoUtils";
import { openAndroidAppSettings, isNativeCapacitor } from "../utils/capacitorUtils";

const ensureGeolocationPermission = async () => {
  try {
    if (!isNativeCapacitor() || !window.Capacitor?.Plugins?.Geolocation) {
      return;
    }
    const geolocationPlugin = window.Capacitor.Plugins.Geolocation;
    const hasGrantedPermission = (state) => {
      const locationState = state?.location ?? state?.coarseLocation;
      return locationState === "granted";
    };
    if (geolocationPlugin.checkPermissions) {
      const currentState = await geolocationPlugin.checkPermissions();
      if (hasGrantedPermission(currentState)) return;
    }
    if (geolocationPlugin.requestPermissions) {
      const requestedState = await geolocationPlugin.requestPermissions();
      if (hasGrantedPermission(requestedState)) return;
    }
    const permissionError = new Error("Permesso geolocalizzazione negato");
    permissionError.code = "GEO_PERMISSION_DENIED";
    throw permissionError;
  } catch (err) {
    if (err?.code === "OS-PLUG-GLOC-0003") {
      const permissionError = new Error("Permesso geolocalizzazione negato");
      permissionError.code = "GEO_PERMISSION_DENIED";
      throw permissionError;
    }
    throw err;
  }
};

const getCurrentPositionAsync = () =>
  new Promise((resolve, reject) => {
    if (isNativeCapacitor() && window.Capacitor?.Plugins?.Geolocation?.getCurrentPosition) {
      window.Capacitor.Plugins.Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      })
        .then(resolve)
        .catch(reject);
      return;
    }
    if (!navigator.geolocation) {
      reject(new Error("Geolocalizzazione non supportata"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  });

export const RECEIPT_UNIT_OPTIONS = ["kg", "h", "gr", "pz", "lt", "dl", "cl", "ml", "confezioni", "scatole", "bottiglie"];

export const RECEIPT_UNIT_GROUPS = {
  massa: ["kg", "h", "gr"],
  volume: ["lt", "dl", "cl", "ml"],
  count: ["pz", "confezioni", "scatole", "bottiglie"],
};

const UNIT_CONVERSIONS = {
  kg: { h: 10, gr: 1000 },
  h: { kg: 0.1, gr: 100 },
  gr: { kg: 0.001, h: 0.01 },
  lt: { dl: 10, cl: 100, ml: 1000 },
  dl: { lt: 0.1, cl: 10, ml: 100 },
  cl: { lt: 0.01, dl: 0.1, ml: 10 },
  ml: { lt: 0.001, dl: 0.01, cl: 0.1 },
};

export const calculateReceiptTotal = (items) => {
  if (!Array.isArray(items)) return 0;
  return items.reduce((acc, item) => {
    let valStr = String(item?.prezzoComplessivo || "0").replace(",", ".");
    const val = parseFloat(valStr);
    return acc + (Number.isFinite(val) ? val : 0);
  }, 0);
};

export const useReceipts = ({
  userStores,
  priceRecords,
  setPriceRecords,
  aiEnabled,
  apiKey,
  formatEuroAmount,
  showApiKeyGuideModal,
  setShowSettings,
  rememberProducts,
  deleteProductEverywhere,
  setReceiptPhotoCacheByRecordId,
  deleteReceiptPhotoFromDb,
  setCopiedProducts,
  selectedProductPriceName,
  selectedProductPriceMatchMode,
  requestGeminiContent,
  appendAiDiagnosticEntry,
  activeShoppingStore,
  selectedLoyaltyStore
}) => {
  const [economicoCurrentResults, setEconomicoCurrentResults] = useState(null);
  const [economicoIsAnalyzing, setEconomicoIsAnalyzing] = useState(false);
  const [economicoWorkflowOpen, setEconomicoWorkflowOpen] = useState(false);
  const [economicoWorkflowStep, setEconomicoWorkflowStep] = useState(1);
  const [economicoWorkflowMode, setEconomicoWorkflowMode] = useState("create");
  const [economicoReceiptSortMode, setEconomicoReceiptSortMode] = useState("date_desc");
  const [economicoActiveTab, setEconomicoActiveTab] = useState("storico");
  const [economicoPhotoZoomed, setEconomicoPhotoZoomed] = useState(null);
  const [economicoPhotoZoomForcePortrait, setEconomicoPhotoZoomForcePortrait] = useState(false);
  const [economicoMultiplyQtyByRowsByGroup, setEconomicoMultiplyQtyByRowsByGroup] = useState(false);
  const [economicoSelectedStore, setEconomicoSelectedStore] = useState("");
  const [isAnalyzingStorePhoto, setIsAnalyzingStorePhoto] = useState(false);
  const [storeSearchRadiusMeters, setStoreSearchRadiusMeters] = useState(() => {
    try {
      const raw = Number(localStorage.getItem("chef_store_search_radius_m") || 1000);
      return [500, 1000, 2000, 5000].includes(raw) ? raw : 1000;
    } catch {
      return 1000;
    }
  });
  const [storeSearchCount, setStoreSearchCount] = useState(0);
  const [storeSuggestions, setStoreSuggestions] = useState([]);
  const [storeGeoInfo, setStoreGeoInfo] = useState("");
  const [storeGeoErrorDetails, setStoreGeoErrorDetails] = useState("");

  useEffect(() => {
    localStorage.setItem("chef_store_search_radius_m", String(storeSearchRadiusMeters));
  }, [storeSearchRadiusMeters]);

  const analyzeStorePhoto = async () => {
    const selectedRadius = [500, 1000, 2000, 5000].includes(Number(storeSearchRadiusMeters))
      ? Number(storeSearchRadiusMeters)
      : 1000;
    setIsAnalyzingStorePhoto(true);
    setStoreSearchRadiusMeters(selectedRadius);
    setStoreSearchCount((prev) => prev + 1);
    setStoreSuggestions([]);
    setStoreGeoInfo(
      `Ricerca negozi vicini in corso (entro ${(selectedRadius / 1000).toFixed(1)} km)...`,
    );
    setStoreGeoErrorDetails("");

    try {
      let lat = NaN;
      let lon = NaN;
      
      try {
        await ensureGeolocationPermission();
        const pos = await getCurrentPositionAsync();
        lat = Number(pos?.coords?.latitude);
        lon = Number(pos?.coords?.longitude);
      } catch (geoErr) {
        console.warn("[analyzeStorePhoto] Errore geolocalizzazione:", geoErr);
      }

      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        const nearbyStores = await fetchNearbyStores(lat, lon, selectedRadius);
        setStoreSuggestions(nearbyStores);

        setStoreGeoInfo(
          `Geolocalizzazione rilevata: ${lat.toFixed(5)}, ${lon.toFixed(5)} · ${nearbyStores.length} negozi trovati entro ${(selectedRadius / 1000).toFixed(1)} km`,
        );
      } else {
        // Se la geoloc fallisce, NON interrompiamo l'esecuzione ma proseguiamo senza suggerimenti
        setStoreSuggestions([]);
        setStoreGeoInfo(
          "Geolocalizzazione non disponibile. Puoi comunque procedere selezionando il negozio manualmente.",
        );
        setStoreGeoErrorDetails("Il dispositivo non ha fornito coordinate GPS valide.");
      }
    } catch (err) {
      let userMsg = "Ricerca negozi in zona non disponibile.";
      let details = "";
      if (err?.code === "GEO_PERMISSION_DENIED" || err?.code === 1) {
        const settingsOpened = await openAndroidAppSettings();
        if (settingsOpened) {
          userMsg = "Geolocalizzazione non autorizzata. Ho aperto le Impostazioni Android: abilita la posizione per l'app e riprova.";
          details = "Permesso posizione negato: l'utente deve abilitare la posizione per l'app.";
        } else {
          userMsg = "Geolocalizzazione non autorizzata. Abilita il permesso Posizione nelle impostazioni dell'app.";
          details = "Permesso posizione negato: l'utente non ha abilitato la posizione.";
        }
      } else if (err?.message && err.message.match(/location.*unavailable|timeout|unavailable|not supported/i)) {
        userMsg = "Geolocalizzazione non disponibile.\n\nControlla che il GPS sia attivo e riprova.";
        details = `Errore di sistema: ${err.message}`;
      } else {
        userMsg = "Ricerca negozi in zona non disponibile.\n\nErrore imprevisto: riprova o controlla la connessione.";
        details = err?.message ? String(err.message) : JSON.stringify(err);
      }
      setStoreGeoInfo(userMsg + "\n\n[Mostra dettagli]");
      setStoreGeoErrorDetails(details);
    } finally {
      setIsAnalyzingStorePhoto(false);
    }
  };

  const findStoreByName = useCallback((name) => {
    const norm = normalizeForProductMatch(name);
    if (!norm) return null;
    for (const s of (userStores || [])) {
      if (normalizeForProductMatch(s.name) === norm) return s;
    }
    for (const s of (userStores || [])) {
      if (scoreProductMatch(name, s.name) >= 0.65) return s;
    }
    return null;
  }, [userStores]);

  const formatUnitPriceLabel = useCallback((unitPriceValue, unit) => {
    if (!Number.isFinite(unitPriceValue) || !unit) return "-";
    return `${formatEuroAmount(unitPriceValue)} / ${unit}`;
  }, [formatEuroAmount]);

  const toPersistedReceiptItem = useCallback((item) => {
    if (!item) return null;
    const qtyNumber = Number(item?.qtyNumber);
    const qtyUnit = String(item?.qtyUnit || "").trim();
    const altDescription = String(item?.altDescription || "").trim();
    const unitPriceValue = Number(item?.unitPriceValue);
    const normalizedQuantity =
      Number.isFinite(qtyNumber) && qtyNumber > 0 && qtyUnit
        ? `${String(qtyNumber).replace(".", ",")} ${qtyUnit}`
        : String(item?.quantita || "").trim();

    return {
      ...item,
      descrizioneAlternativa: altDescription,
      quantita: normalizedQuantity,
      prezzoUnitarioCalcolato: Number.isFinite(unitPriceValue) ? unitPriceValue : null,
      prezzoUnitario: formatUnitPriceLabel ? formatUnitPriceLabel(unitPriceValue, qtyUnit) : (item?.prezzoUnitario || ""),
      savedToInternalList: true,
      savedAt: Date.now(),
    };
  }, [formatUnitPriceLabel]);

  const normalizeReceiptItemsForDraft = useCallback((items) => {
    return (items || []).map((item) => {
      const q = String(item?.quantita || "").trim();
      let qtyNumber = null;
      let qtyUnit = "";
      const match = q.match(/^(\d+(?:[.,]\d+)?)\s*([a-zA-Z]+)$/);
      if (match) {
        qtyNumber = Number(match[1].replace(",", "."));
        qtyUnit = match[2].toLowerCase();
      }

      const finalUnit = qtyUnit || "pz";
      let unitCategory = "count";
      if (RECEIPT_UNIT_GROUPS.massa.includes(finalUnit)) unitCategory = "massa";
      else if (RECEIPT_UNIT_GROUPS.volume.includes(finalUnit)) unitCategory = "volume";

      return {
        ...item,
        qtyNumber: qtyNumber ?? (Number.isFinite(Number(item?.prezzoUnitarioCalcolato)) ? 1 : null),
        qtyUnit: finalUnit,
        unitCategory,
        unitPriceValue: Number(item?.prezzoUnitarioCalcolato) || null,
        altDescription: String(item?.altDescription || "").trim(),
      };
    });
  }, []);

  const isReceiptItemReadyForSave = useCallback((item) => {
    if (item?.prodottoCommerciale === false) return true;
    const hasDescription = !!String(item?.altDescription || item?.descrizioneAlternativa || item?.linked || item?.descrizione || "").trim();
    const hasPrice = Number.isFinite(Number(item?.prezzoComplessivo)) && Number(item?.prezzoComplessivo) > 0;
    return hasDescription && hasPrice;
  }, []);

  const updateEconomicoDraftItem = useCallback((rowId, patch) => {
    setEconomicoCurrentResults((prev) => {
      if (!prev?.items || !rowId) return prev;
      const nextItems = prev.items.map((item) => {
        if (item?.receiptRowId !== rowId) return item;
        const next = { ...item, ...patch };
        if ("qtyUnit" in patch && patch.qtyUnit !== item.qtyUnit) {
          const oldUnit = item.qtyUnit;
          const newUnit = patch.qtyUnit;
          const currentQty = Number(next.qtyNumber);
          const factor = UNIT_CONVERSIONS[oldUnit]?.[newUnit];
          if (Number.isFinite(currentQty) && currentQty > 0 && factor !== undefined) {
            const converted = currentQty * factor;
            if (Number.isFinite(converted)) next.qtyNumber = parseFloat(converted.toPrecision(6));
          }
        }
        if ("qtyNumber" in patch || "prezzoComplessivo" in patch) {
          const paid = Number(next.prezzoComplessivo);
          const qty = Number(next.qtyNumber);
          next.unitPriceValue = Number.isFinite(paid) && Number.isFinite(qty) && qty > 0 ? Number((paid / qty).toFixed(4)) : null;
        }
        return next;
      });
      return { ...prev, items: nextItems, totalAmount: calculateReceiptTotal(nextItems) };
    });
  }, []);

  const handleReceiptPhotoPicked = async (file) => {
    if (!file) return;
    try {
      const resizedDataUrl = await fileToResizedDataUrl(file, 1800, 0.9);
      setEconomicoCurrentResults({
        receiptPhotoDataUrl: resizedDataUrl,
        items: [],
        totalAmount: 0,
        store: economicoSelectedStore || "",
        date: new Date().toISOString().split("T")[0]
      });
    } catch (e) {
      console.error("Errore caricamento foto", e);
    }
  };

  const analyzeReceiptPhoto = async (file = null) => {
    const photoSource = file || economicoCurrentResults?.receiptPhotoDataUrl;
    if (!photoSource) return;
    if (!aiEnabled) return;
    if (!apiKey || !apiKey.trim()) {
      showApiKeyGuideModal(false);
      setShowSettings(true);
      return;
    }
    setEconomicoIsAnalyzing(true);
    try {
      let base64 = "";
      let mimeType = "image/jpeg";

      if (typeof photoSource === "string" && photoSource.startsWith("data:")) {
        base64 = photoSource.split(",")[1];
        const match = photoSource.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
        if (match) mimeType = match[1];
      } else {
        const resizedDataUrl = await fileToResizedDataUrl(photoSource, 1800, 0.9);
        base64 = String(resizedDataUrl || "").includes(",")
          ? String(resizedDataUrl).split(",")[1]
          : await fileToBase64Data(photoSource);
        const mimeTypeMatch = String(resizedDataUrl || "").match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
        mimeType = mimeTypeMatch?.[1] || photoSource.type || "image/jpeg";
      }
      
      const today = new Date().toISOString().split("T")[0];
      const storeHint = (economicoSelectedStore || "").trim();
      const introStore = storeHint
        ? `Analizza questa immagine di uno scontrino del supermercato "${storeHint}".`
        : "Analizza questa immagine di uno scontrino. Tenta anche di identificare il nome del supermercato dall'intestazione o dal logo.";
      
      const prompt = [
        "Sei un assistente esperto nell'interpretazione semantica di scontrini italiani della grande distribuzione.",
        "Non limitarti a copiare il testo OCR: DEVI ricostruire il vero prodotto commerciale specifico dietro abbreviazioni, codici PLU, troncamenti e sigle da scontrino.",
        introStore,
        `La data odierna è ${today}.`,
        "",
        "Obiettivo:",
        "- ricostruire il nome COMPLETO del prodotto: tipo + marca + variante",
        "- stimare quantità e unità di misura",
        "- calcolare prezzo unitario corretto",
        "- ignorare righe che non sono prodotti",
        "",
        "Rispondi ESCLUSIVAMENTE con un JSON valido:",
        "{",
        "  \"date\": \"YYYY-MM-DD\",",
        "  \"store\": \"nome supermercato\",",
        "  \"totalAmount\": 12.34,",
        "  \"items\": [",
        "    {",
        "      \"descrizione\": \"nome completo\",",
        "      \"categoriaSemplice\": \"tipo di prodotto raggruppato (es. Pasta, Pane, Acqua)\",",
        "      \"quantita\": \"0.750 kg / 2 pezzi / etc.\",",
        "      \"prezzoComplessivo\": 1.99,",
        "      \"prodottoCommerciale\": true",
        "    }",
        "  ]",
        "}"
      ].join("\n");

      const { response, json } = await requestGeminiContent({
        apiKey,
        taskType: "receipt",
        body: {
          contents: [{
            parts: [
              { text: prompt },
              { inlineData: { mimeType, data: base64 } }
            ]
          }],
          generationConfig: { responseMimeType: "application/json", temperature: 0 }
        }
      });

      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      let parsed = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : null;
      } catch {
        const match = (rawText || "").match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
      }

      if (parsed) {
        // Logga il successo con il numero di prodotti trovati
        if (appendAiDiagnosticEntry) {
          appendAiDiagnosticEntry({
            phase: "success",
            taskType: "receipt",
            itemCount: Array.isArray(parsed.items) ? parsed.items.length : 0
          });
        }

        setEconomicoCurrentResults({
          ...parsed,
          id: "draft-" + Date.now(),
          isDraft: true,
          items: normalizeReceiptItemsForDraft(parsed.items)
        });
        setEconomicoWorkflowStep(3);
        setEconomicoActiveTab("modifica");
      }
    } catch (error) {
      console.error("Analisi scontrino fallita", error);
    } finally {
      setEconomicoIsAnalyzing(false);
    }
  };

  const deleteReceiptRecord = useCallback((recordId) => {
    const targetRecord = (priceRecords || []).find((record) => record.id === recordId);
    if (!targetRecord) return;

    const autoCreatedNames = new Set(
      (targetRecord.items || [])
        .filter((item) => item?.isNew && !item?.linked)
        .map((item) => normalizeForProductMatch(item?.descrizione || ""))
        .filter(Boolean),
    );

    const survivingNames = new Set();
    (priceRecords || [])
      .filter((record) => record.id !== recordId)
      .forEach((record) => {
        (record.items || []).forEach((item) => {
          const name = normalizeForProductMatch(item?.descrizione || item?.linked || "");
          if (name) survivingNames.add(name);
        });
      });

    setPriceRecords((prev) => prev.filter((record) => record.id !== recordId));
    deleteReceiptPhotoFromDb(recordId).catch((error) => {
      console.warn("Eliminazione foto scontrino fallita", error);
    });
    setReceiptPhotoCacheByRecordId((prev) => {
      if (!prev || !prev[recordId]) return prev;
      const next = { ...prev };
      delete next[recordId];
      return next;
    });
    setCopiedProducts((prev) =>
      (prev || []).filter((name) => {
        const normalized = normalizeForProductMatch(name);
        if (!autoCreatedNames.has(normalized)) return true;
        return survivingNames.has(normalized);
      }),
    );

    if (economicoCurrentResults?.id === recordId) {
      setEconomicoCurrentResults(null);
      setEconomicoActiveTab("storico");
    }
  }, [priceRecords, economicoCurrentResults, setPriceRecords, deleteReceiptPhotoFromDb, setReceiptPhotoCacheByRecordId, setCopiedProducts]);

  const productPriceHistoryIndex = useMemo(() => {
    const index = new Map();
    (priceRecords || []).forEach((record) => {
      const recordDate = String(record?.date || "").trim();
      const recordStore = String(record?.store || "Supermercato").trim() || "Supermercato";

      (record?.items || []).forEach((entry, itemIndex) => {
        const description = String(entry?.descrizione || "").trim();
        const altDescription = String(entry?.descrizioneAlternativa || entry?.altDescription || "").trim();
        const linkedName = String(entry?.linked || "").trim();
        const normalizedKeys = [linkedName, altDescription, description]
          .map((value) => normalizeForProductMatch(value))
          .filter(Boolean);

        if (normalizedKeys.length === 0) return;

        const row = {
          id: `${record?.id || recordDate || "record"}-${itemIndex}`,
          recordId: record?.id || recordDate || "record",
          date: recordDate,
          store: recordStore,
          totalPrice: Number(entry?.prezzoComplessivo),
          unitPrice: (Number.isFinite(entry?.prezzoUnitarioCalcolato) && formatUnitPriceLabel)
            ? formatUnitPriceLabel(entry.prezzoUnitarioCalcolato, entry.qtyUnit || "pz")
            : String(entry?.prezzoUnitario || "").trim(),
          unitPriceValue: Number.isFinite(Number(entry?.prezzoUnitarioCalcolato)) ? Number(entry?.prezzoUnitarioCalcolato) : null,
          description,
          altDescription,
          linkedName,
        };

        normalizedKeys.forEach((key) => {
          if (!index.has(key)) index.set(key, []);
          index.get(key).push(row);
        });
      });
    });
    return index;
  }, [priceRecords]);

  const sortedEconomicoReceiptRecords = useMemo(() => {
    const records = (priceRecords || []).map(r => ({
      ...r,
      totalAmount: (Number.isFinite(Number(r.totalAmount)) && Number(r.totalAmount) > 0)
        ? r.totalAmount
        : calculateReceiptTotal(r.items)
    }));
    records.sort((a, b) => {
      if (economicoReceiptSortMode === "store_asc") {
        const storeA = String(a?.store || "").trim();
        const storeB = String(b?.store || "").trim();
        const cmp = storeA.localeCompare(storeB, "it", { sensitivity: "base" });
        if (cmp !== 0) return cmp;
        // Se stesso negozio, ordina per data decrescente
        const timeA = Date.parse(a.date) || 0;
        const timeB = Date.parse(b.date) || 0;
        return timeB - timeA;
      } else {
        // Default: date_desc
        const timeA = Date.parse(a.date) || 0;
        const timeB = Date.parse(b.date) || 0;
        if (timeB !== timeA) return timeB - timeA;
        return String(a?.store || "").localeCompare(String(b?.store || ""), "it", { sensitivity: "base" });
      }
    });
    return records;
  }, [priceRecords, economicoReceiptSortMode]);

  const selectedProductPriceRows = useMemo(() => {
    return getPriceHistoryForProduct(
      selectedProductPriceName,
      productPriceHistoryIndex,
      selectedProductPriceMatchMode,
    );
  }, [selectedProductPriceName, selectedProductPriceMatchMode, productPriceHistoryIndex]);

  const selectedProductPriceLevelByRowId = useMemo(() => {
    const rows = selectedProductPriceRows;
    if (rows.length === 0) return new Map();
    
    // Estraiamo i prezzi validi e li ordiniamo per calcolare il rank
    const sortedPrices = rows
      .map((r) => r.totalPrice)
      .filter((v) => Number.isFinite(v))
      .sort((a, b) => a - b);

    const byId = new Map();
    if (sortedPrices.length === 0) return byId;

    rows.forEach((r) => {
      const p = r.totalPrice;
      if (!Number.isFinite(p)) {
        byId.set(r.id, 0.5);
        return;
      }

      // Calcoliamo la posizione relativa (percentile)
      // Se c'è solo un prezzo, lo score è 0 (verde)
      if (sortedPrices.length === 1) {
        byId.set(r.id, 0);
        return;
      }

      // Troviamo l'indice del prezzo per determinare il rank
      // In caso di duplicati, usiamo il primo indice trovato per coerenza
      const rank = sortedPrices.indexOf(p);
      const score = rank / (sortedPrices.length - 1);
      
      byId.set(r.id, score);
    });
    return byId;
  }, [selectedProductPriceRows]);

  const resetEconomicoDraft = useCallback(() => {
    setEconomicoCurrentResults({
      id: "draft-" + Date.now(),
      store: "",
      date: new Date().toISOString().split("T")[0],
      totalAmount: 0,
      items: [],
      isDraft: true,
    });
    setEconomicoWorkflowStep("input");
    setEconomicoActiveTab("modifica");
  }, []);

  const saveGroupedReceiptItemsToInternalList = useCallback((repRowId, allRowIds, options = {}) => {
    if (!economicoCurrentResults?.items?.length || !repRowId) return;
    const rep = economicoCurrentResults.items.find((i) => i?.receiptRowId === repRowId);
    if (!rep || !isReceiptItemReadyForSave(rep)) return;
    const rowCount = Math.max(1, Number(options?.rowCount) || allRowIds?.length || 1);
    const multiplyQtyByRows = options?.multiplyQtyByRows !== false;
    const repQty = Number(rep?.qtyNumber);
    const qtyPerRow = Number.isFinite(repQty) && repQty > 0
      ? (multiplyQtyByRows ? repQty : repQty / rowCount)
      : rep?.qtyNumber;
    const sharedFields = {
      qtyNumber: qtyPerRow,
      qtyUnit: rep.qtyUnit,
      unitCategory: rep.unitCategory,
      altDescription: rep.altDescription,
      unitPriceValue: rep.unitPriceValue,
    };
    const idsSet = new Set(allRowIds);
    const updatedItems = economicoCurrentResults.items.map((item) => {
      if (!idsSet.has(item?.receiptRowId)) return item;
      if (item?.savedToInternalList === true) return item;
      if (item?.prodottoCommerciale === false) return item;
      const merged = { ...item, ...sharedFields };
      const paid = Number(merged.prezzoComplessivo);
      const qty = Number(merged.qtyNumber);
      merged.unitPriceValue = Number.isFinite(paid) && Number.isFinite(qty) && qty > 0 ? Number((paid / qty).toFixed(4)) : null;
      return toPersistedReceiptItem(merged);
    });
    const updatedRecord = {
      ...economicoCurrentResults,
      items: updatedItems,
      totalAmount: calculateReceiptTotal(updatedItems),
      productsSavedToInternalList: updatedItems
        .filter((i) => i?.prodottoCommerciale !== false)
        .every((i) => i?.savedToInternalList === true),
      productsSavedAt: Date.now(),
    };
    setEconomicoCurrentResults(updatedRecord);
    setPriceRecords((records) => {
      const exists = records.some((r) => r.id === updatedRecord.id);
      if (exists) {
        return records.map((r) => (r.id === updatedRecord.id ? updatedRecord : r));
      }
      return [updatedRecord, ...records];
    });
    const nameToRemember = String(rep?.altDescription || rep?.descrizioneAlternativa || rep?.linked || rep?.descrizione || "").trim();
    if (nameToRemember) rememberProducts([nameToRemember]);
  }, [economicoCurrentResults, isReceiptItemReadyForSave, toPersistedReceiptItem, setPriceRecords, rememberProducts]);

  const saveReceiptProductsToInternalList = useCallback(() => {
    if (!economicoCurrentResults?.items?.length) return;

    const unsavedEditableItems = economicoCurrentResults.items
      .filter((item) => item?.prodottoCommerciale !== false)
      .filter((item) => item?.savedToInternalList !== true);
    if (unsavedEditableItems.length === 0) return;

    if (!unsavedEditableItems.every((item) => isReceiptItemReadyForSave(item))) {
      return;
    }

    const updatedItems = economicoCurrentResults.items.map((item) => {
      if (item?.prodottoCommerciale === false || item?.savedToInternalList === true) return item;
      return toPersistedReceiptItem(item);
    });

    const updatedRecord = {
      ...economicoCurrentResults,
      items: updatedItems,
      totalAmount: calculateReceiptTotal(updatedItems),
      productsSavedToInternalList: true,
      productsSavedAt: Date.now(),
    };

    setEconomicoCurrentResults(updatedRecord);
    setPriceRecords((records) => {
      const exists = records.some((r) => r.id === updatedRecord.id);
      if (exists) {
        return records.map((r) => (r.id === updatedRecord.id ? updatedRecord : r));
      }
      return [updatedRecord, ...records];
    });

    const namesToRemember = unsavedEditableItems
      .map((item) =>
        String(item?.altDescription || item?.descrizioneAlternativa || item?.linked || item?.descrizione || "").trim(),
      )
      .filter(Boolean);
    rememberProducts(namesToRemember);

    setEconomicoWorkflowOpen(false);
    setEconomicoWorkflowStep(1);
    setEconomicoWorkflowMode("create");
    setEconomicoActiveTab("storico");
  }, [economicoCurrentResults, isReceiptItemReadyForSave, toPersistedReceiptItem, setPriceRecords, rememberProducts]);

  const saveProductPriceFromPhoto = useCallback((productData) => {
    if (!productData?.name) return;

    const today = new Date().toISOString().split("T")[0];
    
    // Identifichiamo il negozio: preferiamo quello selezionato manualmente in gestione economica, 
    // poi quello della spesa attiva (se non neutrale), poi quello della carta fedeltà in header.
    // Se nessuno è valido (o è "Nessuna carta fedelta" o "GENERICO"), usiamo "DA FOTOGRAFIA".
    let activeStoreName = (activeShoppingStore?.type !== "neutral" && activeShoppingStore?.name) ? activeShoppingStore.name : "";
    let store = (economicoSelectedStore || activeStoreName || selectedLoyaltyStore?.name || "DA FOTOGRAFIA").trim();
    
    const isInvalidStore = !store || 
                           store.toUpperCase() === "GENERICO" || 
                           store.toLowerCase() === "nessuna carta fedelta" ||
                           /no_card\.(jpg|jpeg)$/i.test(String(selectedLoyaltyStore?.logoUrl || "").trim());

    if (isInvalidStore) {
      store = "DA FOTOGRAFIA";
    }
    
    setPriceRecords((prev) => {
      const records = Array.isArray(prev) ? [...prev] : [];
      // Cerca uno scontrino esistente per lo stesso negozio e data
      let recordIndex = records.findIndex(r => r.date === today && (r.store || "DA FOTOGRAFIA").trim() === store);
      
      let targetRecord;
      if (recordIndex >= 0) {
        targetRecord = { ...records[recordIndex] };
      } else {
        targetRecord = {
          id: "photo-" + Date.now(),
          date: today,
          store: store,
          items: [],
          totalAmount: 0,
          isFromPhoto: true
        };
      }

      const newItem = {
        receiptRowId: "row-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        descrizione: productData.name,
        quantita: productData.quantity || "1 pz",
        prezzoComplessivo: Number(productData.price) || 0,
        prodottoCommerciale: true,
        altDescription: productData.name,
      };

      // Normalizziamo e persistiamo l'item
      const normalizedItems = normalizeReceiptItemsForDraft([newItem]);
      const persistedItem = toPersistedReceiptItem(normalizedItems[0]);
      
      targetRecord.items = [...(targetRecord.items || []), persistedItem];
      targetRecord.totalAmount = calculateReceiptTotal(targetRecord.items);

      if (recordIndex >= 0) {
        records[recordIndex] = targetRecord;
      } else {
        records.unshift(targetRecord);
      }
      return records;
    });

    if (productData.name) rememberProducts([productData.name]);
  }, [economicoSelectedStore, activeShoppingStore, setPriceRecords, normalizeReceiptItemsForDraft, toPersistedReceiptItem, rememberProducts]);

  const unsaveReceiptItem = useCallback((rowId) => {
    setEconomicoCurrentResults((prev) => {
      if (!prev?.items) return prev;
      const nextItems = prev.items.map((item) => {
        if (item.receiptRowId !== rowId) return item;
        return { 
          ...item, 
          savedToInternalList: false,
          prodottoCommerciale: true // Assicuriamoci che sia editabile
        };
      });
      return { ...prev, items: nextItems };
    });
  }, []);

  return {
    economicoCurrentResults,
    setEconomicoCurrentResults,
    economicoIsAnalyzing,
    economicoWorkflowOpen,
    setEconomicoWorkflowOpen,
    economicoWorkflowStep,
    setEconomicoWorkflowStep,
    economicoWorkflowMode,
    setEconomicoWorkflowMode,
    economicoReceiptSortMode,
    setEconomicoReceiptSortMode,
    economicoActiveTab,
    setEconomicoActiveTab,
    economicoPhotoZoomed,
    setEconomicoPhotoZoomed,
    economicoPhotoZoomForcePortrait,
    setEconomicoPhotoZoomForcePortrait,
    economicoMultiplyQtyByRowsByGroup,
    setEconomicoMultiplyQtyByRowsByGroup,
    economicoSelectedStore,
    setEconomicoSelectedStore,
    isAnalyzingStorePhoto,
    setIsAnalyzingStorePhoto,
    storeSearchRadiusMeters,
    setStoreSearchRadiusMeters,
    storeSearchCount,
    setStoreSearchCount,
    storeSuggestions,
    setStoreSuggestions,
    storeGeoInfo,
    setStoreGeoInfo,
    storeGeoErrorDetails,
    setStoreGeoErrorDetails,
    analyzeStorePhoto,
    findStoreByName,
    formatUnitPriceLabel,
    toPersistedReceiptItem,
    normalizeReceiptItemsForDraft,
    isReceiptItemReadyForSave,
    updateEconomicoDraftItem,
    analyzeReceiptPhoto,
    handleReceiptPhotoPicked,
    deleteReceiptRecord,
    resetEconomicoDraft,
    unsaveReceiptItem,
    saveProductPriceFromPhoto,
    productPriceHistoryIndex,
    sortedEconomicoReceiptRecords,
    selectedProductPriceRows,
    selectedProductPriceLevelByRowId,
    saveGroupedReceiptItemsToInternalList,
    saveReceiptProductsToInternalList
  };
};
