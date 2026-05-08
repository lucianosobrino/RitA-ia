
import React, { useState, useEffect, useRef } from 'react';

const GenericResponseModal = ({   
  risposta,
  domanda,
  onClose,
  onSend,
  onEmptyResponse,
  setTempAppuntoText,
  setAppuntoTitle,
  setShowSaveAppuntoModal,
  localProducts = [] }) => {
  const [msg, setMsg] = React.useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [productSuggestions, setProductSuggestions] = useState([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const suggestionBoxRef = useRef(null);

  // Manage suggestions locally (same as InputArea)
  useEffect(() => {
    const trimmed = msg.trim();
    if (trimmed.length < 2) {
      setShowSuggestions(false);
      setProductSuggestions([]);
      return;
    }

    const lastWord = trimmed.split(/\s+/).pop().toLowerCase();
    if (lastWord.length < 2) {
      setShowSuggestions(false);
      setProductSuggestions([]);
      return;
    }

    const filtered = (localProducts || [])
      .filter((p) => p.toLowerCase().startsWith(lastWord))
      .sort();

    if (filtered.length > 0) {
      setProductSuggestions(filtered.slice(0, 8));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
      setProductSuggestions([]);
    }
  }, [msg, localProducts]);

  const handleSuggestionClick = (prod) => {
    // Sostituisci l'ultima parola digitata con il suggerimento e aggiungi ", "
    const parts = msg.split(/\s+/);
    parts[parts.length - 1] = prod;
    const newText = parts.join(" ") + ", ";
    setMsg(newText);
    setShowSuggestions(false);
    setProductSuggestions([]);
    setSelectedSuggestion(null);
  };

  const apiKeyRegistrationUrl = "https://aistudio.google.com/app/apikey";
  const hasApiKeyGuideLink =
    typeof risposta === "string" && risposta.includes(apiKeyRegistrationUrl);
  const suggestedApiKeyQuestions = [
    "Questa operazione è sicura?",
    "Rischio di spendere soldi?",
    "Ci sono spese nascoste?",
    "Quale account devo usare?",
    "Quante richieste posso fare al giorno?",
    "Ci sono limiti mensili nella versione gratuita?",
    "Dove trovo la pagina per creare la API key?",
    "Cosa posso fare senza API key?",
  ];
  const apiKeyGuidePrompt = `Sei un assistente di supporto configurazione API key per l'app LiSA.
Rispondi SOLO su questo tema: registrazione, attivazione, validazione e inserimento della API key Google AI Studio.
Obiettivi:
- Spiegare in modo semplice e rassicurante che i passaggi non sono complessi.
- Evidenziare che per uso base non ci sono costi aggiuntivi.
- Chiarire che va bene usare lo stesso account Google già usato su Android.
- Distinguere chiaramente cosa si può fare con e senza API key.
- Se l'utente chiede limiti della versione gratuita (domande/risposte/ricette al giorno o mese), spiega che i limiti possono cambiare nel tempo e invita a verificare i limiti correnti in Google AI Studio, senza inventare numeri certi.
- Fornire passi operativi brevi e pratici.
- Includere quando utile il link ufficiale: ${apiKeyRegistrationUrl}
Non uscire dal tema API key.`;

  const getLocalApiKeyGuideAnswer = (question) => {
    const q = (question || "").toLowerCase();

    if (/(sicur|sicurezza|affidab|protett)/.test(q)) {
      return `Sì, è un'operazione sicura se usi la pagina ufficiale Google AI Studio e mantieni privata la tua API key.

In pratica:
- Crea la key solo da: ${apiKeyRegistrationUrl}
- Non condividere la key con altre persone
- Incollala solo nel campo API key di LiSA

I passaggi sono semplici e richiedono pochi minuti.`;
    }

    if (/(spend|soldi|costo|pagare|pagament|spes|abbon|nascost)/.test(q)) {
      return `Per l'uso base non sono previsti costi aggiuntivi: non ci sono spese nascoste per attivare la key.

Ti basta creare la key su Google AI Studio e inserirla in LiSA.
Se in futuro userai volumi molto elevati, potresti voler controllare i limiti del tuo account Google, ma per uso normale la configurazione resta semplice.`;
    }

    if (/(quale utente|che utente|account|gmail|profilo|login)/.test(q)) {
      return `Va bene usare lo stesso account Google che usi già su Android (Play Store/Gmail).

Quindi non serve un utente diverso o tecnico: basta il tuo account Google normale, con cui entri anche in Google AI Studio.

È consigliato usare sempre lo stesso account per:
- creare la API key
- gestire eventuali limiti/impostazioni
- ritrovare facilmente la configurazione in seguito`;
    }

    if (
      /(quante|quanti|limite|limiti|giorno|giornal|mese|mens|domand|rispost|ricett|free|gratuit)/.test(
        q,
      )
    ) {
      return `Ottima domanda. Nella versione gratuita dell'IA esistono limiti di utilizzo (ad esempio richieste per giorno o per periodo), ma questi valori possono cambiare nel tempo.

Per questo motivo è meglio non affidarsi a numeri fissi: il riferimento più affidabile è sempre il tuo account su Google AI Studio.

In pratica:
- per uso normale personale i limiti gratuiti sono spesso sufficienti
- se raggiungi il limite, l'app può temporaneamente non rispondere via IA
- la lista manuale di LiSA continua comunque a funzionare

Per verificare i limiti correnti del tuo account: ${apiKeyRegistrationUrl}`;
    }

    if (/(dove|inserir|incollar|impostaz|configur)/.test(q)) {
      return `Puoi fare tutto in pochi passaggi:
1) Apri ${apiKeyRegistrationUrl}
2) Accedi con il tuo account Google (anche quello usato su Android)
3) Crea una API key
4) In LiSA apri Impostazioni e incolla la key nel campo API key

Dopo il salvataggio, le funzioni IA diventano disponibili.`;
    }

    if (/(non funziona|errore|invalid|non valida|non va|403|401|400|autorizz)/.test(q)) {
      return `Se la key non viene accettata, di solito basta:
- verificare che sia copiata completa (senza spazi)
- generare una nuova key in Google AI Studio
- reinserirla nelle Impostazioni di LiSA

Pagina ufficiale: ${apiKeyRegistrationUrl}`;
    }

    return `Certo. Ti aiuto in modo semplice.

Per usare l'IA in LiSA serve una API key Google AI Studio, ma la procedura è rapida e non complessa.
Per uso base non ci sono costi aggiuntivi.

Con API key: classificazione intelligente, risposte IA e parsing avanzato.
Senza API key: puoi comunque usare la lista in modalità manuale.

Se vuoi, dimmi dove sei bloccato (registrazione, creazione key, inserimento in app) e ti guido passo passo.`;
  };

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

  function parseTitoliInBottoni(answer) {
    const text = (answer || "").toString();
    const titleRegex = /TITOLO:\s*\*\*\s*([^*\n]+?)\s*\*\*/gi;
    const parts = [];
    let lastIndex = 0;
    let match;
    let count = 0;

    while ((match = titleRegex.exec(text)) !== null) {
      const fullMatch = match[0];
      const recipeTitle = match[1].trim();
      const startIndex = match.index;

      if (startIndex > lastIndex) {
        parts.push(linkifyTextChunk(text.slice(lastIndex, startIndex), `txt-${count}`));
      }

      parts.push(
        <button
          key={`btn-${count}`}
          onClick={() => {
            setAppuntoTitle(recipeTitle);
            setTempAppuntoText(`Ricetta: ${recipeTitle}\n\n${text}`);
            setShowSaveAppuntoModal(true);
          }}
          className="my-2 block w-full text-left bg-orange-600/10 border border-orange-500/20 rounded-xl p-3 hover:bg-orange-600/20 active:scale-[0.98] transition-all group"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">👨‍🍳</span>
            <div className="flex-1">
              <div className="text-[10px] font-black uppercase text-orange-500 mb-0.5">
                Salva Ricetta
              </div>
              <div className="text-sm font-bold text-inherit opacity-90 leading-tight">
                {recipeTitle}
              </div>
            </div>
            <span className="text-orange-500/50 group-hover:text-orange-500 transition-colors">
              ➜
            </span>
          </div>
        </button>,
      );

      lastIndex = startIndex + fullMatch.length;
      count++;
    }

    if (lastIndex < text.length) {
      parts.push(linkifyTextChunk(text.slice(lastIndex), `txt-end`));
    }

    return parts.length > 0 ? parts : linkifyTextChunk(text, "txt-fallback");
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="lisa-surface w-full max-w-md rounded-[2.5rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        <div className="p-6 border-b border-slate-200/10 flex justify-between items-center bg-slate-500/5">
          <div className="flex flex-col">
            <h3 className="text-sm font-black uppercase tracking-tight text-inherit">
              LiSA Risponde
            </h3>
            {hasApiKeyGuideLink && (
              <span className="text-[10px] font-bold text-blue-500 uppercase">Supporto Configurazione</span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-500/10 rounded-full transition-colors"
            title="Chiudi"
            aria-label="Chiudi"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="prose prose-slate max-w-none prose-sm">
            <div className="text-inherit leading-relaxed font-medium whitespace-pre-wrap opacity-90">
              {parseTitoliInBottoni(risposta)}
            </div>
          </div>

          {!risposta.toString().includes("TITOLO: **") && (
            <button
              onClick={() => {
                setAppuntoTitle(domanda || "Appunto LiSA");
                setTempAppuntoText(risposta);
                setShowSaveAppuntoModal(true);
              }}
              className="mt-6 mb-2 block w-full text-left bg-blue-600/10 border border-blue-500/20 rounded-xl p-3 hover:bg-blue-600/20 active:scale-[0.98] transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">📝</span>
                <div className="flex-1">
                  <div className="text-[10px] font-black uppercase text-blue-500 mb-0.5">
                    Salva in Archivio
                  </div>
                  <div className="text-sm font-bold text-inherit leading-tight">
                    {domanda || "Appunto LiSA"}
                  </div>
                </div>
                <span className="text-blue-500/50 group-hover:text-blue-500 transition-colors">
                  ➜
                </span>
              </div>
            </button>
          )}

          {hasApiKeyGuideLink && (
            <div className="mt-8 space-y-3">
              <div className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                Domande frequenti
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestedApiKeyQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={async () => {
                      const localAnswer = getLocalApiKeyGuideAnswer(q);
                      onSend(localAnswer);
                    }}
                    className="px-3 py-2 rounded-xl bg-blue-600/10 border border-blue-500/20 text-[11px] font-bold text-blue-500 hover:bg-blue-600/20 active:scale-95 transition-all text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-500/5 border-t border-slate-200/10 relative">
          {showSuggestions && productSuggestions.length > 0 && (
            <div
              ref={suggestionBoxRef}
              className="absolute left-4 bottom-[calc(100%+0.5rem)] w-2/3 max-w-xs lisa-list-surface border-2 border-slate-200/20 rounded-xl shadow-lg z-[210]"
            >
              {productSuggestions.map((prod, idx) => (
                <div
                  key={prod}
                  className={`px-4 py-2 cursor-pointer hover:bg-blue-600/10 text-sm ${selectedSuggestion === idx ? "bg-blue-600/10 font-bold text-blue-500" : "text-inherit opacity-90 font-medium"}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSuggestionClick(prod);
                  }}
                >
                  {prod}
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2 lisa-input-box rounded-2xl border border-slate-200/20 p-1 shadow-sm focus-within:border-blue-500/50 transition-colors">
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="Chiedi altro..."
              rows="1"
              className="flex-1 bg-transparent px-3 py-2 text-sm font-bold text-inherit outline-none resize-none"
              onKeyDown={(e) => {
                if (showSuggestions && productSuggestions.length > 0) {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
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
                  if (msg.trim()) {
                    onSend(msg);
                    setMsg("");
                  }
                }
              }}
            />
            <button
              onClick={() => {
                if (msg.trim()) {
                  onSend(msg);
                  setMsg("");
                }
              }}
              className="lisa-bg-accent text-white p-2.5 rounded-xl hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 shadow-lg"
              disabled={!msg.trim()}
              title="Invia messaggio"
              aria-label="Invia messaggio"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenericResponseModal;
