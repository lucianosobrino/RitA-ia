import { useState, useEffect } from 'react';
import { fetchNearbyStores } from '../utils/geoUtils';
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
  const [isLoadingShoppingStoreOptions, setIsLoadingShoppingStoreOptions] = useState(false);
  const [shoppingNearbyStores, setShoppingNearbyStores] = useState([]);
  const [shoppingStoreGeoMessage, setShoppingStoreGeoMessage] = useState("");
  const [shoppingStoreRadiusMeters, setShoppingStoreRadiusMeters] = useState(() => {
    try {
      const raw = Number(localStorage.getItem("chef_shopping_store_radius_m") || 500);
      return Number.isFinite(raw) ? raw : 500;
    } catch {
      return 500;
    }
  });
  const [shoppingAutoMinStores, setShoppingAutoMinStores] = useState(() => {
    try {
      const raw = Number(localStorage.getItem("chef_shopping_auto_min_stores") || 10);
      if (!Number.isFinite(raw)) return 10;
      return Math.min(50, Math.max(1, Math.round(raw)));
    } catch {
      return 10;
    }
  });
  const [storeSearchRadiusMeters, setStoreSearchRadiusMeters] = useState(() => {
    try {
      const raw = Number(localStorage.getItem("chef_store_search_radius_m") || 1000);
      return [500, 1000, 2000, 5000].includes(raw) ? raw : 1000;
    } catch {
      return 1000;
    }
  });

  useEffect(() => {
    localStorage.setItem("chef_shopping_store_radius_m", String(shoppingStoreRadiusMeters));
  }, [shoppingStoreRadiusMeters]);

  useEffect(() => {
    localStorage.setItem("chef_shopping_auto_min_stores", String(shoppingAutoMinStores));
  }, [shoppingAutoMinStores]);

  useEffect(() => {
    localStorage.setItem("chef_store_search_radius_m", String(storeSearchRadiusMeters));
  }, [storeSearchRadiusMeters]);

  const loadShoppingNearbyStores = async (
    radiusMeters = shoppingStoreRadiusMeters,
    options = {},
  ) => {
    const normalizedRadius = [500, 1000, 2000, 5000].includes(Number(radiusMeters))
      ? Number(radiusMeters)
      : 500;
    const autoExpand = options?.autoExpand === true;
    const minStores = Math.min(
      50,
      Math.max(
        1,
        Number.isFinite(Number(options?.minStores))
          ? Math.round(Number(options.minStores))
          : shoppingAutoMinStores,
      ),
    );
    const radiusSteps = [500, 1000, 2000, 5000];
    setIsLoadingShoppingStoreOptions(true);
    setShoppingNearbyStores([]);
    setShoppingStoreGeoMessage(
      autoExpand
        ? `Ricerca automatica negozi in corso (minimo ${minStores}, da ${(normalizedRadius / 1000).toFixed(1)} km)...`
        : `Ricerca negozi vicini in corso (entro ${(normalizedRadius / 1000).toFixed(1)} km)...`,
    );

    try {
      let lat = NaN;
      let lon = NaN;

      try {
        await ensureGeolocationPermission();
        const pos = await getCurrentPositionAsync();
        lat = Number(pos?.coords?.latitude);
        lon = Number(pos?.coords?.longitude);
      } catch (geoErr) {
        console.warn("[loadShoppingNearbyStores] Errore geolocalizzazione:", geoErr);
      }

      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        setShoppingStoreGeoMessage("Geolocalizzazione non disponibile. Procedo senza posizione.");
        setShoppingNearbyStores([]);
        // Non ritorniamo per permettere al chiamante di proseguire se necessario
        return { lat: null, lon: null, nearby: [], effectiveRadius: normalizedRadius };
      }

      let nearby = [];
      let effectiveRadius = normalizedRadius;

      if (autoExpand) {
        const startIndex = Math.max(0, radiusSteps.findIndex((step) => step >= normalizedRadius));
        for (let idx = startIndex; idx < radiusSteps.length; idx++) {
          const probeRadius = radiusSteps[idx];
          const result = await fetchNearbyStores(lat, lon, probeRadius);
          nearby = result;
          effectiveRadius = probeRadius;
          if (nearby.length >= minStores || idx === radiusSteps.length - 1) break;
        }
      } else {
        nearby = await fetchNearbyStores(lat, lon, normalizedRadius);
      }

      if (effectiveRadius !== shoppingStoreRadiusMeters) {
        setShoppingStoreRadiusMeters(effectiveRadius);
      }
      setShoppingNearbyStores(nearby);
      setShoppingStoreGeoMessage(
        autoExpand
          ? `Geolocalizzazione: ${lat.toFixed(5)}, ${lon.toFixed(5)} · ${nearby.length} negozi trovati entro ${(effectiveRadius / 1000).toFixed(1)} km (minimo richiesto: ${minStores})`
          : `Geolocalizzazione: ${lat.toFixed(5)}, ${lon.toFixed(5)} · ${nearby.length} negozi entro ${(effectiveRadius / 1000).toFixed(1)} km`,
      );
      return { lat, lon, nearby, effectiveRadius };
    } catch (err) {
      if (typeof console !== "undefined" && console.error) {
        console.error("[DEBUG][loadShoppingNearbyStores] Errore ricerca negozi/geoloc:", err);
      }
      if (err?.code === "GEO_PERMISSION_DENIED" || err?.code === 1) {
        setShoppingStoreGeoMessage(
          "Posizione non autorizzata. Puoi comunque usare la modalità neutra.",
        );
      } else {
        setShoppingStoreGeoMessage("Ricerca negozi vicini non disponibile. Puoi usare la modalità neutra.");
      }
      throw err;
    } finally {
      setIsLoadingShoppingStoreOptions(false);
    }
  };

  return {
    isLoadingShoppingStoreOptions,
    shoppingNearbyStores,
    shoppingStoreGeoMessage,
    shoppingStoreRadiusMeters,
    setShoppingStoreRadiusMeters,
    loadShoppingNearbyStores,
    setShoppingStoreGeoMessage,
    setShoppingNearbyStores,
    shoppingAutoMinStores,
    setShoppingAutoMinStores,
    storeSearchRadiusMeters,
    setStoreSearchRadiusMeters
  };
}
