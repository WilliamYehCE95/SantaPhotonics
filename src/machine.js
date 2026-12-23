import * as THREE from 'three';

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

function buildGantryBridgeAndXCarriage(M) {
  const group = new THREE.Group();
  group.name = '03_Moving_Gantry_Bridge_Group_Solid';

  // Gantry_Air_Bearing_Trucks_x2 riding on granite risers at X = ±4.725, Y = 6.52 .. 7.35
  const trucksGroup = new THREE.Group();
  trucksGroup.name = 'Gantry_Air_Bearing_Trucks_x2';

  for (const side of [-1, 1]) {
    const tx = side * 4.725;
    const truck = new THREE.Group();
    truck.position.set(tx, 6.92, 0);

    const body = addBevelLines(
      new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.72, 2.55), M.silverAnodized),
      M.bevelEdgeLine
    );
    truck.add(body);

    // Side air-bearing pressure manifold & blue accent strip
    const manifold = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.35, 1.9), M.accentBlue);
    manifold.position.set(side * 0.72, 0.04, 0);
    truck.add(manifold);

    // Optical encoder readhead facing riser scale
    const readhead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.42), M.blackAnodized);
    readhead.position.set(-side * 0.65, -0.58, 0.4);
    truck.add(readhead);

    trucksGroup.add(truck);
  }
  group.add(trucksGroup);

  // Gantry_Crossbeam (980 x 115 x 135 mm -> 9.80 x 1.15 x 1.35, centered at Y = 7.75)
  const crossbeam = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.35, 1.15), M.blackAnodized),
    M.bevelEdgeLine
  );
  crossbeam.name = 'Gantry_Crossbeam';
  crossbeam.position.set(0, 7.75, 0);
  group.add(crossbeam);

  // Silver reinforcement gusset caps at beam ends
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.42, 1.24), M.titaniumGrey);
    cap.position.set(side * 4.85, 7.75, 0);
    group.add(cap);
  }

  // Dual_Chrome_Guide_Rails on front (+Z) face of crossbeam + X-axis copper linear motor stator
  const railsGroup = new THREE.Group();
  railsGroup.name = 'Dual_Chrome_Guide_Rails';

  for (const ry of [7.28, 8.22]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 0.18), M.chromeRail);
    rail.position.set(0, ry, 0.64);
    railsGroup.add(rail);
  }

  // X-axis amber copper linear stator windings between the two chrome rails
  const xCoilGeo = new THREE.BoxGeometry(0.36, 0.42, 0.12);
  for (let i = -9; i <= 9; i++) {
    const coil = new THREE.Mesh(xCoilGeo, M.copperCoil);
    coil.position.set(i * 0.44, 7.75, 0.60);
    railsGroup.add(coil);
  }
  group.add(railsGroup);

  enableShadows(group);
  return group;
}

function buildXAxisCarriage(M) {
  const group = new THREE.Group();
  group.name = '04_X_Axis_Optical_Carriage_Solid';

  const plate = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.52, 0.44), M.silverAnodized),
    M.bevelEdgeLine
  );
  plate.position.set(0, 7.75, 0.88);
  group.add(plate);

  // Linear bearing blocks hugging upper & lower chrome rails
  for (const ry of [7.28, 8.22]) {
    for (const rx of [-0.55, 0.55]) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.26), M.titaniumGrey);
      block.position.set(rx, ry, 0.72);
      group.add(block);
    }
  }

  // Aerotech accent top stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 0.46), M.accentBlue);
  stripe.position.set(0, 8.50, 0.88);
  group.add(stripe);

  enableShadows(group);
  return group;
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

function buildPrecisionController(M) {
  const group = new THREE.Group();
  group.name = 'Precision_Controller';

  // Sleek multi-axis Aerotech-style motion controller rack (Y: 0 .. 3.6)
  const chassis = addBevelLines(
    new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.4, 2.0), M.blackAnodized),
    M.bevelEdgeLine
  );
  chassis.position.y = 1.85;
  group.add(chassis);

  const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.18, 2.12), M.silverAnodized);
  baseFoot.position.y = 0.09;
  group.add(baseFoot);

  // Classic Aerotech Blue front bezel frame
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.22, 0.08), M.accentBlue);
  bezel.position.set(0, 3.35, 1.02);
  group.add(bezel);

  // Live servo oscilloscope screen
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.92), M.screenGlow);
  screen.position.set(0, 2.6, 1.02);
  group.add(screen);

  // 4 Axis servo amplifier rack blades with LED indicators
  for (let i = 0; i < 4; i++) {
    const y = 0.72 + i * 0.34;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 0.08), M.titaniumGrey);
    blade.position.set(0, y, 1.02);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), M.ledGreen);
    led.position.set(-0.78, y, 1.08);
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.1), M.silverAnodized);
    port.position.set(0.62, y, 1.06);
    group.add(blade, led, port);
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
      raw = new THREE.Group();
      raw.add(buildGantryBridgeAndXCarriage(M), buildXAxisCarriage(M));
      break;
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

    // Gantry & X Carriage are collected together (Gear Cabin Village)
    const gantrySolid = buildGantryBridgeAndXCarriage(this.M);
    const xCarriageSolid = buildXAxisCarriage(this.M);
    // Group gantry + xCarriage ghosts together while preserving strict parent-child for solids
    const gantryGhost = buildGhostFromSolid(gantrySolid);
    const xCarriageGhost = buildGhostFromSolid(xCarriageSolid);

    this.gantryNode.add(gantryGhost, gantrySolid);
    this.xCarriageNode.add(xCarriageGhost, xCarriageSolid);
    gantrySolid.visible = false;
    xCarriageSolid.visible = false;

    this.modules.set('gantry', {
      id: 'gantry',
      parent: this.gantryNode,
      solid: gantrySolid,
      extraSolid: xCarriageSolid,
      ghost: gantryGhost,
      extraGhost: xCarriageGhost,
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
      } else if (m.snapProgress < 1) {
        m.snapProgress = Math.min(1, m.snapProgress + dt * 2.5);
        // Smooth cubic ease-out snap
        const inv = 1 - m.snapProgress;
        const ease = inv * inv * inv;
        m.solid.position.copy(m.snapOffset).multiplyScalar(ease);
        if (m.extraSolid) {
          m.extraSolid.position.copy(m.snapOffset).multiplyScalar(ease);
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
