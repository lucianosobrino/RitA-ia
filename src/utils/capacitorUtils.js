export const isNativeCapacitor = () =>
  Boolean(
    window?.Capacitor &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform(),
  );

export const isNativeCapacitorRuntime = isNativeCapacitor;

export const isAndroidCapacitor = () =>
  Boolean(
    isNativeCapacitor() &&
      typeof window.Capacitor?.getPlatform === "function" &&
      window.Capacitor.getPlatform() === "android",
  );

export const openAndroidAppSettings = async () => {
  try {
    if (!isAndroidCapacitor()) return false;
    const appPlugin =
      window.Capacitor?.Plugins?.App ||
      (typeof window.Capacitor?.registerPlugin === "function"
        ? window.Capacitor.registerPlugin("App")
        : null);
    if (!appPlugin?.openSettings) return false;
    await appPlugin.openSettings();
    return true;
  } catch (err) {
    console.log("[DEBUG] Apertura impostazioni Android non riuscita:", err);
    return false;
  }
};

export const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    console.warn("[DEBUG] navigator.clipboard fallito, provo fallback:", e);
  }

  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand("copy");
    document.body.removeChild(textArea);
    return successful;
  } catch (err) {
    console.error("[DEBUG] Fallback copia fallito:", err);
    return false;
  }
};
