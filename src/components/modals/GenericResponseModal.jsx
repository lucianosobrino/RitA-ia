import React from 'react';
import ReactDOM from 'react-dom';

const GenericResponseModal = ({   
  show,
  risposta,
  domanda,
  onClose,
  onSend,
  setTempAppuntoText,
  setAppuntoTitle,
  setShowSaveAppuntoModal,
  renderModalCloseButton,
  autoClose = false,
  autoCloseDuration = 6,
  hideSaveButton = false
}) => {
  const [progress, setProgress] = React.useState(100);
  const [secondsLeft, setSecondsLeft] = React.useState(autoCloseDuration);
  const AUTO_CLOSE_MS = autoCloseDuration * 1000;

  React.useEffect(() => {
    if (show && autoClose && onClose) {
      setProgress(100);
      setSecondsLeft(autoCloseDuration);
      const startTime = Date.now();
      
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 100 - (elapsed / AUTO_CLOSE_MS) * 100);
        setProgress(remaining);
        setSecondsLeft(Math.ceil(Math.max(0, AUTO_CLOSE_MS - elapsed) / 1000));
        
        if (elapsed >= AUTO_CLOSE_MS) {
          clearInterval(interval);
          onClose();
        }
      }, 50);

      return () => clearInterval(interval);
    }
  }, [show, autoClose, onClose, AUTO_CLOSE_MS, autoCloseDuration]);

  if (!show || !risposta) return null;

  function linkifyTextChunk(text, baseKey = "lnk") {
    const raw = (text || "").toString();
    if (!raw) return "";

    const urlRegex = /(https?:\/\/[^\s)\]}>"]+)/gi;
    const out = [];
    let last = 0;
    let match;
    let idx = 0;

    while ((match = urlRegex.exec(raw)) !== null) {
      const start = match.index;
      const url = match[0];
      if (start > last) out.push(raw.slice(last, start));
      out.push(
        <a
          key={`${baseKey}-${idx}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 underline break-all"
        >
          {url}
        </a>,
      );
      last = start + url.length;
      idx += 1;
    }

    if (last < raw.length) out.push(raw.slice(last));
    return out.length > 0 ? out : raw;
  }

  return ReactDOM.createPortal(
    <div 
      className="fixed inset-0 flex items-center justify-center bg-slate-900 z-[var(--z-modal-base, 3000000)] p-4"
      onClick={onClose}
    >
      <div 
        className="relative bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border-4 border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 relative">
          {show && autoClose && (
            <div 
              className={`absolute bottom-0 left-0 h-1.5 transition-all duration-75 ease-linear ${progress < 30 ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`}
              style={{ width: `${progress}%` }}
            />
          )}
          <div className="flex flex-col">
            <h3 className="text-sm font-black uppercase tracking-tight text-slate-800">
              RitA Risponde
            </h3>
            {show && autoClose && (
              <span className={`text-[10px] font-bold uppercase ${progress < 30 ? 'text-red-500' : 'text-blue-500'}`}>
                Chiusura tra {secondsLeft}s
              </span>
            )}
          </div>
          {typeof renderModalCloseButton === 'function' && renderModalCloseButton(onClose)}
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-white">
          <div className="prose prose-slate max-w-none prose-sm">
            <div className="text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
              {linkifyTextChunk(risposta)}
            </div>
          </div>

          {!hideSaveButton && (
            <button
              onClick={() => {
                setAppuntoTitle(domanda || "Appunto RitA");
                setTempAppuntoText(risposta);
                setShowSaveAppuntoModal(true);
              }}
              className="mt-6 mb-2 block w-full text-left bg-blue-600/10 border border-blue-500/20 rounded-xl p-3 hover:bg-blue-600/20 active:scale-[0.98] transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">📝</span>
                <div className="flex-1">
                  <div className="text-[10px] font-black uppercase text-blue-500 mb-0.5">
                    Salva Appunto
                  </div>
                  <div className="text-sm font-bold text-inherit leading-tight">
                    {domanda || "Appunto RitA"}
                  </div>
                </div>
                <span className="text-blue-500/50 group-hover:text-blue-500 transition-colors">
                  ➜
                </span>
              </div>
            </button>
          )}
        </div>

      </div>
    </div>,
    document.body
  );
};

export default GenericResponseModal;
