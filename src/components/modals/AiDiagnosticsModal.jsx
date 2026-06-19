
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { readAiDiagnosticsEntries, writeAiDiagnosticsEntries } from '../../utils/aiUtils';
import { copyToClipboard } from '../../utils/capacitorUtils';

const AiDiagnosticsModal = ({ onClose, refreshToken, renderModalCloseButton }) => {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    setEntries(readAiDiagnosticsEntries());
  }, [refreshToken]);

  const handleClearLog = () => {
    if (window.confirm("Sei sicuro di voler cancellare tutti i log IA?")) {
      writeAiDiagnosticsEntries([]);
      setEntries([]);
    }
  };

  const handleCopyLog = () => {
    const text = entries.map(e => `[${new Date(e.ts).toISOString()}] ${e.type}: ${JSON.stringify(e)}`).join('\n');
    copyToClipboard(text).then((success) => {
      if (success) alert("Log copiato negli appunti!");
      else alert("Impossibile copiare il log.");
    });
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[var(--z-modal-base,3000000)] flex items-center justify-center p-4">
      <div className="rita-surface bg-white border border-slate-200 rounded-[2.5rem] w-full max-w-lg p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex justify-between items-center mb-4">
          <div className="flex flex-col">
            <h3 className="text-sm font-black uppercase tracking-tight text-slate-800">
              Log Attività IA
            </h3>
            <span className="text-[10px] font-bold text-blue-500 uppercase">Diagnostica di sistema</span>
          </div>
          {typeof renderModalCloseButton === 'function' && renderModalCloseButton(onClose)}
        </div>

        <div className="flex-1 overflow-y-auto mb-4 bg-slate-50 rounded-2xl p-4 font-mono text-[10px] text-slate-600 space-y-2 border border-slate-100">
          {entries.length === 0 ? (
            <div className="text-slate-500 italic text-center py-4">Nessun log disponibile.</div>
          ) : (
            entries.slice().reverse().map((entry) => (
              <div key={entry.id} className="border-b border-slate-200/10 pb-2 mb-2 last:border-0">
                <div className="text-slate-500 text-[9px] mb-1">
                  {new Date(entry.ts).toLocaleString()} | <span className="font-bold text-slate-400">{entry.type}</span>
                </div>
                <div className="break-all whitespace-pre-wrap leading-relaxed opacity-90">
                  {entry.model && <span className="text-blue-500 font-bold">Model: {entry.model} </span>}
                  {entry.error && <span className="text-rose-500 font-bold">Error: {entry.error} </span>}
                  {entry.message && <span>{entry.message}</span>}
                  {entry.query && <span className="text-amber-500 italic">Query: {entry.query} </span>}
                  {entry.responseText && (
                    <div className="mt-1 p-2 bg-emerald-500/5 rounded border border-emerald-500/10 text-emerald-600 italic">
                      RITA RISPONDE: {entry.responseText}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleCopyLog}
            className="flex-1 bg-slate-100 text-slate-600 rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
          >
            Copia Log
          </button>
          <button
            onClick={handleClearLog}
            className="flex-1 bg-rose-50 text-rose-500 rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
          >
            Cancella
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-slate-800 text-white rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AiDiagnosticsModal;
