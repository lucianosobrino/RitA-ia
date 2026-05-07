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
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[12000] flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-[2rem] w-full max-w-sm p-5 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 2rem)" }}
      >
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-base font-black uppercase italic tracking-tight text-slate-800">Conferma eliminazione</h3>
          {renderModalCloseButton && renderModalCloseButton(onClose)}
        </div>
        
        <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 mb-4">
          <p className="text-slate-600 text-sm leading-relaxed">
            Vuoi eliminare definitivamente la carta fedeltà <span className="font-black text-slate-900 uppercase">"{card.name}"</span>?
          </p>
          <p className="text-[10px] text-rose-600 font-bold uppercase mt-2">
            Questa azione non può essere annullata.
          </p>
        </div>
        
        <div className="flex flex-col gap-2">
          <button
            onClick={() => {
              onConfirm(card);
              onClose();
            }}
            className="w-full py-3 rounded-xl font-black uppercase text-xs tracking-widest text-white bg-red-600 shadow-lg shadow-red-200 active:scale-95 transition-all"
          >
            Elimina Carta
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl font-black uppercase text-xs tracking-widest text-slate-500 bg-slate-100 hover:bg-slate-200 transition-all"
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
