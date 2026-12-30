import type {CharacterProps} from '../kit/Character';
import {normalizeWrinkleLevel, type WrinkleLevel} from '../kit/character/Face';
import {COLORS} from '../kit/tokens';
import {ACTIONS, POSES, type ActionName, type Pose, type PoseName, type ProportionName, type RigOverrides} from '../kit/poses';
import {
  BROW_DESIGN_LIST,
  EYE_DESIGN_LIST,
  FACES,
  FACE_STYLE_LIST,
  FACE_STYLE_PRESETS,
  LIP_DESIGN_LIST,
  type BrowDesign,
  type EyeDesign,
  type FaceName,
  type FaceStyle,
  type LipDesign,
  type MouthShape,
} from '../kit/faces';
import {LOOKS, type Look, type LookName} from '../kit/looks';
import type {ExpressionName} from '../kit/StickFigureTypes';
import type {HairStyle} from '../kit/character/Hair';
import type {BeardStyle, EyewearStyle, HatStyle, NeckAccessory} from '../kit/character/Accessories';
import {DEFAULT_TORSO_D_STRENGTH, type Outfit, type TorsoContour, type TorsoShape, type TorsoTurn} from '../kit/character/Torso';
import {torsoTurnToClockHour, type ClockHour} from '../kit/character/angle';
import type {PropName} from '../kit/character/Limbs';
import {SKINS, tones, type SkinName} from '../kit/character/shading';

export type StudioView = 'stage' | 'turnaround' | 'lineup' | 'cast' | 'poses' | 'faces' | 'parts';
export type BackdropMode = 'backdrop' | 'paper' | 'cream' | 'dark' | 'transparent';
export type FaceMode = 'authored' | 'parametric';
export type PoseSource = 'pose' | 'action' | 'custom';
export type ArmFrontMode = 'auto' | 'none' | 'both' | 'left' | 'right';

export type GuideOptions = {
  skeleton: boolean;
  torsoShape: boolean;
  grid: boolean;
  safeBox: boolean;
};

export type SavedCharacterSlot = {
  id: string;
  name: string;
  state: CharacterState;
  updatedAt: number;
};

export type SavedPoseSlot = {
  id: string;
  name: string;
  pose: Pose;
  updatedAt: number;
};

export type LineupMember = {
  id: string;
  label: string;
  state: CharacterState;
  clockHour: ClockHour;
  flip: boolean;
};

export type CharacterState = {
  look: LookName;
  proportions: ProportionName;
  poseSource: PoseSource;
  poseKey: PoseName;
  actionKey: ActionName;
  customPose: Pose | null;
  faceMode: FaceMode;
  faceStyle: FaceStyle;
  eyeDesign: EyeDesign;
  browDesign: BrowDesign;
  lipDesign: LipDesign;
  expression: ExpressionName;
  facePreset: FaceName;
  mouthOverride: MouthShape | 'auto';
  turn: number;
  turnY: number;
  faceSqueeze: number;
  wrinkled: WrinkleLevel;
  build: number;
  torsoShape: TorsoShape;
  clockHour: ClockHour;
  torsoTurn: TorsoTurn;
  tallness: number;
  hair: HairStyle;
  hairColor: string;
  beard: BeardStyle;
  beardColor: string;
  hat: HatStyle;
  hatColor: string;
  glasses: boolean;
  eyewear: EyewearStyle;
  neck: NeckAccessory;
  neckColor: string;
  outfit: Outfit;
  garment: string;
  garmentDark: string;
  garmentLight: string;
  accent: string;
  skinTone: SkinName;
  prop: PropName;
  armFront: ArmFrontMode;
  bust: boolean;
  backView: boolean;
  flip: boolean;
  shadow: boolean;
  rig?: RigOverrides;
  torsoContour?: TorsoContour;
  torsoDStrength?: number;
  torsoAsym?: boolean;
};

export const LOOK_NAMES = Object.keys(LOOKS) as LookName[];
export const POSE_NAMES = Object.keys(POSES) as PoseName[];
export const ACTION_NAMES: ActionName[] = [
  'talk',
  'explain',
  'present',
  'point',
  'pointUp',
  'shrug',
  'think',
  'facepalm',
  'crossArms',
  'handsOnHips',
  'thumbsUp',
  'hold',
  'celebrate',
  'dance',
  'sad',
  'angry',
  'surprised',
  'scared',
  'idle',
  'wave',
];
export const EXPRESSION_NAMES: ExpressionName[] = [
  'neutral',
  'happy',
  'amused',
  'surprised',
  'thinking',
  'confused',
  'angry',
  'sad',
];
export const FACE_NAMES = Object.keys(FACES) as FaceName[];
export const FACE_STYLE_NAMES: FaceStyle[] = FACE_STYLE_LIST;
export const EYE_DESIGNS: EyeDesign[] = EYE_DESIGN_LIST;
export const BROW_DESIGNS: BrowDesign[] = BROW_DESIGN_LIST;
export const LIP_DESIGNS: LipDesign[] = LIP_DESIGN_LIST;
export {FACE_STYLE_PRESETS};
export const MOUTH_SHAPES: MouthShape[] = [
  'smile',
  'frown',
  'flat',
  'smirk',
  'wavy',
  'grin',
  'teeth',
  'open',
  'shout',
  'o',
  'oo',
  'ee',
  'fv',
];
export const BODY_SIZE_NAMES: ProportionName[] = ['small', 'stick', 'tall', 'athletic'];
export const EXTRA_PROPORTION_NAMES: ProportionName[] = [];
export const PROPORTION_NAMES: ProportionName[] = [...BODY_SIZE_NAMES, ...EXTRA_PROPORTION_NAMES];
export const HAIR_STYLES: HairStyle[] = [
  'swoop',
  'curly',
  'spiky',
  'short',
  'bun',
  'bob',
  'longBob',
  'ponytail',
  'balding',
  'combover',
  'receding',
  'einstein',
  'buzz',
  'sidePart',
  'slickBack',
  'executive',
  'lowBun',
  'friar',
  'spaceBuns',
  'afro',
  'braids',
  'pompadour',
  'sidePony',
  'halfUp',
  'none',
];
export const BEARD_STYLES: BeardStyle[] = ['none', 'stubble', 'mustache', 'goatee', 'full'];
export const HAT_STYLES: HatStyle[] = [
  'none',
  'beanie',
  'cap',
  'brim',
  'straw',
  'bucket',
  'beret',
  'headband',
  'crown',
  'wizard',
  'tophat',
  'cowboy',
  'chef',
  'bandanaCap',
];
export const EYEWEAR_STYLES: EyewearStyle[] = [
  'none',
  'round',
  'square',
  'shades',
  'visor',
  'heart',
  'star',
  'monocle',
  'eyepatch',
];
export const NECK_ACCESSORIES: NeckAccessory[] = [
  'none',
  'scarf',
  'bowtie',
  'necktie',
  'bandana',
  'headphones',
  'necklace',
  'medal',
  'camera',
  'lanyard',
  'backpack',
  'cape',
];
export const TORSO_SHAPES: TorsoShape[] = [
  'egg',
  'wedge',
  'plank',
  'taper',
  'capsule',
];
export const TORSO_TURNS: TorsoTurn[] = ['left', 'neutral', 'right', 'extremeLeft', 'extremeRight'];
export const OUTFIT_STYLES: Outfit[] = [
  'tshirt',
  'hoodie',
  'buttonUp',
  'polo',
  'sweater',
  'tankTop',
  'blazer',
  'zipJacket',
  'denimJacket',
  'flannel',
  'turtleneck',
  'dress',
  'zhongshan',
];
export const PROP_NAMES: PropName[] = ['none', 'phone', 'mug', 'pointer', 'paper'];
export const SKIN_NAMES = Object.keys(SKINS) as SkinName[];

export const HAIR_SWATCHES = [
  {label: 'Espresso', value: COLORS.hair},
  {label: 'Charcoal', value: '#2C2A33'},
  {label: 'Dark Brown', value: '#2B2622'},
  {label: 'Chestnut', value: COLORS.hairBrown},
  {label: 'Auburn', value: '#7A3A28'},
  {label: 'Copper', value: '#B86438'},
  {label: 'Honey', value: '#C99A3E'},
  {label: 'Silver', value: '#8F979B'},
  {label: 'Salt & Pepper', value: '#6E737A'},
  {label: 'Snow', value: '#D8DADF'},
];

export const GARMENT_SWATCHES = [
  {label: 'Terracotta', value: COLORS.sweater, dark: COLORS.sweaterDark, light: COLORS.sweaterLight},
  {label: 'Teal', value: COLORS.hoodie, dark: COLORS.hoodieDark, light: COLORS.hoodieLight},
  {label: 'Navy', value: COLORS.suit, dark: COLORS.suitDark, light: COLORS.suitLight},
  {label: 'Rose', value: '#A85C72', dark: '#7C3F52', light: '#C98094'},
  {label: 'Ochre', value: '#C99A3E', dark: '#96702A', light: '#E3BB6B'},
  {label: 'Slate', value: '#5B6B84', dark: '#3E4A5E', light: '#8192AD'},
  {label: 'Forest', value: '#3F6A4F', dark: '#294734', light: '#5F8D70'},
  {label: 'Crimson', value: COLORS.curtain, dark: COLORS.curtainDark, light: '#A64646'},
];

export const ACCENT_SWATCHES = [
  {label: 'Terracotta', value: COLORS.sweater},
  {label: 'Cream', value: COLORS.shirt},
  {label: 'Ochre', value: '#C99A3E'},
  {label: 'Teal', value: COLORS.hoodie},
  {label: 'Rose', value: '#7C3F52'},
  {label: 'Slate', value: '#3E4A5E'},
  {label: 'Ink', value: COLORS.ink},
];

export const HAT_SWATCHES = [
  {label: 'Terracotta', value: COLORS.sweater},
  {label: 'Rust', value: '#B5523B'},
  {label: 'Navy', value: COLORS.suit},
  {label: 'Teal', value: COLORS.hoodie},
  {label: 'Ochre', value: '#C99A3E'},
  {label: 'Rose', value: '#A85C72'},
  {label: 'Stone', value: COLORS.floor},
  {label: 'Ink', value: '#262326'},
];

export const BACKDROP_OPTIONS: {
  id: BackdropMode;
  label: string;
  bg: string;
  floor?: string;
  text: string;
  gridLine: string;
}[] = [
  {id: 'backdrop', label: 'Studio', bg: COLORS.backdrop, floor: COLORS.studioFloor, text: COLORS.ink, gridLine: 'rgba(14, 11, 13, 0.14)'},
  {id: 'paper', label: 'Paper', bg: COLORS.paper, floor: COLORS.hill, text: COLORS.ink, gridLine: 'rgba(14, 11, 13, 0.14)'},
  {id: 'cream', label: 'Cream', bg: COLORS.head, text: COLORS.ink, gridLine: 'rgba(14, 11, 13, 0.11)'},
  {id: 'dark', label: 'Dark', bg: '#1D1B1E', text: '#FAF2DC', gridLine: 'rgba(250, 242, 220, 0.14)'},
  {id: 'transparent', label: 'Alpha', bg: 'transparent', text: COLORS.ink, gridLine: 'rgba(14, 11, 13, 0.18)'},
];

export const normalizeFaceStyle = (raw?: string): FaceStyle => {
  if (!raw) return 'classic';
  if (raw === 'bold') return 'bushy';
  return (FACE_STYLE_NAMES as readonly string[]).includes(raw) ? (raw as FaceStyle) : 'classic';
};

export const applyLookDefaults = (
  lookName: LookName,
  current?: Partial<CharacterState>,
): CharacterState => {
  const lk: Look = LOOKS[lookName];
  const lkEyewear = lk.eyewear ?? (lk.glasses ? 'round' : 'none');
  const lkFaceStyle: FaceStyle = lk.faceStyle ?? 'classic';
  const lkFacePreset = FACE_STYLE_PRESETS[lkFaceStyle] ?? FACE_STYLE_PRESETS.classic;
  return {
    look: lookName,
    proportions: lk.proportions ?? current?.proportions ?? 'stick',
    poseSource: current?.poseSource ?? 'pose',
    poseKey: current?.poseKey ?? 'wave',
    actionKey: current?.actionKey ?? 'wave',
    customPose: current?.customPose ?? null,
    faceMode: current?.faceMode ?? 'authored',
    faceStyle: lkFaceStyle,
    eyeDesign: lkFacePreset.eyeDesign,
    browDesign: lkFacePreset.browDesign,
    lipDesign: lkFacePreset.lipDesign,
    expression: current?.expression ?? 'happy',
    facePreset: current?.facePreset ?? 'happy',
    mouthOverride: current?.mouthOverride ?? 'auto',
    turn: current?.turn ?? 0,
    turnY: current?.turnY ?? 0,
    faceSqueeze: current?.faceSqueeze ?? 1,
    wrinkled: normalizeWrinkleLevel(lk.wrinkled),
    build: lk.build ?? 0,
    torsoShape: lk.torsoShape ?? 'egg',
    clockHour: current?.clockHour ?? 6,
    torsoTurn: current?.torsoTurn ?? 'neutral',
    tallness: 0,
    hair: lk.hair,
    hairColor: lk.hairColor,
    beard: lk.beard ?? 'none',
    beardColor: lk.beardColor ?? 'auto',
    hat: lk.hat ?? 'none',
    hatColor: lk.hatColor ?? COLORS.sweater,
    glasses: lkEyewear !== 'none',
    eyewear: lkEyewear,
    neck: lk.neck ?? 'none',
    neckColor: lk.neckColor ?? lk.accent,
    outfit: lk.outfit,
    garment: lk.garment,
    garmentDark: lk.garmentDark,
    garmentLight: lk.garmentLight,
    accent: lk.accent,
    skinTone: lk.skinTone ?? 'porcelain',
    prop: current?.prop ?? 'none',
    armFront: current?.armFront ?? 'auto',
    bust: current?.bust ?? false,
    backView: current?.backView ?? false,
    flip: current?.flip ?? false,
    shadow: current?.shadow ?? true,
    rig: current?.rig,
    torsoContour: current?.torsoContour,
    torsoDStrength: current?.torsoDStrength ?? DEFAULT_TORSO_D_STRENGTH,
  };
};

export const INITIAL_STATE: CharacterState = applyLookDefaults('nova');

export const resolvePose = (
  s: Pick<CharacterState, 'poseSource' | 'poseKey' | 'actionKey'> &
    Partial<Pick<CharacterState, 'proportions' | 'build' | 'torsoShape' | 'tallness' | 'customPose'>>,
  actionTime = 0,
): Pose => {
  if (s.poseSource === 'custom' && s.customPose) {
    return s.customPose;
  }
  if (s.poseSource === 'action') {
    const fn = ACTIONS[s.actionKey] ?? ACTIONS.idle;
    return fn(actionTime, {
      proportions: s.proportions,
      build: s.build,
      torsoShape: s.torsoShape,
      tallness: s.tallness,
    });
  }
  return POSES[s.poseKey] ?? POSES.stand;
};

export const deriveGarmentTones = (hex: string) => {
  const t = tones(hex, 100);
  return {base: hex, dark: t.shade, light: t.light};
};

export const resolveEffectiveTorsoContour = (
  s: Pick<CharacterState, 'torsoContour' | 'torsoDStrength'>,
): TorsoContour | undefined => {
  const ds =
    typeof s.torsoDStrength === 'number' && Number.isFinite(s.torsoDStrength)
      ? Math.max(0, Math.min(1.6, s.torsoDStrength))
      : DEFAULT_TORSO_D_STRENGTH;
  const dsChanged = Math.abs(ds - DEFAULT_TORSO_D_STRENGTH) >= 0.01;
  if (!s.torsoContour && !dsChanged) return undefined;
  return {
    ...(s.torsoContour ?? {}),
    dStrength: ds,
  };
};

export const buildCharacterProps = (s: CharacterState, actionTime = 0): CharacterProps => {
  const pose = resolvePose(s, actionTime);
  return {
    look: s.look,
    pose,
    time: actionTime,
    proportions: s.proportions,
    expression: s.faceMode === 'authored' ? s.expression : undefined,
    face: s.faceMode === 'parametric' ? s.facePreset : undefined,
    faceStyle: s.faceStyle ?? 'classic',
    eyeDesign: s.eyeDesign ?? undefined,
    browDesign: s.browDesign ?? undefined,
    lipDesign: s.lipDesign ?? undefined,
    mouth: s.faceMode === 'parametric' && s.mouthOverride !== 'auto' ? s.mouthOverride : undefined,
    turn: s.turn,
    turnY: s.turnY ?? 0,
    faceSqueeze: s.faceSqueeze ?? 1,
    wrinkled: s.wrinkled,
    build: s.build,
    torsoShape: s.torsoShape,
    clockHour: s.clockHour ?? torsoTurnToClockHour(s.torsoTurn ?? 'neutral', Boolean(s.backView)),
    torsoTurn: s.torsoTurn ?? 'neutral',
    tallness: s.tallness,
    hair: s.hair,
    hairColor: s.hairColor,
    beard: s.beard ?? 'none',
    beardColor: s.beardColor && s.beardColor !== 'auto' ? s.beardColor : undefined,
    hat: s.hat,
    hatColor: s.hatColor,
    eyewear: s.eyewear,
    neck: s.neck,
    neckColor: s.neckColor,
    outfit: s.outfit,
    garment: s.garment,
    garmentDark: s.garmentDark,
    garmentLight: s.garmentLight,
    accent: s.accent,
    skinTone: s.skinTone,
    prop: s.prop,
    armFront: s.armFront,
    bust: s.bust,
    backView: s.backView ?? false,
    flip: s.flip,
    shadow: s.shadow,
    rig: s.rig,
    torsoContour: resolveEffectiveTorsoContour(s),
  };
};

export const formatLabel = (raw: string): string => {
  if (raw === 'tshirt') return 'T-Shirt';
  if (raw === 'buttonUp') return 'Button-Up';
  return raw
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
};
