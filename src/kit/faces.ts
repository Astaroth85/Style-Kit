// Parametric face layer (ported from the Claude kit and expressed in our
// house face vocabulary: dot/arc/round eyes, brows by angle, nose hook,
// freckles). Our 8 authored expressions in Face.tsx stay for hand-built
// scenes; this layer powers timeline presets, blending, lip-sync and blink.

export type EyeStyle = 'dot' | 'wide' | 'happy' | 'closed' | 'half' | 'wink';

export type EyeDesign =
  | 'classic'
  | 'smallDot'
  | 'tinyBead'
  | 'bigSclera'
  | 'giantAnime'
  | 'tallOval'
  | 'sleepy'
  | 'sharp'
  | 'tiredBag'
  | 'derpEye'
  | 'sketchDot'
  | 'squintMeme'
  | 'unhingedEye'
  | 'deadpan'
  | 'rageEye'
  | 'sideShift'
  | 'calmAlmond';

export type BrowDesign =
  | 'classic'
  | 'thin'
  | 'thick'
  | 'bushy'
  | 'flat'
  | 'highArch'
  | 'angled'
  | 'softRound'
  | 'weary'
  | 'scribble'
  | 'scratch'
  | 'uneven'
  | 'frantic'
  | 'flatSlump'
  | 'crushed'
  | 'worriedWobble'
  | 'composed'
  | 'none';

export type LipDesign =
  | 'classic'
  | 'small'
  | 'wide'
  | 'fullLips'
  | 'thin'
  | 'bold'
  | 'puckered'
  | 'crooked'
  | 'wobble'
  | 'sketchSmirk'
  | 'trollLine'
  | 'manicGrin'
  | 'flatLine'
  | 'gritTeeth'
  | 'nervousSmile'
  | 'gentleSmile';

export type FaceStyle =
  | 'classic'
  | 'minimal'
  | 'bigEyes'
  | 'tinyEyes'
  | 'cartoon'
  | 'bushy'
  | 'grumpy'
  | 'sharp'
  | 'doomer'
  | 'derp'
  | 'sketch'
  | 'smugMeme'
  | 'unhinged'
  | 'done'
  | 'rage'
  | 'awkward'
  | 'statesman';

export type MouthShape =
  | 'smile' | 'frown' | 'flat' | 'smirk' | 'wavy' | 'grin' | 'teeth'
  | 'open' | 'shout' | 'o' | 'oo' | 'ee' | 'fv';

export type FacePartSelection = {
  eyeDesign: EyeDesign;
  browDesign: BrowDesign;
  lipDesign: LipDesign;
};

export const EYE_DESIGN_LIST: EyeDesign[] = [
  'classic',
  'smallDot',
  'tinyBead',
  'bigSclera',
  'giantAnime',
  'tallOval',
  'sleepy',
  'sharp',
  'tiredBag',
  'derpEye',
  'sketchDot',
  'squintMeme',
  'unhingedEye',
  'deadpan',
  'rageEye',
  'sideShift',
  'calmAlmond',
];

export const BROW_DESIGN_LIST: BrowDesign[] = [
  'classic',
  'thin',
  'thick',
  'bushy',
  'flat',
  'highArch',
  'angled',
  'softRound',
  'weary',
  'scribble',
  'scratch',
  'uneven',
  'frantic',
  'flatSlump',
  'crushed',
  'worriedWobble',
  'composed',
  'none',
];

export const LIP_DESIGN_LIST: LipDesign[] = [
  'classic',
  'small',
  'wide',
  'fullLips',
  'thin',
  'bold',
  'puckered',
  'crooked',
  'wobble',
  'sketchSmirk',
  'trollLine',
  'manicGrin',
  'flatLine',
  'gritTeeth',
  'nervousSmile',
  'gentleSmile',
];

export const FACE_STYLE_PRESETS: Record<FaceStyle, FacePartSelection> = {
  classic: {eyeDesign: 'classic', browDesign: 'classic', lipDesign: 'classic'},
  minimal: {eyeDesign: 'smallDot', browDesign: 'thin', lipDesign: 'thin'},
  bigEyes: {eyeDesign: 'giantAnime', browDesign: 'softRound', lipDesign: 'small'},
  tinyEyes: {eyeDesign: 'tinyBead', browDesign: 'flat', lipDesign: 'small'},
  cartoon: {eyeDesign: 'bigSclera', browDesign: 'highArch', lipDesign: 'wide'},
  bushy: {eyeDesign: 'classic', browDesign: 'bushy', lipDesign: 'bold'},
  grumpy: {eyeDesign: 'sleepy', browDesign: 'thick', lipDesign: 'classic'},
  sharp: {eyeDesign: 'sharp', browDesign: 'angled', lipDesign: 'wide'},
  doomer: {eyeDesign: 'tiredBag', browDesign: 'weary', lipDesign: 'crooked'},
  derp: {eyeDesign: 'derpEye', browDesign: 'scribble', lipDesign: 'wobble'},
  sketch: {eyeDesign: 'sketchDot', browDesign: 'scratch', lipDesign: 'sketchSmirk'},
  smugMeme: {eyeDesign: 'squintMeme', browDesign: 'uneven', lipDesign: 'trollLine'},
  unhinged: {eyeDesign: 'unhingedEye', browDesign: 'frantic', lipDesign: 'manicGrin'},
  done: {eyeDesign: 'deadpan', browDesign: 'flatSlump', lipDesign: 'flatLine'},
  rage: {eyeDesign: 'rageEye', browDesign: 'crushed', lipDesign: 'gritTeeth'},
  awkward: {eyeDesign: 'sideShift', browDesign: 'worriedWobble', lipDesign: 'nervousSmile'},
  statesman: {eyeDesign: 'calmAlmond', browDesign: 'composed', lipDesign: 'gentleSmile'},
};

export const FACE_STYLE_LIST: FaceStyle[] = [
  'classic',
  'minimal',
  'bigEyes',
  'tinyEyes',
  'cartoon',
  'bushy',
  'grumpy',
  'sharp',
  'doomer',
  'derp',
  'sketch',
  'smugMeme',
  'unhinged',
  'done',
  'rage',
  'awkward',
  'statesman',
];

export const resolveFaceParts = (
  faceStyle?: FaceStyle,
  eyeDesign?: EyeDesign,
  browDesign?: BrowDesign,
  lipDesign?: LipDesign,
): FacePartSelection => {
  const base = FACE_STYLE_PRESETS[faceStyle ?? 'classic'] ?? FACE_STYLE_PRESETS.classic;
  return {
    eyeDesign: eyeDesign ?? base.eyeDesign,
    browDesign: browDesign ?? base.browDesign,
    lipDesign: lipDesign ?? base.lipDesign,
  };
};

// Legacy spacing/stroke lookup kept for quick access.
export const EYE_DESIGN_METRICS: Record<EyeDesign, {eyeX: number; eyeYOffset: number; arcW: number; arcStroke: number}> = {
  classic: {eyeX: 48, eyeYOffset: 0, arcW: 16, arcStroke: 7.5},
  smallDot: {eyeX: 44, eyeYOffset: 0, arcW: 12, arcStroke: 5.5},
  tinyBead: {eyeX: 38, eyeYOffset: 2, arcW: 9.5, arcStroke: 4.5},
  bigSclera: {eyeX: 45, eyeYOffset: -2, arcW: 19, arcStroke: 8.5},
  giantAnime: {eyeX: 50, eyeYOffset: 2, arcW: 18, arcStroke: 8},
  tallOval: {eyeX: 42, eyeYOffset: -2, arcW: 15, arcStroke: 7},
  sleepy: {eyeX: 48, eyeYOffset: 2, arcW: 16, arcStroke: 7.5},
  sharp: {eyeX: 48, eyeYOffset: 0, arcW: 17, arcStroke: 7.5},
  tiredBag: {eyeX: 46, eyeYOffset: 2, arcW: 17, arcStroke: 5.5},
  derpEye: {eyeX: 46, eyeYOffset: 0, arcW: 16, arcStroke: 5.5},
  sketchDot: {eyeX: 47, eyeYOffset: 0, arcW: 16, arcStroke: 5.8},
  squintMeme: {eyeX: 46, eyeYOffset: 2, arcW: 18, arcStroke: 6.2},
  unhingedEye: {eyeX: 46, eyeYOffset: -2, arcW: 20, arcStroke: 5.5},
  deadpan: {eyeX: 47, eyeYOffset: 3, arcW: 17, arcStroke: 6},
  rageEye: {eyeX: 46, eyeYOffset: 1, arcW: 18, arcStroke: 6.5},
  sideShift: {eyeX: 46, eyeYOffset: 0, arcW: 16, arcStroke: 5.2},
  calmAlmond: {eyeX: 48, eyeYOffset: 1, arcW: 16, arcStroke: 6.4},
};

export const LIP_DESIGN_METRICS: Record<LipDesign, {scaleX: number; scaleY: number; yOffset: number; strokeW: number}> = {
  classic: {scaleX: 1, scaleY: 1, yOffset: 0, strokeW: 6},
  small: {scaleX: 0.68, scaleY: 0.72, yOffset: -3, strokeW: 5},
  wide: {scaleX: 1.34, scaleY: 0.96, yOffset: 1, strokeW: 6},
  fullLips: {scaleX: 1.12, scaleY: 1.12, yOffset: 1, strokeW: 5},
  thin: {scaleX: 0.94, scaleY: 0.92, yOffset: 0, strokeW: 3.4},
  bold: {scaleX: 1.16, scaleY: 1.12, yOffset: 2, strokeW: 9.5},
  puckered: {scaleX: 0.56, scaleY: 1.04, yOffset: -2, strokeW: 5.5},
  crooked: {scaleX: 1.05, scaleY: 1, yOffset: 2, strokeW: 4.2},
  wobble: {scaleX: 1.1, scaleY: 1, yOffset: 1, strokeW: 4.5},
  sketchSmirk: {scaleX: 1.08, scaleY: 1, yOffset: 0, strokeW: 4.2},
  trollLine: {scaleX: 1.24, scaleY: 1, yOffset: 2, strokeW: 4.8},
  manicGrin: {scaleX: 1.12, scaleY: 1.04, yOffset: 4, strokeW: 4.2},
  flatLine: {scaleX: 1, scaleY: 1, yOffset: 2, strokeW: 4.4},
  gritTeeth: {scaleX: 1.08, scaleY: 1, yOffset: 3, strokeW: 4.5},
  nervousSmile: {scaleX: 1.14, scaleY: 1, yOffset: 2, strokeW: 4.0},
  gentleSmile: {scaleX: 1.04, scaleY: 1, yOffset: 1, strokeW: 4.6},
};

export type FaceState = {
  eyes: EyeStyle;
  open: number;
  gazeX: number;
  gazeY: number;
  browY: number;
  browL: number;
  browR: number; // + = angry, - = worried
  mouth: MouthShape;
  mouthScale: number;
  tears: number;
  sweat: number;
  anger: number;
};

const BASE: FaceState = {
  eyes: 'dot', open: 1, gazeX: 0, gazeY: 0, browY: 0, browL: 0, browR: 0,
  mouth: 'smile', mouthScale: 1, tears: 0, sweat: 0, anger: 0,
};
const face = (o: Partial<FaceState>): FaceState => ({...BASE, ...o});

// 8 house expressions (same names as Face.tsx, tuned for the parametric
// renderer) + 9 extra preset faces from the ported library.
export const FACES = {
  neutral: face({mouth: 'flat'}),
  happy: face({eyes: 'happy', browY: -3, mouth: 'smile'}),
  amused: face({eyes: 'dot', browL: -6, browR: -14, mouth: 'smirk', mouthScale: 0.95}),
  surprised: face({eyes: 'wide', browY: -10, mouth: 'o', mouthScale: 1.3}),
  thinking: face({eyes: 'dot', browL: 0, browR: -16, gazeX: 0.6, gazeY: -0.8, mouth: 'flat'}),
  confused: face({eyes: 'dot', browL: -14, browR: 12, mouth: 'wavy', gazeX: 0.35, gazeY: -0.25, sweat: 1}),
  angry: face({eyes: 'dot', browL: 20, browR: 20, browY: 6, mouth: 'frown', anger: 1}),
  sad: face({eyes: 'dot', browL: -16, browR: -16, gazeY: 0.5, mouth: 'frown', tears: 1}),
  laugh: face({eyes: 'happy', mouth: 'grin', browY: -7}),
  cry: face({eyes: 'closed', browL: -22, browR: -22, mouth: 'wavy', tears: 1}),
  scared: face({eyes: 'wide', browL: -18, browR: -18, browY: -6, mouth: 'wavy', sweat: 1}),
  smug: face({eyes: 'half', browL: 10, browR: -12, mouth: 'smirk'}),
  suspicious: face({eyes: 'half', browY: 6, browL: 12, browR: 12, mouth: 'flat', gazeX: 0.8}),
  sleepy: face({eyes: 'half', open: 0.45, mouth: 'o', mouthScale: 0.7, browY: 4}),
  wink: face({eyes: 'wink', mouth: 'grin', mouthScale: 0.85}),
  shy: face({browL: -10, browR: -10, mouth: 'wavy', gazeX: -0.55, gazeY: 0.6}),
  determined: face({browL: 15, browR: 15, browY: 3, mouth: 'smirk'}),
} satisfies Record<string, FaceState>;

export type FaceName = keyof typeof FACES;

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export const mixFace = (p: FaceState, q: FaceState, t: number): FaceState => ({
  eyes: t < 0.5 ? p.eyes : q.eyes,
  mouth: t < 0.5 ? p.mouth : q.mouth,
  open: mix(p.open, q.open, t),
  gazeX: mix(p.gazeX, q.gazeX, t),
  gazeY: mix(p.gazeY, q.gazeY, t),
  browY: mix(p.browY, q.browY, t),
  browL: mix(p.browL, q.browL, t),
  browR: mix(p.browR, q.browR, t),
  mouthScale: mix(p.mouthScale, q.mouthScale, t),
  tears: mix(p.tears, q.tears, t),
  sweat: mix(p.sweat, q.sweat, t),
  anger: mix(p.anger, q.anger, t),
});
