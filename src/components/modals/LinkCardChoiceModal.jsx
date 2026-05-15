import React from 'react';
import ReactDOM from 'react-dom';

const LinkCardChoiceModal = ({
  showLinkCardChoiceModal,
  selectedStoreDetail,
  closeLinkCardChoiceModal,
  linkCardChoiceCandidates,
  barcodeFormatLabel,
  chooseLoyaltyCardForSelectedStore
}) => {
  if (!showLinkCardChoiceModal || !selectedStoreDetail || typeof document === 'undefined') {
    return null;
  }

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 'calc(var(--z-modal-confirm, 4000000) + 10)' }}>
      <div 
        className="bg-white rounded-[2rem] w-full max-w-lg p-4 sm:p-5 shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 2rem)" }}
      >
        <div className="overflow-y-auto pr-1">
          <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-black uppercase tracking-wide">
            Seleziona card
          </h4>
          <button
            onClick={closeLinkCardChoiceModal}
            className="bg-slate-100 text-slate-700 px-2 py-1 rounded-lg"
          >
            ✕
          </button>
        </div>

        <div className="text-xs text-slate-600 mb-3">
          Negozio:{" "}
          <span className="font-black text-slate-800">
            {selectedStoreDetail.name}
          </span>
        </div>

        <div className="text-[11px] text-slate-500 mb-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          Le card sono tutte selezionabili. In cima trovi prima quella gia collegata o la piu simile al nome del negozio.
        </div>

        {linkCardChoiceCandidates.length > 0 ? (
          <div className="space-y-2 mb-3 max-h-[52vh] overflow-y-auto pr-1">
            {linkCardChoiceCandidates.map((store, index) => (
              <div
                key={`link-card-${store.file || store.name}`}
                className="w-full text-left p-3 rounded-xl border border-slate-200 bg-slate-50"
              >
                {store.logoSrc ? (
                  <img
                    src={store.logoSrc}
                    alt={store.name}
                    className="w-full h-16 object-contain bg-white rounded-lg border border-slate-200 mb-2"
                  />
                ) : null}
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-slate-800">
                    {store.name}
                  </div>
                  <div className="flex items-center gap-1">
                    {store.__isCurrentCard && (
                      <span className="inline-flex rounded-full px-2 py-0.5 text-[9px] font-black uppercase bg-blue-100 text-blue-800">
                        Attuale
                      </span>
                    )}
                    {!store.__isCurrentCard && index === 0 && (store.__sortScore || 0) > 0 && (
                      <span className="inline-flex rounded-full px-2 py-0.5 text-[9px] font-black uppercase bg-emerald-100 text-emerald-800">
                        Suggerita
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-[11px] text-slate-600 mt-1 break-all">
                  {store.barcode || "Codice non disponibile"}
                </div>
                {store.barcodeFormat && (
                  <div className="text-[10px] text-slate-400 mt-0.5 uppercase">
                    {barcodeFormatLabel(store.barcodeFormat)}
                  </div>
                )}
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={() => chooseLoyaltyCardForSelectedStore(store)}
                    className={`rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-wide ${store.__isCurrentCard ? "bg-blue-100 text-blue-700" : "bg-blue-600 text-white"}`}
                  >
                    {store.__isCurrentCard ? "Gia selezionata" : "Seleziona"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-slate-500 mb-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            Nessuna card registrata.
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={closeLinkCardChoiceModal}
            className="bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase tracking-wide"
          >
            Annulla
          </button>
          <button
            onClick={() => chooseLoyaltyCardForSelectedStore(null)}
            className="bg-amber-500 text-white rounded-xl py-2 text-xs font-black uppercase tracking-wide"
          >
            Rimuovi card abbinata
          </button>
        </div>
      </div>
    </div>
  </div>,
    document.body,
  );
};

export default LinkCardChoiceModal;
