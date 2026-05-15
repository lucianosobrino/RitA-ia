
import { useCallback, useRef } from 'react';
import { 
  splitToItems, 
  normalizeProductSpecificity, 
  escapeRegex,
  normalizeListItemIdentity 
} from '../utils/formatting';
import { 
  fileToBase64Data, 
  fileToResizedDataUrl 
} from '../utils/fileUtils';
import { isAiInvalidKeyError } from '../utils/aiUtils';

export const useAiProcessor = ({
  isLoading,
  setIsLoading,
  setHistory,
  aiEnabled,
  apiKey,
  categoryMap,
  items,
  manualNames,
  copiedProducts,
  setItems,
  addItem,
  rememberProducts,
  setPendingCategoryItems,
  setCurrentPendingIndex,
  setCategoryWizardOpen,
  setTextInput,
  showApiKeyGuideModal,
  setShowSettings,
  requestGeminiContent,
  handleGeminiUiFailure,
  showEmptyResponseBadge,
  callGenericFallback,
  setShowModal,
  setModalContent,
  setModalTitle,
  setClassificationLabel,
  setShowClassifyToast,
  recipeChannels,
  recipeMode,
  setPendingRecipeAdd,
  setShowRecipeConfirmModal,
  setTempRecipeData,
  setRecipeTitle,
  setPeopleCount,
  setErrorModal,
  categoryOptions,
  toggleItemBought,
  economicoSelectedStore,
  saveProductPriceFromPhoto,
  autoCheckPhoto,
  setConfirmConfig,
  clearBoughtItems,
  toggleGlobalCollapse,
  selectLoyaltyCardAndResetStore,
  setShowActiveCardsModal,
  setAccentColor,
  selectableLoyaltyCards,
  setExpandedActiveBarcode,
  barcodeToSvgDataUrl,
  lotteryNumber,
  taxCode
}) => {
  const abortControllerRef = useRef(null);

  const cancelAiProcessing = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setShowClassifyToast(false);
  }, [setIsLoading, setShowClassifyToast]);

  const loadPrompt = async (filePath, fallback = "") => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      const response = await fetch(filePath, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error("Prompt file not found");
      return await response.text();
    } catch (e) {
      console.error("loadPrompt error for " + filePath, e);
      return fallback;
    }
  };

  const mapCategory = useCallback((cat) => {
    if (!cat || cat === "Altro") return "Altro";
    const isKnown = categoryOptions?.some((c) => c === cat);
    if (isKnown) return cat;
    const matching = categoryOptions?.find(
      (c) => c.toLowerCase() === cat.toLowerCase(),
    );
    return matching || "Altro";
  }, [categoryOptions]);

  const addSingleProductToList = useCallback((rawName, bought = false) => {
    const parsedItem = normalizeListItemIdentity(rawName);
    if (!parsedItem.name) return;
    const norm = parsedItem.name.toLowerCase();
    const savedCat = categoryMap[norm];

    if (savedCat) {
      addItem(parsedItem.name, parsedItem.note, savedCat, [], bought);
      return;
    }

    setPendingCategoryItems([{ name: parsedItem.name, note: parsedItem.note, bought }]);
    setCurrentPendingIndex(0);
    setCategoryWizardOpen(true);
  }, [categoryMap, addItem, setItems, rememberProducts, setPendingCategoryItems, setCurrentPendingIndex, setCategoryWizardOpen]);

  const identifyProductFromPhoto = useCallback(async (file) => {
    if (!file) return;
    if (!aiEnabled) return;
    if (!apiKey || !apiKey.trim()) {
      showApiKeyGuideModal(false);
      setShowSettings(true);
      return;
    }

    setIsLoading(true);
    abortControllerRef.current = new AbortController();
    try {
      const resizedDataUrl = await fileToResizedDataUrl(file, 1400, 0.82);
      const base64 = String(resizedDataUrl || "").includes(",")
        ? String(resizedDataUrl).split(",")[1]
        : await fileToBase64Data(file);
      const mimeTypeMatch = String(resizedDataUrl || "").match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
      const mimeType = mimeTypeMatch?.[1] || file.type || "image/jpeg";

      const prompt = [
        "Sei un assistente esperto nell'interpretazione di cartellini dei prezzi (shelf labels) e confezioni di prodotti nei supermercati.",
        "Analizza questa foto per estrarre informazioni precise sul prodotto e sul suo prezzo.",
        "",
        "Regole di estrazione (in ordine di priorità):",
        "1. PREZZO: Cerca prioritariamente il prezzo per unità di misura (es. €/kg, €/lt, €/pz) solitamente scritto più in piccolo sul cartellino dello scaffale. Se lo trovi, usalo come valore numerico del prezzo. Se non presente, usa il prezzo totale indicato in grande sul cartellino o sulla confezione.",
        "2. DESCRIZIONE: Usa prioritariamente la descrizione riportata sul CARTELLINO del prezzo (spesso più chiara e standardizzata). Se non presente o illeggibile, usa quella sulla confezione. Deve essere una descrizione 'parlante' (es: 'Pasta Barilla Spaghetti n.5 500g').",
        "3. QUANTITÀ E UNITÀ: Identifica il peso netto o la quantità (es. 500g, 1lt, 2 pezzi) dalla confezione o dal cartellino. Se hai usato il prezzo per unità di misura, imposta la quantità come '1 kg' o '1 lt' o '1 pz' coerentemente con l'unità di misura trovata.",
        "4. REPARTO: Assegna il prodotto a uno dei reparti della spesa. Se non sai quale, usa 'Altro'.",
        "",
        "IMPORTANTE: Quello che c'è scritto sul cartellino del prezzo (etichetta dello scaffale) prevale sempre sulle informazioni sulla confezione se sono discordanti.",
        "Se il cartellino indica un prezzo unitario (es. 1.99 €/kg) e un prezzo confezione (es. 0.99 €), dai la precedenza al prezzo unitario (1.99) indicando come quantità '1 kg'.",
        "",
        `REPARTI DISPONIBILI: ${categoryOptions?.join(", ") || "Frutta/Verdura, Frigorifero, Macelleria, Gastronomia, Pescheria, Forno/Panificati, Dispensa, Bevande, Casa/Igiene, Surgelati, Altro"}.`,
        "",
        "Rispondi ESCLUSIVAMENTE with JSON valido.",
        "Formato obbligatorio:",
        "{",
        '  "nome_prodotto": "Tipo + Marca + Variante",',
        '  "prezzo": 1.23,',
        '  "quantita": "valore + unità (es: 0.500 kg, 1 pz, 0.75 lt)",',
        '  "categoria": "NOME_REPARTO"',
        "}",
        "",
        "Note tecniche:",
        "- nome_prodotto: deve essere una descrizione parlante e completa in italiano.",
        "- prezzo: DEVE essere un numero decimale col punto (es. 1.49). NON includere simboli valuta.",
        "- quantita: stringa leggibile.",
        "- categoria: USA ESATTAMENTE uno dei reparti elencati sopra.",
        "- Se non trovi un'informazione, metti null.",
      ].join("\n");

      const { response, json, model } = await requestGeminiContent({
        apiKey,
        taskType: "vision",
        preferMoreCapableModel: true,
        signal: abortControllerRef.current.signal,
        body: {
          contents: [{
            role: "user",
            parts: [
              { inlineData: { mimeType, data: base64 } },
              { text: prompt },
            ],
          }],
          generationConfig: { responseMimeType: "application/json", temperature: 0 },
        },
      });
      if (!response.ok || json?.error) {
        if (json?.error?.message === "Richiesta annullata.") return;
        if (handleGeminiUiFailure({ response, json, model })) return;
        throw new Error(json?.error?.message || "Errore API riconoscimento prodotto");
      }

      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      let parsed = null;
      try {
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        const match = String(raw).match(/\{[\s\S]*\}/);
        if (match) {
          try {
            parsed = JSON.parse(match[0]);
          } catch {
            parsed = null;
          }
        }
      }

      const productName = String(
        parsed?.nome_prodotto ||
          parsed?.nome ||
          parsed?.prodotto ||
          "",
      )
        .replace(/[\n\r]+/g, " ")
        .trim();

      if (!productName) {
        setErrorModal({
          show: true,
          title: "Prodotto non riconosciuto",
          message: "Non sono riuscita a identificare il prodotto dalla foto. Prova con una foto piu nitida.",
        });
        return;
      }

      // Se la AI ha suggerito una categoria, la usiamo se non è già mappata
      const norm = productName.toLowerCase();
      let cat = categoryMap[norm] || mapCategory(parsed?.categoria);

      addItem(productName, parsed?.quantita || "", cat, [], autoCheckPhoto);

      // Se è presente un prezzo, gestiamo la registrazione economica
      if (parsed?.prezzo && saveProductPriceFromPhoto) {
        saveProductPriceFromPhoto({
          name: productName,
          price: parsed.prezzo,
          quantity: parsed.quantita
        });
      }
    } catch (err) {
      console.error("Errore riconoscimento prodotto da foto", err);
      setErrorModal({
        show: true,
        title: "Errore foto prodotto",
        message: "Errore durante l'analisi foto: " + (err?.message || "errore sconosciuto"),
      });
    } finally {
      setIsLoading(false);
    }
  }, [aiEnabled, apiKey, showApiKeyGuideModal, setShowSettings, setIsLoading, requestGeminiContent, handleGeminiUiFailure, setErrorModal, addSingleProductToList]);

  const processWithAI = useCallback(async (input, options = {}) => {
    console.log("[DEBUG] processWithAI chiamata", input);
    const query = input.trim();
    const forcedRecipeSource = options?.forcedRecipeSource || null;
    const forcedRecipeMode = options?.forcedRecipeMode || null;
    const skipHistoryAppend = options?.skipHistory === true;
    if (!query || isLoading) return;

    const low = query.toLowerCase();

    // COMANDI VELOCI (Voice / Fast Actions)
    // 1. Pulisci presi
    if (/^(?:pulisci|rimuovi|elimina|togli)\s+(?:i\s+)?presi\b/i.test(low)) {
      if (clearBoughtItems) clearBoughtItems();
      setTextInput("");
      return;
    }

    // 2. Riduci / Espandi reparti
    if (/^(?:riduci|chiudi|collassa)\s+(?:i\s+)?reparti\b/i.test(low)) {
      if (toggleGlobalCollapse) toggleGlobalCollapse(); // Se vogliamo forzare chiusura dovremmo avere parametro, ma toggle va bene se l'utente lo dice
      setTextInput("");
      return;
    }
    if (/^(?:espandi|apri)\s+(?:i\s+)?reparti\b/i.test(low)) {
      if (toggleGlobalCollapse) toggleGlobalCollapse();
      setTextInput("");
      return;
    }

    // 3. Utilizza il colore <colore>
    const colorMatch = low.match(/^(?:utilizza|usa|imposta|cambia|metti)\s+(?:il\s+)?colore\s+(\w+)\b/i);
    if (colorMatch) {
      const colorMap = {
        blu: "blue", azzurro: "blue",
        verde: "green",
        viola: "violet",
        arancio: "orange", arancione: "orange",
        rosso: "rose", rosa: "rose",
        bianco: "white",
        nero: "black"
      };
      const requestedColor = colorMap[colorMatch[1].toLowerCase()];
      if (requestedColor && setAccentColor) {
        setAccentColor(requestedColor);
        setTextInput("");
        return;
      }
    }

    // 4. Mostra la carta di <negozio> / Codice Lotteria / Codice Fiscale
    const lotteryMatch = low.match(/^(?:mostra|apri|fammi\s+vedere)\s+(?:il\s+)?codice\s+lotteria\b/i);
    if (lotteryMatch) {
      if (lotteryNumber && barcodeToSvgDataUrl && setExpandedActiveBarcode) {
        const src = barcodeToSvgDataUrl(lotteryNumber, "CODE128");
        setExpandedActiveBarcode({ key: "lottery", src, title: "Codice Lotteria" });
        if (setShowActiveCardsModal) setShowActiveCardsModal(true);
      } else {
        setModalTitle("Codice Lotteria non trovato");
        setModalContent("Non hai ancora configurato il tuo codice lotteria scontrini nelle impostazioni.");
        setShowModal(true);
      }
      setTextInput("");
      return;
    }

    const taxMatch = low.match(/^(?:mostra|apri|fammi\s+vedere)\s+(?:il\s+)?codice\s+fiscale\b/i);
    if (taxMatch) {
      if (taxCode && barcodeToSvgDataUrl && setExpandedActiveBarcode) {
        const src = barcodeToSvgDataUrl(taxCode, "CODE128");
        setExpandedActiveBarcode({ key: "taxcode", src, title: "Codice Fiscale" });
        if (setShowActiveCardsModal) setShowActiveCardsModal(true);
      } else {
        setModalTitle("Codice Fiscale non trovato");
        setModalContent("Non hai ancora configurato il tuo codice fiscale nelle impostazioni.");
        setShowModal(true);
      }
      setTextInput("");
      return;
    }

    const cardMatch = low.match(/^(?:mostra|apri|fammi\s+vedere|mostrami)\s+(?:la\s+)?carta\s+(?:fedelt[àa]\s+)?(?:di\s+|del\s+|della\s+)?(.+)$/i);
    if (cardMatch) {
      const storeName = cardMatch[1].trim();
      const foundCard = (selectableLoyaltyCards || []).find(c => 
        (c.name || "").toLowerCase().includes(storeName.toLowerCase())
      );
      if (foundCard && selectLoyaltyCardAndResetStore) {
        selectLoyaltyCardAndResetStore(foundCard.name);
        if (setShowActiveCardsModal) setShowActiveCardsModal(true);
        
        // Apertura automatica a tutto schermo (simula doppio click)
        if (foundCard.barcode && foundCard.barcodeFormat && barcodeToSvgDataUrl && setExpandedActiveBarcode) {
          const src = barcodeToSvgDataUrl(foundCard.barcode, foundCard.barcodeFormat);
          setExpandedActiveBarcode({ 
            key: foundCard.name, 
            src, 
            title: foundCard.name,
            barcode: foundCard.barcode,
            format: foundCard.barcodeFormat
          });
        }
        
        setTextInput("");
        return;
      } else {
        setModalTitle("Carta fedeltà non trovata");
        setModalContent(`Non ho trovato nessuna carta fedeltà associata a "${storeName}". Assicurati di averla registrata nella sezione "Carta Fedeltà".`);
        setShowModal(true);
        setTextInput("");
        return;
      }
    }

    if (!skipHistoryAppend) {
      setHistory((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), ts: Date.now(), text: query },
      ]);
    }

    if (!aiEnabled) {
      const itemsRaw = splitToItems(query);
      const isEvidentList = itemsRaw.length > 1 || /\s+e\s+/i.test(query);

      if (!isEvidentList && query.split(/\s+/).length > 3) {
        setConfirmConfig({
          show: true,
          title: "IA non attiva",
          message:
            "Senza l'uso dell'intelligenza artificiale non posso elaborare richieste o frasi complesse. Vuoi inserire comunque tutto il testo come un unico prodotto?",
          danger: false,
          onConfirm: () => {
            addSingleProductToList(query);
            setTextInput("");
            setConfirmConfig((prev) => ({ ...prev, show: false }));
          },
        });
        return;
      }

      const names = itemsRaw.map((n) => normalizeProductSpecificity(n));
      if (names.length > 0) {
        const toAsk = [];
        names.forEach((n) => {
          const norm = n.toLowerCase();
          const savedCat = categoryMap[norm];
          if (savedCat) {
            addItem(n, "", savedCat);
          } else {
            toAsk.push(n);
          }
        });
        if (toAsk.length > 0) {
          setPendingCategoryItems(toAsk);
          setCurrentPendingIndex(0);
          setCategoryWizardOpen(true);
        }
      }
      setTextInput("");
      return;
    }

    if (!apiKey || !apiKey.trim()) {
      showApiKeyGuideModal(false);
      setShowSettings(true);
      return;
    }

    setIsLoading(true);
    abortControllerRef.current = new AbortController();
    try {
      const textInput = query.trim();
      if (!textInput) return;

      const low = textInput.toLowerCase();
      const deleteKeywords =
        /\b(elimina|togli|cancella|rimuovi|butta|togliamo|togliete|tolgo|tolto|rimosso|cancellato|eliminato|buttare|buttato|leva|levare|leviamo|levo|sparire|scomparire|togliere|levato|spunt|spunta|spuntare|spuntato|fatto|preso|ho\s*(?:gia|già)?\s*(?:comprat(?:o|i)?|preso))\b/i;
      const deleteActionRegex =
        /^(?:elimina|togli|cancella|rimuovi|butta|leva|levare|togliere|spunta|spuntare|cancella|rimuovi|togliamo|leviamo|levo|tolgo|tolto|preso|fatto|comprato)\b/i;
      const recipeKeywords =
        /\b(ricetta|ingredienti|preparazione|procedimento|cottura|forno|mescola|recipe|ingredients|preparation|procedure|cooking|oven|mix|persone|pers)\b/;
      const genericTriggerRegex =
        /\b(ove|dove|stupisci|cosa|quando|perche|perché|quale|quali|quanti|proponi|suggerisci|consogli|consigli|qualche|idea|iee|opzioni|verifica|dimmi|pensi)\b/i;
      const isInterrogative =
        /\?/.test(textInput) ||
        /^\s*(chi|che|cosa|come|dove|quando|perche|perché|quale|quali|quanto|quanta|quanti|quante)\b/i.test(
          textInput,
        );

      const normalizeTextToken = (value) =>
        String(value || "")
          .toLowerCase()
          .trim()
          .replace(/\s+/g, " ");

      const queryNorm = normalizeTextToken(String(textInput || "").replace(/[.!?]/g, " "));
      const chunks = splitToItems(textInput).map((part) => normalizeTextToken(part));
      const knownProducts = Array.from(
        new Set([
          ...Object.keys(categoryMap || {}),
          ...(items || []).map((i) => i?.name),
          ...(copiedProducts || []),
        ]),
      )
        .map((name) => normalizeTextToken(name))
        .filter(Boolean);

      const hasKnownProductMention = knownProducts.some((name) => {
        if (!name) return false;
        if (queryNorm === name) return true;
        if (chunks.includes(name)) return true;
        return new RegExp(`(?:^|\\s|,|;)${escapeRegex(name)}(?:$|\\s|,|;)`, "i").test(queryNorm);
      });

      const looksLikeListBySeparators =
        /[,;\n]/.test(textInput) ||
        /,\s*$/.test(textInput) ||
        /\b[^\s,;]+\s+e\s+[^\s,;]+\b/i.test(textInput);

      const isSingleProductToken =
        chunks.length === 1 &&
        !isInterrogative &&
        !genericTriggerRegex.test(textInput) &&
        !deleteKeywords.test(low) &&
        !recipeKeywords.test(low);

      const shouldForceListBeforeAi =
        (hasKnownProductMention || isSingleProductToken) &&
        !isInterrogative &&
        !genericTriggerRegex.test(textInput) &&
        !deleteKeywords.test(low) &&
        !recipeKeywords.test(low) &&
        (looksLikeListBySeparators || chunks.length <= 3);

      let classification;

      if (shouldForceListBeforeAi) {
        classification = { categoria: "LISTA" };
        setClassificationLabel("LISTA");
        setShowClassifyToast(true);
      } else {
        let promptFile = "prompts/classify.txt";
        const fallbackClassify = `Sei un classificatore. Ricevi il testo: "{{textInput}}". Rispondi SOLO in JSON con una proprietà "categoria" il cui valore sia esattamente uno di: RICETTA, LISTA, ELIMINAZIONE, GENERICA.`;
        const classifyPromptTemplate = await loadPrompt(promptFile, fallbackClassify);
        const classifyPrompt = classifyPromptTemplate.replace("{{textInput}}", textInput);

        const { response: classifyResponse, json: classifyJson } = await requestGeminiContent({
          apiKey,
          taskType: "classify",
          signal: abortControllerRef.current.signal,
          body: {
            contents: [{ role: "user", parts: [{ text: classifyPrompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          },
        });
        if (!classifyResponse.ok || classifyJson?.error) {
          if (classifyJson?.error?.message === "Richiesta annullata.") return;
          const apiErrorMessage = String(classifyJson?.error?.message || "");
          const invalidKeyError = isAiInvalidKeyError(classifyResponse.status, apiErrorMessage);

          if (invalidKeyError) {
            showApiKeyGuideModal(true);
            setShowSettings(true);
            return;
          }

          throw new Error(classifyJson?.error?.message || "Errore API in classificazione");
        }

        let classifyText = classifyJson?.candidates?.[0]?.content?.parts?.[0]?.text;
        try {
          if (!classifyText) throw new Error("Empty classification response");
          const match = classifyText.match(/\{[^}]*\}/);
          if (match) {
            classification = JSON.parse(match[0]);
          } else {
            classification = JSON.parse(classifyText);
          }
          let catRaw =
            classification.categoria ||
            classification.category ||
            classification["categoría"] ||
            classification["catégorie"] ||
            classification["kategorie"];
          if (catRaw) {
            const map = {
              RICETTA: "RICETTA",
              RECIPE: "RICETTA",
              RECETA: "RICETTA",
              RECETTE: "RICETTA",
              REZEPT: "RICETTA",
              LISTA: "LISTA",
              LIST: "LISTA",
              LISTE: "LISTA",
              ELIMINAZIONE: "ELIMINAZIONE",
              DELETE: "ELIMINAZIONE",
              ELIMINAR: "ELIMINAZIONE",
              SUPPRESSION: "ELIMINAZIONE",
              LÖSCHEN: "ELIMINAZIONE",
              GENERICA: "GENERICA",
              GENERIC: "GENERICA",
              GENÉRICA: "GENERICA",
              GÉNÉRIQUE: "GENERICA",
              ALLGEMEIN: "GENERICA",
            };
            classification.categoria = map[(catRaw || "").toUpperCase()] || "GENERICA";
          }
        } catch (e) {
          if (deleteKeywords.test(low)) {
            classification = { categoria: "ELIMINAZIONE" };
          } else if (recipeKeywords.test(low)) {
            classification = { categoria: "RICETTA" };
          } else if (/[,\n]/.test(textInput) || textInput.split(/\s+/).length <= 6) {
            classification = { categoria: "LISTA" };
          } else {
            classification = { categoria: "GENERICA" };
          }
        }

        const label = classification?.categoria || "GENERICA";
        setClassificationLabel(label);
        setShowClassifyToast(true);
      }

      if (
        classification?.categoria !== "ELIMINAZIONE" &&
        deleteKeywords.test(low) &&
        !isInterrogative &&
        !genericTriggerRegex.test(textInput)
      ) {
        classification = { categoria: "ELIMINAZIONE" };
        setClassificationLabel("ELIMINAZIONE");
        setShowClassifyToast(true);
      }

      const hasGenericTriggerWord = genericTriggerRegex.test(textInput);
      if (hasGenericTriggerWord || isInterrogative) {
        classification = { categoria: "GENERICA" };
        setClassificationLabel("GENERICA");
        setShowClassifyToast(true);
      } else if (classification?.categoria !== "ELIMINAZIONE") {
        if (hasKnownProductMention) {
          if (classification?.categoria !== "RICETTA") {
            classification = { categoria: "LISTA" };
            setClassificationLabel("LISTA");
            setShowClassifyToast(true);
          }
        }
      }

      const label = classification?.categoria || "GENERICA";
      setClassificationLabel(label);
      setShowClassifyToast(true);

      switch (classification.categoria) {
        case "RICETTA": {
          if (aiEnabled) {
            // Estrazione automatica del numero di persone dalla query
            const peopleMatch = textInput.match(/\b(?:per|x)\s+(\d+)\s*(?:persone|pers|pax)?\b/i) || textInput.match(/\b(\d+)\s+(?:persone|pers|pax)\b/i);
            if (peopleMatch && setPeopleCount) {
              setPeopleCount(parseInt(peopleMatch[1], 10));
            }

            const requestedRecipeSource = forcedRecipeSource || (() => {
              const sourceText = textInput.toLowerCase();
              const sourceRules = [
                { regex: /giallo\s*zafferano|giallozafferano/, label: "GialloZafferano", domain: "giallozafferano.it" },
                { regex: /fatto\s*in\s*casa\s*da\s*benedetta|benedetta\s*rossi/, label: "Fatto in casa da Benedetta", domain: "fattoincasadabenedetta.it" },
                { regex: /cookaround/, label: "Cookaround", domain: "cookaround.com" },
                { regex: /misya/, label: "Misya", domain: "misya.info" },
                { regex: /allrecipes/, label: "Allrecipes", domain: "allrecipes.com" },
              ];
              return sourceRules.find((rule) => rule.regex.test(sourceText)) || null;
            })();

            const activeChannelsList = recipeChannels
              .filter(c => c.active)
              .map((c, i) => `${i + 1}. ${c.label} (${c.domain})`)
              .join(", ") || "Nessun canale attivo configurato";

            const sourceInstruction = requestedRecipeSource
              ? `VINCOLO FONTE ESPLICITA: L'utente ha chiesto specificamente ${requestedRecipeSource.label}. 
                 Cerca PRIORITARIAMENTE su ${requestedRecipeSource.domain}. 
                 Usa search_url: https://www.google.com/search?q={{query}}+site:${requestedRecipeSource.domain}`
              : `STRATEGIA FONTI PRIORITARIE: Non c'è una richiesta specifica, quindi segui RIGOROSAMENTE questo ordine di preferenza per trovare la ricetta:
                 
                 ${activeChannelsList}
                 
                 ISTRUZIONI:
                 1. Prova a trovare la ricetta partendo dal canale n.1, poi il n.2 e così via.
                 2. Dai molto più peso ai primi canali della lista.
                 3. In "search_url", genera un link di ricerca Google mirato al dominio della fonte che hai scelto (es. site:dominio.it).
                 4. Se trovi una corrispondenza affidabile in uno di questi canali, imposta "source_found": true e indica il nome del canale.
                 5. Se la ricetta non è presente in nessuno dei canali sopra, proponi una versione GENERICA di alta qualità, imposta "source_found": false e scrivi in "source_note" che la fonte originale non è stata trovata tra i canali preferiti.`;

            const catString = (Array.isArray(categoryOptions) && categoryOptions.length > 0)
              ? categoryOptions.join(", ")
              : "Frutta/Verdura, Frigorifero, Macelleria, Gastronomia, Pescheria, Forno/Panificati, Dispensa, Bevande, Casa/Igiene, Surgelati, Altro";

            const recipeModes = {
              it: {
                short: `Sei un esperto Chef. Rispondi SOLO in JSON: {\n  "source_found": true,\n  "source_note": "",\n  "add": [{"n": "nome", "q": "quantità", "c": "CATEGORIA"}],\n  "recipes": [{"title": "Titolo", "query": "chiave ricerca", "search_url": "https://...", "full_text": "procedimento breve, consigli essenziali...", "platform": "nome fonte"}],\n  "alternative_channels": [{"label": "Nome Canale", "domain": "dominio.it", "found": false}]\n}\nCATEGORIE DISPONIBILI: ${catString}.\nLa ricetta deve essere breve, chiara e con almeno un consiglio utile. Se l'utente specifica il numero di persone (es: "per 5 persone"), calcola RIGOROSAMENTE le dosi degli ingredienti sia in "add" che in "full_text" per quel numero esatto. In "alternative_channels" elenca gli altri canali tematici attivi che non hai usato.`,
                medium: `Sei un esperto Chef. Rispondi SOLO in JSON: {\n  "source_found": true,\n  "source_note": "",\n  "add": [{"n": "nome", "q": "quantità", "c": "CATEGORIA"}],\n  "recipes": [{"title": "Titolo", "query": "chiave ricerca", "search_url": "https://...", "full_text": "procedimento, consigli e tecniche di preparazione dettagliate...", "platform": "nome fonte"}],\n  "alternative_channels": [{"label": "Nome Canale", "domain": "dominio.it", "found": false}]\n}\nCATEGORIE DISPONIBILI: ${catString}.\nLa ricetta deve essere completa, includere consigli utili e tecniche di preparazione dettagliate. Se l'utente specifica il numero di persone (es: "per 5 persone"), calcola RIGOROSAMENTE le dosi degli ingredienti sia in "add" che in "full_text" per quel numero esatto. In "alternative_channels" elenca gli altri canali tematici attivi che non hai usato.`,
                full: `Sei un esperto Chef. Rispondi SOLO in JSON: {\n  "source_found": true,\n  "source_note": "",\n  "add": [{"n": "nome", "q": "quantità", "c": "CATEGORIA"}],\n  "recipes": [{"title": "Titolo", "query": "chiave ricerca", "search_url": "https://...", "full_text": "procedimento dettagliato, trucchi, varianti, errori comuni, tecniche professionali e curiosità...", "platform": "nome fonte"}],\n  "alternative_channels": [{"label": "Nome Canale", "domain": "dominio.it", "found": false}]\n}\nCATEGORIE DISPONIBILI: ${catString}.\nLa ricetta deve essere professionale, ricca di dettagli tecnici, varianti creative, storia del piatto e trucchi da chef. Se l'utente specifica il numero di persone (es: "per 5 persone"), calcola RIGOROSAMENTE le dosi degli ingredienti sia in "add" che in "full_text" per quel numero esatto. In "alternative_channels" elenca gli altri canali tematici attivi che non hai usato.`,
              }
            };
            const currentRecipeMode = recipeModes.it[forcedRecipeMode || recipeMode] || recipeModes.it.medium;

            const finalRecipePrompt = `${currentRecipeMode}\n\n${sourceInstruction}\n\nRichiesta: "${textInput}"`;
            
            const { response: recipeResponse, json: recipeJson, model: recipeModel } = await requestGeminiContent({
              apiKey,
              taskType: "recipe",
              signal: abortControllerRef.current.signal,
              body: {
                contents: [{ role: "user", parts: [{ text: finalRecipePrompt }] }],
                generationConfig: { responseMimeType: "application/json" },
              },
            });

            if (!recipeResponse.ok || recipeJson?.error) {
              if (recipeJson?.error?.message === "Richiesta annullata.") return;
              if (handleGeminiUiFailure({ response: recipeResponse, json: recipeJson, model: recipeModel })) return;
              showEmptyResponseBadge();
              return;
            }

            const recipeText = recipeJson?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (recipeText) {
              try {
                let data = JSON.parse(recipeText);
                
                // Arricchiamo il JSON con info sul canale selezionato se non presenti
                if (!data.selected_channel) {
                  if (data.source_found) {
                    data.selected_channel = {
                      label: data.recipes?.[0]?.platform || requestedRecipeSource?.label || "Fonte esterna",
                      domain: requestedRecipeSource?.domain || "",
                      found: true
                    };
                  } else if (requestedRecipeSource) {
                    data.selected_channel = {
                      ...requestedRecipeSource,
                      found: false
                    };
                  }
                }

                data.used_recipe_mode = forcedRecipeMode || recipeMode;
                data.original_input = textInput;

                setPendingRecipeAdd(data);
                setRecipeTitle(data.recipes?.[0]?.title || "Ricetta");
                setTempRecipeData(data);
                setShowRecipeConfirmModal(true);
              } catch (e) {
                console.error("Recipe parse error", e);
                showEmptyResponseBadge();
              }
            } else {
              showEmptyResponseBadge();
            }
          }
          break;
        }

        case "LISTA": {
          const promptFile = "prompts/list.txt";
          const fallbackList = `Analizza il testo fornito ed estrai una lista di prodotti da aggiungere alla spesa.
Rispondi ESCLUSIVAMENTE con un oggetto JSON nel formato:
{
  "add": [
    {"n": "Nome Prodotto", "q": "quantità/nota", "c": "CATEGORIA"}
  ]
}
CATEGORIE DISPONIBILI (USA ESATTAMENTE QUESTE):
Frutta/Verdura, Frigorifero, Macelleria, Gastronomia, Pescheria, Forno/Panificati, Dispensa, Bevande, Casa/Igiene, Surgelati, Altro.

INPUT: {{textInput}}`;

          const listPromptTemplate = await loadPrompt(promptFile, fallbackList);
          let listPrompt = listPromptTemplate.replace("{{textInput}}", textInput);
          
          if (Array.isArray(categoryOptions) && categoryOptions.length > 0) {
            const catString = categoryOptions.join(", ");
            listPrompt = listPrompt.replace(/CATEGORIE DISPONIBILI \(USA ESATTAMENTE QUESTE\):[\s\S]*?ESEMPI:/, 
              `CATEGORIE DISPONIBILI (USA ESATTAMENTE QUESTE):\n${catString}\n\nESEMPI:`);
          }

          const { response: listResponse, json: listJson, model: listModel } = await requestGeminiContent({
            apiKey,
            taskType: "list",
            signal: abortControllerRef.current.signal,
            body: {
              contents: [{ role: "user", parts: [{ text: listPrompt }] }],
              generationConfig: { responseMimeType: "application/json" },
            },
          });

          if (!listResponse.ok || listJson?.error) {
            if (listJson?.error?.message === "Richiesta annullata.") return;
            if (handleGeminiUiFailure({ response: listResponse, json: listJson, model: listModel })) return;
            showEmptyResponseBadge();
            return;
          }

          const listText = listJson?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (listText) {
            try {
              const data = JSON.parse(listText);
              if (data.add && Array.isArray(data.add)) {
                data.add.forEach((i) => {
                  const aiFullCombined = (i.n + (i.q ? " " + i.q : "")).toLowerCase().trim();
                  const aiNameNorm = (i.n || "").toLowerCase().trim();
                  
                  // Se l'utente ha salvato questo prodotto a mano in precedenza, non lasciamo che la normalizzazione lo rompa
                  if (manualNames?.has(aiFullCombined)) {
                    addItem(aiFullCombined, "", mapCategory(i.c));
                  } else if (manualNames?.has(aiNameNorm)) {
                    addItem(i.n, i.q, mapCategory(i.c));
                  } else {
                    const parsed = normalizeListItemIdentity(i.n, i.q);
                    addItem(parsed.name, parsed.note, mapCategory(i.c));
                  }
                });
              }
            } catch (e) {
              console.error("List parse error", e);
              showEmptyResponseBadge();
            }
          } else {
            showEmptyResponseBadge();
          }
          break;
        }

        case "ELIMINAZIONE": {
          setModalTitle("Cancellazione prodotti");
          setModalContent(
            "Per gestire i prodotti nella lista puoi usare due modalità manuali:\n\n" +
            "1. **Segnalare come preso**: usa la spunta a sinistra del prodotto per indicare che lo hai già acquistato.\n" +
            "2. **Rimuovere completamente**: usa la funzione di cancellazione (icona cestino) nei tre puntini a destra del prodotto per toglierlo definitivamente dalla lista."
          );
          setShowModal(true);
          break;
        }

        case "GENERICA":
        default: {
          await callGenericFallback(textInput, apiKey, options?.context);
          break;
        }
      }
      setTextInput("");
    } catch (err) {
      console.error("Errore processWithAI", err);
      showEmptyResponseBadge();
    } finally {
      setIsLoading(false);
      setShowClassifyToast(false);
    }
  }, [isLoading, aiEnabled, apiKey, items, categoryMap, addItem, copiedProducts, setIsLoading, setHistory, setItems, rememberProducts, setPendingCategoryItems, setCurrentPendingIndex, setCategoryWizardOpen, setTextInput, showApiKeyGuideModal, setShowSettings, requestGeminiContent, handleGeminiUiFailure, showEmptyResponseBadge, callGenericFallback, setShowModal, setModalContent, setModalTitle, setClassificationLabel, setShowClassifyToast, recipeChannels, setPendingRecipeAdd, setShowRecipeConfirmModal, setTempRecipeData, setRecipeTitle, categoryOptions, toggleItemBought]);

  const suggestCategoryIcon = useCallback(async (categoryName) => {
    if (!categoryName || !aiEnabled || !apiKey) return null;
    try {
      const prompt = `Suggerisci una singola emoji (solo il carattere emoji) che rappresenti meglio il reparto spesa denominato: "${categoryName}". Rispondi SOLO con l'emoji. Se non sei sicuro usa 📁.`;
      const { response, json } = await requestGeminiContent({
        apiKey,
        taskType: "emoji",
        body: {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 5 },
        },
      });
      if (!response.ok || json?.error) return null;
      const emoji = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      return emoji || null;
    } catch (err) {
      console.error("Errore suggerimento emoji", err);
      return null;
    }
  }, [aiEnabled, apiKey, requestGeminiContent]);

  const reassignProducts = useCallback(async (productNames, availableCategories) => {
    if (!productNames?.length || !availableCategories?.length || !aiEnabled || !apiKey) return {};
    try {
      const prompt = `Riasegna i seguenti prodotti ai reparti disponibili elencati. Usa la logica deduttiva. Se un prodotto non ha un reparto adatto tra quelli elencati, assegnalo a "Altro".
      Prodotti da riassegnare: ${productNames.join(", ")}
      Reparti disponibili: ${availableCategories.join(", ")}
      
      Rispondi SOLO con un oggetto JSON dove le chiavi sono i nomi dei prodotti e i valori sono i nomi dei reparti scelti.`;
      
      const { response, json } = await requestGeminiContent({
        apiKey,
        taskType: "reassign",
        body: {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
        },
      });
      
      if (!response.ok || json?.error) return {};
      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        return match ? JSON.parse(match[0]) : JSON.parse(raw);
      } catch {
        return {};
      }
    } catch (err) {
      console.error("Errore riassegnazione prodotti", err);
      return {};
    }
  }, [aiEnabled, apiKey, requestGeminiContent]);

  return {
    processWithAI,
    identifyProductFromPhoto,
    cancelAiProcessing,
    addSingleProductToList,
    suggestCategoryIcon,
    reassignProducts
  };
};
