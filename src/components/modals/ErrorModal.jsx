import React from 'react';
import ReactDOM from 'react-dom';

const ErrorModal = ({
  errorModal,
  errorModalActionBusy,
  setErrorModalActionBusy,
  closeErrorModal
}) => {
  if (!errorModal.show) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[var(--z-modal-confirm,4000000)] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xs p-8 text-center error-shake shadow-2xl border-4 border-red-500">
        <h3 className="text-xl font-black mb-2 uppercase italic text-slate-900">{errorModal.title}</h3>
        <p className="text-slate-600 text-[11px] font-bold mb-8 whitespace-pre-line text-left">
          {errorModal.message}
        </p>
        <div className="flex flex-col gap-2">
          {errorModal.primaryLabel && typeof errorModal.onPrimaryAction === "function" && (
            <button
              type="button"
              onClick={async () => {
                if (errorModalActionBusy) return;
                setErrorModalActionBusy(true);
                try {
                  await errorModal.onPrimaryAction();
                } finally {
                  setErrorModalActionBusy(false);
                }
              }}
              disabled={errorModalActionBusy}
              className="w-full bg-blue-600 text-white rounded-2xl py-4 text-xs font-black uppercase disabled:opacity-60"
            >
              {errorModalActionBusy ? "Attendi..." : errorModal.primaryLabel}
            </button>
          )}
          {errorModal.secondaryLabel && typeof errorModal.onSecondaryAction === "function" && (
            <button
              type="button"
              onClick={async () => {
                if (errorModalActionBusy) return;
                setErrorModalActionBusy(true);
                try {
                  await errorModal.onSecondaryAction();
                } finally {
                  setErrorModalActionBusy(false);
                }
              }}
              disabled={errorModalActionBusy}
              className="w-full bg-emerald-600 text-white rounded-2xl py-4 text-xs font-black uppercase disabled:opacity-60"
            >
              {errorModalActionBusy ? "Attendi..." : errorModal.secondaryLabel}
            </button>
          )}
          <button
            type="button"
            onClick={closeErrorModal}
            className="w-full bg-slate-800 text-white rounded-2xl py-4 text-xs font-black uppercase"
          >
            OK
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ErrorModal;
