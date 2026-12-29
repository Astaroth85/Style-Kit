import type {Pose} from '../kit/poses';
import type {MouthShape} from '../kit/faces';
import {CLOCK_HOURS, getAngleSpec} from '../kit/character/angle';
import {tones} from '../kit/character/shading';
import {
  ACTION_NAMES,
  BEARD_STYLES,
  BROW_DESIGNS,
  EXPRESSION_NAMES,
  EYE_DESIGNS,
  EYEWEAR_STYLES,
  FACE_NAMES,
  FACE_STYLE_NAMES,
  FACE_STYLE_PRESETS,
  HAIR_STYLES,
  HAIR_SWATCHES,
  HAT_STYLES,
  LIP_DESIGNS,
  NECK_ACCESSORIES,
  OUTFIT_STYLES,
  POSE_NAMES,
  PROP_NAMES,
  PROPORTION_NAMES,
  SKIN_NAMES,
  TORSO_SHAPES,
  deriveGarmentTones,
  type CharacterState,
} from './types';

/* ------------------------------------------------------------------ */
/*  Feature 1: Custom Pose Editor helpers                              */
/* ------------------------------------------------------------------ */

export type PoseJointKey =
  | 'torso'
  | 'head'
  | 'headY'
  | 'shoulderL'
  | 'elbowL'
  | 'shoulderR'
  | 'elbowR'
  | 'hipL'
  | 'kneeL'
  | 'hipR'
  | 'kneeR'
  | 'lift'
  | 'squash';

export type PoseJointField = {
  key: PoseJointKey;
  label: string;
  group: 'core' | 'arms' | 'legs' | 'feel';
  min: number;
  max: number;
  step: number;
  unit: string;
};

export const POSE_JOINT_FIELDS: readonly PoseJointField[] = [
  {key: 'torso', label: 'Torso Lean', group: 'core', min: -45, max: 45, step: 1, unit: '°'},
  {key: 'head', label: 'Head Tilt', group: 'core', min: -40, max: 40, step: 1, unit: '°'},
  {key: 'headY', label: 'Head Drop', group: 'core', min: -20, max: 24, step: 1, unit: 'px'},
  {key: 'shoulderL', label: 'L Shoulder', group: 'arms', min: -175, max: 175, step: 1, unit: '°'},
  {key: 'elbowL', label: 'L Elbow', group: 'arms', min: -155, max: 155, step: 1, unit: '°'},
  {key: 'shoulderR', label: 'R Shoulder', group: 'arms', min: -175, max: 175, step: 1, unit: '°'},
  {key: 'elbowR', label: 'R Elbow', group: 'arms', min: -155, max: 155, step: 1, unit: '°'},
  {key: 'hipL', label: 'L Hip', group: 'legs', min: -80, max: 80, step: 1, unit: '°'},
  {key: 'kneeL', label: 'L Knee', group: 'legs', min: -110, max: 110, step: 1, unit: '°'},
  {key: 'hipR', label: 'R Hip', group: 'legs', min: -80, max: 80, step: 1, unit: '°'},
  {key: 'kneeR', label: 'R Knee', group: 'legs', min: -110, max: 110, step: 1, unit: '°'},
  {key: 'lift', label: 'Jump Lift', group: 'feel', min: 0, max: 80, step: 1, unit: 'px'},
  {key: 'squash', label: 'Squash / Stretch', group: 'feel', min: -0.2, max: 0.2, step: 0.01, unit: ''},
];

const clampPoseNum = (val: unknown, min: number, max: number, fallback: number): number =>
  typeof val === 'number' && Number.isFinite(val) ? Math.max(min, Math.min(max, val)) : fallback;

export const sanitizePose = (raw: unknown, fallback: Pose): Pose => {
  if (!raw || typeof raw !== 'object') return {...fallback};
  const r = raw as Partial<Record<keyof Pose, unknown>>;
  return {
    torso: clampPoseNum(r.torso, -60, 60, fallback.torso),
    head: clampPoseNum(r.head, -60, 60, fallback.head),
    shoulderL: clampPoseNum(r.shoulderL, -180, 180, fallback.shoulderL),
    shoulderR: clampPoseNum(r.shoulderR, -180, 180, fallback.shoulderR),
    elbowL: clampPoseNum(r.elbowL, -165, 165, fallback.elbowL),
    elbowR: clampPoseNum(r.elbowR, -165, 165, fallback.elbowR),
    hipL: clampPoseNum(r.hipL, -110, 110, fallback.hipL),
    hipR: clampPoseNum(r.hipR, -110, 110, fallback.hipR),
    kneeL: clampPoseNum(r.kneeL, -135, 135, fallback.kneeL),
    kneeR: clampPoseNum(r.kneeR, -135, 135, fallback.kneeR),
    headY: clampPoseNum(r.headY, -28, 28, fallback.headY ?? 0),
    turn: clampPoseNum(r.turn, -1, 1, fallback.turn ?? 0),
    lift: clampPoseNum(r.lift, 0, 120, fallback.lift ?? 0),
    squash: clampPoseNum(r.squash, -0.3, 0.3, fallback.squash ?? 0),
    step: r.step === 1 ? 1 : 0,
  };
};

export const mirrorPose = (pose: Pose): Pose => ({
  ...pose,
  torso: -pose.torso,
  head: -pose.head,
  shoulderL: -pose.shoulderR,
  shoulderR: -pose.shoulderL,
  elbowL: -pose.elbowR,
  elbowR: -pose.elbowL,
  hipL: -pose.hipR,
  hipR: -pose.hipL,
  kneeL: -pose.kneeR,
  kneeR: -pose.kneeL,
  turn: pose.turn ? -pose.turn : 0,
});

/* ------------------------------------------------------------------ */
/*  Feature 8: Curated Color Palettes                                  */
/* ------------------------------------------------------------------ */

export type ColorPalette = {
  id: string;
  label: string;
  garment: string;
  accent: string;
  hatColor: string;
  neckColor: string;
};

export const COLOR_PALETTES: readonly ColorPalette[] = [
  {
    id: 'editorial',
    label: 'Terracotta',
    garment: '#D35230',
    accent: '#FAF2DC',
    hatColor: '#283947',
    neckColor: '#EBC85A',
  },
  {
    id: 'harbor',
    label: 'Harbor',
    garment: '#2F6F73',
    accent: '#EBC85A',
    hatColor: '#D35230',
    neckColor: '#D35230',
  },
  {
    id: 'matcha',
    label: 'Matcha',
    garment: '#4F7755',
    accent: '#FAF2DC',
    hatColor: '#3A4A3B',
    neckColor: '#C99A3E',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    garment: '#2E3B59',
    accent: '#D35230',
    hatColor: '#445473',
    neckColor: '#D35230',
  },
  {
    id: 'citrus',
    label: 'Citrus',
    garment: '#D69A32',
    accent: '#2E3B59',
    hatColor: '#2F6F73',
    neckColor: '#2E3B59',
  },
  {
    id: 'berry',
    label: 'Berry',
    garment: '#8E4A5C',
    accent: '#EED9C4',
    hatColor: '#3E2B38',
    neckColor: '#C99A3E',
  },
  {
    id: 'mono',
    label: 'Graphite',
    garment: '#4B4E56',
    accent: '#D35230',
    hatColor: '#23252A',
    neckColor: '#D35230',
  },
  {
    id: 'desert',
    label: 'Clay',
    garment: '#B86A4B',
    accent: '#3F6A4F',
    hatColor: '#6E503E',
    neckColor: '#3F6A4F',
  },
];

export const applyPalettePatch = (palette: ColorPalette): Partial<CharacterState> => {
  const g = deriveGarmentTones(palette.garment);
  return {
    garment: g.base,
    garmentDark: g.dark,
    garmentLight: g.light,
    accent: palette.accent,
    hatColor: palette.hatColor,
    neckColor: palette.neckColor,
  };
};

/* ------------------------------------------------------------------ */
/*  Feature 6: Smart Randomizer with Category Locks                    */
/* ------------------------------------------------------------------ */

export type RandomizeCategory = 'face' | 'body' | 'angle' | 'outfit' | 'hairHat' | 'colors';

export type RandomizeLocks = Record<RandomizeCategory, boolean>;

export const RANDOMIZE_CATEGORY_META: readonly {id: RandomizeCategory; label: string}[] = [
  {id: 'face', label: 'Face'},
  {id: 'body', label: 'Body'},
  {id: 'angle', label: 'Angle'},
  {id: 'outfit', label: 'Outfit'},
  {id: 'hairHat', label: 'Hair/Hat'},
  {id: 'colors', label: 'Colors'},
];

const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randRange = (min: number, max: number, step: number): number => {
  const steps = Math.round((max - min) / step);
  return Math.round((min + Math.floor(Math.random() * (steps + 1)) * step) * 100) / 100;
};

export const randomizeCharacter = (
  current: CharacterState,
  locks: RandomizeLocks,
): Partial<CharacterState> => {
  const patch: Partial<CharacterState> = {};

  if (!locks.face) {
    const faceStyle = pick(FACE_STYLE_NAMES);
    const preset = FACE_STYLE_PRESETS[faceStyle] ?? FACE_STYLE_PRESETS.classic;
    const useParam = Math.random() < 0.35;
    patch.faceMode = useParam ? 'parametric' : 'authored';
    patch.faceStyle = faceStyle;
    patch.eyeDesign = Math.random() < 0.45 ? pick(EYE_DESIGNS) : preset.eyeDesign;
    patch.browDesign = Math.random() < 0.45 ? pick(BROW_DESIGNS) : preset.browDesign;
    patch.lipDesign = Math.random() < 0.45 ? pick(LIP_DESIGNS) : preset.lipDesign;
    patch.expression = pick(EXPRESSION_NAMES);
    patch.facePreset = pick(FACE_NAMES);
    patch.mouthOverride = 'auto';
    patch.wrinkled = Math.random() < 0.24 ? (pick([1, 2, 3]) as 1 | 2 | 3) : 0;
  }

  if (!locks.body) {
    patch.proportions = pick(PROPORTION_NAMES);
    patch.torsoShape = pick(TORSO_SHAPES);
    patch.build = 0;
    patch.tallness = 0;
    const useAction = Math.random() < 0.25;
    patch.poseSource = useAction ? 'action' : 'pose';
    patch.poseKey = pick(POSE_NAMES);
    patch.actionKey = pick(ACTION_NAMES);
    patch.customPose = null;
  }

  if (!locks.angle) {
    const hour = pick(CLOCK_HOURS);
    const spec = getAngleSpec(hour);
    patch.clockHour = hour;
    patch.torsoTurn = spec.torsoTurn;
    patch.backView = spec.backView;
    patch.armFront = 'auto';
    patch.flip = Math.random() < 0.25;
    patch.turn = hour === 6 ? randRange(-0.6, 0.6, 0.05) : 0;
    patch.turnY = randRange(-0.35, 0.35, 0.05);
  }

  if (!locks.outfit) {
    patch.outfit = pick(OUTFIT_STYLES);
    patch.neck = Math.random() < 0.45 ? pick(NECK_ACCESSORIES) : 'none';
    patch.prop = Math.random() < 0.35 ? pick(PROP_NAMES) : 'none';
  }

  if (!locks.hairHat) {
    patch.hair = pick(HAIR_STYLES);
    patch.beard = Math.random() < 0.35 ? pick(BEARD_STYLES) : 'none';
    patch.hat = Math.random() < 0.42 ? pick(HAT_STYLES) : 'none';
    const eyewear = Math.random() < 0.38 ? pick(EYEWEAR_STYLES) : 'none';
    patch.eyewear = eyewear;
    patch.glasses = eyewear !== 'none';
  }

  if (!locks.colors) {
    const pal = pick(COLOR_PALETTES);
    Object.assign(patch, applyPalettePatch(pal));
    patch.skinTone = pick(SKIN_NAMES);
    patch.hairColor = pick(HAIR_SWATCHES).value;
    patch.beardColor = 'auto';
    // Keep tones harmonious if garment already locked
    if (locks.outfit && current.outfit === 'blazer') {
      const darkSuit = tones(pal.garment, 110);
      patch.garmentDark = darkSuit.shade;
      patch.garmentLight = darkSuit.light;
    }
  }

  return patch;
};

/* ------------------------------------------------------------------ */
/*  Feature 7: Idle Life (Blink + Breath) & Lip-Sync Viseme Sequencer  */
/* ------------------------------------------------------------------ */

export type IdleFrame = {
  blink: boolean;
  breathLift: number;
  breathSquash: number;
  headTilt: number;
};

export const computeIdleFrame = (timeSec: number): IdleFrame => {
  // Natural double-varied blink cadence (~3.4s cycle, 0.14s closed)
  const period = 3.4;
  const phase = ((timeSec % period) + period) % period;
  const blink = (phase > 2.75 && phase < 2.89) || (phase > 3.04 && phase < 3.16 && Math.floor(timeSec / period) % 3 === 1);
  // Slow soft breathing curve
  const wave = Math.sin(timeSec * Math.PI * 0.9);
  return {
    blink,
    breathLift: wave * 1.6,
    breathSquash: wave * 0.012,
    headTilt: Math.sin(timeSec * Math.PI * 0.45) * 1.1,
  };
};

export type VisemeFrame = {
  shape: MouthShape;
  label: string;
  start: number;
  end: number;
};

export const textToVisemes = (text: string): {frames: VisemeFrame[]; totalDuration: number} => {
  const clean = text.trim();
  if (!clean) {
    return {
      frames: [{shape: 'smile', label: 'rest', start: 0, end: 0.4}],
      totalDuration: 0.4,
    };
  }

  const frames: VisemeFrame[] = [];
  let cursor = 0;

  const push = (shape: MouthShape, label: string, duration: number) => {
    const prev = frames[frames.length - 1];
    if (prev && prev.shape === shape && label === 'rest') {
      prev.end += duration;
      cursor = prev.end;
      return;
    }
    frames.push({shape, label, start: cursor, end: cursor + duration});
    cursor += duration;
  };

  const lower = clean.toLowerCase();
  let i = 0;
  while (i < lower.length) {
    const ch = lower[i];
    const next = lower[i + 1] ?? '';
    const pair = ch + next;

    if (/\s/.test(ch)) {
      push('flat', '…', 0.11);
      i += 1;
      continue;
    }
    if (ch === ',' || ch === ';') {
      push('smile', ',', 0.18);
      i += 1;
      continue;
    }
    if (ch === '!') {
      push('shout', '!', 0.2);
      i += 1;
      continue;
    }
    if (ch === '.' || ch === '?') {
      push('flat', ch, 0.26);
      i += 1;
      continue;
    }
    if (pair === 'oo' || pair === 'ou' || pair === 'ow') {
      push('oo', pair, 0.16);
      i += 2;
      continue;
    }
    if (pair === 'ee' || pair === 'ea' || pair === 'ie') {
      push('ee', pair, 0.15);
      i += 2;
      continue;
    }
    if (pair === 'th' || pair === 'sh' || pair === 'ch') {
      push('teeth', pair, 0.12);
      i += 2;
      continue;
    }
    if (pair === 'oh' || pair === 'oa') {
      push('o', pair, 0.16);
      i += 2;
      continue;
    }

    if (ch === 'a' || ch === 'h') {
      push('open', ch, 0.13);
    } else if (ch === 'e' || ch === 'i' || ch === 'y') {
      push('ee', ch, 0.12);
    } else if (ch === 'o') {
      push('o', ch, 0.13);
    } else if (ch === 'u' || ch === 'w' || ch === 'q') {
      push('oo', ch, 0.13);
    } else if (ch === 'f' || ch === 'v') {
      push('fv', ch, 0.11);
    } else if (ch === 'm' || ch === 'b' || ch === 'p') {
      push('flat', ch, 0.1);
    } else if (/[cdgjklnrstxz]/.test(ch)) {
      push('teeth', ch, 0.095);
    }
    i += 1;
  }

  push('smile', 'rest', 0.25);
  return {frames, totalDuration: cursor};
};

export const getVisemeAt = (frames: readonly VisemeFrame[], timeSec: number): VisemeFrame => {
  for (const frame of frames) {
    if (timeSec >= frame.start && timeSec < frame.end) return frame;
  }
  return frames[frames.length - 1] ?? {shape: 'smile', label: 'rest', start: 0, end: 0.25};
};
