import { PropertyImageItem } from '../types/property';

const RAW_LISTING_MODULES = import.meta.glob(
  '/assets/listing*/*.{webp,jpg,jpeg,png}',
  {
    eager: true,
    import: 'default',
  }
) as Record<string, string>;

const FOLDER_IMAGE_CACHE: Record<string, string[]> = {};

for (const [assetPath, resolvedUrl] of Object.entries(RAW_LISTING_MODULES)) {
  const match = assetPath.match(/\/assets\/(listing \d+)\/([^/]+)$/i);
  if (!match) continue;
  const folderName = match[1].toLowerCase();
  if (!FOLDER_IMAGE_CACHE[folderName]) {
    FOLDER_IMAGE_CACHE[folderName] = [];
  }
  FOLDER_IMAGE_CACHE[folderName].push(`${match[2]}:::${resolvedUrl}`);
}

for (const folderName of Object.keys(FOLDER_IMAGE_CACHE)) {
  FOLDER_IMAGE_CACHE[folderName] = FOLDER_IMAGE_CACHE[folderName]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((entry) => entry.split(':::')[1]);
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
