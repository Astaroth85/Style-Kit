import type {TorsoTurn} from './Torso';

// 12-hour clock turnaround angle definitions.
// 6 = front (neutral), 12 = straight back, 3 = right profile, 9 = left profile.
// 11 & 1 = rear 3/4 (no face features; back of head + hair + back torso).
// 10 & 2 = side-rear 3/4 (one eye + small mouth floating past the circle edge for 3D vibe).
// 8 & 7 = front-left 3/4 turns; 4 & 5 = front-right 3/4 turns.

export type ClockHour = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export const CLOCK_HOURS: ClockHour[] = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export type AngleView =
  | 'front'
  | 'frontTurn'
  | 'profile'
  | 'rearProfile'
  | 'backTurn'
  | 'back';

export type AngleSpec = {
  hour: ClockHour;
  shortLabel: string;
  view: AngleView;
  dir: -1 | 0 | 1;
  /** Normalized head/light direction (-1 = facing left, 0 = center, +1 = facing right). */
  turn: number;
  /** True when face features are hidden (11, 12, 1). */
  backView: boolean;
  /** True when torso renders back tailoring (10, 11, 12, 1, 2). */
  torsoBack: boolean;
  /** Discrete TorsoTurn bucket matching silhouette morphing. */
  torsoTurn: TorsoTurn;
  /** Continuous signed torso skew amount (-0.92..+0.92). */
  torsoAmount: number;
  /** Additional cel-shadow depth for rear/profile lighting (0..0.14). */
  shadowBoost: number;
  /** Side-profile direction for hair/face/eyewear/beard (-1 | 0 | 1). */
  profile: -1 | 0 | 1;
  /** True for 2 & 10 o'clock (rear 3/4: one eye + small floating mouth outside circle). */
  rearProfile: boolean;
  /** Near eye X offset in head-local coords (for profile/rearProfile). */
  eyeX: number;
  /** Mouth X offset in head-local coords (for profile/rearProfile). */
  mouthX: number;
  /** Mouth scale factor (height/overall) on profile/rearProfile angles. */
  mouthScale: number;
  /** Optional horizontal squeeze multiplier for mouth on half-face angles (2 & 10 o'clock). */
  mouthScaleX?: number;
  /** Horizontal eye/brow foreshortening scale on 2 & 10 o'clock. */
  eyeScaleX: number;
  /** Skip circular head clip for the mouth on 2 & 10 o'clock so it stays fully visible. */
  floatMouth: boolean;
  /** Arm auto-layering rule for this clock angle. */
  armMode: 'auto' | 'nearL' | 'nearR' | 'back';
};

export const ANGLE_SPECS: Record<ClockHour, AngleSpec> = {
  6: {
    hour: 6,
    shortLabel: 'Front',
    view: 'front',
    dir: 0,
    turn: 0,
    backView: false,
    torsoBack: false,
    torsoTurn: 'neutral',
    torsoAmount: 0,
    shadowBoost: 0,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'auto',
  },
  5: {
    hour: 5,
    shortLabel: 'Front R',
    view: 'frontTurn',
    dir: 1,
    turn: 0.36,
    backView: false,
    torsoBack: false,
    torsoTurn: 'right',
    torsoAmount: 0.3,
    shadowBoost: 0.02,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'auto',
  },
  4: {
    hour: 4,
    shortLabel: '3/4 R',
    view: 'frontTurn',
    dir: 1,
    turn: 0.72,
    backView: false,
    torsoBack: false,
    torsoTurn: 'right',
    torsoAmount: 0.56,
    shadowBoost: 0.04,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'auto',
  },
  3: {
    hour: 3,
    shortLabel: 'Right',
    view: 'profile',
    dir: 1,
    turn: 0.92,
    backView: false,
    torsoBack: false,
    torsoTurn: 'extremeRight',
    torsoAmount: 0.82,
    shadowBoost: 0.06,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'nearL',
  },
  2: {
    hour: 2,
    shortLabel: 'Rear R',
    view: 'rearProfile',
    dir: 1,
    turn: 1,
    backView: false,
    torsoBack: true,
    torsoTurn: 'extremeRight',
    torsoAmount: 0.9,
    shadowBoost: 0.13,
    profile: 1,
    rearProfile: true,
    eyeX: 82,
    mouthX: 90,
    mouthScale: 1,
    mouthScaleX: 0.56,
    eyeScaleX: 0.68,
    floatMouth: true,
    armMode: 'nearR',
  },
  1: {
    hour: 1,
    shortLabel: 'Back R',
    view: 'backTurn',
    dir: 1,
    turn: 0.42,
    backView: true,
    torsoBack: true,
    torsoTurn: 'right',
    torsoAmount: 0.4,
    shadowBoost: 0.1,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'nearR',
  },
  12: {
    hour: 12,
    shortLabel: 'Back',
    view: 'back',
    dir: 0,
    turn: 0,
    backView: true,
    torsoBack: true,
    torsoTurn: 'neutral',
    torsoAmount: 0,
    shadowBoost: 0.08,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'back',
  },
  11: {
    hour: 11,
    shortLabel: 'Back L',
    view: 'backTurn',
    dir: -1,
    turn: -0.42,
    backView: true,
    torsoBack: true,
    torsoTurn: 'left',
    torsoAmount: -0.4,
    shadowBoost: 0.1,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'nearL',
  },
  10: {
    hour: 10,
    shortLabel: 'Rear L',
    view: 'rearProfile',
    dir: -1,
    turn: -1,
    backView: false,
    torsoBack: true,
    torsoTurn: 'extremeLeft',
    torsoAmount: -0.9,
    shadowBoost: 0.13,
    profile: -1,
    rearProfile: true,
    eyeX: 82,
    mouthX: 90,
    mouthScale: 1,
    mouthScaleX: 0.56,
    eyeScaleX: 0.68,
    floatMouth: true,
    armMode: 'nearL',
  },
  9: {
    hour: 9,
    shortLabel: 'Left',
    view: 'profile',
    dir: -1,
    turn: -0.92,
    backView: false,
    torsoBack: false,
    torsoTurn: 'extremeLeft',
    torsoAmount: -0.82,
    shadowBoost: 0.06,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'nearR',
  },
  8: {
    hour: 8,
    shortLabel: '3/4 L',
    view: 'frontTurn',
    dir: -1,
    turn: -0.72,
    backView: false,
    torsoBack: false,
    torsoTurn: 'left',
    torsoAmount: -0.56,
    shadowBoost: 0.04,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'auto',
  },
  7: {
    hour: 7,
    shortLabel: 'Front L',
    view: 'frontTurn',
    dir: -1,
    turn: -0.36,
    backView: false,
    torsoBack: false,
    torsoTurn: 'left',
    torsoAmount: -0.3,
    shadowBoost: 0.02,
    profile: 0,
    rearProfile: false,
    eyeX: 0,
    mouthX: 0,
    mouthScale: 1,
    eyeScaleX: 1,
    floatMouth: false,
    armMode: 'auto',
  },
};

export const getAngleSpec = (hour: ClockHour): AngleSpec => ANGLE_SPECS[hour] ?? ANGLE_SPECS[6];

export const isClockHour = (value: unknown): value is ClockHour =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 12;

export const torsoTurnToClockHour = (
  torsoTurn: TorsoTurn = 'neutral',
  backView = false,
): ClockHour => {
  if (backView) {
    if (torsoTurn === 'left' || torsoTurn === 'extremeLeft') return 11;
    if (torsoTurn === 'right' || torsoTurn === 'extremeRight') return 1;
    return 12;
  }
  switch (torsoTurn) {
    case 'extremeLeft':
      return 9;
    case 'left':
      return 7;
    case 'right':
      return 5;
    case 'extremeRight':
      return 3;
    default:
      return 6;
  }
};

/** Uniform resting scale for all facial features (eyes, brows, mouth, glasses, mustache). */
export const FACE_BASE_SCALE = 0.78;

export type FaceTurnTransform = {
  tx: number;
  ty: number;
  /** Radial joystick distance from center (0..1). */
  dist: number;
  shiftX: number;
  shiftY: number;
  /** Combined horizontal scale (base face scale × perspective squeeze). */
  scaleX: number;
  /** Combined vertical scale (base face scale × perspective squeeze). */
  scaleY: number;
  /** Pure perspective squeeze ratio without base scale (1 at center). */
  squeezeX: number;
  /** Pure perspective squeeze ratio without base scale (1 at center). */
  squeezeY: number;
  /** Preformatted SVG transform for head-local origin (0, 0). */
  svgTransform: string;
  /** True when the face nears the head edge and should be clipped to HEAD_D. */
  shouldClip: boolean;
  /** 3D head yaw angle in radians (left < 0 < right). */
  yaw: number;
  /** 3D head pitch angle in radians (up < 0 < down). */
  pitch: number;
};

/**
 * Clamp a 2D joystick point (turn, turnY) to the unit circle and compute
 * spherical translation + progressive perspective squeeze so features tighten
 * naturally as you push toward more extreme directions.
 */
export const computeFaceTurnTransform = (
  turn = 0,
  turnY = 0,
  squeeze = 1,
): FaceTurnTransform => {
  let tx = Math.max(-1, Math.min(1, Number.isFinite(turn) ? turn : 0));
  let ty = Math.max(-1, Math.min(1, Number.isFinite(turnY) ? turnY : 0));
  const rawDist = Math.hypot(tx, ty);
  if (rawDist > 1) {
    tx /= rawDist;
    ty /= rawDist;
  }
  const dist = Math.min(1, rawDist);
  const ax = Math.abs(tx);
  const ay = Math.abs(ty);
  const sq = Math.max(0, Math.min(1.6, Number.isFinite(squeeze) ? squeeze : 1));

  // Smooth non-linear squeeze: subtle near center, noticeably compressed toward the rim.
  const rawSqueezeX = 1 - sq * (0.07 * ax + 0.25 * ax * ax + 0.04 * ay * ay);
  const rawSqueezeY = 1 - sq * (0.06 * ay + 0.21 * ay * ay + 0.04 * ax * ax);
  const squeezeX = Math.max(0.5, Math.min(1, rawSqueezeX));
  const squeezeY = Math.max(0.54, Math.min(1, rawSqueezeY));
  const scaleX = squeezeX * FACE_BASE_SCALE;
  const scaleY = squeezeY * FACE_BASE_SCALE;

  const shiftX = tx * 56;
  const shiftY = ty * 40;
  const yaw = tx * 0.86;
  const pitch = ty * 0.56;

  return {
    tx,
    ty,
    dist,
    shiftX,
    shiftY,
    scaleX,
    scaleY,
    squeezeX,
    squeezeY,
    yaw,
    pitch,
    svgTransform: `translate(${shiftX.toFixed(2)} ${shiftY.toFixed(2)}) scale(${scaleX.toFixed(4)} ${scaleY.toFixed(4)})`,
    shouldClip: dist > 0.42,
  };
};

/** Shared SVG transform for profile vertical tilt & squeeze used by Face, ParamFace, Eyewear, and Beard. */
export const computeProfileTiltTransform = (ft: FaceTurnTransform): string =>
  `translate(0 ${(ft.ty * 26).toFixed(2)}) scale(1 ${ft.squeezeY.toFixed(4)})`;

/**
 * Shared per-side spherical depth foreshortening transform used inside ft.svgTransform:
 * narrows and tucks the far eye/brow slightly closer to the nose, and adds a subtle
 * vertical arc on diagonal turns to hug the rounded head surface.
 */
export const sphereSideTransform = (
  side: -1 | 1,
  anchorXAbs: number,
  anchorY: number,
  ft: FaceTurnTransform,
  faceSqueeze = 1,
): string => {
  const sqRatio = Math.min(1.3, Math.max(0, Number.isFinite(faceSqueeze) ? faceSqueeze : 1));
  const isFar = ft.tx * side > 0;
  const farAmount = isFar ? Math.abs(ft.tx) * sqRatio : 0;
  const sx = Math.max(0.68, 1 - farAmount * 0.24);
  const sy = Math.max(0.84, 1 - farAmount * 0.08);
  const pullX = isFar ? -side * farAmount * 4.5 : 0;
  const arcY = side * ft.tx * ft.ty * 4.5;
  const anchorX = side * anchorXAbs;
  return `translate(${(anchorX + pullX).toFixed(2)} ${(anchorY + arcY).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-anchorX} ${-anchorY})`;
};

/** Single source of truth for signed body yaw used by FigureBody, ground shadows, and OverlayGuides. */
export const computeBodyTurn = (angle: AngleSpec, _rawTurn?: number): number => angle.torsoAmount;

export type Body3DMetrics = {
  /** Signed body yaw (-1..1). */
  bt: number;
  /** Vertical head pitch (-1..1). */
  py: number;
  /** Shoulder span multiplier (narrows naturally as torso turns sideways). */
  shoulderSpan: number;
  /** Vertical Y depth offset for near/far shoulders (+ = lower/closer, - = higher/further). */
  shoulderDepthYL: number;
  shoulderDepthYR: number;
  /** Hip width multiplier (subtly narrows when turning). */
  hipSpan: number;
  /** Grounded depth Y offset for near/far feet. */
  footDepthYL: number;
  footDepthYR: number;
  /** Head cast shadow offset on the ground plane. */
  groundShadowShiftX: number;
};

export const computeBody3DMetrics = (bt: number, py = 0): Body3DMetrics => {
  const t = Math.max(-1, Math.min(1, bt || 0));
  const p = Math.max(-1, Math.min(1, py || 0));
  const yaw = t * 0.78;
  const absT = Math.abs(t);
  return {
    bt: t,
    py: p,
    shoulderSpan: Math.max(0.68, Math.cos(yaw * 0.72)),
    // Facing right (+t): viewer-left arm (L) is near/closer (+y), viewer-right arm (R) is far/higher (-y)
    shoulderDepthYL: t * 5.5,
    shoulderDepthYR: -t * 5.5,
    hipSpan: Math.max(0.76, Math.cos(yaw * 0.5)),
    footDepthYL: t * 9,
    footDepthYR: -t * 9,
    groundShadowShiftX: -absT * Math.sign(t) * 14,
  };
};
