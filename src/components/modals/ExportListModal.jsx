import React from 'react';

const ExportListModal = ({
  exportMenuOpen,
  setExportMenuOpen,
  exportListAsText,
  shareListAsText
}) => {
  if (!exportMenuOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[var(--z-modal-base,3000000)] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xs p-8 text-center shadow-2xl">
        <h3 className="text-xl font-black mb-6 uppercase">Esporta lista</h3>
        <div className="flex flex-col gap-3">
          <button
            onClick={exportListAsText}
            className="bg-slate-900 text-white rounded-2xl py-4 font-black uppercase text-xs active:scale-95 transition-all"
          >
            Copia negli appunti
          </button>
          <button
            onClick={shareListAsText}
            className="bg-blue-600 text-white rounded-2xl py-4 font-black uppercase text-xs active:scale-95 transition-all"
          >
            Condividi...
          </button>
          <button
            onClick={() => setExportMenuOpen(false)}
            className="bg-slate-100 text-slate-500 rounded-2xl py-4 font-black uppercase text-xs"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportListModal;
