import React from 'react';
import ReactDOM from 'react-dom';

const PresentationModal = ({
  showPresentationModal,
  setShowPresentationModal,
  presentationMessage,
  onNextSuggestion,
  renderModalCloseButton,
}) => {
  if (!showPresentationModal) return null;

  const isAiLoading =
    presentationMessage === "Ti preparo un suggerimento pratico su LiSA...";

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[var(--z-modal-base,3000000)] flex items-center justify-center p-6">
      <div className="relative lisa-surface rounded-[2rem] w-full max-w-md p-6 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="w-8 h-8 shrink-0" aria-hidden="true" />
          <h3 className="flex-1 text-center text-lg font-black uppercase italic tracking-tight text-inherit">
            LiSA dice
          </h3>
          {renderModalCloseButton(
            () => setShowPresentationModal(false),
            "Chiudi presentazione",
          )}
        </div>

        <div className="min-h-[120px] flex items-center justify-center">
          <p
            className={`text-sm text-inherit opacity-90 leading-relaxed text-center whitespace-pre-wrap ${isAiLoading ? "animate-pulse italic" : "animate-welcome-fade"}`}
          >
            {presentationMessage}
          </p>
        </div>

        <div className="flex justify-center mt-2">
          <button
            onClick={onNextSuggestion}
            disabled={isAiLoading}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition-all border border-white/20 disabled:opacity-50 disabled:pointer-events-none"
          >
            <svg
              className={`w-4 h-4 ${isAiLoading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span className="text-xs font-bold uppercase tracking-wider">
              Prossimo consiglio
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default PresentationModal;
