import React, { useState, useEffect, useRef } from 'react';

const FeedbackOverlay = ({
  isLoading,
  cancelAiProcessing,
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
  const showAiLoadingModal = isLoading || showClassifyToast;
  const [showLongWaitMessage, setShowLongWaitMessage] = useState(false);
  const [showSettingsHint, setShowSettingsHint] = useState(false);
  const lastTapRef = useRef(0);
  const longWaitTimerRef = useRef(null);
  const settingsHintTimerRef = useRef(null);

  useEffect(() => {
    if (showAiLoadingModal) {
      longWaitTimerRef.current = setTimeout(() => {
        setShowLongWaitMessage(true);
      }, 5000);
      settingsHintTimerRef.current = setTimeout(() => {
        setShowSettingsHint(true);
      }, 9000);
    } else {
      setShowLongWaitMessage(false);
      setShowSettingsHint(false);
      if (longWaitTimerRef.current) {
        clearTimeout(longWaitTimerRef.current);
        longWaitTimerRef.current = null;
      }
      if (settingsHintTimerRef.current) {
        clearTimeout(settingsHintTimerRef.current);
        settingsHintTimerRef.current = null;
      }
    }
    return () => {
      if (longWaitTimerRef.current) clearTimeout(longWaitTimerRef.current);
      if (settingsHintTimerRef.current) clearTimeout(settingsHintTimerRef.current);
    };
  }, [showAiLoadingModal]);

  const handleDoubleTap = (e) => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // Double tap detected
      if (cancelAiProcessing) {
        cancelAiProcessing();
      }
    }
    lastTapRef.current = now;
  };

  return (
    <>
      <style>{`
        @keyframes lisa-spin {
          100% { transform: rotate(360deg); }
        }
        @keyframes lisa-dash {
          0% { stroke-dasharray: 1, 150; stroke-dashoffset: 0; }
          50% { stroke-dasharray: 90, 150; stroke-dashoffset: -35; }
          100% { stroke-dasharray: 90, 150; stroke-dashoffset: -124; }
        }
        .lisa-loader-spin {
          animation: lisa-spin 2s linear infinite;
        }
        .lisa-loader-dash {
          animation: lisa-dash 1.5s ease-in-out infinite;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>

      {/* Backdrop modale per operazioni IA - Blocca tutto quando Header è nascosto */}
      {showAiLoadingModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[3px] pointer-events-auto" style={{ zIndex: 'var(--z-modal-completion, 5000000)' }} />
      )}

      {/* Gettone di elaborazione principale */}
      {showAiLoadingModal && (
        <div className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none p-4 gap-4" style={{ zIndex: 'calc(var(--z-modal-completion, 5000000) + 10)' }}>
          <div 
            onClick={handleDoubleTap}
            className="pointer-events-auto w-[90%] max-w-[320px] bg-slate-900/90 text-white px-10 py-4 rounded-xl shadow-2xl flex flex-col items-center gap-3 animate-bounce-subtle border border-white/10 cursor-pointer select-none"
          >
            {/* Loader animato con CSS puro */}
            <div className="w-10 h-10 relative">
              <svg viewBox="0 0 50 50" className="w-full h-full lisa-loader-spin">
                <circle
                  cx="25"
                  cy="25"
                  r="20"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="5"
                />
                <circle
                  cx="25"
                  cy="25"
                  r="20"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="lisa-loader-dash"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-black text-[10px] text-blue-400">
                IA
              </div>
            </div>

            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-blue-400/80">
                {showClassifyToast ? "Intelligenza Artificiale" : "Elaborazione"}
              </span>
              <h3 className="text-[13px] font-black text-center leading-tight">
                {showClassifyToast ? `Analisi: ${classificationLabel}` : "Sto lavorando..."}
              </h3>
            </div>

            {showLongWaitMessage && (
              <div className="mt-1 px-3 py-1 bg-white/5 rounded-lg text-[8px] font-bold uppercase tracking-wider animate-pulse text-center leading-none text-white/70">
                Doppio tocco per annullare
              </div>
            )}
          </div>

          {showSettingsHint && (
            <div className="pointer-events-auto w-[90%] max-w-[320px] px-4 py-2 bg-slate-900/90 text-white rounded-xl shadow-xl border border-white/10 text-[9px] font-medium text-center leading-tight animate-fade-in">
              Puoi ridurre la complessità delle risposte in<br/>
              <span className="font-bold text-blue-400 text-[10px]">Impostazioni &gt; Intelligenza Artificiale</span>
            </div>
          )}
        </div>
      )}

      {showEmptyResponseToast && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none p-4" style={{ zIndex: 'calc(var(--z-modal-completion, 5000000) + 20)' }}>
          <div className="pointer-events-auto w-[90%] max-w-[320px] bg-slate-900/95 text-white px-6 py-4 rounded-xl shadow-2xl border border-white/10 text-sm font-black text-center">
            Non sono riuscita a comprendere bene la tua richiesta: puoi riformularla?
          </div>
        </div>
      )}

      {showRecipeUpdatedToast && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none p-4" style={{ zIndex: 'calc(var(--z-modal-completion, 5000000) + 10)' }}>
          <div className="pointer-events-auto w-[90%] max-w-[320px] bg-emerald-600/95 text-white px-6 py-4 rounded-xl shadow-2xl border border-white/10 text-sm font-black text-center">
            Ricetta aggiornata con successo!
          </div>
        </div>
      )}

      {showVisibleRemoveToast && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none p-4" style={{ zIndex: 'calc(var(--z-modal-completion, 5000000) + 10)' }}>
          <div className="pointer-events-auto w-[90%] max-w-[320px] bg-slate-900/95 text-white px-6 py-4 rounded-xl shadow-2xl border border-white/10 text-sm font-black text-center">
            Rimosso dalla lista visibile:<br/>
            <span className="text-blue-300">{visibleRemovedItemName}</span>
          </div>
        </div>
      )}

      {showSplash && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-white splash-overlay"
          style={{ zIndex: 'var(--z-splash, 6000000)' }}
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
