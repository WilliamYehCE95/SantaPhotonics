import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * 7 Collectible Modules Definition (strictly aligned with antigravity_3d.md)
 */
export const MODULE_DEFS = [
  {
    id: 'granite',
    order: 1,
    village: '巨石採礦村',
    code: '02_Master_Granite_Datum',
    label: '花崗岩主基準與雙側墊塊',
    requiresPuzzle: false,
  },
  {
    id: 'cabinet',
    order: 2,
    village: '馴鹿發電站',
    code: 'Control_Cabinet',
    label: '電控設備（3開關解鎖）',
    requiresPuzzle: true,
  },
  {
    id: 'laser',
    order: 3,
    village: '極光冰川村',
    code: 'Laser_Cavity',
    label: '雷射腔體光源模組',
    requiresPuzzle: false,
  },
  {
    id: 'optics',
    order: 7,
    village: '水晶工坊',
    code: 'Beam_Expander_And_Optics',
    label: '光路系統與擴束鏡',
    requiresPuzzle: false,
  },
  {
    id: 'controller',
    order: 4,
    village: '精靈時計村',
    code: 'Precision_Controller',
    label: '精密運動控制系統',
    requiresPuzzle: false,
  },
  {
    id: 'gantry',
    order: 5,
    village: '齒輪木屋村',
    code: '03_Moving_Gantry_Bridge_Group',
    label: '微米龍門與X軸滑座',
    requiresPuzzle: false,
  },
  {
    id: 'galvo',
    order: 6,
    village: '鐘樓天文台',
    code: '05_Z_Axis_And_Galvo_Head',
    label: 'Z軸與掃描振鏡系統',
    requiresPuzzle: false,
  },
];

/**
 * Procedural Precision Black/Dark-Grey Granite Texture (TaiShan Black / Jinan Green)
 */
function createGraniteTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#252a30';
  ctx.fillRect(0, 0, size, size);

  // High-frequency quartz & mica mineral speckles
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = Math.random();
    const s = Math.random() < 0.85 ? 1 : 2;
    if (r < 0.42) {
      ctx.fillStyle = 'rgba(15, 18, 22, 0.72)';
    } else if (r < 0.78) {
      ctx.fillStyle = 'rgba(72, 82, 92, 0.55)';
    } else if (r < 0.94) {
      ctx.fillStyle = 'rgba(143, 154, 163, 0.52)';
    } else {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.48)';
    }
    ctx.fillRect(x, y, s, s);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Create shared PBR Materials strictly matching Section 3 of antigravity_3d.md
 */
function createMaterials() {
  const graniteTex = createGraniteTexture();
  return {
    granite: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: graniteTex,
      roughness: 0.62,
      metalness: 0.12,
    }),
    graniteEdge: new THREE.MeshStandardMaterial({
      color: 0x3b434c,
      roughness: 0.52,
      metalness: 0.18,
    }),
    steelCabinet: new THREE.MeshStandardMaterial({
      color: 0x171c24,
      roughness: 0.45,
      metalness: 0.72,
    }),
    isolatorBody: new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.42,
      metalness: 0.68,
    }),
    rubberBlack: new THREE.MeshStandardMaterial({
      color: 0x111318,
      roughness: 0.85,
      metalness: 0.05,
    }),
    blackAnodized: new THREE.MeshStandardMaterial({
      color: 0x14181f,
      roughness: 0.34,
      metalness: 0.82,
    }),
    silverAnodized: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.25,
      metalness: 0.88,
    }),
    titaniumGrey: new THREE.MeshStandardMaterial({
      color: 0x7c8288,
      roughness: 0.32,
      metalness: 0.84,
    }),
    chromeRail: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.14,
      metalness: 0.96,
    }),
    copperCoil: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.28,
      metalness: 0.92,
      emissive: 0x92400e,
      emissiveIntensity: 0.3,
    }),
    goldPiston: new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.22,
      metalness: 0.92,
    }),
    accentBlue: new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.35,
      metalness: 0.65,
    }),
    airTubeBlue: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.35,
      metalness: 0.2,
    }),
    bevelEdgeLine: new THREE.LineBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.16,
    }),
    lensGlass: new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.55,
      transparent: true,
      opacity: 0.72,
      emissive: 0x0891b2,
      emissiveIntensity: 0.35,
    }),
    fovCone: new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    fovEdge: new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    }),
    screenGlow: new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    }),
    ledGreen: new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.4,
    }),
    ledAmber: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
    }),
    ledRed: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.1,
    }),
  };
}

function enableShadows(group) {
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function addBevelLines(mesh, lineMat) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, 25);
  const line = new THREE.LineSegments(edges, lineMat);
  mesh.add(line);
  return mesh;
}

/**
 * Create a Ghost Blueprint hologram clone from any solid THREE.Group
 */
function buildGhostFromSolid(solidGroup) {
  const ghostMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const wireMat = new THREE.LineBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
  });

  const ghost = new THREE.Group();
  ghost.name = `${solidGroup.name}_Ghost`;

  solidGroup.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(solidGroup.matrixWorld).invert();

  solidGroup.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;
    if (child.userData.skipGhost) return;

    const m = new THREE.Mesh(child.geometry, ghostMat);
    const localMat = new THREE.Matrix4().multiplyMatrices(invRoot, child.matrixWorld);
    localMat.decompose(m.position, m.quaternion, m.scale);
    ghost.add(m);

    // Add clean blueprint wireframe edges for major shapes
    const edges = new THREE.EdgesGeometry(child.geometry, 28);
    const line = new THREE.LineSegments(edges, wireMat);
    line.position.copy(m.position);
    line.quaternion.copy(m.quaternion);
    line.scale.copy(m.scale);
    ghost.add(line);
  });

  ghost.userData.ghostMat = ghostMat;
  ghost.userData.wireMat = wireMat;
  return ghost;
}

/**
 * Builder functions for each sub-assembly (1 unit = 100 mm)
 */
function buildBaseStandAndIsolators(M) {
  const group = new THREE.Group();
  group.name = '01_Base_Stand_And_Isolators';

  // 1) Steel_Weldment_Cabinet (1000 x 940 x 187 mm -> 10.0 x 9.4 x 1.87, Y: 0.35 .. 2.22)
  // Constructed with recessed Corner Inspection Bays so the 4 air isolators are clearly visible!
  const cabinet = new THREE.Group();
  cabinet.name = 'Steel_Weldment_Cabinet';

  // Lower base plate (Y: 0.35 .. 0.65)
  const lowerPlate = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.30, 9.4), M.steelCabinet),
    M.bevelEdgeLine
  );
  lowerPlate.position.y = 0.50;
  cabinet.add(lowerPlate);

  // Central cross-shaped weldment body leaving 4 corner bays open (2.2 x 2.2 at each corner)
  const coreX = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(10.0, 1.57, 4.9), M.steelCabinet),
    M.bevelEdgeLine
  );
  coreX.position.y = 1.435;
  cabinet.add(coreX);

  const coreZ = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.57, 9.4), M.steelCabinet),
    M.bevelEdgeLine
  );
  coreZ.position.y = 1.435;
  cabinet.add(coreZ);

  // Subtle Aerotech blue front access trim & nameplate on cabinet
  const trimFront = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 0.08), M.accentBlue);
  trimFront.position.set(0, 1.92, 4.72);
  cabinet.add(trimFront);

  const accessDoor = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 0.06), M.blackAnodized),
    M.bevelEdgeLine
  );
  accessDoor.position.set(0, 1.25, 4.71);
  cabinet.add(accessDoor);

  group.add(cabinet);

  // 2) Leveling_Feet_x4 & 3) Pneumatic_Air_Isolators_x4
  const feetGroup = new THREE.Group();
  feetGroup.name = 'Leveling_Feet_x4';
  const isoGroup = new THREE.Group();
  isoGroup.name = 'Pneumatic_Air_Isolators_x4';

  const corners = [
    [-3.95, -3.65],
    [3.95, -3.65],
    [-3.95, 3.65],
    [3.95, 3.65],
  ];

  for (const [cx, cz] of corners) {
    // Heavy leveling foot (Y: 0 .. 0.35)
    const foot = new THREE.Group();
    foot.position.set(cx, 0, cz);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.14, 16), M.rubberBlack);
    pad.position.y = 0.07;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.24, 12), M.silverAnodized);
    stem.position.y = 0.23;
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 6), M.titaniumGrey);
    nut.position.y = 0.28;
    foot.add(pad, stem, nut);
    feetGroup.add(foot);

    // Pneumatic Active Air Isolator (Y: 0.65 .. 2.90, supporting Granite at Y = 2.90)
    const iso = new THREE.Group();
    iso.position.set(cx, 0.65, cz);

    // Bottom multi-bolt silver aluminum flange
    const botFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.16, 20), M.silverAnodized);
    botFlange.position.y = 0.08;
    iso.add(botFlange);

    // Dark-grey cylindrical air chamber
    const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.64, 1.38, 20), M.isolatorBody);
    chamber.position.y = 0.85;
    iso.add(chamber);

    // Rubber air-spring bellows rings + gold piston upper neck
    for (let b = 0; b < 3; b++) {
      const bellow = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 8, 18), M.rubberBlack);
      bellow.rotation.x = Math.PI / 2;
      bellow.position.y = 1.62 + b * 0.15;
      iso.add(bellow);
    }
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.32, 16), M.goldPiston);
    piston.position.y = 1.98;
    iso.add(piston);

    // Top multi-bolt silver aluminum flange (top sits at 0.65 + 2.25 = 2.90)
    const topFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.76, 0.18, 20), M.silverAnodized);
    topFlange.position.y = 2.16;
    iso.add(topFlange);

    // 6 Flange bolts around top & bottom flange
    const boltGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.08, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bx = Math.cos(a) * 0.64;
      const bz = Math.sin(a) * 0.64;
      const bTop = new THREE.Mesh(boltGeo, M.chromeRail);
      bTop.position.set(bx, 2.26, bz);
      const bBot = new THREE.Mesh(boltGeo, M.chromeRail);
      bBot.position.set(bx, 0.18, bz);
      iso.add(bTop, bBot);
    }

    // Outer mechanical leveling valve linkage + circular analog pressure gauge + blue PU air hose
    const sx = Math.sign(cx);
    const sz = Math.sign(cz);
    const gauge = new THREE.Group();
    gauge.position.set(sx * 0.72, 1.05, sz * 0.35);
    gauge.lookAt(cx + sx * 5, 1.7, cz + sz * 5);

    const dialCase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 16), M.silverAnodized);
    dialCase.rotation.x = Math.PI / 2;
    const dialFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.18, 16),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    dialFace.position.z = 0.05;
    const needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.14, 0.01),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    needle.position.set(0.03, 0.03, 0.06);
    needle.rotation.z = -0.6;
    gauge.add(dialCase, dialFace, needle);
    iso.add(gauge);

    // Mechanical linkage rod
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.75, 8), M.chromeRail);
    rod.position.set(sx * 0.56, 1.55, sz * 0.56);
    iso.add(rod);

    // Blue PU coiled air tube
    const tubePts = [
      new THREE.Vector3(sx * 0.65, 0.9, sz * 0.25),
      new THREE.Vector3(sx * 0.92, 0.65, sz * 0.4),
      new THREE.Vector3(sx * 0.55, 0.35, sz * 0.0),
      new THREE.Vector3(0, 0.32, -sz * 0.8),
    ];
    const tubeCurve = new THREE.CatmullRomCurve3(tubePts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 12, 0.045, 6, false), M.airTubeBlue);
    iso.add(tube);

    isoGroup.add(iso);
  }

  group.add(feetGroup, isoGroup);
  enableShadows(group);
  return group;
}

function buildMasterGraniteDatum(M) {
  const group = new THREE.Group();
  group.name = '02_Master_Granite_Datum';

  // 1) Granite_Base_Slab (1080 x 1020 x 112 mm -> 10.8 x 10.2 x 1.12, Y: 2.90 .. 4.02!)
  const slabGroup = new THREE.Group();
  slabGroup.name = 'Granite_Base_Slab';

  const slab = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.12, 10.2), M.granite);
  slab.position.y = 3.46; // 2.90 + 0.56 = 3.46 -> top = 4.02 (402 mm)
  slabGroup.add(slab);

  // Subtle 45-degree chamfer border accent along top edge
  const chamferBorder = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(10.84, 0.06, 10.24), M.graniteEdge),
    M.bevelEdgeLine
  );
  chamferBorder.position.y = 3.99;
  slabGroup.add(chamferBorder);

  // Stainless steel threaded inserts embedded along front/back & left/right sides
  const insertGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.06, 10);
  for (let i = -3; i <= 3; i++) {
    const insF = new THREE.Mesh(insertGeo, M.silverAnodized);
    insF.rotation.x = Math.PI / 2;
    insF.position.set(i * 1.4, 3.46, 5.11);
    const insB = insF.clone();
    insB.position.z = -5.11;
    slabGroup.add(insF, insB);
  }
  group.add(slabGroup);

  // 2) Stationary_Workpiece_Chuck (680 x 640 x 125 mm -> 6.8 x 6.4 x 1.25, Y: 4.02 .. 5.27)
  const chuck = new THREE.Group();
  chuck.name = 'Stationary_Workpiece_Chuck';

  const chuckBase = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.85, 6.4), M.blackAnodized),
    M.bevelEdgeLine
  );
  chuckBase.position.y = 4.445;
  chuck.add(chuckBase);

  const chuckPlaten = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.40, 6.0), M.silverAnodized);
  chuckPlaten.position.y = 5.07; // top at Y = 5.27 (527 mm)
  chuck.add(chuckPlaten);

  // Concentric circular vacuum chuck wafer grooves on platen top
  for (const r of [1.0, 1.7, 2.35]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 6, 36), M.titaniumGrey);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 5.275;
    chuck.add(ring);
  }
  // 4 Gold precision wafer alignment pins
  const pinGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10);
  for (const [px, pz] of [[-2.5, 0], [2.5, 0], [0, -2.5], [0, 2.5]]) {
    const pin = new THREE.Mesh(pinGeo, M.goldPiston);
    pin.position.set(px, 5.32, pz);
    chuck.add(pin);
  }
  group.add(chuck);

  // 3) Granite_Side_Risers_x2 (115 x 940 x 225 mm -> 1.15 x 9.40 x 2.25, Y: 4.02 .. 6.27)
  const risersGroup = new THREE.Group();
  risersGroup.name = 'Granite_Side_Risers_x2';

  const tracksGroup = new THREE.Group();
  tracksGroup.name = 'Linear_Motor_Stator_Tracks_x2';

  const chainsGroup = new THREE.Group();
  chainsGroup.name = 'Cable_Drag_Chains_x2';

  for (const side of [-1, 1]) {
    const rx = side * 4.725;
    const riser = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.25, 9.4), M.granite);
    riser.position.set(rx, 4.02 + 1.125, 0); // top = 6.27
    risersGroup.add(riser);

    // Linear_Motor_Stator_Tracks (Y: 6.27 .. 6.52) with exposed amber copper stator coils
    const trackBase = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 8.9), M.titaniumGrey);
    trackBase.position.set(rx, 6.33, 0);
    tracksGroup.add(trackBase);

    // Twin precision chrome guide rails flanking the copper stator
    for (const offset of [-0.36, 0.36]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 8.9), M.chromeRail);
      rail.position.set(rx + offset, 6.44, 0);
      tracksGroup.add(rail);
    }

    // Exposed amber copper stator coil windings (16 coils along Z)
    const coilGeo = new THREE.BoxGeometry(0.42, 0.14, 0.36);
    for (let c = 0; c < 16; c++) {
      const cz = -3.9 + c * 0.52;
      const coil = new THREE.Mesh(coilGeo, M.copperCoil);
      coil.position.set(rx, 6.45, cz);
      tracksGroup.add(coil);
    }

    // Optical linear encoder glass scale strip along inner edge of riser
    const scale = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 8.8), M.chromeRail);
    scale.position.set(rx - side * 0.59, 6.05, 0);
    tracksGroup.add(scale);

    // Cable_Drag_Chains_x2 (articulated black energy chain along outer side of riser)
    const cx = rx + side * 0.78;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 8.8), M.blackAnodized);
    tray.position.set(cx, 4.10, 0);
    chainsGroup.add(tray);

    const linkGeo = new THREE.BoxGeometry(0.32, 0.24, 0.26);
    for (let k = 0; k < 20; k++) {
      const lz = -4.0 + k * 0.34;
      const link = new THREE.Mesh(linkGeo, M.rubberBlack);
      link.position.set(cx, 4.26, lz);
      chainsGroup.add(link);
    }
    // Curved U-loop rising toward gantry height
    for (let u = 0; u < 6; u++) {
      const ang = (u / 5) * Math.PI;
      const link = new THREE.Mesh(linkGeo, M.rubberBlack);
      link.position.set(cx, 4.26 + Math.sin(ang) * 0.95 + (u > 2 ? 0.55 : 0), 2.8 + Math.cos(ang) * 0.45);
      link.rotation.x = ang;
      chainsGroup.add(link);
    }
  }

  risersGroup.add(tracksGroup, chainsGroup);
  group.add(risersGroup);
  enableShadows(group);
  return group;
}

// =============================================================================
// SHARED REAL CAD GLB LOADER & COMIC-TOON STYLIZER FOR AEROTECH AGS15000 STAGE
// Single source of truth used by BOTH Gear Cabin Shrine & Workshop Machine!
// =============================================================================
const AGS15000_GLB_URL = './assets/models/ags15000_stage.glb';
let _ags15000GlbPromise = null;
let _sharedToonGrad = null;
const _ags15000ReadyCallbacks = new Set();

export function onAGS15000StageLoaded(cb) {
  _ags15000ReadyCallbacks.add(cb);
}

function getSharedToonGradient() {
  if (!_sharedToonGrad) _sharedToonGrad = createControllerToonGradient();
  return _sharedToonGrad;
}

function loadAGS15000RawGLB() {
  if (!_ags15000GlbPromise) {
    const loader = new GLTFLoader();
    _ags15000GlbPromise = new Promise((resolve, reject) => {
      loader.load(
        AGS15000_GLB_URL,
        (gltf) => resolve(gltf.scene),
        undefined,
        (err) => {
          console.error('Failed to load AGS15000 GLB:', err);
          reject(err);
        }
      );
    });
  }
  return _ags15000GlbPromise;
}

/**
 * Classifies and converts every mesh of the real AGS15000 CAD GLB into
 * lightweight Frank Miller / BotW MeshToonMaterial + #1e293b manga outlines
 * preserving matte black walls, silver-grey covers, orange-red motor coils & blue accents.
 */
function stylizeAGS15000Mesh(mesh, gradMap, outlineMat, edgeMat) {
  const rawName = `${mesh.name || ''} ${mesh.parent?.name || ''}`.toUpperCase();
  const srcCol = mesh.material && mesh.material.color ? mesh.material.color : null;
  const r = srcCol ? srcCol.r : 0.2;
  const g = srcCol ? srcCol.g : 0.2;
  const b = srcCol ? srcCol.b : 0.2;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;

  // Map authentic CAD part finishes to high-readability cel-shaded industrial tones
  let targetHex = 0x263142; // Default matte charcoal-black anodized walls & beam
  if (rawName.includes('GRANITE')) {
    targetHex = 0x2a3340; // Dark honed granite datum
  } else if (rawName.includes('-747') || (b > 0.35 && r < 0.12 && g < 0.25)) {
    targetHex = 0x0077cc; // Signature Aerotech electric blue nameplate accent
  } else if (
    (rawName.includes('Y-AXIS') && rawName.includes('BLMH') && !rawName.endsWith('_1') && !rawName.endsWith('_2') && !rawName.endsWith('_3') && !rawName.endsWith('_4') && b > r + 0.08) ||
    (b > 0.6 && r > 0.45 && g > 0.5)
  ) {
    // Side-mounted BLMH linear motor coil/magnet assemblies -> vivid industrial orange-red coils!
    targetHex = 0xea580c;
  } else if (rawName.includes('CMS')) {
    targetHex = 0x334155; // Articulated dark-slate cable drag chains
  } else if (lum > 0.42) {
    targetHex = 0xcbd5e1; // Brushed silver-grey anodized covers & linear rails
  } else if (lum > 0.15) {
    targetHex = 0x475569; // Medium titanium grey housings
  } else if (rawName.includes('X-CARR') && !rawName.endsWith('_2')) {
    targetHex = 0xcbd5e1; // Silver X-axis optical carriage top plate
  } else {
    targetHex = 0x222b38; // Crisp matte charcoal-black structural walls & crossbeam
  }

  mesh.material = new THREE.MeshToonMaterial({
    color: targetHex,
    gradientMap: gradMap,
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Compute bounding box to apply clean manga outlines only to 3D volumetric parts (not flat 0-thickness decals)
  mesh.geometry.computeBoundingBox();
  const bb = mesh.geometry.boundingBox;
  const size = bb ? bb.getSize(new THREE.Vector3()) : new THREE.Vector3();
  const minAxis = Math.min(size.x, size.y, size.z);
  const maxAxis = Math.max(size.x, size.y, size.z);

  if (minAxis > 0.008 && maxAxis > 0.05) {
    const hull = new THREE.Mesh(mesh.geometry, outlineMat);
    hull.scale.setScalar(1.016);
    hull.userData.skipGhost = true;
    mesh.add(hull);
  }
  if (maxAxis > 0.08 && mesh.geometry.attributes.position.count < 12000) {
    const edges = new THREE.EdgesGeometry(mesh.geometry, 35);
    const lines = new THREE.LineSegments(edges, edgeMat);
    lines.userData.skipGhost = true;
    mesh.add(lines);
  }
}

/**
 * Shared Single-Source Factory for the REAL Aerotech AGS15000 CAD Stage (ags15000_stage.glb)
 * Used identically by BOTH:
 *   1) Gear Cabin Shrine showcase (`createModuleShowcase('gantry')` -> mode='showcase')
 *   2) Workshop assembled machine (`MachineAssembly._buildHierarchy()` -> mode='workshop')
 *
 * Returns synchronous container groups immediately, and populates them once the cached GLB resolves.
 */
function buildAGS15000GantrySystem(M, { mode = 'workshop', onPopulated = null } = {}) {
  const staticGroup = new THREE.Group();
  staticGroup.name = 'AGS15000_Static_Rails_Solid';

  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = '03_Moving_Gantry_Bridge_Group_Solid';

  const carriageGroup = new THREE.Group();
  carriageGroup.name = '04_X_Axis_Optical_Carriage_Solid';

  // Lightweight temporary bounding box placeholder for initial Ghost Blueprint before GLB finishes (~40ms)
  if (mode === 'workshop') {
    const placeholder = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 1.35, 1.15),
      M.blackAnodized
    );
    placeholder.position.set(0, 7.78, 0);
    placeholder.userData.isPlaceholder = true;
    bridgeGroup.add(placeholder);
  }

  loadAGS15000RawGLB().then((rawScene) => {
    const gradMap = getSharedToonGradient();
    const outlineMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.BackSide });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.45,
    });

    // Clear any temporary placeholder mesh
    for (const grp of [staticGroup, bridgeGroup, carriageGroup]) {
      for (let i = grp.children.length - 1; i >= 0; i--) {
        if (grp.children[i].userData.isPlaceholder) grp.remove(grp.children[i]);
      }
    }

    const cloned = rawScene.clone(true);
    const meshes = [];
    cloned.updateMatrixWorld(true);
    cloned.traverse((obj) => {
      if (obj.isMesh) meshes.push(obj);
    });

    if (mode === 'showcase') {
      // Shrine Showcase: display the COMPLETE authentic AGS15000 CAD stage centered & scaled cleanly!
      const stageRoot = new THREE.Group();
      stageRoot.name = 'AGS15000_CAD_Showcase';
      for (const mesh of meshes) {
        const baked = mesh.clone();
        baked.geometry = mesh.geometry.clone();
        baked.geometry.applyMatrix4(mesh.matrixWorld);
        baked.position.set(0, 0, 0);
        baked.rotation.set(0, 0, 0);
        baked.scale.set(1, 1, 1);
        stylizeAGS15000Mesh(baked, gradMap, outlineMat, edgeMat);
        stageRoot.add(baked);
      }

      // Normalize to prominent shrine display size (4.8 units across) centered nicely on altar
      const box = new THREE.Box3().setFromObject(stageRoot);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const scale = 4.85 / Math.max(size.x, size.y, size.z, 0.001);
      stageRoot.position.sub(center).multiplyScalar(scale);
      stageRoot.scale.setScalar(scale);
      bridgeGroup.add(stageRoot);
    } else {
      // Workshop Machine: scale real CAD rails (1.466m span) to exact Workshop granite riser span (9.45 units)!
      // Scale = 6.446 -> X-carriage center (Y=0.716m) lands right at Y=7.77 to mate with 05_Z_Axis_And_Galvo_Head!
      const S = 6.446;
      const baseYOffset = 3.16;
      const matToWorkshop = new THREE.Matrix4().compose(
        new THREE.Vector3(0, baseYOffset, 0),
        new THREE.Quaternion(),
        new THREE.Vector3(S, S, S)
      );
      // Offset moving bridge/carriage meshes by -gantryCenterZ so they align in gantryNode local frame
      const matToGantryLocal = new THREE.Matrix4().compose(
        new THREE.Vector3(0, baseYOffset, 2.02),
        new THREE.Quaternion(),
        new THREE.Vector3(S, S, S)
      );

      for (const mesh of meshes) {
        const upName = `${mesh.name || ''} ${mesh.parent?.name || ''}`.toUpperCase();
        // Exclude duplicate granite block inside Workshop (02_Master_Granite_Datum is its own module!)
        if (upName.includes('GRANITE')) continue;

        const baked = mesh.clone();
        baked.geometry = mesh.geometry.clone();
        baked.geometry.applyMatrix4(mesh.matrixWorld);

        const isXCarriage = upName.includes('X-CARR');
        const isMovingBridge =
          upName.includes('X-AXIS') ||
          upName.includes('X-CMS') ||
          upName.includes('Y-CARR');

        if (isXCarriage) {
          baked.geometry.applyMatrix4(matToGantryLocal);
        } else if (isMovingBridge) {
          baked.geometry.applyMatrix4(matToGantryLocal);
        } else {
          // Stationary Y-axis side linear motors, rails & Y-CMS energy chain mounted onto granite risers!
          baked.geometry.applyMatrix4(matToWorkshop);
        }

        baked.position.set(0, 0, 0);
        baked.rotation.set(0, 0, 0);
        baked.scale.set(1, 1, 1);
        stylizeAGS15000Mesh(baked, gradMap, outlineMat, edgeMat);

        if (isXCarriage) {
          carriageGroup.add(baked);
        } else if (isMovingBridge) {
          bridgeGroup.add(baked);
        } else {
          staticGroup.add(baked);
        }
      }
    }

    if (onPopulated) onPopulated({ staticGroup, bridgeGroup, carriageGroup });
    for (const cb of _ags15000ReadyCallbacks) cb();
  });

  return { staticGroup, bridgeGroup, carriageGroup };
}

function buildZAxisAndGalvoHead(M) {
  const group = new THREE.Group();
  group.name = '05_Z_Axis_And_Galvo_Head_Solid';

  // 1) Vertical Z-axis Slide: black backplate + dual vertical chrome micro-rails + titanium sliding plate
  const zBackplate = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.25, 0.22), M.blackAnodized),
    M.bevelEdgeLine
  );
  zBackplate.position.set(0, 7.85, 1.18);
  group.add(zBackplate);

  for (const rx of [-0.46, 0.46]) {
    const microRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.08, 0.10), M.chromeRail);
    microRail.position.set(rx, 7.85, 1.32);
    group.add(microRail);
  }

  const zSlide = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.48, 0.20), M.titaniumGrey),
    M.bevelEdgeLine
  );
  zSlide.position.set(0, 7.55, 1.42);
  group.add(zSlide);

  // 2) 2D_3D_Galvo_Scanner_Box: black anodized cube + metallic blue anodized faceplate (#0284C7)
  const galvoBox = new THREE.Group();
  galvoBox.name = '2D_3D_Galvo_Scanner_Box';
  galvoBox.position.set(0, 7.25, 2.02);

  const cube = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.24, 1.18), M.blackAnodized),
    M.bevelEdgeLine
  );
  galvoBox.add(cube);

  const blueFaceplate = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.96, 0.08), M.accentBlue);
  blueFaceplate.position.set(0, 0.02, 0.59);
  galvoBox.add(blueFaceplate);

  // Metallic silver nameplate trim + active cyan status LED on faceplate
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.09), M.silverAnodized);
  trim.position.set(0, 0.28, 0.60);
  galvoBox.add(trim);

  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), M.ledGreen);
  statusLed.position.set(0.42, -0.28, 0.64);
  galvoBox.add(statusLed);

  group.add(galvoBox);

  // 3) F_Theta_Objective_Lens: large-aperture silver anodized cylinder at bottom
  const lensGroup = new THREE.Group();
  lensGroup.name = 'F_Theta_Objective_Lens';
  lensGroup.position.set(0, 6.40, 2.02);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.48, 24), M.silverAnodized);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.10, 24), M.titaniumGrey);
  collar.position.y = 0.20;
  const knurlRing = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.12, 24), M.blackAnodized);
  knurlRing.position.y = -0.04;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 24), M.lensGlass);
  glass.position.y = -0.24;

  lensGroup.add(barrel, collar, knurlRing, glass);
  group.add(lensGroup);

  // 4) Laser_FOV_Scan_Cone: translucent cyan 4-sided pyramid projecting onto cookie plane (Y ≈ 5.45)
  const fovHeight = 0.96; // from lens bottom Y=6.16 down to ~5.20
  const fovGeo = new THREE.ConeGeometry(1.75, fovHeight, 4, 1, true);
  fovGeo.rotateY(Math.PI / 4); // align pyramid square base with X/Z axes
  const fovCone = new THREE.Mesh(fovGeo, M.fovCone);
  fovCone.name = 'Laser_FOV_Scan_Cone';
  fovCone.position.set(0, 6.16 - fovHeight / 2, 2.02);
  fovCone.userData.skipGhost = true;

  const fovWire = new THREE.LineSegments(new THREE.EdgesGeometry(fovGeo, 10), M.fovEdge);
  fovCone.add(fovWire);
  fovCone.visible = false; // Activated during homing / engraving!
  group.add(fovCone);
  group.userData.fovCone = fovCone;

  enableShadows(group);
  return group;
}

function buildBeamExpanderAndOptics(M) {
  const group = new THREE.Group();
  group.name = 'Beam_Expander_Tube';

  // Mounted directly on top of the Galvo Scanner Box (X=0, Y=7.87..9.45, Z=2.02)
  const baseMount = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.22, 20), M.titaniumGrey);
  baseMount.position.set(0, 7.98, 2.02);
  group.add(baseMount);

  // Precision silver anodized cylindrical Beam Expander Tube
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.40, 1.15, 24), M.silverAnodized);
  tube.position.set(0, 8.62, 2.02);
  group.add(tube);

  // Micrometer adjustment ring + blue optical accent ring
  const microRing = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.16, 24), M.blackAnodized);
  microRing.position.set(0, 8.55, 2.02);
  group.add(microRing);

  const blueRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 24), M.accentBlue);
  blueRing.position.set(0, 8.95, 2.02);
  group.add(blueRing);

  // Top 45-degree Folding Mirror Periscope + Crystal Lens Window
  const mirrorHousing = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.76), M.blackAnodized),
    M.bevelEdgeLine
  );
  mirrorHousing.position.set(0, 9.42, 2.02);
  group.add(mirrorHousing);

  const opticalWindow = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 18), M.lensGlass);
  opticalWindow.rotation.z = Math.PI / 2;
  opticalWindow.position.set(0.38, 9.42, 2.02);
  group.add(opticalWindow);

  // Collimator input flange on right side
  const collimator = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 16), M.silverAnodized);
  collimator.rotation.z = Math.PI / 2;
  collimator.position.set(0.66, 9.42, 2.02);
  group.add(collimator);

  enableShadows(group);
  return group;
}

function buildControlCabinet(M) {
  const group = new THREE.Group();
  group.name = 'Control_Cabinet';

  // Heavy industrial dark-steel electrical enclosure (local origin at floor center)
  const body = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.4, 2.4), M.steelCabinet),
    M.bevelEdgeLine
  );
  body.position.y = 2.85;
  group.add(body);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.3, 2.5), M.blackAnodized);
  plinth.position.y = 0.15;
  group.add(plinth);

  // Blue vertical industrial accent stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.0, 0.08), M.accentBlue);
  stripe.position.set(-1.05, 2.85, 1.22);
  group.add(stripe);

  // HMI Touch Display screen
  const hmiFrame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.95, 0.1), M.blackAnodized);
  hmiFrame.position.set(0.12, 4.15, 1.22);
  const hmiScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.78), M.screenGlow);
  hmiScreen.position.set(0.12, 4.15, 1.28);
  group.add(hmiFrame, hmiScreen);

  // Emergency Stop mushroom button + 3 green power indicator LEDs
  const eStopBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.12), M.goldPiston);
  eStopBase.position.set(0.75, 3.25, 1.22);
  const eStopBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.14, 14), M.ledRed);
  eStopBtn.rotation.x = Math.PI / 2;
  eStopBtn.position.set(0.75, 3.25, 1.32);
  group.add(eStopBase, eStopBtn);

  for (let i = 0; i < 3; i++) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), M.ledGreen);
    lamp.position.set(-0.45 + i * 0.34, 3.25, 1.25);
    group.add(lamp);
  }

  // Ventilation louvers near bottom
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.08), M.titaniumGrey);
    slat.position.set(0.1, 1.1 + i * 0.2, 1.22);
    group.add(slat);
  }

  // Industrial 3-tier Signal Stack Light on top
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 10), M.silverAnodized);
  pole.position.set(0.8, 5.85, 0.5);
  group.add(pole);

  const tierColors = [M.ledGreen, M.ledAmber, M.ledRed];
  tierColors.forEach((mat, idx) => {
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 14), mat);
    tier.position.set(0.8, 6.26 + idx * 0.24, 0.5);
    group.add(tier);
  });

  enableShadows(group);
  return group;
}

function buildLaserCavity(M) {
  const group = new THREE.Group();
  group.name = 'Laser_Cavity';

  // Pedestal Chiller Unit (Y: 0 .. 2.8)
  const chiller = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.8, 2.8), M.steelCabinet),
    M.bevelEdgeLine
  );
  chiller.position.y = 1.4;
  group.add(chiller);

  // Silver Optical Bench Top Plate (Y: 2.8 .. 3.05)
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 3.0), M.silverAnodized);
  bench.position.y = 2.92;
  group.add(bench);

  // Picosecond UV Laser Resonator Cavity Housing (Y: 3.05 .. 4.35)
  const cavity = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.28, 2.55), M.blackAnodized),
    M.bevelEdgeLine
  );
  cavity.position.y = 3.69;
  group.add(cavity);

  // Cooling fin array on top
  for (let i = -5; i <= 5; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.26, 0.08), M.titaniumGrey);
    fin.position.set(0, 4.44, i * 0.2);
    group.add(fin);
  }

  // Glowing Cyan Crystal Resonator Inspection Window
  const crystalCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.85, 14), M.lensGlass);
  crystalCore.rotation.x = Math.PI / 2;
  crystalCore.position.set(0, 3.72, 0.1);
  group.add(crystalCore);

  const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.56, 0.1), M.silverAnodized);
  windowFrame.position.set(0, 3.72, 1.28);
  const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.42), M.screenGlow);
  windowGlass.position.set(0, 3.72, 1.34);
  group.add(windowFrame, windowGlass);

  // Yellow/Gold laser hazard emblem
  const hazard = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.05, 3), M.goldPiston);
  hazard.rotation.x = Math.PI / 2;
  hazard.position.set(-0.75, 2.2, 1.42);
  group.add(hazard);

  // Optical Fiber Armored Conduit rising out the left top
  const fiberPts = [
    new THREE.Vector3(-0.6, 4.3, 0),
    new THREE.Vector3(-1.3, 5.2, 0.2),
    new THREE.Vector3(-1.8, 4.8, 0.5),
  ];
  const fiber = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fiberPts), 14, 0.075, 8, false),
    M.airTubeBlue
  );
  group.add(fiber);

  enableShadows(group);
  return group;
}

function createControllerToonGradient() {
  const levels = [96, 168, 224, 255];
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
 * Aerotech Automation1 XC6e Industrial Front-Panel Silkscreen CanvasTexture
 */
function createXC6eFrontPanelTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  const ctx = c.getContext('2d');

  // 1) Clean matte off-white / ultra-light cool grey front panel (#edf2f7)
  ctx.fillStyle = '#edf2f7';
  ctx.fillRect(0, 0, 512, 768);

  // Subtle recessed border bevel line
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 760);

  // 2) Left vertical cool-grey accent strip (#b0bec5)
  const stripW = 122;
  ctx.fillStyle = '#b0bec5';
  ctx.fillRect(10, 10, stripW, 748);

  // Crisp vertical divider seam between left strip & white face
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(132, 10, 3, 748);

  // Vertical branding text on left cool-grey strip ("AEROTECH AUTOMATION 1")
  ctx.save();
  ctx.translate(64, 340);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1e293b';
  ctx.font = '900 32px "JetBrains Mono", sans-serif';
  ctx.fillText('AEROTECH', 88, -14);
  ctx.fillStyle = '#334155';
  ctx.font = '700 22px "JetBrains Mono", sans-serif';
  ctx.fillText('AUTOMATION 1', 74, 22);
  ctx.restore();

  // Bottom electric-blue model badge (#0077cc) with crisp white "XC6e" text
  ctx.fillStyle = '#0077cc';
  ctx.fillRect(10, 628, stripW, 130);
  ctx.fillStyle = '#005fa3';
  ctx.fillRect(10, 628, stripW, 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px "JetBrains Mono", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('XC6e', 10 + stripW / 2, 696);

  // 3) Top Status LED Silkscreen Row (EN / FLT / PWR / BUS)
  ctx.fillStyle = '#334155';
  ctx.fillRect(156, 26, 326, 54);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(160, 30, 318, 46);

  const leds = [
    { label: 'PWR', color: '#22c55e', glow: true, x: 196 },
    { label: 'EN',  color: '#22c55e', glow: true, x: 266 },
    { label: 'BUS', color: '#38bdf8', glow: true, x: 336 },
    { label: 'FLT', color: '#475569', glow: false, x: 406 },
  ];
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  for (const led of leds) {
    if (led.glow) {
      ctx.fillStyle = led.color;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(led.x, 46, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }
    ctx.fillStyle = led.color;
    ctx.beginPath();
    ctx.arc(led.x, 46, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(led.label, led.x, 66);
  }

  // 4) Center Column Silkscreen Labels above the 3 black square terminal blocks
  ctx.textAlign = 'left';
  ctx.fillStyle = '#334155';
  ctx.font = '800 14px "JetBrains Mono", monospace';
  ctx.fillText('MOTOR SUPPLY', 164, 128);
  ctx.fillText('DC BUS LINK', 164, 326);
  ctx.fillText('MOTOR OUTPUT', 164, 524);

  // Subtle silkscreen guide frames around center terminal block footprints
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.strokeRect(162, 138, 174, 146);
  ctx.strokeRect(162, 336, 174, 146);
  ctx.strokeRect(162, 534, 174, 146);

  // 5) Right Column Silkscreen Labels (Optical HyperWire + Twin D-Sub)
  ctx.fillStyle = '#334155';
  ctx.font = '800 13px "JetBrains Mono", monospace';
  ctx.fillText('HYPERWIRE', 368, 128);
  ctx.fillText('AUX I/O', 376, 344);
  ctx.fillText('FEEDBACK', 370, 536);

  // Subtle CE / Safety grounding markings near bottom-right
  ctx.fillStyle = '#64748b';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText('48-320 VDC · PE ⏚', 164, 728);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildPrecisionController(M) {
  const group = new THREE.Group();
  group.name = 'Precision_Controller';

  const gradMap = createControllerToonGradient();
  const toon = (hex) => new THREE.MeshToonMaterial({ color: hex, gradientMap: gradMap });

  // Industrial Aerotech Automation1 XC6e Color Palette (MeshToonMaterial + #1e293b Manga Outlines)
  const matFrontWhite = toon(0xedf2f7);      // Clean matte off-white / ultra-light cool grey front
  const matChassisSilver = toon(0xcbd5e1);   // Matte light silver-grey chassis, top & mounting ears
  const matLeftGrey = toon(0xb0bec5);        // Medium cool-grey left vertical accent strip
  const matElectricBlue = toon(0x0077cc);    // Bright electric blue XC6e model badge
  const matConnBlack = toon(0x111827);       // Deep charcoal-black terminal blocks & optical port
  const matVentDark = toon(0x1e293b);        // Dark slate ventilation cutouts & screw recesses
  const matSilverMetal = toon(0x94a3b8);     // Brushed silver D-sub connector shells
  const matLedGreen = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const matLedCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const matOutline = new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.BackSide });

  const addToonOutline = (mesh, scale = 1.028) => {
    const hull = new THREE.Mesh(mesh.geometry, matOutline);
    hull.scale.setScalar(scale);
    hull.userData.skipGhost = true;
    mesh.add(hull);
    return mesh;
  };

  // 1) Main Silver-Grey Industrial Chassis (#cbd5e1) + Rear Heatsink Fins + Top/Bottom Mounting Ears
  const chassis = addToonOutline(
    new THREE.Mesh(new THREE.BoxGeometry(2.26, 3.30, 1.84), matChassisSilver),
    1.024
  );
  chassis.position.set(0, 1.80, -0.04);
  group.add(chassis);

  // Rear mounting backplate with top & bottom protruding mounting ears (背掛耳)
  const mountPlate = addToonOutline(
    new THREE.Mesh(new THREE.BoxGeometry(2.14, 3.66, 0.10), matChassisSilver),
    1.025
  );
  mountPlate.position.set(0, 1.83, -0.99);
  group.add(mountPlate);

  // Mounting screw slot details on top & bottom ears
  for (const my of [3.55, 0.11]) {
    for (const mx of [-0.68, 0.68]) {
      const slot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.13, 10), matVentDark);
      slot.rotation.x = Math.PI / 2;
      slot.position.set(mx, my, -0.99);
      group.add(slot);
    }
  }

  // Rear extruded aluminum cooling fins
  for (let i = -4; i <= 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.12, 0.22), matSilverMetal);
    fin.position.set(i * 0.22, 1.80, -1.10);
    group.add(fin);
  }

  // Top Ventilation Slots (散熱孔)
  for (let i = 0; i < 6; i++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.04, 0.12), matVentDark);
    vent.position.set(0, 3.46, -0.64 + i * 0.24);
    group.add(vent);
  }

  // Side vertical cooling slot accents on both silver-grey flanks
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const sVent = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.12), matVentDark);
      sVent.position.set(side * 1.14, 2.72, -0.45 + i * 0.26);
      group.add(sVent);
    }
  }

  // 2) Clean Matte Off-White Front Panel (#edf2f7) + High-Detail Silkscreen CanvasTexture
  const frontPanel = addToonOutline(
    new THREE.Mesh(new THREE.BoxGeometry(2.22, 3.24, 0.14), matFrontWhite),
    1.022
  );
  frontPanel.position.set(0, 1.80, 0.94);
  group.add(frontPanel);

  const panelTex = createXC6eFrontPanelTexture();
  const frontDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(2.18, 3.18),
    new THREE.MeshToonMaterial({ map: panelTex, gradientMap: gradMap })
  );
  frontDecal.position.set(0, 1.80, 1.016);
  frontDecal.userData.skipGhost = true;
  group.add(frontDecal);

  // Subtle 3D raised left accent lip (#b0bec5) & electric-blue XC6e side wrap (#0077cc) for side-angle read!
  const leftSideAccent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.66, 0.16), matLeftGrey);
  leftSideAccent.position.set(-1.12, 2.08, 0.94);
  const blueCornerWrap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.18), matElectricBlue);
  blueCornerWrap.position.set(-1.12, 0.47, 0.94);
  group.add(leftSideAccent, blueCornerWrap);

  // 3) Top Glowing Status LED Beads (PWR / EN green + BUS cyan)
  for (const [lx, mat] of [[-0.24, matLedGreen], [0.06, matLedGreen], [0.36, matLedCyan]]) {
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), mat);
    led.position.set(lx, 3.19, 1.03);
    led.userData.skipGhost = true;
    group.add(led);
  }

  // 4) Center Column: 3 Vertically Stacked Black Square Terminal Blocks (Motor Supply / Bus Link / Motor Output)
  for (const ty of [2.46, 1.66, 0.86]) {
    const termGroup = new THREE.Group();
    termGroup.position.set(0.02, ty, 1.08);

    const block = addToonOutline(
      new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.50, 0.22), matConnBlack),
      1.045
    );
    termGroup.add(block);

    // 4-pin recessed terminal clamp bays + metallic screw heads
    for (let p = 0; p < 4; p++) {
      const px = -0.225 + p * 0.15;
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 8), matSilverMetal);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(px, 0.10, 0.11);
      const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.05), matVentDark);
      cavity.position.set(px, -0.10, 0.10);
      termGroup.add(screw, cavity);
    }
    group.add(termGroup);
  }

  // 5) Right Column: 1 Slim Black Optical/Comm Port + 2 Silver-Framed Black-Core D-Sub Connectors
  // Top: Slim vertical black optical / HyperWire comm port
  const opticalPort = addToonOutline(
    new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.18), matConnBlack),
    1.05
  );
  opticalPort.position.set(0.74, 2.48, 1.07);
  const optSlot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 0.04), matVentDark);
  optSlot.position.set(0.74, 2.48, 1.16);
  const optLatch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.06), matElectricBlue);
  optLatch.position.set(0.74, 2.19, 1.15);
  group.add(opticalPort, optSlot, optLatch);

  // Middle & Bottom: 2 Silver-Framed Black-Core D-Sub Connectors
  for (const dy of [1.62, 0.84]) {
    const dsub = new THREE.Group();
    dsub.position.set(0.74, dy, 1.06);

    // Silver outer D-sub metal flange plate
    const flange = addToonOutline(
      new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.12), matSilverMetal),
      1.045
    );
    // Deep black recessed pin core
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.36, 0.15), matConnBlack);
    core.position.z = 0.03;
    // Top & bottom silver hex thumbscrew standoffs
    for (const sy of [-0.22, 0.22]) {
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.10, 6), matChassisSilver);
      hex.rotation.x = Math.PI / 2;
      hex.position.set(0, sy, 0.07);
      dsub.add(hex);
    }
    dsub.add(flange, core);
    group.add(dsub);
  }

  enableShadows(group);
  return group;
}

/**
 * Helper to create a standalone centered showcase copy of a module for village pedestals.
 */
export function createModuleShowcase(moduleId) {
  const M = createMaterials();
  let raw;
  switch (moduleId) {
    case 'granite':
      raw = buildMasterGraniteDatum(M);
      break;
    case 'cabinet':
      raw = buildControlCabinet(M);
      break;
    case 'laser':
      raw = buildLaserCavity(M);
      break;
    case 'optics':
      raw = buildBeamExpanderAndOptics(M);
      break;
    case 'controller':
      raw = buildPrecisionController(M);
      break;
    case 'gantry': {
      // Async real CAD GLB showcase — already scaled & centered inside bridgeGroup!
      const wrapper = new THREE.Group();
      const { bridgeGroup } = buildAGS15000GantrySystem(M, { mode: 'showcase' });
      wrapper.add(bridgeGroup);
      return wrapper;
    }
    case 'galvo':
      raw = buildZAxisAndGalvoHead(M);
      break;
    default:
      raw = new THREE.Group();
  }

  // Center & normalize scale so every pickup looks crisp & prominent on its village pedestal
  const box = new THREE.Box3().setFromObject(raw);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const targetSize = 4.2;
  const scale = targetSize / maxDim;

  const wrapper = new THREE.Group();
  raw.position.sub(center);
  const inner = new THREE.Group();
  inner.add(raw);
  inner.scale.setScalar(scale);
  wrapper.add(inner);

  return wrapper;
}

/**
 * Core Modular Industrial Machine inside Santa's Workshop
 */
export class MachineAssembly {
  constructor(scene) {
    this.scene = scene;
    this.M = createMaterials();

    // Exact kinematics coordinates (1 unit = 100 mm)
    // Galvo F-Theta lens is at local Z = +2.02 inside 03_Moving_Gantry_Bridge_Group
    this.gantryCenterZ = -2.02;
    this.chuckTopY = 5.27;
    this.lensBottomLocalY = 6.16;

    this.root = new THREE.Group();
    this.root.name = 'Root_Machine_Assembly';
    this.scene.add(this.root);

    // Module tracking map: id -> { collected, assembled, solid, ghost, snapAnim, anchorWorldPos }
    this.modules = new Map();

    // Sparks particle pool for snap-to-fit celebrations
    this.sparkBursts = [];

    // Homing state
    this.homingActive = false;
    this.homingDone = false;
    this.homingElapsed = 0;

    this._buildHierarchy();
  }

  _registerModule(id, parentGroup, solidGroup, snapOffset = new THREE.Vector3(0, 4.5, 0)) {
    const ghostGroup = buildGhostFromSolid(solidGroup);
    parentGroup.add(ghostGroup);
    parentGroup.add(solidGroup);

    solidGroup.visible = false;
    ghostGroup.visible = true;

    this.modules.set(id, {
      id,
      parent: parentGroup,
      solid: solidGroup,
      ghost: ghostGroup,
      snapOffset,
      collected: false,
      assembled: false,
      snapProgress: 1,
    });
  }

  _buildHierarchy() {
    // 1) Pre-installed 01_Base_Stand_And_Isolators
    this.baseStand = buildBaseStandAndIsolators(this.M);
    this.root.add(this.baseStand);

    // 2) Peripheral Floor Modules (Control_Cabinet, Laser_Cavity, Precision_Controller)
    const cabAnchor = new THREE.Group();
    cabAnchor.name = 'Control_Cabinet_Anchor';
    cabAnchor.position.set(-7.6, 0, -2.0);
    cabAnchor.rotation.y = 0.25;
    this.root.add(cabAnchor);
    this._registerModule('cabinet', cabAnchor, buildControlCabinet(this.M), new THREE.Vector3(-3, 3.5, 0));

    const laserAnchor = new THREE.Group();
    laserAnchor.name = 'Laser_Cavity_Anchor';
    laserAnchor.position.set(7.6, 0, -1.8);
    laserAnchor.rotation.y = -0.25;
    this.root.add(laserAnchor);
    this._registerModule('laser', laserAnchor, buildLaserCavity(this.M), new THREE.Vector3(3, 3.5, 0));

    const ctrlAnchor = new THREE.Group();
    ctrlAnchor.name = 'Precision_Controller_Anchor';
    ctrlAnchor.position.set(-7.5, 0, 2.8);
    ctrlAnchor.rotation.y = 0.48;
    this.root.add(ctrlAnchor);
    this._registerModule('controller', ctrlAnchor, buildPrecisionController(this.M), new THREE.Vector3(-3, 3.0, 2));

    // 3) 02_Master_Granite_Datum
    this.graniteAnchor = new THREE.Group();
    this.graniteAnchor.name = '02_Master_Granite_Datum_Anchor';
    this.root.add(this.graniteAnchor);
    this._registerModule('granite', this.graniteAnchor, buildMasterGraniteDatum(this.M), new THREE.Vector3(0, 5.2, 0));

    // 4) Strict Kinematic Chain:
    //    03_Moving_Gantry_Bridge_Group (Y-axis moves along Z)
    //      └── 04_X_Axis_Optical_Carriage (moves along X)
    //            └── 05_Z_Axis_And_Galvo_Head (moves along Y)
    //                  └── Beam_Expander_Tube
    this.gantryNode = new THREE.Group();
    this.gantryNode.name = '03_Moving_Gantry_Bridge_Group';
    this.gantryNode.position.set(0, 0, this.gantryCenterZ);
    this.root.add(this.gantryNode);

    this.xCarriageNode = new THREE.Group();
    this.xCarriageNode.name = '04_X_Axis_Optical_Carriage';
    this.gantryNode.add(this.xCarriageNode);

    // Gantry & X Carriage are collected together (Gear Cabin Village) via shared real AGS15000 GLB factory!
    const {
      staticGroup: gantryStaticSolid,
      bridgeGroup: gantrySolid,
      carriageGroup: xCarriageSolid,
    } = buildAGS15000GantrySystem(this.M, {
      mode: 'workshop',
      onPopulated: () => {
        // Refresh cyan Ghost Blueprint once real CAD GLB geometry finishes loading (~40ms)
        const mod = this.modules.get('gantry');
        if (!mod) return;
        const wasAssembled = mod.assembled;

        this.gantryNode.remove(mod.ghost);
        this.xCarriageNode.remove(mod.extraGhost);
        if (mod.staticGhost) this.root.remove(mod.staticGhost);

        mod.ghost = buildGhostFromSolid(mod.solid);
        mod.extraGhost = buildGhostFromSolid(mod.extraSolid);
        mod.staticGhost = buildGhostFromSolid(mod.staticSolid);

        mod.ghost.visible = !wasAssembled;
        mod.extraGhost.visible = !wasAssembled;
        mod.staticGhost.visible = !wasAssembled;

        this.gantryNode.add(mod.ghost);
        this.xCarriageNode.add(mod.extraGhost);
        this.root.add(mod.staticGhost);
      },
    });

    const gantryGhost = buildGhostFromSolid(gantrySolid);
    const xCarriageGhost = buildGhostFromSolid(xCarriageSolid);
    const gantryStaticGhost = buildGhostFromSolid(gantryStaticSolid);

    this.root.add(gantryStaticGhost, gantryStaticSolid);
    this.gantryNode.add(gantryGhost, gantrySolid);
    this.xCarriageNode.add(xCarriageGhost, xCarriageSolid);
    gantryStaticSolid.visible = false;
    gantrySolid.visible = false;
    xCarriageSolid.visible = false;

    this.modules.set('gantry', {
      id: 'gantry',
      parent: this.gantryNode,
      solid: gantrySolid,
      extraSolid: xCarriageSolid,
      staticSolid: gantryStaticSolid,
      ghost: gantryGhost,
      extraGhost: xCarriageGhost,
      staticGhost: gantryStaticGhost,
      snapOffset: new THREE.Vector3(0, 5.5, 0),
      collected: false,
      assembled: false,
      snapProgress: 1,
    });

    // 05_Z_Axis_And_Galvo_Head (child of 04_X_Axis_Optical_Carriage)
    this.zGalvoNode = new THREE.Group();
    this.zGalvoNode.name = '05_Z_Axis_And_Galvo_Head';
    this.xCarriageNode.add(this.zGalvoNode);

    const galvoSolid = buildZAxisAndGalvoHead(this.M);
    this.fovCone = galvoSolid.userData.fovCone;
    this._registerModule('galvo', this.zGalvoNode, galvoSolid, new THREE.Vector3(0, 3.8, 2.5));

    // Beam_Expander_Tube (child of 05_Z_Axis_And_Galvo_Head)
    const opticsSolid = buildBeamExpanderAndOptics(this.M);
    this._registerModule('optics', this.zGalvoNode, opticsSolid, new THREE.Vector3(0, 4.5, 0));
  }

  markCollected(id) {
    const m = this.modules.get(id);
    if (m) m.collected = true;
  }

  getCollectedCount() {
    let n = 0;
    for (const m of this.modules.values()) if (m.collected) n++;
    return n;
  }

  getAssembledCount() {
    let n = 0;
    for (const m of this.modules.values()) if (m.assembled) n++;
    return n;
  }

  hasUnassembledCollected() {
    for (const m of this.modules.values()) {
      if (m.collected && !m.assembled) return true;
    }
    return false;
  }

  /**
   * Returns the next collected-but-unassembled module in clean bottom-up engineering order
   */
  getNextAssemblableModule() {
    const ordered = [...MODULE_DEFS].sort((a, b) => a.order - b.order);
    for (const def of ordered) {
      const m = this.modules.get(def.id);
      if (m && m.collected && !m.assembled) return def;
    }
    return null;
  }

  snapAssembleModule(id) {
    const m = this.modules.get(id);
    if (!m || !m.collected || m.assembled) return false;

    m.assembled = true;
    m.snapProgress = 0;
    m.solid.visible = true;
    m.ghost.visible = false;
    m.solid.position.set(0, 0, 0);
    m.solid.updateMatrixWorld(true);

    // Spawn precision assembly spark burst at the exact assembled world center
    const box = new THREE.Box3().setFromObject(m.solid);
    const center = box.getCenter(new THREE.Vector3());
    this._spawnSparks(center, 46);

    // Offset to start of snap-in animation
    m.solid.position.copy(m.snapOffset);

    if (m.extraSolid) {
      m.extraSolid.visible = true;
      m.extraGhost.visible = false;
      m.extraSolid.position.copy(m.snapOffset);
    }
    if (m.staticSolid) {
      m.staticSolid.visible = true;
      if (m.staticGhost) m.staticGhost.visible = false;
      m.staticSolid.position.copy(m.snapOffset);
    }

    return true;
  }

  _spawnSparks(origin, count) {
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x + (Math.random() - 0.5) * 2.2;
      positions[i * 3 + 1] = origin.y + (Math.random() - 0.5) * 1.4;
      positions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 10;
      velocities.push(
        new THREE.Vector3(
          Math.cos(theta) * spd,
          4 + Math.random() * 9,
          Math.sin(theta) * spd
        )
      );
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.34,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.sparkBursts.push({ points, velocities, life: 0, maxLife: 0.95 });
  }

  startHomingSequence(onComplete) {
    this.homingActive = true;
    this.homingDone = false;
    this.homingElapsed = 0;
    this.onHomingComplete = onComplete;
    if (this.fovCone) this.fovCone.visible = true;
  }

  setFovVisible(visible) {
    if (this.fovCone) this.fovCone.visible = visible;
  }

  /**
   * Returns world position of the F-Theta objective lens exit aperture
   */
  getLensWorldPosition(target = new THREE.Vector3()) {
    this.zGalvoNode.updateMatrixWorld(true);
    target.set(0, this.lensBottomLocalY, 2.02);
    return this.zGalvoNode.localToWorld(target);
  }

  setAxisPositions(xOffset, yFocusOffset, zGantryOffset) {
    this.xCarriageNode.position.x = xOffset;
    this.zGalvoNode.position.y = yFocusOffset;
    this.gantryNode.position.z = this.gantryCenterZ + zGantryOffset;
  }

  reset() {
    this.homingActive = false;
    this.homingDone = false;
    this.homingElapsed = 0;
    this.setAxisPositions(0, 0, 0);
    if (this.fovCone) this.fovCone.visible = false;

    for (const m of this.modules.values()) {
      m.collected = false;
      m.assembled = false;
      m.snapProgress = 1;
      m.solid.visible = false;
      m.solid.position.set(0, 0, 0);
      m.ghost.visible = true;
      if (m.extraSolid) {
        m.extraSolid.visible = false;
        m.extraSolid.position.set(0, 0, 0);
        m.extraGhost.visible = true;
      }
      if (m.staticSolid) {
        m.staticSolid.visible = false;
        m.staticSolid.position.set(0, 0, 0);
        if (m.staticGhost) m.staticGhost.visible = true;
      }
    }
  }

  update(dt, elapsed) {
    // 1) Pulse ghost blueprints & animate snapping modules
    for (const m of this.modules.values()) {
      if (!m.assembled) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.2);
        const targetOpacity = m.collected ? 0.22 + pulse * 0.22 : 0.06 + pulse * 0.03;
        const wireOpacity = m.collected ? 0.55 + pulse * 0.35 : 0.16 + pulse * 0.08;

        m.ghost.userData.ghostMat.opacity = targetOpacity;
        m.ghost.userData.wireMat.opacity = wireOpacity;
        if (m.extraGhost) {
          m.extraGhost.userData.ghostMat.opacity = targetOpacity;
          m.extraGhost.userData.wireMat.opacity = wireOpacity;
        }
        if (m.staticGhost) {
          m.staticGhost.userData.ghostMat.opacity = targetOpacity;
          m.staticGhost.userData.wireMat.opacity = wireOpacity;
        }
      } else if (m.snapProgress < 1) {
        m.snapProgress = Math.min(1, m.snapProgress + dt * 2.5);
        // Smooth cubic ease-out snap
        const inv = 1 - m.snapProgress;
        const ease = inv * inv * inv;
        m.solid.position.copy(m.snapOffset).multiplyScalar(ease);
        if (m.extraSolid) {
          m.extraSolid.position.copy(m.snapOffset).multiplyScalar(ease);
        }
        if (m.staticSolid) {
          m.staticSolid.position.copy(m.snapOffset).multiplyScalar(ease);
        }
      }
    }

    // 2) Update spark bursts
    for (let i = this.sparkBursts.length - 1; i >= 0; i--) {
      const b = this.sparkBursts[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.scene.remove(b.points);
        b.points.geometry.dispose();
        b.points.material.dispose();
        this.sparkBursts.splice(i, 1);
        continue;
      }
      const posAttr = b.points.geometry.getAttribute('position');
      for (let j = 0; j < b.velocities.length; j++) {
        b.velocities[j].y -= 24 * dt;
        posAttr.setXYZ(
          j,
          posAttr.getX(j) + b.velocities[j].x * dt,
          posAttr.getY(j) + b.velocities[j].y * dt,
          posAttr.getZ(j) + b.velocities[j].z * dt
        );
      }
      posAttr.needsUpdate = true;
      b.points.material.opacity = 1 - b.life / b.maxLife;
    }

    // 3) Multi-axis CNC Homing Calibration Animation (4.2s)
    if (this.homingActive && !this.homingDone) {
      this.homingElapsed += dt;
      const t = this.homingElapsed;
      const dur = 4.2;

      if (t < dur) {
        // Gentle sinusoidal sweep & settle to (0, 0, gantryCenterZ)
        const env = Math.sin((t / dur) * Math.PI);
        const zSweep = Math.sin(t * 2.2) * 2.1 * env;
        const xSweep = Math.sin(t * 3.1) * 1.9 * env;
        const ySweep = Math.sin(t * 2.6) * 0.42 * env;
        this.setAxisPositions(xSweep, ySweep, zSweep);
      } else {
        this.setAxisPositions(0, 0, 0);
        this.homingActive = false;
        this.homingDone = true;
        if (this.onHomingComplete) this.onHomingComplete();
      }
    }
  }
}
