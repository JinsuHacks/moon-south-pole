import { latLonToStereoKm, stereoKmToLatLon } from '../geo.js';
import { sampleElevation, GRID_SIZE, MAP_EXTENT_KM } from './elevation.js';
import { CRATERS, ARTEMIS_SITES } from './sites.js';

const MOON_OBLIQUITY = 1.54 * (Math.PI / 180);

/**
 * Permanently shadowed regions: deep bowls + poleward-facing depressions.
 * Informed by Diviner / LOLA PSR catalogs at south pole.
 */
export function buildIceMask(grid) {
  const n = GRID_SIZE;
  const mask = new Float32Array(n * n);
  const step = (2 * MAP_EXTENT_KM) / (n - 1);

  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const xKm = -MAP_EXTENT_KM + i * step;
      const yKm = MAP_EXTENT_KM - j * step;
      const z = grid.data[j * n + i];
      const { lat } = stereoKmToLatLon(xKm, yKm);
      let ice = 0;

      if (z < -2500) ice += 0.7;
      if (z < -3500) ice += 0.25;
      if (lat < -87) ice += 0.15;

      for (const c of CRATERS) {
        const { x, y } = latLonToStereoKm(c.lat, c.lon);
        const d = Math.hypot(xKm - x, yKm - y);
        if (d < c.radiusKm * 0.65 && z < -1500) {
          ice = Math.max(ice, 0.85 - (d / c.radiusKm) * 0.4);
        }
      }

      mask[j * n + i] = Math.min(1, ice);
    }
  }
  return mask;
}

/**
 * Illumination fraction proxy: solar altitude at latitude + local slope/shadow.
 * LRO illumination maps use ~18.6 yr cycle; here we expose sun azimuth via UI.
 */
export function buildLightingGrid(grid, sunAzimuthDeg) {
  const n = GRID_SIZE;
  const light = new Float32Array(n * n);
  const step = (2 * MAP_EXTENT_KM) / (n - 1);
  const sunAz = (sunAzimuthDeg * Math.PI) / 180;
  const sunDir = { x: Math.cos(sunAz), y: Math.sin(sunAz), z: 0.12 };

  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const xKm = -MAP_EXTENT_KM + i * step;
      const yKm = MAP_EXTENT_KM - j * step;
      const { lat } = stereoKmToLatLon(xKm, yKm);
      const z = grid.data[j * n + i];

      const latRad = (lat * Math.PI) / 180;
      const baseSun =
        0.35 +
        0.65 *
          Math.max(
            0,
            Math.sin(Math.abs(latRad) - MOON_OBLIQUITY + 0.02)
          );

      const dzdx =
        sampleElevation(grid, xKm + step, yKm) -
        sampleElevation(grid, xKm - step, yKm);
      const dzdy =
        sampleElevation(grid, xKm, yKm + step) -
        sampleElevation(grid, xKm, yKm - step);
      const nx = -dzdx;
      const ny = -dzdy;
      const nz = step * 8;
      const len = Math.hypot(nx, ny, nz) || 1;
      const ndotl = Math.max(
        0,
        (nx * sunDir.x + ny * sunDir.y + nz * sunDir.z) / len
      );

      let illum = baseSun * (0.4 + 0.6 * ndotl);
      if (z < -3000) illum *= 0.08;
      else if (z < -2000) illum *= 0.35;

      light[j * n + i] = Math.min(1, illum);
    }
  }
  return light;
}

export function getSiteMarkers() {
  return ARTEMIS_SITES.map((s) => ({
    ...s,
    ...latLonToStereoKm(s.lat, s.lon),
  }));
}
