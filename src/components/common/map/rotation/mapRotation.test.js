import { describe, expect, it } from 'vitest';

import { bearingBetween, currentHeading, normalizeDeg, screenToLocal, shortestDelta } from './mapRotation';

const close = (a, b, eps = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(eps);

describe('map rotation math', () => {
  it('normalizes and finds the short way round', () => {
    expect(normalizeDeg(-10)).toBe(350);
    expect(normalizeDeg(370)).toBe(10);
    expect(shortestDelta(359, 1)).toBe(2);
    expect(shortestDelta(1, 359)).toBe(-2);
    expect(shortestDelta(0, 180)).toBe(180);
  });

  it('maps a screen offset back into the rotated map', () => {
    // east up (bearing 90): content turned 90° anticlockwise ⇒ a point drawn above the centre is east of it in the map
    const [x, y] = screenToLocal(0, -100, 90);
    close(x, 100);
    close(y, 0);
    const [x0, y0] = screenToLocal(12, -7, 0);
    expect([x0, y0]).toEqual([12, -7]);
    // round trip with the CSS rotation rotate(-bearing)
    const b = 37;
    const [lx, ly] = screenToLocal(30, 40, b);
    const r = (-b * Math.PI) / 180;
    close(lx * Math.cos(r) - ly * Math.sin(r), 30);
    close(lx * Math.sin(r) + ly * Math.cos(r), 40);
  });

  it('computes bearings between points', () => {
    close(bearingBetween([35, 51], [36, 51]), 0, 1e-9);
    expect(Math.round(bearingBetween([35, 51], [35, 52]))).toBe(90);
    expect(Math.round(bearingBetween([35, 51], [34, 51]))).toBe(180);
    expect(Math.round(bearingBetween([35, 51], [35, 50]))).toBe(270);
  });

  it('prefers GPS heading while moving, else the last real movement', () => {
    expect(currentHeading({ latitude: 35, longitude: 51, heading: 123, speed: 10 }, [])).toBe(123);
    // stopped: GPS heading ignored; east from the track
    const track = [[35, 51], [35, 51.001]];
    expect(Math.round(currentHeading({ latitude: 35, longitude: 51.001, heading: 10, speed: 0 }, track))).toBe(90);
    // only jitter (a few metres) ⇒ unknown
    expect(currentHeading({ latitude: 35.00001, longitude: 51 }, [[35, 51]])).toBeNull();
    expect(currentHeading(null, [])).toBeNull();
  });
});

describe('route heading', () => {
  it('takes the direction of the nearest route segment', async () => {
    const { routeHeadingAt } = await import('./mapRotation');
    const route = [[35, 51], [35, 52], [36, 52]];   // east, then north
    expect(Math.round(routeHeadingAt(route, [35.001, 51.5]))).toBe(90);
    expect(Math.round(routeHeadingAt(route, [35.5, 52.001]))).toBe(0);
    expect(routeHeadingAt([[35, 51]], [35, 51])).toBeNull();
  });
});

describe('route view framing', () => {
  it('puts the centre ahead of the vehicle in the direction of travel', async () => {
    const { lookAheadOffset } = await import('./mapRotation');
    // north up: centre 100 px above the vehicle
    const [x0, y0] = lookAheadOffset(0, 100);
    close(x0, 0);
    close(y0, -100);
    // heading east (east at the top): the centre is 100 px east of the vehicle in the map
    const [x, y] = lookAheadOffset(90, 100);
    close(x, 100);
    close(y, 0);
  });

  it('fits points into the visible frame for any rotation', async () => {
    const { fitRotated } = await import('./mapRotation');
    // a 400 px wide east-west line in a 200×100 frame: half size north up
    const north = fitRotated([[0, 0], [400, 0]], 0, 200, 100);
    close(north.scale, 0.5);
    expect(north.center).toEqual([200, 0]);
    // turned 90°, the line is vertical on screen: limited by the 100 px height
    const turned = fitRotated([[0, 0], [400, 0]], 90, 200, 100);
    close(turned.scale, 0.25);
    close(turned.center[0], 200);
    close(turned.center[1], 0);
    // padding shrinks the room; a single point has no extent
    close(fitRotated([[0, 0], [400, 0]], 0, 240, 100, 20).scale, 0.5);
    expect(fitRotated([[5, 5]], 30, 200, 100).scale).toBe(Infinity);
    expect(fitRotated([], 0, 200, 100)).toBeNull();
  });
});
