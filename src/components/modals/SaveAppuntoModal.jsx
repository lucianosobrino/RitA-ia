import React from 'react';
import ReactDOM from 'react-dom';

const SaveAppuntoModal = ({
  showSaveAppuntoModal,
  setShowSaveAppuntoModal,
  appuntoTitle,
  setAppuntoTitle,
  saveAppuntoWithTitle,
  tempAppuntoText
}) => {
  if (!showSaveAppuntoModal || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[calc(var(--z-modal-confirm,4000000)+10)] flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
      <div className="lisa-surface w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden p-6 border border-slate-100/10">
        
        <div className="text-center mb-6">
          <span className="text-4xl">💡</span>
          <h3 className="text-lg font-black text-inherit uppercase mt-2">Salva Appunto</h3>
          <p className="text-slate-400 text-xs font-bold uppercase mt-1">Dai un nome a questo appunto</p>
        </div>

        <input
          type="text"
          autoFocus
          value={appuntoTitle}
          onChange={(e) => setAppuntoTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && appuntoTitle.trim()) {
              saveAppuntoWithTitle(appuntoTitle, tempAppuntoText);
              setShowSaveAppuntoModal(false);
            }
          }}
          placeholder="Es: Consigli dieta, Idee viaggio..."
          className="w-full lisa-input-box border-2 border-slate-100/10 rounded-2xl px-4 py-3 font-bold text-inherit focus:outline-none focus:border-yellow-500 transition-colors mb-6"
        />

        <div className="flex gap-3">
          <button
            onClick={() => setShowSaveAppuntoModal(false)}
            className="flex-1 py-3 bg-slate-500/10 text-inherit rounded-xl font-black uppercase text-[11px] active:scale-95 transition-all"
          >
            Annulla
          </button>
          <button
            onClick={async () => {
              await saveAppuntoWithTitle(appuntoTitle, tempAppuntoText);
              setShowSaveAppuntoModal(false);
            }}
            disabled={!appuntoTitle.trim()}
            className={`flex-1 py-3 rounded-xl font-black uppercase text-[11px] transition-all ${
              !appuntoTitle.trim() 
                ? "bg-slate-500/20 text-slate-500 cursor-not-allowed" 
                : "bg-yellow-400 text-slate-900 shadow-lg active:scale-95"
            }`}
          >
            Conferma
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SaveAppuntoModal;
