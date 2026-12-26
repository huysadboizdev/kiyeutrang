/**
 * Shared portrait loading & client-side 3:4 JPEG export helpers.
 */

function probeImage(src) {
  return new Promise((resolve) => {
    const probe = new Image();
    probe.onload = () => resolve(true);
    probe.onerror = () => resolve(false);
    probe.src = src;
  });
}

export function getSavedPortraitPreview(key) {
  try {
    const value = window.localStorage?.getItem(key);
    return value && value.startsWith('data:image/') ? value : null;
  } catch {
    return null;
  }
}

export function savePortraitPreview(key, dataUrl) {
  try {
    window.localStorage?.setItem(key, dataUrl);
    return true;
  } catch {
    return false;
  }
}

export function clearPortraitPreview(key) {
  try {
    window.localStorage?.removeItem(key);
  } catch {
    // Ignore storage access errors in restricted modes
  }
}

/**
 * Resolve portrait image in priority order:
 * 1. Static files in assets/img/ (portrait.jpg/jpeg/png/webp)
 * 2. Local preview saved from tao-thiep.html
 * 3. Placeholder SVG fallback
 */
export async function resolvePortraitInto(imgElement, config) {
  if (!imgElement) return 'fallback';

  const candidates = config.portraitCandidates?.length
    ? config.portraitCandidates
    : [config.portraitSrc];

  for (const src of candidates) {
    if (await probeImage(src)) {
      imgElement.src = src;
      return 'file';
    }
  }

  const savedPreview = getSavedPortraitPreview(config.localPreviewKey);
  if (savedPreview) {
    imgElement.src = savedPreview;
    return 'preview';
  }

  imgElement.src = config.portraitFallbackSrc;
  return 'fallback';
}

/**
 * Convert any user-picked image into a crisp 900x1200 (3:4) portrait JPEG DataURL.
 */
export async function renderPortraitToJpegDataUrl(file) {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const sourceImg = new Image();
    await new Promise((resolve, reject) => {
      sourceImg.onload = resolve;
      sourceImg.onerror = () => reject(new Error('Không đọc được tệp ảnh này'));
      sourceImg.src = bitmapUrl;
    });

    const targetW = 900;
    const targetH = 1200;
    const targetRatio = targetW / targetH;
    const srcW = sourceImg.naturalWidth || targetW;
    const srcH = sourceImg.naturalHeight || targetH;
    const srcRatio = srcW / srcH;

    let sx = 0;
    let sy = 0;
    let sWidth = srcW;
    let sHeight = srcH;

    if (srcRatio > targetRatio) {
      sWidth = srcH * targetRatio;
      sx = (srcW - sWidth) / 2;
    } else if (srcRatio < targetRatio) {
      sHeight = srcW / targetRatio;
      // Bias slightly toward upper third so heads/faces stay well-framed
      sy = (srcH - sHeight) * 0.22;
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas không khả dụng');

    ctx.fillStyle = '#faf6ee';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(sourceImg, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);

    return canvas.toDataURL('image/jpeg', 0.9);
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
