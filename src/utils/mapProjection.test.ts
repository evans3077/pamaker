import { describe, expect, test } from 'vitest';
import { PROPERTIES } from '../data/properties';
import {
  computeSeparatedPinPositions,
  projectCoordinate,
} from './mapProjection';

describe('mapProjection & overlap pin separation', () => {
  test('projects Nairobi coordinates within 0-100 percentage viewport at default zoom', () => {
    const westlands = projectCoordinate(-1.263, 36.804, 1, { x: 0, y: 0 });
    expect(westlands.x).toBeGreaterThan(10);
    expect(westlands.x).toBeLessThan(90);
    expect(westlands.y).toBeGreaterThan(10);
    expect(westlands.y).toBeLessThan(90);
  });

  test('separates Peponi/Westlands (prop-2, prop-7) and Loresho (prop-4, prop-6) clusters deterministically', () => {
    const nairobiPins = PROPERTIES.map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
    }));

    const separated = computeSeparatedPinPositions(nairobiPins, 1, {
      x: 0,
      y: 0,
    });

    const p2 = separated['prop-2'];
    const p7 = separated['prop-7'];
    expect(p2).toBeDefined();
    expect(p7).toBeDefined();

    const peponiDist = Math.hypot(p2.x - p7.x, p2.y - p7.y);
    expect(peponiDist).toBeGreaterThan(5);
    expect(p2.offsetApplied || p7.offsetApplied).toBe(true);

    const p4 = separated['prop-4'];
    const p6 = separated['prop-6'];
    const loreshoDist = Math.hypot(p4.x - p6.x, p4.y - p6.y);
    expect(loreshoDist).toBeGreaterThan(5);

    // Non-overlapping Ridgeways villa keeps exact projected position
    const p3 = separated['prop-3'];
    expect(p3.offsetApplied).toBe(false);
    expect(p3.x).toBeCloseTo(p3.rawX, 5);
    expect(p3.y).toBeCloseTo(p3.rawY, 5);
  });
});
