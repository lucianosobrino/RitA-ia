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
        className="relative lisa-surface rounded-[2.5rem] w-full max-w-md p-5 sm:p-6 shadow-2xl flex flex-col"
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
          <h3 className="flex-1 text-center text-lg font-black text-inherit uppercase italic">
            Gestione Prodotti
          </h3>
          <div className="w-8 h-8 shrink-0" aria-hidden="true" />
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
                <div key={p.id} className="flex items-center justify-between p-3 lisa-list-surface rounded-xl border border-slate-100/10">
                  <div className="flex flex-col">
                    <span className="font-bold lisa-list-title text-sm uppercase">{p.name}</span>
                    <span className="text-[10px] lisa-list-muted font-black uppercase tracking-tighter italic">
                      {cat ? `${cat.icon} ${cat.name}` : "Nessun reparto"}
                    </span>
                  </div>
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
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductManagerModal;
