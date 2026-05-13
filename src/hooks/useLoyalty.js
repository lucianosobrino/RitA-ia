import { useState, useMemo, useCallback, useEffect } from "react";
import { 
  DEFAULT_CARD_LIBRARY_ENTRIES, 
  loyaltyCardIdentityKey,
  mergeStoreEntry,
  normalizeStoreEntry,
  normalizeBarcodeFormatValue,
  hasLoyaltyCardData,
  loyaltyCardEntryScore,
  loyaltyCardPatchFromStore,
} from "../utils/storeUtils";
import { 
  deriveLoyaltyCardNameFromFile, 
  detectBarcodeFromImageFile,
  loadImageAsDataUrlFromRemote 
} from "../utils/barcodeUtils";
import { 
  fileToResizedDataUrl, 
  buildLogoCropDataUrl 
} from "../utils/fileUtils";

export const useLoyalty = ({
  userStores,
  setUserStores,
  setShowModal,
  setModalContent,
  setErrorModal,
  selectedStoreDetail,
  setSelectedStoreDetail
}) => {
  const [showAddLoyaltyCardModal, setShowAddLoyaltyCardModal] = useState(false);
  const [addCardEditTargetFile, setAddCardEditTargetFile] = useState("");
  const [newCardLibraryName, setNewCardLibraryName] = useState("");
  const [newCardLibraryImageUrl, setNewCardLibraryImageUrl] = useState("");
  const [newCardLibraryRemoteUrl, setNewCardLibraryRemoteUrl] = useState("");
  
  const [showRegisterLoyaltyCardModal, setShowRegisterLoyaltyCardModal] = useState(false);
  const [registerLoyaltyEditTargetKey, setRegisterLoyaltyEditTargetKey] = useState("");
  const [registerLoyaltyCardFile, setRegisterLoyaltyCardFile] = useState("");
  const [showRegisterLoyaltyCardDropdown, setShowRegisterLoyaltyCardDropdown] = useState(false);
  
  const [registerLoyaltyBarcode, setRegisterLoyaltyBarcode] = useState("");
  const [registerLoyaltyBarcodeFormat, setRegisterLoyaltyBarcodeFormat] = useState("");
  const [registerLoyaltyTaxCode, setRegisterLoyaltyTaxCode] = useState("");
  const [registerLoyaltyBarcodeSource, setRegisterLoyaltyBarcodeSource] = useState("manual");
  const [isDetectingRegisterLoyaltyBarcode, setIsDetectingRegisterLoyaltyBarcode] = useState(false);

  const [showLogoCropModal, setShowLogoCropModal] = useState(false);
  const [logoCropStoreName, setLogoCropStoreName] = useState("");
  const [logoCropSourceDataUrl, setLogoCropSourceDataUrl] = useState("");
  const [logoCropPreviewDataUrl, setLogoCropPreviewDataUrl] = useState("");
  const [logoCropZoom, setLogoCropZoom] = useState(1);
  const [logoCropPanX, setLogoCropPanX] = useState(0);
  const [logoCropPanY, setLogoCropPanY] = useState(0);

  const [storeToDeleteConfirm, setStoreToDeleteConfirm] = useState(null);
  const [showLinkCardChoiceModal, setShowLinkCardChoiceModal] = useState(false);
  const [linkCardChoiceCandidates, setLinkCardChoiceCandidates] = useState([]);

  const updateStoreDetailField = useCallback((storeName, patch) => {
    setUserStores((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      return list.map((store) => {
        if (store.name === storeName) {
          return mergeStoreEntry(store, patch);
        }
        return store;
      });
    });

    if (selectedStoreDetail && selectedStoreDetail.name === storeName) {
      setSelectedStoreDetail((prev) => mergeStoreEntry(prev, patch));
    }
  }, [selectedStoreDetail, setSelectedStoreDetail, setUserStores]);

  const closeLogoCropModal = useCallback(() => {
    setShowLogoCropModal(false);
    setLogoCropStoreName("");
    setLogoCropSourceDataUrl("");
    setLogoCropPreviewDataUrl("");
    setLogoCropZoom(1);
    setLogoCropPanX(0);
    setLogoCropPanY(0);
  }, []);

  const confirmLogoCropSelection = useCallback(async () => {
    if (!logoCropStoreName || !logoCropSourceDataUrl) return;

    const logoCropped = await buildLogoCropDataUrl(
      logoCropSourceDataUrl,
      logoCropZoom,
      logoCropPanX,
      logoCropPanY,
      640,
      360,
      0.84,
    );
    if (!logoCropped) {
      setShowModal(true);
      setModalContent("Non sono riuscita a ritagliare il logo dal fronte tessera.");
      return;
    }

    updateStoreDetailField(logoCropStoreName, {
      logoUrl: logoCropped,
      fidelityFrontPhoto: "",
      fidelityFrontPhotoKey: "",
    });
    closeLogoCropModal();
  }, [
    logoCropStoreName,
    logoCropSourceDataUrl,
    logoCropZoom,
    logoCropPanX,
    logoCropPanY,
    setShowModal,
    setModalContent,
    updateStoreDetailField,
    closeLogoCropModal
  ]);

  useEffect(() => {
    if (!showLogoCropModal || !logoCropSourceDataUrl) return;

    let isCancelled = false;
    const refreshPreview = async () => {
      const preview = await buildLogoCropDataUrl(
        logoCropSourceDataUrl,
        logoCropZoom,
        logoCropPanX,
        logoCropPanY,
        640,
        360,
        0.5, // Anteprima a bassa qualità per velocità
      );
      if (!isCancelled) {
        setLogoCropPreviewDataUrl(preview);
      }
    };

    refreshPreview();
    return () => {
      isCancelled = true;
    };
  }, [showLogoCropModal, logoCropSourceDataUrl, logoCropZoom, logoCropPanX, logoCropPanY]);

  const handleFidelityFrontPhoto = useCallback(async (event) => {
    const file = event.target?.files?.[0];
    if (!file || !selectedStoreDetail?.name) {
      if (event.target) event.target.value = "";
      return;
    }

    try {
      const frontPhotoFull = await fileToResizedDataUrl(file, 1400, 0.8);
      if (!frontPhotoFull) {
        setShowModal(true);
        setModalContent("Non sono riuscita a leggere la foto fronte tessera.");
        return;
      }

      setLogoCropStoreName(selectedStoreDetail.name);
      setLogoCropSourceDataUrl(frontPhotoFull);
      setLogoCropZoom(1);
      setLogoCropPanX(0);
      setLogoCropPanY(0);
      setShowLogoCropModal(true);
    } catch (err) {
      console.error("Errore acquisizione fronte tessera", err);
      setShowModal(true);
      setModalContent("Non sono riuscita ad acquisire la foto fronte della tessera.");
    } finally {
      if (event.target) event.target.value = "";
    }
  }, [selectedStoreDetail, setShowModal, setModalContent]);

  const handleFidelityBackPhoto = useCallback(async (event) => {
    const file = event.target?.files?.[0];
    if (!file || !selectedStoreDetail?.name) {
      if (event.target) event.target.value = "";
      return;
    }

    try {
      const detectedBarcode = await detectBarcodeFromImageFile(file);

      if (!detectedBarcode?.value) {
        updateStoreDetailField(selectedStoreDetail.name, {
          fidelityBackPhoto: "",
          fidelityBackPhotoKey: "",
        });
        setShowModal(true);
        setModalContent(
          "Barcode non rilevato automaticamente dal retro tessera. Tocca il campo barcode per inserirlo manualmente.",
        );
        return;
      }

      updateStoreDetailField(selectedStoreDetail.name, {
        barcode: detectedBarcode.value,
        barcodeFormat: normalizeBarcodeFormatValue(detectedBarcode.format),
        fidelityBackPhoto: "",
        fidelityBackPhotoKey: "",
      });
    } catch (err) {
      console.error("Errore acquisizione retro tessera", err);
    } finally {
      if (event.target) event.target.value = "";
    }
  }, [selectedStoreDetail, setShowModal, setModalContent, updateStoreDetailField]);

  const uniqueLoyaltyCards = useMemo(() => {
    const deduped = new Map();
    (userStores || []).forEach((store) => {
      const key = loyaltyCardIdentityKey(store);
      if (!key) return;
      const existing = deduped.get(key);
      if (!existing) {
        deduped.set(key, store);
        return;
      }
      const existingScore = loyaltyCardEntryScore(existing);
      const incomingScore = loyaltyCardEntryScore(store);
      if (incomingScore > existingScore) {
        deduped.set(key, store);
      } else if (
        incomingScore === existingScore &&
        (store.name || "").localeCompare(existing.name || "", "it") < 0
      ) {
        deduped.set(key, store);
      }
    });
    return Array.from(deduped.values()).sort((a, b) => a.name.localeCompare(b.name, "it"));
  }, [userStores]);

  const storesWithoutStandaloneLoyalty = useMemo(
    () =>
      (userStores || []).filter((store) => (store.storeType || "").toLowerCase() !== "cartafedelta"),
    [userStores],
  );

  const loyaltyCardUsageCountByKey = useMemo(() => {
    const counts = new Map();
    const validKeys = new Set(
      (uniqueLoyaltyCards || []).map((card) => loyaltyCardIdentityKey(card)).filter(Boolean),
    );

    (storesWithoutStandaloneLoyalty || []).forEach((store) => {
      if (!hasLoyaltyCardData(store)) return;
      const key = loyaltyCardIdentityKey(store);
      if (!key || !validKeys.has(key)) return;
      counts.set(key, (counts.get(key) || 0) + 1);
    });

    return counts;
  }, [uniqueLoyaltyCards, storesWithoutStandaloneLoyalty]);

  const getLoyaltyCardUsageCount = useCallback((cardStore) => {
    const key = loyaltyCardIdentityKey(cardStore);
    if (!key) return 0;
    return loyaltyCardUsageCountByKey.get(key) || 0;
  }, [loyaltyCardUsageCountByKey]);

  const noLoyaltyCardOption = useMemo(
    () => ({
      name: "Nessuna Carta Fedelta",
      logoUrl: "cards/no_card.jpeg",
      barcode: "XXXXXXXXXX",
      barcodeFormat: "code_128",
      storeType: "CartaFedelta",
      fidelityFrontPhoto: "",
      fidelityBackPhoto: "",
      fidelityFrontPhotoKey: "",
      fidelityBackPhotoKey: "",
    }),
    [],
  );

  const selectableLoyaltyCards = useMemo(() => {
    const byIdentity = new Map();
    [...(uniqueLoyaltyCards || []), noLoyaltyCardOption].forEach((card) => {
      const idKey = loyaltyCardIdentityKey(card);
      if (!idKey) return;
      if (!byIdentity.has(idKey)) byIdentity.set(idKey, card);
    });
    return Array.from(byIdentity.values()).sort((a, b) =>
      String(a?.name || "").localeCompare(String(b?.name || ""), "it"),
    );
  }, [uniqueLoyaltyCards, noLoyaltyCardOption]);

  const [customCardLibraryEntries, setCustomCardLibraryEntries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_custom_card_library") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("chef_custom_card_library", JSON.stringify(customCardLibraryEntries));
  }, [customCardLibraryEntries]);

  const resolvedCardLibraryEntries = useMemo(() => {
    const byFile = new Map();
    // Prima i default, poi i custom che sovrascrivono in caso di stesso file
    [
      ...DEFAULT_CARD_LIBRARY_ENTRIES,
      ...(Array.isArray(customCardLibraryEntries) ? customCardLibraryEntries : []),
    ].forEach((entry) => {
      const file = (entry?.file || "").trim().toLowerCase();
      if (!file) return;
      byFile.set(file, {
        ...entry,
        name: (entry?.name || "").trim() || deriveLoyaltyCardNameFromFile(file),
      });
    });
    return Array.from(byFile.values()).sort((a, b) =>
      a.name.localeCompare(b.name, "it", { sensitivity: "base" }),
    );
  }, [customCardLibraryEntries]);

  const resolveCardLibraryImageSrc = useCallback((entry) => {
    const explicitUrl = (entry?.logoUrl || "").trim();
    if (explicitUrl) return explicitUrl;
    const file = (entry?.file || "").trim();
    if (!file) return "";
    if (/^(data:|https?:|blob:|\/)/i.test(file)) return file;
    return `cards/${file}`;
  }, []);

  // Auto-fill barcode from existing registered cards when selecting from library
  useEffect(() => {
    if (showRegisterLoyaltyCardModal && !registerLoyaltyEditTargetKey && registerLoyaltyCardFile) {
      const entry = resolvedCardLibraryEntries.find(e => e.file === registerLoyaltyCardFile);
      if (entry) {
        const logoUrl = resolveCardLibraryImageSrc(entry);
        const existingCard = uniqueLoyaltyCards.find(card => {
          const cardLogo = (card.logoUrl || "").trim().toLowerCase();
          return cardLogo && logoUrl && cardLogo === logoUrl.toLowerCase();
        });

        if (existingCard && existingCard.barcode && !registerLoyaltyBarcode) {
          setRegisterLoyaltyBarcode(existingCard.barcode);
          if (existingCard.barcodeFormat) {
            setRegisterLoyaltyBarcodeFormat(existingCard.barcodeFormat);
          }
        }
      }
    }
  }, [
    showRegisterLoyaltyCardModal,
    registerLoyaltyEditTargetKey,
    registerLoyaltyCardFile,
    uniqueLoyaltyCards,
    resolvedCardLibraryEntries,
    resolveCardLibraryImageSrc,
    registerLoyaltyBarcode,
    setRegisterLoyaltyBarcode,
    setRegisterLoyaltyBarcodeFormat
  ]);

  const openAddLoyaltyCardModal = useCallback(() => {
    setAddCardEditTargetFile("");
    setNewCardLibraryName("");
    setNewCardLibraryImageUrl("");
    setNewCardLibraryRemoteUrl("");
    setShowAddLoyaltyCardModal(true);
  }, []);

  const closeAddLoyaltyCardModal = useCallback(() => {
    setShowAddLoyaltyCardModal(false);
  }, []);

  const openEditCardLibraryModalFromFile = useCallback((file) => {
    const targetFile = (file || "").trim();
    if (!targetFile) return;
    const entry = resolvedCardLibraryEntries.find(
      (item) => (item?.file || "").trim().toLowerCase() === targetFile.toLowerCase(),
    );
    setAddCardEditTargetFile(targetFile);
    setNewCardLibraryName(
      (entry?.name || "").trim() || deriveLoyaltyCardNameFromFile(targetFile),
    );
    setNewCardLibraryImageUrl(resolveCardLibraryImageSrc(entry));
    setNewCardLibraryRemoteUrl("");
    setShowAddLoyaltyCardModal(true);
  }, [resolvedCardLibraryEntries, resolveCardLibraryImageSrc]);

  const handleAddCardImageFromUpload = useCallback(async (event) => {
    const file = event?.target?.files?.[0];
    if (!file) return;
    if (event?.target) event.target.value = "";

    const lowerType = (file.type || "").toLowerCase();
    const isBinFile = file.name.toLowerCase().endsWith('.bin');
    if (!["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(lowerType) && !isBinFile) {
      setShowModal(true);
      setModalContent("Carica un file immagine valido (JPG, PNG o WebP).");
      return;
    }

    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Lettura immagine fallita"));
        reader.readAsDataURL(file);
      });
      setNewCardLibraryImageUrl(String(dataUrl || ""));
    } catch {
      setShowModal(true);
      setModalContent("Impossibile leggere l'immagine selezionata.");
    }
  }, [setShowModal, setModalContent]);

  const importCardImageFromRemoteUrl = useCallback(async () => {
    const remoteUrl = (newCardLibraryRemoteUrl || "").trim();
    if (!remoteUrl) {
      setShowModal(true);
      setModalContent("Incolla l'URL diretto di un'immagine logo.");
      return;
    }

    try {
      const dataUrl = await loadImageAsDataUrlFromRemote(remoteUrl);
      setNewCardLibraryImageUrl(dataUrl);
    } catch {
      setShowModal(true);
      setModalContent(
        "Non riesco a scaricare l'immagine da quell'URL (possibile blocco CORS/sito). Usa upload manuale JPG/PNG.",
      );
    }
  }, [newCardLibraryRemoteUrl, setShowModal, setModalContent]);

  const openWebLogoSearchForCardName = useCallback(() => {
    const query = (newCardLibraryName || "").trim();
    if (!query) {
      setShowModal(true);
      setModalContent("Inserisci prima il nome del negozio/card per cercare il logo online.");
      return;
    }
    const term = `logo marchio ${query}`;
    const url = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(term)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }, [newCardLibraryName, setShowModal, setModalContent]);

  const appendCustomCardLibraryEntry = useCallback(({ name, imageUrl }) => {
    const cleanName = (name || "").trim();
    const cleanImageUrl = (imageUrl || "").trim();
    if (!cleanName || !cleanImageUrl) return "";

    // Usa il nome della card come base per il nome del file per evitare CUSTOM_...
    const nameSlug = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 20);
    const generatedFile = `${nameSlug}_${Date.now()}.png`;
    const entry = {
      name: cleanName,
      file: generatedFile,
      logoUrl: cleanImageUrl,
    };

    setCustomCardLibraryEntries((prev) => [...(Array.isArray(prev) ? prev : []), entry]);
    return generatedFile;
  }, []);

  const addCardLibraryEntryFromCurrentInputs = useCallback(() => {
    const cleanName = (newCardLibraryName || "").trim();
    const cleanImageUrl = (newCardLibraryImageUrl || "").trim();
    if (!cleanName || !cleanImageUrl) {
      setShowModal(true);
      setModalContent("Nome card e immagine sono obbligatori.");
      return;
    }

    let file = "";
    const targetFile = (addCardEditTargetFile || "").trim();
    
    if (targetFile) {
      // Troviamo l'entry attuale per sapere quale logo sostituire nei negozi
      const oldEntry = resolvedCardLibraryEntries.find(e => e.file === targetFile);
      const oldLogoUrl = oldEntry ? resolveCardLibraryImageSrc(oldEntry) : null;

      setCustomCardLibraryEntries((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        const filtered = list.filter(
          (entry) =>
            String(entry?.file || "").trim().toLowerCase() !== targetFile.toLowerCase(),
        );
        return [...filtered, { name: cleanName, file: targetFile, logoUrl: cleanImageUrl }];
      });

      // Aggiorniamo a tappeto tutti i negozi che usavano questo logo
      if (oldLogoUrl) {
        setUserStores((prev) => {
          const list = Array.isArray(prev) ? prev : [];
          return list.map(s => {
            if (s.logoUrl === oldLogoUrl) {
              return { ...s, logoUrl: cleanImageUrl };
            }
            return s;
          });
        });
      }

      file = targetFile;
    } else {
      file = appendCustomCardLibraryEntry({
        name: cleanName,
        imageUrl: cleanImageUrl,
      });
    }

    if (!file) {
      setShowModal(true);
      setModalContent("Nome card e immagine sono obbligatori.");
      return;
    }
    setRegisterLoyaltyCardFile(file);
    setShowRegisterLoyaltyCardDropdown(false);
    setShowAddLoyaltyCardModal(false);
  }, [
    newCardLibraryName, 
    newCardLibraryImageUrl, 
    addCardEditTargetFile, 
    appendCustomCardLibraryEntry, 
    setShowModal, 
    setModalContent,
    resolvedCardLibraryEntries,
    resolveCardLibraryImageSrc,
    setUserStores
  ]);

  const removeCardLibraryEntry = useCallback((fileToRemove) => {
    if (!fileToRemove) return;
    
    setCustomCardLibraryEntries((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      return list.filter(
        (entry) => String(entry?.file || "").trim().toLowerCase() !== fileToRemove.toLowerCase()
      );
    });

    // Se la card eliminata era quella selezionata nella registrazione, la resettiamo
    if (registerLoyaltyCardFile === fileToRemove) {
      setRegisterLoyaltyCardFile("");
    }

    setShowAddLoyaltyCardModal(false);
    setAddCardEditTargetFile("");
  }, [registerLoyaltyCardFile]);

  const openRegisterLoyaltyCardModal = useCallback(() => {
    setRegisterLoyaltyEditTargetKey("");
    setRegisterLoyaltyCardFile(resolvedCardLibraryEntries[0]?.file || "");
    setShowRegisterLoyaltyCardDropdown(false);
    setRegisterLoyaltyBarcode("");
    setRegisterLoyaltyBarcodeFormat("");
    setRegisterLoyaltyTaxCode("");
    setRegisterLoyaltyBarcodeSource("manual");
    setIsDetectingRegisterLoyaltyBarcode(false);
    setShowRegisterLoyaltyCardModal(true);
  }, [resolvedCardLibraryEntries]);

  const closeRegisterLoyaltyCardModal = useCallback(() => {
    setShowRegisterLoyaltyCardModal(false);
    setShowAddLoyaltyCardModal(false);
    setAddCardEditTargetFile("");
    setRegisterLoyaltyEditTargetKey("");
    setShowRegisterLoyaltyCardDropdown(false);
    setRegisterLoyaltyCardFile("");
    setRegisterLoyaltyBarcode("");
    setRegisterLoyaltyBarcodeFormat("");
    setRegisterLoyaltyTaxCode("");
    setRegisterLoyaltyBarcodeSource("manual");
    setNewCardLibraryName("");
    setNewCardLibraryImageUrl("");
    setNewCardLibraryRemoteUrl("");
    setIsDetectingRegisterLoyaltyBarcode(false);
  }, []);

  const detectBarcodeForLoyaltyRegistration = useCallback(async (file) => {
    if (!file) return;
    setIsDetectingRegisterLoyaltyBarcode(true);
    try {
      const detected = await detectBarcodeFromImageFile(file);
      if (!detected?.value) {
        const diag = (detected?.diag || "n/a").toString();
        setErrorModal({
          show: true,
          title: "Barcode non rilevato",
          message: `Nessun barcode o QR rilevato dalla foto. Inserisci il codice manualmente.\n\nDettagli tecnici: ${diag}`,
        });
        return;
      }
      setRegisterLoyaltyBarcode(detected.value);
      setRegisterLoyaltyBarcodeSource("auto");
      if (detected.format) {
        setRegisterLoyaltyBarcodeFormat(detected.format);
      }
    } catch (err) {
      setErrorModal({
        show: true,
        title: "Errore lettura barcode",
        message: "Non sono riuscita a rilevare il codice dalla foto.",
      });
    } finally {
      setIsDetectingRegisterLoyaltyBarcode(false);
    }
  }, [setErrorModal]);

  const openEditRegisteredLoyaltyCardModal = useCallback((card) => {
    if (!card) return;
    const key = loyaltyCardIdentityKey(card);
    setRegisterLoyaltyEditTargetKey(key);
    setRegisterLoyaltyBarcode(card.barcode || "");
    setRegisterLoyaltyBarcodeFormat(card.barcodeFormat || "");
    setRegisterLoyaltyTaxCode(card.taxCode || "");
    
    // Inizializza il file della card cercandolo nella libreria tramite logoUrl
    const cardLogoUrl = (card.logoUrl || "").trim();
    if (cardLogoUrl) {
      const entry = resolvedCardLibraryEntries.find(e => resolveCardLibraryImageSrc(e) === cardLogoUrl);
      if (entry) {
        setRegisterLoyaltyCardFile(entry.file);
      } else {
        // Fallback: se non trovato nella libreria, usa l'url direttamente se sembra un file
        const fileName = cardLogoUrl.split('/').pop();
        setRegisterLoyaltyCardFile(fileName || cardLogoUrl);
      }
    } else {
      setRegisterLoyaltyCardFile("");
    }

    setShowRegisterLoyaltyCardModal(true);
  }, [resolvedCardLibraryEntries, resolveCardLibraryImageSrc]);

  const handleConfirmLoyaltyCardRegistration = useCallback(() => {
    const barcodeValue = (registerLoyaltyBarcode || "").trim();
    if (!barcodeValue) {
      setErrorModal({
        show: true,
        title: "Codice mancante",
        message: "Inserisci il numero della tessera fedeltà.",
      });
      return;
    }

    const barcodeFormat = normalizeBarcodeFormatValue(registerLoyaltyBarcodeFormat);
    const taxCodeValue = (registerLoyaltyTaxCode || "").trim().toUpperCase();
    const cardFile = (registerLoyaltyCardFile || "").trim();
    const entry = resolvedCardLibraryEntries.find((e) => e.file === cardFile);
    const logoUrl = resolveCardLibraryImageSrc(entry);
    const fallbackName = deriveLoyaltyCardNameFromFile(cardFile);

    setUserStores((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      if (registerLoyaltyEditTargetKey) {
        return list.map((store) => {
          const key = loyaltyCardIdentityKey(store) || String(store.name || "").toLowerCase();
          if (key !== registerLoyaltyEditTargetKey) return store;
          return mergeStoreEntry(store, {
            barcode: barcodeValue,
            barcodeFormat,
            taxCode: taxCodeValue,
            storeType: "CartaFedelta",
            logoUrl
          });
        });
      }

      const payload = normalizeStoreEntry({
        name: fallbackName,
        barcode: barcodeValue,
        barcodeFormat,
        taxCode: taxCodeValue,
        storeType: "CartaFedelta",
        logoUrl
      });
      return [...list, payload].sort((a, b) => a.name.localeCompare(b.name, "it"));
    });

    setShowRegisterLoyaltyCardModal(false);
  }, [
    registerLoyaltyBarcode, 
    registerLoyaltyBarcodeFormat, 
    registerLoyaltyCardFile, 
    resolvedCardLibraryEntries, 
    registerLoyaltyEditTargetKey, 
    resolveCardLibraryImageSrc, 
    setUserStores, 
    setErrorModal
  ]);

  const confirmDeleteUserStore = useCallback((storeToDelete) => {
    if (!storeToDelete?.name) return;

    setUserStores((prev) => {
      const updated = prev.filter((s) => s.name.toLowerCase() !== storeToDelete.name.toLowerCase());
      return updated;
    });

    if (selectedStoreDetail?.name?.toLowerCase() === storeToDelete.name.toLowerCase()) {
      setSelectedStoreDetail(null);
    }
    setStoreToDeleteConfirm(null);
  }, [selectedStoreDetail, setSelectedStoreDetail, setUserStores]);

  const handleStoreLogoClick = useCallback(() => {
    // No-op or future implementation
  }, []);

  const normalizeCardMatchText = useCallback((value) =>
    (value || "")
      .toString()
      .toLowerCase()
      .replace(/&/g, " e ")
      .replace(/[^a-z0-9]/g, ""), []);

  const tokenizeCardMatchText = useCallback((value) =>
    (value || "")
      .toString()
      .toLowerCase()
      .replace(/&/g, " e ")
      .split(/[^a-z0-9]+/)
      .map((token) => token.trim())
      .filter(Boolean), []);

  const scoreCardSimilarity = useCallback((storeName, cardFileName) => {
    const cardLabel = (cardFileName || "").replace(/\.[^.]+$/, "");
    const normalizedStore = normalizeCardMatchText(storeName);
    const normalizedCard = normalizeCardMatchText(cardLabel);
    if (!normalizedStore || !normalizedCard) return 0;

    const storeTokens = tokenizeCardMatchText(storeName);
    const cardTokens = tokenizeCardMatchText(cardLabel);

    let score = 0;
    if (normalizedStore === normalizedCard) score += 1000;
    if (storeTokens.includes(normalizedCard)) score += 900;
    if (cardTokens.some((token) => storeTokens.includes(token) && token.length >= 3)) score += 400;
    if (normalizedStore.startsWith(normalizedCard)) score += 350;
    if (normalizedStore.includes(normalizedCard)) score += 280;
    if (normalizedCard.includes(normalizedStore)) score += 120;

    const commonPrefix = (() => {
      const max = Math.min(normalizedStore.length, normalizedCard.length);
      let i = 0;
      while (i < max && normalizedStore[i] === normalizedCard[i]) i++;
      return i;
    })();
    if (commonPrefix >= 3) score += commonPrefix * 10;

    return score;
  }, [normalizeCardMatchText, tokenizeCardMatchText]);

  const buildStoreCardSelectionCandidates = useCallback((targetStore) => {
    if (!targetStore?.name) return [];

    const currentLogoUrl = String(targetStore.logoUrl || "").trim().toLowerCase();

    return (selectableLoyaltyCards || [])
      .map((card) => {
        const barcodeValue = String(card.barcode).trim();
        const cardLogoLower = String(card?.logoUrl || "").trim().toLowerCase();

        const matchingEntry = (resolvedCardLibraryEntries || []).find((entry) => {
          const entrySrc = (resolveCardLibraryImageSrc(entry) || "").toLowerCase();
          if (cardLogoLower && entrySrc && cardLogoLower === entrySrc) return true;
          return (
            String(entry?.name || "").trim().toLowerCase() ===
            String(card?.name || "").trim().toLowerCase()
          );
        });

        const src = matchingEntry
          ? resolveCardLibraryImageSrc(matchingEntry)
          : card.logoUrl || "";

        const isCurrentCard =
          (Boolean(src) && currentLogoUrl === src.toLowerCase()) ||
          (Boolean(cardLogoLower) && currentLogoUrl === cardLogoLower);

        const cardDisplayName =
          card?.name ||
          (matchingEntry ? matchingEntry.name : null) ||
          deriveLoyaltyCardNameFromFile(card?.logoUrl || "");

        const similarityScore = scoreCardSimilarity(targetStore.name, cardDisplayName);

        return {
          name: cardDisplayName,
          file: matchingEntry?.file || card?.logoUrl || "",
          logoSrc: src,
          barcode: barcodeValue,
          barcodeFormat: card?.barcodeFormat || "",
          __isCurrentCard: isCurrentCard,
          __sortScore: isCurrentCard ? 10000 : similarityScore,
          __selectionPatch: {
            ...loyaltyCardPatchFromStore(card),
            logoUrl: src || card.logoUrl || "",
          },
        };
      })
      .sort((a, b) => {
        if ((b.__sortScore || 0) !== (a.__sortScore || 0)) {
          return (b.__sortScore || 0) - (a.__sortScore || 0);
        }
        return String(a.name || "").localeCompare(String(b.name || ""), "it");
      });
  }, [selectableLoyaltyCards, resolvedCardLibraryEntries, resolveCardLibraryImageSrc, scoreCardSimilarity]);

  const linkExistingLoyaltyCardToSelectedStore = useCallback(() => {
    if (!selectedStoreDetail?.name) return;
    const candidates = buildStoreCardSelectionCandidates(selectedStoreDetail);
    setLinkCardChoiceCandidates(candidates);
    setShowLinkCardChoiceModal(true);
  }, [selectedStoreDetail, buildStoreCardSelectionCandidates]);

  const closeLinkCardChoiceModal = useCallback(() => {
    setShowLinkCardChoiceModal(false);
    setLinkCardChoiceCandidates([]);
  }, []);

  const chooseLoyaltyCardForSelectedStore = useCallback((chosenStore) => {
    if (!selectedStoreDetail?.name) {
      closeLinkCardChoiceModal();
      return;
    }

    if (!chosenStore) {
      updateStoreDetailField(selectedStoreDetail.name, {
        barcode: "",
        barcodeFormat: "",
        logoUrl: "",
        fidelityFrontPhoto: "",
        fidelityBackPhoto: "",
        fidelityFrontPhotoKey: "",
        fidelityBackPhotoKey: "",
      });
      closeLinkCardChoiceModal();
      return;
    }

    updateStoreDetailField(
      selectedStoreDetail.name,
      chosenStore.__selectionPatch || loyaltyCardPatchFromStore(chosenStore),
    );
    closeLinkCardChoiceModal();
  }, [selectedStoreDetail, closeLinkCardChoiceModal, updateStoreDetailField]);

  return {
    showAddLoyaltyCardModal,
    setShowAddLoyaltyCardModal,
    addCardEditTargetFile,
    setAddCardEditTargetFile,
    newCardLibraryName,
    setNewCardLibraryName,
    newCardLibraryImageUrl,
    setNewCardLibraryImageUrl,
    newCardLibraryRemoteUrl,
    setNewCardLibraryRemoteUrl,
    showRegisterLoyaltyCardModal,
    setShowRegisterLoyaltyCardModal,
    registerLoyaltyEditTargetKey,
    setRegisterLoyaltyEditTargetKey,
    registerLoyaltyCardFile,
    setRegisterLoyaltyCardFile,
    showRegisterLoyaltyCardDropdown,
    setShowRegisterLoyaltyCardDropdown,
    registerLoyaltyBarcode,
    setRegisterLoyaltyBarcode,
    registerLoyaltyBarcodeFormat,
    setRegisterLoyaltyBarcodeFormat,
    registerLoyaltyTaxCode,
    setRegisterLoyaltyTaxCode,
    registerLoyaltyBarcodeSource,
    setRegisterLoyaltyBarcodeSource,
    isDetectingRegisterLoyaltyBarcode,
    resolvedCardLibraryEntries,
    openAddLoyaltyCardModal,
    closeAddLoyaltyCardModal,
    openRegisterLoyaltyCardModal,
    closeRegisterLoyaltyCardModal,
    detectBarcodeForLoyaltyRegistration,
    handleConfirmLoyaltyCardRegistration,
    resolveCardLibraryImageSrc,
    openEditCardLibraryModalFromFile,
    handleAddCardImageFromUpload,
    importCardImageFromRemoteUrl,
    openWebLogoSearchForCardName,
    addCardLibraryEntryFromCurrentInputs,
    removeCardLibraryEntry,
    openEditRegisteredLoyaltyCardModal,
    uniqueLoyaltyCards,
    getLoyaltyCardUsageCount,
    noLoyaltyCardOption,
    selectableLoyaltyCards,
    storesWithoutStandaloneLoyalty,
    showLogoCropModal,
    logoCropStoreName,
    logoCropSourceDataUrl,
    logoCropPreviewDataUrl,
    logoCropZoom,
    setLogoCropZoom,
    logoCropPanX,
    setLogoCropPanX,
    logoCropPanY,
    setLogoCropPanY,
    closeLogoCropModal,
    confirmLogoCropSelection,
    handleFidelityFrontPhoto,
    handleFidelityBackPhoto,
    updateStoreDetailField,
    storeToDeleteConfirm,
    setStoreToDeleteConfirm,
    confirmDeleteUserStore,
    showLinkCardChoiceModal,
    setShowLinkCardChoiceModal,
    linkCardChoiceCandidates,
    linkExistingLoyaltyCardToSelectedStore,
    closeLinkCardChoiceModal,
    chooseLoyaltyCardForSelectedStore,
    handleStoreLogoClick,
    deriveLoyaltyCardNameFromFile
  };
};
