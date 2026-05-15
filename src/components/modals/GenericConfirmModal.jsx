import React from 'react';
import ReactDOM from 'react-dom';

const GenericConfirmModal = ({
  show,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Conferma",
  cancelText = "Annulla",
  danger = false
}) => {
  if (!show || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div 
        className="lisa-surface rounded-[2rem] w-full max-w-sm p-6 sm:p-8 text-center shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 2rem)" }}
      >
        <div className="overflow-y-auto pr-1">
          <h3 className="text-xl font-black mb-2 uppercase italic text-inherit leading-tight">
            {title}
          </h3>
          <p className="text-sm text-inherit opacity-70 font-bold uppercase mb-8 leading-relaxed">
            {message}
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={onConfirm}
              className={`w-full py-4 rounded-2xl font-black uppercase text-xs shadow-lg transition-all active:scale-95 ${
                danger 
                  ? "bg-red-500 text-white shadow-red-200 hover:bg-red-600" 
                  : "bg-slate-900 text-white shadow-slate-200 hover:bg-slate-800"
              }`}
            >
              {confirmText}
            </button>
            <button
              onClick={onCancel}
              className="w-full py-4 rounded-2xl font-black uppercase text-xs bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default GenericConfirmModal;
