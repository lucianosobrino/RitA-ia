import React from "react";

const AppearanceModal = ({
  showAppearanceSettings,
  setShowAppearanceSettings,
  renderModalHelpButton,
  fontSize,
  setFontSize,
  clampFontSize,
  watermarkIntensity,
  setWatermarkIntensity,
  clampWatermarkIntensity,
  themeMode,
  setThemeMode,
  accentColor,
  setAccentColor,
  renderModalCloseButton,
}) => {
  if (!showAppearanceSettings) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative rita-surface bg-white border border-slate-200 rounded-[2.5rem] w-full max-w-xl p-5 sm:p-6 shadow-2xl flex flex-col overflow-visible"
        style={{
          maxHeight:
            "calc(var(--rita-vh, 100vh) - var(--rita-safe-top, 0px) - 0.75rem)",
        }}
      >
        {typeof renderModalCloseButton === "function" &&
          renderModalCloseButton(
            () => setShowAppearanceSettings(false),
            "Chiudi impostazioni",
          )}

        <div className="flex items-center justify-between mb-4">
          <h3 className="flex-1 text-left ml-4 text-lg font-black text-inherit uppercase italic">
            Aspetto e temi
          </h3>
          <div className="w-8 h-8 shrink-0" aria-hidden="true" />
        </div>
        <div className="space-y-3 overflow-y-auto overflow-x-hidden max-h-[calc(var(--lisa-vh,100vh)-var(--lisa-safe-top,0px)-210px)] pr-2">
          <div className="grid grid-cols-1 gap-2">
            {/* Font size */}
            <div className="flex flex-col gap-2 p-3 bg-slate-500/5 rounded-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-black uppercase text-inherit">
                  Carattere
                </span>
                <span className="text-xs font-bold w-10 text-right text-inherit">
                  {fontSize}px
                </span>
              </div>
              <input
                type="range"
                min="14"
                max="18"
                step="1"
                value={fontSize}
                onChange={(e) => setFontSize(clampFontSize(e.target.value))}
                className="w-full accent-blue-600"
                title="Dimensione carattere"
                aria-label="Dimensione carattere"
              />
            </div>
            {/* Watermark intensity */}
            <div className="flex flex-col gap-2 p-3 bg-slate-500/5 rounded-xl border border-slate-200/10">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-black uppercase text-inherit">
                  Intensita sfondo
                </span>
                <span className="text-xs font-bold w-10 text-right text-inherit">
                  {watermarkIntensity}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={watermarkIntensity}
                onChange={(e) =>
                  setWatermarkIntensity(clampWatermarkIntensity(e.target.value))
                }
                className="w-full accent-blue-600"
                title="Intensita sfondo"
                aria-label="Intensita sfondo"
              />
              <div className="text-[10px] text-inherit opacity-60 leading-tight">
                Valori bassi attenuano la filigrana, valori alti aumentano
                contrasto e presenza.
              </div>
            </div>
          </div>
          {/* Theme mode */}
          <div className="p-3 bg-slate-500/5 rounded-xl border border-slate-200/10">
            <div className="text-[9px] font-semibold text-inherit opacity-60 mb-2 uppercase tracking-widest">
              Tema
            </div>
            <div className="flex gap-1">
              {[
                { key: "light", label: "☀️ Chiaro" },
                { key: "dark", label: "🌙 Scuro" },
                { key: "auto", label: "⚙️ Auto" },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setThemeMode(key)}
                  style={
                    themeMode === key
                      ? {
                          backgroundColor: "var(--lisa-accent)",
                          color: "white",
                        }
                      : {}
                  }
                  className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${themeMode === key ? "shadow-lg" : "lisa-input-box text-inherit opacity-60 border border-slate-200/10"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {/* Accent color */}
          <div className="p-3 bg-slate-500/5 rounded-xl border border-slate-200/10">
            <div className="text-[9px] font-semibold text-inherit opacity-60 mb-3 uppercase tracking-widest">
              Colore principale
            </div>
            <div className="flex flex-wrap gap-4 items-center justify-center">
              {[
                { key: "blue", color: "#2563eb" },
                { key: "green", color: "#16a34a" },
                { key: "violet", color: "#7c3aed" },
                { key: "orange", color: "#ea580c" },
                { key: "rose", color: "#e11d48" },
                { key: "yellow", color: "#eab308" },
                { key: "cyan", color: "#06b6d4" },
                { key: "lime", color: "#84cc16" },
                { key: "white", color: "#e2e8f0", border: "2px solid #94a3b8" },
              ].map(({ key, color, border }) => (
                <button
                  key={key}
                  onClick={() => setAccentColor(key)}
                  style={{
                    backgroundColor: color,
                    border: border || "none",
                    boxShadow:
                      accentColor === key
                        ? `0 0 0 3px white, 0 0 0 5px ${color}`
                        : "none",
                  }}
                  className={`w-9 h-9 rounded-full transition-all ${accentColor === key ? "scale-110" : "scale-100"}`}
                  aria-label={`Colore ${key}`}
                  title={key.charAt(0).toUpperCase() + key.slice(1)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppearanceModal;
