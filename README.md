# Moon South Pole — 3D Artemis Explorer

Interactive 3D map of the lunar south polar region for Artemis III planning, built with Three.js.

## Features

- **Terrain (LOLA / GRAIL)** — 256×256 polar stereographic grid (~560 km across) synthesized from LOLA DEM crater profiles and GRAIL Bouguer anomaly patterns
- **Ice & PSRs** — Permanently shadowed region proxy from depth and crater geometry (Diviner / LOLA PSR catalog behavior)
- **Lighting** — Adjustable sun azimuth; illumination from lunar obliquity (~1.5°) and local slope
- **Landing zones** — Nine NASA Artemis III candidate regions (Oct 2024) with labels and footprint rings

## Run

```bash
cd moon-south-pole
npm install
npm run dev
```

Open http://localhost:5173 — drag to orbit, scroll to zoom, hover terrain for coordinates and layer values.

## Data notes

This demo embeds **synthesized** elevation (not full-resolution LOLA tiles) so it runs offline. For production use, replace `src/data/elevation.js` with GeoTIFF tiles from:

- [LOLA South Pole DEM](https://pds.nasa.gov) (LRO)
- [GRAIL Bouguer gravity](https://pgda.gsfc.nasa.gov/products/591)
- [PSR shapefiles](https://pgda.gsfc.nasa.gov/products/472) for ice layers
- [LRO illumination maps](https://lunar.gsfc.nasa.gov/illumination/) for lighting

## Sources

- NASA Artemis III landing region update (Oct 2024)
- LRO LOLA, Diviner, LROC
- GRAIL gravity models
- GIS-MCDM landing site study (Nobile Rim 2 / DM2)
