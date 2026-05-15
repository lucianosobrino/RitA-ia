import React from 'react';

const OfflineBanner = ({ appIsOnline, hideOfflineBanner, setHideOfflineBanner, handleOfflineBannerTap }) => {
  if (appIsOnline || hideOfflineBanner) return null;

  return (
    <div
      className="fixed top-2 left-1/2 -translate-x-1/2 z-[calc(var(--z-nav-header,1000000)+100)] w-[calc(100%-1.5rem)] max-w-md p-3 bg-amber-100 border-2 border-amber-400 rounded-lg shadow-lg"
      style={{ top: "var(--lisa-safe-top, 0px)" }}
      onDoubleClick={() => setHideOfflineBanner(true)}
      onTouchEnd={handleOfflineBannerTap}
    >
      <div className="font-black text-sm text-amber-900 text-center">
        ⚠️ OFFLINE - IA Disattivata
      </div>
      <div className="text-[11px] text-amber-800 text-center mt-1">
        Nessuna connessione internet disponibile
      </div>
      <div className="text-[9px] text-amber-700 text-center mt-1 font-black uppercase">
        Doppio tap per nascondere
      </div>
    </div>
  );
};

export default OfflineBanner;
