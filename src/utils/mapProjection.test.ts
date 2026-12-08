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

  test('separates Westlands (prop-3, prop-12) and Kilimani (prop-4, prop-9) clusters deterministically', () => {
    const nairobiPins = PROPERTIES.filter((p) => p.lat > -2.0).map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
    }));

    const separated = computeSeparatedPinPositions(nairobiPins, 1, {
      x: 0,
      y: 0,
    });

    const p3 = separated['prop-3'];
    const p12 = separated['prop-12'];
    expect(p3).toBeDefined();
    expect(p12).toBeDefined();

    const westlandsDist = Math.hypot(p3.x - p12.x, p3.y - p12.y);
    expect(westlandsDist).toBeGreaterThan(5);
    expect(p3.offsetApplied || p12.offsetApplied).toBe(true);

    const p4 = separated['prop-4'];
    const p9 = separated['prop-9'];
    const kilimaniDist = Math.hypot(p4.x - p9.x, p4.y - p9.y);
    expect(kilimaniDist).toBeGreaterThan(5);

    // Non-overlapping Karen villa keeps exact projected position
    const p2 = separated['prop-2'];
    expect(p2.offsetApplied).toBe(false);
    expect(p2.x).toBeCloseTo(p2.rawX, 5);
    expect(p2.y).toBeCloseTo(p2.rawY, 5);
  });
});
