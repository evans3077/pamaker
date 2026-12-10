export const DEFAULT_UPLOAD_MAX_DIMENSION = 1440;
export const DEFAULT_UPLOAD_WEBP_QUALITY = 0.82;

export interface ConstrainedDimensions {
  width: number;
  height: number;
  resized: boolean;
}

export interface OptimizeUploadOptions {
  maxDimension?: number;
  quality?: number;
}

export interface OptimizedImageUploadResult {
  fileName: string;
  dataUrl: string;
  outputMimeType: string;
  originalBytes: number;
  outputBytes: number;
  width: number | null;
  height: number | null;
  wasResized: boolean;
  convertedToWebp: boolean;
  savedPercent: number;
}

/**
 * Downscales dimensions proportionally so neither width nor height exceeds
 * maxDimension while preserving aspect ratio and never upscaling smaller images.
 */
export function computeConstrainedDimensions(
  width: number,
  height: number,
  maxDimension: number = DEFAULT_UPLOAD_MAX_DIMENSION
): ConstrainedDimensions {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return { width: 0, height: 0, resized: false };
  }

  const cleanMax =
    Number.isFinite(maxDimension) && maxDimension > 0
      ? Math.round(maxDimension)
      : DEFAULT_UPLOAD_MAX_DIMENSION;

  if (width <= cleanMax && height <= cleanMax) {
    return {
      width: Math.round(width),
      height: Math.round(height),
      resized: false,
    };
  }

  const scale = cleanMax / Math.max(width, height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    resized: true,
  };
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const header = dataUrl.slice(0, commaIdx);
  const payload = dataUrl.slice(commaIdx + 1);
  if (header.includes(';base64')) {
    const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0;
    return Math.max(0, Math.floor((payload.length * 3) / 4) - padding);
  }
  try {
    return decodeURIComponent(payload).length;
  } catch {
    return payload.length;
  }
}

export function computeByteSavingsPercent(
  originalBytes: number,
  outputBytes: number
): number {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 0;
  return Number(
    (((originalBytes - outputBytes) / originalBytes) * 100).toFixed(1)
  );
}

export function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('FileReader did not produce a string data URL.'));
      }
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error('Unable to read image file.'));
    };
    reader.readAsDataURL(file);
  });
}

export function supportsCanvasWebpExport(
  canvas?: HTMLCanvasElement | null,
  quality: number = DEFAULT_UPLOAD_WEBP_QUALITY
): boolean {
  if (typeof document === 'undefined' && !canvas) return false;
  try {
    const targetCanvas = canvas ?? document.createElement('canvas');
    if (typeof targetCanvas.toDataURL !== 'function') return false;
    if (!canvas) {
      targetCanvas.width = 1;
      targetCanvas.height = 1;
    }
    const probe = targetCanvas.toDataURL('image/webp', quality);
    return typeof probe === 'string' && probe.startsWith('data:image/webp');
  } catch {
    return false;
  }
}

interface DecodedRasterImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function decodeRasterImage(
  file: Blob,
  fallbackDataUrl: string
): Promise<DecodedRasterImage | null> {
  if (
    typeof createImageBitmap === 'function' &&
    typeof document !== 'undefined'
  ) {
    try {
      const bitmap = await createImageBitmap(file);
      if (bitmap.width > 0 && bitmap.height > 0) {
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          cleanup: () => {
            try {
              bitmap.close?.();
            } catch {
              // ignore cleanup errors
            }
          },
        };
      }
      bitmap.close?.();
    } catch {
      // Fall back to HTMLImageElement decoding below
    }
  }

  if (typeof Image === 'undefined') return null;

  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (result: DecodedRasterImage | null) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const timer =
      typeof window !== 'undefined'
        ? window.setTimeout(() => finish(null), 5000)
        : null;

    img.onload = () => {
      if (timer !== null && typeof window !== 'undefined') {
        window.clearTimeout(timer);
      }
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (width > 0 && height > 0) {
        finish({
          source: img,
          width,
          height,
          cleanup: () => {},
        });
      } else {
        finish(null);
      }
    };

    img.onerror = () => {
      if (timer !== null && typeof window !== 'undefined') {
        window.clearTimeout(timer);
      }
      finish(null);
    };

    img.src = fallbackDataUrl;
  });
}

/**
 * Reusable client-side helper for /admin property uploads:
 * - Preserves animated GIFs untouched.
 * - Downscales oversized photos to maxDimension (default 1440px) while keeping aspect ratio.
 * - Exports WebP at ~0.82 quality when browser canvas WebP encoding is supported.
 * - Falls back gracefully to FileReader data URLs in unsupported/test environments.
 */
export async function optimizeImageFileToWebp(
  file: File,
  options: OptimizeUploadOptions = {}
): Promise<OptimizedImageUploadResult> {
  const maxDimension =
    options.maxDimension ?? DEFAULT_UPLOAD_MAX_DIMENSION;
  const quality = Math.max(
    0.1,
    Math.min(1, options.quality ?? DEFAULT_UPLOAD_WEBP_QUALITY)
  );

  const rawDataUrl = await readFileAsDataUrl(file);
  const originalBytes = file.size || estimateDataUrlBytes(rawDataUrl);

  // Preserve animated GIFs and fast-fallback when Canvas 2D is unavailable (e.g. jsdom)
  if (file.type === 'image/gif' || typeof document === 'undefined') {
    return {
      fileName: file.name,
      dataUrl: rawDataUrl,
      outputMimeType: file.type || 'image/webp',
      originalBytes,
      outputBytes: estimateDataUrlBytes(rawDataUrl),
      width: null,
      height: null,
      wasResized: false,
      convertedToWebp: false,
      savedPercent: 0,
    };
  }

  const probeCanvas = document.createElement('canvas');
  const probeCtx = probeCanvas.getContext?.('2d');
  if (!probeCtx) {
    return {
      fileName: file.name,
      dataUrl: rawDataUrl,
      outputMimeType: file.type || 'image/jpeg',
      originalBytes,
      outputBytes: estimateDataUrlBytes(rawDataUrl),
      width: null,
      height: null,
      wasResized: false,
      convertedToWebp: false,
      savedPercent: 0,
    };
  }

  let decoded: DecodedRasterImage | null = null;
  try {
    decoded = await decodeRasterImage(file, rawDataUrl);
    if (!decoded) {
      return {
        fileName: file.name,
        dataUrl: rawDataUrl,
        outputMimeType: file.type || 'image/jpeg',
        originalBytes,
        outputBytes: estimateDataUrlBytes(rawDataUrl),
        width: null,
        height: null,
        wasResized: false,
        convertedToWebp: false,
        savedPercent: 0,
      };
    }

    const target = computeConstrainedDimensions(
      decoded.width,
      decoded.height,
      maxDimension
    );

    const canvas = probeCanvas;
    canvas.width = target.width;
    canvas.height = target.height;

    const ctx = canvas.getContext?.('2d');
    if (!ctx) {
      return {
        fileName: file.name,
        dataUrl: rawDataUrl,
        outputMimeType: file.type || 'image/jpeg',
        originalBytes,
        outputBytes: estimateDataUrlBytes(rawDataUrl),
        width: decoded.width,
        height: decoded.height,
        wasResized: false,
        convertedToWebp: false,
        savedPercent: 0,
      };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(decoded.source, 0, 0, target.width, target.height);

    const canExportWebp = supportsCanvasWebpExport(canvas, quality);
    if (canExportWebp) {
      const webpDataUrl = canvas.toDataURL('image/webp', quality);
      const webpBytes = estimateDataUrlBytes(webpDataUrl);
      const isAlreadyWebp = file.type === 'image/webp';

      // Avoid inflating already-compressed small WebP files that weren't resized
      if (isAlreadyWebp && !target.resized && webpBytes >= originalBytes) {
        return {
          fileName: file.name,
          dataUrl: rawDataUrl,
          outputMimeType: 'image/webp',
          originalBytes,
          outputBytes: originalBytes,
          width: decoded.width,
          height: decoded.height,
          wasResized: false,
          convertedToWebp: true,
          savedPercent: 0,
        };
      }

      return {
        fileName: file.name,
        dataUrl: webpDataUrl,
        outputMimeType: 'image/webp',
        originalBytes,
        outputBytes: webpBytes,
        width: target.width,
        height: target.height,
        wasResized: target.resized,
        convertedToWebp: true,
        savedPercent: computeByteSavingsPercent(originalBytes, webpBytes),
      };
    }

    // Browser doesn't support WebP canvas export: only use JPEG re-encode if downscaled & smaller
    if (target.resized) {
      const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.84);
      if (jpegDataUrl.startsWith('data:image/jpeg')) {
        const jpegBytes = estimateDataUrlBytes(jpegDataUrl);
        if (jpegBytes < originalBytes) {
          return {
            fileName: file.name,
            dataUrl: jpegDataUrl,
            outputMimeType: 'image/jpeg',
            originalBytes,
            outputBytes: jpegBytes,
            width: target.width,
            height: target.height,
            wasResized: true,
            convertedToWebp: false,
            savedPercent: computeByteSavingsPercent(originalBytes, jpegBytes),
          };
        }
      }
    }

    return {
      fileName: file.name,
      dataUrl: rawDataUrl,
      outputMimeType: file.type || 'image/jpeg',
      originalBytes,
      outputBytes: estimateDataUrlBytes(rawDataUrl),
      width: decoded.width,
      height: decoded.height,
      wasResized: false,
      convertedToWebp: false,
      savedPercent: 0,
    };
  } finally {
    decoded?.cleanup();
  }
}
