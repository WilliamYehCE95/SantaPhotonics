import * as THREE from 'three';
import { MODULE_DEFS, createModuleShowcase } from './machine.js?v=24';

/**
 * Shared 4-Step Cel-Shading Gradient Map (BotW stylized crisp toon shading)
 */
function createToonGradientMap() {
  const levels = [78, 146, 212, 255];
  const data = new Uint8Array(levels.length * 4);
  for (let i = 0; i < levels.length; i++) {
    const v = levels[i];
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, levels.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sky Dome vertical gradient texture (#4fa3e3 zenith -> #dff2ff horizon)
 */
function createWinterSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#3a8fd6');
  grad.addColorStop(0.22, '#4fa3e3');
  grad.addColorStop(0.46, '#9fd5f6');
  grad.addColorStop(0.54, '#dff2ff');
  grad.addColorStop(0.65, '#cfe8f7');
  grad.addColorStop(1.0, '#b9dcf2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Diagonal Yellow-Black Industrial Safety Zone Stripe Texture
 */
function createHazardStripeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#18181b';
  for (let x = -64; x < 320; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 16, 0);
    ctx.lineTo(x - 16, 64);
    ctx.lineTo(x - 32, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Perforated Workshop Pegboard Texture
 */
function createPegboardTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#a97b50';
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = '#3b2412';
  for (let y = 14; y < 186; y += 14) {
    for (let x = 14; x < 248; x += 14) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dual-Monitor Engineering Computer Display (Laser Waveform / Galvo Scan Path)
 */
function createCadScreenTexture(mode = 'wave') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#071320';
  ctx.fillRect(0, 0, 256, 160);

  // Subtle oscilloscope grid
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 256; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke();
  }
  for (let y = 0; y <= 160; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }

  ctx.fillStyle = '#2dd4bf';
  ctx.font = 'bold 12px monospace';
  if (mode === 'wave') {
    ctx.fillText('355nm UV PULSE · 1.5 MHz', 12, 20);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 10; x < 246; x += 3) {
      const y = 88 + Math.sin(x * 0.11) * 28 * Math.sin(x * 0.025);
      if (x === 10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 10; x < 246; x += 4) {
      const y = 128 + Math.cos(x * 0.15) * 11;
      if (x === 10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else {
    ctx.fillText('GALVO FOV · 3,000,000 TARGET', 12, 20);
    // Circular cookie target & spiral galvo scan trajectory
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(128, 92, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let t = 0; t < 38; t += 0.25) {
      const r = t * 1.15;
      const px = 128 + Math.cos(t) * r;
      const py = 92 + Math.sin(t) * r;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Glowing Cyan Gantry Blueprint Scroll Texture
 */
function createBlueprintScrollTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c3b66';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 256; x += 16) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 192); ctx.stroke();
  }
  for (let y = 0; y < 192; y += 16) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(24, 24, 208, 144);
  // Gantry schematic diagram
  ctx.strokeRect(48, 108, 160, 42);
  ctx.strokeRect(56, 52, 144, 18);
  ctx.strokeRect(110, 44, 36, 48);
  ctx.beginPath();
  ctx.moveTo(128, 92); ctx.lineTo(106, 118); ctx.lineTo(150, 118); ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('ABLH91000 / AGS15000 SPEC', 34, 40);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Scenic Winter Sky & Snowy Pine Window Pane Texture
 */
function createSnowWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#5bb4eb');
  g.addColorStop(0.62, '#d8f1ff');
  g.addColorStop(1, '#f8fafc');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Rolling snow hills
  ctx.fillStyle = '#e2eef8';
  ctx.beginPath();
  ctx.arc(70, 255, 110, Math.PI, 0);
  ctx.arc(205, 265, 100, Math.PI, 0);
  ctx.fill();

  // Stylized teal pine tree silhouettes outside the window
  const drawPine = (px, py, s) => {
    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.moveTo(px, py - 58 * s);
    ctx.lineTo(px - 22 * s, py);
    ctx.lineTo(px + 22 * s, py);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(px, py - 58 * s);
    ctx.lineTo(px - 11 * s, py - 32 * s);
    ctx.lineTo(px + 11 * s, py - 32 * s);
    ctx.closePath();
    ctx.fill();
  };
  drawPine(58, 210, 1.1);
  drawPine(188, 215, 1.35);
  drawPine(124, 224, 0.85);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Stylized Comic Wooden Crate Texture (Warm planks + Dark walnut X-bracing + Stencil Symbol)
 */
function createCrateFaceTexture(symbol = 'snowflake') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Warm honey-brown wood planks
  ctx.fillStyle = '#a46434';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#b2703d' : '#96592b';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = '#5c3315';
    ctx.fillRect(0, y + 30, 256, 2);
  }

  // Diagonal dark-walnut cross-bracing strips
  ctx.strokeStyle = '#5c3419';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(22, 22);
  ctx.lineTo(234, 234);
  ctx.moveTo(234, 22);
  ctx.lineTo(22, 234);
  ctx.stroke();

  // Heavy dark timber perimeter border + iron corner nail dots
  ctx.strokeStyle = '#4a2710';
  ctx.lineWidth = 34;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.strokeStyle = '#2c1608';
  ctx.lineWidth = 4;
  ctx.strokeRect(17, 17, 222, 222);

  ctx.fillStyle = '#1e293b';
  for (const [bx, by] of [[10, 10], [246, 10], [10, 246], [246, 246]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Center stencil emblem badge
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.beginPath();
  ctx.roundRect(74, 82, 108, 92, 12);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (symbol === 'snowflake') {
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let a = 0; a < 3; a++) {
      const ang = (a * Math.PI) / 3;
      ctx.moveTo(128 - Math.cos(ang) * 32, 128 - Math.sin(ang) * 32);
      ctx.lineTo(128 + Math.cos(ang) * 32, 128 + Math.sin(ang) * 32);
    }
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(128, 128, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (symbol === 'laser') {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(128, 94);
    ctx.lineTo(164, 152);
    ctx.lineTo(92, 152);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.font = '900 28px sans-serif';
    ctx.fillText('⚡', 128, 134);
  } else {
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 4;
    ctx.strokeRect(82, 92, 92, 72);
    ctx.fillStyle = '#fef2f2';
    ctx.font = '900 22px monospace';
    ctx.fillText('FRAGILE', 128, 122);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 14px monospace';
    ctx.fillText('OPTICS', 128, 146);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft additive glow sprite for BotW warm camp lanterns (zero extra PointLight overhead)
 */
function createLanternHaloTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 240, 195, 1.0)');
  g.addColorStop(0.35, 'rgba(251, 146, 60, 0.55)');
  g.addColorStop(1, 'rgba(251, 146, 60, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draw or redraw crisp CanvasTexture floating village / landmark signboard
 */
function drawLabelCanvas(canvas, title, subtitle, accentColor = '#22d3ee') {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(8, 14, 24, 0.84)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 116, 20);
  ctx.fill();
  ctx.stroke();

  const titleSize = title.length > 20 ? 30 : title.length > 14 ? 34 : 40;
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${titleSize}px "Noto Sans TC", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 66, 464);

  const subSize = subtitle.length > 26 ? 20 : 24;
  ctx.fillStyle = accentColor;
  ctx.font = `600 ${subSize}px "JetBrains Mono", "Noto Sans TC", sans-serif`;
  ctx.fillText(subtitle, 256, 106, 464);
}

function createLabelSprite(title, subtitle, accentColor = '#22d3ee') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  drawLabelCanvas(canvas, title, subtitle, accentColor);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(16, 4.4, 1);
  sprite.userData = { canvas, accentColor };
  return sprite;
}

function updateLabelSprite(sprite, title, subtitle) {
  if (!sprite || !sprite.userData || !sprite.userData.canvas) return;
  drawLabelCanvas(sprite.userData.canvas, title, subtitle, sprite.userData.accentColor);
  if (sprite.material && sprite.material.map) {
    sprite.material.map.needsUpdate = true;
  }
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Vast Breath-of-the-Wild Cel-Shaded Snow World
 * - Radius ~195..310 units for the 7 villages (3~4x original scale!)
 * - Soft Sin/Cos rolling snow terrain with vertex colors + sled tracks + trail lanterns
 * - Instanced 3-tier BotW teal-green snow-capped pine trees for steady 60 FPS
 */
export class SnowWorld {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'Snow_World_Root';
    this.scene.add(this.root);

    this.gradientMap = createToonGradientMap();
    // Shared Inverted-Hull Manga Outline Material (deep slate ink #1e293b, BackSide, zero post-processing!)
    this.outlineMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      side: THREE.BackSide,
    });
    this.haloTex = createLanternHaloTexture();
    this.haloMat = new THREE.SpriteMaterial({
      map: this.haloTex,
      color: 0xffb36b,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.emberParticles = null;
    this.emberData = [];
    this.chimneySmokePuffs = [];

    this.villages = [];
    this.villageCoords = [];
    this.animatedObjects = [];
    this.breakerLampMeshes = [];
    this.fireplaceLight = null;
    this.fireplaceEmberMat = null;
    this.workshopWarmLights = [];
    this.workshopOuterGroup = new THREE.Group();
    this.root.add(this.workshopOuterGroup);

    this.snowSystem = null;
    this.snowVelocities = [];
    this.crates = [];
    this.crateDebrisPool = [];
    this.crateDebrisCursor = 0;
    this.crateImpactPool = [];
    this.crateImpactCursor = 0;

    // Expanded village layout (205 ~ 310 units away, each resting on a commanding Shrine Sanctum plateau!)
    this.villageLayout = [
      { id: 'granite',    angleDeg: -90,  radius: 215, plateauY: 18, color: '#94a3b8' },
      { id: 'cabinet',    angleDeg: -38,  radius: 255, plateauY: 11, color: '#fbbf24' },
      { id: 'laser',      angleDeg: 14,   radius: 295, plateauY: 16, color: '#22d3ee' },
      { id: 'optics',     angleDeg: 65,   radius: 235, plateauY: 13, color: '#38bdf8' },
      { id: 'controller', angleDeg: 116,  radius: 275, plateauY: 9,  color: '#a78bfa' },
      { id: 'gantry',     angleDeg: 167,  radius: 205, plateauY: 7,  color: '#f97316' },
      { id: 'galvo',      angleDeg: -142, radius: 310, plateauY: 23, color: '#2dd4bf' },
    ];

    for (const cfg of this.villageLayout) {
      const rad = (cfg.angleDeg * Math.PI) / 180;
      this.villageCoords.push({
        cfg,
        x: Math.cos(rad) * cfg.radius,
        z: Math.sin(rad) * cfg.radius,
        plateauY: cfg.plateauY,
        rad,
      });
    }

    this._buildSkyDome();
    this._buildTerrain();
    this._buildWorkshop();
    this._buildVillages();
    this._buildTrailsAndLanterns();
    this._buildInstancedPineForest();
    this._buildMidgroundRocksAndFences();
    this._buildBreakableCrates();
    this._buildPhotonicStar();
    this._buildSnowfall();
  }

  _toon(color, extra = {}) {
    return new THREE.MeshToonMaterial({
      color,
      gradientMap: this.gradientMap,
      ...extra,
    });
  }

  /**
   * Lightweight Inverted-Hull Manga Outline (1.025x BackSide #1e293b)
   * Selectively applied to furniture, props & village landmarks (never ground/sky/particles).
   */
  _applyMangaOutline(rootObj, scale = 1.025) {
    const meshes = [];
    rootObj.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      if (child.userData.skipOutline) return;
      const mat = child.material;
      if (mat && (mat.transparent || mat.isMeshBasicMaterial)) return;
      meshes.push(child);
    });
    for (const m of meshes) {
      const hull = new THREE.Mesh(m.geometry, this.outlineMat);
      hull.scale.setScalar(scale);
      hull.castShadow = false;
      hull.receiveShadow = false;
      hull.userData.skipOutline = true;
      m.add(hull);
    }
  }

  /**
   * Shared Multi-Frequency Rolling Hills, Ridges & Deep Valleys Height Function (0 .. ~36 units!)
   * Strictly flat y = 0 inside Workshop (r <= 35) and flat y = plateauY inside every Shrine (d <= 22)
   * using smoothstep transitions so Workshop & Shrine foundations sit 100% flush with zero floating/clipping.
   */
  getTerrainHeight(x, z) {
    const rCenter = Math.hypot(x, z);
    if (rCenter <= 35) return 0;

    // Dramatic 2x amplified multi-frequency rolling hills, ridges, plateaus & valleys (0 .. ~36 units)
    const low = Math.sin(x * 0.0085 + 0.4) * Math.cos(z * 0.0078 - 0.3) * 16.0;
    const mid = Math.sin(x * 0.0185 - z * 0.0155) * 9.2;
    const ridge = Math.cos((x + z) * 0.0125) * 6.8;
    const detail = Math.sin(x * 0.036) * Math.sin(z * 0.032) * 2.5;
    let h = Math.max(0, low + mid + ridge + detail + 18.2);

    // Smoothly flatten to y = 0 around central workshop (r = 35..74)
    if (rCenter < 74) {
      h *= smoothstep(35, 74, rCenter);
    }

    // Smoothly level each of the 7 Shrine Sanctums into a stable flat horizontal plateau (d = 22..54)
    for (let i = 0; i < this.villageCoords.length; i++) {
      const vc = this.villageCoords[i];
      const d = Math.hypot(x - vc.x, z - vc.z);
      if (d <= 22) return vc.plateauY;
      if (d < 54) {
        const w = smoothstep(22, 54, d);
        h = vc.plateauY * (1 - w) + h * w;
      }
    }

    return h;
  }

  /**
   * Walkable surface elevation for Santa: seamlessly steps up the 3-tier octagonal Shrine Sanctum
   * staircases (+1.8 units) on top of getTerrainHeight(x, z) so Santa climbs right onto the altar!
   */
  getWalkableHeight(x, z) {
    const baseH = this.getTerrainHeight(x, z);
    for (let i = 0; i < this.villageCoords.length; i++) {
      const vc = this.villageCoords[i];
      const d = Math.hypot(x - vc.x, z - vc.z);
      if (d < 16.2) {
        // Smooth stepped climb from outer base (r=16.2 -> +0) to upper sanctum deck (r<=10.6 -> +1.82)
        const ramp = 1 - smoothstep(10.6, 16.2, d);
        return vc.plateauY + ramp * 1.82;
      }
    }
    return baseH;
  }

  /**
   * Shortest perpendicular distance from (x, z) to any of the 7 radial village trails
   */
  _distanceToNearestTrail(x, z) {
    let minD = 9999;
    for (let i = 0; i < this.villageCoords.length; i++) {
      const vc = this.villageCoords[i];
      const len = vc.cfg.radius;
      const dx = vc.x / len;
      const dz = vc.z / len;
      const proj = x * dx + z * dz;
      if (proj >= 14 && proj <= len - 14) {
        const px = x - dx * proj;
        const pz = z - dz * proj;
        const d = Math.hypot(px, pz);
        if (d < minD) minD = d;
      }
    }
    return minD;
  }

  _buildSkyDome() {
    const skyTex = createWinterSkyTexture();
    this.skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      transparent: true,
      opacity: 1.0,
    });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(760, 28, 20), this.skyMat);
    this.scene.add(this.skyDome);
  }

  _buildTerrain() {
    // High-resolution rolling cel-shaded snow terrain (1040 x 1040, 168 x 168 segments)
    const size = 1040;
    const segs = 168;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, this.getTerrainHeight(x, z));
    }

    // Compute exact hill normals first so Vertex Colors capture both elevation AND shaded back-slopes!
    geo.computeVertexNormals();
    const norm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);

    const colWarmSnow = new THREE.Color('#f8fafc');
    const colValleyShade = new THREE.Color('#bfd7ea'); // Soft sky-blue / pale lavender-grey valleys & shaded slopes
    const colTrailTint = new THREE.Color('#dbeafe');
    const colTrackRut = new THREE.Color('#9fb8d4');
    const sunDir = new THREE.Vector3(0.68, 0.50, 0.52).normalize();
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const nx = norm.getX(i);
      const ny = norm.getY(i);
      const nz = norm.getZ(i);

      // Combine elevation factor (0..34) + sunlit slope facing factor for unmistakable hill contours
      const elevMix = Math.max(0, Math.min(1, y / 31.0));
      const sunDot = Math.max(0, Math.min(1, (nx * sunDir.x + ny * sunDir.y + nz * sunDir.z) * 1.18));
      const snowLight = Math.max(0, Math.min(1, elevMix * 0.56 + sunDot * 0.60 - 0.14));
      tmp.copy(colValleyShade).lerp(colWarmSnow, snowLight);

      // Paint packed snow trails & twin sled-track grooves along paths to all 7 villages
      const dTrail = this._distanceToNearestTrail(x, z);
      if (dTrail < 7.5) {
        const edgeMix = 1 - smoothstep(4.2, 7.5, dTrail);
        tmp.lerp(colTrailTint, edgeMix * 0.45);
        const rutDist = Math.abs(dTrail - 1.9);
        if (rutDist < 0.85) {
          tmp.lerp(colTrackRut, (1 - rutDist / 0.85) * 0.58);
        }
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.groundMat = new THREE.MeshToonMaterial({
      color: 0xffffff,
      vertexColors: true,
      gradientMap: this.gradientMap,
    });

    const ground = new THREE.Mesh(geo, this.groundMat);
    ground.receiveShadow = true;
    this.root.add(ground);

    // =========================================================================
    // 360-DEGREE JAGGED LOW-POLY ALPINE SNOW MOUNTAIN RING (R = 380 ~ 480)
    // Two overlapping rings rendered in just 4 InstancedMesh draw calls!
    // =========================================================================
    const createJaggedPeakGeo = (seedBase, topOnly = false) => {
      const radialSegs = 7;
      const heightSegs = topOnly ? 2 : 3;
      const g = new THREE.ConeGeometry(1, 1, radialSegs, heightSegs);
      g.translate(0, 0.5, 0); // Base sits cleanly at y = 0, tip at y = 1
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const vx = p.getX(i);
        const vy = p.getY(i);
        const vz = p.getZ(i);
        const rad = Math.hypot(vx, vz);
        if (rad > 0.01 && vy > 0.02 && vy < 0.98) {
          const ang = Math.atan2(vz, vx);
          const ridge = 1 + Math.sin(ang * 3 + seedBase) * 0.22 + Math.cos(ang * 5 - seedBase * 1.7) * 0.14;
          p.setX(i, vx * ridge);
          p.setZ(i, vz * ridge);
        } else if (vy >= 0.98) {
          // Slightly offset alpine summit peak for natural asymmetric mountain silhouette
          p.setX(i, Math.sin(seedBase) * 0.12);
          p.setZ(i, Math.cos(seedBase) * 0.12);
        }
      }
      g.computeVertexNormals();
      return g;
    };

    const rockGeoA = createJaggedPeakGeo(1.3, false);
    const capGeoA = createJaggedPeakGeo(1.3, true);
    const rockGeoB = createJaggedPeakGeo(4.1, false);
    const capGeoB = createJaggedPeakGeo(4.1, true);

    const matSlopeCool = this._toon(0x64748b);  // Cool slate alpine rock
    const matSlopeSteel = this._toon(0x7fa6c9); // Cool blue-grey distant alpine slope
    const matSnowPeak = this._toon(0xf8fafc);   // Warm-white snow cap

    const buildMountainRing = (count, rMin, rMax, hMin, hMax, radMin, radMax, rockGeo, capGeo, slopeMat, seedOff) => {
      const rockIM = new THREE.InstancedMesh(rockGeo, slopeMat, count);
      const capIM = new THREE.InstancedMesh(capGeo, matSnowPeak, count);
      const dummy = new THREE.Object3D();

      for (let i = 0; i < count; i++) {
        const t = i / count;
        const jitter = Math.sin(i * 12.9898 + seedOff) * 0.5 + 0.5;
        const jitter2 = Math.cos(i * 78.233 + seedOff * 2.1) * 0.5 + 0.5;
        const ang = t * Math.PI * 2 + (jitter - 0.5) * 0.09;
        const dist = rMin + jitter * (rMax - rMin);
        const h = hMin + jitter2 * (hMax - hMin);
        const r = radMin + ((i * 37) % 100) / 100 * (radMax - radMin);

        const mx = Math.cos(ang) * dist;
        const mz = Math.sin(ang) * dist;
        const baseY = -10;
        const rotY = jitter * Math.PI * 2;

        // Full mountain body
        dummy.position.set(mx, baseY, mz);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(r, h, r * (0.82 + jitter2 * 0.36));
        dummy.updateMatrix();
        rockIM.setMatrixAt(i, dummy.matrix);

        // Snow-capped upper summit (top 44% of peak, slightly wider so it drapes cleanly)
        dummy.position.set(mx, baseY + h * 0.56, mz);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(r * 0.46, h * 0.45, r * (0.82 + jitter2 * 0.36) * 0.46);
        dummy.updateMatrix();
        capIM.setMatrixAt(i, dummy.matrix);
      }

      rockIM.instanceMatrix.needsUpdate = true;
      capIM.instanceMatrix.needsUpdate = true;
      this.workshopOuterGroup.add(rockIM, capIM);
    };

    // Inner Alpine Foothill Ring (R = 382..424) + Outer Towering Peak Ring (R = 428..480)
    buildMountainRing(34, 382, 424, 68, 128, 44, 72, rockGeoA, capGeoA, matSlopeSteel, 1.7);
    buildMountainRing(42, 428, 480, 122, 215, 58, 96, rockGeoB, capGeoB, matSlopeCool, 5.3);
  }

  _buildWorkshop() {
    const ws = new THREE.Group();
    ws.name = 'Santas_Wooden_Workshop';
    this.workshopGroup = ws;
    this.root.add(ws);

    // Stylized warm wooden plank floor texture
    const plankCanvas = document.createElement('canvas');
    plankCanvas.width = 256;
    plankCanvas.height = 256;
    const pCtx = plankCanvas.getContext('2d');
    pCtx.fillStyle = '#734a2b';
    pCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      pCtx.fillStyle = y % 64 === 0 ? '#835432' : '#6c4527';
      pCtx.fillRect(0, y, 256, 30);
      pCtx.fillStyle = '#472a14';
      pCtx.fillRect(0, y + 30, 256, 2);
    }
    const plankTex = new THREE.CanvasTexture(plankCanvas);
    plankTex.wrapS = THREE.RepeatWrapping;
    plankTex.wrapT = THREE.RepeatWrapping;
    plankTex.repeat.set(6, 5);
    plankTex.colorSpace = THREE.SRGBColorSpace;

    const matWoodFloor = this._toon(0xffffff, { map: plankTex });
    const matUpperWall = this._toon(0xa16236);
    const matWainscot = this._toon(0x5c3419);
    const matBeam = this._toon(0x3f2210);
    const matRoofRed = this._toon(0xb91c1c);
    const matCeilingDark = this._toon(0x3b2210);
    const matSnowRoof = this._toon(0xf8fafc);
    const matSteel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.85 });
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xd4a238, roughness: 0.26, metalness: 0.86 });
    const snowWinTex = createSnowWindowTexture();
    const hazardTex = createHazardStripeTexture();

    // --- 1. Workshop Wooden Floor & Yellow-Black Industrial Safety Zone ---
    const floor = new THREE.Mesh(new THREE.BoxGeometry(32, 0.3, 28), matWoodFloor);
    floor.position.y = -0.11;
    floor.receiveShadow = true;
    ws.add(floor);

    // Yellow-Black Striped Industrial Safety Zone Perimeter around central machine!
    const matHazard = new THREE.MeshBasicMaterial({ map: hazardTex });
    const safetyFrame = new THREE.Group();
    safetyFrame.position.y = 0.045;
    const hzTop = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.02, 0.55), matHazard);
    hzTop.position.z = -7.8;
    const hzBot = hzTop.clone();
    hzBot.position.z = 7.8;
    const hzLeft = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 15.1), matHazard);
    hzLeft.position.x = -10.42;
    const hzRight = hzLeft.clone();
    hzRight.position.x = 10.42;
    safetyFrame.add(hzTop, hzBot, hzLeft, hzRight);
    ws.add(safetyFrame);

    // Precision Industrial Assembly Floor Pad inside Safety Zone
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.06, 15),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.35 })
    );
    pad.position.set(0, 0.04, 0);
    pad.receiveShadow = true;
    ws.add(pad);

    const padBorder = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(20.08, 0.08, 15.08)),
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55 })
    );
    padBorder.position.y = 0.07;
    ws.add(padBorder);

    // --- 2. Cutaway Open-Front Architecture (NO blocking front walls/pillars!) ---
    // Back (North Z=-14), Left (West X=-16), Right (East X=+16) walls with rich wainscoting & beams
    const wallH = 13.5;
    const addWall = (w, h, d, x, y, z, mat = matUpperWall) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      ws.add(m);
      return m;
    };

    // Main 3 structural walls (South Z = +14 is completely open cutaway archway!)
    addWall(32, wallH, 1.0, 0, wallH / 2, -14);
    addWall(1.0, wallH, 28, -16, wallH / 2, 0);
    addWall(1.0, wallH, 28, 16, wallH / 2, 0);

    // Dark-wood lower horizontal wainscoting (Y = 0..4.2) + raised chair rail molding on all 3 interior walls
    addWall(31.2, 4.1, 0.25, 0, 2.05, -13.42, matWainscot);
    addWall(31.2, 0.24, 0.38, 0, 4.18, -13.38, matBeam);
    addWall(0.25, 4.1, 27.2, -15.42, 2.05, 0, matWainscot);
    addWall(0.38, 0.24, 27.2, -15.38, 4.18, 0, matBeam);
    addWall(0.25, 4.1, 27.2, 15.42, 2.05, 0, matWainscot);
    addWall(0.38, 0.24, 27.2, 15.38, 4.18, 0, matBeam);

    // Vertical structural timber posts & corner columns (only at outer corners on South front!)
    for (const [px, pz] of [
      [-16, -14], [16, -14], [-16, 14], [16, 14],
      [-8, -13.6], [8, -13.6],
      [-15.6, -5.5], [-15.6, 5.5],
      [15.6, -5.5], [15.6, 5.5],
    ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.9, wallH + 0.3, 0.9), matBeam);
      post.position.set(px, wallH / 2, pz);
      post.castShadow = true;
      ws.add(post);
    }

    // Exposed Overhead Horizontal Timber Tie-Beams & Diagonal Knee Braces
    for (const bz of [-13.4, -5.5, 4.0, 13.4]) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(32.2, 0.75, 0.72), matBeam);
      tie.position.set(0, wallH - 0.35, bz);
      tie.castShadow = true;
      ws.add(tie);

      // Diagonal timber knee braces at left & right wall junctions
      for (const side of [-1, 1]) {
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.6, 0.45), matBeam);
        brace.position.set(side * 14.3, wallH - 1.7, bz);
        brace.rotation.z = side * -0.78;
        ws.add(brace);
      }
    }

    // --- 3. 3D Cross-Mullion Framed Windows with Snowy View, Sills, Gift Boxes & Pinecones ---
    const buildFramedWindow = (x, y, z, rotY) => {
      const wg = new THREE.Group();
      wg.position.set(x, y, z);
      wg.rotation.y = rotY;

      // Bright winter landscape window glass
      const pane = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 3.8),
        new THREE.MeshBasicMaterial({ map: snowWinTex })
      );
      pane.position.z = 0.04;
      wg.add(pane);

      // Chunky 3D outer timber window frame
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.32, 0.34), matBeam);
      fTop.position.set(0, 1.96, 0.14);
      const fBot = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.32, 0.34), matBeam);
      fBot.position.set(0, -1.96, 0.14);
      const fLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.1, 0.34), matBeam);
      fLeft.position.set(-2.26, 0, 0.14);
      const fRight = fLeft.clone();
      fRight.position.x = 2.26;
      // 3D cross-mullion wooden lattice
      const mVert = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 0.22), matBeam);
      mVert.position.set(0, 0, 0.12);
      const mHoriz = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 0.22), matBeam);
      mHoriz.position.set(0, 0, 0.12);
      // Protruding wooden windowsill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 0.92), matWainscot);
      sill.position.set(0, -2.08, 0.38);
      wg.add(fTop, fBot, fLeft, fRight, mVert, mHoriz, sill);

      // Tiny wrapped Christmas gift box + cute pinecone on windowsill
      const gift = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.62), this._toon(0xdc2626));
      gift.position.set(-1.35, -1.65, 0.48);
      gift.rotation.y = 0.22;
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.14), this._toon(0xfbbf24));
      ribbon.position.copy(gift.position);
      const gift2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.52), this._toon(0x16a34a));
      gift2.position.set(-0.62, -1.72, 0.52);
      gift2.rotation.y = -0.18;
      const pinecone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 7), this._toon(0x78350f));
      pinecone.position.set(1.45, -1.72, 0.50);
      wg.add(gift, ribbon, gift2, pinecone);

      this._applyMangaOutline(wg, 1.025);
      ws.add(wg);
    };

    // Back-center window + Left-front window + Right-front window
    buildFramedWindow(0, 8.2, -13.42, 0);
    buildFramedWindow(-15.42, 8.2, 6.2, Math.PI / 2);
    buildFramedWindow(15.42, 8.2, 6.2, -Math.PI / 2);

    // --- 4. Pitched Roof with Dark Wood Ceiling Underside, Pendant Lights & String Lights ---
    const roofGroup = new THREE.Group();
    roofGroup.position.y = wallH;
    const slopeL = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.7, 32), matRoofRed);
    slopeL.position.set(-8.6, 4.1, 0);
    slopeL.rotation.z = 0.42;
    const slopeR = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.7, 32), matRoofRed);
    slopeR.position.set(8.6, 4.1, 0);
    slopeR.rotation.z = -0.42;

    // Warm dark-wood ceiling lining on underside of roof
    const ceilL = new THREE.Mesh(new THREE.BoxGeometry(20.2, 0.25, 31.6), matCeilingDark);
    ceilL.position.set(-8.6, 3.62, 0);
    ceilL.rotation.z = 0.42;
    const ceilR = new THREE.Mesh(new THREE.BoxGeometry(20.2, 0.25, 31.6), matCeilingDark);
    ceilR.position.set(8.6, 3.62, 0);
    ceilR.rotation.z = -0.42;

    const snowL = new THREE.Mesh(new THREE.BoxGeometry(20.8, 0.7, 32.5), matSnowRoof);
    snowL.position.set(-8.6, 4.78, 0);
    snowL.rotation.z = 0.42;
    const snowR = new THREE.Mesh(new THREE.BoxGeometry(20.8, 0.7, 32.5), matSnowRoof);
    snowR.position.set(8.6, 4.78, 0);
    snowR.rotation.z = -0.42;
    roofGroup.add(slopeL, slopeR, ceilL, ceilR, snowL, snowR);
    ws.add(roofGroup);

    // 3 Industrial Hanging Pendant Lights suspended from overhead timber beams
    const matShade = this._toon(0x1e293b);
    const matBulbWarm = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (const [lx, lz] of [[-7.2, -5.5], [0, -5.5], [7.2, -5.5], [0, 4.0]]) {
      const pend = new THREE.Group();
      pend.position.set(lx, wallH - 0.5, lz);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 6), matBeam);
      cord.position.y = -1.15;
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.68, 12, 1, true), matShade);
      shade.position.y = -2.42;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), matBulbWarm);
      bulb.position.y = -2.62;
      const halo = new THREE.Sprite(this.haloMat);
      halo.scale.set(4.6, 4.6, 1);
      halo.position.y = -2.65;
      pend.add(cord, shade, bulb, halo);
      this._applyMangaOutline(pend, 1.03);
      ws.add(pend);
    }

    // Festive Swooping Christmas String Lights draped across the ceiling rafters
    const bulbCols = [0xef4444, 0xfbbf24, 0x22c55e, 0x38bdf8];
    for (const sz of [-9.5, -1.0, 9.2]) {
      const curvePts = [
        new THREE.Vector3(-15.0, 12.6, sz),
        new THREE.Vector3(-7.5, 11.1, sz),
        new THREE.Vector3(0, 12.1, sz),
        new THREE.Vector3(7.5, 11.1, sz),
        new THREE.Vector3(15.0, 12.6, sz),
      ];
      const strCurve = new THREE.CatmullRomCurve3(curvePts);
      const wire = new THREE.Mesh(
        new THREE.TubeGeometry(strCurve, 28, 0.04, 6, false),
        new THREE.MeshBasicMaterial({ color: 0x1e293b })
      );
      ws.add(wire);
      for (let b = 1; b <= 15; b++) {
        const pt = strCurve.getPoint(b / 16);
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 8, 8),
          new THREE.MeshBasicMaterial({ color: bulbCols[b % bulbCols.length] })
        );
        bulb.position.set(pt.x, pt.y - 0.16, pt.z);
        ws.add(bulb);
      }
    }

    // Two rustic BotW wooden porch lanterns flanking the wide open cutaway entrance
    for (const side of [-1, 1]) {
      const lp = this._createBotWLanternPost();
      lp.position.set(side * 16.5, 0, 16.2);
      ws.add(lp);
    }

    // =========================================================================
    // B. HARDCORE PHOTONIC ENGINEER WORK ZONE (LEFT & BACK-LEFT WALL)
    // =========================================================================
    // 1) Wall Pegboard with mounted Wrench, Screwdrivers, Brass Caliper & Coiled Cable
    const pegGroup = new THREE.Group();
    pegGroup.position.set(-15.18, 6.4, -1.2);
    pegGroup.rotation.y = Math.PI / 2;

    const pegFrame = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.6, 0.18), matBeam);
    const pegBoard = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 3.2, 0.22),
      this._toon(0xffffff, { map: createPegboardTexture() })
    );
    pegGroup.add(pegFrame, pegBoard);

    // Mounted Wrench
    const wrenchHandle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.12), matSteel);
    wrenchHandle.position.set(-1.85, 0.25, 0.2);
    const wrenchJaw = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.10, 8, 14, Math.PI * 1.4), matSteel);
    wrenchJaw.position.set(-1.85, 1.05, 0.2);
    wrenchJaw.rotation.z = 0.8;
    pegGroup.add(wrenchHandle, wrenchJaw);

    // Mounted Red & Blue Screwdrivers
    for (const [sx, col] of [[-0.95, 0xdc2626], [-0.42, 0x0284c7]]) {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.65, 10), this._toon(col));
      handle.position.set(sx, 0.72, 0.2);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8), matSteel);
      shaft.position.set(sx, 0.02, 0.2);
      pegGroup.add(handle, shaft);
    }

    // Wall-mounted Brass Vernier Caliper
    const calBeam = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.09), matBrass);
    calBeam.position.set(0.75, 0.72, 0.2);
    const calJaw1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.09), matBrass);
    calJaw1.position.set(-0.04, 0.48, 0.2);
    const calJaw2 = calJaw1.clone();
    calJaw2.position.set(0.55, 0.48, 0.2);
    pegGroup.add(calBeam, calJaw1, calJaw2);

    // Coiled Power Cable Roll on Pegboard Hook
    const cableRoll = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.14, 10, 20), this._toon(0xf97316));
    cableRoll.position.set(1.75, -0.45, 0.24);
    const cableInner = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.09, 8, 16), this._toon(0x0ea5e9));
    cableInner.position.set(1.75, -0.45, 0.26);
    pegGroup.add(cableRoll, cableInner);

    this._applyMangaOutline(pegGroup, 1.028);
    ws.add(pegGroup);

    // 2) Engineering Blueprint Workbench + Dual-Monitor CAD Computer + Stacked Parts Crates
    const deskGroup = new THREE.Group();
    deskGroup.position.set(-11.2, 0, -9.2);
    deskGroup.rotation.y = 0.32;

    const dTop = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.34, 3.0), matWainscot);
    dTop.position.y = 3.1;
    deskGroup.add(dTop);
    for (const [lx, lz] of [[-2.75, -1.2], [2.75, -1.2], [-2.75, 1.2], [2.75, 1.2]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 0.32), matBeam);
      leg.position.set(lx, 1.55, lz);
      deskGroup.add(leg);
    }

    // Glowing Cyan Blueprint Scroll unrolled on left half of desk
    const bpMat = new THREE.MeshBasicMaterial({ map: createBlueprintScrollTexture() });
    const bpSheet = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.04, 1.75), bpMat);
    bpSheet.position.set(-1.55, 3.30, 0.25);
    bpSheet.rotation.y = 0.08;
    const bpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.78, 12), this._toon(0x38bdf8));
    bpRoll.rotation.x = Math.PI / 2;
    bpRoll.position.set(-2.68, 3.38, 0.34);
    deskGroup.add(bpSheet, bpRoll);

    // Dual-Monitor Engineering PC (355nm UV Laser Waveform & Galvo Scan Path)
    const matBezel = this._toon(0x1e293b);
    const buildMonitor = (mx, mz, ry, mode) => {
      const mg = new THREE.Group();
      mg.position.set(mx, 4.35, mz);
      mg.rotation.y = ry;
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.28, 0.14), matBezel);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.76, 1.08),
        new THREE.MeshBasicMaterial({ map: createCadScreenTexture(mode) })
      );
      screen.position.z = 0.08;
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 0.20), matBezel);
      stand.position.set(0, -0.82, -0.05);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.10, 0.55), matBezel);
      foot.position.set(0, -1.06, 0);
      mg.add(bezel, screen, stand, foot);
      return mg;
    };
    deskGroup.add(
      buildMonitor(0.55, -0.58, 0.14, 'wave'),
      buildMonitor(2.42, -0.35, -0.22, 'galvo')
    );

    // Mechanical Keyboard on desk
    const kb = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.10, 0.52), matBezel);
    kb.position.set(1.35, 3.32, 0.58);
    deskGroup.add(kb);

    // Stacked Wooden Engineering Parts Crates next to & under the desk
    const matCrate = this._toon(0x9a6434);
    const addCrate = (cx, cy, cz, s, ry) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), matCrate);
      c.position.set(cx, cy, cz);
      c.rotation.y = ry;
      const band = new THREE.Mesh(new THREE.BoxGeometry(s + 0.06, s * 0.18, s + 0.06), matBeam);
      band.position.copy(c.position);
      band.rotation.y = ry;
      deskGroup.add(c, band);
    };
    addCrate(-1.7, 0.85, 0.1, 1.7, 0.06);
    addCrate(3.95, 0.9, -0.2, 1.8, -0.14);
    addCrate(3.85, 2.55, -0.15, 1.45, 0.24);

    this._applyMangaOutline(deskGroup, 1.025);
    ws.add(deskGroup);

    // =========================================================================
    // C. COZY CHRISTMAS LIVING ZONE (RIGHT WALL — VISIBLE IN TITLE SCREEN!)
    // =========================================================================
    // 1) Warm Stone-Brick Fireplace on Right Wall (X = +14.2, Z = -3.8, facing -X)
    const matBrick = this._toon(0xb45309);
    const matStone = this._toon(0x9a3412);
    const fp = new THREE.Group();
    fp.position.set(14.2, 0, -3.6);
    fp.rotation.y = -Math.PI / 2;

    const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.65, 3.0), matStone);
    hearthBase.position.y = 0.32;
    const hearthBody = new THREE.Mesh(new THREE.BoxGeometry(5.4, 4.8, 2.3), matBrick);
    hearthBody.position.y = 2.95;
    const mantel = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.48, 2.75), matBeam);
    mantel.position.set(0, 5.45, 0.15);
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(3.2, 10.5, 2.0), matBrick);
    chimney.position.y = 10.6;
    const firebox = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 1.5), this._toon(0x1e293b));
    firebox.position.set(0, 1.95, 0.65);

    // Logs + Animated Cartoon Jumping Orange & Yellow Flames
    const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.0, 8), matBeam);
    log1.rotation.z = Math.PI / 2;
    log1.position.set(0, 0.92, 0.85);
    const log2 = log1.clone();
    log2.rotation.y = 0.45;
    log2.position.set(0.1, 1.08, 0.82);

    this.fireplaceEmberMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.1, 8), this.fireplaceEmberMat);
    flameOuter.position.set(0, 1.95, 0.85);
    const flameInner = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 1.45, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    flameInner.position.set(0.05, 1.72, 0.96);
    const flameSide = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 7), this.fireplaceEmberMat);
    flameSide.position.set(-0.68, 1.65, 0.88);
    this.animatedObjects.push(
      { type: 'flame', mesh: flameOuter },
      { type: 'flame', mesh: flameInner },
      { type: 'flame', mesh: flameSide }
    );

    // Christmas Wreath + Red Bow mounted above Fireplace Mantel
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.34, 10, 20), this._toon(0x15803d));
    wreath.position.set(0, 7.65, 1.15);
    const wreathBow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.35), this._toon(0xdc2626));
    wreathBow.position.set(0, 6.52, 1.38);

    // 3 Red & Green Christmas Stockings hanging along Mantel edge
    for (const [sx, col] of [[-1.7, 0xdc2626], [0, 0x16a34a], [1.7, 0xdc2626]]) {
      const sock = new THREE.Group();
      sock.position.set(sx, 4.68, 1.52);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.26), this._toon(0xf8fafc));
      cuff.position.y = 0.42;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.78, 0.22), this._toon(col));
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.36, 0.22), this._toon(col));
      foot.position.set(0.18, -0.36, 0);
      sock.add(cuff, leg, foot);
      fp.add(sock);
    }

    fp.add(hearthBase, hearthBody, mantel, chimney, firebox, log1, log2, flameOuter, flameInner, flameSide, wreath, wreathBow);
    this._applyMangaOutline(fp, 1.024);
    ws.add(fp);

    // Rising Cartoon Fireplace Ember Particles
    const emberCount = 24;
    const emberPos = new Float32Array(emberCount * 3);
    this.emberData = [];
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = 13.3 + (Math.random() - 0.5) * 0.6;
      emberPos[i * 3 + 1] = 1.2 + Math.random() * 2.2;
      emberPos[i * 3 + 2] = -3.6 + (Math.random() - 0.5) * 1.8;
      this.emberData.push({ vy: 1.4 + Math.random() * 1.6, phase: Math.random() * Math.PI * 2 });
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    this.emberMat = new THREE.PointsMaterial({
      color: 0xfde047,
      size: 0.26,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.emberParticles = new THREE.Points(emberGeo, this.emberMat);
    ws.add(this.emberParticles);

    this.fireplaceLight = new THREE.PointLight(0xea580c, 165, 42, 1.6);
    this.fireplaceLight.position.set(11.6, 3.6, -3.6);
    ws.add(this.fireplaceLight);

    const warmCenter = new THREE.PointLight(0xfde68a, 145, 46, 1.5);
    warmCenter.position.set(0, 12.2, 2);
    ws.add(warmCenter);
    this.workshopWarmLights.push(warmCenter);

    // 2) Decorated Cel-Shaded Christmas Tree in Back-Right corner (X = +12.2, Z = -10.8)
    const tree = this._createDecoratedChristmasTree();
    tree.position.set(12.2, 0, -10.8);
    this._applyMangaOutline(tree, 1.025);
    ws.add(tree);

    // 3) Vintage Red & Brass Cookie Baking Oven near central machine (foreshadowing Phase 3!)
    const ovenGroup = new THREE.Group();
    ovenGroup.position.set(10.6, 0, 5.4);
    ovenGroup.rotation.y = -Math.PI * 0.68;

    // Retro crimson red enamel oven body + brass trim feet
    const ovenBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.8, 2.6), this._toon(0xb91c1c));
    ovenBody.position.y = 2.15;
    const ovenPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.35, 2.75), matBrass);
    ovenPlinth.position.y = 0.18;
    const ovenTop = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.26, 2.75), matBrass);
    ovenTop.position.y = 4.15;
    // Retro brass smokestack pipe
    const ventPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.6, 12), matBrass);
    ventPipe.position.set(0.9, 4.95, -0.65);

    // Warm glowing glass oven door window + silhouette of baking gingerbread cookie!
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.85, 0.14), matBrass);
    doorFrame.position.set(0, 2.05, 1.32);
    const ovenGlowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    this.ovenGlowMat = ovenGlowMat;
    const ovenWindow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.48), ovenGlowMat);
    ovenWindow.position.set(0, 2.05, 1.41);
    const bakingCookie = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.6, 0.12, 16),
      this._toon(0x92400e)
    );
    bakingCookie.rotation.x = Math.PI / 2 - 0.35;
    bakingCookie.position.set(0, 1.78, 1.43);

    // Brass Oven Handle + 3 Brass Temperature Dials across top panel
    const ovenHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.1, 10), matBrass);
    ovenHandle.rotation.z = Math.PI / 2;
    ovenHandle.position.set(0, 3.12, 1.54);
    for (const dx of [-0.95, 0, 0.95]) {
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.16, 14), matBrass);
      dial.rotation.x = Math.PI / 2;
      dial.position.set(dx, 3.65, 1.36);
      ovenGroup.add(dial);
    }

    // Fresh cookie cooling tray on top of the oven!
    const coolingTray = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.7), matSteel);
    coolingTray.position.set(-0.3, 4.32, 0.1);
    const topCookie = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.14, 16), this._toon(0xb45309));
    topCookie.position.set(-0.3, 4.43, 0.1);

    const ovenHalo = new THREE.Sprite(this.haloMat);
    ovenHalo.scale.set(4.0, 4.0, 1);
    ovenHalo.position.set(0, 2.05, 1.85);

    ovenGroup.add(
      ovenBody, ovenPlinth, ovenTop, ventPipe,
      doorFrame, ovenWindow, bakingCookie, ovenHandle,
      coolingTray, topCookie, ovenHalo
    );
    this._applyMangaOutline(ovenGroup, 1.025);
    ws.add(ovenGroup);

    // =========================================================================
    // D. WORKSHOP EXTERIOR LANDMARK UPGRADE (CHIMNEY + CARTOON SMOKE + PORCH + WARM WINDOWS)
    // =========================================================================
    // 1) Prominent Exterior Brick Chimney piercing above the pitched snow roof (X=14.2, Z=-3.6)
    const extChimney = new THREE.Group();
    extChimney.position.set(14.2, 0, -3.6);
    const chimShaft = new THREE.Mesh(new THREE.BoxGeometry(3.1, 10.5, 3.1), matBrick);
    chimShaft.position.y = 18.2;
    chimShaft.castShadow = true;
    const chimCrown = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.95, 3.8), matStone);
    chimCrown.position.y = 23.6;
    const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.42, 3.9), matSnowRoof);
    chimSnow.position.y = 24.22;
    extChimney.add(chimShaft, chimCrown, chimSnow);
    this._applyMangaOutline(extChimney, 1.025);
    ws.add(extChimney);

    // Cartoon Rising White Smoke Puffs billowing gently from the Workshop Chimney!
    this.chimneySmokePuffs = [];
    const smokeGeo = new THREE.DodecahedronGeometry(1.0, 1);
    for (let i = 0; i < 12; i++) {
      const sMat = new THREE.MeshToonMaterial({
        color: 0xf8fafc,
        gradientMap: this.gradientMap,
        transparent: true,
        opacity: 0.78,
      });
      const puff = new THREE.Mesh(smokeGeo, sMat);
      const phase = i / 12;
      puff.position.set(14.2, 24.8 + phase * 18, -3.6);
      ws.add(puff);
      this.chimneySmokePuffs.push({ mesh: puff, phase, seed: i * 1.7 });
    }

    // 2) Exterior Front Wooden Boardwalk Porch + Stepped Approach + Flank Railings (Cutaway-safe!)
    const porch = new THREE.Group();
    porch.position.set(0, 0, 14.2);
    for (let p = 0; p < 5; p++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(24.5, 0.24, 1.1), matWainscot);
      plank.position.set(0, 0.08, 0.7 + p * 1.18);
      plank.receiveShadow = true;
      porch.add(plank);
    }
    // Two cozy snow-dusted porch entry steps leading down to the snow trail
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.22, 1.25), matBeam);
    step1.position.set(0, 0.04, 6.4);
    porch.add(step1);
    // Low side porch balustrades on far left/right flanks only (keeps central cutaway 100% open!)
    for (const side of [-1, 1]) {
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 5.4), matBeam);
      railTop.position.set(side * 12.1, 2.1, 3.0);
      const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 5.4), matWainscot);
      railMid.position.set(side * 12.1, 1.15, 3.0);
      const postF = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.5, 0.42), matBeam);
      postF.position.set(side * 12.1, 1.25, 5.6);
      const postCap = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 8), matSnowRoof);
      postCap.position.set(side * 12.1, 2.55, 5.6);
      porch.add(railTop, railMid, postF, postCap);
    }
    this._applyMangaOutline(porch, 1.024);
    ws.add(porch);

    // 3) Warm Glowing Exterior Side & Back Window Frames (visible across the snowy hills!)
    const extWinGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const addExtWindow = (x, y, z, rotY) => {
      const ew = new THREE.Group();
      ew.position.set(x, y, z);
      ew.rotation.y = rotY;
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.8), extWinGlowMat);
      const fT = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.34, 0.28), matBeam); fT.position.y = 1.98;
      const fB = fT.clone(); fB.position.y = -1.98;
      const fL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 4.1, 0.28), matBeam); fL.position.x = -2.28;
      const fR = fL.clone(); fR.position.x = 2.28;
      const mV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 0.22), matBeam);
      const mH = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 0.22), matBeam);
      const sillSnow = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.26, 0.62), matSnowRoof);
      sillSnow.position.set(0, -2.14, 0.22);
      ew.add(pane, fT, fB, fL, fR, mV, mH, sillSnow);
      this._applyMangaOutline(ew, 1.025);
      ws.add(ew);
    };
    addExtWindow(-16.56, 8.2, 6.2, -Math.PI / 2);
    addExtWindow(-16.56, 8.2, -5.2, -Math.PI / 2);
    addExtWindow(16.56, 8.2, 6.2, Math.PI / 2);
    addExtWindow(0, 8.2, -14.56, Math.PI);

    // Workshop Entrance Sign suspended cleanly high above the open cutaway archway
    const sign = createLabelSprite('聖誕老人木造工作室', 'PHOTONICS ASSEMBLY LAB', '#fbbf24');
    sign.position.set(0, 16.4, 14.5);
    this.workshopSign = sign;
    ws.add(sign);
  }

  /**
   * Upgraded Breath-of-the-Wild Stylized Tilted-Arm Hanging Square Lantern Post
   * Warm amber glow (#ffb703) + iron chain + square lantern cage + #1e293b manga outline!
   */
  _createBotWLanternPost() {
    const g = new THREE.Group();
    const woodMat = this._toon(0x6b3e23);
    const woodDark = this._toon(0x4a2915);
    const ironMat = this._toon(0x334155);
    const snowMat = this._toon(0xf8fafc);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });

    // Grounded timber footing collar + sturdy chamfered square post
    const footing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.76), woodDark);
    footing.position.y = 0.32;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 5.8, 0.38), woodMat);
    post.position.y = 2.9;
    post.castShadow = true;

    // Angled diagonal wooden knee brace supporting the tilted arm
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.20, 1.35, 0.20), woodDark);
    brace.position.set(0.46, 4.95, 0);
    brace.rotation.z = -0.78;

    // Tilted upward wooden crossbeam arm
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.26, 0.26), woodMat);
    arm.position.set(0.78, 5.65, 0);
    arm.rotation.z = 0.24;

    // Tiny snow tuft resting on top of the tilted crossbeam
    const armSnow = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.28), snowMat);
    armSnow.position.set(0.72, 5.82, 0);
    armSnow.rotation.z = 0.24;

    // Iron suspension hook & chain drop
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 6), ironMat);
    chain.position.set(1.52, 5.48, 0);

    // Hanging Square Lantern Housing (peaked pagoda cap + 4 dark iron corner bars + warm #ffb703 core)
    const lantern = new THREE.Group();
    lantern.position.set(1.52, 4.72, 0);

    const capTop = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.42, 4), ironMat);
    capTop.rotation.y = Math.PI / 4;
    capTop.position.y = 0.52;
    const baseCap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.62), ironMat);
    baseCap.position.y = -0.34;

    const glassCore = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.46), glowMat);
    glassCore.position.y = 0.05;

    // 4 vertical lantern cage corner mullions
    const barGeo = new THREE.BoxGeometry(0.075, 0.72, 0.075);
    for (const [bx, bz] of [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]]) {
      const bar = new THREE.Mesh(barGeo, ironMat);
      bar.position.set(bx, 0.05, bz);
      lantern.add(bar);
    }

    const halo = new THREE.Sprite(this.haloMat);
    halo.scale.set(5.4, 5.4, 1);
    halo.position.y = 0.05;

    lantern.add(capTop, baseCap, glassCore, halo);
    g.add(footing, post, brace, arm, armSnow, chain, lantern);
    this._applyMangaOutline(g, 1.03);
    return g;
  }

  _createDecoratedChristmasTree() {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.6, 8), this._toon(0x6b3e23));
    trunk.position.y = 0.8;
    g.add(trunk);

    const layers = [
      { r: 2.6, h: 3.4, y: 2.9, col: 0x1e4d40 },
      { r: 2.05, h: 3.0, y: 5.1, col: 0x2d6a4f },
      { r: 1.4, h: 2.5, y: 7.0, col: 0x40916c },
    ];
    for (const l of layers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(l.r, l.h, 10), this._toon(l.col));
      cone.position.y = l.y;
      cone.castShadow = true;
      g.add(cone);
    }

    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    star.position.y = 8.65;
    this.animatedObjects.push({ type: 'spin', mesh: star, speed: 1.4 });
    g.add(star);

    const orbColors = [0xef4444, 0xfbbf24, 0x22d3ee];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tier = i % 3;
      const r = 2.1 - tier * 0.52;
      const y = 2.2 + tier * 2.15;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 10),
        new THREE.MeshBasicMaterial({ color: orbColors[i % 3] })
      );
      orb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      g.add(orb);
    }
    return g;
  }

  _buildVillages() {
    // Ancient Photonic Shrine / Sanctum Masonry Materials
    const matStoneDark = this._toon(0x64748b);
    const matStoneMid = this._toon(0x7c8ea3);
    const matStoneLight = this._toon(0x94a3b8);
    const matSnowLedge = this._toon(0xf1f5f9);
    const matPedestal = this._toon(0x334155);

    for (const vc of this.villageCoords) {
      const cfg = vc.cfg;
      const def = MODULE_DEFS.find((d) => d.id === cfg.id);
      const accentCol = new THREE.Color(cfg.color);
      // Ground every Shrine Sanctum squarely onto its flat highland plateau!
      const pos = new THREE.Vector3(vc.x, vc.plateauY, vc.z);

      const vGroup = new THREE.Group();
      vGroup.position.copy(pos);
      this.workshopOuterGroup.add(vGroup);

      const dirToCenter = Math.atan2(-vc.x, -vc.z);

      // =======================================================================
      // 1. MULTI-TIER OCTAGONAL STONE SHRINE FOUNDATION + 4 GRAND STAIRCASES
      // =======================================================================
      const shrineStruct = new THREE.Group();
      shrineStruct.rotation.y = dirToCenter;

      // Grounding foundation skirt (y = -1.6 .. 0.6) so base never floats on any angle
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(15.4, 16.4, 2.2, 8), matStoneDark);
      skirt.position.y = -0.5;
      skirt.receiveShadow = true;
      shrineStruct.add(skirt);

      // Tier 1 Octagon (y = 0 .. 0.60, radius 15.2) + light snow dust lip
      const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(15.0, 15.4, 0.62, 8), matStoneMid);
      tier1.position.y = 0.31;
      tier1.castShadow = true;
      tier1.receiveShadow = true;
      shrineStruct.add(tier1);

      // Tier 2 Octagon (y = 0.60 .. 1.20, radius 12.8)
      const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(12.6, 13.0, 0.62, 8), matStoneLight);
      tier2.position.y = 0.91;
      tier2.castShadow = true;
      tier2.receiveShadow = true;
      shrineStruct.add(tier2);

      // Tier 3 Upper Sanctum Deck (y = 1.20 .. 1.80, radius 10.6) + subtle snow-dusted inner rim
      const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.8, 0.62, 8), matStoneMid);
      tier3.position.y = 1.51;
      tier3.castShadow = true;
      tier3.receiveShadow = true;
      shrineStruct.add(tier3);

      const snowRim = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.8, 0.08, 8), matSnowLedge);
      snowRim.position.y = 1.84;
      snowRim.receiveShadow = true;
      shrineStruct.add(snowRim);

      // 4 Symmetrical Carved Stone Staircases leading smoothly onto the Sanctum (front, left, right, back)
      for (let s = 0; s < 4; s++) {
        const stairGroup = new THREE.Group();
        stairGroup.rotation.y = (s * Math.PI) / 2;
        for (let step = 0; step < 6; step++) {
          const stMesh = new THREE.Mesh(
            new THREE.BoxGeometry(4.4, 0.32, 0.92),
            step % 2 === 0 ? matStoneLight : matStoneMid
          );
          stMesh.position.set(0, 0.16 + step * 0.30, 15.2 - step * 0.92);
          stMesh.castShadow = true;
          stMesh.receiveShadow = true;
          stairGroup.add(stMesh);
        }
        // Low flanking stone staircase balustrades
        for (const side of [-1, 1]) {
          const bal = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.15, 5.4), matStoneDark);
          bal.position.set(side * 2.45, 0.88, 12.8);
          bal.rotation.x = 0.28;
          bal.castShadow = true;
          stairGroup.add(bal);
        }
        shrineStruct.add(stairGroup);
      }

      // =======================================================================
      // 2. GRAND PHOTONIC PORTAL ARCHWAY (FRONT) + 6 CARVED ANCIENT STONE COLUMNS
      // =======================================================================
      // Front Entrance Stone Archway framing the main stairs facing the Workshop!
      const archGroup = new THREE.Group();
      archGroup.position.set(0, 1.8, 10.2);
      for (const side of [-1, 1]) {
        const apBase = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 1.7), matStoneDark);
        apBase.position.set(side * 3.1, 0.42, 0);
        const apCol = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 8.6, 8), matStoneLight);
        apCol.position.set(side * 3.1, 4.9, 0);
        apCol.castShadow = true;
        const apCap = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 1.75), matStoneDark);
        apCap.position.set(side * 3.1, 9.4, 0);
        archGroup.add(apBase, apCol, apCap);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.15, 1.65), matStoneMid);
      lintel.position.set(0, 10.15, 0);
      lintel.castShadow = true;
      const lintelSnow = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.36, 1.72), matSnowLedge);
      lintelSnow.position.set(0, 10.85, 0);
      // Glowing cyan/accent photonic rune inlay across the archway lintel
      const runeStrip = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.22, 1.72),
        new THREE.MeshBasicMaterial({ color: accentCol })
      );
      runeStrip.position.set(0, 10.15, 0);
      archGroup.add(lintel, lintelSnow, runeStrip);
      shrineStruct.add(archGroup);

      // 6 Surrounding Carved Ancient Columns (4 tall with glowing Rune Braziers + 2 weathered/broken!)
      const colAngles = [0.62, 1.57, 2.48, -2.48, -1.57, -0.62];
      colAngles.forEach((ang, idx) => {
        const isBroken = idx === 2 || idx === 4; // Two weathered/tilted ancient ruin pillars!
        const cx = Math.sin(ang) * 11.0;
        const cz = Math.cos(ang) * 11.0;

        const col = new THREE.Group();
        col.position.set(cx, 1.8, cz);
        if (isBroken) {
          col.rotation.z = idx === 2 ? 0.09 : -0.08;
          col.rotation.x = 0.05;
        }

        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 1.55), matStoneDark);
        plinth.position.y = 0.36;
        const colH = isBroken ? 4.8 + (idx % 2) * 1.1 : 8.2 + (idx % 2) * 0.9;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, colH, 8), matStoneLight);
        shaft.position.y = 0.72 + colH / 2;
        shaft.castShadow = true;
        col.add(plinth, shaft);

        if (!isBroken) {
          // Carved stone capital + glowing photonic/amber rune brazier on top!
          const cap = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 1.55), matStoneDark);
          cap.position.y = 0.72 + colH + 0.25;
          const brazierBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.42, 0.52, 8), matStoneDark);
          brazierBowl.position.y = 0.72 + colH + 0.78;
          const runeCore = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.46, 0),
            new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x22d3ee : accentCol })
          );
          runeCore.position.y = 0.72 + colH + 1.42;
          this.animatedObjects.push({ type: 'spin', mesh: runeCore, speed: 1.1 });

          const halo = new THREE.Sprite(this.haloMat);
          halo.scale.set(5.2, 5.2, 1);
          halo.position.copy(runeCore.position);
          col.add(cap, brazierBowl, runeCore, halo);
        } else {
          // Jagged snow-dusted broken column top + fallen stone drum nearby
          const brokenCap = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.75, 6), matSnowLedge);
          brokenCap.position.y = 0.72 + colH + 0.25;
          brokenCap.rotation.z = 0.35;
          col.add(brokenCap);

          const fallenDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 2.2, 8), matStoneMid);
          fallenDrum.rotation.z = Math.PI / 2;
          fallenDrum.rotation.y = ang + 0.5;
          fallenDrum.position.set(Math.sin(ang) * 1.9, 0.55, Math.cos(ang) * 1.9);
          fallenDrum.castShadow = true;
          col.add(fallenDrum);
        }

        shrineStruct.add(col);
      });

      this._applyMangaOutline(shrineStruct, 1.024);
      vGroup.add(shrineStruct);

      // Add themed cel-shaded architecture behind the sanctum altar + manga outline
      this._decorateVillageTheme(vGroup, def.id, cfg.color);

      // =======================================================================
      // 3. CENTRAL GLOWING TOTEM ALTAR DAIS + BREATHING CONCENTRIC CYAN RINGS
      // =======================================================================
      const altarGroup = new THREE.Group();
      altarGroup.position.y = 1.8;

      const daisLower = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.55, 8), matStoneDark);
      daisLower.position.y = 0.28;
      daisLower.castShadow = true;
      daisLower.receiveShadow = true;
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.85, 1.25, 12), matPedestal);
      pedestal.position.y = 1.15;
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      altarGroup.add(daisLower, pedestal);
      this._applyMangaOutline(altarGroup, 1.025);
      vGroup.add(altarGroup);

      // Breathing Concentric Glowing Cyan Magic Rings around the Altar on the Sanctum Floor!
      const ringGlow = new THREE.Mesh(
        new THREE.TorusGeometry(2.55, 0.14, 10, 32),
        new THREE.MeshBasicMaterial({ color: accentCol })
      );
      ringGlow.rotation.x = Math.PI / 2;
      ringGlow.position.y = 3.58;
      vGroup.add(ringGlow);

      const outerGlowMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const floorRingOuter = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.85, 40), outerGlowMat);
      floorRingOuter.rotation.x = -Math.PI / 2;
      floorRingOuter.position.y = 1.92;
      vGroup.add(floorRingOuter);

      const midGlowMat = new THREE.MeshBasicMaterial({
        color: accentCol,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const floorRingMid = new THREE.Mesh(new THREE.RingGeometry(3.85, 4.25, 8), midGlowMat);
      floorRingMid.rotation.x = -Math.PI / 2;
      floorRingMid.position.y = 1.94;
      vGroup.add(floorRingMid);

      this.animatedObjects.push(
        { type: 'breatheRing', mesh: floorRingOuter, mat: outerGlowMat, phase: vc.rad, baseOpacity: 0.72 },
        { type: 'breatheRing', mesh: floorRingMid, mat: midGlowMat, phase: vc.rad + 1.5, baseOpacity: 0.55, spinSpeed: 0.45 }
      );

      // Showcase copy of the collectible industrial module floating majestically above the altar
      const pickupGroup = createModuleShowcase(def.id);
      pickupGroup.position.y = 6.2;
      vGroup.add(pickupGroup);

      // Tall Solemn Vertical Rising Photonic Light Pillar (visible from 300+ units away across hills!)
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 3.2, 130, 14, 1, true),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(cfg.color),
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      beacon.position.y = 66;
      beacon.userData.ignorePick = true;
      vGroup.add(beacon);

      // Tall village landmark flag banner
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 30, 8), this._toon(0x522d16));
      flagPole.position.set(11.5, 15, -10.5);
      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 6.2, 9.5),
        new THREE.MeshBasicMaterial({ color: accentCol })
      );
      banner.position.set(11.5, 26.5, -5.8);
      this.animatedObjects.push({ type: 'wave', mesh: banner, phase: vc.rad });
      vGroup.add(flagPole, banner);

      // Floating signboard
      const label = createLabelSprite(def.village, def.label, cfg.color);
      label.position.set(0, 18.2, 0);
      vGroup.add(label);

      // Single warm/cyan sanctum point light per shrine (60 FPS friendly)
      const vLight = new THREE.PointLight(0xfb923c, 110, 40, 1.5);
      vLight.position.set(0, 9.5, 0);
      vGroup.add(vLight);

      // Collect clickable 3D shrine & module meshes for fast Raycaster picking (exclude giant sky beacon)
      vGroup.userData.shrineModuleId = def.id;
      const pickTargets = [];
      vGroup.traverse((child) => {
        if (child.isMesh && !child.userData.ignorePick) {
          child.userData.shrineModuleId = def.id;
          pickTargets.push(child);
        }
      });

      this.villages.push({
        def,
        pos,
        color: cfg.color,
        group: vGroup,
        pickTargets,
        pickupGroup,
        beacon,
        ringGlow,
        label,
        collected: false,
        unlocked: !def.requiresPuzzle,
        switches: [false, false, false],
      });
    }
  }

  _decorateVillageTheme(g, id, accentHex) {
    const matRock = this._toon(0x475569);
    const matWood = this._toon(0x854d27);
    const matGold = this._toon(0xfbbf24);
    const matIce = this._toon(0x67e8f9, { transparent: true, opacity: 0.85 });
    const matSnow = this._toon(0xf8fafc);

    if (id === 'granite') {
      // 巨石採礦村: Tall terraced granite quarry monoliths + mining derrick tower
      for (const [x, y, z, sx, sy, sz] of [
        [-8.5, 5.0, -7.5, 6.0, 10.0, 5.2],
        [8.8, 3.8, -6.8, 5.5, 7.6, 4.8],
        [0, 9.5, -11.5, 10.5, 19.0, 5.5],
      ]) {
        const block = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), matRock);
        block.position.set(x, y, z);
        block.castShadow = true;
        g.add(block);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.3, 0.7, sz + 0.3), matSnow);
        cap.position.set(x, y + sy / 2 + 0.3, z);
        g.add(cap);
      }
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.9, 22, 0.9), matWood);
      mast.position.set(-8.5, 11, 5.5);
      const jib = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 12.5), matWood);
      jib.position.set(-4.8, 20.5, 2.5);
      jib.rotation.y = 0.65;
      g.add(mast, jib);
    } else if (id === 'cabinet') {
      // 馴鹿發電站: Power house + Twin towering copper Tesla pylons + 3-Switch Breaker Console
      const house = new THREE.Mesh(new THREE.BoxGeometry(10, 7.5, 6.2), matWood);
      house.position.set(0, 3.75, -9.2);
      house.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 4.6, 4), matSnow);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(0, 9.6, -9.2);
      g.add(house, roof);

      const copperMat = this._toon(0xd97706);
      for (const side of [-1, 1]) {
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.2, 16.5, 12), copperMat);
        coil.position.set(side * 8.5, 8.25, -5.5);
        coil.castShadow = true;
        const topTor = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.38, 10, 20), matGold);
        topTor.rotation.x = Math.PI / 2;
        topTor.position.set(side * 8.5, 16.9, -5.5);
        g.add(coil, topTor);
      }

      // 3-Switch Indicator Console resting cleanly on the elevated Sanctum Deck (y = 1.8)
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 1.2), this._toon(0x1e293b));
      consoleBox.position.set(0, 3.0, 5.4);
      g.add(consoleBox);

      this.breakerLampMeshes = [];
      for (let i = 0; i < 3; i++) {
        const lampMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 14), lampMat);
        lamp.position.set(-1.25 + i * 1.25, 4.45, 5.4);
        g.add(lamp);
        this.breakerLampMeshes.push(lamp);
      }
    } else if (id === 'laser') {
      // 極光冰川村: Tall cel-shaded glacier spires + shimmering aurora crown
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const h = 12 + (i % 3) * 7.5;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, h, 6), matIce);
        spire.position.set(Math.cos(a) * 10.5, h / 2, Math.sin(a) * 10.5);
        spire.rotation.z = (i % 2 ? 1 : -1) * 0.14;
        g.add(spire);
      }
      const aurora = new THREE.Mesh(
        new THREE.CylinderGeometry(11, 11, 10, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x2dd4bf,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      aurora.position.y = 22;
      this.animatedObjects.push({ type: 'spin', mesh: aurora, speed: 0.35 });
      g.add(aurora);
    } else if (id === 'optics') {
      // 水晶工坊: Giant towering glowing quartz prism cluster
      const crystalMat = this._toon(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.35 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const sc = 1.6 + (i % 3) * 0.9;
        const c = new THREE.Mesh(new THREE.OctahedronGeometry(sc, 0), crystalMat);
        c.scale.set(0.7, 3.6, 0.7);
        c.position.set(Math.cos(a) * 10.2, sc * 2.2, Math.sin(a) * 10.2);
        c.rotation.z = 0.2 * (i % 2 ? 1 : -1);
        g.add(c);
      }
    } else if (id === 'controller') {
      // 精靈時計村: Tall whimsical clocktower visible from afar
      const tower = new THREE.Mesh(new THREE.BoxGeometry(6.8, 17, 6.8), matWood);
      tower.position.set(0, 8.5, -9.5);
      tower.castShadow = true;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(5.8, 7.5, 4), matSnow);
      spire.rotation.y = Math.PI / 4;
      spire.position.set(0, 20.5, -9.5);
      const clockFace = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.6, 0.28, 20),
        new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
      );
      clockFace.rotation.x = Math.PI / 2;
      clockFace.position.set(0, 12.6, -5.95);

      const handPivot = new THREE.Group();
      handPivot.position.set(0, 12.6, -5.75);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.9, 0.12), matGold);
      hand.position.y = 0.8;
      handPivot.add(hand);
      this.animatedObjects.push({ type: 'spinZ', mesh: handPivot, speed: -1.2 });

      g.add(tower, spire, clockFace, handPivot);
    } else if (id === 'gantry') {
      // 齒輪木屋村: Timber gearhouse with giant spinning interlocking gears
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(9.2, 8.8, 6.8), matWood);
      cabin.position.set(0, 4.4, -9.2);
      cabin.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(8.0, 5.0, 4), matSnow);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(0, 11.2, -9.2);
      g.add(cabin, roof);

      const makeGear = (radius, teeth, mat) => {
        const gg = new THREE.Group();
        const disk = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.55, 18), mat);
        disk.rotation.x = Math.PI / 2;
        gg.add(disk);
        for (let i = 0; i < teeth; i++) {
          const a = (i / teeth) * Math.PI * 2;
          const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.58), mat);
          tooth.position.set(Math.cos(a) * (radius + 0.25), Math.sin(a) * (radius + 0.25), 0);
          tooth.rotation.z = a;
          gg.add(tooth);
        }
        return gg;
      };
      const gear1 = makeGear(3.0, 10, matGold);
      gear1.position.set(-2.6, 6.2, -5.5);
      const gear2 = makeGear(2.1, 8, matRock);
      gear2.position.set(2.2, 3.8, -5.5);
      this.animatedObjects.push({ type: 'spinZ', mesh: gear1, speed: 0.7 });
      this.animatedObjects.push({ type: 'spinZ', mesh: gear2, speed: -0.95 });
      g.add(gear1, gear2);
    } else if (id === 'galvo') {
      // 鐘樓天文台: Tall starry observatory tower with dome & telescope
      const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.2, 17, 14), matRock);
      base.position.set(0, 8.5, -10.0);
      base.castShadow = true;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(4.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        this._toon(0xe2e8f0)
      );
      dome.position.set(0, 16.9, -10.0);
      const scope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.9, 6.2, 12),
        this._toon(0x0284c7)
      );
      scope.position.set(0, 19.8, -7.2);
      scope.rotation.x = Math.PI / 3;
      g.add(base, dome, scope);
    }

    // Apply lightweight Inverted-Hull Manga Outlines to all 7 village landmark structures
    this._applyMangaOutline(g, 1.025);
  }

  /**
   * Wooden guide lanterns & mileage signposts spaced every ~44 units along all 7 village trails
   * for intense visual speed-reference ("scenery flying by") during Musou sprinting!
   */
  _buildTrailsAndLanterns() {
    for (const vc of this.villageCoords) {
      const len = vc.cfg.radius;
      const dx = vc.x / len;
      const dz = vc.z / len;
      const perpX = -dz;
      const perpZ = dx;

      let toggle = 1;
      for (let dist = 42; dist < len - 28; dist += 44) {
        const lx = dx * dist + perpX * (6.2 * toggle);
        const lz = dz * dist + perpZ * (6.2 * toggle);
        const ly = this.getTerrainHeight(lx, lz);
        const lp = this._createBotWLanternPost();
        lp.position.set(lx, ly - 0.15, lz);
        lp.rotation.y = Math.atan2(-perpX * toggle, -perpZ * toggle);
        this.workshopOuterGroup.add(lp);
        toggle *= -1;
      }
    }
  }

  /**
   * Clustered Organic Pine Forest using InstancedMesh:
   * - Dramatic height randomization (0.55 ~ 2.10: baby saplings to towering ancient giant pines!)
   * - Independent width randomization (0.70 ~ 1.45) + subtle organic tilt (±0.06 rad)
   * - Grouped into ~38 natural multi-sized groves + 3 subtle BotW teal-green canopy tints (zero extra draw calls!)
   */
  _buildInstancedPineForest() {
    let seed = 88421;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const isValidTreePos = (x, z) => {
      if (Math.hypot(x, z) < 38 || Math.hypot(x, z) > 362) return false;
      for (const vc of this.villageCoords) {
        if (Math.hypot(x - vc.x, z - vc.z) < 25) return false;
      }
      if (this._distanceToNearestTrail(x, z) < 10.5) return false;
      return true;
    };

    const placements = [];

    // 1) Spawn ~38 clustered groves (each with 1-2 giant anchor pines + medium trees + bushy saplings!)
    let grovesCreated = 0;
    for (let attempt = 0; attempt < 160 && grovesCreated < 38 && placements.length < 285; attempt++) {
      const ang = rand() * Math.PI * 2;
      const dist = 46 + Math.pow(rand(), 0.72) * 305;
      const gx = Math.cos(ang) * dist;
      const gz = Math.sin(ang) * dist;
      if (!isValidTreePos(gx, gz)) continue;

      grovesCreated++;
      const clusterSize = 5 + Math.floor(rand() * 5); // 5..9 trees per grove
      for (let t = 0; t < clusterSize && placements.length < 285; t++) {
        // Giant anchor pines near grove center; smaller saplings tucked around edges
        const isGiant = t === 0 || (t === 1 && rand() > 0.45);
        const isSapling = !isGiant && rand() < 0.42;

        const spread = isGiant ? rand() * 5.5 : 5.0 + rand() * 14.5;
        const localAng = rand() * Math.PI * 2;
        const x = gx + Math.cos(localAng) * spread;
        const z = gz + Math.sin(localAng) * spread;
        if (!isValidTreePos(x, z)) continue;

        const y = this.getTerrainHeight(x, z) - 0.55; // Deeply rooted on steep 2x slopes!
        let scaleH, scaleW;
        if (isGiant) {
          scaleH = 1.55 + rand() * 0.55; // 1.55 .. 2.10 towering giant pine!
          scaleW = 1.05 + rand() * 0.40; // 1.05 .. 1.45 broad canopy
        } else if (isSapling) {
          scaleH = 0.55 + rand() * 0.34; // 0.55 .. 0.89 short bushy sapling!
          scaleW = 0.70 + rand() * 0.42; // 0.70 .. 1.12
        } else {
          scaleH = 0.92 + rand() * 0.62; // 0.92 .. 1.54 medium pine
          scaleW = 0.78 + rand() * 0.56; // 0.78 .. 1.34
        }

        const rotY = rand() * Math.PI * 2;
        const tiltX = (rand() - 0.5) * 0.12; // ±0.06 rad
        const tiltZ = (rand() - 0.5) * 0.12;
        const tintIdx = Math.floor(rand() * 3); // 3 subtle canopy teal-green variants
        placements.push({ x, y, z, scaleH, scaleW, rotY, tiltX, tiltZ, tintIdx });
      }
    }

    const count = placements.length;
    const dummy = new THREE.Object3D();

    // 3 subtle foliage tint multipliers (Deep Cold Teal, Mid Emerald, Light Glacier Blue-Green)
    const tintPalette = [
      new THREE.Color('#c8e4e0'), // Cooler deep teal-blue shade
      new THREE.Color('#ffffff'), // Classic BotW emerald
      new THREE.Color('#dcfff0'), // Sunlit light aqua-green
    ];

    const makeLayer = (geo, mat, yOffset, rotOffset = 0, cast = true, applyTint = false) => {
      const im = new THREE.InstancedMesh(geo, mat, count);
      im.castShadow = cast;
      im.receiveShadow = true;
      for (let i = 0; i < count; i++) {
        const p = placements[i];
        dummy.position.set(p.x, p.y + yOffset * p.scaleH, p.z);
        dummy.rotation.set(p.tiltX, p.rotY + rotOffset, p.tiltZ);
        dummy.scale.set(p.scaleW, p.scaleH, p.scaleW);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        if (applyTint) im.setColorAt(i, tintPalette[p.tintIdx]);
      }
      im.instanceMatrix.needsUpdate = true;
      if (applyTint && im.instanceColor) im.instanceColor.needsUpdate = true;
      this.workshopOuterGroup.add(im);
      return im;
    };

    const matTrunk = this._toon(0x5c3a21);
    const matBot = this._toon(0x1e4d40);
    const matMid = this._toon(0x2d6a4f);
    const matTop = this._toon(0x40916c);
    const matSnowCap = this._toon(0xf8fafc);

    const cone1Geo = new THREE.ConeGeometry(3.8, 4.4, 9);
    const cone2Geo = new THREE.ConeGeometry(2.95, 4.0, 9);
    const cone3Geo = new THREE.ConeGeometry(2.05, 3.4, 9);

    // Trunk
    makeLayer(new THREE.CylinderGeometry(0.45, 0.80, 3.4, 8), matTrunk, 1.4, 0, true, false);

    // Tier 1 (Bottom #1e4d40) + rounded snow mantle
    makeLayer(cone1Geo, matBot, 4.4, 0.0, true, true);
    const cap1 = new THREE.SphereGeometry(2.55, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45);
    cap1.scale(1.08, 0.55, 1.08);
    makeLayer(cap1, matSnowCap, 5.25, 0.15, false, false);

    // Tier 2 (Mid #2d6a4f) + snow mantle
    makeLayer(cone2Geo, matMid, 7.1, 0.35, true, true);
    const cap2 = new THREE.SphereGeometry(2.0, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.46);
    cap2.scale(1.06, 0.56, 1.06);
    makeLayer(cap2, matSnowCap, 7.85, 0.5, false, false);

    // Tier 3 (Top #40916c) + rounded puffy snow cap on crown
    makeLayer(cone3Geo, matTop, 9.6, 0.7, true, true);
    const cap3 = new THREE.SphereGeometry(1.28, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
    cap3.scale(1.02, 0.88, 1.02);
    makeLayer(cap3, matSnowCap, 10.35, 0.85, false, false);

    // Lightweight Instanced Inverted-Hull Manga Outlines for Near-Field Pine Trees (distance < 165)
    const nearPines = placements.filter((p) => Math.hypot(p.x, p.z) < 165);
    if (nearPines.length > 0) {
      const makeNearOutline = (geo, yOffset, rotOffset) => {
        const im = new THREE.InstancedMesh(geo, this.outlineMat, nearPines.length);
        im.castShadow = false;
        im.receiveShadow = false;
        for (let i = 0; i < nearPines.length; i++) {
          const p = nearPines[i];
          dummy.position.set(p.x, p.y + yOffset * p.scaleH, p.z);
          dummy.rotation.set(p.tiltX, p.rotY + rotOffset, p.tiltZ);
          dummy.scale.set(p.scaleW * 1.032, p.scaleH * 1.032, p.scaleW * 1.032);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        this.workshopOuterGroup.add(im);
      };
      makeNearOutline(cone1Geo, 4.4, 0.0);
      makeNearOutline(cone2Geo, 7.1, 0.35);
      makeNearOutline(cone3Geo, 9.6, 0.7);
    }
  }

  /**
   * Mid- & Near-Ground Rich Environmental Props:
   * - ~105 Rounded Snow-Capped Boulders (DodecahedronGeometry, InstancedMesh + near manga outlines)
   * - Rustic Low Wooden Fences & Trail Marker Stakes grounded accurately to getTerrainHeight(x, z)
   */
  _buildMidgroundRocksAndFences() {
    let seed = 31907;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // --- 1) Instanced Rounded Snow-Capped Boulders (DodecahedronGeometry) ---
    const rocks = [];
    for (let i = 0; i < 200 && rocks.length < 105; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = 34 + Math.pow(rand(), 0.78) * 320;
      const x = Math.cos(ang) * dist;
      const z = Math.sin(ang) * dist;

      if (Math.hypot(x, z) < 33) continue;
      if (this._distanceToNearestTrail(x, z) < 7.2) continue;
      let nearVillage = false;
      for (const vc of this.villageCoords) {
        if (Math.hypot(x - vc.x, z - vc.z) < 20) { nearVillage = true; break; }
      }
      if (nearVillage) continue;

      const y = this.getTerrainHeight(x, z);
      const sx = 1.2 + rand() * 2.2;
      const sy = 0.85 + rand() * 1.45;
      const sz = 1.1 + rand() * 2.0;
      const rotY = rand() * Math.PI * 2;
      rocks.push({ x, y, z, sx, sy, sz, rotY });
    }

    const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const snowCapGeo = new THREE.SphereGeometry(0.92, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45);
    const matRock = this._toon(0x64748b);
    const matSnow = this._toon(0xf8fafc);

    const rockIM = new THREE.InstancedMesh(rockGeo, matRock, rocks.length);
    const capIM = new THREE.InstancedMesh(snowCapGeo, matSnow, rocks.length);
    rockIM.castShadow = true;
    rockIM.receiveShadow = true;
    capIM.receiveShadow = true;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < rocks.length; i++) {
      const r = rocks[i];
      dummy.position.set(r.x, r.y + r.sy * 0.32, r.z);
      dummy.rotation.set(0.15, r.rotY, -0.1);
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      rockIM.setMatrixAt(i, dummy.matrix);

      dummy.position.set(r.x, r.y + r.sy * 0.68, r.z);
      dummy.rotation.set(0, r.rotY, 0);
      dummy.scale.set(r.sx * 0.96, r.sy * 0.62, r.sz * 0.96);
      dummy.updateMatrix();
      capIM.setMatrixAt(i, dummy.matrix);
    }
    rockIM.instanceMatrix.needsUpdate = true;
    capIM.instanceMatrix.needsUpdate = true;
    this.workshopOuterGroup.add(rockIM, capIM);

    // Manga outlines for near-field boulders (1 single InstancedMesh draw call!)
    const nearRocks = rocks.filter((r) => Math.hypot(r.x, r.z) < 155);
    if (nearRocks.length > 0) {
      const rockOutlineIM = new THREE.InstancedMesh(rockGeo, this.outlineMat, nearRocks.length);
      for (let i = 0; i < nearRocks.length; i++) {
        const r = nearRocks[i];
        dummy.position.set(r.x, r.y + r.sy * 0.32, r.z);
        dummy.rotation.set(0.15, r.rotY, -0.1);
        dummy.scale.set(r.sx * 1.035, r.sy * 1.035, r.sz * 1.035);
        dummy.updateMatrix();
        rockOutlineIM.setMatrixAt(i, dummy.matrix);
      }
      rockOutlineIM.instanceMatrix.needsUpdate = true;
      this.workshopOuterGroup.add(rockOutlineIM);
    }

    // --- 2) Rustic Low Wooden Fences & Snow-Topped Trail Marker Stakes ---
    const matFenceWood = this._toon(0x7c4a26);
    const matStakeDark = this._toon(0x522d16);
    const fenceGroup = new THREE.Group();

    const buildFenceSpan = (x1, z1, x2, z2) => {
      const y1 = this.getTerrainHeight(x1, z1);
      const y2 = this.getTerrainHeight(x2, z2);
      const midX = (x1 + x2) * 0.5;
      const midY = (y1 + y2) * 0.5;
      const midZ = (z1 + z2) * 0.5;
      const len = Math.hypot(x2 - x1, z2 - z1);
      const yaw = Math.atan2(x2 - x1, z2 - z1);
      const pitch = -Math.atan2(y2 - y1, len);

      for (const [px, py, pz] of [[x1, y1, z1], [x2, y2, z2]]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.2, 0.32), matStakeDark);
        post.position.set(px, py + 0.9, pz);
        post.castShadow = true;
        const snowTip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), matSnow);
        snowTip.position.set(px, py + 2.02, pz);
        fenceGroup.add(post, snowTip);
      }
      for (const ry of [0.75, 1.48]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, len), matFenceWood);
        rail.position.set(midX, midY + ry, midZ);
        rail.rotation.order = 'YXZ';
        rail.rotation.y = yaw;
        rail.rotation.x = pitch;
        fenceGroup.add(rail);
      }
    };

    // Place rustic wooden fences & trail stakes flanking the 7 village trails
    for (const vc of this.villageCoords) {
      const len = vc.cfg.radius;
      const dx = vc.x / len;
      const dz = vc.z / len;
      const perpX = -dz;
      const perpZ = dx;

      // Two short rustic fence segments near the workshop exit & halfway along each trail
      for (const baseDist of [30, 118]) {
        const side = baseDist === 30 ? 1 : -1;
        const sx1 = dx * baseDist + perpX * (6.8 * side);
        const sz1 = dz * baseDist + perpZ * (6.8 * side);
        const sx2 = dx * (baseDist + 6.5) + perpX * (6.8 * side);
        const sz2 = dz * (baseDist + 6.5) + perpZ * (6.8 * side);
        buildFenceSpan(sx1, sz1, sx2, sz2);
      }

      // Small snow-topped trail marker wooden stakes every ~36 units on opposite trail edge
      for (let dist = 56; dist < len - 32; dist += 36) {
        const side = Math.floor(dist / 36) % 2 === 0 ? -1 : 1;
        const sx = dx * dist + perpX * (5.6 * side);
        const sz = dz * dist + perpZ * (5.6 * side);
        const sy = this.getTerrainHeight(sx, sz);
        const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 1.85, 7), matStakeDark);
        stake.position.set(sx, sy + 0.78, sz);
        stake.rotation.z = side * 0.08;
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 7, 6), matSnow);
        tip.position.set(sx, sy + 1.72, sz);
        fenceGroup.add(stake, tip);
      }
    }

    this._applyMangaOutline(fenceGroup, 1.03);
    this.workshopOuterGroup.add(fenceGroup);
  }

  /**
   * Breakable Wooden Crate Clusters (Small / Large / Long Freight) along all 7 snow trails
   * & Shrine approaches, plus Zero-GC Pooled Plank Debris & Cartoon Impact Flash/Snow Puff!
   */
  _buildBreakableCrates() {
    const matSnow = this._toon(0xffffff, { map: createCrateFaceTexture('snowflake') });
    const matLaser = this._toon(0xffffff, { map: createCrateFaceTexture('laser') });
    const matFragile = this._toon(0xffffff, { map: createCrateFaceTexture('fragile') });
    const crateMats = [matSnow, matLaser, matFragile];

    const geos = {
      small: new THREE.BoxGeometry(1.48, 1.48, 1.48),
      large: new THREE.BoxGeometry(2.45, 2.45, 2.45),
      long:  new THREE.BoxGeometry(2.85, 1.42, 1.38),
    };
    const specs = {
      small: { h: 1.48, r: 1.45, heavy: false },
      large: { h: 2.45, r: 2.15, heavy: true },
      long:  { h: 1.42, r: 1.85, heavy: false },
    };

    const crateGroup = new THREE.Group();
    crateGroup.name = 'Breakable_Crates_Root';
    this.crates = [];

    const addCrate = (x, z, type, yLift = 0, rotY = 0, matIdx = 0) => {
      const sp = specs[type];
      const groundY = this.getTerrainHeight(x, z);
      const cy = groundY + sp.h * 0.5 + yLift;
      const mesh = new THREE.Mesh(geos[type], crateMats[matIdx % crateMats.length]);
      mesh.position.set(x, cy, z);
      mesh.rotation.y = rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Crisp #1e293b Inverted-Hull manga outline attached directly to crate
      const hull = new THREE.Mesh(geos[type], this.outlineMat);
      hull.scale.setScalar(1.032);
      mesh.add(hull);

      crateGroup.add(mesh);
      this.crates.push({
        mesh,
        x,
        y: cy,
        z,
        radius: sp.r,
        height: sp.h,
        isHeavy: sp.heavy,
        broken: false,
      });
    };

    const addPyramidCluster = (cx, cz, yaw, seedIdx) => {
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      const rotPt = (lx, lz) => [cx + lx * c - lz * s, cz + lx * s + lz * c];

      // 2 Large base crates + 1 Small crate beside + 1 Large/Small crate stacked on top!
      const [x1, z1] = rotPt(-1.32, 0);
      const [x2, z2] = rotPt(1.32, 0.12);
      const [x3, z3] = rotPt(0.05, 1.85);
      const [xTop, zTop] = rotPt(0.0, 0.05);
      addCrate(x1, z1, 'large', 0, yaw + 0.06, seedIdx);
      addCrate(x2, z2, 'large', 0, yaw - 0.08, seedIdx + 1);
      addCrate(x3, z3, 'small', 0, yaw + 0.28, seedIdx + 2);
      addCrate(xTop, zTop, 'small', 2.42, yaw + 0.14, seedIdx + 1);
    };

    const addRoadsideRow = (cx, cz, yaw, seedIdx) => {
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      const rotPt = (lx, lz) => [cx + lx * c - lz * s, cz + lx * s + lz * c];

      const [x1, z1] = rotPt(-2.0, 0);
      const [x2, z2] = rotPt(0.15, 0.25);
      const [x3, z3] = rotPt(2.3, -0.15);
      const [x4, z4] = rotPt(-0.1, 0.2);
      addCrate(x1, z1, 'long', 0, yaw + 0.1, seedIdx);
      addCrate(x2, z2, 'small', 0, yaw - 0.15, seedIdx + 1);
      addCrate(x3, z3, 'large', 0, yaw + 0.18, seedIdx + 2);
      addCrate(x4, z4, 'small', 1.46, yaw + 0.35, seedIdx);
    };

    // 1) Welcoming starter smashable crate stacks right outside the Workshop front porch!
    addPyramidCluster(-7.8, 28.5, 0.25, 0);
    addRoadsideRow(8.5, 31.0, -0.32, 1);

    // 2) Clusters spaced temptingly along the edges of all 7 radial trails & Shrine approaches!
    this.villageCoords.forEach((vc, vIdx) => {
      const len = vc.cfg.radius;
      const dx = vc.x / len;
      const dz = vc.z / len;
      const perpX = -dz;
      const perpZ = dx;
      const trailYaw = Math.atan2(dx, dz);

      const stops = [54, 108, 162, len - 28];
      stops.forEach((dist, sIdx) => {
        if (dist >= len - 20) return;
        const side = (vIdx + sIdx) % 2 === 0 ? 1 : -1;
        // Placed just beside the sled tracks (4.2 ~ 6.0 units off-center) so players can veer & plow right through!
        const lateral = (4.4 + (sIdx % 2) * 1.4) * side;
        const cx = dx * dist + perpX * lateral;
        const cz = dz * dist + perpZ * lateral;
        if (sIdx % 2 === 0) {
          addPyramidCluster(cx, cz, trailYaw + 0.2 * side, vIdx + sIdx);
        } else {
          addRoadsideRow(cx, cz, trailYaw - 0.18 * side, vIdx + sIdx + 1);
        }
      });
    });

    this.crateGroup = crateGroup;
    this._crateHelpers = { addPyramidCluster, addRoadsideRow };
    this.workshopOuterGroup.add(crateGroup);

    // --- Pre-Allocated Wood Plank & Chip Debris Pool (112 meshes -> zero GC spikes!) ---
    const plankGeo = new THREE.BoxGeometry(1.18, 0.17, 0.36);
    const chipGeo = new THREE.BoxGeometry(0.42, 0.32, 0.38);
    const matPlankA = this._toon(0x9a5b2c);
    const matPlankB = this._toon(0x6b3b1a);
    this.crateDebrisPool = [];

    for (let i = 0; i < 112; i++) {
      const isPlank = i % 3 !== 2;
      const geo = isPlank ? plankGeo : chipGeo;
      const mat = i % 2 === 0 ? matPlankA : matPlankB;
      const m = new THREE.Mesh(geo, mat);
      const hull = new THREE.Mesh(geo, this.outlineMat);
      hull.scale.setScalar(1.06);
      m.add(hull);
      m.visible = false;
      this.scene.add(m);
      this.crateDebrisPool.push({
        mesh: m,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0,
        age: 10,
        maxAge: 1.5,
        bounced: false,
      });
    }

    // --- Pre-Allocated Cartoon Impact Flash Star & Snow Puff Pool (20 bursts) ---
    const starGeo = new THREE.OctahedronGeometry(1.15, 0);
    const puffGeo = new THREE.DodecahedronGeometry(1.0, 1);
    this.crateImpactPool = [];
    for (let i = 0; i < 20; i++) {
      const starMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const star = new THREE.Mesh(starGeo, starMat);
      star.visible = false;

      const puffMat = new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const puff = new THREE.Mesh(puffGeo, puffMat);
      puff.visible = false;

      this.scene.add(star, puff);
      this.crateImpactPool.push({
        star,
        puff,
        age: 10,
        maxAge: 0.44,
        baseScale: 1.0,
      });
    }
  }

  _shatterCrate(crate, impulseVel) {
    crate.broken = true;
    crate.mesh.visible = false;

    // 1) Spawn 7~10 flying, tumbling wood planks & chips propelled along Santa's momentum + radial burst
    const pieceCount = crate.isHeavy ? 10 : 7;
    const baseVx = impulseVel ? impulseVel.x * 0.62 : 0;
    const baseVz = impulseVel ? impulseVel.z * 0.62 : 0;

    for (let i = 0; i < pieceCount; i++) {
      const d = this.crateDebrisPool[this.crateDebrisCursor];
      this.crateDebrisCursor = (this.crateDebrisCursor + 1) % this.crateDebrisPool.length;

      const ang = (i / pieceCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
      const radial = (crate.isHeavy ? 11 : 8) + Math.random() * 14;
      d.mesh.position.set(
        crate.x + (Math.random() - 0.5) * crate.radius * 0.85,
        crate.y + (Math.random() - 0.3) * crate.height * 0.5,
        crate.z + (Math.random() - 0.5) * crate.radius * 0.85
      );
      d.mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      d.mesh.scale.setScalar(crate.isHeavy ? 1.15 : 0.92);
      d.mesh.visible = true;

      d.vx = baseVx + Math.cos(ang) * radial;
      d.vy = (crate.isHeavy ? 14 : 11) + Math.random() * 13;
      d.vz = baseVz + Math.sin(ang) * radial;
      d.rx = (Math.random() - 0.5) * 18;
      d.ry = (Math.random() - 0.5) * 18;
      d.rz = (Math.random() - 0.5) * 18;
      d.age = 0;
      d.maxAge = 1.25 + Math.random() * 0.55;
      d.bounced = false;
    }

    // 2) Spawn Cartoon Pale-Yellow Impact Star + Expanding White Snow Puff
    const fx = this.crateImpactPool[this.crateImpactCursor];
    this.crateImpactCursor = (this.crateImpactCursor + 1) % this.crateImpactPool.length;
    fx.age = 0;
    fx.maxAge = 0.44;
    fx.baseScale = crate.isHeavy ? 1.45 : 1.0;

    fx.star.position.set(crate.x, crate.y + 0.2, crate.z);
    fx.star.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    fx.star.scale.setScalar(fx.baseScale * 0.8);
    fx.star.material.opacity = 1.0;
    fx.star.visible = true;

    fx.puff.position.set(crate.x, crate.y + 0.1, crate.z);
    fx.puff.scale.setScalar(fx.baseScale * 0.7);
    fx.puff.material.opacity = 0.85;
    fx.puff.visible = true;
  }

  /**
   * Checks running / sprinting collisions between Santa and all intact wooden crates
   */
  checkCrateCollisions(santaPos, santaVel, isSprinting) {
    const speed = Math.hypot(santaVel.x, santaVel.z);
    if (speed < 8.0) return { brokenCount: 0, heavyCount: 0 };

    const reachBonus = isSprinting ? 1.95 : 1.45;
    let brokenCount = 0;
    let heavyCount = 0;

    for (let i = 0; i < this.crates.length; i++) {
      const c = this.crates[i];
      if (c.broken) continue;
      const dx = santaPos.x - c.x;
      const dz = santaPos.z - c.z;
      const maxR = c.radius + reachBonus;
      if (dx * dx + dz * dz <= maxR * maxR) {
        // Generous vertical check so smashing bottom crate also shatters upper stacked crates
        if (Math.abs(santaPos.y + 2.2 - c.y) < c.height + 3.6) {
          this._shatterCrate(c, santaVel);
          brokenCount++;
          if (c.isHeavy) heavyCount++;
        }
      }
    }
    return { brokenCount, heavyCount };
  }

  /**
   * Heavy Jump-Slam Shockwave AoE: explodes every crate inside the landing shockwave ring!
   */
  smashCratesInRadius(originPos, radius = 12.0) {
    let brokenCount = 0;
    let heavyCount = 0;
    const r2 = radius * radius;

    for (let i = 0; i < this.crates.length; i++) {
      const c = this.crates[i];
      if (c.broken) continue;
      const dx = c.x - originPos.x;
      const dz = c.z - originPos.z;
      const d2 = dx * dx + dz * dz;
      if (d2 <= r2 && Math.abs(c.y - originPos.y) < 10) {
        const d = Math.max(0.5, Math.sqrt(d2));
        const blastVel = { x: (dx / d) * 28, z: (dz / d) * 28 };
        this._shatterCrate(c, blastVel);
        brokenCount++;
        if (c.isHeavy) heavyCount++;
      }
    }
    return { brokenCount, heavyCount };
  }

  /**
   * Secret High-Peak Easter Egg: 3D Stellated Octahedron Photonic Invincibility Star
   * Perched atop the highest reachable NW mountain summit (-166, -302, y ≈ 45.7 + 2.5)!
   */
  _buildPhotonicStar() {
    const sx = -166;
    const sz = -302;
    const sy = this.getTerrainHeight(sx, sz) + 2.5;

    const root = new THREE.Group();
    root.name = 'Secret_Photonic_Star';
    root.position.set(sx, sy, sz);

    const starMatA = new THREE.MeshToonMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      gradientMap: this.gradientMap,
    });
    const starMatB = new THREE.MeshToonMaterial({
      color: 0xfacc15,
      emissive: 0xfacc15,
      emissiveIntensity: 0.45,
      gradientMap: this.gradientMap,
    });

    // Interlocking dual octahedra -> crisp 8-pointed 3D crystalline star!
    const octGeo = new THREE.OctahedronGeometry(1.42, 0);
    const crystalA = new THREE.Mesh(octGeo, starMatA);
    const crystalB = new THREE.Mesh(octGeo, starMatB);
    crystalB.rotation.set(Math.PI / 4, Math.PI / 4, 0);

    // Subtle crisp #1e293b manga outlines
    for (const m of [crystalA, crystalB]) {
      const hull = new THREE.Mesh(octGeo, this.outlineMat);
      hull.scale.setScalar(1.05);
      hull.userData.skipOutline = true;
      m.add(hull);
    }

    // Tilted photonic orbit ring + subtle distant glint halo
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.78,
    });
    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.08, 8, 28), ringMat);
    orbitRing.rotation.x = Math.PI * 0.35;

    const glintMat = new THREE.SpriteMaterial({
      map: this.haloTex,
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glint = new THREE.Sprite(glintMat);
    glint.scale.set(6.8, 6.8, 1);

    root.add(crystalA, crystalB, orbitRing, glint);
    this.workshopOuterGroup.add(root);

    this.photonicStar = {
      root,
      baseY: sy,
      pos: new THREE.Vector3(sx, sy, sz),
      crystalA,
      crystalB,
      orbitRing,
      starMatA,
      starMatB,
      ringMat,
      glintMat,
      colorCyan: new THREE.Color(0x38bdf8),
      colorGold: new THREE.Color(0xfacc15),
      active: true,
      respawnTimer: 0,
    };
  }

  checkPhotonicStarPickup(playerPos) {
    const st = this.photonicStar;
    if (!st || !st.active) return false;
    const dx = playerPos.x - st.pos.x;
    const dy = (playerPos.y + 2.2) - st.pos.y;
    const dz = playerPos.z - st.pos.z;
    if (dx * dx + dy * dy + dz * dz < 4.8 * 4.8) {
      st.active = false;
      st.respawnTimer = 18.0;
      st.root.visible = false;
      return true;
    }
    return false;
  }

  _buildSnowfall() {
    const count = 1400;
    const positions = new Float32Array(count * 3);
    this.snowBoxSize = 180;
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * this.snowBoxSize;
      positions[i * 3 + 1] = Math.random() * 64;
      positions[i * 3 + 2] = (Math.random() - 0.5) * this.snowBoxSize;
      this.snowVelocities.push({
        vy: 3.0 + Math.random() * 2.8,
        drift: Math.random() * Math.PI * 2,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.45,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    this.snowMat = mat;
    this.snowSystem = new THREE.Points(geo, mat);
    this.scene.add(this.snowSystem);
  }

  updateBreakerLamps(switchStates) {
    switchStates.forEach((on, idx) => {
      const mesh = this.breakerLampMeshes[idx];
      if (!mesh) return;
      mesh.material.color.setHex(on ? 0x10b981 : 0xef4444);
    });
  }

  markVillageCollected(moduleId) {
    const v = this.villages.find((item) => item.def.id === moduleId);
    if (!v) return;
    v.collected = true;
    v.pickupGroup.visible = false;
    v.beacon.visible = false;
    v.ringGlow.material.color.setHex(0x10b981);
  }

  reset() {
    for (const v of this.villages) {
      v.collected = false;
      v.unlocked = !v.def.requiresPuzzle;
      v.switches = [false, false, false];
      v.pickupGroup.visible = true;
      v.beacon.visible = true;
      v.ringGlow.material.color.set(v.color);
    }
    this.updateBreakerLamps([false, false, false]);
    this.setExhibitionBlend(0);

    // Restore all smashed crates intact for New Game / Replay
    for (let i = 0; i < this.crates.length; i++) {
      this.crates[i].broken = false;
      this.crates[i].mesh.visible = true;
    }
    for (let i = 0; i < this.crateDebrisPool.length; i++) {
      this.crateDebrisPool[i].age = 10;
      this.crateDebrisPool[i].mesh.visible = false;
    }
    for (let i = 0; i < this.crateImpactPool.length; i++) {
      this.crateImpactPool[i].age = 10;
      this.crateImpactPool[i].star.visible = false;
      this.crateImpactPool[i].puff.visible = false;
    }

    if (this.photonicStar) {
      this.photonicStar.active = true;
      this.photonicStar.respawnTimer = 0;
      this.photonicStar.root.visible = true;
    }
  }

  /**
   * Smoothly transitions warm BotW world & sky dome into Dark #070A0F Exhibition Studio Mode (0..1)
   */
  setExhibitionBlend(alpha) {
    const warmFactor = 1 - alpha;
    if (this.skyMat) {
      this.skyMat.opacity = warmFactor;
      this.skyDome.visible = warmFactor > 0.01;
    }
    if (this.fireplaceLight) {
      this.fireplaceLight.intensity = 165 * warmFactor;
    }
    if (this.emberMat) {
      this.emberMat.opacity = 0.9 * warmFactor;
    }
    for (const l of this.workshopWarmLights) {
      l.intensity = 145 * warmFactor;
    }
    if (this.snowMat) {
      this.snowMat.opacity = 0.82 * warmFactor;
    }
    if (this.haloMat) {
      this.haloMat.opacity = 0.78 * warmFactor;
    }
  }

  isInsideWorkshop(pos) {
    return Math.abs(pos.x) < 15.6 && Math.abs(pos.z) < 13.6;
  }

  /**
   * Resolves horizontal collisions against expanded world boundary, workshop walls & machine base
   * (Allows Santa to super-jump clean OVER the workshop roof when pos.y > 14.2!)
   */
  resolveCollision(pos, radius = 1.85) {
    // 1) Vast outer world boundary
    const maxR = 375;
    const r = Math.hypot(pos.x, pos.z);
    if (r > maxR) {
      pos.x = (pos.x / r) * maxR;
      pos.z = (pos.z / r) * maxR;
    }

    const resolveBox = (minX, maxX, minZ, maxZ) => {
      const closestX = Math.max(minX, Math.min(pos.x, maxX));
      const closestZ = Math.max(minZ, Math.min(pos.z, maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const push = radius - d;
        pos.x += (dx / d) * push;
        pos.z += (dz / d) * push;
      } else if (d2 <= 1e-6) {
        const left = Math.abs(pos.x - minX);
        const right = Math.abs(maxX - pos.x);
        const top = Math.abs(pos.z - minZ);
        const bot = Math.abs(maxZ - pos.z);
        const m = Math.min(left, right, top, bot);
        if (m === left) pos.x = minX - radius;
        else if (m === right) pos.x = maxX + radius;
        else if (m === top) pos.z = minZ - radius;
        else pos.z = maxZ + radius;
      }
    };

    // 2) Workshop solid walls (North/West/East only — South front is grand open cutaway archway!)
    if (pos.y < 14.5) {
      resolveBox(-16.5, 16.5, -14.6, -13.4);
      resolveBox(-16.6, -15.4, -14.5, 14.5);
      resolveBox(15.4, 16.6, -14.5, 14.5);
    }

    // 3) Central Machine base stand footprint (below gantry top)
    if (pos.y < 9.5) {
      resolveBox(-5.6, 5.6, -5.3, 5.3);
    }
  }

  update(dt, elapsed, exhibitionBlend = 0, playerPos = null) {
    // Rotate & bob uncollected Shrine treasure pickups above the elevated altar dais
    for (const v of this.villages) {
      if (!v.collected) {
        v.pickupGroup.rotation.y = elapsed * 0.9;
        v.pickupGroup.position.y = 6.2 + Math.sin(elapsed * 2.4 + v.pos.x) * 0.42;
      }
    }

    for (const item of this.animatedObjects) {
      if (item.type === 'spin') {
        item.mesh.rotation.y += item.speed * dt;
      } else if (item.type === 'spinZ') {
        item.mesh.rotation.z += item.speed * dt;
      } else if (item.type === 'wave') {
        item.mesh.rotation.y = Math.sin(elapsed * 2.6 + item.phase) * 0.22;
      } else if (item.type === 'flame') {
        const f = 1 + Math.sin(elapsed * 14) * 0.14 + Math.cos(elapsed * 23) * 0.08;
        item.mesh.scale.set(1, f, 1);
      } else if (item.type === 'breatheRing') {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.1 + item.phase);
        item.mat.opacity = item.baseOpacity * (0.45 + pulse * 0.55) * (1 - exhibitionBlend);
        const s = 0.97 + pulse * 0.06;
        item.mesh.scale.set(s, s, 1);
        if (item.spinSpeed) item.mesh.rotation.z += item.spinSpeed * dt;
      }
    }

    if (this.fireplaceLight && exhibitionBlend < 0.99) {
      const flicker = 1 + Math.sin(elapsed * 11) * 0.08 + Math.sin(elapsed * 19) * 0.05;
      this.fireplaceLight.intensity = 165 * (1 - exhibitionBlend) * flicker;
    }

    // Animate rising fireplace embers inside right-wall hearth
    if (this.emberParticles && exhibitionBlend < 0.95) {
      const eAttr = this.emberParticles.geometry.getAttribute('position');
      for (let i = 0; i < this.emberData.length; i++) {
        const ed = this.emberData[i];
        let y = eAttr.getY(i) + ed.vy * dt;
        const z = -3.6 + Math.sin(elapsed * 3.5 + ed.phase) * 0.75;
        if (y > 3.9) y = 1.1;
        eAttr.setXYZ(i, 13.25 + Math.cos(elapsed * 4 + ed.phase) * 0.2, y, z);
      }
      eAttr.needsUpdate = true;
    }

    // Animate slow rising cartoon white chimney smoke puffs above Workshop roof
    for (let i = 0; i < this.chimneySmokePuffs.length; i++) {
      const sp = this.chimneySmokePuffs[i];
      sp.phase = (sp.phase + dt * 0.11) % 1;
      const t = sp.phase;
      sp.mesh.position.set(
        14.2 + t * 5.2 + Math.sin(elapsed * 0.9 + sp.seed) * (0.4 + t * 1.4),
        24.6 + t * 19.5,
        -3.6 - t * 3.4 + Math.cos(elapsed * 0.7 + sp.seed) * (0.3 + t * 1.1)
      );
      const sc = 0.7 + t * 2.1;
      sp.mesh.scale.setScalar(sc);
      sp.mesh.rotation.y = elapsed * 0.35 + sp.seed;
      const fade = Math.sin(t * Math.PI);
      sp.mesh.material.opacity = fade * 0.72 * (1 - exhibitionBlend);
      sp.mesh.visible = sp.mesh.material.opacity > 0.02;
    }

    // Animate flying wood plank debris (parabolic gravity + single snow bounce + shrink out)
    for (let i = 0; i < this.crateDebrisPool.length; i++) {
      const d = this.crateDebrisPool[i];
      if (d.age >= d.maxAge) continue;
      d.age += dt;
      if (d.age >= d.maxAge) {
        d.mesh.visible = false;
        continue;
      }
      d.vy -= 46 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.y += d.ry * dt;
      d.mesh.rotation.z += d.rz * dt;

      const gy = this.getTerrainHeight(d.mesh.position.x, d.mesh.position.z) + 0.16;
      if (d.mesh.position.y < gy) {
        d.mesh.position.y = gy;
        if (!d.bounced) {
          d.bounced = true;
          d.vy = Math.abs(d.vy) * 0.42;
          d.vx *= 0.58;
          d.vz *= 0.58;
          d.rx *= 0.45;
          d.ry *= 0.45;
          d.rz *= 0.45;
        } else {
          d.vy = 0;
          d.vx *= 0.85;
          d.vz *= 0.85;
          d.rx *= 0.8;
          d.ry *= 0.8;
          d.rz *= 0.8;
        }
      }

      // Smoothly shrink away in the last 30% of lifetime
      const remain = 1 - d.age / d.maxAge;
      if (remain < 0.32) {
        d.mesh.scale.setScalar(Math.max(0.01, (remain / 0.32) * 1.05));
      }
    }

    // Animate cartoon yellow Impact Stars & expanding white Snow Puffs
    for (let i = 0; i < this.crateImpactPool.length; i++) {
      const fx = this.crateImpactPool[i];
      if (fx.age >= fx.maxAge) continue;
      fx.age += dt;
      const t = Math.min(1, fx.age / fx.maxAge);

      if (t < 0.42) {
        const st = t / 0.42;
        fx.star.scale.setScalar(fx.baseScale * (0.9 + st * 1.35));
        fx.star.rotation.y += 14 * dt;
        fx.star.material.opacity = 1 - st;
      } else {
        fx.star.visible = false;
      }

      const ease = 1 - Math.pow(1 - t, 3);
      fx.puff.scale.setScalar(fx.baseScale * (0.7 + ease * 2.4));
      fx.puff.position.y += 2.2 * dt;
      fx.puff.material.opacity = (1 - t) * 0.82;
      if (t >= 1) {
        fx.puff.visible = false;
      }
    }

    // Animate secret mountain-peak Photonic Star (alternating #38bdf8 cyan <-> #facc15 warm gold)
    if (this.photonicStar) {
      const st = this.photonicStar;
      if (!st.active) {
        st.respawnTimer -= dt;
        if (st.respawnTimer <= 0) {
          st.active = true;
          st.root.visible = true;
        }
      } else {
        st.root.position.y = st.baseY + Math.sin(elapsed * 2.4) * 0.55;
        st.crystalA.rotation.y = elapsed * 1.45;
        st.crystalA.rotation.x = elapsed * 0.6;
        st.crystalB.rotation.y = -elapsed * 1.25;
        st.crystalB.rotation.z = elapsed * 0.85;
        st.orbitRing.rotation.z = elapsed * 1.8;

        const mix = 0.5 + 0.5 * Math.sin(elapsed * 3.0);
        st.starMatA.color.lerpColors(st.colorCyan, st.colorGold, mix);
        st.starMatA.emissive.copy(st.starMatA.color);
        st.starMatB.color.lerpColors(st.colorGold, st.colorCyan, mix);
        st.starMatB.emissive.copy(st.starMatB.color);
        st.ringMat.color.lerpColors(st.colorCyan, st.colorGold, 1 - mix);
        st.glintMat.color.lerpColors(st.colorCyan, st.colorGold, mix);
      }
    }

    // Keep SkyDome & Snowfall volume centered smoothly on Santa across the vast 750-unit Arctic!
    if (playerPos) {
      this.skyDome.position.set(playerPos.x, 0, playerPos.z);
    }

    if (this.snowSystem && exhibitionBlend < 0.98) {
      const cx = playerPos ? playerPos.x : 0;
      const cz = playerPos ? playerPos.z : 0;
      const half = this.snowBoxSize * 0.5;
      const posAttr = this.snowSystem.geometry.getAttribute('position');

      for (let i = 0; i < this.snowVelocities.length; i++) {
        const sv = this.snowVelocities[i];
        let x = posAttr.getX(i) + Math.sin(elapsed * 0.7 + sv.drift) * 1.1 * dt;
        let y = posAttr.getY(i) - sv.vy * dt;
        let z = posAttr.getZ(i) + Math.cos(elapsed * 0.6 + sv.drift) * 0.9 * dt;

        // Wrap around Santa's moving bounding box seamlessly
        if (x - cx > half) x -= this.snowBoxSize;
        else if (x - cx < -half) x += this.snowBoxSize;
        if (z - cz > half) z -= this.snowBoxSize;
        else if (z - cz < -half) z += this.snowBoxSize;
        if (y < -2) y = 62;

        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
    }
  }

  /**
   * Demo-mode only: places extra centerline smashable crate clusters along a chosen Shrine trail
   * so the automated tutorial video smoothly plows through crates during Segment 2 Sprint!
   */
  spawnDemoCrateRun(villageId = 'laser') {
    if (!this._crateHelpers) return;
    const vc = this.villageCoords.find((item) => item.cfg.id === villageId);
    if (!vc) return;
    const len = vc.cfg.radius;
    const dx = vc.x / len;
    const dz = vc.z / len;
    const trailYaw = Math.atan2(dx, dz);
    const { addPyramidCluster, addRoadsideRow } = this._crateHelpers;

    for (const [idx, dist] of [[0, 108], [1, 152], [2, 198]]) {
      const cx = dx * dist;
      const cz = dz * dist;
      if (idx % 2 === 0) addPyramidCluster(cx, cz, trailYaw, idx + 10);
      else addRoadsideRow(cx, cz, trailYaw, idx + 14);
    }
  }

  /**
   * Live-update all 3D floating CanvasTexture signboards (Workshop + 7 Shrines) on language switch
   */
  refreshLabels(getModuleTextFn, wsTitle, wsSub) {
    if (this.workshopSign && wsTitle) {
      updateLabelSprite(this.workshopSign, wsTitle, wsSub || 'PHOTONICS ASSEMBLY LAB');
    }
    if (getModuleTextFn) {
      for (const v of this.villages) {
        const m = getModuleTextFn(v.def.id);
        if (v.label && m) {
          updateLabelSprite(v.label, m.village, m.label);
        }
      }
    }
  }
}
