import * as THREE from 'three';

/**
 * Procedural CanvasTexture for subtle knitted crimson sweater ribbing (#b91c1c)
 */
function createKnitSweaterTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, 256, 256);

  // Fine vertical knitted rib columns + subtle chevron yarn loops
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? 'rgba(255, 210, 210, 0.08)' : 'rgba(65, 5, 5, 0.16)';
    ctx.fillRect(x, 0, 3, 256);
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(x, y, 2, 2);
      ctx.fillStyle = 'rgba(255, 230, 230, 0.06)';
      ctx.fillRect(x + 2, y + 4, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural CanvasTexture for Denim Overalls (#3b6998) with fine diagonal twill weave
 */
function createDenimTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#3b6998';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let i = -256; i < 512; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(22, 42, 68, 0.14)' : 'rgba(180, 210, 240, 0.09)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural CanvasTexture for the "SANTA" Arm Patch (white background, red border & bold text)
 */
function createSantaPatchTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 112;
  const ctx = c.getContext('2d');

  // Red stitched outer border
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 104, 18);
  ctx.fill();

  // Crisp off-white fabric inner patch
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 84, 12);
  ctx.fill();

  // Subtle dashed red inner stitching
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.roundRect(20, 20, 216, 72, 8);
  ctx.stroke();
  ctx.setLineDash([]);

  // Bold red "SANTA" typography
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 54px "Arial Black", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SANTA', 128, 58);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural CanvasTexture for the Brass Vernier Caliper millimeter graduation marks
 */
function createCaliperScaleTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#d4a33a';
  ctx.fillRect(0, 0, 64, 256);

  ctx.fillStyle = '#3b2908';
  for (let y = 12; y < 248; y += 6) {
    const isMajor = (y - 12) % 30 === 0;
    const isMid = (y - 12) % 15 === 0;
    const len = isMajor ? 28 : isMid ? 20 : 12;
    ctx.fillRect(4, y, len, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-Detail "Kingpin" Photonic Engineer Santa + WASD & Jump Controller
 * Smooth high-segment MeshStandardMaterial geometry matching assets/textures/santa_ref.png.
 */
export class SantaController {
  constructor(scene, onFootstep = null, onJump = null, onDoubleJump = null, onHeavyLand = null) {
    this.scene = scene;
    this.onFootstep = onFootstep;
    this.onJump = onJump;
    this.onDoubleJump = onDoubleJump;
    this.onHeavyLand = onHeavyLand;

    this.group = new THREE.Group();
    this.group.name = 'Santa_Player';

    this.visualRoot = new THREE.Group();
    this.group.add(this.visualRoot);

    this.parts = {};
    this._buildMesh();
    this._buildSpeedFX();
    this._buildStarFlightFX();
    this.scene.add(this.group);

    // Physics & Musou High-Speed Movement state
    this.position = this.group.position;
    this.velocity = new THREE.Vector3();
    this.facingYaw = Math.PI;
    this.isGrounded = true;
    this.jumpCount = 0;
    this.maxJumps = 2;
    this.jumpQueued = false;
    this.walkPhase = 0;
    this.lastStepSign = 1;
    this.enabled = true;

    this.baseSpeed = 35;
    this.sprintSpeed = 86;
    this.jumpSpeed = 36;
    this.doubleJumpSpeed = 34;
    this.gravity = -58;

    // Telemetry exposed to main.js for dynamic FOV & speedometer HUD
    this.currentSpeed = 0;
    this.isSprinting = false;
    this.snowEmitTimer = 0;

    // Isolated Secret Photonic Star Flight State (0 = 100% standard gameplay!)
    this.starFlightTimer = 0;
    this.starSoftLanding = false;
    this.starEmitTimer = 0;

    // Keyboard state
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      jump: false,
    };

    this._bindEvents();
  }

  _buildMesh() {
    // --- Smooth PBR Materials (flatShading strictly OFF) ---
    const knitTex = createKnitSweaterTexture();
    const denimTex = createDenimTexture();
    const patchTex = createSantaPatchTexture();
    const caliperTex = createCaliperScaleTexture();

    const M = {
      sweater: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: knitTex,
        roughness: 0.85,
        metalness: 0.02,
      }),
      hatRed: new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.85,
        metalness: 0.02,
      }),
      denim: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: denimTex,
        roughness: 0.85,
        metalness: 0.04,
      }),
      denimPocket: new THREE.MeshStandardMaterial({
        color: 0x355e8a,
        map: denimTex,
        roughness: 0.86,
        metalness: 0.04,
      }),
      stitchGold: new THREE.MeshStandardMaterial({
        color: 0xd99b42,
        roughness: 0.78,
        metalness: 0.05,
      }),
      furWhite: new THREE.MeshStandardMaterial({
        color: 0xf7f5f0,
        roughness: 0.88,
        metalness: 0.0,
      }),
      beardWhite: new THREE.MeshStandardMaterial({
        color: 0xf5f2eb,
        roughness: 0.82,
        metalness: 0.0,
      }),
      skin: new THREE.MeshStandardMaterial({
        color: 0xf5b895,
        roughness: 0.68,
        metalness: 0.02,
      }),
      cheek: new THREE.MeshStandardMaterial({
        color: 0xe67c73,
        roughness: 0.65,
        metalness: 0.02,
      }),
      nose: new THREE.MeshStandardMaterial({
        color: 0xe26d62,
        roughness: 0.56,
        metalness: 0.03,
      }),
      mouthDark: new THREE.MeshStandardMaterial({
        color: 0x5c1118,
        roughness: 0.75,
        metalness: 0.0,
      }),
      tongue: new THREE.MeshStandardMaterial({
        color: 0xd96b70,
        roughness: 0.52,
        metalness: 0.02,
      }),
      eyeBlack: new THREE.MeshStandardMaterial({
        color: 0x161210,
        roughness: 0.25,
        metalness: 0.05,
      }),
      leather: new THREE.MeshStandardMaterial({
        color: 0x7c4a26,
        roughness: 0.65,
        metalness: 0.06,
      }),
      leatherDark: new THREE.MeshStandardMaterial({
        color: 0x593218,
        roughness: 0.68,
        metalness: 0.06,
      }),
      bootSole: new THREE.MeshStandardMaterial({
        color: 0x261b14,
        roughness: 0.82,
        metalness: 0.04,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: 0xd4a238,
        roughness: 0.25,
        metalness: 0.85,
      }),
      caliperBrass: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: caliperTex,
        roughness: 0.25,
        metalness: 0.85,
      }),
      steel: new THREE.MeshStandardMaterial({
        color: 0xd8e0e8,
        roughness: 0.24,
        metalness: 0.88,
      }),
      goggleLens: new THREE.MeshStandardMaterial({
        color: 0x2a3b4c,
        roughness: 0.14,
        metalness: 0.42,
        emissive: 0x0f2438,
        emissiveIntensity: 0.25,
      }),
      hiVis: new THREE.MeshStandardMaterial({
        color: 0xd9f99d,
        emissive: 0xa3e635,
        emissiveIntensity: 0.42,
        roughness: 0.35,
        metalness: 0.12,
      }),
      hiVisSilver: new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        emissive: 0x94a3b8,
        emissiveIntensity: 0.2,
        roughness: 0.25,
        metalness: 0.72,
      }),
      redPlastic: new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        roughness: 0.38,
        metalness: 0.08,
      }),
      santaPatch: new THREE.MeshStandardMaterial({
        map: patchTex,
        roughness: 0.8,
        metalness: 0.02,
      }),
      packGlow: new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.0,
        roughness: 0.2,
        metalness: 0.3,
      }),
    };
    this.packGlowMat = M.packGlow;

    const addShadow = (obj) => {
      obj.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      return obj;
    };

    // =========================================================================
    // 1. ARTICULATED 2-SEGMENT LEGS (hipPivot -> Thigh -> kneePivot -> Calf + Boot)
    //    Eliminates stiff "penguin" walk with zero SkinnedMesh overhead!
    //    Total standing leg height: Y = 0.00 .. 2.02
    // =========================================================================
    const buildLeg = (side) => {
      const hipPivot = new THREE.Group();
      hipPivot.name = side > 0 ? 'Left_Hip_Pivot' : 'Right_Hip_Pivot';
      hipPivot.position.set(side * 0.74, 2.02, 0.02);

      // --- Upper Segment: Thigh Group (attached to hipPivot) ---
      const thighGroup = new THREE.Group();
      thighGroup.name = 'Thigh_Group';

      // Rounded hip joint ball so lifting thigh high never reveals a gap
      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.60, 22, 16), M.denim);
      thighGroup.add(hipBall);

      // Chunky smooth denim thigh cylinder (0 down to -0.86)
      const thighMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.54, 0.86, 26, 2),
        M.denim
      );
      thighMesh.position.y = -0.43;
      thighGroup.add(thighMesh);

      // Rounded knee joint sphere at bottom of thigh (-0.84) for seamless backward bending
      const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.52, 22, 16), M.denim);
      kneeBall.position.y = -0.84;
      thighGroup.add(kneeBall);

      // Brown leather reinforced knee patch + dark stitching rim on front of knee
      const kneePatch = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.12), M.leather);
      kneePatch.position.set(side * 0.04, -0.78, 0.50);
      kneePatch.rotation.y = side * 0.14;
      const patchRim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.06), M.leatherDark);
      patchRim.position.set(side * 0.04, -0.78, 0.46);
      patchRim.rotation.y = side * 0.14;
      thighGroup.add(kneePatch, patchRim);

      hipPivot.add(thighGroup);

      // --- Lower Segment: kneePivot (at bottom of thigh, bends strictly backward: rotation.x >= 0) ---
      const kneePivot = new THREE.Group();
      kneePivot.name = side > 0 ? 'Left_Knee_Pivot' : 'Right_Knee_Pivot';
      kneePivot.position.set(0, -0.84, 0);

      // Chunky denim calf cylinder (0 down to -0.72)
      const calfMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.53, 0.49, 0.74, 26, 2),
        M.denim
      );
      calfMesh.position.y = -0.35;
      kneePivot.add(calfMesh);

      // Slight baggy denim cuff roll right above boot
      const cuffRoll = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.085, 14, 26), M.denim);
      cuffRoll.rotation.x = Math.PI / 2;
      cuffRoll.position.y = -0.64;
      kneePivot.add(cuffRoll);

      // Two fluorescent yellow-green safety reflective bands (#d9f99d) + silver strip on lower calf
      for (const yOff of [-0.40, -0.56]) {
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.525, 0.515, 0.082, 26, 1, true),
          M.hiVis
        );
        band.position.y = yOff;
        kneePivot.add(band);
      }
      const silverBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.522, 0.518, 0.052, 26, 1, true),
        M.hiVisSilver
      );
      silverBand.position.y = -0.48;
      kneePivot.add(silverBand);

      // --- Heavy Brown Leather Work Boot (attached to kneePivot so boot swings with calf!) ---
      // Sole bottom rests cleanly at world Y = 2.02 - 0.84 - 0.86 - 0.32 = 0.00!
      const boot = new THREE.Group();
      boot.position.set(0, -0.86, 0.16);
      boot.rotation.y = side * -0.14;

      const soleMain = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.42, 0.66, 12, 20),
        M.bootSole
      );
      soleMain.rotation.x = Math.PI / 2;
      soleMain.scale.set(1.06, 1.0, 0.36);
      soleMain.position.set(0, -0.17, 0.08);
      boot.add(soleMain);

      const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.43, 0.52, 24), M.leather);
      ankle.position.set(0, 0.08, -0.14);
      boot.add(ankle);

      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 18), M.leather);
      toeCap.scale.set(1.02, 0.72, 1.24);
      toeCap.position.set(0, 0.02, 0.24);
      boot.add(toeCap);

      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.22), M.leatherDark);
      strap.position.set(0, 0.20, 0.10);
      strap.rotation.x = 0.28;
      boot.add(strap);

      const bootBuckle = new THREE.Group();
      bootBuckle.position.set(0, 0.24, 0.21);
      bootBuckle.rotation.x = 0.32;
      const bbOuter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.06), M.brass);
      const bbInner = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.075), M.leatherDark);
      bootBuckle.add(bbOuter, bbInner);
      boot.add(bootBuckle);

      kneePivot.add(boot);
      hipPivot.add(kneePivot);
      addShadow(hipPivot);
      return { hip: hipPivot, knee: kneePivot };
    };

    const leftLegJoints = buildLeg(1);   // +X (viewer's right)
    const rightLegJoints = buildLeg(-1); // -X (viewer's left)
    this.parts.leftLeg = leftLegJoints.hip;
    this.parts.leftKnee = leftLegJoints.knee;
    this.parts.rightLeg = rightLegJoints.hip;
    this.parts.rightKnee = rightLegJoints.knee;
    this.visualRoot.add(this.parts.leftLeg, this.parts.rightLeg);

    // =========================================================================
    // 2. MASSIVE "KINGPIN" BARREL TORSO + DENIM OVERALLS + TOOL BELT
    //    Width > 2.8x head width (Head diam ~1.18, Upper Torso width ~3.65,
    //    plus massive deltoid arms spanning ~5.45!)
    // =========================================================================
    const torso = new THREE.Group();
    torso.position.set(0, 3.45, 0);
    this.parts.torso = torso;
    this.visualRoot.add(torso);

    // --- Huge Broad Red Knitted Barrel Upper Chest & Shoulders ---
    // Wide dome-shaped upper torso (inverted-triangle powerhouse silhouette)
    const upperBarrel = new THREE.Mesh(
      new THREE.SphereGeometry(1.78, 36, 28),
      M.sweater
    );
    upperBarrel.scale.set(1.16, 0.94, 0.84); // Width ~4.13 units across!
    upperBarrel.position.set(0, 0.48, -0.04);
    torso.add(upperBarrel);

    // Broad muscular trapezius / upper shoulder ridge (wraps right around sunken head)
    const shoulderYoke = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.86, 2.35, 16, 28),
      M.sweater
    );
    shoulderYoke.rotation.z = Math.PI / 2;
    shoulderYoke.scale.set(1.0, 1.0, 0.96);
    shoulderYoke.position.set(0, 1.18, -0.06);
    torso.add(shoulderYoke);

    // --- Blue Denim Overalls Lower Pelvis / Belly + Front Bib ---
    // Rounded denim belly & hip seat covering bottom half of torso
    const overallLower = new THREE.Mesh(
      new THREE.SphereGeometry(1.66, 36, 26),
      M.denim
    );
    overallLower.scale.set(0.99, 0.88, 0.86);
    overallLower.position.set(0, -0.68, 0.02);
    torso.add(overallLower);

    // Overall waist cylinder bridging belly to front bib cleanly
    const overallMid = new THREE.Mesh(
      new THREE.CylinderGeometry(1.64, 1.62, 0.95, 32),
      M.denim
    );
    overallMid.scale.set(1.0, 1.0, 0.86);
    overallMid.position.set(0, -0.35, 0.03);
    torso.add(overallMid);

    // Curved Front Denim Bib Panel (hugging the front barrel chest)
    const bibGroup = new THREE.Group();
    torso.add(bibGroup);

    const bibGeo = new THREE.CylinderGeometry(
      1.66,
      1.68,
      1.28,
      28,
      4,
      false,
      -0.66,
      1.32
    );
    const bibMesh = new THREE.Mesh(bibGeo, M.denim);
    bibMesh.scale.set(1.0, 1.0, 0.88);
    bibMesh.position.set(0, 0.44, 0.08);
    bibGroup.add(bibMesh);

    // Solid curved backing cap for bib thickness
    const bibFill = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 1.24, 0.35),
      M.denim
    );
    bibFill.position.set(0, 0.44, 1.28);
    bibGroup.add(bibFill);

    // --- Double-Layered Bib Chest Pocket + Red Pen (viewer left) & Silver Pen (viewer right) ---
    const pocketOuter = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.72, 0.16),
      M.denimPocket
    );
    pocketOuter.position.set(0, 0.36, 1.50);
    pocketOuter.rotation.x = -0.06;
    bibGroup.add(pocketOuter);

    const pocketInner = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.52, 0.16),
      M.denim
    );
    pocketInner.position.set(0, 0.30, 1.56);
    pocketInner.rotation.x = -0.06;
    bibGroup.add(pocketInner);

    // Gold stitch accent trim lines on pocket
    const stitchTop = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.03, 0.03), M.stitchGold);
    stitchTop.position.set(0, 0.70, 1.59);
    const stitchMid = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.03, 0.03), M.stitchGold);
    stitchMid.position.set(0, 0.54, 1.64);
    bibGroup.add(stitchTop, stitchMid);

    // Red Pen tucked on left side of bib pocket (-X = viewer's left, matching reference)
    const redPen = new THREE.Group();
    redPen.position.set(-0.42, 0.74, 1.57);
    redPen.rotation.z = 0.05;
    const rpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.44, 14), M.redPlastic);
    const rpCap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.14, 14), M.redPlastic);
    rpCap.position.y = 0.18;
    const rpClip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.24, 0.05), M.steel);
    rpClip.position.set(0, 0.08, 0.065);
    redPen.add(rpBody, rpCap, rpClip);
    bibGroup.add(redPen);

    // Silver Metal Pen tucked on right side of bib pocket (+X = viewer's right, matching reference)
    const silverPen = new THREE.Group();
    silverPen.position.set(0.42, 0.74, 1.57);
    silverPen.rotation.z = -0.04;
    const spBody = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.46, 14), M.steel);
    const spClick = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.045, 0.10, 14), M.steel);
    spClick.position.y = 0.26;
    const spClip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.26, 0.05), M.steel);
    spClip.position.set(0, 0.08, 0.065);
    silverPen.add(spBody, spClick, spClip);
    bibGroup.add(silverPen);

    // --- Two Wide Denim Shoulder Straps + Brass Square Buckles & Round Buttons ---
    for (const side of [-1, 1]) {
      const strapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.90, 0.96, 1.42),
        new THREE.Vector3(side * 1.12, 1.62, 1.12),
        new THREE.Vector3(side * 1.16, 2.02, -0.04),
        new THREE.Vector3(side * 1.04, 1.64, -1.10),
        new THREE.Vector3(side * 0.86, 0.35, -1.42),
      ]);
      const strapGeo = new THREE.TubeGeometry(strapCurve, 28, 0.17, 12, false);
      const strapMesh = new THREE.Mesh(strapGeo, M.denim);
      strapMesh.scale.set(1.22, 1.0, 0.95);
      torso.add(strapMesh);

      // Brass square overall buckle loop at front bib top
      const buckle = new THREE.Group();
      buckle.position.set(side * 0.92, 1.04, 1.44);
      buckle.rotation.y = side * 0.42;
      buckle.rotation.x = -0.18;

      const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.065), M.brass);
      bTop.position.y = 0.15;
      const bBot = bTop.clone();
      bBot.position.y = -0.15;
      const bL = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.36, 0.065), M.brass);
      bL.position.x = -0.18;
      const bR = bL.clone();
      bR.position.x = 0.18;
      buckle.add(bTop, bBot, bL, bR);

      // Chunky round brass overall button right below the square loop
      const button = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.09, 20), M.brass);
      button.rotation.x = Math.PI / 2;
      button.position.set(0, -0.22, 0.03);
      buckle.add(button);

      torso.add(buckle);
    }

    // --- Back Denim Panel + Compact Photonic Pack Glow Strip (for carrying indicator) ---
    const backPack = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.1, 0.46), M.leatherDark);
    backPack.position.set(0, 0.25, -1.52);
    torso.add(backPack);
    const packBrassFrame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.16, 0.48), M.brass);
    packBrassFrame.position.set(0, 0.72, -1.52);
    torso.add(packBrassFrame);
    const packStrip = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.20, 0.08), M.packGlow);
    packStrip.position.set(0, 0.32, -1.76);
    torso.add(packStrip);

    // =========================================================================
    // 3. HEAVY BROWN LEATHER TOOL BELT, BIG GOLD BUCKLE, BRASS VERNIER CALIPER
    //    AND DUAL LEATHER TOOL POUCHES
    // =========================================================================
    const beltGroup = new THREE.Group();
    beltGroup.position.set(0, -0.70, 0.04);
    torso.add(beltGroup);

    // Thick brown leather belt wrapping the waist
    const beltBand = new THREE.Mesh(
      new THREE.CylinderGeometry(1.69, 1.71, 0.42, 36),
      M.leather
    );
    beltBand.scale.set(1.0, 1.0, 0.87);
    beltGroup.add(beltBand);

    // Leather belt keeper loops
    for (const ang of [-0.55, 0.55, -1.3, 1.3]) {
      const loop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.14), M.leatherDark);
      loop.position.set(Math.sin(ang) * 1.70, 0, Math.cos(ang) * 1.48);
      loop.rotation.y = ang;
      beltGroup.add(loop);
    }

    // Large chunky Gold Rectangular Belt Buckle at center front
    const mainBuckle = new THREE.Group();
    mainBuckle.position.set(0, 0, 1.54);
    const mbTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.11, 0.13), M.brass);
    mbTop.position.y = 0.25;
    const mbBot = mbTop.clone();
    mbBot.position.y = -0.25;
    const mbL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.60, 0.13), M.brass);
    mbL.position.x = -0.33;
    const mbR = mbL.clone();
    mbR.position.x = 0.33;
    const mbProng = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.08), M.brass);
    mbProng.position.set(-0.14, 0, 0.03);
    mainBuckle.add(mbTop, mbBot, mbL, mbR, mbProng);
    beltGroup.add(mainBuckle);

    // Small brass D-ring hanging on viewer's left of buckle
    const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 18), M.brass);
    dRing.position.set(-0.82, -0.26, 1.32);
    dRing.rotation.y = -0.45;
    beltGroup.add(dRing);

    // --- KEY EASTER EGG: Brass Vernier Caliper hanging on the right side of the belt! ---
    const caliper = new THREE.Group();
    caliper.name = 'Brass_Vernier_Caliper';
    caliper.position.set(0.84, 0.04, 1.36);
    caliper.rotation.y = 0.48;
    caliper.rotation.z = -0.06;

    // Main graduated brass beam
    const cBeam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.48, 0.05), M.caliperBrass);
    cBeam.position.set(0, -0.44, 0);
    caliper.add(cBeam);

    // Fixed upper outside jaw (beveled tapered jaw pointing left toward center buckle)
    const jawFixedOut = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.055), M.brass);
    jawFixedOut.position.set(-0.22, 0.24, 0);
    jawFixedOut.rotation.z = 0.10;
    caliper.add(jawFixedOut);

    // Fixed inside measuring ear (pointing right)
    const jawFixedIn = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.05), M.brass);
    jawFixedIn.position.set(0.14, 0.24, 0);
    jawFixedIn.rotation.z = -0.15;
    caliper.add(jawFixedIn);

    // Sliding Vernier carriage + second lower outside jaw + thumb lock screw
    const vernierSlider = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.30, 0.09), M.brass);
    vernierSlider.position.set(0, -0.04, 0.01);
    caliper.add(vernierSlider);

    const jawMoveOut = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.11, 0.055), M.brass);
    jawMoveOut.position.set(-0.21, 0.04, 0);
    jawMoveOut.rotation.z = -0.08;
    caliper.add(jawMoveOut);

    const jawMoveIn = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.08, 0.05), M.brass);
    jawMoveIn.position.set(0.14, 0.05, 0);
    jawMoveIn.rotation.z = 0.12;
    caliper.add(jawMoveIn);

    // Brass knurled locking thumb screw
    const lockScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 12), M.brass);
    lockScrew.rotation.z = Math.PI / 2;
    lockScrew.position.set(0.15, -0.14, 0.01);
    caliper.add(lockScrew);

    // Bottom depth gauge rod protruding from tail
    const depthRod = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.03), M.brass);
    depthRod.position.set(0, -1.25, 0);
    caliper.add(depthRod);

    this.parts.caliper = caliper;
    beltGroup.add(caliper);

    // --- Left & Right Leather Tool Pouches with Metal Tools ---
    // Viewer's left pouch (-X): Red-handled screwdriver + steel wrench + chisel
    const pouchL = new THREE.Group();
    pouchL.position.set(-1.54, -0.22, 0.56);
    pouchL.rotation.y = -1.15;

    const pLBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.38), M.leather);
    const pLFront = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.22), M.leatherDark);
    pLFront.position.set(0, -0.08, 0.16);
    pouchL.add(pLBody, pLFront);

    // Red-handle screwdriver sticking out
    const sdHandle = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.26, 8, 14), M.redPlastic);
    sdHandle.position.set(-0.16, 0.52, 0);
    const sdShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 10), M.steel);
    sdShaft.position.set(-0.16, 0.30, 0);
    // Steel wrench / flat bar beside it
    const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 0.045), M.steel);
    wrench.position.set(0.04, 0.44, 0.04);
    wrench.rotation.z = -0.12;
    const driver2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.38, 10), M.steel);
    driver2.position.set(0.19, 0.40, 0.02);
    pouchL.add(sdHandle, sdShaft, wrench, driver2);
    beltGroup.add(pouchL);

    // Viewer's right pouch (+X): Pliers + wooden screwdriver + metal socket tool + flap clasp
    const pouchR = new THREE.Group();
    pouchR.position.set(1.54, -0.22, 0.58);
    pouchR.rotation.y = 1.12;

    const pRBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.74, 0.40), M.leather);
    const pRFlap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.30, 0.24), M.leatherDark);
    pRFlap.position.set(0, 0.14, 0.16);
    const pRClasp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.08), M.brass);
    pRClasp.position.set(0, -0.02, 0.29);
    pouchR.add(pRBody, pRFlap, pRClasp);

    // Needle-nose pliers jaws peeking out
    const plierL = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.36, 10), M.steel);
    plierL.position.set(-0.22, 0.46, 0);
    plierL.rotation.z = 0.16;
    const plierR = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.36, 10), M.steel);
    plierR.position.set(-0.14, 0.46, 0);
    plierR.rotation.z = -0.16;
    // Wooden/brass handle screwdriver
    const woodDriver = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 8, 14), M.stitchGold);
    woodDriver.position.set(0.04, 0.52, -0.02);
    // Silver flashlight / hex driver
    const hexTool = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.36, 14), M.steel);
    hexTool.position.set(0.24, 0.46, 0);
    pouchR.add(plierL, plierR, woodDriver, hexTool);
    beltGroup.add(pouchR);

    // =========================================================================
    // 4. MASSIVE MUSCULAR ARMS + WHITE FUR CUFFS + SANTA PATCH + GIANT GLOVES
    // =========================================================================
    const buildArm = (side) => {
      // side = +1 is Santa's LEFT arm (viewer's right, carries "SANTA" patch)
      // side = -1 is Santa's RIGHT arm (viewer's left)
      const pivot = new THREE.Group();
      pivot.position.set(side * 1.94, 0.92, -0.04);

      // Massive rounded deltoid shoulder cap
      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.78, 28, 22), M.sweater);
      deltoid.scale.set(1.02, 1.08, 0.96);
      pivot.add(deltoid);

      // Thick Capsule upper arm angled slightly outward
      const upperArm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.62, 0.88, 16, 26),
        M.sweater
      );
      upperArm.position.set(side * 0.28, -0.72, 0.04);
      upperArm.rotation.z = side * 0.24;
      pivot.add(upperArm);

      // "SANTA" Arm Patch on outer face of left arm (+X, viewer's right)
      if (side === 1) {
        const patchGeo = new THREE.CylinderGeometry(
          0.64,
          0.64,
          0.44,
          20,
          1,
          true,
          Math.PI * 0.24,
          Math.PI * 0.52
        );
        const patchMesh = new THREE.Mesh(patchGeo, M.santaPatch);
        patchMesh.position.set(0.32, -0.58, 0.04);
        patchMesh.rotation.z = 0.24;
        pivot.add(patchMesh);
      }

      // Thick muscular forearm hanging powerfully down
      const forearm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.54, 0.62, 16, 24),
        M.sweater
      );
      forearm.position.set(side * 0.52, -1.48, 0.14);
      forearm.rotation.z = side * 0.06;
      forearm.rotation.x = -0.10;
      pivot.add(forearm);

      // Plush fluffy white wool fur cuff ring at the wrist (overlapping smooth puffs)
      const cuffGroup = new THREE.Group();
      cuffGroup.position.set(side * 0.55, -1.86, 0.18);
      const cuffCore = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.19, 14, 28), M.furWhite);
      cuffCore.rotation.x = Math.PI / 2;
      cuffGroup.add(cuffCore);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18 + (i % 2) * 0.03, 14, 12), M.furWhite);
        puff.position.set(Math.cos(a) * 0.50, (i % 2 ? 0.04 : -0.04), Math.sin(a) * 0.50);
        cuffGroup.add(puff);
      }
      pivot.add(cuffGroup);

      // --- Oversized Heavy Brown Leather Work Glove (with opposable thumb & 4 fingers) ---
      const glove = new THREE.Group();
      glove.position.set(side * 0.56, -2.18, 0.22);
      glove.rotation.z = side * -0.08;

      // Flared leather gauntlet cuff
      const gauntlet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.50, 0.44, 0.46, 24),
        M.leather
      );
      gauntlet.position.y = 0.06;
      glove.add(gauntlet);

      // Stitched leather wrist cuff seam
      const seam = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 10, 22), M.leatherDark);
      seam.rotation.x = Math.PI / 2;
      seam.position.y = -0.14;
      glove.add(seam);

      // Chunky palm & back-of-hand pad
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), M.leather);
      palm.scale.set(0.95, 1.05, 0.72);
      palm.position.set(0, -0.34, 0.02);
      glove.add(palm);

      const knucklePad = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.14), M.leatherDark);
      knucklePad.position.set(side * 0.04, -0.34, 0.28);
      glove.add(knucklePad);

      // Four thick curled leather fingers
      for (let f = 0; f < 4; f++) {
        const zOff = 0.18 - f * 0.13;
        const fLen = f === 1 || f === 2 ? 0.34 : 0.27;
        const finger = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.115, fLen, 10, 14),
          M.leather
        );
        finger.position.set(-side * 0.06, -0.78, zOff);
        finger.rotation.z = -side * 0.26;
        glove.add(finger);
      }

      // Distinct Opposable Thumb pointing inward & slightly forward
      const thumb = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.135, 0.30, 10, 14),
        M.leather
      );
      thumb.position.set(-side * 0.42, -0.52, 0.20);
      thumb.rotation.z = -side * 0.68;
      thumb.rotation.x = 0.25;
      glove.add(thumb);

      pivot.add(glove);
      return addShadow(pivot);
    };

    this.parts.leftArm = buildArm(1);   // +X (viewer's right, SANTA patch)
    this.parts.rightArm = buildArm(-1); // -X (viewer's left)
    torso.add(this.parts.leftArm, this.parts.rightArm);

    // =========================================================================
    // 5. TINY SUNKEN HEAD (NO NECK!), JOYFUL FACE, GOLD GLASSES, BILLOWING
    //    WHITE BEARD, BENT SANTA HAT & BRASS STEAMPUNK GOGGLES + LOUPE
    // =========================================================================
    const headGroup = new THREE.Group();
    // Sunk directly into the top middle of the broad red shoulders (no neck!), forward enough so beard drapes over chest
    headGroup.position.set(0, 1.76, 0.72);
    this.parts.head = headGroup;
    torso.add(headGroup);

    // Small smooth head sphere (diam ~1.14 vs shoulder width >3.6 -> >3.1x ratio!)
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.57, 32, 26), M.skin);
    headMesh.scale.set(1.02, 1.04, 0.98);
    headGroup.add(headMesh);

    // Small ears on sides
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 14), M.skin);
      ear.scale.set(0.65, 1.0, 0.8);
      ear.position.set(side * 0.56, 0.02, -0.02);
      headGroup.add(ear);
    }

    // Rosy plump cheeks
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), M.cheek);
      cheek.scale.set(1.1, 0.82, 0.65);
      cheek.position.set(side * 0.29, -0.04, 0.47);
      headGroup.add(cheek);
    }

    // Small cute round red nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), M.nose);
    nose.scale.set(1.18, 0.92, 0.98);
    nose.position.set(0, -0.02, 0.58);
    headGroup.add(nose);

    // Tiny happy squinted smiling crescent eyes (^ ^) + fluffy white eyebrows
    for (const side of [-1, 1]) {
      const eyeArc = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.020, 10, 18, Math.PI),
        M.eyeBlack
      );
      eyeArc.position.set(side * 0.19, 0.11, 0.525);
      eyeArc.rotation.z = side * -0.08;
      headGroup.add(eyeArc);

      // Fluffy curved white eyebrow
      const brow = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.042, 0.13, 8, 12),
        M.beardWhite
      );
      brow.rotation.z = Math.PI / 2 + side * -0.18;
      brow.position.set(side * 0.20, 0.24, 0.52);
      headGroup.add(brow);
    }

    // --- Delicate Gold Round Wire-Frame Glasses on Bridge of Nose ---
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.06, 0.56);
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.014, 12, 26), M.brass);
      rim.position.set(side * 0.19, 0, 0.02);
      rim.rotation.y = side * -0.18;
      glassesGroup.add(rim);

      // Thin gold temple arm going back to ear
      const temple = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.52, 8), M.brass);
      temple.rotation.x = Math.PI / 2;
      temple.position.set(side * 0.34, 0.01, -0.22);
      temple.rotation.y = side * -0.32;
      glassesGroup.add(temple);
    }
    const gBridge = new THREE.Mesh(
      new THREE.TorusGeometry(0.07, 0.013, 10, 16, Math.PI),
      M.brass
    );
    gBridge.position.set(0, 0.02, 0.04);
    glassesGroup.add(gBridge);
    headGroup.add(glassesGroup);

    // --- Wide Open Laughing Mouth (dark crimson interior + rosy tongue + smile arc) ---
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.26, 0.49);

    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 22, 16),
      M.mouthDark
    );
    mouthCavity.scale.set(1.22, 0.82, 0.58);
    mouthGroup.add(mouthCavity);

    const tongueMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 18, 14),
      M.tongue
    );
    tongueMesh.scale.set(1.15, 0.55, 0.65);
    tongueMesh.position.set(0, -0.09, 0.06);
    mouthGroup.add(tongueMesh);

    const lowerLip = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.042, 12, 22, Math.PI),
      M.cheek
    );
    lowerLip.rotation.z = Math.PI;
    lowerLip.position.set(0, -0.05, 0.09);
    mouthGroup.add(lowerLip);

    headGroup.add(mouthGroup);

    // --- Luxurious Curled Mustache & Billowing Layered V-Shaped White Beard ---
    const beardGroup = new THREE.Group();
    headGroup.add(beardGroup);

    // Swept curled mustache wings flanking nose & above laughing mouth
    for (const side of [-1, 1]) {
      const mCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.03, -0.11, 0.61),
        new THREE.Vector3(side * 0.24, -0.16, 0.62),
        new THREE.Vector3(side * 0.45, -0.13, 0.52),
        new THREE.Vector3(side * 0.56, -0.04, 0.42),
      ]);
      const mWing = new THREE.Mesh(new THREE.TubeGeometry(mCurve, 18, 0.11, 14, false), M.beardWhite);
      beardGroup.add(mWing);

      const mTip = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), M.beardWhite);
      mTip.position.set(side * 0.56, -0.04, 0.42);
      beardGroup.add(mTip);
    }

    // Thick billowing V-shaped wavy white beard cascading smoothly OVER the upper barrel chest
    const beardPuffs = [
      // Sideburn / upper cheek cascades
      [-0.56, -0.26, 0.42, 0.28, 0.34, 0.24],
      [0.56, -0.26, 0.42, 0.28, 0.34, 0.24],
      [-0.72, -0.54, 0.56, 0.34, 0.42, 0.28],
      [0.72, -0.54, 0.56, 0.34, 0.42, 0.28],
      // Full plush mid-beard body below laughing mouth
      [-0.44, -0.66, 0.68, 0.38, 0.44, 0.34],
      [0.44, -0.66, 0.68, 0.38, 0.44, 0.34],
      [0.0, -0.68, 0.74, 0.42, 0.42, 0.34],
      // Lower cascading V-taper waves resting proudly over upper red chest & bib top
      [-0.54, -0.96, 0.72, 0.32, 0.42, 0.28],
      [0.54, -0.96, 0.72, 0.32, 0.42, 0.28],
      [-0.24, -1.06, 0.82, 0.34, 0.44, 0.30],
      [0.24, -1.06, 0.82, 0.34, 0.44, 0.30],
      // Central wavy beard tip
      [0.0, -1.22, 0.86, 0.32, 0.40, 0.28],
    ];
    for (const [bx, by, bz, sx, sy, sz] of beardPuffs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), M.beardWhite);
      puff.position.set(bx, by, bz);
      puff.scale.set(sx, sy, sz);
      beardGroup.add(puff);
    }

    // Soft sculpted pointed curl tips along the bottom V-edge of the beard
    for (const [tx, ty, tz, rz] of [
      [-0.52, -1.28, 0.74, -0.22],
      [-0.22, -1.42, 0.84, -0.08],
      [0.0, -1.52, 0.88, 0.04],
      [0.24, -1.42, 0.84, 0.10],
      [0.52, -1.26, 0.74, 0.24],
    ]) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 16), M.beardWhite);
      tip.position.set(tx, ty, tz);
      tip.rotation.x = Math.PI + 0.12;
      tip.rotation.z = rz;
      beardGroup.add(tip);
    }

    // --- Bent Red Santa Hat + Plush White Brim + Brass Steampunk Goggles + Loupe ---
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.34, -0.02);
    this.parts.hat = hatGroup;
    headGroup.add(hatGroup);

    // Plush white fur brim around brow
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.145, 16, 32), M.furWhite);
    hatBrim.rotation.x = Math.PI / 2;
    hatGroup.add(hatBrim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), M.furWhite);
      puff.position.set(Math.cos(a) * 0.56, (i % 2 ? 0.03 : -0.02), Math.sin(a) * 0.56);
      hatGroup.add(puff);
    }

    // Curved drooping red Santa hat cone leaning playfully to Santa's left (+X, viewer's right)
    const hatDome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 26, 20), M.hatRed);
    hatDome.scale.set(1.0, 0.92, 0.98);
    hatDome.position.set(0.02, 0.22, -0.02);
    hatGroup.add(hatDome);

    const hatCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.28, -0.02),
      new THREE.Vector3(0.28, 0.62, -0.06),
      new THREE.Vector3(0.66, 0.56, -0.08),
      new THREE.Vector3(0.92, 0.12, -0.04),
    ]);
    // Tapered segmented curved hat tail
    const hatSegs = 12;
    for (let i = 0; i < hatSegs; i++) {
      const t0 = i / hatSegs;
      const t1 = (i + 1) / hatSegs;
      const p0 = hatCurve.getPoint(t0);
      const p1 = hatCurve.getPoint(t1);
      const r0 = THREE.MathUtils.lerp(0.46, 0.11, t0);
      const r1 = THREE.MathUtils.lerp(0.46, 0.11, t1);
      const segLen = p0.distanceTo(p1);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, segLen * 1.15, 20), M.hatRed);
      seg.position.copy(p0).add(p1).multiplyScalar(0.5);
      seg.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        p1.clone().sub(p0).normalize()
      );
      hatGroup.add(seg);
    }

    // Fluffy white pom-pom hanging at the bent hat tip
    const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), M.furWhite);
    pomPom.position.set(0.98, 0.02, -0.02);
    this.parts.pomPom = pomPom;
    hatGroup.add(pomPom);

    // --- Brass Steampunk Double-Circle Goggles on Hat Brim + Magnifier Loupe ---
    const goggles = new THREE.Group();
    goggles.name = 'Brass_Steampunk_Goggles';
    goggles.position.set(0, 0.25, 0.44);
    goggles.rotation.x = -0.22;
    hatGroup.add(goggles);

    // Brown leather goggle strap hugging around the hat
    const goggleStrap = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.055, 12, 32),
      M.leatherDark
    );
    goggleStrap.rotation.x = Math.PI / 2;
    goggleStrap.position.set(0, -0.02, -0.42);
    goggles.add(goggleStrap);

    // Twin machined brass goggle cups + deep blue-grey reflective glass lenses
    for (const side of [-1, 1]) {
      const cup = new THREE.Group();
      cup.position.set(side * 0.24, 0, 0.08);
      cup.rotation.y = side * 0.22;

      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.185, 0.195, 0.18, 24),
        M.brass
      );
      barrel.rotation.x = Math.PI / 2;
      cup.add(barrel);

      const bezel = new THREE.Mesh(
        new THREE.TorusGeometry(0.175, 0.032, 12, 26),
        M.brass
      );
      bezel.position.z = 0.09;
      cup.add(bezel);

      // Slightly domed reflective dark blue-grey glass lens
      const lens = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 20, 14),
        M.goggleLens
      );
      lens.scale.set(1, 1, 0.35);
      lens.position.z = 0.075;
      cup.add(lens);

      goggles.add(cup);
    }

    // Center leather/brass nose bridge between goggle cups
    const goggleBridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), M.leatherDark);
    goggleBridge.position.set(0, 0, 0.11);
    const bridgeRivet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.10, 10), M.brass);
    bridgeRivet.rotation.x = Math.PI / 2;
    bridgeRivet.position.set(0, 0, 0.11);
    goggles.add(goggleBridge, bridgeRivet);

    // Hinged Brass Single-Eye Precision Magnifier Loupe Ring mounted on upper-right (Santa's right = -X)
    const loupe = new THREE.Group();
    loupe.position.set(-0.34, 0.24, 0.08);
    loupe.rotation.z = 0.42;
    loupe.rotation.y = -0.35;

    const loupeArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), M.brass);
    loupeArm.position.y = -0.09;
    const loupeRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 12, 24), M.brass);
    loupeRing.position.y = 0.07;
    const loupeGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.10, 0.10, 0.015, 18),
      M.goggleLens
    );
    loupeGlass.rotation.x = Math.PI / 2;
    loupeGlass.position.y = 0.07;
    loupe.add(loupeArm, loupeRing, loupeGlass);
    goggles.add(loupe);

    addShadow(torso);

    // Lightweight Manga Inverted-Hull Outlines (1.025x BackSide deep slate ink #1e293b)
    // Skip delicate face details, glowing strips, lenses & arm patch decal so features remain crisp
    const outlineMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      side: THREE.BackSide,
    });
    const skipMats = new Set([
      M.eyeBlack,
      M.santaPatch,
      M.hiVis,
      M.hiVisSilver,
      M.packGlow,
      M.goggleLens,
      M.mouthDark,
      M.tongue,
      M.stitchGold,
      M.cheek,
    ]);
    const outlineTargets = [];
    this.visualRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry || skipMats.has(obj.material)) return;
      if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
      if (obj.geometry.boundingSphere.radius < 0.16) return;
      outlineTargets.push(obj);
    });
    for (const mesh of outlineTargets) {
      const hull = new THREE.Mesh(mesh.geometry, outlineMat);
      hull.scale.setScalar(1.025);
      hull.castShadow = false;
      hull.receiveShadow = false;
      mesh.add(hull);
    }
  }

  _buildSpeedFX() {
    // 1) Pooled Snow-Dust Trail & Heavy Landing Spray Particles (zero per-frame allocation)
    const count = 180;
    const positions = new Float32Array(count * 3);
    this.snowParticles = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -999;
      positions[i * 3 + 2] = 0;
      this.snowParticles.push({ age: 10, maxAge: 0.7, vx: 0, vy: 0, vz: 0 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 0.85,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    this.snowTrailPoints = new THREE.Points(geo, mat);
    this.snowTrailPoints.frustumCulled = false;
    this.scene.add(this.snowTrailPoints);
    this.snowCursor = 0;

    // 2) Pooled Expanding Shockwave Rings (ground-slam white wave & double-jump cyan burst)
    this.shockRings = [];
    const ringGeo = new THREE.RingGeometry(0.65, 1.15, 32);
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(ringGeo, rMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.shockRings.push({ mesh, age: 10, maxAge: 0.45, maxScale: 9.0 });
    }
    this.ringCursor = 0;

    // 3) Semi-Transparent Cyan-White Slipstream Wind Streaks flanking Santa during Shift-Sprint
    this.windStreaksGroup = new THREE.Group();
    this.windStreaks = [];
    const streakGeo = new THREE.PlaneGeometry(0.14, 5.2);
    streakGeo.rotateX(Math.PI / 2);
    const streakOffsets = [
      [-2.5, 4.8, -1.6],
      [2.5, 4.8, -1.6],
      [-2.9, 3.1, -2.0],
      [2.9, 3.1, -2.0],
      [-1.7, 6.2, -1.8],
      [1.7, 6.2, -1.8],
    ];
    for (let i = 0; i < streakOffsets.length; i++) {
      const [sx, sy, sz] = streakOffsets[i];
      const sMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xe0f2fe : 0x67e8f9,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ribbon = new THREE.Mesh(streakGeo, sMat);
      ribbon.position.set(sx, sy, sz);
      this.windStreaksGroup.add(ribbon);
      this.windStreaks.push({ mesh: ribbon, baseZ: sz, phase: i * 1.1 });
    }
    this.visualRoot.add(this.windStreaksGroup);
  }

  _emitSnowParticle(x, y, z, vx, vy, vz, maxAge = 0.65) {
    const idx = this.snowCursor;
    this.snowCursor = (this.snowCursor + 1) % this.snowParticles.length;
    const p = this.snowParticles[idx];
    p.age = 0;
    p.maxAge = maxAge;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    const attr = this.snowTrailPoints.geometry.getAttribute('position');
    attr.setXYZ(idx, x, y, z);
    attr.needsUpdate = true;
  }

  _spawnShockRing(x, y, z, colorHex = 0xffffff, maxScale = 9.5, maxAge = 0.45) {
    const r = this.shockRings[this.ringCursor];
    this.ringCursor = (this.ringCursor + 1) % this.shockRings.length;
    r.age = 0;
    r.maxAge = maxAge;
    r.maxScale = maxScale;
    r.mesh.material.color.setHex(colorHex);
    r.mesh.material.opacity = 0.9;
    r.mesh.position.set(x, y + 0.16, z);
    r.mesh.scale.setScalar(0.8);
    r.mesh.visible = true;
  }

  _spawnLandingImpact(x, y, z, strength) {
    this._spawnShockRing(x, y, z, 0xf8fafc, 7.5 + strength * 4.5, 0.48);
    // Burst of heavy snow-spray particles exploding outward from boots
    const burstCount = 30;
    for (let i = 0; i < burstCount; i++) {
      const a = (i / burstCount) * Math.PI * 2 + Math.random() * 0.25;
      const spd = (9 + Math.random() * 14) * (0.75 + strength * 0.45);
      this._emitSnowParticle(
        x + Math.cos(a) * 1.2,
        y + 0.25,
        z + Math.sin(a) * 1.2,
        Math.cos(a) * spd,
        6 + Math.random() * 11,
        Math.sin(a) * spd,
        0.55 + Math.random() * 0.35
      );
    }
  }

  _buildStarFlightFX() {
    // 1) Cyan (#38bdf8) + Warm Gold (#facc15) additive stardust trail (1 draw call, zero GC)
    const count = 72;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cCyan = new THREE.Color(0x38bdf8);
    const cGold = new THREE.Color(0xfacc15);
    this.starParticles = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -999;
      positions[i * 3 + 2] = 0;
      const col = i % 2 === 0 ? cCyan : cGold;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
      this.starParticles.push({ age: 10, maxAge: 0.75, vx: 0, vy: 0, vz: 0 });
    }
    // Procedural 4-pointed crisp twinkling star sprite texture (zero external image!)
    const sc = document.createElement('canvas');
    sc.width = 64;
    sc.height = 64;
    const sctx = sc.getContext('2d');
    const rg = sctx.createRadialGradient(32, 32, 2, 32, 32, 28);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.35, 'rgba(255,255,255,0.65)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = rg;
    sctx.fillRect(0, 0, 64, 64);
    sctx.fillStyle = '#ffffff';
    sctx.beginPath();
    sctx.moveTo(32, 2); sctx.lineTo(37, 27); sctx.lineTo(62, 32);
    sctx.lineTo(37, 37); sctx.lineTo(32, 62); sctx.lineTo(27, 37);
    sctx.lineTo(2, 32); sctx.lineTo(27, 27); sctx.closePath();
    sctx.fill();
    const starTex = new THREE.CanvasTexture(sc);
    starTex.colorSpace = THREE.SRGBColorSpace;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 1.45,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.starTrailPoints = new THREE.Points(geo, mat);
    this.starTrailPoints.frustumCulled = false;
    this.scene.add(this.starTrailPoints);
    this.starParticleCursor = 0;

    // 2) Subtle glowing photonic flight ring beneath Santa's boots (hidden when starFlightTimer === 0)
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.starAuraMat = auraMat;
    this.starAuraRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.75, 24), auraMat);
    this.starAuraRing.rotation.x = -Math.PI / 2;
    this.starAuraRing.position.y = 0.22;
    this.starAuraRing.visible = false;
    this.group.add(this.starAuraRing);
  }

  _emitStarParticle(x, y, z, vx, vy, vz, maxAge = 0.72) {
    const idx = this.starParticleCursor;
    this.starParticleCursor = (this.starParticleCursor + 1) % this.starParticles.length;
    const p = this.starParticles[idx];
    p.age = 0;
    p.maxAge = maxAge;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    const attr = this.starTrailPoints.geometry.getAttribute('position');
    attr.setXYZ(idx, x, y, z);
    attr.needsUpdate = true;
  }

  activateStarFlight(duration = 12.0) {
    this.starFlightTimer = duration;
    this.starSoftLanding = false;
    this.isGrounded = false;
    this.jumpCount = 0;
    this.velocity.y = Math.max(this.velocity.y, 16);
    this._spawnShockRing(this.position.x, this.position.y + 0.5, this.position.z, 0xfacc15, 9.0, 0.52);
    this._spawnShockRing(this.position.x, this.position.y + 1.0, this.position.z, 0x38bdf8, 7.2, 0.44);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      this._emitStarParticle(
        this.position.x + Math.cos(a) * 1.2,
        this.position.y + 1.8 + Math.random() * 1.4,
        this.position.z + Math.sin(a) * 1.2,
        Math.cos(a) * (8 + Math.random() * 7),
        3 + Math.random() * 7,
        Math.sin(a) * (8 + Math.random() * 7),
        0.75 + Math.random() * 0.3
      );
    }
  }

  clearStarFlight() {
    this.starFlightTimer = 0;
    this.starSoftLanding = false;
    if (this.starAuraRing) this.starAuraRing.visible = false;
  }

  _bindEvents() {
    const setKey = (code, down) => {
      if (code === 'KeyW' || code === 'ArrowUp') this.keys.forward = down;
      if (code === 'KeyS' || code === 'ArrowDown') this.keys.backward = down;
      if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = down;
      if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = down;
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.keys.sprint = down;
      if (code === 'Space') this.keys.jump = down;
    };

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        if (document.activeElement === document.body) e.preventDefault();
        if (!e.repeat) this.jumpQueued = true;
      }
      setKey(e.code, true);
    });
    window.addEventListener('keyup', (e) => setKey(e.code, false));
    window.addEventListener('blur', () => {
      this.keys.forward = this.keys.backward = this.keys.left = this.keys.right = this.keys.sprint = this.keys.jump = false;
      this.jumpQueued = false;
    });
  }

  setCarryingGlow(hasUnassembledParts, elapsed) {
    if (hasUnassembledParts) {
      this.packGlowMat.emissiveIntensity = 1.25 + Math.sin(elapsed * 5) * 0.5;
    } else {
      this.packGlowMat.emissiveIntensity = 0.0;
    }
  }

  teleport(x, y, z, yaw = Math.PI) {
    this.position.set(x, y, z);
    this.velocity.set(0, 0, 0);
    this.isGrounded = true;
    this.jumpCount = 0;
    this.jumpQueued = false;
    this.facingYaw = yaw;
    this.group.rotation.y = yaw;
  }

  update(dt, cameraYaw, resolveCollision, getGroundHeight = null) {
    const moveDir = new THREE.Vector3();
    const isStarFlying = this.starFlightTimer > 0 && this.enabled;

    if (this.starFlightTimer > 0 && this.enabled) {
      this.starFlightTimer = Math.max(0, this.starFlightTimer - dt);
      if (this.starFlightTimer === 0) {
        // Gentle safe glide-landing transition once 12s Star Flight expires
        this.starSoftLanding = true;
      }
    }

    if (this.enabled) {
      const f = (this.keys.forward ? 1 : 0) - (this.keys.backward ? 1 : 0);
      const r = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);

      if (f !== 0 || r !== 0) {
        const forward = new THREE.Vector3(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
        const right = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
        moveDir.addScaledVector(forward, f).addScaledVector(right, r).normalize();
      }

      if (isStarFlying) {
        this.jumpQueued = false;
      } else if (this.jumpQueued) {
        // Edge-triggered Super Jump + Mid-Air Double Jump (Space) — 100% standard path
        this.jumpQueued = false;
        if (this.isGrounded) {
          this.velocity.y = this.jumpSpeed;
          this.isGrounded = false;
          this.jumpCount = 1;
          this._spawnShockRing(this.position.x, this.position.y, this.position.z, 0xe0f2fe, 5.2, 0.34);
          if (this.onJump) this.onJump();
        } else if (this.jumpCount < this.maxJumps) {
          this.velocity.y = this.doubleJumpSpeed;
          this.jumpCount = 2;
          // Crisp cyan-white mid-air double-jump burst ring!
          this._spawnShockRing(this.position.x, this.position.y, this.position.z, 0x38bdf8, 6.8, 0.38);
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2;
            this._emitSnowParticle(
              this.position.x + Math.cos(a) * 1.1,
              this.position.y + 0.3,
              this.position.z + Math.sin(a) * 1.1,
              Math.cos(a) * 11,
              -2 + Math.random() * 4,
              Math.sin(a) * 11,
              0.42
            );
          }
          if (this.onDoubleJump) this.onDoubleJump();
        }
      }
    } else {
      this.jumpQueued = false;
    }

    const wantsMove = moveDir.lengthSq() > 0;
    const sprinting = wantsMove && this.keys.sprint && this.enabled;
    const flySprintSpeed = 96;
    const flyBaseSpeed = 48;
    const targetSpeed = wantsMove
      ? isStarFlying
        ? sprinting
          ? flySprintSpeed
          : flyBaseSpeed
        : sprinting
        ? this.sprintSpeed
        : this.baseSpeed
      : 0;
    const targetVx = moveDir.x * targetSpeed;
    const targetVz = moveDir.z * targetSpeed;

    // Responsive Musou acceleration & air control
    const accel = isStarFlying ? 10.5 : this.isGrounded ? (sprinting ? 9.5 : 13.5) : 7.5;
    const blend = Math.min(1, accel * dt);
    this.velocity.x += (targetVx - this.velocity.x) * blend;
    this.velocity.z += (targetVz - this.velocity.z) * blend;

    // Vertical gravity (or isolated Photonic Star Flight lift/glide!)
    const prevVy = this.velocity.y;
    const wasGrounded = this.isGrounded;
    if (isStarFlying) {
      const targetVy = this.keys.jump ? 23.0 : -2.0; // Hold Space -> climb; release -> serene hover-glide
      this.velocity.y += (targetVy - this.velocity.y) * Math.min(1, 8.5 * dt);
    } else if (this.starSoftLanding) {
      // Safe soft-descent cap after Star Flight ends so player glides down safely
      this.velocity.y = Math.max(-18.0, this.velocity.y + this.gravity * 0.42 * dt);
    } else {
      this.velocity.y += this.gravity * dt;
    }

    // Integrate position
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    this.position.z += this.velocity.z * dt;

    // Flight altitude ceiling (keeps player soaring over peaks without getting lost in the sky)
    if (isStarFlying && this.position.y > 68) {
      this.position.y = 68;
      if (this.velocity.y > 0) this.velocity.y = 0;
    }

    // World & wall collisions (broad Kingpin shoulder radius)
    if (resolveCollision) {
      resolveCollision(this.position, 1.85);
    }

    // Smooth rolling terrain height lookup with downhill slope-hugging (zero micro-bouncing on hills!)
    const groundY = getGroundHeight ? getGroundHeight(this.position.x, this.position.z) : 0;
    const heightAboveGround = this.position.y - groundY;

    if (heightAboveGround <= 0) {
      const impactSpeed = -prevVy;
      const wasSoft = this.starSoftLanding;
      this.position.y = groundY;
      this.velocity.y = 0;
      this.isGrounded = true;
      this.jumpCount = 0;
      this.starSoftLanding = false;

      // Heavyweight Ground-Slam Shockwave + 0.15s Camera Shake on high-altitude landing!
      if (!wasGrounded && !wasSoft && impactSpeed > 22) {
        const strength = Math.min(1.4, (impactSpeed - 20) / 30);
        this._spawnLandingImpact(this.position.x, groundY, this.position.z, strength);
        if (this.onHeavyLand) this.onHeavyLand(strength);
      }
    } else if (!isStarFlying && wasGrounded && prevVy <= 0 && heightAboveGround <= 2.4) {
      // Hug steeper 2x rolling downhill slopes smoothly; sharp crest drops launch naturally into air!
      this.position.y = groundY;
      this.velocity.y = 0;
      this.isGrounded = true;
      this.jumpCount = 0;
    } else if (heightAboveGround > 0.45) {
      this.isGrounded = false;
    }

    // Telemetry for HUD speedometer & Dynamic FOV
    const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    this.currentSpeed = horizSpeed;
    this.isSprinting = sprinting && horizSpeed > 45;

    // Smooth facing rotation
    if (horizSpeed > 0.8) {
      const targetYaw = Math.atan2(this.velocity.x, this.velocity.z);
      let diff = targetYaw - this.facingYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingYaw += diff * Math.min(1, 12 * dt);
      this.group.rotation.y = this.facingYaw;
    }

    // --- 2-Segment Articulated Heavyweight Gait, Sprint Charge, Jump Pose & Idle ---
    const sprintRatio = Math.max(0, Math.min(1, (horizSpeed - this.baseSpeed) / (this.sprintSpeed - this.baseSpeed)));
    this.updateAnimation(dt, horizSpeed, sprintRatio);

    // --- Update Snow-Dust Particles, Expanding Shockwave Rings & Slipstream Wind Streaks ---
    this._updateSpeedFX(dt, sprintRatio);
    this._updateStarFlightFX(dt, isStarFlying, sprintRatio);
  }

  _updateStarFlightFX(dt, isStarFlying, sprintRatio) {
    if (this.starAuraRing) {
      if (isStarFlying) {
        this.starAuraRing.visible = true;
        this.starAuraRing.rotation.z += 3.2 * dt;
        const warnFlash = this.starFlightTimer <= 2.0
          ? (Math.sin(performance.now() * 0.028) > 0 ? 0.95 : 0.12)
          : 0.65;
        this.starAuraMat.opacity = warnFlash;
        this.starAuraMat.color.setHex(
          Math.sin(performance.now() * 0.008) > 0 ? 0x38bdf8 : 0xfacc15
        );

        // Emit sparkling cyan + gold stardust particles behind boots & backpack!
        this.starEmitTimer += dt * (28 + sprintRatio * 34);
        const backX = -Math.sin(this.facingYaw);
        const backZ = -Math.cos(this.facingYaw);
        while (this.starEmitTimer >= 1) {
          this.starEmitTimer -= 1;
          this._emitStarParticle(
            this.position.x + backX * 0.8 + (Math.random() - 0.5) * 1.8,
            this.position.y + 0.5 + Math.random() * 2.6,
            this.position.z + backZ * 0.8 + (Math.random() - 0.5) * 1.8,
            backX * (4 + sprintRatio * 10) + (Math.random() - 0.5) * 3.5,
            -1.5 + Math.random() * 3.5,
            backZ * (4 + sprintRatio * 10) + (Math.random() - 0.5) * 3.5,
            0.55 + Math.random() * 0.35
          );
        }
      } else {
        this.starAuraRing.visible = false;
      }
    }

    // Integrate active stardust particles cleanly
    if (this.starTrailPoints) {
      const attr = this.starTrailPoints.geometry.getAttribute('position');
      let dirty = false;
      for (let i = 0; i < this.starParticles.length; i++) {
        const p = this.starParticles[i];
        if (p.age < p.maxAge) {
          p.age += dt;
          if (p.age >= p.maxAge) {
            attr.setXYZ(i, 0, -999, 0);
          } else {
            attr.setXYZ(
              i,
              attr.getX(i) + p.vx * dt,
              attr.getY(i) + p.vy * dt,
              attr.getZ(i) + p.vz * dt
            );
          }
          dirty = true;
        }
      }
      if (dirty) attr.needsUpdate = true;
    }
  }

  /**
   * Pure-math 2-segment Hip + Knee Gait Animation (Zero SkinnedMesh overhead!)
   * Right-handed +Z forward convention:
   *   - hipPivot.rotation.x < 0 swings thigh FORWARD (+Z); > 0 pushes BACKWARD (-Z)
   *   - kneePivot.rotation.x >= 0 bends calf+boot strictly BACKWARD (-Z) — never hyperextends forward!
   */
  updateAnimation(dt, horizSpeed, sprintRatio) {
    if (horizSpeed > 1.0 && this.isGrounded) {
      const rate = 0.22 * horizSpeed + 3.4;
      this.walkPhase += rate * dt;

      const phaseL = this.walkPhase;
      const phaseR = this.walkPhase + Math.PI;
      const swing = Math.sin(phaseL);

      const curSign = swing >= 0 ? 1 : -1;
      if (curSign !== this.lastStepSign) {
        this.lastStepSign = curSign;
        if (this.onFootstep) this.onFootstep();
      }

      const amp = Math.min(1.15, horizSpeed / this.baseSpeed);
      const hipAmp = (0.62 + sprintRatio * 0.30) * amp;
      const kneeAmp = (0.68 + sprintRatio * 0.48) * amp; // 0.68 rad walk -> 1.16 rad Musou sprint!
      const armAmp = (0.58 + sprintRatio * 0.36) * amp;

      // 1) Thighs swing smoothly forward/backward with PI phase offset
      this.parts.leftLeg.rotation.x = -Math.sin(phaseL) * hipAmp;
      this.parts.rightLeg.rotation.x = -Math.sin(phaseR) * hipAmp;

      // 2) Knees bend strictly BACKWARD (>= 0) during toe push-off & forward swing-through,
      //    and extend cleanly straight (0) at heel strike & weight-bearing mid-stance!
      const kneeBendL = Math.max(0, Math.cos(phaseL + 0.35)) * kneeAmp;
      const kneeBendR = Math.max(0, Math.cos(phaseR + 0.35)) * kneeAmp;
      this.parts.leftKnee.rotation.x = kneeBendL;
      this.parts.rightKnee.rotation.x = kneeBendR;

      // 3) Opposite cross-body arm pumping (left leg forward -> right arm forward!)
      this.parts.leftArm.rotation.x = Math.sin(phaseL) * armAmp;
      this.parts.rightArm.rotation.x = Math.sin(phaseR) * armAmp;
      this.parts.leftArm.rotation.z = THREE.MathUtils.lerp(this.parts.leftArm.rotation.z, 0.26 * sprintRatio, Math.min(1, 10 * dt));
      this.parts.rightArm.rotation.z = THREE.MathUtils.lerp(this.parts.rightArm.rotation.z, -0.26 * sprintRatio, Math.min(1, 10 * dt));

      // 4) Double-frequency heavyweight vertical bounce + dramatic juggernaut sprint forward lean!
      const targetForwardLean = 0.10 + sprintRatio * 0.24; // 0.10 rad cruise -> 0.34 rad tank charge!
      this.visualRoot.rotation.x = THREE.MathUtils.lerp(this.visualRoot.rotation.x, targetForwardLean, Math.min(1, 10 * dt));
      this.visualRoot.position.y = Math.abs(Math.sin(phaseL)) * (0.20 + sprintRatio * 0.18) * amp;
      this.visualRoot.rotation.z = swing * (0.075 + sprintRatio * 0.045);
      this.parts.torso.rotation.y = -swing * (0.09 + sprintRatio * 0.08);

      this.parts.hat.rotation.z = -swing * 0.09;
      this.parts.hat.rotation.x = -0.08 - sprintRatio * 0.20;
      if (this.parts.caliper) {
        this.parts.caliper.rotation.z = -0.06 + swing * (0.16 + sprintRatio * 0.24);
      }

      // Emit thick snow-dust rooster tails behind boots when running fast!
      if (horizSpeed > 18) {
        this.snowEmitTimer += dt * (22 + sprintRatio * 48);
        const backX = -Math.sin(this.facingYaw);
        const backZ = -Math.cos(this.facingYaw);
        while (this.snowEmitTimer >= 1) {
          this.snowEmitTimer -= 1;
          const sideSign = Math.random() > 0.5 ? 0.85 : -0.85;
          const px = this.position.x + backX * 0.9 + Math.cos(this.facingYaw) * sideSign;
          const pz = this.position.z + backZ * 0.9 - Math.sin(this.facingYaw) * sideSign;
          this._emitSnowParticle(
            px,
            this.position.y + 0.35 + Math.random() * 0.35,
            pz,
            backX * (5 + sprintRatio * 14) + (Math.random() - 0.5) * 4,
            3.5 + Math.random() * (4.5 + sprintRatio * 4),
            backZ * (5 + sprintRatio * 14) + (Math.random() - 0.5) * 4,
            0.45 + Math.random() * 0.3
          );
        }
      }
    } else if (!this.isGrounded) {
      // Heroic Athletic Mid-Air Leap Pose:
      // Lead leg (left) drives high forward with tucked bent knee; trailing leg (right) sweeps back with bent knee!
      const airLerp = Math.min(1, 11 * dt);
      this.parts.leftLeg.rotation.x = THREE.MathUtils.lerp(this.parts.leftLeg.rotation.x, -0.82, airLerp);
      this.parts.leftKnee.rotation.x = THREE.MathUtils.lerp(this.parts.leftKnee.rotation.x, 0.98, airLerp);
      this.parts.rightLeg.rotation.x = THREE.MathUtils.lerp(this.parts.rightLeg.rotation.x, 0.38, airLerp);
      this.parts.rightKnee.rotation.x = THREE.MathUtils.lerp(this.parts.rightKnee.rotation.x, 0.65, airLerp);

      this.parts.leftArm.rotation.x = THREE.MathUtils.lerp(this.parts.leftArm.rotation.x, -0.45, airLerp);
      this.parts.rightArm.rotation.x = THREE.MathUtils.lerp(this.parts.rightArm.rotation.x, -0.25, airLerp);
      this.parts.leftArm.rotation.z = THREE.MathUtils.lerp(this.parts.leftArm.rotation.z, 0.68, airLerp);
      this.parts.rightArm.rotation.z = THREE.MathUtils.lerp(this.parts.rightArm.rotation.z, -0.68, airLerp);

      this.visualRoot.rotation.x = THREE.MathUtils.lerp(this.visualRoot.rotation.x, 0.22, Math.min(1, 8 * dt));
      this.visualRoot.rotation.z *= 0.88;
      this.parts.torso.rotation.y *= 0.88;
      this.parts.hat.rotation.x = -0.24;
    } else {
      // Calm, weighty idle breathing with straight firmly planted legs
      const t = performance.now() * 0.0022;
      this.parts.leftLeg.rotation.x *= 0.80;
      this.parts.rightLeg.rotation.x *= 0.80;
      this.parts.leftKnee.rotation.x *= 0.78;
      this.parts.rightKnee.rotation.x *= 0.78;
      this.parts.leftArm.rotation.x *= 0.82;
      this.parts.rightArm.rotation.x *= 0.82;
      this.parts.leftArm.rotation.z *= 0.82;
      this.parts.rightArm.rotation.z *= 0.82;
      this.parts.torso.rotation.y *= 0.85;
      this.visualRoot.position.y = Math.sin(t) * 0.045;
      this.visualRoot.rotation.x *= 0.82;
      this.visualRoot.rotation.z *= 0.85;
      this.parts.hat.rotation.z = Math.sin(t * 0.85) * 0.025;
      this.parts.hat.rotation.x *= 0.85;
      if (this.parts.caliper) {
        this.parts.caliper.rotation.z += (-0.06 - this.parts.caliper.rotation.z) * 0.15;
      }
    }
  }

  _updateSpeedFX(dt, sprintRatio) {
    // 1) Update snow-dust / impact spray particles
    const attr = this.snowTrailPoints.geometry.getAttribute('position');
    let dirty = false;
    for (let i = 0; i < this.snowParticles.length; i++) {
      const p = this.snowParticles[i];
      if (p.age < p.maxAge) {
        p.age += dt;
        dirty = true;
        if (p.age >= p.maxAge) {
          attr.setXYZ(i, 0, -999, 0);
        } else {
          p.vy -= 22 * dt;
          attr.setXYZ(
            i,
            attr.getX(i) + p.vx * dt,
            attr.getY(i) + p.vy * dt,
            attr.getZ(i) + p.vz * dt
          );
        }
      }
    }
    if (dirty) attr.needsUpdate = true;

    // 2) Update expanding snow/wind shockwave rings
    for (let i = 0; i < this.shockRings.length; i++) {
      const r = this.shockRings[i];
      if (r.age < r.maxAge) {
        r.age += dt;
        const t = Math.min(1, r.age / r.maxAge);
        const ease = 1 - Math.pow(1 - t, 3);
        r.mesh.scale.setScalar(0.8 + ease * r.maxScale);
        r.mesh.material.opacity = (1 - t) * 0.85;
        if (t >= 1) r.mesh.visible = false;
      }
    }

    // 3) Animate cyan-white aerodynamic slipstream streaks flanking Santa during sprint
    const now = performance.now() * 0.018;
    const streakAlpha = sprintRatio > 0.08 ? sprintRatio * 0.58 : 0;
    for (let i = 0; i < this.windStreaks.length; i++) {
      const s = this.windStreaks[i];
      s.mesh.material.opacity = streakAlpha;
      s.mesh.visible = streakAlpha > 0.02;
      if (s.mesh.visible) {
        const slide = ((now + s.phase) % 4.5);
        s.mesh.position.z = s.baseZ - slide * 1.4;
      }
    }
  }
}
