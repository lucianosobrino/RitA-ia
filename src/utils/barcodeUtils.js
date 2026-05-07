import { normalizeBarcodeFormatValue } from "./storeUtils";
import { fileToDataUrl } from "./fileUtils";

export const deriveLoyaltyCardNameFromFile = (fileName) => {
  const label = (fileName || "").replace(/\.[^.]+$/, "").trim();
  if (!label) return "Carta fedeltà";
  return label
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export const loadImageAsDataUrlFromRemote = async (url) => {
  const response = await fetch(url, { mode: "cors" });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const blob = await response.blob();
  const supportedType = ["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(
    (blob.type || "").toLowerCase(),
  );
  if (!supportedType) {
    throw new Error("Tipo file non supportato.");
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Lettura immagine fallita"));
    reader.readAsDataURL(blob);
  });

  return String(dataUrl || "");
};

export const decodeBarcodeWithZxingImageElement = async (imageElement) => {
  if (!window.ZXingBrowser?.BrowserMultiFormatReader) return { value: "", format: "" };
  try {
    const reader = new window.ZXingBrowser.BrowserMultiFormatReader();
    const result = await reader.decodeFromImageElement(imageElement);
    return {
      value: (result?.text || "").toString().trim(),
      format: normalizeBarcodeFormatValue(result?.format || ""),
    };
  } catch {
    return { value: "", format: "" };
  }
};

export const decodeBarcodeWithZxingCanvas = async (canvas) => {
  if (!window.ZXingBrowser?.BrowserMultiFormatReader) return { value: "", format: "" };
  try {
    const reader = new window.ZXingBrowser.BrowserMultiFormatReader();
    const result = await reader.decodeFromCanvas(canvas);
    return {
      value: (result?.text || "").toString().trim(),
      format: normalizeBarcodeFormatValue(result?.format || ""),
    };
  } catch {
    return { value: "", format: "" };
  }
};

export const loadImageSourceFromFile = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = reader.result.toString();
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });

export const closeImageSource = (source) => {
  if (source instanceof Image) {
    source.src = "";
  }
};

export const buildBarcodeAttemptCanvases = (imageSource) => {
  const canvases = [];
  const { width, height } = imageSource;

  // 1. Full image
  const fullCanvas = document.createElement("canvas");
  fullCanvas.width = width;
  fullCanvas.height = height;
  const fullCtx = fullCanvas.getContext("2d");
  if (fullCtx) {
    fullCtx.drawImage(imageSource, 0, 0);
    canvases.push(fullCanvas);
  }

  // 2. Center crop (common for loyalty cards)
  const targetAspect = 1.58;
  const maxCropWidth = width * 0.95;
  const maxCropHeight = height * 0.95;
  let cropWidth = maxCropWidth;
  let cropHeight = cropWidth / targetAspect;
  if (cropHeight > maxCropHeight) {
    cropHeight = maxCropHeight;
    cropWidth = cropHeight * targetAspect;
  }
  const sx = (width - cropWidth) / 2;
  const sy = (height - cropHeight) / 2;

  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = cropWidth;
  cropCanvas.height = cropHeight;
  const cropCtx = cropCanvas.getContext("2d");
  if (cropCtx) {
    cropCtx.drawImage(imageSource, sx, sy, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
    canvases.push(cropCanvas);
  }

  return canvases;
};

export const detectBarcodeWithZxing = async (file) => {
  if (!file) return { value: "", format: "" };
  if (!window.ZXingBrowser?.BrowserMultiFormatReader) return { value: "", format: "" };

  const imageDataUrl = await fileToDataUrl(file);
  if (imageDataUrl) {
    const originalImage = await new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = imageDataUrl;
    });
    if (originalImage) {
      const directResult = await decodeBarcodeWithZxingImageElement(originalImage);
      if (directResult?.value) return directResult;
    }
  }

  const imageSource = await loadImageSourceFromFile(file);
  if (!imageSource) return { value: "", format: "" };

  try {
    const attemptCanvases = buildBarcodeAttemptCanvases(imageSource);
    for (const canvas of attemptCanvases) {
      const detected = await decodeBarcodeWithZxingCanvas(canvas);
      if (detected?.value) return detected;
    }
    return { value: "", format: "" };
  } finally {
    closeImageSource(imageSource);
  }
};

export const detectBarcodeFromImageFile = async (file) => {
  const diag = {
    fileType: (file?.type || "n/a").toString(),
    fileSizeKb: Number.isFinite(file?.size) ? Math.round(file.size / 1024) : "n/a",
    hasBarcodeDetector: typeof window.BarcodeDetector === "function",
    hasCreateImageBitmap: typeof createImageBitmap === "function",
    hasZxing: Boolean(window.ZXingBrowser?.BrowserMultiFormatReader),
    supportedFormats: "n/a",
    stage: "init",
  };

  if (!file) {
    return { value: "", format: "", diag: "file-missing" };
  }
  
  if (!diag.hasBarcodeDetector) {
    const zxingResult = await detectBarcodeWithZxing(file);
    if (zxingResult?.value) {
      return {
        value: zxingResult.value,
        format: zxingResult.format || "",
        diag: `ok-zxing-fallback;type=${diag.fileType};sizeKb=${diag.fileSizeKb}`,
      };
    }
    return {
      value: "",
      format: "",
      diag:
        `zxing-no-detect;barcodeDetector=no;zxing=${diag.hasZxing ? "yes" : "no"};` +
        `type=${diag.fileType};sizeKb=${diag.fileSizeKb}`,
    };
  }

  if (!diag.hasCreateImageBitmap) {
    return {
      value: "",
      format: "",
      diag: `image-bitmap-missing;type=${diag.fileType};sizeKb=${diag.fileSizeKb}`,
    };
  }

  let detector = null;
  try {
    detector = new window.BarcodeDetector();
  } catch (detectorError) {
    return {
      value: "",
      format: "",
      diag: `detector-init-failed:${String(detectorError?.message || detectorError)}`,
    };
  }

  const bitmap = await createImageBitmap(file);
  try {
    const results = await detector.detect(bitmap);
    const firstResult = results?.[0] || null;
    const value = (firstResult?.rawValue || "").toString().trim();
    if (value) {
      return {
        value,
        format: normalizeBarcodeFormatValue(firstResult?.format || ""),
        diag: `ok-native;type=${diag.fileType};sizeKb=${diag.fileSizeKb}`,
      };
    }
    
    // Try ZXing as fallback
    const zxingResult = await detectBarcodeWithZxing(file);
    return {
      value: zxingResult.value,
      format: zxingResult.format,
      diag: `native-fail-zxing-fallback;type=${diag.fileType};sizeKb=${diag.fileSizeKb}`,
    };
  } catch (err) {
    return { value: "", format: "", diag: `error:${err.message}` };
  } finally {
    if (typeof bitmap.close === "function") bitmap.close();
  }
};
