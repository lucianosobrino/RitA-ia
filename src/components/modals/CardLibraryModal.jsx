import React from 'react';

const CardLibraryModal = ({
  showCardLibraryModal,
  setShowCardLibraryModal,
  setCardLibraryStoreName,
  selectedStoreDetail,
  resolvedCardLibraryEntries,
  resolveCardLibraryImageSrc,
  selectCardFromLibrary
}) => {
  if (!showCardLibraryModal || !selectedStoreDetail) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[142] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2rem] w-full max-w-lg p-5 shadow-2xl max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-black uppercase tracking-wide">Seleziona tessera disponibile</h4>
          <button
            onClick={() => {
              setShowCardLibraryModal(false);
              setCardLibraryStoreName("");
            }}
            className="bg-slate-100 text-slate-700 px-2 py-1 rounded-lg"
          >
            ✕
          </button>
        </div>

        <div className="text-xs text-slate-600 mb-3">
          Negozio: <span className="font-black text-slate-800">{selectedStoreDetail.name}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          {resolvedCardLibraryEntries.map((entry) => {
            const src = resolveCardLibraryImageSrc(entry);
            return (
              <button
                key={entry.file}
                onClick={() => selectCardFromLibrary(selectedStoreDetail.name, src)}
                className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 text-left flex items-center gap-2"
              >
                <img src={src} alt={entry.name} className="w-10 h-7 object-contain bg-white rounded border border-slate-100" />
                <span className="text-[10px] font-black uppercase text-slate-700 truncate">{entry.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CardLibraryModal;
