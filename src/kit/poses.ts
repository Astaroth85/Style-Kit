// A pose is joint angles in degrees (data, not drawing code).
// 0 deg = limb hanging straight down; positive rotates clockwise
// (screen coords, y down): 90 = pointing right, 180 = straight up.
// elbow/knee angles are measured relative to the previous segment.
// L/R are viewer-side (the figure's right appears on screen left).
//
// Ported system layer: optional rig fields (headY/turn/lift/squash/step),
// time-driven ACTIONS, IK `reach` and the `walkCycle` used by the timeline.

export type Pose = {
  torso: number; // lean from vertical, + leans right
  head: number; // extra head tilt relative to torso
  shoulderL: number;
  shoulderR: number;
  elbowL: number;
  elbowR: number;
  hipL: number;
  hipR: number;
  kneeL: number;
  kneeR: number;
  // Optional rig fields (default 0) — used by ACTIONS / timeline.
  headY?: number; // vertical head droop (+) or stretch (-)
  turn?: number; // head look direction, -1 left .. +1 right (local space)
  lift?: number; // px off the ground (jump)
  squash?: number; // + squashed, - stretched
  step?: number; // 1 while walking
};

export const POSES: Record<string, Pose> = {
  // --- Neutral & Everyday ---
  // Relaxed stand: rubber-hose arms bow out from the narrow shoulders.
  stand: {
    torso: 0, head: 0,
    shoulderL: -18, shoulderR: 18, elbowL: 22, elbowR: -22,
    hipL: -2, hipR: 2, kneeL: 0, kneeR: 0,
  },
  // Reference hero wave: left arm drops softly along the body, right sweeps out and up.
  wave: {
    torso: 0, head: 0,
    shoulderL: -16, shoulderR: 72, elbowL: 14, elbowR: 74,
    hipL: -1, hipR: 1, kneeL: 0, kneeR: 0,
  },
  explain: {
    torso: 0, head: 2, turn: 0.2,
    shoulderL: -42, shoulderR: 42, elbowL: -64, elbowR: 64,
    hipL: -4, hipR: 4, kneeL: 0, kneeR: 0,
  },
  present: {
    torso: -4, head: 2, turn: 0.35,
    shoulderL: -22, shoulderR: 76, elbowL: -26, elbowR: 32,
    hipL: -4, hipR: 6, kneeL: 0, kneeR: 0,
  },
  pointRight: {
    torso: 4, head: 0, turn: 0.45,
    shoulderL: -18, shoulderR: 92, elbowL: 22, elbowR: -4,
    hipL: -2, hipR: 6, kneeL: 0, kneeR: 0,
  },
  pointUp: {
    torso: -2, head: -6, turn: 0.15,
    shoulderL: -18, shoulderR: 142, elbowL: 20, elbowR: 28,
    hipL: -3, hipR: 3, kneeL: 0, kneeR: 0,
  },

  // --- Thinking & Attitudes ---
  think: {
    torso: 3, head: 5, turn: 0.15,
    shoulderL: -18, shoulderR: 102, elbowL: 22, elbowR: 128,
    hipL: -2, hipR: 2, kneeL: 0, kneeR: 0,
  },
  shrug: {
    torso: 0, head: 9, headY: 8,
    shoulderL: -42, shoulderR: 42, elbowL: -72, elbowR: 72,
    hipL: -6, hipR: 6, kneeL: 0, kneeR: 0,
  },
  handsOnHips: {
    torso: -2, head: -2,
    shoulderL: -48, shoulderR: 48, elbowL: 96, elbowR: -96,
    hipL: -10, hipR: 10, kneeL: 0, kneeR: 0,
  },
  crossArms: {
    torso: -2, head: 3,
    shoulderL: -26, shoulderR: 20, elbowL: 108, elbowR: -112,
    hipL: -6, hipR: 6, kneeL: 0, kneeR: 0,
  },
  facepalm: {
    torso: 8, head: 10, headY: 6,
    shoulderL: -16, shoulderR: 142, elbowL: 18, elbowR: 62,
    hipL: -3, hipR: 3, kneeL: 0, kneeR: 0,
  },
  bow: {
    torso: 34, head: 14, turn: 0.15,
    shoulderL: -14, shoulderR: 14, elbowL: 16, elbowR: -16,
    hipL: -6, hipR: 6, kneeL: 4, kneeR: -4,
  },

  // --- Emotions & Reactions ---
  surprised: {
    torso: -4, head: -4, squash: -0.04,
    shoulderL: -144, shoulderR: 144, elbowL: -14, elbowR: 14,
    hipL: -8, hipR: 8, kneeL: 4, kneeR: -4,
  },
  celebrate: {
    torso: 0, head: -6, lift: 22, squash: -0.04,
    shoulderL: -146, shoulderR: 146, elbowL: -14, elbowR: 14,
    hipL: -14, hipR: 14, kneeL: 0, kneeR: 0,
  },
  cheer: {
    torso: -5, head: -4, turn: 0.2,
    shoulderL: -48, shoulderR: 148, elbowL: -40, elbowR: 24,
    hipL: -10, hipR: 12, kneeL: 0, kneeR: 0,
  },
  sad: {
    torso: 10, head: 14, headY: 14, squash: 0.03,
    shoulderL: -8, shoulderR: 8, elbowL: 10, elbowR: -10,
    hipL: -3, hipR: 3, kneeL: 0, kneeR: 0,
  },
  angry: {
    torso: 12, head: -6,
    shoulderL: -44, shoulderR: 44, elbowL: 48, elbowR: -48,
    hipL: -18, hipR: 18, kneeL: 0, kneeR: 0,
  },
  scared: {
    torso: -10, head: -4,
    shoulderL: -128, shoulderR: 128, elbowL: -42, elbowR: 42,
    hipL: -16, hipR: 16, kneeL: 24, kneeR: -24,
  },

  // --- Movement & Action ---
  walkMid: {
    torso: 6, head: 0, turn: 0.4,
    shoulderL: 24, shoulderR: -22, elbowL: 18, elbowR: 18,
    hipL: 18, hipR: -16, kneeL: 8, kneeR: 20,
  },
  run: {
    torso: 22, head: -10, turn: 0.6, lift: 28,
    shoulderL: 64, shoulderR: -62, elbowL: 72, elbowR: 86,
    hipL: -48, hipR: 52, kneeL: -52, kneeR: -58,
  },
  jump: {
    torso: -4, head: -6, lift: 52, squash: -0.05,
    shoulderL: -148, shoulderR: 148, elbowL: -22, elbowR: 22,
    hipL: -34, hipR: 36, kneeL: -58, kneeR: 58,
  },
  crouch: {
    torso: 24, head: -14, turn: 0.35, squash: 0.04,
    shoulderL: -26, shoulderR: 44, elbowL: 84, elbowR: 52,
    hipL: 46, hipR: 54, kneeL: -96, kneeR: -100,
  },
  sit: {
    torso: 2, head: 0, turn: 0.5,
    shoulderL: 24, shoulderR: 32, elbowL: 58, elbowR: 54,
    hipL: 78, hipR: 86, kneeL: -78, kneeR: -86,
  },
  fall: {
    torso: -28, head: -12, lift: 36,
    shoulderL: -132, shoulderR: 118, elbowL: -26, elbowR: -30,
    hipL: 42, hipR: -28, kneeL: -34, kneeR: 22,
  },
};

export type PoseName = keyof typeof POSES;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const opt = (p: Pose, k: 'headY' | 'turn' | 'lift' | 'squash' | 'step'): number => p[k] ?? 0;

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => ({
  torso: lerp(a.torso, b.torso, t),
  head: lerp(a.head, b.head, t),
  shoulderL: lerp(a.shoulderL, b.shoulderL, t),
  shoulderR: lerp(a.shoulderR, b.shoulderR, t),
  elbowL: lerp(a.elbowL, b.elbowL, t),
  elbowR: lerp(a.elbowR, b.elbowR, t),
  hipL: lerp(a.hipL, b.hipL, t),
  hipR: lerp(a.hipR, b.hipR, t),
  kneeL: lerp(a.kneeL, b.kneeL, t),
  kneeR: lerp(a.kneeR, b.kneeR, t),
  headY: lerp(opt(a, 'headY'), opt(b, 'headY'), t),
  turn: lerp(opt(a, 'turn'), opt(b, 'turn'), t),
  lift: lerp(opt(a, 'lift'), opt(b, 'lift'), t),
  squash: lerp(opt(a, 'squash'), opt(b, 'squash'), t),
  step: lerp(opt(a, 'step'), opt(b, 'step'), t),
});

/** Timeline alias for pose blending. */
export const mixPose = lerpPose;

// --- Skeleton forward kinematics (local units, hip at 0,0, y down) ---

export const HEAD_RADIUS = 78;
export const TORSO_LEN = 190;
const UPPER_ARM = 118;
const FOREARM = 110;
const THIGH = 140;
const SHIN = 140;
const HIP_HALF = 18;
const SHOULDER_HALF = 36;
// Elevated bobblehead: the head floats cleanly above the collar.
const HEAD_LIFT = 1.25;
const SHOULDER_DROP = 10;

export type Pt = {x: number; y: number};

// Proportion presets are TOOL settings (tweakable), not final style values:
// 'small' = compact body, 'stick' = classic bobblehead proportions,
// 'tall' = lean tall figure, 'athletic' = strong broad chest.
export type ProportionName =
  | 'small'
  | 'stick'
  | 'tall'
  | 'athletic';

export type Proportions = {
  headR: number;
  torsoLen: number;
  upperArm: number;
  forearm: number;
  thigh: number;
  shin: number;
  shoulderHalf: number;
  hipHalf: number;
  torsoWidth?: number;
  limbWidth?: number;
};

/** Direct per-character skeleton overrides for manual rigging & interactive manipulation. */
export type RigOverrides = {
  /** Multiplier for shoulder socket spacing (0.55..1.65, default 1). */
  shoulderWidth?: number;
  /** Vertical offset for shoulder sockets in local units (-30..+30, positive = higher). */
  shoulderHeight?: number;
  /** Multiplier for torso outline width (0.65..1.55, default 1). */
  torsoWidth?: number;
  /** Multiplier for torso length (0.70..1.45, default 1). */
  torsoHeight?: number;
  /** Multiplier for hip socket spacing (0.55..1.65, default 1). */
  hipWidth?: number;
  /** Multiplier for head radius (0.65..1.45, default 1). */
  headSize?: number;
  /** Vertical head lift offset in local units (-25..+45, positive = higher). */
  neckLift?: number;
  /** Multiplier for upperArm + forearm length (0.60..1.50, default 1). */
  armLength?: number;
  /** Multiplier for thigh + shin length (0.55..1.60, default 1). */
  legLength?: number;
  /** When true, skip automatic torso-edge arm root tucking and belly clearance. */
  freeArms?: boolean;
};

export const DEFAULT_RIG: Required<RigOverrides> = {
  shoulderWidth: 1,
  shoulderHeight: 0,
  torsoWidth: 1,
  torsoHeight: 1,
  hipWidth: 1,
  headSize: 1,
  neckLift: 0,
  armLength: 1,
  legLength: 1,
  freeArms: false,
};

const clampRigVal = (val: unknown, min: number, max: number, fallback: number): number =>
  typeof val === 'number' && Number.isFinite(val) ? Math.max(min, Math.min(max, val)) : fallback;

export const clampRigOverrides = (raw?: RigOverrides | null): Required<RigOverrides> => ({
  shoulderWidth: clampRigVal(raw?.shoulderWidth, 0.55, 1.65, 1),
  shoulderHeight: clampRigVal(raw?.shoulderHeight, -30, 30, 0),
  torsoWidth: clampRigVal(raw?.torsoWidth, 0.65, 1.55, 1),
  torsoHeight: clampRigVal(raw?.torsoHeight, 0.7, 1.45, 1),
  hipWidth: clampRigVal(raw?.hipWidth, 0.55, 1.65, 1),
  headSize: clampRigVal(raw?.headSize, 0.65, 1.45, 1),
  neckLift: clampRigVal(raw?.neckLift, -25, 45, 0),
  armLength: clampRigVal(raw?.armLength, 0.6, 1.5, 1),
  legLength: clampRigVal(raw?.legLength, 0.55, 1.6, 1),
  freeArms: Boolean(raw?.freeArms),
});

export const isRigDefault = (raw?: RigOverrides | null): boolean => {
  if (!raw) return true;
  const r = clampRigOverrides(raw);
  return (
    Math.abs(r.shoulderWidth - 1) < 0.005 &&
    Math.abs(r.shoulderHeight) < 0.1 &&
    Math.abs(r.torsoWidth - 1) < 0.005 &&
    Math.abs(r.torsoHeight - 1) < 0.005 &&
    Math.abs(r.hipWidth - 1) < 0.005 &&
    Math.abs(r.headSize - 1) < 0.005 &&
    Math.abs(r.neckLift) < 0.1 &&
    Math.abs(r.armLength - 1) < 0.005 &&
    Math.abs(r.legLength - 1) < 0.005 &&
    !r.freeArms
  );
};

export const PROPORTIONS: Record<ProportionName, Proportions> = {
  // Compact small body (kids / sidekicks / smaller storytelling cast).
  small: {
    headR: 70, torsoLen: 162,
    upperArm: 86, forearm: 84, thigh: 52, shin: 52,
    shoulderHalf: 42, hipHalf: 24,
    torsoWidth: 0.78, limbWidth: 0.85,
  },
  stick: {
    headR: HEAD_RADIUS, torsoLen: TORSO_LEN,
    upperArm: UPPER_ARM, forearm: FOREARM, thigh: THIGH, shin: SHIN,
    shoulderHalf: 46, hipHalf: HIP_HALF,
    torsoWidth: 1, limbWidth: 1,
  },
  // Lean, taller proportions with smaller head and long legs.
  tall: {
    headR: 72, torsoLen: 274,
    upperArm: 132, forearm: 126, thigh: 118, shin: 118,
    shoulderHalf: 52, hipHalf: 30,
    torsoWidth: 0.96, limbWidth: 0.96,
  },
  // Strong broader chest and taller torso relative to the head.
  athletic: {
    headR: 74, torsoLen: 288,
    upperArm: 140, forearm: 132, thigh: 108, shin: 108,
    shoulderHalf: 68, hipHalf: 38,
    torsoWidth: 1.26, limbWidth: 1.12,
  },
};

export type Skeleton = {
  headR: number;
  torsoLen: number;
  hip: Pt;
  neck: Pt;
  head: Pt;
  shoulderL: Pt;
  shoulderR: Pt;
  elbowL: Pt;
  elbowR: Pt;
  handL: Pt;
  handR: Pt;
  hipL: Pt;
  hipR: Pt;
  kneeL: Pt;
  kneeR: Pt;
  footL: Pt;
  footR: Pt;
};

const rad = (deg: number): number => (deg * Math.PI) / 180;
const down = (angleDeg: number, len: number): Pt => ({
  x: Math.sin(rad(angleDeg)) * len,
  y: Math.cos(rad(angleDeg)) * len,
});
const up = (angleDeg: number, len: number): Pt => ({
  x: Math.sin(rad(angleDeg)) * len,
  y: -Math.cos(rad(angleDeg)) * len,
});
const add = (a: Pt, b: Pt): Pt => ({x: a.x + b.x, y: a.y + b.y});
const mul = (a: Pt, s: number): Pt => ({x: a.x * s, y: a.y * s});

const TORSO_SHAPE_RIG: Record<string, {sh: number; hip: number}> = {
  plank: {sh: 0.78, hip: 0.88},
  wedge: {sh: 0.96, hip: 0.96},
  egg: {sh: 1.2, hip: 1.0},
  capsule: {sh: 1.3, hip: 0.96},
  taper: {sh: 1.38, hip: 0.86},
};

export const computeSkeleton = (
  pose: Pose,
  proportions: ProportionName = 'stick',
  build = 0,
  torsoShape = 'egg',
  tallness = 0,
  rigOverrides?: RigOverrides,
): Skeleton => {
  const spec = PROPORTIONS[proportions];
  const ro = clampRigOverrides(rigOverrides);
  const b = Math.max(-1, Math.min(1, build || 0));
  const h = Math.max(-1, Math.min(1, tallness || 0));
  const rig = TORSO_SHAPE_RIG[torsoShape] ?? TORSO_SHAPE_RIG.egg;
  const torsoWidthMul =
    (b < 0 ? 1 + b * 0.30 : 1 + b * 0.42) * (b > 0 ? 1 + b * 0.16 : 1 + b * 0.04);
  const shoulderHalf = spec.shoulderHalf * rig.sh * torsoWidthMul * ro.shoulderWidth;
  const hipHalf = spec.hipHalf * rig.hip * torsoWidthMul * ro.hipWidth;
  const torsoScale = h < 0 ? 1 + h * 0.28 : 1 + h * 0.30;
  const legScale = (h < 0 ? 1 + h * 0.34 : 1 + h * 0.42) * ro.legLength;
  const armScale = (h < 0 ? 1 + h * 0.22 : 1 + h * 0.26) * ro.armLength;
  const torsoLen = spec.torsoLen * torsoScale * ro.torsoHeight;
  const headR = spec.headR * ro.headSize;
  const hip: Pt = {x: 0, y: 0};
  const torsoDir = up(pose.torso, 1);
  const perp: Pt = {x: Math.cos(rad(pose.torso)), y: Math.sin(rad(pose.torso))};
  const neck = add(hip, mul(torsoDir, torsoLen));
  const headUp = up(pose.torso + pose.head, headR * HEAD_LIFT + ro.neckLift);
  const head = add(neck, add(headUp, {x: 0, y: pose.headY ?? 0}));
  const shoulderDrop = SHOULDER_DROP * torsoScale - ro.shoulderHeight;
  const shoulderC = add(neck, mul(torsoDir, -shoulderDrop));
  const shoulderL = add(shoulderC, mul(perp, -shoulderHalf));
  const shoulderR = add(shoulderC, mul(perp, shoulderHalf));
  const elbowL = add(shoulderL, down(pose.shoulderL, spec.upperArm * armScale));
  const elbowR = add(shoulderR, down(pose.shoulderR, spec.upperArm * armScale));
  const handL = add(elbowL, down(pose.shoulderL + pose.elbowL, spec.forearm * armScale));
  const handR = add(elbowR, down(pose.shoulderR + pose.elbowR, spec.forearm * armScale));
  const hipL = add(hip, mul(perp, -hipHalf));
  const hipR = add(hip, mul(perp, hipHalf));
  const kneeL = add(hipL, down(pose.hipL, spec.thigh * legScale));
  const kneeR = add(hipR, down(pose.hipR, spec.thigh * legScale));
  const footL = add(kneeL, down(pose.hipL + pose.kneeL, spec.shin * legScale));
  const footR = add(kneeR, down(pose.hipR + pose.kneeR, spec.shin * legScale));
  return {
    headR,
    torsoLen,
    hip, neck, head,
    shoulderL, shoulderR, elbowL, elbowR, handL, handR,
    hipL, hipR, kneeL, kneeR, footL, footR,
  };
};

// --- Inverse kinematics -------------------------------------------------------

export type ReachOpts = {
  proportions?: ProportionName;
  elbow?: 1 | -1;
  build?: number;
  torsoShape?: string;
  tallness?: number;
  torso?: number;
};

export type ActionRig = {
  proportions?: ProportionName;
  build?: number;
  torsoShape?: string;
  tallness?: number;
};

/**
 * Arm angles that put the hand at (x, y) in the hip-local frame (0,0 = hip,
 * y down). Respects proportions, build, torsoShape, tallness, and torso lean.
 * `elbow` picks the branch: 1 = elbow clockwise/right of the shoulder-hand
 * line, -1 = left. Defaults to the elbow bending outward on that side.
 */
export const reach = (side: -1 | 1, x: number, y: number, opts: ReachOpts = {}) => {
  const proportions = opts.proportions ?? 'stick';
  const spec = PROPORTIONS[proportions];
  const h = Math.max(-1, Math.min(1, opts.tallness ?? 0));
  const armScale = h < 0 ? 1 + h * 0.22 : 1 + h * 0.26;
  const l1 = spec.upperArm * armScale;
  const l2 = spec.forearm * armScale;
  const sk = computeSkeleton(
    {
      ...POSES.stand,
      torso: opts.torso ?? 0,
    },
    proportions,
    opts.build ?? 0,
    opts.torsoShape ?? 'egg',
    opts.tallness ?? 0,
  );
  const sPt = side === -1 ? sk.shoulderL : sk.shoulderR;
  const sx = sPt.x;
  const sy = sPt.y;
  const dx = x - sx;
  const dy = y - sy;
  const dist = Math.hypot(dx, dy);
  const d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 0.5, dist));
  const base = Math.atan2(dx, dy);
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const alpha = Math.acos(cosA);
  const sign = opts.elbow ?? side;
  const shoulderA = base + sign * alpha;
  const ex = sx + Math.sin(shoulderA) * l1;
  const ey = sy + Math.cos(shoulderA) * l1;
  const tx = sx + Math.sin(base) * d;
  const ty = sy + Math.cos(base) * d;
  const dir2 = Math.atan2(tx - ex, ty - ey);
  const toDeg = (r: number) => (r * 180) / Math.PI;
  let bend = toDeg(dir2 - shoulderA);
  bend = ((((bend + 180) % 360) + 360) % 360) - 180;
  return {shoulder: toDeg(shoulderA), elbow: bend};
};

// --- Time-driven action presets (seconds since the action began) -------------

const wave = (t: number, hz: number): number => Math.sin(t * hz * Math.PI * 2);
const STAND = POSES.stand;
const pose = (o: Partial<Pose>): Pose => ({...STAND, ...o});
const armL = (a: number, b: number): Partial<Pose> => ({shoulderL: -a, elbowL: -b});
const armR = (a: number, b: number): Partial<Pose> => ({shoulderR: a, elbowR: b});
const legL = (a: number, b = 0): Partial<Pose> => ({hipL: -a, kneeL: b});
const legR = (a: number, b = 0): Partial<Pose> => ({hipR: a, kneeR: b});
const aim = (
  side: -1 | 1,
  x: number,
  y: number,
  elbow?: 1 | -1,
  rig?: ActionRig,
  torso = 0,
): Partial<Pose> => {
  const r = reach(side, x, y, {
    elbow,
    proportions: rig?.proportions,
    build: rig?.build,
    torsoShape: rig?.torsoShape,
    tallness: rig?.tallness,
    torso,
  });
  return side === -1 ? {shoulderL: r.shoulder, elbowL: r.elbow} : {shoulderR: r.shoulder, elbowR: r.elbow};
};

const rigAnchors = (rig: ActionRig | undefined, torso = 0, head = 0, headY = 0) => {
  const sk = computeSkeleton(
    {...STAND, torso, head, headY},
    rig?.proportions ?? 'stick',
    rig?.build ?? 0,
    rig?.torsoShape ?? 'egg',
    rig?.tallness ?? 0,
  );
  const spec = PROPORTIONS[rig?.proportions ?? 'stick'];
  const torsoW = Math.abs(sk.shoulderR.x - sk.shoulderL.x) / 2;
  const hipW = Math.abs(sk.hipR.x - sk.hipL.x) / 2;
  return {sk, spec, torsoW, hipW};
};

export const ACTIONS = {
  // Weight-shift bobble: the floating head slowly rocks and bobs.
  idle: (t: number, _rig?: ActionRig) =>
    pose({
      torso: 0.6 * wave(t, 0.3),
      head: 2.4 * wave(t, 0.34),
      headY: 3.5 * Math.sin(t * Math.PI * 2 * 0.68 + 0.4),
    }),
  talk: (t: number, _rig?: ActionRig) => pose({...armR(30 + 8 * wave(t, 1.1), 72 + 18 * wave(t, 1.4)), turn: 0.25}),
  explain: (t: number, _rig?: ActionRig) =>
    pose({...armL(40 + 6 * wave(t, 0.9), 62), ...armR(40 - 6 * wave(t, 0.9), 62)}),
  present: (_t: number, _rig?: ActionRig) => pose({...armR(74, 28), torso: -3, turn: 0.35}),
  point: (_t: number, _rig?: ActionRig) => pose({...armR(94, -4), torso: 5, turn: 0.6, ...legR(13)}),
  pointUp: (_t: number, _rig?: ActionRig) => pose({...armR(122, 48), head: -4}),
  // Reference wave: forearm swings around vertical while the bobble head
  // settles with a damped spring rock.
  wave: (t: number, _rig?: ActionRig) =>
    pose({
      shoulderL: -43.5,
      elbowL: 47.7,
      shoulderR: 82.6 + 3 * wave(t, 1.1),
      elbowR: 84 + 20 * wave(t, 2.2),
      head: -2 + 4.5 * Math.exp(-t * 2.4) * Math.sin(t * 12),
      headY: 2 + 3 * Math.exp(-t * 2.4) * Math.cos(t * 12),
    }),
  shrug: (_t: number, _rig?: ActionRig) => pose({...armL(34, 80), ...armR(34, 80), head: 9, headY: 5}),
  think: (_t: number, rig?: ActionRig) => {
    const {sk, torsoW} = rigAnchors(rig, 0, 3, 0);
    return pose({
      ...aim(1, sk.head.x + sk.headR * 0.4, sk.head.y + sk.headR * 1.12, -1, rig, 0),
      ...aim(-1, sk.shoulderL.x - torsoW * 0.45, -sk.torsoLen * 0.12, undefined, rig, 0),
      head: 3,
      turn: 0.15,
    });
  },
  facepalm: (_t: number, rig?: ActionRig) => {
    const {sk, torsoW} = rigAnchors(rig, 3, 4, 4);
    return pose({
      ...aim(1, sk.head.x + sk.headR * 0.34, sk.head.y + sk.headR * 0.45, -1, rig, 3),
      ...aim(-1, sk.shoulderL.x - torsoW * 0.45, -sk.torsoLen * 0.12, undefined, rig, 3),
      head: 4,
      headY: 4,
      torso: 3,
    });
  },
  crossArms: (_t: number, rig?: ActionRig) => {
    const {sk, hipW} = rigAnchors(rig, 0, 0, 0);
    return pose({
      ...aim(1, -hipW * 0.65, -sk.torsoLen * 0.36, 1, rig, 0),
      ...aim(-1, hipW * 0.7, -sk.torsoLen * 0.3, -1, rig, 0),
    });
  },
  handsOnHips: (_t: number, rig?: ActionRig) => {
    const {sk, hipW} = rigAnchors(rig, 0, 0, 0);
    return pose({
      ...aim(1, hipW * 1.88, -sk.torsoLen * 0.35, 1, rig, 0),
      ...aim(-1, -hipW * 1.88, -sk.torsoLen * 0.35, -1, rig, 0),
      ...legL(8),
      ...legR(8),
    });
  },
  thumbsUp: (_t: number, _rig?: ActionRig) => pose({...armR(50, 80), turn: 0.2, head: 4}),
  hold: (_t: number, _rig?: ActionRig) => pose({...armR(34, 80), turn: 0.2}),
  celebrate: (t: number, _rig?: ActionRig) =>
    pose({
      ...armL(140 + 10 * wave(t, 2.2), 16),
      ...armR(140 - 10 * wave(t, 2.2), 16),
      lift: 30 * Math.abs(wave(t, 1.1)),
      ...legL(14),
      ...legR(14),
    }),
  dance: (t: number, _rig?: ActionRig) => {
    const k = wave(t, 1);
    return pose({
      ...armL(90 + 45 * k, 45),
      ...armR(90 - 45 * k, 45),
      ...legL(14, 30 * Math.max(0, k)),
      ...legR(14, 30 * Math.max(0, -k)),
      torso: 7 * k,
      head: -10 * k,
    });
  },
  sad: (_t: number, _rig?: ActionRig) =>
    pose({...armL(4, 0), ...armR(4, 0), head: 10, headY: 14, torso: 4, squash: 0.02}),
  angry: (t: number, _rig?: ActionRig) =>
    pose({...armL(36, 6), ...armR(36, 6), torso: 6, head: 1.2 * wave(t, 12), ...legL(14), ...legR(14)}),
  surprised: (_t: number, _rig?: ActionRig) =>
    pose({...armL(76, 48), ...armR(76, 48), torso: -7, squash: -0.05, ...legL(12), ...legR(12)}),
  scared: (t: number, rig?: ActionRig) => {
    const torso = -7 + 1.4 * wave(t, 11);
    const {sk} = rigAnchors(rig, torso, 0, 0);
    return pose({
      ...aim(1, sk.head.x + sk.headR * 0.72, sk.head.y + sk.headR * 0.96, 1, rig, torso),
      ...aim(-1, sk.head.x - sk.headR * 0.72, sk.head.y + sk.headR * 0.96, -1, rig, torso),
      torso,
      ...legL(16, 24),
      ...legR(16, 24),
    });
  },
};

export type ActionName = keyof typeof ACTIONS;

// --- Walk cycle used by the timeline (phase in radians; 2pi = two steps) -----

export const walkCycle = (base: Pose, phase: number, holding = false): Pose => {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const swing = 21;
  const armSwing = 18;
  return {
    ...base,
    torso: 4,
    head: 0,
    headY: Math.abs(s) * 2.5,
    turn: 0.4,
    hipL: s * swing - 2,
    kneeL: Math.max(0, c) * 44,
    hipR: -s * swing + 2,
    kneeR: Math.max(0, -c) * 44,
    shoulderL: -8 - s * armSwing,
    elbowL: 12 + Math.max(0, -s) * 14,
    shoulderR: holding ? base.shoulderR : 8 + s * armSwing,
    elbowR: holding ? base.elbowR : 12 + Math.max(0, s) * 14,
    lift: Math.abs(s) * 5,
    squash: 0,
    step: 1,
  };
};

// Walking pose as a function of frame. Period = frames per full step cycle.
export const walkPose = (
  frame: number,
  opts: {period?: number; lean?: number} = {},
): Pose => {
  const period = opts.period ?? 26;
  const phase = (frame / period) * Math.PI * 2;
  const swing = Math.sin(phase);
  return {
    torso: opts.lean ?? 4,
    head: 0,
    headY: Math.abs(swing) * 2.5,
    turn: 0.4,
    shoulderL: -swing * 18,
    shoulderR: swing * 18,
    elbowL: 14,
    elbowR: 14,
    hipL: swing * 21,
    hipR: -swing * 21,
    kneeL: Math.max(0, Math.sin(phase - 0.6)) * 40,
    kneeR: Math.max(0, Math.sin(phase + Math.PI - 0.6)) * 40,
    lift: Math.abs(swing) * 5,
    squash: 0,
    step: 1,
  };
};

