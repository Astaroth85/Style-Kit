import {useId, type FC} from 'react';
import {COLORS, STROKE} from '../tokens';

// Torso module — crisp flat-illustration silhouettes with turn-aware clipped
// directional shading (neutral right-side shade at turn = 0; flips opposite
// when turning left or right) and bold uniform ink contours.
// Local frame: origin at hip centre, y negative up; designed for torsoLen 186.

export type Outfit =
  | 'tshirt'
  | 'hoodie'
  | 'buttonUp'
  | 'polo'
  | 'sweater'
  | 'tankTop'
  | 'blazer'
  | 'zipJacket'
  | 'denimJacket'
  | 'flannel'
  | 'turtleneck'
  | 'dress'
  | 'zhongshan';

export type TorsoShape =
  | 'egg'
  | 'wedge'
  | 'plank'
  | 'taper'
  | 'capsule';


export type TorsoTurn = 'left' | 'neutral' | 'right' | 'extremeLeft' | 'extremeRight';

export const torsoTurnValue = (t: TorsoTurn): number => {
  switch (t) {
    case 'extremeLeft':
      return -0.82;
    case 'left':
      return -0.45;
    case 'right':
      return 0.45;
    case 'extremeRight':
      return 0.82;
    default:
      return 0;
  }
};

export type TorsoProps = {
  torsoLen?: number;
  torsoWidth?: number;
  /** Torso silhouette preset (default 'egg'). */
  shape?: TorsoShape;
  /** Body build meter: -1 = skinny, 0 = normal, +1 = fat/round belly. */
  build?: number;
  outfit?: Outfit;
  color?: string;
  dark?: string;
  light?: string;
  shirt?: string;
  accent?: string;
  skin?: string;
  ink?: string;
  /** Head look direction (-1..1): garment shadow and head-cast shadow track the head. */
  turn?: number;
  /** Vertical head pitch (-1 = up, +1 = down): shifts head-cast shadow and collar pitch. */
  turnY?: number;
  /** Independent torso facing mode ('left' | 'neutral' | 'right' | 'extremeLeft' | 'extremeRight'). */
  bodyTurn?: TorsoTurn;
  /** Optional continuous signed turn amount (-1..1) overriding discrete bodyTurn shift/shadow. */
  turnAmount?: number;
  /** Extra cel-shadow depth for profile/rear clock angles (0..0.15). */
  shadowBoost?: number;
  /** Shot from the character's back (hides front details, draws back collars/hood/yokes). */
  backView?: boolean;
  /** Head scale (headR / 100) so torso outer stroke matches the head outline exactly. */
  headScale?: number;
  /** Adaptive shoulder width multiplier (0.55..1.65, default 1) synced with skeleton rig. */
  shoulderScale?: number;
  /** Optional custom contour overrides (shoulder width/slope, waist width/height, bottom depth, turn D-shape). */
  contour?: TorsoContour;
};

/** Live freeform parameters for the G1-smooth sculptable torso contour. */
export type TorsoContour = {
  /** Horizontal shoulder handle width, right / mirrored (24..180). */
  sh?: number;
  /** Independent left shoulder width for asymmetric shapes (24..180). */
  shL?: number;
  /** Optional chest / waist bulge half-width, right / mirrored (18..180). Enables hourglass, diamond, barrel chest & V-taper. */
  chest?: number;
  /** Independent left chest / waist half-width (18..180). */
  chestL?: number;
  /** Y position of chest / waist anchor (-165..-50, hip = 0). */
  chestY?: number;
  /** Independent left chest / waist Y (-165..-50). */
  chestYL?: number;
  /** Lower side / hip half-width, right / mirrored (24..180). */
  mid?: number;
  /** Independent left lower side / hip half-width (24..180). */
  midL?: number;
  /** Y position of the lower side join where the bottom curve starts (-135..-10, hip = 0). */
  midY?: number;
  /** Independent left lower side Y (-135..-10). */
  midYL?: number;
  /** Shoulder slope tension fraction (0.25..0.99). Higher = squarer shoulders. */
  upperDrop?: number;
  /** Independent left shoulder slope (0.25..0.99). */
  upperDropL?: number;
  /** Bottom U-curve roundness depth (20..160). */
  botDepth?: number;
  /** Bottom shape pinch: negative = boxy/wide, positive = pointy/V-taper (-0.65..+0.65). */
  botPinch?: number;
  /** Horizontal bottom tilt/sway (-60..+60). */
  botShift?: number;
  /** Vertical offset of the top collar point (-28..+28 relative to -184). */
  topY?: number;
  /** Horizontal lean/sway of the top point (-60..+60). */
  topShift?: number;
  /** Flat-front / puffy-back D-shape strength when turning (0..1.6). */
  dStrength?: number;
};

const BASE_LEN = 186;

type ShapeProfile = {
  hemCornerX: number;
  hemOuterX: number;
  hemWallX: number;
  hemSideX: number;
  lowerBellyX: number;
  midBellyX: number;
  upperChestX: number;
  shoulderX: number;
  neckShoulderX: number;
  collarX: number;
  hemMidDip: number;
  hemArch: number;
  shoulderY: number;
};

const TORSO_PROFILES: Record<TorsoShape, ShapeProfile> = {
  egg: {
    hemCornerX: 52, hemOuterX: 70, hemWallX: 80, hemSideX: 82,
    lowerBellyX: 82, midBellyX: 82, upperChestX: 78, shoulderX: 72,
    neckShoulderX: 52, collarX: 25, hemMidDip: 10, hemArch: 6, shoulderY: -176,
  },
  wedge: {
    hemCornerX: 52, hemOuterX: 68, hemWallX: 74, hemSideX: 75,
    lowerBellyX: 75, midBellyX: 72, upperChestX: 66, shoulderX: 58,
    neckShoulderX: 46, collarX: 26, hemMidDip: 8, hemArch: 5, shoulderY: -176,
  },
  plank: {
    hemCornerX: 40, hemOuterX: 54, hemWallX: 60, hemSideX: 62,
    lowerBellyX: 62, midBellyX: 60, upperChestX: 50, shoulderX: 44,
    neckShoulderX: 38, collarX: 24, hemMidDip: 7, hemArch: 4, shoulderY: -178,
  },
  taper: {
    hemCornerX: 38, hemOuterX: 56, hemWallX: 68, hemSideX: 76,
    lowerBellyX: 64, midBellyX: 76, upperChestX: 88, shoulderX: 84,
    neckShoulderX: 66, collarX: 28, hemMidDip: 7, hemArch: 4, shoulderY: -178,
  },
  capsule: {
    hemCornerX: 46, hemOuterX: 66, hemWallX: 70, hemSideX: 70,
    lowerBellyX: 70, midBellyX: 70, upperChestX: 76, shoulderX: 74,
    neckShoulderX: 52, collarX: 28, hemMidDip: 8, hemArch: 4, shoulderY: -178,
  },
};

const computeShapeDims = (shape: TorsoShape, b: number) => {
  const p = TORSO_PROFILES[shape];
  const widthMul = b < 0 ? 1 + b * 0.30 : 1 + b * 0.42;
  const bellyBoost = b > 0 ? 1 + b * 0.16 : 1 + b * 0.04;
  const shoulderMul = widthMul * bellyBoost;
  const collarX = Math.max(22, Math.min(34, p.collarX * (1 + b * 0.08)));

  return {
    hemCornerX: p.hemCornerX * widthMul,
    hemOuterX: p.hemOuterX * widthMul,
    hemWallX: p.hemWallX * widthMul,
    hemSideX: p.hemSideX * widthMul,
    lowerBellyX: p.lowerBellyX * widthMul * bellyBoost,
    midBellyX: p.midBellyX * widthMul * bellyBoost,
    upperChestX: p.upperChestX * widthMul,
    shoulderX: p.shoulderX * shoulderMul,
    neckShoulderX: p.neckShoulderX * shoulderMul,
    collarX,
    hemMidDip: p.hemMidDip + (b > 0 ? b * 10 : b * 2),
    hemArch: p.hemArch + (b > 0 ? b * 5 : 0),
    shoulderY: p.shoulderY,
  };
};

/** Exact neckline, shoulder, chest, and belly measurements for any torso shape & build. */
export const getTorsoNeckGeometry = (shape: TorsoShape = 'egg', build = 0) => {
  const b = Math.max(-1, Math.min(1, Number.isFinite(build) ? build : 0));
  const d = computeShapeDims(shape in TORSO_PROFILES ? shape : 'egg', b);
  return {
    collarX: d.collarX,
    neckShoulderX: d.neckShoulderX,
    shoulderX: d.shoulderX,
    upperChestX: d.upperChestX,
    midBellyX: d.midBellyX,
    shoulderY: d.shoulderY,
  };
};

type SmoothTorsoShape = Exclude<TorsoShape, 'capsule'>;

type SmoothSideSpec = {
  /** Base neutral horizontal upper (shoulder) control handle X (at y = topY). */
  sh: number;
  /** Base neutral half-width at the lower side join where the bottom stroke starts. */
  mid: number;
  /** Y position of the lower side join (origin at hip, negative up). */
  midY: number;
  /** Vertical tension fraction from topY down to midY for the upper side curve. */
  upperDrop: number;
  /** How far below midY the bottom cubic control handles sit (controls bottom roundness). */
  botDepth: number;
  /** Optional left-side neutral overrides (for intentionally asymmetrical shapes like 'lump'). */
  lSh?: number;
  lMid?: number;
  /** D-shape turn strength multiplier. */
  dStrength?: number;
};

const TORSO_TOP_Y = -184;

// Three exact G1-continuous strokes (0.0° kink at EVERY join, 0 curvature flips):
//   1. Right side:  top -> rMid  (horizontal at top, strictly vertical at rMid)
//   2. Bottom:      rMid -> lMid (ONE continuous unbroken rounded U-stroke!)
//   3. Left side:   lMid -> top  (strictly vertical at lMid, horizontal at top)
// Every join is tangent-aligned analytically so there are zero cauliflower lumps,
// zero flat bottom pinches, and one pure sweeping bottom curve on every size & angle.
export const DEFAULT_TORSO_D_STRENGTH = 0.1;

const SMOOTH_SIDES: Record<SmoothTorsoShape, SmoothSideSpec> = {
  plank:   {sh: 64,  mid: 64,  midY: -50, upperDrop: 0.90, botDepth: 74, dStrength: DEFAULT_TORSO_D_STRENGTH},
  wedge:   {sh: 78,  mid: 78,  midY: -52, upperDrop: 0.88, botDepth: 76, dStrength: DEFAULT_TORSO_D_STRENGTH},
  egg:     {sh: 88,  mid: 88,  midY: -62, upperDrop: 0.88, botDepth: 88, dStrength: DEFAULT_TORSO_D_STRENGTH},
  taper:   {sh: 118, mid: 68,  midY: -62, upperDrop: 0.86, botDepth: 86, dStrength: DEFAULT_TORSO_D_STRENGTH},
};

type SmoothArc = {
  top: [number, number];
  rShCp: [number, number];
  rMidCp: [number, number];
  rMid: [number, number];
  rBotCp: [number, number];
  lBotCp: [number, number];
  lMid: [number, number];
  lMidCp: [number, number];
  lShCp: [number, number];
  /** Optional real shoulder corner anchors so shoulder width moves independently from chest/bottom. */
  rSh?: [number, number];
  rShIn?: [number, number];
  rShOut?: [number, number];
  lSh?: [number, number];
  lShIn?: [number, number];
  lShOut?: [number, number];
  /** Optional smooth chest/waist mid-side anchors for true hourglass / diamond / V-taper sculpting. */
  rChest?: [number, number];
  rChestIn?: [number, number];
  rChestOut?: [number, number];
  lChest?: [number, number];
  lChestIn?: [number, number];
  lChestOut?: [number, number];
};

type BaseTorsoContour = {
  sh: number;
  mid: number;
  midY: number;
  upperDrop: number;
  botDepth: number;
  dStrength: number;
  botPinch: number;
  botShift: number;
  topY: number;
  topShift: number;
};

const CAPSULE_BASE_CONTOUR: BaseTorsoContour = {
  sh: 82,
  mid: 82,
  midY: -46,
  upperDrop: 0.88,
  botDepth: 54,
  dStrength: DEFAULT_TORSO_D_STRENGTH,
  botPinch: 0,
  botShift: 0,
  topY: 0,
  topShift: 0,
};

const clampNum = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;

const hasNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Return the exact default contour parameters for any built-in torso shape preset. */
export const getBaseTorsoContour = (shape: TorsoShape = 'egg'): Required<TorsoContour> => {
  if (shape === 'capsule') {
    return {
      ...CAPSULE_BASE_CONTOUR,
      shL: CAPSULE_BASE_CONTOUR.sh,
      midL: CAPSULE_BASE_CONTOUR.mid,
      midYL: CAPSULE_BASE_CONTOUR.midY,
      upperDropL: CAPSULE_BASE_CONTOUR.upperDrop,
      chest: CAPSULE_BASE_CONTOUR.mid,
      chestL: CAPSULE_BASE_CONTOUR.mid,
      chestY: -116,
      chestYL: -116,
    };
  }
  const s = SMOOTH_SIDES[shape] ?? SMOOTH_SIDES.egg;
  const shL = s.lSh ?? s.sh;
  const midL = s.lMid ?? s.mid;
  // Sample the default side cubic near true mid-torso height (~52% down from top to midY)
  // so the chest/waist anchor sits cleanly between the shoulder corner and hip join.
  const targetChestY = (TORSO_TOP_Y + s.midY) * 0.5;
  const sampleAtY = (
    p0: [number, number],
    p1: [number, number],
    p2: [number, number],
    p3: [number, number],
    ty: number,
  ): [number, number] => {
    let best: [number, number] = evalCubic(p0, p1, p2, p3, 0.72);
    let bestDist = Infinity;
    for (let i = 0; i <= 48; i++) {
      const pt = evalCubic(p0, p1, p2, p3, i / 48);
      const dist = Math.abs(pt[1] - ty);
      if (dist < bestDist) {
        bestDist = dist;
        best = pt;
      }
    }
    return best;
  };
  const defSideR = sampleAtY(
    [0, TORSO_TOP_Y],
    [s.sh, TORSO_TOP_Y],
    [s.mid, s.midY - Math.max(40, s.midY - TORSO_TOP_Y) * s.upperDrop],
    [s.mid, s.midY],
    targetChestY,
  );
  const defSideL = sampleAtY(
    [0, TORSO_TOP_Y],
    [-shL, TORSO_TOP_Y],
    [-midL, s.midY - Math.max(40, s.midY - TORSO_TOP_Y) * s.upperDrop],
    [-midL, s.midY],
    targetChestY,
  );
  return {
    sh: s.sh,
    shL,
    chest: Number(defSideR[0].toFixed(1)),
    chestL: Number(Math.abs(defSideL[0]).toFixed(1)),
    chestY: Number(defSideR[1].toFixed(1)),
    chestYL: Number(defSideL[1].toFixed(1)),
    mid: s.mid,
    midL,
    midY: s.midY,
    midYL: s.midY,
    upperDrop: s.upperDrop,
    upperDropL: s.upperDrop,
    botDepth: s.botDepth,
    botPinch: 0,
    botShift: 0,
    topY: 0,
    topShift: 0,
    dStrength: s.dStrength ?? DEFAULT_TORSO_D_STRENGTH,
  };
};

/** Clamp partial torso contour overrides to safe geometric bounds. */
export const clampTorsoContour = (raw?: TorsoContour | null): TorsoContour | undefined => {
  if (!raw || typeof raw !== 'object') return undefined;
  const out: TorsoContour = {};
  if (hasNum(raw.sh)) out.sh = clampNum(raw.sh, 24, 180, 88);
  if (hasNum(raw.shL)) out.shL = clampNum(raw.shL, 24, 180, 88);
  if (hasNum(raw.chest)) out.chest = clampNum(raw.chest, 18, 180, 84);
  if (hasNum(raw.chestL)) out.chestL = clampNum(raw.chestL, 18, 180, 84);
  if (hasNum(raw.chestY)) out.chestY = clampNum(raw.chestY, -165, -50, -115);
  if (hasNum(raw.chestYL)) out.chestYL = clampNum(raw.chestYL, -165, -50, -115);
  if (hasNum(raw.mid)) out.mid = clampNum(raw.mid, 24, 180, 88);
  if (hasNum(raw.midL)) out.midL = clampNum(raw.midL, 24, 180, 88);
  if (hasNum(raw.midY)) out.midY = clampNum(raw.midY, -135, -10, -62);
  if (hasNum(raw.midYL)) out.midYL = clampNum(raw.midYL, -135, -10, -62);
  if (hasNum(raw.upperDrop)) out.upperDrop = clampNum(raw.upperDrop, 0.25, 0.99, 0.88);
  if (hasNum(raw.upperDropL)) out.upperDropL = clampNum(raw.upperDropL, 0.25, 0.99, 0.88);
  if (hasNum(raw.botDepth)) out.botDepth = clampNum(raw.botDepth, 20, 160, 88);
  if (hasNum(raw.botPinch)) out.botPinch = clampNum(raw.botPinch, -0.65, 0.65, 0);
  if (hasNum(raw.botShift)) out.botShift = clampNum(raw.botShift, -60, 60, 0);
  if (hasNum(raw.topY)) out.topY = clampNum(raw.topY, -28, 28, 0);
  if (hasNum(raw.topShift)) out.topShift = clampNum(raw.topShift, -60, 60, 0);
  if (hasNum(raw.dStrength)) out.dStrength = clampNum(raw.dStrength, 0, 1.6, DEFAULT_TORSO_D_STRENGTH);
  return Object.keys(out).length > 0 ? out : undefined;
};

/** Resolve full clamped contour by merging optional overrides over a built-in shape preset. */
export const resolveTorsoContour = (
  shape: TorsoShape = 'egg',
  overrides?: TorsoContour | null,
): Required<TorsoContour> => {
  const base = getBaseTorsoContour(shape);
  if (!overrides) return base;
  const sh = clampNum(overrides.sh, 24, 180, base.sh);
  const mid = clampNum(overrides.mid, 24, 180, base.mid);
  const midY = clampNum(overrides.midY, -135, -10, base.midY);
  const upperDrop = clampNum(overrides.upperDrop, 0.25, 0.99, base.upperDrop);
  const chest = clampNum(overrides.chest, 18, 180, base.chest);
  const chestY = clampNum(overrides.chestY, -165, -50, base.chestY);
  // When user sets `sh` without explicit `shL`, mirror left side cleanly (preserving base asymmetry if untouched).
  const shL = hasNum(overrides.shL)
    ? clampNum(overrides.shL, 24, 180, base.shL)
    : hasNum(overrides.sh)
      ? clampNum(sh + (base.shL - base.sh), 24, 180, base.shL)
      : base.shL;
  const midL = hasNum(overrides.midL)
    ? clampNum(overrides.midL, 24, 180, base.midL)
    : hasNum(overrides.mid)
      ? clampNum(mid + (base.midL - base.mid), 24, 180, base.midL)
      : base.midL;
  const midYL = hasNum(overrides.midYL)
    ? clampNum(overrides.midYL, -135, -10, base.midYL)
    : hasNum(overrides.midY)
      ? midY
      : base.midYL;
  const upperDropL = hasNum(overrides.upperDropL)
    ? clampNum(overrides.upperDropL, 0.25, 0.99, base.upperDropL)
    : hasNum(overrides.upperDrop)
      ? upperDrop
      : base.upperDropL;
  const chestL = hasNum(overrides.chestL)
    ? clampNum(overrides.chestL, 18, 180, base.chestL)
    : hasNum(overrides.chest)
      ? clampNum(chest + (base.chestL - base.chest), 18, 180, base.chestL)
      : base.chestL;
  const chestYL = hasNum(overrides.chestYL)
    ? clampNum(overrides.chestYL, -165, -50, base.chestYL)
    : hasNum(overrides.chestY)
      ? chestY
      : base.chestYL;

  return {
    sh,
    shL,
    chest,
    chestL,
    chestY,
    chestYL,
    mid,
    midL,
    midY,
    midYL,
    upperDrop,
    upperDropL,
    botDepth: clampNum(overrides.botDepth, 20, 160, base.botDepth),
    botPinch: clampNum(overrides.botPinch, -0.65, 0.65, 0),
    botShift: clampNum(overrides.botShift, -60, 60, 0),
    topY: clampNum(overrides.topY, -28, 28, 0),
    topShift: clampNum(overrides.topShift, -60, 60, 0),
    dStrength: clampNum(overrides.dStrength, 0, 1.6, base.dStrength),
  };
};

/** Returns true when the given contour matches the built-in shape preset closely enough. */
export const isTorsoContourDefault = (
  shape: TorsoShape = 'egg',
  raw?: TorsoContour | null,
): boolean => {
  if (!raw) return true;
  const base = getBaseTorsoContour(shape);
  const c = resolveTorsoContour(shape, raw);
  return (
    Math.abs(c.sh - base.sh) < 0.25 &&
    Math.abs(c.shL - base.shL) < 0.25 &&
    Math.abs(c.chest - base.chest) < 0.25 &&
    Math.abs(c.chestL - base.chestL) < 0.25 &&
    Math.abs(c.chestY - base.chestY) < 0.25 &&
    Math.abs(c.chestYL - base.chestYL) < 0.25 &&
    Math.abs(c.mid - base.mid) < 0.25 &&
    Math.abs(c.midL - base.midL) < 0.25 &&
    Math.abs(c.midY - base.midY) < 0.25 &&
    Math.abs(c.midYL - base.midYL) < 0.25 &&
    Math.abs(c.upperDrop - base.upperDrop) < 0.005 &&
    Math.abs(c.upperDropL - base.upperDropL) < 0.005 &&
    Math.abs(c.botDepth - base.botDepth) < 0.25 &&
    Math.abs(c.botPinch) < 0.01 &&
    Math.abs(c.botShift) < 0.25 &&
    Math.abs(c.topY) < 0.25 &&
    Math.abs(c.topShift) < 0.25 &&
    Math.abs(c.dStrength - base.dStrength) < 0.01
  );
};

// Compute exact G1-smooth contour with optional freeform chest/waist anchor,
// independent left/right sides, top/bottom lean & pinch, and strong D-shape on turn.
const resolveSmoothArc = (
  shape: SmoothTorsoShape,
  bt: number,
  shoulderScale = 1,
  contour?: TorsoContour,
): SmoothArc => {
  const clamped = Math.max(-1, Math.min(1, bt));
  const absT = Math.abs(clamped);
  const baseSpec = getBaseTorsoContour(shape);
  const spec = resolveTorsoContour(shape, contour);
  const ds = spec.dStrength;
  const shMul = Math.max(0.55, Math.min(1.65, Number.isFinite(shoulderScale) ? shoulderScale : 1));
  const useCustomSpline = Boolean(
    contour && !isTorsoContourDefault(shape, {...contour, dStrength: baseSpec.dStrength}),
  );
  // When sculpting a custom contour, never let shoulder width inflate the chest/waist/bottom.
  const midMul = useCustomSpline ? 1 : 1 + (shMul - 1) * 0.34;
  const topY = TORSO_TOP_Y + spec.topY;
  const topShift = spec.topShift + clamped * 14 * ds;

  const baseRSh = spec.sh * shMul;
  const baseRMid = spec.mid * midMul;
  const baseLSh = spec.shL * shMul;
  const baseLMid = spec.midL * midMul;

  const flatSideMul = 1 - Math.min(0.32, 0.28 * absT * ds);
  const puffMidMul = 1 + 0.36 * absT * ds;
  const puffShMul = 1 + 0.24 * absT * ds;

  let rSh = baseRSh;
  let rMid = baseRMid;
  let lSh = baseLSh;
  let lMid = baseLMid;

  if (useCustomSpline) {
    // Preserve sculpted V-taper / pear / hourglass proportions cleanly across all clock angles.
    const flatShMul = 1 - Math.min(0.28, 0.24 * absT * ds);
    if (clamped > 0) {
      rMid = Math.max(14, baseRMid * flatSideMul);
      rSh = Math.max(14, baseRSh * flatShMul);
      lMid = Math.max(16, baseLMid * puffMidMul + 8 * absT * ds);
      lSh = Math.max(16, baseLSh * puffShMul + 6 * absT * ds);
    } else if (clamped < 0) {
      lMid = Math.max(14, baseLMid * flatSideMul);
      lSh = Math.max(14, baseLSh * flatShMul);
      rMid = Math.max(16, baseRMid * puffMidMul + 8 * absT * ds);
      rSh = Math.max(16, baseRSh * puffShMul + 6 * absT * ds);
    }
  } else if (clamped > 0) {
    rMid = Math.max(20, baseRMid * flatSideMul);
    const maxFlatSh = Math.max(12, rMid - (clamped * 14 * ds) - 2);
    rSh = Math.max(12, Math.min(maxFlatSh, baseRSh + (rMid - baseRSh) * 0.45 * absT));
    lMid = Math.max(20, baseLMid * puffMidMul + 10 * absT * ds);
    lSh = Math.max(16, baseLSh * puffShMul + 8 * absT * ds);
  } else if (clamped < 0) {
    lMid = Math.max(20, baseLMid * flatSideMul);
    const maxFlatSh = Math.max(12, lMid + (clamped * 14 * ds) - 2);
    lSh = Math.max(12, Math.min(maxFlatSh, baseLSh + (lMid - baseLSh) * 0.45 * absT));
    rMid = Math.max(20, baseRMid * puffMidMul + 10 * absT * ds);
    rSh = Math.max(16, baseRSh * puffShMul + 8 * absT * ds);
  }

  const rMidY = useCustomSpline ? Math.max(topY + 56, spec.midY) : spec.midY;
  const lMidY = useCustomSpline ? Math.max(topY + 56, spec.midYL) : spec.midYL;
  const rSideSpan = Math.max(36, rMidY - topY);
  const lSideSpan = Math.max(36, lMidY - topY);
  const rShDrop = Math.max(0.25, Math.min(0.99, spec.upperDrop + (useCustomSpline ? 0 : (shMul - 1) * 0.1)));
  const lShDrop = Math.max(0.25, Math.min(0.99, spec.upperDropL + (useCustomSpline ? 0 : (shMul - 1) * 0.1)));
  const flatDropMul = clamped > 0 ? 1 - 0.16 * absT * ds : clamped < 0 ? 1 + 0.08 * absT * ds : 1;
  const puffDropMul = clamped < 0 ? 1 - 0.16 * absT * ds : clamped > 0 ? 1 + 0.08 * absT * ds : 1;

  // Bottom handle tangent vector tilted symmetrically by botPinch & sheared by botShift.
  // Reusing the exact same unit vector for the lower side join guarantees 0.00° G1 continuity!
  const pinch = spec.botPinch;
  const bShift = spec.botShift;

  const rTanLen = Math.hypot(-pinch * 0.65 + bShift / 140, 1) || 1;
  const rTx = (-pinch * 0.65 + bShift / 140) / rTanLen;
  const rTy = 1 / rTanLen;
  const lTanLen = Math.hypot(pinch * 0.65 + bShift / 140, 1) || 1;
  const lTx = (pinch * 0.65 + bShift / 140) / lTanLen;
  const lTy = 1 / lTanLen;

  const rBotLen = spec.botDepth;
  const lBotLen = spec.botDepth;
  const rMidInLen = rSideSpan * rShDrop * flatDropMul;
  const lMidInLen = lSideSpan * lShDrop * puffDropMul;

  const rBotCp: [number, number] = [rMid + rTx * rBotLen, rMidY + rTy * rBotLen];
  const lBotCp: [number, number] = [-lMid + lTx * lBotLen, lMidY + lTy * lBotLen];

  if (!useCustomSpline) {
    return {
      top: [topShift, topY],
      rShCp: [topShift + rSh, topY],
      rMidCp: [rMid, rMidY - rMidInLen],
      rMid: [rMid, rMidY],
      rBotCp,
      lBotCp,
      lMid: [-lMid, lMidY],
      lMidCp: [-lMid, lMidY - lMidInLen],
      lShCp: [topShift - lSh, topY],
    };
  }

  // Real physical shoulder corner anchors + independent chest/waist + hip/bottom anchors.
  // Every join shares an exact collinear unit tangent -> 0.000° G1 continuity everywhere!
  void baseSpec;
  const norm = (dx: number, dy: number): [number, number] => {
    const len = Math.hypot(dx, dy) || 1;
    return [dx / len, dy / len];
  };
  const shShift = spec.topShift * 0.35 + clamped * 6 * ds;
  const rShX = Math.max(14, rSh) + shShift;
  const lShX = -Math.max(14, lSh) + shShift;
  const rShY = Math.max(topY + 12, Math.min(rMidY - 34, topY + (1 - rShDrop) * 76 + 14));
  const lShY = Math.max(topY + 12, Math.min(lMidY - 34, topY + (1 - lShDrop) * 76 + 14));

  const rChMul = clamped > 0 ? flatSideMul : clamped < 0 ? puffMidMul : 1;
  const lChMul = clamped < 0 ? flatSideMul : clamped > 0 ? puffMidMul : 1;
  const rChestX = Math.max(14, spec.chest * rChMul + (clamped < 0 ? 5 * absT * ds : 0));
  const lChestX = -Math.max(14, spec.chestL * lChMul + (clamped > 0 ? 5 * absT * ds : 0));
  const rChestY = Math.max(rShY + 18, Math.min(rMidY - 16, spec.chestY));
  const lChestY = Math.max(lShY + 18, Math.min(lMidY - 16, spec.chestYL));

  // Overshoot-safe collinear shoulder tangents (rounded shoulder cap, zero spike/loop).
  const rDxSC = rChestX - rShX;
  const rDySC = Math.max(18, rChestY - rShY);
  const rShTan = norm(Math.max(-0.42, Math.min(0.42, (rDxSC / rDySC) * 0.38)), 1);
  const rShInLen = Math.max(6, Math.min((rShY - topY) * 0.72, ((rShY - topY) / Math.max(0.25, rShTan[1])) * 0.55));
  const rShOutLen = Math.max(6, Math.min(rDySC * 0.42, Math.hypot(rDxSC, rDySC) * 0.32));

  const lDxSC = lChestX - lShX;
  const lDySC = Math.max(18, lChestY - lShY);
  const lShTan = norm(Math.max(-0.42, Math.min(0.42, (lDxSC / lDySC) * 0.38)), 1);
  const lShInLen = Math.max(6, Math.min((lShY - topY) * 0.72, ((lShY - topY) / Math.max(0.25, lShTan[1])) * 0.55));
  const lShOutLen = Math.max(6, Math.min(lDySC * 0.42, Math.hypot(lDxSC, lDySC) * 0.32));

  // Clamped Catmull-Rom collinear tangent at chest/waist anchor -> exact 0.000° G1 continuity.
  const rMidX = rMid;
  const lMidX = -lMid;
  const rChDy = Math.max(30, rMidY - rShY);
  const lChDy = Math.max(30, lMidY - lShY);
  const rDir = norm(Math.max(-0.85, Math.min(0.85, (rMidX - rShX) / rChDy)), 1);
  const lDir = norm(Math.max(-0.85, Math.min(0.85, (lMidX - lShX) / lChDy)), 1);
  const rUpLen = Math.max(6, Math.min(rDySC * 0.36, Math.hypot(rChestX - rShX, rChestY - rShY) * 0.32));
  const rDnLen = Math.max(6, Math.min((rMidY - rChestY) * 0.36, Math.hypot(rMidX - rChestX, rMidY - rChestY) * 0.32));
  const lUpLen = Math.max(6, Math.min(lDySC * 0.36, Math.hypot(lChestX - lShX, lChestY - lShY) * 0.32));
  const lDnLen = Math.max(6, Math.min((lMidY - lChestY) * 0.36, Math.hypot(lMidX - lChestX, lMidY - lChestY) * 0.32));

  const rLowInLen = Math.max(8, (rMidY - rChestY) * 0.36);
  const lLowInLen = Math.max(8, (lMidY - lChestY) * 0.36);

  return {
    top: [topShift, topY],
    rShCp: [topShift + Math.max(10, (rShX - topShift) * 0.62), topY],
    rShIn: [rShX - rShTan[0] * rShInLen, rShY - rShTan[1] * rShInLen],
    rSh: [rShX, rShY],
    rShOut: [rShX + rShTan[0] * rShOutLen, rShY + rShTan[1] * rShOutLen],
    rChestIn: [rChestX - rDir[0] * rUpLen, rChestY - rDir[1] * rUpLen],
    rChest: [rChestX, rChestY],
    rChestOut: [rChestX + rDir[0] * rDnLen, rChestY + rDir[1] * rDnLen],
    rMidCp: [rMidX - rTx * rLowInLen, rMidY - rTy * rLowInLen],
    rMid: [rMidX, rMidY],
    rBotCp,
    lBotCp,
    lMid: [lMidX, lMidY],
    lMidCp: [lMidX - lTx * lLowInLen, lMidY - lTy * lLowInLen],
    lChestOut: [lChestX + lDir[0] * lDnLen, lChestY + lDir[1] * lDnLen],
    lChest: [lChestX, lChestY],
    lChestIn: [lChestX - lDir[0] * lUpLen, lChestY - lDir[1] * lUpLen],
    lShOut: [lShX + lShTan[0] * lShOutLen, lShY + lShTan[1] * lShOutLen],
    lSh: [lShX, lShY],
    lShIn: [lShX - lShTan[0] * lShInLen, lShY - lShTan[1] * lShInLen],
    lShCp: [topShift + Math.min(-10, (lShX - topShift) * 0.62), topY],
  };
};

const buildArcTorsoPath = (
  shape: SmoothTorsoShape,
  d: ReturnType<typeof computeShapeDims>,
  bt: number,
  sx = 1,
  sy = 1,
  shoulderScale = 1,
  contour?: TorsoContour,
): string => {
  const ws = (d.midBellyX / 80) * sx;
  const a = resolveSmoothArc(shape, bt, shoulderScale, contour);
  const p = (pt: [number, number]) => `${(pt[0] * ws).toFixed(2)} ${(pt[1] * sy).toFixed(2)}`;
  const hasSh = Boolean(a.rSh && a.rShIn && a.rShOut && a.lSh && a.lShIn && a.lShOut);
  const hasChest = Boolean(a.rChest && a.rChestIn && a.rChestOut && a.lChest && a.lChestIn && a.lChestOut);
  if (hasSh && hasChest) {
    return [
      `M ${p(a.top)}`,
      `C ${p(a.rShCp)} ${p(a.rShIn!)} ${p(a.rSh!)}`,
      `C ${p(a.rShOut!)} ${p(a.rChestIn!)} ${p(a.rChest!)}`,
      `C ${p(a.rChestOut!)} ${p(a.rMidCp)} ${p(a.rMid)}`,
      `C ${p(a.rBotCp)} ${p(a.lBotCp)} ${p(a.lMid)}`,
      `C ${p(a.lMidCp)} ${p(a.lChestOut!)} ${p(a.lChest!)}`,
      `C ${p(a.lChestIn!)} ${p(a.lShOut!)} ${p(a.lSh!)}`,
      `C ${p(a.lShIn!)} ${p(a.lShCp)} ${p(a.top)}`,
      'Z',
    ].join(' ');
  }
  if (!hasChest) {
    return [
      `M ${p(a.top)}`,
      `C ${p(a.rShCp)} ${p(a.rMidCp)} ${p(a.rMid)}`,
      `C ${p(a.rBotCp)} ${p(a.lBotCp)} ${p(a.lMid)}`,
      `C ${p(a.lMidCp)} ${p(a.lShCp)} ${p(a.top)}`,
      'Z',
    ].join(' ');
  }
  return [
    `M ${p(a.top)}`,
    `C ${p(a.rShCp)} ${p(a.rChestIn!)} ${p(a.rChest!)}`,
    `C ${p(a.rChestOut!)} ${p(a.rMidCp)} ${p(a.rMid)}`,
    `C ${p(a.rBotCp)} ${p(a.lBotCp)} ${p(a.lMid)}`,
    `C ${p(a.lMidCp)} ${p(a.lChestOut!)} ${p(a.lChest!)}`,
    `C ${p(a.lChestIn!)} ${p(a.lShCp)} ${p(a.top)}`,
    'Z',
  ].join(' ');
};

const computeCapsuleGeom = (
  d: ReturnType<typeof computeShapeDims>,
  t: number,
  shoulderScale = 1,
  contour?: TorsoContour,
) => {
  const bt = Math.max(-1, Math.min(1, t));
  const c = resolveTorsoContour('capsule', contour);
  const shRatio = c.sh / CAPSULE_BASE_CONTOUR.sh;
  const midRatio = c.mid / CAPSULE_BASE_CONTOUR.mid;
  const botRatio = c.botDepth / CAPSULE_BASE_CONTOUR.botDepth;
  const slopeDelta = c.upperDrop - CAPSULE_BASE_CONTOUR.upperDrop;
  const midYDelta = c.midY - CAPSULE_BASE_CONTOUR.midY;
  const ds = c.dStrength;
  const absT = Math.abs(bt) * ds;
  const shMul = Math.max(0.55, Math.min(1.65, Number.isFinite(shoulderScale) ? shoulderScale : 1));
  const isCustomCap =
    Math.abs(c.sh - CAPSULE_BASE_CONTOUR.sh) >= 0.25 ||
    Math.abs(c.shL - CAPSULE_BASE_CONTOUR.sh) >= 0.25 ||
    Math.abs(c.mid - CAPSULE_BASE_CONTOUR.mid) >= 0.25 ||
    Math.abs(c.midL - CAPSULE_BASE_CONTOUR.mid) >= 0.25;
  const baseHalfW = d.midBellyX * 1.08 * (1 + (shMul - 1) * 0.52);
  const rTopBaseW = Math.max(18, baseHalfW * shRatio);
  const lTopBaseW = Math.max(18, baseHalfW * (c.shL / CAPSULE_BASE_CONTOUR.sh));
  const rBotBaseW = Math.max(18, baseHalfW * midRatio);
  const lBotBaseW = Math.max(18, baseHalfW * (c.midL / CAPSULE_BASE_CONTOUR.mid));
  const halfW = (rTopBaseW + rBotBaseW) * 0.5;
  const yTop = -186;
  const yBot = Math.max(-40, Math.min(26, 4 + midYDelta * 0.45));
  const neckHalf = Math.min(Math.min(rTopBaseW, lTopBaseW) * 0.65, Math.max(24, d.collarX + 2));
  const neckDip = 14;
  const baseCrTop = Math.max(
    8,
    Math.min(48, Math.min(halfW * 0.28, 18) / Math.pow(shMul, 0.35) - slopeDelta * 45),
  );
  const baseCrBot = Math.max(18, Math.min(Math.max(rBotBaseW, lBotBaseW) * 0.62, 40 * midRatio));
  // One single unbroken rounded bottom stroke depth (matches yBot + 10 apex).
  const botDepth = Math.max(24, (baseCrBot + 14) * botRatio);

  // Facing wall flattens crisply straight; trailing wall puffs smoothly into a plump D-curve.
  const rightIsFlat = bt > 0;
  const leftIsFlat = bt < 0;
  const rTurnDx = rightIsFlat ? -absT * 10 : leftIsFlat ? absT * 24 : 0;
  const lTurnDx = leftIsFlat ? -absT * 10 : rightIsFlat ? absT * 24 : 0;
  const rHalfWTop = Math.max(16, rTopBaseW + rTurnDx);
  const lHalfWTop = Math.max(16, lTopBaseW + lTurnDx);
  const rHalfW = Math.max(16, rBotBaseW + rTurnDx);
  const lHalfW = Math.max(16, lBotBaseW + lTurnDx);
  const rCrScale = rightIsFlat ? 1 - absT * 0.24 : leftIsFlat ? 1 + absT * 0.35 : 1;
  const lCrScale = leftIsFlat ? 1 - absT * 0.24 : rightIsFlat ? 1 + absT * 0.35 : 1;
  const rCrTop = baseCrTop * rCrScale;
  const rCrBot = baseCrBot * rCrScale;
  const lCrTop = baseCrTop * lCrScale;
  const lCrBot = baseCrBot * lCrScale;
  const sideBow = 4;
  const rBow = rightIsFlat ? Math.max(0, sideBow - absT * 4) : leftIsFlat ? sideBow + absT * 22 : sideBow;
  const lBow = leftIsFlat ? Math.max(0, sideBow - absT * 4) : rightIsFlat ? sideBow + absT * 22 : sideBow;
  const rY0 = yTop + rCrTop;
  const rY1 = yBot - rCrBot;
  const lY0 = yTop + lCrTop;
  const lY1 = yBot - lCrBot;
  // Exact tangent continuity at both ends of the bottom stroke (0.0° kink at both corners!).
  const rBotCpY = yBot + botDepth * (rightIsFlat ? 0.92 : leftIsFlat ? 1.08 : 1);
  const lBotCpY = yBot + botDepth * (leftIsFlat ? 0.92 : rightIsFlat ? 1.08 : 1);
  const rLean = bt * 8;
  const lLean = bt * 8;
  const rPuffAmt = leftIsFlat ? absT : 0;
  const lPuffAmt = rightIsFlat ? absT : 0;
  const rMidY = (rY0 + rY1) * 0.5;
  const lMidY = (lY0 + lY1) * 0.5;
  const rPuffDx = rPuffAmt > 0.01 ? rBow * 0.75 : 0;
  const lPuffDx = lPuffAmt > 0.01 ? lBow * 0.75 : 0;
  const rCtrlX = (rHalfWTop + rHalfW) * 0.5 + rBow;
  const lCtrlX = -((lHalfWTop + lHalfW) * 0.5 + lBow);
  const rSideTx = rPuffAmt > 0.01 ? -rPuffDx : isCustomCap ? rHalfW - rCtrlX : -rPuffDx;
  const lSideTx = lPuffAmt > 0.01 ? lPuffDx : isCustomCap ? -lHalfW - lCtrlX : lPuffDx;
  const rSideDy = Math.max(1, rY1 - rMidY);
  const lSideDy = Math.max(1, lY1 - lMidY);
  const rRawSlope = rSideTx / rSideDy;
  const lRawSlope = lSideTx / lSideDy;
  // Cap bottom handle drop when leaning inward so the collinear handle stays >= 8 without breaking G1.
  const rMaxDrop = rRawSlope < -0.05 ? Math.max(12, (rHalfW - 8) / -rRawSlope) : Infinity;
  const lMaxDrop = lRawSlope > 0.05 ? Math.max(12, (lHalfW - 8) / lRawSlope) : Infinity;
  const rBotDrop = Math.min(rBotCpY - rY1, rMaxDrop);
  const lBotDrop = Math.min(lBotCpY - lY1, lMaxDrop);
  const rBotCpYAdj = rY1 + rBotDrop;
  const lBotCpYAdj = lY1 + lBotDrop;
  const rBotCpX = rHalfW + rRawSlope * rBotDrop;
  const lBotCpX = -lHalfW + lRawSlope * lBotDrop;

  return {
    bt, absT, yTop, yBot, neckHalf, neckDip, botDepth,
    rBow, lBow, rHalfWTop, lHalfWTop, rHalfW, lHalfW, rCtrlX, lCtrlX, rCrTop, rCrBot, lCrTop, lCrBot,
    rY0, rY1, lY0, lY1, rMidY, lMidY, rBotCpX, lBotCpX, rBotCpY: rBotCpYAdj, lBotCpY: lBotCpYAdj,
    rPuffDx, lPuffDx, rLean, lLean, rPuffAmt, lPuffAmt,
  };
};

// Boxy torso with rounded corners, concave neck scoop, and ONE single unbroken
// smooth bottom curve with exact tangent continuity (0.0° kink everywhere).
const buildCapsulePath = (
  d: ReturnType<typeof computeShapeDims>,
  t: number,
  sx = 1,
  sy = 1,
  shoulderScale = 1,
  contour?: TorsoContour,
): string => {
  const g = computeCapsuleGeom(d, t, shoulderScale, contour);
  const p = (px: number, py: number) => `${(px * sx).toFixed(2)} ${(py * sy).toFixed(2)}`;
  const rTopLean = g.rLean;
  const lTopLean = g.lLean;
  const rWallX = g.rHalfW;
  const lWallX = -g.lHalfW;
  const rTopX = g.rHalfWTop;
  const lTopX = -g.lHalfWTop;

  const rSide = g.rPuffAmt > 0.01
    ? [
        // Single smooth puffy shoulder-to-bottom-join cubic collinear with bottom handle (0.0° kink).
        `C ${p(g.neckHalf + rTopLean + (rTopX + g.rBow * 0.6 - g.neckHalf) * 0.72, g.yTop)} ${p(rWallX + g.rPuffDx, g.rMidY)} ${p(rWallX, g.rY1)}`,
      ]
    : [
        `C ${p(g.neckHalf + rTopLean + (rTopX - g.neckHalf) * 0.62, g.yTop + 1)} ${p(rTopX + rTopLean * 0.35, g.yTop + g.rCrTop * 0.3)} ${p(rTopX, g.rY0)}`,
        `Q ${p(g.rCtrlX, g.rMidY)} ${p(rWallX, g.rY1)}`,
      ];

  const lSide = g.lPuffAmt > 0.01
    ? [
        // Single smooth puffy bottom-join-to-shoulder cubic collinear with bottom handle (0.0° kink).
        `C ${p(lWallX - g.lPuffDx, g.lMidY)} ${p(-g.neckHalf + lTopLean - (g.lHalfWTop + g.lBow * 0.6 - g.neckHalf) * 0.72, g.yTop)} ${p(-g.neckHalf + lTopLean, g.yTop)}`,
      ]
    : [
        `Q ${p(g.lCtrlX, g.lMidY)} ${p(lTopX, g.lY0)}`,
        `C ${p(lTopX + lTopLean * 0.35, g.yTop + g.lCrTop * 0.3)} ${p(-g.neckHalf + lTopLean - (g.lHalfWTop - g.neckHalf) * 0.62, g.yTop + 1)} ${p(-g.neckHalf + lTopLean, g.yTop)}`,
      ];

  return [
    `M ${p(-g.neckHalf + lTopLean, g.yTop)}`,
    `Q ${p(lTopLean * 0.5 + rTopLean * 0.5, g.yTop + g.neckDip * 2)} ${p(g.neckHalf + rTopLean, g.yTop)}`,
    ...rSide,
    // ONE single unbroken smooth bottom curve connecting right side to left side (0.0° kink at both ends!).
    `C ${p(g.rBotCpX, g.rBotCpY)} ${p(g.lBotCpX, g.lBotCpY)} ${p(lWallX, g.lY1)}`,
    ...lSide,
    'Z',
  ].join(' ');
};

// Sample a cubic bezier curve at parameter u in [0, 1].
const evalCubic = (
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  u: number,
): [number, number] => {
  const m = 1 - u;
  const m2 = m * m;
  const u2 = u * u;
  return [
    m2 * m * p0[0] + 3 * m2 * u * p1[0] + 3 * m * u2 * p2[0] + u2 * u * p3[0],
    m2 * m * p0[1] + 3 * m2 * u * p1[1] + 3 * m * u2 * p2[1] + u2 * u * p3[1],
  ];
};

// Return exact unscaled torso outline [left, right] X coordinates at a given
// local Y (y negative up, origin at hip) so arms always seat cleanly inside
// the torso outline on every shape, turn mode, build, and body size.
export const getTorsoHalfWidthsAtY = (
  shape: TorsoShape,
  bodyTurn: TorsoTurn,
  build: number,
  torsoY: number,
  turnAmount?: number,
  shoulderScale = 1,
  contour?: TorsoContour,
): {left: number; right: number} => {
  const b = Math.max(-1, Math.min(1, build || 0));
  const dims = computeShapeDims(shape, b);
  const bt = turnAmount !== undefined ? Math.max(-1, Math.min(1, turnAmount)) : torsoTurnValue(bodyTurn);

  if (shape === 'capsule') {
    const g = computeCapsuleGeom(dims, bt, shoulderScale, contour);
    const rTopLean = g.rLean;
    const lTopLean = g.lLean;
    const rWallX = g.rHalfW;
    const lWallX = -g.lHalfW;
    const rTopX = g.rHalfWTop;
    const lTopX = -g.lHalfWTop;
    const evalQuad = (
      p0: [number, number],
      p1: [number, number],
      p2: [number, number],
      u: number,
    ): [number, number] => {
      const m = 1 - u;
      return [
        m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0],
        m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1],
      ];
    };
    type Seg = {type: 'c' | 'q'; pts: [number, number][]};
    const rSegs: Seg[] = g.rPuffAmt > 0.01
      ? [{type: 'c', pts: [[g.neckHalf + rTopLean, g.yTop], [g.neckHalf + rTopLean + (rTopX + g.rBow * 0.6 - g.neckHalf) * 0.72, g.yTop], [rWallX + g.rPuffDx, g.rMidY], [rWallX, g.rY1]]}]
      : [
          {type: 'c', pts: [[g.neckHalf + rTopLean, g.yTop], [g.neckHalf + rTopLean + (rTopX - g.neckHalf) * 0.62, g.yTop + 1], [rTopX + rTopLean * 0.35, g.yTop + g.rCrTop * 0.3], [rTopX, g.rY0]]},
          {type: 'q', pts: [[rTopX, g.rY0], [g.rCtrlX, g.rMidY], [rWallX, g.rY1]]},
        ];
    const lSegs: Seg[] = g.lPuffAmt > 0.01
      ? [{type: 'c', pts: [[lWallX, g.lY1], [lWallX - g.lPuffDx, g.lMidY], [-g.neckHalf + lTopLean - (g.lHalfWTop + g.lBow * 0.6 - g.neckHalf) * 0.72, g.yTop], [-g.neckHalf + lTopLean, g.yTop]]}]
      : [
          {type: 'q', pts: [[lWallX, g.lY1], [g.lCtrlX, g.lMidY], [lTopX, g.lY0]]},
          {type: 'c', pts: [[lTopX, g.lY0], [lTopX + lTopLean * 0.35, g.yTop + g.lCrTop * 0.3], [-g.neckHalf + lTopLean - (g.lHalfWTop - g.neckHalf) * 0.62, g.yTop + 1], [-g.neckHalf + lTopLean, g.yTop]]},
        ];
    const botSeg: Seg = {type: 'c', pts: [[rWallX, g.rY1], [g.rBotCpX, g.rBotCpY], [g.lBotCpX, g.lBotCpY], [lWallX, g.lY1]]};
    const sampleCap = (segs: Seg[]): number => {
      let bestX = 0;
      let bestDist = Infinity;
      for (const seg of segs) {
        for (let i = 0; i <= 32; i++) {
          const u = i / 32;
          const [sx, sy] = seg.type === 'c'
            ? evalCubic(seg.pts[0], seg.pts[1], seg.pts[2], seg.pts[3], u)
            : evalQuad(seg.pts[0], seg.pts[1], seg.pts[2], u);
          const dist = Math.abs(sy - torsoY);
          if (dist < bestDist) {
            bestDist = dist;
            bestX = sx;
          }
        }
      }
      return bestX;
    };
    return {left: sampleCap([...lSegs, botSeg]), right: sampleCap([...rSegs, botSeg])};
  }

  const ws = dims.midBellyX / 80;
  const a = resolveSmoothArc(shape, bt, shoulderScale, contour);
  const tp = (pt: [number, number]): [number, number] => [pt[0] * ws, pt[1]];
  const top = tp(a.top);
  const rShCp = tp(a.rShCp);
  const rMidCp = tp(a.rMidCp);
  const rMid = tp(a.rMid);
  const rBotCp = tp(a.rBotCp);
  const lBotCp = tp(a.lBotCp);
  const lMid = tp(a.lMid);
  const lMidCp = tp(a.lMidCp);
  const lShCp = tp(a.lShCp);

  const sampleSegs = (segs: [[number, number], [number, number], [number, number], [number, number]][]): number => {
    let bestX = 0;
    let bestDist = Infinity;
    for (const [p0, p1, p2, p3] of segs) {
      for (let i = 0; i <= 32; i++) {
        const [sx, sy] = evalCubic(p0, p1, p2, p3, i / 32);
        const dist = Math.abs(sy - torsoY);
        if (dist < bestDist) {
          bestDist = dist;
          bestX = sx;
        }
      }
    }
    return bestX;
  };

  const rightSegs: [[number, number], [number, number], [number, number], [number, number]][] =
    a.rSh && a.rShIn && a.rShOut && a.rChest && a.rChestIn && a.rChestOut
      ? [
          [top, rShCp, tp(a.rShIn), tp(a.rSh)],
          [tp(a.rSh), tp(a.rShOut), tp(a.rChestIn), tp(a.rChest)],
          [tp(a.rChest), tp(a.rChestOut), rMidCp, rMid],
          [rMid, rBotCp, lBotCp, lMid],
        ]
      : a.rChest && a.rChestIn && a.rChestOut
        ? [
            [top, rShCp, tp(a.rChestIn), tp(a.rChest)],
            [tp(a.rChest), tp(a.rChestOut), rMidCp, rMid],
            [rMid, rBotCp, lBotCp, lMid],
          ]
        : [
            [top, rShCp, rMidCp, rMid],
            [rMid, rBotCp, lBotCp, lMid],
          ];
  const leftSegs: [[number, number], [number, number], [number, number], [number, number]][] =
    a.lSh && a.lShIn && a.lShOut && a.lChest && a.lChestIn && a.lChestOut
      ? [
          [rMid, rBotCp, lBotCp, lMid],
          [lMid, lMidCp, tp(a.lChestOut), tp(a.lChest)],
          [tp(a.lChest), tp(a.lChestIn), tp(a.lShOut), tp(a.lSh)],
          [tp(a.lSh), tp(a.lShIn), lShCp, top],
        ]
      : a.lChest && a.lChestIn && a.lChestOut
        ? [
            [rMid, rBotCp, lBotCp, lMid],
            [lMid, lMidCp, tp(a.lChestOut), tp(a.lChest)],
            [tp(a.lChest), tp(a.lChestIn), lShCp, top],
          ]
        : [
            [rMid, rBotCp, lBotCp, lMid],
            [lMid, lMidCp, lShCp, top],
          ];

  return {
    right: sampleSegs(rightSegs),
    left: sampleSegs(leftSegs),
  };
};

/** Exact scaled Bezier anchor points for the interactive Torso Contour overlay handles. */
export const getTorsoContourGuides = (params: {
  shape: TorsoShape;
  build: number;
  torsoLen: number;
  torsoWidth: number;
  bt: number;
  shoulderScale?: number;
  contour?: TorsoContour;
}) => {
  const b = Math.max(-1, Math.min(1, params.build || 0));
  const dims = computeShapeDims(params.shape, b);
  const k = params.torsoLen / BASE_LEN;
  const w = params.torsoWidth;
  const shScale = params.shoulderScale ?? 1;
  if (params.shape === 'capsule') {
    const g = computeCapsuleGeom(dims, params.bt, shScale, params.contour);
    const bot = evalCubic(
      [g.rHalfW, g.rY1],
      [g.rBotCpX, g.rBotCpY],
      [g.lBotCpX, g.lBotCpY],
      [-g.lHalfW, g.lY1],
      0.5,
    );
    return {
      ws: w,
      k,
      top: {x: 0, y: g.yTop * k},
      rShCp: {x: g.rHalfWTop * w, y: (g.yTop + g.rCrTop * 0.5) * k},
      lShCp: {x: -g.lHalfWTop * w, y: (g.yTop + g.lCrTop * 0.5) * k},
      rSh: {x: g.rHalfWTop * w, y: (g.yTop + g.rCrTop * 0.5) * k},
      lSh: {x: -g.lHalfWTop * w, y: (g.yTop + g.lCrTop * 0.5) * k},
      rMid: {x: g.rHalfW * w, y: g.rY1 * k},
      lMid: {x: -g.lHalfW * w, y: g.lY1 * k},
      rMidCp: {x: g.rCtrlX * w, y: g.rMidY * k},
      lMidCp: {x: g.lCtrlX * w, y: g.lMidY * k},
      rBotCp: {x: g.rBotCpX * w, y: g.rBotCpY * k},
      lBotCp: {x: g.lBotCpX * w, y: g.lBotCpY * k},
      rChest: {x: g.rCtrlX * w, y: g.rMidY * k},
      lChest: {x: g.lCtrlX * w, y: g.lMidY * k},
      botApex: {x: bot[0] * w, y: bot[1] * k},
    };
  }
  const ws = (dims.midBellyX / 80) * w;
  const a = resolveSmoothArc(params.shape, params.bt, shScale, params.contour);
  const pt = (p: [number, number]) => ({x: p[0] * ws, y: p[1] * k});
  const bot = evalCubic(a.rMid, a.rBotCp, a.lBotCp, a.lMid, 0.5);
  const rShPos = a.rSh ?? a.rShCp;
  const lShPos = a.lSh ?? a.lShCp;
  const rChestPos = a.rChest ?? evalCubic(a.top, a.rShCp, a.rMidCp, a.rMid, 0.72);
  const lChestPos = a.lChest ?? evalCubic(a.top, a.lShCp, a.lMidCp, a.lMid, 0.72);
  return {
    ws,
    k,
    top: pt(a.top),
    rShCp: pt(rShPos),
    lShCp: pt(lShPos),
    rSh: pt(rShPos),
    lSh: pt(lShPos),
    rChest: pt(rChestPos),
    lChest: pt(lChestPos),
    rMid: pt(a.rMid),
    lMid: pt(a.lMid),
    rMidCp: pt(a.rMidCp),
    lMidCp: pt(a.lMidCp),
    rBotCp: pt(a.rBotCp),
    lBotCp: pt(a.lBotCp),
    botApex: pt(bot),
  };
};

const COLLAR_OUTER_D = 'M -34 -180 Q 0 -142 34 -180';
const COLLAR_INNER_D = 'M -25 -183 Q 0 -158 25 -183';

export const Torso: FC<TorsoProps> = ({
  torsoLen = BASE_LEN,
  torsoWidth = 1,
  shape = 'egg',
  build = 0,
  outfit = 'tshirt',
  color,
  dark,
  light,
  shirt = COLORS.shirt,
  accent = COLORS.sweater,
  skin = COLORS.head,
  ink = COLORS.ink,
  turn = 0,
  turnY = 0,
  bodyTurn = 'neutral',
  turnAmount,
  shadowBoost = 0,
  backView = false,
  headScale = 1,
  shoulderScale = 1,
  contour,
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `torso-${uid}`;
  const cylGradId = `torso-cyl-${uid}`;
  const k = torsoLen / BASE_LEN;
  const w = torsoWidth;
  const b = Math.max(-1, Math.min(1, build || 0));
  const ht = Math.max(-1, Math.min(1, turn || 0));
  const hy = Math.max(-1, Math.min(1, turnY || 0));
  const bt = turnAmount !== undefined ? Math.max(-1, Math.min(1, turnAmount)) : torsoTurnValue(bodyTurn);
  const absT = Math.abs(bt);
  const yaw = bt * 0.85;
  const boost = Math.max(0, Math.min(0.2, shadowBoost || 0));
  const shadowOnLeft = bt > 0;

  const isBlazer = outfit === 'blazer';
  const isHoodie = outfit === 'hoodie';
  const isCollared = outfit === 'buttonUp' || outfit === 'polo' || outfit === 'flannel' || outfit === 'denimJacket';
  const ribbed = outfit === 'sweater' || isHoodie || outfit === 'turtleneck' || outfit === 'zipJacket';

  const main = color ?? (isBlazer ? COLORS.suit : isHoodie ? COLORS.hoodie : COLORS.sweater);
  const mainDark = dark ?? (isBlazer ? COLORS.suitDark : isHoodie ? COLORS.hoodieDark : COLORS.sweaterDark);
  const mainLight = light ?? (isBlazer ? COLORS.suitLight : isHoodie ? COLORS.hoodieLight : COLORS.sweaterLight);

  const dims = computeShapeDims(shape, b);
  const bodyD =
    shape === 'capsule'
      ? buildCapsulePath(dims, bt, 1, 1, shoulderScale, contour)
      : buildArcTorsoPath(shape, dims, bt, 1, 1, shoulderScale, contour);
  const outlineD =
    shape === 'capsule'
      ? buildCapsulePath(dims, bt, w, k, shoulderScale, contour)
      : buildArcTorsoPath(shape, dims, bt, w, k, shoulderScale, contour);
  const outlineW = STROKE.outline * headScale;
  const innerW = outlineW / Math.max(0.4, (w + k) / 2);
  const fineW = innerW * 0.65;

  // Cylindrical sine/cosine foreshortening for chest details across all 12 clock angles.
  const detailShiftX = Math.sin(yaw) * 44;
  const detailScaleX = Math.max(0.62, Math.cos(yaw * 0.88));
  const collarPitchY = hy * 5.5;
  const detailTransform = `translate(${detailShiftX.toFixed(1)} ${collarPitchY.toFixed(1)}) scale(${detailScaleX.toFixed(3)} 1)`;
  const backDetailTransform = `translate(${(-detailShiftX * 0.45).toFixed(1)} ${collarPitchY.toFixed(1)}) scale(${detailScaleX.toFixed(3)} 1)`;
  const hemShiftX = Math.sin(yaw) * 10;
  const hemSpan = dims.midBellyX + 12;
  const hemY = -20 - Math.max(0, b) * 4;
  const hemArch = dims.hemArch;
  const hemBotDip = Math.max(3, dims.hemMidDip * 0.65);
  const hemTopD = `M ${-hemSpan} ${hemY} Q 0 ${hemY + hemArch * 2} ${hemSpan} ${hemY}`;
  const hemTopY = (x: number): number => hemY + hemArch * (1 - (x / hemSpan) * (x / hemSpan));
  const hemBotY = (x: number): number => 6 + hemBotDip * (1 - (x / hemSpan) * (x / hemSpan));
  const ribCount = Math.max(7, Math.round((hemSpan * 2) / 14));
  const hemRibs: number[] = [];
  for (let i = 1; i < ribCount; i++) {
    hemRibs.push(-hemSpan + (hemSpan * 2 * i) / ribCount);
  }

  // 3D cylindrical gradient & directional cel terminator inside the morphed torso silhouette.
  const wallMax = Math.max(dims.hemWallX, dims.midBellyX, dims.shoulderX);
  const shadowX = shadowOnLeft ? -(wallMax + 10) + absT * 28 : wallMax + 10 - absT * 28;
  const shadowRx = Math.max(46, wallMax * 0.72);
  const shadowAlpha = Math.min(0.4, 0.14 + absT * 0.13 + boost);
  const gradX1 = shadowOnLeft ? '0%' : '100%';
  const gradX2 = shadowOnLeft ? '100%' : '0%';
  const litX1 = dims.shoulderX * 0.72;
  const litX2 = dims.upperChestX * 0.84;
  const litX3 = dims.midBellyX * 0.90;
  const hoodShiftX = -bt * 16 * w;
  const neckTopY = dims.shoulderY;

  return (
    <g>
      {/* Behind-neck hood rim on hoodie front view */}
      {isHoodie && !backView ? (
        <g transform={`translate(${hoodShiftX.toFixed(1)} 0)`}>
          <path
            d={`M ${-42 * w} ${-182 * k} C ${-56 * w} ${-220 * k} ${56 * w} ${-220 * k} ${42 * w} ${-182 * k} C ${34 * w} ${-164 * k} ${18 * w} ${-154 * k} 0 ${-152 * k} C ${-18 * w} ${-154 * k} ${-34 * w} ${-164 * k} ${-42 * w} ${-182 * k} Z`}
            fill={mainDark}
            stroke={ink}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      <g transform={`scale(${w} ${k})`}>
        <defs>
          <clipPath id={clipId}>
            <path d={bodyD} />
          </clipPath>
          {backView ? (
            <linearGradient
              id={cylGradId}
              x1={absT < 0.08 ? '0%' : bt > 0 ? '0%' : '100%'}
              y1="0%"
              x2={absT < 0.08 ? '100%' : bt > 0 ? '100%' : '0%'}
              y2="0%"
            >
              {absT < 0.08 ? (
                <>
                  <stop offset="0%" stopColor={mainLight} stopOpacity="0.18" />
                  <stop offset="15%" stopColor="#000000" stopOpacity="0.16" />
                  <stop offset="50%" stopColor="#000000" stopOpacity="0.24" />
                  <stop offset="85%" stopColor="#000000" stopOpacity="0.16" />
                  <stop offset="100%" stopColor={mainLight} stopOpacity="0.18" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#000000" stopOpacity="0.26" />
                  <stop offset="58%" stopColor="#000000" stopOpacity="0.2" />
                  <stop offset="84%" stopColor="#000000" stopOpacity="0.1" />
                  <stop offset="100%" stopColor={mainLight} stopOpacity="0.22" />
                </>
              )}
            </linearGradient>
          ) : (
            <linearGradient id={cylGradId} x1={gradX1} y1="0%" x2={gradX2} y2="12%">
              <stop offset="0%" stopColor="#000000" stopOpacity={String(Math.min(0.32, 0.16 + absT * 0.12 + boost * 0.5))} />
              <stop offset="32%" stopColor="#000000" stopOpacity={String(Math.min(0.14, 0.05 + absT * 0.05))} />
              <stop offset="68%" stopColor={mainLight} stopOpacity={String(0.12 + absT * 0.12)} />
              <stop offset="92%" stopColor="#FFFFFF" stopOpacity={String(0.14 + absT * 0.14)} />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
            </linearGradient>
          )}
        </defs>

        {/* Base garment fill */}
        <path d={bodyD} fill={main} />

        <g clipPath={`url(#${clipId})`}>
          {/* Smooth 3D cylindrical volume */}
          <path d={bodyD} fill={`url(#${cylGradId})`} />

          {/* === PATTERN LAYER (plaid for flannel, vertical ribs for tank/sweater) === */}
          {outfit === 'flannel' ? (
            <g transform={`translate(${((backView ? -bt : bt) * 14).toFixed(1)} 0) scale(${detailScaleX.toFixed(3)} 1)`}>
              {[-106, -64, -22, 22, 64, 106].map((x) => (
                <rect key={`vx-${x}`} x={x - 11} y={-196} width={22} height={224} fill={mainDark} opacity={0.32} />
              ))}
              {[-158, -112, -66, -20].map((y) => (
                <rect key={`hy-${y}`} x={-140} y={y - 10} width={280} height={20} fill={mainDark} opacity={0.32} />
              ))}
              {[-85, -43, 0, 43, 85].map((x) => (
                <line key={`ax-${x}`} x1={x} y1={-196} x2={x} y2={24} stroke={accent} strokeWidth={3.2} opacity={0.5} />
              ))}
              {[-135, -89, -43, 2].map((y) => (
                <line key={`ay-${y}`} x1={-140} y1={y} x2={140} y2={y} stroke={accent} strokeWidth={3.2} opacity={0.5} />
              ))}
            </g>
          ) : null}

          {outfit === 'tankTop' ? (
            <g opacity={0.14} transform={`translate(${(backView ? -hemShiftX : hemShiftX).toFixed(1)} 0)`}>
              {[-68, -46, -24, 0, 24, 46, 68].map((x) => (
                <line key={`tk-${x}`} x1={x} y1={-188} x2={x} y2={14} stroke={ink} strokeWidth={fineW} />
              ))}
            </g>
          ) : null}

          {outfit === 'sweater' ? (
            <g opacity={0.18} transform={`translate(${(backView ? -hemShiftX : hemShiftX).toFixed(1)} 0)`}>
              {[-132, -104, -76, -48].map((y) => (
                <path key={`sw-${y}`} d={`M ${-hemSpan} ${y} Q 0 ${y + 12} ${hemSpan} ${y}`} fill="none" stroke={ink} strokeWidth={fineW} strokeLinecap="round" />
              ))}
            </g>
          ) : null}

          {/* === BACK-VIEW DETAILS (all 12 outfits) === */}
          {backView ? (
            <g>
              {/* Shoulder yoke seam (buttonUp, flannel, denimJacket, zipJacket) */}
              {outfit === 'buttonUp' || outfit === 'flannel' || outfit === 'denimJacket' || outfit === 'zipJacket' ? (
                <g transform={backDetailTransform}>
                  <path
                    d={`M ${-hemSpan} -140 Q 0 -132 ${hemSpan} -140`}
                    fill="none"
                    stroke={ink}
                    strokeWidth={innerW}
                    strokeLinecap="round"
                  />
                  {outfit === 'buttonUp' || outfit === 'flannel' ? (
                    <line x1={0} y1={-136} x2={0} y2={-108} stroke={ink} strokeWidth={fineW} strokeLinecap="round" />
                  ) : null}
                  {outfit === 'denimJacket' ? (
                    <>
                      <path d="M -36 -138 L -28 -20 M 36 -138 L 28 -20" fill="none" stroke={mainLight} strokeWidth={3} opacity={0.45} />
                      <path d="M -36 -138 L -28 -20 M 36 -138 L 28 -20" fill="none" stroke={ink} strokeWidth={fineW} opacity={0.65} />
                      {/* Waist adjuster tabs */}
                      <rect x={-hemSpan + 10} y={-24} width={22} height={12} rx={3} fill={mainDark} stroke={ink} strokeWidth={fineW} />
                      <rect x={hemSpan - 32} y={-24} width={22} height={12} rx={3} fill={mainDark} stroke={ink} strokeWidth={fineW} />
                    </>
                  ) : null}
                </g>
              ) : null}

              {/* Tailored center seam & vent (blazer / zhongshan) */}
              {isBlazer || outfit === 'zhongshan' ? (
                <g transform={backDetailTransform}>
                  {outfit === 'zhongshan' ? (
                    <path
                      d={`M ${-hemSpan} -142 Q 0 -135 ${hemSpan} -142`}
                      fill="none"
                      stroke={ink}
                      strokeWidth={fineW}
                      opacity={0.45}
                      strokeLinecap="round"
                    />
                  ) : null}
                  <line x1={0} y1={-166} x2={0} y2={6} stroke={ink} strokeWidth={innerW} opacity={0.55} strokeLinecap="round" />
                  <path d="M -7 6 L -2 -34 L 2 -34 L 7 6" fill="none" stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
                </g>
              ) : null}

              {/* Dress back sash + subtle invisible zip seam */}
              {outfit === 'dress' ? (
                <g>
                  <path
                    d={`M ${-hemSpan} -74 Q 0 -62 ${hemSpan} -74 L ${hemSpan} -54 Q 0 -42 ${-hemSpan} -54 Z`}
                    fill={accent}
                    stroke={ink}
                    strokeWidth={innerW}
                  />
                  <line x1={0} y1={-172} x2={0} y2={-74} stroke={ink} strokeWidth={fineW} opacity={0.5} strokeDasharray="4 4" />
                  <path d="M -26 -44 L -34 10 M 26 -44 L 34 10" fill="none" stroke={ink} strokeWidth={fineW} opacity={0.28} strokeLinecap="round" />
                </g>
              ) : null}

              {/* Tank top back racer scoop revealing warm skin */}
              {outfit === 'tankTop' ? (
                <g transform={backDetailTransform}>
                  <path
                    d="M -32 -186 C -30 -150 -16 -140 0 -140 C 16 -140 30 -150 32 -186 Z"
                    fill={skin}
                    stroke={ink}
                    strokeWidth={innerW}
                    strokeLinejoin="round"
                  />
                </g>
              ) : null}

              {/* Back collar band on non-hooded, non-tank, non-turtleneck, non-zhongshan */}
              {!isHoodie && outfit !== 'tankTop' && outfit !== 'turtleneck' && outfit !== 'zhongshan' ? (
                <path
                  d={`M -34 -184 Q 0 ${outfit === 'polo' ? -158 : -168} 34 -184`}
                  fill="none"
                  stroke={ink}
                  strokeWidth={innerW}
                  strokeLinecap="round"
                />
              ) : null}

              {/* Tiny double-stitch back hem for non-ribbed casual tops */}
              {!ribbed && !isBlazer && outfit !== 'dress' && outfit !== 'zhongshan' ? (
                <path
                  d={`M ${-hemSpan} ${hemY + 4} Q 0 ${hemY + hemArch * 2 + 4} ${hemSpan} ${hemY + 4}`}
                  fill="none"
                  stroke={ink}
                  strokeWidth={fineW}
                  opacity={0.45}
                  strokeLinecap="round"
                />
              ) : null}
            </g>
          ) : null}

          {/* === FRONT-VIEW OUTFIT DETAILS === */}

          {/* 1. T-SHIRT: clean crew tee with sleeve-seam hints & crisp double-stitched hem */}
          {!backView && outfit === 'tshirt' ? (
            <g transform={detailTransform}>
              <path d="M -52 -166 Q -44 -146 -46 -128" fill="none" stroke={ink} strokeWidth={fineW} opacity={0.22} strokeLinecap="round" />
              <path d="M 52 -166 Q 44 -146 46 -128" fill="none" stroke={ink} strokeWidth={fineW} opacity={0.22} strokeLinecap="round" />
              {/* Small chest stitch badge for subtle visual character */}
              <path d="M -26 -184 Q 0 -150 26 -184 L 22 -186 Q 0 -160 -22 -186 Z" fill={mainDark} />
              <path d={COLLAR_OUTER_D} fill="none" stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
              <path d={COLLAR_INNER_D} fill="none" stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
            </g>
          ) : null}

          {/* 2. HOODIE: curved neckline, metal eyelets, flat drawstrings & kangaroo pouch */}
          {!backView && isHoodie ? (
            <g transform={detailTransform}>
              <path d="M -28 -184 Q 0 -148 28 -184" fill={mainDark} stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
              <circle cx={-13} cy={-166} r={3.6} fill={ink} />
              <circle cx={13} cy={-166} r={3.6} fill={ink} />
              <path d="M -13 -164 L -16 -110 M 13 -164 L 16 -110" fill="none" stroke="#FAF6EE" strokeWidth={5.2} strokeLinecap="round" />
              <path d="M -13 -164 L -16 -110 M 13 -164 L 16 -110" fill="none" stroke={ink} strokeWidth={innerW * 0.6} strokeLinecap="round" />
              <rect x={-19} y={-114} width={6} height={10} rx={2} fill={ink} />
              <rect x={13} y={-114} width={6} height={10} rx={2} fill={ink} />
              {/* Kangaroo pocket */}
              <path
                d="M -42 -78 L 42 -78 L 54 -36 L 48 -24 Q 0 -16 -48 -24 L -54 -36 Z"
                fill={mainLight}
                fillOpacity={0.28}
                stroke={ink}
                strokeWidth={innerW}
                strokeLinejoin="round"
              />
              <path d="M -42 -78 L -52 -36 M 42 -78 L 52 -36" fill="none" stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
            </g>
          ) : null}

          {/* 3. BUTTON-UP & FLANNEL: full raised placket, stitched buttons, chest pocket */}
          {!backView && (outfit === 'buttonUp' || outfit === 'flannel') ? (
            <g transform={detailTransform}>
              <rect x={-8} y={-186} width={16} height={204} fill={main} stroke={ink} strokeWidth={innerW} />
              {[-142, -108, -74, -40].map((y) => (
                <circle key={y} cx={0} cy={y} r={3.8} fill={ink} />
              ))}
              {/* Left chest pocket */}
              <path
                d="M 20 -124 L 48 -124 L 46 -94 C 40 -86 28 -86 22 -94 Z"
                fill={main}
                stroke={ink}
                strokeWidth={innerW}
                strokeLinejoin="round"
              />
              {outfit === 'flannel' ? (
                <>
                  {/* Second symmetrical chest pocket + button flaps */}
                  <path
                    d="M -48 -124 L -20 -124 L -22 -94 C -28 -86 -40 -86 -46 -94 Z"
                    fill={main}
                    stroke={ink}
                    strokeWidth={innerW}
                    strokeLinejoin="round"
                  />
                  <path d="M -48 -124 L -34 -112 L -20 -124 Z M 20 -124 L 34 -112 L 48 -124 Z" fill={mainDark} stroke={ink} strokeWidth={fineW} strokeLinejoin="round" />
                </>
              ) : (
                <path d="M 22 -114 L 46 -114" fill="none" stroke={ink} strokeWidth={fineW} strokeLinecap="round" />
              )}
            </g>
          ) : null}

          {/* 4. POLO: short 2-button placket, contrast chest crest & tipped trim */}
          {!backView && outfit === 'polo' ? (
            <g transform={detailTransform}>
              <path
                d="M -9 -178 L 9 -178 L 9 -118 Q 0 -112 -9 -118 Z"
                fill={mainDark}
                stroke={ink}
                strokeWidth={innerW}
                strokeLinejoin="round"
              />
              <circle cx={0} cy={-152} r={3.5} fill={accent} stroke={ink} strokeWidth={fineW * 0.8} />
              <circle cx={0} cy={-132} r={3.5} fill={accent} stroke={ink} strokeWidth={fineW * 0.8} />
              <circle cx={32} cy={-110} r={6} fill={accent} stroke={ink} strokeWidth={innerW * 0.85} />
            </g>
          ) : null}

          {/* 5. SWEATER: chunky double-ribbed crewneck */}
          {!backView && outfit === 'sweater' ? (
            <g transform={detailTransform}>
              <path d="M -28 -182 Q 0 -150 28 -182 Q 0 -190 -28 -182 Z" fill={mainDark} />
              <path d="M -36 -180 Q 0 -140 36 -180" fill="none" stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
              <path d="M -26 -183 Q 0 -158 26 -183" fill="none" stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
              {[-18, -9, 0, 9, 18].map((rx) => (
                <line key={rx} x1={rx} y1={-172 + Math.abs(rx) * 0.25} x2={rx * 1.15} y2={-156 + Math.abs(rx) * 0.15} stroke={ink} strokeWidth={fineW} opacity={0.45} />
              ))}
            </g>
          ) : null}

          {/* 6. TANK TOP: scooped U-neck revealing character skin + crisp strap trim */}
          {!backView && outfit === 'tankTop' ? (
            <g transform={detailTransform}>
              <path
                d="M -32 -186 C -30 -128 -18 -116 0 -116 C 18 -116 30 -128 32 -186 Z"
                fill={skin}
                stroke={ink}
                strokeWidth={innerW}
                strokeLinejoin="round"
              />
              <path
                d="M -38 -186 C -36 -122 -20 -108 0 -108 C 20 -108 36 -122 38 -186"
                fill="none"
                stroke={ink}
                strokeWidth={fineW}
                opacity={0.45}
                strokeLinecap="round"
              />
            </g>
          ) : null}

          {/* 7. BLAZER: crisp white dress shirt V, notched lapels, brass buttons, pocket flaps & pocket square */}
          {!backView && isBlazer ? (
            <g transform={detailTransform}>
              <path d="M -24 -184 L 24 -184 L 0 -108 Z" fill={shirt} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              {/* Center split below stance button */}
              <path d="M -1 6 L -1 -90 M 1 -90 L 1 6" fill="none" stroke={ink} strokeWidth={innerW} opacity={0.75} />
              <path d="M -25 -184 L -48 -164 L -30 -124 L -14 -138 L -23 -160 Z" fill={main} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              <path d="M 25 -184 L 48 -164 L 30 -124 L 14 -138 L 23 -160 Z" fill={main} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              {/* Pocket square */}
              <path d="M 28 -112 L 48 -116 L 46 -100 L 30 -98 Z" fill={accent} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              {/* Stance buttons */}
              <circle cx={0} cy={-86} r={4.4} fill={accent} stroke={ink} strokeWidth={fineW} />
              <circle cx={0} cy={-56} r={4.4} fill={accent} stroke={ink} strokeWidth={fineW} />
              {/* Hip pocket flaps */}
              <path d="M -54 -52 L -26 -52 M 26 -52 L 54 -52" fill="none" stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
            </g>
          ) : null}

          {/* 8. ZIP JACKET: crisp metallic center zipper, pull tab, angled pockets & sporty collar stripe */}
          {!backView && outfit === 'zipJacket' ? (
            <g transform={detailTransform}>
              {/* Zip collar band */}
              <path d="M -30 -184 L 30 -184 L 28 -162 L -28 -162 Z" fill={mainDark} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              <path d="M -28 -173 L 28 -173" fill="none" stroke={accent} strokeWidth={4.5} strokeLinecap="round" />
              {/* Full zipper track */}
              <rect x={-4.5} y={-166} width={9} height={176} fill="#D9DFE6" stroke={ink} strokeWidth={fineW} />
              {[-150, -134, -118, -102, -86, -70, -54, -38, -22, -6].map((y) => (
                <line key={`zp-${y}`} x1={-4} y1={y} x2={4} y2={y} stroke={ink} strokeWidth={1.6} opacity={0.55} />
              ))}
              {/* Zipper pull slider */}
              <rect x={-5.5} y={-152} width={11} height={12} rx={2} fill={ink} />
              <rect x={-3} y={-142} width={6} height={11} rx={2} fill="#E8ECEF" stroke={ink} strokeWidth={fineW * 0.7} />
              {/* Angled welt pockets */}
              <path d="M -56 -72 L -36 -44 M 56 -72 L 36 -44" fill="none" stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
            </g>
          ) : null}

          {/* 9. DENIM JACKET: double V seams, twin buttoned flap pockets & brass shank buttons */}
          {!backView && outfit === 'denimJacket' ? (
            <g transform={detailTransform}>
              {/* Vertical V-seams */}
              <path d="M -28 -176 L -20 -18 M 28 -176 L 20 -18" fill="none" stroke="#E8B84B" strokeWidth={2.4} opacity={0.65} />
              <path d="M -28 -176 L -20 -18 M 28 -176 L 20 -18" fill="none" stroke={ink} strokeWidth={fineW} opacity={0.5} />
              {/* Buttoned placket */}
              <rect x={-8.5} y={-186} width={17} height={204} fill={main} stroke={ink} strokeWidth={innerW} />
              {[-146, -112, -78, -44].map((y) => (
                <circle key={`dj-${y}`} cx={0} cy={y} r={4.2} fill="#D8A84E" stroke={ink} strokeWidth={fineW * 0.8} />
              ))}
              {/* Twin flap chest pockets */}
              <path d="M -50 -126 L -20 -126 L -22 -96 L -48 -96 Z" fill={main} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              <path d="M 20 -126 L 50 -126 L 48 -96 L 22 -96 Z" fill={main} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              <path d="M -50 -126 L -35 -112 L -20 -126 Z M 20 -126 L 35 -112 L 50 -126 Z" fill={mainDark} stroke={ink} strokeWidth={innerW * 0.85} strokeLinejoin="round" />
              <circle cx={-35} cy={-118} r={2.8} fill="#D8A84E" />
              <circle cx={35} cy={-118} r={2.8} fill="#D8A84E" />
            </g>
          ) : null}

          {/* 10. TURTLENECK: minimal sleek body with tall roll-neck collar (drawn above clip too!) */}
          {!backView && outfit === 'turtleneck' ? (
            <g transform={detailTransform}>
              <path d="M -38 -174 Q 0 -162 38 -174" fill="none" stroke={ink} strokeWidth={fineW} opacity={0.45} strokeLinecap="round" />
            </g>
          ) : null}

          {/* 10b. ZHONGSHAN: tailored Mandarin-collar tunic suit with placket, 5 buttons & 4 flap pockets */}
          {!backView && outfit === 'zhongshan' ? (
            <g transform={detailTransform}>
              {/* Subtle center placket strip */}
              <rect
                x={-8}
                y={-178}
                width={16}
                height={186}
                fill={mainDark}
                opacity={0.34}
              />
              <line x1={-8} y1={-176} x2={-8} y2={6} stroke={ink} strokeWidth={fineW} opacity={0.55} />
              <line x1={8} y1={-176} x2={8} y2={6} stroke={ink} strokeWidth={fineW} opacity={0.55} />
              {/* Center collar seam & subtle shadow */}
              <path d="M -38 -172 Q 0 -162 38 -172" fill="none" stroke={ink} strokeWidth={innerW * 0.85} opacity={0.55} strokeLinecap="round" />
              {/* 5 crisp buttoned placket closures */}
              {[-152, -120, -88, -56, -24].map((by) => (
                <circle
                  key={`zs-btn-${by}`}
                  cx={0}
                  cy={by}
                  r={4.2}
                  fill={mainDark}
                  stroke={accent}
                  strokeWidth={fineW * 0.72}
                />
              ))}
              {/* Twin buttoned chest flap pockets */}
              <path d="M -52 -128 L -18 -128 L -20 -96 L -50 -96 Z" fill={main} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              <path d="M 18 -128 L 52 -128 L 50 -96 L 20 -96 Z" fill={main} stroke={ink} strokeWidth={innerW} strokeLinejoin="round" />
              <path d="M -52 -128 L -35 -114 L -18 -128 Z M 18 -128 L 35 -114 L 52 -128 Z" fill={mainDark} stroke={ink} strokeWidth={innerW * 0.85} strokeLinejoin="round" />
              <circle cx={-35} cy={-120} r={2.5} fill={accent} stroke={ink} strokeWidth={fineW * 0.55} />
              <circle cx={35} cy={-120} r={2.5} fill={accent} stroke={ink} strokeWidth={fineW * 0.55} />
              {/* Lower hip flap pockets */}
              <path d="M -56 -56 L -18 -56 L -20 -20 L -54 -20 Z" fill={main} stroke={ink} strokeWidth={innerW * 0.9} strokeLinejoin="round" />
              <path d="M 18 -56 L 56 -56 L 54 -20 L 20 -20 Z" fill={main} stroke={ink} strokeWidth={innerW * 0.9} strokeLinejoin="round" />
              <path d="M -56 -56 L -37 -44 L -18 -56 Z M 18 -56 L 37 -44 L 56 -56 Z" fill={mainDark} stroke={ink} strokeWidth={innerW * 0.8} strokeLinejoin="round" />
              <circle cx={-37} cy={-49} r={2.3} fill={accent} stroke={ink} strokeWidth={fineW * 0.5} />
              <circle cx={37} cy={-49} r={2.3} fill={accent} stroke={ink} strokeWidth={fineW * 0.5} />
            </g>
          ) : null}

          {/* 11. DRESS: scoop neckline, contrast sash belt & gentle skirt pleat folds */}
          {!backView && outfit === 'dress' ? (
            <g transform={detailTransform}>
              <path
                d="M -28 -186 C -24 -152 -12 -142 0 -142 C 12 -142 24 -152 28 -186 Z"
                fill={skin}
                stroke={ink}
                strokeWidth={innerW}
                strokeLinejoin="round"
              />
              {/* Waist belt sash */}
              <path
                d={`M ${-hemSpan} -74 Q 0 -62 ${hemSpan} -74 L ${hemSpan} -54 Q 0 -42 ${-hemSpan} -54 Z`}
                fill={accent}
                stroke={ink}
                strokeWidth={innerW}
              />
              {/* Center buckle / bow knot */}
              <rect x={-11} y={-67} width={22} height={18} rx={4} fill={mainLight} stroke={ink} strokeWidth={innerW * 0.85} />
              <rect x={-5} y={-62} width={10} height={8} rx={2} fill={accent} stroke={ink} strokeWidth={fineW * 0.8} />
              {/* Gentle skirt pleat creases */}
              <path d="M -28 -44 L -38 12 M 28 -44 L 38 12 M 0 -42 L 0 12" fill="none" stroke={ink} strokeWidth={fineW} opacity={0.28} strokeLinecap="round" />
            </g>
          ) : null}

          {/* Folded collar flaps shared across buttonUp, polo, flannel, and denimJacket */}
          {!backView && isCollared ? (
            <g transform={detailTransform}>
              <path d="M -28 -186 Q 0 -168 28 -186 Z" fill={mainDark} />
              <path
                d="M -32 -184 L -12 -158 L 0 -174 L -10 -186 Z"
                fill={outfit === 'polo' ? accent : mainLight}
                stroke={ink}
                strokeWidth={innerW}
                strokeLinejoin="round"
              />
              <path
                d="M 32 -184 L 12 -158 L 0 -174 L 10 -186 Z"
                fill={outfit === 'polo' ? accent : mainLight}
                stroke={ink}
                strokeWidth={innerW}
                strokeLinejoin="round"
              />
            </g>
          ) : null}

          {/* Clean bottom hem stitch on non-ribbed casual tops */}
          {!backView && !ribbed && !isBlazer && outfit !== 'dress' ? (
            <path
              d={`M ${-hemSpan} ${hemY + 4} Q 0 ${hemY + hemArch * 2 + 4} ${hemSpan} ${hemY + 4}`}
              fill="none"
              stroke={ink}
              strokeWidth={fineW}
              opacity={0.45}
              strokeLinecap="round"
            />
          ) : null}

          {/* Turn-aware directional cel terminator shadow */}
          {backView ? (
            <>
              <ellipse
                cx={absT < 0.08 ? 0 : bt > 0 ? -24 - absT * 10 : 24 + absT * 10}
                cy={-74}
                rx={Math.max(74, wallMax * 0.94)}
                ry={148}
                fill="#000000"
                opacity={Math.min(0.2, 0.12 + boost * 0.35)}
              />
              {absT < 0.08 ? (
                <>
                  <path d={`M ${-litX1} -164 C ${-litX2} -140 ${-litX3} -106 ${-litX3 - 4} -74`} fill="none" stroke={mainLight} strokeWidth={6} strokeLinecap="round" opacity={0.28} />
                  <path d={`M ${litX1} -164 C ${litX2} -140 ${litX3} -106 ${litX3 + 4} -74`} fill="none" stroke={mainLight} strokeWidth={6} strokeLinecap="round" opacity={0.28} />
                </>
              ) : (
                <path
                  d={
                    bt > 0
                      ? `M ${litX1} -164 C ${litX2} -140 ${litX3} -106 ${litX3 + 4} -74`
                      : `M ${-litX1} -164 C ${-litX2} -140 ${-litX3} -106 ${-litX3 - 4} -74`
                  }
                  fill="none"
                  stroke={mainLight}
                  strokeWidth={7}
                  strokeLinecap="round"
                  opacity={0.34}
                />
              )}
            </>
          ) : (
            <>
              <ellipse cx={shadowX} cy={-82} rx={shadowRx} ry={136} fill="#000000" opacity={shadowAlpha} />
              <path
                d={
                  shadowOnLeft
                    ? `M ${litX1} -164 C ${litX2} -140 ${litX3} -106 ${litX3 + 4} -74`
                    : `M ${-litX1} -164 C ${-litX2} -140 ${-litX3} -106 ${-litX3 - 4} -74`
                }
                fill="none"
                stroke={mainLight}
                strokeWidth={8}
                strokeLinecap="round"
                opacity={0.34 + absT * 0.2}
              />
            </>
          )}

          {/* Head-cast occlusion shadow beneath chin/collar */}
          <ellipse
            cx={ht * 16 - bt * 8}
            cy={-182 + hy * 14}
            rx={Math.max(46, dims.shoulderX * 0.96)}
            ry={26 + Math.max(0, hy) * 14}
            fill="#000000"
            opacity={Math.min(0.32, 0.18 + Math.max(0, hy) * 0.08 + boost * 0.35)}
          />

          {/* Ribbed hem cuff band (sweater, hoodie, turtleneck, zipJacket) */}
          {ribbed ? (
            <g transform={`translate(${(backView ? -hemShiftX : hemShiftX).toFixed(1)} 0)`}>
              <path d={hemTopD} fill="none" stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
              {hemRibs.map((x, idx) => (
                <line key={idx} x1={x} y1={hemTopY(x)} x2={x} y2={hemBotY(x)} stroke={ink} strokeWidth={innerW} strokeLinecap="round" />
              ))}
            </g>
          ) : null}
        </g>
      </g>

      {/* Bold uniform ink silhouette outline drawn LAST */}
      <path d={outlineD} fill="none" stroke={ink} strokeWidth={outlineW} strokeLinejoin="round" />

      {/* Turtleneck tall folded roll-collar extending cleanly up above neckline (front + back) */}
      {outfit === 'turtleneck' ? (
        <g transform={`translate(${((backView ? -detailShiftX * 0.4 : detailShiftX * 0.5) * w).toFixed(1)} 0)`}>
          <path
            d={`M ${-34 * w} ${(neckTopY + 12) * k} C ${-36 * w} ${(neckTopY - 22) * k} ${36 * w} ${(neckTopY - 22) * k} ${34 * w} ${(neckTopY + 12) * k} Q 0 ${(neckTopY + 24) * k} ${-34 * w} ${(neckTopY + 12) * k} Z`}
            fill={main}
            stroke={ink}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
          {[-18, -6, 6, 18].map((rx) => (
            <line
              key={`tn-${rx}`}
              x1={rx * w}
              y1={(neckTopY - 12) * k}
              x2={rx * w}
              y2={(neckTopY + 12) * k}
              stroke={ink}
              strokeWidth={outlineW * 0.45}
              opacity={0.45}
              strokeLinecap="round"
            />
          ))}
        </g>
      ) : null}

      {/* Zhongshan structured standing Mandarin collar extending above neckline (front + back) */}
      {outfit === 'zhongshan' ? (
        <g transform={`translate(${((backView ? -detailShiftX * 0.4 : detailShiftX * 0.5) * w).toFixed(1)} 0)`}>
          <path
            d={`M ${-34 * w} ${(neckTopY + 11) * k} C ${-36 * w} ${(neckTopY - 16) * k} ${36 * w} ${(neckTopY - 16) * k} ${34 * w} ${(neckTopY + 11) * k} Q 0 ${(neckTopY + 20) * k} ${-34 * w} ${(neckTopY + 11) * k} Z`}
            fill={main}
            stroke={ink}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
          <path
            d={`M ${-26 * w} ${(neckTopY - 7) * k} Q 0 ${(neckTopY - 2) * k} ${26 * w} ${(neckTopY - 7) * k}`}
            fill="none"
            stroke={mainLight}
            strokeWidth={outlineW * 0.36}
            opacity={0.55}
            strokeLinecap="round"
          />
          {!backView ? (
            <>
              <line
                x1={0}
                y1={(neckTopY - 10) * k}
                x2={0}
                y2={(neckTopY + 16) * k}
                stroke={ink}
                strokeWidth={outlineW * 0.72}
                strokeLinecap="round"
              />
              <circle
                cx={0}
                cy={(neckTopY - 1) * k}
                r={3.2 * Math.max(0.85, w)}
                fill={accent}
                stroke={ink}
                strokeWidth={outlineW * 0.35}
              />
            </>
          ) : null}
        </g>
      ) : null}

      {/* Draped folded hood resting over upper back shoulders (backView hoodie) */}
      {backView && isHoodie ? (
        <g transform={`translate(${(-detailShiftX * 0.45 * w).toFixed(1)} 0)`}>
          <path
            d={`M ${-54 * w} ${-164 * k} C ${-50 * w} ${-192 * k} ${-26 * w} ${-200 * k} 0 ${-200 * k} C ${26 * w} ${-200 * k} ${50 * w} ${-192 * k} ${54 * w} ${-164 * k} C ${34 * w} ${-148 * k} ${-34 * w} ${-148 * k} ${-54 * w} ${-164 * k} Z`}
            fill={mainDark}
          />
          <path
            d={`M ${-54 * w} ${-164 * k} C ${-50 * w} ${-192 * k} ${-26 * w} ${-200 * k} 0 ${-200 * k} C ${26 * w} ${-200 * k} ${50 * w} ${-192 * k} ${54 * w} ${-164 * k} C ${34 * w} ${-148 * k} ${-34 * w} ${-148 * k} ${-54 * w} ${-164 * k} Z`}
            fill="#000000"
            opacity={0.22}
          />
          <path
            d={`M ${-40 * w} ${-166 * k} Q 0 ${-154 * k} ${40 * w} ${-166 * k}`}
            fill="none"
            stroke={ink}
            strokeWidth={outlineW * 0.85}
            opacity={0.45}
            strokeLinecap="round"
          />
          <path
            d={`M ${-54 * w} ${-164 * k} C ${-50 * w} ${-192 * k} ${-26 * w} ${-200 * k} 0 ${-200 * k} C ${26 * w} ${-200 * k} ${50 * w} ${-192 * k} ${54 * w} ${-164 * k} C ${34 * w} ${-148 * k} ${-34 * w} ${-148 * k} ${-54 * w} ${-164 * k} Z`}
            fill="none"
            stroke={ink}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {/* Back-view folded collar flap for collared jackets/polos/button-ups */}
      {backView && (outfit === 'blazer' || outfit === 'denimJacket' || outfit === 'polo' || outfit === 'zipJacket') ? (
        <g transform={`translate(${(-detailShiftX * 0.4 * w).toFixed(1)} 0)`}>
          <path
            d={`M ${-48 * w} ${-172 * k} C ${-44 * w} ${-192 * k} ${-22 * w} ${-198 * k} 0 ${-198 * k} C ${22 * w} ${-198 * k} ${44 * w} ${-192 * k} ${48 * w} ${-172 * k} C ${28 * w} ${-160 * k} ${-28 * w} ${-160 * k} ${-48 * w} ${-172 * k} Z`}
            fill={outfit === 'polo' ? accent : mainDark}
          />
          <path
            d={`M ${-48 * w} ${-172 * k} C ${-44 * w} ${-192 * k} ${-22 * w} ${-198 * k} 0 ${-198 * k} C ${22 * w} ${-198 * k} ${44 * w} ${-192 * k} ${48 * w} ${-172 * k} C ${28 * w} ${-160 * k} ${-28 * w} ${-160 * k} ${-48 * w} ${-172 * k} Z`}
            fill="#000000"
            opacity={0.22}
          />
          <path
            d={`M ${-48 * w} ${-172 * k} C ${-44 * w} ${-192 * k} ${-22 * w} ${-198 * k} 0 ${-198 * k} C ${22 * w} ${-198 * k} ${44 * w} ${-192 * k} ${48 * w} ${-172 * k} C ${28 * w} ${-160 * k} ${-28 * w} ${-160 * k} ${-48 * w} ${-172 * k} Z`}
            fill="none"
            stroke={ink}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
        </g>
      ) : null}
    </g>
  );
};

