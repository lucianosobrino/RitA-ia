import React from 'react';

const ActiveCardsModal = ({
  showActiveCardsModal,
  setShowActiveCardsModal,
  renderModalHelpButton,
  renderModalCloseButton,
  setExpandedActiveBarcode,
  activeShoppingStore,
  hasSelectedLoyaltyCard,
  selectableLoyaltyCards,
  setManualActiveCardName,
  manualActiveCardName,
  getLoyaltyCardLinkedStoreNames,
  getLoyaltyCardDisplayLabel,
  selectedLoyaltyStore,
  isNoLoyaltyCardSelected,
  selectedLoyaltyStoreLabel,
  selectedLoyaltyStoreFullLabel,
  codePreviewSrcByFormat,
  normalizeBarcodeFormatValue,
  toggleExpandedActiveBarcode,
  handleActiveBarcodeTouchEnd,
  lotteryNumber,
  taxCode,
  barcodeToSvgDataUrl,
  expandedActiveBarcode
}) => {
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  if (!showActiveCardsModal) return null;

  // Ordine alfabetico basato sulla label visualizzata
  const sortedCards = [...selectableLoyaltyCards].sort((a, b) => 
    getLoyaltyCardDisplayLabel(a).localeCompare(getLoyaltyCardDisplayLabel(b), "it")
  );

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[146] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative lisa-surface rounded-[2rem] w-full max-w-md p-4 shadow-2xl flex flex-col"
        style={{
          maxHeight:
            "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 1.5rem)",
        }}
      >
        <div className="flex items-center justify-between mb-2 shrink-0">
          {typeof renderModalHelpButton === 'function' && renderModalHelpButton("active-cards-modal", "Aiuto: Tessere attive")}
          <h4 className="flex-1 text-center text-sm font-black uppercase tracking-wide text-inherit">Tessere attive</h4>
          {typeof renderModalCloseButton === 'function' && renderModalCloseButton(() => { typeof setExpandedActiveBarcode === 'function' && setExpandedActiveBarcode(null); setShowActiveCardsModal(false); }, "Chiudi tessere attive")}
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="bg-slate-500/5 rounded-xl p-3 border border-slate-100/10 mb-3">
            <div className="text-[10px] font-black uppercase text-slate-500 mb-2 text-center tracking-widest">
              Carta Fedeltà Selezionata
            </div>

            <div className="mb-3 relative">
              {selectableLoyaltyCards.length === 0 ? (
                <div className="text-xs text-slate-400">Nessuna carta registrata.</div>
              ) : (
                <>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="w-full flex items-center justify-between px-3 py-2.5 lisa-input-box border border-slate-200/10 rounded-xl shadow-sm text-left active:bg-slate-500/10 transition-colors"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      {selectedLoyaltyStore?.logoUrl && !/no_card\.(jpg|jpeg)$/i.test(selectedLoyaltyStore.logoUrl) ? (
                        <img src={selectedLoyaltyStore.logoUrl} className="w-6 h-6 object-contain shrink-0" alt="" />
                      ) : (
                        <div className="w-6 h-6 rounded bg-slate-100 shrink-0 flex items-center justify-center">
                          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3">
                            <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
                            <line x1="2" y1="10" x2="22" y2="10" />
                          </svg>
                        </div>
                      )}
                      <span className="text-[11px] font-black uppercase truncate text-inherit">
                        {selectedLoyaltyStoreLabel || "Seleziona una carta..."}
                      </span>
                    </div>
                    <svg 
                      viewBox="0 0 24 24" 
                      width="16" 
                      height="16" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="3" 
                      className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>

                  {dropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 lisa-list-surface border border-slate-200/10 rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto p-1 animate-in fade-in slide-in-from-top-1">
                      {sortedCards.map((store) => (
                        <button
                          key={`dropdown-card-${store.name}`}
                          onClick={() => {
                            setManualActiveCardName(store.name);
                            setDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${manualActiveCardName === store.name ? "bg-blue-600/10 text-blue-500" : "hover:bg-slate-500/10 text-inherit"}`}
                        >
                          {store.logoUrl && (
                            <img src={store.logoUrl} className="w-5 h-5 object-contain shrink-0 bg-white p-0.5 rounded border border-slate-100" alt="" />
                          )}
                          <span className="text-[10px] font-black uppercase truncate">
                            {getLoyaltyCardDisplayLabel(store)}
                          </span>
                          {manualActiveCardName === store.name && (
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="4" className="ml-auto">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {hasSelectedLoyaltyCard && (
              <div className="mt-2">
                {selectedLoyaltyStore.logoUrl && (
                  <div className="mb-2 p-2 bg-white rounded-lg border border-slate-200/10">
                    <img
                      src={selectedLoyaltyStore.logoUrl}
                      alt="Logo carta fedelta"
                      className="w-full h-16 object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
                {selectedLoyaltyStore.barcode && !isNoLoyaltyCardSelected && (
                  <div className="mt-2 p-2 bg-white rounded-lg border border-slate-200/10">
                    <img
                      src={codePreviewSrcByFormat(
                        selectedLoyaltyStore.barcode,
                        selectedLoyaltyStore.barcodeFormat,
                        true // Mostra il valore testuale nel codice a barre
                      )}
                      alt={`${normalizeBarcodeFormatValue(selectedLoyaltyStore.barcodeFormat) === "qr_code" ? "QR" : "Barcode"} ${selectedLoyaltyStoreLabel}`}
                      onDoubleClick={() =>
                        toggleExpandedActiveBarcode({
                          key: `active-card-${selectedLoyaltyStore.name}-${selectedLoyaltyStore.barcode}`,
                          src: codePreviewSrcByFormat(
                            selectedLoyaltyStore.barcode,
                            selectedLoyaltyStore.barcodeFormat,
                            false // In espansione usiamo il layout pulito
                          ),
                          alt: `${normalizeBarcodeFormatValue(selectedLoyaltyStore.barcodeFormat) === "qr_code" ? "QR" : "Barcode"} ${selectedLoyaltyStoreLabel}`,
                          title: selectedLoyaltyStoreFullLabel,
                          clearCode: selectedLoyaltyStore.barcode,
                          logoUrl: (selectedLoyaltyStore.logoUrl || "").trim(),
                          isQr:
                            normalizeBarcodeFormatValue(selectedLoyaltyStore.barcodeFormat) ===
                            "qr_code",
                        })
                      }
                      onTouchEnd={(event) =>
                        handleActiveBarcodeTouchEnd(event, {
                          key: `active-card-${selectedLoyaltyStore.name}-${selectedLoyaltyStore.barcode}`,
                          src: codePreviewSrcByFormat(
                            selectedLoyaltyStore.barcode,
                            selectedLoyaltyStore.barcodeFormat,
                            false
                          ),
                          alt: `${normalizeBarcodeFormatValue(selectedLoyaltyStore.barcodeFormat) === "qr_code" ? "QR" : "Barcode"} ${selectedLoyaltyStoreLabel}`,
                          title: selectedLoyaltyStoreFullLabel,
                          clearCode: selectedLoyaltyStore.barcode,
                          logoUrl: (selectedLoyaltyStore.logoUrl || "").trim(),
                          isQr:
                            normalizeBarcodeFormatValue(selectedLoyaltyStore.barcodeFormat) ===
                            "qr_code",
                        })
                      }
                      className={
                        normalizeBarcodeFormatValue(selectedLoyaltyStore.barcodeFormat) ===
                        "qr_code"
                          ? "mx-auto w-40 h-40 object-contain"
                          : "w-full h-24 object-fill"
                      }
                    />
                  </div>
                )}
                {!selectedLoyaltyStore.barcode && !isNoLoyaltyCardSelected && (
                  <div className="text-xs text-slate-500 break-all mt-1 text-center font-bold">
                    Codice non disponibile
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Lotteria scontrini - Mostra solo se inserito */}
          {(lotteryNumber || "").trim() && (
            <div className="bg-slate-500/5 rounded-xl p-3 border border-slate-100/10 mb-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                  Lotteria scontrini:
                </div>
                <div className="text-xs font-black text-inherit font-mono tracking-wider">
                  {lotteryNumber}
                </div>
              </div>
              <div className="p-2 bg-white rounded-lg border border-slate-200/10">
                <img
                  src={barcodeToSvgDataUrl(lotteryNumber)}
                  alt="Barcode lotteria scontrini"
                  onDoubleClick={() =>
                    toggleExpandedActiveBarcode({
                      key: `lottery-${lotteryNumber}`,
                      src: barcodeToSvgDataUrl(lotteryNumber),
                      alt: "Barcode lotteria scontrini",
                      title: "Lotteria degli Scontrini",
                      clearCode: lotteryNumber,
                      logoUrl: "",
                      isQr: false,
                    })
                  }
                  onTouchEnd={(event) =>
                    handleActiveBarcodeTouchEnd(event, {
                      key: `lottery-${lotteryNumber}`,
                      src: barcodeToSvgDataUrl(lotteryNumber),
                      alt: "Barcode lotteria scontrini",
                      title: "Lotteria degli Scontrini",
                      clearCode: lotteryNumber,
                      logoUrl: "",
                      isQr: false,
                    })
                  }
                  className="w-full h-20 object-fill"
                />
              </div>
            </div>
          )}

          {/* Codice Fiscale - Mostra solo CF alfanumerico, barcode su doppio click */}
          {(taxCode || "").trim() && (
            <div 
              className="bg-slate-50 rounded-xl p-3 border border-slate-100 mb-3 cursor-pointer active:bg-slate-100 transition-colors"
              onDoubleClick={() =>
                toggleExpandedActiveBarcode({
                  key: `taxcode-${taxCode}`,
                  src: barcodeToSvgDataUrl(taxCode),
                  alt: "Barcode codice fiscale",
                  title: "Codice Fiscale",
                  clearCode: taxCode,
                  logoUrl: "",
                  isQr: false,
                })
              }
              onTouchEnd={(event) =>
                handleActiveBarcodeTouchEnd(event, {
                  key: `taxcode-${taxCode}`,
                  src: barcodeToSvgDataUrl(taxCode),
                  alt: "Barcode codice fiscale",
                  title: "Codice Fiscale",
                  clearCode: taxCode,
                  logoUrl: "",
                  isQr: false,
                })
              }
            >
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                  Codice Fiscale
                </div>
                <div className="text-[9px] font-black uppercase text-blue-500 italic">
                  Doppio tap per barcode
                </div>
              </div>
              <div className="mt-1 text-sm font-black text-inherit font-mono tracking-widest text-center py-1">
                {taxCode}
              </div>
            </div>
          )}

          <div className="mt-4 text-center">
            <div className="inline-flex rounded-full border border-slate-200/10 bg-slate-500/5 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400 shadow-sm">
              Doppio tap: ingrandisci / rimpicciolisci
            </div>
          </div>
        </div>

        {expandedActiveBarcode && (
          <div
            className="fixed inset-0 z-[166] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
            style={{ 
              paddingTop: "calc(var(--lisa-safe-top, 0px) + 1rem)",
              paddingBottom: "calc(var(--lisa-safe-bottom, 0px) + 1rem)" 
            }}
            onDoubleClick={() => setExpandedActiveBarcode(null)}
            onTouchEnd={(event) =>
              handleActiveBarcodeTouchEnd(event, {
                key: expandedActiveBarcode.key,
                src: expandedActiveBarcode.src,
                alt: expandedActiveBarcode.alt,
                title: expandedActiveBarcode.title,
                clearCode: expandedActiveBarcode.clearCode,
                logoUrl: expandedActiveBarcode.logoUrl,
                isQr: expandedActiveBarcode.isQr,
              })
            }
          >
            <div className="flex flex-col items-center gap-3 w-full">
              <div className="flex flex-col items-center gap-2">
                {(expandedActiveBarcode.logoUrl || "").trim() && (
                  <img
                    src={(expandedActiveBarcode.logoUrl || "").trim()}
                    alt={expandedActiveBarcode.title || "Negozio"}
                    className="h-10 max-w-[55vw] object-contain"
                  />
                )}
                <div className="text-white text-xs font-black uppercase tracking-[0.12em] text-center">
                  {expandedActiveBarcode.title || "Barcode"}
                </div>
              </div>
              <div className="rounded-2xl bg-white p-3 shadow-2xl max-w-[96vw]">
                <img
                  src={expandedActiveBarcode.src}
                  alt={expandedActiveBarcode.alt || "Barcode"}
                  className={
                    expandedActiveBarcode.isQr
                      ? "w-[80vw] h-[80vw] max-w-[80vh] max-h-[80vh] object-contain"
                      : "w-[80vw] max-w-[80vh] h-auto object-contain"
                  }
                />
              </div>
              <div className="text-white text-sm font-black tracking-[0.18em] text-center break-all max-w-[92vw]">
                {expandedActiveBarcode.clearCode || ""}
              </div>
              <div className="inline-flex rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-white">
                Doppio tap per rimpicciolire
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActiveCardsModal;
