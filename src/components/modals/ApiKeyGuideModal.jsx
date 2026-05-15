import React from "react";
import ReactDOM from "react-dom";

const ApiKeyGuideModal = ({
  onClose,
  setTempAppuntoText,
  setAppuntoTitle,
  setShowSaveAppuntoModal,
  renderModalCloseButton,
}) => {
  const apiKeyRegistrationUrl = "https://aistudio.google.com/app/apikey";

  const handleOpenRegistration = () => {
    window.open(apiKeyRegistrationUrl, "_blank");
  };

  const handleSaveToNotes = () => {
    const fullText = `LiSA: Per usare le funzionalita IA e necessaria una chiave personale Gemini / Google AI Studio.

Nessuna preoccupazione: l'attivazione e semplice, richiede pochi minuti e non prevede costi aggiuntivi per l'uso base.

Quale account usare:
- Va benissimo lo stesso account Google che usi già su Android (Play Store/Gmail).
- Non serve creare un account "tecnico" separato.

Cosa puoi fare CON la chiave Gemini:
- Classificazione intelligente delle richieste (Lista / Ricetta / Generica / Eliminazione)
- Risposte conversazionali IA e suggerimenti contestuali
- Parsing automatico avanzato degli elementi da aggiungere o rimuovere`;

    setTempAppuntoText(fullText);
    const autoTitle =
      typeof window.getSuggestedTitleFromHistory === "function"
        ? window.getSuggestedTitleFromHistory()
        : "Configurazione Gemini";
    setAppuntoTitle(autoTitle || "Configurazione Gemini");
    setShowSaveAppuntoModal(true);
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[var(--z-modal-base,3000000)] flex items-center justify-center p-6">
      <div className="lisa-surface rounded-[2.5rem] w-full max-w-sm p-6 shadow-2xl flex flex-col max-h-[85vh]">
        {typeof renderModalCloseButton === 'function' && renderModalCloseButton(onClose)}
        <div className="flex flex-col mb-4">
          <h3 className="text-sm font-black uppercase tracking-tight text-inherit">
            LiSA Risponde
          </h3>
          <span className="text-[10px] font-bold text-blue-500 uppercase">
            Supporto Configurazione
          </span>
        </div>

        <div className="flex-1 overflow-y-auto text-[13px] leading-relaxed font-medium whitespace-pre-wrap pr-2 mb-4 text-inherit">
          <div className="text-inherit mb-4 opacity-90">
            <b>LiSA:</b> Per usare le funzionalita IA e necessaria una chiave
            personale Gemini / Google AI Studio.
            {"\n\n"}
            Nessuna preoccupazione: l'attivazione e semplice, richiede pochi
            minuti e non prevede costi aggiuntivi per l'uso base.
            {"\n\n"}
            <b>Quale account usare:</b>
            {"\n"}- Va benissimo lo stesso account Google che usi già su Android
            (Play Store/Gmail).
            {"\n"}- Non serve creare un account "tecnico" separato.
            {"\n\n"}
            <b>Cosa puoi fare CON la chiave Gemini:</b>
            {"\n"}- Classificazione intelligente delle richieste (Lista /
            Ricetta / Generica / Eliminazione)
            {"\n"}- Risposte conversazionali IA e suggerimenti contestuali
            {"\n"}- Parsing automatico avanzato degli elementi da aggiungere o
            rimuovere
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={handleOpenRegistration}
            className="w-full bg-emerald-600 text-white rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
          >
            Apri pagina registrazione
          </button>

          <button
            onClick={handleSaveToNotes}
            className="w-full bg-yellow-400 text-slate-900 rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
            title="Salva la risposta nell'archivio locale"
          >
            💾 Salva nei Miei appunti
          </button>

          <button
            onClick={onClose}
            className="w-full bg-slate-900 text-white rounded-2xl py-3 text-[11px] font-black uppercase active:scale-95 transition-transform"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ApiKeyGuideModal;
