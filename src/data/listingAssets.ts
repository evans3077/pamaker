import { PropertyImageItem } from '../types/property';

const RAW_LISTING_MODULES = import.meta.glob(
  '/assets/listing*/*.{webp,jpg,jpeg,png}',
  {
    eager: true,
    import: 'default',
  }
) as Record<string, string>;

const RESPONSIVE_LISTING_MODULES = import.meta.glob(
  '/assets/responsive/listing*/*--*w.webp',
  {
    eager: true,
    import: 'default',
  }
) as Record<string, string>;

const RAW_STATIC_IMAGE_MODULES = import.meta.glob(
  '/src/assets/images/*.{webp,jpg,jpeg,png}',
  {
    eager: true,
    import: 'default',
  }
) as Record<string, string>;

const RESPONSIVE_STATIC_IMAGE_MODULES = import.meta.glob(
  '/src/assets/images/responsive/*--*w.webp',
  {
    eager: true,
    import: 'default',
  }
) as Record<string, string>;

export interface ResponsiveVariantEntry {
  width: number;
  url: string;
}

export interface ResponsiveImageVariants {
  w480?: string;
  w640?: string;
  w720?: string;
  w960?: string;
  w1280?: string;
  widths: Record<number, string>;
}

const FOLDER_IMAGE_CACHE: Record<string, string[]> = {};
const RESPONSIVE_LOOKUP_BY_KEY: Record<string, ResponsiveImageVariants> = {};
const RESPONSIVE_VARIANTS_BY_URL: Record<string, ResponsiveImageVariants> = {};

function recordVariant(
  key: string,
  width: number,
  resolvedUrl: string
) {
  if (!RESPONSIVE_LOOKUP_BY_KEY[key]) {
    RESPONSIVE_LOOKUP_BY_KEY[key] = { widths: {} };
  }
  const bucket = RESPONSIVE_LOOKUP_BY_KEY[key];
  bucket.widths[width] = resolvedUrl;
  if (width === 480) bucket.w480 = resolvedUrl;
  else if (width === 640) bucket.w640 = resolvedUrl;
  else if (width === 720) bucket.w720 = resolvedUrl;
  else if (width === 960) bucket.w960 = resolvedUrl;
  else if (width === 1280) bucket.w1280 = resolvedUrl;
}

for (const [respPath, resolvedUrl] of Object.entries(
  RESPONSIVE_LISTING_MODULES
)) {
  const match = respPath.match(
    /\/assets\/responsive\/(listing \d+)\/(.+)--(\d+)w\.webp$/i
  );
  if (!match) continue;
  const width = Number.parseInt(match[3], 10);
  if (!Number.isFinite(width) || width <= 0) continue;
  recordVariant(`${match[1].toLowerCase()}/${match[2]}`, width, resolvedUrl);
}

for (const [respPath, resolvedUrl] of Object.entries(
  RESPONSIVE_STATIC_IMAGE_MODULES
)) {
  const match = respPath.match(
    /\/src\/assets\/images\/responsive\/(.+)--(\d+)w\.webp$/i
  );
  if (!match) continue;
  const width = Number.parseInt(match[2], 10);
  if (!Number.isFinite(width) || width <= 0) continue;
  recordVariant(`static/${match[1]}`, width, resolvedUrl);
}

for (const [assetPath, resolvedUrl] of Object.entries(RAW_LISTING_MODULES)) {
  const match = assetPath.match(/\/assets\/(listing \d+)\/([^/]+)$/i);
  if (!match) continue;
  const folderName = match[1].toLowerCase();
  const fileName = match[2];
  if (/--\d+w\./i.test(fileName)) continue;

  if (!FOLDER_IMAGE_CACHE[folderName]) {
    FOLDER_IMAGE_CACHE[folderName] = [];
  }
  FOLDER_IMAGE_CACHE[folderName].push(`${fileName}:::${resolvedUrl}`);

  const stem = fileName.replace(/\.(webp|jpg|jpeg|png)$/i, '');
  const variants = RESPONSIVE_LOOKUP_BY_KEY[`${folderName}/${stem}`];
  if (variants) {
    RESPONSIVE_VARIANTS_BY_URL[resolvedUrl] = variants;
  }
}

for (const [assetPath, resolvedUrl] of Object.entries(
  RAW_STATIC_IMAGE_MODULES
)) {
  const match = assetPath.match(/\/src\/assets\/images\/([^/]+)$/i);
  if (!match) continue;
  const fileName = match[1];
  if (/--\d+w\./i.test(fileName) || /-mobile\.webp$/i.test(fileName)) continue;
  const stem = fileName.replace(/\.(webp|jpg|jpeg|png)$/i, '');
  const variants = RESPONSIVE_LOOKUP_BY_KEY[`static/${stem}`];
  if (variants) {
    RESPONSIVE_VARIANTS_BY_URL[assetPath] = variants;
    RESPONSIVE_VARIANTS_BY_URL[resolvedUrl] = variants;
  }
}

for (const folderName of Object.keys(FOLDER_IMAGE_CACHE)) {
  FOLDER_IMAGE_CACHE[folderName] = FOLDER_IMAGE_CACHE[folderName]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((entry) => entry.split(':::')[1]);
}

export function getResponsiveImageVariants(
  url: string
): ResponsiveImageVariants | undefined {
  return RESPONSIVE_VARIANTS_BY_URL[url];
}

export function getSortedResponsiveVariants(
  url: string
): ResponsiveVariantEntry[] {
  const variants = RESPONSIVE_VARIANTS_BY_URL[url];
  if (!variants) return [];
  return Object.entries(variants.widths)
    .map(([w, variantUrl]) => ({ width: Number(w), url: variantUrl }))
    .filter((entry) => Number.isFinite(entry.width) && Boolean(entry.url))
    .sort((a, b) => a.width - b.width);
}

export function getListingFolderUrls(folderName: string): string[] {
  return FOLDER_IMAGE_CACHE[folderName.toLowerCase()] ?? [];
}

export function buildListingGallery(
  folderName: string,
  title: string,
  locationNode: string
): PropertyImageItem[] {
  const urls = getListingFolderUrls(folderName);
  return urls.map((url, idx) => {
    let label = `Interior & architecture view ${idx + 1} in ${locationNode}`;
    if (idx === 0) {
      label = `${title} — primary exterior & living showcase in ${locationNode}`;
    } else if (idx === 1) {
      label = `Main reception, kitchen & living finishes in ${locationNode}`;
    } else if (idx === 2) {
      label = `Bedroom suites, terrace & compound detail in ${locationNode}`;
    }
    return { url, caption: label };
  });
}

export function getAllDiscoveredListingFolders(): string[] {
  return Object.keys(FOLDER_IMAGE_CACHE).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );
}
