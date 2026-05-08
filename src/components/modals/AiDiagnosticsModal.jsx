
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { readAiDiagnosticsEntries, writeAiDiagnosticsEntries } from '../../utils/aiUtils';
import { copyToClipboard } from '../../utils/capacitorUtils';

const AiDiagnosticsModal = ({ onClose, refreshToken }) => {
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
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
      <div className="lisa-surface rounded-[2.5rem] w-full max-w-lg p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex justify-between items-center mb-4">
          <div className="flex flex-col">
            <h3 className="text-sm font-black uppercase tracking-tight text-inherit">
              Log Attività IA
            </h3>
            <span className="text-[10px] font-bold text-blue-500 uppercase">Diagnostica di sistema</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-500/10 rounded-full transition-colors"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto mb-4 bg-slate-500/5 border border-slate-200/10 rounded-2xl p-4 font-mono text-[10px] text-inherit space-y-2">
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
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleCopyLog}
            className="flex-1 bg-slate-500/10 text-inherit rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
          >
            Copia Log
          </button>
          <button
            onClick={handleClearLog}
            className="flex-1 bg-rose-500/10 text-rose-500 rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
          >
            Cancella
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-slate-900 text-white rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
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
