
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import * as storage from '../utils/storage';
import CryptoJS from 'crypto-js';

// --- CONSTANTS ---
const AUTH_MVP_STORED_BASE_URL_RAW = localStorage.getItem("lisaAuthBaseUrl") || "";
const AUTH_MVP_STORED_BASE_URL = (() => {
  const raw = String(AUTH_MVP_STORED_BASE_URL_RAW || "").trim();
  if (!raw) return "";
  if (/^https:\/\/www\.sobrino\.it\/api(?:\/|$)/i.test(raw)) {
    const migrated = raw.replace(/^https:\/\/www\.sobrino\.it\/api/i, "https://www.sobrino.it/LiSA/api");
    try {
      localStorage.setItem("lisaAuthBaseUrl", migrated);
    } catch {}
    return migrated;
  }
  return raw;
})();

const AUTH_MVP_DEFAULT_BASE_URL = window.__LISA_AUTH_BASE_URL__ || "https://www.sobrino.it/LiSA/api";
const AUTH_MVP_IS_NATIVE = Boolean(
  window?.Capacitor &&
    typeof window.Capacitor.isNativePlatform === "function" &&
    window.Capacitor.isNativePlatform(),
);

const AUTH_MVP_EFFECTIVE_BASE_URL = AUTH_MVP_IS_NATIVE
  ? /^https:\/\//i.test(AUTH_MVP_STORED_BASE_URL)
    ? AUTH_MVP_STORED_BASE_URL
    : AUTH_MVP_DEFAULT_BASE_URL
  : AUTH_MVP_STORED_BASE_URL || AUTH_MVP_DEFAULT_BASE_URL;

export const AUTH_MVP_CONFIG = {
  enabled:
    window.__LISA_AUTH_ENABLED__ === true ||
    localStorage.getItem("lisaAuthEnabled") === "1",
  baseUrl: AUTH_MVP_EFFECTIVE_BASE_URL,
};

const AUTH_SESSION_STORAGE_KEY = "lisaAuthSession";
const AUTH_LICENSE_STORAGE_KEY = "lisaAuthLicense";
const AUTH_REMEMBER_ME_STORAGE_KEY = "lisaAuthRememberMe";
const AUTH_LAST_USER_STORAGE_KEY = "lisaAuthLastUser";
const BIOMETRIC_ENABLED_STORAGE_KEY = "lisaBiometricEnabled";
const BIOMETRIC_SERVER_KEY = "lisa.auth.session";

// --- HELPERS ---
function isLocalhostAuthBaseUrl(baseUrl) {
  try {
    const parsed = new URL(String(baseUrl || ""));
    const host = String(parsed.hostname || "").toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}

function isNativeCapacitorRuntime() {
  return Boolean(
    window?.Capacitor &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform(),
  );
}

function buildAuthNetworkErrorMessage() {
  const usingLocalhost = isLocalhostAuthBaseUrl(AUTH_MVP_CONFIG.baseUrl);
  if (usingLocalhost && isNativeCapacitorRuntime()) {
    return "Server auth non raggiungibile su localhost. In debug usa ADB reverse (adb reverse tcp:8085 tcp:8085) oppure imposta lisaAuthBaseUrl con IP LAN del PC.";
  }
  return `Server auth non raggiungibile (${AUTH_MVP_CONFIG.baseUrl}). Verifica che il backend sia avviato e raggiungibile dalla rete del telefono.`;
}

function isAuthTokenInvalidError(err) {
  const message = String(err?.message || "").toLowerCase();
  return (
    message.includes("token non valido") ||
    message.includes("token scaduto") ||
    message.includes("token non valido o scaduto") ||
    message.includes("jwt expired") ||
    message.includes("invalid token") ||
    message.includes("unauthorized") ||
    message.includes("non autorizzato") ||
    message.includes("401")
  );
}

export function normalizeLicenseStatus(license) {
  if (!license || typeof license !== "object") return null;

  const normalized = { ...license };
  const paidTiers = ["pro", "premium", "paid", "plus", "subscribed", "business"];
  const paidStatuses = ["active", "paid", "premium", "pro", "subscribed", "business"];

  const explicitPlanStatus = String(
    normalized.planStatus || normalized.plan_status || normalized.plan_Status || "",
  )
    .trim()
    .toLowerCase();
  const tier = String(normalized.tier || normalized.plan || "")
    .trim()
    .toLowerCase();

  const trialEndsAtRaw = String(
    normalized.trialEndsAt || normalized.trial_end_at || normalized.trial_End_at || "",
  ).trim();
  const trialEndTs = trialEndsAtRaw ? Date.parse(trialEndsAtRaw) : NaN;
  const hasTrialEnd = Number.isFinite(trialEndTs);
  const trialStillActiveByDate = hasTrialEnd ? trialEndTs > Date.now() : false;

  const aiDailyLimit = Number(
    normalized.aiDailyLimitAfterTrial || normalized.ai_daily_limit || normalized.ai_Daily_limit,
  );
  const aiUsedToday = Number(normalized.aiUsedToday || normalized.ai_used_today || normalized.ai_Used_today);

  const paidByFlags =
    normalized.subscriptionActive === true || normalized.isSubscribed === true || paidTiers.includes(tier);

  let resolvedPlanStatus = explicitPlanStatus;
  if (paidByFlags || paidStatuses.includes(explicitPlanStatus)) {
    resolvedPlanStatus = "active";
  } else if (explicitPlanStatus === "trial") {
    resolvedPlanStatus = trialStillActiveByDate || !hasTrialEnd ? "trial" : "expired";
  } else if (["expired", "none", "inactive"].includes(explicitPlanStatus)) {
    resolvedPlanStatus = explicitPlanStatus === "inactive" ? "none" : explicitPlanStatus;
  } else if (normalized.trialActive === true) {
    resolvedPlanStatus = trialStillActiveByDate || !hasTrialEnd ? "trial" : "expired";
  } else if (hasTrialEnd) {
    resolvedPlanStatus = trialStillActiveByDate ? "trial" : "expired";
  } else {
    resolvedPlanStatus = "none";
  }

  normalized.planStatus = resolvedPlanStatus;
  normalized.plan_status = resolvedPlanStatus;
  normalized.trialActive = resolvedPlanStatus === "trial";

  if (Number.isFinite(aiDailyLimit)) {
    normalized.aiDailyLimitAfterTrial = Math.max(0, aiDailyLimit);
    normalized.ai_daily_limit = Math.max(0, aiDailyLimit);
  }

  if (Number.isFinite(aiUsedToday)) {
    normalized.aiUsedToday = Math.max(0, aiUsedToday);
    normalized.ai_used_today = Math.max(0, aiUsedToday);
  }

  if (!Number.isFinite(Number(normalized.aiRemainingToday)) && Number.isFinite(aiDailyLimit) && Number.isFinite(aiUsedToday)) {
    normalized.aiRemainingToday = Math.max(0, Math.max(0, aiDailyLimit) - Math.max(0, aiUsedToday));
  }

  return normalized;
}

export function getLicensePlanStatus(license) {
  const normalized = normalizeLicenseStatus(license);
  return String(normalized?.planStatus || "").toLowerCase();
}

export function isAiLockedByLicense(license) {
  return getLicensePlanStatus(license) === "expired";
}

export function hasPaidSubscription(license) {
  const planStatus = getLicensePlanStatus(license);
  return ["active", "paid", "premium", "pro", "subscribed", "business"].includes(planStatus);
}

export function isTrialActiveFromLicense(license) {
  return getLicensePlanStatus(license) === "trial";
}

export function isLicenseAccessAllowed(license) {
  if (!license) return true;
  return hasPaidSubscription(license) || isTrialActiveFromLicense(license);
}

export function buildLicenseCompactLabel(license) {
  if (!license || typeof license !== "object") return "";
  if (isAiLockedByLicense(license)) {
    return "Scaduto";
  }
  if (hasPaidSubscription(license)) {
    return "";
  }
  if (isTrialActiveFromLicense(license)) {
    const endTs = Date.parse(String(license.trialEndsAt || license.trial_end_at || ""));
    if (Number.isFinite(endTs)) {
      const remainingDays = Math.max(0, Math.ceil((endTs - Date.now()) / 86400000));
      return `Trial ${remainingDays}g`;
    }
    return "Trial attivo";
  }

  const remaining = Number.isFinite(Number(license.aiRemainingToday))
    ? Math.max(0, Number(license.aiRemainingToday))
    : 0;
  if (remaining > 0) {
    return `Nessun piano ${remaining}`;
  }
  return "Nessun piano";
}

export function getNativeBiometricPlugin() {
  const plugins = window?.Capacitor?.Plugins;
  const fromPlugins =
    plugins?.NativeBiometric ||
    plugins?.NativeBiometricPlugin ||
    plugins?.CapacitorNativeBiometric ||
    plugins?.CapgoCapacitorNativeBiometric;
  if (fromPlugins) return fromPlugins;

  if (window?.NativeBiometric) {
    return window.NativeBiometric;
  }

  if (typeof window?.Capacitor?.registerPlugin === "function") {
    try {
      const candidates = [
        "NativeBiometric",
        "NativeBiometricPlugin",
        "CapacitorNativeBiometric",
        "CapgoCapacitorNativeBiometric",
      ];
      for (const name of candidates) {
        try {
          const plugin = window.Capacitor.registerPlugin(name);
          if (plugin) return plugin;
        } catch {
          // try next alias
        }
      }
    } catch {
      // fall through
    }
  }

  return null;
}

function getBiometricDebugSnapshot() {
  const plugins = window?.Capacitor?.Plugins || {};
  return {
    nativeRuntime: isNativeCapacitorRuntime(),
    hasCapacitor: Boolean(window?.Capacitor),
    hasRegisterPlugin: typeof window?.Capacitor?.registerPlugin === "function",
    pluginKeys: Object.keys(plugins).slice(0, 30),
    hasWindowNativeBiometric: Boolean(window?.NativeBiometric),
  };
}

async function biometricIsAvailable() {
  const plugin = getNativeBiometricPlugin();
  if (!plugin?.isAvailable) return false;
  try {
    const result = await plugin.isAvailable({ useFallback: true });
    return Boolean(result?.isAvailable);
  } catch {
    return false;
  }
}

async function biometricVerifyIdentity() {
  const plugin = getNativeBiometricPlugin();
  if (!plugin?.verifyIdentity) {
    const debug = getBiometricDebugSnapshot();
    throw new Error(
      `Biometria non disponibile su questo dispositivo (runtimeNative=${debug.nativeRuntime}, registerPlugin=${debug.hasRegisterPlugin}, pluginKeys=${debug.pluginKeys.join("|") || "none"})`,
    );
  }
  await plugin.verifyIdentity({
    reason: "Conferma identita per accedere a LiSA",
    title: "Accesso biometrico",
    subtitle: "Usa impronta digitale",
    description: "Sblocca l'accesso rapido al tuo account",
    negativeButtonText: "Annulla",
    useFallback: true,
    maxAttempts: 3,
  });
}

async function biometricSetSession(session) {
  const plugin = getNativeBiometricPlugin();
  if (!plugin?.setCredentials) {
    const debug = getBiometricDebugSnapshot();
    throw new Error(
      `Salvataggio biometrico non supportato (pluginKeys=${debug.pluginKeys.join("|") || "none"})`,
    );
  }
  const payload = JSON.stringify(session || {});
  const username = String(session?.user?.email || "lisa-user");
  await plugin.setCredentials({
    username,
    password: payload,
    server: BIOMETRIC_SERVER_KEY,
  });
}

async function biometricGetSession() {
  const plugin = getNativeBiometricPlugin();
  if (!plugin?.getCredentials) {
    const debug = getBiometricDebugSnapshot();
    throw new Error(
      `Recupero biometrico non supportato (pluginKeys=${debug.pluginKeys.join("|") || "none"})`,
    );
  }
  const creds = await plugin.getCredentials({
    server: BIOMETRIC_SERVER_KEY,
  });
  const parsed = JSON.parse(String(creds?.password || "{}"));
  if (!parsed?.accessToken) {
    throw new Error("Sessione biometrica non valida");
  }
  return parsed;
}

async function biometricDeleteSession() {
  const plugin = getNativeBiometricPlugin();
  if (!plugin?.deleteCredentials) return;
  await plugin.deleteCredentials({
    server: BIOMETRIC_SERVER_KEY,
  });
}

// --- HOOK ---
export const useAuth = () => {
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authCheckingSession, setAuthCheckingSession] = useState(AUTH_MVP_CONFIG.enabled);
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");
  const [authPasswordVisible, setAuthPasswordVisible] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authResetCode, setAuthResetCode] = useState("");
  const [authResetPhase, setAuthResetPhase] = useState("request");
  const [authRememberMe, setAuthRememberMe] = useState(
    localStorage.getItem(AUTH_REMEMBER_ME_STORAGE_KEY) === "1",
  );

  const [biometricSupported, setBiometricSupported] = useState(false);
  const [biometricPluginPresent, setBiometricPluginPresent] = useState(
    Boolean(getNativeBiometricPlugin()),
  );
  const [biometricEnabled, setBiometricEnabled] = useState(
    localStorage.getItem(BIOMETRIC_ENABLED_STORAGE_KEY) === "1",
  );
  const [biometricBusy, setBiometricBusy] = useState(false);

  // Backup/Restore states
  const [backupInProgress, setBackupInProgress] = useState(false);
  const [backupError, setBackupError] = useState("");
  const [backupSuccess, setBackupSuccess] = useState("");
  const [showBackupRestoreTab, setShowBackupRestoreTab] = useState(false);
  const [backupsList, setBackupsList] = useState([]);
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [selectedBackupToRestore, setSelectedBackupToRestore] = useState(null);
  const [restoreInProgress, setRestoreInProgress] = useState(false);
  const [restoreError, setRestoreError] = useState("");
  const [restoreDebugLog, setRestoreDebugLog] = useState("");

  const [licenseStatus, setLicenseStatus] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(AUTH_LICENSE_STORAGE_KEY) || "null");
      return normalizeLicenseStatus(parsed);
    } catch {
      return null;
    }
  });

  const [authSession, setAuthSession] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(AUTH_SESSION_STORAGE_KEY) || "null");
      if (parsed && typeof parsed === "object" && parsed.accessToken) {
        return parsed;
      }
    } catch (err) {
      console.warn("Auth session parse failed", err);
    }
    return null;
  });

  const [cachedAuthUser, setCachedAuthUser] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(AUTH_LAST_USER_STORAGE_KEY) || "null");
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  });

  const [expiredAccessUnlocked, setExpiredAccessUnlocked] = useState(false);
  const [licenseStatusLoading, setLicenseStatusLoading] = useState(false);
  const [licenseStatusError, setLicenseStatusError] = useState("");
  const [purchaseLoading, setPurchaseLoading] = useState(false);

  // --- GOOGLE PLAY BILLING INTEGRATION ---
  const handlePurchaseBasePlan = useCallback(async () => {
    if (!AUTH_MVP_IS_NATIVE) {
      alert("Gli acquisti in-app sono disponibili solo nella versione Android.");
      return;
    }

    if (!window.CdvPurchase) {
      alert("Errore: Libreria acquisti non pronta. Riprova tra poco.");
      return;
    }

    const { store, ProductType, Platform } = window.CdvPurchase;
    setPurchaseLoading(true);

    try {
      // Inizializzazione (se non già fatta)
      if (store.state === "uninitialized") {
        store.register([{
          type: ProductType.NON_CONSUMABLE,
          id: "it.sobrino.LiSA",
          platform: Platform.GOOGLE_PLAY,
        }]);
        await store.initialize([Platform.GOOGLE_PLAY]);
      }

      const product = store.get("it.sobrino.LiSA", Platform.GOOGLE_PLAY);
      if (!product) {
        throw new Error("Prodotto 'it.sobrino.LiSA' non trovato nello Store.");
      }

      // Gestore per il successo del pagamento
      const onApproved = async (transaction) => {
        try {
          // Comunica al server l'avvenuto acquisto
          const result = await authApiRequest("/license/activate", {
            method: "POST",
            body: JSON.stringify({
              productId: product.id,
              purchaseToken: transaction.transactionId || "native-transaction",
            }),
          });
          
          if (result.ok) {
            saveLicenseStatus(result.license);
            transaction.finish();
            alert("Piano Base attivato con successo! Grazie per il supporto.");
          }
        } catch (err) {
          console.error("Errore attivazione licenza su server:", err);
          alert("Pagamento riuscito, ma errore nell'attivazione sul server. Contatta l'assistenza.");
        } finally {
          setPurchaseLoading(false);
          // Rimuovi listener
          store.off(onApproved);
        }
      };

      store.when().approved(onApproved);
      
      store.when().cancelled(() => {
        setPurchaseLoading(false);
        store.off(onApproved);
      });

      store.when().error((err) => {
        console.error("Store Error:", err);
        alert(`Errore Store: ${err.message}`);
        setPurchaseLoading(false);
        store.off(onApproved);
      });

      // Avvia l'ordine
      product.order();
    } catch (err) {
      console.error("Purchase Error:", err);
      alert(`Errore durante l'acquisto: ${err.message}`);
      setPurchaseLoading(false);
    }
  }, [authApiRequest, saveLicenseStatus]);

  useEffect(() => {
    let cancelled = false;
    const detectBiometric = async () => {
      if (!AUTH_MVP_CONFIG.enabled) {
        setBiometricSupported(false);
        setBiometricPluginPresent(false);
        return;
      }
      const plugin = getNativeBiometricPlugin();
      const pluginPresent = Boolean(plugin);
      const available = pluginPresent ? await biometricIsAvailable() : false;
      if (!cancelled) {
        setBiometricPluginPresent(pluginPresent);
        setBiometricSupported(available);
      }
    };
    detectBiometric();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveAuthSession = useCallback((session) => {
    setAuthSession(session);
    localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
    if (session?.user && typeof session.user === "object") {
      setCachedAuthUser(session.user);
      localStorage.setItem(AUTH_LAST_USER_STORAGE_KEY, JSON.stringify(session.user));
    }
  }, []);

  const saveLicenseStatus = useCallback((license) => {
    const normalizedLicense = normalizeLicenseStatus(license);
    setLicenseStatus(normalizedLicense);
    setExpiredAccessUnlocked(Boolean(normalizedLicense) && !isLicenseAccessAllowed(normalizedLicense));
    if (normalizedLicense) {
      setLicenseStatusError("");
    }
    if (normalizedLicense && typeof normalizedLicense === "object") {
      localStorage.setItem(AUTH_LICENSE_STORAGE_KEY, JSON.stringify(normalizedLicense));
    } else {
      localStorage.removeItem(AUTH_LICENSE_STORAGE_KEY);
    }
    return normalizedLicense;
  }, []);

  const clearAuthSession = useCallback(() => {
    setAuthSession(null);
    setCachedAuthUser(null);
    saveLicenseStatus(null);
    setLicenseStatusError("");
    setAuthPasswordVisible(false);
    setBiometricEnabled(false);
    localStorage.removeItem(BIOMETRIC_ENABLED_STORAGE_KEY);
    biometricDeleteSession().catch(() => {});
    localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    localStorage.removeItem(AUTH_LAST_USER_STORAGE_KEY);
  }, [saveLicenseStatus]);

  useEffect(() => {
    localStorage.setItem(AUTH_REMEMBER_ME_STORAGE_KEY, authRememberMe ? "1" : "0");
  }, [authRememberMe]);

  useEffect(() => {
    if (!AUTH_MVP_CONFIG.enabled) {
      setAuthCheckingSession(false);
      return;
    }

    const checkSession = async () => {
      try {
        if (authSession?.accessToken) {
          // Verifica se il token è ancora valido
          const license = await fetchLicenseStatusWithToken(authSession.accessToken);
          if (license) {
            saveLicenseStatus(license);
          }
        }
      } catch (err) {
        console.warn("Session check failed", err);
        if (isAuthTokenInvalidError(err)) {
          clearAuthSession();
        }
      } finally {
        setAuthCheckingSession(false);
      }
    };

    checkSession();
  }, []); // Esegui solo al mount

  const authApiRequest = useCallback(async (path, options = {}) => {
    const headers = {
      "Content-Type": "application/json",
      ...(authSession?.accessToken ? { "Authorization": `Bearer ${authSession.accessToken}` } : {}),
      ...(options.headers || {}),
    };

    const nativeHttpRequest =
      window?.Capacitor?.Plugins?.CapacitorHttp?.request || window?.CapacitorHttp?.request;
    
    if (AUTH_MVP_IS_NATIVE && typeof nativeHttpRequest === "function") {
      const method = String(options.method || "GET").toUpperCase();
      const requestOptions = {
        url: `${AUTH_MVP_CONFIG.baseUrl}${path}`,
        method,
        headers,
      };

      if (options.body) {
        if (typeof options.body === "string") {
          try {
            requestOptions.data = JSON.parse(options.body);
          } catch {
            requestOptions.data = options.body;
          }
        } else {
          requestOptions.data = options.body;
        }
      }

      const response = await nativeHttpRequest(requestOptions);
      const status = Number(response?.status || 0);
      let data = response?.data ?? {};
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          data = {};
        }
      }

      if (status < 200 || status >= 300) {
        throw new Error(data?.error || `Errore richiesta (${status})`);
      }
      return data;
    }

    let response;
    try {
      response = await fetch(`${AUTH_MVP_CONFIG.baseUrl}${path}`, {
        ...options,
        headers,
      });
    } catch (err) {
      const lowerMessage = String(err?.message || "").toLowerCase();
      if (err instanceof TypeError || lowerMessage.includes("fetch")) {
        throw new Error(buildAuthNetworkErrorMessage());
      }
      throw err;
    }

    let data = {};
    try {
      data = await response.json();
    } catch (err) {
      data = {};
    }

    if (!response.ok) {
      throw new Error(data.error || `Errore richiesta (${response.status})`);
    }
    return data;
  }, [authSession]);

  const fetchLicenseStatusWithToken = useCallback(async (accessToken) => {
    if (!accessToken) return null;
    const data = await authApiRequest("/license/status", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return data?.license || null;
  }, [authApiRequest]);

  const fetchLicenseStatus = useCallback(async () => {
    if (!authSession?.accessToken) {
      setLicenseStatusError("Sessione non valida");
      return;
    }

    setLicenseStatusLoading(true);
    setLicenseStatusError("");
    try {
      const license = await fetchLicenseStatusWithToken(authSession.accessToken);
      saveLicenseStatus(license || null);
    } catch (err) {
      if (isAuthTokenInvalidError(err)) {
        clearAuthSession();
        setAuthError("Sessione account scaduta. Esegui di nuovo login.");
        setLicenseStatusError("Sessione account scaduta. Accedi di nuovo per leggere lo stato piano.");
        return;
      }
      if (licenseStatus) {
        setLicenseStatusError("Aggiornamento stato piano non riuscito. Visualizzo l'ultimo stato disponibile.");
      } else {
        setLicenseStatusError(err?.message || "Errore caricamento stato piano");
      }
    } finally {
      setLicenseStatusLoading(false);
    }
  }, [authSession, clearAuthSession, fetchLicenseStatusWithToken, licenseStatus, saveLicenseStatus]);

  const login = useCallback(async () => {
    const email = authEmail.trim().toLowerCase();
    const password = authPassword;

    if (!email || !password) {
      setAuthError("Inserisci email e password");
      return;
    }

    setAuthLoading(true);
    setAuthError("");
    setAuthInfo("");
    try {
      const endpoint = authMode === "register" ? "/auth/register" : "/auth/login";
      const data = await authApiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          rememberMe: authRememberMe,
        }),
      });

      saveAuthSession({
        accessToken: data.accessToken,
        user: data.user || null,
      });

      let resolvedLicense = data.license || null;
      try {
        const freshLicense = await fetchLicenseStatusWithToken(data.accessToken);
        if (freshLicense) resolvedLicense = freshLicense;
      } catch {
        // fallback
      }
      saveLicenseStatus(resolvedLicense);
      setAuthPassword("");
      setAuthPasswordVisible(false);
    } catch (err) {
      setAuthError(err?.message || "Errore autenticazione");
    } finally {
      setAuthLoading(false);
    }
  }, [authEmail, authPassword, authMode, authRememberMe, authApiRequest, saveAuthSession, fetchLicenseStatusWithToken, saveLicenseStatus]);

  const forgotPassword = useCallback(async () => {
    const email = authEmail.trim().toLowerCase();
    if (!email) {
      setAuthError("Inserisci l'email dell'account");
      return;
    }

    setAuthLoading(true);
    setAuthError("");
    setAuthInfo("");

    if (authResetPhase === "request") {
      try {
        const data = await authApiRequest("/auth/password/forgot", {
          method: "POST",
          body: JSON.stringify({ email }),
        });
        setAuthInfo(
          data?.debugResetCode
            ? `Codice generato: ${data.debugResetCode}. Inseriscilo qui sotto con la nuova password.`
            : data?.message || "Se l'indirizzo esiste, controlla la tua email e inserisci il codice ricevuto.",
        );
        setAuthResetPhase("confirm");
        setAuthPassword("");
        setAuthPasswordVisible(false);
      } catch (err) {
        setAuthError(err?.message || "Errore invio recupero password");
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    // Confirm phase
    const password = authPassword;
    if (!authResetCode.trim() || !password) {
      setAuthError("Inserisci codice e nuova password");
      setAuthLoading(false);
      return;
    }

    try {
      const data = await authApiRequest("/auth/password/reset", {
        method: "POST",
        body: JSON.stringify({
          email,
          token: authResetCode.trim(),
          newPassword: password,
        }),
      });
      setAuthMode("login");
      setAuthResetPhase("request");
      setAuthResetCode("");
      setAuthPassword("");
      setAuthPasswordVisible(false);
      setAuthInfo(data?.message || "Password aggiornata. Ora puoi accedere.");
    } catch (err) {
      setAuthError(err?.message || "Errore aggiornamento password");
    } finally {
      setAuthLoading(false);
    }
  }, [authEmail, authResetPhase, authResetCode, authPassword, authApiRequest]);

  const logout = useCallback(() => {
    clearAuthSession();
    setAuthMode("login");
    setAuthResetPhase("request");
    setAuthResetCode("");
    setAuthError("");
    setAuthInfo("");
  }, [clearAuthSession]);

  const resetAuthRecoveryState = useCallback(() => {
    setAuthResetPhase("request");
    setAuthResetCode("");
    setAuthPassword("");
    setAuthError("");
    setAuthInfo("");
  }, []);

  const mustAuthGate = useMemo(() => {
    if (!AUTH_MVP_CONFIG.enabled) return false;
    const canUseOffline = Boolean(authSession?.user || cachedAuthUser); 
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    if (!isOnline && canUseOffline) return false;
    return !authSession?.accessToken || (!isLicenseAccessAllowed(licenseStatus) && !expiredAccessUnlocked);
  }, [authSession, cachedAuthUser, licenseStatus, expiredAccessUnlocked]);

  const toggleBiometric = useCallback(async (enabled) => {
    setBiometricEnabled(enabled);
    localStorage.setItem(BIOMETRIC_ENABLED_STORAGE_KEY, enabled ? "1" : "0");
  }, []);

  const refreshBiometricAvailability = useCallback(async () => {
    const plugin = getNativeBiometricPlugin();
    const pluginPresent = Boolean(plugin);
    const available = pluginPresent ? await biometricIsAvailable() : false;
    setBiometricPluginPresent(pluginPresent);
    setBiometricSupported(available);
    return available;
  }, []);

  // --- BACKUP & RESTORE UTILITIES (Legacy Compatible) ---
  const deriveBackupEncryptionKey = useCallback(async (email) => {
    const normalizedEmail = (email || "").toUpperCase();
    const salt = "LISA_BACKUP_ENCRYPTION_SALT_V1";
    const combined = normalizedEmail + salt;

    const cryptoJsKey = CryptoJS.SHA256(combined);
    let subtleKey = null;

    if (window.crypto && window.crypto.subtle) {
      const enc = new TextEncoder();
      const data = enc.encode(combined);
      const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
      subtleKey = await window.crypto.subtle.importKey(
        "raw",
        hashBuffer,
        { name: "AES-GCM" },
        false,
        ["encrypt", "decrypt"]
      );
    }
    return { subtleKey, cryptoJsKey };
  }, []);

  const encryptBackupData = useCallback(async (jsonData, email) => {
    try {
      const { subtleKey, cryptoJsKey } = await deriveBackupEncryptionKey(email);
      const stringData = JSON.stringify(jsonData);

      if (subtleKey) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const enc = new TextEncoder();
        const data = enc.encode(stringData);
        const encryptedBuffer = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, subtleKey, data);
        return {
          iv: btoa(String.fromCharCode(...iv)),
          encryptedData: btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer))),
        };
      } else {
        const iv = CryptoJS.lib.WordArray.random(16);
        const encrypted = CryptoJS.AES.encrypt(stringData, cryptoJsKey, {
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7,
          format: CryptoJS.format.OpenSSL
        });
        return {
          iv: CryptoJS.enc.Base64.stringify(iv),
          encryptedData: encrypted.toString(),
          fallbackMode: 'CBC'
        };
      }
    } catch (e) {
      throw new Error("Errore durante la crittografia: " + e.message);
    }
  }, [deriveBackupEncryptionKey]);

  const decryptBackupData = useCallback(async (encryptedObj, email) => {
    try {
      const { subtleKey, cryptoJsKey } = await deriveBackupEncryptionKey(email);
      let ivStr = (encryptedObj.iv || encryptedObj.backup_iv || "").trim();
      let dataStr = (encryptedObj.encryptedData || encryptedObj.encrypted_data || "").trim();

      if (!ivStr || !dataStr) {
        throw new Error("Dati di backup incompleti (campi iv/data mancanti)");
      }

      const isFallback = encryptedObj.fallbackMode === 'CBC' || encryptedObj.fallback_mode === 'CBC';

      if (subtleKey && !isFallback) {
        try {
          const iv = new Uint8Array(atob(ivStr).split("").map(c => c.charCodeAt(0)));
          const encrypted = new Uint8Array(atob(dataStr).split("").map(c => c.charCodeAt(0)));
          const decryptedBuffer = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, subtleKey, encrypted);
          return new TextDecoder().decode(decryptedBuffer);
        } catch (subtleErr) {
          console.warn("WebCrypto decryption failed, falling through...", subtleErr);
        }
      }

      // Fallback with CryptoJS (Legacy or GCM failed)
      const iv = CryptoJS.enc.Base64.parse(ivStr);
      
      const tryDecrypt = (key) => {
        try {
          const decrypted = CryptoJS.AES.decrypt(dataStr, key, {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7,
            format: CryptoJS.format.OpenSSL
          });
          return decrypted.toString(CryptoJS.enc.Utf8);
        } catch (e) {
          return null;
        }
      };

      let result = tryDecrypt(cryptoJsKey);
      
      if (!result) {
        // Proviamo con email minuscola
        const combinedLower = (email || "").toLowerCase() + "LISA_BACKUP_ENCRYPTION_SALT_V1";
        const keyLower = CryptoJS.SHA256(combinedLower);
        result = tryDecrypt(keyLower);
      }

      if (!result) {
        throw new Error("Decrittografia fallita: chiave errata o dati non validi");
      }
      return result;
    } catch (e) {
      console.error("DECRYPT ERROR:", e);
      if (e.message.includes("UTF-8") || e.message.includes("Malformed")) {
        throw new Error("Errore decrittografia: la chiave non corrisponde a questi dati.");
      }
      throw e;
    }
  }, [deriveBackupEncryptionKey]);

  const collectBackupData = useCallback(async () => {
    const backup = {
      version: "1.0",
      timestamp: new Date().toISOString(),
      data: {},
    };
    const localStorageKeys = [
      "chef_items", "chef_products_copy", "chef_categories", "chef_category_map",
      "chef_collapsed_cats", "chef_recipes", "chef_ai_recipes", "chef_history",
      "chef_stores", "chef_active_shopping_store", "chef_active_loyalty_card",
      "chef_shopping_store_radius_m", "chef_nearby_store_sort_mode",
      "chef_store_manager_radius_m", "chef_shopping_auto_min_stores",
      "chef_price_records", "chef_custom_card_library_entries", "chef_lottery_number",
      "chef_show_social", "chef_enable_instagram", "chef_enable_tiktok",
      "chef_enable_facebook", "chef_enable_pinterest", "custom_recipe_channels",
      "chef_recipe_mode", "chef_generic_response_mode", "chef_show_generic_responses",
      "chef_ai_enabled", "chef_font_size", "chef_hide_bought", "lisa_accent_color", "lisa_theme_mode"
    ];
    // NOTA: 'chef_api_key' e 'chef_tax_code' NON vengono inclusi nel backup per sicurezza.
    for (const key of localStorageKeys) {
      const val = localStorage.getItem(key);
      if (val) backup.data[key] = val;
    }
    const CAPACITOR_STORAGE = window.Capacitor?.Plugins?.Preferences || window.Capacitor?.Preferences;
    if (CAPACITOR_STORAGE) {
      try {
        const ricette = await CAPACITOR_STORAGE.get({ key: "archivio_ricette" });
        if (ricette?.value) backup.data["archivio_ricette"] = ricette.value;
        const appunti = await CAPACITOR_STORAGE.get({ key: "archivio_appunti" });
        if (appunti?.value) backup.data["archivio_appunti"] = appunti.value;
      } catch (e) { console.warn("Capacitor storage backup error", e); }
    }
    return backup;
  }, []);

  const performBackup = useCallback(async () => {
    if (!authSession?.accessToken || !authSession?.user?.email) return;
    setBackupInProgress(true);
    setBackupError("");
    setBackupSuccess("");
    try {
      const jsonData = await collectBackupData();
      const encrypted = await encryptBackupData(jsonData, authSession.user.email);
      await authApiRequest("/backup/create", {
        method: "POST",
        body: JSON.stringify({
          iv: encrypted.iv,
          encryptedData: encrypted.encryptedData,
          backupName: `Backup ${new Date().toLocaleString("it-IT")}`,
        }),
      });
      setBackupSuccess("Backup completato!");
      setTimeout(() => setBackupSuccess(""), 3000);
      await loadBackupsList();
    } catch (e) {
      setBackupError(e.message || "Errore durante il backup");
    } finally {
      setBackupInProgress(false);
    }
  }, [authSession, collectBackupData, encryptBackupData, authApiRequest]);

  const loadBackupsList = useCallback(async () => {
    if (!authSession?.accessToken) return;
    setIsLoadingBackups(true);
    setBackupError("");
    try {
      const data = await authApiRequest("/backup/list", {
        method: "POST",
        body: JSON.stringify({}),
      });
      setBackupsList(Array.isArray(data.backups) ? data.backups : []);
    } catch (err) {
      setBackupError(err.message || "Errore lista backup");
    } finally {
      setIsLoadingBackups(false);
    }
  }, [authSession, authApiRequest]);

  const performRestore = useCallback(async (backupRecord) => {
    if (!authSession?.accessToken || !authSession?.user?.email) return;
    setRestoreInProgress(true);
    setRestoreError("");
    setRestoreDebugLog("Download dati dal cloud...");
    try {
      const data = await authApiRequest("/backup/download", {
        method: "POST",
        body: JSON.stringify({ backupId: backupRecord.id }),
      });
      
      setRestoreDebugLog("Decrittografia in corso...");
      const decrypted = await decryptBackupData(data, authSession.user.email);
      const backupObj = JSON.parse(decrypted);

      if (backupObj && backupObj.data) {
        setRestoreDebugLog("Ripristino configurazione locale...");
        const EXCLUDED = new Set(["chef_api_key", "lisa_gemini_api_key", "chef_tax_code"]);
        
        for (const [key, val] of Object.entries(backupObj.data)) {
          if (EXCLUDED.has(key)) continue;
          
          if (key === "archivio_ricette" || key === "archivio_appunti") {
            const CAPACITOR_STORAGE = window.Capacitor?.Plugins?.Preferences || window.Capacitor?.Preferences;
            if (CAPACITOR_STORAGE) await CAPACITOR_STORAGE.set({ key, value: val });
          } else {
            localStorage.setItem(key, val);
          }
        }
        setRestoreDebugLog("Ripristino completato. Riavvio...");
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (err) {
      setRestoreError(err.message || "Errore ripristino");
      setRestoreDebugLog("ERRORE: " + err.message);
    } finally {
      setRestoreInProgress(false);
    }
  }, [authSession, authApiRequest, decryptBackupData]);

  return {
    authMode, setAuthMode,
    authLoading,
    authCheckingSession, setAuthCheckingSession,
    authError, setAuthError,
    authInfo, setAuthInfo,
    authPasswordVisible, setAuthPasswordVisible,
    authEmail, setAuthEmail,
    authPassword, setAuthPassword,
    authResetCode, setAuthResetCode,
    authResetPhase, setAuthResetPhase,
    authRememberMe, setAuthRememberMe,
    biometricSupported, setBiometricSupported,
    biometricPluginPresent, setBiometricPluginPresent,
    biometricEnabled, setBiometricEnabled,
    biometricBusy, setBiometricBusy,
    // Backup/Restore
    backupInProgress, backupError, backupSuccess,
    showBackupRestoreTab, setShowBackupRestoreTab,
    backupsList, isLoadingBackups,
    selectedBackupToRestore, setSelectedBackupToRestore,
    restoreInProgress, restoreError, restoreDebugLog,
    performBackup, loadBackupsList, performRestore,
    setRestoreError,
    // ...
    licenseStatus,
    authSession,
    cachedAuthUser,
    expiredAccessUnlocked,
    licenseStatusLoading,
    licenseStatusError,
    login,
    logout,
    forgotPassword,
    fetchLicenseStatus,
    handlePurchaseBasePlan,
    purchaseLoading,
    toggleBiometric,
    clearAuthSession,
    saveAuthSession,
    saveLicenseStatus,
    biometricVerifyIdentity,
    biometricGetSession,
    biometricSetSession,
    authApiRequest,
    fetchLicenseStatusWithToken,
    isLicenseAccessAllowed,
    isAiLockedByLicense,
    getLicensePlanStatus,
    mustAuthGate,
    resetAuthRecoveryState,
    buildLicenseCompactLabel: () => buildLicenseCompactLabel(licenseStatus),
    refreshBiometricAvailability,
    AUTH_MVP_CONFIG,
    isTrialActiveFromLicense,
    normalizeLicenseStatus,
  };
};
