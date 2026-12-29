// Unified public entry point for the Bobblehead character kit.
// Import components, presets, animation helpers, angle/shading utilities,
// tokens, and TypeScript types from a single path: `import { ... } from './src/kit'`.

export {
  Character,
  CharacterFigure,
  CHARACTER_BOX,
  BUST_VIEWBOX,
  computeFigureRig,
  type CharacterProps,
  type FigureProps,
} from './Character';

export {LOOKS, type Look, type LookName} from './looks';

export {
  POSES,
  ACTIONS,
  PROPORTIONS,
  DEFAULT_RIG,
  HEAD_RADIUS,
  TORSO_LEN,
  clampRigOverrides,
  isRigDefault,
  lerp,
  lerpPose,
  mixPose,
  computeSkeleton,
  reach,
  walkCycle,
  walkPose,
  type Pose,
  type PoseName,
  type ActionName,
  type ActionRig,
  type ProportionName,
  type Proportions,
  type RigOverrides,
  type Pt,
  type Skeleton,
  type ReachOpts,
} from './poses';

export {
  FACES,
  FACE_STYLE_PRESETS,
  FACE_STYLE_LIST,
  EYE_DESIGN_LIST,
  BROW_DESIGN_LIST,
  LIP_DESIGN_LIST,
  EYE_DESIGN_METRICS,
  LIP_DESIGN_METRICS,
  resolveFaceParts,
  mixFace,
  type FaceState,
  type FaceName,
  type FaceStyle,
  type EyeStyle,
  type EyeDesign,
  type BrowDesign,
  type LipDesign,
  type MouthShape,
  type FacePartSelection,
} from './faces';

export type {ExpressionName} from './StickFigureTypes';

export {COLORS, TYPE, STROKE, SCENE, type ColorName} from './tokens';

export {
  CLOCK_HOURS,
  ANGLE_SPECS,
  FACE_BASE_SCALE,
  getAngleSpec,
  isClockHour,
  torsoTurnToClockHour,
  computeFaceTurnTransform,
  computeProfileTiltTransform,
  sphereSideTransform,
  computeBodyTurn,
  computeBody3DMetrics,
  type ClockHour,
  type AngleView,
  type AngleSpec,
  type FaceTurnTransform,
  type Body3DMetrics,
} from './character/angle';

export {
  SKINS,
  clampTurn,
  isValidHex,
  sanitizeHex,
  mixHex,
  tones,
  skinTones,
  type SkinName,
  type ToneSet,
} from './character/shading';

export {
  Torso,
  DEFAULT_TORSO_D_STRENGTH,
  torsoTurnValue,
  getTorsoNeckGeometry,
  getTorsoHalfWidthsAtY,
  getBaseTorsoContour,
  clampTorsoContour,
  resolveTorsoContour,
  isTorsoContourDefault,
  getTorsoContourGuides,
  type Outfit,
  type TorsoShape,
  type TorsoTurn,
  type TorsoContour,
  type TorsoProps,
} from './character/Torso';

export {
  Hair,
  HairBack,
  HairBackView,
  HairProfileView,
  type HairStyle,
} from './character/Hair';

export {
  Face,
  Wrinkles,
  normalizeWrinkleLevel,
  StyledDotEye,
  StyledBrow,
  LipUnderlay,
  MemeMouth,
  isMemeLip,
  type WrinkleLevel,
} from './character/Face';

export {ParamFace, type ParamFaceProps} from './character/ParamFace';

export {Head, HEAD_D, headClipPath, type HeadProps} from './character/Head';

export {Arm, Leg, type PropName} from './character/Limbs';

export {
  Hat,
  Eyewear,
  HeadAccessory,
  TorsoAccessoryBack,
  TorsoAccessory,
  Beard,
  type HatStyle,
  type EyewearStyle,
  type NeckAccessory,
  type BeardStyle,
  type TorsoAccessoryProps,
} from './character/Accessories';
