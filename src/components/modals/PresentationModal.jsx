import React from 'react';
import ReactDOM from 'react-dom';

const PresentationModal = ({ showPresentationModal, setShowPresentationModal, presentationMessage, renderModalCloseButton }) => {
  if (!showPresentationModal) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[230] flex items-center justify-center p-6">
      <div className="relative lisa-surface rounded-[2rem] w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <div className="w-8 h-8 shrink-0" aria-hidden="true" />
          <h3 className="flex-1 text-center text-lg font-black uppercase italic tracking-tight text-inherit">
            Lista della Spesa Assistita
          </h3>
          {renderModalCloseButton(() => setShowPresentationModal(false), "Chiudi presentazione")}
        </div>
        <p className="text-sm text-inherit opacity-90 leading-relaxed animate-welcome-fade">
          {presentationMessage}
        </p>
      </div>
    </div>,
    document.body
  );
};

export default PresentationModal;
