import React, { useRef, useState, useEffect } from "react";
import { CATEGORIES } from "../App";

const ProductList = ({
  groupedItems,
  collapsedCats,
  setCollapsedCats,
  onDropCategory,
  onDragOverCategory,
  onDragStartItem,
  openListItemEditModal,
  handleListItemTouchEnd,
  setItems,
  shoppingListViewMode,
  isListInteractionMode,
  flashBoughtIds,
  openVisibleListItemDeleteModal,
  getListItemDisplayName,
  getListItemBaseName,
  getPriceHistoryForProduct,
  recipeIndexMap,
  recipeTitleMap,
  aiEnabled,
  showSocial,
  setSelectedProductPriceMatchMode,
  setSelectedProductPriceName,
  setShowProductPriceModal,
  forgetCategory,
  aiRecipes,
  toggleAllCategories,
  showDepartmentIcons,
  userCategories,
  children,
}) => {
  const longPressTimerRef = useRef(null);
  const longPressTriggeredRef = useRef(false);
  const [activeItemMenuId, setActiveItemMenuId] = useState(null);

  const getCategoryIcon = (catName) => {
    // Cerca tra le categorie di sistema
    const systemCat = CATEGORIES.find((c) => c.name === catName);
    if (systemCat) return systemCat.icon;

    // Cerca tra le categorie utente
    const userCat = (userCategories || []).find((c) => c.name === catName);
    if (userCat) return userCat.icon;

    return null;
  };

  useEffect(() => {
    if (activeItemMenuId === null) return;
    const handleClickOutside = () => setActiveItemMenuId(null);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [activeItemMenuId]);

  const startLongPress = (e) => {
    longPressTriggeredRef.current = false;
    // Evita loop strani o menu contestuali su mobile
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      toggleAllCategories();
      // Feedback opzionale: se volessi potrei triggerare una vibrazione qui (se supportata)
    }, 800);
  };

  const endLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };
  return (
    <div
      className={`flex-1 min-h-0 ${isListInteractionMode ? "overflow-hidden list-scroll-wrapper" : ""}`}
    >
      <div
        className={`space-y-2 ${isListInteractionMode ? "products-scroll-area h-full overflow-y-auto pr-1 pb-40" : ""}`}
      >
        {Object.entries(groupedItems)
          .sort()
          .map(([cat, list]) => (
            <div key={cat} className="lisa-list-surface rounded-2xl border">
              {/* Header categoria + freccia collapse */}
              <button
                type="button"
                onClick={() => {
                  if (longPressTriggeredRef.current) {
                    longPressTriggeredRef.current = false;
                    return;
                  }
                  setCollapsedCats((prev) => ({ ...prev, [cat]: !prev[cat] }));
                }}
                onMouseDown={startLongPress}
                onMouseUp={endLongPress}
                onMouseLeave={endLongPress}
                onTouchStart={startLongPress}
                onTouchEnd={endLongPress}
                className="lisa-list-header w-full flex items-center justify-between px-3 py-1 rounded-t-2xl"
              >
                <span className="lisa-list-title font-black uppercase tracking-widest text-sm flex items-center gap-2">
                  {showDepartmentIcons && (
                    <span className="text-base leading-none">
                      {getCategoryIcon(cat) || "📦"}
                    </span>
                  )}
                  <span>
                    {cat} • {list.length}
                  </span>
                </span>
                <span className="lisa-list-pill rounded-lg px-2 py-1">
                  {collapsedCats[cat] ? (
                    <svg
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="7 13 12 18 17 13" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="17 11 12 6 7 11" />
                    </svg>
                  )}
                </span>
              </button>

              {collapsedCats[cat] && list.length > 0 && (
                <div className="lisa-list-muted px-3 py-2.5 font-bold text-[calc(var(--chef-font-size,16px)*0.72)] leading-relaxed border-t border-white/20 rounded-b-2xl">
                  {[...list]
                    .sort((a, b) =>
                      a.name.localeCompare(b.name, "it", {
                        sensitivity: "base",
                      }),
                    )
                    .map((item, idx) => (
                      <span key={item.id}>
                        {getListItemDisplayName(item)}
                        {item.q ? ` (${item.q})` : ""}
                        {idx < list.length - 1 ? ", " : ""}
                      </span>
                    ))}
                </div>
              )}

              {/* Lista articoli */}
              {!collapsedCats[cat] && (
                <div
                  className="lisa-list-items-shell overflow-visible divide-y border-t"
                  onDrop={(e) => onDropCategory(e, cat)}
                  onDragOver={onDragOverCategory}
                >
                  {[...list]
                    .sort((a, b) =>
                      a.name.localeCompare(b.name, "it", {
                        sensitivity: "base",
                      }),
                    )
                    .map((item, idx) => {
                      const isLast = idx === list.length - 1;
                      const itemDisplayName = getListItemDisplayName(item);
                      const itemBaseName = getListItemBaseName(item);
                      const itemPriceHistory =
                        getPriceHistoryForProduct(itemDisplayName);
                      const hasItemPriceHistory = itemPriceHistory.length > 0;
                      const recipeRefs = Array.isArray(item.recipeRefIds)
                        ? item.recipeRefIds
                        : item.recipeRefId
                          ? [item.recipeRefId]
                          : [];
                      const recipeItems = recipeRefs
                        .map((refId) => ({
                          refId,
                          index: recipeIndexMap[refId],
                          title: recipeTitleMap[refId] || "",
                        }))
                        .filter((r) => r.index);
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center py-0.5 px-6 ${flashBoughtIds.includes(item.id) ? "flash-bought" : ""} cursor-pointer ${isLast ? "rounded-b-2xl" : ""}`}
                          draggable="true"
                          onDragStart={(e) => onDragStartItem(e, item.id)}
                          onDoubleClick={() => {
                            openListItemEditModal(item);
                          }}
                          onTouchEnd={(event) =>
                            handleListItemTouchEnd(event, item)
                          }
                          onClick={(e) => {
                            // evita che il click dopo il drop dia fastidio
                            if (e.defaultPrevented) return;
                            setItems((prev) =>
                              prev.map((i) =>
                                i.id === item.id
                                  ? { ...i, bought: !i.bought }
                                  : i,
                              ),
                            );
                          }}
                        >
                          <div
                            className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center ml-0 mr-3 shrink-0 ${
                              item.bought
                                ? "bg-green-500 border-green-500"
                                : "lisa-check-unchecked"
                            }`}
                          >
                            {item.bought && (
                              <svg
                                viewBox="0 0 24 24"
                                width="12"
                                height="12"
                                fill="none"
                                stroke="white"
                                strokeWidth="4"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </div>

                          <span
                            className={`flex-1 text-sm font-bold lisa-list-item-text ${item.bought ? "line-through lisa-list-item-text-muted" : recipeItems.length > 0 ? "lisa-list-item-text-accent" : ""}`}
                          >
                            {itemDisplayName}
                            {recipeItems.length > 0 && (
                              <span className="ml-1 inline-flex gap-1">
                                {recipeItems.map(({ refId, index, title }) =>
                                  showSocial ? (
                                    <a
                                      key={refId}
                                      href={`#recipe-social-${refId}`}
                                      className="has-tooltip lisa-list-ref-index text-[8px] leading-none font-black align-super"
                                    >
                                      {index}
                                      {title && (
                                        <span className="tooltip">{title}</span>
                                      )}
                                    </a>
                                  ) : (
                                    <span
                                      key={refId}
                                      className="has-tooltip lisa-list-ref-index text-[8px] leading-none font-black align-super"
                                    >
                                      {index}
                                      {title && (
                                        <span className="tooltip">{title}</span>
                                      )}
                                    </span>
                                  ),
                                )}
                              </span>
                            )}
                            {item.q && (
                              <span className="lisa-list-item-qty ml-1">
                                ({item.q})
                              </span>
                            )}
                          </span>

                          <div className="flex items-center gap-1">
                            {aiEnabled && hasItemPriceHistory && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedProductPriceMatchMode("similar");
                                  setSelectedProductPriceName(itemDisplayName);
                                  setShowProductPriceModal(true);
                                }}
                                className="lisa-list-meta-btn p-1 rounded-lg border border-emerald-300/60 bg-emerald-500/10 text-emerald-800"
                                title="Storico prezzi"
                                aria-label={`Storico prezzi ${itemDisplayName}`}
                              >
                                <span className="flex items-center justify-center w-[14px] h-[14px] text-[13px] font-black leading-none">
                                  €
                                </span>
                              </button>
                            )}

                            <div className="relative inline-block">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveItemMenuId(
                                    activeItemMenuId === item.id
                                      ? null
                                      : item.id,
                                  );
                                }}
                                className="lisa-list-meta-btn p-1"
                                title="Opzioni"
                                aria-label={`Opzioni per ${itemDisplayName}`}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  width="16"
                                  height="16"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                >
                                  <circle
                                    cx="12"
                                    cy="5"
                                    r="1.2"
                                    fill="currentColor"
                                  />
                                  <circle
                                    cx="12"
                                    cy="12"
                                    r="1.2"
                                    fill="currentColor"
                                  />
                                  <circle
                                    cx="12"
                                    cy="19"
                                    r="1.2"
                                    fill="currentColor"
                                  />
                                </svg>
                              </button>

                              {activeItemMenuId === item.id && (
                                <div
                                  className="absolute right-0 top-full mt-1 z-[100] bg-white rounded-lg shadow-xl border border-slate-200 py-1 min-w-[180px]"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                >
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openListItemEditModal(item);
                                      setActiveItemMenuId(null);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      width="14"
                                      height="14"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <path d="M12 20h9" />
                                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                                    </svg>
                                    <span>Modifica</span>
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      forgetCategory(item);
                                      setActiveItemMenuId(null);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      width="14"
                                      height="14"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <path d="M3 17l6-10a2 2 0 0 1 3.4 0l6 10a2 2 0 0 1-1.7 3H4.7A2 2 0 0 1 3 17z" />
                                      <line x1="9" y1="13" x2="15" y2="13" />
                                    </svg>
                                    <span>Cambia reparto</span>
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openVisibleListItemDeleteModal(item);
                                      setActiveItemMenuId(null);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap border-t border-slate-100 mt-1"
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      width="14"
                                      height="14"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                    <span>Rimuovi dalla lista</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          ))}

        {/* Linea di divisione - dentro l'area scorrevole */}
        {aiRecipes.length > 0 && (
          <div className="mx-4 my-6 border-t border-white/20" />
        )}

        {children}
      </div>
    </div>
  );
};

export default ProductList;
