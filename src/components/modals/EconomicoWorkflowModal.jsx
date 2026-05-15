import React from 'react';
import ReactDOM from 'react-dom';

const EconomicoWorkflowModal = ({
  showEconomicoWorkflowModal,
  closeEconomicoWorkflow,
  economicoWorkflowStep,
  setEconomicoWorkflowStep,
  renderModalHelpButton,
  renderModalCloseButton,
  economicoWorkflowMode,
  economicoCurrentResults,
  updateEconomicoDraftItem,
  economicoSelectedStore,
  setEconomicoSelectedStore,
  userStores,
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
  aiEnabled,
  apiKey,
  showApiKeyGuideModal,
  setShowSettings,
  RECEIPT_UNIT_GROUPS,
  RECEIPT_UNIT_OPTIONS,
  formatEuroAmount,
  formatUnitPriceLabel,
  saveGroupedReceiptItemsToInternalList,
  saveReceiptProductsToInternalList,
  priceRecords,
  setPriceRecords,
  findStoreByName,
  economicoReceiptCameraRef,
  economicoReceiptGalleryRef,
  analyzeReceiptPhoto,
  economicoIsAnalyzing,
  receiptPhotoCacheByRecordId = {},
  isReceiptItemReadyForSave,
  getPriceHistoryForProduct,
  economicoMultiplyQtyByRowsByGroup,
  setEconomicoMultiplyQtyByRowsByGroup,
  economicoPhotoZoomed,
  setEconomicoPhotoZoomed,
  economicoPhotoZoomForcePortrait,
  setEconomicoPhotoZoomForcePortrait,
  economicoPhotoLastTapRef,
  unsaveReceiptItem
}) => {
  if (!showEconomicoWorkflowModal) return null;

  const receiptStoreOptions = (userStores || [])
    .filter(s => (s.storeType || '').toLowerCase() === 'supermercato' || (s.storeType || '').toLowerCase() === 'negozio')
    .sort((a, b) => a.name.localeCompare(b.name, 'it'));

  const [showEconomicoStoreDropdown, setShowEconomicoStoreDropdown] = React.useState(false);
  const [showEconomicoMissingStoreDropdown, setShowEconomicoMissingStoreDropdown] = React.useState(false);

  const openEconomicoReceiptZoom = () => {
    const img = new Image();
    const photoUrl = economicoCurrentResults?.receiptPhotoDataUrl || receiptPhotoCacheByRecordId[economicoCurrentResults?.id];
    if (photoUrl) {
        img.onload = () => {
            if (img.width > img.height) {
                setEconomicoPhotoZoomForcePortrait(true);
            } else {
                setEconomicoPhotoZoomForcePortrait(false);
            }
            setEconomicoPhotoZoomed(true);
        };
        img.src = photoUrl;
    }
  };
  const closeEconomicoReceiptZoom = () => setEconomicoPhotoZoomed(false);

  const assignEconomicoStore = (storeData) => {
    if (setEconomicoSelectedStore) setEconomicoSelectedStore(storeData.name);
  };

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-[var(--z-modal-base,3000000)] flex items-start justify-center p-2 sm:p-4"
      style={{
        paddingTop: "calc(var(--lisa-safe-top, 0px) + 0.25rem)",
        paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.5rem)",
      }}
    >
      <div className="absolute inset-0 bg-slate-900/45" onClick={closeEconomicoWorkflow} />
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-[1.75rem] border border-slate-200/10 lisa-surface shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - env(safe-area-inset-bottom, 0px) - 1rem)" }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/10 bg-slate-500/10">
          {renderModalHelpButton("economico-workflow-modal", "Aiuto: Workflow scontrino")}
          <div className="flex-1 text-center">
            <div className="text-[10px] font-black uppercase tracking-wide text-emerald-500">
                {economicoWorkflowMode === 'create' ? 'Aggiungi scontrino' : 'Dettaglio scontrino'}
            </div>
            <div className="text-sm font-black text-inherit">
              {economicoWorkflowStep === 1 ? "1/2 Foto e analisi" : "2/2 Revisione e conferma"}
            </div>
          </div>
          {renderModalCloseButton(closeEconomicoWorkflow, "Chiudi workflow scontrino")}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {economicoWorkflowStep === 1 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Supermercato (opzionale)</label>
                <div className="relative">
                  <button
                    onClick={() => setShowEconomicoStoreDropdown(!showEconomicoStoreDropdown)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-500/5 px-3 py-2 text-sm text-inherit text-left flex items-center justify-between"
                  >
                    <span>{economicoSelectedStore || "-- rilevamento automatico --"}</span>
                    <span className="text-slate-400 text-xs">{showEconomicoStoreDropdown ? "▲" : "▼"}</span>
                  </button>
                  {showEconomicoStoreDropdown && (
                    <div className="absolute left-0 right-0 mt-1 z-20 lisa-list-surface border border-slate-200/10 shadow-xl max-h-52 overflow-y-auto">
                      <button
                        onClick={() => { setEconomicoSelectedStore(""); setShowEconomicoStoreDropdown(false); }}
                        className="w-full text-left px-3 py-2 text-sm font-bold text-inherit hover:bg-slate-500/10 transition-colors"
                      >
                        -- rilevamento automatico --
                      </button>
                      {receiptStoreOptions.map(s => (
                        <button
                          key={s.name}
                          onClick={() => { setEconomicoSelectedStore(s.name); setShowEconomicoStoreDropdown(false); }}
                          className="w-full text-left px-3 py-2 text-sm font-bold text-inherit hover:bg-slate-500/10 transition-colors"
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Foto scontrino</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => economicoReceiptCameraRef.current?.click()}
                    disabled={!aiEnabled}
                    className="flex-1 bg-emerald-600 text-white rounded-xl py-3 text-[11px] font-black uppercase"
                  >
                    Fotocamera
                  </button>
                  <button
                    onClick={() => economicoReceiptGalleryRef.current?.click()}
                    disabled={!aiEnabled}
                    className="flex-1 bg-blue-600 text-white rounded-xl py-3 text-[11px] font-black uppercase"
                  >
                    Galleria
                  </button>
                </div>
              </div>

              {economicoCurrentResults?.receiptPhotoDataUrl && (
                <div className="rounded-xl overflow-hidden border border-slate-200">
                  <img src={economicoCurrentResults.receiptPhotoDataUrl} alt="Anteprima" className="w-full max-h-72 object-contain bg-slate-50" />
                </div>
              )}

              {economicoCurrentResults?.receiptPhotoDataUrl && (
                <button
                  onClick={() => analyzeReceiptPhoto(null)}
                  disabled={economicoIsAnalyzing}
                  className="w-full bg-emerald-600 text-white rounded-2xl py-4 text-xs font-black uppercase tracking-widest"
                >
                  {economicoIsAnalyzing ? "Analisi in corso..." : "Analizza scontrino"}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
               {!economicoCurrentResults ? (
                    <div className="text-center text-[11px] text-slate-400 py-8">Nessun risultato disponibile. Esegui prima l'analisi foto.</div>
               ) : (
                    <div className="space-y-3">
                      {(economicoCurrentResults.receiptPhotoDataUrl || receiptPhotoCacheByRecordId[economicoCurrentResults.id]) && (
                        <div className="rounded-xl overflow-hidden border border-slate-200 bg-white relative">
                          {economicoPhotoZoomed && (
                            <div
                              className="fixed inset-0 z-[var(--z-modal-confirm,4000000)] flex items-center justify-center bg-black/90"
                              onDoubleClick={() => closeEconomicoReceiptZoom()}
                            >
                              <img
                                src={economicoCurrentResults.receiptPhotoDataUrl || receiptPhotoCacheByRecordId[economicoCurrentResults.id]}
                                alt="Foto scontrino ingrandita"
                                className={economicoPhotoZoomForcePortrait ? "object-contain" : "max-w-full max-h-full object-contain"}
                                style={economicoPhotoZoomForcePortrait
                                  ? {
                                      transform: "rotate(90deg)",
                                      width: "calc(var(--lisa-vh, 100vh) - 1.25rem)",
                                      maxWidth: "calc(var(--lisa-vh, 100vh) - 1.25rem)",
                                      maxHeight: "calc(100vw - 1.25rem)",
                                    }
                                  : undefined}
                              />
                              <div className="absolute bottom-6 left-0 right-0 text-center text-[11px] text-white/70 pointer-events-none">
                                Doppio tap per chiudere
                              </div>
                            </div>
                          )}
                          <img
                            src={economicoCurrentResults.receiptPhotoDataUrl || receiptPhotoCacheByRecordId[economicoCurrentResults.id]}
                            alt="Foto originale scontrino"
                            className="w-full max-h-48 object-contain cursor-zoom-in bg-slate-50"
                            onDoubleClick={() => openEconomicoReceiptZoom()}
                          />
                          <div className="absolute bottom-1 right-2 pointer-events-none bg-black/30 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] font-black text-white uppercase tracking-tighter">
                            Doppio tap per ingrandire
                          </div>
                        </div>
                      )}

                      {!economicoCurrentResults.store && (
                        <div className="bg-amber-600/10 border border-amber-500/20 text-inherit opacity-90 transition-all">
                          <div className="text-[10px] font-black text-amber-500 mb-1.5 uppercase tracking-wide">Supermercato non rilevato:</div>
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setShowEconomicoMissingStoreDropdown((prev) => !prev)}
                              className="w-full rounded-xl border border-amber-500/30 lisa-input-box px-3 py-2 text-sm text-inherit text-left flex items-center justify-between"
                            >
                              <span>-- Seleziona supermercato --</span>
                              <span className="text-slate-400 text-xs">{showEconomicoMissingStoreDropdown ? "▲" : "▼"}</span>
                            </button>
                            {showEconomicoMissingStoreDropdown && (
                              <div className="absolute left-0 right-0 mt-1 z-20 bg-white border border-amber-500/30 rounded-xl shadow-xl max-h-52 overflow-y-auto">
                                {receiptStoreOptions.map((storeEntry) => (
                                  <button
                                    key={`economico-missing-store-${storeEntry.name}`}
                                    type="button"
                                    onClick={() => {
                                      assignEconomicoStore(storeEntry);
                                      setShowEconomicoMissingStoreDropdown(false);
                                    }}
                                    className="w-full text-left px-3 py-2 text-sm font-bold text-inherit hover:bg-slate-500/10 transition-colors"
                                  >
                                    {storeEntry.name}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {(() => {
                            const storeObj = economicoCurrentResults.store ? findStoreByName(economicoCurrentResults.store) : null;
                            const logoSrc = storeObj?.logoUrl;
                            return (
                              <>
                                {logoSrc && (
                                  <img src={logoSrc} alt={economicoCurrentResults.store || "negozio"} className="h-8 w-auto object-contain rounded shrink-0" />
                                )}
                                <div className="min-w-0">
                                  <div className="text-[12px] font-black text-inherit truncate uppercase">{economicoCurrentResults.store || "Supermercato da selezionare"}</div>
                                  <div className="text-[10px] text-slate-500">{economicoCurrentResults.date}</div>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                        <div className="text-[10px] text-emerald-500 font-bold text-right shrink-0">{economicoCurrentResults.items.length} prodotti</div>
                      </div>

                      <div className="text-[9px] font-black uppercase text-slate-400 mb-2">Compila quantità e unità per ogni prodotto commerciale</div>

                      {(() => {
                        const groupMap = new Map();
                        economicoCurrentResults.items.forEach((item, originalIndex) => {
                          const key = item?.receiptRowId || `idx-${originalIndex}`;
                          groupMap.set(key, [{ item, originalIndex }]);
                        });
                        const groups = Array.from(groupMap.values());
                        
                        return groups.map((group) => {
                          const { item, originalIndex: repIdx } = group[0];
                          const rowLabel = `Riga scontrino: ${repIdx + 1}`;
                          const groupTotalPrice = typeof item?.prezzoComplessivo === "number" ? item.prezzoComplessivo : 0;
                          const isEditable = item?.prodottoCommerciale !== false;
                          const isSaved = item?.savedToInternalList === true;
                          const isItemReady = isReceiptItemReadyForSave(item);
                          const isLinked = !!item.linked;

                          const duplicateRowIds = group.map(g => g.item.receiptRowId);
                          const isGrouped = group.length > 1;

                          // Deducing defaults if missing
                          const activeCategory = item.unitCategory || 'massa';
                          const availableUnits = RECEIPT_UNIT_GROUPS[activeCategory] || [];
                          
                          const cardClass = isSaved
                            ? "bg-emerald-100 border-emerald-400"
                            : !isEditable
                              ? "bg-amber-50 border-amber-200"
                              : isLinked
                                ? "bg-emerald-50 border-emerald-200"
                                : "bg-yellow-50 border-yellow-200";

                          return (
                            <div key={item.receiptRowId || repIdx} className={`rounded-2xl p-4 border ${cardClass} relative overflow-hidden transition-all shadow-sm`}>
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="flex-1 min-w-0">
                                  <div className="font-black text-inherit truncate text-[11px] uppercase tracking-tight leading-tight">{item.descrizione}</div>
                                  {item.categoriaSemplice && (
                                    <div className="text-[9px] font-bold text-blue-600 mt-0.5">- {item.categoriaSemplice}</div>
                                  )}
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <span className="text-[8px] bg-slate-200/50 text-slate-500 px-1.5 py-0.5 rounded font-black uppercase">{rowLabel}</span>
                                    {isLinked && <span className="text-[8px] text-emerald-500 font-black uppercase">→ Linked</span>}
                                  </div>
                                </div>
                                <div className="text-right shrink-0 flex flex-col items-end gap-1">
                                  <div className="font-black text-[12px] text-inherit px-2 py-0.5 rounded-lg bg-white/60 border border-slate-200/50">
                                    {groupTotalPrice > 0 ? `€${groupTotalPrice.toFixed(2).replace('.', ',')}` : "-"}
                                  </div>
                                  {isSaved && (
                                    <button
                                      onClick={() => unsaveReceiptItem(item.receiptRowId)}
                                      className="px-2 py-1 bg-slate-800 text-white rounded-lg text-[8px] font-black uppercase shadow-sm active:scale-95 transition-all"
                                    >
                                      Modifica
                                    </button>
                                  )}
                                </div>
                              </div>

                              {isEditable && (
                                <div className="space-y-2">
                                  <div className="flex gap-2">
                                    <div className="w-16 shrink-0">
                                      <input
                                        type="number"
                                        min="0"
                                        step="0.001"
                                        value={item.qtyNumber ?? ""}
                                        onChange={(e) => updateEconomicoDraftItem(item.receiptRowId, { qtyNumber: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200/20 lisa-input-box px-2 py-1.5 text-[11px] font-black text-inherit outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                                        disabled={isSaved}
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <input
                                        type="text"
                                        value={item.altDescription || ""}
                                        onChange={(e) => updateEconomicoDraftItem(item.receiptRowId, { altDescription: e.target.value })}
                                        placeholder="Note / Nome alternativo"
                                        className="w-full rounded-xl border border-slate-200/20 lisa-input-box px-3 py-1.5 text-[11px] font-bold text-inherit outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                                        disabled={isSaved}
                                      />
                                    </div>
                                  </div>

                                  <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center gap-1.5">
                                      {[
                                        { id: "massa", label: "Peso", icon: "⚖️" },
                                        { id: "volume", label: "Liquidi", icon: "💧" },
                                        { id: "count", label: "Pezzi", icon: "📦" }
                                      ].map(cat => (
                                        <button
                                          key={cat.id}
                                          onClick={() => updateEconomicoDraftItem(item.receiptRowId, { unitCategory: cat.id })}
                                          className={`px-2 py-1 rounded-lg border text-[8px] font-black uppercase transition-all flex items-center gap-1 ${
                                            activeCategory === cat.id 
                                              ? "bg-slate-800 text-white border-slate-800 shadow-sm" 
                                              : "bg-white text-slate-400 border-slate-200"
                                          }`}
                                          disabled={isSaved}
                                        >
                                          <span>{cat.icon}</span>
                                          <span>{cat.label}</span>
                                        </button>
                                      ))}
                                    </div>

                                    <div className="flex flex-wrap gap-1">
                                      {availableUnits.map(u => (
                                        <button
                                          key={u}
                                          onClick={() => updateEconomicoDraftItem(item.receiptRowId, { qtyUnit: u })}
                                          className={`px-2 py-1 rounded-md text-[8px] font-black uppercase transition-all border ${
                                            item.qtyUnit === u 
                                              ? "bg-blue-600 text-white border-blue-600 shadow-sm" 
                                              : "bg-white text-slate-400 border-slate-100"
                                          }`}
                                          disabled={isSaved}
                                        >
                                          {u}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="bg-slate-900/5 px-2.5 py-1.5 rounded-xl flex items-center justify-between text-[9px] font-bold">
                                    <div className="text-slate-500">Costo unitario:</div>
                                    <div className="text-inherit font-black">
                                      {(() => {
                                        const paid = groupTotalPrice;
                                        const qty = Number(item.qtyNumber);
                                        const cost = (Number.isFinite(paid) && Number.isFinite(qty) && qty > 0) ? (paid / qty) : 0;
                                        return cost > 0 ? `${cost.toFixed(2).replace('.', ',')} €/${item.qtyUnit || '?'}` : "N/D";
                                      })()}
                                    </div>
                                  </div>

                                  {isGrouped && (
                                    <div className="bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20 flex items-center justify-between gap-2">
                                      <span className="text-[9px] font-black text-emerald-800 uppercase leading-none">Raggruppa {group.length} righe?</span>
                                      <button
                                        onClick={() => setEconomicoMultiplyQtyByRowsByGroup(!economicoMultiplyQtyByRowsByGroup)}
                                        className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${
                                          economicoMultiplyQtyByRowsByGroup ? "bg-emerald-600 text-white shadow-md" : "bg-white text-slate-400 border border-slate-200"
                                        }`}
                                      >
                                        {economicoMultiplyQtyByRowsByGroup ? "SÌ" : "NO"}
                                      </button>
                                    </div>
                                  )}
                                  
                                  {!isSaved && (
                                    <div className="pt-0.5">
                                      <button
                                        onClick={() => saveGroupedReceiptItemsToInternalList(item.receiptRowId, duplicateRowIds, {
                                          multiplyQtyByRows: economicoMultiplyQtyByRowsByGroup
                                        })}
                                        disabled={!isItemReady}
                                        className={`w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md ${
                                          isItemReady ? "bg-emerald-600 text-white active:scale-[0.98] shadow-emerald-200" : "bg-slate-100 text-slate-400 cursor-not-allowed"
                                        }`}
                                      >
                                        Conferma Prodotto
                                      </button>
                                      <div className="mt-2 flex flex-col gap-0.5 text-[8px] text-slate-400 font-bold italic leading-tight pl-2 border-l-2 border-slate-300/50">
                                        {(() => {
                                          const isAssumption = item.descrizione.toLowerCase().includes(item.altDescription?.toLowerCase() || '---');
                                          let verb = 'Identified';
                                          if (item.linked) verb = 'Linked';
                                          else if (item.categoriaSemplice) verb = 'Deducing';
                                          else if (isAssumption) verb = 'Assuming';
                                          
                                          return (
                                            <>
                                              <span>{verb} '{item.altDescription || item.linked || item.descrizione}'</span>
                                              <span className="opacity-70">from receipt: "{item.descrizione}"</span>
                                            </>
                                          );
                                        })()}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        });
                      })()}

                      <div className="pt-4 border-t border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-xs font-black uppercase text-slate-500">Totale Scontrino</span>
                          <span className="text-xl font-black text-inherit">
                            {formatEuroAmount(economicoCurrentResults.totalAmount)}
                          </span>
                        </div>
                        
                        {economicoWorkflowMode === 'create' && (
                          <button
                            onClick={saveReceiptProductsToInternalList}
                            className="w-full py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
                          >
                            Tutti i prodotti salvati
                          </button>
                        )}
                      </div>
                    </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default EconomicoWorkflowModal;
