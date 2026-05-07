import React from 'react';

const SaveAppuntoModal = ({
  showSaveAppuntoModal,
  setShowSaveAppuntoModal,
  appuntoTitle,
  setAppuntoTitle,
  saveAppuntoWithTitle,
  tempAppuntoText
}) => {
  if (!showSaveAppuntoModal) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
      <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden p-6 border border-slate-100">
        
        <div className="text-center mb-6">
          <span className="text-4xl">💡</span>
          <h3 className="text-lg font-black text-slate-800 uppercase mt-2">Salva Appunto</h3>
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
          className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 font-bold text-slate-700 focus:outline-none focus:border-yellow-500 transition-colors mb-6"
        />

        <div className="flex gap-3">
          <button
            onClick={() => setShowSaveAppuntoModal(false)}
            className="flex-1 py-3 bg-slate-100 text-slate-500 rounded-xl font-black uppercase text-[11px] active:scale-95 transition-all"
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
                ? "bg-slate-200 text-slate-400 cursor-not-allowed" 
                : "bg-yellow-400 text-slate-900 shadow-lg shadow-yellow-100 active:scale-95"
            }`}
          >
            Conferma
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveAppuntoModal;
