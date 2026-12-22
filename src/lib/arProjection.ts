export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface CameraPov {
  heading: number; // degrees 0..360
  pitch: number; // degrees -90..90
}

export interface ProjectedArPoint {
  visible: boolean;
  x: number; // normalized screen 0..1
  y: number; // normalized screen 0..1
  scale: number; // depth perspective scale
  distance: number; // meters
  bearing: number; // degrees 0..360
}

const EARTH_RADIUS_M = 6378137;
const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

export function normalizeAngle(deg: number): number {
  let a = deg % 360;
  if (a < 0) a += 360;
  return a;
}

export function shortestAngleDiff(targetDeg: number, currentDeg: number): number {
  let diff = normalizeAngle(targetDeg) - normalizeAngle(currentDeg);
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff;
}

/**
 * Approximates Google Street View horizontal field-of-view (degrees) from panorama zoom.
 */
export function zoomToHFovDeg(zoom: number): number {
  const safeZoom = Number.isFinite(zoom) ? Math.max(0, zoom) : 1;
  return Math.max(20, Math.min(122, 180 / Math.pow(2, safeZoom)));
}

/**
 * Computes a real-world lat/lng offset from an origin along a compass bearing and distance in meters.
 */
export function offsetGeoPoint(
  origin: GeoPoint,
  bearingDeg: number,
  distanceMeters: number
): GeoPoint {
  const brng = bearingDeg * DEG;
  const lat1 = origin.lat * DEG;
  const lng1 = origin.lng * DEG;
  const angDist = distanceMeters / EARTH_RADIUS_M;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angDist) +
      Math.cos(lat1) * Math.sin(angDist) * Math.cos(brng)
  );
  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(angDist) * Math.cos(lat1),
      Math.cos(angDist) - Math.sin(lat1) * Math.sin(lat2)
    );

  return { lat: lat2 * RAD, lng: lng2 * RAD };
}

/**
 * Computes compass bearing (degrees 0..360) and ground distance (meters) between two GeoPoints.
 */
export function bearingAndDistance(
  from: GeoPoint,
  to: GeoPoint
): { bearing: number; distance: number } {
  const lat1 = from.lat * DEG;
  const lat2 = to.lat * DEG;
  const dLat = (to.lat - from.lat) * DEG;
  const dLng = (to.lng - from.lng) * DEG;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  const distance = EARTH_RADIUS_M * c;

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const bearing = normalizeAngle(Math.atan2(y, x) * RAD);

  return { bearing, distance };
}

/**
 * Projects a world-anchored geo point (with assumed street-level eye drop in meters)
 * into normalized 2D viewport coordinates relative to the Street View camera.
 */
export function projectArGeoPoint(
  cameraPos: GeoPoint,
  targetPos: GeoPoint,
  pov: CameraPov,
  zoom: number,
  aspect: number,
  cameraHeightMeters = 2.1
): ProjectedArPoint {
  const { bearing, distance } = bearingAndDistance(cameraPos, targetPos);
  const safeDist = Math.max(1.8, distance);

  // Target feet sit below camera eye level
  const targetPitchDeg = -Math.atan2(cameraHeightMeters, safeDist) * RAD;
  const dYaw = shortestAngleDiff(bearing, pov.heading);
  const dPitch = targetPitchDeg - pov.pitch;

  const hFovDeg = zoomToHFovDeg(zoom);
  const hFovRad = hFovDeg * DEG;
  const safeAspect = Math.max(0.5, aspect || 1.6);
  const tanHalfH = Math.tan(hFovRad / 2);
  const tanHalfV = tanHalfH / safeAspect;

  // Hide behind-camera or excessively far points so they never wrap around the screen
  if (Math.abs(dYaw) >= 82 || safeDist > 95) {
    return {
      visible: false,
      x: -1,
      y: -1,
      scale: 0,
      distance: safeDist,
      bearing,
    };
  }

  const x = 0.5 + Math.tan(dYaw * DEG) / (2 * tanHalfH);
  const y = 0.5 - Math.tan(dPitch * DEG) / (2 * tanHalfV);

  // Perspective scale: ~1.15 at 6m, ~0.78 at 11m, smaller further away
  const fovScaleFactor = 90 / hFovDeg;
  const rawScale = (8.8 / safeDist) * Math.min(1.6, Math.max(0.65, fovScaleFactor));
  const scale = Math.max(0.32, Math.min(2.15, rawScale));

  const visible = x > -0.18 && x < 1.18 && y > -0.15 && y < 1.32;

  return { visible, x, y, scale, distance: safeDist, bearing };
}

/**
 * Unprojects a normalized screen click (0..1) into a world compass bearing and
 * approximate distance in meters on the street plane.
 */
export function unprojectClickToGeo(
  cameraPos: GeoPoint,
  screenX: number,
  screenY: number,
  pov: CameraPov,
  zoom: number,
  aspect: number,
  cameraHeightMeters = 2.1
): GeoPoint {
  const hFovDeg = zoomToHFovDeg(zoom);
  const safeAspect = Math.max(0.5, aspect || 1.6);
  const tanHalfH = Math.tan((hFovDeg * DEG) / 2);
  const tanHalfV = tanHalfH / safeAspect;

  const dYaw = Math.atan((screenX - 0.5) * 2 * tanHalfH) * RAD;
  const dPitch = Math.atan((0.5 - screenY) * 2 * tanHalfV) * RAD;
  const bearing = normalizeAngle(pov.heading + dYaw);

  const pitchDeg = Math.min(-4, pov.pitch + dPitch);
  const estDist = Math.max(
    4.5,
    Math.min(28, cameraHeightMeters / Math.tan(Math.abs(pitchDeg) * DEG))
  );

  return offsetGeoPoint(cameraPos, bearing, estDist);
}
