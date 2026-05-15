import React, { useState } from 'react';
import ReactDOM from 'react-dom';

const ProductManagerModal = ({
  showProductManager,
  setShowProductManager,
  renderModalHelpButton,
  modalTopIconButtonClass,
  tempProductName,
  setTempProductName,
  tempProductCategory,
  setTempProductCategory,
  handleAddProduct,
  products,
  handleRemoveProduct,
  categories,
  CATEGORIES,
  aiEnabled,
  getPriceHistoryForProduct,
  setSelectedProductPriceMatchMode,
  setSelectedProductPriceName,
  setShowProductPriceModal,
  renderModalCloseButton
}) => {
  const [filterCategories, setFilterCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  React.useEffect(() => {
    if (!showCategoryDropdown) return;
    const handleClickOutside = () => setShowCategoryDropdown(false);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showCategoryDropdown]);

  if (!showProductManager || typeof document === 'undefined') return null;

  const allCategories = [...CATEGORIES, ...categories].filter(c => c && c.name && String(c.name).trim() !== "");

  const filteredProducts = products.filter(p => {
    const matchesCategory = filterCategories.length === 0 || filterCategories.some(catId => 
      catId === p.categoryId || (catId && p.categoryId && String(catId).toLowerCase() === String(p.categoryId).toLowerCase())
    );
    const matchesSearch = (p.name || "").toLowerCase().includes((searchQuery || "").toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleCategory = (catId) => {
    setFilterCategories(prev => 
      prev.includes(catId) 
        ? prev.filter(id => id !== catId) 
        : [...prev, catId]
    );
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative lisa-surface rounded-[2.5rem] w-full max-w-md p-5 sm:p-6 shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) * 0.9)" }}
      >
        {renderModalCloseButton(() => setShowProductManager(false))}

        <div className="flex items-center justify-between mb-4">
          <h3 className="flex-1 text-center text-lg font-black text-inherit uppercase italic">
            Gestione Prodotti
          </h3>
          <div className="w-8 h-8 shrink-0" aria-hidden="true" />
        </div>

        {/* Filtri */}
        <div className="space-y-3 mb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Cerca prodotto..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-slate-200/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
          </div>

          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowCategoryDropdown(!showCategoryDropdown);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="w-full px-4 py-2.5 bg-white/5 border border-slate-200/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 uppercase font-bold italic text-left flex items-center justify-between transition-all active:scale-[0.98]"
            >
              <span className="truncate pr-2">
                {filterCategories.length === 0 
                  ? "Tutti i reparti" 
                  : filterCategories.length === 1 
                    ? (allCategories.find(c => c.id === filterCategories[0]) || 
                       allCategories.find(c => c.id && filterCategories[0] && String(c.id).toLowerCase() === String(filterCategories[0]).toLowerCase()))?.name || "Reparto sconosciuto"
                    : `${filterCategories.length} reparti selezionati`}
              </span>
              <svg 
                viewBox="0 0 24 24" 
                width="16" 
                height="16" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="3" 
                className={`transition-transform duration-200 shrink-0 ${showCategoryDropdown ? 'rotate-180' : ''}`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {showCategoryDropdown && (
              <div 
                className="absolute top-full left-0 right-0 mt-2 z-[100] lisa-surface border border-slate-200/20 rounded-2xl shadow-2xl max-h-64 overflow-y-auto p-2 animate-in fade-in slide-in-from-top-2"
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFilterCategories([]);
                    setShowCategoryDropdown(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors mb-1 ${filterCategories.length === 0 ? "bg-blue-600/10 text-blue-500" : "hover:bg-white/5 text-inherit"}`}
                >
                  <span className="w-5 h-5 flex items-center justify-center bg-white/5 rounded-full text-xs shrink-0">
                    🌍
                  </span>
                  <span className="text-xs font-black uppercase flex-1">Tutti i reparti</span>
                  {filterCategories.length === 0 && (
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="4" className="shrink-0">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
                
                <div className="h-px bg-slate-200/10 my-1 mx-2" />

                {allCategories.map(cat => {
                  const isSelected = filterCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCategory(cat.id);
                        setShowCategoryDropdown(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${isSelected ? "bg-blue-600/10 text-blue-500" : "hover:bg-white/5 text-inherit"}`}
                    >
                      <span className="w-5 h-5 flex items-center justify-center bg-white/5 rounded-full text-xs shrink-0">
                        {cat.icon || "📦"}
                      </span>
                      <span className="text-xs font-black uppercase flex-1 truncate">{cat.name}</span>
                      {isSelected && (
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="4" className="shrink-0">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8 text-slate-400 font-bold italic text-sm">
              {products.length === 0 ? "Nessun prodotto personalizzato" : "Nessun prodotto trovato"}
            </div>
          ) : (
            filteredProducts.map((p) => {
              const cat = allCategories.find(c => c.id === p.categoryId);
              const itemPriceHistory = getPriceHistoryForProduct ? getPriceHistoryForProduct(p.name) : [];
              const hasItemPriceHistory = itemPriceHistory && itemPriceHistory.length > 0;

              return (
                <div key={p.id} className="flex items-center justify-between p-3 lisa-list-surface rounded-xl border border-slate-100/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl shadow-inner border border-white/10 shrink-0">
                      {cat?.icon || "📦"}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold lisa-list-title text-sm uppercase">{p.name}</span>
                      <span className="text-[10px] lisa-list-muted font-black uppercase tracking-tighter italic">
                        {cat ? cat.name : "Nessun reparto"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {aiEnabled && hasItemPriceHistory && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProductPriceMatchMode("similar");
                          setSelectedProductPriceName(p.name);
                          setShowProductPriceModal(true);
                        }}
                        className="lisa-list-meta-btn p-1 rounded-lg border border-emerald-300/60 bg-emerald-500/10 text-emerald-800"
                        title="Storico prezzi"
                        aria-label={`Storico prezzi ${p.name}`}
                      >
                        <span className="flex items-center justify-center w-[16px] h-[16px] text-[14px] font-black leading-none">
                          €
                        </span>
                      </button>
                    )}
                    <button
                      onClick={() => handleRemoveProduct(p.name)}
                      className="text-rose-500 p-1 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Rimuovi"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProductManagerModal;
