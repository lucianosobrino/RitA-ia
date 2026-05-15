import React from 'react';
import ReactDOM from 'react-dom';

const RenameCategoryModal = ({
  showRenameCatModal,
  catToRename,
  catRenameDraft,
  setCatRenameDraft,
  setShowRenameCatModal,
  setCatToRename,
  confirmRenameCategory
}) => {
  if (!showRenameCatModal || !catToRename || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[var(--z-modal-confirm,4000000)] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.25rem] w-full max-w-xs p-6 shadow-2xl border border-slate-200">
        <h3 className="text-base font-black uppercase italic text-slate-900 mb-2">Rinomina reparto</h3>
        <p className="text-[11px] text-slate-500 font-bold uppercase mb-3">
          Reparto attuale: <span className="text-slate-700">"{catToRename}"</span>
        </p>
        <input
          type="text"
          value={catRenameDraft}
          onChange={(e) => setCatRenameDraft(e.target.value)}
          className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:border-blue-500"
          title="Nuovo nome reparto"
          aria-label="Nuovo nome reparto"
          maxLength={60}
          autoFocus
        />
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={() => {
              setShowRenameCatModal(false);
              setCatToRename(null);
              setCatRenameDraft("");
            }}
            className="w-1/2 bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase"
          >
            Annulla
          </button>
          <button
            type="button"
            onClick={confirmRenameCategory}
            className="w-1/2 bg-blue-600 text-white rounded-xl py-2 text-xs font-black uppercase"
          >
            Salva
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default RenameCategoryModal;
