import React from 'react';
import ReactDOM from 'react-dom';

const ConfirmDeleteFavoriteStoreModal = ({ 
  store, 
  onClose, 
  onConfirm,
  renderModalCloseButton 
}) => {
  if (!store || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div className="lisa-surface rounded-[2rem] w-full max-w-sm p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-black uppercase text-inherit">Conferma rimozione</h3>
          {renderModalCloseButton && renderModalCloseButton(onClose)}
        </div>
        
        <p className="text-inherit mb-6 leading-relaxed">
          Vuoi rimuovere <span className="font-bold text-inherit">"{store.name}"</span> dai tuoi negozi preferiti?
        </p>
        
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl font-bold text-inherit bg-slate-500/10 hover:bg-slate-500/20 transition-colors"
          >
            Annulla
          </button>
          <button
            onClick={() => {
              onConfirm(store);
              onClose();
            }}
            className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg active:scale-95 transition-all"
          >
            Rimuovi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDeleteFavoriteStoreModal;
