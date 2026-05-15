import React from 'react';

const StorePhoneModal = ({
  showStorePhoneModal,
  setShowStorePhoneModal,
  selectedStoreDetail,
  storePhoneDraft,
  setStorePhoneDraft,
  storePhoneError,
  setStorePhoneError,
  saveStorePhoneFromModal
}) => {
  if (!showStorePhoneModal || !selectedStoreDetail) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[var(--z-modal-confirm,4000000)] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2rem] w-full max-w-sm p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-black uppercase tracking-wide">Telefono negozio</h4>
          <button onClick={() => setShowStorePhoneModal(false)} className="bg-slate-100 text-slate-700 px-2 py-1 rounded-lg">✕</button>
        </div>
        <div className="text-xs font-bold text-slate-600 mb-2">{selectedStoreDetail.name}</div>
        <input
          type="tel"
          value={storePhoneDraft}
          onChange={(e) => {
            setStorePhoneDraft(e.target.value);
            if (storePhoneError) setStorePhoneError("");
          }}
          placeholder="Es. +39 347 123 4567"
          className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-3 py-2 text-sm font-bold focus:border-blue-500 outline-none"
        />
        {storePhoneError && <div className="text-[11px] text-red-600 font-bold mt-2">{storePhoneError}</div>}
        <div className="mt-4 flex gap-2">
          <button onClick={() => setShowStorePhoneModal(false)} className="w-1/2 bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase">Annulla</button>
          <button onClick={saveStorePhoneFromModal} className="w-1/2 bg-slate-900 text-white rounded-xl py-2 text-xs font-black uppercase">Salva</button>
        </div>
      </div>
    </div>
  );
};

export default StorePhoneModal;
