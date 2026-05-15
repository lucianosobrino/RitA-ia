import React, { useState, useRef, useEffect } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

const InputArea = ({
  shoppingListViewMode,
  isLoading,
  aiEnabled,
  identifyProductFromPhoto,
  textInput,
  setTextInput,
  processWithAI,
  openShoppingStoreModal,
  activeShoppingStoreLabel,
  activeShoppingStoreDistanceLabel,
  activeShoppingStore,
  shoppingAutoMinStores,
  setShowActiveCardsModal,
  localProducts = [],
  autoSubmitVoice = false,
  suggestionDuration = 2
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [micActionMode, setMicActionMode] = useState("voice");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [productSuggestions, setProductSuggestions] = useState([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);

  const quickProductPhotoInputRef = useRef(null);
  const micPhotoResetTimerRef = useRef(null);
  const micLongPressTimerRef = useRef(null);
  const micLongPressTriggeredRef = useRef(false);
  const suggestionBoxRef = useRef(null);
  const suggestionTimeoutRef = useRef(null);

  const { speechRecognitionAvailable, toggleSpeechRecording } = useSpeechRecognition({ 
    setTextInput, 
    setIsRecording, 
    isRecording,
    autoSubmitVoice,
    processWithAI
  });

  // Manage suggestions locally
  useEffect(() => {
    const trimmed = textInput.trim();
    if (trimmed.length < 2) {
      setShowSuggestions(false);
      setProductSuggestions([]);
      if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
      return;
    }

    const lastWord = trimmed.split(/\s+/).pop().toLowerCase();
    if (lastWord.length < 2) {
      setShowSuggestions(false);
      setProductSuggestions([]);
      if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
      return;
    }

    const filtered = (localProducts || [])
      .filter((p) => p.toLowerCase().includes(lastWord))
      .sort();

    if (filtered.length > 0) {
      setProductSuggestions(filtered.slice(0, 8));
      setShowSuggestions(true);
      
      // Auto-close if no activity (if duration > 0)
      if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
      if (suggestionDuration > 0) {
        suggestionTimeoutRef.current = setTimeout(() => {
          setShowSuggestions(false);
        }, suggestionDuration * 1000);
      }
    } else {
      setShowSuggestions(false);
      setProductSuggestions([]);
      if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
    }
    
    return () => {
      if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
    };
  }, [textInput, localProducts]);

  const handleMicButtonTap = async () => {
    if (!speechRecognitionAvailable && !aiEnabled) return;

    if (micActionMode === "photo") {
      quickProductPhotoInputRef.current?.click();
      return;
    }

    if (isRecording) {
      toggleSpeechRecording();
    } else {
      toggleSpeechRecording();
    }
  };

  const handleMicPressStart = () => {
    if (!aiEnabled || isRecording) return;
    micLongPressTriggeredRef.current = false;
    if (micLongPressTimerRef.current) {
      clearTimeout(micLongPressTimerRef.current);
      micLongPressTimerRef.current = null;
    }

    micLongPressTimerRef.current = setTimeout(() => {
      micLongPressTriggeredRef.current = true;
      enablePhotoModeFromMic();
    }, 520);
  };

  const handleMicPressEnd = () => {
    if (micLongPressTimerRef.current) {
      clearTimeout(micLongPressTimerRef.current);
      micLongPressTimerRef.current = null;
    }
  };

  const enablePhotoModeFromMic = () => {
    if (!aiEnabled) return;
    setMicActionMode("photo");
    if (micPhotoResetTimerRef.current) clearTimeout(micPhotoResetTimerRef.current);
    micPhotoResetTimerRef.current = setTimeout(() => {
      setMicActionMode("voice");
    }, 8000);

    quickProductPhotoInputRef.current?.click();
  };

  const handleSuggestionClick = (prod) => {
    // Sostituisci l'ultima parola digitata con il suggerimento e aggiungi ", "
    const parts = textInput.split(/\s+/);
    parts[parts.length - 1] = prod;
    const newText = parts.join(" ") + ", ";
    setTextInput(newText);
    setShowSuggestions(false);
    setProductSuggestions([]);
    setSelectedSuggestion(null);
  };


  // Reset mic mode when AI is disabled
  useEffect(() => {
    if (aiEnabled) return;
    setMicActionMode("voice");
    if (micLongPressTimerRef.current) {
      clearTimeout(micLongPressTimerRef.current);
      micLongPressTimerRef.current = null;
    }
    micLongPressTriggeredRef.current = false;
    if (micPhotoResetTimerRef.current) {
      clearTimeout(micPhotoResetTimerRef.current);
      micPhotoResetTimerRef.current = null;
    }
  }, [aiEnabled]);

  if (shoppingListViewMode === "list") {
    return (
      <div className="fixed bottom-0 left-0 right-0 p-4 pb-14 lisa-bottom-fade" style={{ zIndex: 'var(--z-nav-input, 1100000)' }}>
        <div className="max-w-md mx-auto relative">
          <div className="lisa-input-box rounded-[2rem] shadow-2xl border p-2 flex items-end gap-2 pr-20 relative">
            <input
              ref={quickProductPhotoInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              disabled={!aiEnabled}
              className="hidden"
              title="Scatta foto prodotto"
              aria-label="Scatta foto prodotto"
              onChange={async (e) => {
                const file = e.target?.files?.[0];
                try {
                  if (file) {
                    await identifyProductFromPhoto(file);
                  }
                } finally {
                  if (e.target) e.target.value = "";
                  if (micPhotoResetTimerRef.current) {
                    clearTimeout(micPhotoResetTimerRef.current);
                    micPhotoResetTimerRef.current = null;
                  }
                  setMicActionMode("voice");
                }
              }}
            />
            <textarea
              value={textInput}
              onChange={(e) => {
                setTextInput(e.target.value);
              }}
              onKeyDown={(e) => {
                if (showSuggestions && productSuggestions.length > 0) {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    
                    // Reset timeout because user is interacting
                    if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
                    if (suggestionDuration > 0) {
                      suggestionTimeoutRef.current = setTimeout(() => {
                        setShowSuggestions(false);
                      }, suggestionDuration * 1000);
                    }

                    setSelectedSuggestion((prev) => {
                      if (prev == null) return 0;
                      if (e.key === "ArrowDown") return (prev + 1) % productSuggestions.length;
                      if (e.key === "ArrowUp")
                        return (prev - 1 + productSuggestions.length) % productSuggestions.length;
                      return prev;
                    });
                    return;
                  }
                  if (e.key === "Tab" || e.key === "Enter" || e.key === "ArrowRight") {
                    if (selectedSuggestion != null && productSuggestions[selectedSuggestion]) {
                      e.preventDefault();
                      handleSuggestionClick(productSuggestions[selectedSuggestion]);
                      return;
                    }
                  }
                }
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  processWithAI(textInput);
                }
              }}
              placeholder={aiEnabled ? "Chiedimi quello che vuoi (IA attiva)" : "Elenca i prodotti da inserire (IA disattiva)"}
              className="flex-1 bg-transparent py-4 ml-4 mr-2 text-sm font-bold focus:outline-none resize-none text-inherit placeholder:text-slate-400"
              rows="1"
            />
            {showSuggestions && productSuggestions.length > 0 && (
              <div
                ref={suggestionBoxRef}
                className="absolute left-4 bottom-16 w-2/3 max-w-xs lisa-surface border-2 border-slate-200/20 rounded-xl shadow-lg z-[var(--z-nav-input,1100000)] overflow-hidden"
              >
                {productSuggestions.map((prod, idx) => (
                  <div
                    key={prod}
                    className={`px-4 py-2 cursor-pointer transition-colors text-[calc(var(--chef-font-size,16px)*0.85)] ${selectedSuggestion === idx ? "bg-blue-600 text-white font-black" : "text-inherit hover:bg-slate-100/10"}`}
                    onMouseDown={() => handleSuggestionClick(prod)}
                  >
                    {prod}
                  </div>
                ))}
              </div>
            )}

            <div className="absolute right-4 bottom-3">
              {textInput.trim() && !isRecording ? (
                <button
                  onClick={() => processWithAI(textInput)}
                  disabled={isLoading}
                  className="w-14 h-14 rounded-full lisa-bg-accent text-white flex items-center justify-center shadow-lg active:scale-95 disabled:opacity-50"
                  title="Invia testo"
                  aria-label="Invia testo"
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              ) : (
                <button
                  disabled={!speechRecognitionAvailable && !aiEnabled}
                  onClick={handleMicButtonTap}
                  onPointerDown={aiEnabled ? handleMicPressStart : undefined}
                  onPointerUp={handleMicPressEnd}
                  onPointerCancel={handleMicPressEnd}
                  onPointerLeave={handleMicPressEnd}
                  className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg relative ${
                    !speechRecognitionAvailable && !aiEnabled
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed opacity-50"
                      : micActionMode === "photo"
                        ? "bg-emerald-600 text-white"
                      : isRecording
                        ? "bg-red-500 text-white"
                        : "lisa-list-header lisa-list-muted hover:opacity-80"
                  }`}
                  title={
                    !speechRecognitionAvailable && !aiEnabled
                      ? "Microfono non disponibile"
                      : micActionMode === "photo"
                        ? "Scatta foto prodotto"
                      : isRecording
                        ? "Ferma registrazione vocale"
                        : aiEnabled
                          ? "Tap: microfono · pressione prolungata 0.5s: foto prodotto"
                          : "Avvia registrazione vocale"
                  }
                  aria-label={
                    !speechRecognitionAvailable && !aiEnabled
                      ? "Microfono non disponibile"
                      : micActionMode === "photo"
                        ? "Scatta foto prodotto"
                      : isRecording
                        ? "Ferma registrazione vocale"
                        : aiEnabled
                          ? "Tap: microfono · pressione prolungata 0.5s: foto prodotto"
                          : "Avvia registrazione vocale"
                  }
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    {aiEnabled ? (
                      <>
                        <path d="M7.2 11.8a2.2 2.2 0 0 0 2.2-2.2V6.7a2.2 2.2 0 1 0-4.4 0v2.9a2.2 2.2 0 0 0 2.2 2.2z" />
                        <path d="M11.4 9.8a4.2 4.2 0 0 1-8.4 0" />
                        <line x1="7.2" y1="14" x2="7.2" y2="16.4" />
                        <line x1="4.9" y1="16.4" x2="9.5" y2="16.4" />
                        <path d="M12.8 8.4h3l1.2-1.3h2.1l1.1 1.3h1.1v7.6h-8.5z" />
                        <circle cx="17" cy="12.3" r="1.8" />
                      </>
                    ) : (
                      <g transform="translate(4.8, 0)">
                        <path d="M7.2 11.8a2.2 2.2 0 0 0 2.2-2.2V6.7a2.2 2.2 0 1 0-4.4 0v2.9a2.2 2.2 0 0 0 2.2 2.2z" />
                        <path d="M11.4 9.8a4.2 4.2 0 0 1-8.4 0" />
                        <line x1="7.2" y1="14" x2="7.2" y2="16.4" />
                        <line x1="4.9" y1="16.4" x2="9.5" y2="16.4" />
                      </g>
                    )}
                  </svg>
                  {aiEnabled && !isRecording && (
                    <span className="absolute -bottom-1 -right-1 rounded-md bg-slate-900/90 px-1 py-[1px] text-[8px] font-black leading-none text-white">
                      0.5s
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (shoppingListViewMode === "check") {
    return (
      <div className="fixed bottom-0 left-0 right-0 p-4 pb-14 lisa-bottom-fade" style={{ zIndex: 'var(--z-nav-input, 1100000)' }}>
        <div className="max-w-md mx-auto relative">
          <div className="flex items-stretch gap-2">
            <button
              onClick={openShoppingStoreModal}
              className="flex-1 lisa-input-box border rounded-[2rem] px-4 py-3 text-left shadow-2xl"
            >
              <div className="text-[10px] font-black uppercase lisa-list-muted">Spesa presso</div>
              <div className="text-sm font-bold lisa-list-title truncate">
                {activeShoppingStoreLabel}
              </div>
              {activeShoppingStoreDistanceLabel && activeShoppingStore?.type !== "neutral" && (
                <div className="text-[11px] lisa-list-muted">
                  {activeShoppingStoreDistanceLabel}
                </div>
              )}
              <div className="text-[10px] font-semibold lisa-list-muted mt-0.5">
                Auto target: {shoppingAutoMinStores} negozi
              </div>
            </button>
            <button
              onClick={() => setShowActiveCardsModal(true)}
              className="w-14 lisa-input-box border rounded-[1.5rem] shadow-2xl flex items-center justify-center lisa-list-title"
              title="Mostra tessere attive"
            >
              <span className="text-xl">💳</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default InputArea;
