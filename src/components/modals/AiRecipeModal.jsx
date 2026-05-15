import React from 'react';
import ReactDOM from 'react-dom';

const AiRecipeModal = ({
  selectedAiRecipe,
  setSelectedAiRecipe,
  renderModalCloseButton
}) => {
  if (!selectedAiRecipe) return null;

  const handleShare = () => {
    const text = selectedAiRecipe.full_text || "";
    if (!text) return;
    
    // Capacitor Share plugin (Android/iOS native)
    if (
      window.Capacitor &&
      window.Capacitor.Plugins &&
      window.Capacitor.Plugins.Share
    ) {
      window.Capacitor.Plugins.Share.share({
        title: "Ricetta",
        text: text,
        dialogTitle: "Condividi ricetta",
      });
    } else if (navigator.share) {
      navigator.share({ title: "Ricetta", text });
    } else {
      navigator.clipboard.writeText(text);
      // alert("Ricetta copiata negli appunti!");
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-6" style={{ zIndex: 'var(--z-modal-base, 3000000)' }}>
      <div className="relative lisa-surface rounded-[2.5rem] w-full max-w-sm p-8 shadow-2xl flex flex-col max-h-[80vh]">
        {typeof renderModalCloseButton === 'function' && renderModalCloseButton(() => setSelectedAiRecipe(null))}
        <h3 className="text-lg font-black uppercase mb-4 flex items-center gap-2 italic text-inherit">
          <span className="text-2xl">👨‍🍳</span> {selectedAiRecipe.title}
        </h3>
        <div className="flex-1 overflow-y-auto text-[13px] text-inherit opacity-90 leading-relaxed font-medium whitespace-pre-wrap pr-2">
          {selectedAiRecipe.full_text}
        </div>
        <div className="mt-6 flex flex-col gap-2 w-full">
          <button
            onClick={handleShare}
            className="w-full bg-emerald-600 text-white rounded-2xl py-4 text-xs font-black uppercase tracking-widest"
          >
            Esporta / Condividi
          </button>
          <button
            onClick={() => setSelectedAiRecipe(null)}
            className="w-full bg-slate-900 text-white rounded-2xl py-4 text-xs font-black uppercase tracking-widest"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AiRecipeModal;
