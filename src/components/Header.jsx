import React, { memo } from "react";

const Header = memo(
  ({
    isOffline,
    requestAiToggle,
    aiEnabled,
    unreadNotificationsCount,
    onShowNotifications,
    setShowSettings,
    setShowMezziSettings,
    setShowExternalAppsSettings,
    setShowAppearanceSettings,
    setShowBehaviorSettings,
    setShowAiSettings,
    onShowAiLog,
    onShowLegal,
    onShowGuide,
  }) => {
    const ritaRef = React.useRef(null);
    const settingsToggleRef = React.useRef(null);
    const settingsMenuRef = React.useRef(null);
    
    const [settingsMenuOpen, setSettingsMenuOpen] = React.useState(false);

    React.useEffect(() => {
      const handleClickOutside = (e) => {
        if (settingsMenuOpen) {
          const isOutsideMenu = settingsMenuRef.current && !settingsMenuRef.current.contains(e.target);
          const isOutsideToggle = settingsToggleRef.current && !settingsToggleRef.current.contains(e.target);
          if (isOutsideMenu && isOutsideToggle) setSettingsMenuOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [settingsMenuOpen]);

    return (
      <div
        className="mb-6 backdrop-blur sticky top-0 rita-sticky-header pb-2"
        style={{
          zIndex: "var(--z-nav-header, 1000000)",
          paddingTop: "max(var(--rita-safe-top, 0px), env(safe-area-inset-top))",
          background: "linear-gradient(135deg, var(--rita-accent-700, #1d4ed8) 0%, var(--rita-accent-600, #2563eb) 55%, var(--rita-accent-500, #3b82f6) 100%)",
        }}
      >
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between relative z-10">
          {/* Logo Testuale a SINISTRA */}
          <div className="flex items-center gap-3">
            <button ref={ritaRef} className="shrink-0 text-left">
              <h1 className="font-black text-white italic uppercase text-[calc(var(--rita-font-size,16px)*1.4)] leading-tight" style={{ textShadow: "0 2px 10px rgba(0,0,0,0.28)" }}>
                RitA
              </h1>
              <p className="text-[10px] font-bold text-white/90 uppercase tracking-wider -mt-1" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}>
                Ritrova la mia Auto
              </p>
            </button>
          </div>

          <div className="flex items-center gap-2" style={{ marginRight: '80px' }}>
            {/* Pulsante Guida (Punto Interrogativo) */}
            <button
              onClick={onShowGuide}
              className="p-1.5 text-white/70 hover:text-white transition-all backdrop-blur-sm bg-white/5 rounded-xl border border-white/20 shadow-md"
              title="Manuale Utente"
            >
              <svg viewBox="0 0 24 24" width="20" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </button>

            {/* Impostazioni (Rotella) */}
            <div className="header-actions-shell shrink-0 relative flex items-center backdrop-blur-sm p-0.5 rounded-xl border border-white/20 shadow-md gap-0 bg-white/5">
              <div className="relative">
                <button
                  ref={settingsToggleRef}
                  onClick={() => setSettingsMenuOpen(!settingsMenuOpen)}
                  className={`p-1.5 transition-all ${settingsMenuOpen ? "text-white" : "text-white/70"}`}
                >
                  <svg viewBox="0 0 24 24" width="20" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </button>

                {settingsMenuOpen && (
                  <div ref={settingsMenuRef} className="absolute right-0 top-[calc(100%+8px)] z-40 w-max min-w-[14rem] rounded-xl border border-blue-200 bg-white shadow-xl p-2 flex flex-col gap-1">
                    <button onClick={() => { setSettingsMenuOpen(false); setShowSettings(true); setShowMezziSettings(true); }} className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors text-left whitespace-nowrap">
                      <span className="text-[10px] font-black uppercase">I miei mezzi</span>
                    </button>
                    <button onClick={() => { setSettingsMenuOpen(false); setShowSettings(true); setShowExternalAppsSettings(true); }} className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors text-left whitespace-nowrap">
                      <span className="text-[10px] font-black uppercase">App Esterne</span>
                    </button>
                    <button onClick={() => { setSettingsMenuOpen(false); setShowSettings(true); setShowAppearanceSettings(true); }} className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors text-left whitespace-nowrap">
                      <span className="text-[10px] font-black uppercase">Aspetto</span>
                    </button>
                    <button onClick={() => { setSettingsMenuOpen(false); setShowSettings(true); setShowBehaviorSettings(true); }} className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors text-left whitespace-nowrap">
                      <span className="text-[10px] font-black uppercase">Comportamento</span>
                    </button>
                    <button onClick={() => { setSettingsMenuOpen(false); setShowSettings(true); setShowAiSettings(true); }} className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors text-left whitespace-nowrap">
                      <span className="text-[10px] font-black uppercase">Configurazione IA</span>
                    </button>
                    <button onClick={() => { setSettingsMenuOpen(false); onShowLegal(); }} className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors border-t border-slate-100 mt-1 text-left whitespace-nowrap">
                      <span className="text-[10px] font-black uppercase italic">Legal & Privacy</span>
                    </button>
                    {aiEnabled && (
                      <button onClick={() => { setSettingsMenuOpen(false); onShowAiLog(); }} className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors border-t border-slate-100 mt-1 text-left whitespace-nowrap">
                        <span className="text-[10px] font-black uppercase">Log IA</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Logo Grafico (Immagine) - Forzato come Bollo con stili inline */}
            <div 
                className="absolute z-50 pointer-events-none" 
                style={{ 
                    top: '-5px', 
                    right: '-10px',
                    transform: 'rotate(15deg)',
                    filter: 'drop-shadow(2px 8px 10px rgba(0,0,0,0.3))'
                }}
            >
              <img 
                src="./img/RitA_google.png" 
                alt="RitA Logo" 
                className="w-24 h-24 object-contain"
                style={{ 
                  maxWidth: 'none',
                  display: 'block'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
);

export default Header;
