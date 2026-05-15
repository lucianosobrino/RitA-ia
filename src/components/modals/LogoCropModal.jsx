import React from 'react';

const LogoCropModal = ({
  showLogoCropModal,
  closeLogoCropModal,
  renderModalHelpButton,
  renderModalCloseButton,
  logoCropPreviewDataUrl,
  logoCropZoom,
  setLogoCropZoom,
  logoCropPanX,
  setLogoCropPanX,
  logoCropPanY,
  setLogoCropPanY,
  confirmLogoCropSelection
}) => {
  if (!showLogoCropModal) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/85 backdrop-blur-sm z-[var(--z-modal-confirm,4000000)] flex items-center justify-center p-6">
      <div className="relative bg-white rounded-[2rem] w-full max-w-xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          {renderModalHelpButton("logo-crop-modal", "Aiuto: Ritaglio logo")}
          <h3 className="flex-1 text-center text-base font-black uppercase tracking-tight">
            Seleziona area logo (16:9)
          </h3>
          {renderModalCloseButton(closeLogoCropModal, "Chiudi ritaglio logo")}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-3">
          <div className="text-[10px] font-black uppercase text-slate-500 mb-2">
            Anteprima area selezionata
          </div>
          <div className="w-full max-w-[420px] aspect-video mx-auto rounded-lg border-2 border-emerald-500 bg-white overflow-hidden flex items-center justify-center">
            {logoCropPreviewDataUrl ? (
              <img
                src={logoCropPreviewDataUrl}
                alt="Preview crop logo"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-xs text-slate-400">Caricamento anteprima...</div>
            )}
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase text-slate-500">Zoom</span>
              <span className="text-xs font-bold text-slate-700">{logoCropZoom.toFixed(2)}x</span>
            </div>
            <input
              type="range" min="1" max="3" step="0.01"
              value={logoCropZoom}
              onChange={(e) => setLogoCropZoom(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase text-slate-500">Posizione orizzontale</span>
              <span className="text-xs font-bold text-slate-700">{Math.round(logoCropPanX * 100)}%</span>
            </div>
            <input
              type="range" min="-1" max="1" step="0.01"
              value={logoCropPanX}
              onChange={(e) => setLogoCropPanX(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase text-slate-500">Posizione verticale</span>
              <span className="text-xs font-bold text-slate-700">{Math.round(logoCropPanY * 100)}%</span>
            </div>
            <input
              type="range" min="-1" max="1" step="0.01"
              value={logoCropPanY}
              onChange={(e) => setLogoCropPanY(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={closeLogoCropModal} className="bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase">Annulla</button>
          <button onClick={confirmLogoCropSelection} className="bg-emerald-600 text-white rounded-xl py-2 text-xs font-black uppercase">Usa selezione</button>
        </div>
      </div>
    </div>
  );
};

export default LogoCropModal;
