import React from 'react';

const CategoryWizardModal = ({
  categoryWizardOpen,
  categoryOptions,
  pendingCategoryItems,
  currentPendingIndex,
  addPendingItemWithCategory,
  normalizeListItemIdentity
}) => {
  if (!categoryWizardOpen) return null;

  const sortedCategories = ["Altro", ...categoryOptions.filter((cat) => cat !== "Altro")];
  const currentItem = pendingCategoryItems[currentPendingIndex];
  const displayName = typeof currentItem === "string"
    ? normalizeListItemIdentity(currentItem).displayName
    : normalizeListItemIdentity(
        currentItem?.name || "",
        currentItem?.note || "",
      ).displayName;

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[var(--z-modal-base,3000000)] flex items-center justify-center p-6">
      <div className="lisa-surface rounded-[2.5rem] w-full max-w-xs p-8 shadow-2xl text-center">
        <h3 className="text-lg font-black uppercase mb-4 text-inherit">Categoria</h3>
        <p className="text-sm font-black text-blue-600 mb-6 uppercase">
          "{displayName}"
        </p>
        <div className="grid grid-cols-2 gap-2 mb-6 max-h-60 overflow-y-auto pr-1">
          {sortedCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => addPendingItemWithCategory(cat)}
              className="px-2.5 py-1.5 text-[9px] font-bold uppercase rounded-xl lisa-list-surface border border-slate-100/10"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryWizardModal;
