import React, { memo } from "react";
import { useAuth, AUTH_MVP_CONFIG } from "../hooks/useAuth";
import { useShoppingList } from "../hooks/useShoppingList";

const Header = memo(
  ({
    isOffline,
    shoppingListViewMode,
    setShoppingListViewMode,
    hideBought,
    setHideBought,
    toggleGlobalCollapse,
    areAllCollapsed,
    clearMode,
    setClearMode,
    clearListBought,
    clearListAll,
    viewMenuOpen,
    setViewMenuOpen,
    openShoppingStoreModal,
    openActiveCardsModal,
    selectedLoyaltyStore,
    activeShoppingStoreLabel,
    selectedLoyaltyStoreLabel,
    exportMenuOpen,
    setExportMenuOpen,
    exportListAsText,
    shareListAsText,
    requestAiToggle,
    aiLockedByPlan,
    aiEnabled,
    showAuthMenu,
    setShowAuthMenu,
    authMenuRef,
    openLicenseStatusModal,
    openBackupRestoreModal,
    handleAuthLogout,
    isListInteractionMode,
    helpDoc,
    openModalHelp,
    openPresentationModal,
    VERSIONE_CHEF_SPESA,
    settingsMenuOpen,
    setSettingsMenuOpen,
    setShowSettings,
    setShowHistory,
    setShowPricesModal,
    setPricesModalCaller,
    setProductManagerOpen,
    setCategoryManagerOpen,
    openStoreManagerFromProductStore,
    setShowAppearanceSettings,
    setShowAiSettings,
    setShowEconomicoModal,
    setShowArchivioRicetteModal,
    onShowNotifications,
    onShowAiLog,
    onShowApiKeyGuide,
    showAiLoadingModal,
    toggleExpandedActiveBarcode,
    barcodeToSvgDataUrl,
  }) => {
    const {
      authSession,
      licenseStatus,
      getLicensePlanStatus,
      buildLicenseCompactLabel,
    } = useAuth();

    const [logoScaleHeight, setLogoScaleHeight] = React.useState("120%");
    const [isTransparentPng, setIsTransparentPng] = React.useState(false);
    const [animateLogo, setAnimateLogo] = React.useState(false);

    React.useEffect(() => {
      if (
        selectedLoyaltyStore?.logoUrl &&
        !/no_card\.(jpg|jpeg)$/i.test(selectedLoyaltyStore.logoUrl)
      ) {
        setIsTransparentPng(/\.png$/i.test(selectedLoyaltyStore.logoUrl));
        setAnimateLogo(false);
        const img = new Image();
        img.onload = () => {
          const ratio = img.width / img.height;
          // Calcolo ingombro verticale dopo rotazione 30°: (w*sin(30) + h*cos(30))
          // sin(30) = 0.5, cos(30) ≈ 0.866
          const verticalFactor = ratio * 0.5 + 0.866;

          // Vogliamo che l'ingombro verticale finale sia circa il 110% dell'header
          let targetScale = 1.1 / verticalFactor;
          targetScale = Math.min(targetScale, 1.4); // Permettiamo una scala leggermente maggiore visto l'angolo minore

          setLogoScaleHeight(`${(targetScale * 100).toFixed(1)}%`);
          // Trigger animation after a small delay to ensure mounting
          setTimeout(() => setAnimateLogo(true), 50);
        };
        img.src = selectedLoyaltyStore.logoUrl;
      } else {
        setLogoScaleHeight("120%");
        setIsTransparentPng(false);
        setAnimateLogo(false);
      }
    }, [selectedLoyaltyStore?.logoUrl]);

    const licenseCompactLabel = buildLicenseCompactLabel();

    const lisaRef = React.useRef(null);
    const menuRef = React.useRef(null);
    const [logoCenterX, setLogoCenterX] = React.useState("25%");

    React.useEffect(() => {
      const updateCenter = () => {
        if (lisaRef.current && menuRef.current) {
          const lisaRect = lisaRef.current.getBoundingClientRect();
          const menuRect = menuRef.current.getBoundingClientRect();
          const headerRect = lisaRef.current
            .closest(".lisa-sticky-header")
            .getBoundingClientRect();

          const midPointPx = (lisaRect.right + menuRect.left) / 2;
          const relativePos =
            ((midPointPx - headerRect.left) / headerRect.width) * 100;
          setLogoCenterX(`${relativePos}%`);
        }
      };

      updateCenter();
      window.addEventListener("resize", updateCenter);
      return () => window.removeEventListener("resize", updateCenter);
    }, [selectedLoyaltyStore?.logoUrl]);

    const authToggleRef = React.useRef(null);
    const clearToggleRef = React.useRef(null);
    const clearMenuRef = React.useRef(null);
    const viewToggleRef = React.useRef(null);
    const viewMenuRef = React.useRef(null);
    const exportToggleRef = React.useRef(null);
    const exportMenuRef = React.useRef(null);
    const settingsToggleRef = React.useRef(null);
    const settingsMenuRef = React.useRef(null);

    const logoTapRef = React.useRef({ ts: 0 });

    const handleLogoTouchEnd = (e) => {
      const now = Date.now();
      const previousTs = logoTapRef.current.ts;
      const isDoubleTap = now - previousTs <= 350;

      if (isDoubleTap) {
        if (e.cancelable) e.preventDefault();
        logoTapRef.current = { ts: 0 };
        if (
          selectedLoyaltyStore?.barcode &&
          selectedLoyaltyStore?.barcodeFormat &&
          barcodeToSvgDataUrl &&
          toggleExpandedActiveBarcode
        ) {
          const src = barcodeToSvgDataUrl(
            selectedLoyaltyStore.barcode,
            selectedLoyaltyStore.barcodeFormat
          );
          toggleExpandedActiveBarcode({
            key: selectedLoyaltyStore.name || "loyalty",
            src,
            title: selectedLoyaltyStore.name,
            barcode: selectedLoyaltyStore.barcode,
            format: selectedLoyaltyStore.barcodeFormat,
          });
        }
        return;
      }
      logoTapRef.current = { ts: now };
    };

    React.useEffect(() => {
      const handleClickOutside = (e) => {
        // Account Menu
        if (showAuthMenu) {
          const isOutsideMenu =
            authMenuRef.current && !authMenuRef.current.contains(e.target);
          const isOutsideToggle =
            authToggleRef.current && !authToggleRef.current.contains(e.target);
          if (isOutsideMenu && isOutsideToggle) {
            setShowAuthMenu(false);
          }
        }

        // Clear Menu
        if (clearMode === "menu") {
          const isOutsideMenu =
            clearMenuRef.current && !clearMenuRef.current.contains(e.target);
          const isOutsideToggle =
            clearToggleRef.current &&
            !clearToggleRef.current.contains(e.target);
          if (isOutsideMenu && isOutsideToggle) {
            setClearMode(null);
          }
        }

        // Export Menu
        if (exportMenuOpen) {
          const isOutsideMenu =
            exportMenuRef.current && !exportMenuRef.current.contains(e.target);
          const isOutsideToggle =
            exportToggleRef.current &&
            !exportToggleRef.current.contains(e.target);
          if (isOutsideMenu && isOutsideToggle) {
            setExportMenuOpen(false);
          }
        }

        // View Menu
        if (viewMenuOpen) {
          const isOutsideMenu =
            viewMenuRef.current && !viewMenuRef.current.contains(e.target);
          const isOutsideToggle =
            viewToggleRef.current && !viewToggleRef.current.contains(e.target);
          if (isOutsideMenu && isOutsideToggle) {
            setViewMenuOpen(false);
          }
        }

        // Settings Menu
        if (settingsMenuOpen) {
          const isOutsideMenu =
            settingsMenuRef.current &&
            !settingsMenuRef.current.contains(e.target);
          const isOutsideToggle =
            settingsToggleRef.current &&
            !settingsToggleRef.current.contains(e.target);
          if (isOutsideMenu && isOutsideToggle) {
            setSettingsMenuOpen(false);
          }
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }, [
      showAuthMenu,
      setShowAuthMenu,
      authMenuRef,
      clearMode,
      setClearMode,
      exportMenuOpen,
      setExportMenuOpen,
      viewMenuOpen,
      setViewMenuOpen,
      settingsMenuOpen,
      setSettingsMenuOpen,
    ]);

    return (
      <div
        className="mb-6 backdrop-blur sticky top-0 lisa-sticky-header pb-2"
        style={{
          zIndex: "var(--z-nav-header, 1000000)",
          paddingTop: "max(var(--lisa-safe-top, 0px), env(safe-area-inset-top))",
          background:
            "linear-gradient(135deg, var(--lisa-accent-700, #1d4ed8) 0%, var(--lisa-accent-600, #2563eb) 55%, var(--lisa-accent-500, #3b82f6) 100%)",
        }}
      >
        <div className="max-w-md mx-auto px-4">
          {/* Contenitore Logo di Sfondo con Ritaglio e Posizionamento Centrale */}
          {selectedLoyaltyStore?.logoUrl &&
            !/no_card\.(jpg|jpeg)$/i.test(selectedLoyaltyStore.logoUrl) && (
              <div className="absolute inset-0 overflow-hidden pointer-events-none select-none rounded-b-xl">
                <img
                  key={selectedLoyaltyStore.logoUrl}
                  src={selectedLoyaltyStore.logoUrl}
                  alt=""
                  onClick={openActiveCardsModal}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    handleLogoTouchEnd(e);
                  }}
                  onTouchEnd={handleLogoTouchEnd}
                  className={`absolute top-1/2 transition-all duration-700 pointer-events-auto cursor-pointer ${animateLogo ? "opacity-40" : "opacity-0"}`}
                  style={{
                    left: logoCenterX,
                    height: logoScaleHeight,
                    transform: animateLogo
                      ? "translate(-50%, -50%) rotate(-30deg)"
                      : "translate(-50%, -50%) rotate(0deg) scale(0.8)",
                    filter: "contrast(1.1) brightness(1.1)",
                    maxWidth: "none",
                    backgroundColor: isTransparentPng ? "white" : "transparent",
                    borderRadius: isTransparentPng ? "4px" : "0",
                  }}
                />
              </div>
            )}

          <div className="flex items-center justify-between relative z-10 pointer-events-none">
          <div className="flex items-center gap-3">
            {/* Titolo */}
            <button
              ref={lisaRef}
              onClick={openPresentationModal}
              className="shrink-0 text-left pointer-events-auto"
            >
              <h1
                className="font-black text-white italic uppercase hover:underline text-[calc(var(--chef-font-size,16px)*1.4)]"
                style={{ textShadow: "0 2px 10px rgba(0,0,0,0.28)" }}
              >
                LiSA
              </h1>
            </button>
          </div>

          {/* Pulsanti azioni */}
          {!showAiLoadingModal && (
            <div
              ref={menuRef}
              className="header-actions-shell shrink-0 relative flex items-center backdrop-blur-sm p-0.5 rounded-xl border shadow-md gap-0 pointer-events-auto"
            >
            {/* Visualizzazione (Menu Unificato) */}
            <div className="relative">
              <button
                ref={viewToggleRef}
                onClick={() => setViewMenuOpen((prev) => !prev)}
                className={`has-tooltip header-action-neutral p-1.5 ${viewMenuOpen ? "header-action-state-alt" : "header-action-state-main"} active:scale-90 transition-all`}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <circle
                    cx="4"
                    cy="6"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                  <circle
                    cx="4"
                    cy="12"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                  <circle
                    cx="4"
                    cy="18"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
                <span className="tooltip text-[10px]">Lista della Spesa</span>
              </button>

              {viewMenuOpen && (
                <div
                  ref={viewMenuRef}
                  className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] z-40 w-max min-w-[14rem] rounded-xl border border-blue-200 bg-white shadow-xl p-2 flex flex-col gap-1"
                >
                  {/* Mostra/Nascondi presi */}
                  <button
                    onClick={() => {
                      setHideBought(!hideBought);
                      setViewMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    {hideBought ? (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        <span className="text-[10px] font-black uppercase tracking-wide">
                          Mostra prodotti presi
                        </span>
                      </>
                    ) : (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                        <span className="text-[10px] font-black uppercase tracking-wide">
                          Nascondi prodotti presi
                        </span>
                      </>
                    )}
                  </button>

                  {/* Collassa/Espandi categorie */}
                  <button
                    onClick={() => {
                      toggleGlobalCollapse();
                      setViewMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    {areAllCollapsed ? (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <polyline points="7 13 12 18 17 13" />
                          <polyline points="7 6 12 11 17 6" />
                        </svg>
                        <span className="text-[10px] font-black uppercase tracking-wide">
                          Espandi reparti
                        </span>
                      </>
                    ) : (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <polyline points="17 11 12 6 7 11" />
                          <polyline points="17 18 12 13 7 18" />
                        </svg>
                        <span className="text-[10px] font-black uppercase tracking-wide">
                          Riduci reparti
                        </span>
                      </>
                    )}
                  </button>

                  <div className="h-[1px] bg-slate-100 my-1 mx-2"></div>

                  {/* Spesa presso */}
                  <button
                    onClick={() => {
                      setViewMenuOpen(false);
                      openShoppingStoreModal();
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <div className="flex flex-col items-start overflow-hidden">
                      <span className="text-[7px] font-black uppercase opacity-60 leading-none">
                        Spesa presso
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-wide">
                        {activeShoppingStoreLabel || "Seleziona negozio"}
                      </span>
                    </div>
                  </button>

                  {/* Carta Fedeltà */}
                  <button
                    onClick={() => {
                      setViewMenuOpen(false);
                      openActiveCardsModal();
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
                      <line x1="2" y1="10" x2="22" y2="10" />
                    </svg>
                    <div className="flex flex-col items-start overflow-hidden">
                      <span className="text-[7px] font-black uppercase opacity-60 leading-none">
                        Carta Fedeltà
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-wide">
                        {selectedLoyaltyStoreLabel || "Seleziona carta"}
                      </span>
                    </div>
                  </button>

                  {aiEnabled && (
                    <>
                      <div className="h-[1px] bg-slate-100 my-1 mx-2"></div>
                      <button
                        onClick={() => {
                          setViewMenuOpen(false);
                          setPricesModalCaller("shopping-list");
                          setShowPricesModal(true);
                        }}
                        className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors whitespace-nowrap"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                          <line x1="7" y1="7" x2="7.01" y2="7" />
                        </svg>
                        <span className="text-[10px] font-black uppercase tracking-wide">
                          Scontrini e Scaffali
                        </span>
                      </button>
                    </>
                  )}

                  <div className="h-[1px] bg-slate-100 my-1 mx-2"></div>
                </div>
              )}
            </div>

            <div className="header-action-divider w-[1px] h-4 mx-1"></div>

            {/* Cestino unificato */}
            <div className="relative">
              <button
                ref={clearToggleRef}
                onClick={() =>
                  setClearMode((prev) => (prev === "menu" ? null : "menu"))
                }
                className="has-tooltip header-action-neutral p-1.5 active:scale-90 transition-all"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <line x1="10" y1="11" x2="10" y2="17" />
                  <line x1="14" y1="11" x2="14" y2="17" />
                </svg>
                <span className="tooltip">Pulisci/Svuota</span>
              </button>

              {clearMode === "menu" && (
                <div
                  ref={clearMenuRef}
                  className="absolute right-0 top-[calc(100%+8px)] z-40 w-max min-w-[14rem] rounded-xl border border-blue-200 bg-white shadow-xl p-2 flex flex-col gap-1"
                >
                  <button
                    onClick={() => {
                      setClearMode(null);
                      clearListBought();
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Pulisci presi
                    </span>
                  </button>

                  <div className="h-[1px] bg-slate-100 my-0.5 mx-2"></div>

                  <button
                    onClick={() => {
                      setClearMode(null);
                      clearListAll();
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Svuota tutto
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Esporta/Condividi */}
            <div className="relative">
              <button
                ref={exportToggleRef}
                onClick={() => setExportMenuOpen((prev) => !prev)}
                className="has-tooltip header-action-neutral p-1.5 active:scale-90 transition-all"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
                <span className="tooltip">Esporta e Condividi</span>
              </button>

              {exportMenuOpen && (
                <div
                  ref={exportMenuRef}
                  className="absolute right-0 top-[calc(100%+8px)] z-40 w-max min-w-[14rem] rounded-xl border border-blue-200 bg-white shadow-xl p-2 flex flex-col gap-1"
                >
                  <button
                    onClick={() => {
                      setExportMenuOpen(false);
                      exportListAsText();
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Copia
                    </span>
                  </button>

                  <div className="h-[1px] bg-slate-100 my-0.5 mx-2"></div>

                  <button
                    onClick={() => {
                      setExportMenuOpen(false);
                      shareListAsText();
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                      <polyline points="16 6 12 2 8 6" />
                      <line x1="12" y1="2" x2="12" y2="15" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Condividi
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Impostazioni (Menu Unificato) */}
            <div className="relative">
              <button
                ref={settingsToggleRef}
                onClick={() => setSettingsMenuOpen((prev) => !prev)}
                className={`has-tooltip header-action-neutral p-1.5 active:scale-90 transition-all ${settingsMenuOpen ? "header-action-state-alt" : ""}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                <span className="tooltip text-[10px]">Impostazioni</span>
              </button>

              {settingsMenuOpen && (
                <div
                  ref={settingsMenuRef}
                  className="absolute right-0 top-[calc(100%+8px)] z-40 w-max min-w-[14rem] rounded-xl border border-blue-200 bg-white shadow-xl p-2 flex flex-col gap-1"
                >
                  <button
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      setProductManagerOpen(true);
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                      <line x1="3" y1="6" x2="21" y2="6" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Prodotti
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      setCategoryManagerOpen(true);
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polygon points="12 2 2 7 12 12 22 7 12 2" />
                      <polyline points="2 17 12 22 22 17" />
                      <polyline points="2 12 12 17 22 12" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Reparti
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      openStoreManagerFromProductStore("store");
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Negozi
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      openStoreManagerFromProductStore("loyalty");
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
                      <line x1="2" y1="10" x2="22" y2="10" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Carte Fedeltà
                    </span>
                  </button>

                  <div className="h-[1px] bg-slate-100 my-1 mx-2"></div>

                  {aiEnabled && (
                    <>
                      <button
                        onClick={() => {
                          setSettingsMenuOpen(false);
                          setPricesModalCaller("settings");
                          setShowPricesModal(true);
                        }}
                        className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                          <line x1="7" y1="7" x2="7.01" y2="7" />
                        </svg>
                        <span className="text-[10px] font-black uppercase tracking-wide">
                          Gestione Prezzi
                        </span>
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      setShowSettings(true);
                      setShowAppearanceSettings(true);
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <circle cx="12" cy="12" r="5" />
                      <line x1="12" y1="1" x2="12" y2="3" />
                      <line x1="12" y1="21" x2="12" y2="23" />
                      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                      <line x1="1" y1="12" x2="3" y2="12" />
                      <line x1="21" y1="12" x2="23" y2="12" />
                      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Aspetto
                    </span>
                  </button>

                  {aiEnabled && (
                    <>
                      <button
                        onClick={() => {
                          setSettingsMenuOpen(false);
                          setShowSettings(true);
                          setShowAiSettings(true);
                        }}
                        className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.38 0 0 1-7.6 4.7 8.38 8.38 0 0 1-7.6-4.7 8.38 8.38 0 0 1-.9-3.8c0-4.6 3.8-8.3 8.5-8.3s8.5 3.7 8.5 8.3z" />
                          <path d="M12 11.5a3.5 3.5 0 1 1-3.5-3.5 3.5 3.5 0 0 1 3.5 3.5z" />
                        </svg>
                        <span className="text-[10px] font-black uppercase tracking-wide whitespace-nowrap">
                          Intelligenza artificiale
                        </span>
                      </button>
                    </>
                  )}

                  <div className="h-[1px] bg-slate-100 my-0.5 mx-2"></div>

                  <button
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      setShowArchivioRicetteModal(true);
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Archivio
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      setShowSettings(true);
                      setShowHistory(true);
                    }}
                    className="w-full flex items-center justify-start gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="1 4 1 10 7 10" />
                      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-wide">
                      Cronologia
                    </span>
                  </button>
                </div>
              )}
            </div>

            {licenseCompactLabel && (
              <span className="px-2 py-1 rounded-lg bg-white/14 text-white text-[9px] font-black uppercase tracking-wide whitespace-nowrap">
                {licenseCompactLabel}
              </span>
            )}

            {AUTH_MVP_CONFIG.enabled && authSession?.user && (
              <>
                <button
                  ref={authToggleRef}
                  onClick={() => setShowAuthMenu((prev) => !prev)}
                  className="has-tooltip header-action-neutral p-1.5 header-action-state-main active:scale-90 transition-all flex items-center gap-1"
                  title="Account"
                  aria-label="Account"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <circle cx="12" cy="8" r="3.5" />
                    <path d="M4 20c1.7-3.3 4.5-5 8-5s6.3 1.7 8 5" />
                  </svg>
                  {["trial", "expired"].includes(
                    getLicensePlanStatus(licenseStatus),
                  ) && (
                    <span className="text-[11px] font-black uppercase whitespace-nowrap">
                      {getLicensePlanStatus(licenseStatus) === "trial"
                        ? "Trial"
                        : "Scaduto"}
                    </span>
                  )}
                  <span className="tooltip">Account</span>
                </button>

                {isListInteractionMode && !helpDoc && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowAuthMenu(false);
                      openModalHelp("main-help");
                    }}
                    className="has-tooltip p-1.5 header-action-state-main active:scale-90 transition-all"
                    title="Aiuto principale"
                    aria-label="Aiuto principale"
                  >
                    ?<span className="tooltip">Aiuto principale</span>
                  </button>
                )}

                {showAuthMenu && (
                  <div
                    ref={authMenuRef}
                    className="absolute right-0 top-[calc(100%+8px)] z-40 w-max min-w-[14rem] rounded-xl border border-blue-200 bg-white shadow-xl p-2 flex flex-col gap-1"
                  >
                    <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wide text-emerald-700 truncate">
                      {authSession.user.email}
                    </div>
                    {licenseCompactLabel && (
                      <div className="px-2 py-1 text-[9px] font-black uppercase tracking-wide text-slate-500 border-b border-slate-50 pb-1 mb-1">
                        {licenseCompactLabel}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={aiLockedByPlan}
                      onClick={() => {
                        requestAiToggle();
                      }}
                      className={`w-full flex items-center justify-between px-2 py-2 rounded-lg transition-all ${aiEnabled ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"} ${aiLockedByPlan ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <div className="flex items-center justify-start gap-3">
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="currentColor"
                        >
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
                        </svg>
                        <span className="text-[10px] font-black uppercase tracking-wide">
                          {aiEnabled ? "IA Attiva" : "IA Disattiva"}
                        </span>
                      </div>
                      <label className="toggle-switch pointer-events-none scale-75 origin-right">
                        <input
                          type="checkbox"
                          checked={aiEnabled}
                          readOnly
                        />
                        <span className="slider"></span>
                      </label>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAuthMenu(false);
                        openLicenseStatusModal();
                      }}
                      className="w-full flex items-center justify-start gap-3 px-2 py-2 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                      <span className="text-[10px] font-black uppercase tracking-wide">
                        Stato piano
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAuthMenu(false);
                        setShowSettings(true);
                      }}
                      className="w-full flex items-center justify-start gap-3 px-2 py-2 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 2l-2 2" />
                        <circle cx="7" cy="17" r="5" />
                        <path d="M11 13l9-9" />
                        <path d="M15 9l3 3" />
                      </svg>
                      <span className="text-[10px] font-black uppercase tracking-wide">
                        Chiavi
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAuthMenu(false);
                        openBackupRestoreModal();
                      }}
                      className="w-full flex items-center justify-start gap-3 px-2 py-2 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span className="text-[10px] font-black uppercase tracking-wide">
                        Backup e Cloud
                      </span>
                    </button>



                    <button
                      type="button"
                      onClick={() => {
                        setShowAuthMenu(false);
                        onShowNotifications();
                      }}
                      className="w-full flex items-center justify-start gap-3 px-2 py-2 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                      <span className="text-[10px] font-black uppercase tracking-wide">
                        Novità e Notifiche
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleAuthLogout}
                      className="w-full flex items-center justify-start gap-3 px-2 py-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      <span className="text-[10px] font-black uppercase tracking-wide">
                        Logout
                      </span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

        <div className="w-full text-left mt-1">
          <span
            className="inline-block text-[12px] leading-tight font-semibold text-white/95 whitespace-nowrap"
            style={{ textShadow: "0 1px 6px rgba(0,0,0,0.22)" }}
          >
            Lista della Spesa Assistita con intelligenza artificiale
          </span>
        </div>
        </div>
      </div>
    );
  },
);

Header.displayName = "Header";

export default Header;
