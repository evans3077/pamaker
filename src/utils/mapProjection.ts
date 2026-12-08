export interface ProjectedPin {
  id: string;
  rawX: number;
  rawY: number;
  x: number;
  y: number;
  offsetApplied: boolean;
}

export interface PinPointInput {
  id: string;
  lat: number;
  lng: number;
}

// Nairobi prime residential arc spatial projection frame (covers Old Kitisuru / Nyari north to Hardy Karen south)
export const MAP_BOUNDS_FRAME = {
  latMin: -1.385,
  latMax: -1.195,
  lngMin: 36.715,
  lngMax: 36.865,
} as const;

export function projectCoordinate(
  lat: number,
  lng: number,
  zoom: number,
  panOffset: { x: number; y: number }
): { x: number; y: number } {
  const rawX =
    ((lng - MAP_BOUNDS_FRAME.lngMin) /
      (MAP_BOUNDS_FRAME.lngMax - MAP_BOUNDS_FRAME.lngMin)) *
    100;
  const rawY =
    (1 -
      (lat - MAP_BOUNDS_FRAME.latMin) /
        (MAP_BOUNDS_FRAME.latMax - MAP_BOUNDS_FRAME.latMin)) *
    100;

  return {
    x: 50 + (rawX - 50) * zoom + panOffset.x,
    y: 50 + (rawY - 50) * zoom + panOffset.y,
  };
}

/**
 * Separates nearby map pins deterministically so price pills (e.g. Peponi Rd / Westlands or Loresho)
 * remain individually clickable without overlapping each other.
 */
export function computeSeparatedPinPositions(
  items: PinPointInput[],
  zoom: number,
  panOffset: { x: number; y: number }
): Record<string, ProjectedPin> {
  const projected: ProjectedPin[] = items.map((item) => {
    const pos = projectCoordinate(item.lat, item.lng, zoom, panOffset);
    return {
      id: item.id,
      rawX: pos.x,
      rawY: pos.y,
      x: pos.x,
      y: pos.y,
      offsetApplied: false,
    };
  });

  // Minimum distance thresholds in percentage space to prevent pill overlap
  const minDx = 11.5;
  const minDy = 6.2;

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const a = projected[i];
        const b = projected[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;

        if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
          const dirX = dx === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dx);
          const dirY = dy === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dy);
          const pushX = ((minDx - Math.abs(dx)) / 2 + 0.6) * dirX;
          const pushY = ((minDy - Math.abs(dy)) / 2 + 0.4) * dirY;

          a.x -= pushX;
          a.y -= pushY;
          b.x += pushX;
          b.y += pushY;
          a.offsetApplied = true;
          b.offsetApplied = true;
        }
      }
    }
  }

  const byId: Record<string, ProjectedPin> = {};
  for (const p of projected) {
    byId[p.id] = p;
  }
  return byId;
}
