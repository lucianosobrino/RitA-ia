import React, { useState, useEffect, useRef, useMemo } from "react";
import { useShoppingList } from "./hooks/useShoppingList";
import {
  normalizeStoreEntry,
  mergeStoreEntry,
  hasLoyaltyCardData,
  DEFAULT_CARD_LIBRARY_ENTRIES,
  normalizeBarcodeFormatValue,
  loyaltyCardIdentityKey,
  loyaltyCardEntryScore,
  getBestMatchingStandaloneLoyaltyCard,
  loyaltyCardPatchFromStore,
} from "./utils/storeUtils";
import {
  useAuth,
  getNativeBiometricPlugin,
  hasPaidSubscription,
} from "./hooks/useAuth";
import { useViewport } from "./hooks/useViewport";
import { useDragAndDrop } from "./hooks/useDragAndDrop";
import { useGeolocation } from "./hooks/useGeolocation";
import { useGemini } from "./hooks/useGemini";
import { useAiUI } from "./hooks/useAiUI";
import { useAiProcessor } from "./hooks/useAiProcessor";
import * as storage from "./utils/storage";
import * as formatting from "./utils/formatting";
import Header from "./components/Header";
import InputArea from "./components/InputArea";
import WaitingList from "./components/WaitingList";
import ProductList from "./components/ProductList";
import KeysModal from "./components/modals/KeysModal";
import StoreLoyaltyManagerModal from "./components/modals/StoreLoyaltyManagerModal";
import CategoryManagerModal from "./components/modals/CategoryManagerModal";
import ProductManagerModal from "./components/modals/ProductManagerModal";
import { useProductLibrary } from "./hooks/useProductLibrary";
import ChangelogModal from "./components/modals/ChangelogModal";
import NotificationModal from "./components/modals/NotificationModal";
import NotificationsHistoryModal from "./components/modals/NotificationsHistoryModal";
import { useNotifications } from "./hooks/useNotifications";
import ReceiptManager from "./components/ReceiptManager";
import ErrorModal from "./components/modals/ErrorModal";
import LicenseStatusModal from "./components/modals/LicenseStatusModal";
import BackupRestoreModal from "./components/modals/BackupRestoreModal";
import RenameCategoryModal from "./components/modals/RenameCategoryModal";
import DeleteCategoryConfirmModal from "./components/modals/DeleteCategoryConfirmModal";
import StoreDetailModal from "./components/modals/StoreDetailModal";
import LogoCropModal from "./components/modals/LogoCropModal";
import AddLoyaltyCardModal from "./components/modals/AddLoyaltyCardModal";
import LinkCardChoiceModal from "./components/modals/LinkCardChoiceModal";
import CategoryWizardModal from "./components/modals/CategoryWizardModal";
import AiRecipeModal from "./components/modals/AiRecipeModal";
import SocialDeleteModal from "./components/modals/SocialDeleteModal";
import ListItemEditModal from "./components/modals/ListItemEditModal";
import DeleteModal from "./components/modals/DeleteModal";
import RegisterLoyaltyCardModal from "./components/modals/RegisterLoyaltyCardModal";
import GenericConfirmModal from "./components/modals/GenericConfirmModal";
import ProductPriceModal from "./components/modals/ProductPriceModal";
import ArchiveModal from "./components/modals/ArchiveModal";
import ChannelsModal from "./components/modals/ChannelsModal";
import GenericResponseModal from "./components/modals/GenericResponseModal";
import ApiKeyGuideModal from "./components/modals/ApiKeyGuideModal";
import RecipeConfirmModal from "./components/modals/RecipeConfirmModal";
import SaveRecipeConfirmModal from "./components/modals/SaveRecipeConfirmModal";
import SaveAppuntoModal from "./components/modals/SaveAppuntoModal";
import AiDiagnosticsModal from "./components/modals/AiDiagnosticsModal";
import PricesModal from "./components/modals/PricesModal";
import ReceiptAnalysisResultModal from "./components/modals/ReceiptAnalysisResultModal";
import { useReceipts } from "./hooks/useReceipts";
import { useLoyalty } from "./hooks/useLoyalty";
import ShoppingStoreModal from "./components/modals/ShoppingStoreModal";
import ConfirmDeleteFavoriteStoreModal from "./components/modals/ConfirmDeleteFavoriteStoreModal";
import ConfirmDeleteLoyaltyCardModal from "./components/modals/ConfirmDeleteLoyaltyCardModal";
import ActiveCardsModal from "./components/modals/ActiveCardsModal";
import AuthGate from "./components/auth/AuthGate";
import FeedbackOverlay from "./components/layout/FeedbackOverlay";
import OfflineBanner from "./components/layout/OfflineBanner";
import PresentationModal from "./components/modals/PresentationModal";
import HelpOverlay from "./components/layout/HelpOverlay";
import {
  normalizeForProductMatch,
  scoreProductMatch,
  getPriceHistoryForProduct,
} from "./utils/productUtils";
import {
  putStoreMedia,
  deleteStoreMedia,
  buildStoreMediaKey,
} from "./utils/storeMediaDb";
import {
  AI_QUOTA_TROUBLESHOOTING_URL,
  AI_MIN_REQUEST_GAP_MS,
  AI_QUOTA_BACKOFF_MS,
  AI_TEXT_MODELS,
  AI_RICH_MODELS,
  isAiQuotaOrRateLimitError,
  isAiInvalidKeyError,
  parseAiRetryDelayMs,
  buildGeminiRequestUrl,
  getGeminiModelChain,
  waitForAiSlot,
  buildAiCommunicationErrorMessage,
  readAiDiagnosticsEntries,
  appendAiDiagnosticEntry,
} from "./utils/aiUtils";

import { sortStoreListByMode } from "./utils/geoUtils";
import {
  isNativeCapacitor,
  isNativeCapacitorRuntime,
  isAndroidCapacitor,
  openAndroidAppSettings,
  copyToClipboard,
} from "./utils/capacitorUtils";
import {
  fileToBase64Data,
  fileToDataUrl,
  fileToResizedDataUrl,
  fileToCardAreaDataUrl,
  fileToThumbnailDataUrl,
} from "./utils/fileUtils";
import {
  saveReceiptPhotoToDb,
  loadReceiptPhotoFromDb,
  deleteReceiptPhotoFromDb,
  stripReceiptPhotoFromRecord,
} from "./utils/photoDb";
import ReactDOM from "react-dom";

export const CATEGORIES = [
  { id: "Frutta/Verdura", name: "Frutta/Verdura", icon: "🍎" },
  { id: "Frigorifero", name: "Frigorifero", icon: "❄️" },
  { id: "Macelleria", name: "Macelleria", icon: "🥩" },
  { id: "Gastronomia", name: "Gastronomia", icon: "🧀" },
  { id: "Pescheria", name: "Pescheria", icon: "🐟" },
  { id: "Forno/Panificati", name: "Forno/Panificati", icon: "🍞" },
  { id: "Dispensa", name: "Dispensa", icon: "🥫" },
  { id: "Bevande", name: "Bevande", icon: "🥤" },
  { id: "Casa/Igiene", name: "Casa/Igiene", icon: "🧼" },
  { id: "Surgelati", name: "Surgelati", icon: "🧊" },
  { id: "Altro", name: "Altro", icon: "📦" },
];

// Compatibilità crittografia universale
// CryptoJS è ora fornito come variabile globale dal CDN in index.html
// Compatibilità crittografia universale
// File removed: non-definitive restore point
const DEBUG_RUNTIME = (() => {
  try {
    // Debug esplicito: non abilitarlo automaticamente su localhost.
    return window.localStorage?.getItem("lisa_debug_runtime") === "1";
  } catch {
    return false;
  }
})();

const originalConsoleLog = console.log.bind(console);
const originalConsoleError = console.error.bind(console);

if (!DEBUG_RUNTIME) {
  console.log = (...args) => {
    if (typeof args[0] === "string" && args[0].startsWith("[DEBUG]")) return;
    originalConsoleLog(...args);
  };

  console.error = (...args) => {
    if (typeof args[0] === "string" && args[0].startsWith("[DEBUG]")) return;
    originalConsoleError(...args);
  };
}

// -----------------------------------------------------------------------------
// Gestione errore autenticazione/CORS/429 bloccante
// Lo stato ora viene gestito dentro il componente principale React
let setAuthFatalError = () => {};

if (DEBUG_RUNTIME) {
  window.addEventListener("error", (e) => {
    try {
      const pre = document.createElement("pre");
      pre.style.whiteSpace = "pre-wrap";
      pre.style.background = "#111";
      pre.style.color = "#fff";
      pre.style.padding = "1rem";
      pre.textContent = `JS Error: ${e.message}\n${e.filename}:${e.lineno}:${e.colno}\n${e.error && e.error.stack ? e.error.stack : ""}`;
      document.getElementById("root").innerHTML = "";
      document.getElementById("root").appendChild(pre);
    } catch (err) {
      console.error("Error handler failed", err);
    }
  });
  window.addEventListener("unhandledrejection", (ev) => {
    try {
      const pre = document.createElement("pre");
      pre.style.whiteSpace = "pre-wrap";
      pre.style.background = "#111";
      pre.style.color = "#fff";
      pre.style.padding = "1rem";
      pre.textContent = `Unhandled Rejection: ${ev.reason && ev.reason.message ? ev.reason.message : String(ev.reason)}`;
      document.getElementById("root").innerHTML = "";
      document.getElementById("root").appendChild(pre);
    } catch (err) {
      console.error(err);
    }
  });
}

// Patch dei fetch di autenticazione per mostrare errore bloccante
async function loadPrompt(filePath) {
  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error("Prompt file not found");
    return await response.text();
  } catch (e) {
    return `Sei un classificatore. Ricevi il testo: "{{textInput}}". Rispondi SOLO in JSON con una proprietà "categoria" il cui valore sia esattamente uno di: RICETTA, LISTA, ELIMINAZIONE, GENERICA.`;
  }
}

// Patch: intercetta errori fetch auth/me
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  try {
    const url = args[0];
    if (typeof url === "string" && url.includes("/auth/me")) {
      const resp = await originalFetch(...args);
      if (!resp.ok) {
        let msg = `Errore autenticazione (${resp.status}): ${resp.statusText}`;
        if (resp.status === 429)
          msg += "\nTroppe richieste: attendi qualche minuto.";
        if (resp.status === 0)
          msg += "\nBackend non raggiungibile o CORS non abilitato.";
        setAuthFatalError(msg);
      }
      return resp;
    }
    return await originalFetch(...args);
  } catch (e) {
    if (args[0] && String(args[0]).includes("/auth/me")) {
      setAuthFatalError(`Errore di rete/CORS: ${e.message}`);
    }
    throw e;
  }
};

// Canali di default per la ricerca delle ricette
const DEFAULT_CHANNELS = [
  {
    id: 1,
    label: "Giallo Zafferano",
    domain: "giallozafferano.it",
    active: true,
  },
  {
    id: 2,
    label: "Fatto in casa da Benedetta",
    domain: "fattoincasadabenedetta.it",
    active: true,
  },
  {
    id: 3,
    label: "Casa Pappagallo",
    domain: "casapappagallo.it",
    active: true,
  },
  {
    id: 4,
    label: "Le ricette di zia Franca",
    domain: "lericettediziafranca.it",
    active: true,
  },
  { id: 5, label: "Cookaround", domain: "cookaround.com", active: true },
  {
    id: 6,
    label: "La cucina italiana",
    domain: "lacucinaitaliana.it",
    active: true,
  },
  { id: 7, label: "Jul's kitchen", domain: "julskitchen.it", active: true },
  {
    id: 8,
    label: "Ho voglia di dolce",
    domain: "hovogliadidolce.it",
    active: true,
  },
  {
    id: 9,
    label: "La cucina di Vane",
    domain: "blog.giallozafferano.it/vane77",
    active: true,
  },
  {
    id: 10,
    label: "Vale cucina e fantasia",
    domain: "blog.giallozafferano.it/valecucinaefantasia",
    active: true,
  },
];

// Riga cronologia con azioni esplicite (riutilizzo e cancellazione)
const SwipeToDeleteHistoryItem = ({ entry, onDelete, onReuse }) => {
  const entryText =
    typeof entry === "string"
      ? entry
      : String(
          entry?.text || entry?.query || entry?.input || entry?.prompt || "",
        ).trim();
  const entryTsValue =
    typeof entry === "object" && entry !== null ? Number(entry.ts) : Number.NaN;
  const entryTsLabel = Number.isFinite(entryTsValue)
    ? new Date(entryTsValue).toLocaleString("it-IT")
    : "Data non disponibile";

  return (
    <div className="flex items-center justify-between p-3 border-b border-gray-100 bg-white">
      <div className="flex-1 min-w-0 pr-4" onClick={() => onReuse(entryText)}>
        <p className="text-sm font-medium text-gray-900 truncate">
          {entryText}
        </p>
        <p className="text-xs text-gray-500">{entryTsLabel}</p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onReuse(entryText)}
          className="p-2 text-blue-600 hover:bg-blue-50 rounded-full"
          title="Riutilizza"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
        <button
          onClick={() => onDelete(entry.id)}
          className="p-2 text-red-600 hover:bg-red-50 rounded-full"
          title="Elimina"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

const App = () => {
  const [appIsOnline, setAppIsOnline] = useState(navigator.onLine);
  const [showSplash, setShowSplash] = useState(true);
  const [activeShoppingStore, setActiveShoppingStore] = useState(() => {
    try {
      const saved = localStorage.getItem("chef_active_shopping_store");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [tempSelectedStore, setTempSelectedStore] = useState(null);
  const [nearbyStoreSortMode, setNearbyStoreSortMode] =
    useState("alphabetical");
  const [manualActiveCardName, setManualActiveCardName] = useState("");
  const [authFatalError, setLocalAuthFatalError] = useState("");
  const [confirmConfig, setConfirmConfig] = useState({
    show: false,
    title: "",
    message: "",
    onConfirm: null,
    danger: false,
  });
  setAuthFatalError = setLocalAuthFatalError;

  const [appVersion, setAppVersion] = useState(
    window.__LISA_VERSION || "26051516",
  );

  useEffect(() => {
    if (window.location.protocol.startsWith("capacitor")) return;
    fetch("./versione.txt")
      .then((res) => res.text())
      .then((text) => {
        if (text && text.trim()) {
          setAppVersion(text.trim());
        }
      })
      .catch((err) => {
        if (typeof isNativeCapacitor === "function" && !isNativeCapacitor()) {
          console.error("Error fetching version:", err);
        }
      });
  }, []);

  const VERSIONE_CHEF_SPESA = appVersion;

  // Hooks principali
  const {
    productLibrary,
    copiedProducts,
    setCopiedProducts,
    categoryMap,
    setCategoryMap,
    tempProductName,
    setTempProductName,
    tempProductCategory,
    setTempProductCategory,
    handleAddProduct,
    handleRemoveProduct,
    registerProduct,
  } = useProductLibrary();

  const {
    items,
    setItems,
    manualNames,
    localProducts,
    rememberProducts,
    deleteProductEverywhere: deleteProductFromLibrary,
    addItem,
    removeItem,
    toggleItemBought,
    updateItem,
    saveListItemEdit: saveListItemEditHook,
    clearBoughtItems,
    clearAllItems,
    setItemCategory,
  } = useShoppingList({
    copiedProducts,
    setCopiedProducts,
    categoryMap,
    setCategoryMap,
    registerProduct,
  });

  const handleDeleteProductCompletely = (productName) => {
    const norm = (productName || "").toLowerCase().trim();
    setConfirmConfig({
      show: true,
      title: "Elimina Prodotto",
      message: `Sei sicuro di voler eliminare "${productName.toUpperCase()}"? Verrà rimosso anche dalla lista della spesa e verranno eliminate tutte le cronologie dei prezzi associate.`,
      danger: true,
      onConfirm: () => {
        handleRemoveProduct(productName);
        setItems((prev) =>
          prev.filter((i) => (i.name || "").toLowerCase().trim() !== norm),
        );
        setPriceRecords((prev) =>
          (prev || [])
            .map((record) => ({
              ...record,
              items: (record.items || []).filter((item) => {
                const itemDesc = (item.descrizione || "").toLowerCase().trim();
                const itemAlt = (
                  item.altDescription ||
                  item.descrizioneAlternativa ||
                  ""
                )
                  .toLowerCase()
                  .trim();
                const itemLinked = (item.linked || "").toLowerCase().trim();
                return (
                  itemDesc !== norm && itemAlt !== norm && itemLinked !== norm
                );
              }),
            }))
            .filter((record) => record.items.length > 0),
        );
        setConfirmConfig((prev) => ({ ...prev, show: false }));
      },
    });
  };

  const handleDeleteReceiptWithConfirmation = (record) => {
    if (!record) return;
    setConfirmConfig({
      show: true,
      title: "Elimina Scontrino",
      message: `Sei sicuro di voler eliminare lo scontrino di "${record.store || "Sconosciuto"}" del ${record.date}? Questa azione cancellerà anche tutti i prezzi assegnati ai prodotti registrati in questo scontrino.`,
      danger: true,
      onConfirm: () => {
        if (economico?.deleteReceiptRecord) {
          economico.deleteReceiptRecord(record.id);
        }
        setConfirmConfig((prev) => ({ ...prev, show: false }));
      },
    });
  };

  const auth = useAuth();
  const [showNotificationsHistory, setShowNotificationsHistory] = useState(false);
  const {
    allNotifications,
    notification,
    showNotification,
    setShowNotification,
    dismissNotification,
    deleteNotification,
    showSpecificNotification,
    lastSeenId,
  } = useNotifications(appIsOnline, appVersion);
  const {
    authMode,
    setAuthMode,
    authLoading,
    authCheckingSession,
    setAuthCheckingSession,
    authError,
    setAuthError,
    authInfo,
    setAuthInfo,
    authPasswordVisible,
    setAuthPasswordVisible,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authResetCode,
    setAuthResetCode,
    authResetPhase,
    setAuthResetPhase,
    authRememberMe,
    setAuthRememberMe,
    licenseStatus,
    authSession,
    mustAuthGate,
    logout,
    login,
    forgotPassword,
    fetchLicenseStatus,
    getLicensePlanStatus,
    isAiLockedByLicense,
    buildLicenseCompactLabel,
    resetAuthRecoveryState,
    backupInProgress,
    backupError,
    backupSuccess,
    backupsList,
    isLoadingBackups,
    selectedBackupToRestore,
    setSelectedBackupToRestore,
    restoreInProgress,
    restoreError,
    restoreDebugLog,
    performBackup,
    loadBackupsList,
    performRestore,
    setRestoreError,
    AUTH_MVP_CONFIG,
    isTrialActiveFromLicense,
    licenseStatusError,
    licenseStatusLoading,
    handlePurchaseBasePlan,
    purchaseLoading,
  } = auth;

  const {
    shoppingAutoMinStores,
    setShoppingAutoMinStores,
    shoppingNearbyStores,
    shoppingStoreRadiusMeters,
    setShoppingStoreRadiusMeters,
    loadShoppingNearbyStores,
    shoppingStoreGeoMessage,
    setShoppingStoreGeoMessage,
    setShoppingNearbyStores,
    storeSearchRadiusMeters,
    setStoreSearchRadiusMeters,
    isLoadingShoppingStoreOptions,
  } = useGeolocation();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showPricesModal, setShowPricesModal] = useState(false);
  const [pricesModalCaller, setPricesModalCaller] = useState(null); // 'shopping-list' | 'settings'

  const [showProductStoreSettings, setShowProductStoreSettings] =
    useState(false);
  const [showAppearanceSettings, setShowAppearanceSettings] = useState(false);
  const [showAiSettings, setShowAiSettings] = useState(false);
  const [settingsCallerSection, setSettingsCallerSection] = useState(null);

  const [recipeMode, setRecipeMode] = useState(() => {
    return localStorage.getItem("chef_recipe_mode") || "medium";
  });
  const [showSocial, setShowSocial] = useState(() => {
    return localStorage.getItem("chef_show_social") === "true";
  });
  const [enableInstagram, setEnableInstagram] = useState(() => {
    return localStorage.getItem("chef_enable_instagram") !== "false";
  });
  const [enableTiktok, setEnableTiktok] = useState(() => {
    return localStorage.getItem("chef_enable_tiktok") !== "false";
  });
  const [enableFacebook, setEnableFacebook] = useState(() => {
    return localStorage.getItem("chef_enable_facebook") !== "false";
  });
  const [enablePinterest, setEnablePinterest] = useState(() => {
    return localStorage.getItem("chef_enable_pinterest") !== "false";
  });
  const [showGenericResponses, setShowGenericResponses] = useState(() => {
    const saved = localStorage.getItem("chef_show_generic_responses");
    return saved !== null ? saved === "true" : true;
  });
  const [genericResponseMode, setGenericResponseMode] = useState(() => {
    return localStorage.getItem("chef_generic_response_mode") || "normal";
  });

  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem("chef_api_key") || "";
  });
  const [showAiDiagnosticsModal, setShowAiDiagnosticsModal] = useState(false);
  const [aiDiagnosticsRefreshToken, setAiDiagnosticsRefreshToken] = useState(0);

  const [aiEnabled, setAiEnabled] = useState(() => {
    const saved = localStorage.getItem("chef_ai_enabled");
    return saved !== null ? saved === "1" : true;
  });

  const [fontSize, setFontSize] = useState(() => {
    return parseInt(localStorage.getItem("chef_font_size") || "16");
  });
  const [watermarkIntensity, setWatermarkIntensity] = useState(() => {
    return parseInt(localStorage.getItem("lisa_watermark_intensity") || "15");
  });
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem("lisa_theme_mode") || "light";
  });
  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem("lisa_accent_color") || "blue";
  });
  const [autoSubmitVoice, setAutoSubmitVoice] = useState(() => {
    return localStorage.getItem("lisa_auto_submit_voice") === "true";
  });
  const [showDepartmentIcons, setShowDepartmentIcons] = useState(() => {
    return localStorage.getItem("lisa_show_department_icons") === "true";
  });
  const [autoCheckPhoto, setAutoCheckPhoto] = useState(() => {
    return localStorage.getItem("lisa_auto_check_photo") === "true";
  });
  const [lotteryNumber, setLotteryNumber] = useState(() => {
    return localStorage.getItem("chef_lottery_number") || "";
  });
  const [taxCode, setTaxCode] = useState(() => {
    return localStorage.getItem("chef_tax_code") || "";
  });
  const [suggestionDuration, setSuggestionDuration] = useState(() => {
    return parseInt(localStorage.getItem("lisa_suggestion_duration") || "2");
  });

  const clampFontSize = (val) => {
    const n = parseInt(val);
    if (isNaN(n)) return 16;
    return Math.min(Math.max(n, 14), 18);
  };

  const clampWatermarkIntensity = (val) => {
    const n = parseInt(val);
    if (isNaN(n)) return 15;
    return Math.min(Math.max(n, 0), 100);
  };

  const clampSuggestionDuration = (val) => {
    const n = parseInt(val);
    if (isNaN(n)) return 2;
    return Math.min(Math.max(n, 0), 10);
  };

  const effectiveApiKey = apiKey || authSession?.user?.apiKey || "";

  const { requestGeminiContent, aiLastModelRef } = useGemini(
    effectiveApiKey,
    aiEnabled,
    appendAiDiagnosticEntry,
  );

  const [showModal, setShowModal] = useState(false);
  const [showApiKeyGuide, setShowApiKeyGuide] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const [modalTitle, setModalTitle] = useState("");
  const [errorModal, setErrorModal] = useState({
    show: false,
    title: "",
    message: "",
  });
  const [showEmptyResponseToast, setShowEmptyResponseToast] = useState(false);

  const {
    handleGeminiUiFailure,
    showApiKeyGuideModal,
    showEmptyResponseBadge,
    callGenericFallback,
  } = useAiUI({
    apiKey: effectiveApiKey,
    aiEnabled,
    setShowSettings: (val) => setSettingsOpen(val),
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
  });

  // --- ECONOMIC STATES ---
  const [showProductPriceModal, setShowProductPriceModal] = useState(false);
  const [selectedProductPriceName, setSelectedProductPriceName] = useState("");
  const [selectedProductPriceMatchMode, setSelectedProductPriceMatchMode] =
    useState("similar");

  const [showEconomicoModal, setShowEconomicoModal] = useState(false);
  const [priceRecords, setPriceRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_price_records") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("chef_price_records", JSON.stringify(priceRecords));
  }, [priceRecords]);

  const [receiptPhotoCacheByRecordId, setReceiptPhotoCacheByRecordId] =
    useState({});

  const [userStores, setUserStores] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_stores") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const loadPhotos = async () => {
      const cache = {};
      let hasPhotos = false;
      for (const record of priceRecords) {
        if (record.id) {
          try {
            const dataUrl = await loadReceiptPhotoFromDb(record.id);
            if (dataUrl) {
              cache[record.id] = dataUrl;
              hasPhotos = true;
            }
          } catch (e) {
            console.error("Errore caricamento foto scontrino", e);
          }
        }
      }
      if (hasPhotos) {
        setReceiptPhotoCacheByRecordId(cache);
      }
    };
    loadPhotos();
  }, []); // Solo all'avvio

  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_history") || "[]");
    } catch {
      return [];
    }
  });
  const [pendingCategoryItems, setPendingCategoryItems] = useState([]);
  const [currentPendingIndex, setCurrentPendingIndex] = useState(0);
  const [categoryWizardOpen, setCategoryWizardOpen] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [classificationLabel, setClassificationLabel] = useState("");
  const [showClassifyToast, setShowClassifyToast] = useState(false);
  const [recipeChannels, setRecipeChannels] = useState(DEFAULT_CHANNELS);
  const [pendingRecipeAdd, setPendingRecipeAdd] = useState(null);
  const [showRecipeConfirmModal, setShowRecipeConfirmModal] = useState(false);
  const [tempRecipeData, setTempRecipeData] = useState(null);
  const [recipeTitle, setRecipeTitle] = useState("");

  const [userCategories, setUserCategories] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_categories") || "[]");
    } catch {
      return [];
    }
  });

  const [systemCategoryOverrides, setSystemCategoryOverrides] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("chef_system_category_overrides") || "{}",
      );
    } catch {
      return {};
    }
  });

  const [removedSystemCategories, setRemovedSystemCategories] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("chef_removed_system_categories") || "[]",
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "chef_system_category_overrides",
      JSON.stringify(systemCategoryOverrides),
    );
  }, [systemCategoryOverrides]);

  useEffect(() => {
    localStorage.setItem(
      "chef_removed_system_categories",
      JSON.stringify(removedSystemCategories),
    );
  }, [removedSystemCategories]);

  const effectiveSystemCategories = useMemo(() => {
    return CATEGORIES.filter(
      (c) => !removedSystemCategories.includes(c.id),
    ).map((c) => {
      const override = systemCategoryOverrides[c.id];
      if (typeof override === "object" && override !== null) {
        return {
          ...c,
          name: override.name || c.name,
          icon: override.icon || c.icon,
          manualIcon: !!override.manualIcon,
        };
      }
      return {
        ...c,
        name: override || c.name,
      };
    });
  }, [systemCategoryOverrides, removedSystemCategories]);

  const categoryOptions = useMemo(() => {
    const sys = effectiveSystemCategories.map((c) => c.name);
    const user = userCategories.map((c) => c.name);
    return Array.from(new Set([...sys, ...user])).sort();
  }, [userCategories, effectiveSystemCategories]);

  useViewport(showSplash);

  const { onDragStartItem, onDropCategory, onDragOverCategory } =
    useDragAndDrop(items, setItems, setCategoryMap);

  // Altri stati locali
  const [helpDoc, setHelpDoc] = useState(null);
  const [helpSrc, setHelpSrc] = useState(null);
  const [hideOfflineBanner, setHideOfflineBanner] = useState(false);
  const [peopleCount, setPeopleCount] = useState(4);
  const [showExcludeSelect, setShowExcludeSelect] = useState(false);
  const [excludedIngredientIndices, setExcludedIngredientIndices] = useState(
    [],
  );
  const [showIngredientSelect, setShowIngredientSelect] = useState(false);
  const [selectedIngredientIndex, setSelectedIngredientIndex] = useState(null);
  const [showQuantitySelect, setShowQuantitySelect] = useState(false);
  const [selectedQuantityIndex, setSelectedQuantityIndex] = useState(null);
  const [altIngredientName, setAltIngredientName] = useState("");
  const [quantityValue, setQuantityValue] = useState("");
  const [quantityUnit, setQuantityUnit] = useState("");
  const [showPeopleInput, setShowPeopleInput] = useState(false);
  const [showSaveConfirmModal, setShowSaveConfirmModal] = useState(false);
  const [selectionMode, setSelectionMode] = useState(null);
  const [showRecipeUpdatedToast, setShowRecipeUpdatedToast] = useState(false);
  const [showVisibleRemoveToast, setShowVisibleRemoveToast] = useState(false);
  const [visibleRemovedItemName, setVisibleRemovedItemName] = useState("");
  const [showPresentationModal, setShowPresentationModal] = useState(false);
  const [presentationMessage, setPresentationMessage] = useState("");
  const [shoppingListViewMode, setShoppingListViewMode] = useState("list");
  const [hideBought, setHideBought] = useState(() => {
    try {
      const saved = localStorage.getItem("lisa_hide_bought");
      return saved === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    localStorage.setItem("lisa_hide_bought", hideBought);
  }, [hideBought]);

  const [clearMode, setClearMode] = useState(null);
  const [showAuthMenu, setShowAuthMenu] = useState(false);
  const [showLicenseStatusModal, setShowLicenseStatusModal] = useState(false);
  const [showBackupRestoreModal, setShowBackupRestoreModal] = useState(false);
  const [collapsedCats, setCollapsedCats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_collapsed_cats") || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("chef_collapsed_cats", JSON.stringify(collapsedCats));
  }, [collapsedCats]);
  const [flashBoughtIds, setFlashBoughtIds] = useState([]);
  const [visibleListItemToDelete, setVisibleListItemToDelete] = useState(null);
  const [showListItemEditModal, setShowListItemEditModal] = useState(false);
  const [listItemEditNameDraft, setListItemEditNameDraft] = useState("");
  const [listItemEditNoteDraft, setListItemEditNoteDraft] = useState("");
  const [editingListItemId, setEditingListItemId] = useState(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);

  // Refs
  const listItemTapRef = useRef({ id: null, ts: 0 });
  const visibleRemoveToastTimerRef = useRef(null);
  const presentationHelpSourceRef = useRef(null);
  const getRecipePlatformLabel = (recipe) => {
    if (!recipe) return "Video";
    const url = (recipe.search_url || recipe.searchUrl || "").toLowerCase();
    if (url.includes("youtube.com") || url.includes("youtu.be"))
      return "YouTube";
    if (url.includes("instagram.com")) return "Instagram";
    if (url.includes("tiktok.com")) return "TikTok";
    if (url.includes("facebook.com")) return "Facebook";
    if (url.includes("pinterest.com")) return "Pinterest";
    return recipe.source || recipe.platform || "Web";
  };

  const getRecipeExternalUrl = (recipe) => {
    if (!recipe) return "#";
    return (
      recipe.search_url ||
      recipe.searchUrl ||
      `https://www.google.com/search?q=${encodeURIComponent(recipe.title || "ricetta")}`
    );
  };

  const presentationHistoryRef = useRef([]);
  const [aiRichMode, setAiRichMode] = useState(false);
  const [shoppingMode, setShoppingMode] = useState("smart");
  const [storeManagerOpen, setStoreManagerOpen] = useState(false);
  const [storeManagerMode, setStoreManagerMode] = useState("store");
  const [selectedStoreDetail, setSelectedStoreDetail] = useState(null);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [productManagerOpen, setProductManagerOpen] = useState(false);
  const [renameCategoryTarget, setRenameCategoryTarget] = useState(null);
  const [renameCategoryNewName, setRenameCategoryNewName] = useState("");
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState(null);
  const [showSocialDeleteModal, setShowSocialDeleteModal] = useState(false);
  const [socialDeleteData, setSocialDeleteData] = useState(null);
  const [selectedAiRecipe, setSelectedAiRecipe] = useState(null);
  const [loyaltySelectorTargetStore, setLoyaltySelectorTargetStore] =
    useState(null);
  const [loyaltySelectorTargetCard, setLoyaltySelectorTargetCard] =
    useState(null);

  const [showArchivioRicetteModal, setShowArchivioRicetteModal] =
    useState(false);
  const [archivioItems, setArchivioItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_recipes") || "[]");
    } catch {
      return [];
    }
  });
  const [expandedMap, setExpandedMap] = useState({});
  const [archiveDeleteTarget, setArchiveDeleteTarget] = useState(null);
  const [archiveEditTarget, setArchiveEditTarget] = useState(null);
  const [archiveEditTitleDraft, setArchiveEditTitleDraft] = useState("");
  const [showChannelsModal, setShowChannelsModal] = useState(false);
  const [errorModalActionBusy, setErrorModalActionBusy] = useState(false);
  const [showActiveCardsModal, setShowActiveCardsModal] = useState(false);
  const [showShoppingStoreModal, setShowShoppingStoreModal] = useState(false);
  const [shoppingStoreSettingsMode, setShoppingStoreSettingsMode] =
    useState(false);
  const [expandedActiveBarcode, setExpandedActiveBarcode] = useState(null);
  const activeBarcodeTapRef = useRef({ key: "", ts: 0 });
  const [showSaveAppuntoModal, setShowSaveAppuntoModal] = useState(false);
  const [showAnalysisResultModal, setShowAnalysisResultModal] = useState(false);
  const [analysisResultData, setAnalysisResultData] = useState(null);
  const [appuntoTitle, setAppuntoTitle] = useState("");
  const [tempAppuntoText, setTempAppuntoText] = useState("");
  const [activeRecipes, setActiveRecipes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_ai_recipes") || "[]");
    } catch {
      return [];
    }
  });
  const [lastRecipeId, setLastRecipeId] = useState(() => {
    try {
      return Number(localStorage.getItem("lisa_last_recipe_id") || "0");
    } catch {
      return 0;
    }
  });

  const [tempStoreName, setTempStoreName] = useState("");

  const renderModalHelpButton = (topic, title) => (
    <button
      className="modal-help"
      onClick={() => setHelpDoc(topic)}
      title={title}
    >
      ?
    </button>
  );

  const renderModalCloseButton = (onClick, title = "Chiudi") => (
    <button
      onClick={onClick}
      className="absolute top-4 right-4 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg transition-colors z-[110]"
      title={title}
      aria-label={title}
    >
      <span className="text-[11px] font-black uppercase tracking-tight">Chiudi</span>
    </button>
  );

  const loyalty = useLoyalty({
    userStores,
    setUserStores,
    setShowModal,
    setModalContent,
    setErrorModal,
    selectedStoreDetail,
    setSelectedStoreDetail,
  });

  const {
    showAddLoyaltyCardModal,
    setShowAddLoyaltyCardModal,
    addCardEditTargetFile,
    setAddCardEditTargetFile,
    newCardLibraryName,
    setNewCardLibraryName,
    newCardLibraryImageUrl,
    setNewCardLibraryImageUrl,
    newCardLibraryRemoteUrl,
    setNewCardLibraryRemoteUrl,
    showRegisterLoyaltyCardModal,
    setShowRegisterLoyaltyCardModal,
    registerLoyaltyEditTargetKey,
    setRegisterLoyaltyEditTargetKey,
    registerLoyaltyCardFile,
    setRegisterLoyaltyCardFile,
    showRegisterLoyaltyCardDropdown,
    setShowRegisterLoyaltyCardDropdown,
    registerLoyaltyBarcode,
    setRegisterLoyaltyBarcode,
    registerLoyaltyBarcodeFormat,
    setRegisterLoyaltyBarcodeFormat,
    registerLoyaltyBarcodeSource,
    setRegisterLoyaltyBarcodeSource,
    isDetectingRegisterLoyaltyBarcode,
    resolvedCardLibraryEntries,
    openAddLoyaltyCardModal,
    closeAddLoyaltyCardModal,
    openRegisterLoyaltyCardModal,
    closeRegisterLoyaltyCardModal,
    detectBarcodeForLoyaltyRegistration,
    handleConfirmLoyaltyCardRegistration,
    resolveCardLibraryImageSrc,
    openEditCardLibraryModalFromFile,
    handleAddCardImageFromUpload,
    importCardImageFromRemoteUrl,
    openWebLogoSearchForCardName,
    addCardLibraryEntryFromCurrentInputs,
    removeCardLibraryEntry,
    openEditRegisteredLoyaltyCardModal,
    uniqueLoyaltyCards,
    getLoyaltyCardUsageCount,
    noLoyaltyCardOption,
    selectableLoyaltyCards,
    storesWithoutStandaloneLoyalty,
    showLogoCropModal,
    logoCropStoreName,
    logoCropSourceDataUrl,
    logoCropPreviewDataUrl,
    logoCropZoom,
    setLogoCropZoom,
    logoCropPanX,
    setLogoCropPanX,
    logoCropPanY,
    setLogoCropPanY,
    closeLogoCropModal,
    confirmLogoCropSelection,
    handleFidelityFrontPhoto,
    handleFidelityBackPhoto,
    updateStoreDetailField,
    storeToDeleteConfirm,
    setStoreToDeleteConfirm,
    confirmDeleteUserStore,
    showLinkCardChoiceModal,
    setShowLinkCardChoiceModal,
    linkCardChoiceCandidates,
    linkExistingLoyaltyCardToSelectedStore,
    closeLinkCardChoiceModal,
    chooseLoyaltyCardForSelectedStore,
    handleStoreLogoClick,
    deriveLoyaltyCardNameFromFile,
  } = loyalty;

  useEffect(() => {
    if (activeShoppingStore) {
      localStorage.setItem(
        "chef_active_shopping_store",
        JSON.stringify(activeShoppingStore),
      );
    }
  }, [activeShoppingStore]);

  const [showConfirmDeleteFavoriteStore, setShowConfirmDeleteFavoriteStore] =
    useState(null);

  const handleToggleFavoriteStore = (store) => {
    const isPreferred = userStores.some(
      (s) =>
        (s.name || "").toLowerCase() === (store?.name || "").toLowerCase() &&
        (s.address === store?.address ||
          (s.latitude === store?.latitude && s.longitude === store?.longitude)),
    );

    if (isPreferred) {
      setShowConfirmDeleteFavoriteStore(store);
    } else {
      toggleUserStore(store);
    }
  };

  const sortedShoppingStoreOptions = useMemo(() => {
    const combined = [
      ...userStores.map((s) => ({ ...s, preferred: true })),
      ...shoppingNearbyStores.filter(
        (nearby) =>
          !userStores.some(
            (us) =>
              (us.name || "").toLowerCase() === (nearby.name || "").toLowerCase() &&
              us.address === nearby.address,
          ),
      ),
    ];

    // Deduplicazione finale basata su nome e indirizzo
    const unique = [];
    const seen = new Set();
    combined.forEach((s) => {
      const key = `${(s.name || "").toLowerCase()}|${(s.address || "").toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(s);
      }
    });

    if (nearbyStoreSortMode === "distance") {
      return [...unique].sort(
        (a, b) => (a.distanceKm || 9999) - (b.distanceKm || 9999),
      );
    }
    return [...unique].sort((a, b) => a.name.localeCompare(b.name));
  }, [userStores, shoppingNearbyStores, nearbyStoreSortMode]);

  const barcodeToSvgDataUrl = (
    barcodeValue,
    barcodeFormat,
    showValue = false,
  ) => {
    const value = (barcodeValue || "").toString().trim();
    if (!value) return "";
    if (!window.JsBarcode) return "";
    const normalized = normalizeBarcodeFormatValue(barcodeFormat || "");
    const formatMap = {
      code_128: "CODE128",
      code_39: "CODE39",
      ean_13: "EAN13",
      ean_8: "EAN8",
      upc_a: "UPC",
      upc_e: "UPCE",
      itf: "ITF",
      itf14: "ITF14",
    };
    const jsFmt = formatMap[normalized] || "CODE128";
    const tryRender = (fmt) => {
      const svgEl = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg",
      );
      window.JsBarcode(svgEl, value, {
        format: fmt,
        width: 2,
        height: showValue ? 100 : 86,
        displayValue: showValue,
        fontSize: 14,
        fontOptions: "bold",
        background: "transparent",
        lineColor: "#111827",
      });
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgEl.outerHTML)}`;
    };
    try {
      return tryRender(jsFmt);
    } catch (_) {
      try {
        return tryRender("CODE128");
      } catch (__) {
        return "";
      }
    }
  };

  const codePreviewSrcByFormat = (value, format, showValue = false) => {
    const normalizedValue = (value || "").toString().trim();
    if (!normalizedValue) return "";
    const normalizedFormat = normalizeBarcodeFormatValue(format);
    if (normalizedFormat === "qr_code") {
      return `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(normalizedValue)}`;
    }
    return barcodeToSvgDataUrl(normalizedValue, format, showValue);
  };

  useEffect(() => {
    localStorage.setItem("lisa_watermark_intensity", watermarkIntensity);

    // Calcolo opacità, contrasto e saturazione in base all'intensità (0-100)
    const factor = watermarkIntensity / 100;
    const opacity = 0.06 + factor * 0.58;
    const contrast = 0.35 + factor * 1.15;
    const saturate = 0.6 + factor * 0.8;

    document.documentElement.style.setProperty(
      "--lisa-watermark-opacity",
      opacity.toFixed(3),
    );
    document.documentElement.style.setProperty(
      "--lisa-watermark-contrast",
      contrast.toFixed(3),
    );
    document.documentElement.style.setProperty(
      "--lisa-watermark-saturate",
      saturate.toFixed(3),
    );
  }, [watermarkIntensity]);

  useEffect(() => {
    localStorage.setItem("lisa_theme_mode", themeMode);
    document.documentElement.setAttribute("data-theme", themeMode);

    // Gestione classe dark sul body per stili globali
    const isDark =
      themeMode === "dark" ||
      (themeMode === "auto" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (isDark) {
      document.body.classList.add("lisa-dark");
    } else {
      document.body.classList.remove("lisa-dark");
    }
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem("lisa_suggestion_duration", suggestionDuration);
  }, [suggestionDuration]);

  const activeShoppingStoreRecord = useMemo(() => {
    if (!activeShoppingStore?.name) return null;
    return (
      (userStores || []).find(
        (store) =>
          (store.name || "").toLowerCase() === (activeShoppingStore.name || "").toLowerCase(),
      ) || null
    );
  }, [activeShoppingStore, userStores]);

  const selectedLoyaltyStore = useMemo(() => {
    if (activeShoppingStore?.type && activeShoppingStore.type !== "neutral") {
      if (
        activeShoppingStoreRecord &&
        hasLoyaltyCardData(activeShoppingStoreRecord)
      ) {
        return activeShoppingStoreRecord;
      }
      if (manualActiveCardName) {
        const manualCard = (selectableLoyaltyCards || []).find(
          (store) =>
            (store.name || "").toLowerCase() === (manualActiveCardName || "").toLowerCase(),
        );
        if (manualCard) return manualCard;
      }
      const similarCard = getBestMatchingStandaloneLoyaltyCard(
        activeShoppingStore?.name || "",
        userStores,
      );
      if (similarCard) return similarCard;
      return noLoyaltyCardOption;
    }
    if (!manualActiveCardName) return null;
    return (
      (selectableLoyaltyCards || []).find(
        (store) =>
          (store.name || "").toLowerCase() === (manualActiveCardName || "").toLowerCase(),
      ) || null
    );
  }, [
    activeShoppingStore,
    activeShoppingStoreRecord,
    manualActiveCardName,
    noLoyaltyCardOption,
    userStores,
    selectableLoyaltyCards,
  ]);

  const hasSelectedLoyaltyCard = Boolean(
    selectedLoyaltyStore && hasLoyaltyCardData(selectedLoyaltyStore),
  );

  const isNoLoyaltyCardSelected = Boolean(
    selectedLoyaltyStore &&
    (String(selectedLoyaltyStore?.name || "")
      .trim()
      .toLowerCase() === "nessuna carta fedelta" ||
      /no_card\.(jpg|jpeg)$/i.test(
        String(selectedLoyaltyStore?.logoUrl || "").trim(),
      )),
  );

  const getLoyaltyCardDisplayLabel = (store) => {
    if (!store) return "";
    return String(store.name || "").trim() || "";
  };

  const selectedLoyaltyStoreLabel = useMemo(
    () => getLoyaltyCardDisplayLabel(selectedLoyaltyStore),
    [selectedLoyaltyStore, storesWithoutStandaloneLoyalty],
  );

  const getLoyaltyCardLinkedStoreNames = (cardStore) => {
    if (!cardStore) return [];
    const key = loyaltyCardIdentityKey(cardStore);
    if (!key) return [];
    const names = (storesWithoutStandaloneLoyalty || [])
      .filter(
        (store) =>
          hasLoyaltyCardData(store) && loyaltyCardIdentityKey(store) === key,
      )
      .map((store) => String(store.name || "").trim())
      .filter(Boolean);
    return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b, "it"));
  };

  const selectedLoyaltyStoreFullLabel = useMemo(() => {
    if (!selectedLoyaltyStore) return "Carta fedelta";
    const linkedNames = getLoyaltyCardLinkedStoreNames(selectedLoyaltyStore);
    if (linkedNames.length > 0) return linkedNames.join(", ");
    return (
      String(selectedLoyaltyStore.name || "Carta fedelta").trim() ||
      "Carta fedelta"
    );
  }, [selectedLoyaltyStore, storesWithoutStandaloneLoyalty]);

  const economico = useReceipts({
    userStores,
    priceRecords,
    setPriceRecords,
    aiEnabled,
    apiKey: effectiveApiKey,
    formatEuroAmount: formatting.formatEuroAmount,
    showApiKeyGuideModal: () => setShowApiKeyGuide(true),
    setShowSettings: () => setSettingsOpen(true),
    rememberProducts,
    deleteProductEverywhere: deleteProductFromLibrary,
    setReceiptPhotoCacheByRecordId,
    deleteReceiptPhotoFromDb,
    setCopiedProducts,
    selectedProductPriceName,
    selectedProductPriceMatchMode,
    requestGeminiContent,
    appendAiDiagnosticEntry,
    activeShoppingStore,
    selectedLoyaltyStore,
  });

  const {
    productPriceHistoryIndex,
    findStoreByName,
    selectedProductPriceRows,
    selectedProductPriceLevelByRowId,
  } = economico;
  // --- END ECONOMIC STATES ---

  const [tempCategoryName, setTempCategoryName] = useState("");
  const [tempCategoryIcon, setTempCategoryIcon] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [iconWasManuallyEdited, setIconWasManuallyEdited] = useState(false);
  const categoryIconDebounceRef = useRef(null);

  const activeShoppingStoreLabel =
    activeShoppingStore?.type === "neutral"
      ? "Nessun negozio in particolare"
      : activeShoppingStore?.name || "Nessun negozio in particolare";

  const activeShoppingStoreDistanceLabel = Number.isFinite(
    activeShoppingStore?.distanceKm,
  )
    ? `${Math.round(activeShoppingStore.distanceKm * 1000)} m`
    : "";

  const toggleExpandedActiveBarcode = (payload) => {
    if (!payload?.key || !payload?.src) return;
    setExpandedActiveBarcode((prev) =>
      prev?.key === payload.key ? null : payload,
    );
  };

  const handleActiveBarcodeTouchEnd = (event, payload) => {
    const now = Date.now();
    const previous = activeBarcodeTapRef.current || { key: "", ts: 0 };
    const sameTarget = previous.key === payload?.key;
    const isDoubleTap = sameTarget && now - Number(previous.ts || 0) <= 320;
    if (isDoubleTap) {
      if (event?.cancelable) event.preventDefault();
      activeBarcodeTapRef.current = { key: "", ts: 0 };
      toggleExpandedActiveBarcode(payload);
      return;
    }
    activeBarcodeTapRef.current = { key: payload?.key || "", ts: now };
  };

  useEffect(() => {
    localStorage.setItem("lisa_accent_color", accentColor);
    document.documentElement.setAttribute("data-accent", accentColor);
  }, [accentColor]);

  useEffect(() => {
    localStorage.setItem("lisa_auto_submit_voice", autoSubmitVoice);
  }, [autoSubmitVoice]);

  useEffect(() => {
    localStorage.setItem("lisa_show_department_icons", showDepartmentIcons);
  }, [showDepartmentIcons]);

  useEffect(() => {
    localStorage.setItem("lisa_auto_check_photo", autoCheckPhoto);
  }, [autoCheckPhoto]);

  // Gestione dinamica dell'immagine di sfondo (watermark) e StatusBar
  useEffect(() => {
    const watermarkByAccent = {
      blue: "/img/LiSA_blu.jpg",
      green: "/img/LiSA_verde.jpg",
      violet: "/img/LiSA_viola.jpg",
      orange: "/img/LiSA_arancio.jpg",
      rose: "/img/LiSA_rosso.jpg",
      white: "/img/LiSA_bianco.jpg",
    };

    const resolveDarkActive = () => {
      if (themeMode === "dark") return true;
      if (themeMode === "light") return false;
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    const accentColors700 = {
      blue: "#1d4ed8",
      green: "#15803d",
      violet: "#6d28d9",
      orange: "#c2410c",
      rose: "#be123c",
      white: "#475569",
    };

    const applyWatermark = () => {
      const isDarkActive = resolveDarkActive();
      const fileName = isDarkActive
        ? "/img/LiSA_nero.jpg"
        : watermarkByAccent[accentColor] || watermarkByAccent.blue;
      document.documentElement.style.setProperty(
        "--lisa-watermark-image",
        `url('${fileName}')`,
      );

      const SB = window.Capacitor?.Plugins?.StatusBar;
      const barColor = isDarkActive
        ? "#0f172a"
        : accentColors700[accentColor] || "#1d4ed8";

      if (SB) {
        // Usiamo DARK (icone bianche) dato che il colore di sfondo della testata è sempre scuro (accent-700 o slate-900)
        // In Capacitor: Style.Dark = icone bianche, Style.Light = icone nere
        SB.setStyle({ style: "DARK" }).catch(() => {});
        if (SB.setBackgroundColor) {
          SB.setBackgroundColor({ color: barColor }).catch(() => {});
        }
        if (SB.setOverlaysWebView) {
          SB.setOverlaysWebView({ overlay: true }).catch(() => {});
        }
      }

      // Prova a impostare anche la NavigationBar se il plugin è disponibile
      const NB =
        window.Capacitor?.Plugins?.NavigationBar ||
        window.Capacitor?.Plugins?.SystemBars;
      if (NB) {
        if (NB.setNavigationBarColor) {
          NB.setNavigationBarColor({ color: barColor }).catch(() => {});
        } else if (NB.setBackgroundColor && NB !== SB) {
          NB.setBackgroundColor({ color: barColor }).catch(() => {});
        }
      }
    };

    applyWatermark();

    if (themeMode !== "auto") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyWatermark();

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    } else if (typeof mq.addListener === "function") {
      mq.addListener(handler);
      return () => mq.removeListener(handler);
    }
  }, [accentColor, themeMode]);

  useEffect(() => {
    localStorage.setItem("chef_recipe_mode", recipeMode);
  }, [recipeMode]);

  useEffect(() => {
    localStorage.setItem("chef_show_social", showSocial);
  }, [showSocial]);

  useEffect(() => {
    localStorage.setItem("chef_enable_instagram", enableInstagram);
  }, [enableInstagram]);

  useEffect(() => {
    localStorage.setItem("chef_enable_tiktok", enableTiktok);
  }, [enableTiktok]);

  useEffect(() => {
    localStorage.setItem("chef_enable_facebook", enableFacebook);
  }, [enableFacebook]);

  useEffect(() => {
    localStorage.setItem("chef_enable_pinterest", enablePinterest);
  }, [enablePinterest]);

  useEffect(() => {
    localStorage.setItem("chef_show_generic_responses", showGenericResponses);
  }, [showGenericResponses]);

  useEffect(() => {
    localStorage.setItem("chef_generic_response_mode", genericResponseMode);
  }, [genericResponseMode]);

  useEffect(() => {
    localStorage.setItem("chef_lottery_number", lotteryNumber);
  }, [lotteryNumber]);

  useEffect(() => {
    localStorage.setItem("chef_tax_code", taxCode);
  }, [taxCode]);

  useEffect(() => {
    localStorage.setItem("chef_api_key", apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem("chef_recipes", JSON.stringify(archivioItems));
  }, [archivioItems]);

  useEffect(() => {
    localStorage.setItem("chef_ai_recipes", JSON.stringify(activeRecipes));
  }, [activeRecipes]);

  useEffect(() => {
    localStorage.setItem("chef_last_recipe_id", lastRecipeId.toString());
  }, [lastRecipeId]);

  useEffect(() => {
    localStorage.setItem("chef_font_size", fontSize);
    document.documentElement.style.setProperty(
      "--chef-font-size",
      `${fontSize}px`,
    );
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("chef_ai_enabled", aiEnabled ? "1" : "0");
  }, [aiEnabled]);

  useEffect(() => {
    localStorage.setItem("chef_history", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem("chef_categories", JSON.stringify(userCategories));
  }, [userCategories]);

  useEffect(() => {
    localStorage.setItem("chef_stores", JSON.stringify(userStores));
  }, [userStores]);

  useEffect(() => {
    localStorage.setItem(
      "custom_recipe_channels",
      JSON.stringify(recipeChannels),
    );
  }, [recipeChannels]);

  // Funzioni per gestione Carte Fedeltà spostate in useLoyalty.js

  const handleAddStore = () => {
    if (!tempStoreName.trim()) return;
    const newStore = normalizeStoreEntry(tempStoreName.trim());
    if (!newStore) return;
    setUserStores((prev) => {
      if (
        prev.some((s) => (s.name || "").toLowerCase() === (newStore.name || "").toLowerCase())
      ) {
        return prev;
      }
      return [...prev, newStore].sort((a, b) =>
        a.name.localeCompare(b.name, "it"),
      );
    });
    setTempStoreName("");
  };

  const handleRemoveStore = (id) => {
    setUserStores((prev) => prev.filter((s) => (s.id || s.name) !== id));
  };

  const toggleUserStore = (store) => {
    if (!store || !store.name) return;
    setUserStores((prev) => {
      const exists = prev.some(
        (s) =>
          s.name.toLowerCase() === store.name.toLowerCase() &&
          (s.address === store.address ||
            (s.latitude === store.latitude && s.longitude === store.longitude)),
      );
      if (exists) {
        return prev.filter(
          (s) =>
            !(
              s.name.toLowerCase() === store.name.toLowerCase() &&
              (s.address === store.address ||
                (s.latitude === store.latitude &&
                  s.longitude === store.longitude))
            ),
        );
      }
      return [...prev, { ...store, preferred: true }].sort((a, b) =>
        a.name.localeCompare(b.name, "it"),
      );
    });
  };

  const openDeleteCategoryConfirmModal = (cat) => setDeleteCategoryTarget(cat);

  const handleEditCategory = (catName) => {
    if (!catName) return;
    const all = [...effectiveSystemCategories, ...userCategories];
    const cat = all.find((c) => c.name === catName);
    if (cat) {
      setEditingCategory(catName);
      setTempCategoryName(cat.name || "");
      setTempCategoryIcon(cat.icon || "📁");
      // Se stiamo modificando un reparto esistente, consideriamo l'icona come "manuale" se era già tale
      setIconWasManuallyEdited(!!cat.manualIcon);
    }
  };

  const handleAddCategory = () => {
    if (!tempCategoryName.trim()) return;

    const newName = tempCategoryName.trim();
    const newIcon = tempCategoryIcon.trim() || "📁";

    if (editingCategory) {
      // Caso modifica: usiamo la logica di confirmRenameCategory
      const oldCat = editingCategory;
      const newCat = newName;

      // Se è un reparto di sistema, aggiorniamo l'override
      const sysCat = CATEGORIES.find((c) => {
        const ovr = systemCategoryOverrides[c.id];
        const currentName =
          typeof ovr === "object" && ovr !== null ? ovr.name : ovr || c.name;
        return currentName === oldCat;
      });
      if (sysCat) {
        setSystemCategoryOverrides((prev) => ({
          ...prev,
          [sysCat.id]: {
            name: newCat,
            icon: newIcon,
            manualIcon: iconWasManuallyEdited,
          },
        }));
      }

      // Aggiorniamo anche i reparti utente se presente
      setUserCategories((prev) =>
        prev.map((c) =>
          c.name === oldCat
            ? {
                ...c,
                name: newCat,
                icon: newIcon,
                manualIcon: iconWasManuallyEdited,
              }
            : c,
        ),
      );

      setCategoryMap((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          if (next[key] === oldCat) next[key] = newCat;
        });
        return next;
      });

      setItems((prev) =>
        prev.map((item) =>
          item.category === oldCat ? { ...item, category: newCat } : item,
        ),
      );

      setEditingCategory(null);
      setIconWasManuallyEdited(false);
    } else {
      // Caso nuovo inserimento
      const newCat = {
        id: "user_" + Date.now(),
        name: newName,
        icon: newIcon,
        manualIcon: iconWasManuallyEdited,
      };
      setUserCategories((prev) => [...prev, newCat]);
    }

    setTempCategoryName("");
    setTempCategoryIcon("");
    setIconWasManuallyEdited(false);
  };

  const handleRemoveCategory = (catName) => {
    if (!catName || String(catName).toUpperCase() === "ALTRO") return;
    openDeleteCategoryConfirmModal(catName);
  };

  const authMenuRef = useRef(null);
  const recipeModalContentRef = useRef(null);
  const importDataInputRef = useRef(null);
  const fidelityFrontInputRef = useRef(null);
  const fidelityBackInputRef = useRef(null);
  const registerLoyaltyCustomCardInputRef = useRef(null);
  const registerLoyaltyCameraInputRef = useRef(null);
  const registerLoyaltyGalleryInputRef = useRef(null);

  const user = authSession?.user || null;
  const isPremium = hasPaidSubscription(licenseStatus);
  const licenseCompactLabel = buildLicenseCompactLabel();
  const aiLockedByPlan = isAiLockedByLicense(licenseStatus);

  // Funzioni helper locali
  const PRIVACY_POLICY_URL = "https://lucianosobrino.github.io/LiSA-ia-dist/docs/privacy-policy.html";
  const CAMERA_NOTICE_URL = "https://lucianosobrino.github.io/LiSA-ia-dist/docs/camera-notice.html";
  const AI_POLICY_URL = "https://lucianosobrino.github.io/LiSA-ia-dist/docs/ai-policy.html";
  const ACCOUNT_DELETION_URL = "https://lucianosobrino.github.io/LiSA-ia-dist/docs/account-deletion.html";

  const openExternalDocument = (url) => {
    window.open(url, "_blank");
  };

  const closeEconomicoModal = () => {
    setShowEconomicoModal(false);
    if (settingsCallerSection === "product-store") {
      setShowProductStoreSettings(true);
      setSettingsCallerSection("");
    }
  };

  const openModalHelp = (topic) => {
    setHelpDoc(topic);
  };

  const buildLocalHelpUrl = (topic) => `help/${topic}.html`;
  const handleHelpFrameError = () => {};

  const requestAiToggle = () => {
    if (isAiLockedByLicense(licenseStatus)) {
      setAiEnabled(false);
      setErrorModal({
        show: true,
        title: "IA non disponibile",
        message:
          "Il trial è scaduto (plan_status=expired). L'app resta utilizzabile, ma l'IA è bloccata finché non viene riattivato un piano attivo.",
      });
      return;
    }
    if (!appIsOnline) {
      setAiEnabled(false);
      setErrorModal({
        show: true,
        title: "Modalità offline",
        message:
          "Connessione internet assente: IA disattivata. Puoi continuare con le funzioni locali usando l'account salvato.",
      });
      return;
    }
    setAiEnabled((prev) => !prev);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (authMode === "forgot") {
      await forgotPassword();
    } else {
      await login();
    }
  };

  const exportList = () => {
    if (items.length === 0) {
      setErrorModal({
        show: true,
        title: "Lista vuota",
        message: "La lista è vuota!",
      });
      return;
    }
    setExportMenuOpen(true);
  };

  const generateListText = () => {
    if (items.length === 0) return null;
    return Object.entries(groupedItems)
      .map(([cat, items]) => {
        const catItems = items
          .map((i) => `- ${i.name}${i.note ? ` (${i.note})` : ""}`)
          .join("\n");
        return `[${cat}]\n${catItems}`;
      })
      .join("\n\n");
  };

  const shareList = async () => {
    const text = generateListText();
    if (!text) return;

    if (window.Capacitor?.Plugins?.Share) {
      try {
        await window.Capacitor.Plugins.Share.share({
          title: "La mia lista della spesa",
          text: text,
        });
        setExportMenuOpen(false);
        return;
      } catch (err) {
        console.error("Capacitor Share fallito:", err);
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: "La mia lista della spesa",
          text: text,
        });
        setExportMenuOpen(false);
        return;
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Web Share API fallito:", err);
        } else {
          setExportMenuOpen(false);
          return;
        }
      }
    }

    if (await copyToClipboard(text)) {
      setErrorModal({
        show: true,
        title: "Copia completata",
        message: "Lista copiata negli appunti!",
      });
    } else {
      setErrorModal({
        show: true,
        title: "Errore",
        message: "Errore durante la condivisione. Prova il pulsante 'Copia'.",
      });
    }
    setExportMenuOpen(false);
  };

  const copyList = async () => {
    const text = generateListText();
    if (!text) return;

    if (await copyToClipboard(text)) {
      setErrorModal({
        show: true,
        title: "Copia completata",
        message: "Lista copiata negli appunti!",
      });
    } else {
      setErrorModal({
        show: true,
        title: "Errore",
        message: "Errore durante la copia.",
      });
    }
    setExportMenuOpen(false);
  };

  const rememberPresentationSuggestion = (message) => {
    const normalized = normalizePresentationSuggestion(message);
    if (!normalized) return;
    const next = [
      ...presentationHistoryRef.current.filter((m) => m !== normalized),
      normalized,
    ].slice(-10);
    presentationHistoryRef.current = next;
    try {
      localStorage.setItem("lisa_presentation_history", JSON.stringify(next));
    } catch {
      // no-op
    }
  };

  const isRecentPresentationSuggestion = (message) => {
    const normalized = normalizePresentationSuggestion(message);
    if (!normalized) return false;
    return presentationHistoryRef.current.includes(normalized);
  };

  const loadPresentationHelpSource = async () => {
    if (presentationHelpSourceRef.current) {
      return presentationHelpSourceRef.current;
    }

    const LOCAL_FAQ_URL = "docs/FAQ_e_CONSIGLI.md";

    const fetchManual = async (url) => {
      const response = await fetch(`${url}?v=${Date.now()}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`${url} non disponibile`);
      return await response.text();
    };

    try {
      const text = await fetchManual(LOCAL_FAQ_URL);

      const sections = {
        comandi: "",
        consigli: "",
        faq: "",
      };

      const lines = text.split("\n");
      let currentSection = null;

      for (const line of lines) {
        const trimmed = line.trim();
        const lower = trimmed.toLowerCase();

        if (lower.includes("## azioni rapide e comandi vocali")) {
          currentSection = "comandi";
          continue;
        } else if (lower.includes("## consigli ed esempi di utilizzo")) {
          currentSection = "consigli";
          continue;
        } else if (lower.includes("## faq / risoluzione problemi")) {
          currentSection = "faq";
          continue;
        } else if (trimmed.startsWith("## ")) {
          currentSection = null;
        }

        if (currentSection && trimmed) {
          sections[currentSection] += line + "\n";
        }
      }

      const guidanceText = `
### COMANDI RAPIDI E VOCALI:
${sections.comandi || "(Nessun dato trovato in questa sezione)"}

### CONSIGLI D'USO:
${sections.consigli || "(Nessun dato trovato in questa sezione)"}

### DOMANDE FREQUENTI (FAQ):
${sections.faq || "(Nessun dato trovato in questa sezione)"}
      `.trim();

      const suggestions = [];
      if (sections.comandi) {
        const linesArr = sections.comandi.split("\n");
        let currentCommandDesc = "";
        linesArr.forEach(l => {
          const trimmed = l.trim();
          if (/^\d+\./.test(trimmed)) {
            currentCommandDesc = trimmed.replace(/^\d+\.\s*/, "");
          } else if (trimmed.startsWith("- *Esempi*:")) {
            const examples = trimmed.replace("- *Esempi*:", "").split(",").map(s => s.trim().replace(/['"]/g, ""));
            if (currentCommandDesc && examples.length > 0) {
              suggestions.push(`💡 **Azioni Rapide**: ${currentCommandDesc}\n\nPuoi usare comandi come: "${examples[0]}" oppure "${examples[1] || examples[0]}". Provali subito nella barra di inserimento!`);
            }
          }
        });
      }

      if (sections.consigli) {
        const linesArr = sections.consigli.split("\n");
        let currentContext = "";
        linesArr.forEach(l => {
          const trimmed = l.trim();
          if (trimmed.startsWith("###")) {
            currentContext = trimmed.replace(/###\s*(.*)/, "$1").replace(/[📝👨‍🍳💡📸💰]/g, "").trim();
          } else if (trimmed.startsWith("- *") || trimmed.startsWith("- **")) {
             const clean = trimmed.replace(/^- [\*]+/, "").replace(/[\*]+$/, "").replace(/"/g, "").trim();
             if (clean) {
               let msg = `👨‍🍳 **Consiglio LiSA**`;
               if (currentContext) msg += ` su ${currentContext}`;
               msg += `:\n\n"${clean}"\n\nInteragire in modo naturale con l'app ti permette di scoprire funzioni avanzate come questa. Sapevi che LiSA impara dalle tue abitudini per aiutarti meglio ogni giorno?`;
               suggestions.push(msg);
             }
          } else if (trimmed.length > 40 && !trimmed.startsWith("#") && !trimmed.startsWith("-")) {
             suggestions.push(`💡 **Lo sapevi?**\n\n${trimmed}\n\nSfrutta al massimo queste potenzialità per risparmiare tempo e rendere la tua spesa un'esperienza più organizzata e piacevole.`);
          }
        });
      }

      if (sections.faq) {
        const linesArr = sections.faq.split("\n");
        for (let i = 0; i < linesArr.length; i++) {
          const line = linesArr[i].trim();
          if (line.startsWith("**D:")) {
            const question = line.replace(/^\*\*D:\s*/, "").replace(/\*\*$/, "").trim();
            const answerLine = linesArr[i + 1] ? linesArr[i + 1].trim() : "";
            if (answerLine.startsWith("R:")) {
              const answer = answerLine.replace(/^R:\s*/, "").trim();
              suggestions.push(`❓ **FAQ - Risoluzione Problemi**\n\n**Domanda**: ${question}\n\n**Risposta**: ${answer}\n\nSe hai ancora dubbi, consulta il manuale completo nelle impostazioni.`);
            }
          }
        }
      }

      const finalSuggestions = suggestions.length > 0 ? [...new Set(suggestions)] : defaultPresentationMessages;

      presentationHelpSourceRef.current = {
        suggestions: finalSuggestions,
        guidanceText: guidanceText.slice(0, 4000),
      };
    } catch (e) {
      console.warn("Help suggestion source fallback (manual local)", e);
      presentationHelpSourceRef.current = {
        suggestions: defaultPresentationMessages,
        guidanceText:
          "Usa solo funzioni reali di LiSA: lista, reparti, spunta, ricette, negozi, tessere, cronologia, configurazione IA e suggerimenti d'uso.",
      };
    }

    return presentationHelpSourceRef.current;
  };

  const pickPresentationMessage = (pool, excludeMessage = "") => {
    const sourcePool =
      Array.isArray(pool) && pool.length > 0
        ? pool
        : defaultPresentationMessages;
    const normalizedExclude = normalizePresentationSuggestion(excludeMessage);
    const availableMessages = sourcePool.filter((msg) => {
      const normalized = normalizePresentationSuggestion(msg);
      if (!normalized) return false;
      if (normalized === normalizedExclude) return false;
      return !presentationHistoryRef.current.includes(normalized);
    });
    const source =
      availableMessages.length > 0 ? availableMessages : sourcePool;
    const randomIndex = Math.floor(Math.random() * source.length);
    return source[randomIndex] || sourcePool[0];
  };

  const getAiPresentationMessage = async () => {
    const key = (authSession?.user?.apiKey || "").trim();
    if (!aiEnabled || !key) return null;

    const { suggestions, guidanceText } = await loadPresentationHelpSource();

    const countWords = (text) => {
      if (!text) return 0;
      const words = text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu);
      return words ? words.length : 0;
    };

    const buildPrompt = (
      previousAttempt = "",
    ) => `Sei LiSA, l'assistente per la spesa. Il tuo compito è dare un suggerimento SEMPRE DIVERSO rielaborando il manuale.
Scegli un argomento a caso SOLO tra le sezioni del manuale fornite sotto e crea una frase di senso compiuto, amichevole e utile.
Dialoga con l'utente in modo naturale, come se fossi un'assistente reale.

REGOLE DI FORMATTAZIONE OBBLIGATORIE:
1. Se scegli un argomento dalla sezione FAQ: inizia con "Sai come fare se..." o "Mi hanno chiesto spesso..." descrivendo il problema e riporta la soluzione completa citando il manuale.
2. Se scegli un argomento dalla sezione CONSIGLI o COMANDI: inizia con "Ti do un consiglio prezioso!" o "Lo sapevi che LiSA può..." e spiega la funzionalità in modo approfondito e incoraggiante.
3. NON copiare letteralmente: interpreta il testo e rielabora il concetto in modo fluido e discorsivo.
4. Lunghezza: tra 25 e 80 parole.
5. Usa solo informazioni realmente presenti nel testo fornito.
6. Restituisci SOLO il testo della frase, niente introduzioni o commenti tecnici.

CONTESTO DAL MANUALE (Usa SOLO queste sezioni):
${guidanceText}

Suggerimenti recenti da NON ripetere (VARIA IL PIÙ POSSIBILE):
${presentationHistoryRef.current.length > 0 ? presentationHistoryRef.current.map((m) => `- ${m}`).join("\n") : "- (nessuno)"}
Seed casuale per la varietà: ${Math.random()}
${previousAttempt ? `\nERRORE PRECEDENTE (NON RIPETERE): ${previousAttempt}` : ""}`;

    try {
      let previousAttempt = "";
      for (let attempt = 0; attempt < 4; attempt++) {
        const json = await requestGeminiContent(buildPrompt(previousAttempt));

        const generated = (json?.candidates?.[0]?.content?.parts || [])
          .map((part) => (part?.text || "").trim())
          .join(" ")
          .trim()
          .replace(/^['"\s]+|['"\s]+$/g, "");

        if (!generated) {
          previousAttempt = "";
          continue;
        }

        const words = countWords(generated);
        if (
          words >= 26 &&
          words <= 78 &&
          !isRecentPresentationSuggestion(generated)
        ) {
          return generated;
        }

        if (isRecentPresentationSuggestion(generated)) {
          previousAttempt = `${generated}\nQuesto testo è troppo simile ai suggerimenti recenti: riscrivilo con idea diversa.`;
        } else {
          previousAttempt = generated;
        }
      }

      return null;
    } catch (e) {
      console.error("Errore generazione suggerimento AI", e);
      return null;
    }
  };

  const updatePresentationMessage = async (currentMsg = "") => {
    const { suggestions } = await loadPresentationHelpSource();

    if (!aiEnabled) {
      const localMessage = pickPresentationMessage(
        suggestions,
        currentMsg || presentationMessage,
      );
      setPresentationMessage(localMessage);
      rememberPresentationSuggestion(localMessage);
      return;
    }

    setPresentationMessage("Ti preparo un suggerimento pratico su LiSA...");
    const aiMessage = await getAiPresentationMessage();

    if (aiMessage) {
      setPresentationMessage(aiMessage);
      rememberPresentationSuggestion(aiMessage);
    } else {
      const localFallback = pickPresentationMessage(
        suggestions,
        currentMsg || presentationMessage,
      );
      setPresentationMessage(localFallback);
      rememberPresentationSuggestion(localFallback);
    }
  };

  const openPresentationModal = async () => {
    setShowPresentationModal(true);
    await updatePresentationMessage();
  };

  const confirmDeleteSocialSuggestion = (removeIngredients = false) => {
    if (!socialDeleteData) return;
    const targetId = socialDeleteData.id;
    if (targetId) {
      if (removeIngredients) {
        setItems((prev) =>
          prev.filter((item) => {
            const refs = Array.isArray(item.recipeRefIds)
              ? item.recipeRefIds
              : item.recipeRefId
                ? [item.recipeRefId]
                : [];

            if (!refs.includes(targetId)) return true;
            return refs.length > 1;
          }),
        );
      }
      removeActiveRecipe(targetId);
    }
    setShowSocialDeleteModal(false);
    setSocialDeleteData(null);
  };

  const groupedItems = useMemo(() => {
    const groups = {};
    items.forEach((item) => {
      // Se hideBought è attivo, saltiamo i prodotti già presi
      if (hideBought && item.bought) return;

      const cat = item.category || "Altro";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  }, [items, hideBought, shoppingListViewMode]);

  const areAllCollapsed = useMemo(() => {
    const cats = Object.keys(groupedItems);
    if (cats.length === 0) return false;
    return cats.every((cat) => collapsedCats[cat]);
  }, [groupedItems, collapsedCats]);

  const toggleGlobalCollapse = () => {
    if (areAllCollapsed) {
      setCollapsedCats({});
    } else {
      const allCats = Object.keys(groupedItems);
      const next = {};
      allCats.forEach((cat) => (next[cat] = true));
      setCollapsedCats(next);
    }
  };

  const handleResetData = () => {
    if (
      window.confirm(
        "Sei sicuro di voler resettare tutti i dati? Questa azione non è reversibile.",
      )
    ) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const confirmRenameCategory = () => {
    if (renameCategoryTarget && renameCategoryNewName) {
      const oldCat = renameCategoryTarget;
      const newCat = renameCategoryNewName.trim();

      // Se è un reparto di sistema, aggiorniamo l'override
      const sysCat = CATEGORIES.find(
        (c) => (systemCategoryOverrides[c.id] || c.name) === oldCat,
      );
      if (sysCat) {
        setSystemCategoryOverrides((prev) => ({
          ...prev,
          [sysCat.id]: newCat,
        }));
      }

      // Aggiorniamo anche i reparti utente se presente
      setUserCategories((prev) =>
        prev.map((c) => (c.name === oldCat ? { ...c, name: newCat } : c)),
      );

      setCategoryMap((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          if (next[key] === oldCat) next[key] = newCat;
        });
        return next;
      });

      setItems((prev) =>
        prev.map((item) =>
          item.category === oldCat ? { ...item, category: newCat } : item,
        ),
      );

      setRenameCategoryTarget(null);
    }
  };

  const confirmDeleteCategory = async () => {
    if (deleteCategoryTarget) {
      const catToDelete = deleteCategoryTarget;

      // Trova i prodotti che appartengono a questo reparto per la riassegnazione IA
      const productsToReassign = Object.keys(categoryMap).filter(
        (name) => categoryMap[name] === catToDelete,
      );

      // 1. Riassegnazione immediata a "Altro" (fallback sicuro)
      setCategoryMap((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          if (next[key] === catToDelete) next[key] = "Altro";
        });
        return next;
      });

      setItems((prev) =>
        prev.map((item) =>
          item.category === catToDelete ? { ...item, category: "Altro" } : item,
        ),
      );

      // 2. Rimozione effettiva del reparto
      // Se è un reparto di sistema, lo aggiungiamo a quelli rimossi
      const sysCat = CATEGORIES.find(
        (c) => (systemCategoryOverrides[c.id] || c.name) === catToDelete,
      );
      if (sysCat) {
        setRemovedSystemCategories((prev) =>
          Array.from(new Set([...prev, sysCat.id])),
        );
      }

      // Rimuoviamo anche dai reparti utente se presente
      setUserCategories((prev) => prev.filter((c) => c.name !== catToDelete));

      setDeleteCategoryTarget(null);

      // 3. Riassegnazione intelligente tramite IA (se abilitata)
      if (aiEnabled && productsToReassign.length > 0) {
        const otherCats = [
          ...effectiveSystemCategories.filter((c) => c.name !== catToDelete),
          ...userCategories.filter((c) => c.name !== catToDelete),
        ].map((c) => c.name);

        // Chiamata asincrona in background
        reassignProducts(productsToReassign, otherCats).then(
          (reassignments) => {
            if (reassignments && Object.keys(reassignments).length > 0) {
              setCategoryMap((prev) => {
                const next = { ...prev };
                Object.entries(reassignments).forEach(([prod, newCat]) => {
                  if (next[prod.toLowerCase().trim()] === "Altro") {
                    next[prod.toLowerCase().trim()] = newCat;
                  }
                });
                return next;
              });

              setItems((prev) =>
                prev.map((item) => {
                  const suggested =
                    reassignments[item.name] ||
                    reassignments[item.name.toLowerCase().trim()];
                  if (item.category === "Altro" && suggested) {
                    return { ...item, category: suggested };
                  }
                  return item;
                }),
              );
            }
          },
        );
      }
    }
  };

  const formatEuroAmount = (val) =>
    Number(val).toLocaleString("it-IT", { style: "currency", currency: "EUR" });

  const handleShareArchivioItem = (item) => {
    // Logic
  };

  const handleEditArchivioTitle = (item) => {
    setArchiveEditTarget(item);
    setArchiveEditTitleDraft(item.titolo);
  };

  const handleConfirmArchiveTitleEdit = () => {
    if (archiveEditTarget) {
      setArchivioItems((prev) =>
        prev.map((i) =>
          i.id === archiveEditTarget.id
            ? { ...i, titolo: archiveEditTitleDraft }
            : i,
        ),
      );
      setArchiveEditTarget(null);
    }
  };

  const handleDeleteArchivioItem = (item) => {
    setArchivioItems((prev) => prev.filter((i) => i.id !== item.id));
    setArchiveDeleteTarget(null);
  };

  const handleSaveAppunto = (title, text) => {
    const newAppunto = {
      id: Date.now(),
      titolo: title || appuntoTitle || "Nuovo appunto",
      testo: text || tempAppuntoText,
      data: new Date().toLocaleString("it-IT"),
      tipo: "appunto",
    };
    setArchivioItems((prev) => [newAppunto, ...prev]);
    setShowSaveAppuntoModal(false);
    setAppuntoTitle("");
    setTempAppuntoText("");
  };

  const handleConfirmSaveRecipe = (title, data) => {
    const recipeData = data || tempRecipeData;
    if (recipeData) {
      const newRecipe = {
        id: Date.now(),
        titolo: title || recipeTitle || "Nuova ricetta",
        testo: recipeData.testo,
        social_links: recipeData.links || [],
        ingredienti: recipeData.add || [],
        data: new Date().toLocaleString("it-IT"),
        tipo: "ricetta",
      };
      setArchivioItems((prev) => [newRecipe, ...prev]);
      setShowSaveConfirmModal(false);
      setRecipeTitle("");
    }
  };
  const closeErrorModal = () =>
    setErrorModal({ show: false, title: "", message: "" });
  const handleSelectShoppingStore = (store) => {
    setActiveShoppingStore(store);
    setShowShoppingStoreModal(false);
    // Se il negozio ha una carta fedeltà associata, questa viene abilitata automaticamente
  };

  const selectLoyaltyCardAndResetStore = (cardName) => {
    setManualActiveCardName(cardName);
    // Quando scelgo una carta libera, disabilito il vincolo del negozio specifico
    setActiveShoppingStore({ type: "neutral", name: "", distanceKm: null });
  };

  const handleOpenLoyaltySelectorForStore = (store) => {
    setLoyaltySelectorTargetStore(store);
    setLoyaltySelectorTargetCard(null); // Reset selection
    setStoreManagerOpen(true);
    setStoreManagerMode("loyalty");
  };

  const handleConfirmLoyaltySelection = (card) => {
    if (!loyaltySelectorTargetStore || !card) return;

    // Estrae solo i campi rilevanti della card (barcode, logo, etc.) per non sovrascrivere
    // accidentalmente dati del negozio (come l'indirizzo o il nome) se non necessario.
    const patch = loyaltyCardPatchFromStore(card);
    const updatedStore = mergeStoreEntry(loyaltySelectorTargetStore, patch);

    // Persisti nei negozi utente
    setUserStores((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      let found = false;
      const newList = list.map((s) => {
        const isSame =
          s.name.toLowerCase() ===
            loyaltySelectorTargetStore.name.toLowerCase() &&
          (s.address === loyaltySelectorTargetStore.address ||
            (s.latitude === loyaltySelectorTargetStore.latitude &&
              s.longitude === loyaltySelectorTargetStore.longitude));
        if (isSame) {
          found = true;
          return { ...updatedStore, preferred: true };
        }
        return s;
      });

      if (!found) {
        // Se non era nei preferiti, lo aggiungiamo ora che ha una card
        return [...newList, { ...updatedStore, preferred: true }].sort((a, b) =>
          a.name.localeCompare(b.name, "it"),
        );
      }
      return newList;
    });

    // Se è il negozio attivo, aggiorna anche quello
    if (activeShoppingStore?.name === loyaltySelectorTargetStore.name) {
      setActiveShoppingStore(updatedStore);
    }

    // Chiudi e resetta
    setStoreManagerOpen(false);
    setLoyaltySelectorTargetStore(null);
    setLoyaltySelectorTargetCard(null);
  };

  const {
    identifyProductFromPhoto,
    processWithAI,
    cancelAiProcessing,
    suggestCategoryIcon,
    reassignProducts,
  } = useAiProcessor({
    isLoading,
    setIsLoading,
    setHistory,
    aiEnabled,
    apiKey: effectiveApiKey,
    categoryMap,
    items,
    manualNames,
    copiedProducts,
    setItems,
    addItem,
    rememberProducts,
    setPendingCategoryItems,
    setCurrentPendingIndex,
    setCategoryWizardOpen,
    setTextInput,
    showApiKeyGuideModal,
    setShowSettings: (val) => setSettingsOpen(val),
    requestGeminiContent,
    handleGeminiUiFailure,
    showEmptyResponseBadge,
    callGenericFallback,
    setShowModal,
    setModalContent,
    setModalTitle,
    setClassificationLabel,
    setShowClassifyToast,
    recipeChannels,
    recipeMode,
    setPendingRecipeAdd,
    setShowRecipeConfirmModal,
    setTempRecipeData,
    setRecipeTitle,
    setPeopleCount,
    setErrorModal,
    categoryOptions,
    toggleItemBought,
    economicoSelectedStore: economico.economicoSelectedStore,
    saveProductPriceFromPhoto: economico.saveProductPriceFromPhoto,
    autoCheckPhoto,
    setConfirmConfig,
    clearBoughtItems,
    toggleGlobalCollapse,
    selectLoyaltyCardAndResetStore,
    setShowActiveCardsModal,
    setAccentColor,
    selectableLoyaltyCards,
    setExpandedActiveBarcode,
    barcodeToSvgDataUrl,
    lotteryNumber,
    taxCode,
  });

  useEffect(() => {
    if (!tempCategoryName.trim() || !aiEnabled) return;

    if (categoryIconDebounceRef.current)
      clearTimeout(categoryIconDebounceRef.current);

    categoryIconDebounceRef.current = setTimeout(async () => {
      // NON attivare IA se l'icona è già presente (diversa da default) o se è stata modificata manualmente
      if (
        (!tempCategoryIcon.trim() || tempCategoryIcon === "📁") &&
        !iconWasManuallyEdited
      ) {
        const suggested = await suggestCategoryIcon(tempCategoryName);
        if (suggested) setTempCategoryIcon(suggested);
      }
    }, 1200);

    return () => {
      if (categoryIconDebounceRef.current)
        clearTimeout(categoryIconDebounceRef.current);
    };
  }, [tempCategoryName, aiEnabled, suggestCategoryIcon, iconWasManuallyEdited]);

  window.getSuggestedTitleFromHistory = () => {
    if (!history || history.length === 0) return "";
    const lastItem = history[history.length - 1];
    let rawText =
      typeof lastItem === "object"
        ? lastItem.text || lastItem.query || ""
        : lastItem;
    return (rawText || "").toString().split("\n")[0].trim().substring(0, 40);
  };

  const getListItemBaseName = (item) => formatting.getListItemBaseName(item);
  const getListItemNote = (item) => formatting.getListItemNote(item);
  const getListItemDisplayName = (item) =>
    formatting.getListItemDisplayName(item);
  const normalizeListItemIdentity = (name, note) =>
    formatting.normalizeListItemIdentity(name, note);

  const openVisibleListItemDeleteModal = (item) => {
    if (!item?.id) return;
    setVisibleListItemToDelete(item);
  };

  const closeVisibleListItemDeleteModal = () => {
    setVisibleListItemToDelete(null);
  };

  const removeVisibleListItem = (item) => {
    if (!item?.id) return;
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setVisibleRemovedItemName(getListItemDisplayName(item) || "Prodotto");
    setShowVisibleRemoveToast(true);
    if (visibleRemoveToastTimerRef.current)
      clearTimeout(visibleRemoveToastTimerRef.current);
    visibleRemoveToastTimerRef.current = setTimeout(() => {
      setShowVisibleRemoveToast(false);
    }, 1200);
  };

  const confirmVisibleListItemDelete = () => {
    if (!visibleListItemToDelete?.id) return;
    removeVisibleListItem(visibleListItemToDelete);
    closeVisibleListItemDeleteModal();
  };

  const openListItemEditModal = (item) => {
    if (!item?.id) return;
    const baseName = getListItemBaseName(item);
    const note = getListItemNote(item);
    setEditingListItemId(item.id);
    setListItemEditNameDraft(baseName || String(item.name || "").trim());
    setListItemEditNoteDraft(note);
    setShowListItemEditModal(true);
  };

  const closeListItemEditModal = () => {
    setShowListItemEditModal(false);
    setEditingListItemId(null);
    setListItemEditNameDraft("");
    setListItemEditNoteDraft("");
    listItemTapRef.current = { id: null, ts: 0 };
  };

  const handleListItemTouchEnd = (event, item) => {
    if (shoppingListViewMode !== "list" || !item?.id) return;
    if (event?.target?.closest?.("button, a, input, textarea, select, label"))
      return;

    const now = Date.now();
    const previous = listItemTapRef.current || { id: null, ts: 0 };
    const isDoubleTap =
      previous.id === item.id && now - Number(previous.ts || 0) <= 320;

    if (isDoubleTap) {
      if (event?.cancelable) event.preventDefault();
      listItemTapRef.current = { id: null, ts: 0 };
      openListItemEditModal(item);
      return;
    }

    listItemTapRef.current = { id: item.id, ts: now };
  };

  const saveListItemEdit = () => {
    if (!editingListItemId) return;
    const success = saveListItemEditHook(
      editingListItemId,
      listItemEditNameDraft,
      listItemEditNoteDraft,
    );
    if (success) {
      closeListItemEditModal();
    }
  };

  const openShoppingStoreModal = async (settingsMode = false) => {
    const isSettings = settingsMode === true;
    setShoppingStoreSettingsMode(isSettings);
    setShowShoppingStoreModal(true);
    if (aiEnabled) {
      await loadShoppingNearbyStores(shoppingStoreRadiusMeters);
    }
  };

  const forgetCategory = (item) => {
    const itemBaseName = getListItemBaseName(item);
    const originalName = item.name;
    const norm = itemBaseName.toLowerCase();

    setCategoryMap((prev) => {
      const copy = { ...prev };
      delete copy[norm];
      return copy;
    });

    setPendingCategoryItems([
      {
        id: item.id,
        name: originalName, // Usiamo il nome originale per garantire il matching in addItem
        note: getListItemNote(item),
        q: item.q || "",
        bought: item.bought,
        recipeRefId: item.recipeRefId,
        recipeRefIds: Array.isArray(item.recipeRefIds)
          ? [...item.recipeRefIds]
          : undefined,
      },
    ]);
    setCurrentPendingIndex(0);
    setCategoryWizardOpen(true);
  };

  const openProductPhotosModal = (item) => {
    console.warn(
      "openProductPhotosModal is not implemented in reference file.",
    );
  };

  const defaultPresentationMessages = [
    "Per fare la spesa con meno stress, prova la modalità spunta e nascondi i prodotti già presi: così vedi solo ciò che manca e il percorso tra i reparti diventa molto più lineare.",
    "Quando scrivi la lista in modo naturale, LiSA prova a ordinare tutto per reparti; se vuoi una precisione ancora migliore, indica anche quantità e priorità direttamente nella richiesta iniziale.",
    'Se vuoi un\'idea diversa dal solito, prova a chiedere "stupiscimi" specificando il contesto, ad esempio cena veloce, serata con amici o aperitivo casalingo: la risposta sarà più mirata e utile.',
    "Puoi chiedere una ricetta da zero e poi decidere con calma quali ingredienti aggiungere davvero alla lista, evitando acquisti inutili e mantenendo il controllo del budget della settimana.",
    "Ti conviene salvare negozi e tessere fedeltà nelle impostazioni dedicate: quando sei in uscita trovi tutto subito e riduci il tempo perso a cercare codici, numeri o dettagli utili.",
    "Se la domanda riguarda i prodotti già presenti, scrivilo chiaramente nella richiesta: LiSA si concentrerà solo sulla lista attiva e ti darà consigli pratici senza uscire dal tuo contesto.",
  ];

  const normalizePresentationSuggestion = (text) =>
    String(text || "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^[-•\d.)\s]+/, "")
      .replace(/^['"]+|['"]+$/g, "");

  // Effects
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("lisa_presentation_history") || "[]",
      );
      if (Array.isArray(saved)) {
        presentationHistoryRef.current = saved
          .map((msg) => normalizePresentationSuggestion(msg))
          .filter(Boolean)
          .slice(-10);
      }
    } catch {
      presentationHistoryRef.current = [];
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => setAppIsOnline(true);
    const handleOffline = () => setAppIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const isListInteractionMode = !isLoading && !categoryWizardOpen;

  const recipeIndexMap = useMemo(() => {
    const map = {};
    activeRecipes.forEach((r, idx) => {
      map[r.id] = idx + 1;
    });
    return map;
  }, [activeRecipes]);

  const recipeTitleMap = useMemo(() => {
    const map = {};
    activeRecipes.forEach((r) => {
      map[r.id] = r.title;
    });
    return map;
  }, [activeRecipes]);

  const receiptStoreOptions = useMemo(() => {
    return Array.from(new Set(userStores.map((s) => s.name))).sort();
  }, [userStores]);

  const handleOfflineBannerTap = () => setHideOfflineBanner(true);
  const closeSplash = () => setShowSplash(false);

  const addPendingItemWithCategory = (category) => {
    const item = pendingCategoryItems[currentPendingIndex];
    if (!item) return;

    const itemName = typeof item === "string" ? item : item.name;
    const itemNote = typeof item === "string" ? "" : item.note;
    const itemRecipeRefIds = typeof item === "string" ? [] : item.recipeRefIds;
    const itemBought = typeof item === "object" ? !!item.bought : false;

    // Aggiunge o aggiorna l'item con la nuova categoria.
    // addItem gestisce internamente la prevenzione dei duplicati.
    addItem(itemName, itemNote, category, itemRecipeRefIds, itemBought);

    setPendingCategoryItems((prev) =>
      prev.filter((_, idx) => idx !== currentPendingIndex),
    );
    if (currentPendingIndex >= pendingCategoryItems.length - 1) {
      setCategoryWizardOpen(false);
      setCurrentPendingIndex(0);
    }
    // Non incrementiamo currentPendingIndex perché abbiamo rimosso l'elemento,
    // quindi il prossimo elemento slitta all'indice attuale.
  };

  const handleDeleteAccount = () => {
    if (
      window.confirm(
        "Sei sicuro di voler eliminare il tuo account? Questa azione è irreversibile.",
      )
    ) {
      // Logic for account deletion
      logout();
    }
  };

  const exportData = () => {
    const data = {
      items,
      categoryMap,
      localProducts,
      history,
      archivioItems,
      userStores,
    };
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lisa_backup_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  };

  const triggerImportData = () => importDataInputRef.current?.click();

  const importData = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.items) setItems(data.items);
      if (data.categoryMap) setCategoryMap(data.categoryMap);
      if (data.history) setHistory(data.history);
      setErrorModal({
        show: true,
        title: "Importazione completata",
        message: "Dati importati con successo!",
      });
    } catch (err) {
      console.error("Errore importazione", err);
      setErrorModal({
        show: true,
        title: "Errore",
        message: "Errore durante l'importazione dei dati.",
      });
    }
  };

  const closeRecipeConfirmModal = () => {
    setShowRecipeConfirmModal(false);
    setExcludedIngredientIndices([]);
    setShowExcludeSelect(false);
    setShowIngredientSelect(false);
    setShowQuantitySelect(false);
    setShowPeopleInput(false);
    setSelectionMode(null);
  };
  const confirmRecipeAdd = () => {
    if (pendingRecipeAdd && pendingRecipeAdd.add) {
      const nextId = lastRecipeId + 1;
      setLastRecipeId(nextId);

      const recipeEntry = {
        id: nextId,
        title: pendingRecipeAdd.recipes?.[0]?.title || "Ricetta",
        source: pendingRecipeAdd.recipes?.[0]?.platform || "Web",
        links: pendingRecipeAdd.recipes?.[0]?.social_links || [],
        full_text: pendingRecipeAdd.recipes?.[0]?.full_text || "",
      };

      setActiveRecipes((prev) => [...prev, recipeEntry]);

      if (pendingRecipeAdd.add && Array.isArray(pendingRecipeAdd.add)) {
        pendingRecipeAdd.add.forEach((i, idx) => {
          if (!excludedIngredientIndices.includes(idx)) {
            addItem(i.n, i.q || "", i.c || "Altro", [nextId]);
          }
        });
      }

      setShowRecipeConfirmModal(false);
      setExcludedIngredientIndices([]);
      setShowExcludeSelect(false);
      setShowIngredientSelect(false);
      setShowQuantitySelect(false);
      setShowPeopleInput(false);
      setSelectionMode(null);
      setPendingRecipeAdd(null);
      setTextInput("");
    }
  };

  const removeActiveRecipe = (recipeId) => {
    setActiveRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    setItems((prev) =>
      prev.map((item) => {
        let updated = false;
        let newRefs = item.recipeRefIds;
        let newRefId = item.recipeRefId;

        if (
          Array.isArray(item.recipeRefIds) &&
          item.recipeRefIds.includes(recipeId)
        ) {
          newRefs = item.recipeRefIds.filter((id) => id !== recipeId);
          updated = true;
        }

        if (item.recipeRefId === recipeId) {
          newRefId = null;
          updated = true;
        }

        if (updated) {
          return {
            ...item,
            recipeRefIds: newRefs,
            recipeRefId: newRefId,
          };
        }
        return item;
      }),
    );
  };

  const toggleIngredientSelect = () => {
    const nextVal = !showIngredientSelect;
    setShowIngredientSelect(nextVal);
    setSelectionMode(nextVal ? "ingredient" : null);
    if (nextVal) {
      setShowQuantitySelect(false);
      setShowPeopleInput(false);
      setShowExcludeSelect(false);
      setSelectedIngredientIndex(null);
      setAltIngredientName("");
    }
  };
  const toggleQuantitySelect = () => {
    const nextVal = !showQuantitySelect;
    setShowQuantitySelect(nextVal);
    setSelectionMode(nextVal ? "quantity" : null);
    if (nextVal) {
      setShowIngredientSelect(false);
      setShowPeopleInput(false);
      setShowExcludeSelect(false);
      setSelectedQuantityIndex(null);
      setQuantityValue("");
      setQuantityUnit("");
    }
  };
  const togglePeopleInput = () => {
    const nextVal = !showPeopleInput;
    setShowPeopleInput(nextVal);
    setSelectionMode(nextVal ? "people" : null);
    if (nextVal) {
      setShowIngredientSelect(false);
      setShowQuantitySelect(false);
      setShowExcludeSelect(false);
    }
  };
  const toggleExcludeSelect = () => {
    const nextVal = !showExcludeSelect;
    setShowExcludeSelect(nextVal);
    setSelectionMode(nextVal ? "exclude" : null);
    if (nextVal) {
      setShowIngredientSelect(false);
      setShowQuantitySelect(false);
      setShowPeopleInput(false);
    }
  };

  const recalcIngredientsForSubstitution = () => {
    if (selectedIngredientIndex === null || !altIngredientName || !pendingRecipeAdd) return;
    const oldIng = pendingRecipeAdd.add[selectedIngredientIndex].n;
    const currentTitle = pendingRecipeAdd.recipes?.[0]?.title || "Ricetta";
    const query = `Sostituisci ${oldIng} con ${altIngredientName} nella ricetta ${currentTitle}`;
    setShowIngredientSelect(false);
    setSelectedIngredientIndex(null);
    setAltIngredientName("");
    setSelectionMode(null);
    // Visualizza immediatamente il gettone IA
    setClassificationLabel("RICETTA");
    setShowClassifyToast(true);
    processWithAI(query);
  };

  const recalcIngredientsForQuantity = () => {
    if (selectedQuantityIndex === null || !quantityValue || !pendingRecipeAdd) return;
    const ingName = pendingRecipeAdd.add[selectedQuantityIndex].n;
    const currentTitle = pendingRecipeAdd.recipes?.[0]?.title || "Ricetta";
    const fullQty = `${quantityValue} ${quantityUnit}`.trim();
    const query = `Modifica la quantità di ${ingName} in ${fullQty} nella ricetta ${currentTitle} e ricalcola il resto se necessario`;
    setShowQuantitySelect(false);
    setSelectedQuantityIndex(null);
    setQuantityValue("");
    setQuantityUnit("");
    setSelectionMode(null);
    // Visualizza immediatamente il gettone IA
    setClassificationLabel("RICETTA");
    setShowClassifyToast(true);
    processWithAI(query);
  };

  const recalcIngredientsForPeople = () => {
    if (!peopleCount || !pendingRecipeAdd) return;
    const currentTitle = pendingRecipeAdd.recipes?.[0]?.title || "Ricetta";
    const query = `Ricalcola la ricetta ${currentTitle} per ${peopleCount} persone`;
    setShowPeopleInput(false);
    setSelectionMode(null);
    // Visualizza immediatamente il gettone IA
    setClassificationLabel("RICETTA");
    setShowClassifyToast(true);
    processWithAI(query);
  };

  const recalcRecipeForChannel = (channel) => {
    if (!channel) return;

    // Cerchiamo l'ultima query dell'utente nella history
    const lastUserQuery =
      history.length > 0 ? history[history.length - 1].text : "";
    if (!lastUserQuery) return;

    setShowRecipeConfirmModal(false);

    // Costruiamo una nuova query che forza il canale
    const forcedQuery = `${lastUserQuery} su ${channel.domain || channel.label}`;

    // Visualizza immediatamente il gettone IA
    setClassificationLabel("RICETTA");
    setShowClassifyToast(true);

    processWithAI(forcedQuery, {
      forcedRecipeSource: channel,
      skipHistory: false, // Vogliamo che la nuova query appaia in history
    });
  };

  const recalcRecipeForMode = (mode) => {
    const input =
      pendingRecipeAdd?.original_input ||
      (history.length > 0 ? history[history.length - 1].text : "");
    if (!input) return;
    setShowRecipeConfirmModal(false);
    processWithAI(input, { forcedRecipeMode: mode, skipHistory: true });
  };

  const parseQuantityParts = (qty) => {
    const m = String(qty || "").match(/^([\d\.,\/]+)\s*(.*)$/);
    if (m) return { value: m[1], unit: m[2] };
    return { value: qty, unit: "" };
  };

  const authIsPasswordRecovery = authMode === "forgot";
  const authRecoveryNeedsCode = authResetPhase === "confirm";
  const barcodeFormatLabel = (fmt) => {
    const normalized = normalizeBarcodeFormatValue(fmt);
    if (!normalized) return "Sconosciuto";
    return normalized
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };
  const modalTopIconButtonClass =
    "p-2 hover:bg-slate-100 rounded-full transition-colors";

  const handleClearBoughtItems = () => {
    setConfirmConfig({
      show: true,
      title: "Pulisci Presi?",
      message: "Vuoi rimuovere tutti i prodotti già acquistati dalla lista?",
      danger: true,
      onConfirm: () => {
        clearBoughtItems();
        setConfirmConfig({ show: false });
      },
    });
  };

  const handleClearAllItems = () => {
    setConfirmConfig({
      show: true,
      title: "Svuota Tutto?",
      message:
        "Sei sicuro di voler eliminare TUTTI i prodotti dalla lista? Questa azione non può essere annullata.",
      danger: true,
      onConfirm: () => {
        clearAllItems();
        setConfirmConfig({ show: false });
      },
    });
  };

  // Priorità assoluta: Splash screen
  if (showSplash) {
    return (
      <FeedbackOverlay
        showSplash={true}
        closeSplash={closeSplash}
        aiEnabled={aiEnabled}
        VERSIONE_CHEF_SPESA={VERSIONE_CHEF_SPESA}
      />
    );
  }

  const showAiLoadingModal = isLoading || showClassifyToast;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header
        isOffline={!appIsOnline}
        shoppingListViewMode={shoppingListViewMode}
        setShoppingListViewMode={setShoppingListViewMode}
        hideBought={hideBought}
        setHideBought={setHideBought}
        toggleGlobalCollapse={toggleGlobalCollapse}
        areAllCollapsed={areAllCollapsed}
        clearMode={clearMode}
        setClearMode={setClearMode}
        clearListBought={handleClearBoughtItems}
        clearListAll={handleClearAllItems}
        viewMenuOpen={viewMenuOpen}
        setViewMenuOpen={setViewMenuOpen}
        openShoppingStoreModal={openShoppingStoreModal}
        openActiveCardsModal={() => setShowActiveCardsModal(true)}
        selectedLoyaltyStore={selectedLoyaltyStore}
        selectedLoyaltyStoreLabel={selectedLoyaltyStoreLabel}
        activeShoppingStoreLabel={activeShoppingStoreLabel}
        exportMenuOpen={exportMenuOpen}
        setExportMenuOpen={setExportMenuOpen}
        exportListAsText={copyList}
        shareListAsText={shareList}
        requestAiToggle={requestAiToggle}
        aiLockedByPlan={aiLockedByPlan}
        aiEnabled={aiEnabled}
        showAuthMenu={showAuthMenu}
        setShowAuthMenu={setShowAuthMenu}
        authMenuRef={authMenuRef}
        openLicenseStatusModal={() => setShowLicenseStatusModal(true)}
        openBackupRestoreModal={() => setShowBackupRestoreModal(true)}
        handleAuthLogout={() => {
          setShowAuthMenu(false);
          setShowLicenseStatusModal(false);
          logout();
        }}
        isListInteractionMode={isListInteractionMode}
        helpDoc={helpDoc}
        openModalHelp={openModalHelp}
        openPresentationModal={openPresentationModal}
        VERSIONE_CHEF_SPESA={VERSIONE_CHEF_SPESA}
        licenseCompactLabel={licenseCompactLabel}
        authSession={authSession}
        getLicensePlanStatus={getLicensePlanStatus}
        licenseStatus={licenseStatus}
        settingsMenuOpen={settingsMenuOpen}
        setSettingsMenuOpen={setSettingsMenuOpen}
        setShowSettings={setSettingsOpen}
        setShowHistory={setShowHistory}
        setShowPricesModal={setShowPricesModal}
        setPricesModalCaller={setPricesModalCaller}
        setProductManagerOpen={setProductManagerOpen}
        setCategoryManagerOpen={setCategoryManagerOpen}
        openStoreManagerFromProductStore={(mode) => {
          if (mode === "store") {
            openShoppingStoreModal(true);
          } else {
            setStoreManagerOpen(true);
            if (mode) setStoreManagerMode(mode);
          }
        }}
        setShowAppearanceSettings={setShowAppearanceSettings}
        setShowAiSettings={setShowAiSettings}
        setShowEconomicoModal={setShowEconomicoModal}
        setShowArchivioRicetteModal={setShowArchivioRicetteModal}
        onShowNotifications={() => setShowNotificationsHistory(true)}
        onShowAiLog={() => {
          setAiDiagnosticsRefreshToken((token) => token + 1);
          setShowAiDiagnosticsModal(true);
        }}
        onShowApiKeyGuide={() => setShowApiKeyGuide(true)}
        showAiLoadingModal={showAiLoadingModal}
        toggleExpandedActiveBarcode={toggleExpandedActiveBarcode}
        barcodeToSvgDataUrl={barcodeToSvgDataUrl}
      />
      <div className="max-w-md mx-auto w-full box-border px-4 pt-0 main-container flex flex-col">
        {/* HelpOverlay viene spostato in fondo per layering corretto */}
        <OfflineBanner
          appIsOnline={appIsOnline}
          hideOfflineBanner={hideOfflineBanner}
          setHideOfflineBanner={setHideOfflineBanner}
          handleOfflineBannerTap={handleOfflineBannerTap}
        />

        <ProductList
          groupedItems={groupedItems}
          collapsedCats={collapsedCats}
          setCollapsedCats={setCollapsedCats}
          onDropCategory={onDropCategory}
          onDragOverCategory={onDragOverCategory}
          onDragStartItem={onDragStartItem}
          openListItemEditModal={openListItemEditModal}
          handleListItemTouchEnd={handleListItemTouchEnd}
          setItems={setItems}
          shoppingListViewMode={shoppingListViewMode}
          isListInteractionMode={isListInteractionMode}
          flashBoughtIds={flashBoughtIds}
          openVisibleListItemDeleteModal={openVisibleListItemDeleteModal}
          getListItemDisplayName={getListItemDisplayName}
          getListItemBaseName={getListItemBaseName}
          getPriceHistoryForProduct={(name, mode) =>
            getPriceHistoryForProduct(name, productPriceHistoryIndex, mode)
          }
          recipeIndexMap={recipeIndexMap}
          recipeTitleMap={recipeTitleMap}
          aiEnabled={aiEnabled}
          showSocial={showSocial}
          setSelectedProductPriceMatchMode={setSelectedProductPriceMatchMode}
          setSelectedProductPriceName={setSelectedProductPriceName}
          setShowProductPriceModal={setShowProductPriceModal}
          openProductPhotosModal={openProductPhotosModal}
          forgetCategory={forgetCategory}
          aiRecipes={activeRecipes}
          toggleAllCategories={toggleGlobalCollapse}
          showDepartmentIcons={showDepartmentIcons}
          userCategories={userCategories}
        >
          <WaitingList
            showSocial={showSocial}
            aiRecipes={activeRecipes}
            items={items}
            getListItemDisplayName={getListItemDisplayName}
            setSocialDeleteData={setSocialDeleteData}
            setShowSocialDeleteModal={setShowSocialDeleteModal}
            getRecipeExternalUrl={getRecipeExternalUrl}
            getRecipePlatformLabel={getRecipePlatformLabel}
            setSelectedAiRecipe={(recipe) => {
              setPendingRecipeAdd({
                source_note: "",
                recipes: [
                  {
                    title: recipe.title,
                    full_text: recipe.full_text,
                    platform: recipe.source,
                    social_links: recipe.links,
                  },
                ],
                add: [],
              });
              setShowRecipeConfirmModal(true);
            }}
          />
        </ProductList>
      </div>

      <InputArea
        shoppingListViewMode={shoppingListViewMode}
        isLoading={isLoading}
        aiEnabled={aiEnabled}
        identifyProductFromPhoto={identifyProductFromPhoto}
        textInput={textInput}
        setTextInput={setTextInput}
        processWithAI={processWithAI}
        openShoppingStoreModal={openShoppingStoreModal}
        activeShoppingStoreLabel={activeShoppingStoreLabel}
        activeShoppingStoreDistanceLabel={activeShoppingStoreDistanceLabel}
        activeShoppingStore={activeShoppingStore}
        shoppingAutoMinStores={shoppingAutoMinStores}
        setShowActiveCardsModal={setShowActiveCardsModal}
        localProducts={localProducts}
        autoSubmitVoice={autoSubmitVoice}
        suggestionDuration={suggestionDuration}
      />

      {/* Portals and Modals Area */}
      {!showSplash && (
        <AuthGate
          authCheckingSession={authCheckingSession}
          mustAuthGate={mustAuthGate}
          appIsOnline={appIsOnline}
          handleAuthSubmit={handleAuthSubmit}
          authMode={authMode}
          authIsPasswordRecovery={authIsPasswordRecovery}
          authRecoveryNeedsCode={authRecoveryNeedsCode}
          licenseStatus={licenseStatus}
          authEmail={authEmail}
          setAuthEmail={setAuthEmail}
          authResetCode={authResetCode}
          setAuthResetCode={setAuthResetCode}
          authPasswordVisible={authPasswordVisible}
          authPassword={authPassword}
          setAuthPassword={setAuthPassword}
          setAuthPasswordVisible={setAuthPasswordVisible}
          authRememberMe={authRememberMe}
          setAuthRememberMe={setAuthRememberMe}
          authInfo={authInfo}
          authError={authError}
          authLoading={authLoading}
          setAuthMode={setAuthMode}
          setAuthError={setAuthError}
          setAuthInfo={setAuthInfo}
          resetAuthRecoveryState={resetAuthRecoveryState}
          setAuthResetPhase={setAuthResetPhase}
          handlePurchaseBasePlan={handlePurchaseBasePlan}
          purchaseLoading={purchaseLoading}
        />
      )}

      <DeleteModal
        visibleListItemToDelete={visibleListItemToDelete}
        getListItemDisplayName={getListItemDisplayName}
        confirmVisibleListItemDelete={confirmVisibleListItemDelete}
        closeVisibleListItemDeleteModal={closeVisibleListItemDeleteModal}
      />

      <ListItemEditModal
        showListItemEditModal={showListItemEditModal}
        renderModalCloseButton={renderModalCloseButton}
        closeListItemEditModal={closeListItemEditModal}
        listItemEditNameDraft={listItemEditNameDraft}
        setListItemEditNameDraft={setListItemEditNameDraft}
        listItemEditNoteDraft={listItemEditNoteDraft}
        setListItemEditNoteDraft={setListItemEditNoteDraft}
        saveListItemEdit={saveListItemEdit}
      />

      <CategoryWizardModal
        categoryWizardOpen={categoryWizardOpen}
        categoryOptions={categoryOptions}
        pendingCategoryItems={pendingCategoryItems}
        currentPendingIndex={currentPendingIndex}
        normalizeListItemIdentity={normalizeListItemIdentity}
        addPendingItemWithCategory={addPendingItemWithCategory}
      />

      <ChangelogModal
        changelogOpen={changelogOpen}
        setChangelogOpen={setChangelogOpen}
        renderModalCloseButton={renderModalCloseButton}
      />

      <NotificationModal
        show={showNotification}
        setShow={setShowNotification}
        notification={notification}
        onDismiss={dismissNotification}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
      />

      <NotificationsHistoryModal
        show={showNotificationsHistory}
        onClose={() => setShowNotificationsHistory(false)}
        notifications={allNotifications}
        lastSeenId={lastSeenId}
        onSelectNotification={(notif) => {
          setShowNotificationsHistory(false);
          showSpecificNotification(notif);
        }}
        onDeleteNotification={deleteNotification}
        renderModalCloseButton={renderModalCloseButton}
      />

      <KeysModal
        renderModalStandardCloseButton={renderModalCloseButton}
        showSettings={settingsOpen}
        setShowSettings={setSettingsOpen}
        showHistory={showHistory}
        setShowHistory={setShowHistory}
        showProductStoreSettings={showProductStoreSettings}
        setShowProductStoreSettings={setShowProductStoreSettings}
        showAppearanceSettings={showAppearanceSettings}
        setShowAppearanceSettings={setShowAppearanceSettings}
        showAiSettings={showAiSettings}
        setShowAiSettings={setShowAiSettings}
        setShowPricesModal={setShowPricesModal}
        setPricesModalCaller={setPricesModalCaller}
        modalTopIconButtonClass={modalTopIconButtonClass}
        renderModalHelpButton={renderModalHelpButton}
        fontSize={fontSize}
        setFontSize={setFontSize}
        clampFontSize={clampFontSize}
        watermarkIntensity={watermarkIntensity}
        setWatermarkIntensity={setWatermarkIntensity}
        clampWatermarkIntensity={clampWatermarkIntensity}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        accentColor={accentColor}
        setAccentColor={setAccentColor}
        suggestionDuration={suggestionDuration}
        setSuggestionDuration={setSuggestionDuration}
        clampSuggestionDuration={clampSuggestionDuration}
        autoSubmitVoice={autoSubmitVoice}
        setAutoSubmitVoice={setAutoSubmitVoice}
        showDepartmentIcons={showDepartmentIcons}
        setShowDepartmentIcons={setShowDepartmentIcons}
        autoCheckPhoto={autoCheckPhoto}
        setAutoCheckPhoto={setAutoCheckPhoto}
        aiEnabled={aiEnabled}
        recipeMode={recipeMode}
        setRecipeMode={setRecipeMode}
        showSocial={showSocial}
        setShowSocial={setShowSocial}
        enableInstagram={enableInstagram}
        setEnableInstagram={setEnableInstagram}
        enableTiktok={enableTiktok}
        setEnableTiktok={setEnableTiktok}
        enableFacebook={enableFacebook}
        setEnableFacebook={setEnableFacebook}
        enablePinterest={enablePinterest}
        setEnablePinterest={setEnablePinterest}
        recipeChannels={recipeChannels}
        setRecipeChannels={setRecipeChannels}
        DEFAULT_CHANNELS={DEFAULT_CHANNELS}
        setShowChannelsModal={(val) => {
          if (val) setSettingsOpen(false);
          setShowChannelsModal(val);
        }}
        showGenericResponses={showGenericResponses}
        setShowGenericResponses={setShowGenericResponses}
        genericResponseMode={genericResponseMode}
        setGenericResponseMode={setGenericResponseMode}
        openExternalDocument={openExternalDocument}
        PRIVACY_POLICY_URL={PRIVACY_POLICY_URL}
        CAMERA_NOTICE_URL={CAMERA_NOTICE_URL}
        openProductManagerFromProductStore={() => {
          setSettingsOpen(false);
          setProductManagerOpen(true);
        }}
        setShowCategoryManager={(val) => {
          if (val) setSettingsOpen(false);
          setCategoryManagerOpen(val);
        }}
        openStoreManagerFromProductStore={(mode) => {
          setSettingsOpen(false);
          setStoreManagerOpen(true);
          if (mode) setStoreManagerMode(mode);
        }}
        setShowArchivioRicetteModal={(val) => {
          if (val) setSettingsOpen(false);
          setShowArchivioRicetteModal(val);
        }}
        lotteryNumber={lotteryNumber}
        setLotteryNumber={setLotteryNumber}
        taxCode={taxCode}
        setTaxCode={setTaxCode}
        setSettingsCallerSection={setSettingsCallerSection}
        apiKey={apiKey}
        setApiKey={setApiKey}
        history={history}
        setHistory={setHistory}
        setTextInput={setTextInput}
        processWithAI={processWithAI}
        onShowAiLog={() => {
          setAiDiagnosticsRefreshToken((token) => token + 1);
          setShowAiDiagnosticsModal(true);
        }}
        onShowApiKeyGuide={() => setShowApiKeyGuide(true)}
      />

      <CategoryManagerModal
        showCategoryManager={categoryManagerOpen}
        setShowCategoryManager={setCategoryManagerOpen}
        renderModalCloseButton={renderModalCloseButton}
        renderModalHelpButton={renderModalHelpButton}
        modalTopIconButtonClass={modalTopIconButtonClass}
        tempCategoryName={tempCategoryName}
        setTempCategoryName={setTempCategoryName}
        tempCategoryIcon={tempCategoryIcon}
        setTempCategoryIcon={setTempCategoryIcon}
        handleAddCategory={handleAddCategory}
        categories={userCategories}
        handleRemoveCategory={handleRemoveCategory}
        handleEditCategory={handleEditCategory}
        isEditing={!!editingCategory}
        setEditingCategory={setEditingCategory}
        setIconWasManuallyEdited={setIconWasManuallyEdited}
        CATEGORIES={effectiveSystemCategories}
      />

      <ProductManagerModal
        showProductManager={productManagerOpen}
        setShowProductManager={setProductManagerOpen}
        renderModalCloseButton={renderModalCloseButton}
        renderModalHelpButton={renderModalHelpButton}
        modalTopIconButtonClass={modalTopIconButtonClass}
        tempProductName={tempProductName}
        setTempProductName={setTempProductName}
        tempProductCategory={tempProductCategory}
        setTempProductCategory={setTempProductCategory}
        handleAddProduct={handleAddProduct}
        products={productLibrary}
        handleRemoveProduct={handleDeleteProductCompletely}
        categories={userCategories}
        CATEGORIES={effectiveSystemCategories}
        aiEnabled={aiEnabled}
        getPriceHistoryForProduct={(name, mode) => getPriceHistoryForProduct(name, productPriceHistoryIndex, mode)}
        setSelectedProductPriceMatchMode={setSelectedProductPriceMatchMode}
        setSelectedProductPriceName={setSelectedProductPriceName}
        setShowProductPriceModal={setShowProductPriceModal}
      />

      <LicenseStatusModal
        showLicenseStatusModal={showLicenseStatusModal}
        setShowLicenseStatusModal={setShowLicenseStatusModal}
        licenseStatus={licenseStatus}
        renderModalCloseButton={renderModalCloseButton}
        AUTH_MVP_CONFIG={AUTH_MVP_CONFIG}
        authSession={authSession}
        buildLicensePlanDisplayLabel={buildLicenseCompactLabel}
        isTrialActiveFromLicense={isTrialActiveFromLicense}
        licenseStatusError={licenseStatusError}
        fetchLicenseStatus={fetchLicenseStatus}
        licenseStatusLoading={licenseStatusLoading}
        handlePurchaseBasePlan={handlePurchaseBasePlan}
        purchaseLoading={purchaseLoading}
        onOpenBackupRestore={() => setShowBackupRestoreModal(true)}
        onShowNotifications={() => setShowNotificationsHistory(true)}
        onShowAiLog={() => {
          setAiDiagnosticsRefreshToken((token) => token + 1);
          setShowAiDiagnosticsModal(true);
        }}
        openExternalDocument={openExternalDocument}
        PRIVACY_POLICY_URL={PRIVACY_POLICY_URL}
        CAMERA_NOTICE_URL={CAMERA_NOTICE_URL}
        AI_POLICY_URL={AI_POLICY_URL}
        ACCOUNT_DELETION_URL={ACCOUNT_DELETION_URL}
      />

      <BackupRestoreModal
        showModal={showBackupRestoreModal}
        setShowModal={setShowBackupRestoreModal}
        authSession={authSession}
        backupSuccess={backupSuccess}
        backupError={backupError}
        restoreError={restoreError}
        performBackup={performBackup}
        backupInProgress={backupInProgress}
        restoreInProgress={restoreInProgress}
        isLoadingBackups={isLoadingBackups}
        backupsList={backupsList}
        setSelectedBackupToRestore={setSelectedBackupToRestore}
        setRestoreError={setRestoreError}
        selectedBackupToRestore={selectedBackupToRestore}
        performRestore={performRestore}
        restoreDebugLog={restoreDebugLog}
        renderModalCloseButton={renderModalCloseButton}
        loadBackupsList={loadBackupsList}
        onOpenLicenseStatus={() => setShowLicenseStatusModal(true)}
      />

      <RenameCategoryModal
        showRenameCatModal={!!renameCategoryTarget}
        catToRename={renameCategoryTarget}
        catRenameDraft={renameCategoryNewName}
        setCatRenameDraft={setRenameCategoryNewName}
        setShowRenameCatModal={(val) => {
          if (!val) setRenameCategoryTarget(null);
        }}
        setCatToRename={setRenameCategoryTarget}
        confirmRenameCategory={confirmRenameCategory}
      />

      <DeleteCategoryConfirmModal
        showDeleteCatModal={!!deleteCategoryTarget}
        catToDelete={deleteCategoryTarget}
        deleteCategory={confirmDeleteCategory}
        setShowDeleteCatModal={(val) => {
          if (!val) setDeleteCategoryTarget(null);
        }}
        setCatToDelete={setDeleteCategoryTarget}
      />

      <StoreDetailModal
        selectedStoreDetail={selectedStoreDetail}
        setSelectedStoreDetail={setSelectedStoreDetail}
        storeManagerMode={storeManagerMode}
        renderModalCloseButton={renderModalCloseButton}
        fidelityFrontInputRef={fidelityFrontInputRef}
        fidelityBackInputRef={fidelityBackInputRef}
        handleFidelityFrontPhoto={handleFidelityFrontPhoto}
        handleFidelityBackPhoto={handleFidelityBackPhoto}
        handleStoreLogoClick={handleStoreLogoClick}
        barcodeFormatLabel={barcodeFormatLabel}
        codePreviewSrcByFormat={codePreviewSrcByFormat}
        normalizeBarcodeFormatValue={normalizeBarcodeFormatValue}
        linkExistingLoyaltyCardToSelectedStore={
          linkExistingLoyaltyCardToSelectedStore
        }
        setStoreToDeleteConfirm={setStoreToDeleteConfirm}
        storeToDeleteConfirm={storeToDeleteConfirm}
        confirmDeleteUserStore={confirmDeleteUserStore}
      />

      <AddLoyaltyCardModal
        showAddLoyaltyCardModal={showAddLoyaltyCardModal}
        registerLoyaltyCustomCardInputRef={registerLoyaltyCustomCardInputRef}
        handleAddCardImageFromUpload={handleAddCardImageFromUpload}
        addCardEditTargetFile={addCardEditTargetFile}
        renderModalCloseButton={renderModalCloseButton}
        setShowAddLoyaltyCardModal={setShowAddLoyaltyCardModal}
        setAddCardEditTargetFile={setAddCardEditTargetFile}
        setNewCardLibraryName={setNewCardLibraryName}
        setNewCardLibraryImageUrl={setNewCardLibraryImageUrl}
        setNewCardLibraryRemoteUrl={setNewCardLibraryRemoteUrl}
        newCardLibraryName={newCardLibraryName}
        openWebLogoSearchForCardName={openWebLogoSearchForCardName}
        newCardLibraryRemoteUrl={newCardLibraryRemoteUrl}
        importCardImageFromRemoteUrl={importCardImageFromRemoteUrl}
        newCardLibraryImageUrl={newCardLibraryImageUrl}
        addCardLibraryEntryFromCurrentInputs={
          addCardLibraryEntryFromCurrentInputs
        }
        removeCardLibraryEntry={removeCardLibraryEntry}
      />

      <LinkCardChoiceModal
        showLinkCardChoiceModal={showLinkCardChoiceModal}
        selectedStoreDetail={selectedStoreDetail}
        closeLinkCardChoiceModal={closeLinkCardChoiceModal}
        linkCardChoiceCandidates={linkCardChoiceCandidates}
        barcodeFormatLabel={barcodeFormatLabel}
        chooseLoyaltyCardForSelectedStore={chooseLoyaltyCardForSelectedStore}
      />

      <SocialDeleteModal
        showSocialDeleteModal={showSocialDeleteModal}
        socialDeleteData={socialDeleteData}
        confirmDeleteSocialSuggestion={confirmDeleteSocialSuggestion}
        setShowSocialDeleteModal={setShowSocialDeleteModal}
        setSocialDeleteData={setSocialDeleteData}
      />

      <AiRecipeModal
        selectedAiRecipe={selectedAiRecipe}
        setSelectedAiRecipe={setSelectedAiRecipe}
        renderModalCloseButton={renderModalCloseButton}
      />

      <RecipeConfirmModal
        showRecipeConfirmModal={showRecipeConfirmModal}
        pendingRecipeAdd={pendingRecipeAdd}
        peopleCount={peopleCount}
        setPeopleCount={setPeopleCount}
        recipeModalContentRef={recipeModalContentRef}
        showExcludeSelect={showExcludeSelect}
        excludedIngredientIndices={excludedIngredientIndices}
        setExcludedIngredientIndices={setExcludedIngredientIndices}
        showIngredientSelect={showIngredientSelect}
        selectedIngredientIndex={selectedIngredientIndex}
        setSelectedIngredientIndex={setSelectedIngredientIndex}
        showQuantitySelect={showQuantitySelect}
        selectedQuantityIndex={selectedQuantityIndex}
        setSelectedQuantityIndex={setSelectedQuantityIndex}
        closeRecipeConfirmModal={closeRecipeConfirmModal}
        confirmRecipeAdd={confirmRecipeAdd}
        toggleIngredientSelect={toggleIngredientSelect}
        toggleQuantitySelect={toggleQuantitySelect}
        togglePeopleInput={togglePeopleInput}
        toggleExcludeSelect={toggleExcludeSelect}
        altIngredientName={altIngredientName}
        setAltIngredientName={setAltIngredientName}
        recalcIngredientsForSubstitution={recalcIngredientsForSubstitution}
        quantityValue={quantityValue}
        setQuantityValue={setQuantityValue}
        quantityUnit={quantityUnit}
        setQuantityUnit={setQuantityUnit}
        recalcIngredientsForQuantity={recalcIngredientsForQuantity}
        showPeopleInput={showPeopleInput}
        setShowPeopleInput={setShowPeopleInput}
        recalcIngredientsForPeople={recalcIngredientsForPeople}
        isLoading={isLoading}
        getRecipePlatformLabel={getRecipePlatformLabel}
        updateAvailable={false}
        recalcRecipeForChannel={recalcRecipeForChannel}
        recalcRecipeForMode={recalcRecipeForMode}
        setTempRecipeData={setTempRecipeData}
        setRecipeTitle={setRecipeTitle}
        setShowSaveConfirmModal={setShowSaveConfirmModal}
        parseQuantityParts={parseQuantityParts}
        selectionMode={selectionMode}
      />

      <PresentationModal
        showPresentationModal={showPresentationModal}
        setShowPresentationModal={setShowPresentationModal}
        presentationMessage={presentationMessage}
        onNextSuggestion={() => updatePresentationMessage(presentationMessage)}
        renderModalCloseButton={renderModalCloseButton}
      />

      <LogoCropModal
        showLogoCropModal={showLogoCropModal}
        closeLogoCropModal={closeLogoCropModal}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
        logoCropPreviewDataUrl={logoCropPreviewDataUrl}
        logoCropZoom={logoCropZoom}
        setLogoCropZoom={setLogoCropZoom}
        logoCropPanX={logoCropPanX}
        setLogoCropPanX={setLogoCropPanX}
        logoCropPanY={logoCropPanY}
        setLogoCropPanY={setLogoCropPanY}
        confirmLogoCropSelection={confirmLogoCropSelection}
      />

      <ArchiveModal
        showArchivioRicetteModal={showArchivioRicetteModal}
        setShowArchivioRicetteModal={setShowArchivioRicetteModal}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
        archivioItems={archivioItems}
        expandedMap={expandedMap}
        setExpandedMap={setExpandedMap}
        handleShareArchivioItem={handleShareArchivioItem}
        handleEditArchivioTitle={handleEditArchivioTitle}
        setArchiveDeleteTarget={setArchiveDeleteTarget}
        archiveEditTarget={archiveEditTarget}
        archiveEditTitleDraft={archiveEditTitleDraft}
        setArchiveEditTarget={setArchiveEditTarget}
        setArchiveEditTitleDraft={setArchiveEditTitleDraft}
        handleConfirmArchiveTitleEdit={handleConfirmArchiveTitleEdit}
        archiveDeleteTarget={archiveDeleteTarget}
        handleDeleteArchivioItem={handleDeleteArchivioItem}
        normalizeListItemIdentity={normalizeListItemIdentity}
        getListItemDisplayName={getListItemDisplayName}
      />

      <ChannelsModal
        showChannelsModal={showChannelsModal}
        setShowChannelsModal={setShowChannelsModal}
        recipeChannels={recipeChannels}
        setRecipeChannels={setRecipeChannels}
        DEFAULT_CHANNELS={DEFAULT_CHANNELS}
        renderModalCloseButton={renderModalCloseButton}
      />

      {/* Mostra la modale IA solo se autenticato (come nel legacy) */}
      {mustAuthGate === false && showModal && (
        <GenericResponseModal
          risposta={modalContent}
          domanda={modalTitle}
          onClose={() => setShowModal(false)}
          onEmptyResponse={showEmptyResponseBadge}
          onSend={async (msg) => {
            setShowModal(false);
            setTextInput(msg);
            await processWithAI(msg, { context: modalContent });
          }}
          setTempAppuntoText={setTempAppuntoText}
          setAppuntoTitle={setAppuntoTitle}
          setShowSaveAppuntoModal={setShowSaveAppuntoModal}
          localProducts={localProducts}
          renderModalCloseButton={renderModalCloseButton}
        />
      )}

      <ErrorModal
        errorModal={errorModal}
        errorModalActionBusy={errorModalActionBusy}
        setErrorModalActionBusy={setErrorModalActionBusy}
        closeErrorModal={closeErrorModal}
      />

      <ActiveCardsModal
        showActiveCardsModal={showActiveCardsModal}
        setShowActiveCardsModal={setShowActiveCardsModal}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
        setExpandedActiveBarcode={setExpandedActiveBarcode}
        activeShoppingStore={activeShoppingStore}
        hasSelectedLoyaltyCard={hasSelectedLoyaltyCard}
        selectableLoyaltyCards={selectableLoyaltyCards}
        setManualActiveCardName={selectLoyaltyCardAndResetStore}
        manualActiveCardName={manualActiveCardName}
        getLoyaltyCardLinkedStoreNames={getLoyaltyCardLinkedStoreNames}
        getLoyaltyCardDisplayLabel={getLoyaltyCardDisplayLabel}
        selectedLoyaltyStore={selectedLoyaltyStore}
        isNoLoyaltyCardSelected={isNoLoyaltyCardSelected}
        selectedLoyaltyStoreLabel={selectedLoyaltyStoreLabel}
        selectedLoyaltyStoreFullLabel={selectedLoyaltyStoreFullLabel}
        codePreviewSrcByFormat={codePreviewSrcByFormat}
        normalizeBarcodeFormatValue={normalizeBarcodeFormatValue}
        toggleExpandedActiveBarcode={toggleExpandedActiveBarcode}
        handleActiveBarcodeTouchEnd={handleActiveBarcodeTouchEnd}
        lotteryNumber={lotteryNumber}
        taxCode={taxCode}
        barcodeToSvgDataUrl={barcodeToSvgDataUrl}
        expandedActiveBarcode={expandedActiveBarcode}
      />

      <SaveAppuntoModal
        showSaveAppuntoModal={showSaveAppuntoModal}
        setShowSaveAppuntoModal={setShowSaveAppuntoModal}
        appuntoTitle={appuntoTitle}
        setAppuntoTitle={setAppuntoTitle}
        saveAppuntoWithTitle={handleSaveAppunto}
        tempAppuntoText={tempAppuntoText}
      />

      <SaveRecipeConfirmModal
        showSaveConfirmModal={showSaveConfirmModal}
        setShowSaveConfirmModal={setShowSaveConfirmModal}
        recipeTitle={recipeTitle}
        setRecipeTitle={setRecipeTitle}
        saveRecipeWithTitle={handleConfirmSaveRecipe}
        tempRecipeData={tempRecipeData}
      />

      <ConfirmDeleteFavoriteStoreModal
        store={showConfirmDeleteFavoriteStore}
        onClose={() => setShowConfirmDeleteFavoriteStore(null)}
        onConfirm={toggleUserStore}
        renderModalCloseButton={renderModalCloseButton}
      />

      {/* ApiKeyGuideModal e AiDiagnosticsModal vengono spostate in fondo per layering corretto */}

      <ShoppingStoreModal
        showShoppingStoreModal={showShoppingStoreModal}
        setShowShoppingStoreModal={setShowShoppingStoreModal}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
        activeShoppingStore={activeShoppingStore}
        setActiveShoppingStore={setActiveShoppingStore}
        shoppingStoreRadiusMeters={shoppingStoreRadiusMeters}
        setShoppingStoreRadiusMeters={setShoppingStoreRadiusMeters}
        loadShoppingNearbyStores={loadShoppingNearbyStores}
        shoppingAutoMinStores={shoppingAutoMinStores}
        isLoadingShoppingStoreOptions={isLoadingShoppingStoreOptions}
        nearbyStoreSortMode={nearbyStoreSortMode}
        setNearbyStoreSortMode={setNearbyStoreSortMode}
        sortedShoppingStoreOptions={sortedShoppingStoreOptions}
        selectShoppingStore={handleSelectShoppingStore}
        shoppingStoreGeoMessage={shoppingStoreGeoMessage}
        toggleFavoriteStore={handleToggleFavoriteStore}
        userStores={userStores}
        selectableLoyaltyCards={selectableLoyaltyCards}
        onOpenLoyaltySelector={handleOpenLoyaltySelectorForStore}
        settingsMode={shoppingStoreSettingsMode}
        aiEnabled={aiEnabled}
      />

      <StoreLoyaltyManagerModal
        showStoreManager={storeManagerOpen && storeManagerMode === "store"}
        setShowStoreManager={(val) => {
          if (!val) {
            if (storeManagerMode === "store") setStoreManagerOpen(false);
          } else {
            setStoreManagerOpen(true);
            setStoreManagerMode("store");
          }
        }}
        showLoyaltyManager={storeManagerOpen && storeManagerMode === "loyalty"}
        setShowLoyaltyManager={(val) => {
          if (!val) {
            if (storeManagerMode === "loyalty") setStoreManagerOpen(false);
          } else {
            setStoreManagerOpen(true);
            setStoreManagerMode("loyalty");
          }
        }}
        renderModalCloseButton={renderModalCloseButton}
        renderModalHelpButton={renderModalHelpButton}
        modalTopIconButtonClass={modalTopIconButtonClass}
        tempStoreName={tempStoreName}
        setTempStoreName={setTempStoreName}
        handleAddStore={handleAddStore}
        stores={userStores}
        handleRemoveStore={handleRemoveStore}
        toggleUserStore={toggleUserStore}
        // Geolocation props for store management
        shoppingNearbyStores={shoppingNearbyStores}
        isLoadingShoppingStoreOptions={isLoadingShoppingStoreOptions}
        loadShoppingNearbyStores={loadShoppingNearbyStores}
        shoppingStoreRadiusMeters={shoppingStoreRadiusMeters}
        setShoppingStoreRadiusMeters={setShoppingStoreRadiusMeters}
        shoppingAutoMinStores={shoppingAutoMinStores}
        shoppingStoreGeoMessage={shoppingStoreGeoMessage}
        selectableLoyaltyCards={selectableLoyaltyCards}
        getLoyaltyCardUsageCount={getLoyaltyCardUsageCount}
        openRegisterLoyaltyCardModal={openRegisterLoyaltyCardModal}
        openEditRegisteredLoyaltyCardModal={openEditRegisteredLoyaltyCardModal}
        setLoyaltyCardToDeleteConfirm={setStoreToDeleteConfirm}
        handleOpenStoreDetail={setSelectedStoreDetail}
        isSelectionMode={!!loyaltySelectorTargetStore}
        loyaltySelectorTargetStore={loyaltySelectorTargetStore}
        selectedLoyaltyCard={loyaltySelectorTargetCard}
        setSelectedLoyaltyCard={setLoyaltySelectorTargetCard}
        onConfirmLoyaltySelection={handleConfirmLoyaltySelection}
      />

      <RegisterLoyaltyCardModal
        showRegisterLoyaltyCardModal={showRegisterLoyaltyCardModal}
        closeRegisterLoyaltyCardModal={closeRegisterLoyaltyCardModal}
        registerLoyaltyCameraInputRef={registerLoyaltyCameraInputRef}
        registerLoyaltyGalleryInputRef={registerLoyaltyGalleryInputRef}
        detectBarcodeForLoyaltyRegistration={
          detectBarcodeForLoyaltyRegistration
        }
        registerLoyaltyEditTargetKey={registerLoyaltyEditTargetKey}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
        showRegisterLoyaltyCardDropdown={showRegisterLoyaltyCardDropdown}
        setShowRegisterLoyaltyCardDropdown={setShowRegisterLoyaltyCardDropdown}
        registerLoyaltyCardFile={registerLoyaltyCardFile}
        setRegisterLoyaltyCardFile={setRegisterLoyaltyCardFile}
        resolvedCardLibraryEntries={resolvedCardLibraryEntries}
        deriveLoyaltyCardNameFromFile={deriveLoyaltyCardNameFromFile}
        openAddLoyaltyCardModal={openAddLoyaltyCardModal}
        openEditCardLibraryModalFromFile={openEditCardLibraryModalFromFile}
        resolveCardLibraryImageSrc={resolveCardLibraryImageSrc}
        registerLoyaltyBarcode={registerLoyaltyBarcode}
        setRegisterLoyaltyBarcode={setRegisterLoyaltyBarcode}
        registerLoyaltyBarcodeFormat={registerLoyaltyBarcodeFormat}
        setRegisterLoyaltyBarcodeFormat={setRegisterLoyaltyBarcodeFormat}
        isDetectingRegisterLoyaltyBarcode={isDetectingRegisterLoyaltyBarcode}
        handleConfirmLoyaltyCardRegistration={
          handleConfirmLoyaltyCardRegistration
        }
      />

      <ConfirmDeleteLoyaltyCardModal
        card={storeToDeleteConfirm}
        onClose={() => setStoreToDeleteConfirm(null)}
        onConfirm={confirmDeleteUserStore}
        renderModalCloseButton={renderModalCloseButton}
      />

      <GenericConfirmModal
        show={confirmConfig.show}
        title={confirmConfig.title}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setConfirmConfig({ ...confirmConfig, show: false })}
        danger={confirmConfig.danger}
      />
      {/* Overlay/modal finali sempre sopra tutto */}
      <HelpOverlay
        helpDoc={helpDoc}
        setHelpDoc={setHelpDoc}
        helpSrc={helpSrc}
        setHelpSrc={setHelpSrc}
        buildLocalHelpUrl={buildLocalHelpUrl}
        handleHelpFrameError={handleHelpFrameError}
      />
      {showApiKeyGuide && (
        <ApiKeyGuideModal
          onClose={() => setShowApiKeyGuide(false)}
          setTempAppuntoText={setTempAppuntoText}
          setAppuntoTitle={setAppuntoTitle}
          setShowSaveAppuntoModal={setShowSaveAppuntoModal}
          renderModalCloseButton={renderModalCloseButton}
        />
      )}
      {showAiDiagnosticsModal && (
        <AiDiagnosticsModal
          onClose={() => setShowAiDiagnosticsModal(false)}
          refreshToken={aiDiagnosticsRefreshToken}
          renderModalCloseButton={renderModalCloseButton}
        />
      )}

      <ReceiptManager
        economico={economico}
        showEconomicoModal={showEconomicoModal}
        setShowEconomicoModal={setShowEconomicoModal}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
        aiEnabled={aiEnabled}
        apiKey={effectiveApiKey}
        userStores={userStores}
        priceRecords={priceRecords}
        setPriceRecords={setPriceRecords}
        formatEuroAmount={formatting.formatEuroAmount}
        showApiKeyGuideModal={() => setShowApiKeyGuide(true)}
        setShowSettings={setSettingsOpen}
        rememberProducts={rememberProducts}
        deleteProductEverywhere={deleteProductFromLibrary}
        deleteReceiptRecord={economico.deleteReceiptRecord}
        receiptPhotoCacheByRecordId={receiptPhotoCacheByRecordId}
        setReceiptPhotoCacheByRecordId={setReceiptPhotoCacheByRecordId}
        deleteReceiptPhotoFromDb={deleteReceiptPhotoFromDb}
        setCopiedProducts={setCopiedProducts}
        showProductPriceModal={showProductPriceModal}
        setShowProductPriceModal={setShowProductPriceModal}
        selectedProductPriceName={selectedProductPriceName}
        selectedProductPriceMatchMode={selectedProductPriceMatchMode}
        setSelectedProductPriceMatchMode={setSelectedProductPriceMatchMode}
        shoppingAutoMinStores={shoppingAutoMinStores}
      />

      <PricesModal
        show={showPricesModal}
        caller={pricesModalCaller}
        setCaller={setPricesModalCaller}
        onClose={() => setShowPricesModal(false)}
        modalTopIconButtonClass={modalTopIconButtonClass}
        aiEnabled={aiEnabled}
        apiKey={apiKey}
        categoryOptions={categoryOptions}
        requestGeminiContent={requestGeminiContent}
        appendAiDiagnosticEntry={appendAiDiagnosticEntry}
        userStores={userStores}
        priceRecords={priceRecords}
        setPriceRecords={setPriceRecords}
        registerProduct={registerProduct}
        activeShoppingStore={activeShoppingStore}
        handleGeminiUiFailure={handleGeminiUiFailure}
        formatEuroAmount={formatEuroAmount}
        renderModalCloseButton={renderModalCloseButton}
        setShowAnalysisResultModal={setShowAnalysisResultModal}
        setAnalysisResultData={setAnalysisResultData}
        isAnalysisModalOpen={showAnalysisResultModal}
        setConfirmConfig={setConfirmConfig}
        setErrorModal={setErrorModal}
      />

      <ReceiptAnalysisResultModal
        show={showAnalysisResultModal}
        onClose={() => setShowAnalysisResultModal(false)}
        data={analysisResultData}
        categoryOptions={categoryOptions}
        userStores={userStores}
        priceRecords={priceRecords}
        registerProduct={registerProduct}
        setPriceRecords={setPriceRecords}
        formatEuroAmount={formatEuroAmount}
        renderModalCloseButton={renderModalCloseButton}
        onPhotoProcessed={() => {
          // Forza un ricaricamento se necessario, o gestito dal padre PricesModal
        }}
        setConfirmConfig={setConfirmConfig}
        setErrorModal={setErrorModal}
      />
      <FeedbackOverlay
        isLoading={isLoading}
        cancelAiProcessing={cancelAiProcessing}
        showClassifyToast={showClassifyToast}
        classificationLabel={classificationLabel}
        showEmptyResponseToast={showEmptyResponseToast}
        showRecipeUpdatedToast={showRecipeUpdatedToast}
        showVisibleRemoveToast={showVisibleRemoveToast}
        visibleRemovedItemName={visibleRemovedItemName}
        showSplash={showSplash}
        closeSplash={closeSplash}
        aiEnabled={aiEnabled}
        VERSIONE_CHEF_SPESA={VERSIONE_CHEF_SPESA}
      />
    </div>
  );
};

export default App;
