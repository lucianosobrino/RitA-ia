
const STORE_MEDIA_DB_NAME = "chef_store_media_db";
const STORE_MEDIA_DB_VERSION = 1;
const STORE_MEDIA_OBJECT = "store_media";

const openStoreMediaDb = () =>
  new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB non disponibile"));
      return;
    }

    const request = window.indexedDB.open(STORE_MEDIA_DB_NAME, STORE_MEDIA_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_MEDIA_OBJECT)) {
        db.createObjectStore(STORE_MEDIA_OBJECT);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Errore apertura IndexedDB"));
  });

export const putStoreMedia = async (key, dataUrl) => {
  if (!key || !dataUrl) return;
  const db = await openStoreMediaDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEDIA_OBJECT, "readwrite");
    const store = tx.objectStore(STORE_MEDIA_OBJECT);
    store.put(dataUrl, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Errore salvataggio media"));
    tx.onabort = () => reject(tx.error || new Error("Salvataggio media annullato"));
  });
  db.close();
};

export const deleteStoreMedia = async (key) => {
  if (!key) return;
  const db = await openStoreMediaDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEDIA_OBJECT, "readwrite");
    const store = tx.objectStore(STORE_MEDIA_OBJECT);
    store.delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Errore eliminazione media"));
    tx.onabort = () => reject(tx.error || new Error("Eliminazione media annullata"));
  });
  db.close();
};

export const buildStoreMediaKey = (storeName, side) => {
  const normalizedName = (storeName || "store")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `store_media:${normalizedName || "store"}:${side}`;
};
