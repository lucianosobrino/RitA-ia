
import { useState, useEffect, useCallback, useMemo } from 'react';
import * as storage from '../utils/storage';

/**
 * Hook per la gestione della libreria prodotti (prodotti conosciuti e loro categorie).
 * Utilizza le chiavi originali per compatibilità con il backup:
 * - chef_products_copy: elenco nomi prodotti (string[])
 * - chef_category_map: mappa nome -> categoria ({ [name]: categoryId })
 */
export const useProductLibrary = () => {
  // Elenco dei nomi prodotti (per autocompletamento e base della libreria)
  const [copiedProducts, setCopiedProducts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("chef_products_copy") || "null");
      if (Array.isArray(saved)) {
        return saved.filter(Boolean);
      }
      // Fallback: prova a estrarre dai prodotti in lista se presente (compatibilità)
      const fallbackItems = JSON.parse(localStorage.getItem("chef_items") || "[]");
      const fallbackNames = fallbackItems.map((i) => i.name).filter(Boolean);
      return Array.from(new Set(fallbackNames)).sort((a, b) => a.localeCompare(b, "it"));
    } catch {
      return [];
    }
  });

  // Mappa nome -> categoria
  const [categoryMap, setCategoryMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chef_category_map") || "{}");
    } catch {
      return {};
    }
  });

  const [tempProductName, setTempProductName] = useState("");
  const [tempProductCategory, setTempProductCategory] = useState("");

  // Persistenza
  useEffect(() => {
    const persist = async () => {
      await storage.setItem("chef_products_copy", JSON.stringify(copiedProducts));
      await storage.setItem("chef_category_map", JSON.stringify(categoryMap));
    };
    persist();
  }, [copiedProducts, categoryMap]);

  // Derivazione della "Libreria Prodotti" per la UI (array di oggetti)
  const productLibrary = useMemo(() => {
    return (copiedProducts || []).filter(Boolean).map((name) => {
      const norm = name.toLowerCase().trim();
      return {
        id: norm,
        name: name,
        categoryId: categoryMap[norm] || "altro"
      };
    });
  }, [copiedProducts, categoryMap]);

  const handleAddProduct = useCallback(() => {
    if (!tempProductName.trim()) return;
    const name = tempProductName.trim();
    const catId = tempProductCategory || "altro";
    const norm = name.toLowerCase().trim();

    setCopiedProducts((prev) => {
      if (prev.some(n => n && n.toLowerCase().trim() === norm)) return prev;
      return [...prev, name].sort((a, b) => a.localeCompare(b, "it"));
    });

    setCategoryMap((prev) => ({
      ...prev,
      [norm]: catId
    }));

    setTempProductName("");
    setTempProductCategory("");
  }, [tempProductName, tempProductCategory]);

  const handleRemoveProduct = useCallback((id) => {
    if (!id) return;
    // In questo caso l'ID è il nome normalizzato
    const norm = id.toLowerCase().trim();
    setCopiedProducts((prev) => (prev || []).filter(n => n && n.toLowerCase().trim() !== norm));
    setCategoryMap((prev) => {
      const next = { ...prev };
      delete next[norm];
      return next;
    });
  }, []);

  const registerProduct = useCallback((name, categoryId) => {
    if (!name || typeof name !== 'string') return;
    const norm = name.toLowerCase().trim();
    
    setCopiedProducts((prev) => {
      const current = prev || [];
      if (current.some(n => n && n.toLowerCase().trim() === norm)) return current;
      return [...current, name.trim()].sort((a, b) => a.localeCompare(b, "it"));
    });

    if (categoryId) {
      setCategoryMap((prev) => ({
        ...prev,
        [norm]: categoryId
      }));
    }
  }, []);

  return {
    productLibrary,
    copiedProducts,
    setCopiedProducts,
    categoryMap,
    setCategoryMap,
    tempProductName,
    setTempProductName,
    tempProductCategory,
    setTempProductCategory,
    handleAddProduct,
    handleRemoveProduct,
    registerProduct
  };
};
