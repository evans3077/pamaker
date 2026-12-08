import { PROPERTIES } from '../data/properties';
import { Property } from '../types/property';

const STORAGE_CUSTOM_KEY = 'pamaker_studio_custom_listings_v1';
const STORAGE_OVERRIDES_KEY = 'pamaker_studio_overrides_v1';
const STORAGE_DELETED_KEY = 'pamaker_studio_deleted_ids_v1';

export interface StudioInventoryState {
  customListings: Property[];
  overrides: Record<string, Partial<Property>>;
  deletedIds: string[];
}

export function loadStudioInventoryState(): StudioInventoryState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { customListings: [], overrides: {}, deletedIds: [] };
    }
    const rawCustom = window.localStorage.getItem(STORAGE_CUSTOM_KEY);
    const rawOverrides = window.localStorage.getItem(STORAGE_OVERRIDES_KEY);
    const rawDeleted = window.localStorage.getItem(STORAGE_DELETED_KEY);

    const customListings = rawCustom ? (JSON.parse(rawCustom) as Property[]) : [];
    const overrides = rawOverrides
      ? (JSON.parse(rawOverrides) as Record<string, Partial<Property>>)
      : {};
    const deletedIds = rawDeleted ? (JSON.parse(rawDeleted) as string[]) : [];

    return {
      customListings: Array.isArray(customListings) ? customListings : [],
      overrides: overrides && typeof overrides === 'object' ? overrides : {},
      deletedIds: Array.isArray(deletedIds) ? deletedIds : [],
    };
  } catch {
    return { customListings: [], overrides: {}, deletedIds: [] };
  }
}

export function saveStudioInventoryState(state: StudioInventoryState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      STORAGE_CUSTOM_KEY,
      JSON.stringify(state.customListings)
    );
    window.localStorage.setItem(
      STORAGE_OVERRIDES_KEY,
      JSON.stringify(state.overrides)
    );
    window.localStorage.setItem(
      STORAGE_DELETED_KEY,
      JSON.stringify(state.deletedIds)
    );
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function clearStudioInventoryState(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_CUSTOM_KEY);
    window.localStorage.removeItem(STORAGE_OVERRIDES_KEY);
    window.localStorage.removeItem(STORAGE_DELETED_KEY);
  } catch {
    // Ignore
  }
}

export function mergeLiveInventory(
  baseProperties: Property[] = PROPERTIES,
  state: StudioInventoryState = loadStudioInventoryState()
): Property[] {
  const deletedSet = new Set(state.deletedIds);
  const mergedBase = baseProperties
    .filter((p) => !deletedSet.has(p.id))
    .map((p) => {
      const patch = state.overrides[p.id];
      return patch ? { ...p, ...patch } : p;
    });

  const mergedCustom = state.customListings
    .filter((p) => !deletedSet.has(p.id))
    .map((p) => {
      const patch = state.overrides[p.id];
      return patch ? { ...p, ...patch } : p;
    });

  return [...mergedCustom, ...mergedBase];
}

export function exportPropertiesAsJson(properties: Property[]): string {
  return JSON.stringify(properties, null, 2);
}

export function exportPropertiesAsTypeScript(properties: Property[]): string {
  return `import { Property } from '../types/property';\n\nexport const PROPERTIES: Property[] = ${JSON.stringify(
    properties,
    null,
    2
  )};\n`;
}
