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

const reverseGeocodeCache = new Map();

export const reverseGeocodeAddress = async (lat, lon) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return '';
  const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  if (reverseGeocodeCache.has(cacheKey)) return reverseGeocodeCache.get(cacheKey);

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
      { 
        headers: { 
          'Accept-Language': 'it',
          'User-Agent': 'RitA-Parking-App'
        } 
      }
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

export const geocodeAddress = async (address) => {
  if (!address) return null;
  
  // Normalizzazione indirizzo per Nominatim
  let query = address.trim();
  
  // Se non contiene "italia", lo aggiungiamo per migliorare la precisione
  if (!query.toLowerCase().includes("italia") && !query.toLowerCase().includes("italy")) {
    query += ", Italia";
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
      { 
        headers: { 
          'Accept-Language': 'it',
          'User-Agent': 'RitA-Parking-App'
        } 
      }
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        display_name: data[0].display_name
      };
    }

    // Fallback: se fallisce, proviamo a rimuovere prefissi comuni che a volte confondono Nominatim
    if (query.toLowerCase().startsWith("via ") || query.toLowerCase().startsWith("viale ") || query.toLowerCase().startsWith("piazza ")) {
      const fallbackQuery = query.split(" ").slice(1).join(" ");
      const fallbackResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fallbackQuery)}&limit=1`,
        { headers: { 'Accept-Language': 'it', 'User-Agent': 'RitA-Parking-App' } }
      );
      const fallbackData = await fallbackResponse.json();
      if (fallbackData && fallbackData.length > 0) {
        return {
          lat: parseFloat(fallbackData[0].lat),
          lng: parseFloat(fallbackData[0].lon),
          display_name: fallbackData[0].display_name
        };
      }
    }

    return null;
  } catch (err) {
    console.error("Geocoding error", err);
    return null;
  }
};
