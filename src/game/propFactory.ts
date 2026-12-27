import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { PropKind, PropSpec } from './types';

export const PROP_SPECS: Record<PropKind, PropSpec> = {
  // === LEVEL 1: DE BAKKERIJ ===
  sugar_cube: {
    kind: 'sugar_cube',
    label: 'Suikerklontje',
    fitRadius: 0.28,
    height: 0.34,
    shape: 'box',
    size: [0.34, 0.34, 0.34],
    mass: 0.5,
    points: 10,
    xp: 8,
    accentColor: '#f8fafc',
  },
  macaron: {
    kind: 'macaron',
    label: 'Macaron',
    fitRadius: 0.34,
    height: 0.28,
    shape: 'cylinder',
    size: [0.34, 0.28, 0.34],
    mass: 0.6,
    points: 15,
    xp: 10,
    accentColor: '#f472b6',
  },
  croissant: {
    kind: 'croissant',
    label: 'Croissant',
    fitRadius: 0.48,
    height: 0.34,
    shape: 'box',
    size: [0.76, 0.34, 0.44],
    mass: 0.8,
    points: 35,
    xp: 14,
    accentColor: '#f59e0b',
  },
  donut: {
    kind: 'donut',
    label: 'Roze Donut',
    fitRadius: 0.50,
    height: 0.26,
    shape: 'cylinder',
    size: [0.50, 0.26, 0.50],
    mass: 0.9,
    points: 40,
    xp: 16,
    accentColor: '#ec4899',
  },
  plate: {
    kind: 'plate',
    label: 'Porseleinen Bord',
    fitRadius: 0.58,
    height: 0.14,
    shape: 'cylinder',
    size: [0.58, 0.14, 0.58],
    mass: 1.0,
    points: 20,
    xp: 14,
    accentColor: '#e2e8f0',
  },
  mug: {
    kind: 'mug',
    label: 'Koffiemok',
    fitRadius: 0.42,
    height: 0.54,
    shape: 'cylinder',
    size: [0.34, 0.54, 0.34],
    mass: 1.0,
    points: 25,
    xp: 14,
    accentColor: '#38bdf8',
  },
  bread: {
    kind: 'bread',
    label: 'Boerenbrood',
    fitRadius: 0.64,
    height: 0.44,
    shape: 'box',
    size: [0.98, 0.44, 0.56],
    mass: 1.5,
    points: 30,
    xp: 22,
    accentColor: '#d97706',
  },
  berry_crate: {
    kind: 'berry_crate',
    label: 'Bessenkrat',
    fitRadius: 0.92,
    height: 0.66,
    shape: 'box',
    size: [1.18, 0.66, 0.96],
    mass: 2.8,
    points: 55,
    xp: 38,
    accentColor: '#ef4444',
  },
  teapot: {
    kind: 'teapot',
    label: 'Theepot',
    fitRadius: 1.04,
    height: 1.06,
    shape: 'cylinder',
    size: [0.76, 1.06, 0.76],
    mass: 3.4,
    points: 110,
    xp: 52,
    accentColor: '#14b8a6',
  },
  wedding_cake: {
    kind: 'wedding_cake',
    label: 'Bruidstaart',
    fitRadius: 1.72,
    height: 2.35,
    shape: 'cylinder',
    size: [1.48, 2.35, 1.48],
    mass: 9.0,
    points: 350,
    xp: 120,
    accentColor: '#fb7185',
  },

  // === LEVEL 2: DE SPEELGOEDKAMER ===
  marble: {
    kind: 'marble',
    label: 'Knikker',
    fitRadius: 0.30,
    height: 0.52,
    shape: 'sphere',
    size: [0.26, 0.52, 0.26],
    mass: 0.6,
    points: 12,
    xp: 9,
    accentColor: '#3b82f6',
  },
  domino: {
    kind: 'domino',
    label: 'Dominosteen',
    fitRadius: 0.36,
    height: 0.86,
    shape: 'box',
    size: [0.46, 0.86, 0.20],
    mass: 0.9,
    points: 16,
    xp: 11,
    accentColor: '#1e293b',
  },
  wood_block: {
    kind: 'wood_block',
    label: 'Houten Blok',
    fitRadius: 0.52,
    height: 0.66,
    shape: 'box',
    size: [0.66, 0.66, 0.66],
    mass: 1.2,
    points: 20,
    xp: 16,
    accentColor: '#f97316',
  },
  star_block: {
    kind: 'star_block',
    label: 'Sterrenblok',
    fitRadius: 0.56,
    height: 0.72,
    shape: 'box',
    size: [0.72, 0.72, 0.72],
    mass: 1.3,
    points: 55,
    xp: 20,
    accentColor: '#eab308',
  },
  plank: {
    kind: 'plank',
    label: 'Bouwplank',
    fitRadius: 0.68,
    height: 0.24,
    shape: 'box',
    size: [1.24, 0.24, 0.42],
    mass: 1.1,
    points: 22,
    xp: 18,
    accentColor: '#d4a373',
  },
  toy_car: {
    kind: 'toy_car',
    label: 'Speelgoedauto',
    fitRadius: 0.88,
    height: 0.64,
    shape: 'box',
    size: [1.28, 0.64, 0.78],
    mass: 2.5,
    points: 60,
    xp: 36,
    accentColor: '#ef4444',
  },
  gift_box: {
    kind: 'gift_box',
    label: 'Cadeaudoos',
    fitRadius: 0.96,
    height: 1.02,
    shape: 'box',
    size: [1.14, 1.02, 1.14],
    mass: 3.0,
    points: 95,
    xp: 48,
    accentColor: '#a855f7',
  },
  toy_rocket: {
    kind: 'toy_rocket',
    label: 'Speelgoedraket',
    fitRadius: 1.34,
    height: 2.20,
    shape: 'cylinder',
    size: [0.96, 2.20, 0.96],
    mass: 5.2,
    points: 180,
    xp: 78,
    accentColor: '#f43f5e',
  },
  giant_robot: {
    kind: 'giant_robot',
    label: 'Reuzenrobot',
    fitRadius: 1.92,
    height: 2.75,
    shape: 'box',
    size: [2.05, 2.75, 1.48],
    mass: 12.0,
    points: 420,
    xp: 140,
    accentColor: '#06b6d4',
  },

  // === LEVEL 3: DE BOERENMARKT ===
  apple: {
    kind: 'apple',
    label: 'Appel',
    fitRadius: 0.34,
    height: 0.56,
    shape: 'sphere',
    size: [0.28, 0.56, 0.28],
    mass: 0.7,
    points: 35,
    xp: 12,
    accentColor: '#dc2626',
  },
  orange: {
    kind: 'orange',
    label: 'Sinaasappel',
    fitRadius: 0.34,
    height: 0.54,
    shape: 'sphere',
    size: [0.27, 0.54, 0.27],
    mass: 0.7,
    points: 15,
    xp: 11,
    accentColor: '#f97316',
  },
  watermelon: {
    kind: 'watermelon',
    label: 'Watermeloen',
    fitRadius: 0.56,
    height: 0.64,
    shape: 'sphere',
    size: [0.42, 0.64, 0.42],
    mass: 1.5,
    points: 30,
    xp: 20,
    accentColor: '#16a34a',
  },
  market_crate: {
    kind: 'market_crate',
    label: 'Fruitkrat',
    fitRadius: 0.66,
    height: 0.58,
    shape: 'box',
    size: [0.92, 0.58, 0.76],
    mass: 1.8,
    points: 26,
    xp: 22,
    accentColor: '#b45309',
  },
  cheese_wheel: {
    kind: 'cheese_wheel',
    label: 'Kaaswiel',
    fitRadius: 0.94,
    height: 0.52,
    shape: 'cylinder',
    size: [0.84, 0.52, 0.84],
    mass: 3.0,
    points: 95,
    xp: 44,
    accentColor: '#facc15',
  },
  hay_bale: {
    kind: 'hay_bale',
    label: 'Hooibaal',
    fitRadius: 0.96,
    height: 0.74,
    shape: 'box',
    size: [1.32, 0.74, 0.88],
    mass: 3.2,
    points: 48,
    xp: 42,
    accentColor: '#eab308',
  },
  barrel: {
    kind: 'barrel',
    label: 'Houten Ton',
    fitRadius: 1.24,
    height: 1.44,
    shape: 'cylinder',
    size: [0.94, 1.44, 0.94],
    mass: 5.0,
    points: 120,
    xp: 72,
    accentColor: '#92400e',
  },
  milk_can: {
    kind: 'milk_can',
    label: 'Melkbus',
    fitRadius: 0.98,
    height: 1.38,
    shape: 'cylinder',
    size: [0.72, 1.38, 0.72],
    mass: 3.5,
    points: 135,
    xp: 56,
    accentColor: '#94a3b8',
  },
  giant_pumpkin: {
    kind: 'giant_pumpkin',
    label: 'Reuzenpompoen',
    fitRadius: 1.66,
    height: 1.68,
    shape: 'cylinder',
    size: [1.46, 1.68, 1.46],
    mass: 8.5,
    points: 260,
    xp: 115,
    accentColor: '#ea580c',
  },
  mini_tractor: {
    kind: 'mini_tractor',
    label: 'Boerentractor',
    fitRadius: 2.16,
    height: 2.10,
    shape: 'box',
    size: [2.70, 2.10, 1.85],
    mass: 15.0,
    points: 480,
    xp: 160,
    accentColor: '#15803d',
  },

  // === LEVEL 4: DE BOUWPLAATS ===
  brick: {
    kind: 'brick',
    label: 'Baksteen',
    fitRadius: 0.42,
    height: 0.30,
    shape: 'box',
    size: [0.68, 0.30, 0.36],
    mass: 1.0,
    points: 14,
    xp: 11,
    accentColor: '#c2410c',
  },
  cone: {
    kind: 'cone',
    label: 'Verkeerspion',
    fitRadius: 0.48,
    height: 0.86,
    shape: 'cylinder',
    size: [0.42, 0.86, 0.42],
    mass: 0.9,
    points: 40,
    xp: 15,
    accentColor: '#f97316',
  },
  pipe: {
    kind: 'pipe',
    label: 'Stalen Buis',
    fitRadius: 0.62,
    height: 0.42,
    shape: 'box',
    size: [1.14, 0.42, 0.42],
    mass: 1.7,
    points: 24,
    xp: 20,
    accentColor: '#64748b',
  },
  cinderblock: {
    kind: 'cinderblock',
    label: 'Betonblok',
    fitRadius: 0.64,
    height: 0.48,
    shape: 'box',
    size: [0.96, 0.48, 0.54],
    mass: 2.2,
    points: 28,
    xp: 24,
    accentColor: '#94a3b8',
  },
  pallet: {
    kind: 'pallet',
    label: 'Houten Pallet',
    fitRadius: 0.94,
    height: 0.24,
    shape: 'box',
    size: [1.34, 0.24, 1.18],
    mass: 2.4,
    points: 45,
    xp: 36,
    accentColor: '#a16207',
  },
  oil_drum: {
    kind: 'oil_drum',
    label: 'Olievat',
    fitRadius: 0.98,
    height: 1.28,
    shape: 'cylinder',
    size: [0.76, 1.28, 0.76],
    mass: 3.8,
    points: 105,
    xp: 52,
    accentColor: '#2563eb',
  },
  toolbox: {
    kind: 'toolbox',
    label: 'Gereedschapskist',
    fitRadius: 1.26,
    height: 0.92,
    shape: 'box',
    size: [1.68, 0.92, 1.02],
    mass: 4.8,
    points: 160,
    xp: 74,
    accentColor: '#dc2626',
  },
  concrete_mixer: {
    kind: 'concrete_mixer',
    label: 'Betonmolen',
    fitRadius: 1.74,
    height: 2.15,
    shape: 'box',
    size: [2.10, 2.15, 1.65],
    mass: 10.0,
    points: 300,
    xp: 125,
    accentColor: '#f59e0b',
  },
  excavator: {
    kind: 'excavator',
    label: 'Graafmachine',
    fitRadius: 2.28,
    height: 2.45,
    shape: 'box',
    size: [2.95, 2.45, 2.05],
    mass: 16.0,
    points: 540,
    xp: 170,
    accentColor: '#eab308',
  },

  // === LEVEL 5: HET KONINGSPLEIN ===
  goblet: {
    kind: 'goblet',
    label: 'Gouden Beker',
    fitRadius: 0.36,
    height: 0.68,
    shape: 'cylinder',
    size: [0.30, 0.68, 0.30],
    mass: 0.8,
    points: 45,
    xp: 14,
    accentColor: '#fbbf24',
  },
  amphora: {
    kind: 'amphora',
    label: 'Kruik',
    fitRadius: 0.46,
    height: 0.84,
    shape: 'cylinder',
    size: [0.38, 0.84, 0.38],
    mass: 1.1,
    points: 22,
    xp: 16,
    accentColor: '#ea580c',
  },
  marble_block: {
    kind: 'marble_block',
    label: 'Marmerblok',
    fitRadius: 0.64,
    height: 0.64,
    shape: 'box',
    size: [0.86, 0.64, 0.86],
    mass: 2.2,
    points: 28,
    xp: 22,
    accentColor: '#e2e8f0',
  },
  hedge: {
    kind: 'hedge',
    label: 'Tuinheg',
    fitRadius: 0.92,
    height: 0.88,
    shape: 'box',
    size: [1.36, 0.88, 0.82],
    mass: 2.6,
    points: 44,
    xp: 38,
    accentColor: '#15803d',
  },
  column_drum: {
    kind: 'column_drum',
    label: 'Zuilsegment',
    fitRadius: 0.96,
    height: 0.86,
    shape: 'cylinder',
    size: [0.82, 0.86, 0.82],
    mass: 3.6,
    points: 52,
    xp: 44,
    accentColor: '#f1f5f9',
  },
  banquet_table: {
    kind: 'banquet_table',
    label: 'Feesttafel',
    fitRadius: 1.32,
    height: 0.92,
    shape: 'box',
    size: [1.92, 0.92, 1.12],
    mass: 5.5,
    points: 90,
    xp: 72,
    accentColor: '#991b1b',
  },
  treasure_chest: {
    kind: 'treasure_chest',
    label: 'Schatkist',
    fitRadius: 1.24,
    height: 1.02,
    shape: 'box',
    size: [1.58, 1.02, 1.06],
    mass: 5.2,
    points: 175,
    xp: 74,
    accentColor: '#d97706',
  },
  marble_column: {
    kind: 'marble_column',
    label: 'Marmeren Zuil',
    fitRadius: 1.38,
    height: 2.45,
    shape: 'cylinder',
    size: [0.98, 2.45, 0.98],
    mass: 6.8,
    points: 210,
    xp: 88,
    accentColor: '#cbd5e1',
  },
  golden_statue: {
    kind: 'golden_statue',
    label: 'Gouden Kroonbeeld',
    fitRadius: 1.78,
    height: 2.65,
    shape: 'box',
    size: [1.92, 2.65, 1.92],
    mass: 11.5,
    points: 360,
    xp: 135,
    accentColor: '#f59e0b',
  },
  bomb: {
    kind: 'bomb',
    label: 'Bom',
    fitRadius: 0.72,
    height: 0.92,
    shape: 'sphere',
    size: [0.46, 0.92, 0.46],
    mass: 2.4,
    points: 0,
    xp: 0,
    accentColor: '#ef4444',
  },
  palace_fountain: {
    kind: 'palace_fountain',
    label: 'Paleisfontein',
    fitRadius: 2.34,
    height: 2.25,
    shape: 'cylinder',
    size: [2.15, 2.25, 2.15],
    mass: 18.0,
    points: 600,
    xp: 180,
    accentColor: '#38bdf8',
  },
};

const matCache = new Map<string, THREE.MeshStandardMaterial>();

function mat(color: string, roughness = 0.55, metalness = 0.08): THREE.MeshStandardMaterial {
  const key = `${color}_${roughness}_${metalness}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
    });
    matCache.set(key, m);
  }
  return m;
}

function addPart(
  group: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

const MACARON_COLORS = ['#f472b6', '#a78bfa', '#34d399', '#fbbf24', '#60a5fa'];
const BLOCK_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6'];
const GIFT_COLORS = ['#a855f7', '#ec4899', '#0ea5e9', '#10b981'];
const DRUM_COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c'];

export function createPropMesh(kind: PropKind, variant = 0): THREE.Group {
  const g = new THREE.Group();
  const s = PROP_SPECS[kind];

  switch (kind) {
    case 'sugar_cube': {
      addPart(g, new THREE.BoxGeometry(0.34, 0.34, 0.34), mat('#f8fafc', 0.85, 0.0));
      break;
    }

    case 'macaron': {
      const shellCol = MACARON_COLORS[variant % MACARON_COLORS.length];
      addPart(g, new THREE.CylinderGeometry(0.32, 0.34, 0.1, 10), mat(shellCol, 0.45), 0, -0.09, 0);
      addPart(g, new THREE.CylinderGeometry(0.30, 0.30, 0.08, 10), mat('#fffbeb', 0.7), 0, 0, 0);
      addPart(g, new THREE.CylinderGeometry(0.34, 0.32, 0.1, 10), mat(shellCol, 0.45), 0, 0.09, 0);
      break;
    }

    case 'croissant': {
      const crust = mat('#e59429', 0.52);
      const glaze = mat('#b45309', 0.42);
      addPart(g, new THREE.SphereGeometry(0.22, 14, 12), crust, 0, 0, 0);
      addPart(g, new THREE.SphereGeometry(0.17, 12, 10), glaze, -0.20, -0.02, 0.05);
      addPart(g, new THREE.SphereGeometry(0.17, 12, 10), glaze, 0.20, -0.02, 0.05);
      addPart(g, new THREE.ConeGeometry(0.12, 0.24, 10), crust, -0.34, -0.04, 0.13, 0, 0, 1.25);
      addPart(g, new THREE.ConeGeometry(0.12, 0.24, 10), crust, 0.34, -0.04, 0.13, 0, 0, -1.25);
      break;
    }

    case 'donut': {
      const icingCol = variant % 2 === 0 ? '#f472b6' : '#78350f';
      addPart(g, new THREE.TorusGeometry(0.33, 0.14, 14, 24), mat('#e0a054', 0.6), 0, -0.01, 0, Math.PI / 2);
      addPart(g, new THREE.TorusGeometry(0.33, 0.125, 12, 24), mat(icingCol, 0.3), 0, 0.035, 0, Math.PI / 2);
      const sprinkleCols = ['#fef08a', '#38bdf8', '#ffffff', '#4ade80'];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addPart(
          g,
          new THREE.BoxGeometry(0.08, 0.03, 0.03),
          mat(sprinkleCols[i % sprinkleCols.length], 0.3),
          Math.cos(a) * 0.33,
          0.13,
          Math.sin(a) * 0.33,
          0,
          a + 0.5,
          0
        );
      }
      break;
    }

    case 'plate': {
      addPart(g, new THREE.CylinderGeometry(0.58, 0.44, 0.10, 22), mat('#f8fafc', 0.25, 0.1), 0, -0.02, 0);
      addPart(g, new THREE.TorusGeometry(0.46, 0.022, 8, 24), mat('#38bdf8', 0.3), 0, 0.03, 0, Math.PI / 2);
      break;
    }

    case 'mug': {
      const mugCol = ['#38bdf8', '#fb7185', '#4ade80', '#fbbf24'][variant % 4];
      addPart(g, new THREE.CylinderGeometry(0.28, 0.25, 0.52, 18), mat(mugCol, 0.35), 0, 0, 0);
      addPart(g, new THREE.CylinderGeometry(0.23, 0.23, 0.04, 16), mat('#451a03', 0.2), 0, 0.25, 0);
      addPart(g, new THREE.TorusGeometry(0.14, 0.045, 10, 16, Math.PI), mat(mugCol, 0.35), 0.27, 0, 0, 0, 0, -Math.PI / 2);
      break;
    }

    case 'bread': {
      addPart(g, new THREE.BoxGeometry(0.92, 0.32, 0.52), mat('#c27832', 0.72), 0, -0.05, 0);
      addPart(g, new THREE.CylinderGeometry(0.26, 0.26, 0.90, 14), mat('#d97706', 0.65), 0, 0.06, 0, 0, 0, Math.PI / 2);
      for (let i = -1; i <= 1; i++) {
        addPart(g, new THREE.BoxGeometry(0.06, 0.04, 0.36), mat('#fef3c7', 0.8), i * 0.25, 0.22, 0, 0, 0.35, 0);
      }
      break;
    }

    case 'berry_crate': {
      const wood = mat('#b45309', 0.78);
      const woodDark = mat('#92400e', 0.8);
      addPart(g, new THREE.BoxGeometry(1.16, 0.12, 0.94), woodDark, 0, -0.27, 0);
      addPart(g, new THREE.BoxGeometry(1.16, 0.52, 0.09), wood, 0, -0.05, 0.43);
      addPart(g, new THREE.BoxGeometry(1.16, 0.52, 0.09), wood, 0, -0.05, -0.43);
      addPart(g, new THREE.BoxGeometry(0.09, 0.52, 0.94), woodDark, 0.54, -0.05, 0);
      addPart(g, new THREE.BoxGeometry(0.09, 0.52, 0.94), woodDark, -0.54, -0.05, 0);
      const berry = mat('#e11d48', 0.35);
      for (let bx = -1; bx <= 1; bx++) {
        for (let bz = -1; bz <= 1; bz++) {
          addPart(g, new THREE.SphereGeometry(0.16, 10, 10), berry, bx * 0.28, 0.14, bz * 0.23);
        }
      }
      break;
    }

    case 'teapot': {
      const ceramic = mat('#14b8a6', 0.25, 0.12);
      const gold = mat('#fbbf24', 0.3, 0.65);
      addPart(g, new THREE.SphereGeometry(0.56, 20, 16), ceramic, 0, -0.08, 0);
      addPart(g, new THREE.CylinderGeometry(0.36, 0.44, 0.14, 18), ceramic, 0, -0.46, 0);
      addPart(g, new THREE.CylinderGeometry(0.34, 0.38, 0.14, 18), ceramic, 0, 0.34, 0);
      addPart(g, new THREE.SphereGeometry(0.11, 12, 10), gold, 0, 0.46, 0);
      addPart(g, new THREE.CylinderGeometry(0.07, 0.13, 0.56, 12), ceramic, 0.52, 0.08, 0, 0, 0, -0.78);
      addPart(g, new THREE.TorusGeometry(0.28, 0.065, 10, 18, Math.PI * 1.1), ceramic, -0.52, -0.04, 0, 0, 0, Math.PI * 0.55);
      addPart(g, new THREE.TorusGeometry(0.52, 0.03, 8, 24), gold, 0, -0.06, 0, Math.PI / 2);
      break;
    }

    case 'wedding_cake': {
      const cream = mat('#fff1f2', 0.45);
      const pink = mat('#fb7185', 0.38);
      const gold = mat('#fbbf24', 0.3, 0.7);
      const berry = mat('#e11d48', 0.3);
      addPart(g, new THREE.CylinderGeometry(1.48, 1.48, 0.12, 24), gold, 0, -1.11, 0);
      addPart(g, new THREE.CylinderGeometry(1.36, 1.38, 0.76, 24), cream, 0, -0.68, 0);
      addPart(g, new THREE.TorusGeometry(1.35, 0.08, 10, 24), pink, 0, -0.32, 0, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.98, 1.0, 0.68, 24), cream, 0, 0.04, 0);
      addPart(g, new THREE.TorusGeometry(0.97, 0.07, 10, 24), pink, 0, 0.36, 0, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.62, 0.64, 0.58, 20), cream, 0, 0.67, 0);
      addPart(g, new THREE.TorusGeometry(0.61, 0.06, 10, 20), gold, 0, 0.94, 0, Math.PI / 2);
      addPart(g, new THREE.OctahedronGeometry(0.22), gold, 0, 1.12, 0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addPart(g, new THREE.SphereGeometry(0.11, 10, 10), berry, Math.cos(a) * 1.18, -0.26, Math.sin(a) * 1.18);
      }
      break;
    }

    // === LEVEL 2: DE SPEELGOEDKAMER ===
    case 'marble': {
      const col = BLOCK_COLORS[variant % BLOCK_COLORS.length];
      addPart(g, new THREE.SphereGeometry(0.26, 18, 14), mat(col, 0.15, 0.3));
      addPart(g, new THREE.TorusGeometry(0.14, 0.04, 8, 16), mat('#ffffff', 0.2), 0, 0.05, 0, 0.8, 0.4, 0);
      break;
    }

    case 'domino': {
      addPart(g, new THREE.BoxGeometry(0.46, 0.86, 0.20), mat('#1e293b', 0.35), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.36, 0.03, 0.21), mat('#f8fafc', 0.5), 0, 0, 0);
      const pip = mat('#f8fafc', 0.4);
      addPart(g, new THREE.CylinderGeometry(0.045, 0.045, 0.21, 10), pip, -0.10, 0.24, 0, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.045, 0.045, 0.21, 10), pip, 0.10, 0.16, 0, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.045, 0.045, 0.21, 10), pip, 0, -0.22, 0, Math.PI / 2);
      break;
    }

    case 'wood_block': {
      const col = BLOCK_COLORS[variant % BLOCK_COLORS.length];
      addPart(g, new THREE.BoxGeometry(0.66, 0.66, 0.66), mat(col, 0.52), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.50, 0.68, 0.50), mat('#fef3c7', 0.6), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.68, 0.50, 0.50), mat('#fef3c7', 0.6), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.50, 0.50, 0.68), mat('#fef3c7', 0.6), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.38, 0.70, 0.38), mat(col, 0.48), 0, 0, 0);
      break;
    }

    case 'star_block': {
      addPart(g, new THREE.BoxGeometry(0.72, 0.72, 0.72), mat('#eab308', 0.35, 0.25), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.56, 0.75, 0.56), mat('#fef08a', 0.3), 0, 0, 0);
      addPart(g, new THREE.OctahedronGeometry(0.24), mat('#f59e0b', 0.25, 0.5), 0, 0.36, 0);
      break;
    }

    case 'plank': {
      addPart(g, new THREE.BoxGeometry(1.24, 0.24, 0.42), mat('#d4a373', 0.72), 0, 0, 0);
      break;
    }

    case 'toy_car': {
      const bodyCol = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'][variant % 4];
      addPart(g, new THREE.BoxGeometry(1.24, 0.30, 0.74), mat(bodyCol, 0.35), 0, -0.05, 0);
      addPart(g, new THREE.BoxGeometry(0.66, 0.28, 0.64), mat(bodyCol, 0.35), -0.06, 0.20, 0);
      addPart(g, new THREE.BoxGeometry(0.68, 0.20, 0.56), mat('#bae6fd', 0.15, 0.2), -0.06, 0.20, 0);
      const wheel = mat('#1e293b', 0.75);
      const hub = mat('#e2e8f0', 0.3, 0.4);
      for (const wx of [-0.38, 0.38]) {
        for (const wz of [-0.38, 0.38]) {
          addPart(g, new THREE.CylinderGeometry(0.18, 0.18, 0.10, 14), wheel, wx, -0.14, wz, Math.PI / 2);
          addPart(g, new THREE.CylinderGeometry(0.08, 0.08, 0.12, 10), hub, wx, -0.14, wz, Math.PI / 2);
        }
      }
      break;
    }

    case 'gift_box': {
      const boxCol = GIFT_COLORS[variant % GIFT_COLORS.length];
      const ribbon = mat('#fbbf24', 0.35, 0.25);
      addPart(g, new THREE.BoxGeometry(1.10, 0.90, 1.10), mat(boxCol, 0.45), 0, -0.05, 0);
      addPart(g, new THREE.BoxGeometry(1.16, 0.20, 1.16), mat(boxCol, 0.4), 0, 0.34, 0);
      addPart(g, new THREE.BoxGeometry(0.18, 1.02, 1.18), ribbon, 0, -0.02, 0);
      addPart(g, new THREE.BoxGeometry(1.18, 1.02, 0.18), ribbon, 0, -0.02, 0);
      addPart(g, new THREE.TorusGeometry(0.18, 0.055, 8, 16), ribbon, -0.14, 0.50, 0, 0.3, 0, 0.5);
      addPart(g, new THREE.TorusGeometry(0.18, 0.055, 8, 16), ribbon, 0.14, 0.50, 0, 0.3, 0, -0.5);
      break;
    }

    case 'toy_rocket': {
      const red = mat('#f43f5e', 0.32);
      const white = mat('#f8fafc', 0.35);
      const glass = mat('#38bdf8', 0.15, 0.3);
      const dark = mat('#334155', 0.5, 0.4);
      addPart(g, new THREE.CylinderGeometry(0.42, 0.54, 1.18, 18), white, 0, -0.18, 0);
      addPart(g, new THREE.ConeGeometry(0.42, 0.72, 18), red, 0, 0.76, 0);
      addPart(g, new THREE.CylinderGeometry(0.38, 0.30, 0.26, 16), dark, 0, -0.90, 0);
      addPart(g, new THREE.SphereGeometry(0.19, 14, 12), glass, 0, 0.08, 0.38);
      addPart(g, new THREE.TorusGeometry(0.19, 0.035, 8, 18), dark, 0, 0.08, 0.42);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        addPart(
          g,
          new THREE.BoxGeometry(0.12, 0.58, 0.46),
          red,
          Math.cos(a) * 0.58,
          -0.66,
          Math.sin(a) * 0.58,
          0,
          -a + Math.PI / 2,
          0
        );
      }
      break;
    }

    case 'giant_robot': {
      const cyan = mat('#06b6d4', 0.35, 0.35);
      const steel = mat('#cbd5e1', 0.35, 0.55);
      const dark = mat('#1e293b', 0.5, 0.3);
      const visor = mat('#fde047', 0.2, 0.3);
      const red = mat('#ef4444', 0.35);
      // Legs
      addPart(g, new THREE.BoxGeometry(0.46, 0.78, 0.54), steel, -0.42, -0.96, 0);
      addPart(g, new THREE.BoxGeometry(0.46, 0.78, 0.54), steel, 0.42, -0.96, 0);
      addPart(g, new THREE.BoxGeometry(0.54, 0.22, 0.74), dark, -0.42, -1.26, 0.08);
      addPart(g, new THREE.BoxGeometry(0.54, 0.22, 0.74), dark, 0.42, -1.26, 0.08);
      // Torso
      addPart(g, new THREE.BoxGeometry(1.42, 1.18, 0.96), cyan, 0, -0.02, 0);
      addPart(g, new THREE.BoxGeometry(0.92, 0.54, 0.14), dark, 0, 0.08, 0.48);
      addPart(g, new THREE.CylinderGeometry(0.11, 0.11, 0.16, 12), red, -0.24, 0.08, 0.52, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.11, 0.11, 0.16, 12), visor, 0.24, 0.08, 0.52, Math.PI / 2);
      // Arms
      addPart(g, new THREE.BoxGeometry(0.36, 0.98, 0.40), steel, -0.90, -0.04, 0);
      addPart(g, new THREE.BoxGeometry(0.36, 0.98, 0.40), steel, 0.90, -0.04, 0);
      // Head
      addPart(g, new THREE.BoxGeometry(0.96, 0.72, 0.82), steel, 0, 0.90, 0);
      addPart(g, new THREE.BoxGeometry(0.76, 0.24, 0.12), visor, 0, 0.94, 0.42);
      addPart(g, new THREE.CylinderGeometry(0.05, 0.05, 0.26, 8), dark, 0, 1.36, 0);
      addPart(g, new THREE.SphereGeometry(0.11, 10, 10), red, 0, 1.48, 0);
      break;
    }

    // === LEVEL 3: DE BOERENMARKT ===
    case 'apple': {
      addPart(g, new THREE.SphereGeometry(0.27, 16, 14), mat('#dc2626', 0.35), 0, -0.02, 0);
      addPart(g, new THREE.CylinderGeometry(0.025, 0.03, 0.14, 8), mat('#78350f', 0.8), 0, 0.26, 0);
      addPart(g, new THREE.BoxGeometry(0.14, 0.03, 0.08), mat('#22c55e', 0.5), 0.08, 0.26, 0, 0, 0, 0.35);
      break;
    }

    case 'orange': {
      addPart(g, new THREE.SphereGeometry(0.26, 16, 14), mat('#f97316', 0.5), 0, 0, 0);
      addPart(g, new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), mat('#15803d', 0.6), 0, 0.26, 0);
      break;
    }

    case 'watermelon': {
      const melon = addPart(g, new THREE.SphereGeometry(0.36, 16, 14), mat('#15803d', 0.4), 0, 0, 0);
      melon.scale.set(1.25, 0.88, 0.92);
      for (let i = -1; i <= 1; i++) {
        addPart(g, new THREE.TorusGeometry(0.32, 0.03, 6, 18), mat('#4ade80', 0.45), i * 0.16, 0, 0, 0, Math.PI / 2, 0);
      }
      break;
    }

    case 'market_crate': {
      const wood = mat('#c28542', 0.78);
      const darkWood = mat('#92400e', 0.82);
      addPart(g, new THREE.BoxGeometry(0.92, 0.58, 0.76), wood, 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.95, 0.09, 0.79), darkWood, 0, 0.24, 0);
      addPart(g, new THREE.BoxGeometry(0.95, 0.09, 0.79), darkWood, 0, -0.24, 0);
      break;
    }

    case 'cheese_wheel': {
      addPart(g, new THREE.CylinderGeometry(0.84, 0.84, 0.52, 22), mat('#facc15', 0.48), 0, 0, 0);
      addPart(g, new THREE.CylinderGeometry(0.86, 0.86, 0.10, 22), mat('#eab308', 0.52), 0, 0.20, 0);
      addPart(g, new THREE.CylinderGeometry(0.86, 0.86, 0.10, 22), mat('#eab308', 0.52), 0, -0.20, 0);
      addPart(g, new THREE.BoxGeometry(0.45, 0.04, 0.45), mat('#dc2626', 0.5), 0, 0.27, 0);
      break;
    }

    case 'hay_bale': {
      addPart(g, new THREE.BoxGeometry(1.32, 0.74, 0.88), mat('#eab308', 0.9), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.06, 0.77, 0.91), mat('#92400e', 0.8), -0.36, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.06, 0.77, 0.91), mat('#92400e', 0.8), 0.36, 0, 0);
      break;
    }

    case 'barrel': {
      const wood = mat('#92400e', 0.75);
      const iron = mat('#334155', 0.45, 0.6);
      addPart(g, new THREE.CylinderGeometry(0.76, 0.88, 0.72, 18), wood, 0, 0.36, 0);
      addPart(g, new THREE.CylinderGeometry(0.88, 0.76, 0.72, 18), wood, 0, -0.36, 0);
      addPart(g, new THREE.TorusGeometry(0.84, 0.045, 8, 22), iron, 0, 0.36, 0, Math.PI / 2);
      addPart(g, new THREE.TorusGeometry(0.84, 0.045, 8, 22), iron, 0, -0.36, 0, Math.PI / 2);
      break;
    }

    case 'milk_can': {
      const metal = mat('#cbd5e1', 0.28, 0.72);
      const band = mat('#0284c7', 0.35);
      addPart(g, new THREE.CylinderGeometry(0.62, 0.68, 0.82, 18), metal, 0, -0.26, 0);
      addPart(g, new THREE.CylinderGeometry(0.38, 0.62, 0.32, 18), metal, 0, 0.30, 0);
      addPart(g, new THREE.CylinderGeometry(0.42, 0.40, 0.24, 18), metal, 0, 0.56, 0);
      addPart(g, new THREE.CylinderGeometry(0.66, 0.67, 0.16, 18), band, 0, -0.10, 0);
      addPart(g, new THREE.TorusGeometry(0.14, 0.035, 8, 12), metal, -0.52, 0.24, 0);
      addPart(g, new THREE.TorusGeometry(0.14, 0.035, 8, 12), metal, 0.52, 0.24, 0);
      break;
    }

    case 'giant_pumpkin': {
      const orange = mat('#ea580c', 0.48);
      const orange2 = mat('#f97316', 0.45);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lobe = addPart(
          g,
          new THREE.SphereGeometry(0.76, 14, 12),
          i % 2 === 0 ? orange : orange2,
          Math.cos(a) * 0.58,
          -0.08,
          Math.sin(a) * 0.58
        );
        lobe.scale.set(1, 0.96, 1);
      }
      addPart(g, new THREE.CylinderGeometry(0.14, 0.24, 0.52, 10), mat('#3f6212', 0.8), 0, 0.68, 0, 0.2, 0, 0.15);
      break;
    }

    case 'mini_tractor': {
      const green = mat('#15803d', 0.38);
      const yellow = mat('#facc15', 0.4);
      const tire = mat('#1e293b', 0.85);
      const glass = mat('#bae6fd', 0.2, 0.2);
      // Chassis & hood
      addPart(g, new THREE.BoxGeometry(2.10, 0.66, 1.15), green, 0.12, -0.10, 0);
      addPart(g, new THREE.BoxGeometry(1.12, 0.96, 1.12), green, -0.52, 0.60, 0);
      addPart(g, new THREE.BoxGeometry(0.92, 0.58, 1.16), glass, -0.52, 0.64, 0);
      addPart(g, new THREE.BoxGeometry(1.26, 0.12, 1.24), yellow, -0.52, 1.06, 0);
      // Smokestack
      addPart(g, new THREE.CylinderGeometry(0.08, 0.09, 0.78, 10), tire, 0.78, 0.52, 0.36);
      // Big rear wheels
      for (const wz of [-0.74, 0.74]) {
        addPart(g, new THREE.CylinderGeometry(0.68, 0.68, 0.36, 18), tire, -0.58, -0.37, wz, Math.PI / 2);
        addPart(g, new THREE.CylinderGeometry(0.32, 0.32, 0.39, 14), yellow, -0.58, -0.37, wz, Math.PI / 2);
      }
      // Front wheels
      for (const wz of [-0.66, 0.66]) {
        addPart(g, new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16), tire, 0.84, -0.62, wz, Math.PI / 2);
        addPart(g, new THREE.CylinderGeometry(0.20, 0.20, 0.31, 12), yellow, 0.84, -0.62, wz, Math.PI / 2);
      }
      break;
    }

    // === LEVEL 4: DE BOUWPLAATS ===
    case 'brick': {
      addPart(g, new THREE.BoxGeometry(0.68, 0.30, 0.36), mat('#c2410c', 0.82), 0, 0, 0);
      break;
    }

    case 'cone': {
      const orange = mat('#f97316', 0.42);
      const white = mat('#f8fafc', 0.45);
      addPart(g, new THREE.BoxGeometry(0.66, 0.10, 0.66), orange, 0, -0.38, 0);
      addPart(g, new THREE.ConeGeometry(0.28, 0.78, 16), orange, 0, 0.04, 0);
      addPart(g, new THREE.CylinderGeometry(0.14, 0.20, 0.18, 16), white, 0, 0.04, 0);
      break;
    }

    case 'pipe': {
      addPart(g, new THREE.CylinderGeometry(0.21, 0.21, 1.14, 16), mat('#64748b', 0.32, 0.72), 0, 0, 0, 0, 0, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.24, 0.24, 0.10, 16), mat('#475569', 0.35, 0.7), -0.52, 0, 0, 0, 0, Math.PI / 2);
      break;
    }

    case 'cinderblock': {
      addPart(g, new THREE.BoxGeometry(0.96, 0.48, 0.54), mat('#94a3b8', 0.88), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.26, 0.50, 0.28), mat('#475569', 0.9), -0.22, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.26, 0.50, 0.28), mat('#475569', 0.9), 0.22, 0, 0);
      break;
    }

    case 'pallet': {
      const wood = mat('#b45309', 0.82);
      addPart(g, new THREE.BoxGeometry(1.34, 0.08, 0.26), wood, 0, 0.08, -0.44);
      addPart(g, new THREE.BoxGeometry(1.34, 0.08, 0.26), wood, 0, 0.08, 0);
      addPart(g, new THREE.BoxGeometry(1.34, 0.08, 0.26), wood, 0, 0.08, 0.44);
      addPart(g, new THREE.BoxGeometry(0.20, 0.16, 1.16), mat('#92400e', 0.85), -0.54, -0.04, 0);
      addPart(g, new THREE.BoxGeometry(0.20, 0.16, 1.16), mat('#92400e', 0.85), 0, -0.04, 0);
      addPart(g, new THREE.BoxGeometry(0.20, 0.16, 1.16), mat('#92400e', 0.85), 0.54, -0.04, 0);
      break;
    }

    case 'oil_drum': {
      const col = DRUM_COLORS[variant % DRUM_COLORS.length];
      addPart(g, new THREE.CylinderGeometry(0.68, 0.68, 1.26, 20), mat(col, 0.4, 0.35), 0, 0, 0);
      addPart(g, new THREE.TorusGeometry(0.69, 0.04, 8, 22), mat('#e2e8f0', 0.35, 0.5), 0, 0.32, 0, Math.PI / 2);
      addPart(g, new THREE.TorusGeometry(0.69, 0.04, 8, 22), mat('#e2e8f0', 0.35, 0.5), 0, -0.32, 0, Math.PI / 2);
      break;
    }

    case 'toolbox': {
      const red = mat('#dc2626', 0.35, 0.25);
      const steel = mat('#cbd5e1', 0.3, 0.7);
      addPart(g, new THREE.BoxGeometry(1.66, 0.66, 1.00), red, 0, -0.12, 0);
      addPart(g, new THREE.BoxGeometry(1.70, 0.18, 1.04), red, 0, 0.26, 0);
      addPart(g, new THREE.BoxGeometry(0.18, 0.16, 0.08), steel, -0.45, 0.18, 0.52);
      addPart(g, new THREE.BoxGeometry(0.18, 0.16, 0.08), steel, 0.45, 0.18, 0.52);
      addPart(g, new THREE.BoxGeometry(0.68, 0.09, 0.10), steel, 0, 0.44, 0);
      addPart(g, new THREE.BoxGeometry(0.09, 0.14, 0.10), steel, -0.30, 0.38, 0);
      addPart(g, new THREE.BoxGeometry(0.09, 0.14, 0.10), steel, 0.30, 0.38, 0);
      break;
    }

    case 'concrete_mixer': {
      const yellow = mat('#f59e0b', 0.38, 0.2);
      const dark = mat('#334155', 0.6, 0.4);
      const gray = mat('#94a3b8', 0.5, 0.4);
      addPart(g, new THREE.BoxGeometry(1.75, 0.22, 1.10), dark, 0, -0.68, 0);
      addPart(g, new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), dark, -0.52, -0.72, 0.64, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), dark, -0.52, -0.72, -0.64, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), dark, 0.62, -0.72, 0.64, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), dark, 0.62, -0.72, -0.64, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(0.55, 0.78, 1.15, 18), yellow, 0.08, 0.22, 0, 0, 0, -0.55);
      addPart(g, new THREE.CylinderGeometry(0.78, 0.46, 0.56, 18), yellow, -0.45, -0.08, 0, 0, 0, -0.55);
      addPart(g, new THREE.TorusGeometry(0.54, 0.06, 8, 20), gray, 0.44, 0.66, 0, 0, Math.PI / 2, -0.55);
      break;
    }

    case 'excavator': {
      const yellow = mat('#eab308', 0.35, 0.2);
      const dark = mat('#1e293b', 0.75, 0.25);
      const glass = mat('#bae6fd', 0.15, 0.25);
      const steel = mat('#64748b', 0.4, 0.65);
      // Treads
      addPart(g, new THREE.BoxGeometry(2.25, 0.46, 0.48), dark, -0.15, -0.96, 0.72);
      addPart(g, new THREE.BoxGeometry(2.25, 0.46, 0.48), dark, -0.15, -0.96, -0.72);
      addPart(g, new THREE.BoxGeometry(1.75, 0.26, 1.18), dark, -0.15, -0.68, 0);
      // Cab
      addPart(g, new THREE.BoxGeometry(1.65, 1.08, 1.38), yellow, -0.35, -0.02, 0);
      addPart(g, new THREE.BoxGeometry(0.95, 0.62, 1.42), glass, -0.12, 0.12, 0);
      // Boom + arm + bucket
      addPart(g, new THREE.BoxGeometry(1.38, 0.28, 0.30), yellow, 0.78, 0.48, 0, 0, 0, 0.62);
      addPart(g, new THREE.BoxGeometry(1.06, 0.22, 0.26), yellow, 1.28, 0.26, 0, 0, 0, -1.08);
      addPart(g, new THREE.BoxGeometry(0.56, 0.48, 0.72), steel, 1.22, -0.38, 0, 0, 0, 0.35);
      break;
    }

    // === LEVEL 5: HET KONINGSPLEIN ===
    case 'goblet': {
      const gold = mat('#fbbf24', 0.22, 0.78);
      addPart(g, new THREE.CylinderGeometry(0.22, 0.24, 0.08, 16), gold, 0, -0.30, 0);
      addPart(g, new THREE.CylinderGeometry(0.06, 0.07, 0.28, 12), gold, 0, -0.12, 0);
      addPart(g, new THREE.CylinderGeometry(0.24, 0.12, 0.32, 18), gold, 0, 0.16, 0);
      addPart(g, new THREE.TorusGeometry(0.23, 0.03, 8, 18), mat('#f59e0b', 0.25, 0.8), 0, 0.30, 0, Math.PI / 2);
      break;
    }

    case 'amphora': {
      const clay = mat('#ea580c', 0.62);
      const band = mat('#fef3c7', 0.55);
      addPart(g, new THREE.CylinderGeometry(0.18, 0.22, 0.12, 14), clay, 0, -0.36, 0);
      addPart(g, new THREE.SphereGeometry(0.32, 16, 14), clay, 0, -0.04, 0);
      addPart(g, new THREE.CylinderGeometry(0.16, 0.14, 0.28, 14), clay, 0, 0.26, 0);
      addPart(g, new THREE.TorusGeometry(0.31, 0.03, 8, 20), band, 0, -0.04, 0, Math.PI / 2);
      addPart(g, new THREE.TorusGeometry(0.12, 0.03, 8, 12), clay, -0.22, 0.18, 0);
      addPart(g, new THREE.TorusGeometry(0.12, 0.03, 8, 12), clay, 0.22, 0.18, 0);
      break;
    }

    case 'marble_block': {
      addPart(g, new THREE.BoxGeometry(0.86, 0.64, 0.86), mat('#f1f5f9', 0.35, 0.1), 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(0.89, 0.08, 0.89), mat('#cbd5e1', 0.4), 0, 0.27, 0);
      addPart(g, new THREE.BoxGeometry(0.89, 0.08, 0.89), mat('#cbd5e1', 0.4), 0, -0.27, 0);
      break;
    }

    case 'hedge': {
      addPart(g, new THREE.BoxGeometry(1.34, 0.82, 0.80), mat('#15803d', 0.82), 0, 0, 0);
      addPart(g, new THREE.SphereGeometry(0.28, 10, 10), mat('#16a34a', 0.8), -0.42, 0.24, 0);
      addPart(g, new THREE.SphereGeometry(0.32, 10, 10), mat('#22c55e', 0.8), 0, 0.28, 0);
      addPart(g, new THREE.SphereGeometry(0.28, 10, 10), mat('#16a34a', 0.8), 0.42, 0.24, 0);
      break;
    }

    case 'column_drum': {
      addPart(g, new THREE.CylinderGeometry(0.80, 0.80, 0.86, 16), mat('#f8fafc', 0.4), 0, 0, 0);
      addPart(g, new THREE.TorusGeometry(0.80, 0.04, 8, 18), mat('#cbd5e1', 0.45), 0, 0.38, 0, Math.PI / 2);
      break;
    }

    case 'banquet_table': {
      const oak = mat('#78350f', 0.65);
      const cloth = mat('#991b1b', 0.72);
      const gold = mat('#fbbf24', 0.3, 0.6);
      addPart(g, new THREE.BoxGeometry(1.92, 0.14, 1.12), oak, 0, 0.38, 0);
      addPart(g, new THREE.BoxGeometry(1.96, 0.16, 0.56), cloth, 0, 0.39, 0);
      addPart(g, new THREE.BoxGeometry(1.98, 0.04, 0.60), gold, 0, 0.47, 0);
      for (const lx of [-0.78, 0.78]) {
        for (const lz of [-0.42, 0.42]) {
          addPart(g, new THREE.BoxGeometry(0.14, 0.76, 0.14), oak, lx, -0.06, lz);
        }
      }
      break;
    }

    case 'treasure_chest': {
      const wood = mat('#92400e', 0.62);
      const gold = mat('#fbbf24', 0.25, 0.75);
      addPart(g, new THREE.BoxGeometry(1.56, 0.64, 1.02), wood, 0, -0.18, 0);
      addPart(g, new THREE.CylinderGeometry(0.51, 0.51, 1.56, 16, 1, false, 0, Math.PI), wood, 0, 0.14, 0, 0, 0, Math.PI / 2);
      addPart(g, new THREE.BoxGeometry(0.16, 0.96, 1.06), gold, -0.52, -0.04, 0);
      addPart(g, new THREE.BoxGeometry(0.16, 0.96, 1.06), gold, 0.52, -0.04, 0);
      addPart(g, new THREE.BoxGeometry(0.28, 0.28, 0.12), gold, 0, 0.08, 0.54);
      break;
    }

    case 'marble_column': {
      const stone = mat('#f1f5f9', 0.38);
      const trim = mat('#cbd5e1', 0.42);
      addPart(g, new THREE.BoxGeometry(1.42, 0.26, 1.42), trim, 0, -1.09, 0);
      addPart(g, new THREE.CylinderGeometry(0.56, 0.64, 1.92, 16), stone, 0, 0, 0);
      addPart(g, new THREE.BoxGeometry(1.46, 0.26, 1.46), trim, 0, 1.09, 0);
      break;
    }

    case 'golden_statue': {
      const marble = mat('#e2e8f0', 0.38);
      const gold = mat('#f59e0b', 0.22, 0.82);
      const brightGold = mat('#fde047', 0.18, 0.85);
      addPart(g, new THREE.BoxGeometry(1.88, 0.54, 1.88), marble, 0, -1.04, 0);
      addPart(g, new THREE.BoxGeometry(1.44, 0.58, 1.44), marble, 0, -0.48, 0);
      addPart(g, new THREE.CylinderGeometry(0.68, 0.56, 0.62, 16), gold, 0, 0.16, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addPart(g, new THREE.ConeGeometry(0.22, 0.62, 8), brightGold, Math.cos(a) * 0.54, 0.72, Math.sin(a) * 0.54);
        addPart(g, new THREE.SphereGeometry(0.11, 10, 10), brightGold, Math.cos(a) * 0.54, 1.06, Math.sin(a) * 0.54);
      }
      addPart(g, new THREE.OctahedronGeometry(0.32), mat('#ef4444', 0.18, 0.3), 0, 0.76, 0);
      break;
    }

    case 'bomb': {
      const shell = mat('#1f2937', 0.38, 0.35);
      const band = mat('#ef4444', 0.4, 0.2);
      const fuse = mat('#f59e0b', 0.45, 0.1);
      addPart(g, new THREE.SphereGeometry(0.46, 18, 14), shell, 0, 0, 0);
      addPart(g, new THREE.TorusGeometry(0.40, 0.055, 8, 20), band, 0, 0.02, 0, Math.PI / 2, 0, 0);
      addPart(g, new THREE.CylinderGeometry(0.035, 0.045, 0.28, 8), fuse, 0.08, 0.52, 0, 0, 0, -0.45);
      addPart(g, new THREE.SphereGeometry(0.07, 10, 8), mat('#fde68a', 0.3, 0.1), 0.16, 0.66, 0);
      break;
    }

    case 'palace_fountain': {
      const marble = mat('#f1f5f9', 0.35);
      const rim = mat('#cbd5e1', 0.42);
      const water = mat('#38bdf8', 0.12, 0.18);
      const foam = mat('#e0f2fe', 0.2);
      // Outer basin
      addPart(g, new THREE.CylinderGeometry(2.12, 2.20, 0.52, 24), marble, 0, -0.84, 0);
      addPart(g, new THREE.TorusGeometry(2.08, 0.14, 10, 28), rim, 0, -0.58, 0, Math.PI / 2);
      addPart(g, new THREE.CylinderGeometry(1.94, 1.94, 0.08, 24), water, 0, -0.60, 0);
      // Center pedestal + upper bowl
      addPart(g, new THREE.CylinderGeometry(0.42, 0.58, 1.02, 16), marble, 0, -0.14, 0);
      addPart(g, new THREE.CylinderGeometry(1.18, 0.62, 0.34, 20), rim, 0, 0.42, 0);
      addPart(g, new THREE.CylinderGeometry(1.04, 1.04, 0.08, 20), water, 0, 0.58, 0);
      // Top spire & water plume
      addPart(g, new THREE.CylinderGeometry(0.18, 0.30, 0.52, 14), marble, 0, 0.80, 0);
      addPart(g, new THREE.SphereGeometry(0.24, 12, 10), foam, 0, 1.08, 0);
      break;
    }

    default: {
      addPart(g, new THREE.BoxGeometry(s.size[0], s.size[1], s.size[2]), mat(s.accentColor));
    }
  }

  return g;
}

export function createPropPhysicsShape(kind: PropKind): CANNON.Shape {
  const s = PROP_SPECS[kind];
  if (s.shape === 'sphere') {
    return new CANNON.Sphere(s.size[0]);
  }
  if (s.shape === 'cylinder') {
    // Boxes keep stacks stable and cost far less than cylinder contacts in a cascade.
    if (s.fitRadius < 0.7) {
      return new CANNON.Box(new CANNON.Vec3(s.size[0], s.size[1] / 2, s.size[0]));
    }
    return new CANNON.Cylinder(s.size[0], s.size[0], s.size[1], 8);
  }
  return new CANNON.Box(new CANNON.Vec3(s.size[0] / 2, s.size[1] / 2, s.size[2] / 2));
}
