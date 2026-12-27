import { PROP_SPECS } from './propFactory';
import { LevelDef, LevelTargetSpec, PropKind, PropPlacement } from './types';

function h(kind: PropKind): number {
  return PROP_SPECS[kind].height;
}

class LevelBuilder {
  public placements: PropPlacement[] = [];
  private variantCounter = 0;
  private mapScale: number;
  private innerRadius: number;

  constructor(mapScale = 2.2, innerRadius = 4.6) {
    this.mapScale = mapScale;
    this.innerRadius = innerRadius;
  }

  private scaleCenter(x: number, z: number, raw = false): [number, number] {
    if (raw) return [x, z];
    const dist = Math.hypot(x, z);
    const s = dist <= this.innerRadius ? 1.05 : this.mapScale;
    return [x * s, z * s];
  }

  private nextVariant(): number {
    return this.variantCounter++;
  }

  public add(kind: PropKind, x: number, z: number, opts?: { y?: number; rotY?: number; isTarget?: boolean; variant?: number; raw?: boolean }): this {
    const [px, pz] = this.scaleCenter(x, z, opts?.raw);
    this.placements.push({
      kind,
      x: px,
      y: opts?.y ?? h(kind) / 2,
      z: pz,
      rotY: opts?.rotY ?? 0,
      isTarget: opts?.isTarget ?? false,
      variant: opts?.variant ?? this.nextVariant(),
    });
    return this;
  }

  /** Stack a list of props bottom-to-top at (x, z) */
  public stack(
    x: number,
    z: number,
    items: Array<PropKind | { kind: PropKind; isTarget?: boolean; rotY?: number; variant?: number }>,
    raw = false
  ): this {
    const [px, pz] = this.scaleCenter(x, z, raw);
    let curY = 0;
    for (const entry of items) {
      const item = typeof entry === 'string' ? { kind: entry } : entry;
      const itemH = h(item.kind);
      this.placements.push({
        kind: item.kind,
        x: px,
        y: curY + itemH / 2 + 0.004,
        z: pz,
        rotY: item.rotY ?? 0,
        isTarget: item.isTarget ?? false,
        variant: item.variant ?? this.nextVariant(),
      });
      curY += itemH + 0.004;
    }
    return this;
  }

  /** Square pyramid of identical props (levels x levels down to 1x1) */
  public pyramid(
    cx: number,
    cz: number,
    baseSize: number,
    kind: PropKind,
    spacing: number,
    topTarget?: PropKind,
    raw = false
  ): this {
    const [px, pz] = this.scaleCenter(cx, cz, raw);
    const itemH = h(kind);
    let curY = 0;
    for (let layer = 0; layer < baseSize; layer++) {
      const count = baseSize - layer;
      const offset = ((count - 1) * spacing) / 2;
      for (let ix = 0; ix < count; ix++) {
        for (let iz = 0; iz < count; iz++) {
          this.placements.push({
            kind,
            x: px + ix * spacing - offset,
            y: curY + itemH / 2 + 0.004,
            z: pz + iz * spacing - offset,
            rotY: 0,
            isTarget: false,
            variant: this.nextVariant(),
          });
        }
      }
      curY += itemH + 0.004;
    }
    if (topTarget) {
      this.placements.push({
        kind: topTarget,
        x: px,
        y: curY + h(topTarget) / 2 + 0.006,
        z: pz,
        rotY: 0,
        isTarget: true,
        variant: this.nextVariant(),
      });
    }
    return this;
  }

  /** Linear wall of stacked rows */
  public wall(
    cx: number,
    cz: number,
    cols: number,
    rows: number,
    kind: PropKind,
    spacing: number,
    angle = 0,
    raw = false
  ): this {
    const [px, pz] = this.scaleCenter(cx, cz, raw);
    const itemH = h(kind);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (let r = 0; r < rows; r++) {
      const count = cols - (r % 2 === 1 && cols > 2 ? 1 : 0);
      const half = ((count - 1) * spacing) / 2;
      for (let c = 0; c < count; c++) {
        const localX = c * spacing - half;
        this.placements.push({
          kind,
          x: px + localX * cos,
          y: r * (itemH + 0.004) + itemH / 2 + 0.004,
          z: pz + localX * sin,
          rotY: -angle,
          isTarget: false,
          variant: this.nextVariant(),
        });
      }
    }
    return this;
  }

  /** Ring of small stacks around a center point */
  public ringStacks(
    cx: number,
    cz: number,
    radius: number,
    count: number,
    stackKinds: PropKind[],
    raw = false
  ): this {
    const [px, pz] = this.scaleCenter(cx, cz, raw);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      this.stack(px + Math.cos(a) * radius, pz + Math.sin(a) * radius, stackKinds, true);
    }
    return this;
  }

  /** Wide, very tall block of one small prop, so the hole can pull a whole cascade down. */
  public cascadeTower(
    cx: number,
    cz: number,
    cols: number,
    rows: number,
    layers: number,
    kind: PropKind,
    spacing: number
  ): this {
    const itemH = h(kind);
    const offsetX = ((cols - 1) * spacing) / 2;
    const offsetZ = ((rows - 1) * spacing) / 2;
    for (let layer = 0; layer < layers; layer++) {
      for (let ix = 0; ix < cols; ix++) {
        for (let iz = 0; iz < rows; iz++) {
          this.placements.push({
            kind,
            x: cx + ix * spacing - offsetX,
            y: layer * (itemH + 0.006) + itemH / 2 + 0.004,
            z: cz + iz * spacing - offsetZ,
            rotY: 0,
            isTarget: false,
            variant: this.nextVariant(),
          });
        }
      }
    }
    return this;
  }

  /** Loose single props across the floor, like the packed balls around a cascade. */
  public scatterLoose(arenaHalf: number, count: number, kinds: PropKind[], seed: number): this {
    const occupied: Array<[number, number]> = this.placements.map((p) => [p.x, p.z]);
    const limit = arenaHalf - 2.2;
    let placed = 0;
    let n = 0;
    while (placed < count && n < count * 8) {
      const jx = ((((n * 47 + seed * 13) % 1000) / 1000) * 2 - 1) * limit;
      const jz = ((((n * 31 + seed * 7) % 1000) / 1000) * 2 - 1) * limit;
      n++;
      if (Math.hypot(jx, jz) < 3.2) continue;
      let blocked = false;
      for (const [ox, oz] of occupied) {
        if (Math.hypot(jx - ox, jz - oz) < 0.85) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      const kind = kinds[placed % kinds.length];
      this.add(kind, jx, jz, { raw: true });
      occupied.push([jx, jz]);
      placed++;
    }
    return this;
  }

  /** Fill open floor with tall stacks, keeping spawn and existing piles clear. */
  public fillDenseField(arenaHalf: number, spacing: number, stacksList: PropKind[][], seed: number): this {
    const occupied: Array<[number, number]> = [];
    for (const placement of this.placements) {
      occupied.push([placement.x, placement.z]);
    }
    const limit = arenaHalf - 2.6;
    let n = 0;
    for (let x = -limit; x <= limit + 0.01; x += spacing) {
      for (let z = -limit; z <= limit + 0.01; z += spacing) {
        const jx = x + ((((n * 17 + seed) % 9) - 4) * 0.07);
        const jz = z + ((((n * 13 + seed * 3) % 9) - 4) * 0.07);
        n++;
        if (Math.hypot(jx, jz) < 3.5) continue;
        if (Math.abs(jx) > limit || Math.abs(jz) > limit) continue;
        let blocked = false;
        for (const [ox, oz] of occupied) {
          if (Math.hypot(jx - ox, jz - oz) < spacing * 0.78) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        this.stack(jx, jz, stacksList[n % stacksList.length], true);
        occupied.push([jx, jz]);
      }
    }
    return this;
  }

  /** Scatter extra filler stacks in a ring at raw world radius */
  public scatterRing(radius: number, count: number, phase: number, stacksList: PropKind[][]): this {
    for (let i = 0; i < count; i++) {
      const a = phase + (i / count) * Math.PI * 2;
      this.stack(Math.cos(a) * radius, Math.sin(a) * radius, stacksList[i % stacksList.length], true);
    }
    return this;
  }

  /** Jenga-like alternating plank tower */
  public jengaTower(cx: number, cz: number, layers: number, topItem?: { kind: PropKind; isTarget?: boolean }, raw = false): this {
    const [px, pz] = this.scaleCenter(cx, cz, raw);
    const plankH = h('plank');
    let curY = 0;
    for (let l = 0; l < layers; l++) {
      const rot = l % 2 === 0 ? 0 : Math.PI / 2;
      for (const offset of [-0.44, 0, 0.44]) {
        const dx = l % 2 === 0 ? 0 : offset;
        const dz = l % 2 === 0 ? offset : 0;
        this.placements.push({
          kind: 'plank',
          x: px + dx,
          y: curY + plankH / 2 + 0.004,
          z: pz + dz,
          rotY: rot,
          isTarget: false,
          variant: this.nextVariant(),
        });
      }
      curY += plankH + 0.004;
    }
    if (topItem) {
      this.placements.push({
        kind: topItem.kind,
        x: px,
        y: curY + h(topItem.kind) / 2 + 0.006,
        z: pz,
        rotY: 0,
        isTarget: topItem.isTarget ?? false,
        variant: this.nextVariant(),
      });
    }
    return this;
  }
}

function buildTargets(placements: PropPlacement[]): LevelTargetSpec[] {
  const counts = new Map<PropKind, number>();
  for (const p of placements) {
    if (p.isTarget) {
      counts.set(p.kind, (counts.get(p.kind) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([kind, required]) => {
      const spec = PROP_SPECS[kind];
      return {
        kind,
        label: spec.label,
        required,
        fitRadius: spec.fitRadius,
        accentColor: spec.accentColor,
      };
    })
    .sort((a, b) => a.fitRadius - b.fitRadius);
}

function createLevel1(): LevelDef {
  const b = new LevelBuilder();

  // Starter stacks right around player spawn (clear radius ~2.6 around 0,0)
  b.stack(-3.2, -1.8, ['plate', 'plate', 'plate', 'plate', 'plate', { kind: 'croissant', isTarget: true }]);
  b.stack(3.2, -1.6, ['macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron']);
  b.stack(-2.8, 2.8, ['sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube']);
  b.stack(2.9, 2.6, ['plate', 'plate', 'plate', 'plate', { kind: 'donut', isTarget: true }]);

  // Macaron towers & sugar cube pyramids (NW quadrant)
  b.pyramid(-8.0, -7.2, 4, 'sugar_cube', 0.40);
  b.stack(-5.6, -5.5, ['macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron', { kind: 'donut', isTarget: true }]);
  b.stack(-6.8, -3.6, ['plate', 'plate', 'plate', 'plate', 'mug', 'mug']);
  b.stack(-9.5, -3.5, ['bread', 'bread', 'bread', 'bread', { kind: 'croissant', isTarget: true }]);
  b.stack(-4.8, -8.5, ['berry_crate', 'berry_crate', 'berry_crate']);

  // Breakfast stack garden (NE quadrant)
  b.stack(6.5, -5.2, ['plate', 'plate', 'plate', 'plate', 'mug', 'mug']);
  b.stack(8.8, -6.5, ['bread', 'bread', 'bread', 'bread', 'bread']);
  b.pyramid(7.2, -8.8, 4, 'sugar_cube', 0.40);
  b.stack(4.6, -6.4, ['macaron', 'macaron', 'macaron', { kind: 'croissant', isTarget: true }]);
  b.stack(9.2, -3.0, ['berry_crate', { kind: 'teapot', isTarget: true }]);
  b.stack(6.0, -2.5, ['plate', 'plate', { kind: 'donut', isTarget: true }]);

  // Berry crate stacks & tea corner (SW quadrant)
  b.stack(-6.4, 6.2, ['berry_crate', 'berry_crate', { kind: 'teapot', isTarget: true }]);
  b.stack(-9.2, 4.8, ['bread', 'bread', 'plate', 'mug']);
  b.stack(-4.2, 7.6, ['macaron', 'macaron', 'macaron', 'macaron']);
  b.pyramid(-8.6, 8.4, 3, 'sugar_cube', 0.40);
  b.stack(-5.5, 3.8, ['plate', 'plate', 'plate', { kind: 'croissant', isTarget: true }]);

  // Grand Wedding Cake plaza (SE quadrant - centerpiece boss!)
  b.add('wedding_cake', 7.8, 7.2, { isTarget: true });
  b.ringStacks(7.8, 7.2, 3.1, 6, ['macaron', 'macaron', 'macaron']);
  b.stack(4.0, 6.6, ['berry_crate', 'plate', { kind: 'donut', isTarget: true }]);
  b.stack(8.6, 2.2, ['berry_crate', 'bread', 'mug']);

  // Extra bread & crate stacks along outer edges for smooth growth
  b.stack(0, -9.2, ['berry_crate', 'bread', 'mug']);
  b.stack(0, 9.0, ['berry_crate', 'berry_crate']);
  b.stack(-10.2, 0.5, ['berry_crate', 'bread', 'plate']);
  b.stack(10.2, 0.2, ['bread', 'bread', 'mug']);
  b.scatterRing(9.5, 8, 0.35, [
    ['macaron', 'macaron', 'macaron', 'macaron'],
    ['plate', 'plate', 'mug'],
    ['sugar_cube', 'sugar_cube', 'sugar_cube'],
    ['bread', 'bread', 'plate'],
  ]);
  b.scatterRing(23.5, 10, 0.2, [
    ['berry_crate', 'bread', 'mug'],
    ['bread', 'bread', 'bread'],
    ['plate', 'plate', 'plate', 'mug'],
    ['berry_crate', 'berry_crate'],
  ]);
  b.ringStacks(0, 0, 4.3, 8, ['macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'plate', 'plate'], true);
  b.fillDenseField(28, 3.55, [
    ['macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron'],
    ['plate', 'plate', 'plate', 'plate', 'plate', 'plate', 'mug'],
    ['sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube'],
    ['bread', 'bread', 'bread', 'bread', 'bread', 'mug'],
    ['berry_crate', 'berry_crate', 'berry_crate', 'bread', 'plate'],
    ['plate', 'plate', 'plate', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron'],
  ], 3);
  b.cascadeTower(8.2, -6.8, 6, 6, 28, 'macaron', 0.72);
  b.cascadeTower(-9.4, 7.6, 5, 5, 22, 'sugar_cube', 0.4);
  b.scatterLoose(28, 160, ['macaron', 'sugar_cube', 'macaron'], 5);

  return {
    id: 1,
    name: 'De Bakkerij',
    subtitle: 'Laat torens van macarons, borden en kratten vallen voor de grote bruidstaart',
    arenaHalfSize: 28,
    startRadius: 0.90,
    maxRadius: 2.75,
    tierXp: [0, 480, 1220, 2300, 3780],
    tierRadii: [0.90, 1.30, 1.72, 2.22, 2.75],
    starTimeSeconds: [110, 175],
    theme: {
      skyColor: '#fef3e2',
      fogColor: '#fde8cc',
      floorPrimary: '#fff8ef',
      floorSecondary: '#f3dcc0',
      floorAccent: '#e2b686',
      floorPattern: 'checkered',
      borderColor: '#c98f5b',
      rimColor: '#f59e0b',
      rimGlow: '#fbbf24',
      ambientIntensity: 0.72,
      sunColor: '#fff4e0',
    },
    targets: buildTargets(b.placements),
    placements: b.placements,
  };
}

function createLevel2(): LevelDef {
  const b = new LevelBuilder();

  // Starter block & marble stacks around center
  b.stack(-3.2, -2.0, ['wood_block', 'wood_block', { kind: 'star_block', isTarget: true }]);
  b.stack(3.3, -2.2, ['wood_block', 'wood_block', 'wood_block']);
  b.wall(0, -4.6, 5, 2, 'domino', 0.60, 0);
  b.stack(-3.0, 3.0, ['wood_block', 'marble']);
  b.stack(3.2, 2.8, ['plank', 'plank', 'plank', 'marble']);

  // Jenga tower & star blocks (NW)
  b.jengaTower(-8.2, -7.2, 4, { kind: 'star_block', isTarget: true });
  b.pyramid(-5.2, -8.5, 3, 'wood_block', 0.72);
  b.stack(-9.8, -3.0, ['gift_box', { kind: 'star_block', isTarget: true }]);
  b.add('toy_car', -6.0, -3.8, { rotY: 0.5 });

  // Domino curves & gift box corner (NE)
  b.wall(6.8, -4.5, 5, 2, 'domino', 0.60, 0.4);
  b.stack(8.5, -8.2, ['gift_box', { kind: 'gift_box', isTarget: true }]);
  b.add('toy_rocket', 9.8, -3.5, { isTarget: true });
  b.stack(5.4, -8.4, ['wood_block', 'wood_block', { kind: 'star_block', isTarget: true }]);
  b.add('toy_car', 6.5, -1.6, { rotY: -0.6 });

  // Block castle & rocket pad (SW)
  b.pyramid(-7.8, 7.6, 3, 'wood_block', 0.72, 'star_block');
  b.stack(-4.6, 8.8, ['gift_box', { kind: 'gift_box', isTarget: true }]);
  b.add('toy_rocket', -9.8, 3.2, { isTarget: true });
  b.jengaTower(-4.8, 5.2, 3);
  b.add('toy_car', -8.8, 0.4, { rotY: 1.2 });

  // Giant Robot boss arena (SE)
  b.add('giant_robot', 8.4, 7.6, { isTarget: true, rotY: -0.6 });
  b.ringStacks(8.4, 7.6, 3.4, 6, ['wood_block', 'wood_block']);
  b.stack(4.2, 8.6, ['toy_car', { kind: 'gift_box', isTarget: true }]);
  b.stack(9.8, 2.2, ['gift_box', 'wood_block']);

  // Extra stacks for generous XP
  b.stack(0, 9.6, ['gift_box', 'wood_block', 'marble']);
  b.stack(0, -9.6, ['gift_box', 'wood_block', 'wood_block']);
  b.add('toy_car', 10.6, -0.4, { rotY: 0.2 });
  b.stack(-10.8, -7.8, ['wood_block', 'wood_block', 'wood_block']);
  b.scatterRing(10.0, 8, 0.4, [
    ['wood_block', 'wood_block', 'marble'],
    ['domino', 'domino', 'domino'],
    ['wood_block', 'wood_block', 'wood_block'],
    ['toy_car'],
  ]);
  b.scatterRing(25.0, 10, 0.15, [
    ['gift_box', 'wood_block'],
    ['wood_block', 'wood_block', 'wood_block'],
    ['toy_car', 'wood_block'],
    ['gift_box', 'marble'],
  ]);
  b.ringStacks(0, 0, 4.4, 8, ['wood_block', 'wood_block', 'wood_block', 'wood_block', 'wood_block', 'marble'], true);
  b.fillDenseField(30, 3.7, [
    ['wood_block', 'wood_block', 'wood_block', 'wood_block', 'wood_block', 'wood_block', 'wood_block', 'marble'],
    ['domino', 'domino', 'domino', 'domino', 'domino', 'domino', 'domino', 'domino'],
    ['gift_box', 'gift_box', 'gift_box', 'wood_block', 'wood_block', 'marble'],
    ['wood_block', 'wood_block', 'wood_block', 'wood_block', 'wood_block', 'wood_block', 'toy_car'],
    ['marble', 'marble', 'marble', 'wood_block', 'wood_block', 'wood_block', 'wood_block'],
  ], 7);
  b.cascadeTower(8.4, -7.0, 6, 6, 22, 'marble', 0.56);
  b.cascadeTower(-9.6, 7.8, 4, 4, 16, 'wood_block', 0.78);
  b.scatterLoose(30, 150, ['marble', 'marble', 'domino'], 8);

  return {
    id: 2,
    name: 'De Speelgoedkamer',
    subtitle: 'Sloop blokkentorens en Jenga-stapels tot je de Reuzenrobot kunt opslokken',
    arenaHalfSize: 30,
    startRadius: 0.90,
    maxRadius: 2.95,
    tierXp: [0, 610, 1620, 3170, 5110],
    tierRadii: [0.90, 1.34, 1.78, 2.36, 2.95],
    starTimeSeconds: [125, 195],
    theme: {
      skyColor: '#e0f2fe',
      fogColor: '#dbeafe',
      floorPrimary: '#f6e7d2',
      floorSecondary: '#ebd4b5',
      floorAccent: '#d4b48c',
      floorPattern: 'planks',
      borderColor: '#60a5fa',
      rimColor: '#0ea5e9',
      rimGlow: '#38bdf8',
      ambientIntensity: 0.74,
      sunColor: '#fffbeb',
    },
    targets: buildTargets(b.placements),
    placements: b.placements,
  };
}

function createLevel3(): LevelDef {
  const b = new LevelBuilder();

  // Starter fruit crates around spawn
  b.stack(-3.2, -2.0, ['market_crate', 'market_crate', { kind: 'apple', isTarget: true }]);
  b.stack(3.4, -1.8, ['market_crate', 'orange', 'orange']);
  b.stack(-3.0, 3.0, ['market_crate', 'watermelon']);
  b.stack(3.2, 2.8, ['market_crate', 'market_crate', { kind: 'apple', isTarget: true }]);

  // Apple orchard crate pyramid (NW)
  b.pyramid(-8.8, -8.2, 3, 'market_crate', 0.98, 'apple');
  b.stack(-5.2, -6.4, ['market_crate', 'market_crate', { kind: 'apple', isTarget: true }]);
  b.stack(-10.4, -3.2, ['hay_bale', 'hay_bale', { kind: 'milk_can', isTarget: true }]);
  b.stack(-6.4, -3.6, ['market_crate', 'watermelon', 'orange']);

  // Cheese & dairy corner (NE)
  b.stack(7.8, -8.4, ['cheese_wheel', { kind: 'cheese_wheel', isTarget: true }, { kind: 'apple', isTarget: true }]);
  b.stack(10.2, -5.8, ['cheese_wheel', { kind: 'cheese_wheel', isTarget: true }]);
  b.stack(5.6, -6.8, ['hay_bale', { kind: 'cheese_wheel', isTarget: true }]);
  b.stack(9.6, -2.0, ['barrel', { kind: 'milk_can', isTarget: true }]);
  b.stack(6.0, -3.0, ['market_crate', 'market_crate', 'orange']);

  // Pumpkin patch & barrel stacks (SW)
  b.add('giant_pumpkin', -8.8, 8.2, { isTarget: true });
  b.ringStacks(-8.8, 8.2, 3.2, 5, ['market_crate', 'orange']);
  b.stack(-4.4, 8.8, ['barrel', 'watermelon']);
  b.stack(-10.6, 3.2, ['hay_bale', 'hay_bale']);
  b.stack(-5.4, 5.0, ['market_crate', 'market_crate', { kind: 'apple', isTarget: true }]);

  // Tractor barn yard (SE - giant finale!)
  b.add('mini_tractor', 9.0, 8.2, { isTarget: true, rotY: -0.7 });
  b.wall(5.0, 6.2, 3, 2, 'hay_bale', 1.42, 0.8);
  b.stack(10.8, 2.8, ['barrel', 'barrel']);
  b.stack(6.2, 10.6, ['barrel', 'market_crate']);

  // Perimeter market stacks for abundant growth
  b.stack(0, -10.2, ['hay_bale', 'hay_bale', 'watermelon']);
  b.stack(0, 10.2, ['barrel', 'cheese_wheel']);
  b.stack(-11.4, -0.2, ['barrel', 'market_crate']);
  b.stack(11.4, 0.2, ['hay_bale', 'hay_bale']);
  b.stack(0.2, -5.6, ['market_crate', 'market_crate', 'watermelon']);
  b.stack(-0.2, 5.8, ['market_crate', 'market_crate', 'orange']);
  b.scatterRing(10.5, 8, 0.3, [
    ['market_crate', 'orange', 'orange'],
    ['market_crate', 'watermelon'],
    ['hay_bale', 'orange'],
    ['market_crate', 'market_crate'],
  ]);
  b.scatterRing(26.5, 10, 0.25, [
    ['hay_bale', 'hay_bale'],
    ['barrel', 'watermelon'],
    ['cheese_wheel', 'market_crate'],
    ['barrel', 'market_crate'],
  ]);
  b.ringStacks(0, 0, 4.5, 8, ['market_crate', 'market_crate', 'market_crate', 'orange', 'orange', 'apple'], true);
  b.fillDenseField(32, 3.85, [
    ['market_crate', 'market_crate', 'market_crate', 'market_crate', 'orange', 'orange', 'orange'],
    ['market_crate', 'market_crate', 'market_crate', 'watermelon', 'apple', 'apple'],
    ['hay_bale', 'hay_bale', 'hay_bale', 'hay_bale', 'orange', 'orange'],
    ['barrel', 'barrel', 'barrel', 'market_crate', 'watermelon'],
    ['cheese_wheel', 'cheese_wheel', 'cheese_wheel', 'market_crate', 'apple', 'apple'],
    ['orange', 'orange', 'orange', 'orange', 'orange', 'market_crate', 'market_crate'],
  ], 11);
  b.cascadeTower(8.6, -7.2, 6, 6, 22, 'orange', 0.58);
  b.cascadeTower(-9.8, 8.0, 5, 5, 16, 'apple', 0.6);
  b.scatterLoose(32, 160, ['orange', 'apple', 'orange'], 12);

  return {
    id: 3,
    name: 'De Boerenmarkt',
    subtitle: 'Verzamel appels, kaaswielen, de reuzenpompoen en tenslotte de tractor',
    arenaHalfSize: 32,
    startRadius: 0.90,
    maxRadius: 3.30,
    tierXp: [0, 880, 2300, 4500, 7400, 10600],
    tierRadii: [0.90, 1.34, 1.80, 2.30, 2.82, 3.30],
    starTimeSeconds: [145, 225],
    theme: {
      skyColor: '#ecfccb',
      fogColor: '#e4f4c4',
      floorPrimary: '#d8d0c1',
      floorSecondary: '#c7beac',
      floorAccent: '#b2a692',
      floorPattern: 'cobble',
      borderColor: '#65a30d',
      rimColor: '#16a34a',
      rimGlow: '#4ade80',
      ambientIntensity: 0.72,
      sunColor: '#fff7d6',
    },
    targets: buildTargets(b.placements),
    placements: b.placements,
  };
}

function createLevel4(): LevelDef {
  const b = new LevelBuilder();

  // Starter brick & cone clusters around spawn
  b.stack(-3.2, -2.0, ['brick', 'brick', 'brick', { kind: 'cone', isTarget: true }]);
  b.stack(3.4, -1.8, ['cinderblock', 'cinderblock', 'brick']);
  b.stack(-3.0, 3.0, ['pipe', 'pipe', 'pipe']);
  b.stack(3.2, 3.0, ['cinderblock', 'cinderblock', { kind: 'cone', isTarget: true }]);

  // Brick walls & oil drum depot (NW)
  b.wall(-8.6, -7.8, 4, 3, 'brick', 0.74, 0.2);
  b.stack(-5.6, -8.8, ['pallet', { kind: 'oil_drum', isTarget: true }]);
  b.stack(-10.4, -4.4, ['pallet', { kind: 'oil_drum', isTarget: true }]);
  b.stack(-6.0, -4.2, ['cinderblock', 'cinderblock', { kind: 'cone', isTarget: true }]);
  b.stack(-9.8, -1.2, ['pallet', 'pallet', 'cinderblock']);

  // Toolbox & Concrete Mixer zone (NE)
  b.add('concrete_mixer', 9.2, -8.2, { isTarget: true, rotY: 0.6 });
  b.stack(5.6, -8.8, ['pallet', { kind: 'toolbox', isTarget: true }]);
  b.stack(10.6, -3.6, ['pallet', { kind: 'oil_drum', isTarget: true }]);
  b.pyramid(6.2, -4.6, 3, 'brick', 0.72, 'cone');
  b.stack(11.4, -0.4, ['pallet', 'pipe', 'pipe']);

  // Cinderblock yard & second toolbox (SW)
  b.wall(-8.4, 8.6, 4, 3, 'cinderblock', 1.02, -0.2);
  b.stack(-5.2, 7.6, ['pallet', { kind: 'toolbox', isTarget: true }]);
  b.stack(-10.6, 4.2, ['pallet', { kind: 'oil_drum', isTarget: true }]);
  b.stack(-4.8, 4.2, ['brick', 'brick', 'brick', { kind: 'cone', isTarget: true }]);
  b.stack(-11.2, 0.8, ['oil_drum', 'cinderblock']);

  // Excavator quarry (SE - massive boss!)
  b.add('excavator', 9.2, 8.4, { isTarget: true, rotY: -0.9 });
  b.ringStacks(9.2, 8.4, 3.8, 5, ['cinderblock', 'cinderblock']);
  b.stack(4.2, 9.6, ['pallet', 'oil_drum']);
  b.stack(11.0, 3.4, ['pallet', 'oil_drum']);

  // Extra industrial clutter for clean progression
  b.stack(0, -10.4, ['pallet', 'oil_drum']);
  b.stack(0, 10.4, ['pallet', 'oil_drum']);
  b.stack(0, -5.6, ['pipe', 'pipe', 'pipe']);
  b.stack(0, 5.8, ['cinderblock', 'cinderblock', 'cinderblock']);
  b.stack(6.6, 1.4, ['pallet', 'brick', 'brick']);
  b.scatterRing(11.0, 8, 0.38, [
    ['brick', 'brick', 'brick'],
    ['cinderblock', 'cinderblock'],
    ['pallet', 'brick', 'brick'],
    ['cinderblock', 'brick'],
  ]);
  b.scatterRing(27.5, 10, 0.18, [
    ['pallet', 'oil_drum'],
    ['cinderblock', 'cinderblock', 'cinderblock'],
    ['pallet', 'pallet', 'cinderblock'],
    ['pallet', 'oil_drum'],
  ]);
  b.ringStacks(0, 0, 4.5, 8, ['brick', 'brick', 'brick', 'brick', 'brick', 'brick', 'cinderblock'], true);
  b.fillDenseField(33, 3.8, [
    ['brick', 'brick', 'brick', 'brick', 'brick', 'brick', 'brick', 'brick'],
    ['cinderblock', 'cinderblock', 'cinderblock', 'cinderblock', 'cinderblock', 'brick'],
    ['pallet', 'pallet', 'pallet', 'brick', 'brick', 'brick', 'brick'],
    ['pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'cinderblock'],
    ['oil_drum', 'oil_drum', 'oil_drum', 'pallet', 'brick', 'brick'],
  ], 19);
  b.cascadeTower(8.8, -7.2, 5, 5, 22, 'brick', 0.68);
  b.cascadeTower(-10.0, 8.0, 4, 4, 14, 'cinderblock', 1.04);
  b.scatterLoose(33, 140, ['brick', 'brick', 'pipe'], 16);

  return {
    id: 4,
    name: 'De Bouwplaats',
    subtitle: 'Ruim bakstenen, olievaten en betonblokken op voor de grote graafmachine',
    arenaHalfSize: 33,
    startRadius: 0.90,
    maxRadius: 3.45,
    tierXp: [0, 890, 2350, 4700, 7780, 11140],
    tierRadii: [0.90, 1.36, 1.82, 2.36, 2.92, 3.45],
    starTimeSeconds: [155, 240],
    theme: {
      skyColor: '#e2e8f0',
      fogColor: '#cbd5e1',
      floorPrimary: '#64748b',
      floorSecondary: '#58677c',
      floorAccent: '#f59e0b',
      floorPattern: 'asphalt',
      borderColor: '#f59e0b',
      rimColor: '#f97316',
      rimGlow: '#fb923c',
      ambientIntensity: 0.70,
      sunColor: '#fffbeb',
    },
    targets: buildTargets(b.placements),
    placements: b.placements,
  };
}

function createLevel5(): LevelDef {
  const b = new LevelBuilder();

  // Starter marble pedestals & golden goblets around spawn
  b.stack(-3.4, -2.0, ['marble_block', 'marble_block', { kind: 'goblet', isTarget: true }]);
  b.stack(3.4, -2.0, ['marble_block', 'amphora', 'amphora']);
  b.stack(-3.2, 3.2, ['marble_block', 'amphora']);
  b.stack(3.4, 3.2, ['marble_block', 'marble_block', { kind: 'goblet', isTarget: true }]);

  // Classical column courtyard (NW)
  b.add('marble_column', -9.8, -8.8, { isTarget: true });
  b.stack(-6.4, -8.6, ['column_drum', 'column_drum', { kind: 'goblet', isTarget: true }]);
  b.stack(-10.4, -4.0, ['banquet_table', { kind: 'treasure_chest', isTarget: true }]);
  b.pyramid(-5.6, -5.0, 3, 'marble_block', 0.92);
  b.stack(-11.2, -0.5, ['hedge', 'amphora']);

  // Royal Golden Statue garden (NE)
  b.add('golden_statue', 9.4, -8.6, { isTarget: true, rotY: 0.4 });
  b.ringStacks(9.4, -8.6, 3.4, 4, ['marble_block', 'amphora']);
  b.stack(5.6, -6.2, ['banquet_table', { kind: 'goblet', isTarget: true }]);
  b.stack(10.8, -3.2, ['column_drum', { kind: 'treasure_chest', isTarget: true }]);
  b.stack(6.4, -2.2, ['hedge', 'amphora']);

  // Treasure & Column terrace (SW)
  b.add('marble_column', -9.8, 8.8, { isTarget: true });
  b.stack(-6.0, 8.8, ['banquet_table', { kind: 'treasure_chest', isTarget: true }]);
  b.stack(-10.8, 3.6, ['column_drum', 'column_drum', { kind: 'goblet', isTarget: true }]);
  b.stack(-5.2, 5.4, ['hedge', 'marble_block']);
  b.stack(-7.6, 1.4, ['column_drum', 'amphora']);

  // Grand Palace Fountain (SE - ultimate grand finale!)
  b.add('palace_fountain', 9.2, 8.8, { isTarget: true });
  b.ringStacks(9.2, 8.8, 4.0, 6, ['marble_block', 'marble_block']);
  b.stack(4.2, 10.6, ['column_drum', 'column_drum']);
  b.stack(11.4, 2.8, ['banquet_table', 'amphora']);

  // Symmetry hedges & royal stacks along axes
  b.stack(0, -10.4, ['banquet_table', 'amphora']);
  b.stack(0, 10.6, ['banquet_table', 'amphora']);
  b.stack(0, -6.0, ['hedge', 'marble_block']);
  b.stack(0, 6.2, ['hedge', 'marble_block']);
  b.stack(11.4, -0.4, ['column_drum', 'column_drum']);
  b.stack(-11.4, 6.4, ['hedge', 'amphora']);
  b.scatterRing(11.4, 8, 0.25, [
    ['marble_block', 'amphora'],
    ['marble_block', 'marble_block'],
    ['hedge', 'amphora'],
    ['column_drum', 'amphora'],
  ]);
  b.scatterRing(28.5, 10, 0.12, [
    ['banquet_table', 'amphora'],
    ['column_drum', 'column_drum'],
    ['hedge', 'marble_block'],
    ['banquet_table', 'marble_block'],
  ]);
  b.ringStacks(0, 0, 4.6, 8, ['marble_block', 'marble_block', 'marble_block', 'marble_block', 'amphora'], true);
  b.fillDenseField(34, 4.15, [
    ['marble_block', 'marble_block', 'marble_block', 'marble_block', 'marble_block', 'marble_block', 'amphora'],
    ['column_drum', 'column_drum', 'column_drum', 'column_drum', 'column_drum', 'amphora'],
    ['hedge', 'hedge', 'hedge', 'hedge', 'marble_block', 'marble_block', 'amphora'],
    ['marble_block', 'marble_block', 'marble_block', 'amphora', 'amphora', 'column_drum'],
    ['marble_block', 'marble_block', 'marble_block', 'marble_block', 'column_drum', 'amphora'],
  ], 23);
  b.cascadeTower(8.8, -7.4, 5, 5, 18, 'amphora', 0.8);
  b.cascadeTower(-10.0, 8.2, 4, 4, 14, 'marble_block', 0.92);
  b.scatterLoose(34, 140, ['amphora', 'goblet', 'amphora'], 20);

  return {
    id: 5,
    name: 'Het Koningsplein',
    subtitle: 'Slok schatkisten, zuilen en het gouden beeld op voor de machtige paleisfontein',
    arenaHalfSize: 34,
    startRadius: 0.90,
    maxRadius: 3.55,
    tierXp: [0, 1400, 3730, 7460, 12340, 17800],
    tierRadii: [0.90, 1.38, 1.86, 2.42, 3.00, 3.55],
    starTimeSeconds: [170, 260],
    theme: {
      skyColor: '#ede9fe',
      fogColor: '#e5e0fb',
      floorPrimary: '#f8fafc',
      floorSecondary: '#e2e8f0',
      floorAccent: '#c4b5fd',
      floorPattern: 'marble',
      borderColor: '#7c3aed',
      rimColor: '#8b5cf6',
      rimGlow: '#a78bfa',
      ambientIntensity: 0.75,
      sunColor: '#fffdf5',
    },
    targets: buildTargets(b.placements),
    placements: b.placements,
  };
}

function themeLevel(
  id: number,
  name: string,
  subtitle: string,
  arenaHalfSize: number,
  maxRadius: number,
  tierXp: number[],
  tierRadii: number[],
  starTimeSeconds: [number, number],
  theme: LevelDef['theme'],
  b: LevelBuilder
): LevelDef {
  return {
    id,
    name,
    subtitle,
    arenaHalfSize,
    startRadius: 0.9,
    maxRadius,
    tierXp,
    tierRadii,
    starTimeSeconds,
    theme,
    targets: buildTargets(b.placements),
    placements: b.placements,
  };
}

function createLevel6(): LevelDef {
  const b = new LevelBuilder();
  b.stack(-3.2, -1.8, ['macaron', 'macaron', 'macaron', 'macaron', 'macaron', { kind: 'donut', isTarget: true }]);
  b.stack(3.2, -1.6, ['plate', 'plate', 'plate', 'plate', { kind: 'croissant', isTarget: true }]);
  b.stack(-2.8, 2.8, ['sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube']);
  b.stack(2.9, 2.6, ['macaron', 'macaron', 'macaron', 'macaron', { kind: 'donut', isTarget: true }]);
  b.pyramid(-8.2, -7.4, 4, 'sugar_cube', 0.4);
  b.stack(-6.4, -4.2, ['plate', 'plate', 'plate', 'plate', 'mug', { kind: 'croissant', isTarget: true }]);
  b.stack(7.4, -6.2, ['bread', 'bread', 'bread', 'bread', { kind: 'donut', isTarget: true }]);
  b.stack(8.6, 3.4, ['berry_crate', { kind: 'teapot', isTarget: true }]);
  b.stack(-7.2, 6.8, ['berry_crate', 'berry_crate', { kind: 'teapot', isTarget: true }]);
  b.add('wedding_cake', 8.2, 8.0, { isTarget: true });
  b.ringStacks(8.2, 8.0, 3.2, 6, ['macaron', 'macaron', 'macaron', 'macaron']);
  b.ringStacks(0, 0, 4.3, 8, ['macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'plate'], true);
  b.fillDenseField(29, 3.6, [
    ['macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron', 'macaron'],
    ['plate', 'plate', 'plate', 'plate', 'plate', 'mug'],
    ['sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube', 'sugar_cube'],
    ['bread', 'bread', 'bread', 'bread', 'mug'],
    ['berry_crate', 'berry_crate', 'plate', 'macaron'],
  ], 31);
  b.cascadeTower(8.2, -6.8, 6, 6, 28, 'macaron', 0.72);
  b.cascadeTower(-9.4, 7.6, 5, 5, 22, 'sugar_cube', 0.4);
  b.scatterLoose(29, 160, ['macaron', 'sugar_cube', 'macaron'], 33);
  return themeLevel(
    6,
    'De Snoepwinkel',
    'Slok donuts, croissants en theepotten op voor de grote bruidstaart',
    29,
    2.85,
    [0, 520, 1400, 2800, 4600],
    [0.9, 1.32, 1.76, 2.28, 2.85],
    [120, 190],
    {
      skyColor: '#fce7f3',
      fogColor: '#fbcfe8',
      floorPrimary: '#fff1f2',
      floorSecondary: '#fecdd3',
      floorAccent: '#fb7185',
      floorPattern: 'checkered',
      borderColor: '#e11d48',
      rimColor: '#f43f5e',
      rimGlow: '#fb7185',
      ambientIntensity: 0.74,
      sunColor: '#fff1f2',
    },
    b
  );
}

function createLevel7(): LevelDef {
  const b = new LevelBuilder();
  b.stack(-3.2, -2.0, ['wood_block', 'wood_block', 'wood_block', { kind: 'star_block', isTarget: true }]);
  b.stack(3.3, -2.2, ['wood_block', 'wood_block', 'wood_block', 'marble']);
  b.stack(-3.0, 3.0, ['domino', 'domino', 'domino', 'domino', 'marble']);
  b.stack(3.2, 2.8, ['plank', 'plank', 'plank', 'plank']);
  b.jengaTower(-8.0, -7.0, 5, { kind: 'star_block', isTarget: true });
  b.stack(8.4, -7.6, ['gift_box', 'gift_box', { kind: 'gift_box', isTarget: true }]);
  b.add('toy_rocket', 9.4, -3.2, { isTarget: true });
  b.add('toy_rocket', -9.2, 3.4, { isTarget: true });
  b.stack(-5.4, 8.2, ['gift_box', { kind: 'gift_box', isTarget: true }]);
  b.pyramid(-7.6, 7.4, 3, 'wood_block', 0.72, 'star_block');
  b.add('giant_robot', 8.6, 7.8, { isTarget: true, rotY: -0.5 });
  b.ringStacks(0, 0, 4.4, 8, ['wood_block', 'wood_block', 'wood_block', 'wood_block', 'marble'], true);
  b.fillDenseField(30, 3.7, [
    ['wood_block', 'wood_block', 'wood_block', 'wood_block', 'wood_block', 'wood_block', 'marble'],
    ['domino', 'domino', 'domino', 'domino', 'domino', 'domino', 'domino'],
    ['gift_box', 'gift_box', 'wood_block', 'wood_block', 'marble'],
    ['wood_block', 'wood_block', 'wood_block', 'wood_block', 'toy_car'],
  ], 37);
  b.cascadeTower(8.4, -7.0, 6, 6, 22, 'marble', 0.56);
  b.cascadeTower(-9.6, 7.8, 4, 4, 16, 'wood_block', 0.78);
  b.scatterLoose(30, 150, ['marble', 'marble', 'domino'], 39);
  return themeLevel(
    7,
    'De Zolder',
    'Ruim blokken en cadeaus op tot de reuzenrobot in de cirkel past',
    30,
    3.05,
    [0, 640, 1700, 3400, 5600],
    [0.9, 1.34, 1.8, 2.4, 3.05],
    [130, 205],
    {
      skyColor: '#ffedd5',
      fogColor: '#fed7aa',
      floorPrimary: '#f5e6d3',
      floorSecondary: '#e7d3b5',
      floorAccent: '#d6a56c',
      floorPattern: 'planks',
      borderColor: '#c2410c',
      rimColor: '#ea580c',
      rimGlow: '#fb923c',
      ambientIntensity: 0.72,
      sunColor: '#fff7ed',
    },
    b
  );
}

function createLevel8(): LevelDef {
  const b = new LevelBuilder();
  b.stack(-3.2, -2.0, ['market_crate', 'market_crate', 'orange', { kind: 'apple', isTarget: true }]);
  b.stack(3.4, -1.8, ['market_crate', 'market_crate', 'apple', 'apple']);
  b.stack(-3.0, 3.0, ['market_crate', 'watermelon']);
  b.stack(3.2, 2.8, ['market_crate', 'market_crate', { kind: 'apple', isTarget: true }]);
  b.pyramid(-8.6, -8.0, 3, 'market_crate', 0.98, 'apple');
  b.stack(-6.2, -3.4, ['hay_bale', 'hay_bale', { kind: 'milk_can', isTarget: true }]);
  b.stack(7.6, -8.0, ['cheese_wheel', { kind: 'cheese_wheel', isTarget: true }]);
  b.stack(9.4, -2.2, ['barrel', { kind: 'milk_can', isTarget: true }]);
  b.add('giant_pumpkin', -8.6, 8.0, { isTarget: true });
  b.add('mini_tractor', 9.0, 8.2, { isTarget: true, rotY: -0.6 });
  b.ringStacks(0, 0, 4.5, 8, ['market_crate', 'market_crate', 'orange', 'orange', 'apple'], true);
  b.fillDenseField(32, 3.8, [
    ['market_crate', 'market_crate', 'market_crate', 'orange', 'orange', 'apple'],
    ['hay_bale', 'hay_bale', 'hay_bale', 'orange'],
    ['barrel', 'barrel', 'market_crate', 'watermelon'],
    ['cheese_wheel', 'cheese_wheel', 'market_crate', 'apple'],
  ], 41);
  b.cascadeTower(8.6, -7.2, 6, 6, 22, 'orange', 0.58);
  b.cascadeTower(-9.8, 8.0, 5, 5, 16, 'apple', 0.6);
  b.scatterLoose(32, 160, ['orange', 'apple', 'orange'], 43);
  return themeLevel(
    8,
    'De Kas',
    'Verzamel appels, kaas en de pompoen voordat de tractor past',
    32,
    3.35,
    [0, 900, 2400, 4800, 7800, 11200],
    [0.9, 1.34, 1.82, 2.34, 2.86, 3.35],
    [150, 230],
    {
      skyColor: '#dcfce7',
      fogColor: '#bbf7d0',
      floorPrimary: '#ecfccb',
      floorSecondary: '#d9f99d',
      floorAccent: '#84cc16',
      floorPattern: 'cobble',
      borderColor: '#4d7c0f',
      rimColor: '#65a30d',
      rimGlow: '#a3e635',
      ambientIntensity: 0.74,
      sunColor: '#f7fee7',
    },
    b
  );
}

function createLevel9(): LevelDef {
  const b = new LevelBuilder();
  b.stack(-3.2, -2.0, ['brick', 'brick', 'brick', 'brick', { kind: 'cone', isTarget: true }]);
  b.stack(3.4, -1.8, ['cinderblock', 'cinderblock', 'brick']);
  b.stack(-3.0, 3.0, ['pipe', 'pipe', 'pipe', 'pipe']);
  b.stack(3.2, 3.0, ['cinderblock', 'cinderblock', { kind: 'cone', isTarget: true }]);
  b.wall(-8.4, -7.6, 4, 4, 'brick', 0.74, 0.15);
  b.stack(-5.4, -8.4, ['pallet', { kind: 'oil_drum', isTarget: true }]);
  b.stack(5.8, -8.6, ['pallet', { kind: 'toolbox', isTarget: true }]);
  b.add('concrete_mixer', 9.0, -7.8, { isTarget: true, rotY: 0.5 });
  b.stack(-5.0, 7.8, ['pallet', { kind: 'toolbox', isTarget: true }]);
  b.stack(-10.2, 4.0, ['pallet', { kind: 'oil_drum', isTarget: true }]);
  b.add('excavator', 9.2, 8.4, { isTarget: true, rotY: -0.8 });
  b.ringStacks(0, 0, 4.5, 8, ['brick', 'brick', 'brick', 'brick', 'brick', 'cinderblock'], true);
  b.fillDenseField(33, 3.8, [
    ['brick', 'brick', 'brick', 'brick', 'brick', 'brick', 'brick'],
    ['cinderblock', 'cinderblock', 'cinderblock', 'cinderblock', 'brick'],
    ['pallet', 'pallet', 'brick', 'brick', 'brick'],
    ['pipe', 'pipe', 'pipe', 'pipe', 'cinderblock'],
    ['oil_drum', 'pallet', 'brick', 'brick'],
  ], 47);
  b.cascadeTower(8.8, -7.2, 5, 5, 22, 'brick', 0.68);
  b.cascadeTower(-10.0, 8.0, 4, 4, 14, 'cinderblock', 1.04);
  b.scatterLoose(33, 140, ['brick', 'brick', 'pipe'], 49);
  return themeLevel(
    9,
    'De Havenwerf',
    'Ruim de werf leeg en groei tot de graafmachine in de cirkel past',
    33,
    3.5,
    [0, 920, 2500, 5000, 8200, 11800],
    [0.9, 1.36, 1.84, 2.4, 2.96, 3.5],
    [160, 245],
    {
      skyColor: '#e0f2fe',
      fogColor: '#bae6fd',
      floorPrimary: '#94a3b8',
      floorSecondary: '#64748b',
      floorAccent: '#38bdf8',
      floorPattern: 'asphalt',
      borderColor: '#0369a1',
      rimColor: '#0284c7',
      rimGlow: '#38bdf8',
      ambientIntensity: 0.7,
      sunColor: '#f8fafc',
    },
    b
  );
}

function createLevel10(): LevelDef {
  const b = new LevelBuilder();
  b.stack(-3.3, -2.0, ['marble_block', 'marble_block', 'marble_block', { kind: 'goblet', isTarget: true }]);
  b.stack(3.3, -2.0, ['marble_block', 'amphora', 'amphora', 'goblet']);
  b.stack(-3.2, 3.2, ['cinderblock', 'cinderblock', 'brick']);
  b.stack(3.4, 3.2, ['marble_block', 'marble_block', { kind: 'goblet', isTarget: true }]);
  b.add('marble_column', -9.6, -8.4, { isTarget: true });
  b.stack(-6.2, -8.2, ['column_drum', 'column_drum', { kind: 'goblet', isTarget: true }]);
  b.stack(6.0, -7.4, ['banquet_table', { kind: 'treasure_chest', isTarget: true }]);
  b.add('golden_statue', 9.2, -8.2, { isTarget: true, rotY: 0.3 });
  b.stack(-6.0, 8.4, ['banquet_table', { kind: 'treasure_chest', isTarget: true }]);
  b.add('marble_column', -9.6, 8.4, { isTarget: true });
  b.add('palace_fountain', 9.0, 8.6, { isTarget: true });
  b.add('bomb', -12.5, 2.4);
  b.add('bomb', 13.2, -4.6);
  b.add('bomb', 1.8, 14.2);
  b.ringStacks(0, 0, 4.6, 8, ['marble_block', 'marble_block', 'marble_block', 'amphora'], true);
  b.fillDenseField(34, 3.9, [
    ['marble_block', 'marble_block', 'marble_block', 'marble_block', 'amphora'],
    ['brick', 'brick', 'brick', 'brick', 'brick', 'cinderblock'],
    ['column_drum', 'column_drum', 'column_drum', 'amphora'],
    ['wood_block', 'wood_block', 'wood_block', 'wood_block', 'marble'],
    ['market_crate', 'market_crate', 'orange', 'apple'],
  ], 53);
  b.cascadeTower(8.8, -7.4, 5, 5, 18, 'amphora', 0.8);
  b.cascadeTower(-10.0, 8.2, 4, 4, 14, 'marble_block', 0.92);
  b.scatterLoose(34, 140, ['amphora', 'goblet', 'amphora'], 55);
  return themeLevel(
    10,
    'De Kruitkelder',
    'Slok de schatten op, maar laat geen van de drie bommen in de cirkel vallen',
    34,
    3.6,
    [0, 1100, 3000, 6000, 9800, 14000],
    [0.9, 1.38, 1.88, 2.46, 3.04, 3.6],
    [180, 270],
    {
      skyColor: '#1e1b4b',
      fogColor: '#312e81',
      floorPrimary: '#334155',
      floorSecondary: '#1e293b',
      floorAccent: '#f97316',
      floorPattern: 'asphalt',
      borderColor: '#f97316',
      rimColor: '#ef4444',
      rimGlow: '#fb7185',
      ambientIntensity: 0.62,
      sunColor: '#fde68a',
    },
    b
  );
}

export const LEVELS: LevelDef[] = [
  createLevel1(),
  createLevel2(),
  createLevel3(),
  createLevel4(),
  createLevel5(),
  createLevel6(),
  createLevel7(),
  createLevel8(),
  createLevel9(),
  createLevel10(),
];
