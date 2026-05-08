
import React, { memo } from 'react';
import { useAuth, AUTH_MVP_CONFIG } from '../../hooks/useAuth';
import { useShoppingList } from '../../hooks/useShoppingList';

const Header = memo(({ 
  isOffline, 
  onSettingsClick,
  shoppingListViewMode,
  setShoppingListViewMode,
  hideBought,
  setHideBought,
  toggleGlobalCollapse,
  areAllCollapsed,
  setClearMode,
  exportList,
  requestAiToggle,
  aiLockedByPlan,
  aiEnabled,
  showAuthMenu,
  setShowAuthMenu,
  authMenuRef,
  openLicenseStatusModal,
  handleAuthLogout,
  isListInteractionMode,
  helpDoc,
  openModalHelp,
  openPresentationModal,
  VERSIONE_CHEF_SPESA
}) => {
  const { 
    authSession, 
    licenseStatus, 
    getLicensePlanStatus, 
    buildLicenseCompactLabel 
  } = useAuth();
  
  const licenseCompactLabel = buildLicenseCompactLabel();

  const authToggleRef = React.useRef(null);

  React.useEffect(() => {
    if (!showAuthMenu) return;
    const handleClickOutside = (e) => {
      const isOutsideMenu = authMenuRef.current && !authMenuRef.current.contains(e.target);
      const isOutsideToggle = authToggleRef.current && !authToggleRef.current.contains(e.target);
      
      if (isOutsideMenu && isOutsideToggle) {
        setShowAuthMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showAuthMenu, setShowAuthMenu, authMenuRef]);

  return (
    <div
      className="mb-6 backdrop-blur sticky top-0 lisa-sticky-header z-30 pb-2 -mx-4 px-4"
      style={{
        paddingTop: "calc(max(var(--lisa-safe-top, 0px), env(safe-area-inset-top)) + 0.75rem)",
        background:
          "linear-gradient(135deg, var(--lisa-accent-700, #1d4ed8) 0%, var(--lisa-accent-600, #2563eb) 55%, var(--lisa-accent-500, #3b82f6) 100%)",
      }}
    >
      <div className="flex justify-between items-center">
        {/* Titolo */}
        <div className="flex flex-col">
          <button onClick={openPresentationModal} className="text-left">
            <h1
              className="font-black text-white italic uppercase hover:underline text-[calc(var(--chef-font-size,16px)*1.4)]"
              style={{ textShadow: "0 2px 10px rgba(0,0,0,0.28)" }}
            >
              LiSA
            </h1>
          </button>
        </div>

        {/* Pulsanti azioni */}
        <div className="header-actions-shell relative flex items-center backdrop-blur-sm p-0.5 rounded-xl border shadow-md gap-0">
          {shoppingListViewMode === "check" && (
            <>
              {/* Nascondi/mostra presi */}
              <button
                onClick={() => setHideBought(!hideBought)}
                className={`has-tooltip p-1.5 ${hideBought ? "header-action-state-alt" : "header-action-state-main"} active:scale-90 transition-all`}
              >
                {hideBought ? (
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
                <span className="tooltip">{hideBought ? "Mostra presi" : "Nascondi presi"}</span>
              </button>
            </>
          )}

          {shoppingListViewMode === "list" && (
            <>
              {/* Collassa/espandi categorie */}
              <button
                onClick={toggleGlobalCollapse}
                className={`has-tooltip p-1.5 ${areAllCollapsed ? "header-action-state-alt" : "header-action-state-main"} active:scale-90 transition-all`}
              >
                {areAllCollapsed ? (
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="7 13 12 18 17 13" />
                    <polyline points="7 6 12 11 17 6" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="17 11 12 6 7 11" />
                    <polyline points="17 18 12 13 7 18" />
                  </svg>
                )}
                <span className="tooltip">
                  {areAllCollapsed ? "Espandi tutti" : "Riduci tutti"}
                </span>
              </button>
            </>
          )}

          <button
            onClick={() => setShoppingListViewMode((prev) => (prev === "list" ? "check" : "list"))}
            className={`has-tooltip p-1.5 ${shoppingListViewMode === "list" ? "header-action-state-main" : "header-action-state-alt"} active:scale-90 transition-all`}
          >
            {shoppingListViewMode === "list" ? (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
                <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
                <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="3 13 7 17 13 9" />
                <polyline points="11 13 13 15 21 7" />
                <line x1="13" y1="17" x2="21" y2="17" />
              </svg>
            )}
            <span className="tooltip">
              {shoppingListViewMode === "list" ? "Visualizzazione lista" : "Visualizzazione check"}
            </span>
          </button>

          <div className="header-action-divider w-[1px] h-4 mx-1"></div>

          {/* Cestino unificato */}
          <button
            onClick={() => setClearMode("menu")}
            className="has-tooltip header-action-neutral p-1.5 active:scale-90 transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
            <span className="tooltip">Pulisci/Svuota</span>
          </button>

          {/* Esporta/Condividi */}
          <button
            onClick={exportList}
            className="has-tooltip header-action-neutral p-1.5 active:scale-90 transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
            <span className="tooltip">Esporta e Condividi</span>
          </button>

          {/* Toggle IA */}
          <button
            onClick={requestAiToggle}
            disabled={aiLockedByPlan}
            className={`has-tooltip p-1.5 ${aiEnabled ? "header-action-state-main" : "header-action-state-alt opacity-90"} ${aiLockedByPlan ? "opacity-45 cursor-not-allowed" : "active:scale-90"} transition-all`}
          >
            {aiEnabled ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" opacity="0.4">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
              </svg>
            )}
            <span className="tooltip">{aiLockedByPlan ? "IA bloccata (trial scaduto)" : (aiEnabled ? "Disattiva IA" : "Attiva IA")}</span>
          </button>

          <div className="header-action-divider w-[1px] h-4 mx-1"></div>

          {/* Impostazioni */}
          <button
            onClick={onSettingsClick}
            className="has-tooltip header-action-neutral p-1.5 active:scale-90 transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span className="tooltip">Impostazioni</span>
          </button>

          {licenseCompactLabel && (
            <span className="px-2 py-1 rounded-lg bg-white/14 text-white text-[9px] font-black uppercase tracking-wide whitespace-nowrap">
              {licenseCompactLabel}
            </span>
          )}

          {AUTH_MVP_CONFIG.enabled && authSession?.user && (
            <>
              <button
                ref={authToggleRef}
                onClick={() => setShowAuthMenu((prev) => !prev)}
                className="has-tooltip p-1.5 header-action-state-main active:scale-90 transition-all flex items-center gap-1"
                title="Account"
                aria-label="Account"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                >
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M4 20c1.7-3.3 4.5-5 8-5s6.3 1.7 8 5" />
                </svg>
                {["trial", "expired"].includes(getLicensePlanStatus(licenseStatus)) && (
                  <span className="text-[11px] font-black uppercase whitespace-nowrap">
                    {getLicensePlanStatus(licenseStatus) === "trial" ? "Trial" : "Scaduto"}
                  </span>
                )}
                <span className="tooltip">Account</span>
              </button>

              {isListInteractionMode && !helpDoc && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthMenu(false);
                    openModalHelp("main-help");
                  }}
                  className="has-tooltip p-1.5 header-action-state-main active:scale-90 transition-all"
                  title="Aiuto principale"
                  aria-label="Aiuto principale"
                >
                  ?
                  <span className="tooltip">Aiuto principale</span>
                </button>
              )}

              {showAuthMenu && (
                <div ref={authMenuRef} className="absolute right-0 top-[calc(100%+8px)] z-40 w-52 rounded-xl border border-emerald-200 bg-white shadow-xl p-2">
                  <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wide text-emerald-700 truncate">
                    {authSession.user.email}
                  </div>
                  {licenseCompactLabel && (
                    <div className="px-2 py-1 text-[9px] font-black uppercase tracking-wide text-slate-500">
                      {licenseCompactLabel}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowAuthMenu(false);
                      openLicenseStatusModal();
                    }}
                    className="mt-1 w-full text-left px-2 py-2 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-wide"
                    title="Stato piano"
                    aria-label="Stato piano"
                  >
                    Stato piano
                  </button>
                  <button
                    type="button"
                    onClick={handleAuthLogout}
                    className="mt-1 w-full text-left px-2 py-2 rounded-lg bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wide"
                    title="Esci account"
                    aria-label="Esci account"
                  >
                    Logout
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="w-full text-left mt-1">
        <span
          className="inline-block text-[12px] leading-tight font-semibold text-white/95 whitespace-nowrap"
          style={{ textShadow: "0 1px 6px rgba(0,0,0,0.22)" }}
        >
          Lista della Spesa Assistita con intelligenza artificiale
        </span>
      </div>
    </div>
  );
});

Header.displayName = 'Header';

export default Header;
