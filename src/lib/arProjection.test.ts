import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bearingAndDistance,
  offsetGeoPoint,
  projectArGeoPoint,
  unprojectClickToGeo,
} from './arProjection';

const ORIGIN = { lat: -51.623, lng: -69.216 };

test('offsetGeoPoint and bearingAndDistance round-trip accurately', () => {
  const target = offsetGeoPoint(ORIGIN, 90, 15);
  const res = bearingAndDistance(ORIGIN, target);
  assert.ok(Math.abs(res.distance - 15) < 0.2);
  assert.ok(Math.abs(res.bearing - 90) < 0.5);
});

test('AR projection centers target ahead, hides behind camera, and scales by distance', () => {
  const near = offsetGeoPoint(ORIGIN, 45, 7);
  const far = offsetGeoPoint(ORIGIN, 45, 22);
  const behind = offsetGeoPoint(ORIGIN, 225, 10);

  const pNear = projectArGeoPoint(ORIGIN, near, { heading: 45, pitch: 0 }, 1, 16 / 9);
  const pFar = projectArGeoPoint(ORIGIN, far, { heading: 45, pitch: 0 }, 1, 16 / 9);
  const pBehind = projectArGeoPoint(ORIGIN, behind, { heading: 45, pitch: 0 }, 1, 16 / 9);

  assert.equal(pNear.visible, true);
  assert.ok(Math.abs(pNear.x - 0.5) < 0.02);
  assert.ok(pNear.scale > pFar.scale);
  assert.equal(pBehind.visible, false);
});

test('AR target slides smoothly horizontally when camera turns away', () => {
  const target = offsetGeoPoint(ORIGIN, 100, 12);
  const straight = projectArGeoPoint(ORIGIN, target, { heading: 100, pitch: 0 }, 1, 16 / 9);
  const turnedLeft = projectArGeoPoint(ORIGIN, target, { heading: 75, pitch: 0 }, 1, 16 / 9);

  assert.ok(turnedLeft.x > straight.x);
});

test('unprojectClickToGeo places target ahead along click heading', () => {
  const placed = unprojectClickToGeo(ORIGIN, 0.5, 0.72, { heading: 180, pitch: 0 }, 1, 16 / 9);
  const { bearing, distance } = bearingAndDistance(ORIGIN, placed);
  assert.ok(Math.abs(bearing - 180) < 1);
  assert.ok(distance >= 4.5 && distance <= 28);
});
