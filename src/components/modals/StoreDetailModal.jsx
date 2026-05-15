import React from 'react';
import ReactDOM from 'react-dom';

const StoreDetailModal = ({
  selectedStoreDetail,
  fidelityFrontInputRef,
  handleFidelityFrontPhoto,
  fidelityBackInputRef,
  handleFidelityBackPhoto,
  storeManagerMode,
  renderModalCloseButton,
  setSelectedStoreDetail,
  setStoreToDeleteConfirm,
  handleStoreLogoClick,
  barcodeFormatLabel,
  codePreviewSrcByFormat,
  linkExistingLoyaltyCardToSelectedStore,
  normalizeBarcodeFormatValue
}) => {
  if (!selectedStoreDetail || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div 
        className="bg-white rounded-[2rem] w-full max-w-lg p-4 sm:p-5 shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 2rem)" }}
      >
        <div className="overflow-y-auto pr-1">
        <input
          ref={fidelityFrontInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          title="Foto fronte tessera"
          aria-label="Foto fronte tessera"
          onChange={handleFidelityFrontPhoto}
        />
        <input
          ref={fidelityBackInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          title="Foto retro tessera"
          aria-label="Foto retro tessera"
          onChange={handleFidelityBackPhoto}
        />

        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-black uppercase italic tracking-tight">
            {storeManagerMode === "loyalty"
              ? "Dettaglio carta fedeltà"
              : "Dettaglio negozio"}
          </h3>
          {renderModalCloseButton(() => {
            setSelectedStoreDetail(null);
            setStoreToDeleteConfirm(null);
          }, "Chiudi dettaglio negozio")}
        </div>

        <div className="space-y-3 text-sm">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <div className="mb-3">
              {selectedStoreDetail.logoUrl ? (
                <img
                  src={selectedStoreDetail.logoUrl}
                  alt={`Logo ${selectedStoreDetail.name}`}
                  className="w-full h-24 object-contain rounded-lg border border-slate-200 bg-white p-2"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="w-full h-24 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-[10px] text-slate-400">
                  N/D
                </div>
              )}
            </div>
            <button
              onClick={handleStoreLogoClick}
              className="w-full text-left mb-2"
            >
              <div className="text-xs text-slate-700 break-all">
                {selectedStoreDetail.barcode || "Nessuna card collegata"}
              </div>
              {selectedStoreDetail.barcodeFormat && (
                <div className="text-[10px] font-bold uppercase text-slate-500 mt-1">
                  Formato: {barcodeFormatLabel(selectedStoreDetail.barcodeFormat)}
                </div>
              )}
            </button>
            {selectedStoreDetail.barcode && (
              <div className="mt-2 p-2 bg-white rounded-lg border border-slate-200">
                <img
                  src={codePreviewSrcByFormat(
                    selectedStoreDetail.barcode,
                    selectedStoreDetail.barcodeFormat,
                  )}
                  alt={`${normalizeBarcodeFormatValue(selectedStoreDetail.barcodeFormat) === "qr_code" ? "QR" : "Barcode"} ${selectedStoreDetail.name}`}
                  className={
                    normalizeBarcodeFormatValue(selectedStoreDetail.barcodeFormat) === "qr_code"
                      ? "mx-auto w-40 h-40 object-contain"
                      : "w-full h-24 object-fill"
                  }
                />
                <div className="mt-1 text-center text-sm font-black tracking-[0.18em] text-slate-800 break-all">
                  {selectedStoreDetail.barcode}
                </div>
              </div>
            )}

            <div className="mt-4">
              <button
                onClick={linkExistingLoyaltyCardToSelectedStore}
                className="w-full relative overflow-hidden group active:scale-[0.98] transition-all"
              >
                <div className="aspect-[1.6/1] bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-4 shadow-lg border-2 border-white/20 flex flex-col justify-between text-left">
                  {/* Card Chips & Symbol */}
                  <div className="flex justify-between items-start">
                    <div className="w-10 h-8 bg-amber-400/40 rounded-md border border-amber-300/50 backdrop-blur-sm"></div>
                    <svg viewBox="0 0 24 24" width="24" height="24" className="text-white/40">
                      <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
                    </svg>
                  </div>

                  {/* Card Content */}
                  <div>
                    <div className="text-[10px] font-bold text-blue-100 uppercase tracking-widest opacity-80 mb-1">
                      {selectedStoreDetail.barcode ? "Card Collegata" : "Nessuna Card"}
                    </div>
                    <div className="text-white font-black text-sm uppercase italic tracking-tight truncate">
                      {selectedStoreDetail.barcode ? "Cambia carta fedeltà" : "Associa carta fedeltà"}
                    </div>
                  </div>

                  {/* Bottom Line */}
                  <div className="flex justify-between items-end">
                    <div className="text-[9px] font-mono text-white/60">
                      •••• •••• •••• {selectedStoreDetail.barcode ? selectedStoreDetail.barcode.slice(-4) : "0000"}
                    </div>
                    <div className="bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg text-[8px] font-black text-white uppercase border border-white/10">
                      LiSA PAY
                    </div>
                  </div>

                  {/* Decorative circles */}
                  <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-white/5 rounded-full pointer-events-none"></div>
                  <div className="absolute bottom-[-10%] left-[-5%] w-24 h-24 bg-black/5 rounded-full pointer-events-none"></div>
                </div>
              </button>
            </div>
          </div>

          {storeManagerMode !== "loyalty" && (
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <div className="font-bold text-slate-800">
                {selectedStoreDetail.name || "-"}
              </div>
              <div className="text-slate-700 mt-1">
                {selectedStoreDetail.address || "-"}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {Number.isFinite(selectedStoreDetail.latitude) &&
                Number.isFinite(selectedStoreDetail.longitude)
                  ? `${selectedStoreDetail.latitude.toFixed(6)}, ${selectedStoreDetail.longitude.toFixed(6)}`
                  : "Geolocalizzazione non disponibile"}
                {Number.isFinite(selectedStoreDetail.distanceKm)
                  ? ` · ${selectedStoreDetail.distanceKm.toFixed(2)} km`
                  : ""}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>,
    document.body,
  );
};

export default StoreDetailModal;
