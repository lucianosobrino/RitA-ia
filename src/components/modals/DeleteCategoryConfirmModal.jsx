import React from 'react';
import ReactDOM from 'react-dom';

const DeleteCategoryConfirmModal = ({
  showDeleteCatModal,
  catToDelete,
  deleteCategory,
  setShowDeleteCatModal,
  setCatToDelete
}) => {
  if (!showDeleteCatModal || !catToDelete || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div className="lisa-surface rounded-[2.5rem] w-full max-w-xs p-8 text-center shadow-2xl">
        <h3 className="text-xl font-black mb-2 uppercase italic text-inherit">
          Elimina Reparto
        </h3>
        <p className="text-[11px] text-inherit opacity-60 font-bold uppercase mb-6 leading-relaxed">
          Stai per eliminare il reparto <span className="text-red-500">"{catToDelete}"</span>.<br/><br/>
          Tutti i prodotti già assegnati a questo reparto verranno assegnati automaticamente a <span className="text-inherit font-black">ALTRO</span> a meno che la IA non riesca ad attribuirli ad un altro reparto esistente secondo deduzione logica.
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => {
              deleteCategory(catToDelete);
              setShowDeleteCatModal(false);
              setCatToDelete(null);
            }}
            className="bg-red-500 text-white rounded-2xl py-4 font-black uppercase text-xs shadow-md shadow-red-200"
          >
            ELIMINA REPARTO
          </button>
          <button
            onClick={() => {
              setShowDeleteCatModal(false);
              setCatToDelete(null);
            }}
            className="bg-slate-500/10 text-inherit rounded-2xl py-4 font-black uppercase text-xs active:bg-slate-500/20 transition-colors"
          >
            ANNULLA
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default DeleteCategoryConfirmModal;
