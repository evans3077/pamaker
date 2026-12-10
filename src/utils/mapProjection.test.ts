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

  test('separates Kilimani (prop-5a, prop-5c) and Kileleshwa (prop-9a, prop-9c) clusters deterministically', () => {
    const nairobiPins = PROPERTIES.map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
    }));

    const separated = computeSeparatedPinPositions(nairobiPins, 1, {
      x: 0,
      y: 0,
    });

    const p5a = separated['prop-5a'];
    const p5c = separated['prop-5c'];
    expect(p5a).toBeDefined();
    expect(p5c).toBeDefined();

    const kilimaniDist = Math.hypot(p5a.x - p5c.x, p5a.y - p5c.y);
    expect(kilimaniDist).toBeGreaterThan(5);
    expect(p5a.offsetApplied || p5c.offsetApplied).toBe(true);

    const p9a = separated['prop-9a'];
    const p9c = separated['prop-9c'];
    const kileleshwaDist = Math.hypot(p9a.x - p9c.x, p9a.y - p9c.y);
    expect(kileleshwaDist).toBeGreaterThan(5);

    // Non-overlapping Hardy Karen estate keeps exact projected position
    const p2 = separated['prop-2'];
    expect(p2.offsetApplied).toBe(false);
    expect(p2.x).toBeCloseTo(p2.rawX, 5);
    expect(p2.y).toBeCloseTo(p2.rawY, 5);
  });
});
