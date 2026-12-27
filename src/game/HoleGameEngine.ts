import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import {
  FloatingPopup,
  GameSnapshot,
  LevelDef,
  LevelTheme,
  OffscreenTargetHint,
  PropKind,
  PropSpec,
  TargetProgress,
} from './types';
import { createPropMesh, createPropPhysicsShape, PROP_SPECS } from './propFactory';
import { soundEngine } from './sound';

const GROUP_GROUND = 1;
const GROUP_PROP = 2;
const GROUP_SHAFT = 4;
const GROUP_WALL = 8;

const FIT_RATIO = 0.90;
const FIXED_DT = 1 / 60;

interface PropEntity {
  id: number;
  kind: PropKind;
  spec: PropSpec;
  isTarget: boolean;
  body: CANNON.Body;
  mesh: THREE.Group;
  beacon?: THREE.Group;
  beaconMat?: THREE.MeshStandardMaterial;
  haloRing?: THREE.Mesh;
  haloMat?: THREE.MeshBasicMaterial;
  fallingIntoHole: boolean;
  swallowed: boolean;
  lastWobbleAt: number;
  instanceBatch?: number;
  instanceIndex?: number;
  bodyActive: boolean;
}

interface PropInstanceBatch {
  props: PropEntity[];
  meshes: THREE.InstancedMesh[];
  localMatrices: THREE.Matrix4[];
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  rotSpeed: THREE.Vector3;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  duration: number;
  startScale: number;
  endScale: number;
}

export interface EngineCallbacks {
  onSnapshot: (snapshot: GameSnapshot) => void;
  onPopup: (popup: FloatingPopup) => void;
  onLevelComplete: (stats: {
    levelId: number;
    score: number;
    elapsedSeconds: number;
    stars: number;
  }) => void;
}

function createFloorTexture(theme: LevelTheme): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.floorPrimary;
  ctx.fillRect(0, 0, size, size);

  if (theme.floorPattern === 'checkered') {
    const tiles = 4;
    const step = size / tiles;
    ctx.fillStyle = theme.floorSecondary;
    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        if ((x + y) % 2 === 1) {
          ctx.fillRect(x * step, y * step, step, step);
        }
      }
    }
    ctx.strokeStyle = theme.floorAccent;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 3;
    for (let i = 0; i <= tiles; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(size, i * step);
      ctx.stroke();
    }
  } else if (theme.floorPattern === 'planks') {
    const rows = 8;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = r % 2 === 0 ? theme.floorPrimary : theme.floorSecondary;
      ctx.fillRect(0, r * rowH, size, rowH);
      ctx.strokeStyle = theme.floorAccent;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.strokeRect(0, r * rowH, size, rowH);
      const seamX = ((r * 173) % (size - 80)) + 40;
      ctx.beginPath();
      ctx.moveTo(seamX, r * rowH);
      ctx.lineTo(seamX, (r + 1) * rowH);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  } else if (theme.floorPattern === 'cobble') {
    const cols = 6;
    const rows = 6;
    const w = size / cols;
    const h = size / rows;
    ctx.fillStyle = theme.floorAccent;
    ctx.fillRect(0, 0, size, size);
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (w * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? theme.floorPrimary : theme.floorSecondary;
        const px = c * w + offset + 4;
        const py = r * h + 4;
        ctx.beginPath();
        ctx.roundRect(px, py, w - 8, h - 8, 12);
        ctx.fill();
      }
    }
  } else if (theme.floorPattern === 'asphalt') {
    ctx.fillStyle = theme.floorPrimary;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = theme.floorSecondary;
    for (let i = 0; i < 650; i++) {
      const rx = (i * 73) % size;
      const ry = (i * 197) % size;
      ctx.fillRect(rx, ry, 5, 5);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, size - 12, size - 12);
  } else {
    // Marble tiles
    const tiles = 4;
    const step = size / tiles;
    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? theme.floorPrimary : theme.floorSecondary;
        ctx.fillRect(x * step, y * step, step, step);
      }
    }
    ctx.strokeStyle = theme.floorAccent;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 3;
    for (let i = 0; i <= tiles; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(size, i * step);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createPitWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1e293b');
  grad.addColorStop(0.16, '#0f172a');
  grad.addColorStop(0.55, '#050814');
  grad.addColorStop(1.0, '#02040a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class HoleGameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private world: CANNON.World;

  private level!: LevelDef;
  private status: 'menu' | 'playing' | 'won' = 'menu';

  // Hole state
  private holePos = new THREE.Vector2(0, 0);
  private holeVel = new THREE.Vector2(0, 0);
  private holeRadius = 0.9;
  private targetHoleRadius = 0.9;
  private visualHoleRadius = 0.9;
  private holeBounce = 0;
  private holeXp = 0;
  private holeTier = 1;
  private tierProgress = 0;

  // Score & progression
  private score = 0;
  private combo = 0;
  private comboTimer = 0;
  private swallowedCount = 0;
  private elapsedSeconds = 0;
  private starsEarned = 0;
  private hasMoved = false;
  private targetCollected = new Map<PropKind, number>();
  private tooBigMessage: string | null = null;
  private tooBigTimer = 0;

  // Visual objects
  private levelGroup = new THREE.Group();
  private instanceBatches: PropInstanceBatch[] = [];
  private readonly instanceRoot = new THREE.Matrix4();
  private readonly instancePart = new THREE.Matrix4();
  private readonly instancePos = new THREE.Vector3();
  private readonly instanceQuat = new THREE.Quaternion();
  private readonly instanceScale = new THREE.Vector3(1, 1, 1);
  private readonly hiddenScale = new THREE.Vector3(0, 0, 0);
  private holeUniforms = {
    uHolePos: { value: new THREE.Vector2(0, 0) },
    uHoleRadius: { value: 0.9 },
  };
  private progressUniforms = {
    uProgress: { value: 0 },
    uColor: { value: new THREE.Color('#fbbf24') },
    uBgColor: { value: new THREE.Color('#0f172a') },
  };
  private holeGroup = new THREE.Group();
  private pitWallMesh!: THREE.Mesh;
  private pitBottomMesh!: THREE.Mesh;
  private rimMesh!: THREE.Mesh;
  private progressRingMesh!: THREE.Mesh;
  private steerReticle!: THREE.Mesh;

  // Physics
  private props: PropEntity[] = [];
  private shaftBodies: CANNON.Body[] = [];
  private shaftSegments = 12;
  private lastShaftRadius = -1;
  private propMaterial = new CANNON.Material('prop');
  private groundMaterial = new CANNON.Material('ground');

  // FX
  private particles: BurstParticle[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private cameraShake = 0;
  private popupIdCounter = 1;
  private propIdCounter = 1;

  // Input
  private keys = new Set<string>();
  private pointerDown = false;
  private activePointerId: number | null = null;
  private pointerTarget: THREE.Vector2 | null = null;
  private pointerNdc = new THREE.Vector2();
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private hapticsEnabled = true;
  private joystick = {
    active: false,
    originX: 0,
    originY: 0,
    knobX: 0,
    knobY: 0,
    vecX: 0,
    vecZ: 0,
    radius: 72,
  };
  private touchSteer = {
    active: false,
    clientX: 0,
    clientY: 0,
  };

  // Loop
  private rafId = 0;
  private lastTime = 0;
  private hudEmitAccum = 0;
  private disposed = false;

  // Reusable vectors
  private tmpVec3 = new THREE.Vector3();
  private camLookAt = new THREE.Vector3(0, 0, 0);

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 220);
    this.camera.position.set(0, 15, 12);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5));
    this.renderer.shadowMap.enabled = !coarse;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    this.world = new CANNON.World();
    this.scene.add(this.levelGroup);

    this.buildHoleVisuals();
    this.bindEvents();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private buildHoleVisuals(): void {
    // Inner pit wall (BackSide so looking down from above shows dark descending shaft)
    const pitGeo = new THREE.CylinderGeometry(1, 1, 14, 48, 1, true);
    const pitMat = new THREE.MeshBasicMaterial({
      map: createPitWallTexture(),
      side: THREE.BackSide,
    });
    this.pitWallMesh = new THREE.Mesh(pitGeo, pitMat);
    this.pitWallMesh.position.y = -7.0;
    this.holeGroup.add(this.pitWallMesh);

    const bottomGeo = new THREE.CircleGeometry(1.05, 36);
    const bottomMat = new THREE.MeshBasicMaterial({ color: '#02040a' });
    this.pitBottomMesh = new THREE.Mesh(bottomGeo, bottomMat);
    this.pitBottomMesh.rotation.x = -Math.PI / 2;
    this.pitBottomMesh.position.y = -13.9;
    this.holeGroup.add(this.pitBottomMesh);

    // Beveled rim ring around the hole lip
    const rimGeo = new THREE.TorusGeometry(1, 0.065, 14, 56);
    const rimMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      roughness: 0.28,
      metalness: 0.3,
      emissive: '#f59e0b',
      emissiveIntensity: 0.25,
    });
    this.rimMesh = new THREE.Mesh(rimGeo, rimMat);
    this.rimMesh.rotation.x = Math.PI / 2;
    this.rimMesh.position.y = 0.035;
    this.holeGroup.add(this.rimMesh);

    // Crisp circular XP progress arc outside the hole rim
    const ringGeo = new THREE.RingGeometry(1.10, 1.21, 64);
    const ringMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: this.progressUniforms,
      vertexShader: `
        varying vec2 vUvPos;
        void main() {
          vUvPos = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uProgress;
        uniform vec3 uColor;
        uniform vec3 uBgColor;
        varying vec2 vUvPos;
        void main() {
          float angle = atan(vUvPos.x, vUvPos.y);
          float norm = fract(angle / 6.28318530718);
          bool filled = norm <= uProgress;
          vec3 col = filled ? uColor : uBgColor;
          float alpha = filled ? 0.92 : 0.26;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    this.progressRingMesh = new THREE.Mesh(ringGeo, ringMat);
    this.progressRingMesh.rotation.x = -Math.PI / 2;
    this.progressRingMesh.position.y = 0.024;
    this.holeGroup.add(this.progressRingMesh);

    this.scene.add(this.holeGroup);

    // Soft steer target indicator on ground when dragging/tapping
    const retGeo = new THREE.RingGeometry(0.18, 0.28, 28);
    const retMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.steerReticle = new THREE.Mesh(retGeo, retMat);
    this.steerReticle.rotation.x = -Math.PI / 2;
    this.steerReticle.position.y = 0.03;
    this.steerReticle.visible = false;
    this.scene.add(this.steerReticle);
  }

  public loadLevel(level: LevelDef, autoStart: boolean): void {
    this.level = level;
    this.status = autoStart ? 'playing' : 'menu';

    // Reset state
    this.holePos.set(0, 0);
    this.holeVel.set(0, 0);
    this.holeRadius = level.startRadius;
    this.targetHoleRadius = level.startRadius;
    this.visualHoleRadius = level.startRadius;
    this.holeBounce = 0;
    this.holeXp = 0;
    this.holeTier = 1;
    this.tierProgress = 0;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.swallowedCount = 0;
    this.elapsedSeconds = 0;
    this.starsEarned = 0;
    this.hasMoved = false;
    this.tooBigMessage = null;
    this.tooBigTimer = 0;
    this.pointerTarget = null;
    this.pointerDown = false;
    this.touchSteer.active = false;
    this.joystick.active = false;
    this.cameraShake = 0;
    this.targetCollected.clear();
    for (const t of level.targets) {
      this.targetCollected.set(t.kind, 0);
    }

    // Clear previous scene meshes & FX
    while (this.levelGroup.children.length > 0) {
      this.levelGroup.remove(this.levelGroup.children[0]);
    }
    for (const p of this.particles) this.scene.remove(p.mesh);
    this.particles = [];
    for (const s of this.shockwaves) this.scene.remove(s.mesh);
    this.shockwaves = [];
    this.props = [];
    this.instanceBatches = [];

    // Rebuild physics world cleanly
    this.world = new CANNON.World();
    this.world.gravity.set(0, -24, 0);
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = true;
    // Track only pairs that actually touch. The default table grows with every body pair.
    this.world.collisionMatrix = new CANNON.ObjectCollisionMatrix() as unknown as CANNON.ArrayCollisionMatrix;
    this.world.collisionMatrixPrevious = new CANNON.ObjectCollisionMatrix() as unknown as CANNON.ArrayCollisionMatrix;
    (this.world.solver as CANNON.GSSolver).iterations = 4;

    const propGroundContact = new CANNON.ContactMaterial(this.propMaterial, this.groundMaterial, {
      friction: 0.55,
      restitution: 0.08,
    });
    const propPropContact = new CANNON.ContactMaterial(this.propMaterial, this.propMaterial, {
      friction: 0.62,
      restitution: 0.06,
    });
    this.world.addContactMaterial(propGroundContact);
    this.world.addContactMaterial(propPropContact);

    // Static ground plane
    const groundBody = new CANNON.Body({
      mass: 0,
      material: this.groundMaterial,
      collisionFilterGroup: GROUP_GROUND,
      collisionFilterMask: GROUP_PROP,
    });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);

    // Arena invisible walls so props never roll off the world
    const half = level.arenaHalfSize;
    const wallConfigs: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [
      { pos: [0, 0, -half], rot: [0, 0, 0] },
      { pos: [0, 0, half], rot: [0, Math.PI, 0] },
      { pos: [-half, 0, 0], rot: [0, Math.PI / 2, 0] },
      { pos: [half, 0, 0], rot: [0, -Math.PI / 2, 0] },
    ];
    for (const wc of wallConfigs) {
      const wb = new CANNON.Body({
        mass: 0,
        collisionFilterGroup: GROUP_WALL,
        collisionFilterMask: GROUP_PROP,
      });
      wb.addShape(new CANNON.Plane());
      wb.position.set(wc.pos[0], wc.pos[1], wc.pos[2]);
      wb.quaternion.setFromEuler(wc.rot[0], wc.rot[1], wc.rot[2]);
      this.world.addBody(wb);
    }

    // Build hole shaft collider ring strictly below y=0
    this.shaftBodies = [];
    this.lastShaftRadius = -1;
    this.rebuildShaftColliders(this.holeRadius);

    // Theme lighting & environment
    const theme = level.theme;
    this.scene.background = new THREE.Color(theme.skyColor);
    this.scene.fog = new THREE.Fog(theme.fogColor, 62, 155);

    const hemi = new THREE.HemisphereLight('#ffffff', theme.floorSecondary, theme.ambientIntensity);
    this.levelGroup.add(hemi);

    const sun = new THREE.DirectionalLight(theme.sunColor, 1.35);
    sun.position.set(24, 44, 22);
    sun.castShadow = true;
    const shadowExtent = half + 8;
    sun.shadow.camera.left = -shadowExtent;
    sun.shadow.camera.right = shadowExtent;
    sun.shadow.camera.top = shadowExtent;
    sun.shadow.camera.bottom = -shadowExtent;
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 130;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0005;
    this.levelGroup.add(sun);

    // Update rim colors for theme
    const rimMat = this.rimMesh.material as THREE.MeshStandardMaterial;
    rimMat.color.set(theme.rimColor);
    rimMat.emissive.set(theme.rimGlow);
    this.progressUniforms.uColor.value.set(theme.rimGlow);

    // Build PBR Floor with circular cutout shader
    const floorSize = half * 2 + 24;
    const floorTex = createFloorTexture(theme);
    const repeat = Math.round(floorSize / 6);
    floorTex.repeat.set(repeat, repeat);

    const floorGeo = new THREE.PlaneGeometry(floorSize, floorSize);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.82,
      metalness: 0.04,
    });
    floorMat.onBeforeCompile = (shader) => {
      shader.uniforms.uHolePos = this.holeUniforms.uHolePos;
      shader.uniforms.uHoleRadius = this.holeUniforms.uHoleRadius;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vHoleWorldPos;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vHoleWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform vec2 uHolePos;
uniform float uHoleRadius;
varying vec3 vHoleWorldPos;`
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
if (length(vHoleWorldPos.xz - uHolePos) < uHoleRadius) discard;`
        );
    };
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    this.levelGroup.add(floorMesh);

    // Visual arena low border curb
    const borderMat = new THREE.MeshStandardMaterial({
      color: theme.borderColor,
      roughness: 0.55,
      metalness: 0.1,
    });
    const curbH = 0.55;
    const curbT = 0.55;
    const fullLen = half * 2 + curbT * 2;
    const curbs: Array<[number, number, number, number, number]> = [
      [0, -half - curbT / 2, fullLen, curbH, curbT],
      [0, half + curbT / 2, fullLen, curbH, curbT],
      [-half - curbT / 2, 0, curbT, curbH, fullLen],
      [half + curbT / 2, 0, curbT, curbH, fullLen],
    ];
    for (const [cx, cz, sx, sy, sz] of curbs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), borderMat);
      m.position.set(cx, sy / 2, cz);
      m.castShadow = true;
      m.receiveShadow = true;
      this.levelGroup.add(m);
    }

    // Build scenic 3D landscape apron & trees/hedges/ponds around the arena
    this.buildPerimeterLandscape(level);

    // Spawn all level props
    for (const p of level.placements) {
      this.spawnProp(p.kind, p.x, p.y, p.z, p.rotY ?? 0, Boolean(p.isTarget), p.variant ?? 0);
    }
    this.buildPropInstances();
    this.syncPhysicsBodies();

    this.syncHoleVisuals();
    this.updateCamera(1);
    this.emitSnapshot();
  }

  public startPlaying(): void {
    soundEngine.unlock();
    if (this.status === 'menu') {
      this.status = 'playing';
      this.emitSnapshot();
    }
  }

  public restartLevel(): void {
    if (this.level) {
      this.loadLevel(this.level, true);
    }
  }

  private buildPerimeterLandscape(level: LevelDef): void {
    const half = level.arenaHalfSize;
    const pattern = level.theme.floorPattern;

    // Surrounding ground apron outside the curb (grass, earth, or soft rug border)
    const outerColor =
      pattern === 'checkered'
        ? '#78b159'
        : pattern === 'cobble'
          ? '#65a30d'
          : pattern === 'asphalt'
            ? '#c9ab7e'
            : pattern === 'marble'
              ? '#3f8f5b'
              : '#cbd5e1';

    const apronMat = new THREE.MeshStandardMaterial({ color: outerColor, roughness: 0.92, metalness: 0.02 });
    const apronW = 36;
    const outerSpan = half * 2 + apronW * 2 + 2;
    const aprons: Array<[number, number, number, number]> = [
      [0, -(half + 0.55 + apronW / 2), outerSpan, apronW],
      [0, half + 0.55 + apronW / 2, outerSpan, apronW],
      [-(half + 0.55 + apronW / 2), 0, apronW, half * 2 + 1.2],
      [half + 0.55 + apronW / 2, 0, apronW, half * 2 + 1.2],
    ];
    for (const [ax, az, aw, ad] of aprons) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(aw, 0.14, ad), apronMat);
      m.position.set(ax, -0.05, az);
      m.receiveShadow = true;
      this.levelGroup.add(m);
    }

    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 });
    const leafDark = new THREE.MeshStandardMaterial({
      color: pattern === 'marble' ? '#065f46' : pattern === 'asphalt' ? '#14532d' : '#3f7d20',
      roughness: 0.78,
    });
    const leafLight = new THREE.MeshStandardMaterial({
      color: pattern === 'marble' ? '#10b981' : pattern === 'asphalt' ? '#166534' : '#65a30d',
      roughness: 0.75,
    });

    const addTree = (x: number, z: number, scale: number, style: 'round' | 'pine' | 'cypress') => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, 1.8 * scale, 8), trunkMat);
      trunk.position.y = 0.9 * scale;
      trunk.castShadow = true;
      g.add(trunk);

      if (style === 'pine') {
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.55 * scale, 2.8 * scale, 8), leafDark);
        c1.position.y = 2.4 * scale;
        c1.castShadow = true;
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.15 * scale, 2.2 * scale, 8), leafLight);
        c2.position.y = 3.8 * scale;
        c2.castShadow = true;
        g.add(c1, c2);
      } else if (style === 'cypress') {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.85 * scale, 4.4 * scale, 10), leafDark);
        c.position.y = 2.6 * scale;
        c.castShadow = true;
        g.add(c);
      } else {
        const f1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 * scale, 1), leafDark);
        f1.position.y = 2.4 * scale;
        f1.castShadow = true;
        const f2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 * scale, 1), leafLight);
        f2.position.set(-0.4 * scale, 3.1 * scale, -0.3 * scale);
        f2.castShadow = true;
        g.add(f1, f2);
      }
      this.levelGroup.add(g);
    };

    if (pattern !== 'planks') {
      const style = pattern === 'asphalt' ? 'pine' : pattern === 'marble' ? 'cypress' : 'round';
      const perSide = 6;
      const edge = half + 4.8;
      for (let side = 0; side < 4; side++) {
        for (let i = 0; i < perSide; i++) {
          const t = ((i + 0.5) / perSide) * 2 - 1;
          const jitter = ((i * 7 + side * 3) % 5) * 0.7;
          const span = half * 0.94;
          const x = side === 0 ? t * span : side === 1 ? edge + jitter : side === 2 ? t * span : -edge - jitter;
          const z = side === 0 ? -edge - jitter : side === 1 ? t * span : side === 2 ? edge + jitter : t * span;
          addTree(x, z, 0.95 + ((i + side) % 3) * 0.22, style);
        }
      }
    }

    // Palace reflecting ponds on Level 5
    if (pattern === 'marble') {
      const rimMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 });
      const waterMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.15, metalness: 0.2 });
      const pondDist = half + 7.5;
      for (const [px, pz] of [
        [-pondDist, 0],
        [pondDist, 0],
        [0, -pondDist],
        [0, pondDist],
      ]) {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 0.4, 24), rimMat);
        rim.position.set(px, 0.2, pz);
        rim.receiveShadow = true;
        const water = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.9, 0.42, 24), waterMat);
        water.position.set(px, 0.22, pz);
        this.levelGroup.add(rim, water);
      }
    }
  }

  private spawnProp(
    kind: PropKind,
    x: number,
    y: number,
    z: number,
    rotY: number,
    isTarget: boolean,
    variant: number
  ): void {
    const spec = PROP_SPECS[kind];
    const shape = createPropPhysicsShape(kind);
    const body = new CANNON.Body({
      mass: spec.mass,
      shape,
      material: this.propMaterial,
      linearDamping: 0.25,
      angularDamping: 0.35,
      sleepSpeedLimit: 0.16,
      sleepTimeLimit: 0.35,
      collisionFilterGroup: GROUP_PROP,
      collisionFilterMask: GROUP_GROUND | GROUP_PROP | GROUP_SHAFT | GROUP_WALL,
    });
    body.position.set(x, y, z);
    if (rotY !== 0) {
      body.quaternion.setFromEuler(0, rotY, 0);
    }
    // Start stacks peacefully asleep so tall towers stay rock-steady until approached
    body.sleep();

    const mesh = createPropMesh(kind, variant);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    if (!isTarget && spec.fitRadius < 0.7) {
      mesh.traverse((child) => {
        if (child instanceof THREE.Mesh) child.castShadow = false;
      });
    }
    this.levelGroup.add(mesh);

    const entity: PropEntity = {
      id: this.propIdCounter++,
      kind,
      spec,
      isTarget,
      body,
      mesh,
      fallingIntoHole: false,
      swallowed: false,
      lastWobbleAt: 0,
      bodyActive: false,
    };

    if (isTarget) {
      // Floating diamond beacon above target prop
      const beacon = new THREE.Group();
      const beaconMat = new THREE.MeshStandardMaterial({
        color: '#22c55e',
        emissive: '#22c55e',
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.2,
      });
      const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), beaconMat);
      diamond.scale.set(0.85, 1.25, 0.85);
      beacon.add(diamond);
      this.levelGroup.add(beacon);
      entity.beacon = beacon;
      entity.beaconMat = beaconMat;

      // Ground halo ring underneath target
      const haloRadius = Math.max(0.55, spec.fitRadius * 0.95);
      const haloGeo = new THREE.RingGeometry(haloRadius, haloRadius + 0.14, 32);
      const haloMat = new THREE.MeshBasicMaterial({
        color: '#22c55e',
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(x, 0.028, z);
      this.levelGroup.add(halo);
      entity.haloRing = halo;
      entity.haloMat = haloMat;
    } else if (kind === 'bomb') {
      const haloGeo = new THREE.RingGeometry(0.62, 0.82, 28);
      const haloMat = new THREE.MeshBasicMaterial({
        color: '#ef4444',
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(x, 0.03, z);
      this.levelGroup.add(halo);
      entity.haloRing = halo;
      entity.haloMat = haloMat;
    }

    this.props.push(entity);
  }

  private rebuildShaftColliders(radius: number): void {
    if (Math.abs(radius - this.lastShaftRadius) < 0.06) return;
    this.lastShaftRadius = radius;

    for (const b of this.shaftBodies) {
      this.world.removeBody(b);
    }
    this.shaftBodies = [];

    const segs = this.shaftSegments;
    const thickness = 0.28;
    const shaftHeight = 6.0;
    const arcLen = (2 * Math.PI * (radius + 0.06)) / segs + 0.12;
    const shape = new CANNON.Box(new CANNON.Vec3(arcLen / 2, shaftHeight / 2, thickness / 2));

    for (let i = 0; i < segs; i++) {
      const angle = (i / segs) * Math.PI * 2;
      const body = new CANNON.Body({
        mass: 0,
        type: CANNON.Body.KINEMATIC,
        shape,
        collisionFilterGroup: GROUP_SHAFT,
        collisionFilterMask: GROUP_PROP,
      });
      body.quaternion.setFromEuler(0, -angle + Math.PI / 2, 0);
      this.world.addBody(body);
      this.shaftBodies.push(body);
    }
    this.positionShaftColliders();
  }

  private positionShaftColliders(): void {
    const r = this.holeRadius + 0.16;
    const segs = this.shaftBodies.length;
    for (let i = 0; i < segs; i++) {
      const angle = (i / segs) * Math.PI * 2;
      this.shaftBodies[i].position.set(
        this.holePos.x + Math.cos(angle) * r,
        -3.08,
        this.holePos.y + Math.sin(angle) * r
      );
    }
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;

    const updatePointerTarget = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hit = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
        const limit = this.level ? Math.max(2, this.level.arenaHalfSize - this.holeRadius - 0.15) : 11;
        const clampedX = THREE.MathUtils.clamp(hit.x, -limit, limit);
        const clampedZ = THREE.MathUtils.clamp(hit.z, -limit, limit);
        if (!this.pointerTarget) {
          this.pointerTarget = new THREE.Vector2(clampedX, clampedZ);
        } else {
          this.pointerTarget.set(clampedX, clampedZ);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (this.status !== 'playing') return;
      if (this.activePointerId !== null && this.activePointerId !== e.pointerId) return;
      soundEngine.unlock();
      this.activePointerId = e.pointerId;
      this.pointerDown = true;
      try {
        dom.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      this.joystick.active = false;
      if (e.pointerType === 'mouse') {
        this.touchSteer.active = false;
        updatePointerTarget(e.clientX, e.clientY);
      } else {
        this.pointerTarget = null;
        this.touchSteer.active = true;
        this.touchSteer.clientX = e.clientX;
        this.touchSteer.clientY = e.clientY;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (this.status !== 'playing') return;
      if (e.pointerType === 'mouse') {
        this.joystick.active = false;
        this.touchSteer.active = false;
        if (e.clientY < 56) {
          this.pointerTarget = null;
          return;
        }
        updatePointerTarget(e.clientX, e.clientY);
        return;
      }
      if (!this.pointerDown || this.activePointerId !== e.pointerId) return;
      if (this.touchSteer.active) {
        this.touchSteer.clientX = e.clientX;
        this.touchSteer.clientY = e.clientY;
      }
    };

    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        this.pointerTarget = null;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (this.activePointerId !== e.pointerId) return;
      this.activePointerId = null;
      this.pointerDown = false;
      this.touchSteer.active = false;
      if (this.joystick.active) {
        this.joystick.active = false;
        this.joystick.vecX = 0;
        this.joystick.vecZ = 0;
        this.emitSnapshot();
      }
      try {
        if (dom.hasPointerCapture(e.pointerId)) {
          dom.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    };

    const preventTouchScroll = (e: TouchEvent) => {
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        if (this.status === 'playing') {
          soundEngine.unlock();
          this.keys.add(k);
          this.pointerTarget = null;
        }
      } else if (k === 'r' && this.status === 'playing') {
        this.restartLevel();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      this.keys.delete(e.key.toLowerCase());
    };

    const onResize = () => {
      const vv = window.visualViewport;
      const w = this.container.clientWidth || (vv ? Math.round(vv.width) : window.innerWidth);
      const h = this.container.clientHeight || (vv ? Math.round(vv.height) : window.innerHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerleave', onPointerLeave);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('touchstart', preventTouchScroll, { passive: false });
    dom.addEventListener('touchmove', preventTouchScroll, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);

    this.cleanupListeners = () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('touchstart', preventTouchScroll);
      dom.removeEventListener('touchmove', preventTouchScroll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
    };
  }

  private cleanupListeners: () => void = () => {};

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    // Keep movement and falling on the real clock. A low frame rate must not
    // turn the hole and the cascade into slow motion.
    const rawDt = Math.min(Math.max((now - this.lastTime) / 1000, 0), 0.1);
    this.lastTime = now;

    if (this.status === 'playing') {
      this.elapsedSeconds += rawDt;
      this.updateHoleMovement(rawDt);
      this.updateTimers(rawDt);
    }

    // Smooth hole growth spring
    const radiusDiff = this.targetHoleRadius - this.holeRadius;
    this.holeRadius += radiusDiff * Math.min(1, rawDt * 7.5);
    if (this.holeBounce > 0.001) {
      this.holeBounce *= Math.exp(-rawDt * 9);
    } else {
      this.holeBounce = 0;
    }
    this.visualHoleRadius = this.holeRadius * (1 + this.holeBounce * 0.14);
    this.rebuildShaftColliders(this.holeRadius);
    this.positionShaftColliders();

    this.syncPhysicsBodies();

    // Advance physics by the same real time as movement. Two steps keep the
    // cost bounded when a frame is late, without dropping into slow motion.
    if ((this.status === 'playing' || this.status === 'won') && rawDt > 0) {
      const steps = rawDt > FIXED_DT ? 2 : 1;
      const stepDt = rawDt / steps;
      for (let i = 0; i < steps; i++) {
        this.applyHolePhysicsInteraction();
        this.world.step(stepDt);
      }
    }

    this.syncPropMeshes(now / 1000);
    this.syncPropInstances();
    this.syncHoleVisuals();
    this.updateEffects(rawDt);
    this.updateCamera(rawDt);

    this.renderer.render(this.scene, this.camera);

    this.hudEmitAccum += rawDt;
    if (this.hudEmitAccum >= 0.075) {
      this.hudEmitAccum = 0;
      this.emitSnapshot();
    }
  };

  private updateHoleMovement(dt: number): void {
    const growth = Math.max(0, this.holeRadius - 0.9);
    const maxSpeed = 4.6 + growth * 3.8;
    let dirX = 0;
    let dirZ = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) dirZ -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dirZ += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dirX -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dirX += 1;

    if (dirX !== 0 || dirZ !== 0) {
      const len = Math.hypot(dirX, dirZ);
      dirX /= len;
      dirZ /= len;
      this.holeVel.x = THREE.MathUtils.lerp(this.holeVel.x, dirX * maxSpeed, Math.min(1, dt * 12));
      this.holeVel.y = THREE.MathUtils.lerp(this.holeVel.y, dirZ * maxSpeed, Math.min(1, dt * 12));
      this.hasMoved = true;
      this.steerReticle.visible = false;
    } else if (this.touchSteer.active) {
      const steer = this.touchSteerVector();
      if (steer) {
        this.holeVel.x = THREE.MathUtils.lerp(this.holeVel.x, steer.x * maxSpeed, Math.min(1, dt * 14));
        this.holeVel.y = THREE.MathUtils.lerp(this.holeVel.y, steer.z * maxSpeed, Math.min(1, dt * 14));
        this.hasMoved = true;
      } else {
        this.holeVel.multiplyScalar(Math.exp(-dt * 16));
      }
      this.steerReticle.visible = false;
    } else if (this.pointerTarget) {
      const dx = this.pointerTarget.x - this.holePos.x;
      const dz = this.pointerTarget.y - this.holePos.y;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.14) {
        const speedFactor = Math.min(1, dist / 1.15);
        const targetVx = (dx / dist) * maxSpeed * speedFactor;
        const targetVz = (dz / dist) * maxSpeed * speedFactor;
        this.holeVel.x = THREE.MathUtils.lerp(this.holeVel.x, targetVx, Math.min(1, dt * 16));
        this.holeVel.y = THREE.MathUtils.lerp(this.holeVel.y, targetVz, Math.min(1, dt * 16));
        this.hasMoved = true;
        this.steerReticle.visible = this.pointerDown;
        this.steerReticle.position.set(this.pointerTarget.x, 0.03, this.pointerTarget.y);
      } else {
        this.holeVel.multiplyScalar(Math.exp(-dt * 16));
        if (!this.pointerDown) {
          this.pointerTarget = null;
          this.steerReticle.visible = false;
        }
      }
    } else {
      this.holeVel.multiplyScalar(Math.exp(-dt * 14));
      this.steerReticle.visible = false;
    }

    this.holePos.x += this.holeVel.x * dt;
    this.holePos.y += this.holeVel.y * dt;

    const limit = Math.max(2, this.level.arenaHalfSize - this.holeRadius - 0.15);
    this.holePos.x = THREE.MathUtils.clamp(this.holePos.x, -limit, limit);
    this.holePos.y = THREE.MathUtils.clamp(this.holePos.y, -limit, limit);
  }

  /** Steer from the finger relative to the hole's on-screen position. */
  private touchSteerVector(): { x: number; z: number } | null {
    const dom = this.renderer.domElement;
    const rect = dom.getBoundingClientRect();
    this.tmpVec3.set(this.holePos.x, 0.05, this.holePos.y);
    this.tmpVec3.project(this.camera);
    const holeX = rect.left + (this.tmpVec3.x * 0.5 + 0.5) * rect.width;
    const holeY = rect.top + (-this.tmpVec3.y * 0.5 + 0.5) * rect.height;
    const dx = this.touchSteer.clientX - holeX;
    const dy = this.touchSteer.clientY - holeY;
    const dist = Math.hypot(dx, dy);
    const deadzone = 28;
    if (dist <= deadzone) return null;

    this.camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    const towardCamera = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 2);
    right.y = 0;
    towardCamera.y = 0;
    if (right.lengthSq() < 1e-6 || towardCamera.lengthSq() < 1e-6) return null;
    right.normalize();
    towardCamera.normalize();

    const worldX = right.x * dx + towardCamera.x * dy;
    const worldZ = right.z * dx + towardCamera.z * dy;
    const worldLen = Math.hypot(worldX, worldZ);
    if (worldLen < 1e-5) return null;

    const reach = Math.min(120, Math.max(72, Math.min(rect.width, rect.height) * 0.16));
    const lin = Math.min(1, (dist - deadzone) / reach);
    const mag = lin * (0.4 + 0.6 * lin);
    return { x: (worldX / worldLen) * mag, z: (worldZ / worldLen) * mag };
  }

  private updateTimers(dt: number): void {
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
      }
    }
    if (this.tooBigTimer > 0) {
      this.tooBigTimer -= dt;
      if (this.tooBigTimer <= 0) {
        this.tooBigMessage = null;
      }
    }
  }

  private applyHolePhysicsInteraction(): void {
    const hx = this.holePos.x;
    const hz = this.holePos.y;
    const hr = this.holeRadius;
    const nowMs = performance.now();

    for (const prop of this.props) {
      if (prop.swallowed || !prop.bodyActive) continue;

      const body = prop.body;
      const dx = body.position.x - hx;
      const dz = body.position.z - hz;
      const dist = Math.hypot(dx, dz);
      if (!prop.fallingIntoHole && body.sleepState === CANNON.Body.SLEEPING && dist > hr + 6.5) {
        continue;
      }
      const canFit = prop.spec.fitRadius <= hr * FIT_RATIO;

      // Wake up stacks when hole approaches so gravity cascades naturally
      if (body.sleepState === CANNON.Body.SLEEPING && dist < hr + 2.8) {
        body.wakeUp();
      }

      if (canFit) {
        const enterDist = Math.max(0.32, hr - prop.spec.fitRadius * 0.22);

        if (!prop.fallingIntoHole) {
          if (dist < enterDist && body.position.y < prop.spec.height * 0.9 + 1.5) {
            // Remove ground support so the prop drops straight through the hole
            body.collisionFilterMask = GROUP_PROP | GROUP_SHAFT | GROUP_WALL;
            prop.fallingIntoHole = true;
            body.wakeUp();
            if (body.velocity.y > -0.6 && body.position.y < prop.spec.height * 0.7) {
              body.velocity.y = -1.6;
            }
          } else if (
            dist < hr + prop.spec.fitRadius * 0.24 &&
            dist > enterDist * 0.5 &&
            body.position.y < prop.spec.height * 0.85
          ) {
            // Gentle edge-lip pull so objects perched on the edge tip in satisfyingly
            body.wakeUp();
            const inv = 1 / Math.max(dist, 0.001);
            const pull = prop.spec.mass * 7.5;
            body.applyForce(new CANNON.Vec3(-dx * inv * pull, 0, -dz * inv * pull));
          }
        } else {
          // If player yanked the hole away before the object descended past ground
          if (body.position.y > prop.spec.height * 0.38 && dist > hr + prop.spec.fitRadius * 0.25) {
            body.collisionFilterMask = GROUP_GROUND | GROUP_PROP | GROUP_SHAFT | GROUP_WALL;
            prop.fallingIntoHole = false;
          } else if (body.position.y < prop.spec.height * 0.55) {
            // Smooth centering funnel + extra downward pull once committed
            const centerPull = prop.spec.mass * 14;
            body.applyForce(new CANNON.Vec3(-dx * centerPull, -prop.spec.mass * 16, -dz * centerPull));
          }
        }

        // A bomb that drops into the hole restarts the level immediately
        if (prop.kind === 'bomb' && prop.fallingIntoHole && body.position.y < 0.2) {
          this.failFromBomb(prop);
          return;
        }

        // Check swallow threshold deep inside the pit
        if (body.position.y < -2.1 - prop.spec.height * 0.35) {
          this.handleSwallow(prop);
        }
      } else {
        // Object is TOO BIG: keep ground collision firmly on
        if (prop.fallingIntoHole) {
          body.collisionFilterMask = GROUP_GROUND | GROUP_PROP | GROUP_SHAFT | GROUP_WALL;
          prop.fallingIntoHole = false;
        }

        // Tactile rock/wobble when hole slides underneath a too-big object
        if (dist < hr + prop.spec.fitRadius * 0.3 && body.position.y < prop.spec.height * 0.85) {
          if (nowMs - prop.lastWobbleAt > 440) {
            prop.lastWobbleAt = nowMs;
            body.wakeUp();
            const wobble = 1.6;
            const nx = dist > 0.05 ? dx / dist : 1;
            const nz = dist > 0.05 ? dz / dist : 0;
            body.angularVelocity.set(nz * wobble, 0, -nx * wobble);

            if (prop.isTarget && dist < hr * 0.95) {
              soundEngine.playTooBig();
              this.vibrate(24);
              this.tooBigMessage = `${prop.spec.label} is nog te groot! Eet eerst kleinere stapels.`;
              this.tooBigTimer = 2.0;
              this.spawnPopup('Te groot!', 'Groei eerst', 'toobig', body.position.x, body.position.y + prop.spec.height * 0.6, body.position.z);
            }
          }
        }
      }
    }
  }

  private failFromBomb(prop: PropEntity): void {
    if (this.status !== 'playing' || prop.swallowed) return;
    prop.swallowed = true;
    soundEngine.playBomb();
    this.vibrate([40, 50, 90]);
    this.restartLevel();
    this.tooBigMessage = 'Een bom viel in de cirkel. Het level begint opnieuw.';
    this.tooBigTimer = 2.8;
    this.emitSnapshot();
  }

  private handleSwallow(prop: PropEntity): void {
    if (prop.kind === 'bomb') {
      this.failFromBomb(prop);
      return;
    }
    prop.swallowed = true;
    if (prop.bodyActive) {
      this.world.removeBody(prop.body);
      prop.bodyActive = false;
    }
    if (prop.instanceIndex !== undefined) {
      this.hidePropInstance(prop);
    } else {
      this.levelGroup.remove(prop.mesh);
    }
    if (prop.beacon) this.levelGroup.remove(prop.beacon);
    if (prop.haloRing) this.levelGroup.remove(prop.haloRing);

    this.swallowedCount++;
    this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
    this.comboTimer = 2.3;

    const multiplier = Math.min(4, 1 + Math.floor((this.combo - 1) / 3) * 0.5);
    const gainedPoints = Math.round(prop.spec.points * multiplier);
    this.score += gainedPoints;

    // Growth & size tiers
    const prevTier = this.holeTier;
    this.holeXp += prop.spec.xp;
    this.recomputeHoleSize();

    const isLarge = prop.spec.fitRadius >= 1.15;
    if (isLarge) {
      this.cameraShake = Math.max(this.cameraShake, prop.spec.fitRadius >= 1.65 ? 0.55 : 0.28);
    }

    // Visual bursts + sound
    this.spawnBurst(prop.spec.accentColor, prop.isTarget ? 18 : isLarge ? 14 : 7);

    if (prop.isTarget) {
      const prev = this.targetCollected.get(prop.kind) ?? 0;
      this.targetCollected.set(prop.kind, prev + 1);
      soundEngine.playTargetSwallow();
      this.vibrate([14, 24, 18]);
      this.spawnShockwave('#22c55e', this.holeRadius * 0.9, this.holeRadius * 2.1, 0.45);
      this.spawnPopup(
        `+${gainedPoints}`,
        `${prop.spec.label}!`,
        'target',
        this.holePos.x,
        0.5,
        this.holePos.y
      );
    } else {
      soundEngine.playSwallow(this.combo, isLarge);
      this.vibrate(isLarge ? 16 : 8);
      const comboLabel = this.combo >= 4 ? `×${multiplier.toFixed(1)} COMBO` : undefined;
      this.spawnPopup(`+${gainedPoints}`, comboLabel, 'normal', this.holePos.x, 0.4, this.holePos.y);
    }

    if (this.holeTier > prevTier) {
      this.holeBounce = 1.0;
      soundEngine.playSizeUp(this.holeTier);
      this.vibrate([20, 30, 35]);
      this.spawnShockwave(this.level.theme.rimGlow, this.holeRadius * 0.85, this.holeRadius * 2.6, 0.65);
      this.spawnPopup(
        'GROTER!',
        `Maat ${this.holeTier}`,
        'sizeup',
        this.holePos.x,
        1.1,
        this.holePos.y
      );
    } else {
      this.holeBounce = Math.max(this.holeBounce, isLarge ? 0.5 : 0.22);
    }

    this.checkWinCondition();
    this.emitSnapshot();
  }

  private recomputeHoleSize(): void {
    const { tierXp, tierRadii, maxRadius } = this.level;
    let tier = 1;
    let radius = tierRadii[0];
    let progress = 1;

    for (let i = 0; i < tierXp.length - 1; i++) {
      const startXp = tierXp[i];
      const endXp = tierXp[i + 1];
      if (this.holeXp < endXp) {
        tier = i + 1;
        progress = THREE.MathUtils.clamp((this.holeXp - startXp) / (endXp - startXp), 0, 1);
        radius = THREE.MathUtils.lerp(tierRadii[i], tierRadii[i + 1], progress);
        break;
      } else {
        tier = i + 2;
        radius = tierRadii[i + 1];
        progress = 1;
      }
    }

    this.holeTier = tier;
    this.tierProgress = progress;
    this.targetHoleRadius = Math.min(maxRadius, radius);
  }

  private checkWinCondition(): void {
    if (this.status !== 'playing') return;
    const allDone = this.level.targets.every(
      (t) => (this.targetCollected.get(t.kind) ?? 0) >= t.required
    );
    if (!allDone) return;

    this.status = 'won';
    this.pointerDown = false;
    this.pointerTarget = null;
    this.touchSteer.active = false;
    this.steerReticle.visible = false;

    const [t3, t2] = this.level.starTimeSeconds;
    this.starsEarned = this.elapsedSeconds <= t3 ? 3 : this.elapsedSeconds <= t2 ? 2 : 1;

    soundEngine.playLevelComplete();
    this.vibrate([25, 40, 25, 40, 60]);
    this.spawnBurst('#fbbf24', 28);
    this.spawnBurst('#22c55e', 24);
    this.spawnShockwave('#fbbf24', this.holeRadius, this.holeRadius * 3.5, 0.9);

    this.callbacks.onLevelComplete({
      levelId: this.level.id,
      score: this.score,
      elapsedSeconds: this.elapsedSeconds,
      stars: this.starsEarned,
    });
  }

  private spawnBurst(colorHex: string, count: number): void {
    const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });

    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      const angle = Math.random() * Math.PI * 2;
      const dist = this.holeRadius * (0.4 + Math.random() * 0.65);
      m.position.set(
        this.holePos.x + Math.cos(angle) * dist,
        0.18 + Math.random() * 0.25,
        this.holePos.y + Math.sin(angle) * dist
      );
      this.scene.add(m);
      const speed = 2.4 + Math.random() * 3.8;
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 3.8 + Math.random() * 4.2, Math.sin(angle) * speed),
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        rotSpeed: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
      });
    }
  }

  private spawnShockwave(colorHex: string, startScale: number, endScale: number, duration: number): void {
    const geo = new THREE.RingGeometry(0.88, 1.0, 48);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(this.holePos.x, 0.04, this.holePos.y);
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);

    this.shockwaves.push({ mesh, mat, age: 0, duration, startScale, endScale });
  }

  private spawnPopup(
    text: string,
    subtext: string | undefined,
    tone: FloatingPopup['tone'],
    wx: number,
    wy: number,
    wz: number
  ): void {
    this.tmpVec3.set(wx, wy, wz).project(this.camera);
    const slot = this.popupIdCounter % 5;
    const xOffsets = [0, -5.2, 5.2, -2.8, 2.8];
    const yOffsets = [0, -4.2, -2.2, -6.5, -5.0];
    const x = THREE.MathUtils.clamp((this.tmpVec3.x * 0.5 + 0.5) * 100 + xOffsets[slot], 12, 88);
    const y = THREE.MathUtils.clamp((-this.tmpVec3.y * 0.5 + 0.5) * 100 + yOffsets[slot], 20, 82);
    this.callbacks.onPopup({
      id: this.popupIdCounter++,
      text,
      subtext,
      x,
      y,
      tone,
    });
  }

  private syncPhysicsBodies(): void {
    const hx = this.holePos.x;
    const hz = this.holePos.y;
    const enterR = this.holeRadius + 4.2;
    const exitR = enterR + 2.2;
    for (const prop of this.props) {
      if (prop.swallowed) continue;
      const dx = prop.body.position.x - hx;
      const dz = prop.body.position.z - hz;
      const dist = Math.hypot(dx, dz);
      const busy = prop.fallingIntoHole || prop.body.sleepState !== CANNON.Body.SLEEPING;
      if (!prop.bodyActive && (dist <= enterR || busy)) {
        this.world.addBody(prop.body);
        prop.bodyActive = true;
      } else if (prop.bodyActive && !busy && dist > exitR) {
        this.world.removeBody(prop.body);
        prop.body.sleep();
        prop.bodyActive = false;
      }
    }
  }

  private buildPropInstances(): void {
    const groups = new Map<string, PropEntity[]>();
    for (const prop of this.props) {
      if (prop.isTarget || prop.kind === 'bomb') continue;
      const signature = prop.mesh.children
        .map((child) => {
          const mesh = child as THREE.Mesh;
          const material = mesh.material as THREE.Material;
          return `${mesh.geometry?.type ?? 'x'}:${material?.uuid ?? 'x'}`;
        })
        .join('|');
      const key = `${prop.kind}:${signature}`;
      const list = groups.get(key);
      if (list) list.push(prop);
      else groups.set(key, [prop]);
    }

    for (const props of groups.values()) {
      if (props.length < 12) continue;
      const template = props[0].mesh;
      template.updateMatrixWorld(true);
      const parts: THREE.Mesh[] = [];
      template.traverse((child) => {
        if (child instanceof THREE.Mesh) parts.push(child);
      });
      if (parts.length === 0) continue;

      const batchIndex = this.instanceBatches.length;
      const meshes: THREE.InstancedMesh[] = [];
      const localMatrices: THREE.Matrix4[] = [];
      for (const part of parts) {
        const instanced = new THREE.InstancedMesh(part.geometry, part.material, props.length);
        instanced.castShadow = part.castShadow;
        instanced.receiveShadow = part.receiveShadow;
        instanced.frustumCulled = false;
        instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.levelGroup.add(instanced);
        meshes.push(instanced);
        const local = new THREE.Matrix4();
        part.updateMatrix();
        local.copy(part.matrix);
        localMatrices.push(local);
      }

      this.instanceBatches.push({ props, meshes, localMatrices });
      props.forEach((prop, index) => {
        prop.instanceBatch = batchIndex;
        prop.instanceIndex = index;
        this.levelGroup.remove(prop.mesh);
        this.writePropInstance(prop, false);
      });
      for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private writePropInstance(prop: PropEntity, hidden: boolean): void {
    if (prop.instanceBatch === undefined || prop.instanceIndex === undefined) return;
    const batch = this.instanceBatches[prop.instanceBatch];
    if (!batch) return;
    if (hidden) {
      this.instancePos.set(0, -50, 0);
      this.instanceQuat.identity();
      this.instanceRoot.compose(this.instancePos, this.instanceQuat, this.hiddenScale);
    } else {
      this.instancePos.set(prop.body.position.x, prop.body.position.y, prop.body.position.z);
      this.instanceQuat.set(
        prop.body.quaternion.x,
        prop.body.quaternion.y,
        prop.body.quaternion.z,
        prop.body.quaternion.w
      );
      this.instanceRoot.compose(this.instancePos, this.instanceQuat, this.instanceScale);
    }
    for (let i = 0; i < batch.meshes.length; i++) {
      this.instancePart.multiplyMatrices(this.instanceRoot, batch.localMatrices[i]);
      batch.meshes[i].setMatrixAt(prop.instanceIndex, this.instancePart);
    }
  }

  private hidePropInstance(prop: PropEntity): void {
    this.writePropInstance(prop, true);
    if (prop.instanceBatch === undefined) return;
    const batch = this.instanceBatches[prop.instanceBatch];
    if (!batch) return;
    for (const mesh of batch.meshes) mesh.instanceMatrix.needsUpdate = true;
  }

  private syncPropInstances(): void {
    for (const batch of this.instanceBatches) {
      let dirty = false;
      for (const prop of batch.props) {
        if (prop.swallowed) continue;
        const asleep = prop.body.sleepState === CANNON.Body.SLEEPING && !prop.fallingIntoHole;
        if (asleep) continue;
        this.writePropInstance(prop, false);
        dirty = true;
      }
      if (!dirty) continue;
      for (const mesh of batch.meshes) mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private syncPropMeshes(timeSec: number): void {
    const hr = this.holeRadius;
    for (const prop of this.props) {
      if (prop.swallowed) continue;
      const asleep = prop.body.sleepState === CANNON.Body.SLEEPING && !prop.fallingIntoHole;
      if (!asleep && prop.instanceIndex === undefined) {
        prop.mesh.position.set(prop.body.position.x, prop.body.position.y, prop.body.position.z);
        prop.mesh.quaternion.set(
          prop.body.quaternion.x,
          prop.body.quaternion.y,
          prop.body.quaternion.z,
          prop.body.quaternion.w
        );
      }

      if (prop.beacon && prop.beaconMat && prop.haloRing && prop.haloMat) {
        const canFit = prop.spec.fitRadius <= hr * FIT_RATIO;
        const beaconCol = canFit ? '#22c55e' : '#f59e0b';
        prop.beaconMat.color.set(beaconCol);
        prop.beaconMat.emissive.set(beaconCol);
        prop.haloMat.color.set(beaconCol);

        const bob = Math.sin(timeSec * 4.2 + prop.id) * 0.16;
        prop.beacon.position.set(
          prop.body.position.x,
          prop.body.position.y + prop.spec.height * 0.5 + 0.65 + bob,
          prop.body.position.z
        );
        prop.beacon.rotation.y = timeSec * 2.1 + prop.id;
        prop.beacon.visible = !prop.fallingIntoHole;

        const pulse = 1 + Math.sin(timeSec * 3.5 + prop.id) * 0.08;
        prop.haloRing.position.set(prop.body.position.x, 0.028, prop.body.position.z);
        prop.haloRing.scale.setScalar(pulse);
        prop.haloRing.visible = !prop.fallingIntoHole && prop.body.position.y < prop.spec.height * 1.4 + 2.5;
      } else if (prop.kind === 'bomb' && prop.haloRing) {
        prop.haloRing.position.set(prop.body.position.x, 0.03, prop.body.position.z);
        prop.haloRing.visible = !prop.fallingIntoHole;
      }
    }
  }

  private syncHoleVisuals(): void {
    const r = this.visualHoleRadius;
    this.holeUniforms.uHolePos.value.set(this.holePos.x, this.holePos.y);
    this.holeUniforms.uHoleRadius.value = r;
    this.progressUniforms.uProgress.value = this.tierProgress;

    this.holeGroup.position.set(this.holePos.x, 0, this.holePos.y);
    this.pitWallMesh.scale.set(r, 1, r);
    this.pitBottomMesh.scale.set(r, r, 1);
    this.rimMesh.scale.set(r + 0.03, r + 0.03, 1);
    this.progressRingMesh.scale.set(r, r, 1);
  }

  private updateEffects(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 16 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.rotSpeed.x * dt;
      p.mesh.rotation.y += p.rotSpeed.y * dt;
      const s = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, s));
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += dt;
      if (sw.age >= sw.duration) {
        this.scene.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        sw.mat.dispose();
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = sw.age / sw.duration;
      const eased = 1 - Math.pow(1 - t, 3);
      sw.mesh.scale.setScalar(THREE.MathUtils.lerp(sw.startScale, sw.endScale, eased));
      sw.mat.opacity = (1 - t) * 0.8;
    }

    if (this.cameraShake > 0.005) {
      this.cameraShake *= Math.exp(-dt * 12);
    } else {
      this.cameraShake = 0;
    }
  }

  private vibrate(pattern: number | number[]): void {
    if (!this.hapticsEnabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported environments
    }
  }

  private updateCamera(dt: number): void {
    // Dynamic zoom out as the hole grows larger, plus adaptive pullback on narrow Fold cover screens
    const aspect = this.camera.aspect || 1;
    const portraitBoost = aspect < 0.9 ? THREE.MathUtils.clamp(0.95 / aspect, 1, 1.52) : 1;
    const zoomFactor = (1 + (this.holeRadius - 0.9) * 0.56) * portraitBoost;
    const height = 16.4 * zoomFactor;
    const zOffset = 13.2 * zoomFactor;

    let desiredX = this.holePos.x;
    let desiredZ = this.holePos.y + zOffset;
    let desiredY = height;

    if (this.status === 'menu') {
      const t = performance.now() * 0.00028;
      desiredX = Math.sin(t) * 5.5;
      desiredZ = Math.cos(t) * 5.5 + 14.5;
      desiredY = 16.5;
    }

    const lerpRate = Math.min(1, dt * 5.5);
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, desiredX, lerpRate);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, desiredY, lerpRate);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, desiredZ, lerpRate);

    if (this.cameraShake > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.6;
    }

    const lookTargetX = this.status === 'menu' ? 0 : this.holePos.x;
    const lookTargetZ = this.status === 'menu' ? 0 : this.holePos.y - 0.5;
    this.camLookAt.x = THREE.MathUtils.lerp(this.camLookAt.x, lookTargetX, Math.min(1, dt * 8));
    this.camLookAt.z = THREE.MathUtils.lerp(this.camLookAt.z, lookTargetZ, Math.min(1, dt * 8));
    this.camera.lookAt(this.camLookAt.x, 0, this.camLookAt.z);
  }

  private computeOffscreenHints(): OffscreenTargetHint[] {
    if (this.status !== 'playing') return [];
    const hints: OffscreenTargetHint[] = [];
    const hr = this.holeRadius;

    for (const prop of this.props) {
      if (prop.swallowed || !prop.isTarget) continue;
      this.tmpVec3.set(prop.body.position.x, prop.body.position.y + 0.5, prop.body.position.z);
      this.tmpVec3.project(this.camera);

      const inFront = this.tmpVec3.z < 1;
      const sx = this.tmpVec3.x;
      const sy = this.tmpVec3.y;

      if (inFront && Math.abs(sx) <= 0.92 && Math.abs(sy) <= 0.88) {
        continue; // Visible on screen
      }

      let dx = inFront ? sx : -sx;
      let dy = inFront ? sy : -sy;
      const angle = Math.atan2(-dy, dx) * (180 / Math.PI);

      // Project onto a comfortable padded box inside viewport
      const maxAxis = Math.max(Math.abs(dx) / 0.88, Math.abs(dy) / 0.80, 0.001);
      dx /= maxAxis;
      dy /= maxAxis;

      const pctX = THREE.MathUtils.clamp((dx * 0.5 + 0.5) * 100, 6, 94);
      const pctY = THREE.MathUtils.clamp((-dy * 0.5 + 0.5) * 100, 21, 90);

      hints.push({
        id: String(prop.id),
        kind: prop.kind,
        label: prop.spec.label,
        x: pctX,
        y: pctY,
        angle,
        canFitNow: prop.spec.fitRadius <= hr * FIT_RATIO,
        accentColor: prop.spec.accentColor,
      });

      if (hints.length >= 6) break;
    }

    return hints;
  }

  private emitSnapshot(): void {
    if (!this.level) return;
    const targets: TargetProgress[] = this.level.targets.map((t) => ({
      kind: t.kind,
      label: t.label,
      collected: this.targetCollected.get(t.kind) ?? 0,
      required: t.required,
      fitRadius: t.fitRadius,
      accentColor: t.accentColor,
      canFitNow: t.fitRadius <= this.holeRadius * FIT_RATIO,
    }));

    this.callbacks.onSnapshot({
      levelId: this.level.id,
      levelName: this.level.name,
      score: this.score,
      combo: this.combo,
      holeRadius: this.holeRadius,
      holeTier: this.holeTier,
      tierProgress: this.tierProgress,
      swallowedCount: this.swallowedCount,
      totalProps: this.level.placements.length,
      bombsRemaining: this.props.filter((prop) => prop.kind === 'bomb' && !prop.swallowed).length,
      elapsedSeconds: this.elapsedSeconds,
      targets,
      offscreenHints: this.computeOffscreenHints(),
      joystick: {
        active: this.joystick.active,
        originX: this.joystick.originX,
        originY: this.joystick.originY,
        knobX: this.joystick.knobX,
        knobY: this.joystick.knobY,
        radius: this.joystick.radius,
      },
      status: this.status,
      starsEarned: this.starsEarned,
      hasMoved: this.hasMoved,
      tooBigMessage: this.tooBigMessage,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.cleanupListeners();
    this.renderer.dispose();
  }
}
