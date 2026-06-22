import { useRef, useEffect } from 'react';
import { DEFAULT_AI_SYSTEM_PROMPT } from '../utils/aiPrompt';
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
  aiLastModelRef,
  defaultMezzoId,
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
- Interpretazione intelligente dei messaggi vocali e testuali sul parcheggio
- Supporto alla localizzazione e suggerimenti contestuali
- Assistenza via chat per ritrovare l'auto

Cosa puoi fare SENZA chiave Gemini:
- Salvataggio manuale della posizione (foto e GPS)
- Uso delle funzioni base dell'app senza assistenza IA

Nota importante:
- La chiave Gemini viene salvata localmente sul dispositivo e serve solo per chiamare il servizio IA di Google.

Come registrarla (passaggi rapidi):
1) Apri Google AI Studio: https://aistudio.google.com/app/apikey
2) Accedi con il tuo account Google
3) Crea una nuova API key
4) Incolla la chiave nelle Impostazioni dell'app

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

    if (status === 404) {
      setErrorModal({
        show: true,
        title: "Modello IA non trovato",
        message: `Il modello "${model}" non è stato trovato. Potrebbe non essere disponibile nella tua regione o il nome potrebbe essere cambiato. Prova a controllare le impostazioni.`,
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
      return "Modalita risposta: DETTAGLIATA. Fornisci approfondimenti e un dialogo esteso ma ordinato.";
    }
    return "Modalita risposta: NORMALE. Rispondi in modo equilibrato.";
  };

  const callGenericFallback = async (originalQuery, currentApiKey, options = {}) => {
    const { mezzi = [], context = null } = options;

    if (!showGenericResponses) {
      setShowModal(true);
      setModalContent("Le risposte generiche sono disattivate nelle Impostazioni IA. Riattivale per ricevere questo tipo di risposta.");
      return;
    }

    const mezziContext = mezzi.length > 0 
      ? `MEZZI DISPONIBILI:\n${mezzi.map(m => {
          const isDefault = defaultMezzoId && String(m.id) === String(defaultMezzoId);
          return `- ID: ${m.id}, Modello: ${m.modello}, Tipo: ${m.tipo}, Targa: ${m.targa || 'N/D'}, Stato: ${m.isParked ? 'Parcheggiato' : 'In movimento'}${isDefault ? ', MEZZO DEFAULT: sì (usa questo se l\'utente non specifica quale mezzo)' : ''}`;
        }).join('\n')}`
      : "Nessun mezzo configurato.";

    const contextPrompt = context 
      ? `\n\nCONTESTO PRECEDENTE DIALOGO:\n"${context}"\n`
      : "";
    
    const fallbackPrompt = `${DEFAULT_AI_SYSTEM_PROMPT}

${mezziContext}

${contextPrompt}
DOMANDA UTENTE: "${originalQuery}"

REGOLE DI RISPOSTA:
1. Analizza la richiesta per capire se l'utente vuole PARCHEGGIARE (start parking), PARTIRE (end parking), TROVARE (find) un mezzo o PAGARE il parcheggio (pay).
2. Se l'utente vuole parcheggiare:
   - Se c'è un solo mezzo NON parcheggiato, scegli quello (action: PARK_VEHICLE).
   - Se ci sono più mezzi NON parcheggiati e l'utente non specifica, usa il MEZZO DEFAULT se disponibile; altrimenti chiedi quale (action: NONE).
   - Se tutti i mezzi sono già parcheggiati, fallo presente con gentilezza (action: NONE).
3. Se l'utente vuole partire:
   - Se c'è un solo mezzo parcheggiato, scegli quello (action: UNPARK_VEHICLE).
   - Se ci sono più mezzi parcheggiati e l'utente non specifica, usa il MEZZO DEFAULT se disponibile; altrimenti chiedi quale (action: NONE).
   - Se nessun mezzo è parcheggiato, fallo presente (action: NONE).
4. Se l'utente vuole trovare il mezzo (mappe/geolocalizzazione):
   - Se l'utente non specifica quale mezzo, usa il MEZZO DEFAULT se disponibile; altrimenti chiedi quale (action: FIND_VEHICLE).
5. Se l'utente vuole PAGARE il parcheggio (es: "paga", "paga il parcheggio della moto"):
   - Identifica il mezzo se specificato, altrimenti usa il MEZZO DEFAULT se disponibile, altrimenti se ce n'è solo uno parcheggiato scegli quello (action: PAY_PARKING).
6. Personalità: Sii variata nelle risposte. Non usare sempre "Certamente!". Usa espressioni diverse come "Ok!", "Ricevuto!", "Fatto!", "Subito!", "Nessun problema,", "Perfetto!", "Ricevuto,", "Certamente," ecc. Mostra carattere, sii amichevole e un po' spiritosa se appropriato (es: "Pronta quando vuoi tu!", "Vado e colpisco!", "Tutto sistemato, ora puoi rilassarti!").
7. Rispondi SEMPRE in formato JSON con questa struttura:
{
  "action": "PARK_VEHICLE" | "UNPARK_VEHICLE" | "FIND_VEHICLE" | "PAY_PARKING" | "NONE",
  "mezzoId": number | null,
  "text": "La tua risposta amichevole e variata all'utente",
  "needs_clarification": boolean
}

Rispondi ESCLUSIVAMENTE con il JSON.`;

    try {
      const { response, json, model } = await requestGeminiContent({
        apiKey: currentApiKey,
        taskType: "generic",
        body: {
          contents: [{ role: "user", parts: [{ text: fallbackPrompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        },
      });
      if (!response.ok || json?.error) {
        if (handleGeminiUiFailure({ response, json, model })) return;
        showEmptyResponseBadge();
        return;
      }
      const rawText = (json?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      let parsed = { action: "NONE", mezzoId: null, text: "Non ho capito, puoi ripetere?", needs_clarification: false };
      
      try {
        parsed = JSON.parse(rawText);
      } catch (e) {
        const match = rawText.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
      }

      return parsed;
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
