import React from 'react';

const FeedbackOverlay = ({
  showClassifyToast,
  classificationLabel,
  showEmptyResponseToast,
  showRecipeUpdatedToast,
  showVisibleRemoveToast,
  visibleRemovedItemName,
  showSplash,
  closeSplash,
  aiEnabled,
  VERSIONE_CHEF_SPESA
}) => {
  return (
    <>
      {/* Toast breve con interpretazione classificazione */}
      {showClassifyToast && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center pointer-events-none">
          <div className="pointer-events-auto bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg text-sm font-black">
            Sto elaborando la tua richiesta: {classificationLabel}
          </div>
        </div>
      )}

      {showEmptyResponseToast && (
        <div className="fixed inset-0 z-[220] flex items-center justify-center pointer-events-none">
          <div className="pointer-events-auto bg-slate-900 text-white px-6 py-3 rounded-xl shadow-lg text-sm font-black text-center max-w-xs">
            Non sono riuscita a comprendere bene la tua richiesta: puoi riformularla?
          </div>
        </div>
      )}

      {showRecipeUpdatedToast && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center pointer-events-none">
          <div className="pointer-events-auto bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-lg text-sm font-black">
            Ricetta aggiornata con successo!
          </div>
        </div>
      )}

      {showVisibleRemoveToast && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center pointer-events-none">
          <div className="pointer-events-auto bg-slate-900 text-white px-6 py-3 rounded-xl shadow-lg text-sm font-black text-center max-w-xs">
            Rimosso dalla lista visibile: {visibleRemovedItemName}
          </div>
        </div>
      )}

      {showSplash && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-white splash-overlay"
          onClick={closeSplash}
          onTouchEnd={closeSplash}
        >
          <div className="relative flex items-center justify-center">
            <video
              src="img/LiSA_movie.mp4"
              className="splash-media"
              autoPlay
              muted
              playsInline
              onEnded={closeSplash}
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
              <div className="px-4 py-2 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-[.2em] shadow-lg animate-splash-fade">
                IA {aiEnabled ? "attiva" : "disattivata"} • Versione {VERSIONE_CHEF_SPESA}
              </div>
              <div className="px-3 py-1.5 rounded-full bg-slate-900/60 text-white/80 text-[9px] font-semibold tracking-wide animate-splash-tap-hint">
                Tocca per continuare
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FeedbackOverlay;
