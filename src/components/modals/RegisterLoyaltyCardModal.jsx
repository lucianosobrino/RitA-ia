import React from 'react';
import ReactDOM from 'react-dom';
import { validateItalianTaxCode } from '../../utils/storeUtils';

const RegisterLoyaltyCardModal = ({
  showRegisterLoyaltyCardModal,
  closeRegisterLoyaltyCardModal,
  registerLoyaltyCameraInputRef,
  registerLoyaltyGalleryInputRef,
  detectBarcodeForLoyaltyRegistration,
  registerLoyaltyEditTargetKey,
  renderModalHelpButton,
  renderModalCloseButton,
  showRegisterLoyaltyCardDropdown,
  setShowRegisterLoyaltyCardDropdown,
  registerLoyaltyCardFile,
  setRegisterLoyaltyCardFile,
  resolvedCardLibraryEntries,
  deriveLoyaltyCardNameFromFile,
  openAddLoyaltyCardModal,
  openEditCardLibraryModalFromFile,
  resolveCardLibraryImageSrc,
  registerLoyaltyBarcode,
  setRegisterLoyaltyBarcode,
  registerLoyaltyBarcodeFormat,
  setRegisterLoyaltyBarcodeFormat,
  registerLoyaltyTaxCode,
  setRegisterLoyaltyTaxCode,
  isDetectingRegisterLoyaltyBarcode,
  handleConfirmLoyaltyCardRegistration
}) => {
  if (!showRegisterLoyaltyCardModal || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[11000] flex items-center justify-center p-4">
      <div 
        className="relative lisa-surface rounded-[2rem] w-full max-w-lg p-4 sm:p-5 shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 2rem)" }}
      >
        <div className="overflow-y-auto pr-1">
          <input
          ref={registerLoyaltyCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={async (event) => {
            const file = event.target?.files?.[0];
            if (file) await detectBarcodeForLoyaltyRegistration(file);
            if (event.target) event.target.value = "";
          }}
        />
        <input
          ref={registerLoyaltyGalleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (event) => {
            const file = event.target?.files?.[0];
            if (file) await detectBarcodeForLoyaltyRegistration(file);
            if (event.target) event.target.value = "";
          }}
        />

        <div className="flex items-center justify-between mb-4">
          {renderModalHelpButton("register-loyalty-modal", "Aiuto: Registra carta fedeltà")}
          <h3 className="flex-1 text-center text-base font-black uppercase italic tracking-tight text-inherit">
            {registerLoyaltyEditTargetKey ? "Modifica carta fedeltà" : "Registra carta fedeltà"}
          </h3>
          {renderModalCloseButton(closeRegisterLoyaltyCardModal, "Chiudi registra carta")}
        </div>

        <div className="space-y-3 text-sm">
          {/* Selezione Card */}
          <div className="bg-slate-500/5 rounded-xl p-3 border border-slate-100/10">
            <div className="flex items-center justify-between mb-1">
              <div className="text-[10px] font-black uppercase text-slate-500">Selezione card</div>
              <div className="flex gap-1">
                {registerLoyaltyCardFile && (
                  <button
                    type="button"
                    onClick={() => openEditCardLibraryModalFromFile(registerLoyaltyCardFile)}
                    className="bg-blue-600 text-white rounded-lg px-2 py-1 text-[11px] font-black leading-none"
                    title="Modifica/Sostituisci questa card nella libreria"
                  >
                    ✎
                  </button>
                )}
                <button
                  type="button"
                  onClick={openAddLoyaltyCardModal}
                  className="bg-emerald-600 text-white rounded-lg px-2 py-1 text-[11px] font-black leading-none"
                  title="Aggiungi una nuova card alla libreria"
                >
                  +
                </button>
              </div>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowRegisterLoyaltyCardDropdown(!showRegisterLoyaltyCardDropdown)}
                className="w-full lisa-input-box border border-slate-200/10 rounded-xl px-3 py-2 text-sm font-bold text-inherit text-left flex items-center justify-between"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  {registerLoyaltyCardFile && (
                    <img 
                      src={resolveCardLibraryImageSrc(resolvedCardLibraryEntries.find(e => e.file === registerLoyaltyCardFile))} 
                      className="w-6 h-4 object-contain rounded border border-slate-100/10 bg-white"
                      alt=""
                    />
                  )}
                  <span className="truncate">
                    {registerLoyaltyCardFile
                      ? resolvedCardLibraryEntries.find(e => e.file === registerLoyaltyCardFile)?.name || deriveLoyaltyCardNameFromFile(registerLoyaltyCardFile)
                      : "Seleziona una card"}
                  </span>
                </div>
                <span className="text-slate-400 text-xs">{showRegisterLoyaltyCardDropdown ? "▲" : "▼"}</span>
              </button>
              {showRegisterLoyaltyCardDropdown && (
                <div className="absolute left-0 right-0 mt-1 z-20 lisa-list-surface border border-slate-200/10 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                  {resolvedCardLibraryEntries.map((entry) => (
                    <button
                      key={entry.file}
                      onClick={() => { setRegisterLoyaltyCardFile(entry.file); setShowRegisterLoyaltyCardDropdown(false); }}
                      className="w-full text-left px-3 py-2 text-sm font-bold text-inherit hover:bg-slate-500/10 flex items-center gap-2"
                    >
                      <img 
                        src={resolveCardLibraryImageSrc(entry)} 
                        className="w-5 h-3 object-contain rounded border border-slate-100/10 bg-white"
                        alt=""
                      />
                      <span className="truncate">{entry.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Barcode e Formato */}
          <div className="bg-slate-500/5 rounded-xl p-3 border border-slate-100/10">
            <div className="grid grid-cols-2 gap-3 mb-2">
              <div>
                <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Codice Barcode</div>
                <input
                  type="text"
                  value={registerLoyaltyBarcode}
                  onChange={(e) => setRegisterLoyaltyBarcode(e.target.value)}
                  placeholder="Codice..."
                  className="w-full lisa-input-box border border-slate-200/10 rounded-xl px-3 py-2 text-sm font-bold text-inherit outline-none"
                />
              </div>
              <div>
                <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Formato</div>
                <select
                  value={registerLoyaltyBarcodeFormat}
                  onChange={(e) => setRegisterLoyaltyBarcodeFormat(e.target.value)}
                  className="w-full lisa-input-box border border-slate-200/10 rounded-xl px-2 py-2 text-sm font-bold text-inherit outline-none"
                >
                  <option value="">Auto/Sconosciuto</option>
                  <option value="EAN_13">EAN-13</option>
                  <option value="CODE_128">Code 128</option>
                  <option value="QR_CODE">QR Code</option>
                  <option value="CODE_39">Code 39</option>
                  <option value="EAN_8">EAN-8</option>
                  <option value="UPC_A">UPC-A</option>
                  <option value="ITF">ITF</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pulsanti Azione */}
          <div className="flex gap-2">
            <button
              onClick={() => registerLoyaltyCameraInputRef.current?.click()}
              disabled={isDetectingRegisterLoyaltyBarcode}
              className="flex-1 bg-slate-900 text-white rounded-xl py-3 text-xs font-black uppercase flex items-center justify-center gap-2"
            >
              {isDetectingRegisterLoyaltyBarcode ? (
                <>
                  <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Rilevamento...</span>
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                  <span>Scansiona</span>
                </>
              )}
            </button>
            <button
              onClick={() => registerLoyaltyGalleryInputRef.current?.click()}
              className="flex-1 bg-blue-600 text-white rounded-xl py-3 text-xs font-black uppercase flex items-center justify-center gap-2"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span>Galleria</span>
            </button>
          </div>

          <div className="pt-2 grid grid-cols-2 gap-2">
            <button
              onClick={closeRegisterLoyaltyCardModal}
              className="bg-slate-500/10 text-inherit rounded-xl py-3 text-xs font-black uppercase"
            >
              Annulla
            </button>
            <button
              onClick={handleConfirmLoyaltyCardRegistration}
              disabled={!registerLoyaltyBarcode}
              className={`rounded-xl py-3 text-xs font-black uppercase ${
                registerLoyaltyBarcode
                  ? "bg-emerald-600 text-white shadow-lg active:scale-95 transition-all"
                  : "bg-slate-500/20 text-slate-500 cursor-not-allowed"
              }`}
            >
              {registerLoyaltyEditTargetKey ? "Salva Modifiche" : "Registra Card"}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>,
    document.body
  );
};

export default RegisterLoyaltyCardModal;
