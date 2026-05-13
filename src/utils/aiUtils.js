
export const AI_QUOTA_TROUBLESHOOTING_URL = "https://www.sobrino.it/LiSA/gemini-quota-troubleshooting-lisa.html";
export const AI_MIN_REQUEST_GAP_MS = 3200;
export const AI_QUOTA_BACKOFF_MS = 12000;
export const AI_TEXT_MODELS = ["gemini-2.5-flash-lite", "gemini-2.5-flash"];
export const AI_RICH_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];

const AI_DIAGNOSTICS_STORAGE_KEY = "lisa_ai_diagnostics_v1";
const AI_DIAGNOSTICS_MAX_ENTRIES = 80;
const AI_DIAGNOSTICS_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function readAiDiagnosticsEntries() {
  try {
    const parsed = JSON.parse(localStorage.getItem(AI_DIAGNOSTICS_STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    const minTimestamp = Date.now() - AI_DIAGNOSTICS_MAX_AGE_MS;
    return parsed
      .filter((entry) => entry && Number(entry.ts) >= minTimestamp)
      .slice(-AI_DIAGNOSTICS_MAX_ENTRIES);
  } catch {
    return [];
  }
}

export function writeAiDiagnosticsEntries(entries) {
  try {
    localStorage.setItem(
      AI_DIAGNOSTICS_STORAGE_KEY,
      JSON.stringify((Array.isArray(entries) ? entries : []).slice(-AI_DIAGNOSTICS_MAX_ENTRIES)),
    );
  } catch (diagnosticError) {
    console.warn("AI diagnostics persistence failed", diagnosticError);
  }
}

export function appendAiDiagnosticEntry(event) {
  const entries = readAiDiagnosticsEntries();
  entries.push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    ts: Date.now(),
    type: event.phase || 'info',
    ...event,
  });
  writeAiDiagnosticsEntries(entries);
}

export function countAiRequestsToday() {
  const entries = readAiDiagnosticsEntries();
  const today = new Date().setHours(0, 0, 0, 0);
  // Contiamo le chiamate effettive basandoci sulla fase 'attempt' registrata in useGemini.js
  return entries.filter(e => e.ts >= today && e.phase === 'attempt').length;
}

export function getAiUsageStatsToday() {
  const entries = readAiDiagnosticsEntries();
  const today = new Date().setHours(0, 0, 0, 0);
  const todayEntries = entries.filter(e => e.ts >= today);

  const stats = {
    total: todayEntries.filter(e => e.phase === 'attempt').length,
    list: todayEntries.filter(e => e.phase === 'attempt' && (e.taskType === 'list' || e.taskType === 'vision')).length,
    recipe: todayEntries.filter(e => e.phase === 'attempt' && e.taskType === 'recipe').length,
    generic: todayEntries.filter(e => e.phase === 'attempt' && e.taskType === 'generic').length,
    receipts: todayEntries.filter(e => e.phase === 'attempt' && e.taskType === 'receipt').length,
    scaffali: 0,
    receiptProducts: 0
  };

  // Calcola statistiche dettagliate dai successi
  todayEntries.forEach(e => {
    if (e.phase === 'success') {
      // Scontrini da ELABORAZIONE IMMAGINI (vision)
      if (e.taskType === 'vision' && e.imageType === 'scontrino') {
        stats.receipts++;
      }
      
      // Scaffali da ELABORAZIONE IMMAGINI (vision)
      if (e.taskType === 'vision' && e.imageType === 'scaffale') {
        stats.scaffali++;
      }

      // Prodotti estratti (sia da scontrini che da scaffali)
      if ((e.taskType === 'receipt' || e.taskType === 'vision') && e.itemCount) {
        // Solo se è un tipo che estrae prodotti
        if (e.taskType === 'receipt' || e.imageType === 'scontrino' || e.imageType === 'scaffale') {
          stats.receiptProducts += e.itemCount;
        }
      }
    }
  });

  return stats;
}

export const isAiQuotaOrRateLimitError = (message) => {
  const normalized = String(message || "").toLowerCase();
  return (
    normalized.includes("quota exceeded") ||
    normalized.includes("exceeded your current quota") ||
    normalized.includes("rate limit") ||
    normalized.includes("limit: 0")
  );
};

export const isAiModelFallbackCandidateError = (status, message) => {
  if (isAiQuotaOrRateLimitError(message)) return true;
  const normalized = String(message || "").toLowerCase();
  return (
    status === 429 ||
    status === 503 ||
    status === 404 ||
    /high demand|overloaded|currently experiencing high demand|temporarily unavailable|model not found|not available/.test(
      normalized,
    )
  );
};

export const isAiInvalidKeyError = (status, message) => {
  if (isAiQuotaOrRateLimitError(message)) return false;
  const normalized = String(message || "").toLowerCase();
  return (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    /api key|invalid|unauthorized|permission|credentials|key not valid|authentication/.test(
      normalized,
    )
  );
};

export const parseAiRetryDelayMs = (message) => {
  const retryMatch = String(message || "").match(/please retry in\s+([\d.]+)s/i);
  if (!retryMatch) return null;
  const retryMs = Math.ceil(Number(retryMatch[1]) * 1000);
  return Number.isFinite(retryMs) ? Math.max(AI_MIN_REQUEST_GAP_MS, retryMs) : null;
};

export const buildGeminiRequestUrl = (model, key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

export const getGeminiModelChain = ({ taskType = "text", preferMoreCapableModel = false } = {}) => {
  if (taskType === "vision" || preferMoreCapableModel) {
    return AI_RICH_MODELS;
  }
  return AI_TEXT_MODELS;
};

export const waitForAiSlot = (delayMs) =>
  new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, delayMs || 0));
  });

export const buildAiCommunicationErrorMessage = ({ message, model, lastModel, quotaUrl }) => {
  const details = String(message || "").trim();
  const isQuotaError = isAiQuotaOrRateLimitError(details);

  if (!isQuotaError) {
    return details
      ? `Errore di comunicazione con l'IA. Dettagli: ${details}`
      : "Errore di comunicazione con l'IA.";
  }

  const retryMatch = details.match(/please retry in\s+([\d.]+)s/i);
  const retrySeconds = retryMatch ? Math.max(1, Math.ceil(Number(retryMatch[1]))) : null;
  const retryHint = retrySeconds
    ? `\n- Riprova tra circa ${retrySeconds} secondi.`
    : "\n- Riprova tra qualche minuto.";
  const attemptedModel = String(model || lastModel || AI_TEXT_MODELS[0]).trim();

  return `La chiave Gemini e valida, ma il progetto non ha ancora quota disponibile per questo modello (errore quota/rate limit).\n\nPossibili cause comuni:\n- Chiave appena creata: la quota puo attivarsi con ritardo (alcuni minuti, a volte fino a 24 ore).\n- Progetto senza quota attiva o con limite a 0 per il free tier.\n- Limite temporaneo raggiunto nel progetto.\n${retryHint}\n- Controlla quote e piano nel progetto Google AI Studio / Google Cloud.\n- Guida rapida risoluzione: ${quotaUrl || AI_QUOTA_TROUBLESHOOTING_URL}\n\nDettaglio tecnico: quota non disponibile per ${attemptedModel}.`;
};
