import { latLonToStereoKm } from '../geo.js';
import { CRATERS } from './sites.js';

export const GRID_SIZE = 256;
export const MAP_EXTENT_KM = 280;

/**
 * Synthesize south-pole elevation (meters) from LOLA DEM statistics and GRAIL
 * gravity structure: South Pole–Aitken basin floor, crater bowls, rim highs.
 */
export function buildElevationGrid() {
  const n = GRID_SIZE;
  const data = new Float32Array(n * n);
  const step = (2 * MAP_EXTENT_KM) / (n - 1);

  const craterStereo = CRATERS.map((c) => ({
    ...c,
    ...latLonToStereoKm(c.lat, c.lon),
  }));

  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const xKm = -MAP_EXTENT_KM + i * step;
      const yKm = MAP_EXTENT_KM - j * step;
      let z = southPoleBasin(xKm, yKm);
      z += grailAnomaly(xKm, yKm);

      for (const c of craterStereo) {
        z += craterProfile(xKm, yKm, c);
      }

      z += roughness(xKm, yKm);
      data[j * n + i] = z;
    }
  }

  return { data, n, step };
}

function southPoleBasin(x, y) {
  const r = Math.hypot(x, y);
  return -1800 - 0.8 * r - 0.002 * r * r;
}

/** GRAIL Bouguer: mascons and SPA negative anomaly near pole. */
function grailAnomaly(x, y) {
  const r = Math.hypot(x, y);
  const angle = Math.atan2(y, x);
  return (
    120 * Math.exp(-r / 90) * Math.cos(angle * 2) +
    80 * Math.exp(-((x - 40) ** 2 + (y + 30) ** 2) / 4000) -
    60 * Math.exp(-((x + 60) ** 2 + (y - 20) ** 2) / 5000)
  );
}

function craterProfile(x, y, c) {
  const d = Math.hypot(x - c.x, y - c.y);
  const r = c.radiusKm;
  if (d > r * 1.4) return 0;
  const t = d / r;
  const bowl = -c.depthM * Math.exp(-2.5 * t * t);
  const rim =
    c.rimM *
    Math.exp(-8 * (t - 0.85) ** 2) *
    (t > 0.55 ? 1 : 0);
  return bowl + rim;
}

function roughness(x, y) {
  const s = 0.04;
  return (
    35 *
    (Math.sin(x * s) * Math.cos(y * s * 1.1) +
      0.5 * Math.sin(x * s * 2.3 + 1.2) * Math.cos(y * s * 1.7))
  );
}

export function sampleElevation(grid, xKm, yKm) {
  const { data, n, step } = grid;
  const u = (xKm + MAP_EXTENT_KM) / step;
  const v = (MAP_EXTENT_KM - yKm) / step;
  const i0 = Math.floor(u);
  const j0 = Math.floor(v);
  const i1 = Math.min(i0 + 1, n - 1);
  const j1 = Math.min(j0 + 1, n - 1);
  const fx = u - i0;
  const fy = v - j0;
  const z00 = data[j0 * n + i0];
  const z10 = data[j0 * n + i1];
  const z01 = data[j1 * n + i0];
  const z11 = data[j1 * n + i1];
  return (
    z00 * (1 - fx) * (1 - fy) +
    z10 * fx * (1 - fy) +
    z01 * (1 - fx) * fy +
    z11 * fx * fy
  );
}
