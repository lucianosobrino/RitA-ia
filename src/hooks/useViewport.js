
import { useEffect } from 'react';

export const useViewport = (showSplash) => {
  useEffect(() => {
    const readCssSafeTop = () => {
      try {
        const probe = document.createElement("div");
        probe.style.cssText =
          "position:fixed;top:0;left:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-top:constant(safe-area-inset-top);";
        document.body.appendChild(probe);
        const computedTop = parseFloat(window.getComputedStyle(probe).paddingTop || "0") || 0;
        document.body.removeChild(probe);
        return computedTop;
      } catch {
        return 0;
      }
    };

    const readCssSafeBottom = () => {
      try {
        const probe = document.createElement("div");
        probe.style.cssText =
          "position:fixed;bottom:0;left:0;visibility:hidden;padding-bottom:env(safe-area-inset-bottom);padding-bottom:constant(safe-area-inset-bottom);";
        document.body.appendChild(probe);
        const computedBottom = parseFloat(window.getComputedStyle(probe).paddingBottom || "0") || 0;
        document.body.removeChild(probe);
        return computedBottom;
      } catch {
        return 0;
      }
    };

    const applyViewportHeight = () => {
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const vh = `${Math.round(viewportHeight)}px`;
      document.documentElement.style.setProperty("--lisa-vh", vh);

      const vvOffsetTop = Number(window.visualViewport?.offsetTop || 0);
      const cssSafeTop = readCssSafeTop();
      const cssSafeBottom = readCssSafeBottom();
      const isNativeAndroid =
        /android/i.test(String(navigator.userAgent || "")) &&
        Boolean(window.Capacitor?.isNativePlatform?.());
      const fallbackAndroidTop = isNativeAndroid ? 12 : 0;
      const safeTop = Math.max(vvOffsetTop, cssSafeTop, fallbackAndroidTop);
      document.documentElement.style.setProperty("--lisa-safe-top", `${Math.round(safeTop)}px`);
      document.documentElement.style.setProperty("--lisa-safe-bottom", `${Math.round(cssSafeBottom)}px`);

      const vvHeight = Number(window.visualViewport?.height || window.innerHeight);
      const vvTop = Number(window.visualViewport?.offsetTop || 0);
      const keyboardInset = Math.max(0, Math.round(window.innerHeight - (vvHeight + vvTop)));
      const keyboardOpen = keyboardInset > 110;
      document.documentElement.style.setProperty("--lisa-keyboard-inset", `${keyboardInset}px`);
      document.body.classList.toggle("lisa-keyboard-open", keyboardOpen);
    };

    applyViewportHeight();
    window.addEventListener("resize", applyViewportHeight);
    window.addEventListener("orientationchange", applyViewportHeight);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", applyViewportHeight);
      window.visualViewport.addEventListener("scroll", applyViewportHeight);
    }

    return () => {
      window.removeEventListener("resize", applyViewportHeight);
      window.removeEventListener("orientationchange", applyViewportHeight);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", applyViewportHeight);
        window.visualViewport.removeEventListener("scroll", applyViewportHeight);
      }
      document.body.classList.remove("lisa-keyboard-open");
      document.documentElement.style.setProperty("--lisa-keyboard-inset", "0px");
    };
  }, []);

  useEffect(() => {
    if (showSplash) {
      document.body.classList.add("show-splash");
    } else {
      document.body.classList.remove("show-splash");
    }
  }, [showSplash]);

  useEffect(() => {
    document.documentElement.style.setProperty("--watermark-bg-size", "cover");
    document.documentElement.style.setProperty("--watermark-bg-position", "center center");
  }, []);
};
