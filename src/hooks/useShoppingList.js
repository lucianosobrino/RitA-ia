
import { useState, useEffect, useRef, useMemo } from 'react';
import * as storage from '../utils/storage';
import {
  normalizeListItemIdentity,
  getListItemBaseName
} from '../utils/formatting';

/**
 * Hook per la gestione della lista della spesa.
 * @param {Object} options 
 * @param {Function} options.onProductAdded Callback quando viene aggiunto un nuovo prodotto
 * @param {Array} options.copiedProducts Elenco nomi prodotti conosciuti (da useProductLibrary)
 * @param {Function} options.setCopiedProducts Setter per copiedProducts
 * @param {Object} options.categoryMap Mappa nome -> categoria (da useProductLibrary)
 * @param {Function} options.setCategoryMap Setter per categoryMap
 * @param {Function} options.registerProduct Funzione per registrare un prodotto nella libreria
 */
export const useShoppingList = ({
  copiedProducts,
  setCopiedProducts,
  categoryMap,
  setCategoryMap,
  registerProduct
}) => {
  // Stato principale della lista (prodotti attualmente da comprare)
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_items") || "[]");
    } catch {
      return [];
    }
  });

  const [manualNames, setManualNames] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem("chef_manual_names") || "[]"));
    } catch {
      return new Set();
    }
  });

  const persistTimerRef = useRef(null);

  // Effetto per la persistenza automatica degli items e manualNames
  useEffect(() => {
    if (persistTimerRef.current) clearTimeout(persistTimerRef.current);

    persistTimerRef.current = setTimeout(async () => {
      await storage.setItem("chef_items", JSON.stringify(items));
      await storage.setItem("chef_manual_names", JSON.stringify(Array.from(manualNames)));
      persistTimerRef.current = null;
    }, 150);

    return () => {
      if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    };
  }, [items, manualNames]);

  // Prodotti locali per autocompletamento (proxy da props)
  const localProducts = useMemo(() => {
    return Array.from(new Set((copiedProducts || []).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, "it"),
    );
  }, [copiedProducts]);

  /**
   * Memorizza i nomi dei prodotti per suggerimenti futuri.
   */
  const rememberProducts = (products) => {
    const productEntries = (products || [])
      .map((p) => {
        if (typeof p === "string") return { name: p.trim(), category: null };
        return { 
          name: (p?.name || p?.n || "").trim(), 
          category: p?.category || p?.c || null 
        };
      })
      .filter((e) => e.name);

    if (productEntries.length === 0) return;

    setCopiedProducts((prev) => {
      const byName = new Map((prev || []).filter(Boolean).map((name) => [name.toLowerCase().trim(), name]));
      productEntries.forEach((entry) => {
        const key = entry.name.toLowerCase().trim();
        if (!byName.has(key)) {
          byName.set(key, entry.name);
          // Registra nella libreria
          if (registerProduct) {
            registerProduct(entry.name, entry.category);
          }
        }
      });
      return Array.from(byName.values()).sort((a, b) => a.localeCompare(b, "it"));
    });
  };

  /**
   * Elimina un prodotto ovunque (lista e suggerimenti).
   */
  const deleteProductEverywhere = (name) => {
    const norm = (name || "").toLowerCase().trim();
    setItems((prev) => (prev || []).filter((i) => i.name && i.name.toLowerCase().trim() !== norm));
    setCopiedProducts((prev) => (prev || []).filter((p) => p && p.toLowerCase().trim() !== norm));
    setManualNames((prev) => {
      if (!prev.has(norm)) return prev;
      const next = new Set(prev);
      next.delete(norm);
      return next;
    });
    setCategoryMap((prev) => {
      const next = { ...prev };
      delete next[norm];
      return next;
    });
  };

  /**
   * Aggiunge un nuovo elemento alla lista o ne aggiorna uno esistente (evita duplicati).
   */
  const addItem = (parsedItem, note, category, recipeRefIds = [], bought = false) => {
    let name = "";
    let finalNote = "";
    let finalCategory = "Altro";
    let finalRecipeRefIds = Array.isArray(recipeRefIds) ? recipeRefIds : [];

    if (typeof parsedItem === "object" && parsedItem !== null && !Array.isArray(parsedItem)) {
      name = parsedItem.name || "";
      finalNote = parsedItem.note || "";
      // Se l'oggetto ha una categoria, usiamo quella, altrimenti usiamo il secondo o terzo argomento
      finalCategory = parsedItem.category || parsedItem.c || category || note || "Altro";
      if (Array.isArray(parsedItem.recipeRefIds)) {
        finalRecipeRefIds = [...finalRecipeRefIds, ...parsedItem.recipeRefIds];
      }
    } else {
      name = parsedItem || "";
      finalNote = note || "";
      finalCategory = category || "Altro";
    }

    if (!name || typeof name !== "string" || !name.trim()) return null;

    name = name.trim();
    const normName = name.toLowerCase();
    let existingItem = null;

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.name.toLowerCase().trim() === normName);
      if (idx !== -1) {
        const mergedRecipeRefIds = Array.from(
          new Set([...(prev[idx].recipeRefIds || []), ...finalRecipeRefIds]),
        );

        existingItem = {
          ...prev[idx],
          note: finalNote || prev[idx].note,
          category: finalCategory,
          bought: bought,
          recipeRefIds: mergedRecipeRefIds,
        };
        const next = [...prev];
        next[idx] = existingItem;
        return next;
      } else {
        const newItem = {
          id: Date.now() + Math.random(),
          name: name,
          note: finalNote,
          category: finalCategory,
          bought: bought,
          recipeRefIds: finalRecipeRefIds,
        };
        existingItem = newItem;
        return [...prev, newItem];
      }
    });

    if (registerProduct) {
      registerProduct(name, finalCategory);
    }

    rememberProducts([{ name, category: finalCategory }]);

    // Ogni volta che aggiungiamo un prodotto, se è nuovo lo consideriamo "manuale" 
    // per proteggerlo da future re-normalizzazioni automatiche (es. split di 2 parole)
    setManualNames((prev) => {
      if (prev.has(normName)) return prev;
      const next = new Set(prev);
      next.add(normName);
      return next;
    });

    return existingItem;
  };

  /**
   * Rimuove un elemento dalla lista per ID.
   */
  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  /**
   * Inverte lo stato "completato" di un elemento.
   */
  const toggleItemBought = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, bought: !i.bought } : i))
    );
  };

  /**
   * Aggiorna un elemento esistente.
   */
  const updateItem = (id, updates) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...updates } : i))
    );
  };

  /**
   * Salva le modifiche fatte tramite modale di editing (nome/nota).
   */
  const saveListItemEdit = (id, baseDraft, noteDraft) => {
    if (!id || !baseDraft) return false;

    const nextIdentity = normalizeListItemIdentity(baseDraft, noteDraft);
    const targetItem = items.find((item) => item.id === id);

    if (!targetItem) return false;

    const oldNorm = getListItemBaseName(targetItem).toLowerCase().trim();
    const newNorm = String(nextIdentity.name || "").toLowerCase().trim();

    // Segna il nuovo nome come "manuale" per evitare re-formattazioni automatiche future
    setManualNames((prev) => {
      const next = new Set(prev);
      next.add(newNorm);
      return next;
    });

    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, name: nextIdentity.name, note: nextIdentity.note }
          : item,
      ),
    );

    // Se il nome è cambiato, aggiorniamo la categoryMap
    if (oldNorm !== newNorm) {
      setCategoryMap((prev) => {
        const existingCategory = prev?.[oldNorm];
        if (!existingCategory) return prev;
        const next = { ...prev };
        delete next[oldNorm];
        next[newNorm] = existingCategory;
        return next;
      });
    }
    return true;
  };

  const clearBoughtItems = () => {
    setItems((prev) => prev.filter((i) => !i.bought));
  };

  const clearAllItems = () => {
    setItems([]);
  };

  /**
   * Imposta la categoria per un prodotto e la memorizza nella mappa.
   */
  const setItemCategory = (id, category) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    setItems(prev => prev.map(i => i.id === id ? { ...i, category } : i));
    
    const norm = (item.name || "").toLowerCase().trim();
    setCategoryMap(prev => ({
      ...prev,
      [norm]: category
    }));
  };

  return {
    items,
    setItems,
    manualNames,
    localProducts,
    rememberProducts,
    deleteProductEverywhere,
    addItem,
    removeItem,
    toggleItemBought,
    updateItem,
    saveListItemEdit,
    clearBoughtItems,
    clearAllItems,
    setItemCategory
  };
};
