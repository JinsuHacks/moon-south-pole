import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildElevationGrid, GRID_SIZE, MAP_EXTENT_KM } from './data/elevation.js';
import { buildIceMask, buildLightingGrid, getSiteMarkers } from './data/layers.js';
import { stereoKmToLatLon } from './geo.js';

const SCALE = 0.01;
const canvas = document.getElementById('scene');
const tooltip = document.getElementById('tooltip');

const grid = buildElevationGrid();
let iceMask = buildIceMask(grid);
let lightGrid = buildLightingGrid(grid, 45);
let exaggeration = 8;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050508);
scene.fog = new THREE.FogExp2(0x050508, 0.0008);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(0, 4.5, 3.2);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.minDistance = 1.2;
controls.maxDistance = 12;
controls.target.set(0, 0, 0);

const ambient = new THREE.AmbientLight(0x334466, 0.35);
scene.add(ambient);

const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.1);
sunLight.position.set(3, 5, 2);
sunLight.castShadow = true;
scene.add(sunLight);

const terrain = buildTerrainMesh();
scene.add(terrain.mesh);
scene.add(terrain.wire);

const siteGroup = buildSiteMarkers();
scene.add(siteGroup);

const poleMarker = new THREE.Mesh(
  new THREE.SphereGeometry(0.04, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xffffff })
);
poleMarker.position.set(0, heightAt(0, 0) + 0.06, 0);
scene.add(poleMarker);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function heightAt(xKm, yKm) {
  const z = sampleFromGrid(grid.data, xKm, yKm);
  return z * SCALE * exaggeration * 0.001;
}

function sampleFromGrid(data, xKm, yKm) {
  const n = GRID_SIZE;
  const step = (2 * MAP_EXTENT_KM) / (n - 1);
  const u = (xKm + MAP_EXTENT_KM) / step;
  const v = (MAP_EXTENT_KM - yKm) / step;
  const i = Math.round(Math.max(0, Math.min(n - 1, u)));
  const j = Math.round(Math.max(0, Math.min(n - 1, v)));
  return data[j * n + i];
}

function buildTerrainMesh() {
  const n = GRID_SIZE;
  const seg = n - 1;
  const geom = new THREE.PlaneGeometry(
    MAP_EXTENT_KM * 2 * SCALE,
    MAP_EXTENT_KM * 2 * SCALE,
    seg,
    seg
  );
  geom.rotateX(-Math.PI / 2);

  const positions = geom.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  const step = (2 * MAP_EXTENT_KM) / seg;

  function updateGeometry() {
    for (let j = 0; j <= seg; j++) {
      for (let i = 0; i <= seg; i++) {
        const idx = j * (seg + 1) + i;
        const xKm = -MAP_EXTENT_KM + i * step;
        const yKm = MAP_EXTENT_KM - j * step;
        const elev = grid.data[j * n + i];
        const h = elev * SCALE * exaggeration * 0.001;
        positions.setY(idx, h);

        const ice = iceMask[j * n + i];
        const light = lightGrid[j * n + i];
        const [r, g, b] = terrainColor(elev, ice, light);
        colors[idx * 3] = r;
        colors[idx * 3 + 1] = g;
        colors[idx * 3 + 2] = b;
      }
    }
    positions.needsUpdate = true;
    geom.computeVertexNormals();
    geom.attributes.color.needsUpdate = true;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  updateGeometry();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.04,
    flatShading: false,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  mesh.userData.pickable = true;

  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(geom),
    new THREE.LineBasicMaterial({
      color: 0x445566,
      transparent: true,
      opacity: 0.06,
    })
  );
  wire.visible = false;

  return { mesh, wire, updateGeometry };
}

function terrainColor(elev, ice, light) {
  const showIce = document.getElementById('layer-ice').checked;
  const showLight = document.getElementById('layer-light').checked;
  const showTerrain = document.getElementById('layer-terrain').checked;

  let r = 0.32;
  let g = 0.31;
  let b = 0.3;

  if (showTerrain) {
    const t = (elev + 4500) / 5500;
    r = 0.22 + t * 0.18;
    g = 0.21 + t * 0.17;
    b = 0.2 + t * 0.16;
  }

  if (showLight) {
    r = r * (0.25 + light * 0.85);
    g = g * (0.25 + light * 0.85);
    b = b * (0.3 + light * 0.75);
  }

  if (showIce && ice > 0.15) {
    const w = ice * 0.75;
    r = r * (1 - w) + 0.55 * w;
    g = g * (1 - w) + 0.72 * w;
    b = b * (1 - w) + 0.95 * w;
  }

  return [r, g, b];
}

function rebuildColors() {
  terrain.updateGeometry();
}

function buildSiteMarkers() {
  const group = new THREE.Group();
  const sites = getSiteMarkers();

  for (const s of sites) {
    const x = s.x * SCALE;
    const z = -s.y * SCALE;
    const y = heightAt(s.x, s.y) + 0.03;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(s.radiusKm * SCALE * 0.85, s.radiusKm * SCALE, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffaa44,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y + 0.002, z);
    ring.userData.site = s;
    group.add(ring);

    const pin = new THREE.Mesh(
      new THREE.ConeGeometry(0.025, 0.07, 8),
      new THREE.MeshStandardMaterial({
        color: 0xffcc66,
        emissive: 0x332200,
      })
    );
    pin.position.set(x, y + 0.05, z);
    pin.userData.site = s;
    group.add(pin);

    const label = makeLabelSprite(s.name);
    label.position.set(x, y + 0.22, z);
    label.userData.site = s;
    group.add(label);
  }

  return group;
}

function makeLabelSprite(text) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  c.width = 512;
  c.height = 64;
  ctx.fillStyle = 'rgba(8,10,16,0.75)';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = '#ffcc88';
  ctx.textAlign = 'center';
  ctx.fillText(text, c.width / 2, 40);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.55, 0.07, 1);
  return sprite;
}

function updateSun(deg) {
  lightGrid = buildLightingGrid(grid, deg);
  const rad = (deg * Math.PI) / 180;
  sunLight.position.set(Math.cos(rad) * 5, 4, Math.sin(rad) * 5);
  rebuildColors();
}

document.getElementById('layer-terrain').addEventListener('change', rebuildColors);
document.getElementById('layer-ice').addEventListener('change', rebuildColors);
document.getElementById('layer-light').addEventListener('change', rebuildColors);
document.getElementById('layer-sites').addEventListener('change', (e) => {
  siteGroup.visible = e.target.checked;
});

document.getElementById('sun-angle').addEventListener('input', (e) => {
  const v = Number(e.target.value);
  document.getElementById('sun-label').textContent = `${v}°`;
  updateSun(v);
});

document.getElementById('exaggeration').addEventListener('input', (e) => {
  exaggeration = Number(e.target.value);
  document.getElementById('exag-label').textContent = `${exaggeration}×`;
  terrain.updateGeometry();
  poleMarker.position.y = heightAt(0, 0) + 0.06;
  siteGroup.children.forEach((ch) => {
    if (ch.userData.site) {
      const s = ch.userData.site;
      const y = heightAt(s.x, s.y);
      if (ch.geometry?.type === 'RingGeometry') ch.position.y = y + 0.002;
      else if (ch.geometry?.type === 'ConeGeometry') ch.position.y = y + 0.05;
      else ch.position.y = y + 0.22;
    }
  });
});

canvas.addEventListener('pointermove', (ev) => {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObject(terrain.mesh);
  if (hits.length) {
    const p = hits[0].point;
    const xKm = p.x / SCALE;
    const yKm = -p.z / SCALE;
    const { lat, lon } = stereoKmToLatLon(xKm, yKm);
    const elev = sampleFromGrid(grid.data, xKm, yKm);
    const n = GRID_SIZE;
    const step = (2 * MAP_EXTENT_KM) / (n - 1);
    const i = Math.round((xKm + MAP_EXTENT_KM) / step);
    const j = Math.round((MAP_EXTENT_KM - yKm) / step);
    const ice = iceMask[Math.max(0, Math.min(n * n - 1, j * n + i))];
    const light = lightGrid[j * n + i];
    tooltip.hidden = false;
    tooltip.style.left = `${ev.clientX + 12}px`;
    tooltip.style.top = `${ev.clientY + 12}px`;
    tooltip.innerHTML = `<strong>${Math.abs(lat).toFixed(2)}°S</strong> ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}<br/>Elev ${elev.toFixed(0)} m<br/>Ice ${(ice * 100).toFixed(0)}% · Light ${(light * 100).toFixed(0)}%`;
  } else {
    tooltip.hidden = true;
  }
});

canvas.addEventListener('pointerleave', () => {
  tooltip.hidden = true;
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
