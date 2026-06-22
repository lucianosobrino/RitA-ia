import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useViewport } from "./hooks/useViewport";
import { useGemini } from "./hooks/useGemini";
import { useAiUI } from "./hooks/useAiUI";
import { useAiProcessor } from "./hooks/useAiProcessor";
import { useTextToSpeech } from "./hooks/useTextToSpeech";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { useAssistant } from "./hooks/useAssistant";
import { useGeolocation } from "./hooks/useGeolocation";
import { geocodeAddress } from "./utils/geoUtils";
import { DEFAULT_AI_SYSTEM_PROMPT } from "./utils/aiPrompt";
import { PARKING_APPS } from "./utils/parkingApps";
import { AppLauncher } from '@capacitor/app-launcher';
import * as storage from "./utils/storage";
import { appendAiDiagnosticEntry } from "./utils/aiUtils";
import { useMotionDetection } from "./hooks/useMotionDetection";
import Header from "./components/Header";
import InputArea from "./components/InputArea";
import KeysModal from "./components/modals/KeysModal";
import NotificationModal from "./components/modals/NotificationModal";
import NotificationsHistoryModal from "./components/modals/NotificationsHistoryModal";
import { useNotifications } from "./hooks/useNotifications";
import ErrorModal from "./components/modals/ErrorModal";
import ApiKeyGuideModal from "./components/modals/ApiKeyGuideModal";
import AiDiagnosticsModal from "./components/modals/AiDiagnosticsModal";
import GenericResponseModal from "./components/modals/GenericResponseModal";
import SaveAppuntoModal from "./components/modals/SaveAppuntoModal";
import StopAndGoModal from "./components/modals/StopAndGoModal";
import LegalModal from "./components/modals/LegalModal";
import FeedbackOverlay from "./components/layout/FeedbackOverlay";
import OfflineBanner from "./components/layout/OfflineBanner";
import HelpOverlay from "./components/layout/HelpOverlay";

const App = () => {
  const [appIsOnline, setAppIsOnline] = useState(navigator.onLine);
  const [appVersion, setAppVersion] = useState(window.__RITA_VERSION || "26051813");
  const [isInitialized, setIsInitialized] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showAppearanceSettings, setShowAppearanceSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showMezziSettings, setShowMezziSettings] = useState(false);
  const [showAiSettings, setShowAiSettings] = useState(false);
  const [showBehaviorSettings, setShowBehaviorSettings] = useState(false);
  const [showExternalAppsSettings, setShowExternalAppsSettings] = useState(false);
  
  const [apiKey, setApiKey] = useState("");
  const [mezzi, setMezzi] = useState([]);
  const [defaultMezzoId, setDefaultMezzoId] = useState(null);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [parkingApps, setParkingApps] = useState({});
  const [parkingPreferences, setParkingPreferences] = useState({}); // { "lat,lng": "appId" }

  const [fontSize, setFontSize] = useState(16);
  const [themeMode, setThemeMode] = useState("light");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [autoVoiceResponse, setAutoVoiceResponse] = useState(true);
  const [accentColor, setAccentColor] = useState("blue");
  const [findVehicleMode, setFindVehicleMode] = useState("map"); // "map" | "address"
  const [autoCloseAiResponse, setAutoCloseAiResponse] = useState(false);
  const [autoCloseAiResponseDuration, setAutoCloseAiResponseDuration] = useState(6);
  const [autoSubmitVoice, setAutoSubmitVoice] = useState(true);
  const [voiceSubmitDelay, setVoiceSubmitDelay] = useState(0);
  const [showGenericResponses, setShowGenericResponses] = useState(true);
  const [genericResponseMode, setGenericResponseMode] = useState("normal");
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.05);
  const [autoDetectDeparture, setAutoDetectDeparture] = useState(false);
  const [autoStillSeconds, setAutoStillSeconds] = useState(30);
  
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [history, setHistory] = useState([]);

  const [timerDisplayModes, setTimerDisplayModes] = useState({}); // { mezzoId: 'duration' | 'clock' }
  const [undoDepart, setUndoDepart] = useState(null); // { mezzoId, lastState }
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    const initApp = async () => {
      try {
        // Breve attesa per assicurarsi che Capacitor sia pronto su device
        await new Promise(resolve => setTimeout(resolve, 300));

        const savedApiKey = await storage.getItem("rita_api_key");
        if (savedApiKey) setApiKey(savedApiKey);

        const savedMezzi = await storage.getItem("rita_mezzi");
        if (savedMezzi) {
          try {
            setMezzi(JSON.parse(savedMezzi));
          } catch (e) { console.error("Mezzi parse error", e); }
        }

        const savedDefaultMezzoId = await storage.getItem("rita_default_mezzo_id");
        if (savedDefaultMezzoId) {
          const parsed = parseInt(savedDefaultMezzoId);
          if (!isNaN(parsed)) setDefaultMezzoId(parsed);
        }

        const savedAiEnabled = await storage.getItem("rita_ai_enabled");
        if (savedAiEnabled !== null) setAiEnabled(savedAiEnabled === "1");

        const savedFontSize = await storage.getItem("rita_font_size");
        if (savedFontSize) setFontSize(parseInt(savedFontSize));

        const savedTheme = await storage.getItem("rita_theme_mode");
        if (savedTheme) setThemeMode(savedTheme);

        const savedAutoVoice = await storage.getItem("rita_auto_voice_response");
        if (savedAutoVoice !== null) setAutoVoiceResponse(savedAutoVoice === "true");

        const savedAccent = await storage.getItem("rita_accent_color");
        if (savedAccent) setAccentColor(savedAccent);

        const savedHistory = await storage.getItem("rita_history");
        if (savedHistory) {
          try {
            setHistory(JSON.parse(savedHistory));
          } catch (e) { console.error("History parse error", e); }
        }

        const savedWatermark = await storage.getItem("rita_watermark_opacity");
        if (savedWatermark) setWatermarkOpacity(parseFloat(savedWatermark));

        const savedAutoDetect = await storage.getItem("rita_auto_detect_departure");
        if (savedAutoDetect !== null) setAutoDetectDeparture(savedAutoDetect === "true");

        const savedAutoStill = await storage.getItem("rita_auto_still_seconds");
        if (savedAutoStill) setAutoStillSeconds(parseInt(savedAutoStill) || 30);

        const savedFindMode = await storage.getItem("rita_find_vehicle_mode");
        if (savedFindMode) setFindVehicleMode(savedFindMode);

        const savedAutoClose = await storage.getItem("rita_auto_close_ai_response");
        if (savedAutoClose !== null) setAutoCloseAiResponse(savedAutoClose === "true");

        const savedAutoCloseDuration = await storage.getItem("rita_auto_close_ai_response_duration");
        if (savedAutoCloseDuration) setAutoCloseAiResponseDuration(parseInt(savedAutoCloseDuration));

        const savedAutoSubmitVoice = await storage.getItem("rita_auto_submit_voice");
        if (savedAutoSubmitVoice !== null) setAutoSubmitVoice(savedAutoSubmitVoice === "true");

        const savedVoiceSubmitDelay = await storage.getItem("rita_voice_submit_delay");
        if (savedVoiceSubmitDelay) setVoiceSubmitDelay(parseInt(savedVoiceSubmitDelay));

        const savedTimerModes = await storage.getItem("rita_timer_display_modes");
        if (savedTimerModes) {
          try {
            setTimerDisplayModes(JSON.parse(savedTimerModes));
          } catch (e) { console.error("Timer modes parse error", e); }
        }

        const savedParkingApps = await storage.getItem("rita_parking_apps");
        if (savedParkingApps) {
          try {
            setParkingApps(JSON.parse(savedParkingApps));
          } catch (e) { console.error("Parking apps parse error", e); }
        }

        const savedParkingPrefs = await storage.getItem("rita_parking_preferences");
        if (savedParkingPrefs) {
          try {
            setParkingPreferences(JSON.parse(savedParkingPrefs));
          } catch (e) { console.error("Parking preferences parse error", e); }
        }

        hasLoadedRef.current = true;
        setIsInitialized(true);
      } catch (e) {
        console.error("Initialization error", e);
        setIsInitialized(true);
      }
    };
    initApp();
  }, []);

  useEffect(() => {
    fetch("./versione.txt")
      .then((res) => res.text())
      .then((text) => {
        if (text && text.trim()) setAppVersion(text.trim());
      })
      .catch(() => {});
  }, []);

  const {
    allNotifications,
    notification,
    showNotification,
    setShowNotification,
    dismissNotification,
    deleteNotification,
    lastSeenId,
  } = useNotifications(appIsOnline, appVersion);

  const unreadNotificationsCount = useMemo(() => {
    return allNotifications.filter((n) => n.id > lastSeenId).length;
  }, [allNotifications, lastSeenId]);

  const { speak } = useTextToSpeech();
  const { updatePosition } = useGeolocation();


  const handleUndoDepart = () => {
    if (!undoDepart) return;
    const { mezzoId, lastState } = undoDepart;
    setMezzi(prev => prev.map(m => m.id === mezzoId ? { ...m, ...lastState } : m));
    setUndoDepart(null);
  };

  const toggleParcheggio = async (mezzoId) => {
    setUndoDepart(null);
    const mezzo = mezzi.find(m => m.id === mezzoId);
    if (!mezzo) return;

    const isNowParked = !mezzo.isParked;
    
    if (isNowParked) {
      // Registra posizione parcheggio
      setIsLoading(true);
      const pos = await updatePosition();
      const nowTs = Date.now();
      const timestamp = new Date(nowTs).toLocaleString("it-IT");
      
      let coords = null;
      if (pos && pos.coords) {
        coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      } else {
        setErrorModal({
          show: true,
          title: "Geolocalizzazione fallita",
          message: "Non è stato possibile recuperare la tua posizione GPS. Il parcheggio è stato registrato senza coordinate. Verifica di avere il GPS attivo e i permessi concessi."
        });
      }

      setMezzi(prev => prev.map(m => {
        if (m.id === mezzoId) {
          const history = m.history || [];
          return {
            ...m,
            isParked: true,
            lastPos: coords || m.lastPos,
            lastUpdate: timestamp,
            lastUpdateTs: nowTs,
            history: [{ type: 'parcheggio', coords, ts: timestamp }, ...history].slice(0, 50)
          };
        }
        return m;
      }));
      setIsLoading(false);
    } else {
      // Fine parcheggio
      const timestamp = new Date().toLocaleString("it-IT");
      const mezzoPrimaDelReset = mezzo;
      
      setMezzi(prev => prev.map(m => {
        if (m.id === mezzoId) {
          const history = m.history || [];
          return {
            ...m,
            isParked: false,
            lastUpdateTs: null,
            fotoPromemoria: null,
            alarmTs: null,
            history: [{ type: 'partenza', ts: timestamp }, ...history].slice(0, 50)
          };
        }
        return m;
      }));
      
      setUndoDepart({ 
        mezzoId, 
        lastState: { 
          isParked: true, 
          lastUpdateTs: mezzoPrimaDelReset.lastUpdateTs, 
          lastPos: mezzoPrimaDelReset.lastPos,
          fotoPromemoria: mezzoPrimaDelReset.fotoPromemoria,
          alarmTs: mezzoPrimaDelReset.alarmTs
        } 
      });
      
      // Auto-hide undo after 60 seconds
      setTimeout(() => setUndoDepart(prev => (prev?.mezzoId === mezzoId ? null : prev)), 60000);
    }
  };

  const handleParcheggioManuale = async (mezzoId) => {
    const address = window.prompt("Inserisci l'indirizzo del parcheggio:");
    if (!address) return;

    setIsLoading(true);
    const result = await geocodeAddress(address);
    if (result) {
      const { lat, lng } = result;
      const nowTs = Date.now();
      const timestamp = new Date(nowTs).toLocaleString("it-IT");
      const coords = { lat, lng };

      setMezzi(prev => prev.map(m => {
        if (m.id === mezzoId) {
          const history = m.history || [];
          return {
            ...m,
            isParked: true,
            lastPos: coords,
            lastUpdate: timestamp,
            lastUpdateTs: nowTs,
            history: [{ type: 'parcheggio_manuale', coords, address, ts: timestamp }, ...history].slice(0, 50)
          };
        }
        return m;
      }));
    } else {
      setErrorModal({
        show: true,
        title: "Errore Geocodifica",
        message: "Non è stato possibile trovare le coordinate per l'indirizzo inserito."
      });
    }
    setIsLoading(false);
  };

  const { requestGeminiContent, aiLastModelRef } = useGemini(apiKey, aiEnabled, appendAiDiagnosticEntry);

  const [errorModal, setErrorModal] = useState({ show: false, title: "", message: "" });
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiModalContent, setAiModalContent] = useState("");
  const [aiModalTitle, setAiModalTitle] = useState("");
  const [aiModalAutoClose, setAiModalAutoClose] = useState(false);
  const [aiModalHideSave, setAiModalHideSave] = useState(false);
  const [stopAndGoMezzo, setStopAndGoMezzo] = useState(null);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showApiKeyGuide, setShowApiKeyGuide] = useState(false);
  const [showSaveAppuntoModal, setShowSaveAppuntoModal] = useState(false);
  const [appuntoTitle, setAppuntoTitle] = useState("");
  const [tempAppuntoText, setTempAppuntoText] = useState("");
  const [showEmptyResponseToast, setShowEmptyResponseToast] = useState(false);
  const [showAiDiagnosticsModal, setShowAiDiagnosticsModal] = useState(false);
  const [showNotificationsHistory, setShowNotificationsHistory] = useState(false);
  const [photoViewer, setPhotoViewer] = useState({ show: false, url: "", mezzoId: null });
  const [now, setNow] = useState(Date.now());
  const [alarmModal, setAlarmModal] = useState({ show: false, mezzoId: null });
  const [customAlarmTime, setCustomAlarmTime] = useState("");
  const [alarmAnticipo, setAlarmAnticipo] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Alarm Check Logic
  useEffect(() => {
    mezzi.forEach(mezzo => {
      if (mezzo.alarmTs && now >= mezzo.alarmTs) {
        // Trigger Alarm
        const message = `SVEGLIA PARCHEGGIO: ${mezzo.modello}\nIl tempo impostato è scaduto!`;
        
        // Browser Alert (standard fallback)
        alert(message);

        // Optional: Capacitor Local Notification would go here if plugin was configured
        
        // Reset alarm for this mezzo
        setMezzi(prev => prev.map(m => m.id === mezzo.id ? { ...m, alarmTs: null, alarmCustomTime: "", alarmAnticipo: 0 } : m));
      }
    });
  }, [now, mezzi]);

  const toggleTimerMode = (mezzoId) => {
    setTimerDisplayModes(prev => ({
      ...prev,
      [mezzoId]: prev[mezzoId] === 'clock' ? 'duration' : 'clock'
    }));
  };

  const formatDuration = (ms) => {
    if (!ms || ms < 0) return "0 sec";
    const totalSec = Math.floor(ms / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;

    if (d > 0) return `${d}g ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}min ${s}sec`;
    return `${s} sec`;
  };

  const updateMezzoPhoto = async (mezzoId, fotoUrl) => {
    setIsLoading(true);
    const pos = await updatePosition();
    const timestamp = new Date().toLocaleString("it-IT");
    
    let coords = null;
    if (pos && pos.coords) {
      coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    }
    
    setMezzi(prev => prev.map(m => {
      if (m.id === mezzoId) {
        const history = m.history || [];
        return {
          ...m,
          fotoPromemoria: fotoUrl, // Foto del punto esatto
          lastPos: coords || m.lastPos, // Mantieni vecchia posizione se fallisce la nuova
          lastUpdate: timestamp,
          lastUpdateTs: m.lastUpdateTs || Date.now(),
          history: [{ type: 'foto_promemoria', coords: coords || m.lastPos, ts: timestamp }, ...history].slice(0, 50)
        };
      }
      return m;
    }));
    setIsLoading(false);
  };

  const handleOpenParkingApp = async (appId, pkg) => {
    // TODO: In futuro si potrebbe integrare un'API di copertura (es: Parkopedia o simili)
    // per determinare quale app è effettivamente gestita nella zona specifica.
    // Al momento mostriamo tutte le app selezionate dall'utente nelle impostazioni.
    
    try {
      const { value: installed } = await AppLauncher.canOpenUrl({ url: pkg });
      if (!installed) {
        throw new Error("App not installed");
      }
      await AppLauncher.openUrl({ url: pkg });
    } catch (e) {
      console.error("Errore apertura app", e);
      alert("Non è stato possibile aprire l'app. Potrebbe essere stata disinstallata. Verrà rimossa dalle tue preferenze.");
      
      // Disabilita automaticamente l'app dalle impostazioni
      setParkingApps(prev => ({ ...prev, [appId]: false }));
      
      // Opzionale: rimuovi anche la preferenza di zona se esistente
      // Nota: qui non abbiamo facile accesso a mezzo.lastPos senza passarlo, 
      // ma il disattivare l'app globalmente è già sufficiente.
    }
  };

  const getAreaKey = (coords) => {
    if (!coords || !coords.lat || !coords.lng) return null;
    // Arrotondiamo a 3 decimali (~110 metri) per raggruppare la stessa area
    const lat = parseFloat(coords.lat).toFixed(3);
    const lng = parseFloat(coords.lng).toFixed(3);
    return `${lat},${lng}`;
  };

  const {
    handleGeminiUiFailure,
    showEmptyResponseBadge,
    callGenericFallback,
    showApiKeyGuideModal,
  } = useAiUI({
    apiKey,
    aiEnabled,
    setShowSettings: setSettingsOpen,
    setShowModal: setShowAiModal,
    setShowApiKeyGuide,
    setModalContent: setAiModalContent,
    setModalTitle: setAiModalTitle,
    setErrorModal,
    setShowEmptyResponseToast,
    genericResponseMode,
    showGenericResponses,
    requestGeminiContent,
    aiLastModelRef,
    defaultMezzoId,
  });

  const {
    savePositionFromPhoto,
    processWithAI,
    cancelAiProcessing,
  } = useAiProcessor({
    isLoading,
    setIsLoading,
    setHistory,
    aiEnabled,
    apiKey,
    setTextInput,
    showApiKeyGuideModal,
    setShowSettings: setSettingsOpen,
    requestGeminiContent,
    handleGeminiUiFailure,
    showEmptyResponseBadge,
    callGenericFallback,
    setShowModal: setShowAiModal,
    setModalContent: setAiModalContent,
    setModalTitle: setAiModalTitle,
    setAutoClose: setAiModalAutoClose,
    setHideSaveButton: setAiModalHideSave,
    setErrorModal,
    mezzi,
    toggleParcheggio,
    updateMezzoPhoto,
    autoVoiceResponse,
    speak,
    findVehicleMode,
    appendAiDiagnosticEntry,
    parkingApps,
    handleOpenParkingApp,
    parkingPreferences,
    getAreaKey,
    defaultMezzoId,
  });

  const { speechRecognitionAvailable, toggleSpeechRecording } = useSpeechRecognition({
    setTextInput,
    setIsRecording,
    isRecording,
    autoSubmitVoice,
    voiceSubmitDelay,
    processWithAI
  });

  useAssistant({ speak, toggleSpeechRecording, voiceEnabled });
  useViewport(false);

  // Determina se il mezzo di default è parcheggiato (necessario per attivare la detection)
  const defaultMezzoIsParked = useMemo(() => {
    if (!defaultMezzoId) return false;
    const m = mezzi.find(m => String(m.id) === String(defaultMezzoId));
    return m ? !!m.isParked : false;
  }, [defaultMezzoId, mezzi]);

  const defaultMezzoParkedPosition = useMemo(() => {
    if (!defaultMezzoId) return null;
    const m = mezzi.find(m => String(m.id) === String(defaultMezzoId));
    return m?.lastPos || null;
  }, [defaultMezzoId, mezzi]);

  const { isDetecting: motionDetecting, requestPermissionAndStart: requestMotionPermission } = useMotionDetection({
    enabled: autoDetectDeparture && !!defaultMezzoId,
    mezzoIsParked: defaultMezzoIsParked,
    parkedPosition: defaultMezzoParkedPosition,
    autoStillSeconds,
    onDeparture: useCallback(() => {
      if (defaultMezzoId) {
        const m = mezzi.find(m => String(m.id) === String(defaultMezzoId));
        if (m && m.isParked) toggleParcheggio(m.id);
      }
    }, [defaultMezzoId, mezzi, toggleParcheggio]),
    onAutopark: useCallback(() => {
      if (defaultMezzoId) {
        const m = mezzi.find(m => String(m.id) === String(defaultMezzoId));
        if (m && !m.isParked) toggleParcheggio(m.id);
      }
    }, [defaultMezzoId, mezzi, toggleParcheggio]),
  });

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_api_key", apiKey);
    }
  }, [apiKey, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_ai_enabled", aiEnabled ? "1" : "0");
    }
  }, [aiEnabled, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_font_size", fontSize.toString());
    }
    document.documentElement.style.setProperty("--rita-font-size", `${fontSize}px`);
  }, [fontSize, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_theme_mode", themeMode);
    }
    document.documentElement.setAttribute("data-theme", themeMode);
  }, [themeMode, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_auto_voice_response", autoVoiceResponse.toString());
    }
  }, [autoVoiceResponse, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_accent_color", accentColor);
    }
    document.documentElement.setAttribute("data-accent", accentColor);
  }, [accentColor, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_watermark_opacity", watermarkOpacity.toString());
    }
    document.documentElement.style.setProperty("--rita-watermark-opacity", watermarkOpacity.toString());
  }, [watermarkOpacity, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_history", JSON.stringify(history));
    }
  }, [history, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_mezzi", JSON.stringify(mezzi));
    }
  }, [mezzi, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_default_mezzo_id", defaultMezzoId !== null ? String(defaultMezzoId) : "");
    }
  }, [defaultMezzoId, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_find_vehicle_mode", findVehicleMode);
    }
  }, [findVehicleMode, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_auto_detect_departure", autoDetectDeparture.toString());
    }
  }, [autoDetectDeparture, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_auto_still_seconds", autoStillSeconds.toString());
    }
  }, [autoStillSeconds, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_auto_close_ai_response", autoCloseAiResponse.toString());
    }
  }, [autoCloseAiResponse, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_auto_close_ai_response_duration", autoCloseAiResponseDuration.toString());
    }
  }, [autoCloseAiResponseDuration, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_auto_submit_voice", autoSubmitVoice.toString());
    }
  }, [autoSubmitVoice, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_voice_submit_delay", voiceSubmitDelay.toString());
    }
  }, [voiceSubmitDelay, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_timer_display_modes", JSON.stringify(timerDisplayModes));
    }
  }, [timerDisplayModes, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_parking_apps", JSON.stringify(parkingApps));
    }
  }, [parkingApps, isInitialized]);

  useEffect(() => {
    if (isInitialized && hasLoadedRef.current) {
      storage.setItem("rita_parking_preferences", JSON.stringify(parkingPreferences));
    }
  }, [parkingPreferences, isInitialized]);

  const setMezzoAlarm = (mezzoId, expiryTs, customTime = "", anticipo = 0) => {
    setMezzi(prev => prev.map(m => m.id === mezzoId ? { 
      ...m, 
      alarmTs: expiryTs,
      alarmCustomTime: customTime,
      alarmAnticipo: anticipo
    } : m));
    setAlarmModal({ show: false, mezzoId: null });
  };

  const handleSetCustomAlarm = () => {
    if (!customAlarmTime) return;
    
    const [hours, minutes] = customAlarmTime.split(':').map(Number);
    const targetDate = new Date();
    targetDate.setHours(hours, minutes, 0, 0);
    
    if (targetDate.getTime() <= Date.now()) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    
    const finalTs = targetDate.getTime() - (alarmAnticipo * 60 * 1000);
    setMezzoAlarm(alarmModal.mezzoId, finalTs, customAlarmTime, alarmAnticipo);
    setCustomAlarmTime("");
    setAlarmAnticipo(0);
  };

  useEffect(() => {
    if (alarmModal.show && alarmModal.mezzoId) {
      const mezzo = mezzi.find(m => m.id === alarmModal.mezzoId);
      if (mezzo) {
        setCustomAlarmTime(mezzo.alarmCustomTime || "");
        setAlarmAnticipo(mezzo.alarmAnticipo || 0);
      }
    }
  }, [alarmModal.show, alarmModal.mezzoId, mezzi]);

  const deleteMezzoPhoto = (mezzoId) => {
    setMezzi(prev => prev.map(m => {
      if (m.id === mezzoId) {
        const history = m.history || [];
        return {
          ...m,
          fotoPromemoria: null,
          history: [{ type: 'eliminazione_foto', ts: new Date().toLocaleString("it-IT") }, ...history].slice(0, 50)
        };
      }
      return m;
    }));
    setPhotoViewer({ show: false, url: "", mezzoId: null });
  };

  const openMezzoMaps = (mezzo) => {
    if (!mezzo.lastPos) return;
    const { lat, lng } = mezzo.lastPos;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`;
    window.open(url, "_blank");
  };

  const setAreaPreference = (coords, appId) => {
    const key = getAreaKey(coords);
    if (!key) return;
    setParkingPreferences(prev => ({
      ...prev,
      [key]: appId
    }));
  };

  const removeAreaPreference = (coords) => {
    const key = getAreaKey(coords);
    if (!key) return;
    setParkingPreferences(prev => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const saveAppuntoWithTitle = async (title, text) => {
    if (!text || !title) return;
    const newAppunto = {
      id: Date.now(),
      titolo: title,
      testo: text,
      data: new Date().toLocaleString("it-IT"),
      tipo: "appunto"
    };

    try {
      const value = await storage.getItem("archivio_appunti");
      const currentAppunti = value ? JSON.parse(value) : [];
      const updated = [newAppunto, ...currentAppunti];
      await storage.setItem("archivio_appunti", JSON.stringify(updated));
      
      setAppuntoTitle("");
      setTempAppuntoText("");
    } catch (e) {
      console.error("Errore salvataggio appunto", e);
    }
  };

  const handleAiModalClose = useCallback(() => {
    setShowAiModal(false);
    setAiModalAutoClose(false);
    setAiModalHideSave(false);
  }, []);

  const renderModalCloseButton = (onClick, title = "Chiudi") => (
    <button onClick={onClick} className="absolute top-4 right-4 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg transition-colors z-[110]">
      <span className="text-[11px] font-black uppercase tracking-tight">Chiudi</span>
    </button>
  );

  return (
    <div className="flex flex-col h-full overflow-hidden relative">
      <Header
        isOffline={!appIsOnline}
        requestAiToggle={() => setAiEnabled(!aiEnabled)}
        aiEnabled={aiEnabled}
        unreadNotificationsCount={unreadNotificationsCount}
        onShowNotifications={() => setShowNotificationsHistory(true)}
        setShowSettings={setSettingsOpen}
        setShowMezziSettings={setShowMezziSettings}
        setShowAppearanceSettings={setShowAppearanceSettings}
        setShowExternalAppsSettings={setShowExternalAppsSettings}
        setShowBehaviorSettings={setShowBehaviorSettings}
        setShowAiSettings={setShowAiSettings}
        onShowAiLog={() => setShowAiDiagnosticsModal(true)}
        onShowLegal={() => setShowLegalModal(true)}
        onShowGuide={() => window.open('https://lucianosobrino.github.io/Rita-ia/docs/google-play/user_guide.html', '_blank')}
      />

      <div className="max-w-md mx-auto w-full box-border px-4 pt-0 main-container flex flex-col flex-1 overflow-y-auto relative">
        <div className="rita-watermark-container" />
        <OfflineBanner appIsOnline={appIsOnline} />
        <div className="flex-1 py-4">
          {mezzi.length > 0 ? (
            <div className="grid grid-cols-1 gap-2">
              {mezzi.map((mezzo) => {
                const isParked = mezzo.isParked === true;
                return (
                  <div key={mezzo.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col relative shrink-0">
                    <div className="flex items-stretch h-[88px]">
                      <div className="w-24 bg-slate-100 relative overflow-hidden shrink-0 border-r border-slate-50">
                        <img 
                          key={`${mezzo.id}-${mezzo.fotoUrl || 'none'}`}
                          src={mezzo.fotoUrl || ""} 
                          className="w-full h-full object-cover" 
                          alt={mezzo.modello} 
                          onLoad={(e) => {
                            e.target.style.display = 'block';
                            if (e.target.nextSibling) e.target.nextSibling.style.display = 'none';
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                        <div className="hidden w-full h-full items-center justify-center text-2xl opacity-20 grayscale bg-slate-100">
                          {mezzo.tipo === "moto" ? "🏍️" : mezzo.tipo === "bicicletta" ? "🚲" : "🚗"}
                        </div>
                      </div>
                      
                      <div className="p-3 ml-1 flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <div className="min-w-0">
                            <h3 className="text-[12px] font-black text-slate-800 uppercase italic truncate leading-tight mb-0.5">{mezzo.modello}</h3>
                            {mezzo.targa && (
                              <div className="inline-block px-1.5 py-0.5 bg-slate-50 rounded border border-slate-200">
                                 <span className="text-[8px] font-bold text-slate-500 tracking-widest uppercase">{mezzo.targa}</span>
                              </div>
                            )}
                          </div>
                          <span className="text-[7px] font-black text-slate-300 uppercase tracking-widest shrink-0 bg-slate-50 px-2 py-1 rounded-full border border-slate-100">{mezzo.tipo}</span>
                        </div>

                        <div className="flex items-center justify-between mt-auto pt-1">
                          <div className="flex items-center gap-2">
                             <button 
                              onClick={() => toggleParcheggio(mezzo.id)}
                              className={`rounded-lg transition-all shadow-sm flex items-center justify-center ${isParked ? 'w-8 h-8 bg-emerald-50 text-emerald-600 border border-emerald-100' : 'w-10 h-10 bg-blue-600 text-white shadow-blue-200 scale-110'}`}
                              title={isParked ? "Parti" : "Parcheggia"}
                            >
                              {isParked ? (
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="5" y1="12" x2="19" y2="12"></line>
                                  <polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                              ) : (
                                <span className="text-xl font-black italic">P</span>
                              )}
                            </button>

                            {!isParked && (
                              <button 
                                onClick={() => handleParcheggioManuale(mezzo.id)}
                                className="w-8 h-8 bg-slate-100 text-slate-500 border border-slate-200 rounded-lg shadow-sm flex items-center justify-center active:scale-95 transition-transform"
                                title="Parcheggio manuale (indirizzo)"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                                </svg>
                              </button>
                            )}

                            <button 
                              onClick={() => setStopAndGoMezzo(mezzo)}
                              className="w-8 h-8 bg-slate-100 text-slate-500 border border-slate-200 rounded-lg shadow-sm flex items-center justify-center active:scale-95 transition-transform"
                              title="Cronologia Stop & Go"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                              </svg>
                            </button>

                            {undoDepart?.mezzoId === mezzo.id && (
                              <button 
                                onClick={handleUndoDepart}
                                className="w-8 h-8 bg-amber-500 text-white rounded-lg shadow-sm flex items-center justify-center animate-bounce"
                                title="Annulla partenza"
                              >
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M9 14L4 9l5-5" />
                                  <path d="M20 20v-7a4 4 0 00-4-4H4" />
                                </svg>
                              </button>
                            )}

                            {isParked && (
                              <>
                                <button 
                                  onClick={() => setAlarmModal({ show: true, mezzoId: mezzo.id })}
                                  className={`w-8 h-8 rounded-lg shadow-sm flex items-center justify-center border transition-all ${mezzo.alarmTs ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}
                                  title="Imposta sveglia"
                                >
                                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="12 6 12 12 16 14" />
                                  </svg>
                                </button>

                                <div className="relative w-8 h-8">
                                  <button 
                                    onClick={() => {
                                      if (mezzo.fotoPromemoria) {
                                        setPhotoViewer({ show: true, url: mezzo.fotoPromemoria, mezzoId: mezzo.id });
                                      } else {
                                        document.getElementById(`photo-input-${mezzo.id}`).click();
                                      }
                                    }}
                                    className={`w-8 h-8 rounded-lg shadow-sm flex items-center justify-center border transition-all active:scale-95 ${mezzo.fotoPromemoria ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-100 text-slate-400 border-slate-200'}`}
                                    title={mezzo.fotoPromemoria ? "Vedi foto parcheggio" : "Scatta foto parcheggio"}
                                  >
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                      <circle cx="12" cy="13" r="4" />
                                    </svg>
                                  </button>
                                  {!mezzo.fotoPromemoria && (
                                    <input 
                                      id={`photo-input-${mezzo.id}`}
                                      type="file" 
                                      accept="image/*" 
                                      capture="environment" 
                                      className="hidden" 
                                      onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                          const reader = new FileReader();
                                          reader.onloadend = () => updateMezzoPhoto(mezzo.id, reader.result);
                                          reader.readAsDataURL(file);
                                        }
                                      }} 
                                    />
                                  )}
                                </div>

                                {mezzo.lastPos && (
                                  <button 
                                    onClick={() => openMezzoMaps(mezzo)}
                                    className={`bg-blue-50 text-blue-600 border border-blue-100 rounded-lg shadow-sm flex items-center justify-center transition-all ${isParked ? 'w-10 h-10 scale-110 shadow-blue-100' : 'w-8 h-8'}`}
                                    title="Raggiungi a piedi"
                                  >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                                    </svg>
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                          
                          <div 
                            className="flex flex-col items-end leading-none cursor-pointer select-none active:scale-95 transition-transform"
                            onClick={() => toggleTimerMode(mezzo.id)}
                          >
                            <span className={`text-[9px] font-black uppercase mb-1.5 ${isParked ? 'text-blue-600' : 'text-emerald-500'}`}>
                              {isParked ? '🅿️ Park' : '🏁 IN MOVIMENTO'}
                            </span>
                            {isParked && motionDetecting && String(mezzo.id) === String(defaultMezzoId) && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[7px] font-black uppercase animate-pulse mb-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
                                rilev.
                              </span>
                            )}
                            {isParked && mezzo.lastUpdateTs && (
                              <span className="font-mono font-bold bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 shadow-inner text-center text-[10px] text-slate-500">
                                {timerDisplayModes[mezzo.id] === 'clock' 
                                  ? (() => {
                                      const d = new Date(mezzo.lastUpdateTs);
                                      const day = String(d.getDate()).padStart(2, '0');
                                      const month = String(d.getMonth() + 1).padStart(2, '0');
                                      const year = String(d.getFullYear()).slice(-2);
                                      const hours = String(d.getHours()).padStart(2, '0');
                                      const minutes = String(d.getMinutes()).padStart(2, '0');
                                      return `${day}/${month}/${year} ${hours}:${minutes}`;
                                    })()
                                  : formatDuration(now - mezzo.lastUpdateTs)
                                }
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {isParked && ["auto", "moto", "motociclo"].includes(mezzo.tipo) && PARKING_APPS.some(app => parkingApps[app.id]) && (
                      <div className="px-3 py-2 border-t border-slate-100 bg-slate-50/30 flex flex-wrap items-center gap-2">
                        <div className="w-full flex justify-between items-center mb-1">
                          <span className="text-[7px] font-black uppercase text-slate-400 tracking-widest">Paga Parcheggio:</span>
                          <span className="text-[6px] font-bold text-slate-300 uppercase tracking-tighter">Seleziona APP preferita per questa zona</span>
                        </div>
                        {PARKING_APPS.filter(app => parkingApps[app.id]).map(app => {
                          const areaKey = getAreaKey(mezzo.lastPos);
                          const isPreferred = areaKey && parkingPreferences[areaKey] === app.id;
                          
                          return (
                            <div key={app.id} className="flex items-center gap-1">
                              <button 
                                onClick={() => handleOpenParkingApp(app.id, app.pkg)}
                                className={`h-7 px-2 bg-white border rounded-lg flex items-center gap-1.5 shadow-sm active:scale-95 transition-all ${isPreferred ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/20' : 'border-slate-200 hover:border-blue-200'}`}
                              >
                                <div 
                                  className="w-4 h-4 rounded flex items-center justify-center text-[8px] font-black text-white overflow-hidden bg-white"
                                  style={{ border: `1px solid ${isPreferred ? '#3b82f6' : app.color}` }}
                                >
                                  {app.logo ? (
                                    <img src={app.logo} alt={app.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <span style={{ color: app.color }}>{app.icon}</span>
                                  )}
                                </div>
                                <div className="flex flex-col items-start">
                                  <span className={`text-[9px] font-black uppercase ${isPreferred ? 'text-blue-600' : 'text-slate-600'}`}>{app.name.split(' ')[0]}</span>
                                  {isPreferred && <span className="text-[5px] font-black text-blue-500 uppercase -mt-1 tracking-tighter">Consigliata</span>}
                                </div>
                              </button>
                              <button 
                                onClick={() => isPreferred ? removeAreaPreference(mezzo.lastPos) : setAreaPreference(mezzo.lastPos, app.id)}
                                className={`w-5 h-7 flex items-center justify-center rounded-md transition-colors ${isPreferred ? 'text-blue-500 bg-blue-50' : 'text-slate-300 hover:text-slate-400'}`}
                                title={isPreferred ? "Rimuovi dalle preferite in questa zona" : "Imposta come preferita in questa zona"}
                              >
                                <svg className="w-3 h-3" fill={isPreferred ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                                </svg>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white/5 rounded-3xl p-6 border border-white/10 text-center">
              <h2 className="text-xl font-black uppercase italic italic tracking-tight mb-2">Benvenuto in RitA</h2>
              <p className="text-sm opacity-70 leading-relaxed">
                Ritrova la mia Auto ti aiuta a non dimenticare mai dove hai parcheggiato.
              </p>
            </div>
          )}
        </div>
      </div>

      <InputArea
        isLoading={isLoading}
        aiEnabled={aiEnabled}
        savePositionFromPhoto={savePositionFromPhoto}
        textInput={textInput}
        setTextInput={setTextInput}
        processWithAI={processWithAI}
        isRecording={isRecording}
        setIsRecording={setIsRecording}
        speechRecognitionAvailable={speechRecognitionAvailable}
        toggleSpeechRecording={toggleSpeechRecording}
      />

      <KeysModal
        showSettings={settingsOpen}
        setShowSettings={setSettingsOpen}
        showHistory={showHistory}
        setShowHistory={setShowHistory}
        showMezziSettings={showMezziSettings}
        setShowMezziSettings={setShowMezziSettings}
        showBehaviorSettings={showBehaviorSettings}
        setShowBehaviorSettings={setShowBehaviorSettings}
        showAppearanceSettings={showAppearanceSettings}
        setShowAppearanceSettings={setShowAppearanceSettings}
        showAiSettings={showAiSettings}
        setShowAiSettings={setShowAiSettings}
        showExternalAppsSettings={showExternalAppsSettings}
        setShowExternalAppsSettings={setShowExternalAppsSettings}
        parkingApps={parkingApps}
        setParkingApps={setParkingApps}
        mezzi={mezzi}
        setMezzi={setMezzi}
        defaultMezzoId={defaultMezzoId}
        setDefaultMezzoId={setDefaultMezzoId}
        fontSize={fontSize}
        setFontSize={setFontSize}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        accentColor={accentColor}
        setAccentColor={setAccentColor}
        findVehicleMode={findVehicleMode}
        setFindVehicleMode={setFindVehicleMode}
        autoCloseAiResponse={autoCloseAiResponse}
        setAutoCloseAiResponse={setAutoCloseAiResponse}
        autoCloseAiResponseDuration={autoCloseAiResponseDuration}
        setAutoCloseAiResponseDuration={setAutoCloseAiResponseDuration}
        autoVoiceResponse={autoVoiceResponse}
        setAutoVoiceResponse={setAutoVoiceResponse}
        autoSubmitVoice={autoSubmitVoice}
        setAutoSubmitVoice={setAutoSubmitVoice}
        voiceSubmitDelay={voiceSubmitDelay}
        setVoiceSubmitDelay={setVoiceSubmitDelay}
        watermarkOpacity={watermarkOpacity}
        setWatermarkOpacity={setWatermarkOpacity}
        autoDetectDeparture={autoDetectDeparture}
        setAutoDetectDeparture={setAutoDetectDeparture}
        autoStillSeconds={autoStillSeconds}
        setAutoStillSeconds={setAutoStillSeconds}
        motionDetecting={motionDetecting}
        requestMotionPermission={requestMotionPermission}
        defaultMezzoIsParked={defaultMezzoIsParked}
        aiEnabled={aiEnabled}
        setAiEnabled={setAiEnabled}
        apiKey={apiKey}
        setApiKey={setApiKey}
        onShowApiKeyGuide={() => setShowApiKeyGuide(true)}
        onShowAiLog={() => setShowAiDiagnosticsModal(true)}
        renderModalStandardCloseButton={renderModalCloseButton}
      />

      <NotificationModal
        show={showNotification}
        setShow={setShowNotification}
        notification={notification}
        onDismiss={dismissNotification}
        renderModalCloseButton={renderModalCloseButton}
      />

      <NotificationsHistoryModal
        show={showNotificationsHistory}
        onClose={() => setShowNotificationsHistory(false)}
        notifications={allNotifications}
        lastSeenId={lastSeenId}
        onDeleteNotification={deleteNotification}
        renderModalCloseButton={renderModalCloseButton}
      />

      <GenericResponseModal
        show={showAiModal}
        risposta={aiModalContent}
        domanda={aiModalTitle}
        onClose={handleAiModalClose}
        onSend={(txt) => processWithAI(txt)}
        setTempAppuntoText={setTempAppuntoText}
        setAppuntoTitle={setAppuntoTitle}
        setShowSaveAppuntoModal={setShowSaveAppuntoModal}
        renderModalCloseButton={renderModalCloseButton}
        autoClose={autoCloseAiResponse && (aiModalAutoClose || true)}
        autoCloseDuration={autoCloseAiResponseDuration}
        hideSaveButton={true}
      />

      <ApiKeyGuideModal
        show={showApiKeyGuide}
        onClose={() => setShowApiKeyGuide(false)}
        setTempAppuntoText={setTempAppuntoText}
        setAppuntoTitle={setAppuntoTitle}
        setShowSaveAppuntoModal={setShowSaveAppuntoModal}
        renderModalCloseButton={renderModalCloseButton}
      />

      <SaveAppuntoModal
        showSaveAppuntoModal={showSaveAppuntoModal}
        setShowSaveAppuntoModal={setShowSaveAppuntoModal}
        appuntoTitle={appuntoTitle}
        setAppuntoTitle={setAppuntoTitle}
        saveAppuntoWithTitle={saveAppuntoWithTitle}
        tempAppuntoText={tempAppuntoText}
      />

      <ErrorModal
        errorModal={errorModal}
        closeErrorModal={() => setErrorModal({ show: false, title: "", message: "" })}
      />

      {showAiDiagnosticsModal && (
        <AiDiagnosticsModal
          onClose={() => setShowAiDiagnosticsModal(false)}
          refreshToken={Date.now()}
          renderModalCloseButton={renderModalCloseButton}
        />
      )}

      <FeedbackOverlay
        isLoading={isLoading}
        aiEnabled={aiEnabled}
        VERSIONE_RITA={appVersion}
      />

      {photoViewer.show && createPortal(
        <div className="fixed inset-0 flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-sm animate-in fade-in duration-200" style={{ zIndex: 'var(--z-modal-topmost, 9999999)' }}>
          <div className="relative w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
              <h3 className="text-sm font-black uppercase italic tracking-tight text-slate-800">Foto Parcheggio</h3>
              <button 
                onClick={() => setPhotoViewer({ show: false, url: "", mezzoId: null })}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 active:scale-95 transition-all"
              >
                ✕
              </button>
            </div>
            
            <div className="aspect-[4/3] bg-slate-100 relative">
              <img src={photoViewer.url} className="w-full h-full object-contain" alt="Promemoria parcheggio" />
            </div>

            <div className="p-4 bg-slate-50 flex items-center gap-3">
              <button 
                onClick={() => deleteMezzoPhoto(photoViewer.mezzoId)}
                className="flex-1 py-3 bg-red-50 text-red-600 border border-red-100 rounded-xl font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-red-100 active:scale-95 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M14.74 9l-.34 6m-4.74 0l-.34-6m4.74-3h-1.1c-.28 0-.5.22-.5.5V7h-3v-.5c0-.28-.22-.5-.5-.5H9m4.74 0a1 1 0 00-1-1H10.26a1 1 0 00-1 1" />
                </svg>
                Elimina Foto
              </button>
              
              <button 
                onClick={() => setPhotoViewer({ show: false, url: "", mezzoId: null })}
                className="flex-1 py-3 bg-white text-slate-600 border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-slate-50 active:scale-95 transition-all"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {stopAndGoMezzo && createPortal(
        <StopAndGoModal
          mezzo={stopAndGoMezzo}
          onClose={() => setStopAndGoMezzo(null)}
          renderModalCloseButton={renderModalCloseButton}
        />,
        document.body
      )}

      {showLegalModal && createPortal(
        <LegalModal
          show={showLegalModal}
          onClose={() => setShowLegalModal(false)}
          renderModalCloseButton={renderModalCloseButton}
        />,
        document.body
      )}

      {alarmModal.show && createPortal(
        <div className="fixed inset-0 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
          <div className="bg-white rounded-3xl w-full max-w-xs shadow-2xl overflow-hidden">
            <div className="p-6 text-center border-b border-slate-100">
               <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
               </div>
               <h3 className="text-lg font-black uppercase italic text-slate-800">Sveglia Sosta</h3>
               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Imposta promemoria scadenza</p>
            </div>
            
            <div className="p-4 space-y-4 bg-slate-50">
               {(() => {
                 const mezzo = mezzi.find(m => m.id === alarmModal.mezzoId);
                 if (mezzo?.alarmTs) {
                   const remaining = mezzo.alarmTs - now;
                   return (
                     <div className="bg-amber-100 p-3 rounded-2xl border border-amber-200 text-center animate-pulse">
                        <p className="text-[9px] font-black uppercase text-amber-700 mb-1">Tempo Rimasto</p>
                        <p className="text-lg font-mono font-bold text-amber-900">{formatDuration(remaining)}</p>
                     </div>
                   );
                 }
                 return null;
               })()}

               <div className="grid grid-cols-2 gap-2">
                 {[15, 30, 60, 120].map(mins => (
                   <button 
                    key={mins}
                    onClick={() => setMezzoAlarm(alarmModal.mezzoId, Date.now() + (mins * 60 * 1000))}
                    className="py-3 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 active:scale-95 transition-all shadow-sm"
                   >
                     {mins < 60 ? `+ ${mins} min` : `+ ${mins/60} ore`}
                   </button>
                 ))}
               </div>

               <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                 <div className="flex items-center justify-between gap-2">
                   <div className="flex-1">
                     <label className="text-[9px] font-black uppercase text-slate-400 block mb-1">Orario Preciso</label>
                     <input 
                       type="time" 
                       value={customAlarmTime}
                       onChange={(e) => setCustomAlarmTime(e.target.value)}
                       className="w-full bg-slate-50 border border-slate-100 rounded-lg px-2 py-1.5 text-sm font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-200"
                     />
                   </div>
                   <div className="w-20">
                     <label className="text-[9px] font-black uppercase text-slate-400 block mb-1">Anticipo (min)</label>
                     <input 
                       type="number" 
                       min="0"
                       max="60"
                       value={alarmAnticipo}
                       onChange={(e) => setAlarmAnticipo(parseInt(e.target.value) || 0)}
                       className="w-full bg-slate-50 border border-slate-100 rounded-lg px-2 py-1.5 text-sm font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-200 text-center"
                     />
                   </div>
                 </div>
                 <button 
                   onClick={handleSetCustomAlarm}
                   disabled={!customAlarmTime}
                   className="w-full py-2.5 bg-amber-500 disabled:bg-slate-300 text-white rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all shadow-md shadow-amber-100"
                 >
                   Imposta Orario
                 </button>
               </div>

               <button 
                onClick={() => setMezzoAlarm(alarmModal.mezzoId, null)}
                className="w-full py-3 bg-slate-200 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
               >
                 Rimuovi Sveglia
               </button>
            </div>

            <button 
              onClick={() => {
                setAlarmModal({ show: false, mezzoId: null });
                setCustomAlarmTime("");
                setAlarmAnticipo(0);
              }}
              className="w-full py-4 bg-white text-slate-400 text-xs font-black uppercase tracking-widest border-t border-slate-100"
            >
              Annulla
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default App;
