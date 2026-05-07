let receiptPhotoDbPromise = null;

export const openReceiptPhotoDb = () => {
  if (receiptPhotoDbPromise) return receiptPhotoDbPromise;
  receiptPhotoDbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB non disponibile"));
      return;
    }
    const request = indexedDB.open("lisa_receipt_photos_db", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("photos")) {
        db.createObjectStore("photos", { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Errore apertura DB foto"));
  });
  return receiptPhotoDbPromise;
};

export const saveReceiptPhotoToDb = async (recordId, dataUrl) => {
  if (!recordId || !dataUrl) return;
  const db = await openReceiptPhotoDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    tx.objectStore("photos").put({ id: String(recordId), dataUrl: String(dataUrl), savedAt: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Errore salvataggio foto"));
  });
};

export const loadReceiptPhotoFromDb = async (recordId) => {
  if (!recordId) return "";
  const db = await openReceiptPhotoDb();
  return await new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readonly");
    const req = tx.objectStore("photos").get(String(recordId));
    req.onsuccess = () => resolve(String(req.result?.dataUrl || ""));
    req.onerror = () => reject(req.error || new Error("Errore lettura foto"));
  });
};

export const deleteReceiptPhotoFromDb = async (recordId) => {
  if (!recordId) return;
  const db = await openReceiptPhotoDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    tx.objectStore("photos").delete(String(recordId));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Errore eliminazione foto"));
  });
};

export const stripReceiptPhotoFromRecord = (record) => {
  if (!record || typeof record !== "object") return record;
  const inlinePhoto = String(record?.receiptPhotoDataUrl || "").trim();
  const hasInlinePhoto = inlinePhoto.startsWith("data:image/");
  const { receiptPhotoDataUrl, ...rest } = record;
  if (hasInlinePhoto || rest?.hasReceiptPhoto) {
    return { ...rest, hasReceiptPhoto: true };
  }
  return rest;
};
