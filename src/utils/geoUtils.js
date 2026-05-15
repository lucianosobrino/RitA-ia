import { normalizeStoreEntry } from './storeUtils';

export const haversineDistanceKm = (lat1, lon1, lat2, lon2) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const inferStoreType = (tags = {}) => {
  if (tags.shop === 'supermarket' || tags.brand === 'Conad' || tags.brand === 'Coop') return 'grocery';
  if (tags.shop === 'convenience') return 'convenience';
  if (tags.amenity === 'marketplace') return 'market';
  if (tags.shop === 'greengrocer' || tags.shop === 'vegetables') return 'produce';
  if (tags.shop === 'butcher') return 'butcher';
  if (tags.shop === 'bakery') return 'bakery';
  return 'retail';
};

export const formatOsmAddress = (tags = {}) => {
  const road = tags['addr:street'] || tags.street || tags.road || '';
  const houseNumber = tags['addr:housenumber'] || tags.housenumber || '';
  const city = tags['addr:city'] || tags.city || tags.town || tags.village || '';
  const postcode = tags['addr:postcode'] || tags.postcode || '';

  const parts = [];
  if (road) {
    parts.push(houseNumber ? `${road} ${houseNumber}` : road);
  }
  if (city) {
    parts.push(postcode ? `${postcode} ${city}` : city);
  }

  return parts.join(', ');
};

const reverseGeocodeCache = new Map();

export const reverseGeocodeAddress = async (lat, lon) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return '';
  const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  if (reverseGeocodeCache.has(cacheKey)) return reverseGeocodeCache.get(cacheKey);

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
      { headers: { 'Accept-Language': 'it' } }
    );
    if (!response.ok) return '';
    const data = await response.json();
    const address = data?.display_name || '';
    reverseGeocodeCache.set(cacheKey, address);
    return address;
  } catch (err) {
    return '';
  }
};

export const fetchNearbyStores = async (lat, lon, radiusMeters = 500) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return [];

  const nearbyRadiusMeters = Number.isFinite(Number(radiusMeters))
    ? Math.max(100, Math.round(Number(radiusMeters)))
    : 500;
  const shopTypes =
    "supermarket|convenience|kiosk|greengrocer|butcher|bakery|deli|grocery|seafood|dairy|farm|organic|department_store|mall";

  const overpassQuery = `
[out:json][timeout:25];
(
    node(around:${nearbyRadiusMeters},${lat},${lon})["shop"~"${shopTypes}"];
    way(around:${nearbyRadiusMeters},${lat},${lon})["shop"~"${shopTypes}"];
    relation(around:${nearbyRadiusMeters},${lat},${lon})["shop"~"${shopTypes}"];
    node(around:${nearbyRadiusMeters},${lat},${lon})["amenity"="marketplace"];
    way(around:${nearbyRadiusMeters},${lat},${lon})["amenity"="marketplace"];
    relation(around:${nearbyRadiusMeters},${lat},${lon})["amenity"="marketplace"];
);
out center tags 120;
`;

  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter"
  ];

  let lastError = null;
  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ricerca Overpass fallita su ${url} (${response.status})`);
      }

      const payload = await response.json();
      const elements = Array.isArray(payload?.elements) ? payload.elements : [];
      const dedupe = new Map();

      const normalizedStores = await Promise.all(
        elements.map(async (element) => {
          const tags = element?.tags || {};
          const name = (tags.name || tags.brand || "").toString().trim();
          if (!name) return null;

          const pointLat = Number(element.lat ?? element.center?.lat);
          const pointLon = Number(element.lon ?? element.center?.lon);
          if (!Number.isFinite(pointLat) || !Number.isFinite(pointLon)) return null;

          const distanceKm = haversineDistanceKm(lat, lon, pointLat, pointLon);
          let address = formatOsmAddress(tags);
          if (!address) {
            address = await reverseGeocodeAddress(pointLat, pointLon);
          }
          const fallbackAddress =
            Number.isFinite(pointLat) && Number.isFinite(pointLon)
              ? `Coordinate: ${pointLat.toFixed(5)}, ${pointLon.toFixed(5)}`
              : "Posizione senza indirizzo";
          const resolvedAddress = (address || fallbackAddress).trim();

          const phone = (tags["contact:phone"] || tags.phone || "").toString().trim();
          const logoUrl = (tags.logo || tags.image || tags["brand:logo"] || "").toString().trim();
          const storeType = inferStoreType(tags);

          const normalized = normalizeStoreEntry({
            name,
            address: resolvedAddress,
            phone,
            logo_url: logoUrl,
            distance_km: Number(distanceKm.toFixed(2)),
            store_type: storeType,
            latitude: pointLat,
            longitude: pointLon,
          });
          if (!normalized) return null;
          const normalizeForKey = (value) =>
            String(value || "")
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9]+/g, " ")
              .trim();
          const nameKey = normalizeForKey(normalized.name);
          const addressKey = normalizeForKey(normalized.address);
          const fallbackGeoKey = `${pointLat.toFixed(4)}:${pointLon.toFixed(4)}`;
          const dedupeKey = `${nameKey}|${addressKey || fallbackGeoKey}`;
          return { store: normalized, dedupeKey };
        }),
      );

      normalizedStores.filter(Boolean).forEach((entry) => {
        const normalized = entry.store;
        const key = entry.dedupeKey;
        if (!dedupe.has(key)) {
          dedupe.set(key, normalized);
        }
      });

      return Array.from(dedupe.values());
    } catch (err) {
      console.warn(`[DEBUG] Errore Overpass su ${url}:`, err.message);
      lastError = err;
      // Continua al prossimo endpoint
    }
  }

  throw lastError || new Error("Tutti gli endpoint Overpass sono falliti.");
};

export const sortStoreListByMode = (list, mode) => {
  const next = Array.isArray(list) ? [...list] : [];
  const byName = (a, b) =>
    String(a?.name || "").localeCompare(String(b?.name || ""), "it", {
      sensitivity: "base",
    });

  if (mode === "alphabetical") {
    return next.sort((a, b) => {
      const nameCmp = byName(a, b);
      if (nameCmp !== 0) return nameCmp;
      return String(a?.address || "").localeCompare(String(b?.address || ""), "it", {
        sensitivity: "base",
      });
    });
  }

  return next.sort((a, b) => {
    const dA = Number.isFinite(Number(a?.distanceKm)) ? Number(a.distanceKm) : Number.MAX_SAFE_INTEGER;
    const dB = Number.isFinite(Number(b?.distanceKm)) ? Number(b.distanceKm) : Number.MAX_SAFE_INTEGER;
    if (dA !== dB) return dA - dB;
    return byName(a, b);
  });
};
