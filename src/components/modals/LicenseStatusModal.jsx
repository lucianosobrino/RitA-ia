import React from 'react';
import ReactDOM from 'react-dom';
import { getAiUsageStatsToday } from '../../utils/aiUtils';

const LicenseStatusModal = ({
  showLicenseStatusModal,
  AUTH_MVP_CONFIG,
  authSession,
  setShowLicenseStatusModal,
  buildLicensePlanDisplayLabel,
  licenseStatus,
  isTrialActiveFromLicense,
  licenseStatusError,
  fetchLicenseStatus,
  licenseStatusLoading,
  handlePurchaseBasePlan,
  purchaseLoading,
  renderModalCloseButton,
  onOpenBackupRestore,
  onShowAiLog,
  onShowNotifications,
  openExternalDocument,
  PRIVACY_POLICY_URL,
  CAMERA_NOTICE_URL,
  AI_POLICY_URL,
  ACCOUNT_DELETION_URL,
}) => {
  if (!showLicenseStatusModal || !AUTH_MVP_CONFIG?.enabled || !authSession?.user) {
    return null;
  }

  const aiStats = getAiUsageStatsToday();
  const isTrial = isTrialActiveFromLicense(licenseStatus);
  const isPaid = licenseStatus?.planStatus === 'active';
  const canBuy = !isPaid;

  return ReactDOM.createPortal(
    <div 
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-6"
      onClick={() => setShowLicenseStatusModal(false)}
    >
      <div 
        className="relative lisa-surface rounded-[2.5rem] w-full max-w-sm max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-4 right-4 z-10">
          {renderModalCloseButton(() => setShowLicenseStatusModal(false))}
        </div>

        <div className="p-6 flex flex-col h-full overflow-hidden">
          <div className="text-[11px] font-black uppercase tracking-widest text-inherit">
            Stato piano
          </div>
          <div className="mt-1 text-[10px] font-bold text-slate-500 truncate mb-6">{authSession.user.email}</div>

          <div className="flex-1 overflow-y-auto pr-1">
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200/10 bg-slate-500/5 p-4 shadow-sm">
                <div className="text-sm font-black uppercase text-inherit italic mb-2 tracking-tight">
                  {buildLicensePlanDisplayLabel(licenseStatus)}
                </div>
                <div className="space-y-1.5 text-[11px] font-bold text-inherit opacity-80 uppercase tracking-tight">
                  <div className="flex justify-between">
                    <span>{isTrial ? "Trial attivo:" : "Licenza attiva:"}</span>
                    <span className={isTrial ? "text-emerald-600" : "text-blue-600"}>
                      SI
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{isTrial ? "Scadenza:" : "Dalla data:"}</span>
                    <span>{
                      (licenseStatus?.trialEndsAt || licenseStatus?.trial_end_at)
                      ? new Date(licenseStatus?.trialEndsAt || licenseStatus?.trial_end_at).toLocaleDateString("it-IT") 
                      : "n/d"
                    }</span>
                  </div>
                  
                  <div className="h-px bg-slate-200 my-3" />
                  
                  <div className="text-[10px] font-black text-slate-400 mb-2">UTILIZZO GIORNALIERO:</div>
                  
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowLicenseStatusModal(false);
                      onShowAiLog();
                    }}
                    className="w-full space-y-2 hover:bg-slate-200/50 p-2 -mx-2 rounded transition-colors group text-left"
                  >
                    <div className="flex justify-between items-center">
                      <span>IA usate oggi:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-900">{aiStats.total}</span>
                        <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-400 group-hover:text-blue-500 transition-colors">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    </div>
                    
                    <div className="pl-2 space-y-1 text-[10px] normal-case font-medium text-slate-500">
                      <div className="flex justify-between">
                        <span>Richieste IA per inserimento prodotti:</span>
                        <span className="font-bold text-slate-700">{aiStats.list}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Richieste IA per richiesta ricette:</span>
                        <span className="font-bold text-slate-700">{aiStats.recipe}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Richieste IA per domande generiche:</span>
                        <span className="font-bold text-slate-700">{aiStats.generic}</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-slate-200/60 mt-1">
                        <span>Scontrini analizzati:</span>
                        <span className="font-bold text-slate-700">{aiStats.receipts}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Scaffali analizzati:</span>
                        <span className="font-bold text-slate-700">{aiStats.scaffali}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Prodotti estratti:</span>
                        <span className="font-bold text-slate-700">{aiStats.receiptProducts}</span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/10 bg-slate-500/5 p-4 shadow-sm">
                <div className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">
                  Documentazione Legale:
                </div>
                <div className="space-y-3">
                  <button
                    onClick={() => openExternalDocument(PRIVACY_POLICY_URL)}
                    className="w-full flex items-center justify-between group"
                  >
                    <div className="text-[11px] font-bold text-inherit opacity-80 uppercase tracking-tight group-hover:text-blue-600 transition-colors">
                      Privacy Policy
                    </div>
                    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-400 group-hover:text-blue-500 transition-colors">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>

                  <button
                    onClick={() => openExternalDocument(CAMERA_NOTICE_URL)}
                    className="w-full flex items-center justify-between group"
                  >
                    <div className="text-[11px] font-bold text-inherit opacity-80 uppercase tracking-tight group-hover:text-blue-600 transition-colors">
                      Informativa Fotocamera
                    </div>
                    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-400 group-hover:text-blue-500 transition-colors">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>

                  <button
                    onClick={() => openExternalDocument(AI_POLICY_URL)}
                    className="w-full flex items-center justify-between group"
                  >
                    <div className="text-[11px] font-bold text-inherit opacity-80 uppercase tracking-tight group-hover:text-blue-600 transition-colors">
                      Policy Intelligenza Artificiale
                    </div>
                    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-400 group-hover:text-blue-500 transition-colors">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>

                  <button
                    onClick={() => openExternalDocument(ACCOUNT_DELETION_URL)}
                    className="w-full flex items-center justify-between group"
                  >
                    <div className="text-[11px] font-bold text-inherit opacity-80 uppercase tracking-tight group-hover:text-blue-600 transition-colors">
                      Cancellazione Account
                    </div>
                    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-400 group-hover:text-blue-500 transition-colors">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>

              {licenseStatusError && (
                <div className="p-4 rounded-2xl bg-red-600 text-white font-black text-[10px] uppercase text-center leading-tight shadow-lg border-2 border-red-400/30">
                  ⚠ {licenseStatusError}
                </div>
              )}

              <div className="flex flex-col gap-2 pt-2">
                {canBuy && (
                  <button
                    type="button"
                    onClick={handlePurchaseBasePlan}
                    disabled={purchaseLoading}
                    className="w-full rounded-xl bg-blue-600 text-white py-3 text-[10px] font-black uppercase tracking-wider shadow-lg active:scale-95 transition-all border-b-4 border-blue-800"
                  >
                    {purchaseLoading ? "Attendi..." : "⭐ Attiva Piano Base"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={fetchLicenseStatus}
                  disabled={licenseStatusLoading}
                  className="w-full rounded-xl bg-slate-900 text-white py-3 text-[10px] font-black uppercase tracking-wider disabled:opacity-60 shadow-md active:scale-95 transition-all"
                >
                  {licenseStatusLoading ? "Aggiorno..." : "Aggiorna Stato"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLicenseStatusModal(false);
                    onOpenBackupRestore();
                  }}
                  className="w-full rounded-xl bg-emerald-600 text-white py-3 text-[10px] font-black uppercase tracking-wider shadow-md active:scale-95 transition-all"
                >
                  ☁ Gestisci Backup & Cloud
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLicenseStatusModal(false);
                    onShowNotifications();
                  }}
                  className="w-full rounded-xl bg-amber-500 text-white py-3 text-[10px] font-black uppercase tracking-wider shadow-md active:scale-95 transition-all"
                >
                  🔔 Novità e Notifiche
                </button>
              </div>
              
              <p className="text-[10px] text-slate-400 font-bold italic text-center px-4 leading-relaxed">
                I limiti giornalieri dell'IA si resettano a mezzanotte.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default LicenseStatusModal;
