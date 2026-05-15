import React from 'react';
import ReactDOM from 'react-dom';

const ProductPriceModal = ({
  showProductPriceModal,
  setShowProductPriceModal,
  selectedProductPriceName,
  renderModalCloseButton,
  selectedProductPriceMatchMode,
  setSelectedProductPriceMatchMode,
  selectedProductPriceRows,
  findStoreByName,
  selectedProductPriceLevelByRowId,
  formatEuroAmount
}) => {
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredRows = React.useMemo(() => {
    // 1. Deduplicazione (stesso prodotto, stesso negozio, stessa data)
    // Usiamo linkedName se disponibile per maggiore stabilità nella deduplicazione
    const seen = new Set();
    const uniqueRows = selectedProductPriceRows.filter(row => {
      const productName = row.linkedName || row.description;
      const key = `${productName}|${row.store}|${row.date}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // 2. Filtro ricerca
    if (!searchTerm.trim()) return uniqueRows;
    const term = searchTerm.toLowerCase();
    return uniqueRows.filter(row => {
      return (
        (row.description || "").toLowerCase().includes(term) ||
        (row.altDescription || "").toLowerCase().includes(term) ||
        (row.linkedName || "").toLowerCase().includes(term) ||
        (row.store || "").toLowerCase().includes(term)
      );
    });
  }, [selectedProductPriceRows, searchTerm]);

  if (!showProductPriceModal || typeof document === 'undefined') return null;

  const getPriceBgColor = (score) => {
    if (score === null || score === undefined || isNaN(score)) return "white";
    
    let r, g, b;
    if (score <= 0.5) {
      // MIGLIORE (score=0) -> VERDE
      // MEDIANO (score=0.5) -> GIALLO
      // Green 200 (187, 247, 208) to Yellow 200 (254, 240, 138)
      const ratio = score * 2;
      r = Math.floor(187 + (254 - 187) * ratio);
      g = Math.floor(247 + (240 - 247) * ratio);
      b = Math.floor(208 + (138 - 208) * ratio);
    } else {
      // MEDIANO (score=0.5) -> GIALLO
      // PEGGIORE (score=1) -> ROSSO
      // Yellow 200 (254, 240, 138) to Red 200 (254, 202, 202)
      const ratio = (score - 0.5) * 2;
      r = Math.floor(254 + (254 - 254) * ratio);
      g = Math.floor(240 + (202 - 240) * ratio);
      b = Math.floor(138 + (202 - 138) * ratio);
    }
    return `rgba(${r}, ${g}, ${b}, 0.9)`;
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[var(--z-modal-base,3000000)] flex items-center justify-center p-3 sm:p-4">
      <div 
        className="relative bg-white w-full max-w-lg rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 2rem)" }}
      >
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <div className="flex flex-col min-w-0 pr-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Storico Prezzi</div>
            <div className="text-sm font-black text-slate-800 truncate">{selectedProductPriceName}</div>
          </div>
          {renderModalCloseButton(() => setShowProductPriceModal(false), "Chiudi storico prezzi")}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-3">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtra per descrizione o negozio..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all pl-10"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </div>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {filteredRows.length === 0 ? (
            <div className="text-center text-[11px] text-slate-400 py-12 italic">
              {selectedProductPriceRows.length === 0 
                ? "Nessun valore economico rilevato per questo prodotto." 
                : "Nessun risultato corrisponde al filtro."}
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="grid grid-cols-[75px_1fr_auto] gap-2 bg-slate-100 px-3 py-2 text-[9px] font-black uppercase tracking-wide text-slate-500">
                <span>Data</span>
                <span>Supermercato</span>
                <span className="text-right">Prezzo</span>
              </div>
              <div className="divide-y divide-slate-100">
                {filteredRows.map((row) => {
                  const storeObj = findStoreByName(row.store);
                  const cardImg = storeObj?.fidelityFrontPhoto;
                  const logoSrc = storeObj?.logoUrl;
                  const levelScore = selectedProductPriceLevelByRowId.get(row.id);
                  const rowBgColor = getPriceBgColor(levelScore);
                  return (
                    <div 
                      key={row.id} 
                      className="grid grid-cols-[75px_1fr_auto] gap-2 px-3 py-2.5 text-[10px] text-slate-700 items-start"
                      style={{ backgroundColor: rowBgColor }}
                    >
                      <span className="font-bold pt-0.5 text-slate-500">{row.date || "-"}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 break-words leading-tight flex items-center gap-1.5">
                          <span className="uppercase tracking-tight">{row.store || "-"}</span>
                        </div>
                        {row.storeAddress && <div className="text-[9px] text-slate-500 break-words mt-0.5 leading-tight">{row.storeAddress}</div>}
                        {cardImg || logoSrc ? (
                          <img src={cardImg || logoSrc} alt={row.store || "negozio"} className="mt-1.5 h-4 max-w-[50px] object-contain rounded border border-slate-100 bg-white" />
                        ) : row.store === "DA FOTOGRAFIA" ? (
                          <div className="mt-1.5 w-6 h-6 flex items-center justify-center bg-slate-50 rounded border border-slate-100 text-slate-400">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3">
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                              <circle cx="12" cy="13" r="4" />
                            </svg>
                          </div>
                        ) : null}
                        {row.description && (selectedProductPriceMatchMode === "similar" || row.description !== selectedProductPriceName) && <div className="text-[9px] text-slate-400 break-words mt-1 italic leading-tight">{row.description}</div>}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-black text-slate-900">{formatEuroAmount(row.totalPrice)}</div>
                        <div className="text-[9px] font-bold text-slate-400 mt-0.5">
                          {row.unitPrice ? (typeof row.unitPrice === 'number' ? formatEuroAmount(row.unitPrice) : row.unitPrice) : "-"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>,
    document.body
  );
};

export default ProductPriceModal;
