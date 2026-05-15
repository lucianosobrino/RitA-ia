import React, { useState, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { getBestMatchingStandaloneLoyaltyCard } from '../../utils/storeUtils';
import StoreLogoBackground from '../StoreLogoBackground';

const ShoppingStoreModal = ({
  showShoppingStoreModal,
  setShowShoppingStoreModal,
  renderModalHelpButton,
  renderModalCloseButton,
  activeShoppingStore,
  setActiveShoppingStore,
  shoppingStoreRadiusMeters,
  setShoppingStoreRadiusMeters,
  loadShoppingNearbyStores,
  shoppingAutoMinStores,
  isLoadingShoppingStoreOptions,
  nearbyStoreSortMode,
  setNearbyStoreSortMode,
  sortedShoppingStoreOptions,
  selectShoppingStore,
  shoppingStoreGeoMessage,
  toggleFavoriteStore,
  userStores,
  selectableLoyaltyCards,
  onOpenLoyaltySelector,
  settingsMode = false,
  aiEnabled = true
}) => {
  if (!showShoppingStoreModal || typeof document === 'undefined') return null;

  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  const displayedStores = useMemo(() => {
    if (!showOnlyFavorites) return sortedShoppingStoreOptions;
    return sortedShoppingStoreOptions.filter(s => s.preferred);
  }, [sortedShoppingStoreOptions, showOnlyFavorites]);

  const findLoyaltyLogo = (store) => {
    // Se il negozio ha già un logoUrl (es. caricato dall'utente), lo usiamo
    if (store.logoUrl && !store.logoUrl.startsWith('cards/no_card')) {
      return store.logoUrl;
    }
    
    // Altrimenti cerchiamo una carta fedeltà corrispondente
    const matchingCard = getBestMatchingStandaloneLoyaltyCard(store.name, selectableLoyaltyCards);
    if (matchingCard && matchingCard.logoUrl && !matchingCard.logoUrl.startsWith('cards/no_card')) {
      return matchingCard.logoUrl;
    }
    
    return null;
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[var(--z-modal-base,3000000)] flex items-center justify-center p-6">
      <div className="relative lisa-surface rounded-[2rem] w-full max-w-md p-5 shadow-2xl flex flex-col"
           style={{ maxHeight: "calc(var(--lisa-vh, 100vh) * 0.9)" }}>
        {typeof renderModalCloseButton === 'function' && renderModalCloseButton(() => setShowShoppingStoreModal(false), "Chiudi")}
        <div className="flex items-center justify-between mb-3 shrink-0">
          <h4 className="flex-1 text-center text-sm font-black uppercase tracking-wide text-inherit">
            {settingsMode ? "elenco dei negozi" : "Seleziona negozio per la spesa"}
          </h4>
        </div>

        <div className="overflow-y-auto pr-1 flex-1 space-y-4">
          <section>
            {aiEnabled ? (
              <>
                <div className="text-[10px] font-black uppercase text-slate-500 mb-1">
                  Ricerca automatica (entro {(shoppingStoreRadiusMeters / 1000).toFixed(1)} km)
                </div>
                <div className="mb-2 flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <button
                    onClick={async () => {
                      setShoppingStoreRadiusMeters(500);
                      await loadShoppingNearbyStores(500, {
                        autoExpand: true,
                        minStores: shoppingAutoMinStores,
                      });
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase bg-indigo-600 text-white shadow-sm"
                    type="button"
                    disabled={isLoadingShoppingStoreOptions}
                    title={`Auto: allarga la ricerca finche trova almeno ${shoppingAutoMinStores} negozi`}
                  >
                    Auto ({shoppingAutoMinStores})
                  </button>
                  {[500, 1000, 2000, 5000].map((radius) => (
                    <button
                      key={`shopping-radius-${radius}`}
                      onClick={async () => {
                        setShoppingStoreRadiusMeters(radius);
                        await loadShoppingNearbyStores(radius);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${shoppingStoreRadiusMeters === radius ? "bg-blue-600 text-white shadow-sm" : "bg-white text-slate-600 border border-slate-200 hover:border-blue-300"}`}
                      type="button"
                      disabled={isLoadingShoppingStoreOptions}
                    >
                      {radius >= 1000 ? `${(radius / 1000).toFixed(radius % 1000 === 0 ? 0 : 1)} km` : `${radius} m`}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <button
                    onClick={() => setNearbyStoreSortMode("distance")}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${nearbyStoreSortMode === "distance" ? "bg-slate-800 text-white shadow-sm" : "bg-white text-slate-600 border border-slate-200"}`}
                    type="button"
                  >
                    Distanza
                  </button>
                  <button
                    onClick={() => setNearbyStoreSortMode("alphabetical")}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase ml-1 transition-all ${nearbyStoreSortMode === "alphabetical" ? "bg-slate-800 text-white shadow-sm" : "bg-white text-slate-600 border border-slate-200"}`}
                    type="button"
                  >
                    A-Z
                  </button>
                </div>
              </>
            ) : (
              <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/50 text-center">
                <div className="text-[10px] font-black uppercase text-blue-600 mb-1">
                  Ricerca automatica disattivata
                </div>
                <div className="text-[11px] text-slate-600 leading-relaxed italic">
                  La ricerca intelligente dei negozi vicini richiede l'IA attiva. Attivala per trovare i supermercati intorno a te.
                </div>
              </div>
            )}
          </section>

          <section className="space-y-2">
            <div className="text-[10px] font-black uppercase text-slate-500 mb-1 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span>Negozi disponibili</span>
                <button
                  onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all ${showOnlyFavorites ? "bg-amber-100 border-amber-300 text-amber-700 shadow-sm" : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300"}`}
                  type="button"
                >
                  <span className="text-[10px]">{showOnlyFavorites ? "⭐" : "☆"}</span>
                  <span className="text-[8px] font-black uppercase">Solo preferiti</span>
                </button>
              </div>
              {isLoadingShoppingStoreOptions && (
                <span className="flex items-center gap-1.5 text-blue-600 animate-pulse lowercase font-bold">
                  <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                  ricerca...
                </span>
              )}
            </div>

            {!settingsMode && (
              <button
                onClick={() => {
                  selectShoppingStore({ type: "neutral", name: "", distanceKm: null });
                }}
                className={`w-full text-center px-3 py-3 rounded-2xl border-2 font-bold text-sm transition-all ${activeShoppingStore?.type === "neutral" ? "border-blue-500 bg-blue-50 text-blue-700 shadow-md scale-[1.02]" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}
              >
                Nessun negozio/supermercato selezionato
              </button>
            )}

            {sortedShoppingStoreOptions.length === 0 && !isLoadingShoppingStoreOptions ? (
              <div className="text-xs text-slate-400 py-4 text-center">
                Nessun negozio disponibile: aggiungi negozi scelti oppure abilita la geolocalizzazione.
              </div>
            ) : displayedStores.length === 0 && !isLoadingShoppingStoreOptions ? (
              <div className="text-xs text-slate-400 py-4 text-center">
                Nessun negozio tra i preferiti corrisponde alla ricerca.
              </div>
            ) : (
              <div className="space-y-2">
                {displayedStores.map((store) => {
                  const isSelected = activeShoppingStore?.name === store.name;
                  const loyaltyLogo = findLoyaltyLogo(store);
                  
                  return (
                    <div
                      key={`nearby-${store.name}-${store.address}-${store.latitude ?? "na"}-${store.longitude ?? "na"}`}
                      className={`relative flex items-stretch rounded-2xl border-2 transition-all overflow-hidden ${isSelected ? "border-blue-500 bg-blue-50 shadow-md scale-[1.02]" : "border-slate-100 bg-white hover:border-slate-200"}`}
                    >
                      <StoreLogoBackground logoUrl={loyaltyLogo} opacity="opacity-[0.15]" />
                      <button
                        onClick={() => selectShoppingStore({ ...store, type: store?.sourceNearby ? "nearby" : "preferred" })}
                        className="flex-1 text-left px-3 py-3 relative z-10"
                      >
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`font-bold text-sm leading-tight ${isSelected ? "text-blue-900" : "text-slate-800"}`}>
                            {store.name}
                          </span>
                          {loyaltyLogo && (
                            <img 
                              src={loyaltyLogo.startsWith('cards/') ? loyaltyLogo : loyaltyLogo} 
                              alt="Loyalty" 
                              className="w-4 h-4 rounded-full object-cover border border-slate-100"
                              onError={(e) => e.target.style.display = 'none'}
                            />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 line-clamp-1">
                          {store.address || "Indirizzo non disponibile"}
                        </div>
                        {Number.isFinite(store.distanceKm) && store.distanceKm > 0 && (
                          <div className="text-[10px] font-bold text-blue-600 mt-0.5">
                            {Math.round(store.distanceKm * 1000)} m da te
                          </div>
                        )}
                      </button>

                      <div className="flex flex-col border-l relative z-10">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavoriteStore(store);
                          }}
                          className={`flex-1 px-3 flex items-center justify-center transition-colors ${store.preferred ? "text-amber-400 bg-amber-50/30 hover:bg-amber-100/50" : "text-slate-300 hover:bg-slate-50 hover:text-amber-300"}`}
                          title={store.preferred ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"}
                        >
                          <span className="text-lg">{store.preferred ? "⭐" : "☆"}</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (typeof onOpenLoyaltySelector === 'function') {
                              onOpenLoyaltySelector(store);
                            }
                          }}
                          className="flex-1 px-3 flex items-center justify-center border-t border-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-500 transition-colors"
                          title="Associa/Gestisci Carta Fedeltà"
                        >
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
                            <line x1="2" y1="10" x2="22" y2="10" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {shoppingStoreGeoMessage && (
            <div className="text-[10px] text-slate-400 italic text-center px-4">
              {shoppingStoreGeoMessage}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ShoppingStoreModal;
