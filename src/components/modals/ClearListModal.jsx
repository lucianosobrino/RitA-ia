import React from 'react';

const ClearListModal = ({
  clearMode,
  setClearMode,
  confirmClearList
}) => {
  if (!clearMode || clearMode === 'none') return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[var(--z-modal-confirm,4000000)] flex items-center justify-center p-6">
      <div className="lisa-surface rounded-[2.5rem] w-full max-w-xs p-8 text-center shadow-2xl">
        <h3 className="text-xl font-black mb-6 uppercase text-inherit">
          {clearMode === 'menu' ? 'Quale azione?' : 'Sei sicuro?'}
        </h3>
        
        <div className="flex flex-col gap-3">
          {clearMode === "menu" ? (
            <>
              <button
                onClick={() => setClearMode("bought")}
                className="bg-orange-500 text-white rounded-2xl py-4 font-black uppercase text-xs active:scale-95 transition-all"
              >
                ✓ Pulisci presi
              </button>
              <button
                onClick={() => setClearMode("all")}
                className="bg-red-500 text-white rounded-2xl py-4 font-black uppercase text-xs active:scale-95 transition-all"
              >
                🗑 Svuota tutto
              </button>
            </>
          ) : (
            <>
              <button
                onClick={confirmClearList}
                className="bg-slate-900 text-white rounded-2xl py-4 font-black uppercase text-xs shadow-xl"
              >
                Sì, procedi
              </button>
            </>
          )}
          
          <button
            onClick={() => setClearMode(null)}
            className="bg-slate-500/10 text-inherit rounded-2xl py-4 font-black uppercase text-xs active:bg-slate-500/20 transition-colors"
          >
            Annulla
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClearListModal;
