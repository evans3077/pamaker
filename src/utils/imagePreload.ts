const preloadedUrls = new Set<string>();
const pendingUrls = new Set<string>();

export function isPreloaded(url: string): boolean {
  return preloadedUrls.has(url);
}

export function clearPreloadCacheForTest(): void {
  preloadedUrls.clear();
  pendingUrls.clear();
}

export function preloadImageUrl(url: string | undefined | null): void {
  if (!url || typeof window === 'undefined' || typeof Image === 'undefined') {
    return;
  }
  if (preloadedUrls.has(url) || pendingUrls.has(url)) {
    return;
  }

  pendingUrls.add(url);
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.decoding = 'async';

  const markComplete = () => {
    pendingUrls.delete(url);
    preloadedUrls.add(url);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  };

  img.onload = markComplete;
  img.onerror = () => {
    pendingUrls.delete(url);
  };
  img.src = url;
}

export function preloadImageUrls(
  urls: Array<string | undefined | null>
): void {
  for (const url of urls) {
    preloadImageUrl(url);
  }
}
