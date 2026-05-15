import React from 'react';
import ReactDOM from 'react-dom';

const SocialDeleteModal = ({
  showSocialDeleteModal,
  socialDeleteData,
  confirmDeleteSocialSuggestion,
  setShowSocialDeleteModal,
  setSocialDeleteData
}) => {
  if (!showSocialDeleteModal || !socialDeleteData) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-8 text-center shadow-2xl">
        <h3 className="text-xl font-black mb-2 uppercase">Eliminare suggerimento?</h3>
        <p className="text-[11px] text-slate-500 font-bold uppercase mb-6">
          {socialDeleteData.title}
        </p>
        <p className="text-[10px] text-slate-400 font-bold uppercase mb-4">
          Gli ingredienti collegati ad altre ricette resteranno.
        </p>
        <div className="mb-6 text-left">
          <div className="text-[10px] font-black text-slate-500 uppercase mb-2">
            Ingredienti che verranno rimossi ({socialDeleteData.removableNames?.length || 0})
          </div>
          {socialDeleteData.removableNames && socialDeleteData.removableNames.length > 0 ? (
            <div className="max-h-28 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-3 text-[11px] font-bold text-slate-600">
              {socialDeleteData.removableNames.join(", ")}
            </div>
          ) : (
            <div className="text-[11px] font-bold text-slate-400">Nessuno</div>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => confirmDeleteSocialSuggestion(false)}
            className="bg-slate-900 text-white rounded-2xl py-3 text-[10px] font-black uppercase"
          >
            Solo suggerimento
          </button>
          <button
            onClick={() => confirmDeleteSocialSuggestion(true)}
            className="bg-red-500 text-white rounded-2xl py-3 text-[10px] font-black uppercase"
          >
            Suggerimento + ingredienti
          </button>
          <button
            onClick={() => {
              setShowSocialDeleteModal(false);
              setSocialDeleteData(null);
            }}
            className="bg-slate-100 text-slate-500 rounded-2xl py-3 text-[10px] font-black uppercase"
          >
            Annulla
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SocialDeleteModal;
