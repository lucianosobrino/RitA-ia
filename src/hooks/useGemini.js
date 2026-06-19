
import { useRef } from 'react';
import { 
  getGeminiModelChain, 
  waitForAiSlot, 
  buildGeminiRequestUrl, 
  parseAiRetryDelayMs, 
  isAiQuotaOrRateLimitError, 
  AI_QUOTA_BACKOFF_MS,
  isAiModelFallbackCandidateError 
} from '../utils/aiUtils';

export const useGemini = (apiKey, aiEnabled, appendAiDiagnosticEntry) => {
  const aiRequestQueueRef = useRef(Promise.resolve());
  const aiBackoffUntilRef = useRef(0);
  const aiLastModelRef = useRef("");

  const enqueueAiRequest = (runner) => {
    const previous = aiRequestQueueRef.current.catch(() => undefined);
    let releaseQueue = () => undefined;
    aiRequestQueueRef.current = new Promise((resolve) => {
      releaseQueue = resolve;
    });

    return previous.then(async () => {
      try {
        return await runner();
      } finally {
        releaseQueue();
      }
    });
  };

  const requestGeminiContent = async ({
    body,
    taskType = "text",
    preferMoreCapableModel = false,
    allowModelFallback = true,
    minIntervalMs = 3200, // AI_MIN_REQUEST_GAP_MS
    signal = null,
    ...extraDiagnostics
  }) =>
    enqueueAiRequest(async () => {
      const requestStartedAt = Date.now();
      const key = String(apiKey || "").trim();
      const modelChain = getGeminiModelChain({ taskType, preferMoreCapableModel });
      let lastResult = {
        response: { ok: false, status: 0 },
        json: { error: { message: "Errore API Gemini." } },
        model: modelChain[0] || aiLastModelRef.current,
      };

      if (signal?.aborted) {
        return {
          response: { ok: false, status: 0 },
          json: { error: { message: "Richiesta annullata." } },
          model: lastResult.model,
          aborted: true
        };
      }

      appendAiDiagnosticEntry({
        phase: "queued",
        taskType,
        models: modelChain.join(" -> "),
        hasKey: Boolean(key),
        ...extraDiagnostics
      });

      if (!key) {
        appendAiDiagnosticEntry({
          phase: "rejected",
          taskType,
          reason: "missing_key",
          ...extraDiagnostics
        });
        return {
          response: { ok: false, status: 401 },
          json: { error: { message: "Missing Gemini API key" } },
          model: lastResult.model,
        };
      }

      for (let index = 0; index < modelChain.length; index++) {
        const model = modelChain[index];
        const waitMs = aiBackoffUntilRef.current - Date.now();
        if (waitMs > 0) {
          appendAiDiagnosticEntry({
            phase: "backoff_wait",
            taskType,
            model,
            waitMs,
            ...extraDiagnostics
          });
          await waitForAiSlot(waitMs);
        }

        if (signal?.aborted) {
          return {
            response: { ok: false, status: 0 },
            json: { error: { message: "Richiesta annullata." } },
            model,
            aborted: true
          };
        }

        let response;
        let json = null;
        const attemptStartedAt = Date.now();

        appendAiDiagnosticEntry({
          phase: "attempt",
          taskType,
          model,
          attempt: index + 1,
          queuedForMs: attemptStartedAt - requestStartedAt,
          ...extraDiagnostics
        });

        try {
          response = await fetch(buildGeminiRequestUrl(model, key), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal
          });

          try {
            json = await response.json();
          } catch {
            json = null;
          }
        } catch (networkError) {
          if (networkError.name === 'AbortError') {
            return {
              response: { ok: false, status: 0 },
              json: { error: { message: "Richiesta annullata." } },
              model,
              aborted: true
            };
          }
          aiBackoffUntilRef.current = Date.now() + AI_QUOTA_BACKOFF_MS;
          appendAiDiagnosticEntry({
            phase: "network_error",
            taskType,
            model,
            durationMs: Date.now() - attemptStartedAt,
            message: String(networkError?.message || "Errore di rete verso Gemini."),
            ...extraDiagnostics
          });
          return {
            response: { ok: false, status: 0 },
            json: { error: { message: networkError?.message || "Errore di rete verso Gemini." } },
            model,
            networkError,
          };
        }

        if (response.ok && !json?.error) {
          aiBackoffUntilRef.current = Date.now() + minIntervalMs;
          aiLastModelRef.current = model;
          const responseText = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          appendAiDiagnosticEntry({
            phase: "success",
            taskType,
            model,
            status: response.status,
            durationMs: Date.now() - attemptStartedAt,
            responseText: responseText.slice(0, 500), // Limitiamo per non saturare lo storage
            ...extraDiagnostics
          });
          return { response, json, model };
        }

        const errorMessage = String(json?.error?.message || `HTTP ${response.status}`);
        const retryDelayMs = parseAiRetryDelayMs(errorMessage);
        const isQuotaError = isAiQuotaOrRateLimitError(errorMessage);
        const isTemporaryOverload =
          response.status === 503 ||
          /high demand|currently experiencing high demand|temporarily unavailable|overloaded/i.test(errorMessage);

        aiBackoffUntilRef.current = Date.now() + (
          retryDelayMs ||
          (isQuotaError
            ? AI_QUOTA_BACKOFF_MS
            : isTemporaryOverload
              ? Math.max(8000, minIntervalMs)
              : minIntervalMs)
        );
        lastResult = { response, json, model, retryDelayMs };

        appendAiDiagnosticEntry({
          phase: "error",
          taskType,
          model,
          status: response.status,
          durationMs: Date.now() - attemptStartedAt,
          retryDelayMs: retryDelayMs || 0,
          quotaLike: isQuotaError,
          message: errorMessage.slice(0, 220),
          ...extraDiagnostics
        });

        if (
          allowModelFallback &&
          index < modelChain.length - 1 &&
          isAiModelFallbackCandidateError(response.status, errorMessage)
        ) {
          appendAiDiagnosticEntry({
            phase: "fallback",
            taskType,
            fromModel: model,
            toModel: modelChain[index + 1],
            status: response.status,
            ...extraDiagnostics
          });
          continue;
        }

        return lastResult;
      }

      return lastResult;
    });

  return { requestGeminiContent, aiLastModelRef };
};
