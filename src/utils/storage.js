
export const getStorage = () => {
  return window.Capacitor?.Plugins?.Preferences || window.Capacitor?.Preferences;
};

export const getItem = async (key) => {
  const storage = getStorage();
  if (storage) {
    const { value } = await storage.get({ key });
    return value;
  }
  return localStorage.getItem(key);
};

export const setItem = async (key, value) => {
  const storage = getStorage();
  if (storage) {
    await storage.set({ key, value });
    // Aggiorna anche localStorage come fallback sincrono per l'inizializzazione al boot
    localStorage.setItem(key, value);
    return;
  }
  localStorage.setItem(key, value);
};

export const getItemSync = (key) => {
  // Synchronous fallback for initialization if needed, 
  // though Capacitor Preferences is async-only.
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
