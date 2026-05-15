import React from 'react';
import ReactDOM from 'react-dom';

const ConfirmDeleteLoyaltyCardModal = ({ 
  card, 
  onClose, 
  onConfirm,
  renderModalCloseButton 
}) => {
  if (!card || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div 
        className="lisa-surface rounded-[2rem] w-full max-w-sm p-5 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 2rem)" }}
      >
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-base font-black uppercase italic tracking-tight text-inherit">Conferma eliminazione</h3>
          {renderModalCloseButton && renderModalCloseButton(onClose)}
        </div>
        
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 mb-4">
          <p className="text-inherit text-sm leading-relaxed">
            Vuoi eliminare definitivamente la carta fedeltà <span className="font-black text-inherit uppercase">"{card.name}"</span>?
          </p>
          <p className="text-[10px] text-rose-500 font-bold uppercase mt-2">
            Questa azione non può essere annullata.
          </p>
        </div>
        
        <div className="flex flex-col gap-2">
          <button
            onClick={() => {
              onConfirm(card);
              onClose();
            }}
            className="w-full py-3 rounded-xl font-black uppercase text-xs tracking-widest text-white bg-red-600 shadow-lg active:scale-95 transition-all"
          >
            Elimina Carta
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl font-black uppercase text-xs tracking-widest text-inherit bg-slate-500/10 hover:bg-slate-500/20 transition-all"
          >
            Annulla
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDeleteLoyaltyCardModal;
