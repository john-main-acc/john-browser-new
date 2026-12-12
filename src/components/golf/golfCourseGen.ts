import { pickTrackTheme, type TrackThemePalette } from './golfMaterials';

export type CardinalDir = 0 | 1 | 2 | 3; // 0: -Z (N), 1: +X (E), 2: +Z (S), 3: -X (W)

export interface FloorPiece {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  yStart: number;
  yEnd: number;
  axis: 'flat' | 'z-' | 'z+' | 'x+' | 'x-';
  kind: 'turf' | 'ramp' | 'bridge';
}

export interface WallSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  yBottom: number;
  yTop: number;
  halfThick: number;
}

export interface SandPatch {
  cx: number;
  cz: number;
  y: number;
  rx: number;
  rz: number;
}

export interface WaterBasin {
  cx: number;
  cz: number;
  y: number;
  width: number;
  depth: number;
}

export interface BumperPost {
  x: number;
  y: number;
  z: number;
  radius: number;
}

export interface PropTree {
  x: number;
  y: number;
  z: number;
  kind: 'pine' | 'oak';
  scale: number;
  tint: number;
  onCourseColliderRadius?: number;
}

export interface PropRock {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface GeneratedHole {
  track: number;
  holeInTrack: number; // 1..10
  par: number;
  seed: number;
  theme: TrackThemePalette;
  subtitle: string;
  tee: { x: number; y: number; z: number; initialDir: CardinalDir };
  cup: { x: number; y: number; z: number };
  floors: FloorPiece[];
  walls: WallSegment[];
  sandPatches: SandPatch[];
  waterBasins: WaterBasin[];
  bumpers: BumperPost[];
  trees: PropTree[];
  rocks: PropRock[];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number; centerX: number; centerZ: number };
}

function createRng(seed: number) {
  let s = seed >>> 0;
  if (s === 0) s = 0x6d2b79f5;
  return () => {
    s = Math.imul(s ^ (s >>> 15), s | 1);
    s ^= s + Math.imul(s ^ (s >>> 7), s | 61);
    return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
  };
}

function dirVec(dir: CardinalDir): { dx: number; dz: number } {
  switch (dir) {
    case 0:
      return { dx: 0, dz: -1 };
    case 1:
      return { dx: 1, dz: 0 };
    case 2:
      return { dx: 0, dz: 1 };
    case 3:
      return { dx: -1, dz: 0 };
  }
}

function leftOf(dir: CardinalDir): CardinalDir {
  return ((dir + 3) % 4) as CardinalDir;
}

function rightOf(dir: CardinalDir): CardinalDir {
  return ((dir + 1) % 4) as CardinalDir;
}

function axisFromDir(dir: CardinalDir): FloorPiece['axis'] {
  if (dir === 0) return 'z-';
  if (dir === 1) return 'x+';
  if (dir === 2) return 'z+';
  return 'x-';
}

interface PlacedRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function rectsOverlap(a: PlacedRect, b: PlacedRect, pad = 0.05): boolean {
  return !(
    a.maxX <= b.minX + pad ||
    a.minX >= b.maxX - pad ||
    a.maxZ <= b.minZ + pad ||
    a.minZ >= b.maxZ - pad
  );
}

/**
 * Generates an entire playable 3D hole with guaranteed connected geometry,
 * 45-degree Putt-Party bank corners, ramps, bridges, sand bunkers, water hazards,
 * bumper posts, and natural surrounding trees & rock clusters.
 */
export function generateGolfHole(
  track: number,
  holeInTrack: number,
  seedSalt = 0
): GeneratedHole {
  const safeTrack = Math.max(1, Math.floor(track));
  const safeHole = Math.min(10, Math.max(1, Math.floor(holeInTrack)));
  const seed =
    ((safeTrack * 7919 + safeHole * 104729 + seedSalt * 15485863) ^ 0x9e3779b9) >>> 0;
  const rand = createRng(seed);
  const theme = pickTrackTheme(safeTrack);

  const floors: FloorPiece[] = [];
  const walls: WallSegment[] = [];
  const sandPatches: SandPatch[] = [];
  const waterBasins: WaterBasin[] = [];
  const bumpers: BumperPost[] = [];
  const trees: PropTree[] = [];
  const rocks: PropRock[] = [];
  const occupiedRects: PlacedRect[] = [];

  const WALL_H = 0.28;
  const WALL_HALF_T = 0.075;
  const LANE_W = 2.6;

  // Build connected grid of course cells + segments
  // Cursor tracks front center edge of the current end-port (x, y, z) facing `dir`
  let cx = 0;
  let cy = 0;
  let cz = 0;
  let dir: CardinalDir = 0; // Start facing North (-Z)

  const tee = { x: 0, y: 0, z: -0.9, initialDir: 0 as CardinalDir };

  const addWall = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    yBottom: number,
    height = WALL_H
  ) => {
    walls.push({
      x1,
      z1,
      x2,
      z2,
      yBottom,
      yTop: yBottom + height,
      halfThick: WALL_HALF_T,
    });
  };

  // Helper: place an axis-aligned rectangular segment starting at cursor (cx, cy, cz) along `dir`
  const addStraightSection = (
    length: number,
    width: number,
    yEnd: number,
    opts: {
      kind?: FloorPiece['kind'];
      closeStart?: boolean;
      closeEnd?: boolean;
      openLeft?: boolean;
      openRight?: boolean;
      hasWaterBelow?: boolean;
      openBridgeRails?: boolean;
    } = {}
  ) => {
    const { dx, dz } = dirVec(dir);
    const halfW = width / 2;
    const x0 = cx;
    const z0 = cz;
    const x1 = cx + dx * length;
    const z1 = cz + dz * length;

    const perpX = dz;
    const perpZ = -dx;

    const cAx = x0 + perpX * halfW;
    const cAz = z0 + perpZ * halfW;
    const cBx = x1 - perpX * halfW;
    const cBz = z1 - perpZ * halfW;

    const minX = Math.min(cAx, cBx);
    const maxX = Math.max(cAx, cBx);
    const minZ = Math.min(cAz, cBz);
    const maxZ = Math.max(cAz, cBz);

    const piece: FloorPiece = {
      minX,
      maxX,
      minZ,
      maxZ,
      yStart: cy,
      yEnd,
      axis: Math.abs(yEnd - cy) > 0.001 ? axisFromDir(dir) : 'flat',
      kind: opts.kind ?? (Math.abs(yEnd - cy) > 0.001 ? 'ramp' : 'turf'),
    };
    floors.push(piece);
    occupiedRects.push({ minX, maxX, minZ, maxZ });

    const yBase = Math.min(cy, yEnd);
    const wHeight = Math.abs(yEnd - cy) > 0.001 ? WALL_H + Math.abs(yEnd - cy) : WALL_H;

    // Side rails (left and right relative to `dir`)
    const lVec = dirVec(leftOf(dir));
    const rVec = dirVec(rightOf(dir));

    if (!opts.openLeft && !opts.openBridgeRails) {
      addWall(
        x0 + lVec.dx * halfW,
        z0 + lVec.dz * halfW,
        x1 + lVec.dx * halfW,
        z1 + lVec.dz * halfW,
        yBase,
        wHeight
      );
    }
    if (!opts.openRight && !opts.openBridgeRails) {
      addWall(
        x0 + rVec.dx * halfW,
        z0 + rVec.dz * halfW,
        x1 + rVec.dx * halfW,
        z1 + rVec.dz * halfW,
        yBase,
        wHeight
      );
    }
    if (opts.closeStart) {
      addWall(
        x0 + lVec.dx * halfW,
        z0 + lVec.dz * halfW,
        x0 + rVec.dx * halfW,
        z0 + rVec.dz * halfW,
        cy,
        WALL_H
      );
    }
    if (opts.closeEnd) {
      addWall(
        x1 + lVec.dx * halfW,
        z1 + lVec.dz * halfW,
        x1 + rVec.dx * halfW,
        z1 + rVec.dz * halfW,
        yEnd,
        WALL_H
      );
    }

    if (opts.hasWaterBelow) {
      waterBasins.push({
        cx: (minX + maxX) / 2,
        cz: (minZ + maxZ) / 2,
        y: -0.22,
        width: (dx === 0 ? width + 4.4 : length + 1.4),
        depth: (dz === 0 ? width + 4.4 : length + 1.4),
      });
    }

    cx = x1;
    cz = z1;
    cy = yEnd;

    return { minX, maxX, minZ, maxZ, midX: (minX + maxX) / 2, midZ: (minZ + maxZ) / 2 };
  };

  // Helper: 90-degree corner hub with Putt-Party 45-degree bank wall!
  const canPlaceRect = (rect: PlacedRect) =>
    occupiedRects.every((r) => !rectsOverlap(r, rect, 0.12));

  const tryCornerTurn = (turn: 'left' | 'right', width = LANE_W): boolean => {
    const { dx, dz } = dirVec(dir);
    const nextDir = turn === 'left' ? leftOf(dir) : rightOf(dir);
    const nextV = dirVec(nextDir);
    const halfW = width / 2;

    // Hub spans forward by `width` along current `dir`, centered laterally around (cx, cz)
    const x0 = cx;
    const z0 = cz;
    const x1 = cx + dx * width;
    const z1 = cz + dz * width;
    const perpX = dz;
    const perpZ = -dx;

    const cAx = x0 + perpX * halfW;
    const cAz = z0 + perpZ * halfW;
    const cBx = x1 - perpX * halfW;
    const cBz = z1 - perpZ * halfW;

    const hubRect: PlacedRect = {
      minX: Math.min(cAx, cBx),
      maxX: Math.max(cAx, cBx),
      minZ: Math.min(cAz, cBz),
      maxZ: Math.max(cAz, cBz),
    };

    // Check lookahead clearance for at least 5 units in nextDir so we never box ourselves in
    const outX = (x0 + x1) / 2 + nextV.dx * halfW;
    const outZ = (z0 + z1) / 2 + nextV.dz * halfW;
    const lookAx = outX + dx * halfW;
    const lookAz = outZ + dz * halfW;
    const lookBx = outX + nextV.dx * 5.2 - dx * halfW;
    const lookBz = outZ + nextV.dz * 5.2 - dz * halfW;
    const lookRect: PlacedRect = {
      minX: Math.min(lookAx, lookBx),
      maxX: Math.max(lookAx, lookBx),
      minZ: Math.min(lookAz, lookBz),
      maxZ: Math.max(lookAz, lookBz),
    };

    if (!canPlaceRect(hubRect) || !canPlaceRect(lookRect)) {
      return false;
    }

    floors.push({
      ...hubRect,
      yStart: cy,
      yEnd: cy,
      axis: 'flat',
      kind: 'turf',
    });
    occupiedRects.push(hubRect);

    // Build corner walls cleanly:
    // 1. Far wall (opposite entry), plus outer wall (opposite turn direction)
    // 2. Plus an angled 45-degree chamfer bank wall across the outer corner!
    const outerSideVec = turn === 'left' ? dirVec(rightOf(dir)) : dirVec(leftOf(dir));
    const innerSideVec = nextV;

    // Far-corner points:
    const pOuterNear = {
      x: x0 + outerSideVec.dx * halfW,
      z: z0 + outerSideVec.dz * halfW,
    };
    const pOuterFar = {
      x: x1 + outerSideVec.dx * halfW,
      z: z1 + outerSideVec.dz * halfW,
    };
    const pInnerFar = {
      x: x1 + innerSideVec.dx * halfW,
      z: z1 + innerSideVec.dz * halfW,
    };

    // Full outer & far edge perimeter walls for watertight backing
    addWall(pOuterNear.x, pOuterNear.z, pOuterFar.x, pOuterFar.z, cy);
    addWall(pOuterFar.x, pOuterFar.z, pInnerFar.x, pInnerFar.z, cy);

    // Exact 45-degree Putt-Party corner bevel cushion
    addWall(
      pOuterNear.x + dx * (width * 0.5),
      pOuterNear.z + dz * (width * 0.5),
      pOuterFar.x + innerSideVec.dx * (width * 0.5),
      pOuterFar.z + innerSideVec.dz * (width * 0.5),
      cy
    );

    // Advance cursor to exit edge of hub
    cx = (x0 + x1) / 2 + nextV.dx * halfW;
    cz = (z0 + z1) / 2 + nextV.dz * halfW;
    dir = nextDir;
    return true;
  };

  // Start pad with tee back wall
  addStraightSection(3.0, LANE_W, 0, { closeStart: true });

  // Procedural hole recipe scaled by Track T and Hole 1..10
  const difficulty = Math.min(1, (safeHole - 1) / 9 + Math.min(0.4, (safeTrack - 1) * 0.08));
  const stepTarget = 3 + Math.floor(safeHole / 3) + (rand() > 0.5 ? 1 : 0);
  let featureFlags: string[] = [];
  let rampCount = 0;
  let sandCount = 0;
  let waterCount = 0;

  // Guarantee a rich mix: every hole has ramps/sand/water/trees across the 10-hole track
  const forceRamp = safeHole >= 2;
  const forceSand = safeHole >= 1;
  const forceWater = safeHole >= 3 || rand() > 0.35;

  for (let s = 0; s < stepTarget; s++) {
    const roll = rand();
    const shouldRampBridge =
      (forceRamp && rampCount === 0 && s === Math.floor(stepTarget / 2)) ||
      (roll < 0.32 && rampCount < 2 && cy === 0);

    const shouldTurn =
      s > 0 && s < stepTarget - 1 && roll >= 0.32 && roll < 0.72 && cy === 0;

    if (shouldRampBridge) {
      // Elevated Ramp -> Bridge over Water -> Down Ramp!
      const riseH = 0.65 + Math.round(rand() * 2) * 0.12;
      const rampLen = 2.6;
      const bridgeLen = 2.6 + (rand() > 0.5 ? 1.0 : 0);
      const totalCheckLen = rampLen * 2 + bridgeLen;
      const { dx, dz } = dirVec(dir);
      const halfW = LANE_W / 2;
      const perpX = dz;
      const perpZ = -dx;
      const cAx = cx + perpX * halfW;
      const cAz = cz + perpZ * halfW;
      const cBx = cx + dx * totalCheckLen - perpX * halfW;
      const cBz = cz + dz * totalCheckLen - perpZ * halfW;
      const bridgeBounds: PlacedRect = {
        minX: Math.min(cAx, cBx),
        maxX: Math.max(cAx, cBx),
        minZ: Math.min(cAz, cBz),
        maxZ: Math.max(cAz, cBz),
      };

      if (canPlaceRect(bridgeBounds)) {
        addStraightSection(rampLen, LANE_W, riseH, { kind: 'ramp' });
        const openSides = forceWater && (safeHole >= 5 || rand() > 0.45);
        addStraightSection(bridgeLen, LANE_W, riseH, {
          kind: 'bridge',
          hasWaterBelow: true,
          openBridgeRails: openSides,
        });
        addStraightSection(rampLen, LANE_W, 0, { kind: 'ramp' });
        rampCount++;
        waterCount++;
        featureFlags.push(openSides ? 'open water bridge' : 'elevated ramp');
        continue;
      }
    }

    if (shouldTurn) {
      const turnDir: 'left' | 'right' = rand() > 0.5 ? 'left' : 'right';
      if (tryCornerTurn(turnDir, LANE_W)) {
        const segLen = 2.6 + Math.floor(rand() * 2) * 1.1;
        const { dx, dz } = dirVec(dir);
        const halfW = LANE_W / 2;
        const perpX = dz;
        const perpZ = -dx;
        const segRect: PlacedRect = {
          minX: Math.min(cx + perpX * halfW, cx + dx * segLen - perpX * halfW),
          maxX: Math.max(cx + perpX * halfW, cx + dx * segLen - perpX * halfW),
          minZ: Math.min(cz + perpZ * halfW, cz + dz * segLen - perpZ * halfW),
          maxZ: Math.max(cz + perpZ * halfW, cz + dz * segLen - perpZ * halfW),
        };
        if (canPlaceRect(segRect)) {
          const box = addStraightSection(segLen, LANE_W, 0);
          if (rand() > 0.45 && sandCount < 2) {
            sandPatches.push({
              cx: box.midX + perpX * (rand() > 0.5 ? 0.55 : -0.55),
              cz: box.midZ + perpZ * (rand() > 0.5 ? 0.55 : -0.55),
              y: 0.012,
              rx: 0.68,
              rz: 0.68,
            });
            sandCount++;
            featureFlags.push('sand hazard');
          }
          if (rand() > 0.45) {
            bumpers.push({
              x: box.midX,
              y: 0,
              z: box.midZ,
              radius: 0.24,
            });
          }
          continue;
        }
      }
    }

    // Standard wider plaza with sand traps / bumper obstacles / lakeside ponds alongside
    const plazaW = rand() > 0.45 ? 3.8 : 3.2;
    const plazaLen = 3.2 + rand() * 1.4;
    const box = addStraightSection(plazaLen, plazaW, 0);

    if ((forceSand && sandCount === 0) || rand() > 0.35) {
      const side = rand() > 0.5 ? 1 : -1;
      const { dx, dz } = dirVec(dir);
      const px = dz;
      const pz = -dx;
      sandPatches.push({
        cx: box.midX + px * side * (plazaW * 0.24),
        cz: box.midZ + pz * side * (plazaW * 0.24),
        y: 0.012,
        rx: 0.78,
        rz: 0.92,
      });
      sandCount++;
      featureFlags.push('sand bunker');
    }

    if (difficulty > 0.25 && rand() > 0.35) {
      const { dx, dz } = dirVec(dir);
      const px = dz;
      const pz = -dx;
      const pattern = rand() > 0.5 ? 1 : 2;
      if (pattern === 1) {
        bumpers.push({ x: box.midX, y: 0, z: box.midZ, radius: 0.26 });
      } else {
        bumpers.push({ x: box.midX + px * 0.65, y: 0, z: box.midZ + pz * 0.65, radius: 0.21 });
        bumpers.push({ x: box.midX - px * 0.65, y: 0, z: box.midZ - pz * 0.65, radius: 0.21 });
      }
    }

    // Add scenic water lagoon flanking this plaza
    if ((forceWater && waterCount === 0) || rand() > 0.45) {
      const side = rand() > 0.5 ? 1 : -1;
      const { dx, dz } = dirVec(dir);
      const px = dz;
      const pz = -dx;
      waterBasins.push({
        cx: box.midX + px * side * (plazaW * 0.5 + 2.8),
        cz: box.midZ + pz * side * (plazaW * 0.5 + 2.8),
        y: -0.18,
        width: 4.0,
        depth: 4.0,
      });
      waterCount++;
      featureFlags.push('lakeside water');
    }
  }

  // Final Putting Green (slightly wider, optional gentle slope or sand pocket!)
  const finalElevated = safeHole === 10 && rampCount === 0;
  if (finalElevated) {
    addStraightSection(2.5, LANE_W, 0.55, { kind: 'ramp' });
    rampCount++;
    featureFlags.push('summit cup');
  }
  const greenW = 3.6;
  const greenLen = 3.8;
  const greenBox = addStraightSection(greenLen, greenW, cy, { closeEnd: true });
  const { dx: gdx, dz: gdz } = dirVec(dir);
  const cup = {
    x: greenBox.midX + gdx * 0.55,
    y: cy,
    z: greenBox.midZ + gdz * 0.55,
  };

  // Optional subtle green-side bunker tucked behind/beside hole
  if (sandCount === 0) {
    const px = gdz;
    const pz = -gdx;
    sandPatches.push({
      cx: greenBox.midX - px * 1.05,
      cz: greenBox.midZ - pz * 1.05,
      y: cy + 0.012,
      rx: 0.58,
      rz: 0.62,
    });
    sandCount++;
  }

  // Ensure every hole gets a scenic water basin nearby if none was added inside the course
  if (waterBasins.length === 0) {
    waterBasins.push({
      cx: greenBox.midX + (gdz !== 0 ? gdz * 4.4 : 4.4),
      cz: greenBox.midZ + (gdx !== 0 ? -gdx * 4.4 : -1.5),
      y: -0.18,
      width: 4.8,
      depth: 4.4,
    });
  }

  // Compute course world bounds
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const f of floors) {
    minX = Math.min(minX, f.minX);
    maxX = Math.max(maxX, f.maxX);
    minZ = Math.min(minZ, f.minZ);
    maxZ = Math.max(maxZ, f.maxZ);
  }

  // Surround perimeter with natural trees & rock clusters (never colliding with fairway or ponds!)
  const isClearForProp = (px: number, pz: number, clearance: number) => {
    for (const f of floors) {
      if (
        px >= f.minX - clearance &&
        px <= f.maxX + clearance &&
        pz >= f.minZ - clearance &&
        pz <= f.maxZ + clearance
      ) {
        return false;
      }
    }
    for (const w of waterBasins) {
      if (
        px >= w.cx - w.width / 2 - clearance * 0.6 &&
        px <= w.cx + w.width / 2 + clearance * 0.6 &&
        pz >= w.cz - w.depth / 2 - clearance * 0.6 &&
        pz <= w.cz + w.depth / 2 + clearance * 0.6
      ) {
        return false;
      }
    }
    for (const t of trees) {
      if (Math.hypot(px - t.x, pz - t.z) < 2.2) return false;
    }
    return true;
  };

  const treeAttempts = 95;
  for (let i = 0; i < treeAttempts && trees.length < 28; i++) {
    const tx = minX - 10 + rand() * (maxX - minX + 20);
    const tz = minZ - 10 + rand() * (maxZ - minZ + 20);
    if (!isClearForProp(tx, tz, 1.85)) continue;
    trees.push({
      x: tx,
      y: -0.02,
      z: tz,
      kind: rand() > 0.42 ? 'pine' : 'oak',
      scale: 0.78 + rand() * 0.56,
      tint: 0.85 + rand() * 0.3,
    });
  }

  for (let i = 0; i < 36 && rocks.length < 10; i++) {
    const rx = minX - 8 + rand() * (maxX - minX + 16);
    const rz = minZ - 8 + rand() * (maxZ - minZ + 16);
    if (!isClearForProp(rx, rz, 1.35)) continue;
    rocks.push({
      x: rx,
      y: -0.02,
      z: rz,
      scale: 0.7 + rand() * 0.75,
    });
  }

  // Par calculation from length + turns + ramps
  const holePathLen = floors.reduce(
    (acc, f) => acc + Math.max(f.maxX - f.minX, f.maxZ - f.minZ),
    0
  );
  const par =
    holePathLen > 18 || rampCount >= 2 ? 4 : holePathLen > 10 || safeHole >= 4 ? 3 : 2;

  const uniqueFeatures = Array.from(new Set(featureFlags));
  const subtitle =
    uniqueFeatures.length > 0
      ? uniqueFeatures.slice(0, 3).join(' · ')
      : `${theme.name} fairway`;

  return {
    track: safeTrack,
    holeInTrack: safeHole,
    par,
    seed,
    theme,
    subtitle,
    tee,
    cup,
    floors,
    walls,
    sandPatches,
    waterBasins,
    bumpers,
    trees,
    rocks,
    bounds: {
      minX,
      maxX,
      minZ,
      maxZ,
      centerX: (minX + maxX) / 2,
      centerZ: (minZ + maxZ) / 2,
    },
  };
}

export function sampleFloorAt(
  hole: GeneratedHole,
  x: number,
  z: number,
  currentY: number
): {
  piece: FloorPiece;
  height: number;
  gradX: number;
  gradZ: number;
  inSand: boolean;
} | null {
  let best: {
    piece: FloorPiece;
    height: number;
    gradX: number;
    gradZ: number;
  } | null = null;

  for (const f of hole.floors) {
    if (x < f.minX || x > f.maxX || z < f.minZ || z > f.maxZ) continue;
    let t = 0;
    let gradX = 0;
    let gradZ = 0;
    const spanX = Math.max(0.001, f.maxX - f.minX);
    const spanZ = Math.max(0.001, f.maxZ - f.minZ);
    const dy = f.yEnd - f.yStart;

    if (f.axis === 'z-') {
      t = (f.maxZ - z) / spanZ;
      gradZ = -dy / spanZ;
    } else if (f.axis === 'z+') {
      t = (z - f.minZ) / spanZ;
      gradZ = dy / spanZ;
    } else if (f.axis === 'x+') {
      t = (x - f.minX) / spanX;
      gradX = dy / spanX;
    } else if (f.axis === 'x-') {
      t = (f.maxX - x) / spanX;
      gradX = -dy / spanX;
    }

    const h = f.yStart + dy * Math.min(1, Math.max(0, t));
    if (h <= currentY + 0.35 && (!best || h > best.height)) {
      best = { piece: f, height: h, gradX, gradZ };
    }
  }

  if (!best) return null;

  let inSand = false;
  for (const s of hole.sandPatches) {
    if (Math.abs(best.height - s.y) > 0.22) continue;
    const nx = (x - s.cx) / s.rx;
    const nz = (z - s.cz) / s.rz;
    if (nx * nx + nz * nz <= 1.0) {
      inSand = true;
      break;
    }
  }

  return { ...best, inSand };
}

export function isPointInWater(hole: GeneratedHole, x: number, y: number, z: number): boolean {
  for (const w of hole.waterBasins) {
    if (
      Math.abs(x - w.cx) <= w.width * 0.5 &&
      Math.abs(z - w.cz) <= w.depth * 0.5 &&
      y <= w.y + 0.14
    ) {
      return true;
    }
  }
  return y < -0.18;
}
