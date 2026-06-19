
export const getStorage = () => {
  const cap = window.Capacitor;
  return cap?.Plugins?.Preferences || cap?.Preferences;
};

export const getItem = async (key) => {
  const storage = getStorage();
  try {
    if (storage) {
      const result = await storage.get({ key });
      return result?.value;
    }
    return localStorage.getItem(key);
  } catch (e) {
    console.warn(`Storage read error for ${key}:`, e);
    return localStorage.getItem(key);
  }
};

export const setItem = async (key, value) => {
  const storage = getStorage();
  try {
    if (storage) {
      await storage.set({ key, value });
    }
    localStorage.setItem(key, value); // Doppia scrittura per sicurezza
  } catch (e) {
    console.error(`Storage write error for ${key}:`, e);
    try { localStorage.setItem(key, value); } catch (e2) {}
  }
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
