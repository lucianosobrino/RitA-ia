import React, { useEffect, useRef } from "react";

const StopAndGoModal = ({
  mezzo,
  onClose,
  renderModalCloseButton,
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    if (!mezzo || !mapRef.current) return;

    // Initialize map if not exists
    if (!mapInstance.current && window.L) {
      mapInstance.current = window.L.map(mapRef.current).setView([41.9, 12.5], 6);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapInstance.current);
    }

    const L = window.L;
    if (!L || !mapInstance.current) return;

    const map = mapInstance.current;
    
    // Clear existing markers and lines
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer);
      }
    });

    const movementHistory = (mezzo.history || [])
      .filter(h => ['parcheggio', 'parcheggio_manuale', 'partenza'].includes(h.type));

    const stopPoints = movementHistory
      .filter(h => h.type.includes('parcheggio'))
      .filter(h => h.coords && h.coords.lat && h.coords.lng);

    if (stopPoints.length > 0) {
      const points = stopPoints.map(s => [s.coords.lat, s.coords.lng]);
      
      stopPoints.forEach((stop, index) => {
        const marker = L.marker([stop.coords.lat, stop.coords.lng]).addTo(map);
        marker.bindPopup(`<b>Stop #${stopPoints.length - index}</b><br>${stop.ts}<br>${stop.address || ''}`);
      });

      // Se abbiamo più di un punto, possiamo disegnare una linea (opzionale)
      if (points.length > 1) {
        L.polyline(points, { color: '#3b82f6', weight: 3, opacity: 0.6, dashArray: '5, 10' }).addTo(map);
      }

      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [30, 30] });
    }

    // Refresh map size after a small delay to ensure container is fully rendered
    setTimeout(() => {
        if (mapInstance.current) mapInstance.current.invalidateSize();
    }, 100);

  }, [mezzo]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  if (!mezzo) return null;

  const relevantHistory = (mezzo.history || [])
    .filter(h => ['parcheggio', 'parcheggio_manuale', 'partenza'].includes(h.type));

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative rita-surface bg-white border border-slate-200 rounded-[2.5rem] w-full max-w-xl p-5 sm:p-6 shadow-2xl flex flex-col overflow-visible"
        style={{
          maxHeight: "calc(var(--rita-vh, 100vh) - var(--rita-safe-top, 0px) - 0.75rem)",
        }}
      >
        {typeof renderModalCloseButton === "function" &&
          renderModalCloseButton(onClose, "Chiudi Stop & Go")}

        <div className="flex items-center justify-between mb-4">
          <h3 className="flex-1 text-left ml-4 text-lg font-black text-slate-800 uppercase italic">
            Stop & Go: {mezzo.modello}
          </h3>
        </div>

        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Map Container */}
          <div 
            className="w-full h-48 bg-slate-100 rounded-3xl mb-4 overflow-hidden border border-slate-200 z-0" 
            ref={mapRef} 
            style={{ minHeight: '220px' }}
          ></div>

          <div className="px-4 mb-2">
             <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Cronologia Spostamenti</span>
          </div>

          {/* Log Container */}
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-2 pb-4">
              {relevantHistory.map((h, i) => (
                <div key={i} className={`p-3 rounded-2xl border transition-all ${h.type.includes('parcheggio') ? 'bg-blue-50/50 border-blue-100' : 'bg-emerald-50/50 border-emerald-100'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black uppercase ${h.type.includes('parcheggio') ? 'text-blue-600' : 'text-emerald-600'}`}>
                            {h.type === 'parcheggio' ? '🅿️ Parcheggio' : h.type === 'parcheggio_manuale' ? '📝 Parcheggio Manuale' : '🏁 Partenza'}
                        </span>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-slate-400">{h.ts}</span>
                  </div>
                  {h.address && <div className="text-[11px] text-slate-600 font-medium leading-tight mb-1">{h.address}</div>}
                  {h.coords && (
                    <div className="text-[8px] text-slate-400 font-mono flex gap-2">
                      <span>Lat: {h.coords.lat.toFixed(5)}</span>
                      <span>Lng: {h.coords.lng.toFixed(5)}</span>
                    </div>
                  )}
                </div>
              ))}
              {relevantHistory.length === 0 && (
                <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                  <div className="text-2xl mb-2 opacity-20">📍</div>
                  <div className="text-slate-400 italic text-xs font-medium">
                    Nessun movimento registrato per questo mezzo.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StopAndGoModal;
