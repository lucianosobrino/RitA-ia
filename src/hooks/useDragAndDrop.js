
export const useDragAndDrop = (items, setItems, setCategoryMap) => {
  const onDragStartItem = (e, itemId) => {
    e.dataTransfer.setData("text/plain", String(itemId));
  };

  const onDropCategory = (e, targetCat) => {
    const idStr = e.dataTransfer.getData("text/plain");
    if (!idStr) return;
    const id = Number(idStr);
    const movedItem = items.find((i) => i.id === id);

    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, category: targetCat } : i)));

    // aggiorna anche la mappa per il nome di questo item
    if (movedItem) {
      const norm = (movedItem.name || "").toLowerCase();
      setCategoryMap((prevMap) => ({
        ...prevMap,
        [norm]: targetCat,
      }));
    }
  };

  const onDragOverCategory = (e) => {
    e.preventDefault();
  };

  return { onDragStartItem, onDropCategory, onDragOverCategory };
};
