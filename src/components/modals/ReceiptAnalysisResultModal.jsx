import React, { useState, useEffect, useMemo } from "react";
import ReactDOM from "react-dom";
import { updatePhotoStatus, deleteReceiptPhotoFromDb } from "../../utils/photoDb";

export const RECEIPT_UNIT_GROUPS = {
  massa: ["kg", "h", "gr"],
  volume: ["lt", "dl", "cl", "ml"],
  count: ["pz", "confezioni", "scatole", "bottiglie"],
};

export const UNIT_CONVERSIONS = {
  kg: { h: 10, gr: 1000 },
  h: { kg: 0.1, gr: 100 },
  gr: { kg: 0.001, h: 0.01 },
  lt: { dl: 10, cl: 100, ml: 1000 },
  dl: { lt: 0.1, cl: 10, ml: 100 },
  cl: { lt: 0.01, dl: 0.1, ml: 10 },
  ml: { lt: 0.001, dl: 0.01, cl: 0.1 },
};

const ReceiptAnalysisResultModal = ({
  show,
  onClose,
  data,
  categoryOptions,
  userStores,
  priceRecords,
  registerProduct,
  setPriceRecords,
  formatEuroAmount,
  renderModalCloseButton,
  onPhotoProcessed,
  onPhotoDeleted,
  setConfirmConfig,
  setErrorModal
}) => {
  const [editedData, setEditedData] = useState(null);
  const [multiplyQtyByRows, setMultiplyQtyByRows] = useState(true);
  const [isPhotoZoomed, setIsPhotoZoomed] = useState(false);
  const [lastTap, setLastTap] = useState(0);

  const handlePhotoDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTap < DOUBLE_TAP_DELAY) {
      setIsPhotoZoomed(!isPhotoZoomed);
    }
    setLastTap(now);
  };

  const handleDeleteImage = async () => {
    if (!editedData.photoId) return;

    setConfirmConfig({
      show: true,
      title: "Rimuovi Foto",
      message: "Attenzione: cancellando l'immagine fisica, manterrai i dati dei prodotti già registrati, ma tutti i prodotti non ancora confermati verranno rimossi definitivamente. L'immagine non potrà più essere visualizzata né rielaborata. Vuoi procedere?",
      danger: true,
      onConfirm: async () => {
        try {
          // 1. Rimuovi immagine fisica dal DB ma mantieni il record
          await updatePhotoStatus(editedData.photoId, { dataUrl: null });
          
          // 2. Filtra solo i prodotti già salvati (quelli registrati)
          const savedItems = editedData.items.filter(i => i.savedToInternalList);
          
          setEditedData(prev => ({
            ...prev,
            photoDataUrl: null,
            image: null,
            imageUrl: null,
            items: savedItems
          }));

          if (onPhotoProcessed) onPhotoProcessed(editedData.photoId);
          setConfirmConfig(prev => ({ ...prev, show: false }));
        } catch (error) {
          console.error("Errore cancellazione immagine:", error);
          setErrorModal({ show: true, title: "Errore", message: "Errore durante la rimozione dell'immagine." });
        }
      }
    });
  };

  const selectedStore = useMemo(() => {
    if (!editedData?.matchedStoreName) return null;
    return userStores?.find(s => s.name === editedData.matchedStoreName);
  }, [userStores, editedData?.matchedStoreName]);

  useEffect(() => {
    if (data) {
      // Tentativo di aggancio al negozio
      const matchedStore = userStores?.find((s) => {
        if (!s?.name || !data?.supermarketName) return false;
        const sName = String(s.name).toLowerCase();
        const dName = String(data.supermarketName).toLowerCase();
        return sName.includes(dName) || dName.includes(sName);
      });
      
      // Funzione helper per dedurre categoria dall'unità o dalla tipologia
      const deduceCategory = (unit, tipologia) => {
        const u = String(unit || "").toLowerCase();
        if (RECEIPT_UNIT_GROUPS.massa.includes(u)) return "massa";
        if (RECEIPT_UNIT_GROUPS.volume.includes(u)) return "volume";
        if (RECEIPT_UNIT_GROUPS.count.includes(u)) return "count";
        
        // Logica deduttiva sulla tipologia
        const t = String(tipologia || "").toLowerCase();
        if (t.includes("acqua") || t.includes("bevanda") || t.includes("vino") || t.includes("birra") || t.includes("latte") || t.includes("succo")) return "volume";
        if (t.includes("carne") || t.includes("pesce") || t.includes("frutta") || t.includes("verdura") || t.includes("affettat") || t.includes("formaggio")) return "massa";
        
        return "count";
      };

      const mapToDepartment = (tipologia) => {
        if (!tipologia) return "Altro";
        const t = String(tipologia).trim();
        // Se è già un reparto valido, lo usiamo
        if (categoryOptions?.includes(t)) return t;
        
        // Altrimenti cerchiamo una corrispondenza case-insensitive
        const found = categoryOptions?.find(
          (c) =>
            c &&
            typeof c === "string" &&
            c.toLowerCase() === t.toLowerCase(),
        );
        if (found) return found;

        return "Altro";
      };

      // Raggruppamento prodotti identici
      const groupedMap = new Map();
      (data.items || []).forEach(item => {
        const key = `${item.descrizione_originale}_${item.prodotto}`.toLowerCase();
        if (!groupedMap.has(key)) {
          groupedMap.set(key, { 
            ...item, 
            rows: 1, 
            prezzoTotaleRighe: item.prezzo,
            descrizione_originale: item.descrizione_originale
          });
        } else {
          const existing = groupedMap.get(key);
          existing.rows += 1;
          existing.prezzoTotaleRighe += item.prezzo;
        }
      });

      // Riconoscimento record esistente per questa foto
      const existingRecord = priceRecords?.find(r => r.photoId === data.photoId);

      const itemsWithDraft = Array.from(groupedMap.values()).map((item, idx) => {
        const q = String(item.quantita || "").trim();
        let qtyNumber = item.quantita;
        let qtyUnit = (item.unita_misura || "pz").toLowerCase();
        
        if (typeof item.quantita === "string") {
          const match = q.match(/^(\d+(?:[.,]\d+)?)/);
          if (match) qtyNumber = parseFloat(match[1].replace(",", "."));
        }

        const unitCategory = deduceCategory(qtyUnit, item.tipologia_prodotto);
        const mappedDepartment = mapToDepartment(item.tipologia_prodotto);
        
        // Se la categoria è cambiata rispetto all'unità originale, aggiorna l'unità predefinita
        if (unitCategory === "volume" && !RECEIPT_UNIT_GROUPS.volume.includes(qtyUnit)) qtyUnit = "lt";
        if (unitCategory === "massa" && !RECEIPT_UNIT_GROUPS.massa.includes(qtyUnit)) qtyUnit = "kg";

        // Verifica se l'item è già presente nel record salvato (aggancio tramite descrizione originale)
        const savedMatch = existingRecord?.items?.find(saved => 
          saved.descrizione === item.descrizione_originale
        );
        const isAlreadySaved = !!savedMatch;
        const currentProdotto = isAlreadySaved ? (savedMatch.linked || item.prodotto) : item.prodotto;
        const currentTipologia = isAlreadySaved ? (savedMatch.categoriaSemplice || mappedDepartment) : mappedDepartment;

        const currentQtyNumber = qtyNumber || 1;
        const p = item.rows > 1 ? item.prezzoTotaleRighe : item.prezzo;
        const qFinal = (item.rows > 1 && multiplyQtyByRows) ? (currentQtyNumber * item.rows) : currentQtyNumber;

        return {
          ...item,
          prodotto: currentProdotto,
          tipologia_prodotto: currentTipologia,
          qtyNumber: currentQtyNumber,
          qtyUnit: qtyUnit,
          prezzo_unitario: (p || 0) / (qFinal || 1),
          unitCategory: unitCategory,
          receiptRowId: `row-${idx}`,
          savedToInternalList: isAlreadySaved || false,
          isGrouped: item.rows > 1,
          isExpanded: !isAlreadySaved
        };
      })
      .sort((a, b) => (a.prodotto || "").localeCompare(b.prodotto || "", "it"));

      setEditedData({
        ...data,
        matchedStoreName: matchedStore?.name || data.supermarketName,
        matchedStoreAddress: matchedStore?.address || data.supermarketAddress || "",
        matchedStoreLocation: matchedStore?.location || matchedStore?.geolocation || data.supermarketLocation || null,
        items: itemsWithDraft
      });
    }
  }, [data, userStores]);

  useEffect(() => {
    if (editedData?.items) {
      const newItems = editedData.items.map(item => {
        const p = item.isGrouped ? item.prezzoTotaleRighe : item.prezzo;
        const q = (item.isGrouped && multiplyQtyByRows) ? (parseFloat(item.qtyNumber) * item.rows) : parseFloat(item.qtyNumber);
        const newUnitPrice = (p > 0 && q > 0) ? (p / q) : 0;
        if (Math.abs(newUnitPrice - item.prezzo_unitario) > 0.0001) {
          return { ...item, prezzo_unitario: newUnitPrice };
        }
        return item;
      });
      if (newItems.some((item, i) => item !== editedData.items[i])) {
        setEditedData(prev => ({ ...prev, items: newItems }));
      }
    }
  }, [multiplyQtyByRows]);

  if (!show || !editedData) return null;

  const updateItem = (idx, patch) => {
    const newItems = [...editedData.items];
    const oldItem = newItems[idx];
    const item = { ...oldItem, ...patch };
    
    // Gestione conversione unità (case-insensitive)
    if ("qtyUnit" in patch) {
      const oldUnit = String(oldItem.qtyUnit || "").toLowerCase();
      const newUnit = String(patch.qtyUnit || "").toLowerCase();
      
      if (oldUnit !== newUnit) {
        const currentQty = parseFloat(item.qtyNumber);
        const factor = UNIT_CONVERSIONS[oldUnit]?.[newUnit];
        if (currentQty > 0 && factor !== undefined) {
          item.qtyNumber = parseFloat((currentQty * factor).toPrecision(6));
        }
      }
    }

    // Ricalcola prezzo unitario
    const p = item.isGrouped ? item.prezzoTotaleRighe : item.prezzo;
    const q = (item.isGrouped && multiplyQtyByRows) ? (parseFloat(item.qtyNumber) * item.rows) : parseFloat(item.qtyNumber);
    
    if (p > 0 && q > 0) {
      item.prezzo_unitario = p / q;
    }
    
    newItems[idx] = item;
    setEditedData({ ...editedData, items: newItems });
  };

  const toggleItemRegistration = (idx) => {
    const newItems = [...editedData.items];
    newItems[idx].savedToInternalList = !newItems[idx].savedToInternalList;
    setEditedData({ ...editedData, items: newItems });
  };

  const toggleItemExpansion = (idx) => {
    const newItems = [...editedData.items];
    newItems[idx].isExpanded = !newItems[idx].isExpanded;
    setEditedData({ ...editedData, items: newItems });
  };

  const removeItem = (idx) => {
    setConfirmConfig({
      show: true,
      title: "Rimuovi Prodotto",
      message: "Vuoi rimuovere questo prodotto dalla lista di analisi? Potrai ricaricarlo solo effettuando una nuova elaborazione della fotografia.",
      danger: true,
      onConfirm: () => {
        const newItems = [...editedData.items];
        newItems.splice(idx, 1);
        setEditedData({ ...editedData, items: newItems });
        setConfirmConfig(prev => ({ ...prev, show: false }));
      }
    });
  };

  const handleSave = async () => {
    try {
      const savedItems = editedData.items.filter(i => i.savedToInternalList);
      
      if (savedItems.length === 0) {
        setErrorModal({ 
          show: true, 
          title: "Nessun prodotto", 
          message: "Nessun prodotto registrato. Registra almeno un prodotto prima di confermare." 
        });
        return;
      }

      // 1. Aggiorna archivio prodotti (solo libreria, NO lista spesa)
      savedItems.forEach(item => {
        if (item.prodotto) {
          registerProduct(item.prodotto, item.tipologia_prodotto || "Altro");
        }
      });

      // 2. Aggiorna archivio Prezzi Rilevati
      const itemsToSave = savedItems.map(item => {
        const finalQtyNumber = (item.isGrouped && multiplyQtyByRows) 
          ? item.qtyNumber * item.rows 
          : item.qtyNumber;
        
        return {
          descrizione: item.descrizione_originale,
          linked: item.prodotto,
          prezzoComplessivo: item.isGrouped ? item.prezzoTotaleRighe : item.prezzo,
          quantita: `${finalQtyNumber} ${item.qtyUnit}`,
          prezzoUnitario: item.prezzo_unitario,
          categoriaSemplice: item.tipologia_prodotto,
          savedAt: Date.now()
        };
      });

      const existingRecordIndex = (priceRecords || []).findIndex(r => r.photoId === editedData.photoId);

      if (existingRecordIndex !== -1) {
        // Merge: aggiungiamo solo gli item non presenti (check su descrizione e prodotto collegato)
        const existingRecord = priceRecords[existingRecordIndex];
        const mergedItems = [...(existingRecord.items || [])];
        
        itemsToSave.forEach(newItem => {
          const alreadyPresent = mergedItems.some(old => 
            old.descrizione === newItem.descrizione && 
            old.linked === newItem.linked
          );
          if (!alreadyPresent) {
            mergedItems.push(newItem);
          }
        });

        const updatedRecord = {
          ...existingRecord,
          items: mergedItems,
          totalAmount: editedData.totalAmount || existingRecord.totalAmount,
          date: editedData.date || existingRecord.date,
          time: editedData.time || existingRecord.time,
          store: editedData.matchedStoreName || existingRecord.store,
          storeAddress: editedData.matchedStoreAddress || existingRecord.storeAddress,
          storeLocation: editedData.matchedStoreLocation || existingRecord.storeLocation
        };

        setPriceRecords(prev => {
          const next = [...prev];
          next[existingRecordIndex] = updatedRecord;
          return next;
        });
      } else {
        const newRecord = {
          id: editedData.photoId || `manual_${Date.now()}`,
          date: editedData.date || new Date().toISOString().split('T')[0],
          time: editedData.time || new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }),
          store: editedData.matchedStoreName,
          storeAddress: editedData.matchedStoreAddress,
          storeLocation: editedData.matchedStoreLocation,
          totalAmount: editedData.totalAmount,
          items: itemsToSave,
          isManualAnalysis: true,
          photoId: editedData.photoId
        };
        setPriceRecords(prev => [newRecord, ...(prev || [])]);
      }

      // 3. Marca foto come elaborata e salva info supermercato agganciate
      if (editedData.photoId) {
        await updatePhotoStatus(editedData.photoId, { 
          processed: true,
          supermarketName: editedData.matchedStoreName,
          supermarketAddress: editedData.matchedStoreAddress,
          supermarketLocation: editedData.matchedStoreLocation
        });
        if (onPhotoProcessed) onPhotoProcessed(editedData.photoId);
      }

      setErrorModal({ 
        show: true, 
        title: "Salvataggio completato", 
        message: "Dati salvati correttamente negli archivi." 
      });
      onClose();
    } catch (error) {
      console.error("Errore salvataggio analisi:", error);
      setErrorModal({ 
        show: true, 
        title: "Errore", 
        message: "Errore durante il salvataggio dei dati." 
      });
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-4" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div className="relative lisa-surface rounded-[2.5rem] w-full max-w-2xl p-5 sm:p-6 shadow-2xl flex flex-col"
           style={{ maxHeight: "calc(var(--lisa-vh, 100vh) * 0.9)" }}>
        
        <div className="flex items-center justify-between mb-4 pr-8 relative overflow-hidden rounded-t-[2.5rem] -mt-5 -mx-5 px-5 pt-5 pb-3 min-h-[70px]">
          {selectedStore?.logoUrl && !/no_card\.(jpg|jpeg)$/i.test(selectedStore.logoUrl) && (
            <div className="absolute inset-0 overflow-hidden pointer-events-none select-none opacity-15">
              <img
                src={selectedStore.logoUrl}
                alt=""
                className="absolute top-1/2 left-1/2"
                style={{
                  height: "110%",
                  transform: "translate(-50%, -50%) rotate(-30deg)",
                  filter: "contrast(1.1) brightness(1.1)",
                }}
              />
            </div>
          )}
          
          <div className="flex items-center gap-3 relative z-10">
            <h3 className="text-lg font-black text-slate-800 uppercase italic">
              Risultato Analisi {editedData?.tipologia_immagine ? editedData.tipologia_immagine.toUpperCase() : (editedData?.isReceipt ? "Scontrino" : "Foto")}
            </h3>
          </div>

          <div className="relative z-10">
            {renderModalCloseButton(onClose)}
          </div>
        </div>

        {/* Zoom Photo Overlay */}
        {isPhotoZoomed && (editedData.photoDataUrl || editedData.image || editedData.imageUrl) && ReactDOM.createPortal(
          <div 
            onClick={handlePhotoDoubleTap}
            className="fixed inset-0 z-[var(--z-modal-confirm,4000000)] bg-black/95 flex items-center justify-center p-4 cursor-pointer"
          >
            <img 
              src={editedData.photoDataUrl || editedData.image || editedData.imageUrl} 
              alt="Zoomed" 
              className="max-w-full max-h-full object-contain shadow-2xl animate-in zoom-in duration-200"
            />
            <div className="absolute bottom-10 left-0 right-0 text-center text-white/50 text-[10px] font-black uppercase tracking-widest pointer-events-none bg-black/20 backdrop-blur-sm py-2">
              Doppio click per chiudere
            </div>
          </div>,
          document.body
        )}

        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* Miniatura Immagine e Pulsante Cancella in testa */}
          {(editedData.photoDataUrl || editedData.image || editedData.imageUrl) && (
            <div className="flex items-center justify-center gap-6 mb-2 bg-slate-50/50 p-3 rounded-2xl border border-slate-100">
              <div className="flex flex-col items-center gap-2">
                <div 
                  onClick={handlePhotoDoubleTap}
                  className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white bg-slate-50 cursor-pointer shadow-lg hover:border-blue-400 transition-all active:scale-95"
                  title="Doppio click per ingrandire"
                >
                  <img 
                    src={editedData.photoDataUrl || editedData.image || editedData.imageUrl} 
                    alt="Anteprima" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Doppio click</span>
              </div>

              <button
                onClick={handleDeleteImage}
                className="flex flex-col items-center gap-2 group p-2 rounded-2xl hover:bg-rose-50 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500 border border-rose-100 group-hover:bg-rose-500 group-hover:text-white transition-all shadow-sm">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                </div>
                <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest leading-none">Cancella Foto</span>
              </button>
            </div>
          )}

          {/* Testata */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="col-span-2">
              <label className="text-[9px] font-black text-slate-400 uppercase">Supermercato / Luogo</label>
              <select 
                value={userStores?.find(s => s.name === editedData.matchedStoreName) ? editedData.matchedStoreName : ""} 
                onChange={e => {
                  const s = userStores?.find(store => store.name === e.target.value);
                  if (s) {
                    setEditedData({
                      ...editedData, 
                      matchedStoreName: s.name,
                      matchedStoreAddress: s.address || "",
                      matchedStoreLocation: s.location || s.geolocation || null
                    });
                  } else {
                    // Se deselezionato, svuotiamo i campi agganciati
                    setEditedData({
                      ...editedData,
                      matchedStoreName: "",
                      matchedStoreAddress: "",
                      matchedStoreLocation: null
                    });
                  }
                }}
                className="w-full bg-white text-[10px] font-black text-slate-700 outline-none border border-slate-200 rounded-xl px-2 py-1.5 mb-2 focus:border-blue-400 transition-all shadow-sm"
              >
                <option value="">-- Seleziona dai tuoi negozi --</option>
                {userStores?.map(s => (
                  <option key={s.id || s.name} value={s.name}>
                    {s.name} {s.address ? `(${s.address})` : ""}
                  </option>
                ))}
              </select>
              <input 
                type="text" 
                value={editedData.matchedStoreName || ""} 
                onChange={e => setEditedData({...editedData, matchedStoreName: e.target.value})}
                className="w-full bg-transparent text-xs font-black text-slate-700 outline-none border-b border-slate-200 focus:border-blue-400 transition-colors"
                placeholder={editedData.isReceipt ? "Nome supermercato..." : "Nome negozio o luogo (opzionale)..."}
              />
            </div>
            <div className="col-span-2">
              <label className="text-[9px] font-black text-slate-400 uppercase">Indirizzo</label>
              <input 
                type="text" 
                value={editedData.matchedStoreAddress || ""} 
                onChange={e => setEditedData({...editedData, matchedStoreAddress: e.target.value})}
                className="w-full bg-transparent text-xs font-bold text-slate-600 outline-none border-b border-slate-200 focus:border-blue-400 transition-colors"
                placeholder="Indirizzo (opzionale)..."
              />
            </div>
            <div>
              <label className="text-[9px] font-black text-slate-400 uppercase">Data</label>
              <input 
                type="date" 
                value={editedData.date || ""} 
                onChange={e => setEditedData({...editedData, date: e.target.value})}
                className="w-full bg-transparent text-xs font-bold text-slate-700 outline-none"
              />
            </div>
            {editedData.isReceipt ? (
              <div className="text-right">
                <label className="text-[9px] font-black text-slate-400 uppercase">Totale Scontrino</label>
                <div className="text-sm font-black text-emerald-600">{formatEuroAmount(editedData.totalAmount)}</div>
              </div>
            ) : (
              <div className="text-right">
                {/* Spazio vuoto o altro contenuto */}
              </div>
            )}
          </div>

          {/* Lista Prodotti */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Prodotti Rilevati ({editedData.items?.length || 0})</label>
            {editedData.items?.map((item, idx) => (
              <div key={idx} className={`p-0 border rounded-3xl shadow-sm overflow-hidden flex flex-col transition-all ${
                item.savedToInternalList ? "bg-emerald-50 border-emerald-200" : "bg-amber-50/50 border-amber-200 shadow-amber-100/50"
              }`}>
                {/* Header riga con info originali e pulsante expand */}
                <div 
                  onClick={() => toggleItemExpansion(idx)}
                  className={`px-4 py-2 border-b flex justify-between items-center cursor-pointer hover:bg-black/5 transition-all ${
                    item.savedToInternalList ? "bg-emerald-100/50 border-emerald-100" : "bg-amber-100/30 border-amber-100"
                  }`}
                >
                  <div className="flex-1 min-w-0 mr-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black text-slate-700 uppercase truncate max-w-[150px] sm:max-w-none">
                        {item.prodotto || item.descrizione_originale}
                      </span>
                      <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-lg border border-blue-100 shrink-0">
                        {item.qtyNumber} {item.qtyUnit}
                      </span>
                    </div>
                    <span className="text-[8px] font-bold text-slate-400 uppercase block truncate">
                      {item.descrizione_originale}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.isGrouped && (
                      <span className="text-[8px] font-black text-blue-600 uppercase flex items-center gap-1 bg-blue-50 px-1.5 py-0.5 rounded-lg border border-blue-100">
                        {item.rows}x
                      </span>
                    )}
                    <div className="p-1 rounded-lg bg-white/50 border border-slate-200 text-slate-400">
                      <svg className={`w-3 h-3 transition-transform ${item.isExpanded ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Body espandibile */}
                {item.isExpanded && (
                  <div className={`p-4 space-y-4 ${
                    item.savedToInternalList ? "bg-emerald-100/10" : "bg-white"
                  }`}>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <input 
                          type="text"
                          disabled={item.savedToInternalList}
                          value={item.prodotto || ""}
                          onChange={e => updateItem(idx, { prodotto: e.target.value })}
                          className="w-full text-sm font-black text-slate-800 bg-blue-50/30 rounded-xl px-3 py-2.5 outline-none border border-blue-100/50 focus:border-blue-400 focus:bg-white transition-all shadow-inner disabled:opacity-50"
                          placeholder="Nome prodotto per archivio..."
                        />
                      </div>
                      <div className="text-right shrink-0 pt-1">
                        <div className="text-base font-black text-emerald-600 leading-none mb-1">
                          {formatEuroAmount(item.isGrouped ? item.prezzoTotaleRighe : item.prezzo)}
                        </div>
                        {item.prezzo_unitario > 0 && (
                          <div className="text-[10px] font-bold text-slate-500">
                            {item.prezzo_unitario.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/{item.qtyUnit}
                          </div>
                        )}
                        {item.isGrouped && (
                          <div className="text-[8px] font-bold text-slate-400 uppercase">Totale raggruppato</div>
                        )}
                      </div>
                    </div>

                    <div className={`grid grid-cols-1 gap-3 p-3 rounded-2xl border ${
                      item.savedToInternalList ? "bg-emerald-100/20 border-emerald-100" : "bg-slate-50/50 border-slate-100"
                    }`}>
                      <div className="flex items-start gap-2">
                        <div className="w-28 shrink-0">
                          <label className="text-[8px] font-black text-slate-400 uppercase ml-1 mb-1 block">Quantità</label>
                          <input
                            type="number"
                            disabled={item.savedToInternalList}
                            min="0"
                            step="0.001"
                            value={item.qtyNumber || ""}
                            onChange={(e) => updateItem(idx, { qtyNumber: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-black text-slate-800 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-50"
                          />
                        </div>
                        <div className="flex-1 flex flex-col gap-1">
                          <label className="text-[8px] font-black text-slate-400 uppercase ml-1 block">Unità operativa</label>
                          <div className="flex flex-wrap items-center gap-0.5">
                            {[
                              { id: "massa", label: "Peso", icon: "⚖️" },
                              { id: "volume", label: "Liquidi", icon: "💧" },
                              { id: "count", label: "Pezzi", icon: "📦" }
                            ].map(cat => (
                              <button
                                key={cat.id}
                                disabled={item.savedToInternalList}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateItem(idx, { unitCategory: cat.id, qtyUnit: RECEIPT_UNIT_GROUPS[cat.id][0] });
                                }}
                                className={`px-1 py-0.5 rounded-md border text-[9px] font-black uppercase transition-all flex items-center gap-1 disabled:opacity-50 ${
                                  item.unitCategory === cat.id 
                                    ? "bg-slate-800 text-white border-slate-800 shadow-sm" 
                                    : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                                }`}
                              >
                                <span className="text-[10px]">{cat.icon}</span>
                                <span className="">{cat.label}</span>
                              </button>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-0.5 mt-0.5">
                            {RECEIPT_UNIT_GROUPS[item.unitCategory]?.map(u => (
                              <button
                                key={u}
                                disabled={item.savedToInternalList}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateItem(idx, { qtyUnit: u });
                                }}
                                className={`px-1 py-0 rounded-md text-[9px] font-black uppercase transition-all border disabled:opacity-50 ${
                                  item.qtyUnit === u 
                                    ? "bg-blue-600 text-white border-blue-600 shadow-sm" 
                                    : "bg-white text-slate-400 border-slate-100 hover:bg-slate-50"
                                }`}
                              >
                                {u}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {item.isGrouped && !item.savedToInternalList && (
                        <div className="flex items-center justify-between p-2 bg-blue-50 rounded-xl border border-blue-100">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-black text-blue-700 uppercase leading-none mb-0.5">Moltiplica quantità?</span>
                            <span className="text-[8px] text-blue-600 font-semibold">{item.qtyNumber} x {item.rows} = {item.qtyNumber * item.rows} {item.qtyUnit}</span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setMultiplyQtyByRows(!multiplyQtyByRows);
                            }}
                            className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${
                              multiplyQtyByRows ? "bg-blue-600 text-white shadow-md" : "bg-white text-blue-400 border border-blue-200"
                            }`}
                          >
                            {multiplyQtyByRows ? "SÌ" : "NO"}
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <div className="flex-1 flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-slate-100 shadow-sm">
                          <span className="text-[8px] font-black text-slate-400 uppercase shrink-0">Tipologia:</span>
                          <input 
                            type="text"
                            disabled={item.savedToInternalList}
                            value={item.tipologia_prodotto || ""}
                            onChange={e => updateItem(idx, { tipologia_prodotto: e.target.value })}
                            className="w-full text-[10px] font-bold text-blue-600 uppercase bg-transparent outline-none disabled:opacity-50"
                          />
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeItem(idx);
                          }}
                          className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-500 hover:text-white shadow-sm active:scale-[0.98] shrink-0"
                        >
                          Elimina
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleItemRegistration(idx);
                          }}
                          className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all shadow-md shrink-0 ${
                            item.savedToInternalList 
                              ? "bg-slate-800 text-white shadow-slate-200" 
                              : "bg-emerald-600 text-white shadow-emerald-100 active:scale-[0.98]"
                          }`}
                        >
                          {item.savedToInternalList ? "Modifica" : "Registra"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex gap-2">
          <button 
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-black uppercase text-[10px] text-slate-500 bg-slate-100 active:scale-95 transition-all"
          >
            Annulla
          </button>
          <button 
            onClick={handleSave}
            className="flex-2 py-4 rounded-xl font-black uppercase text-[10px] text-white bg-emerald-600 shadow-lg active:scale-95 transition-all px-12"
          >
            Conferma e Salva
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ReceiptAnalysisResultModal;
