import React from "react";
import ReactDOM from "react-dom";

const ApiKeyGuideModal = ({
  show,
  onClose,
  setTempAppuntoText,
  setAppuntoTitle,
  setShowSaveAppuntoModal,
  renderModalCloseButton,
}) => {
  if (!show) return null;
  const apiKeyRegistrationUrl = "https://aistudio.google.com/app/apikey";

  const handleOpenRegistration = () => {
    window.open(apiKeyRegistrationUrl, "_blank");
  };

  const handleSaveToNotes = () => {
    const fullText = `RitA: Per usare le funzionalità IA avanzate è necessaria una chiave personale Gemini / Google AI Studio.

L'attivazione è semplice, richiede pochi minuti e non prevede costi aggiuntivi per l'uso base.

Cosa puoi fare CON la chiave Gemini:
- Interpretazione intelligente di messaggi e foto sul parcheggio
- Assistente vocale contestuale per ritrovare l'auto
- Analisi automatica di segnali e riferimenti stradali`;

    setTempAppuntoText(fullText);
    setAppuntoTitle("Configurazione Gemini");
    setShowSaveAppuntoModal(true);
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900 z-[var(--z-modal-base,3000000)] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-6 shadow-2xl flex flex-col max-h-[85vh] border-4 border-slate-800">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 -m-6 mb-4 rounded-t-[2.5rem]">
          <div className="flex flex-col">
            <h3 className="text-sm font-black uppercase tracking-tight text-slate-800">
              RitA Risponde
            </h3>
            <span className="text-[10px] font-bold text-blue-600 uppercase">
              Supporto Configurazione
            </span>
          </div>
          {typeof renderModalCloseButton === 'function' && renderModalCloseButton(onClose)}
        </div>

        <div className="flex-1 overflow-y-auto text-[13px] leading-relaxed font-medium pr-2 mb-4 text-slate-700">
          <div className="text-inherit mb-4 space-y-4">
            <section>
              <h4 className="font-black text-slate-900 uppercase text-[11px] mb-1">Passo 1: Ottieni la Chiave</h4>
              <p>L'attivazione è semplice e gratuita:</p>
              <ul className="list-disc ml-4 space-y-1 mt-1">
                <li>Clicca <b>"Crea / Copia Chiave"</b> qui sotto.</li>
                <li>Nel sito Google, premi <b>"Create API key"</b>.</li>
                <li>Copia il codice e incollalo nelle impostazioni.</li>
              </ul>
            </section>

            <section>
              <h4 className="font-black text-slate-900 uppercase text-[11px] mb-1">Passo 2: Come usare RitA IA</h4>
              <p>Una volta attiva, puoi parlare con RitA in modo naturale:</p>
              <ul className="list-disc ml-4 space-y-1 mt-1">
                <li><b>Parcheggia:</b> "Ho parcheggiato l'auto", "Metti la moto in sosta".</li>
                <li><b>Ritrova:</b> "Dove ho lasciato l'auto?", "Portami al mio mezzo".</li>
                <li><b>Parti:</b> "Sto partendo con la moto", "Andiamo con la Yaris".</li>
                <li><b>Foto:</b> Tieni premuto il microfono per 0.5s per scattare una foto e farla analizzare a RitA.</li>
              </ul>
            </section>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={handleOpenRegistration}
            className="w-full bg-emerald-600 text-white rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform shadow-lg shadow-emerald-100"
          >
            Crea / Copia Chiave
          </button>

          <button
            onClick={handleSaveToNotes}
            className="w-full bg-slate-100 text-slate-700 border border-slate-200 rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
          >
            💾 Salva istruzioni
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ApiKeyGuideModal;
