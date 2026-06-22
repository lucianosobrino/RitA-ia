import { useCallback, useRef } from 'react';
import { 
  fileToBase64Data, 
  fileToResizedDataUrl 
} from '../utils/fileUtils';

export const useAiProcessor = ({
  isLoading,
  setIsLoading,
  setHistory,
  aiEnabled,
  apiKey,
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
  setAutoClose,
  setHideSaveButton,
  setErrorModal,
  setAccentColor,
  setThemeMode,
  speak,
  voiceEnabled,
  mezzi,
  toggleParcheggio,
  updateMezzoPhoto,
  autoVoiceResponse,
  findVehicleMode,
  appendAiDiagnosticEntry,
  parkingApps,
  handleOpenParkingApp,
  parkingPreferences,
  getAreaKey,
  defaultMezzoId,
}) => {
  const abortControllerRef = useRef(null);

  const getAddressFromCoords = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
        headers: {
          'User-Agent': 'RitA-Parking-App/1.0'
        }
      });
      const data = await response.json();
      return data.display_name || "Indirizzo non trovato";
    } catch (e) {
      console.error("Errore reverse geocoding", e);
      return "Errore nel recupero dell'indirizzo";
    }
  };

  const cancelAiProcessing = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  }, [setIsLoading]);

  const savePositionFromPhoto = useCallback(async (file) => {
    if (!file) return;
    if (!aiEnabled) {
      // Manual fallback if AI disabled - just log that we have a photo
      console.log("Foto ricevuta, IA disattivata.");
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
      const resizedDataUrl = await fileToResizedDataUrl(file, 1400, 0.82);
      const base64 = String(resizedDataUrl || "").includes(",")
        ? String(resizedDataUrl).split(",")[1]
        : await fileToBase64Data(file);
      const mimeTypeMatch = String(resizedDataUrl || "").match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
      const mimeType = mimeTypeMatch?.[1] || file.type || "image/jpeg";

      const prompt = [
        "Sei RitA (Ritrova la mia Auto), un'assistente esperta nell'aiutare l'utente a ricordare dove ha parcheggiato.",
        "Analizza questa foto per estrarre dettagli utili sul parcheggio (numeri di posto, colori di pilastri, nomi di vie, segnali particolari).",
        "",
        "Rispondi ESCLUSIVAMENTE con un JSON valido.",
        "Formato obbligatorio:",
        "{",
        '  "descrizione": "Dettagli rilevati nel parcheggio (es: Settore B, Piano -1, vicino all\'uscita)",',
        '  "punti_riferimento": ["riferimento 1", "riferimento 2"]',
        "}",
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
        throw new Error(json?.error?.message || "Errore API visione");
      }

      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      let parsed = null;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const match = String(raw).match(/\{[\s\S]*\}/);
        parsed = match ? JSON.parse(match[0]) : null;
      }

      if (parsed?.descrizione) {
        // Se c'è almeno un mezzo, eseguiamo l'azione automatica di parcheggio e salvataggio foto
        if (mezzi && mezzi.length > 0) {
          // Selezioniamo il mezzo: quello di default se presente, altrimenti il primo
          let targetMezzo = mezzi[0];
          if (defaultMezzoId) {
            const foundDefault = mezzi.find(m => String(m.id) === String(defaultMezzoId));
            if (foundDefault) targetMezzo = foundDefault;
          }
          
          // Se non è parcheggiato, lo parcheggiamo
          if (!targetMezzo.isParked) {
            toggleParcheggio(targetMezzo.id);
          }
          
          // Salviamo la fotografia come promemoria del parcheggio
          if (updateMezzoPhoto) {
            updateMezzoPhoto(targetMezzo.id, resizedDataUrl);
          }

          setModalTitle("Parcheggio Documentato");
          setModalContent(`RitA ha parcheggiato la tua ${targetMezzo.modello} e salvato la foto.\n\nDettagli rilevati:\n${parsed.descrizione}`);
        } else {
          setModalTitle("Parcheggio Analizzato");
          setModalContent(`RitA ha rilevato:\n${parsed.descrizione}\n\nPosizione GPS salvata.`);
        }
        setShowModal(true);
      } else {
        setErrorModal({
          show: true,
          title: "Analisi fallita",
          message: "Non sono riuscita a trovare dettagli chiari in questa foto. Ho comunque salvato la posizione GPS.",
        });
      }
    } catch (err) {
      console.error("Errore analisi foto", err);
      setErrorModal({
        show: true,
        title: "Errore foto",
        message: "Errore durante l'analisi: " + (err?.message || "riprova più tardi"),
      });
    } finally {
      setIsLoading(false);
    }
  }, [aiEnabled, apiKey, showApiKeyGuideModal, setShowSettings, setIsLoading, requestGeminiContent, handleGeminiUiFailure, setErrorModal, setShowModal, setModalContent, setModalTitle]);

  const processWithAI = useCallback(async (input, options = {}) => {
    const query = input.trim();
    if (!query || isLoading) return;

    const low = query.toLowerCase();

    // COMANDI VELOCI
    // Cambia colore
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

    // Modalità Scura / Chiara
    if (low.includes("modalità scura") || low.includes("tema scuro") || low.includes("colore nero")) {
      if (setThemeMode) setThemeMode("dark");
      setTextInput("");
      return;
    }
    if (low.includes("modalità chiara") || low.includes("tema chiaro") || low.includes("colore bianco")) {
      if (setThemeMode) setThemeMode("light");
      setTextInput("");
      return;
    }

    // Aggiunta alla cronologia
    setHistory((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), ts: Date.now(), text: query },
    ]);

    console.log("processWithAI check:", { aiEnabled, hasKey: !!apiKey });

    if (!aiEnabled || !apiKey) {
      setModalTitle("RitA");
      setModalContent(!apiKey 
        ? "Per usare l'assistente devi prima inserire la tua chiave Gemini nelle impostazioni IA." 
        : "L'assistente IA è attualmente disattivato. Puoi attivarlo nelle impostazioni IA.");
      setShowModal(true);
      setTextInput("");
      return;
    }

    setIsLoading(true);
    if (appendAiDiagnosticEntry) {
      appendAiDiagnosticEntry({
        phase: "request",
        type: "processWithAI",
        query,
        aiEnabled: true,
        isVoice: !!options.isVoice
      });
    }

    try {
      const result = await callGenericFallback(query, apiKey, { mezzi, defaultMezzoId });
      
      if (appendAiDiagnosticEntry) {
        appendAiDiagnosticEntry({
          phase: "response",
          type: "processWithAI",
          query,
          result: result
        });
      }

      if (result) {
        const { action, mezzoId, text } = result;
        
        let actionExecuted = false;
        if (action === "PARK_VEHICLE" && mezzoId) {
          const mezzo = mezzi.find(m => String(m.id) === String(mezzoId));
          if (mezzo) {
            if (mezzo.isParked === false || mezzo.isParked === undefined) {
              toggleParcheggio(mezzoId);
              actionExecuted = true;
            } else {
              actionExecuted = true; 
            }
          }
        } else if (action === "UNPARK_VEHICLE" && mezzoId) {
          const mezzo = mezzi.find(m => String(m.id) === String(mezzoId));
          if (mezzo) {
            if (mezzo.isParked === true) {
              toggleParcheggio(mezzoId);
              actionExecuted = true;
            } else {
              actionExecuted = true;
            }
          }
        } else if (action === "FIND_VEHICLE" && mezzoId) {
          const mezzo = mezzi.find(m => String(m.id) === String(mezzoId));
          if (mezzo && mezzo.lastPos) {
            const { lat, lng } = mezzo.lastPos;
            if (findVehicleMode === 'map') {
              const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`;
              window.open(url, "_blank");
              actionExecuted = true;
            } else {
              const address = await getAddressFromCoords(lat, lng);
              const responses = [
                `Il tuo mezzo si trova qui: ${address}`,
                `Ho trovato la posizione: ${address}`,
                `Ecco dove si trova: ${address}`
              ];
              const randomRes = responses[Math.floor(Math.random() * responses.length)];
              setModalContent(randomRes);
              if (autoVoiceResponse && speak) speak(randomRes);
              actionExecuted = true;
            }
          }
        } else if (action === "PAY_PARKING" && mezzoId) {
          const mezzo = mezzi.find(m => String(m.id) === String(mezzoId));
          if (mezzo && mezzo.lastPos) {
            const areaKey = getAreaKey(mezzo.lastPos);
            const preferredAppId = areaKey ? parkingPreferences[areaKey] : null;
            
            // Troviamo l'app da aprire: preferita di zona > prima app abilitata
            let appToOpen = null;
            const { PARKING_APPS } = await import("../utils/parkingApps");
            const enabledApps = PARKING_APPS.filter(a => parkingApps[a.id]);
            
            if (preferredAppId && parkingApps[preferredAppId]) {
              appToOpen = PARKING_APPS.find(a => a.id === preferredAppId);
            } else if (enabledApps.length > 0) {
              appToOpen = enabledApps[0];
            }

            if (appToOpen) {
              handleOpenParkingApp(appToOpen.id, appToOpen.pkg);
              actionExecuted = true;
            } else {
              // Nessuna app configurata o disponibile
              setModalContent("Non hai ancora configurato nessuna app per il pagamento del parcheggio nelle impostazioni.");
              if (autoVoiceResponse && speak) speak("Non hai configurato nessuna app di pagamento.");
              actionExecuted = true;
            }
          } else {
            setModalContent("Non ho trovato una posizione di parcheggio attiva per questo mezzo.");
            if (autoVoiceResponse && speak) speak("Non trovo un parcheggio attivo.");
            actionExecuted = true;
          }
        }

        if (actionExecuted) {
          if (setAutoClose) setAutoClose(true);
        }
        
        // Nascondi sempre il tasto salvataggio per i comandi IA
        if (setHideSaveButton) setHideSaveButton(true);

        setModalTitle("RitA");
        if (action === "FIND_VEHICLE" && findVehicleMode === 'address') {
          // Mantieni il contenuto dell'indirizzo impostato sopra
        } else {
          setModalContent(text);
        }
        setShowModal(true);
        
        // Risposta vocale automatica se abilitata e se l'input era vocale (o sempre?)
        // L'utente chiede: "abilitare o disabilitare le risposte vocali automatiche alle richieste inviate vocalmente"
        // In useSpeechRecognition, processWithAI viene chiamata con options = { isVoice: true }
        if (autoVoiceResponse && options.isVoice && speak) {
          if (action === "FIND_VEHICLE" && findVehicleMode === 'address') {
             // Già parlato sopra
          } else {
             speak(text);
          }
        }
      }
      setTextInput("");
    } catch (e) {
      console.error("Errore processWithAI", e);
      showEmptyResponseBadge();
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, aiEnabled, apiKey, setAccentColor, setThemeMode, setHistory, setTextInput, setShowModal, setModalContent, setModalTitle, callGenericFallback, showEmptyResponseBadge, setIsLoading]);

  return {
    savePositionFromPhoto,
    processWithAI,
    cancelAiProcessing,
  };
};
