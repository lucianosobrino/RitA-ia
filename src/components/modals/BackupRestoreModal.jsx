import React from 'react';

const BackupRestoreModal = ({
  showModal,
  setShowModal,
  authSession,
  backupSuccess,
  backupError,
  restoreError,
  performBackup,
  backupInProgress,
  restoreInProgress,
  isLoadingBackups,
  backupsList,
  setSelectedBackupToRestore,
  setRestoreError,
  selectedBackupToRestore,
  performRestore,
  restoreDebugLog,
  renderModalCloseButton,
  loadBackupsList,
  onOpenLicenseStatus
}) => {
  React.useEffect(() => {
    if (showModal && authSession?.accessToken) {
      loadBackupsList();
    }
  }, [showModal, authSession?.accessToken, loadBackupsList]);

  if (!showModal || !authSession?.user) return null;

  return (
    <div 
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-6"
      onClick={() => setShowModal(false)}
    >
      <div 
        className="relative lisa-surface rounded-[2.5rem] w-full max-w-sm max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-4 right-4 z-10">
          {renderModalCloseButton(() => setShowModal(false))}
        </div>

        <div className="p-6 flex flex-col h-full overflow-hidden">
          <div className="text-[11px] font-black uppercase tracking-widest text-inherit mb-1">
            Backup & Ripristino Cloud
          </div>
          <div className="text-[10px] font-bold text-slate-500 truncate mb-6">{authSession.user.email}</div>

          <div className="flex-1 overflow-y-auto pr-1">
            <div className="space-y-4">
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <p className="text-[10px] text-inherit opacity-80 font-bold italic leading-snug">
                  Salva una copia crittografata (AES-256) della tua lista, ricette e impostazioni sul cloud protetta dalla tua email.
                </p>
                <div className="mt-2 pt-2 border-t border-blue-500/20">
                  <p className="text-[9px] text-blue-500 font-black uppercase tracking-tight">
                    ⚠ Sicurezza: API Key e Codice Fiscale NON vengono salvati nel backup.
                  </p>
                </div>
              </div>

              {backupSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-500 font-black text-[10px] uppercase text-center animate-pulse">
                  ✓ {backupSuccess}
                </div>
              )}

              {(backupError || restoreError) && (
                <div className="p-4 rounded-2xl bg-red-600 text-white font-black text-[10px] uppercase text-center leading-tight shadow-lg border-2 border-red-400/30">
                  ⚠ {backupError || restoreError}
                </div>
              )}

              <button
                type="button"
                onClick={performBackup}
                disabled={backupInProgress || restoreInProgress}
                className="w-full rounded-xl bg-emerald-600 text-white py-4 text-[10px] font-black uppercase tracking-wider disabled:opacity-60 shadow-md active:scale-95 transition-all"
              >
                {backupInProgress ? "Eseguendo backup..." : "💾 Crea nuovo backup Cloud"}
              </button>

              <div className="pt-2">
                <div className="text-[11px] font-black uppercase text-inherit italic mb-3 tracking-tight flex items-center gap-2">
                  <span className="text-sm">☁</span> Backup Salvati
                </div>
                
                {isLoadingBackups && (
                  <div className="text-[10px] text-slate-400 font-bold text-center py-6 uppercase tracking-widest italic animate-pulse">Caricamento...</div>
                )}
                
                {!isLoadingBackups && backupsList.length === 0 && (
                  <div className="text-[10px] text-slate-400 font-bold text-center py-6 border-2 border-dashed border-slate-200/10 rounded-2xl uppercase">Nessun backup trovato</div>
                )}
                
                {!isLoadingBackups && backupsList.length > 0 && (
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {backupsList.map((backup) => (
                      <div key={backup.id} className="border border-slate-200/10 rounded-2xl p-3 lisa-list-surface hover:border-blue-500/30 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="text-[10px] font-black text-inherit uppercase leading-tight">{backup.backup_name || "Senza nome"}</div>
                            <div className="text-[9px] text-inherit opacity-60 font-bold mt-0.5">{new Date(backup.created_at).toLocaleString("it-IT")}</div>
                          </div>
                          <span className="text-[8px] font-black bg-white/5 border border-slate-200/10 px-1.5 py-0.5 rounded-full text-slate-400 uppercase tracking-tighter">V1</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBackupToRestore(backup);
                            setRestoreError("");
                          }}
                          disabled={restoreInProgress}
                          className="w-full rounded-xl bg-white/5 border border-blue-500/30 text-blue-500 py-2 text-[9px] font-black uppercase hover:bg-blue-600 hover:text-white transition-all disabled:opacity-60 active:scale-95"
                        >
                          {restoreInProgress && selectedBackupToRestore?.id === backup.id ? "Ripristinando..." : "↻ Ripristina Dati"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedBackupToRestore && (
                <div className="absolute inset-0 z-[var(--z-modal-confirm,4000000)] bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
                  <div className="w-full bg-amber-500/10 border-2 border-amber-500/20 rounded-[2rem] p-6 shadow-xl">
                    <div className="text-[11px] font-black text-amber-500 uppercase italic mb-2 tracking-widest">Conferma Ripristino</div>
                    <div className="text-[10px] text-amber-500/80 font-bold leading-relaxed mb-6 uppercase">
                      Questa operazione sovrascriverà tutti i dati attuali con quelli del backup selezionato.<br/><br/>
                      Data: {new Date(selectedBackupToRestore.created_at).toLocaleString("it-IT")}<br/>
                      Nome: {selectedBackupToRestore.backup_name || "Senza nome"}<br/><br/>
                      L'app verrà riavviata automaticamente.
                    </div>
                    <div className="flex flex-col gap-2">
                      {restoreError && (
                        <div 
                          className="mb-2 p-4 rounded-xl text-center shadow-lg border-2 border-white/20"
                          style={{ backgroundColor: '#e11d48', color: '#ffffff' }}
                        >
                          <div className="text-[10px] font-black uppercase">
                            ⚠ {restoreError}
                          </div>
                        </div>
                      )}
                      
                      {restoreDebugLog && (
                        <div 
                          className="mb-4 p-3 rounded-xl border border-slate-700 shadow-inner"
                          style={{ backgroundColor: '#0f172a' }}
                        >
                          <div 
                            className="text-[9px] font-mono whitespace-pre-wrap break-all leading-relaxed"
                            style={{ color: '#34d399' }}
                          >
                            {"> " + restoreDebugLog}
                          </div>
                        </div>
                      )}

                      {!restoreError && (
                        <button
                          type="button"
                          onClick={() => performRestore(selectedBackupToRestore)}
                          disabled={restoreInProgress}
                          className="w-full rounded-xl bg-slate-900 text-white py-4 text-[10px] font-black uppercase shadow-lg active:scale-95 transition-all disabled:opacity-60"
                        >
                          {restoreInProgress ? "Ripristino in corso..." : "Sì, Ripristina Ora"}
                        </button>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBackupToRestore(null);
                          setRestoreError("");
                        }}
                        disabled={restoreInProgress}
                        className="w-full rounded-xl bg-slate-500/10 text-inherit border border-slate-200/20 py-3 text-[10px] font-black uppercase active:scale-95 transition-all"
                      >
                        {restoreError ? "Chiudi e riprova" : "Annulla"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-200/10 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                onOpenLicenseStatus();
              }}
              className="w-full rounded-xl bg-slate-900 text-white py-3 text-[10px] font-black uppercase tracking-widest shadow-md active:scale-95 transition-all"
            >
              Vedi Stato Piano
            </button>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="w-full rounded-xl bg-slate-500/10 text-inherit py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-500/20 transition-colors active:scale-95"
            >
              Chiudi Finestra
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackupRestoreModal;
