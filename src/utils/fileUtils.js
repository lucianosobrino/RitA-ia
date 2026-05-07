export const fileToBase64Data = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = (reader.result || "").toString();
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result || "").toString());
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const fileToResizedDataUrl = (file, maxSize = 1100, quality = 0.72) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve((reader.result || "").toString());
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve((reader.result || "").toString());
      img.src = (reader.result || "").toString();
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

export const fileToCardAreaDataUrl = (file, maxLongSide = 900, quality = 0.66) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sourceWidth = img.width;
        const sourceHeight = img.height;

        const targetAspect = 1.58;
        const maxCropWidth = sourceWidth * 0.92;
        const maxCropHeight = sourceHeight * 0.8;

        let cropWidth = maxCropWidth;
        let cropHeight = cropWidth / targetAspect;

        if (cropHeight > maxCropHeight) {
          cropHeight = maxCropHeight;
          cropWidth = cropHeight * targetAspect;
        }

        cropWidth = Math.max(1, Math.round(cropWidth));
        cropHeight = Math.max(1, Math.round(cropHeight));

        const sx = Math.max(0, Math.round((sourceWidth - cropWidth) / 2));
        const sy = Math.max(0, Math.round((sourceHeight - cropHeight) / 2));

        const scale = Math.min(maxLongSide / Math.max(cropWidth, cropHeight), 1);
        const outputWidth = Math.max(1, Math.round(cropWidth * scale));
        const outputHeight = Math.max(1, Math.round(cropHeight * scale));

        const canvas = document.createElement("canvas");
        canvas.width = outputWidth;
        canvas.height = outputHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve((reader.result || "").toString());
          return;
        }

        ctx.drawImage(img, sx, sy, cropWidth, cropHeight, 0, 0, outputWidth, outputHeight);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve((reader.result || "").toString());
      img.src = (reader.result || "").toString();
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

export const fileToThumbnailDataUrl = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 220;
        const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve("");
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => resolve("");
      img.src = (reader.result || "").toString();
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

export const computeLogoCropRect = (imageWidth, imageHeight, zoomValue, panXValue, panYValue) => {
  const targetAspect = 16 / 9;
  const sourceAspect = imageWidth / imageHeight;

  let baseWidth = imageWidth;
  let baseHeight = imageHeight;
  if (sourceAspect > targetAspect) {
    baseHeight = imageHeight;
    baseWidth = baseHeight * targetAspect;
  } else {
    baseWidth = imageWidth;
    baseHeight = baseWidth / targetAspect;
  }

  const zoom = Math.max(1, Number(zoomValue) || 1);
  const cropWidth = baseWidth / zoom;
  const cropHeight = baseHeight / zoom;

  const maxCenterXShift = Math.max(0, (imageWidth - cropWidth) / 2);
  const maxCenterYShift = Math.max(0, (imageHeight - cropHeight) / 2);

  const panX = Math.max(-1, Math.min(1, Number(panXValue) || 0));
  const panY = Math.max(-1, Math.min(1, Number(panYValue) || 0));

  const centerX = imageWidth / 2 + maxCenterXShift * panX;
  const centerY = imageHeight / 2 + maxCenterYShift * panY;

  let sx = centerX - cropWidth / 2;
  let sy = centerY - cropHeight / 2;

  sx = Math.max(0, Math.min(sx, imageWidth - cropWidth));
  sy = Math.max(0, Math.min(sy, imageHeight - cropHeight));

  return { sx, sy, sw: cropWidth, sh: cropHeight };
};

export const buildLogoCropDataUrl = (
  sourceDataUrl,
  zoomValue,
  panXValue,
  panYValue,
  outWidth = 640,
  outHeight = 360,
  quality = 0.82,
) =>
  new Promise((resolve) => {
    if (!sourceDataUrl) {
      resolve("");
      return;
    }

    const img = new Image();
    img.onload = () => {
      const { sx, sy, sw, sh } = computeLogoCropRect(
        img.width,
        img.height,
        zoomValue,
        panXValue,
        panYValue,
      );
      const canvas = document.createElement("canvas");
      canvas.width = outWidth;
      canvas.height = outHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve("");
        return;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outWidth, outHeight);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => resolve("");
    img.src = sourceDataUrl;
  });
