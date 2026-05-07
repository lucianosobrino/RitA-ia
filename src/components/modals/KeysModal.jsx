import React from "react";
import ReactDOM from "react-dom";

const KeysModal = ({
  showSettings,
  setShowSettings,
  showHistory,
  setShowHistory,
  showProductStoreSettings,
  setShowProductStoreSettings,
  showAppearanceSettings,
  setShowAppearanceSettings,
  showAiSettings,
  setShowAiSettings,
  modalTopIconButtonClass,
  renderModalHelpButton,
  fontSize,
  setFontSize,
  clampFontSize,
  watermarkIntensity,
  setWatermarkIntensity,
  clampWatermarkIntensity,
  themeMode,
  setThemeMode,
  accentColor,
  setAccentColor,
  autoSubmitVoice,
  setAutoSubmitVoice,
  autoCheckPhoto,
  setAutoCheckPhoto,
  aiEnabled,
  recipeMode,
  setRecipeMode,
  showSocial,
  setShowSocial,
  enableInstagram,
  setEnableInstagram,
  enableTiktok,
  setEnableTiktok,
  enableFacebook,
  setEnableFacebook,
  enablePinterest,
  setEnablePinterest,
  recipeChannels,
  setRecipeChannels,
  DEFAULT_CHANNELS,
  setShowChannelsModal,
  showGenericResponses,
  setShowGenericResponses,
  genericResponseMode,
  setGenericResponseMode,
  openExternalDocument,
  PRIVACY_POLICY_URL,
  CAMERA_NOTICE_URL,
  openProductManagerFromProductStore,
  setShowCategoryManager,
  openStoreManagerFromProductStore,
  setShowEconomicoModal,
  setShowArchivioRicetteModal,
  lotteryNumber,
  setLotteryNumber,
  taxCode,
  setTaxCode,
  setSettingsCallerSection,
  apiKey,
  setApiKey,
  history,
  setHistory,
  setTextInput,
  processWithAI,
  onShowAiLog,
  onShowApiKeyGuide,
}) => {
  if (!showSettings) return null;

  const onReuseHistory = async (text) => {
    setShowSettings(false);
    setShowHistory(false);
    setTextInput(text);
    await processWithAI(text);
  };

  const onDeleteHistory = (id) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[9999] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative lisa-surface rounded-[2.5rem] w-full max-w-xl p-5 sm:p-6 shadow-2xl flex flex-col overflow-visible"
        style={{
          maxHeight:
            "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - 0.75rem)",
        }}
      >
        {/* Pulsante X di chiusura (nella area bianca) */}
        <button
          onClick={() => {
            setShowSettings(false);
            setShowHistory(false);
            setShowProductStoreSettings(false);
            setShowAppearanceSettings(false);
            setShowAiSettings(false);
          }}
          className={`absolute top-3 right-3 ${modalTopIconButtonClass}`}
          title="Chiudi impostazioni"
          aria-label="Chiudi impostazioni"
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {showHistory ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <button
                onClick={() => {
                  setShowSettings(false);
                  setShowHistory(false);
                }}
                className="text-slate-400 hover:text-slate-700 transition-colors"
                aria-label="Torna al programma"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <h3 className="text-lg font-black text-slate-800 uppercase italic">
                Cronologia
              </h3>
            </div>
            <div className="space-y-1 overflow-y-auto overflow-x-hidden max-h-[calc(var(--lisa-vh,100vh)-var(--lisa-safe-top,0px)-210px)] pr-2">
              {history && history.length > 0 ? (
                [...history].reverse().map((entry) => {
                  const entryText =
                    typeof entry === "string"
                      ? entry
                      : String(
                          entry?.text ||
                            entry?.query ||
                            entry?.input ||
                            entry?.prompt ||
                            "",
                        ).trim();
                  const entryTsValue =
                    typeof entry === "object" && entry !== null
                      ? Number(entry.ts)
                      : Number.NaN;
                  const entryTsLabel = Number.isFinite(entryTsValue)
                    ? new Date(entryTsValue).toLocaleString("it-IT")
                    : "Data non disponibile";

                  return (
                    <div
                      key={entry.id || entry.ts}
                      className="flex items-center justify-between p-3 border-b border-slate-100 bg-white hover:bg-slate-50 transition-colors rounded-xl mb-1"
                    >
                      <div
                        className="flex-1 min-w-0 pr-4 cursor-pointer"
                        onClick={() => onReuseHistory(entryText)}
                      >
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {entryText}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {entryTsLabel}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => onReuseHistory(entryText)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                          title="Riutilizza"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2.5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() => onDeleteHistory(entry.id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                          title="Elimina"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2.5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs font-semibold uppercase italic">
                  Nessuna cronologia disponibile
                </div>
              )}
            </div>
          </>
        ) : showAppearanceSettings ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <button
                onClick={() => {
                  setShowSettings(false);
                  setShowAppearanceSettings(false);
                }}
                className="text-slate-400 hover:text-slate-700 transition-colors"
                aria-label="Torna al programma"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <h3 className="text-lg font-black text-slate-800 uppercase italic">
                Aspetto e tema
              </h3>
            </div>
            <div className="space-y-3 overflow-y-auto overflow-x-hidden max-h-[calc(var(--lisa-vh,100vh)-var(--lisa-safe-top,0px)-210px)] pr-2">
              <div className="grid grid-cols-1 gap-2">
                {/* Dimensione carattere */}
                <div className="flex flex-col gap-2 p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-black uppercase">
                      Carattere
                    </span>
                    <span className="text-xs font-bold w-10 text-right">
                      {fontSize}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="14"
                    max="18"
                    step="1"
                    value={fontSize}
                    onChange={(e) => setFontSize(clampFontSize(e.target.value))}
                    className="w-full accent-blue-600"
                    title="Dimensione carattere"
                    aria-label="Dimensione carattere"
                  />
                </div>

                {/* Intensita sfondo filigrana */}
                <div className="flex flex-col gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-black uppercase">
                      Intensita sfondo
                    </span>
                    <span className="text-xs font-bold w-10 text-right">
                      {watermarkIntensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={watermarkIntensity}
                    onChange={(e) =>
                      setWatermarkIntensity(
                        clampWatermarkIntensity(e.target.value),
                      )
                    }
                    className="w-full accent-blue-600"
                    title="Intensita sfondo"
                    aria-label="Intensita sfondo"
                  />
                  <div className="text-[10px] text-slate-500 leading-tight">
                    Valori bassi attenuano la filigrana, valori alti aumentano
                    contrasto e presenza.
                  </div>
                </div>
              </div>

              {/* Tema */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[9px] font-semibold text-slate-500 mb-2 uppercase tracking-widest">
                  Tema
                </div>
                <div className="flex gap-1">
                  {[
                    { key: "light", label: "☀️ Chiaro" },
                    { key: "dark", label: "🌙 Scuro" },
                    { key: "auto", label: "⚙️ Auto" },
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setThemeMode(key)}
                      style={
                        themeMode === key
                          ? {
                              backgroundColor: "var(--lisa-accent)",
                              color: "white",
                            }
                          : {}
                      }
                      className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${
                        themeMode === key
                          ? ""
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colore principale */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[9px] font-semibold text-slate-500 mb-3 uppercase tracking-widest">
                  Colore principale
                </div>
                <div className="flex gap-4 items-center justify-center">
                  {[
                    { key: "blue", color: "#2563eb" },
                    { key: "green", color: "#16a34a" },
                    { key: "violet", color: "#7c3aed" },
                    { key: "orange", color: "#ea580c" },
                    { key: "rose", color: "#e11d48" },
                    {
                      key: "white",
                      color: "#e2e8f0",
                      border: "2px solid #94a3b8",
                    },
                  ].map(({ key, color, border }) => (
                    <button
                      key={key}
                      onClick={() => setAccentColor(key)}
                      style={{
                        backgroundColor: color,
                        border: border || "none",
                        boxShadow:
                          accentColor === key
                            ? `0 0 0 3px white, 0 0 0 5px ${color}`
                            : "none",
                      }}
                      className={`w-9 h-9 rounded-full transition-all ${accentColor === key ? "scale-110" : "scale-100"}`}
                      aria-label={`Colore ${key}`}
                      title={key.charAt(0).toUpperCase() + key.slice(1)}
                    />
                  ))}
                </div>
              </div>

              {/* Invio automatico voce */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase tracking-wide text-slate-700">
                    Invio vocale automatico
                  </span>
                  <span className="text-[9px] font-semibold text-slate-500">
                    Esegue il comando immediatamente al termine della dettatura
                  </span>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={autoSubmitVoice}
                    onChange={() => setAutoSubmitVoice(!autoSubmitVoice)}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            </div>
          </>
        ) : showAiSettings ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <button
                onClick={() => {
                  setShowSettings(false);
                  setShowAiSettings(false);
                }}
                className="text-slate-400 hover:text-slate-700 transition-colors"
                aria-label="Torna al programma"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <h3 className="text-lg font-black text-slate-800 uppercase italic">
                Intelligenza artificiale
              </h3>
            </div>

            {!aiEnabled && (
              <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[10px] font-semibold text-amber-800">
                Attiva prima l'IA dal toggle principale per modificare queste
                impostazioni.
              </div>
            )}

            <div
              className={`space-y-3 overflow-y-auto overflow-x-hidden max-h-[calc(var(--lisa-vh,100vh)-var(--lisa-safe-top,0px)-210px)] pr-2 ${!aiEnabled ? "opacity-55 pointer-events-none" : ""}`}
            >
              <div className="grid grid-cols-12 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                {/* PRIMA RIGA: Etichette e Controlli principali */}
                <div className="col-span-4 flex flex-col items-start justify-center gap-1">
                  <span className="text-[9px] font-black text-slate-700 uppercase tracking-tight text-left mb-1">
                    Ricette dai social
                  </span>
                  <label className="toggle-switch mb-1">
                    <input
                      type="checkbox"
                      checked={showSocial}
                      onChange={() => setShowSocial(!showSocial)}
                      disabled={!aiEnabled}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="col-span-8 flex flex-col justify-center">
                  <div className="text-[9px] font-black uppercase mb-1">
                    Modalità risposta ricetta
                  </div>
                  <select
                    value={recipeMode}
                    onChange={(e) => setRecipeMode(e.target.value)}
                    className="w-full px-2 py-1 rounded bg-slate-200 text-slate-700 text-xs font-bold"
                    disabled={!aiEnabled}
                  >
                    <option value="short">Breve (solo procedimento)</option>
                    <option value="medium">
                      Media (procedimento + consigli)
                    </option>
                    <option value="full">Completa (dettagliata)</option>
                  </select>
                </div>

                {/* SECONDA RIGA: I Pulsanti Social "Full Width" */}
                <div className="col-span-12 mt-2">
                  <div className="flex flex-wrap gap-2 justify-start">
                    {[
                      {
                        id: "yt",
                        label: "YouTube",
                        state: true,
                        disabled: true,
                        alwaysOn: true,
                      },
                      {
                        id: "ig",
                        label: "Instagram",
                        state: enableInstagram,
                        setter: setEnableInstagram,
                      },
                      {
                        id: "tk",
                        label: "TikTok",
                        state: enableTiktok,
                        setter: setEnableTiktok,
                      },
                      {
                        id: "fb",
                        label: "Facebook",
                        state: enableFacebook,
                        setter: setEnableFacebook,
                      },
                      {
                        id: "pt",
                        label: "Pinterest",
                        state: enablePinterest,
                        setter: setEnablePinterest,
                      },
                    ].map((social) => (
                      <button
                        key={social.id}
                        type="button"
                        disabled={social.disabled || !aiEnabled}
                        onClick={() =>
                          social.setter && social.setter(!social.state)
                        }
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all ${
                          social.state
                            ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                            : "bg-white border-slate-200 text-slate-500"
                        } ${social.disabled ? "opacity-90 border-green-200 bg-green-50 text-green-700" : "active:scale-95"}`}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${social.alwaysOn ? "bg-green-500 animate-pulse" : social.state ? "bg-blue-500" : "bg-slate-300"}`}
                        />
                        <span className="text-[10px] font-black uppercase tracking-tight">
                          {social.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      if (!recipeChannels) {
                        setRecipeChannels(DEFAULT_CHANNELS);
                      }
                      setShowChannelsModal(true);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 mt-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-all active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 flex items-center justify-center bg-amber-50 border border-amber-100 rounded-md">
                        <span className="text-sm">🍳</span>
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] font-black uppercase text-slate-700 tracking-tight">
                          Canali Ricette
                        </p>
                        <p className="text-[9px] text-slate-500 font-semibold">
                          Gestisci fonti e priorità
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                        {Array.isArray(recipeChannels)
                          ? recipeChannels.length
                          : DEFAULT_CHANNELS.length}
                      </span>
                      <span className="text-slate-300 text-lg leading-none">
                        ›
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="col-span-4 flex flex-col items-start justify-center gap-1">
                  <span className="text-[9px] font-black text-slate-700 uppercase tracking-tight text-left">
                    Mostra risposte generiche
                  </span>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={showGenericResponses}
                      title="Attiva o disattiva risposte generiche"
                      aria-label="Attiva o disattiva risposte generiche"
                      onChange={() =>
                        setShowGenericResponses(!showGenericResponses)
                      }
                      disabled={!aiEnabled}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="col-span-8">
                  <div className="text-[9px] font-black uppercase mb-1">
                    Modalita risposta generica
                  </div>
                  <select
                    id="generic_mode_select"
                    value={genericResponseMode}
                    onChange={(e) => setGenericResponseMode(e.target.value)}
                    className="w-full px-2 py-1 rounded bg-slate-200 text-slate-700 text-xs font-bold"
                    title="Seleziona modalita risposta generica"
                    aria-label="Seleziona modalita risposta generica"
                    disabled={!aiEnabled || !showGenericResponses}
                  >
                    <option value="short">
                      Breve (solo informazioni essenziali)
                    </option>
                    <option value="normal">Normale</option>
                    <option value="detailed">
                      Dettagliata (approfondimenti e dialogo esteso)
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase tracking-wide text-slate-700">
                    Spunta inserimenti con Macchina Fotografica
                  </span>
                  <span className="text-[9px] font-semibold text-slate-500">
                    Segna come preso automaticamente se inserito via foto
                  </span>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={autoCheckPhoto}
                    onChange={() => setAutoCheckPhoto(!autoCheckPhoto)}
                    disabled={!aiEnabled}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  window.location.href = "ai-policy.html";
                }}
                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-left hover:bg-blue-50 transition-all"
              >
                <div className="text-[10px] font-black uppercase tracking-wide text-slate-700">
                  Policy Google sui contenuti
                </div>
                <div className="text-[10px] font-semibold text-slate-500 mt-1">
                  Argomenti consentiti, limiti e linee guida di sicurezza per
                  l'uso dell'IA.
                </div>
              </button>

              <button
                type="button"
                onClick={() => openExternalDocument(PRIVACY_POLICY_URL)}
                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-left hover:bg-blue-50 transition-all"
              >
                <div className="text-[10px] font-black uppercase tracking-wide text-slate-700">
                  Privacy Policy LiSA
                </div>
                <div className="text-[10px] font-semibold text-slate-500 mt-1">
                  Apri la privacy policy ufficiale pubblicata su www.sobrino.it.
                </div>
              </button>

              <button
                type="button"
                onClick={() => openExternalDocument(CAMERA_NOTICE_URL)}
                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-left hover:bg-blue-50 transition-all"
              >
                <div className="text-[10px] font-black uppercase tracking-wide text-slate-700">
                  Informativa Fotocamera
                </div>
                <div className="text-[10px] font-semibold text-slate-500 mt-1">
                  Spiega perche l app richiede il permesso CAMERA e come viene
                  usato.
                </div>
              </button>
            </div>
          </>
        ) : showProductStoreSettings ? (
          <>
            <div className="flex items-center justify-between mb-4">
              {renderModalHelpButton(
                "product-store-settings-modal",
                "Aiuto: Prodotti, reparti e negozi",
              )}
              <h3 className="flex-1 text-left ml-4 text-lg font-black text-slate-800 uppercase italic">
                Prodotti, Reparti e Negozi
              </h3>
              <div className="w-8 h-8 shrink-0" aria-hidden="true" />
            </div>

            <div className="space-y-3 overflow-y-auto overflow-x-hidden max-h-[calc(var(--lisa-vh,100vh)-var(--lisa-safe-top,0px)-210px)] pr-2">
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={openProductManagerFromProductStore}
                  className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-slate-100 active:scale-95 transition-all hover:bg-blue-50"
                  title="Gestisci prodotti"
                >
                  <span className="text-lg">📦</span>
                  <span className="text-[9px] font-black uppercase text-slate-600 mt-1 text-center">
                    Prodotti
                  </span>
                </button>
                <button
                  onClick={() => setShowCategoryManager(true)}
                  className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-slate-100 active:scale-95 transition-all hover:bg-blue-50"
                  title="Gestisci reparti"
                >
                  <span className="text-lg">🗂️</span>
                  <span className="text-[9px] font-black uppercase text-slate-600 mt-1 text-center">
                    Reparti
                  </span>
                </button>
                <button
                  onClick={() => openStoreManagerFromProductStore("store")}
                  className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-slate-100 active:scale-95 transition-all hover:bg-blue-50"
                  title="Gestisci negozi"
                >
                  <span className="text-lg">🏪</span>
                  <span className="text-[9px] font-black uppercase text-slate-600 mt-1 text-center">
                    Negozi
                  </span>
                </button>
                <button
                  onClick={() => openStoreManagerFromProductStore("loyalty")}
                  className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-slate-100 active:scale-95 transition-all hover:bg-blue-50"
                  title="Gestione carte fedeltà"
                >
                  <span className="text-lg">💳</span>
                  <span className="text-[9px] font-black uppercase text-slate-600 mt-1 text-center">
                    Cards
                  </span>
                </button>
                <button
                  onClick={() => {
                    setShowProductStoreSettings(false);
                    setSettingsCallerSection("product-store");
                    setShowEconomicoModal(true);
                  }}
                  className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-slate-100 active:scale-95 transition-all hover:bg-blue-50"
                  title="Gestione economica"
                >
                  <span className="text-lg">€</span>
                  <span className="text-[9px] font-black uppercase text-slate-600 mt-1 text-center">
                    Scontrini
                  </span>
                </button>
                {/* Pulsante Archivio Ricette e Appunti */}
                <button
                  onClick={() => setShowArchivioRicetteModal(true)}
                  className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-slate-100 active:scale-95 transition-all hover:bg-amber-50"
                  title="Archivio Ricette e Appunti"
                >
                  <span className="text-lg">📖</span>
                  <span className="text-[9px] font-black uppercase text-slate-600 mt-1 text-center">
                    Archivio
                  </span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              {renderModalHelpButton("settings-modal", "Aiuto: Impostazioni")}
              <h3 className="flex-1 text-left ml-4 text-lg font-black text-slate-800 uppercase italic">
                Chiavi
              </h3>
              <div className="w-8 h-8 shrink-0" aria-hidden="true" />
            </div>

            <div className="space-y-3 overflow-y-auto overflow-x-hidden max-h-[calc(var(--lisa-vh,100vh)-var(--lisa-safe-top,0px)-210px)] pr-2">
              <div className="space-y-2">
                {/*  <button
                  onClick={() => setShowAppearanceSettings(true)}
                  className="w-full flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 active:scale-[0.98] transition-all hover:bg-blue-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🎨</span>
                    <span className="text-[11px] font-black uppercase text-slate-700">Aspetto e tema</span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button> */}

                {/*           <button
                  onClick={() => setShowAiSettings(true)}
                  className="w-full flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 active:scale-[0.98] transition-all hover:bg-blue-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🤖</span>
                    <span className="text-[11px] font-black uppercase text-slate-700">
                      Intelligenza artificiale
                    </span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button>

                <button
                  onClick={() => setShowProductStoreSettings(true)}
                  className="w-full flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 active:scale-[0.98] transition-all hover:bg-blue-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🏪</span>
                    <span className="text-[11px] font-black uppercase text-slate-700">
                      Prodotti e Negozi
                    </span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button> */}
              </div>

              <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🔑</span>
                    <label className="text-[9px] font-black text-slate-800 uppercase tracking-widest">
                      Gemini API key
                    </label>
                    <span
                      className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full ${
                        apiKey
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {apiKey ? "presente" : "non impostata"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={onShowApiKeyGuide}
                      className="text-[9px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-700"
                    >
                      Info
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          const text = await navigator.clipboard.readText();
                          if (text) setApiKey(text.trim());
                        } catch (e) {
                          alert(
                            "Impossibile leggere gli appunti automaticamente.",
                          );
                        }
                      }}
                      className="text-[9px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-700"
                    >
                      Incolla
                    </button>
                    <button
                      onClick={onShowAiLog}
                      className="text-[9px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-700"
                    >
                      Log IA
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Incolla qui la tua API Key..."
                    className="w-full bg-white border-2 border-slate-100 rounded-xl px-3 py-2 text-xs font-bold focus:border-blue-500 outline-none pr-10"
                    title="Chiave API Gemini"
                    aria-label="Chiave API Gemini"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-30">
                    🔑
                  </div>
                </div>
                <div className="mt-2 text-[9px] text-slate-500 leading-tight">
                  La chiave viene salvata solo su questo dispositivo. Serve per
                  abilitare le funzioni IA avanzate.
                </div>
              </div>

              {/* Codice Fiscale Personale */}
              <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-sm">🆔</span>
                  <div className="text-[9px] font-black text-slate-800 uppercase tracking-widest whitespace-nowrap">
                    Codice Fiscale Personale
                  </div>
                </div>
                <input
                  type="text"
                  value={taxCode}
                  onChange={(e) => {
                    const value = (e.target.value || "")
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                      .slice(0, 16);
                    setTaxCode(value);
                  }}
                  placeholder="RSSMRA80A01H501Z"
                  className="w-full bg-white border-2 border-slate-100 rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider focus:border-blue-500 outline-none"
                  maxLength={16}
                  title="Codice Fiscale Personale"
                  aria-label="Codice Fiscale Personale"
                />
                <div className="mt-2 text-[9px] text-slate-500 leading-tight">
                  Utilizzato per l'emissione di scontrini parlanti e detrazioni fiscali.
                </div>
              </div>

              {/* Lotteria Scontrini */}
              <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-sm">🎫</span>
                  <div className="text-[9px] font-black text-slate-800 uppercase tracking-widest whitespace-nowrap">
                    Lotteria Scontrini
                  </div>
                </div>
                <input
                  type="text"
                  value={lotteryNumber}
                  onChange={(e) => {
                    const value = (e.target.value || "")
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                      .slice(0, 8);
                    setLotteryNumber(value);
                  }}
                  placeholder="AB12CD34"
                  className="w-full bg-white border-2 border-slate-100 rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider focus:border-blue-500 outline-none"
                  maxLength={8}
                  title="Codice Lotteria Scontrini"
                  aria-label="Codice Lotteria Scontrini"
                />
                <div className="mt-2 text-[9px] text-slate-500 leading-tight">
                  Il codice alfanumerico per partecipare alla lotteria degli scontrini.
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
};

export default KeysModal;
