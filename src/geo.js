/** Polar stereographic projection (south pole), km from pole. */
const MOON_RADIUS_KM = 1737.4;

export function latLonToStereoKm(latDeg, lonDeg) {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const colat = Math.PI / 2 + lat; // south pole: lat negative
  const k = 2 * MOON_RADIUS_KM * Math.tan(colat / 2);
  return { x: k * Math.sin(lon), y: -k * Math.cos(lon) };
}

export function stereoKmToLatLon(xKm, yKm) {
  const rho = Math.sqrt(xKm * xKm + yKm * yKm);
  if (rho < 1e-6) return { lat: -90, lon: 0 };
  const c = 2 * Math.atan(rho / (2 * MOON_RADIUS_KM));
  const lat = -(Math.PI / 2 - c) * (180 / Math.PI);
  const lon = (Math.atan2(xKm, -yKm) * 180) / Math.PI;
  return { lat, lon: ((lon + 180) % 360) - 180 };
}

export function distanceKm(x1, y1, x2, y2) {
  return Math.hypot(x1 - x2, y1 - y2);
}

export { MOON_RADIUS_KM };
