import React from "react";
import ReactDOM from "react-dom";

const HelpOverlay = ({
  helpDoc,
  setHelpDoc,
  helpSrc,
  setHelpSrc,
  buildLocalHelpUrl,
  handleHelpFrameError,
}) => {
  if (!helpDoc) return null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-[var(--z-modal-base,3000000)] bg-slate-900/35 flex items-start justify-center px-2"
      style={{
        paddingTop: "var(--lisa-safe-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <div
        className="w-full flex flex-col rounded-2xl overflow-hidden shadow-2xl bg-white"
        style={{ width: "min(96vw, 1100px)", height: "100%" }}
      >
        <div className="flex items-center justify-between bg-slate-800 px-4 h-11 flex-shrink-0 shadow rounded-t-2xl">
          <span className="text-white text-sm font-bold">Manuale</span>
          <button
            type="button"
            onClick={() => {
              setHelpDoc(null);
              setHelpSrc("");
            }}
            className="text-white text-xl font-black w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/20"
            aria-label="Chiudi aiuto"
          >
            ✕
          </button>
        </div>
        <iframe
          src={helpSrc || buildLocalHelpUrl(helpDoc)}
          onError={handleHelpFrameError}
          className="flex-1 min-h-0 w-full border-0 bg-white"
          title="Manuale"
        />
        <div className="bg-slate-800 flex-shrink-0 flex justify-center px-4 py-2">
          <button
            type="button"
            onClick={() => {
              setHelpDoc(null);
              setHelpSrc("");
            }}
            className="text-white text-sm font-bold px-10 py-2 rounded-full border border-white/30 hover:bg-white/20 active:bg-white/30"
            aria-label="Chiudi aiuto"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default HelpOverlay;
