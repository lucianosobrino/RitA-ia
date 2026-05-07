import React from 'react';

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
  CATEGORIES
}) => {
  if (!showProductManager) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative bg-white rounded-[2.5rem] w-full max-w-md p-5 sm:p-6 shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - 0.75rem)" }}
      >
        <button
          onClick={() => setShowProductManager(false)}
          className={`absolute top-3 right-3 ${modalTopIconButtonClass}`}
          title="Chiudi"
          aria-label="Chiudi"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="flex items-center justify-between mb-4">
          {renderModalHelpButton("product-manager-modal", "Aiuto: Gestione Prodotti")}
          <h3 className="flex-1 text-center text-lg font-black text-slate-800 uppercase italic">
            Gestione Prodotti
          </h3>
          <div className="w-8 h-8 shrink-0" aria-hidden="true" />
        </div>

        <div className="space-y-2 mb-4">
          <input
            type="text"
            value={tempProductName}
            onChange={(e) => setTempProductName(e.target.value)}
            placeholder="Nome prodotto..."
            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2 text-sm font-bold lisa-focus-accent outline-none"
          />
          <div className="flex gap-2">
            <select
              value={tempProductCategory}
              onChange={(e) => setTempProductCategory(e.target.value)}
              className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-xl px-3 py-2 text-sm font-bold lisa-focus-accent outline-none"
            >
              <option value="">Seleziona Reparto</option>
              {[...CATEGORIES, ...categories.filter(c => !CATEGORIES.some(sys => sys.id === c.id))].map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
            <button
              onClick={handleAddProduct}
              className="lisa-bg-accent text-white p-2 rounded-xl active:scale-95 transition-all shadow-md"
              title="Aggiungi prodotto"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {products.length === 0 ? (
            <div className="text-center py-8 text-slate-400 font-bold italic text-sm">
              Nessun prodotto personalizzato
            </div>
          ) : (
            products.map((p) => {
              const cat = [...CATEGORIES, ...categories].find(c => c.id === p.categoryId);
              return (
                <div key={p.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700 text-sm uppercase">{p.name}</span>
                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-tighter italic">
                      {cat ? `${cat.icon} ${cat.name}` : "Nessun reparto"}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveProduct(p.id)}
                    className="text-rose-500 p-1 hover:bg-rose-50 rounded-lg transition-colors"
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
      </div>
    </div>
  );
};

export default ProductManagerModal;
