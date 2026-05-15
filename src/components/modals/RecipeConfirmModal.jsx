import React from 'react';
import ReactDOM from 'react-dom';

const RecipeConfirmModal = ({
  showRecipeConfirmModal,
  pendingRecipeAdd,
  peopleCount,
  setPeopleCount,
  recipeModalContentRef,
  showExcludeSelect,
  excludedIngredientIndices,
  setExcludedIngredientIndices,
  showIngredientSelect,
  selectedIngredientIndex,
  setSelectedIngredientIndex,
  showQuantitySelect,
  selectedQuantityIndex,
  setSelectedQuantityIndex,
  closeRecipeConfirmModal,
  confirmRecipeAdd,
  toggleIngredientSelect,
  toggleQuantitySelect,
  togglePeopleInput,
  toggleExcludeSelect,
  altIngredientName,
  setAltIngredientName,
  recalcIngredientsForSubstitution,
  quantityValue,
  setQuantityValue,
  quantityUnit,
  setQuantityUnit,
  recalcIngredientsForQuantity,
  showPeopleInput,
  setShowPeopleInput,
  recalcIngredientsForPeople,
  isLoading,
  getRecipePlatformLabel,
  updateAvailable,
  recalcRecipeForChannel,
  recalcRecipeForMode,
  setTempRecipeData,
  setRecipeTitle,
  setShowSaveConfirmModal,
  parseQuantityParts,
  selectionMode
}) => {
  if (!showRecipeConfirmModal || !pendingRecipeAdd) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-6" style={{ zIndex: 'var(--z-modal-confirm, 4000000)' }}>
      <div className="bg-white rounded-[1.75rem] w-full max-w-sm p-4 shadow-2xl flex flex-col max-h-[80vh]">
        <h3 className="font-black uppercase mb-2 flex items-center gap-2 italic text-[calc(var(--chef-font-size,16px)*1)]">
          <span className="text-[calc(var(--chef-font-size,16px)*1.2)]">👨‍🍳</span> Ingredienti
          Ricetta
        </h3>
        {peopleCount && (
          <div className="font-black text-slate-400 uppercase mb-2 text-[calc(var(--chef-font-size,16px)*0.56)]">
            Ricetta per {peopleCount} persone
          </div>
        )}

        <div className="flex-1 overflow-y-auto pr-1" ref={recipeModalContentRef}>
          {/* Selettore complessità */}
          <div className="mb-3 flex flex-wrap gap-2 items-center">
            <span className="font-black text-slate-400 uppercase text-[calc(var(--chef-font-size,16px)*0.45)]">
              Cambia complessità:
            </span>
            {pendingRecipeAdd.used_recipe_mode !== "short" && (
              <button
                onClick={() => recalcRecipeForMode("short")}
                className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 font-black uppercase text-[calc(var(--chef-font-size,16px)*0.5)] hover:bg-blue-100 active:scale-[0.98] transition shadow-sm"
              >
                BREVE
              </button>
            )}
            {pendingRecipeAdd.used_recipe_mode !== "medium" && (
              <button
                onClick={() => recalcRecipeForMode("medium")}
                className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 font-black uppercase text-[calc(var(--chef-font-size,16px)*0.5)] hover:bg-blue-100 active:scale-[0.98] transition shadow-sm"
              >
                MEDIA
              </button>
            )}
            {pendingRecipeAdd.used_recipe_mode !== "full" && (
              <button
                onClick={() => recalcRecipeForMode("full")}
                className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 font-black uppercase text-[calc(var(--chef-font-size,16px)*0.5)] hover:bg-blue-100 active:scale-[0.98] transition shadow-sm"
              >
                COMPLETA
              </button>
            )}
          </div>

          {pendingRecipeAdd.source_note && (
            <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[calc(var(--chef-font-size,16px)*0.62)] font-semibold text-amber-900 leading-relaxed">
              Avviso fonte: {pendingRecipeAdd.source_note}
            </div>
          )}

          {/* Testo ricetta */}
          {pendingRecipeAdd.recipes?.[0]?.full_text && (
            <div className="mb-3">
              <div className="font-black text-slate-500 uppercase mb-1 text-[calc(var(--chef-font-size,16px)*0.56)]">
                Ricetta:
              </div>
              <div className="text-slate-600 leading-relaxed font-medium whitespace-pre-wrap text-[calc(var(--chef-font-size,16px)*0.69)]">
                {pendingRecipeAdd.recipes[0].full_text}
              </div>
            </div>
          )}

          {Array.isArray(pendingRecipeAdd.add) && pendingRecipeAdd.add.length > 0 && (
          <div className="mb-3">
            <div className="font-black text-slate-500 uppercase mb-1 text-[calc(var(--chef-font-size,16px)*0.56)]">
              Ingredienti:
            </div>
            <ul className="space-y-1">
              {pendingRecipeAdd.add.map((ing, idx) => (
                <li
                  key={idx}
                  className={`px-1 py-0.5 font-bold flex items-center gap-2 rounded text-[calc(var(--chef-font-size,16px)*0.625)] ${(showIngredientSelect && selectedIngredientIndex === idx) || (showQuantitySelect && selectedQuantityIndex === idx) ? "text-slate-900 bg-blue-50" : "text-slate-700"} ${showExcludeSelect && excludedIngredientIndices.includes(idx) ? "line-through text-slate-400" : ""}`}
                >
                  {showExcludeSelect ? (
                    <input
                      type="checkbox"
                      className="accent-blue-600"
                      title={`Escludi ingrediente ${ing.n}`}
                      aria-label={`Escludi ingrediente ${ing.n}`}
                      checked={excludedIngredientIndices.includes(idx)}
                      onChange={() => {
                        setExcludedIngredientIndices((prev) =>
                          prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                        );
                      }}
                    />
                  ) : (
                    (showIngredientSelect || showQuantitySelect) && (
                      <input
                        type="radio"
                        name={showIngredientSelect ? "recipe-ingredient" : "recipe-quantity"}
                        className="accent-blue-600"
                        title={
                          showIngredientSelect
                            ? `Seleziona ingrediente ${ing.n}`
                            : `Modifica quantita di ${ing.n}`
                        }
                        aria-label={
                          showIngredientSelect
                            ? `Seleziona ingrediente ${ing.n}`
                            : `Modifica quantita di ${ing.n}`
                        }
                        checked={
                          showIngredientSelect
                            ? selectedIngredientIndex === idx
                            : selectedQuantityIndex === idx
                        }
                        onChange={() => {
                          if (showIngredientSelect) {
                            setSelectedIngredientIndex(idx);
                          } else {
                            setSelectedQuantityIndex(idx);
                            const parts = parseQuantityParts(ing.q, ing.n);
                            setQuantityValue(parts.value);
                            setQuantityUnit(parts.unit);
                          }
                        }}
                      />
                    )
                  )}
                  <span>
                    {ing.n}{" "}
                    {ing.q && <span className="text-blue-500 ml-1 opacity-70">({ing.q})</span>}{" "}
                    <span className="text-slate-400 ml-2">[{ing.c || "Altro"}]</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          )}

          {/* Link social */}
          {pendingRecipeAdd.recipes && pendingRecipeAdd.recipes.length > 0 && (
            <div className="mb-3">
              <div className="font-black text-slate-500 uppercase mb-1 text-[calc(var(--chef-font-size,16px)*0.56)]">
                Social:
              </div>
              {pendingRecipeAdd.recipes.map((r, i) => (
                <div key={i} className="mb-1 flex flex-wrap gap-2 items-center">
                  <span className="font-bold text-slate-700 text-[calc(var(--chef-font-size,16px)*0.56)] mr-2">
                    {r.title || getRecipePlatformLabel(r)}
                  </span>
                  {Array.isArray(r.social_links) && r.social_links.length > 0 && (
                    <>
                      {/* Banner aggiornamento versione disponibile */}
                      {updateAvailable && (
                        <div className="fixed bottom-0 left-0 right-0 bg-yellow-300 text-black text-center py-3 z-[var(--z-completion,5000000)] font-bold shadow-lg animate-pulse">
                          🔔 Nuova versione disponibile!
                          <button
                            className="ml-4 px-3 py-1 bg-blue-600 text-white rounded"
                            onClick={() => window.location.reload()}
                          >
                            Aggiorna ora
                          </button>
                        </div>
                      )}
                      {r.social_links.map((s, idx) => (
                        <a
                          key={s.key + idx}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-600 font-black uppercase whitespace-nowrap text-[calc(var(--chef-font-size,16px)*0.56)] hover:bg-blue-100 transition"
                          title={s.label}
                        >
                          {s.icon === "yt" && <span style={{color:'#f00'}}>▶</span>}
                          {s.icon === "ig" && <span style={{color:'#C13584'}}>📸</span>}
                          {s.icon === "tt" && <span style={{color:'#000'}}>🎵</span>}
                          {s.icon === "fb" && <span style={{color:'#1877F3'}}>𝔽</span>}
                          {s.icon === "pt" && <span style={{color:'#E60023'}}>📌</span>}
                          <span>{s.label}</span>
                        </a>
                      ))}
                    </>
                  )}
                </div>
              ))}

              {(pendingRecipeAdd?.selected_channel ||
                pendingRecipeAdd?.source_found === false ||
                (Array.isArray(pendingRecipeAdd?.alternative_channels) &&
                  pendingRecipeAdd.alternative_channels.length > 0)) && (
                <div className="mt-2">
                  <div className="font-black text-slate-500 uppercase mb-1 text-[calc(var(--chef-font-size,16px)*0.56)]">
                    {pendingRecipeAdd.source_found ? "Fonte della risposta:" : "Info elaborazione:"}
                  </div>

                  {/* Badge Fonte o Messaggio IA Interna */}
                  <div className="mb-2">
                    {pendingRecipeAdd.source_found ? (
                      pendingRecipeAdd.selected_channel && (
                        <div className="inline-flex px-2 py-1 rounded-lg bg-emerald-600 text-white font-black uppercase text-[calc(var(--chef-font-size,16px)*0.5)] shadow-sm items-center gap-1">
                          <svg
                            viewBox="0 0 24 24"
                            width="10"
                            height="10"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          <span>
                            {pendingRecipeAdd.selected_channel.label ||
                              pendingRecipeAdd.selected_channel.domain ||
                              "Fonte attuale"}
                          </span>
                          <span className="ml-1 text-[calc(var(--chef-font-size,16px)*0.4)] opacity-80">
                            {pendingRecipeAdd.selected_channel.found ? "IA" : "PRIORITÀ"}
                          </span>
                        </div>
                      )
                    ) : (
                      <div className="px-2 py-1 rounded-lg bg-blue-100 text-blue-700 font-black uppercase text-[calc(var(--chef-font-size,16px)*0.5)] flex items-center gap-2 border border-blue-200">
                        <span className="text-[1.2em]">🤖</span>
                        <span>Elaborazione effettuata interamente dalla IA</span>
                      </div>
                    )}
                  </div>

                  {/* Altri canali */}
                  {Array.isArray(pendingRecipeAdd?.alternative_channels) &&
                    pendingRecipeAdd.alternative_channels.length > 0 && (
                      <div className="mt-2">
                        <div className="font-black text-slate-400 uppercase mb-1 text-[calc(var(--chef-font-size,16px)*0.5)]">
                          Altri canali:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {pendingRecipeAdd.alternative_channels
                            .filter((ch) => {
                              if (!pendingRecipeAdd.selected_channel) return true;
                              const currentDomain = pendingRecipeAdd.selected_channel.domain || "";
                              const chDomain = ch.domain || "";
                              return currentDomain !== chDomain;
                            })
                            .slice(0, 5)
                            .map((ch, idx) => (
                              <button
                                key={`${ch.domain || ch.label || "alt"}-${idx}`}
                                type="button"
                                onClick={() => recalcRecipeForChannel(ch)}
                                className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 font-black uppercase text-[calc(var(--chef-font-size,16px)*0.5)] hover:bg-blue-100 active:scale-[0.98] transition flex items-center"
                              >
                                <span>{ch.label || ch.domain || "Canale"}</span>
                                <span
                                  className={`ml-1 inline-flex items-center rounded-full px-1.5 py-0.5 text-[calc(var(--chef-font-size,16px)*0.42)] font-black ${
                                    ch.found
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-amber-100 text-amber-700"
                                  }`}
                                >
                                  {ch.found ? "IA" : "Priorità"}
                                </span>
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </div>
          )}
        </div>
        {/* Pulsante AGGIUNGI INGREDIENTI */}
        <div className="pt-3 mt-1 flex items-center justify-between gap-2 border-t border-slate-100">
          <button
            onClick={closeRecipeConfirmModal}
            className="flex-1 min-w-0 py-2 rounded-xl font-black uppercase text-slate-500 bg-slate-100 hover:bg-slate-200 active:scale-[0.99] transition text-[calc(var(--chef-font-size,16px)*0.69)]"
          >
            {"Annulla"}
          </button>
          {Array.isArray(pendingRecipeAdd.add) && pendingRecipeAdd.add.length > 0 && (
          <button
            onClick={confirmRecipeAdd}
            className="flex-1 min-w-0 py-2 rounded-xl font-black uppercase text-white lisa-bg-accent hover:opacity-90 active:scale-[0.99] transition text-[calc(var(--chef-font-size,16px)*0.69)]"
          >
            {"Aggiungi ingredienti"}
          </button>
          )}
          {/* Pulsante SALVA RICETTA */}
          <button
          onClick={() => {
            const text = pendingRecipeAdd.recipes?.[0]?.full_text || "";
            const social = pendingRecipeAdd.recipes || [];
            const ingredients = pendingRecipeAdd.add || [];
            
            // Prepariamo i dati da salvare e apriamo la conferma
            setTempRecipeData({ testo: text, links: social, add: ingredients });
            // Recuperiamo l'ultimo valore dalla history invece di ""
            const autoTitle = window.getSuggestedTitleFromHistory();
            setRecipeTitle(autoTitle);
            setShowSaveConfirmModal(true);
          }}
          className="flex-1 min-w-0 py-2 rounded-xl font-black uppercase text-white bg-orange-600 hover:bg-orange-700 active:scale-[0.99] transition text-[calc(var(--chef-font-size,16px)*0.69)]"
          >
          {"Salva Ricetta"}
          </button>

          {/* Pulsante ESPORTA & CONDIVIDI */}
          <button
            onClick={() => {
              const text = pendingRecipeAdd.recipes?.[0]?.full_text || "";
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
              }
            }}
            className="flex-1 min-w-0 py-2 rounded-xl font-black uppercase text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] transition text-[calc(var(--chef-font-size,16px)*0.69)]"
          >
            {"Esporta & Condividi"}
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleIngredientSelect}
            disabled={selectionMode && selectionMode !== "ingredient"}
            className={`has-tooltip flex-1 py-1 rounded-lg font-black uppercase active:scale-[0.99] transition flex items-center justify-center gap-1 text-[calc(var(--chef-font-size,16px)*0.5)] ${showIngredientSelect ? "text-white lisa-bg-accent hover:opacity-90" : "text-slate-500 bg-slate-100 hover:bg-slate-200"} ${selectionMode && selectionMode !== "ingredient" ? "opacity-40 cursor-not-allowed hover:bg-slate-100 hover:text-slate-500" : ""}`}
          >
            <svg
              viewBox="0 0 24 24"
              width="10"
              height="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
            </svg>
            Ingrediente
            <span className="tooltip">{"Sostituisci ingrediente"}</span>
          </button>
          <button
            type="button"
            onClick={toggleQuantitySelect}
            disabled={selectionMode && selectionMode !== "quantity"}
            className={`has-tooltip flex-1 py-1 rounded-lg font-black uppercase active:scale-[0.99] transition flex items-center justify-center gap-1 text-[calc(var(--chef-font-size,16px)*0.5)] ${showQuantitySelect ? "text-white lisa-bg-accent hover:opacity-90" : "text-slate-500 bg-slate-100 hover:bg-slate-200"} ${selectionMode && selectionMode !== "quantity" ? "opacity-40 cursor-not-allowed hover:bg-slate-100 hover:text-slate-500" : ""}`}
          >
            <svg
              viewBox="0 0 24 24"
              width="10"
              height="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 7h18" />
              <path d="M3 17h18" />
              <path d="M7 7v10" />
            </svg>
            Quantita
            <span className="tooltip">{"Modifica quantità"}</span>
          </button>
          <button
            type="button"
            onClick={togglePeopleInput}
            disabled={selectionMode && selectionMode !== "people"}
            className={`has-tooltip flex-1 py-1 rounded-lg font-black uppercase active:scale-[0.99] transition flex items-center justify-center gap-1 text-[calc(var(--chef-font-size,16px)*0.5)] ${showPeopleInput ? "text-white lisa-bg-accent hover:opacity-90" : "text-slate-500 bg-slate-100 hover:bg-slate-200"} ${selectionMode && selectionMode !== "people" ? "opacity-40 cursor-not-allowed hover:bg-slate-100 hover:text-slate-500" : ""}`}
          >
            <svg
              viewBox="0 0 24 24"
              width="10"
              height="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="8" cy="8" r="3" />
              <circle cx="16" cy="9" r="3" />
              <path d="M3 20c0-3 2.5-5 5-5" />
              <path d="M13 20c0-3 2.5-5 5-5" />
            </svg>
            Persone
            <span className="tooltip">{"Ricalcola persone"}</span>
          </button>
          <button
            type="button"
            onClick={toggleExcludeSelect}
            disabled={selectionMode && selectionMode !== "exclude"}
            className={`has-tooltip flex-1 py-1 rounded-lg font-black uppercase active:scale-[0.99] transition flex items-center justify-center gap-1 text-[calc(var(--chef-font-size,16px)*0.5)] ${showExcludeSelect ? "text-white lisa-bg-accent hover:opacity-90" : "text-slate-500 bg-slate-100 hover:bg-slate-200"} ${selectionMode && selectionMode !== "exclude" ? "opacity-40 cursor-not-allowed hover:bg-slate-100 hover:text-slate-500" : ""}`}
          >
            <svg
              viewBox="0 0 24 24"
              width="10"
              height="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="9" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
            Escludi
            <span className="tooltip">{"Segna come comprato"}</span>
          </button>
        </div>

        {showIngredientSelect && selectedIngredientIndex !== null && (
          <div className="mt-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
            <div className="font-black text-slate-500 uppercase mb-1 text-[calc(var(--chef-font-size,16px)*0.56)]">
              Sostituisci ingrediente
            </div>
            <input
              type="text"
              value={altIngredientName}
              onChange={(e) => setAltIngredientName(e.target.value)}
              placeholder={"Alternativa..."}
              className="w-full bg-white border border-slate-200 rounded-md px-2 py-1 font-bold text-slate-700 focus:outline-none focus:border-blue-500 text-[calc(var(--chef-font-size,16px)*0.625)]"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAltIngredientName("")}
                className="flex-1 py-1 rounded-md font-black uppercase text-slate-500 bg-slate-100 hover:bg-slate-200 text-[calc(var(--chef-font-size,16px)*0.56)]"
                disabled={isLoading}
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={recalcIngredientsForSubstitution}
                className={`flex-1 py-1 rounded-md font-black uppercase text-white lisa-bg-accent hover:opacity-90 flex items-center justify-center text-[calc(var(--chef-font-size,16px)*0.56)] ${isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                disabled={isLoading}
              >
                {isLoading ? <span className="mini-loader mr-2"></span> : null}Conferma
              </button>
            </div>
          </div>
        )}

        {showQuantitySelect && selectedQuantityIndex !== null && (
          <div className="mt-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
            <div className="font-black text-slate-500 uppercase mb-1 text-[calc(var(--chef-font-size,16px)*0.56)]">
              Nuova quantita{quantityUnit ? ` (${quantityUnit})` : ""}
            </div>
            <input
              type="text"
              value={quantityValue}
              onChange={(e) => setQuantityValue(e.target.value)}
              placeholder={"Quantità..."}
              className="w-full bg-white border border-slate-200 rounded-md px-2 py-1 font-bold text-slate-700 focus:outline-none focus:border-blue-500 text-[calc(var(--chef-font-size,16px)*0.625)]"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setQuantityValue("");
                  setShowQuantitySelect(false);
                  setSelectedQuantityIndex(null);
                  setQuantityUnit("");
                }}
                className="flex-1 py-1 rounded-md font-black uppercase text-slate-500 bg-slate-100 hover:bg-slate-200 text-[calc(var(--chef-font-size,16px)*0.56)]"
                disabled={isLoading}
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={recalcIngredientsForQuantity}
                className={`flex-1 py-1 rounded-md font-black uppercase text-white lisa-bg-accent hover:opacity-90 flex items-center justify-center text-[calc(var(--chef-font-size,16px)*0.56)] ${isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                disabled={isLoading}
              >
                {isLoading ? <span className="mini-loader mr-2"></span> : null}Conferma
              </button>
            </div>
          </div>
        )}

        {showPeopleInput && (
          <div className="mt-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
            <div className="font-black text-slate-500 uppercase mb-1 text-[calc(var(--chef-font-size,16px)*0.56)]">
              Ricetta per persone
            </div>
            <input
              type="number"
              min="1"
              value={peopleCount}
              onChange={(e) => setPeopleCount(e.target.value)}
              placeholder={"Numero..."}
              className="w-full bg-white border border-slate-200 rounded-md px-2 py-1 font-bold text-slate-700 focus:outline-none focus:border-blue-500 text-[calc(var(--chef-font-size,16px)*0.625)]"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPeopleCount("");
                  setShowPeopleInput(false);
                }}
                className="flex-1 py-1 rounded-md font-black uppercase text-slate-500 bg-slate-100 hover:bg-slate-200 text-[calc(var(--chef-font-size,16px)*0.56)]"
                disabled={isLoading}
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={recalcIngredientsForPeople}
                className={`flex-1 py-1 rounded-md font-black uppercase text-white lisa-bg-accent hover:opacity-90 flex items-center justify-center text-[calc(var(--chef-font-size,16px)*0.56)] ${isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                disabled={isLoading}
              >
                {isLoading ? <span className="mini-loader mr-2"></span> : null}Conferma
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default RecipeConfirmModal;
