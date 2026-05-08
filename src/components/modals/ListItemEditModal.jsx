import React from 'react';

const ListItemEditModal = ({
  showListItemEditModal,
  renderModalCloseButton,
  closeListItemEditModal,
  listItemEditNameDraft,
  setListItemEditNameDraft,
  listItemEditNoteDraft,
  setListItemEditNoteDraft,
  saveListItemEdit
}) => {
  if (!showListItemEditModal) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[83] flex items-center justify-center p-6">
      <div className="relative lisa-surface rounded-[2.5rem] w-full max-w-md p-6 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="w-8 h-8 shrink-0" aria-hidden="true" />
          <h3 className="flex-1 text-center text-lg font-black uppercase italic tracking-tight text-inherit">
            Modifica prodotto
          </h3>
          {renderModalCloseButton(closeListItemEditModal, "Chiudi modifica prodotto")}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 mb-2">
              Nome prodotto
            </label>
            <input
              type="text"
              value={listItemEditNameDraft}
              onChange={(e) => setListItemEditNameDraft(e.target.value)}
              className="w-full lisa-input-box border-2 border-slate-100/10 rounded-xl px-3 py-3 text-sm font-bold lisa-focus-accent outline-none"
              placeholder="Es. Pane"
              title="Nome prodotto"
              aria-label="Nome prodotto"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 mb-2">
              Note
            </label>
            <textarea
              value={listItemEditNoteDraft}
              onChange={(e) => setListItemEditNoteDraft(e.target.value)}
              className="w-full min-h-[110px] lisa-input-box border-2 border-slate-100/10 rounded-xl px-3 py-3 text-sm font-bold lisa-focus-accent outline-none resize-none"
              placeholder="Es. integrale, senza lattosio, formato grande"
              title="Note prodotto"
              aria-label="Note prodotto"
            />
            <p className="mt-2 text-[10px] font-semibold text-slate-400">
              Le note verranno salvate tra parentesi accanto al nome del prodotto.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={saveListItemEdit}
            className="w-full lisa-bg-accent text-white rounded-2xl py-4 text-xs font-black uppercase tracking-widest shadow-xl"
          >
            Salva modifiche
          </button>
          <button
            onClick={closeListItemEditModal}
            className="w-full bg-slate-100 text-slate-500 rounded-2xl py-4 text-xs font-black uppercase tracking-widest"
          >
            Annulla
          </button>
        </div>
      </div>
    </div>
  );
};

export default ListItemEditModal;
