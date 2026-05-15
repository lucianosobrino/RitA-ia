import React from 'react';
import ReactDOM from 'react-dom';
import { calculateReceiptTotal } from '../../hooks/useReceipts';

const EconomicoModal = ({
  showEconomicoModal,
  setShowEconomicoModal,
  renderModalHelpButton,
  renderModalCloseButton,
  aiEnabled,
  economicoRecords,
  formatEuroAmount,
  findStoreByName,
  receiptPhotoCacheByRecordId,
  setEconomicoCurrentResults,
  normalizeReceiptItemsForDraft,
  setEconomicoWorkflowMode,
  setEconomicoWorkflowStep,
  setShowEconomicoWorkflowModal,
  setEconomicoReceiptToDelete,
  openEconomicoWorkflow,
  closeEconomicoModal,
  economicoReceiptSortMode,
  setEconomicoReceiptSortMode
}) => {
  if (!showEconomicoModal) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative bg-white rounded-[2.5rem] w-full max-w-2xl p-5 sm:p-6 shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - 0.75rem)" }}
      >
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          {renderModalHelpButton("economico-modal", "Aiuto: Gestione Economica")}
          <h3 className="flex-1 text-center text-lg font-black text-slate-800 uppercase italic">
            € Gestione Economica
          </h3>
          {renderModalCloseButton(closeEconomicoModal, "Chiudi gestione economica")}
        </div>

        <div className="flex items-center justify-between mb-4 bg-slate-50 p-2 rounded-xl border border-slate-100">
          <span className="text-[10px] font-black uppercase text-slate-500 ml-2">Ordina per:</span>
          <div className="flex gap-1">
            <button
              onClick={() => setEconomicoReceiptSortMode("date_desc")}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                economicoReceiptSortMode === "date_desc" ? "bg-slate-800 text-white shadow-md" : "text-slate-500 hover:bg-slate-200"
              }`}
            >
              Data Scontrino
            </button>
            <button
              onClick={() => setEconomicoReceiptSortMode("store_asc")}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                economicoReceiptSortMode === "store_asc" ? "bg-slate-800 text-white shadow-md" : "text-slate-500 hover:bg-slate-200"
              }`}
            >
              Negozio
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          {economicoRecords.length === 0 ? (
            <div className="text-center py-12 text-slate-400 font-bold italic text-sm">
              Nessun scontrino salvato
            </div>
          ) : (
            <div className="space-y-2">
              {economicoRecords.map((record) => {
                const store = findStoreByName(record.store);
                return (
                  <div key={record.id} className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-black text-slate-800 truncate leading-tight uppercase">
                        {record.store || "Sconosciuto"}
                      </p>
                      <p className="text-[10px] text-slate-500 font-bold">{record.date}</p>
                    </div>

                    <div className="shrink-0">
                      {store?.logoUrl ? (
                        <img src={store.logoUrl} alt={record.store} className="h-8 w-auto object-contain bg-slate-50 rounded border border-slate-100 p-0.5" />
                      ) : record.store === "DA FOTOGRAFIA" ? (
                        <div className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded border border-slate-200 text-slate-500" title="Inserito da fotografia">
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                          </svg>
                        </div>
                      ) : null}
                    </div>

                    <div className="text-right min-w-[70px]">
                      <p className="text-[9px] text-slate-400 font-bold uppercase leading-none mb-0.5">
                        {record.items?.length || 0} prod.
                      </p>
                      <p className="text-[13px] font-black text-slate-800 leading-none">
                        {formatEuroAmount(record.totalAmount)}
                      </p>
                    </div>

                    <div className="flex gap-1 shrink-0">
                      {(receiptPhotoCacheByRecordId[record.id] || record.receiptPhotoDataUrl) && (
                        <button
                          onClick={() => {
                            const cachedPhoto = receiptPhotoCacheByRecordId[record.id] || "";
                            const normalizedItems = normalizeReceiptItemsForDraft(record.items);
                            setEconomicoCurrentResults({
                              ...record,
                              items: normalizedItems,
                              totalAmount: (Number.isFinite(Number(record.totalAmount)) && Number(record.totalAmount) > 0) 
                                ? record.totalAmount 
                                : calculateReceiptTotal(record.items),
                              receiptPhotoDataUrl: cachedPhoto || record.receiptPhotoDataUrl || "",
                            });
                            setEconomicoWorkflowMode("create");
                            setEconomicoWorkflowStep(2);
                            setShowEconomicoWorkflowModal(true);
                          }}
                          className="w-9 h-9 flex items-center justify-center bg-blue-50 text-blue-600 rounded-xl border border-blue-100 hover:bg-blue-100 active:scale-95 transition-all"
                          title="Visiona scontrino"
                        >
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          const cachedPhoto = receiptPhotoCacheByRecordId[record.id] || "";
                          const normalizedItems = normalizeReceiptItemsForDraft(record.items);
                          setEconomicoCurrentResults({
                            ...record,
                            items: normalizedItems,
                            totalAmount: (Number.isFinite(Number(record.totalAmount)) && Number(record.totalAmount) > 0) 
                              ? record.totalAmount 
                              : calculateReceiptTotal(record.items),
                            receiptPhotoDataUrl: cachedPhoto || record.receiptPhotoDataUrl || "",
                          });
                          setEconomicoWorkflowMode("create");
                          setEconomicoWorkflowStep(2);
                          setShowEconomicoWorkflowModal(true);
                        }}
                        className="bg-emerald-600 text-white rounded-xl px-3 py-2 text-[10px] font-black uppercase shadow-sm active:scale-95 transition-all"
                      >
                        Apri
                      </button>
                      <button
                        onClick={() => setEconomicoReceiptToDelete(record)}
                        className="w-9 h-9 flex items-center justify-center bg-rose-50 text-rose-500 rounded-xl border border-rose-100 hover:bg-rose-100 active:scale-95 transition-all"
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex gap-3">
          <button
            onClick={openEconomicoWorkflow}
            disabled={!aiEnabled}
            className={`flex-1 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg transition-all active:scale-95 ${
              aiEnabled ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400 grayscale"
            }`}
          >
            Aggiungi Scontrino
          </button>
          <button
            onClick={closeEconomicoModal}
            className="flex-1 py-4 rounded-2xl text-xs font-black uppercase tracking-widest bg-slate-900 text-white shadow-lg active:scale-95"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default EconomicoModal;
