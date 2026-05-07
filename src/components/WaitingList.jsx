import React, { useState, useRef, useEffect } from 'react';

const WaitingList = ({
  showSocial,
  aiRecipes,
  items,
  getListItemDisplayName,
  setSocialDeleteData,
  setShowSocialDeleteModal,
  getRecipeExternalUrl,
  getRecipePlatformLabel,
  setSelectedAiRecipe
}) => {
  const [showSocialFade, setShowSocialFade] = useState(false);
  const socialScrollRef = useRef(null);

  useEffect(() => {
    const el = socialScrollRef.current;
    if (!el) {
      setShowSocialFade(false);
      return;
    }

    const update = () => {
      const needsScroll = el.scrollWidth > el.clientWidth + 1;
      setShowSocialFade(needsScroll);
    };

    update();
    window.addEventListener("resize", update);
    el.addEventListener("scroll", update);

    return () => {
      window.removeEventListener("resize", update);
      el.removeEventListener("scroll", update);
    };
  }, [aiRecipes.length, showSocial]);

  if (!showSocial || aiRecipes.length === 0) return null;

  return (
    <div className="mt-4 mb-6 px-2">
      <h3 className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-3 px-1 flex justify-between">
        <span>Ispirazione Chef</span>
        <span>{aiRecipes.length} suggerimenti</span>
      </h3>

      <div className="relative">
        <div className="flex flex-nowrap gap-3 overflow-x-auto pb-4" ref={socialScrollRef}>
          {aiRecipes.map((recipe, index) => (
            <div
              key={index}
              id={`recipe-social-${recipe.id}`}
              className="relative min-w-[140px] max-w-[140px] shrink-0"
            >
              {/* Tasto elimina piccolo */}
              <button
                onClick={() => {
                  const removableNames = items
                    .filter((item) => {
                      const refs = Array.isArray(item.recipeRefIds)
                        ? item.recipeRefIds
                        : item.recipeRefId
                          ? [item.recipeRefId]
                          : [];
                      return refs.includes(recipe.id) && refs.length === 1;
                    })
                    .map((item) => `${getListItemDisplayName(item)}${item.q ? ` (${item.q})` : ""}`);

                  setSocialDeleteData({
                    id: recipe.id,
                    title: recipe.title || recipe.query || "Suggerimento",
                    removableNames,
                  });
                  setShowSocialDeleteModal(true);
                }}
                className="absolute -top-1 -right-1 z-[1] bg-white text-slate-400 shadow-sm rounded-full w-5 h-5 flex items-center justify-center border border-slate-100"
                title="Rimuovi suggerimento"
                aria-label="Rimuovi suggerimento"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="10"
                  height="10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              <div className="absolute -bottom-2 left-1 z-[2] w-5 h-5 rounded-full bg-emerald-600 text-white text-[9px] font-black flex items-center justify-center shadow-md">
                {index + 1}
              </div>

              {/* Card Compatta */}
              <div className="flex flex-col gap-2">
                {/* Bottone Testo IA */}
                <button
                  onClick={() => setSelectedAiRecipe(recipe)}
                  className="bg-blue-600 p-2 rounded-xl shadow-sm active:scale-95 transition-all text-left"
                >
                  <div className="bg-blue-500/50 rounded-lg py-2 flex items-center justify-center mb-1">
                    <span className="text-sm">👨‍🍳</span>
                  </div>
                  <p className="text-[9px] font-black text-white leading-tight uppercase line-clamp-2 min-h-[22px]">
                    {recipe.title}
                  </p>
                </button>

                {/* Bottone Video YouTube */}
                <a
                  href={getRecipeExternalUrl(recipe)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white border border-slate-100 p-2 rounded-xl shadow-sm active:scale-95 transition-all"
                >
                  <div className="bg-red-50 rounded-lg py-1 flex items-center justify-center mb-1">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="#ff0000">
                      <path d="M23.5 12.4c-.2-2.8-.5-5.6-.5-5.6s-.3-2.3-1.3-3.3c-1.3-1.3-2.7-1.3-3.4-1.4C13.4 2 12 2 12 2s-1.4 0-6.3.1c-.7.1-2.1.1-3.4 1.4-1 1-1.3 3.3-1.3 3.3s-.3 2.8-.5 5.6v2.3c.2 2.8.5 5.6.5 5.6s.3 2.3 1.3 3.3c1.3 1.3 2.7 1.3 3.4 1.4 4.9.1 6.3.1 6.3.1s1.4 0 6.3-.1c.7-.1 2.1-.1 3.4-1.4 1-1 1.3-3.3 1.3-3.3s.3-2.8.5-5.6v-2.3zM9.5 15.5V8.5l6.5 3.5-6.5 3.5z" />
                    </svg>
                  </div>
                  <p className="text-[8px] font-bold text-slate-400 uppercase text-center">
                    {getRecipePlatformLabel(recipe)}
                  </p>
                </a>
              </div>
            </div>
          ))}
        </div>
        {showSocialFade && (
          <div className="pointer-events-none absolute inset-y-0 left-0 z-0 w-6 bg-gradient-to-r from-slate-100 to-transparent" />
        )}
        {showSocialFade && (
          <div className="pointer-events-none absolute inset-y-0 right-0 z-0 w-6 bg-gradient-to-l from-slate-100 to-transparent" />
        )}
      </div>
    </div>
  );
};

export default WaitingList;
