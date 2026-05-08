import React from 'react';
import ReactDOM from 'react-dom';
import { getBestMatchingStandaloneLoyaltyCard } from '../../utils/storeUtils';
import StoreLogoBackground from '../StoreLogoBackground';

const StoreLoyaltyManagerModal = ({
  showStoreManager,
  setShowStoreManager,
  showLoyaltyManager,
  setShowLoyaltyManager,
  renderModalHelpButton,
  modalTopIconButtonClass,
  tempStoreName,
  setTempStoreName,
  handleAddStore,
  stores,
  handleRemoveStore,
  toggleUserStore,
  // Geolocation props
  shoppingNearbyStores,
  isLoadingShoppingStoreOptions,
  loadShoppingNearbyStores,
  shoppingStoreRadiusMeters,
  setShoppingStoreRadiusMeters,
  shoppingAutoMinStores,
  shoppingStoreGeoMessage,
  // Loyalty props
  selectableLoyaltyCards,
  getLoyaltyCardUsageCount,
  openRegisterLoyaltyCardModal,
  openEditRegisteredLoyaltyCardModal,
  setLoyaltyCardToDeleteConfirm,
  handleOpenStoreDetail,
  renderModalCloseButton,
  isSelectionMode,
  loyaltySelectorTargetStore,
  selectedLoyaltyCard,
  setSelectedLoyaltyCard,
  onConfirmLoyaltySelection
}) => {
  const [storeViewMode, setStoreViewMode] = React.useState("saved"); // "saved" or "search"

  if ((!showStoreManager && !showLoyaltyManager) || typeof document === 'undefined') return null;

  const isStoreSaved = (store) => {
    return stores.some(
      (s) =>
        s.name.toLowerCase() === store.name.toLowerCase() &&
        (s.address === store.address ||
          (s.latitude === store.latitude && s.longitude === store.longitude)),
    );
  };

  const findLoyaltyLogo = (store) => {
    if (store.logoUrl && !store.logoUrl.includes('no_card')) {
      return store.logoUrl;
    }
    const matchingCard = getBestMatchingStandaloneLoyaltyCard(store.name, selectableLoyaltyCards);
    if (matchingCard && matchingCard.logoUrl && !matchingCard.logoUrl.includes('no_card')) {
      return matchingCard.logoUrl;
    }
    return null;
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[9995] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative lisa-surface rounded-[2rem] w-full max-w-md p-4 sm:p-5 shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 1.5rem)" }}
      >
        <div className="flex items-center justify-between mb-3">
          {renderModalHelpButton(
            showStoreManager ? "store-manager-modal" : "loyalty-manager-modal",
            showStoreManager ? "Aiuto: Gestione Negozi" : "Aiuto: Carte Fedeltà"
          )}
          <div className="flex-1 flex flex-col items-center min-w-0 px-2">
            <h3 className="text-center text-[13px] sm:text-base font-black text-inherit uppercase italic leading-tight">
              {isSelectionMode 
                ? "Assegna carta al negozio:" 
                : (showStoreManager ? "Gestione Negozi" : "Gestione Carte Fedeltà")}
            </h3>
            {isSelectionMode && loyaltySelectorTargetStore && (
              <span className="text-[10px] sm:text-xs font-bold text-blue-600 uppercase truncate max-w-full">
                {loyaltySelectorTargetStore.name}
              </span>
            )}
          </div>
          {renderModalCloseButton(() => {
            setShowStoreManager(false);
            setShowLoyaltyManager(false);
          }, "Chiudi")}
        </div>

        {showStoreManager ? (
          <>
            <div className="flex lisa-input-box p-1 rounded-2xl mb-3 border border-slate-100/10">
              <button
                onClick={() => setStoreViewMode("saved")}
                className={`flex-1 py-2 text-xs font-black uppercase rounded-xl transition-all ${storeViewMode === "saved" ? "bg-white text-slate-800 shadow-sm" : "text-inherit opacity-60"}`}
              >
                Salvati ({stores.length})
              </button>
              <button
                onClick={() => setStoreViewMode("search")}
                className={`flex-1 py-2 text-xs font-black uppercase rounded-xl transition-all ${storeViewMode === "search" ? "bg-white text-slate-800 shadow-sm" : "text-inherit opacity-60"}`}
              >
                Cerca Vicini
              </button>
            </div>

            {storeViewMode === "saved" ? (
              <>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={tempStoreName}
                    onChange={(e) => setTempStoreName(e.target.value)}
                    placeholder="Nuovo negozio manuale..."
                    className="flex-1 lisa-input-box border-2 border-slate-100/10 rounded-xl px-4 py-2 text-sm font-bold lisa-focus-accent outline-none"
                  />
                  <button
                    onClick={handleAddStore}
                    className="lisa-bg-accent text-white p-2 rounded-xl active:scale-95 transition-all shadow-md"
                    title="Aggiungi negozio"
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                  {stores.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 font-bold italic text-sm">
                      Nessun negozio salvato
                    </div>
                  ) : (
                    stores.map((s) => {
                      const loyaltyLogo = findLoyaltyLogo(s);
                      return (
                        <div key={s.id || s.name} className="relative flex items-center justify-between p-3 lisa-list-surface rounded-xl border border-slate-100/10 overflow-hidden group">
                          <StoreLogoBackground logoUrl={loyaltyLogo} />
                          <div className="flex flex-col min-w-0 flex-1 relative z-10">
                            <span className="font-bold lisa-list-title text-sm uppercase truncate">{s.name}</span>
                            {s.address && <span className="text-[10px] lisa-list-muted truncate">{s.address}</span>}
                          </div>
                          <button
                            onClick={() => handleRemoveStore(s.id || s.name)}
                            className="text-rose-500 p-1 hover:bg-rose-50 rounded-lg transition-colors ml-2 relative z-10"
                            title="Rimuovi"
                          >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="mb-3 flex flex-wrap items-center gap-1 rounded-xl border border-slate-100/10 lisa-input-box p-1">
                  <button
                    onClick={async () => {
                      setShoppingStoreRadiusMeters(500);
                      await loadShoppingNearbyStores(500, {
                        autoExpand: true,
                        minStores: shoppingAutoMinStores,
                      });
                    }}
                    className="px-2 py-1.5 rounded-lg text-[9px] font-black uppercase bg-indigo-600 text-white shadow-sm"
                    type="button"
                    disabled={isLoadingShoppingStoreOptions}
                  >
                    Auto ({shoppingAutoMinStores})
                  </button>
                  {[500, 1000, 2000, 5000].map((radius) => (
                    <button
                      key={`search-radius-${radius}`}
                      onClick={async () => {
                        setShoppingStoreRadiusMeters(radius);
                        await loadShoppingNearbyStores(radius);
                      }}
                      className={`px-2 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${shoppingStoreRadiusMeters === radius ? "bg-blue-600 text-white shadow-sm" : "lisa-list-muted hover:bg-slate-200/20"}`}
                      type="button"
                      disabled={isLoadingShoppingStoreOptions}
                    >
                      {radius >= 1000 ? `${(radius / 1000).toFixed(0)}km` : `${radius}m`}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-2">
                  {isLoadingShoppingStoreOptions ? (
                    <div className="text-center py-12">
                      <div className="lisa-spinner mx-auto mb-3"></div>
                      <div className="text-xs text-slate-500 font-bold uppercase animate-pulse">Ricerca in corso...</div>
                    </div>
                  ) : shoppingNearbyStores.length === 0 ? (
                    <div className="text-center py-12 px-4">
                      <span className="text-3xl grayscale opacity-30">📍</span>
                      <div className="text-xs text-slate-400 font-bold mt-2">
                        Seleziona un raggio o usa "Auto" per trovare i negozi intorno a te.
                      </div>
                    </div>
                  ) : (
                    shoppingNearbyStores.map((store) => {
                      const saved = isStoreSaved(store);
                      const loyaltyLogo = findLoyaltyLogo(store);
                      return (
                        <div
                          key={`nearby-mgr-${store.name}-${store.latitude}-${store.longitude}`}
                          className="relative flex items-center justify-between p-3 lisa-list-surface rounded-xl border border-slate-100/10 group transition-all overflow-hidden"
                        >
                          <StoreLogoBackground logoUrl={loyaltyLogo} />
                          <div className="flex flex-col min-w-0 flex-1 relative z-10">
                            <span className="font-bold lisa-list-title text-sm uppercase truncate">{store.name}</span>
                            <span className="text-[10px] lisa-list-muted truncate">{store.address}</span>
                            {Number.isFinite(store.distanceKm) && store.distanceKm > 0 && (
                              <span className="text-[9px] font-black text-blue-500 uppercase">
                                {Math.round(store.distanceKm * 1000)} metri
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => toggleUserStore(store)}
                            className={`ml-3 w-10 h-10 rounded-xl flex items-center justify-center transition-all relative z-10 ${
                              saved 
                                ? "bg-amber-100 text-amber-500 border border-amber-200 scale-105" 
                                : "bg-white text-slate-300 border border-slate-200 hover:border-amber-300 hover:text-amber-400"
                            }`}
                            title={saved ? "Rimuovi dai preferiti" : "Salva nei preferiti"}
                          >
                            <span className="text-lg">{saved ? "⭐" : "☆"}</span>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {shoppingStoreGeoMessage && (
                  <div className="mt-4 text-[9px] font-bold text-slate-400 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 italic uppercase tracking-tighter">
                    {shoppingStoreGeoMessage}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-3">
              <button
                onClick={openRegisterLoyaltyCardModal}
                className="w-full bg-emerald-600 text-white rounded-2xl py-2.5 text-xs font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all"
              >
                Aggiungi carta fedeltà
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2">
              {selectableLoyaltyCards.length === 0 ? (
                <div className="text-slate-400 text-xs font-bold text-center py-8 italic">
                  Nessuna carta fedeltà memorizzata.
                </div>
              ) : (
                <div className="space-y-2 pb-4">
                  {selectableLoyaltyCards.map((store) => {
                    const isNoCardOption =
                      String(store?.name || "").trim().toLowerCase() ===
                      "nessuna carta fedelta";
                    const isSelected = selectedLoyaltyCard?.name === store.name;
                    return (
                      <div
                        key={store.name}
                        className={`relative flex items-center justify-between gap-2 border rounded-xl px-3 py-1.5 overflow-hidden transition-all ${
                          isSelected 
                            ? "border-blue-500 bg-blue-50 shadow-md scale-[1.01]" 
                            : isNoCardOption
                              ? "border-amber-300 bg-amber-50 shadow-sm"
                              : "lisa-list-surface"
                        }`}
                      >
                        {!isNoCardOption && <StoreLogoBackground logoUrl={store.logoUrl} opacity="opacity-[0.1]" />}
                        <button
                          onClick={() => {
                            if (isSelectionMode) {
                              setSelectedLoyaltyCard(store);
                            } else {
                              handleOpenStoreDetail(store);
                            }
                          }}
                          className="flex items-center gap-2 min-w-0 text-left flex-1 relative z-10"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-black lisa-list-title truncate uppercase tracking-tight">
                              {store.name}
                            </div>
                            {!isNoCardOption && (
                              <div className="text-[10px] lisa-list-muted truncate font-mono bg-white/10 px-1 rounded inline-block">
                                {store.barcode || "-"}
                              </div>
                            )}
                            {isNoCardOption && (
                              <div className="text-[10px] text-amber-700 font-black uppercase italic">
                                Card predefinita (Nessuna)
                              </div>
                            )}
                            <div className="text-[9px] lisa-list-muted font-bold uppercase mt-0.5">
                              usata da {getLoyaltyCardUsageCount(store)}{" "}
                              {getLoyaltyCardUsageCount(store) === 1
                                ? "negozio"
                                : "negozi"}
                            </div>
                          </div>
                        </button>
                        <div className="flex items-center gap-1 shrink-0 relative z-10">
                          {!isNoCardOption && (
                            <button
                              className="bg-blue-100 text-blue-700 rounded-xl px-2 py-1.5 text-xs font-bold hover:bg-blue-200 transition-all active:scale-90"
                              title="Modifica card"
                              onClick={() => openEditRegisteredLoyaltyCardModal(store)}
                            >
                              ✎
                            </button>
                          )}
                          {!isNoCardOption && (
                            <button
                              className="bg-rose-100 text-rose-700 rounded-xl px-2 py-1.5 text-xs font-bold hover:bg-rose-200 transition-all active:scale-90"
                              title="Elimina card"
                              onClick={() => setLoyaltyCardToDeleteConfirm(store)}
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {isSelectionMode && showLoyaltyManager && (
          <div className="mt-4 pt-4 border-t border-slate-100 shrink-0">
            <button
              onClick={() => onConfirmLoyaltySelection(selectedLoyaltyCard)}
              disabled={!selectedLoyaltyCard}
              className={`w-full py-4 rounded-2xl font-black uppercase tracking-wider shadow-lg active:scale-95 transition-all ${
                selectedLoyaltyCard 
                  ? "bg-slate-900 text-white hover:bg-slate-800" 
                  : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
              }`}
            >
              Conferma Selezione
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default StoreLoyaltyManagerModal;
