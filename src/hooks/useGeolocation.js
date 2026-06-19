import { useState } from 'react';
import { isNativeCapacitor } from '../utils/capacitorUtils';

const ensureGeolocationPermission = async () => {
  try {
    if (!isNativeCapacitor() || !window.Capacitor?.Plugins?.Geolocation) {
      return;
    }

    const geolocationPlugin = window.Capacitor.Plugins.Geolocation;

    const hasGrantedPermission = (state) => {
      const locationState = state?.location ?? state?.coarseLocation;
      return locationState === "granted";
    };

    if (geolocationPlugin.checkPermissions) {
      const currentState = await geolocationPlugin.checkPermissions();
      if (hasGrantedPermission(currentState)) return;
    }

    if (geolocationPlugin.requestPermissions) {
      const requestedState = await geolocationPlugin.requestPermissions();
      if (hasGrantedPermission(requestedState)) return;
    }

    const permissionError = new Error("Permesso geolocalizzazione negato");
    permissionError.code = "GEO_PERMISSION_DENIED";
    throw permissionError;
  } catch (err) {
    if (err?.code === "OS-PLUG-GLOC-0003") {
      const permissionError = new Error("Permesso geolocalizzazione negato");
      permissionError.code = "GEO_PERMISSION_DENIED";
      throw permissionError;
    }
    throw err;
  }
};

const getCurrentPositionAsync = () =>
  new Promise((resolve, reject) => {
    if (isNativeCapacitor() && window.Capacitor?.Plugins?.Geolocation?.getCurrentPosition) {
      window.Capacitor.Plugins.Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      })
        .then(resolve)
        .catch(reject);
      return;
    }

    if (!navigator.geolocation) {
      reject(new Error("Geolocalizzazione non supportata"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  });

export function useGeolocation() {
  const [isLoadingPosition, setIsLoadingPosition] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(null);

  const updatePosition = async () => {
    setIsLoadingPosition(true);
    try {
      await ensureGeolocationPermission();
      const pos = await getCurrentPositionAsync();
      setCurrentPosition(pos);
      return pos;
    } catch (err) {
      console.error("Errore geolocalizzazione", err);
      return null;
    } finally {
      setIsLoadingPosition(false);
    }
  };

  return {
    isLoadingPosition,
    currentPosition,
    updatePosition
  };
}
