import React from "react";
import ReactDOM from "react-dom";
import { PARKING_APPS } from "../../utils/parkingApps";
import { AppLauncher } from '@capacitor/app-launcher';

const ToggleBtn = ({ value }) => (
  <button className={`shrink-0 w-14 h-7 rounded-full transition-all duration-300 relative shadow-inner ${value ? 'bg-blue-600' : 'bg-slate-300'}`}>
    <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-300 flex items-center justify-center ${value ? 'left-7' : 'left-0.5'}`}>
      <span className={`text-[8px] font-black uppercase ${value ? 'text-blue-600' : 'text-slate-400'}`}>{value ? 'SI' : 'NO'}</span>
    </div>
  </button>
);

const KeysModal = ({
  showSettings,
  setShowSettings,
  showHistory,
  setShowHistory,
  showMezziSettings,
  setShowMezziSettings,
  showBehaviorSettings,
  setShowBehaviorSettings,
  showAppearanceSettings,
  setShowAppearanceSettings,
  showAiSettings,
  setShowAiSettings,
  showExternalAppsSettings,
  setShowExternalAppsSettings,
  parkingApps,
  setParkingApps,
  mezzi,
  setMezzi,
  defaultMezzoId,
  setDefaultMezzoId,
  fontSize,
  setFontSize,
  themeMode,
  setThemeMode,
  accentColor,
  setAccentColor,
  findVehicleMode,
  setFindVehicleMode,
  autoCloseAiResponse,
  setAutoCloseAiResponse,
  autoCloseAiResponseDuration,
  setAutoCloseAiResponseDuration,
  autoVoiceResponse,
  setAutoVoiceResponse,
  autoSubmitVoice,
  setAutoSubmitVoice,
  voiceSubmitDelay,
  setVoiceSubmitDelay,
  watermarkOpacity,
  setWatermarkOpacity,
  autoDetectDeparture,
  setAutoDetectDeparture,
  autoStillSeconds,
  setAutoStillSeconds,
  motionDetecting,
  requestMotionPermission,
  defaultMezzoIsParked,
  aiEnabled,
  setAiEnabled,
  showGenericResponses,
  setShowGenericResponses,
  genericResponseMode,
  setGenericResponseMode,
  apiKey,
  setApiKey,
  history,
  setHistory,
  setTextInput,
  processWithAI,
  onShowAiLog,
  onShowApiKeyGuide,
  renderModalStandardCloseButton,
}) => {
  const [editingMezzo, setEditingMezzo] = React.useState(null);
  const [newMezzo, setNewMezzo] = React.useState({ tipo: "auto", modello: "", targa: "", fotoUrl: "" });
  const [isGeneratingPhoto, setIsGeneratingPhoto] = React.useState(false);

  if (!showSettings) return null;

  const onSaveMezzo = () => {
    if (!newMezzo.modello) return;
    setMezzi(prev => {
      if (editingMezzo) {
        return prev.map(m => m.id === editingMezzo.id ? { ...newMezzo, id: editingMezzo.id } : m);
      } else {
        return [{ ...newMezzo, id: Date.now() }, ...prev];
      }
    });
    setNewMezzo({ tipo: "auto", modello: "", targa: "", fotoUrl: "" });
    setEditingMezzo(null);
  };

  const onDeleteMezzo = (id) => {
    const mezzo = mezzi.find(m => m.id === id);
    if (!mezzo) return;
    if (window.confirm(`Sei sicuro di voler eliminare "${mezzo.modello}" dalla tua lista?`)) {
      setMezzi(prev => prev.filter(m => m.id !== id));
    }
  };

  const onEditMezzo = (mezzo) => {
    setEditingMezzo(mezzo);
    setNewMezzo(mezzo);
  };

  const onCapturePhoto = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewMezzo({ ...newMezzo, fotoUrl: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const onGenerateAiPhoto = async () => {
    if (!newMezzo.modello) return;
    
    // Invece di generare, apriamo la ricerca immagini di Google per il modello specifico
    const query = `${newMezzo.tipo} ${newMezzo.modello} colore`;
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&tbm=isch`;
    
    window.open(searchUrl, "_blank");
    
    // Aggiungiamo un suggerimento per l'utente
    console.log(`Apertura ricerca per: ${query}`);
  };

  const onReuseHistory = async (text) => {
    setShowSettings(false);
    setShowHistory(false);
    setTextInput(text);
    await processWithAI(text);
  };

  const onDeleteHistory = (id) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  const safeRenderCloseButton = (onClick, title) => {
    if (typeof renderModalStandardCloseButton === 'function') {
      return renderModalStandardCloseButton(onClick, title);
    }
    return (
      <button
        onClick={onClick}
        className="absolute top-4 right-4 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg transition-colors z-[110]"
        title={title}
      >
        <span className="text-[10px] font-black uppercase tracking-tight">Chiudi</span>
      </button>
    );
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative rita-surface rounded-[2.5rem] w-full max-w-xl p-5 sm:p-6 shadow-2xl flex flex-col overflow-visible"
        style={{
          maxHeight: "calc(var(--rita-vh, 100vh) - var(--rita-safe-top, 0px) - 0.75rem)",
        }}
      >
        {safeRenderCloseButton(() => {
          setShowSettings(false);
          setShowHistory(false);
          setShowMezziSettings(false);
          setShowBehaviorSettings(false);
          setShowAppearanceSettings(false);
          setShowAiSettings(false);
          setShowExternalAppsSettings(false);
          setEditingMezzo(null);
          setNewMezzo({ tipo: "auto", modello: "", targa: "", fotoUrl: "" });
        }, "Chiudi impostazioni")}

        {showHistory ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <h3 className="text-lg font-black text-slate-800 uppercase italic">Cronologia</h3>
            </div>
            <div className="space-y-1 overflow-y-auto overflow-x-hidden max-h-[calc(var(--rita-vh,100vh)-var(--rita-safe-top,0px)-210px)] pr-2">
              {history && history.length > 0 ? (
                [...history].reverse().map((entry) => {
                  const entryText = typeof entry === "string" ? entry : String(entry?.text || entry?.query || "").trim();
                  return (
                    <div key={entry.id || entry.ts} className="flex items-center justify-between p-3 border-b border-slate-100 bg-white hover:bg-slate-50 transition-colors rounded-xl mb-1">
                      <div className={`flex-1 min-w-0 pr-4 ${aiEnabled ? "cursor-pointer" : ""}`} onClick={() => aiEnabled && onReuseHistory(entryText)}>
                        <p className="text-sm font-medium text-slate-900 truncate">{entryText}</p>
                      </div>
                      <div className="flex gap-1">
                        {aiEnabled && (
                          <button onClick={() => onReuseHistory(entryText)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                          </button>
                        )}
                        <button onClick={() => onDeleteHistory(entry.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs font-semibold uppercase italic">Nessuna cronologia disponibile</div>
              )}
            </div>
          </>
        ) : showMezziSettings ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <h3 className="text-lg font-black text-inherit uppercase italic">I miei mezzi</h3>
            </div>
            <div className="space-y-4 overflow-y-auto overflow-x-hidden max-h-[calc(var(--rita-vh,100vh)-var(--rita-safe-top,0px)-210px)] pr-2">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-3">
                <span className="text-[10px] font-black uppercase text-slate-400">{editingMezzo ? "Modifica mezzo" : "Aggiungi nuovo mezzo"}</span>
                <div className="grid grid-cols-2 gap-2">
                  <select 
                    value={newMezzo.tipo} 
                    onChange={(e) => setNewMezzo({ ...newMezzo, tipo: e.target.value })}
                    className="col-span-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    {["auto", "moto", "motociclo", "bicicletta", "monopattino", "altro"].map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                  </select>
                  <input 
                    type="text" 
                    placeholder="Targa (opzionale)" 
                    value={newMezzo.targa} 
                    onChange={(e) => setNewMezzo({ ...newMezzo, targa: e.target.value })}
                    className="col-span-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input 
                    type="text" 
                    placeholder="Modello (es: Fiat Panda Rossa)" 
                    value={newMezzo.modello} 
                    onChange={(e) => setNewMezzo({ ...newMezzo, modello: e.target.value })}
                    className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input 
                    type="text" 
                    placeholder="Incolla qui l'URL dell'immagine da internet..." 
                    value={newMezzo.fotoUrl.startsWith('data:') ? '' : newMezzo.fotoUrl} 
                    onChange={(e) => setNewMezzo({ ...newMezzo, fotoUrl: e.target.value })}
                    className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div className="flex gap-2">
                  <label className="flex-1 cursor-pointer bg-white border border-slate-200 rounded-xl py-2 flex flex-col items-center justify-center gap-1 hover:bg-slate-50 transition-colors text-center">
                    <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onCapturePhoto} />
                    <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15a2.25 2.25 0 002.25-2.25V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    </svg>
                    <span className="text-[9px] font-black uppercase text-slate-500 leading-tight">Scatta<br/>Foto</span>
                  </label>
                  <label className="flex-1 cursor-pointer bg-white border border-slate-200 rounded-xl py-2 flex flex-col items-center justify-center gap-1 hover:bg-slate-50 transition-colors text-center">
                    <input type="file" accept="image/*" className="hidden" onChange={onCapturePhoto} />
                    <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                    </svg>
                    <span className="text-[9px] font-black uppercase text-slate-500 leading-tight">Carica<br/>File</span>
                  </label>
                  <button 
                    onClick={onGenerateAiPhoto}
                    disabled={!newMezzo.modello}
                    className="flex-1 bg-blue-50 border border-blue-100 rounded-xl py-2 flex flex-col items-center justify-center gap-1 hover:bg-blue-100 transition-colors text-center disabled:opacity-50"
                  >
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                    </svg>
                    <span className="text-[9px] font-black uppercase text-blue-600 leading-tight">Cerca<br/>Immagini</span>
                  </button>
                </div>

                {newMezzo.fotoUrl && (
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200">
                    <img src={newMezzo.fotoUrl} className="w-full h-full object-cover" alt="Anteprima mezzo" />
                    <button onClick={() => setNewMezzo({ ...newMezzo, fotoUrl: "" })} className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full shadow-lg">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  <button 
                    onClick={onSaveMezzo} 
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase shadow-lg shadow-blue-200"
                  >
                    Salva Mezzo
                  </button>
                  {editingMezzo && (
                    <button 
                      onClick={() => { setEditingMezzo(null); setNewMezzo({ tipo: "auto", modello: "", targa: "", fotoUrl: "" }); }}
                      className="px-4 py-3 bg-slate-200 text-slate-600 rounded-xl text-xs font-black uppercase"
                    >
                      Annulla
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {mezzi && mezzi.length > 0 ? (
                  mezzi.map(mezzo => (
                    <div key={mezzo.id} className="bg-white border border-slate-100 p-3 rounded-2xl flex items-center gap-3 shadow-sm">
                      <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-50">
                        <img 
                          key={`${mezzo.id}-${mezzo.fotoUrl || 'none'}`}
                          src={mezzo.fotoUrl || ""} 
                          className="w-full h-full object-cover" 
                          alt={mezzo.modello} 
                          onLoad={(e) => {
                            e.target.style.display = 'block';
                            if (e.target.nextSibling) e.target.nextSibling.style.display = 'none';
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                        <div className="hidden w-full h-full items-center justify-center text-2xl opacity-40">
                          {mezzo.tipo === "moto" ? "🏍️" : mezzo.tipo === "bicicletta" ? "🚲" : "🚗"}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black uppercase truncate text-slate-800">{mezzo.modello}</h4>
                        {mezzo.targa && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{mezzo.targa}</p>}
                        <p className="text-[9px] font-black uppercase text-blue-500 mt-0.5">{mezzo.tipo}</p>
                        {defaultMezzoId && String(defaultMezzoId) === String(mezzo.id) && (
                          <p className="text-[8px] font-black uppercase text-amber-500 mt-0.5">⭐ Default</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setDefaultMezzoId(String(defaultMezzoId) === String(mezzo.id) ? null : mezzo.id)}
                          className={`p-2 rounded-full transition-colors ${String(defaultMezzoId) === String(mezzo.id) ? 'text-amber-400 bg-amber-50' : 'text-slate-300 hover:text-amber-400 hover:bg-amber-50'}`}
                          title={String(defaultMezzoId) === String(mezzo.id) ? "Rimuovi default" : "Imposta come default"}
                        >
                          <svg className="w-4 h-4" fill={String(defaultMezzoId) === String(mezzo.id) ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                          </svg>
                        </button>
                        <button onClick={() => onEditMezzo(mezzo)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                        </button>
                        <button onClick={() => onDeleteMezzo(mezzo.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-400 text-[10px] font-black uppercase italic">Nessun mezzo configurato</div>
                )}
              </div>
            </div>
          </>
        ) : showBehaviorSettings ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <h3 className="text-lg font-black text-inherit uppercase italic">Comportamento</h3>
            </div>
            <div className="space-y-2 overflow-y-auto overflow-x-hidden max-h-[calc(var(--rita-vh,100vh)-var(--rita-safe-top,0px)-210px)] pr-2">

              {/* Risposte vocali */}
              <div className="p-3 bg-slate-500/5 rounded-2xl border border-slate-200/10 cursor-pointer active:bg-slate-500/10 transition-colors flex items-center justify-between gap-3" onClick={() => setAutoVoiceResponse(!autoVoiceResponse)}>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[11px] font-black uppercase text-inherit">Risposte vocali</h4>
                  <p className="text-[9px] text-inherit opacity-50 leading-tight mt-0.5">Risposta audio automatica ai comandi vocali.</p>
                </div>
                <ToggleBtn value={autoVoiceResponse} />
              </div>

              {/* Invio vocale automatico + ritardo */}
              <div className="p-3 bg-slate-500/5 rounded-2xl border border-slate-200/10">
                <div className="flex items-center justify-between gap-3 cursor-pointer active:bg-slate-500/10 transition-colors" onClick={() => setAutoSubmitVoice(!autoSubmitVoice)}>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[11px] font-black uppercase text-inherit">Invio vocale automatico</h4>
                    <p className="text-[9px] text-inherit opacity-50 leading-tight mt-0.5">Invia il comando IA subito dopo aver parlato.</p>
                  </div>
                  <ToggleBtn value={autoSubmitVoice} />
                </div>
                {autoSubmitVoice && (
                  <div className="mt-2 pt-2 border-t border-slate-200/20 flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase text-inherit opacity-60 shrink-0">Ritardo</span>
                    <input type="range" min="0" max="5" step="1" value={voiceSubmitDelay}
                      onChange={(e) => setVoiceSubmitDelay(parseInt(e.target.value))}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 accent-blue-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                    <span className="text-xs font-bold text-blue-600 w-5 text-right">{voiceSubmitDelay}s</span>
                  </div>
                )}
              </div>

              {/* Ricerca mezzo */}
              <div className="p-3 bg-slate-500/5 rounded-2xl border border-slate-200/10 cursor-pointer active:bg-slate-500/10 transition-colors flex items-center justify-between gap-3" onClick={() => setFindVehicleMode(findVehicleMode === 'map' ? 'address' : 'map')}>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[11px] font-black uppercase text-inherit">Ricerca mezzo</h4>
                  <p className="text-[9px] text-inherit opacity-50 leading-tight mt-0.5">Apri mappa o mostra l'indirizzo a piedi.</p>
                </div>
                <span className="shrink-0 px-3 py-1.5 bg-blue-600 text-white rounded-full text-[9px] font-black uppercase tracking-wide">
                  {findVehicleMode === 'map' ? 'MAPPA' : 'VIA'}
                </span>
              </div>

              {/* Auto-chiusura IA + durata */}
              <div className="p-3 bg-slate-500/5 rounded-2xl border border-slate-200/10">
                <div className="flex items-center justify-between gap-3 cursor-pointer active:bg-slate-500/10 transition-colors" onClick={() => setAutoCloseAiResponse(!autoCloseAiResponse)}>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[11px] font-black uppercase text-inherit">Auto-chiusura IA</h4>
                    <p className="text-[9px] text-inherit opacity-50 leading-tight mt-0.5">Chiude il messaggio IA dopo qualche secondo.</p>
                  </div>
                  <ToggleBtn value={autoCloseAiResponse} />
                </div>
                {autoCloseAiResponse && (
                  <div className="mt-2 pt-2 border-t border-slate-200/20 flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase text-inherit opacity-60 shrink-0">Durata</span>
                    <input type="range" min="1" max="10" step="1" value={autoCloseAiResponseDuration}
                      onChange={(e) => setAutoCloseAiResponseDuration(parseInt(e.target.value))}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 accent-blue-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                    <span className="text-xs font-bold text-blue-600 w-5 text-right">{autoCloseAiResponseDuration}s</span>
                  </div>
                )}
              </div>

              {/* Rilevamento automatico partenza/parcheggio + sosta */}
              <div className={`p-3 bg-slate-500/5 rounded-2xl border border-slate-200/10 ${!mezzi?.find(m => String(m.id) === String(defaultMezzoId)) ? 'opacity-50' : ''}`}>
                <div
                  className={`flex items-center justify-between gap-3 transition-colors ${mezzi?.find(m => String(m.id) === String(defaultMezzoId)) ? 'cursor-pointer active:bg-slate-500/10' : ''}`}
                  onClick={() => {
                    if (!mezzi?.find(m => String(m.id) === String(defaultMezzoId))) return;
                    const newVal = !autoDetectDeparture;
                    setAutoDetectDeparture(newVal);
                    if (newVal && requestMotionPermission) requestMotionPermission();
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[11px] font-black uppercase text-inherit flex items-center gap-1.5">
                      Rilevamento automatico
                      {motionDetecting && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[7px] font-black uppercase animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />attivo
                        </span>
                      )}
                    </h4>
                    <p className="text-[9px] text-inherit opacity-50 leading-tight mt-0.5">
                      {mezzi?.find(m => String(m.id) === String(defaultMezzoId))
                        ? 'Partenza e parcheggio auto via sensori di movimento.'
                        : <span className="text-amber-500">Imposta prima un mezzo di default (⭐).</span>}
                    </p>
                  </div>
                  <ToggleBtn value={autoDetectDeparture && !!mezzi?.find(m => String(m.id) === String(defaultMezzoId))} />
                </div>
                {autoDetectDeparture && mezzi?.find(m => String(m.id) === String(defaultMezzoId)) && (
                  <div className="mt-2 pt-2 border-t border-slate-200/20 flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase text-inherit opacity-60 shrink-0">Sosta</span>
                    <input type="range" min="15" max="120" step="5" value={autoStillSeconds}
                      onChange={(e) => setAutoStillSeconds(parseInt(e.target.value))}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 accent-blue-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                    <span className="text-xs font-bold text-blue-600 w-8 text-right">{autoStillSeconds}s</span>
                  </div>
                )}
              </div>

            </div>
          </>
        ) : showAppearanceSettings ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <h3 className="text-lg font-black text-inherit uppercase italic">Aspetto e tema</h3>
            </div>
            <div className="space-y-3 overflow-y-auto overflow-x-hidden max-h-[calc(var(--rita-vh,100vh)-var(--rita-safe-top,0px)-210px)] pr-2">
              <div className="flex flex-col gap-2 p-3 bg-slate-50 rounded-xl">
                <span className="text-[9px] font-black uppercase">Dimensione Carattere</span>
                <input type="range" min="14" max="18" step="1" value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))} className="w-full accent-blue-600" />
              </div>
              <div className="flex flex-col gap-2 p-3 bg-slate-50 rounded-xl">
                <span className="text-[9px] font-black uppercase">Opacità Filigrana</span>
                <input type="range" min="0" max="0.2" step="0.01" value={watermarkOpacity} onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))} className="w-full accent-blue-600" />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[9px] font-black uppercase mb-2 block">Tema</span>
                <div className="flex gap-1">
                  {["light", "dark", "auto"].map((key) => (
                    <button key={key} onClick={() => setThemeMode(key)} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase ${themeMode === key ? "bg-blue-600 text-white" : "bg-white text-slate-600 border border-slate-200"}`}>
                      {key}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[9px] font-black uppercase mb-3 block">Colore principale</span>
                <div className="flex gap-4 items-center justify-center">
                  {["blue", "green", "violet", "orange", "rose"].map((key) => (
                    <button key={key} onClick={() => setAccentColor(key)} className={`w-9 h-9 rounded-full ${accentColor === key ? "ring-4 ring-offset-2 ring-blue-500" : ""}`} style={{ backgroundColor: key }} />
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : showAiSettings ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <h3 className="text-lg font-black text-slate-800 uppercase italic">Intelligenza artificiale</h3>
            </div>
            <div className="space-y-3 overflow-y-auto overflow-x-hidden max-h-[calc(var(--rita-vh,100vh)-var(--rita-safe-top,0px)-210px)] pr-2">
              
              <div 
                className="p-4 bg-blue-600/5 rounded-2xl border border-blue-600/20 cursor-pointer active:bg-blue-600/10 transition-colors"
                onClick={() => setAiEnabled(!aiEnabled)}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="text-xs font-black uppercase text-slate-800">Attiva Assistente IA</h4>
                    <p className="text-[10px] text-slate-500 leading-tight mt-1">
                      Abilita l'interpretazione intelligente di messaggi e foto. Richiede API Key.
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center pr-1">
                    <button
                      className={`w-16 h-8 rounded-full transition-all duration-300 relative shadow-inner ${aiEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    >
                      <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-300 flex items-center justify-center ${aiEnabled ? 'left-9' : 'left-1'}`}>
                        <span className="text-[8px] font-black uppercase text-inherit">
                          {aiEnabled ? 'SI' : 'NO'}
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-black uppercase">Mostra risposte IA</span>
                <input type="checkbox" checked={showGenericResponses} onChange={() => setShowGenericResponses(!showGenericResponses)} />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[9px] font-black uppercase">Gemini API key</span>
                  <button 
                    onClick={() => window.open("https://aistudio.google.com/app/apikey", "_blank")}
                    className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[9px] font-black uppercase hover:bg-emerald-100 flex items-center gap-1 active:scale-95 transition-all"
                  >
                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                    </svg>
                    Crea / Copia Chiave
                  </button>
                </div>
                <input 
                  type="password" 
                  value={apiKey} 
                  onChange={(e) => {
                    const newKey = e.target.value;
                    setApiKey(newKey);
                    if (newKey && newKey.length > 5 && !aiEnabled) {
                      setAiEnabled(true);
                    }
                  }} 
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono" 
                  placeholder="Incolla qui la tua API Key..." 
                />
                <div className="flex justify-between items-center">
                  <button onClick={onShowApiKeyGuide} className="text-[9px] font-black uppercase text-blue-500 underline opacity-70">Istruzioni dettagliate</button>
                  <span className="text-[8px] font-bold text-slate-400 uppercase">La chiave è salvata solo sul tuo telefono</span>
                </div>
              </div>

              {aiEnabled && (
                <div className="flex gap-2">
                   <button onClick={onShowAiLog} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase">Vedi Log IA</button>
                </div>
              )}
            </div>
          </>
        ) : showExternalAppsSettings ? (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <h3 className="text-lg font-black text-slate-800 uppercase italic">App Esterne</h3>
            </div>
            <div className="space-y-3 overflow-y-auto overflow-x-hidden max-h-[calc(var(--rita-vh,100vh)-var(--rita-safe-top,0px)-210px)] pr-2">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mb-2">Seleziona le app di parcheggio che utilizzi</p>
              
              {PARKING_APPS.map(app => (
                <div 
                  key={app.id} 
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${parkingApps[app.id] ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'}`}
                  onClick={async () => {
                    const isSelected = parkingApps[app.id];
                    if (!isSelected) {
                      try {
                        const { value: installed } = await AppLauncher.canOpenUrl({ url: app.pkg });
                        if (!installed) {
                          alert(`L'app ${app.name} non risulta installata su questo dispositivo. Per utilizzarla, installala prima dal Play Store.`);
                          return;
                        }
                      } catch (e) {
                        console.error("Errore verifica installazione", e);
                      }
                    }
                    setParkingApps(prev => ({ ...prev, [app.id]: !prev[app.id] }));
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black text-white shadow-sm overflow-hidden bg-white"
                      style={{ border: `2px solid ${app.color || '#cbd5e1'}` }}
                    >
                      {app.logo ? (
                        <img src={app.logo} alt={app.name} className="w-full h-full object-cover" />
                      ) : (
                        <span style={{ color: app.color }}>{app.icon}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase text-slate-800">{app.name}</h4>
                      <p className="text-[9px] text-slate-400 font-bold tracking-tighter uppercase">{app.pkg}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {parkingApps[app.id] && (
                      <span className="text-[8px] font-black text-blue-500 uppercase bg-blue-100 px-1.5 py-0.5 rounded">Attiva</span>
                    )}
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${parkingApps[app.id] ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'}`}>
                      {parkingApps[app.id] && (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-4 pr-8">
              <h3 className="text-lg font-black text-slate-800 uppercase italic">Impostazioni RitA</h3>
            </div>
            <div className="space-y-2 overflow-y-auto overflow-x-hidden max-h-[calc(var(--rita-vh,100vh)-var(--rita-safe-top,0px)-210px)] pr-2">
               <button onClick={() => setShowMezziSettings(true)} className="w-full flex items-center justify-start gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors">
                  <span className="text-xs font-black uppercase">I miei mezzi</span>
               </button>
               <button onClick={() => setShowExternalAppsSettings(true)} className="w-full flex items-center justify-start gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors">
                  <span className="text-xs font-black uppercase">App Esterne</span>
               </button>
               <button onClick={() => setShowAppearanceSettings(true)} className="w-full flex items-center justify-start gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors">
                  <span className="text-xs font-black uppercase">Aspetto e Tema</span>
               </button>
               <button onClick={() => setShowBehaviorSettings(true)} className="w-full flex items-center justify-start gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors">
                  <span className="text-xs font-black uppercase">Comportamento</span>
               </button>
               <button onClick={() => setShowAiSettings(true)} className="w-full flex items-center justify-start gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors">
                  <span className="text-xs font-black uppercase">Intelligenza Artificiale</span>
               </button>
               <button onClick={() => setShowHistory(true)} className="w-full flex items-center justify-start gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors">
                  <span className="text-xs font-black uppercase">Cronologia Appunti</span>
               </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
};

export default KeysModal;
