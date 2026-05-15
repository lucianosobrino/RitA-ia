import React from 'react';
import ReactDOM from 'react-dom';

const AddLoyaltyCardModal = ({
  showAddLoyaltyCardModal,
  registerLoyaltyCustomCardInputRef,
  handleAddCardImageFromUpload,
  addCardEditTargetFile,
  renderModalCloseButton,
  setShowAddLoyaltyCardModal,
  setAddCardEditTargetFile,
  setNewCardLibraryName,
  setNewCardLibraryImageUrl,
  setNewCardLibraryRemoteUrl,
  newCardLibraryName,
  openWebLogoSearchForCardName,
  newCardLibraryRemoteUrl,
  importCardImageFromRemoteUrl,
  newCardLibraryImageUrl,
  addCardLibraryEntryFromCurrentInputs,
  removeCardLibraryEntry
}) => {
  if (!showAddLoyaltyCardModal || typeof document === 'undefined') {
    return null;
  }

  const handleClose = () => {
    setShowAddLoyaltyCardModal(false);
    setAddCardEditTargetFile("");
    setNewCardLibraryName("");
    setNewCardLibraryImageUrl("");
    setNewCardLibraryRemoteUrl("");
  };

  const handlePaste = async (event) => {
    const items = event.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.indexOf("image") !== -1) {
        const file = item.getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            if (e.target?.result) {
              setNewCardLibraryImageUrl(e.target.result);
            }
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  return ReactDOM.createPortal(
    <div 
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4"
      style={{ zIndex: 'calc(var(--z-modal-confirm, 4000000) + 10)' }}
      onPaste={handlePaste}
    >
      <div 
        className="relative lisa-surface rounded-[2rem] w-full max-w-lg p-4 sm:p-5 shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - var(--lisa-safe-bottom, 0px) - 2rem)" }}
      >
        <div className="overflow-y-auto pr-1">
          <input
          ref={registerLoyaltyCustomCardInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,.bin"
          className="hidden"
          title="Carica immagine card"
          aria-label="Carica immagine card"
          onChange={handleAddCardImageFromUpload}
        />

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-black uppercase italic tracking-tight text-inherit">
            {addCardEditTargetFile ? "Modifica logo" : "Aggiungi carta fedelta"}
          </h3>
          {renderModalCloseButton(handleClose, "Chiudi aggiungi carta")}
        </div>

        <div className="space-y-3 text-sm">
          <div className="bg-slate-500/5 rounded-xl p-3 border border-slate-100/10">
            <div className="text-[10px] font-black uppercase text-slate-500 mb-1 flex justify-between">
              <span>Nome card/negozio</span>
              {!newCardLibraryName.trim() && <span className="text-rose-500 text-[8px]">Obbligatorio</span>}
            </div>
            <input
              type="text"
              value={newCardLibraryName}
              onChange={(event) => setNewCardLibraryName(event.target.value)}
              placeholder="Nome negozio/card (es. PAM)"
              className={`w-full lisa-input-box border ${!newCardLibraryName.trim() ? 'border-rose-500/50' : 'border-slate-200/10'} rounded-xl px-3 py-2 text-sm font-bold text-inherit outline-none focus:border-blue-500`}
            />
          </div>

          <div className="bg-slate-500/5 rounded-xl p-3 border border-slate-100/10">
            <div className="text-[10px] font-black uppercase text-slate-500 mb-1">
              Logo card (Incolla immagine o seleziona)
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={openWebLogoSearchForCardName}
                className="bg-blue-600 text-white rounded-xl py-2 text-[10px] font-black uppercase tracking-wide"
              >
                Cerca logo web
              </button>
              <button
                type="button"
                onClick={() => registerLoyaltyCustomCardInputRef.current?.click()}
                className="bg-slate-900 text-white rounded-xl py-2 text-[10px] font-black uppercase tracking-wide"
              >
                Upload JPG/PNG
              </button>
            </div>

            <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
              <input
                type="url"
                value={newCardLibraryRemoteUrl}
                onChange={(event) => setNewCardLibraryRemoteUrl(event.target.value)}
                placeholder="URL immagine logo (da ricerca web)"
                className="w-full lisa-input-box border border-slate-200/10 rounded-xl px-3 py-2 text-xs font-bold text-inherit outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={importCardImageFromRemoteUrl}
                className="bg-slate-700 text-white rounded-xl px-3 py-2 text-[10px] font-black uppercase"
              >
                Importa
              </button>
            </div>

            <div 
              className={`mt-3 border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center transition-all min-h-[80px] ${newCardLibraryImageUrl ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-slate-500/20 bg-slate-500/5 hover:border-blue-500/50'}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file && file.type.startsWith('image/')) {
                  const reader = new FileReader();
                  reader.onload = (ev) => setNewCardLibraryImageUrl(ev.target.result);
                  reader.readAsDataURL(file);
                }
              }}
            >
              {newCardLibraryImageUrl ? (
                <div className="flex items-center gap-3 w-full">
                  <img
                    src={newCardLibraryImageUrl}
                    alt="Anteprima nuova card"
                    className="w-20 h-12 object-contain rounded-lg border border-slate-200/10 bg-white p-1 shadow-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] text-emerald-700 font-black uppercase tracking-tight">Logo acquisito</div>
                    <div className="text-[9px] text-slate-500 font-bold italic leading-tight">Puoi incollarne un altro per sostituirlo</div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setNewCardLibraryImageUrl(""); }}
                    className="text-rose-500 p-1.5 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Rimuovi immagine"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="text-center py-2 pointer-events-none">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Trascina o Incolla l'immagine qui
                  </div>
                  <div className="text-[9px] text-slate-300 font-bold italic uppercase">
                    Supporta CTRL+V dagli appunti
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleClose}
              className="bg-slate-500/10 text-inherit rounded-xl py-2 text-xs font-black uppercase tracking-wide"
            >
              Annulla
            </button>
            <button
              onClick={addCardLibraryEntryFromCurrentInputs}
              disabled={!newCardLibraryName.trim() || !newCardLibraryImageUrl.trim()}
              className={`${!newCardLibraryName.trim() || !newCardLibraryImageUrl.trim() ? 'bg-slate-500/20 text-slate-500 cursor-not-allowed' : 'bg-emerald-600 text-white shadow-lg active:scale-95'} rounded-xl py-2 text-xs font-black uppercase tracking-wide transition-all`}
            >
              {addCardEditTargetFile ? "Salva logo" : "Aggiungi card"}
            </button>
          </div>
          
          {addCardEditTargetFile && (
            <button
              onClick={() => {
                if (window.confirm("Sei sicuro di voler eliminare questa carta dalla libreria?")) {
                  removeCardLibraryEntry(addCardEditTargetFile);
                }
              }}
              className="w-full bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-xl py-2 text-xs font-black uppercase tracking-wide hover:bg-rose-500/20 transition-colors"
            >
              Elimina dalla libreria
            </button>
          )}
        </div>
      </div>
    </div>
  </div>,
    document.body,
  );
};

export default AddLoyaltyCardModal;
