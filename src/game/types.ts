export type PropKind =
  // Bakery (Level 1)
  | 'sugar_cube'
  | 'macaron'
  | 'croissant'
  | 'donut'
  | 'plate'
  | 'mug'
  | 'bread'
  | 'berry_crate'
  | 'teapot'
  | 'wedding_cake'
  // Toy Room (Level 2)
  | 'marble'
  | 'domino'
  | 'wood_block'
  | 'star_block'
  | 'plank'
  | 'toy_car'
  | 'gift_box'
  | 'toy_rocket'
  | 'giant_robot'
  // Farmers Market (Level 3)
  | 'apple'
  | 'orange'
  | 'watermelon'
  | 'market_crate'
  | 'cheese_wheel'
  | 'hay_bale'
  | 'barrel'
  | 'milk_can'
  | 'giant_pumpkin'
  | 'mini_tractor'
  // Construction Site (Level 4)
  | 'brick'
  | 'cone'
  | 'pipe'
  | 'cinderblock'
  | 'pallet'
  | 'oil_drum'
  | 'toolbox'
  | 'concrete_mixer'
  | 'excavator'
  // Royal Plaza (Level 5)
  | 'goblet'
  | 'amphora'
  | 'marble_block'
  | 'hedge'
  | 'column_drum'
  | 'banquet_table'
  | 'treasure_chest'
  | 'marble_column'
  | 'golden_statue'
  | 'palace_fountain'
  | 'bomb';

export interface PropSpec {
  kind: PropKind;
  label: string;
  /** Horizontal radius needed to fit into the hole */
  fitRadius: number;
  /** Full vertical height of the prop */
  height: number;
  /** Approximate half-extents for physics box/cylinder */
  shape: 'box' | 'cylinder' | 'sphere';
  size: [number, number, number];
  mass: number;
  points: number;
  xp: number;
  accentColor: string;
}

export interface PropPlacement {
  kind: PropKind;
  x: number;
  y: number;
  z: number;
  rotY?: number;
  isTarget?: boolean;
  /** Optional variant index for varied colors on decorative props */
  variant?: number;
}

export interface LevelTargetSpec {
  kind: PropKind;
  label: string;
  required: number;
  fitRadius: number;
  accentColor: string;
}

export interface LevelTheme {
  skyColor: string;
  fogColor: string;
  floorPrimary: string;
  floorSecondary: string;
  floorAccent: string;
  floorPattern: 'checkered' | 'planks' | 'cobble' | 'asphalt' | 'marble';
  borderColor: string;
  rimColor: string;
  rimGlow: string;
  ambientIntensity: number;
  sunColor: string;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  arenaHalfSize: number;
  startRadius: number;
  maxRadius: number;
  /** Cumulative XP thresholds for size tiers [tier1Start, tier2, tier3, tier4, tier5, max] */
  tierXp: number[];
  /** Radius at each tier threshold */
  tierRadii: number[];
  starTimeSeconds: [number, number]; // [3-star time, 2-star time]
  theme: LevelTheme;
  targets: LevelTargetSpec[];
  placements: PropPlacement[];
}

export interface TargetProgress {
  kind: PropKind;
  label: string;
  collected: number;
  required: number;
  fitRadius: number;
  accentColor: string;
  canFitNow: boolean;
}

export interface FloatingPopup {
  id: number;
  text: string;
  subtext?: string;
  x: number; // viewport % 0..100
  y: number; // viewport % 0..100
  tone: 'normal' | 'target' | 'sizeup' | 'toobig';
}

export interface OffscreenTargetHint {
  id: string;
  kind: PropKind;
  label: string;
  /** Screen edge position in percentage */
  x: number;
  y: number;
  /** Angle in degrees pointing toward target */
  angle: number;
  canFitNow: boolean;
  accentColor: string;
}

export interface JoystickVisual {
  active: boolean;
  originX: number;
  originY: number;
  knobX: number;
  knobY: number;
  radius: number;
}

export interface GameSnapshot {
  levelId: number;
  levelName: string;
  score: number;
  combo: number;
  holeRadius: number;
  holeTier: number;
  tierProgress: number; // 0..1 within current tier
  swallowedCount: number;
  totalProps: number;
  bombsRemaining: number;
  elapsedSeconds: number;
  targets: TargetProgress[];
  offscreenHints: OffscreenTargetHint[];
  joystick: JoystickVisual;
  status: 'menu' | 'playing' | 'won';
  starsEarned: number;
  hasMoved: boolean;
  tooBigMessage: string | null;
}

export interface LevelRecord {
  completed: boolean;
  bestScore: number;
  bestTime: number;
  stars: number;
}
