export const DEFAULT_SAFE_IMAGE_URL =
  '/src/assets/images/prop_kilimani_apartment_1795884993601.jpg';

export const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

export const MAX_UPLOAD_FILE_BYTES = 3 * 1024 * 1024; // 3 MB per image
export const MAX_GALLERY_IMAGES = 16;

const ALLOWED_RASTER_DATA_URI_RE =
  /^data:image\/(png|jpe?g|webp|avif|gif);base64,[A-Za-z0-9+/=]+$/i;

const DANGEROUS_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strips prototype-pollution keys from parsed JSON values.
 */
export function stripDangerousKeys<T>(input: T): T {
  if (input === null || typeof input !== 'object') {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (DANGEROUS_OBJECT_KEYS.has(key)) continue;
    clean[key] = stripDangerousKeys(value);
  }
  return clean as T;
}

/**
 * Validates property image URLs & local asset paths.
 * Permits root-relative local paths (/...), strict https:// URLs, and safe raster base64 data URIs.
 * Blocks javascript:, vbscript:, data:text/html, data:image/svg+xml, and protocol-relative // URLs.
 */
export function isSafeMediaUrl(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 4_200_000) return false;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;

  // Allow root-relative local asset paths (but reject protocol-relative //evil.com)
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return false;
    return !/\bsvg$/i.test(trimmed.split('?')[0]);
  }

  // Allow strictly raster base64 data URIs (explicitly excludes image/svg+xml and text/html)
  if (trimmed.toLowerCase().startsWith('data:')) {
    return ALLOWED_RASTER_DATA_URI_RE.test(trimmed);
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    return true;
  } catch {
    return false;
  }
}

export function sanitizeMediaUrl(
  raw: string | undefined | null,
  fallback: string = DEFAULT_SAFE_IMAGE_URL
): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return isSafeMediaUrl(trimmed) ? trimmed : fallback;
}

export function isSafeSiteOrigin(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(parsed.hostname);
  } catch {
    return false;
  }
}

export function sanitizeSiteOrigin(
  raw: string | undefined | null,
  fallback = 'https://pamakerhomes.co.ke'
): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().replace(/\/+$/, '');
  return isSafeSiteOrigin(trimmed) ? trimmed : fallback;
}

export function isSafeWebhookUrl(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (trimmed.startsWith('/api/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    return true;
  } catch {
    return false;
  }
}

export function sanitizeSlug(
  raw: string | undefined | null,
  fallback = 'listing'
): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return cleaned || fallback;
}

export function sanitizeCorridorPath(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!/^\/[a-z0-9/_-]+$/i.test(trimmed)) return null;
  if (trimmed.includes('..') || trimmed.startsWith('//')) return null;
  return trimmed;
}

export function escapeJsonForHtmlScript(serializedJson: string): string {
  return serializedJson
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
