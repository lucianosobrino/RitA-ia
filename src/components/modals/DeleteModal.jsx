import React from 'react';

const DeleteModal = ({
  visibleListItemToDelete,
  getListItemDisplayName,
  confirmVisibleListItemDelete,
  closeVisibleListItemDeleteModal
}) => {
  if (!visibleListItemToDelete) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div className="lisa-surface rounded-[2.5rem] w-full max-w-xs p-8 text-center shadow-2xl">
        <h3 className="text-xl font-black mb-2 uppercase italic text-inherit">
          Eliminare prodotto?
        </h3>
        <p className="text-[11px] text-inherit opacity-70 font-bold uppercase mb-6">
          "{getListItemDisplayName(visibleListItemToDelete)}"
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={confirmVisibleListItemDelete}
            className="bg-red-500 text-white rounded-2xl py-4 font-black uppercase text-xs shadow-md shadow-red-200"
          >
            Elimina
          </button>
          <button
            onClick={closeVisibleListItemDeleteModal}
            className="bg-slate-100 text-slate-500 rounded-2xl py-4 font-black uppercase text-xs"
          >
            Annulla
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
