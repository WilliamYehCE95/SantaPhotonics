import * as THREE from 'three';
import { t } from './i18n.js?v=14';

/**
 * Generates a high-contrast black Santa silhouette on an offscreen canvas
 * as automatic fallback when assets/textures/micro_santa.png is not present.
 */
function createFallbackMicroSantaCanvas() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = '#050505';

  // Conical bent Santa hat + pom-pom
  ctx.beginPath();
  ctx.moveTo(92, 74);
  ctx.quadraticCurveTo(118, 16, 174, 34);
  ctx.quadraticCurveTo(156, 56, 166, 74);
  ctx.closePath();
  ctx.fill();

  // Hat pom-pom
  ctx.beginPath();
  ctx.arc(182, 40, 12, 0, Math.PI * 2);
  ctx.fill();

  // Hat brim
  ctx.beginPath();
  ctx.roundRect(82, 68, 92, 18, 9);
  ctx.fill();

  // Head & fluffy beard silhouette
  ctx.beginPath();
  ctx.arc(128, 102, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(96, 104);
  ctx.quadraticCurveTo(128, 164, 160, 104);
  ctx.closePath();
  ctx.fill();

  // Round jolly torso
  ctx.beginPath();
  ctx.ellipse(128, 166, 50, 44, 0, 0, Math.PI * 2);
  ctx.fill();

  // Waving left & right arms
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#050505';
  ctx.beginPath();
  ctx.moveTo(86, 152);
  ctx.lineTo(50, 122);
  ctx.moveTo(170, 152);
  ctx.lineTo(204, 132);
  ctx.stroke();

  // Toy sack behind right shoulder
  ctx.beginPath();
  ctx.ellipse(196, 166, 22, 28, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Boots
  ctx.beginPath();
  ctx.roundRect(92, 200, 28, 34, 8);
  ctx.roundRect(136, 200, 28, 34, 8);
  ctx.fill();

  // Crisp negative-space belt buckle & smile cutout for unmistakable micro-relief readability
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillRect(82, 164, 92, 7);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.strokeRect(118, 157, 20, 20);
  // Eyes cutout
  ctx.beginPath();
  ctx.arc(119, 98, 3.2, 0, Math.PI * 2);
  ctx.arc(137, 98, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  return c;
}

/**
 * Generates baked gingerbread cookie top canvas (updated dynamically as laser engraves)
 */
function createBakedCookieCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Rich baked gingerbread radial gradient (#B45309 center, slightly toasted rim)
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
  grad.addColorStop(0, '#c86414');
  grad.addColorStop(0.68, '#b45309');
  grad.addColorStop(0.92, '#8b3b07');
  grad.addColorStop(1.0, '#692a05');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Baked biscuit crumb pores & sugar glaze speckles
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random();
    ctx.fillStyle = r < 0.55 ? 'rgba(72, 28, 4, 0.28)' : 'rgba(245, 178, 92, 0.22)';
    ctx.fillRect(x, y, 2, 2);
  }

  return c;
}

/**
 * Phase 3 Controller: Cookie Placement, UV Laser Scanning, Smoke/Celebration Particles,
 * 3,000,000 Counter Animation & Microscope / SEM Relief Viewfinder
 */
export class EngravingSystem {
  constructor(scene, machine, callbacks = {}) {
    this.scene = scene;
    this.machine = machine;
    this.onProgress = callbacks.onProgress || (() => {});
    this.onComplete = callbacks.onComplete || (() => {});
    this.onLaserTick = callbacks.onLaserTick || (() => {});

    this.cookiePlaced = false;
    this.engravingActive = false;
    this.engravingDone = false;
    this.engraveElapsed = 0;
    this.engraveDuration = 7.6; // Dramatic 7.6s precision scan to 3,000,000
    this.lastTickAudio = 0;

    // Cookie geometry coordinates
    this.cookieRadius = 2.25;
    this.cookieHeight = 0.24;
    this.cookieTopY = this.machine.chuckTopY + this.cookieHeight; // 5.27 + 0.24 = 5.51

    // Load micro_santa.png or fallback seamlessly to procedural Canvas silhouette
    this.santaSource = createFallbackMicroSantaCanvas();
    this.santaHighlight = this._createTintedSilhouette(this.santaSource, '#fcd34d');
    this._tryLoadExternalSantaTexture();

    // Build cookie mesh (initially hidden until placed)
    this.cookieCanvas = createBakedCookieCanvas();
    this.cookieCtx = this.cookieCanvas.getContext('2d');
    this.cookieTex = new THREE.CanvasTexture(this.cookieCanvas);
    this.cookieTex.colorSpace = THREE.SRGBColorSpace;

    this._buildCookie();
    this._buildLaserBeam();
    this._buildSmokeSystem();
    this._buildCelebrationParticles();

    // Microscope renderer state
    this.microscopeCanvas = document.getElementById('microscope-canvas');
    this.microscopeCtx = this.microscopeCanvas ? this.microscopeCanvas.getContext('2d') : null;
    this.scopeZoom = 2.4;
    this.scopePanX = 0;
    this.scopePanY = 0;
    this.scopeActive = false;

    this._bindScopeControls();
  }

  _createTintedSilhouette(source, hexColor) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.drawImage(source, 0, 0, 128, 128);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = hexColor;
    ctx.fillRect(0, 0, 128, 128);
    ctx.globalCompositeOperation = 'source-over';
    return c;
  }

  _tryLoadExternalSantaTexture() {
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        this.santaSource = img;
        this.santaHighlight = this._createTintedSilhouette(img, '#fcd34d');
      }
    };
    img.onerror = () => {
      // Silently keep procedural Canvas fallback (as specified)
    };
    img.src = './assets/textures/micro_santa.png';
  }

  _buildCookie() {
    this.cookieGroup = new THREE.Group();
    this.cookieGroup.name = 'Gingerbread_Cookie_Workpiece';

    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x9a4408,
      roughness: 0.88,
      metalness: 0.0,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: this.cookieTex,
      roughness: 0.85,
      metalness: 0.0,
    });

    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(this.cookieRadius, this.cookieRadius * 1.03, this.cookieHeight, 40),
      [sideMat, topMat, sideMat]
    );
    cyl.position.y = this.machine.chuckTopY + this.cookieHeight / 2;
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    this.cookieGroup.add(cyl);

    // Subtle decorative white icing rim dots around outer edge of cookie
    const icingMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
    const dotGeo = new THREE.SphereGeometry(0.075, 8, 8);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const dot = new THREE.Mesh(dotGeo, icingMat);
      dot.scale.set(1, 0.45, 1);
      dot.position.set(
        Math.cos(a) * (this.cookieRadius - 0.16),
        this.cookieTopY + 0.01,
        Math.sin(a) * (this.cookieRadius - 0.16)
      );
      this.cookieGroup.add(dot);
    }

    this.cookieGroup.visible = false;
    this.scene.add(this.cookieGroup);
  }

  _buildLaserBeam() {
    // High-energy cyan laser beam (#22D3EE) from F-Theta lens to scanning point on cookie
    const beamGeo = new THREE.CylinderGeometry(0.024, 0.036, 1, 10, 1, true);
    beamGeo.translate(0, 0.5, 0);
    beamGeo.rotateX(Math.PI / 2); // Orient along +Z for easy lookAt()
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.laserBeam = new THREE.Mesh(beamGeo, beamMat);
    this.laserBeam.visible = false;
    this.scene.add(this.laserBeam);

    // Outer halo beam
    const haloGeo = new THREE.CylinderGeometry(0.065, 0.09, 1, 10, 1, true);
    haloGeo.translate(0, 0.5, 0);
    haloGeo.rotateX(Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.laserHalo = new THREE.Mesh(haloGeo, haloMat);
    this.laserBeam.add(this.laserHalo);

    // Glowing plasma impact spot on the cookie
    this.impactGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 12),
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.impactGlow.visible = false;
    this.scene.add(this.impactGlow);

    // Local cyan point light at the laser ablation spark
    this.impactLight = new THREE.PointLight(0x22d3ee, 0, 12, 1.8);
    this.scene.add(this.impactLight);
  }

  _buildSmokeSystem() {
    // Caramel micro-smoke rising off the cookie during laser engraving
    const count = 90;
    const positions = new Float32Array(count * 3);
    this.smokeParticles = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -100; // parked below scene
      positions[i * 3 + 2] = 0;
      this.smokeParticles.push({
        age: 10,
        maxAge: 1.4,
        vx: 0,
        vy: 0,
        vz: 0,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfde68a,
      size: 0.42,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    this.smokePoints = new THREE.Points(geo, mat);
    this.scene.add(this.smokePoints);
    this.smokeCursor = 0;
  }

  _emitSmoke(x, y, z) {
    const posAttr = this.smokePoints.geometry.getAttribute('position');
    const idx = this.smokeCursor;
    this.smokeCursor = (this.smokeCursor + 1) % this.smokeParticles.length;
    const p = this.smokeParticles[idx];
    p.age = 0;
    p.maxAge = 1.0 + Math.random() * 0.9;
    p.vx = (Math.random() - 0.5) * 0.85;
    p.vy = 1.3 + Math.random() * 1.4;
    p.vz = (Math.random() - 0.5) * 0.85;
    posAttr.setXYZ(idx, x + (Math.random() - 0.5) * 0.15, y + 0.04, z + (Math.random() - 0.5) * 0.15);
    posAttr.needsUpdate = true;
  }

  _buildCelebrationParticles() {
    const count = 260;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0x22d3ee),
      new THREE.Color(0x2dd4bf),
      new THREE.Color(0xfbbf24),
      new THREE.Color(0xf43f5e),
      new THREE.Color(0xffffff),
    ];
    this.confettiVel = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = 2 + Math.random() * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      this.confettiVel.push({
        vy: 1.6 + Math.random() * 3.0,
        phase: Math.random() * Math.PI * 2,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.36,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.celebrationPoints = new THREE.Points(geo, mat);
    this.celebrationPoints.visible = false;
    this.scene.add(this.celebrationPoints);
  }

  _bindScopeControls() {
    const slider = document.getElementById('scope-zoom-slider');
    const valEl = document.getElementById('scope-zoom-val');
    const magLabel = document.getElementById('scope-mag-label');
    const scaleText = document.getElementById('scope-scale-text');
    if (!slider) return;

    const syncLabel = () => {
      this.scopeZoom = parseFloat(slider.value);
      const mag = Math.round(this.scopeZoom * 2080);
      const microns = Math.max(2, Math.round(24 / this.scopeZoom));
      if (valEl) valEl.textContent = `${mag.toLocaleString()}×`;
      if (magLabel) magLabel.textContent = `SEM / OPTICAL INSPECTION · ${mag.toLocaleString()}× MAG`;
      if (scaleText) scaleText.textContent = t('scopeScaleUnit', { u: microns });
    };
    this._syncScopeLabel = syncLabel;
    slider.addEventListener('input', syncLabel);
    syncLabel();
  }

  refreshScopeLabel() {
    if (this._syncScopeLabel) this._syncScopeLabel();
  }

  placeCookie() {
    this.cookiePlaced = true;
    this.cookieGroup.visible = true;
    // Reset cookie surface to fresh un-engraved gingerbread
    const fresh = createBakedCookieCanvas();
    this.cookieCtx.clearRect(0, 0, 512, 512);
    this.cookieCtx.drawImage(fresh, 0, 0);
    this.cookieTex.needsUpdate = true;
  }

  startLaserEngraving() {
    if (!this.cookiePlaced || this.engravingActive) return;
    this.engravingActive = true;
    this.engravingDone = false;
    this.engraveElapsed = 0;
    this.machine.setFovVisible(true);
    this.laserBeam.visible = true;
    this.impactGlow.visible = true;
  }

  setMicroscopeVisible(visible) {
    this.scopeActive = visible;
    if (visible) {
      this.celebrationPoints.visible = true;
    }
  }

  /**
   * Stamps tiny laser-carved micro-Santa matrices onto the 3D cookie top texture in real time
   */
  _stampCookieEngraving(worldX, worldZ) {
    const u = 0.5 + worldX / (this.cookieRadius * 2);
    const v = 0.5 + worldZ / (this.cookieRadius * 2);
    const px = u * 512;
    const py = v * 512;

    const ctx = this.cookieCtx;
    ctx.save();
    // Caramelized laser-etched golden-dark mark + subtle micro-Santa stamp
    ctx.globalAlpha = 0.42;
    ctx.drawImage(this.santaSource, px - 9, py - 9, 18, 18);
    ctx.fillStyle = 'rgba(42, 16, 4, 0.35)';
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    this.cookieTex.needsUpdate = true;
  }

  /**
   * Renders the animated, high-resolution embossed Microscope/SEM viewfinder canvas
   * showing dense micro-scale Santa relief patterns engraved onto the gingerbread surface.
   */
  _renderMicroscopeCanvas(elapsed) {
    if (!this.scopeActive || !this.microscopeCtx) return;
    const ctx = this.microscopeCtx;
    const W = 512;
    const H = 512;

    // 1) Golden-brown roasted gingerbread microstructure base
    const grad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.56);
    grad.addColorStop(0, '#c66a1d');
    grad.addColorStop(0.65, '#9d460b');
    grad.addColorStop(1, '#4a1d04');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle gentle drift so the optical microscope feels live
    const driftX = Math.sin(elapsed * 0.35) * 18;
    const driftY = Math.cos(elapsed * 0.28) * 14;

    // Tile cell size scales with magnification slider (1..5)
    const cell = 18 * this.scopeZoom; // 18px .. 90px per Micro-Santa
    const pad = cell * 0.1;
    const drawSize = cell - pad * 2;

    const cols = Math.ceil(W / cell) + 2;
    const rows = Math.ceil(H / cell) + 2;
    const offX = ((driftX % cell) + cell) % cell - cell;
    const offY = ((driftY % cell) + cell) % cell - cell;

    // 2) Draw densely tiled micro-Santa relief array (bevel highlight + dark ablated cavity)
    ctx.save();
    for (let r = 0; r < rows; r++) {
      const stagger = (r % 2) * (cell * 0.5);
      for (let c = -1; c < cols; c++) {
        const x = offX + c * cell + stagger + pad;
        const y = offY + r * cell + pad;

        // Warm golden micro-ridge highlight (pre-tinted offscreen sprite for 60 FPS)
        ctx.globalAlpha = 0.34;
        ctx.drawImage(this.santaHighlight, x + 1.8, y + 1.8, drawSize, drawSize);

        // Laser-carved dark caramel relief recess
        ctx.globalAlpha = 0.78;
        ctx.drawImage(this.santaSource, x, y, drawSize, drawSize);
      }
    }
    ctx.restore();

    // 3) Subtle laser-grid alignment marks & optical scanline shimmer
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.14)';
    ctx.lineWidth = 1;
    for (let y = 0; y < H; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Moving optical cyan inspection sweep line
    const scanY = ((elapsed * 95) % (H + 60)) - 30;
    const scanGrad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18);
    scanGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    scanGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.28)');
    scanGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 18, W, 36);

    // Circular microscope optical vignette
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 0.52);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(3,7,14,0.82)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  reset() {
    this.cookiePlaced = false;
    this.engravingActive = false;
    this.engravingDone = false;
    this.engraveElapsed = 0;
    this.scopeActive = false;

    this.cookieGroup.visible = false;
    this.laserBeam.visible = false;
    this.impactGlow.visible = false;
    this.impactLight.intensity = 0;
    this.celebrationPoints.visible = false;
    this.machine.setFovVisible(false);

    // Clear smoke particles out of view
    const posAttr = this.smokePoints.geometry.getAttribute('position');
    for (let i = 0; i < this.smokeParticles.length; i++) {
      this.smokeParticles[i].age = 10;
      posAttr.setXYZ(i, 0, -100, 0);
    }
    posAttr.needsUpdate = true;
  }

  update(dt, elapsed) {
    // 1) Active High-Speed Laser Engraving Simulation
    if (this.engravingActive && !this.engravingDone) {
      this.engraveElapsed += dt;
      const pct = Math.min(1, this.engraveElapsed / this.engraveDuration);

      // Synchronized Gantry + X-Carriage spiral/raster micro-motion (IFOV style)
      const spiralAngle = this.engraveElapsed * 3.8;
      const spiralR = 0.72 * Math.sin(pct * Math.PI);
      const gantryZ = Math.sin(spiralAngle) * spiralR;
      const carriageX = Math.cos(spiralAngle) * spiralR;
      const zFocus = Math.sin(this.engraveElapsed * 6) * 0.04;
      this.machine.setAxisPositions(carriageX, zFocus, gantryZ);

      // Ultra-fast Galvo mirror deflection inside FOV cone hitting the cookie circle
      const galvoFreqX = 46;
      const galvoFreqZ = 37;
      let gx = carriageX + Math.sin(this.engraveElapsed * galvoFreqX) * 1.15;
      let gz = gantryZ + Math.cos(this.engraveElapsed * galvoFreqZ) * 1.15;

      // Clamp target spot neatly inside cookie engraving area
      const dist = Math.hypot(gx, gz);
      const maxEngraveR = this.cookieRadius - 0.32;
      if (dist > maxEngraveR) {
        gx = (gx / dist) * maxEngraveR;
        gz = (gz / dist) * maxEngraveR;
      }

      const lensPos = this.machine.getLensWorldPosition(new THREE.Vector3());
      const targetPos = new THREE.Vector3(gx, this.cookieTopY + 0.015, gz);

      // Orient & scale cyan laser beam directly from F-Theta lens to cookie surface
      const beamLen = lensPos.distanceTo(targetPos);
      this.laserBeam.position.copy(lensPos);
      this.laserBeam.lookAt(targetPos);
      this.laserBeam.scale.set(1, 1, beamLen);
      this.laserBeam.material.opacity = 0.78 + Math.random() * 0.22;

      // Impact flash & dynamic light
      this.impactGlow.position.copy(targetPos);
      const flashScale = 0.8 + Math.random() * 0.75;
      this.impactGlow.scale.setScalar(flashScale);
      this.impactLight.position.set(gx, this.cookieTopY + 0.3, gz);
      this.impactLight.intensity = 18 + Math.random() * 14;

      // Dynamically burn micro-Santa patterns onto 3D cookie + emit caramel smoke
      this._stampCookieEngraving(gx, gz);
      if (Math.random() < 0.72) {
        this._emitSmoke(gx, this.cookieTopY, gz);
      }

      // Trigger subtle high-frequency galvo audio ticks
      if (this.engraveElapsed - this.lastTickAudio > 0.075) {
        this.lastTickAudio = this.engraveElapsed;
        this.onLaserTick(pct);
      }

      // Compute smooth exhilarating counter from 0 -> 3,000,000
      const easedPct = pct < 0.5
        ? 2 * pct * pct
        : 1 - Math.pow(-2 * pct + 2, 2) / 2;
      const count = Math.min(3000000, Math.floor(easedPct * 3000000));
      this.onProgress({
        count,
        pct,
        xMm: gx * 100,
        yMm: gz * 100,
      });

      if (pct >= 1) {
        this.engravingActive = false;
        this.engravingDone = true;
        this.machine.setAxisPositions(0, 0, 0);
        this.laserBeam.visible = false;
        this.impactGlow.visible = false;
        this.impactLight.intensity = 0;
        this.celebrationPoints.visible = true;
        this.onProgress({ count: 3000000, pct: 1, xMm: 0, yMm: 0 });
        this.onComplete();
      }
    }

    // 2) Update rising caramel micro-smoke particles
    const posAttr = this.smokePoints.geometry.getAttribute('position');
    let anySmoke = false;
    for (let i = 0; i < this.smokeParticles.length; i++) {
      const p = this.smokeParticles[i];
      if (p.age < p.maxAge) {
        p.age += dt;
        anySmoke = true;
        if (p.age >= p.maxAge) {
          posAttr.setXYZ(i, 0, -100, 0);
        } else {
          posAttr.setXYZ(
            i,
            posAttr.getX(i) + p.vx * dt,
            posAttr.getY(i) + p.vy * dt,
            posAttr.getZ(i) + p.vz * dt
          );
        }
      }
    }
    if (anySmoke) posAttr.needsUpdate = true;

    // 3) Update rising celebration particles after completion
    if (this.celebrationPoints.visible) {
      const cAttr = this.celebrationPoints.geometry.getAttribute('position');
      for (let i = 0; i < this.confettiVel.length; i++) {
        const v = this.confettiVel[i];
        let y = cAttr.getY(i) + v.vy * dt;
        const x = cAttr.getX(i) + Math.sin(elapsed * 2 + v.phase) * 0.7 * dt;
        const z = cAttr.getZ(i) + Math.cos(elapsed * 1.8 + v.phase) * 0.7 * dt;
        if (y > 14.5) y = 2.0;
        cAttr.setXYZ(i, x, y, z);
      }
      cAttr.needsUpdate = true;
    }

    // 4) Live Microscope Canvas Animation
    if (this.scopeActive) {
      this._renderMicroscopeCanvas(elapsed);
    }
  }
}
