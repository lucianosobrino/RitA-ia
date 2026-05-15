import React, { useRef, useState, useEffect } from "react";
import ReactDOM from "react-dom";
import { saveReceiptPhotoToDb, listAllPhotos, updatePhotoStatus, deleteReceiptPhotoFromDb } from "../../utils/photoDb";
import { fileToResizedDataUrl } from "../../utils/fileUtils";

const PricesModal = ({ 
  show, 
  onClose, 
  modalTopIconButtonClass,
  aiEnabled,
  apiKey,
  requestGeminiContent,
  appendAiDiagnosticEntry,
  userStores,
  priceRecords,
  setPriceRecords,
  registerProduct,
  handleGeminiUiFailure,
  formatEuroAmount,
  renderModalCloseButton,
  setShowAnalysisResultModal,
  setAnalysisResultData,
  isAnalysisModalOpen,
  activeShoppingStore,
  caller,
  setCaller,
  categoryOptions,
  setConfirmConfig,
  setErrorModal
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzingPhoto, setAnalyzingPhoto] = useState(null);
  const [showStopButton, setShowStopButton] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0); // 0: idle, 1: tipo, 2: contenuti, 3: negozio, 4: prodotti
  const [view, setView] = useState("menu"); // "menu" o "elabora"
  const [photos, setPhotos] = useState([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
  const [zoomedPhoto, setZoomedPhoto] = useState(null);
  const [photoDimensions, setPhotoDimensions] = useState({}); // { [photoId]: { w, h } }
  
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const stopTimerRef = useRef(null);

  useEffect(() => {
    if (show) {
      if (!isAnalysisModalOpen) {
        setView("menu");
        loadPhotos();
      }
    }
  }, [show, isAnalysisModalOpen]);

  useEffect(() => {
    if (show && view === "elabora") {
      loadPhotos();
    }
  }, [show, view]);

  const loadPhotos = async () => {
    setIsLoadingPhotos(true);
    try {
      const allPhotos = await listAllPhotos();
      const sorted = allPhotos.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      setPhotos(sorted);
      
      // Carichiamo le dimensioni per la corretta visualizzazione (rotazione se orizzontali)
      sorted.forEach(p => {
        if (!photoDimensions[p.id]) {
          const img = new Image();
          img.onload = () => {
            setPhotoDimensions(prev => ({
              ...prev,
              [p.id]: { w: img.width, h: img.height }
            }));
          };
          img.src = p.dataUrl;
        }
      });
    } catch (error) {
      console.error("Errore caricamento foto:", error);
    } finally {
      setIsLoadingPhotos(false);
    }
  };

  const handleDeletePhoto = async (photoId) => {
    const photo = photos.find(p => p.id === photoId);
    const typeLabel = photo?.imageType === 'scontrino' ? "Scontrino" : (photo?.imageType === 'scaffale' ? "Scaffale" : "Riga");
    
    setConfirmConfig({
      show: true,
      title: `Elimina ${typeLabel}`,
      message: `Sei sicuro di voler eliminare definitivamente questo ${typeLabel.toLowerCase()} e tutti i dati estratti?`,
      danger: true,
      onConfirm: async () => {
        try {
          await deleteReceiptPhotoFromDb(photoId);
          await loadPhotos();
          setConfirmConfig(prev => ({ ...prev, show: false }));
        } catch (error) {
          console.error("Errore eliminazione foto:", error);
          setErrorModal({ show: true, title: "Errore", message: "Errore durante l'eliminazione." });
        }
      }
    });
  };

  if (!show) return null;

  const handleCapture = async (e, source) => {
    const file = e.target?.files?.[0];
    if (!file) return;

    setIsSaving(true);
    try {
      const resizedDataUrl = await fileToResizedDataUrl(file, 1600, 0.85);
      const timestamp = Date.now();
      const recordId = `manual_img_${timestamp}`;
      await saveReceiptPhotoToDb(recordId, resizedDataUrl, { 
        type: "image", 
        processed: false,
        source: source // "camera" o "gallery"
      });
      console.log(`[DEBUG] Immagine salvata con ID: ${recordId}`);
      await loadPhotos();
    } catch (error) {
      console.error(`Errore durante il salvataggio:`, error);
      setErrorModal({ show: true, title: "Errore", message: "Errore durante il salvataggio della foto." });
    } finally {
      setIsSaving(false);
      if (e.target) e.target.value = "";
    }
  };

  const handleStopProcessing = async (photo) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    
    // Segnamo come parziale
    await updatePhotoStatus(photo.id, { partial: true });
    await loadPhotos();
    
    setIsAnalyzing(false);
    setAnalysisStep(0);
    setShowStopButton(false);
  };

  const analyzeImage = async (photo) => {
    if (!aiEnabled || !apiKey) return;
    setIsAnalyzing(true);
    setAnalyzingPhoto(photo);
    setShowStopButton(false);
    setAnalysisStep(1); // Riconoscimento tipo immagine
    
    let stepTimer1, stepTimer2, stepTimer3;
    abortControllerRef.current = new AbortController();

    // Mostra il pulsante di blocco dopo 2.5 secondi
    stopTimerRef.current = setTimeout(() => {
      setShowStopButton(true);
    }, 2500);

    try {
      // Simuliamo l'avanzamento dei primi step mentre prepariamo i dati
      stepTimer1 = setTimeout(() => setAnalysisStep(2), 1500); // Identificazione contenuti
      stepTimer2 = setTimeout(() => setAnalysisStep(3), 3500); // Registro negozio/orario
      stepTimer3 = setTimeout(() => setAnalysisStep(4), 5500); // Registro singoli prodotti

      const base64 = photo.dataUrl.split(",")[1];
      const mimeType = photo.dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/)?.[1] || "image/jpeg";
      
      const prompt = [
        "Sei un assistente esperto nell'analisi di scontrini e cartellini dei prezzi di supermercati italiani.",
        "Analizza l'immagine fornita.",
        "",
        "1. Determina se l'immagine è uno scontrino o una foto di prodotto/scaffale.",
        "",
        "Se l'immagine è uno scontrino:",
        "1. Identifica il nome del supermercato.",
        "2. Identifica l'indirizzo del supermercato (via, città), se presente.",
        "3. Identifica data e ora dello scontrino (Formato: YYYY-MM-DD e HH:mm).",
        "4. Identifica il totale complessivo.",
        "5. Per ogni prodotto elencato, estrai:",
        "   - descrizione_originale: il testo esatto riportato nello scontrino.",
        "   - prodotto: interpretazione parlante del prodotto (Marca + Tipo + Variante).",
        "   - prezzo: prezzo totale della riga (numero).",
        "   - quantita: valore numerico se presente (es: 2, 0.500), altrimenti 1.",
        "   - unita_misura: pz, kg, lt, gr, etc.",
        "   - prezzo_unitario: calcola prezzo / quantita.",
        `   - tipologia_prodotto: reparto della spesa. USA RIGOROSAMENTE uno di questi: ${categoryOptions?.join(", ") || "Frutta/Verdura, Frigorifero, Macelleria, Gastronomia, Pescheria, Forno/Panificati, Dispensa, Bevande, Casa/Igiene, Surgelati, Altro"}.`,
        "",
        "Se l'immagine è una foto di prodotto/scaffale:",
        "1. Identifica ogni prodotto visibile e il relativo prezzo dai cartellini o dalle confezioni.",
        "2. Estrai per ciascuno:",
        "   - descrizione_originale: il testo principale sul cartellino o confezione.",
        "   - prodotto: nome completo (Marca + Tipo + Variante).",
        "   - prezzo: the prezzo esposto.",
        "   - quantita: il peso o volume indicato sul cartellino/confezione (es: 500gr, 1lt).",
        "   - unita_misura: pz, kg, lt, gr, etc.",
        "   - prezzo_unitario: il prezzo per unità di misura (spesso scritto piccolo sul cartellino).",
        `   - tipologia_prodotto: reparto della spesa. USA RIGOROSAMENTE uno di questi: ${categoryOptions?.join(", ") || "Frutta/Verdura, Frigorifero, Macelleria, Gastronomia, Pescheria, Forno/Panificati, Dispensa, Bevande, Casa/Igiene, Surgelati, Altro"}.`,
        "3. Usa lo stesso schema degli items sopra, lasciando null i dati specifici dello scontrino (totale, data ora scontrino).",
        "",
        "Rispondi ESCLUSIVAMENTE con un JSON valido nel seguente formato:",
        "{",
        "  \"isReceipt\": true/false,",
        "  \"tipologia_immagine\": \"scontrino\" | \"scaffale\" | \"prodotto\",",
        "  \"supermarketName\": \"string\",",
        "  \"supermarketAddress\": \"string\",",
        "  \"date\": \"YYYY-MM-DD\",",
        "  \"time\": \"HH:mm\",",
        "  \"totalAmount\": 0.00,",
        "  \"items\": [",
        "    {",
        "      \"descrizione_originale\": \"string\",",
        "      \"prodotto\": \"string\",",
        "      \"prezzo\": 0.00,",
        "      \"quantita\": 0.00,",
        "      \"unita_misura\": \"string\",",
        "      \"prezzo_unitario\": 0.00,",
        "      \"tipologia_prodotto\": \"string\"",
        "    }",
        "  ]",
        "}"
      ].join("\n");

      const { response, json } = await requestGeminiContent({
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

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      setAnalysisStep(4);

      if (!response.ok || json?.error) {
        if (json?.error?.message === "Richiesta annullata.") return;
        if (handleGeminiUiFailure({ response, json })) return;
        throw new Error(json?.error?.message || "Errore API analisi immagine");
      }

      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      let parsed = null;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
      }

      if (parsed) {
        // Se l'immagine viene dalla galleria, NON assegniamo il supermercato attivo automaticamente
        const isGallery = photo.source === "gallery";
        
        // Determiniamo il tipo per salvarlo nel DB
        let imageType = String(parsed.tipologia_immagine || "").toLowerCase();
        if (!["scontrino", "scaffale", "prodotto"].includes(imageType)) {
          if (parsed.isReceipt) imageType = "scontrino";
          else imageType = "prodotto";
        }
        
        await updatePhotoStatus(photo.id, { imageType, rawAnalysis: parsed, partial: false });
        
        // Registriamo il successo per le statistiche d'uso
        if (appendAiDiagnosticEntry) {
          appendAiDiagnosticEntry({
            phase: "success",
            taskType: "vision",
            imageType: imageType, // 'scontrino' o 'scaffale'
            itemCount: Array.isArray(parsed.items) ? parsed.items.length : 0
          });
        }

        await loadPhotos(); // Ricarichiamo per vedere il tipo aggiornato nella lista

        setAnalysisResultData({
          ...parsed,
          photoId: photo.id,
          photoDataUrl: photo.dataUrl,
          rawAnalysis: parsed,
          // Se l'IA non ha trovato il supermercato, o se è una foto generica, prendiamo quello attivo solo se scattata ora
          supermarketName: parsed.supermarketName || (!isGallery ? activeShoppingStore?.name : "") || "",
          supermarketAddress: parsed.supermarketAddress || (!isGallery ? activeShoppingStore?.address : "") || ""
        });
        setShowAnalysisResultModal(true);
      }
    } catch (error) {
      console.error("Errore durante l'analisi dell'immagine:", error);
      setErrorModal({ show: true, title: "Errore Analisi", message: "Errore durante l'analisi dell'immagine: " + error.message });
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      setIsAnalyzing(false);
      setAnalyzingPhoto(null);
      setAnalysisStep(0);
      setShowStopButton(false);
    }
  };

  const handleRun = async (photo) => {
    await analyzeImage(photo);
  };

  const handleEdit = async (photo) => {
    // Il pulsante matita deve consentire una nuova elaborazione (rielabora)
    await analyzeImage(photo);
  };

  const renderMenu = () => {
    const totalPhotos = photos.length;
    const processedPhotos = photos.filter(p => p.processed).length;
    const pendingPhotos = totalPhotos - processedPhotos;

    return (
      <div className="space-y-3 py-2">
        {caller !== "settings" && (
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="text-[9px] font-black text-slate-800 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <span>📷</span> Acquisisci Immagine
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button 
                disabled={isSaving}
                onClick={() => cameraInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border border-slate-200 active:scale-95 transition-all hover:bg-blue-50"
              >
                <span className="text-2xl">📸</span>
                <span className="text-[10px] font-black uppercase text-slate-600 mt-2 tracking-wide">Fotocamera</span>
              </button>
              <button 
                disabled={isSaving}
                onClick={() => galleryInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border border-slate-200 active:scale-95 transition-all hover:bg-blue-50"
              >
                <span className="text-2xl">📁</span>
                <span className="text-[10px] font-black uppercase text-slate-600 mt-2 tracking-wide">Galleria</span>
              </button>
            </div>
            <div className="mt-3 text-[10px] text-slate-500 font-semibold leading-relaxed text-center px-2">
              Scatta una foto o scegli un'immagine dalla galleria. L'IA riconoscerà automaticamente se si tratta di uno scontrino, un prodotto o uno scaffale.
            </div>
          </div>
        )}

        {caller !== "shopping-list" && (
          <div className="space-y-2">
            <button className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-left hover:bg-blue-50 transition-all flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-wide text-slate-700">Prezzi Rilevati</div>
                <div className="text-[9px] font-semibold text-slate-500 mt-0.5">Visualizza lo storico dei prezzi estratti dalle immagini.</div>
              </div>
              <span className="text-slate-300 text-lg">›</span>
            </button>

            <button 
              onClick={() => setView("elabora")}
              className="w-full p-3 bg-blue-50 rounded-xl border border-blue-100 text-left hover:bg-blue-100 transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-[10px] font-black uppercase tracking-wide text-blue-700 flex items-center gap-2">
                  Elabora Immagine
                  {totalPhotos > 0 && (
                    <span className="px-1.5 py-0.5 bg-blue-600 text-white text-[8px] rounded-full">
                      {totalPhotos}
                    </span>
                  )}
                </div>
                <div className="text-[9px] font-semibold text-blue-600/70 mt-0.5">
                  {totalPhotos === 0 
                    ? "Analizza le immagini salvate per estrarre nuovi dati."
                    : `${processedPhotos} elaborate, ${pendingPhotos} da elaborare.`
                  }
                </div>
              </div>
              <span className="text-blue-300 text-lg">›</span>
            </button>
          </div>
        )}

        {isSaving && (
          <div className="text-center mt-2 p-2 bg-blue-50 rounded-lg border border-blue-100 animate-pulse">
            <p className="text-[9px] font-black uppercase text-blue-600">Salvataggio in corso...</p>
          </div>
        )}
      </div>
    );
  };

  const renderElabora = () => (
    <div className="flex flex-col h-full">
      {zoomedPhoto && ReactDOM.createPortal(
        <div 
          className="fixed inset-0 z-[var(--z-modal-confirm,4000000)] bg-black/95 flex items-center justify-center p-4 cursor-zoom-out"
          onDoubleClick={() => setZoomedPhoto(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedPhoto(null);
          }}
        >
          <div className="relative w-full h-full flex items-center justify-center">
             <img 
               src={zoomedPhoto.dataUrl} 
               alt="Zoom" 
               className="max-w-full max-h-full object-contain shadow-2xl transition-transform duration-300"
               style={(() => {
                  const dims = photoDimensions[zoomedPhoto.id];
                  if (dims && dims.w > dims.h) {
                    return { 
                      transform: 'rotate(90deg)', 
                      width: 'auto', 
                      height: '100vw',
                      maxWidth: '100vh',
                      maxHeight: '100vw'
                    };
                  }
                  return {};
               })()}
             />
             <div className="absolute bottom-10 left-0 right-0 text-center text-white/50 text-[10px] font-black uppercase tracking-widest pointer-events-none bg-black/20 backdrop-blur-sm py-2">
               Doppio click per chiudere
             </div>
          </div>
        </div>,
        document.body
      )}

      <div className="mb-4 flex items-center justify-between">
        <button 
          onClick={() => setView("menu")}
          className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1 hover:text-slate-800 transition-colors"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Indietro
        </button>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Scegli immagine</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 min-h-0 pr-1">
        {isLoadingPhotos ? (
          <div className="py-10 text-center text-slate-400 font-bold uppercase italic text-xs animate-pulse">Caricamento...</div>
        ) : photos.length === 0 ? (
          <div className="py-10 text-center text-slate-400 font-bold uppercase italic text-xs">Nessuna immagine salvata</div>
        ) : (
          photos.map((p) => {
            const label = p.imageType ? p.imageType.toUpperCase() : "IMMAGINE";
            const dims = photoDimensions[p.id];
            const isLandscape = dims && dims.w > dims.h;

            return (
              <div 
                key={p.id} 
                className={`p-3 rounded-2xl border-2 flex items-center gap-3 transition-all ${
                  p.processed ? "bg-emerald-50/30 border-emerald-100" : "bg-white border-slate-100 shadow-sm"
                }`}
              >
                <div 
                  className={`w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-slate-200 relative group transition-opacity ${p.dataUrl ? 'bg-slate-900 cursor-zoom-in' : 'bg-slate-50 opacity-40'}`}
                  onDoubleClick={() => p.dataUrl && setZoomedPhoto(p)}
                >
                  {p.dataUrl ? (
                    <img 
                      src={p.dataUrl} 
                      alt="Thumbnail" 
                      className="w-full h-full object-cover transition-transform group-hover:scale-110"
                      style={isLandscape ? { transform: 'rotate(90deg) scale(1.4)' } : {}}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                      p.imageType === 'scontrino' ? 'bg-blue-100 text-blue-700' :
                      p.imageType === 'scaffale' ? 'bg-amber-100 text-amber-700' :
                      p.imageType === 'prodotto' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {label}
                    </span>
                    {p.processed && (
                      <span className="text-[9px] font-black uppercase text-emerald-600 flex items-center gap-0.5">
                        <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="4">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Elaborata
                      </span>
                    )}
                    {p.partial && !p.processed && (
                      <span className="text-[9px] font-black uppercase text-amber-600 flex items-center gap-0.5">
                        <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="4">
                          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                          <line x1="12" y1="9" x2="12" y2="13" />
                          <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                        Elaborazione Parziale
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 truncate">
                    {new Date(p.savedAt).toLocaleString("it-IT", { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleDeletePhoto(p.id)}
                    className="p-3 rounded-full bg-white border border-slate-200 text-red-500 hover:bg-red-50 active:scale-90 transition-all shadow-sm"
                    title={p.imageType === 'scontrino' ? "Elimina Scontrino" : (p.imageType === 'scaffale' ? "Elimina Scaffale" : "Elimina Riga")}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>

                  {p.processed ? (
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          const record = (priceRecords || []).find(
                            (r) => r && r.photoId === p.id,
                          );
                          const initialData = p.rawAnalysis || record || {};
                          
                          setAnalysisResultData({
                            ...initialData,
                            photoId: p.id,
                            photoDataUrl: p.dataUrl,
                            supermarketName: initialData.supermarketName || record?.store,
                            supermarketAddress: initialData.supermarketAddress || record?.storeAddress,
                            items: (initialData.items || []).map(i => {
                              const qStr = String(i.quantita || "");
                              return {
                                descrizione_originale: i.descrizione_originale || i.descrizione,
                                prodotto: i.prodotto || i.linked,
                                prezzo: i.prezzo || i.prezzoComplessivo,
                                quantita: qStr.includes(' ') ? qStr.split(' ')[0] : (i.qtyNumber || i.quantita || 1),
                                unita_misura: qStr.includes(' ') ? qStr.split(' ')[1] : (i.qtyUnit || i.unita_misura || "pz"),
                                prezzo_unitario: i.prezzo_unitario || i.prezzoUnitario,
                                tipologia_prodotto: i.tipologia_prodotto || i.categoriaSemplice
                              };
                            })
                          });
                          setShowAnalysisResultModal(true);
                        }}
                        className="p-3 rounded-full bg-white border border-slate-200 text-blue-600 hover:bg-blue-50 active:scale-90 transition-all shadow-sm"
                        title="Consulta elaborazione"
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                      
                      {p.dataUrl && (
                        <button 
                          onClick={() => handleEdit(p)}
                          className="p-3 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 active:scale-90 transition-all shadow-sm"
                          title="Elabora di nuovo"
                        >
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M23 4v6h-6" />
                            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                          </svg>
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      {p.dataUrl && (
                        <button 
                          disabled={isAnalyzing}
                          onClick={() => handleRun(p)}
                          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase shadow-md active:scale-95 hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                          {isAnalyzing && analyzingPhoto?.id === p.id ? (
                            <svg className="lisa-loader-spin h-3 w-3 text-white" viewBox="0 0 50 50">
                              <circle className="opacity-25" cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="5"></circle>
                              <path className="lisa-loader-dash opacity-75" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" d="M25 5 a20 20 0 0 1 0 40 a20 20 0 0 1 0 -40"></path>
                            </svg>
                          ) : "ELABORA"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-4" style={{ zIndex: 'var(--z-modal-base, 3000000)' }}>
      <style>{`
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 2s ease-in-out infinite;
        }
        @keyframes lisa-spin {
          100% { transform: rotate(360deg); }
        }
        @keyframes lisa-dash {
          0% { stroke-dasharray: 1, 150; stroke-dashoffset: 0; }
          50% { stroke-dasharray: 90, 150; stroke-dashoffset: -35; }
          100% { stroke-dasharray: 90, 150; stroke-dashoffset: -124; }
        }
        .lisa-loader-spin {
          animation: lisa-spin 2s linear infinite;
        }
        .lisa-loader-dash {
          animation: lisa-dash 1.5s ease-in-out infinite;
        }
      `}</style>
      <div className="relative lisa-surface rounded-[2.5rem] w-full max-w-xl p-5 sm:p-6 shadow-2xl flex flex-col overflow-visible"
           style={{ maxHeight: "calc(var(--lisa-vh, 100vh) * 0.9)" }}>
        
        <input type="file" accept="image/*" capture="environment" className="hidden" ref={cameraInputRef} onChange={(e) => handleCapture(e, "camera")} />
        <input type="file" accept="image/*" className="hidden" ref={galleryInputRef} onChange={(e) => handleCapture(e, "gallery")} />

        {isAnalyzing && (
          <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-[2px] rounded-[2.5rem]">
            <div className="w-[85%] max-w-[300px] bg-slate-900/90 text-white px-6 py-8 rounded-[2rem] shadow-2xl flex flex-col items-center gap-4 border border-white/10 animate-bounce-subtle relative">
              <div className="w-10 h-10 relative">
                <svg viewBox="0 0 50 50" className="w-full h-full lisa-loader-spin">
                  <circle cx="25" cy="25" r="20" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="5" />
                  <circle cx="25" cy="25" r="20" fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" className="lisa-loader-dash" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-black text-[10px] text-blue-400">IA</div>
              </div>

              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[8px] font-black uppercase tracking-[0.2em] text-blue-400/80 text-center">Analisi Immagine</span>
                <h3 className="text-[12px] font-black text-center leading-tight">
                  {analysisStep === 1 && "Riconoscimento tipo..."}
                  {analysisStep === 2 && "Individuo contenuti..."}
                  {analysisStep === 3 && "Registro negozio..."}
                  {analysisStep === 4 && "Registro prodotti..."}
                </h3>
              </div>

              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4].map(step => (
                  <div 
                    key={step} 
                    className={`h-0.5 rounded-full transition-all duration-500 ${
                      analysisStep >= step ? "w-5 bg-blue-500" : "w-1.5 bg-slate-700"
                    }`}
                  />
                ))}
              </div>

              {showStopButton && (
                <button 
                  onClick={() => handleStopProcessing(analyzingPhoto)}
                  className="mt-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/40 border border-red-500/50 rounded-xl text-[9px] font-black uppercase tracking-widest text-red-400 transition-all active:scale-95 pointer-events-auto"
                >
                  Blocca Elaborazione
                </button>
              )}
            </div>
          </div>
        )}

        {renderModalCloseButton(onClose, "Chiudi Prezzi")}

        <div className="flex items-center gap-3 mb-4 pr-10 min-w-0">
          <h3 className="text-lg font-black text-slate-800 uppercase italic truncate">
            {view === "menu" ? (caller === "shopping-list" ? "Scontrini e Scaffali" : "Gestione Prezzi") : "Elaborazione Immagini"}
          </h3>
          {view === "menu" && setCaller && (
            <button
              onClick={() => setCaller(caller === "shopping-list" ? "settings" : "shopping-list")}
              className="flex-shrink-0 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 active:scale-95 transition-all"
              title={caller === "shopping-list" ? "Vai a Gestione Prezzi" : "Vai a Scontrini e Scaffali"}
            >
              <span className="text-[10px] font-black uppercase tracking-tighter">
                {caller === "shopping-list" ? "€ Prezzi" : "+ Scontrini"}
              </span>
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          {view === "menu" ? renderMenu() : renderElabora()}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PricesModal;
