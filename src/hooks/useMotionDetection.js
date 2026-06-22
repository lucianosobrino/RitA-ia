import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Rileva automaticamente partenza e parcheggio tramite accelerometro (DeviceMotion API).
 *
 * Direzione 1 – Partenza (mezzo parcheggiato):
 *   EMA > MOTION_THRESHOLD per DEPARTURE_SECONDS → verifica GPS (prossimità + velocità) → onDeparture()
 *   Il GPS viene usato per escludere:
 *   - Spostamento a piedi lontano dal mezzo (fuori dal raggio di prossimità)
 *   - Movimento lento inferiore alla velocità minima (< minSpeedKmh)
 *
 * Direzione 2 – Parcheggio automatico (mezzo in movimento):
 *   EMA < STILL_THRESHOLD per `autoStillSeconds` secondi (dopo moto rilevato) → onAutopark()
 */

const MOTION_THRESHOLD  = 1.2;    // m/s² – sopra questa soglia = "in movimento"
const STILL_THRESHOLD   = 0.5;    // m/s² – sotto questa soglia = "fermo"
const DEPARTURE_SECONDS = 5;      // secondi di moto sostenuto prima della verifica GPS
const COOLDOWN_MS       = 60_000; // cooldown dopo ogni trigger
const EMA_ALPHA         = 0.15;   // smoothing EMA

/** Distanza in metri tra due coordinate (Haversine) */
function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Chiede la posizione GPS con timeout */
function getGpsPosition(timeoutMs = 8000) {
  return new Promise((resolve) => {
    if (!navigator.geolocation) { resolve(null); return; }
    const timer = setTimeout(() => resolve(null), timeoutMs);
    navigator.geolocation.getCurrentPosition(
      (pos) => { clearTimeout(timer); resolve(pos); },
      () => { clearTimeout(timer); resolve(null); },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 10000 }
    );
  });
}

export const useMotionDetection = ({
  enabled,
  mezzoIsParked,
  parkedPosition,          // { lat, lng } dell'ultimo parcheggio
  proximityRadiusMeters = 300,  // raggio entro cui considerare valida la partenza
  minSpeedKmh = 15,        // velocità minima per confermare partenza (km/h)
  onDeparture,
  onAutopark,
  autoStillSeconds = 30,
}) => {
  const [isSupported, setIsSupported] = useState(false);
  const [permissionState, setPermissionState] = useState('unknown');
  const [isDetecting, setIsDetecting] = useState(false);

  const emaRef              = useRef(0);
  const motionStartRef      = useRef(null);
  const stillStartRef       = useRef(null);
  const hasSeenMotionRef    = useRef(false);
  const isVerifyingRef      = useRef(false);   // verifica GPS in corso
  const cooldownDeptRef     = useRef(0);
  const cooldownParkRef     = useRef(0);
  const listenerActiveRef   = useRef(false);

  const enabledRef              = useRef(enabled);
  const mezzoIsParkedRef        = useRef(mezzoIsParked);
  const parkedPositionRef       = useRef(parkedPosition);
  const proximityRadiusRef      = useRef(proximityRadiusMeters);
  const minSpeedRef             = useRef(minSpeedKmh);
  const onDepartureRef          = useRef(onDeparture);
  const onAutoparkRef           = useRef(onAutopark);
  const autoStillSecondsRef     = useRef(autoStillSeconds);

  useEffect(() => { enabledRef.current = enabled; }, [enabled]);
  useEffect(() => { parkedPositionRef.current = parkedPosition; }, [parkedPosition]);
  useEffect(() => { proximityRadiusRef.current = proximityRadiusMeters; }, [proximityRadiusMeters]);
  useEffect(() => { minSpeedRef.current = minSpeedKmh; }, [minSpeedKmh]);
  useEffect(() => { onDepartureRef.current = onDeparture; }, [onDeparture]);
  useEffect(() => { onAutoparkRef.current = onAutopark; }, [onAutopark]);
  useEffect(() => { autoStillSecondsRef.current = autoStillSeconds; }, [autoStillSeconds]);

  useEffect(() => {
    const wasParked = mezzoIsParkedRef.current;
    mezzoIsParkedRef.current = mezzoIsParked;
    if (!wasParked && mezzoIsParked) {
      hasSeenMotionRef.current = false;
      stillStartRef.current = null;
    }
    if (wasParked && !mezzoIsParked) {
      motionStartRef.current = null;
    }
  }, [mezzoIsParked]);

  useEffect(() => {
    setIsSupported(typeof DeviceMotionEvent !== 'undefined');
  }, []);

  /**
   * Verifica GPS: conferma la partenza solo se:
   * 1. Il telefono è ancora vicino al mezzo parcheggiato (< proximityRadius)
   * 2. La velocità GPS supera minSpeedKmh (oppure GPS non disponibile → lascia passare)
   */
  const verifyAndTriggerDeparture = useCallback(async () => {
    if (isVerifyingRef.current) return;
    isVerifyingRef.current = true;

    try {
      const pos = await getGpsPosition();

      if (!pos) {
        // GPS non disponibile: lascia passare (meglio un falso positivo che non rilevare mai)
        onDepartureRef.current?.();
        return;
      }

      const { latitude, longitude, speed } = pos.coords;
      const parked = parkedPositionRef.current;

      // ── Controllo prossimità ──────────────────────────────────────────────
      if (parked?.lat != null && parked?.lng != null) {
        const dist = haversineMeters(latitude, longitude, parked.lat, parked.lng);
        if (dist > proximityRadiusRef.current) {
          // Troppo lontano: l'utente si è già allontanato a piedi, ignora
          console.debug(`[MotionDetection] Partenza ignorata: distanza ${Math.round(dist)}m > ${proximityRadiusRef.current}m`);
          motionStartRef.current = null;
          cooldownDeptRef.current = Date.now() + 30_000; // attendi 30s prima di riprovare
          return;
        }
      }

      // ── Controllo velocità ────────────────────────────────────────────────
      // speed è in m/s (null se non disponibile)
      if (speed !== null && speed !== undefined) {
        const speedKmh = speed * 3.6;
        if (speedKmh < minSpeedRef.current) {
          // Troppo lento: probabilmente a piedi, ignora
          console.debug(`[MotionDetection] Partenza ignorata: velocità ${speedKmh.toFixed(1)} km/h < ${minSpeedRef.current} km/h`);
          motionStartRef.current = null;
          cooldownDeptRef.current = Date.now() + 20_000;
          return;
        }
      }
      // Se speed === null il dispositivo non la fornisce → lascia passare

      onDepartureRef.current?.();
    } finally {
      isVerifyingRef.current = false;
    }
  }, []);

  const handleMotionEvent = useCallback((event) => {
    if (!enabledRef.current) return;

    const acc = event.acceleration;
    let magnitude = 0;
    if (acc && (acc.x !== null || acc.y !== null || acc.z !== null)) {
      const x = acc.x || 0, y = acc.y || 0, z = acc.z || 0;
      magnitude = Math.sqrt(x * x + y * y + z * z);
    } else if (event.accelerationIncludingGravity) {
      const ag = event.accelerationIncludingGravity;
      const x = ag.x || 0, y = ag.y || 0, z = ag.z || 0;
      magnitude = Math.abs(Math.sqrt(x * x + y * y + z * z) - 9.8);
    }

    emaRef.current = EMA_ALPHA * magnitude + (1 - EMA_ALPHA) * emaRef.current;
    const ema = emaRef.current;
    const now = Date.now();

    if (mezzoIsParkedRef.current) {
      // ── Direzione 1: rileva PARTENZA ─────────────────────────────────────
      if (now < cooldownDeptRef.current || isVerifyingRef.current) return;

      if (ema > MOTION_THRESHOLD) {
        if (motionStartRef.current === null) motionStartRef.current = now;
        else if (now - motionStartRef.current >= DEPARTURE_SECONDS * 1000) {
          motionStartRef.current = null;
          emaRef.current = 0;
          cooldownDeptRef.current = now + COOLDOWN_MS;
          // Verifica GPS prima di confermare la partenza
          verifyAndTriggerDeparture();
        }
      } else {
        motionStartRef.current = null;
      }
    } else {
      // ── Direzione 2: rileva PARCHEGGIO ───────────────────────────────────
      if (now < cooldownParkRef.current) return;

      if (ema > MOTION_THRESHOLD) {
        hasSeenMotionRef.current = true;
        stillStartRef.current = null;
      } else if (ema < STILL_THRESHOLD) {
        if (hasSeenMotionRef.current) {
          if (stillStartRef.current === null) stillStartRef.current = now;
          else if (now - stillStartRef.current >= autoStillSecondsRef.current * 1000) {
            stillStartRef.current = null;
            hasSeenMotionRef.current = false;
            emaRef.current = 0;
            cooldownParkRef.current = now + COOLDOWN_MS;
            onAutoparkRef.current?.();
          }
        }
      } else {
        stillStartRef.current = null;
      }
    }
  }, [verifyAndTriggerDeparture]);

  const startListening = useCallback(() => {
    if (listenerActiveRef.current) return;
    window.addEventListener('devicemotion', handleMotionEvent);
    listenerActiveRef.current = true;
    setIsDetecting(true);
    emaRef.current = 0;
    motionStartRef.current = null;
    stillStartRef.current = null;
    hasSeenMotionRef.current = false;
    isVerifyingRef.current = false;
    cooldownDeptRef.current = 0;
    cooldownParkRef.current = 0;
  }, [handleMotionEvent]);

  const stopListening = useCallback(() => {
    if (!listenerActiveRef.current) return;
    window.removeEventListener('devicemotion', handleMotionEvent);
    listenerActiveRef.current = false;
    setIsDetecting(false);
    emaRef.current = 0;
    motionStartRef.current = null;
    stillStartRef.current = null;
  }, [handleMotionEvent]);

  const requestPermissionAndStart = useCallback(async () => {
    if (!isSupported) return false;
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        setPermissionState('pending');
        const result = await DeviceMotionEvent.requestPermission();
        if (result === 'granted') {
          setPermissionState('granted');
          startListening();
          return true;
        } else {
          setPermissionState('denied');
          return false;
        }
      } catch (e) {
        console.error('[MotionDetection] Errore richiesta permesso:', e);
        setPermissionState('denied');
        return false;
      }
    } else {
      setPermissionState('granted');
      startListening();
      return true;
    }
  }, [isSupported, startListening]);

  useEffect(() => {
    if (!isSupported) return;
    if (enabled) {
      if (typeof DeviceMotionEvent.requestPermission !== 'function') {
        setPermissionState('granted');
        startListening();
      }
    } else {
      stopListening();
    }
    return () => {
      if (listenerActiveRef.current) {
        window.removeEventListener('devicemotion', handleMotionEvent);
        listenerActiveRef.current = false;
      }
    };
  }, [enabled, isSupported, startListening, stopListening, handleMotionEvent]);

  return { isSupported, permissionState, isDetecting, requestPermissionAndStart };
};
