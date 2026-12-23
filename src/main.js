import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SantaController } from './santa.js?v=24';
import { MachineAssembly, MODULE_DEFS, onAGS15000StageLoaded } from './machine.js?v=24';
import { SnowWorld } from './world.js?v=24';
import { EngravingSystem } from './engrave.js?v=24';
import { t, getLang, toggleLang, onLangChange, getModuleText, getModuleInfo } from './i18n.js?v=24';
import { AmbientSoundscape } from './ambient.js?v=24';

const SAVE_KEY = 'santa_photonic_save_v1';
const RECORDS_KEY = 'santa_photonic_records_v1';

/**
 * Lightweight Procedural Web Audio Sound Effects (zero external assets required)
 */
class SoundFX {
  constructor(ambient) {
    this.ambient = ambient;
    this.ctx = null;
  }

  _ensure() {
    if (this.ambient && this.ambient.isMuted()) return null;
    if (this.ambient) {
      this.ctx = this.ambient.unlock();
      return this.ctx;
    }
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _out() {
    return (this.ambient && this.ambient.getSfxOutput()) || (this.ctx ? this.ctx.destination : null);
  }

  playTone(freq, dur = 0.12, type = 'sine', gainVal = 0.08, slideTo = null) {
    const ctx = this._ensure();
    const out = this._out();
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + dur);
  }

  footstep() {
    this.playTone(115 + Math.random() * 25, 0.055, 'triangle', 0.032, 65);
  }

  jump() {
    this.playTone(190, 0.18, 'sine', 0.065, 420);
  }

  doubleJump() {
    this.playTone(320, 0.22, 'triangle', 0.075, 760);
    setTimeout(() => this.playTone(540, 0.14, 'sine', 0.045, 980), 40);
  }

  heavyLand(strength = 1) {
    // Weighty Kingpin snow-slam bass impact
    const g = Math.min(0.14, 0.085 + strength * 0.04);
    this.playTone(110, 0.22, 'sawtooth', g, 34);
    this.playTone(72, 0.26, 'sine', g * 1.1, 28);
  }

  switchClick(on) {
    this.playTone(on ? 620 : 310, 0.09, 'square', 0.05, on ? 880 : 220);
  }

  collect() {
    this.playTone(523.25, 0.14, 'triangle', 0.08);
    setTimeout(() => this.playTone(659.25, 0.14, 'triangle', 0.08), 80);
    setTimeout(() => this.playTone(783.99, 0.24, 'triangle', 0.09), 160);
  }

  snapAssemble() {
    this.playTone(140, 0.16, 'sawtooth', 0.09, 55);
    setTimeout(() => this.playTone(880, 0.18, 'sine', 0.07, 1320), 60);
  }

  homingWhir() {
    this.playTone(220, 0.65, 'sine', 0.045, 330);
    setTimeout(() => this.playTone(330, 0.65, 'sine', 0.045, 260), 650);
  }

  laserTick(pct) {
    const f = 920 + pct * 950 + Math.random() * 280;
    this.playTone(f, 0.045, 'sawtooth', 0.028, f * 0.85);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.42, 'triangle', 0.09), idx * 115);
    });
  }

  starPickup() {
    // Crisp celebratory ascending photonic star arpeggio (C5 -> E5 -> G5 -> B5 -> C6 -> E6)
    const arp = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    arp.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.24, 'triangle', 0.085, freq * 1.03), idx * 58);
    });
  }

  uiHover() {
    this.playTone(680, 0.04, 'triangle', 0.025, 860);
  }

  uiClick() {
    this.playTone(210, 0.09, 'sawtooth', 0.065, 95);
    setTimeout(() => this.playTone(760, 0.11, 'triangle', 0.05, 1140), 35);
  }

  woodSmash(isHeavy = false, combo = 1) {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1) Crisp wood-splinter crackle (short filtered white noise burst)
    const dur = isHeavy ? 0.16 : 0.11;
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isHeavy ? 1100 : 1650, now);
    filter.Q.setValueAtTime(1.1, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(isHeavy ? 0.24 : 0.17, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this._out() || ctx.destination);
    noise.start(now);

    // 2) Punchy low-mid wooden crate crunch thump ("砰喀!")
    this.playTone(isHeavy ? 145 : 195, isHeavy ? 0.16 : 0.10, 'sawtooth', isHeavy ? 0.12 : 0.085, 42);
    // 3) Subtle combo-pitch pop accent
    const popFreq = 420 + Math.min(combo, 12) * 42;
    this.playTone(popFreq, 0.07, 'triangle', 0.045, popFreq * 1.25);
  }
}

/**
 * Main Application Entry
 */
class SantaPhotonicsGame {
  constructor() {
    this.ambient = new AmbientSoundscape();
    this.sfx = new SoundFX(this.ambient);

    // Browser autoplay policy unlock: smoothly fade in AudioContext on first user click or keydown
    const unlockOnce = () => {
      this.ambient.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    // Top-level Game State: ALWAYS starts in 'MENU' (Frank Miller 2D Animated Comic Title Screen)
    this.gameState = 'MENU'; // 'MENU' | 'WORKSHOP_TOUR' | 'BRIEFING' | 'PLAYING'
    this.hasStartedSession = false;
    this._savedPlayPoseBeforeTour = null;

    // Fair Speedrun Timer (Paused at 00:00.00 during BRIEFING; starts ticking on PLAYING launch!)
    this.runTimerSec = 0;
    this.runTimerActive = false;
    this.runTimerCleared = false;
    this.runCratesSmashed = 0;
    this.runRecordSaved = false;
    this.recordsModalOpen = false;
    this._copyBtnTimer = null;

    // Mission Briefing Dialog Typewriter & Workshop Camera State
    this.briefingTokens = [];
    this.briefingCursor = 0;
    this.briefingTypingDone = false;
    this.briefingTypeAcc = 0;
    this.briefingCamBasePos = new THREE.Vector3(-1.6, 6.2, 13.6);
    this.briefingCamLookAt = new THREE.Vector3(0.7, 3.2, 2.2);

    // 3D Workshop Tour OrbitControls Hero Composition (entered via "參觀工作室 Visit Workshop")
    this.menuHeroCamPos = new THREE.Vector3(-0.6, 6.6, 13.8);
    this.menuHeroTarget = new THREE.Vector3(0.4, 4.3, 1.5);
    this.menuIdleTime = 0;
    this.menuInteracting = false;
    this.menuCamResetting = false;

    // 2D Comic Title Parallax & Canvas Dust/Arc State
    this.parallaxTargetX = 0;
    this.parallaxTargetY = 0;
    this.parallaxCurX = 0;
    this.parallaxCurY = 0;
    this.menuDustMotes = [];
    this.menuArcSparks = [];

    // Game Phase State: 1 (Explore) -> 2 (Assemble/Homing) -> 3 (Engrave/Microscope)
    this.phase = 1;
    this.exhibitionTarget = 0;
    this.exhibitionBlend = 0;
    this.cameraMode = 'follow'; // 'follow' | 'engrave' | 'zoomCookie' | 'studioOrbit'
    this.zoomElapsed = 0;

    // Camera Shake (timed impulse for heavy landings, crate smashes & assembly snaps)
    this.cameraShake = 0;
    this.cameraShakeTimer = 0;
    this.cameraShakeDuration = 0.15;

    // Crate Smash Hitstop & CRUSH Combo State
    this.hitstopTimer = 0;
    this.crushCombo = 0;
    this.crushComboTimer = 0;

    // Dynamic FOV (Menu 68 wide-angle | Playing Base 60 -> Shift Sprint 82)
    this.menuFov = 68;
    this.baseFov = 60;
    this.sprintFov = 82;
    this.currentFov = this.menuFov;

    this.breakerModalOpen = false;
    this.exitModalOpen = false;
    this.exitModalFarewell = false;
    this.checklistExpanded = false; // Collapsed by default!
    this.currentInteraction = null;

    // Tutorial / Demo Mode (?demo=true -> enables Comic Input Visualizer HUD & straight crate trail)
    this.demoMode = new URLSearchParams(window.location.search).get('demo') === 'true';
    this.demoPressedKeys = new Set();
    this.demoStickyAction = null;
    this.demoStickyTimer = 0;

    // 3D Raycaster picking for Shrine / Module Quick Info Dialog (< 5px click vs drag)
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
    this.mouseDownX = 0;
    this.mouseDownY = 0;
    this.mouseDownButton = -1;
    this.activeInfoModuleId = null;
    this.pickableMeshes = [];

    // Gameplay third-person camera state:
    // 'follow' = heroic 20° behind-the-shoulder auto-follow (default for pure WASD play)
    // 'free'   = full manual mouse-orbit around Santa
    this.camViewMode = 'follow';
    this.manualOrbitCooldown = 0;
    this.camYaw = 0;
    this.camPitch = 0.35;
    this.camDist = 14.0;
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    this._initRendererAndScene();
    this._initMenuControls();
    this._initLighting();
    this._initEntities();
    this._initHUD();
    this._initComicMenuFX();
    this._bindInputs();

    // Enter 2D Comic MENU mode cleanly (gameplay HUD hidden, OrbitControls off until Workshop Tour)
    this._applyMenuState();
    this._applyLanguage();

    if (this.demoMode) {
      document.body.classList.add('demo-mode');
      this.world.spawnDemoCrateRun('laser');
      this._initDemoVisualizer();
    }

    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this._animate();
  }

  _initMenuControls() {
    this.menuControls = new OrbitControls(this.camera, this.renderer.domElement);
    this.menuControls.enableDamping = true;
    this.menuControls.dampingFactor = 0.06;
    this.menuControls.enableRotate = true;
    this.menuControls.enableZoom = true;
    this.menuControls.enablePan = true;
    this.menuControls.minDistance = 6.0;
    this.menuControls.maxDistance = 14.2; // Strictly within Workshop interior so zooming never exits walls!
    this.menuControls.minPolarAngle = 0.25;
    this.menuControls.maxPolarAngle = Math.PI * 0.485;
    this.menuControls.autoRotate = false;
    this.menuControls.autoRotateSpeed = 0.5;

    // Immediately pause auto-rotate when the user drags/pans/zooms; resume after 3s idle
    this.menuControls.addEventListener('start', () => {
      this.menuInteracting = true;
      this.menuCamResetting = false;
      this.menuControls.autoRotate = false;
      this.menuIdleTime = 0;
    });
    this.menuControls.addEventListener('end', () => {
      this.menuInteracting = false;
      this.menuIdleTime = 0;
    });

    this.camera.position.copy(this.menuHeroCamPos);
    this.menuControls.target.copy(this.menuHeroTarget);
    this.menuControls.update();
  }

  _initRendererAndScene() {
    const container = document.getElementById('canvas-container');
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    // Breath of the Wild bright clear winter sky fog (#cfe8f7) -> Exhibition dark (#070A0F)
    this.botwFogColor = new THREE.Color('#cfe8f7');
    this.studioBgColor = new THREE.Color('#070A0F');
    this.scene.background = this.botwFogColor.clone();
    this.scene.fog = new THREE.FogExp2(0xcfe8f7, 0.0035);

    // Wide far plane (950); starts at natural wide-angle Menu FOV 68
    this.camera = new THREE.PerspectiveCamera(this.menuFov, window.innerWidth / window.innerHeight, 0.25, 950);
    this.cameraLookTarget = new THREE.Vector3(0, 4.5, 0);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  _initLighting() {
    // --- Mode A: Breath of the Wild Warm/Cool Contrast Winter Daylight ---
    // Cool Sky Blue (#8ecae6) + Lavender-Blue Snow Reflection (#94a3b8) for painterly blue-violet shadows!
    this.botwHemi = new THREE.HemisphereLight(0x8ecae6, 0x94a3b8, 1.15);
    this.scene.add(this.botwHemi);

    // Warm low-angled winter sunlight (#fff1d6, intensity 2.2) casting long crisp angled shadows
    this.winterSun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    this.sunOffset = new THREE.Vector3(88, 62, 66);
    this.winterSun.position.copy(this.sunOffset);
    this.winterSun.castShadow = true;
    this.winterSun.shadow.mapSize.set(2048, 2048);
    this.winterSun.shadow.camera.near = 10;
    this.winterSun.shadow.camera.far = 260;
    const d = 82;
    this.winterSun.shadow.camera.left = -d;
    this.winterSun.shadow.camera.right = d;
    this.winterSun.shadow.camera.top = d;
    this.winterSun.shadow.camera.bottom = -d;
    this.winterSun.shadow.bias = -0.0005;
    this.scene.add(this.winterSun);
    this.scene.add(this.winterSun.target);

    // --- Mode B: Exhibition Studio Three-Point Lighting (starts at intensity 0) ---
    this.studioKey = new THREE.DirectionalLight(0xffffff, 0);
    this.studioKey.position.set(14, 22, 16);
    this.studioKey.castShadow = true;
    this.studioKey.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.studioKey);

    this.studioRim = new THREE.DirectionalLight(0x38bdf8, 0);
    this.studioRim.position.set(16, 12, -16);
    this.scene.add(this.studioRim);

    this.studioHemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0);
    this.scene.add(this.studioHemi);
  }

  _initEntities() {
    this.world = new SnowWorld(this.scene);
    this.machine = new MachineAssembly(this.scene);
    this._collectPickableMeshes();
    // Re-collect Raycaster pickables once async real AGS15000 GLB meshes populate
    onAGS15000StageLoaded(() => this._collectPickableMeshes());

    this.santa = new SantaController(
      this.scene,
      () => this.sfx.footstep(),
      () => this.sfx.jump(),
      () => this.sfx.doubleJump(),
      (strength) => {
        // 0.15s weighty camera shake on high-altitude Kingpin landing!
        this._triggerShake(0.45 + strength * 0.42, 0.15);
        this.sfx.heavyLand(strength);
        // Heavy jump-slam shockwave explodes every wooden crate inside radius!
        const slamRes = this.world.smashCratesInRadius(this.santa.position, 12.0);
        if (slamRes.brokenCount > 0) {
          this._onCratesSmashed(slamRes.brokenCount, slamRes.heavyCount);
        }
      }
    );
    // Hero pose in workshop for Title Screen (standing right-of-center facing slightly toward camera!)
    this.santa.teleport(2.4, 0, 5.8, -0.22);
    this.santa.enabled = false;

    this.engrave = new EngravingSystem(this.scene, this.machine, {
      onLaserTick: (pct) => this.sfx.laserTick(pct),
      onProgress: ({ count, pct, xMm, yMm }) => {
        const counterEl = document.getElementById('engrave-counter');
        const barEl = document.getElementById('engrave-bar-fill');
        const coordEl = document.getElementById('engrave-coords');
        const pctEl = document.getElementById('engrave-pct');
        if (counterEl) counterEl.textContent = count.toLocaleString();
        if (barEl) barEl.style.width = `${(pct * 100).toFixed(1)}%`;
        if (coordEl) {
          const sx = xMm >= 0 ? `+${xMm.toFixed(1)}` : xMm.toFixed(1);
          const sy = yMm >= 0 ? `+${yMm.toFixed(1)}` : yMm.toFixed(1);
          coordEl.textContent = `GALVO X: ${sx} mm   Y: ${sy} mm`;
        }
        if (pctEl) pctEl.textContent = `${(pct * 100).toFixed(1)}%`;
      },
      onComplete: () => {
        this.sfx.victory();
        this.runTimerActive = false;
        this.runTimerCleared = true;
        this._recordCompletedRun();
        this._updateSpeedrunTimerUI();
    this._updateStarFlightUI();
        this.cameraMode = 'zoomCookie';
        this.zoomElapsed = 0;
        this._showToast(t('toastEngraveDone'), 3200);
      },
    });
  }

  _initHUD() {
    this.ui = {
      phasePill: document.getElementById('phase-pill'),
      phaseLabel: document.getElementById('phase-label'),
      objective: document.getElementById('objective-text'),
      checklistContainer: document.getElementById('checklist-container'),
      checklistToggle: document.getElementById('checklist-toggle'),
      checklistPillText: document.getElementById('checklist-pill-text'),
      checklist: document.getElementById('module-list'),
      checklistCount: document.getElementById('checklist-count'),
      interactPrompt: document.getElementById('interact-prompt'),
      interactText: document.getElementById('interact-text'),
      locationLabel: document.getElementById('location-label'),
      radarCanvas: document.getElementById('radar-canvas'),
      radarCtx: document.getElementById('radar-canvas').getContext('2d'),
      speedHud: document.getElementById('speed-hud'),
      speedVal: document.getElementById('speed-val'),
      speedBarFill: document.getElementById('speed-bar-fill'),
      speedModeTag: document.getElementById('speed-mode-tag'),
      speedLines: document.getElementById('sprint-speed-lines'),
      crushCombo: document.getElementById('crush-combo'),
      toast: document.getElementById('toast'),
      breakerModal: document.getElementById('breaker-modal'),
      laserPanel: document.getElementById('laser-panel'),
      engraveHud: document.getElementById('engrave-hud'),
      microscopeOverlay: document.getElementById('microscope-overlay'),
      btnContinue: document.getElementById('btn-menu-continue'),
      continueSub: document.getElementById('continue-sub-label'),
      btnNewGame: document.getElementById('btn-menu-new'),
      btnTour: document.getElementById('btn-menu-tour'),
      btnTourBack: document.getElementById('btn-tour-back'),
      btnTourReset: document.getElementById('btn-tour-reset'),
      btnExit: document.getElementById('btn-menu-exit'),
      comicBgParallax: document.getElementById('comic-bg-parallax'),
      comicLogo: document.getElementById('comic-logo'),
      comicFlash: document.getElementById('comic-flash'),
      menuFxCanvas: document.getElementById('menu-fx-canvas'),
      btnToggleCam: document.getElementById('btn-toggle-cam'),
      camModeLabel: document.getElementById('cam-mode-label'),
      exitModal: document.getElementById('exit-modal'),
      exitTitle: document.getElementById('exit-modal-title'),
      exitDesc: document.getElementById('exit-modal-desc'),
      exitConfirmActions: document.getElementById('exit-confirm-actions'),
      exitFarewellActions: document.getElementById('exit-farewell-actions'),
      moduleInfoCard: document.getElementById('module-info-card'),
      moduleInfoTag: document.getElementById('module-info-tag'),
      moduleInfoTitle: document.getElementById('module-info-title'),
      moduleInfoDesc: document.getElementById('module-info-desc'),
      moduleInfoStatus: document.getElementById('module-info-status'),
      moduleInfoCloseHint: document.getElementById('module-info-close-hint'),
      speedrunTimer: document.getElementById('speedrun-timer'),
      speedrunTimerTag: document.getElementById('speedrun-timer-tag'),
      speedrunTimerVal: document.getElementById('speedrun-timer-val'),
      starFlightPill: document.getElementById('star-flight-pill'),
      starFlightLabel: document.getElementById('star-flight-label'),
      starFlightHint: document.getElementById('star-flight-hint'),
      briefingText: document.getElementById('briefing-text'),
      briefingDialog: document.getElementById('briefing-dialog'),
      missionClearTime: document.getElementById('mission-clear-time'),
      recordsModal: document.getElementById('records-modal'),
      recordsPbTime: document.getElementById('records-pb-time'),
      recordsPbCrates: document.getElementById('records-pb-crates'),
      recordsTable: document.getElementById('records-table'),
      recordsTbody: document.getElementById('records-tbody'),
      recordsEmpty: document.getElementById('records-empty'),
      recordsResetConfirmBar: document.getElementById('records-reset-confirm-bar'),
      btnRecordsCopy: document.getElementById('btn-records-copy'),
      btnRecordsReset: document.getElementById('btn-records-reset'),
    };

    // Main Menu Scores / Hall of Records Modal Controls
    const btnMenuScores = document.getElementById('btn-menu-scores');
    if (btnMenuScores) {
      btnMenuScores.addEventListener('mouseenter', () => this.sfx.uiHover());
      btnMenuScores.addEventListener('click', () => {
        this.sfx.uiClick();
        this._openRecordsModal();
      });
    }
    const btnRecordsClose = document.getElementById('btn-records-close');
    if (btnRecordsClose) {
      btnRecordsClose.addEventListener('click', () => {
        this.sfx.uiClick();
        this._closeRecordsModal();
      });
    }
    if (this.ui.recordsModal) {
      this.ui.recordsModal.addEventListener('click', (e) => {
        if (e.target === this.ui.recordsModal) {
          this.sfx.uiClick();
          this._closeRecordsModal();
        }
      });
    }
    if (this.ui.btnRecordsCopy) {
      this.ui.btnRecordsCopy.addEventListener('click', () => {
        this.sfx.uiClick();
        this._copyBestRecord();
      });
    }
    if (this.ui.btnRecordsReset) {
      this.ui.btnRecordsReset.addEventListener('click', () => {
        this.sfx.uiClick();
        if (this.ui.recordsResetConfirmBar) {
          this.ui.recordsResetConfirmBar.classList.add('open');
        }
      });
    }
    const btnResetConfirm = document.getElementById('btn-records-reset-confirm');
    if (btnResetConfirm) {
      btnResetConfirm.addEventListener('click', () => {
        this.sfx.uiClick();
        this._clearAllRecords();
      });
    }
    const btnResetCancel = document.getElementById('btn-records-reset-cancel');
    if (btnResetCancel) {
      btnResetCancel.addEventListener('click', () => {
        this.sfx.uiClick();
        if (this.ui.recordsResetConfirmBar) {
          this.ui.recordsResetConfirmBar.classList.remove('open');
        }
      });
    }

    // Mission Briefing Dialog interactions (Click text -> reveal full; Start / Skip -> Launch & Start Timer)
    if (this.ui.briefingText) {
      this.ui.briefingText.addEventListener('click', () => {
        if (!this.briefingTypingDone) {
          this.sfx.uiHover();
          this._finishBriefingTypewriter();
        }
      });
    }
    const btnBriefingStart = document.getElementById('btn-briefing-start');
    if (btnBriefingStart) {
      btnBriefingStart.addEventListener('click', () => {
        this.sfx.uiClick();
        this._launchMissionFromBriefing();
      });
    }
    const btnBriefingSkip = document.getElementById('btn-briefing-skip');
    if (btnBriefingSkip) {
      btnBriefingSkip.addEventListener('click', () => {
        this.sfx.uiClick();
        this._launchMissionFromBriefing();
      });
    }

    const btnInfoClose = document.getElementById('btn-module-info-close');
    if (btnInfoClose) {
      btnInfoClose.addEventListener('click', (e) => {
        e.stopPropagation();
        this.sfx.uiClick();
        this._closeModuleInfo();
      });
    }

    // Live ZH/EN bilingual toggle pills (Menu top-right, Workshop Tour top-right, In-Game HUD top-right)
    document.querySelectorAll('.lang-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.sfx.uiClick();
        toggleLang();
      });
    });
    onLangChange(() => this._applyLanguage());

    // Synchronized 1-Click Master Mute Toggle buttons (🔊 / 🔇, persisted in localStorage)
    document.querySelectorAll('.mute-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.ambient.unlock();
        const nowMuted = this.ambient.toggleMute();
        this._syncMuteUI();
        if (!nowMuted) this.sfx.uiClick();
      });
    });
    this._syncMuteUI();

    // Subtle comic hover tick SFX on all 4 main menu buttons
    document.querySelectorAll('.comic-btn').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        if (!btn.disabled) this.sfx.uiHover();
      });
    });

    // Title Menu 4 Buttons
    this.ui.btnContinue.addEventListener('click', () => {
      if (this.ui.btnContinue.disabled) return;
      this.sfx.uiClick();
      this._triggerComicFlash(() => this._continueGame());
    });
    this.ui.btnNewGame.addEventListener('click', () => {
      this.sfx.uiClick();
      this._triggerComicFlash(() => this._startNewGame());
    });
    this.ui.btnTour.addEventListener('click', () => {
      this.sfx.uiClick();
      this._triggerComicFlash(() => this._enterWorkshopTour());
    });
    this.ui.btnExit.addEventListener('click', () => {
      this.sfx.uiClick();
      this._openExitModal();
    });

    // 3D Workshop Tour HUD Buttons
    this.ui.btnTourBack.addEventListener('click', () => {
      this.sfx.uiClick();
      this._exitWorkshopTourToMenu();
    });
    this.ui.btnTourReset.addEventListener('click', () => {
      this.sfx.uiClick();
      this.menuCamResetting = true;
      this.menuControls.autoRotate = false;
      this.menuIdleTime = 0;
    });

    document.getElementById('btn-exit-cancel').addEventListener('click', () => {
      this.sfx.uiClick();
      this._closeExitModal();
    });
    document.getElementById('btn-exit-confirm').addEventListener('click', () => {
      this.sfx.uiClick();
      this.exitModalFarewell = true;
      this.ui.exitTitle.textContent = t('exitFarewellTitle');
      this.ui.exitDesc.textContent = t('exitFarewellDesc');
      this.ui.exitConfirmActions.style.display = 'none';
      this.ui.exitFarewellActions.style.display = 'flex';
    });
    document.getElementById('btn-exit-return').addEventListener('click', () => {
      this.sfx.uiClick();
      this._closeExitModal();
    });

    // Collapsible Checklist Toggle (Collapsed by default)
    this.ui.checklistToggle.addEventListener('click', () => {
      this._toggleChecklist();
    });

    this._renderChecklist();

    document.getElementById('btn-return-workshop').addEventListener('click', () => {
      this._returnToWorkshop();
    });

    if (this.ui.btnToggleCam) {
      this.ui.btnToggleCam.addEventListener('click', () => {
        this._toggleCamViewMode();
      });
    }

    document.querySelectorAll('.breaker-switch').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        this._togglePowerSwitch(idx);
      });
    });
    document.getElementById('btn-close-breaker').addEventListener('click', () => {
      this._setBreakerModal(false);
    });

    document.getElementById('btn-start-laser').addEventListener('click', () => {
      this._beginLaserEngraving();
    });

    document.getElementById('btn-replay').addEventListener('click', () => {
      this._resetGame();
    });
    document.getElementById('btn-inspect-3d').addEventListener('click', () => {
      this.ui.microscopeOverlay.classList.remove('open');
      this.engrave.setMicroscopeVisible(false);
      this.cameraMode = 'studioOrbit';
      this.camYaw = 0.55;
      this.camPitch = 0.36;
      this.camDist = 15.5;
      this._showToast(t('toastInspect3D'), 4000);
    });
  }

  /**
   * Apply current ZH/EN language instantaneously across all DOM UI & 3D signboards
   * without resetting player position, progress, or Workshop Tour camera.
   */
  _applyLanguage() {
    const lang = getLang();
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
    document.title = t('pageTitle');
    document.body.classList.toggle('lang-zh', lang === 'zh');
    document.body.classList.toggle('lang-en', lang === 'en');

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    // 1) Comic Title Menu
    setText('comic-title-line1', t('menuTitleLine1'));
    setText('comic-title-line2', t('menuTitleLine2'));
    setText('comic-subtitle', t('menuSubtitle'));
    setText('btn-continue-label', t('btnContinue'));
    setText('btn-new-label', t('btnNewGame'));
    setText('btn-new-sub', t('subStart'));
    setText('btn-tour-label', t('btnTour'));
    setText('btn-tour-sub', t('subTour'));
    setText('btn-exit-label', t('btnExit'));
    setText('btn-exit-sub', t('subQuit'));

    // 2) Workshop Tour HUD
    setText('btn-tour-back-label', t('tourBack'));
    setText('btn-tour-reset', t('tourReset'));
    setText('tour-title-badge', t('tourBadge'));
    setText('tour-orbit-hint', t('tourHint'));

    // 3) Exit Modal
    if (this.exitModalFarewell) {
      setText('exit-modal-title', t('exitFarewellTitle'));
      setText('exit-modal-desc', t('exitFarewellDesc'));
    } else {
      setText('exit-modal-title', t('exitTitle'));
      setText('exit-modal-desc', t('exitDesc'));
    }
    setText('btn-exit-confirm', t('exitConfirm'));
    setText('btn-exit-cancel', t('exitCancel'));
    setText('btn-exit-return', t('exitReturn'));

    // 4) In-Game HUD & Controls
    setText('hud-title', t('hudTitle'));
    setText('checklist-title-text', t('checklistTitle'));
    setText('btn-return-workshop', t('btnReturnWorkshop'));
    setText('speed-header-label', t('speedHeader'));
    setText('ctrl-move-label', t('ctrlMove'));
    setText('ctrl-sprint-label', t('ctrlSprint'));
    setText('ctrl-jump-label', t('ctrlJump'));
    setText('ctrl-interact-label', t('ctrlInteract'));
    setText('ctrl-list-label', t('ctrlList'));
    setText('ctrl-home-label', t('ctrlHome'));
    setText('ctrl-menu-label', t('ctrlMenu'));
    setText('iv-sub-shift', t('ivKeyShift'));
    setText('iv-sub-space', t('ivKeySpace'));
    setText('iv-sub-v', t('ivKeyCam'));
    setText('iv-sub-e', t('ivKeyAct'));
    if (this.demoMode) this._updateInputVisualizerBanner();
    if (this.ui.camModeLabel) {
      this.ui.camModeLabel.textContent = this.camViewMode === 'free' ? t('camFree') : t('camFollow');
    }

    // 5) Breaker, Laser Console & Microscope Overlays
    setText('breaker-title', t('breakerTitle'));
    setText('breaker-desc', t('breakerDesc'));
    setText('btn-close-breaker', t('breakerClose'));
    setText('laser-console-title', t('laserConsoleTitle'));
    setText('laser-status-ready', t('laserStatusReady'));
    setText('btn-start-laser', t('laserStartBtn'));
    setText('engrave-sub-label', t('engraveSub'));
    setText('scope-zoom-title', t('scopeZoomTitle'));
    setText('mission-badge', t('missionBadge'));
    setText('mission-title', t('missionTitle'));
    setText('mission-desc', t('missionDesc'));
    setText('btn-replay', t('btnReplay'));
    setText('btn-inspect-3d', t('btnInspect3D'));

    // 5b) Mission Briefing Dialog & Speedrun Timer
    setText('briefing-role', t('briefingRole'));
    setText('briefing-title', t('briefingTitle'));
    setText('btn-briefing-skip', t('briefingSkip'));
    setText('briefing-timer-hold', t('briefingTimerHold'));
    setText('briefing-click-tip', t('briefingClickTip'));
    setText('briefing-start-label', t('briefingStartBtn'));
    // 5c) Menu Scores Button & Records Modal
    setText('btn-menu-scores-label', t('btnMenuScores'));
    setText('records-title', t('recordsTitle'));
    setText('records-pb-lbl', t('recordsBestLabel'));
    setText('records-crates-lbl', t('recordsCratesLabel'));
    setText('records-top5-lbl', t('recordsTop5Label'));
    setText('rec-col-rank', t('recordsColRank'));
    setText('rec-col-time', t('recordsColTime'));
    setText('rec-col-crates', t('recordsColCrates'));
    setText('rec-col-date', t('recordsColDate'));
    setText('records-empty', t('recordsEmpty'));
    setText('records-reset-prompt', t('recordsResetPrompt'));
    setText('btn-records-reset-confirm', t('recordsResetConfirm'));
    setText('btn-records-reset-cancel', t('recordsResetCancel'));
    setText('btn-records-copy', t('recordsCopyBtn'));
    setText('btn-records-reset', t('recordsResetBtn'));
    if (this.recordsModalOpen) this._renderRecordsModal();
    this._syncMuteUI();
    if (this.gameState === 'BRIEFING') {
      const wasDone = this.briefingTypingDone;
      this._prepareBriefingTokens(t('briefingBodyHtml'));
      if (wasDone) this._finishBriefingTypewriter();
      else this._renderBriefingTypewriter();
    }
    this._updateSpeedrunTimerUI();
    this._updateStarFlightUI();

    // 6) Dynamic state re-renders (preserving all game state & camera)
    this._refreshContinueButton();
    this._renderChecklist();
    this._updatePhaseUI();
    if (this.crushCombo > 0 && this.ui.crushCombo) {
      this.ui.crushCombo.textContent = t('crushCombo', { n: this.crushCombo });
    }
    if (this.gameState === 'PLAYING') {
      this._evaluateInteractions();
      this._updateRadarAndSpeedometer();
    } else if (this.ui.locationLabel) {
      this.ui.locationLabel.textContent = t('locWorkshop');
    }
    if (this.engrave && this.engrave.refreshScopeLabel) {
      this.engrave.refreshScopeLabel();
    }
    if (this.activeInfoModuleId) {
      this._refreshModuleInfo();
    }

    // 7) Live-redraw all 8 floating 3D CanvasTexture signboards in the scene!
    this.world.refreshLabels(getModuleText, t('workshopSignTitle'), t('workshopSignSub'));
  }

  _syncMuteUI() {
    const muted = this.ambient.isMuted();
    document.body.classList.toggle('audio-muted', muted);
    const tip = muted ? t('muteTipOff') : t('muteTipOn');
    document.querySelectorAll('.mute-toggle-btn').forEach((btn) => {
      btn.textContent = muted ? '🔇' : '🔊';
      btn.title = tip;
      btn.setAttribute('aria-pressed', String(muted));
    });
  }

  _toggleChecklist(forceState = null) {
    this.checklistExpanded = forceState !== null ? forceState : !this.checklistExpanded;
    this.ui.checklistContainer.classList.toggle('expanded', this.checklistExpanded);
  }

  _bindInputs() {
    const dom = this.renderer.domElement;

    dom.addEventListener('mousedown', (e) => {
      if (this.gameState !== 'PLAYING') return;
      if (e.button === 0) {
        this.isDragging = true;
        this.mouseDownButton = 0;
        this.mouseDownX = e.clientX;
        this.mouseDownY = e.clientY;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });
    dom.addEventListener('mouseup', (e) => {
      if (
        this.gameState === 'PLAYING' &&
        e.button === 0 &&
        this.mouseDownButton === 0 &&
        !this.breakerModalOpen &&
        !this.exitModalOpen &&
        !this.engrave.engravingActive
      ) {
        const dragDist = Math.hypot(e.clientX - this.mouseDownX, e.clientY - this.mouseDownY);
        if (dragDist < 5) {
          this._handleSceneClick(e.clientX, e.clientY);
        }
      }
      this.mouseDownButton = -1;
    });
    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
      // Smooth ±8px inverse parallax on the 2D Frank Miller Comic Title background
      if (this.gameState === 'MENU') {
        const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
        this.parallaxTargetX = -nx * 16; // ±8px
        this.parallaxTargetY = -ny * 16; // ±8px
        return;
      }

      if (this.gameState !== 'PLAYING' || !this.isDragging) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;

      this.camYaw -= dx * 0.0065;
      this.camPitch = Math.max(0.08, Math.min(1.18, this.camPitch + dy * 0.0055));
      if (this.camViewMode === 'follow') {
        // Pause auto-recenter for 2 seconds after manual mouse peek
        this.manualOrbitCooldown = 2.0;
      }
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        if (this.gameState !== 'PLAYING') return;
        this.camDist = Math.max(8.5, Math.min(38, this.camDist + e.deltaY * 0.015));
      },
      { passive: true }
    );

    window.addEventListener('keydown', (e) => {
      if (this.recordsModalOpen) {
        if (e.code === 'Escape') {
          this.sfx.uiClick();
          this._closeRecordsModal();
        }
        return;
      }

      if (this.exitModalOpen) {
        if (e.code === 'Escape') this._closeExitModal();
        return;
      }

      if (this.gameState === 'WORKSHOP_TOUR') {
        if (e.code === 'Escape') {
          this.sfx.uiClick();
          this._exitWorkshopTourToMenu();
        }
        return;
      }

      if (this.gameState === 'BRIEFING') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.sfx.uiClick();
          this._launchMissionFromBriefing();
        } else if (e.code === 'Escape') {
          this.sfx.uiClick();
          this._applyMenuState();
        }
        return;
      }

      if (this.gameState === 'MENU') {
        if (e.code === 'Escape' && this.hasStartedSession) {
          this._triggerComicFlash(() => this._continueGame());
        }
        return;
      }

      if (e.code === 'Escape') {
        if (this.breakerModalOpen) {
          this._setBreakerModal(false);
        } else if (this.activeInfoModuleId) {
          this.sfx.uiClick();
          this._closeModuleInfo();
        } else if (!this.engrave.engravingActive) {
          this._pauseToMenu();
        }
        return;
      }

      if (e.code === 'Tab') {
        e.preventDefault();
        this._toggleChecklist();
        return;
      }

      if (this.breakerModalOpen) {
        if (e.code === 'Digit1') this._togglePowerSwitch(0);
        if (e.code === 'Digit2') this._togglePowerSwitch(1);
        if (e.code === 'Digit3') this._togglePowerSwitch(2);
        return;
      }

      if (e.code === 'KeyE') {
        this._triggerInteraction();
      } else if (e.code === 'KeyV') {
        if (this.cameraMode === 'follow') this._toggleCamViewMode();
      } else if (e.code === 'KeyH') {
        if (this.cameraMode === 'follow') this._returnToWorkshop();
      } else if (e.code === 'KeyM' && this.engrave.engravingDone) {
        const isOpen = this.ui.microscopeOverlay.classList.contains('open');
        this.ui.microscopeOverlay.classList.toggle('open', !isOpen);
        this.engrave.setMicroscopeVisible(!isOpen);
      }
    });
  }

  // =========================================================================
  // MENU STATE, ORBIT CONTROLS & LOCALSTORAGE SAVE/CONTINUE SYSTEM
  // =========================================================================
  _readSaveData() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return parsed;
    } catch {
      return null;
    }
  }

  _saveProgress() {
    try {
      const collectedIds = [];
      const assembledIds = [];
      for (const [id, m] of this.machine.modules.entries()) {
        if (m.collected) collectedIds.push(id);
        if (m.assembled) assembledIds.push(id);
      }
      const cabVillage = this.world.villages.find((v) => v.def.id === 'cabinet');
      const payload = {
        v: 1,
        collectedIds,
        assembledIds,
        homingDone: this.machine.homingDone,
        cookiePlaced: this.engrave.cookiePlaced,
        switches: cabVillage ? cabVillage.switches : [false, false, false],
        santaPos: [this.santa.position.x, this.santa.position.y, this.santa.position.z],
        santaYaw: this.santa.facingYaw,
        runTimerSec: this.runTimerSec,
        runCratesSmashed: this.runCratesSmashed,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota / private-mode storage errors
    }
  }

  _refreshContinueButton() {
    const save = this._readSaveData();
    const canContinue = Boolean(save || this.hasStartedSession);
    this.ui.btnContinue.disabled = !canContinue;
    this.ui.btnContinue.classList.toggle('continue-ready', canContinue);
    if (this.hasStartedSession) {
      const c = this.machine.getCollectedCount();
      const a = this.machine.getAssembledCount();
      this.ui.continueSub.textContent =
        c < 7 ? t('subCollectProgress', { n: c }) : t('subAssembleProgress', { n: a });
    } else if (save) {
      const c = (save.collectedIds || []).length;
      const a = (save.assembledIds || []).length;
      this.ui.continueSub.textContent =
        c < 7 ? t('subSaveProgress', { n: c }) : t('subAssembleProgress', { n: a });
    } else {
      this.ui.continueSub.textContent = t('subNoSave');
    }
  }

  // =========================================================================
  // 2D COMIC TITLE SCREEN FX (PARALLAX + FLOATING DUST & PHOTONIC ARC SPARKS)
  // =========================================================================
  _initComicMenuFX() {
    const canvas = this.ui.menuFxCanvas;
    if (!canvas) return;
    this.menuFxCtx = canvas.getContext('2d');

    const resizeFx = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeFx();
    window.addEventListener('resize', resizeFx);

    // 58 sunlit window snow-dust motes drifting lazily across the comic workshop
    this.menuDustMotes = [];
    for (let i = 0; i < 58; i++) {
      this.menuDustMotes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1.0 + Math.random() * 2.4,
        vx: 4 + Math.random() * 14,
        vy: 6 + Math.random() * 18,
        alpha: 0.18 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.45,
      });
    }

    // Subtle cyan electric-arc spark glints near the overhead cables & lamps
    this.menuArcSparks = [];
    for (let i = 0; i < 12; i++) {
      this.menuArcSparks.push({
        x: (0.44 + Math.random() * 0.5) * window.innerWidth,
        y: (0.08 + Math.random() * 0.34) * window.innerHeight,
        life: Math.random() * 3.5,
        maxLife: 0.25 + Math.random() * 0.35,
        cooldown: 1.5 + Math.random() * 4.5,
      });
    }
  }

  _updateComicMenuFX(dt) {
    // 1) Smooth ±8px mouse inverse parallax on background & aligned light beams
    this.parallaxCurX += (this.parallaxTargetX - this.parallaxCurX) * Math.min(1, dt * 6);
    this.parallaxCurY += (this.parallaxTargetY - this.parallaxCurY) * Math.min(1, dt * 6);
    if (this.ui.comicBgParallax) {
      this.ui.comicBgParallax.style.transform = `translate3d(${this.parallaxCurX.toFixed(2)}px, ${this.parallaxCurY.toFixed(2)}px, 0)`;
    }

    // 2) Draw lightweight Canvas 2D floating dust motes & occasional cyan arc glints
    const ctx = this.menuFxCtx;
    const canvas = this.ui.menuFxCanvas;
    if (!ctx || !canvas) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < this.menuDustMotes.length; i++) {
      const p = this.menuDustMotes[i];
      p.x += (p.vx + Math.sin(this.elapsed * 0.8 + p.phase) * 8) * dt;
      p.y += p.vy * dt;
      if (p.x > W + 10) p.x = -10;
      if (p.y > H + 10) {
        p.y = -10;
        p.x = Math.random() * W;
      }
      // Emphasize motes floating across the illuminated right 65% of the workshop
      const lightBoost = p.x > W * 0.36 ? 1.0 : 0.28;
      const twinkle = 0.6 + 0.4 * Math.sin(this.elapsed * 2.4 + p.phase);
      ctx.fillStyle = p.warm
        ? `rgba(255, 240, 198, ${(p.alpha * twinkle * lightBoost).toFixed(3)})`
        : `rgba(186, 238, 255, ${(p.alpha * twinkle * lightBoost).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Occasional tiny cyan-white electric arc spark near ceiling cables / lamp fixture
    for (let i = 0; i < this.menuArcSparks.length; i++) {
      const s = this.menuArcSparks[i];
      s.life += dt;
      if (s.life > s.maxLife + s.cooldown) {
        s.life = 0;
        s.x = (0.46 + Math.random() * 0.48) * W;
        s.y = (0.08 + Math.random() * 0.36) * H;
        s.maxLife = 0.16 + Math.random() * 0.24;
        s.cooldown = 1.6 + Math.random() * 4.8;
      }
      if (s.life <= s.maxLife) {
        const a = Math.sin((s.life / s.maxLife) * Math.PI);
        ctx.strokeStyle = `rgba(103, 232, 249, ${(a * 0.85).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x - 5, s.y);
        ctx.lineTo(s.x + 5, s.y);
        ctx.moveTo(s.x, s.y - 5);
        ctx.lineTo(s.x, s.y + 5);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _triggerComicFlash(onMidpoint) {
    const el = this.ui.comicFlash;
    if (!el) {
      if (onMidpoint) onMidpoint();
      return;
    }
    el.classList.remove('active');
    void el.offsetWidth; // restart CSS animation cleanly
    el.classList.add('active');
    setTimeout(() => {
      if (onMidpoint) onMidpoint();
    }, 150);
  }

  _applyMenuState() {
    this.gameState = 'MENU';
    this.runTimerActive = false;
    document.body.classList.remove('state-tour', 'state-briefing');
    document.body.classList.add('state-menu');
    this.santa.enabled = false;
    this.isDragging = false;
    this.menuControls.enabled = false;
    this.menuControls.autoRotate = false;
    this.ui.interactPrompt.classList.remove('visible');
    this.ui.toast.classList.remove('visible');
    this._closeModuleInfo();
    this._resetCrushCombo();

    // Replay crisp Impact Slam animation on the Frank Miller comic logo
    if (this.ui.comicLogo) {
      this.ui.comicLogo.classList.remove('slam-in');
      void this.ui.comicLogo.offsetWidth;
      this.ui.comicLogo.classList.add('slam-in');
    }

    this._refreshContinueButton();
  }

  _enterWorkshopTour() {
    this.gameState = 'WORKSHOP_TOUR';
    this.runTimerActive = false;
    document.body.classList.remove('state-menu', 'state-briefing');
    document.body.classList.add('state-tour');
    this.santa.enabled = false;
    this.isDragging = false;
    this.ui.interactPrompt.classList.remove('visible');
    this.ui.toast.classList.remove('visible');
    this._closeModuleInfo();
    this._resetCrushCombo();

    // Preserve mid-session outdoor pose so returning & continuing restores Santa's exact spot
    if (this.hasStartedSession) {
      this._savedPlayPoseBeforeTour = {
        x: this.santa.position.x,
        y: this.santa.position.y,
        z: this.santa.position.z,
        yaw: this.santa.facingYaw,
      };
    }
    // Showcase Kingpin Santa heroically inside the cutaway Workshop
    this.santa.teleport(2.4, 0, 5.8, -0.22);

    this.menuControls.enabled = true;
    this.menuControls.autoRotate = false;
    this.menuIdleTime = 0;
    this.menuCamResetting = false;
    this.camera.position.copy(this.menuHeroCamPos);
    this.menuControls.target.copy(this.menuHeroTarget);
    this.menuControls.update();
  }

  _exitWorkshopTourToMenu() {
    if (this._savedPlayPoseBeforeTour) {
      const p = this._savedPlayPoseBeforeTour;
      this.santa.teleport(p.x, p.y, p.z, p.yaw);
      this._savedPlayPoseBeforeTour = null;
    }
    this._applyMenuState();
  }

  _enterBriefingState() {
    this.gameState = 'BRIEFING';
    this.hasStartedSession = false;
    document.body.classList.remove('state-menu', 'state-tour');
    document.body.classList.add('state-briefing');

    this.santa.enabled = false;
    this.isDragging = false;
    this.menuControls.enabled = false;
    this.menuControls.autoRotate = false;
    this.ui.interactPrompt.classList.remove('visible');
    this.ui.toast.classList.remove('visible');
    this._closeModuleInfo();
    this._resetCrushCombo();

    // Keep speedrun timer strictly frozen at 00:00.00 until player launches!
    this.runTimerSec = 0;
    this.runTimerActive = false;
    this.runTimerCleared = false;
    this.runCratesSmashed = 0;
    this.runRecordSaved = false;
    this._updateSpeedrunTimerUI();
    this._updateStarFlightUI();

    // Heroic workshop framing: Kingpin Santa & glowing machine blueprint cleanly visible above dialog
    this.santa.teleport(1.85, 0, 5.2, -0.26);
    this.camera.fov = this.menuFov;
    this.currentFov = this.menuFov;
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this.briefingCamBasePos);
    this.cameraLookTarget.copy(this.briefingCamLookAt);
    this.camera.lookAt(this.cameraLookTarget);

    // Replay comic entrance slam + start typewriter reveal
    if (this.ui.briefingDialog) {
      this.ui.briefingDialog.style.animation = 'none';
      void this.ui.briefingDialog.offsetWidth;
      this.ui.briefingDialog.style.animation = '';
    }
    this._prepareBriefingTokens(t('briefingBodyHtml'));
    this._renderBriefingTypewriter();
  }

  _launchMissionFromBriefing() {
    if (this.gameState !== 'BRIEFING') return;
    // Place Santa at the open Workshop front entrance facing OUT toward the sunlit snow hills!
    this.santa.teleport(0, 0, 10.6, 0);
    this.runTimerSec = 0;
    this.runTimerCleared = false;
    this.runTimerActive = true;

    this._enterPlayingState();
    // Snap follow camera cleanly behind Santa looking out through the open archway
    this.camera.position.set(0, 4.6, 0.2);
    this.cameraLookTarget.set(0, 2.8, 14.2);
    this.camera.lookAt(this.cameraLookTarget);

    this._updateSpeedrunTimerUI();
    this._updateStarFlightUI();
    this._saveProgress();
    this._showToast(t('toastWelcome'), 4600);
  }

  _prepareBriefingTokens(htmlStr) {
    // Split HTML tags (<strong>, </strong>, <br>) as atomic tokens and text into single characters
    const tokens = [];
    const regex = /(<[^>]+>)/g;
    let last = 0;
    let m;
    while ((m = regex.exec(htmlStr)) !== null) {
      if (m.index > last) {
        for (const ch of htmlStr.slice(last, m.index)) tokens.push({ type: 'char', val: ch });
      }
      tokens.push({ type: 'tag', val: m[1] });
      last = regex.lastIndex;
    }
    if (last < htmlStr.length) {
      for (const ch of htmlStr.slice(last)) tokens.push({ type: 'char', val: ch });
    }
    this.briefingTokens = tokens;
    this.briefingCursor = 0;
    this.briefingTypingDone = false;
    this.briefingTypeAcc = 0;
  }

  _finishBriefingTypewriter() {
    this.briefingCursor = this.briefingTokens.length;
    this.briefingTypingDone = true;
    this._renderBriefingTypewriter();
  }

  _updateBriefingTypewriter(dt) {
    if (this.briefingTypingDone) return;
    const charsPerSec = 58;
    this.briefingTypeAcc += dt * charsPerSec;
    const steps = Math.floor(this.briefingTypeAcc);
    if (steps <= 0) return;
    this.briefingTypeAcc -= steps;

    let revealed = 0;
    while (this.briefingCursor < this.briefingTokens.length && revealed < steps) {
      const tok = this.briefingTokens[this.briefingCursor++];
      if (tok.type === 'char') revealed++;
    }
    // Consume any trailing tags immediately so closing </strong> applies cleanly
    while (
      this.briefingCursor < this.briefingTokens.length &&
      this.briefingTokens[this.briefingCursor].type === 'tag'
    ) {
      this.briefingCursor++;
    }
    if (this.briefingCursor >= this.briefingTokens.length) {
      this.briefingTypingDone = true;
    }
    this._renderBriefingTypewriter();
  }

  _renderBriefingTypewriter() {
    if (!this.ui.briefingText) return;
    let out = '';
    let openStrong = false;
    for (let i = 0; i < this.briefingCursor; i++) {
      const tok = this.briefingTokens[i];
      if (tok.type === 'tag') {
        if (tok.val === '<strong>') openStrong = true;
        else if (tok.val === '</strong>') openStrong = false;
      }
      out += tok.val;
    }
    if (openStrong) out += '</strong>';
    if (!this.briefingTypingDone) out += '<span class="briefing-caret"></span>';
    this.ui.briefingText.innerHTML = out;
  }

  _formatRunTime(sec) {
    const clamped = Math.max(0, sec);
    const mins = Math.floor(clamped / 60);
    const secs = Math.floor(clamped % 60);
    const cs = Math.floor((clamped * 100) % 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }

  _updateSpeedrunTimerUI() {
    if (!this.ui || !this.ui.speedrunTimer) return;
    const formatted = this._formatRunTime(this.runTimerSec);
    if (this.ui.speedrunTimerVal) this.ui.speedrunTimerVal.textContent = formatted;

    const isCleared = this.runTimerCleared;
    const isStandby = !this.runTimerActive && !isCleared;
    this.ui.speedrunTimer.classList.toggle('standby', isStandby);
    this.ui.speedrunTimer.classList.toggle('cleared', isCleared);

    if (this.ui.speedrunTimerTag) {
      this.ui.speedrunTimerTag.textContent = isCleared
        ? t('timerLabelClear')
        : isStandby
        ? t('timerLabelStandby')
        : t('timerLabelRun');
    }
    if (this.ui.missionClearTime) {
      this.ui.missionClearTime.textContent = isCleared
        ? t('missionClearTime', { time: formatted })
        : '';
    }
  }

  _enterPlayingState() {
    this.gameState = 'PLAYING';
    this.hasStartedSession = true;
    document.body.classList.remove('state-menu', 'state-tour', 'state-briefing');
    this.menuControls.enabled = false;
    this.menuControls.autoRotate = false;
    this.menuCamResetting = false;
    if (!this.runTimerCleared) {
      this.runTimerActive = true;
    }
    this._updateSpeedrunTimerUI();
    this._updateStarFlightUI();

    if (this.cameraMode === 'follow') {
      this.santa.enabled = !this.breakerModalOpen && !this.engrave.engravingActive;
      this.camYaw = this.santa.facingYaw - Math.PI;
      this.cameraLookTarget.set(
        this.santa.position.x,
        this.santa.position.y + 2.8,
        this.santa.position.z
      );
    }
  }

  _startNewGame() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    this._resetGame(true);
    if (this.demoMode) {
      // Demo recording mode skips straight to the crate-lined Aurora Glacier trail
      const vc = this.world.villageCoords.find((item) => item.cfg.id === 'laser');
      if (vc) {
        const len = vc.cfg.radius;
        const dx = vc.x / len;
        const dz = vc.z / len;
        const sx = dx * 26;
        const sz = dz * 26;
        const sy = this.world.getWalkableHeight(sx, sz);
        const yaw = Math.atan2(dx, dz);
        this.santa.teleport(sx, sy, sz, yaw);
        this.camYaw = yaw - Math.PI;
      }
      this.runTimerSec = 0;
      this.runTimerCleared = false;
      this.runTimerActive = true;
      this._enterPlayingState();
      this._saveProgress();
      this._showToast(t('toastWelcome'), 4600);
      return;
    }
    // Normal New Game enters BRIEFING in the 3D Workshop with timer paused at 00:00.00!
    this._enterBriefingState();
  }

  _continueGame() {
    if (this.hasStartedSession) {
      // Resume active paused session seamlessly
      this._enterPlayingState();
      return;
    }

    const save = this._readSaveData();
    if (!save) return;

    // Restore saved progress cleanly
    this._resetGame(true);

    if (Array.isArray(save.switches)) {
      const cab = this.world.villages.find((v) => v.def.id === 'cabinet');
      if (cab) {
        cab.switches = save.switches.map(Boolean);
        cab.unlocked = cab.switches.every(Boolean);
        this.world.updateBreakerLamps(cab.switches);
        document.querySelectorAll('.breaker-switch').forEach((btn) => {
          const i = parseInt(btn.dataset.idx, 10);
          btn.classList.toggle('on', cab.switches[i]);
        });
      }
    }

    for (const id of save.collectedIds || []) {
      this.world.markVillageCollected(id);
      this.machine.markCollected(id);
    }
    for (const id of save.assembledIds || []) {
      const m = this.machine.modules.get(id);
      if (m) {
        m.collected = true;
        m.assembled = true;
        m.snapProgress = 1;
        m.solid.visible = true;
        m.solid.position.set(0, 0, 0);
        m.ghost.visible = false;
        if (m.extraSolid) {
          m.extraSolid.visible = true;
          m.extraSolid.position.set(0, 0, 0);
          m.extraGhost.visible = false;
        }
        if (m.staticSolid) {
          m.staticSolid.visible = true;
          m.staticSolid.position.set(0, 0, 0);
          if (m.staticGhost) m.staticGhost.visible = false;
        }
      }
    }

    if (save.homingDone || this.machine.getAssembledCount() === MODULE_DEFS.length) {
      this.machine.homingDone = true;
      this.machine.setFovVisible(true);
    }
    if (save.cookiePlaced && this.machine.homingDone) {
      this.engrave.placeCookie();
      this.ui.laserPanel.classList.add('open');
    }

    if (Array.isArray(save.santaPos) && save.santaPos.length === 3) {
      this.santa.teleport(
        save.santaPos[0],
        save.santaPos[1],
        save.santaPos[2],
        typeof save.santaYaw === 'number' ? save.santaYaw : Math.PI
      );
    }

    if (typeof save.runTimerSec === 'number' && Number.isFinite(save.runTimerSec)) {
      this.runTimerSec = Math.max(0, save.runTimerSec);
    }
    if (typeof save.runCratesSmashed === 'number' && Number.isFinite(save.runCratesSmashed)) {
      this.runCratesSmashed = Math.max(0, Math.floor(save.runCratesSmashed));
    }
    this._renderChecklist();
    this._updatePhaseUI();
    this._enterPlayingState();
    this._showToast(t('toastContinue'), 3200);
  }

  _pauseToMenu() {
    this._saveProgress();
    this._applyMenuState();
  }

  _openExitModal() {
    this.exitModalOpen = true;
    this.exitModalFarewell = false;
    this.ui.exitTitle.textContent = t('exitTitle');
    this.ui.exitDesc.textContent = t('exitDesc');
    this.ui.exitConfirmActions.style.display = 'flex';
    this.ui.exitFarewellActions.style.display = 'none';
    this.ui.exitModal.classList.add('open');
  }

  _closeExitModal() {
    this.exitModalOpen = false;
    this.exitModalFarewell = false;
    this.ui.exitModal.classList.remove('open');
  }

  // =========================================================================
  // LOCALSTORAGE TOP-5 HALL OF RECORDS (santa_photonic_records_v1)
  // =========================================================================
  _readRecords() {
    try {
      const raw = localStorage.getItem(RECORDS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((r) => r && typeof r.timeMs === 'number' && Number.isFinite(r.timeMs) && r.timeMs > 0)
        .map((r) => ({
          timeMs: Math.round(r.timeMs),
          crates: typeof r.crates === 'number' && Number.isFinite(r.crates) ? Math.max(0, Math.floor(r.crates)) : 0,
          date: typeof r.date === 'string' && r.date ? r.date : new Date().toISOString().slice(0, 10),
        }))
        .sort((a, b) => a.timeMs - b.timeMs)
        .slice(0, 5);
    } catch {
      return [];
    }
  }

  _recordCompletedRun() {
    if (this.runRecordSaved) return;
    this.runRecordSaved = true;
    const entry = {
      timeMs: Math.max(100, Math.round(this.runTimerSec * 1000)),
      crates: this.runCratesSmashed,
      date: new Date().toISOString().slice(0, 10),
    };
    const next = [...this._readRecords(), entry]
      .sort((a, b) => a.timeMs - b.timeMs)
      .slice(0, 5);
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(next));
    } catch {
      // Ignore private-mode storage restrictions
    }
  }

  _openRecordsModal() {
    this.recordsModalOpen = true;
    if (this.ui.recordsResetConfirmBar) {
      this.ui.recordsResetConfirmBar.classList.remove('open');
    }
    this._renderRecordsModal();
    if (this.ui.recordsModal) {
      this.ui.recordsModal.classList.add('open');
    }
  }

  _closeRecordsModal() {
    this.recordsModalOpen = false;
    if (this.ui.recordsResetConfirmBar) {
      this.ui.recordsResetConfirmBar.classList.remove('open');
    }
    if (this.ui.recordsModal) {
      this.ui.recordsModal.classList.remove('open');
    }
  }

  _renderRecordsModal() {
    const records = this._readRecords();
    const hasRecords = records.length > 0;

    if (this.ui.recordsPbTime) {
      this.ui.recordsPbTime.textContent = hasRecords
        ? this._formatRunTime(records[0].timeMs / 1000)
        : '--:--.--';
    }
    if (this.ui.recordsPbCrates) {
      this.ui.recordsPbCrates.textContent = hasRecords ? `💥 ${records[0].crates}` : '--';
    }

    if (this.ui.recordsTable) {
      this.ui.recordsTable.style.display = hasRecords ? 'table' : 'none';
    }
    if (this.ui.recordsEmpty) {
      this.ui.recordsEmpty.style.display = hasRecords ? 'none' : 'flex';
    }
    if (this.ui.recordsTbody) {
      this.ui.recordsTbody.innerHTML = '';
      records.forEach((rec, idx) => {
        const tr = document.createElement('tr');
        tr.className = `rank-${idx + 1}`;
        tr.innerHTML = `
          <td><span class="rank-pill">#${idx + 1}</span></td>
          <td>${this._formatRunTime(rec.timeMs / 1000)}</td>
          <td>💥 ${rec.crates}</td>
          <td>${rec.date}</td>
        `;
        this.ui.recordsTbody.appendChild(tr);
      });
    }

    if (this.ui.btnRecordsCopy) {
      this.ui.btnRecordsCopy.disabled = !hasRecords;
      clearTimeout(this._copyBtnTimer);
      this.ui.btnRecordsCopy.textContent = t('recordsCopyBtn');
    }
    if (this.ui.btnRecordsReset) {
      this.ui.btnRecordsReset.disabled = !hasRecords;
    }
  }

  _copyBestRecord() {
    const records = this._readRecords();
    if (!records.length) return;
    const best = records[0];
    const shareText = t('recordsShareText', {
      time: this._formatRunTime(best.timeMs / 1000),
      crates: best.crates,
    });

    const onCopied = () => {
      if (this.ui.btnRecordsCopy) {
        this.ui.btnRecordsCopy.textContent = t('recordsCopiedBtn');
        clearTimeout(this._copyBtnTimer);
        this._copyBtnTimer = setTimeout(() => {
          if (this.ui.btnRecordsCopy) this.ui.btnRecordsCopy.textContent = t('recordsCopyBtn');
        }, 2200);
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareText).then(onCopied).catch(() => {
        this._fallbackCopyText(shareText);
        onCopied();
      });
    } else {
      this._fallbackCopyText(shareText);
      onCopied();
    }
  }

  _fallbackCopyText(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {
      // ignore
    }
  }

  _clearAllRecords() {
    try {
      localStorage.removeItem(RECORDS_KEY);
    } catch {
      // ignore
    }
    if (this.ui.recordsResetConfirmBar) {
      this.ui.recordsResetConfirmBar.classList.remove('open');
    }
    this._renderRecordsModal();
  }

  _toggleCamViewMode(forceMode = null) {
    this.camViewMode = forceMode || (this.camViewMode === 'follow' ? 'free' : 'follow');
    this.manualOrbitCooldown = 0;
    const isFree = this.camViewMode === 'free';
    if (this.ui.btnToggleCam) {
      this.ui.btnToggleCam.classList.toggle('free-mode', isFree);
    }
    if (this.ui.camModeLabel) {
      this.ui.camModeLabel.textContent = isFree ? t('camFree') : t('camFollow');
    }
    if (!forceMode) {
      this._showToast(isFree ? t('toastCamFree') : t('toastCamFollow'), 2600);
    }
  }

  _returnToWorkshop() {
    if (this.engrave.engravingActive) return;
    this.santa.teleport(0, 0, 11.2, Math.PI);
    this.camYaw = 0;
    this._showToast(t('toastReturnWorkshop'), 2200);
  }

  _setBreakerModal(open) {
    this.breakerModalOpen = open;
    this.santa.enabled = !open;
    this.ui.breakerModal.classList.toggle('open', open);
  }

  _togglePowerSwitch(idx) {
    const v = this.world.villages.find((item) => item.def.id === 'cabinet');
    if (!v || v.unlocked) return;

    v.switches[idx] = !v.switches[idx];
    this.sfx.switchClick(v.switches[idx]);
    this.world.updateBreakerLamps(v.switches);

    document.querySelectorAll('.breaker-switch').forEach((btn) => {
      const i = parseInt(btn.dataset.idx, 10);
      btn.classList.toggle('on', v.switches[i]);
    });

    if (v.switches.every(Boolean)) {
      v.unlocked = true;
      setTimeout(() => {
        this._setBreakerModal(false);
        this._collectVillageModule(v);
        this._showToast(t('toastCabinetUnlocked'), 3800);
      }, 320);
    }
  }

  _collectVillageModule(village) {
    if (village.collected) return;
    this.world.markVillageCollected(village.def.id);
    this.machine.markCollected(village.def.id);
    this.sfx.collect();

    const collected = this.machine.getCollectedCount();
    this._renderChecklist();
    this._updatePhaseUI();
    this._saveProgress();
    this._showModuleInfo(village.def.id);

    if (collected === MODULE_DEFS.length) {
      this._showToast(t('toastAllCollected'), 4500);
    } else {
      const mText = getModuleText(village.def.id);
      this._showToast(t('toastCollectedOne', { label: mText.label, n: collected }), 2600);
    }
  }

  _beginLaserEngraving() {
    this.ui.laserPanel.classList.remove('open');
    this.ui.engraveHud.classList.add('open');
    this._toggleChecklist(false);
    this._closeModuleInfo();
    this.santa.enabled = false;
    this.exhibitionTarget = 1;
    this.cameraMode = 'engrave';
    this.engrave.startLaserEngraving();
    this._showToast(t('toastLaserStarted'), 3500);
  }

  _triggerInteraction() {
    if (!this.currentInteraction) return;
    const act = this.currentInteraction;

    if (act.type === 'breaker') {
      this._setBreakerModal(true);
    } else if (act.type === 'collect') {
      this._collectVillageModule(act.village);
    } else if (act.type === 'assemble') {
      const ok = this.machine.snapAssembleModule(act.def.id);
      if (ok) {
        this.sfx.snapAssemble();
        this.cameraShake = 0.55;
        this.cameraShakeTimer = 0.18;
        this._renderChecklist();
        this._updatePhaseUI();
        this._saveProgress();
        this._showModuleInfo(act.def.id);

        const assembled = this.machine.getAssembledCount();
        if (assembled === MODULE_DEFS.length) {
          this._showToast(t('toastAllAssembled'), 4200);
          this.sfx.homingWhir();
          this.machine.startHomingSequence(() => {
            this.phase = 3;
            this._updatePhaseUI();
            this._saveProgress();
            this.sfx.collect();
            this._showToast(t('toastHomingDone'), 4400);
          });
        } else {
          const mText = getModuleText(act.def.id);
          this._showToast(t('toastAssembledOne', { label: mText.label, n: assembled }), 2200);
        }
      }
    } else if (act.type === 'placeCookie') {
      this.engrave.placeCookie();
      this._saveProgress();
      this.sfx.collect();
      this.ui.laserPanel.classList.add('open');
      this._showToast(t('toastCookiePlaced'), 3800);
    }
  }

  _evaluateInteractions() {
    this.currentInteraction = null;
    if (this.engrave.engravingActive || this.engrave.engravingDone || this.breakerModalOpen) {
      this.ui.interactPrompt.classList.remove('visible');
      return;
    }

    const p = this.santa.position;

    for (const v of this.world.villages) {
      if (v.collected) continue;
      const d = Math.hypot(p.x - v.pos.x, p.z - v.pos.z);
      if (d < 11.5) {
        const mText = getModuleText(v.def.id);
        if (!v.unlocked) {
          this.currentInteraction = {
            type: 'breaker',
            village: v,
            label: t('interactBreaker', { label: mText.label }),
          };
        } else {
          this.currentInteraction = {
            type: 'collect',
            village: v,
            label: t('interactCollect', { label: mText.label }),
          };
        }
        break;
      }
    }

    if (!this.currentInteraction && this.world.isInsideWorkshop(p)) {
      const distCenter = Math.hypot(p.x, p.z);
      if (distCenter < 13.8) {
        const nextMod = this.machine.getNextAssemblableModule();
        if (nextMod) {
          const mText = getModuleText(nextMod.id);
          this.currentInteraction = {
            type: 'assemble',
            def: nextMod,
            label: t('interactAssemble', { label: mText.label }),
          };
        } else if (this.machine.homingDone && !this.engrave.cookiePlaced) {
          this.currentInteraction = {
            type: 'placeCookie',
            label: t('interactCookie'),
          };
        }
      }
    }

    if (this.currentInteraction) {
      this.ui.interactText.textContent = this.currentInteraction.label;
      this.ui.interactPrompt.classList.add('visible');
    } else {
      this.ui.interactPrompt.classList.remove('visible');
    }
  }

  _renderChecklist() {
    const collected = this.machine.getCollectedCount();
    const assembled = this.machine.getAssembledCount();
    const pillLabel =
      collected < 7 ? t('pillProgress', { n: collected }) : t('pillAssemble', { n: assembled });
    this.ui.checklistPillText.textContent = pillLabel;
    this.ui.checklistCount.textContent =
      collected < 7 ? t('countCollect', { n: collected }) : t('countAssemble', { n: assembled });

    this.ui.checklist.innerHTML = '';
    for (const def of MODULE_DEFS) {
      const m = this.machine.modules.get(def.id);
      const mText = getModuleText(def.id);
      const li = document.createElement('li');
      li.className = 'module-item';
      if (m.assembled) li.classList.add('assembled');
      else if (m.collected) li.classList.add('collected');

      const checkChar = m.assembled ? '✓' : m.collected ? '•' : '';
      const badgeText = m.assembled
        ? t('badgeAssembled')
        : m.collected
        ? t('badgePending')
        : t('badgeMissing');

      li.innerHTML = `
        <span class="module-check">${checkChar}</span>
        <div class="module-info">
          <div class="module-village">${mText.village}</div>
          <div class="module-part">${mText.label}</div>
        </div>
        <span class="module-badge">${badgeText}</span>
      `;
      this.ui.checklist.appendChild(li);
    }
  }

  _updatePhaseUI() {
    const collected = this.machine.getCollectedCount();
    const assembled = this.machine.getAssembledCount();

    if (this.machine.homingDone) {
      this.phase = 3;
      this.ui.phasePill.className = 'phase-3';
      this.ui.phaseLabel.textContent = t('phase3Label');
      this.ui.objective.textContent = t('phase3Obj');
    } else if (collected === MODULE_DEFS.length || assembled > 0) {
      this.phase = 2;
      this.ui.phasePill.className = 'phase-2';
      this.ui.phaseLabel.textContent = t('phase2Label');
      this.ui.objective.textContent =
        assembled === MODULE_DEFS.length
          ? t('phase2HomingObj')
          : t('phase2Obj', { c: collected, a: assembled });
    } else {
      this.phase = 1;
      this.ui.phasePill.className = '';
      this.ui.phaseLabel.textContent = t('phase1Label');
      this.ui.objective.textContent = t('phase1Obj');
    }
  }

  _showToast(message, durationMs = 2800) {
    this.ui.toast.textContent = message;
    this.ui.toast.classList.add('visible');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.ui.toast.classList.remove('visible');
    }, durationMs);
  }

  _updateRadarAndSpeedometer() {
    // --- 1) Radar scaled to vast 340-unit world radius ---
    const ctx = this.ui.radarCtx;
    const S = 144;
    const cx = S / 2;
    const cy = S / 2;
    const scale = 65 / 345; // 65px radar radius covers 345 world units!

    ctx.clearRect(0, 0, S, S);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.2)';
    ctx.lineWidth = 1;
    for (const r of [22, 44, 65]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Central Workshop beacon square
    ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx - 5, cy - 5, 10, 10);
    ctx.strokeRect(cx - 5, cy - 5, 10, 10);

    let nearestLabel = this.world.isInsideWorkshop(this.santa.position)
      ? t('locWorkshop')
      : t('locPlains');

    for (const v of this.world.villages) {
      const vx = cx + v.pos.x * scale;
      const vy = cy + v.pos.z * scale;
      ctx.beginPath();
      ctx.arc(vx, vy, v.collected ? 3.5 : 4.8, 0, Math.PI * 2);
      ctx.fillStyle = v.collected ? '#10b981' : v.color;
      ctx.fill();
      if (!v.collected) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      if (Math.hypot(this.santa.position.x - v.pos.x, this.santa.position.z - v.pos.z) < 26) {
        nearestLabel = getModuleText(v.def.id).village;
      }
    }

    // Santa position & heading arrow
    const sx = Math.max(8, Math.min(S - 8, cx + this.santa.position.x * scale));
    const sy = Math.max(8, Math.min(S - 8, cy + this.santa.position.z * scale));
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-this.santa.facingYaw + Math.PI);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    this.ui.locationLabel.textContent = nearestLabel;

    // --- 2) Dynamic Musou Speedometer HUD (0 -> ~106 km/h run -> ~260 km/h Shift Boost) ---
    const kmh = Math.round(this.santa.currentSpeed * 3.02);
    const pct = Math.min(100, (kmh / 260) * 100);
    this.ui.speedVal.textContent = kmh;
    this.ui.speedBarFill.style.width = `${pct.toFixed(0)}%`;

    const boosting = this.santa.isSprinting;
    this.ui.speedHud.classList.toggle('boosting', boosting);
    this.ui.speedModeTag.textContent = boosting
      ? t('speedSprint')
      : !this.santa.isGrounded
      ? t('speedAir')
      : kmh > 10
      ? t('speedRun')
      : t('speedIdle');
  }

  _updateDualLighting(dt) {
    this.exhibitionBlend += (this.exhibitionTarget - this.exhibitionBlend) * Math.min(1, dt * 1.9);
    const b = this.exhibitionBlend;

    // Smoothly blend BotW bright winter fog (#cfe8f7, 0.0035) <-> Dark Exhibition Studio (#070A0F, 0.022)
    this.scene.background.lerpColors(this.botwFogColor, this.studioBgColor, b);
    this.scene.fog.color.copy(this.scene.background);
    this.scene.fog.density = 0.0035 * (1 - b) + 0.022 * b;

    // BotW Daylight fades out
    this.botwHemi.intensity = 1.15 * (1 - b);
    this.winterSun.intensity = 2.2 * (1 - b);

    // Move sun shadow frustum with Santa (including elevation Y on tall 0..22 hills!)
    if (b < 0.99) {
      const px = this.santa.position.x;
      const py = this.santa.position.y;
      const pz = this.santa.position.z;
      this.winterSun.target.position.set(px, py, pz);
      this.winterSun.position.set(px + this.sunOffset.x, py + this.sunOffset.y, pz + this.sunOffset.z);
    }

    // Exhibition Studio Three-Point Lighting fades in
    this.studioKey.intensity = 2.75 * b;
    this.studioRim.intensity = 2.25 * b;
    this.studioHemi.intensity = 0.9 * b;

    this.world.setExhibitionBlend(b);
  }

  _updateCamera(dt) {
    // 1) Dynamic FOV Stretch: 60 (normal) <-> 82 (Shift Musou Sprint!)
    const targetFov =
      this.cameraMode === 'follow' && this.santa.isSprinting ? this.sprintFov : this.baseFov;
    const fovLerp = targetFov > this.currentFov ? 6.5 : 8.0;
    this.currentFov += (targetFov - this.currentFov) * Math.min(1, dt * fovLerp);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.02) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    // 2) Camera Positioning
    if (this.cameraMode === 'follow') {
      const inWs = this.world.isInsideWorkshop(this.santa.position) && this.santa.position.y < 14;
      const desiredPos = new THREE.Vector3();
      const target = new THREE.Vector3();

      if (this.camViewMode === 'follow') {
        // --- HEROIC THIRD-PERSON AUTO-FOLLOW CAM (~20° behind-and-above, pure WASD friendly!) ---
        if (!this.isDragging && this.manualOrbitCooldown > 0) {
          this.manualOrbitCooldown = Math.max(0, this.manualOrbitCooldown - dt);
        }

        // Smoothly glide camera behind Santa's shoulders when steering/running with WASD
        // (Avoids jarring 180° flip when tapping S backward, and pauses 2s after manual mouse peek)
        const movingNonBack = this.santa.currentSpeed > 1.2 && !this.santa.keys.backward;
        if (!this.isDragging && this.manualOrbitCooldown <= 0) {
          if (movingNonBack) {
            const behindYaw = this.santa.facingYaw - Math.PI;
            let yawDiff = behindYaw - this.camYaw;
            while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
            while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
            const turnFollow = this.santa.isSprinting ? 3.2 : 2.3;
            this.camYaw += yawDiff * Math.min(1, dt * turnFollow);
          }
          // Gently settle pitch back to golden ~20° angle (0.35 rad)
          this.camPitch += (0.35 - this.camPitch) * Math.min(1, dt * 2.5);
        }

        // Behind-and-above golden offsets: dist 13.6 (11.2 indoors), height 5.4 (4.5 indoors) -> ~21° angle
        const followDist = inWs ? 11.2 : 13.6;
        const followHeight = inWs ? 4.5 : 5.4;

        // Allow subtle vertical pitch adjustment when peeking with mouse
        const pitchOffset = (this.camPitch - 0.35) * 8.0;
        const camYOffset = Math.max(2.6, Math.min(10.5, followHeight + pitchOffset));

        desiredPos.set(
          this.santa.position.x + Math.sin(this.camYaw) * followDist,
          this.santa.position.y + camYOffset,
          this.santa.position.z + Math.cos(this.camYaw) * followDist
        );

        // LookAt: upper-mid body (y + 2.7) extended slightly forward (+4.0) to see both slope & horizon shrines!
        const forwardLookDist = inWs ? 2.2 : 4.2;
        target.set(
          this.santa.position.x - Math.sin(this.camYaw) * forwardLookDist,
          this.santa.position.y + 2.75,
          this.santa.position.z - Math.cos(this.camYaw) * forwardLookDist
        );
      } else {
        // --- FREE ORBIT CAM (Manual mouse rotation & scroll zoom) ---
        target.set(
          this.santa.position.x,
          this.santa.position.y + 4.0,
          this.santa.position.z
        );
        const effectiveDist = inWs ? Math.min(this.camDist, 14.5) : this.camDist;
        const horiz = Math.cos(this.camPitch) * effectiveDist;
        desiredPos.set(
          target.x + Math.sin(this.camYaw) * horiz,
          target.y + Math.sin(this.camPitch) * effectiveDist,
          target.z + Math.cos(this.camYaw) * horiz
        );
      }

      // Terrain anti-clipping on target position (always at least +2.2 units above rolling hills!)
      const desiredGround = this.world.getTerrainHeight(desiredPos.x, desiredPos.z);
      if (desiredPos.y < desiredGround + 2.2) desiredPos.y = desiredGround + 2.2;

      if (inWs) {
        desiredPos.x = Math.max(-14.6, Math.min(14.6, desiredPos.x));
        desiredPos.z = Math.max(-12.6, Math.min(15.5, desiredPos.z));
        desiredPos.y = Math.min(12.4, desiredPos.y);
      }

      // Smooth frame-rate-independent lerp (~0.10 per 60fps frame; slightly snappier at 260 km/h sprint)
      const baseLerp = this.santa.isSprinting ? 0.16 : 0.10;
      const posAlpha = 1 - Math.pow(1 - baseLerp, dt * 60);
      const lookAlpha = 1 - Math.pow(1 - 0.16, dt * 60);
      this.camera.position.lerp(desiredPos, posAlpha);
      this.cameraLookTarget.lerp(target, lookAlpha);

      // Secondary post-lerp ground safety clamp so camera NEVER dips into hills mid-transition
      const curGround = this.world.getTerrainHeight(this.camera.position.x, this.camera.position.z);
      if (this.camera.position.y < curGround + 2.0) {
        this.camera.position.y = curGround + 2.0;
      }
    } else if (this.cameraMode === 'engrave') {
      const orbitA = 0.55 + Math.sin(this.elapsed * 0.45) * 0.38;
      const desiredPos = new THREE.Vector3(Math.sin(orbitA) * 11.2, 8.9, Math.cos(orbitA) * 11.2);
      const target = new THREE.Vector3(0, 6.0, 0.2);
      this.camera.position.lerp(desiredPos, Math.min(1, dt * 2.6));
      this.cameraLookTarget.lerp(target, Math.min(1, dt * 3.5));
    } else if (this.cameraMode === 'zoomCookie') {
      this.zoomElapsed += dt;
      const desiredPos = new THREE.Vector3(0.4, 7.05, 1.35);
      const target = new THREE.Vector3(0, this.engrave.cookieTopY, 0);
      this.camera.position.lerp(desiredPos, Math.min(1, dt * 2.8));
      this.cameraLookTarget.lerp(target, Math.min(1, dt * 4.2));

      if (this.zoomElapsed > 1.55 && !this.engrave.scopeActive) {
        this.ui.engraveHud.classList.remove('open');
        this.ui.microscopeOverlay.classList.add('open');
        this.engrave.setMicroscopeVisible(true);
      }
    } else if (this.cameraMode === 'studioOrbit') {
      const target = new THREE.Vector3(0, 5.4, 0);
      const dist = Math.max(8, Math.min(20, this.camDist));
      const horiz = Math.cos(this.camPitch) * dist;
      const desiredPos = new THREE.Vector3(
        Math.sin(this.camYaw) * horiz,
        target.y + Math.sin(this.camPitch) * dist,
        Math.cos(this.camYaw) * horiz
      );
      this.camera.position.lerp(desiredPos, Math.min(1, dt * 7));
      this.cameraLookTarget.lerp(target, Math.min(1, dt * 8));
    }

    // 3) Timed Camera Shake (crisp micro-shake for crate smashes, landings & assembly snaps)
    if (this.cameraShakeTimer > 0) {
      this.cameraShakeTimer = Math.max(0, this.cameraShakeTimer - dt);
      const env = this.cameraShakeTimer / Math.max(0.01, this.cameraShakeDuration);
      const amp = this.cameraShake * Math.min(1, env);
      this.camera.position.x += (Math.random() - 0.5) * amp;
      this.camera.position.y += (Math.random() - 0.5) * amp;
      if (this.cameraShakeTimer === 0) this.cameraShake = 0;
    }

    this.camera.lookAt(this.cameraLookTarget);
  }

  _triggerShake(amp, duration = 0.12) {
    if (amp >= this.cameraShake || this.cameraShakeTimer <= 0) {
      this.cameraShake = amp;
      this.cameraShakeDuration = duration;
      this.cameraShakeTimer = duration;
    }
  }

  // =========================================================================
  // SHRINE & MODULE RAYCASTER CLICKING + COMIC QUICK-INFO DIALOG
  // =========================================================================
  _collectPickableMeshes() {
    this.pickableMeshes = [];
    // 1) All 7 Ancient Photonic Shrines (altars, columns, floating collectible modules incl. async GLBs)
    for (const v of this.world.villages) {
      if (v.group) {
        v.group.traverse((child) => {
          if (child.isMesh && !child.userData.ignorePick) {
            child.userData.shrineModuleId = v.def.id;
            this.pickableMeshes.push(child);
          }
        });
      }
    }
    // 2) Workshop central machine (pre-placed welded steel base stand + assembled/ghost modules)
    if (this.machine && this.machine.root) {
      this.machine.root.traverse((obj) => {
        if (obj.isMesh) {
          obj.userData.shrineModuleId = 'base';
          this.pickableMeshes.push(obj);
        }
      });
      for (const [id, mod] of this.machine.modules.entries()) {
        for (const grp of [mod.solid, mod.ghost, mod.extraSolid, mod.extraGhost, mod.staticSolid, mod.staticGhost]) {
          if (!grp) continue;
          grp.traverse((obj) => {
            if (obj.isMesh) obj.userData.shrineModuleId = id;
          });
        }
      }
    }
  }

  _isHierarchyVisible(obj) {
    let cur = obj;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  _handleSceneClick(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickableMeshes, false);

    let hitModuleId = null;
    for (let i = 0; i < hits.length; i++) {
      const obj = hits[i].object;
      if (!this._isHierarchyVisible(obj)) continue;
      if (obj.userData && obj.userData.shrineModuleId) {
        hitModuleId = obj.userData.shrineModuleId;
        break;
      }
    }

    if (hitModuleId) {
      this.sfx.uiClick();
      this._showModuleInfo(hitModuleId);
    } else if (this.activeInfoModuleId) {
      // Clicking empty snow/sky dismisses the open info card cleanly
      this._closeModuleInfo();
    }
  }

  _showModuleInfo(moduleId) {
    if (!moduleId || !this.ui.moduleInfoCard) return;
    this.activeInfoModuleId = moduleId;
    this._refreshModuleInfo();

    const card = this.ui.moduleInfoCard;
    card.classList.add('open');
    card.classList.remove('pop');
    void card.offsetWidth; // trigger fresh Comic Pop-in animation
    card.classList.add('pop');
  }

  _refreshModuleInfo() {
    if (!this.activeInfoModuleId || !this.ui.moduleInfoCard) return;
    const id = this.activeInfoModuleId;
    const info = getModuleInfo(id);

    this.ui.moduleInfoTag.textContent = info.tag;
    this.ui.moduleInfoTitle.textContent = info.title;
    this.ui.moduleInfoDesc.textContent = info.desc;
    if (this.ui.moduleInfoCloseHint) {
      this.ui.moduleInfoCloseHint.textContent = t('infoCloseHint');
    }

    const badge = this.ui.moduleInfoStatus;
    badge.classList.remove('collected', 'assembled');
    if (id === 'base') {
      badge.textContent = t('infoStatusInstalled');
      badge.classList.add('assembled');
    } else {
      const mod = this.machine.modules.get(id);
      if (mod && mod.assembled) {
        badge.textContent = t('infoStatusAssembled');
        badge.classList.add('assembled');
      } else if (mod && mod.collected) {
        badge.textContent = t('infoStatusCollected');
        badge.classList.add('collected');
      } else {
        badge.textContent = t('infoStatusMissing');
      }
    }
  }

  _closeModuleInfo() {
    this.activeInfoModuleId = null;
    if (this.ui && this.ui.moduleInfoCard) {
      this.ui.moduleInfoCard.classList.remove('open', 'pop');
    }
  }

  // =========================================================================
  // DEMO MODE (?demo=true): LIVE COMIC INPUT VISUALIZER & CHOREOGRAPHY HOOK
  // =========================================================================
  _initDemoVisualizer() {
    this.ivBanner = document.getElementById('iv-action-banner');
    this.ivKeyEls = new Map();
    document.querySelectorAll('#input-visualizer .iv-key').forEach((el) => {
      this.ivKeyEls.set(el.dataset.key, el);
    });

    const normalizeKey = (code) => {
      if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
      return code;
    };

    window.addEventListener('keydown', (e) => {
      const k = normalizeKey(e.code);
      if (!this.ivKeyEls.has(k)) return;
      this.demoPressedKeys.add(k);
      const el = this.ivKeyEls.get(k);
      if (el) el.classList.add('pressed');

      if (k === 'Space') {
        this.demoStickyAction = { key: 'ivJump', boost: true };
        this.demoStickyTimer = 0.85;
      } else if (k === 'KeyV') {
        this.demoStickyAction = { key: 'ivCam', boost: false };
        this.demoStickyTimer = 1.4;
      } else if (k === 'KeyE') {
        this.demoStickyAction = { key: 'ivInteract', boost: true };
        this.demoStickyTimer = 1.8;
      }
      this._updateInputVisualizerBanner();
    });

    window.addEventListener('keyup', (e) => {
      const k = normalizeKey(e.code);
      if (!this.ivKeyEls.has(k)) return;
      this.demoPressedKeys.delete(k);
      const el = this.ivKeyEls.get(k);
      if (el) el.classList.remove('pressed');
      this._updateInputVisualizerBanner();
    });

    window.addEventListener('blur', () => {
      this.demoPressedKeys.clear();
      this.ivKeyEls.forEach((el) => el.classList.remove('pressed'));
      this._updateInputVisualizerBanner();
    });

    // Expose clean read/alignment helper for Playwright automated tutorial recording
    window.__SANTA_DEMO__ = {
      getState: () => {
        const laserV = this.world.villages.find((v) => v.def.id === 'laser');
        const distToShrine = laserV
          ? Math.hypot(this.santa.position.x - laserV.pos.x, this.santa.position.z - laserV.pos.z)
          : 999;
        return {
          gameState: this.gameState,
          x: this.santa.position.x,
          y: this.santa.position.y,
          z: this.santa.position.z,
          distToShrine,
          crushCombo: this.crushCombo,
          canInteract: Boolean(this.currentInteraction),
          infoOpen: Boolean(this.activeInfoModuleId),
        };
      },
      approachShrine: (id = 'laser') => {
        const v = this.world.villages.find((item) => item.def.id === id);
        if (!v) return;
        const len = Math.hypot(v.pos.x, v.pos.z) || 1;
        const dx = v.pos.x / len;
        const dz = v.pos.z / len;
        const tx = v.pos.x - dx * 8.5;
        const tz = v.pos.z - dz * 8.5;
        const ty = this.world.getWalkableHeight(tx, tz);
        const yaw = Math.atan2(dx, dz);
        this.santa.teleport(tx, ty, tz, yaw);
        this.camYaw = yaw - Math.PI;
      },
      approachStarPeak: () => {
        const st = this.world.photonicStar;
        if (!st) return;
        const tx = st.pos.x + 6.5;
        const tz = st.pos.z + 6.5;
        const ty = this.world.getWalkableHeight(tx, tz);
        const yaw = Math.atan2(st.pos.x - tx, st.pos.z - tz);
        this.santa.teleport(tx, ty, tz, yaw);
        this.camYaw = yaw - Math.PI;
      },
    };

    this._updateInputVisualizerBanner();
  }

  _updateInputVisualizerBanner() {
    if (!this.ivBanner) return;
    const keys = this.demoPressedKeys;
    const moving = keys.has('KeyW') || keys.has('KeyA') || keys.has('KeyS') || keys.has('KeyD');
    const sprinting = keys.has('Shift');

    this.ivBanner.classList.remove('active', 'boost');
    if (this.demoStickyTimer > 0 && this.demoStickyAction) {
      this.ivBanner.textContent = `▶ ${t(this.demoStickyAction.key)}`;
      this.ivBanner.classList.add(this.demoStickyAction.boost ? 'boost' : 'active');
    } else if (sprinting && moving) {
      this.ivBanner.textContent = `⚡ ${t('ivSprint')}`;
      this.ivBanner.classList.add('boost');
    } else if (keys.has('Space')) {
      this.ivBanner.textContent = `🚀 ${t('ivJump')}`;
      this.ivBanner.classList.add('boost');
    } else if (moving) {
      this.ivBanner.textContent = `▶ ${t('ivMove')}`;
      this.ivBanner.classList.add('active');
    } else if (keys.has('KeyV')) {
      this.ivBanner.textContent = `🎥 ${t('ivCam')}`;
      this.ivBanner.classList.add('active');
    } else if (keys.has('KeyE')) {
      this.ivBanner.textContent = `🏛️ ${t('ivInteract')}`;
      this.ivBanner.classList.add('boost');
    } else {
      this.ivBanner.textContent = t('ivStandby');
    }
  }

  _resetCrushCombo() {
    this.crushCombo = 0;
    this.crushComboTimer = 0;
    if (this.ui && this.ui.crushCombo) {
      this.ui.crushCombo.classList.remove('visible', 'pop');
    }
  }

  _onCratesSmashed(brokenCount, heavyCount) {
    this.runCratesSmashed += brokenCount;
    this.crushCombo += brokenCount;
    this.crushComboTimer = 3.2;

    const isHeavyEvent = heavyCount > 0 || brokenCount >= 2;
    // Small crate -> 0.06s snappy micro-shake; Large crate / Multi-hit -> 0.12s heavy shake!
    this._triggerShake(isHeavyEvent ? 0.68 : 0.34, isHeavyEvent ? 0.12 : 0.06);

    // Subtle 0.025s hitstop ONLY on Large Crate impacts for extra Kingpin punch without stutter!
    if (heavyCount > 0) {
      this.hitstopTimer = 0.026;
    }

    // Procedural Web Audio wood-shatter SFX
    this.sfx.woodSmash(isHeavyEvent, this.crushCombo);

    // Update bouncing CRUSH xN! comic combo badge
    if (this.ui.crushCombo) {
      this.ui.crushCombo.textContent = t('crushCombo', { n: this.crushCombo });
      this.ui.crushCombo.classList.add('visible');
      this.ui.crushCombo.classList.remove('pop');
      void this.ui.crushCombo.offsetWidth;
      this.ui.crushCombo.classList.add('pop');
    }
  }

  _resetGame(silent = false) {
    this.phase = 1;
    this.exhibitionTarget = 0;
    this.cameraMode = 'follow';
    this.santa.enabled = this.gameState === 'PLAYING';
    this.santa.teleport(0, 0, 10.2, Math.PI);
    this.camYaw = 0;
    this.camPitch = 0.35;
    this.camDist = 14.0;
    this.manualOrbitCooldown = 0;
    this._toggleCamViewMode('follow');
    this._toggleChecklist(false);

    this.world.reset();
    this.machine.reset();
    this.engrave.reset();
    this.santa.clearStarFlight();
    this._updateStarFlightUI();
    this._closeModuleInfo();
    this._resetCrushCombo();
    this.runTimerSec = 0;
    this.runTimerCleared = false;
    this.runCratesSmashed = 0;
    this.runRecordSaved = false;
    this.runTimerActive = this.gameState === 'PLAYING';
    this._updateSpeedrunTimerUI();
    this._updateStarFlightUI();

    this.ui.laserPanel.classList.remove('open');
    this.ui.engraveHud.classList.remove('open');
    this.ui.microscopeOverlay.classList.remove('open');
    document.querySelectorAll('.breaker-switch').forEach((btn) => btn.classList.remove('on'));

    this._renderChecklist();
    this._updatePhaseUI();
    if (!silent) {
      this._showToast(t('toastReset'), 3200);
    }
  }

  _updateMenuCamera(dt) {
    // Smoothly maintain natural wide-angle FOV 68 in MENU (no fisheye distortion)
    this.currentFov += (this.menuFov - this.currentFov) * Math.min(1, dt * 6);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.02) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    // Smooth animated reset when user clicks "重置片頭視角"
    if (this.menuCamResetting) {
      this.camera.position.lerp(this.menuHeroCamPos, Math.min(1, dt * 5.5));
      this.menuControls.target.lerp(this.menuHeroTarget, Math.min(1, dt * 5.5));
      if (
        this.camera.position.distanceTo(this.menuHeroCamPos) < 0.08 &&
        this.menuControls.target.distanceTo(this.menuHeroTarget) < 0.08
      ) {
        this.menuCamResetting = false;
      }
    } else if (!this.menuInteracting) {
      // After 3 seconds without user drag/zoom, gently start OrbitControls autoRotate (speed 0.5)
      this.menuIdleTime += dt;
      if (this.menuIdleTime >= 3.0) {
        this.menuControls.autoRotate = true;
        this.menuControls.autoRotateSpeed = 0.5;
      }
    }

    this.menuControls.update();

    // Prevent OrbitControls camera from ever clipping through Workshop walls/ceiling when inside Workshop!
    if (this.world.isInsideWorkshop(this.santa.position)) {
      this.menuControls.target.x = Math.max(-10.5, Math.min(10.5, this.menuControls.target.x));
      this.menuControls.target.y = Math.max(1.5, Math.min(9.5, this.menuControls.target.y));
      this.menuControls.target.z = Math.max(-9.5, Math.min(10.5, this.menuControls.target.z));

      this.camera.position.x = Math.max(-14.2, Math.min(14.2, this.camera.position.x));
      this.camera.position.y = Math.max(1.4, Math.min(12.4, this.camera.position.y));
      this.camera.position.z = Math.max(-12.4, Math.min(16.5, this.camera.position.z));
    }
  }

  _updateStarFlightUI() {
    if (!this.ui || !this.ui.starFlightPill) return;
    const rem = this.santa ? this.santa.starFlightTimer : 0;
    const active = this.gameState === 'PLAYING' && rem > 0;
    this.ui.starFlightPill.classList.toggle('active', active);
    this.ui.starFlightPill.classList.toggle('warning', active && rem <= 2.0);
    if (active) {
      const secs = Math.ceil(rem);
      if (this.ui.starFlightLabel) {
        this.ui.starFlightLabel.textContent = t('starFlightPill', { s: secs });
      }
      if (this.ui.starFlightHint) {
        this.ui.starFlightHint.textContent = t('starFlightHint');
      }
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    // Update procedural Web Audio ambient soundscape (Menu pad, Workshop hum/crackles, Arctic sprint wind)
    this.ambient.update(dt, {
      gameState: this.gameState,
      isInsideWorkshop: this.world.isInsideWorkshop(this.santa.position),
      speedRatio: Math.min(1, this.santa.currentSpeed / Math.max(1, this.santa.sprintSpeed)),
      isSprinting: this.santa.isSprinting,
      engravingActive: this.engrave.engravingActive,
    });

    // Manga radial speed lines overlay: active ONLY while Shift-sprinting in PLAYING mode
    const showSpeedLines =
      this.gameState === 'PLAYING' &&
      this.cameraMode === 'follow' &&
      this.santa.isSprinting;
    if (this.ui.speedLines) {
      this.ui.speedLines.classList.toggle('active', showSpeedLines);
    }

    // In 2D Comic MENU mode: run lightweight parallax + Canvas 2D snow-dust/sparks (saves GPU!)
    if (this.gameState === 'MENU') {
      this._updateComicMenuFX(dt);
      return;
    }

    // Brief 0.026s Hitstop on Large Crate smash for weighty Dynasty Warriors impact feel!
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this._updateCamera(dt);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // Animate 3D entities (Workshop Tour showcase & full Playing mode)
    this.santa.update(
      dt,
      this.camYaw,
      (pos, r) => this.world.resolveCollision(pos, r),
      (x, z) => this.world.getWalkableHeight(x, z)
    );
    this.santa.setCarryingGlow(this.machine.hasUnassembledCollected(), this.elapsed);

    // Check high-speed crate smashing collisions in PLAYING mode
    if (this.gameState === 'PLAYING' && this.santa.enabled) {
      const smashRes = this.world.checkCrateCollisions(
        this.santa.position,
        this.santa.velocity,
        this.santa.isSprinting
      );
      if (smashRes.brokenCount > 0) {
        this._onCratesSmashed(smashRes.brokenCount, smashRes.heavyCount);
      }

      // Check secret mountain-peak Photonic Star pickup (isolated 12s flight Easter egg!)
      if (this.world.checkPhotonicStarPickup(this.santa.position)) {
        this.santa.activateStarFlight(12.0);
        this.sfx.starPickup();
        this._triggerShake(0.35, 0.14);
        this._showToast(t('toastStarPickup'), 4200);
      }
      this._updateStarFlightUI();

      // Auto-fade CRUSH xN! combo counter after 3.2s idle
      if (this.crushComboTimer > 0) {
        this.crushComboTimer -= dt;
        if (this.crushComboTimer <= 0) {
          this._resetCrushCombo();
        }
      }
      if (this.demoMode && this.demoStickyTimer > 0) {
        this.demoStickyTimer = Math.max(0, this.demoStickyTimer - dt);
        if (this.demoStickyTimer === 0) {
          this.demoStickyAction = null;
          this._updateInputVisualizerBanner();
        }
      }
    }

    this.world.update(dt, this.elapsed, this.exhibitionBlend, this.santa.position);
    this.machine.update(dt, this.elapsed);
    this.engrave.update(dt, this.elapsed);

    this._updateDualLighting(dt);

    if (this.gameState === 'WORKSHOP_TOUR') {
      this._updateMenuCamera(dt);
    } else if (this.gameState === 'BRIEFING') {
      // Gentle living showcase sway inside the 3D Workshop while timer stays frozen at 00:00.00
      this._updateBriefingTypewriter(dt);
      const swayX = Math.sin(this.elapsed * 0.55) * 0.28;
      const swayY = Math.cos(this.elapsed * 0.42) * 0.12;
      this.camera.position.set(
        this.briefingCamBasePos.x + swayX,
        this.briefingCamBasePos.y + swayY,
        this.briefingCamBasePos.z
      );
      this.camera.lookAt(this.briefingCamLookAt);
    } else {
      if (this.runTimerActive && !this.runTimerCleared) {
        this.runTimerSec += dt;
        this._updateSpeedrunTimerUI();
    this._updateStarFlightUI();
      }
      this._evaluateInteractions();
      this._updateCamera(dt);
      this._updateRadarAndSpeedometer();
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// Launch game
const __gameInstance = new SantaPhotonicsGame();
if (new URLSearchParams(window.location.search).get('tas') === 'true') {
  window.__SANTA_GAME__ = __gameInstance;
}
