import React, { useState, useRef, useEffect } from 'react';

const InputArea = ({
  isLoading,
  aiEnabled,
  savePositionFromPhoto,
  textInput,
  setTextInput,
  processWithAI,
  autoSubmitVoice = false,
  voiceSubmitDelay = 2,
  isRecording,
  setIsRecording,
  speechRecognitionAvailable,
  toggleSpeechRecording
}) => {
  const [micActionMode, setMicActionMode] = useState("voice");

  const quickPhotoInputRef = useRef(null);
  const micPhotoResetTimerRef = useRef(null);
  const micLongPressTimerRef = useRef(null);
  const micLongPressTriggeredRef = useRef(false);

  const handleMicButtonTap = async () => {
    if (!speechRecognitionAvailable && !aiEnabled) return;

    if (micActionMode === "photo") {
      quickPhotoInputRef.current?.click();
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

    quickPhotoInputRef.current?.click();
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

  if (!aiEnabled) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 pb-14 rita-bottom-fade" style={{ zIndex: 'var(--z-nav-input, 1100000)' }}>
      <div className="max-w-md mx-auto relative">
        <div className="rita-input-box rounded-[2rem] shadow-2xl border p-2 flex items-end gap-2 pr-20 relative">
          <input
            ref={quickPhotoInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            disabled={!aiEnabled}
            className="hidden"
            title="Salva posizione con macchina fotografica"
            aria-label="Salva posizione con macchina fotografica"
            onChange={async (e) => {
              const file = e.target?.files?.[0];
              try {
                if (file) {
                  await savePositionFromPhoto(file);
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
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                processWithAI(textInput);
              }
            }}
            placeholder={aiEnabled ? "Chiedimi quello che vuoi (IA attiva)" : "Scrivi qui il tuo messaggio"}
            className="flex-1 bg-transparent py-4 ml-4 mr-2 text-sm font-bold focus:outline-none resize-none text-inherit placeholder:text-slate-400"
            rows="1"
          />

          <div className="absolute right-4 bottom-3">
            {textInput.trim() && !isRecording ? (
              <button
                onClick={() => processWithAI(textInput)}
                disabled={isLoading}
                className="w-14 h-14 rounded-full rita-bg-accent text-white flex items-center justify-center shadow-lg active:scale-95 disabled:opacity-50"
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
                      : "rita-list-header rita-list-muted hover:opacity-80"
                }`}
                title={
                  !speechRecognitionAvailable && !aiEnabled
                    ? "Microfono non disponibile"
                    : micActionMode === "photo"
                      ? "Salva posizione con macchina fotografica"
                    : isRecording
                      ? "Ferma registrazione vocale"
                      : aiEnabled
                        ? "Tap: microfono · pressione prolungata 0.5s: foto"
                        : "Avvia registrazione vocale"
                }
                aria-label={
                  !speechRecognitionAvailable && !aiEnabled
                    ? "Microfono non disponibile"
                    : micActionMode === "photo"
                      ? "Salva posizione con macchina fotografica"
                    : isRecording
                      ? "Ferma registrazione vocale"
                      : aiEnabled
                        ? "Tap: microfono · pressione prolungata 0.5s: foto"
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
};

export default InputArea;
