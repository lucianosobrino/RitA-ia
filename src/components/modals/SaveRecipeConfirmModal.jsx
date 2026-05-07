import React from 'react';

const SaveRecipeConfirmModal = ({
  showSaveConfirmModal,
  setShowSaveConfirmModal,
  recipeTitle,
  setRecipeTitle,
  saveRecipeWithTitle,
  tempRecipeData
}) => {
  if (!showSaveConfirmModal) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
      <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden p-6 border border-slate-100">
        
        <div className="text-center mb-6">
          <span className="text-4xl">📝</span>
          <h3 className="text-lg font-black text-slate-800 uppercase mt-2">Salva nell'Archivio</h3>
          <p className="text-slate-400 text-xs font-bold uppercase mt-1">Assegna un titolo alla tua ricetta</p>
        </div>

        <input
          type="text"
          autoFocus
          value={recipeTitle}
          onChange={(e) => setRecipeTitle(e.target.value)}
          placeholder="Es: Carbonara della Nonna..."
          className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 font-bold text-slate-700 focus:outline-none focus:border-orange-500 transition-colors mb-6"
        />

        <div className="flex gap-3">
          <button
            onClick={() => setShowSaveConfirmModal(false)}
            className="flex-1 py-3 bg-slate-100 text-slate-500 rounded-xl font-black uppercase text-[11px] active:scale-95 transition-all"
          >
            Annulla
          </button>
          <button
            onClick={async () => {
              if (!recipeTitle.trim()) {
                alert("Inserisci un titolo per continuare!");
                return;
              }
              await saveRecipeWithTitle(recipeTitle, tempRecipeData);
              setShowSaveConfirmModal(false);
            }}
            disabled={!recipeTitle.trim()}
            className={`flex-1 py-3 rounded-xl font-black uppercase text-[11px] transition-all ${
              !recipeTitle.trim() 
                ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none" 
                : "bg-orange-600 text-white shadow-lg shadow-orange-200 active:scale-95 hover:bg-orange-700"
            }`} 
          >
            Conferma Salva
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveRecipeConfirmModal;
