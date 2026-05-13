
import { useEffect, useRef } from 'react';
import { 
  isAiInvalidKeyError, 
  isAiQuotaOrRateLimitError, 
  buildAiCommunicationErrorMessage,
  AI_QUOTA_TROUBLESHOOTING_URL
} from '../utils/aiUtils';

export const useAiUI = ({
  apiKey,
  aiEnabled,
  setShowSettings,
  setShowModal,
  setShowApiKeyGuide,
  setModalContent,
  setModalTitle,
  setErrorModal,
  setShowEmptyResponseToast,
  genericResponseMode,
  showGenericResponses,
  requestGeminiContent,
  aiLastModelRef
}) => {
  const apiKeyInfoShownRef = useRef(false);
  const emptyResponseTimerRef = useRef(null);

  const showApiKeyGuideModal = (invalidKey = false) => {
    if (setShowApiKeyGuide) {
      setShowApiKeyGuide(true);
      return;
    }

    const reason = invalidKey
      ? "La chiave Gemini inserita non risulta valida oppure non è autorizzata per questo servizio."
      : "Per usare le funzionalita IA e necessaria una chiave personale Gemini / Google AI Studio.";

    setShowModal(true);
    setModalContent(
      `${reason}

Nessuna preoccupazione: l'attivazione e semplice, richiede pochi minuti e non prevede costi aggiuntivi per l'uso base.

Quale account usare:
- Va benissimo lo stesso account Google che usi già su Android (Play Store/Gmail).
- Non serve creare un account "tecnico" separato.

Cosa puoi fare CON la chiave Gemini:
- Classificazione intelligente delle richieste (Lista / Ricetta / Generica / Eliminazione)
- Risposte conversazionali IA e suggerimenti contestuali
- Parsing automatico avanzato degli elementi da aggiungere o rimuovere

Cosa puoi fare SENZA chiave Gemini:
- Gestione manuale della lista della spesa (aggiunta, spunta/rimozione, categorie)
- Uso delle funzioni locali dell'app senza assistenza IA

Nota importante:
- Questa chiave e distinta da eventuali credenziali account / piano LiSA.
- La chiave Gemini viene salvata localmente sul dispositivo e serve solo per chiamare il servizio IA di Google.

Come registrarla (passaggi rapidi):
1) Apri Google AI Studio: https://aistudio.google.com/app/apikey
2) Accedi con il tuo account Google (anche quello usato sul telefono Android)
3) Crea una nuova API key
4) Incolla la chiave nelle Impostazioni dell'app (campo chiave Gemini)

Dopo il salvataggio, le funzioni IA torneranno disponibili.`
    );
  };

  const handleGeminiUiFailure = ({ response, json, model, genericTitle = "Quota IA non disponibile" }) => {
    const status = Number(response?.status || 0);
    const message = String(json?.error?.message || "");

    if (isAiInvalidKeyError(status, message)) {
      showApiKeyGuideModal(true);
      setShowSettings(true);
      return true;
    }

    if (isAiQuotaOrRateLimitError(message)) {
      setErrorModal({
        show: true,
        title: genericTitle,
        message: buildAiCommunicationErrorMessage({ 
          message, 
          model, 
          lastModel: aiLastModelRef.current, 
          quotaUrl: AI_QUOTA_TROUBLESHOOTING_URL 
        }),
      });
      return true;
    }

    return false;
  };

  const showEmptyResponseBadge = () => {
    setShowEmptyResponseToast(true);
    if (emptyResponseTimerRef.current) {
      clearTimeout(emptyResponseTimerRef.current);
    }
    emptyResponseTimerRef.current = setTimeout(() => {
      setShowEmptyResponseToast(false);
      emptyResponseTimerRef.current = null;
    }, 3000);
  };

  const getGenericDepthInstruction = () => {
    if (genericResponseMode === "short") {
      return "Modalita risposta: BREVE. Fornisci solo informazioni essenziali, in poche frasi chiare.";
    }
    if (genericResponseMode === "detailed") {
      return "Modalita risposta: DETTAGLIATA. Fornisci approfondimenti, esempi pratici e un dialogo esteso ma ordinato sull'argomento richiesto.";
    }
    return "Modalita risposta: NORMALE. Rispondi in modo equilibrato: chiaro, utile e con un livello medio di dettaglio.";
  };

  const callGenericFallback = async (originalQuery, currentApiKey, context = null) => {
    if (!showGenericResponses) {
      setShowModal(true);
      setModalContent("Le risposte generiche sono disattivate nelle Impostazioni IA. Riattivale per ricevere questo tipo di risposta.");
      return;
    }
    const contextPrompt = context 
      ? `\n\nCONTESTO PRECEDENTE (tua risposta passata):\n"${context}"\n\nL'utente sta continuando questo dialogo. Rispondi tenendo conto di quanto detto sopra.`
      : "";
    const fallbackPrompt = `Sei un amico disponibile e simpatico. L'utente ti ha chiesto:\n"${originalQuery}"\n${contextPrompt}\n\nRispondi come farebbe un amico: in modo diretto, cordiale, utile e senza fronzoli. Puoi rispondere su qualsiasi argomento legittimo (cucina, tecnologia, cultura, viaggi, sport, salute generale, curiosita, ecc.). Adatta il tono alla domanda: scherzoso se la domanda e leggera, piu preciso se serve una risposta tecnica.\n\nSe proponi delle ricette, dai sempre un titolo a ciascuna preceduto da "TITOLO: **" e seguito da "**" (es. TITOLO: ** Pasta alla Carbonara **).\n\nVincoli assoluti: rifiuta gentilmente se la richiesta riguarda contenuti offensivi, violenti, illegali, discriminatori, sessualmente espliciti, eccessivamente personali o qualsiasi contenuto contrario alle policy di Google. In tal caso rispondi con una frase simpatica che reindirizza verso argomenti costruttivi.\n\nUsa la stessa lingua dell utente. Sii conciso ma esaustivo.`;
    const depthInstruction = getGenericDepthInstruction();
    try {
      const { response, json, model } = await requestGeminiContent({
        apiKey: currentApiKey,
        taskType: "generic",
        body: {
          contents: [{ role: "user", parts: [{ text: `${fallbackPrompt}\n\n${depthInstruction}` }] }],
        },
      });
      if (!response.ok || json?.error) {
        if (handleGeminiUiFailure({ response, json, model })) return;
        showEmptyResponseBadge();
        return;
      }
      const text = (json?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      if (text) {
        setShowModal(true);
        setModalContent(text);
        if (setModalTitle) {
          setModalTitle(originalQuery);
        }
      } else {
        showEmptyResponseBadge();
      }
    } catch (e) {
      console.error("Fallback generico fallito", e);
      showEmptyResponseBadge();
    }
  };

  useEffect(() => {
    const key = (apiKey || "").trim();
    if (aiEnabled && !key) {
      if (!apiKeyInfoShownRef.current) {
        showApiKeyGuideModal(false);
        apiKeyInfoShownRef.current = true;
      }
      setShowSettings(true);
    }

    if (key) {
      apiKeyInfoShownRef.current = false;
    }
  }, [aiEnabled, apiKey]);

  useEffect(() => {
    return () => {
      if (emptyResponseTimerRef.current) {
        clearTimeout(emptyResponseTimerRef.current);
      }
    };
  }, []);

  return {
    handleGeminiUiFailure,
    showApiKeyGuideModal,
    showEmptyResponseBadge,
    callGenericFallback
  };
};
