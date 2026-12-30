import {useId, type FC} from 'react';
import {COLORS, STROKE} from '../tokens';
import {mixHex, tones} from './shading';

// Hair module — completely redesigned sculpted silhouettes built natively for
// the wide earless circular head (HEAD_D: center (0, -12), radius 119; x in
// [-119..119], y in [-131..107]).
//
// Visual craft rules across all 14 styles (plus 'none'):
// - Two-tone color-shifted cel shading (never muddy flat black) swinging away
//   from the head turn direction on front views, majority-back on rear views.
// - Glossy curved crown sheen capsule(s) tuned per style.
// - Soft hairline cast shadow beneath the bangs onto the forehead.
// - Integrated color-aware interior flow/curl/part lines (rounded caps/joins).
// - Uniform bold STROKE.outline ALWAYS drawn LAST so shading never thins ink.

export type HairStyle =
  | 'none'
  | 'swoop'
  | 'curly'
  | 'spiky'
  | 'short'
  | 'bun'
  | 'bob'
  | 'ponytail'
  | 'balding'
  | 'combover'
  | 'receding'
  | 'einstein'
  | 'buzz'
  | 'sidePart'
  | 'slickBack'
  | 'executive'
  | 'lowBun'
  | 'friar'
  | 'spaceBuns'
  | 'afro'
  | 'braids'
  | 'pompadour'
  | 'sidePony'
  | 'halfUp'
  | 'longBob';

type HairProps = {
  style?: HairStyle;
  cx?: number;
  cy?: number;
  r?: number;
  color?: string;
  dark?: string;
  light?: string;
  ink?: string;
  /** Head look direction (-1..1): shadow swings to the opposite side. */
  turn?: number;
  /** Vertical head look direction (-1 = up, +1 = down): subtle parallax tilt. */
  turnY?: number;
  /** Extra cel-shadow depth for profile/rear clock angles (0..0.15). */
  shadowBoost?: number;
};

// ─────────────────────────────────────────────────────────────────────────────
// Derived hair palette helper (vibrant cel shadow, deep recess, glossy sheen,
// and integrated flow-line ink that reads cleanly on Snow, Silver, AND Espresso).
// ─────────────────────────────────────────────────────────────────────────────
const deriveHairPalette = (color: string, ink: string, lightOverride?: string, darkOverride?: string) => {
  const tone = tones(color, 112);
  const shade = darkOverride ?? mixHex(tone.shade, '#1E1624', 0.24);
  const deep = mixHex(shade, '#140E1A', 0.34);
  const shine = lightOverride ?? tone.shine ?? mixHex(color, '#FFFFFF', 0.44);
  const detailInk = mixHex(color, ink, 0.78);
  return {base: tone.base, shade, deep, shine, detailInk};
};

// ─────────────────────────────────────────────────────────────────────────────
// Front silhouettes (HEAD_D space: circle center (0,-12), r=119).
// Sideburns anchor tightly around x = ±116..118 so caps hug the skull cleanly.
// ─────────────────────────────────────────────────────────────────────────────

// 'swoop': plush hero pompadour/quiff with sculpted asymmetric arch & twin curls.
const SWOOP_D =
  'M -116 6 C -130 -16 -138 -50 -132 -88 C -126 -122 -104 -148 -74 -164 C -48 -178 -14 -186 24 -184 C 52 -182 72 -170 86 -152 C 108 -142 126 -118 132 -86 C 138 -52 132 -16 116 6 C 108 -12 104 -38 96 -68 C 90 -88 80 -98 62 -98 C 36 -96 4 -86 -28 -90 C -58 -94 -76 -98 -88 -86 C -96 -74 -100 -44 -106 -16 C -110 -4 -113 2 -116 6 Z';
const SWOOP_LINES = [
  'M -18 -154 C -2 -162 18 -156 20 -138 C 22 -122 4 -114 -18 -116',
  'M 28 -144 C 50 -148 66 -134 60 -116 C 54 -102 32 -100 -6 -104',
  'M -88 -126 C -72 -142 -48 -150 -24 -150',
];
const SWOOP_SHEEN_L = 'M -76 -140 C -52 -160 -18 -168 18 -166';
const SWOOP_SHEEN_R = 'M 10 -164 C 46 -162 76 -144 94 -116';

// 'curly': lush rhythmic cloud of plump rounded ringlets framing the face.
const CURLY_D =
  'M -114 26 C -136 20 -146 -4 -134 -28 C -156 -48 -152 -84 -128 -98 C -140 -126 -122 -158 -92 -158 C -82 -184 -48 -196 -22 -178 C -8 -200 26 -200 40 -178 C 66 -196 98 -182 102 -154 C 130 -152 146 -120 132 -92 C 154 -76 154 -40 134 -22 C 144 2 134 24 114 26 C 106 6 104 -22 98 -50 C 94 -72 84 -86 68 -86 C 54 -74 36 -74 24 -88 C 10 -72 -12 -72 -26 -88 C -40 -74 -58 -76 -70 -86 C -86 -84 -94 -66 -98 -44 C -104 -18 -106 8 -114 26 Z';
const CURLY_LINES = [
  'M -100 -126 C -84 -144 -58 -142 -52 -122',
  'M -24 -158 C -4 -172 22 -166 26 -144',
  'M 52 -148 C 72 -158 96 -144 92 -122',
  'M -118 -64 C -104 -80 -80 -78 -76 -60',
  'M 88 -74 C 106 -86 126 -76 122 -56',
  'M -118 -6 C -106 -18 -90 -12 -90 2',
  'M 96 -10 C 108 -20 122 -12 120 2',
];

// 'spiky': crisp energetic swept spikes with varied hero rhythm & fringe V-tufts.
const SPIKY_D =
  'M -116 14 C -132 -14 -138 -52 -128 -88 L -150 -106 L -112 -116 C -114 -142 -100 -168 -74 -188 L -58 -148 C -42 -178 -14 -200 18 -212 L 24 -156 C 48 -182 80 -194 108 -190 L 82 -140 C 110 -146 134 -136 148 -116 L 116 -92 C 134 -64 136 -20 116 14 C 108 -4 102 -32 96 -62 C 92 -78 86 -88 74 -86 L 60 -70 L 42 -92 C 26 -84 12 -74 0 -64 L -16 -92 C -34 -84 -52 -74 -66 -68 L -76 -92 C -88 -86 -96 -68 -100 -44 C -104 -20 -110 2 -116 14 Z';
const SPIKY_LINES = [
  'M -52 -144 C -36 -126 -24 -106 -18 -86',
  'M 22 -150 C 32 -130 40 -108 42 -86',
  'M 78 -134 C 76 -116 74 -98 68 -80',
];

// 'short': snappy modern textured crop with a subtle clean side-part notch.
const SHORT_D =
  'M -116 8 C -132 -18 -136 -56 -126 -96 C -114 -136 -82 -164 -42 -170 C -10 -175 26 -174 58 -166 C 94 -156 120 -128 128 -90 C 136 -54 132 -18 116 8 C 108 -10 104 -36 96 -66 C 92 -86 80 -96 58 -96 C 32 -95 4 -86 -24 -88 C -42 -90 -56 -96 -64 -106 C -72 -96 -82 -90 -90 -84 C -98 -72 -102 -44 -108 -18 C -111 -6 -114 2 -116 8 Z';
const SHORT_LINES = [
  'M -64 -106 C -66 -124 -56 -144 -38 -154',
  'M -18 -144 C 12 -150 44 -146 72 -132',
];

// 'bun': sleek high dome with soft off-center bangs & plump swirled top knot.
const BUN_D =
  'M -116 10 C -134 -20 -136 -70 -118 -114 C -98 -156 -52 -172 0 -172 C 52 -172 98 -156 118 -114 C 136 -70 134 -20 116 10 C 106 -12 102 -40 94 -68 C 86 -92 64 -102 34 -96 C 4 -90 -18 -96 -34 -104 C -56 -92 -82 -96 -94 -76 C -100 -56 -104 -26 -110 -4 C -112 2 -114 6 -116 10 Z';
const BUN_LINES = [
  'M -34 -104 C -30 -128 -18 -150 -2 -162',
  'M 4 -158 C 30 -150 56 -132 76 -104',
  'M -46 -152 C -68 -140 -86 -120 -98 -94',
];

// 'bob': plush bell-curve chin-length bob with thick rounded blunt bangs.
const BOB_FRONT_D =
  'M -108 78 C -138 56 -150 6 -140 -58 C -128 -124 -80 -172 0 -172 C 80 -172 128 -124 140 -58 C 150 6 138 56 108 78 C 104 42 108 -10 100 -52 C 94 -76 80 -84 56 -80 C 20 -74 -20 -74 -56 -80 C -80 -84 -94 -76 -100 -52 C -108 -10 -104 42 -108 78 Z';
const BOB_BACK_D =
  'M -130 -24 C -154 24 -150 82 -116 112 C -88 132 -42 128 0 124 C 42 128 88 132 116 112 C 150 82 154 24 130 -24 Z';
const BOB_LINES = [
  'M -24 -128 C -26 -108 -26 -90 -24 -78',
  'M 24 -128 C 26 -108 26 -90 24 -78',
];

// 'ponytail': sleek pulled-back crown + bouncy lush curved S-arc ponytail.
const PONY_BACK_D =
  'M 94 -126 C 140 -158 194 -136 208 -76 C 218 -26 200 24 166 50 C 174 10 168 -36 150 -70 C 134 -100 112 -110 92 -98 Z';
const PONY_FRONT_D =
  'M -116 8 C -134 -22 -136 -72 -118 -116 C -98 -156 -52 -172 0 -172 C 52 -172 98 -156 118 -116 C 136 -72 134 -22 116 8 C 106 -14 102 -42 94 -70 C 86 -94 64 -102 32 -98 C 4 -94 -20 -94 -46 -98 C -72 -102 -88 -90 -96 -68 C -102 -44 -106 -16 -116 8 Z';
const PONY_LINES = [
  'M -68 -110 C -44 -136 -16 -154 12 -162',
  'M 68 -110 C 44 -136 16 -154 -12 -162',
];

// 'balding': classic lovable horseshoe fringe hugging the lower skull walls.
const BALDING_TUFT_L_D =
  'M -114 20 C -130 14 -138 -4 -132 -22 C -144 -38 -140 -66 -124 -80 C -112 -90 -98 -88 -94 -78 C -94 -64 -100 -48 -104 -32 C -108 -14 -110 4 -114 20 Z';
const BALDING_TUFT_R_D =
  'M 114 20 C 130 14 138 -4 132 -22 C 144 -38 140 -66 124 -80 C 112 -90 98 -88 94 -78 C 94 -64 100 -48 104 -32 C 108 -14 110 4 114 20 Z';
const BALDING_LINES = [
  'M -126 -54 C -116 -46 -114 -34 -118 -20',
  'M 126 -54 C 116 -46 114 -34 118 -20',
];

// 'combover': charming grandpa combover — thicker left parting tuft + 3
// continuous swept hair ribbons emerging physically out of the tuft across the dome.
const COMBOVER_TUFT_L_D =
  'M -114 20 C -132 14 -140 -6 -134 -26 C -144 -48 -138 -82 -118 -104 C -104 -118 -86 -120 -78 -108 C -78 -92 -88 -72 -96 -50 C -102 -28 -108 -2 -114 20 Z';
const COMBOVER_TUFT_R_D =
  'M 114 20 C 130 12 136 -6 130 -24 C 140 -40 138 -66 122 -82 C 110 -94 96 -94 90 -84 C 90 -70 98 -54 104 -38 C 108 -20 110 0 114 20 Z';
const COMBOVER_STRANDS = [
  'M -100 -106 C -52 -146 22 -148 86 -104',
  'M -104 -88 C -52 -128 24 -130 96 -86',
  'M -98 -68 C -44 -108 26 -110 98 -68',
];

// 'receding': distinguished silver-fox executive crop with crisp M-shaped
// receding temple bays and swept-back volume.
const RECEDING_D =
  'M -120 12 C -138 -16 -140 -58 -126 -100 C -112 -140 -82 -166 -42 -174 C -12 -180 12 -180 42 -174 C 82 -166 112 -140 126 -100 C 140 -58 138 -16 120 12 C 106 -8 102 -30 98 -50 C 94 -68 88 -76 78 -82 C 62 -92 48 -106 34 -108 C 18 -110 14 -86 0 -80 C -14 -86 -18 -110 -34 -108 C -48 -106 -62 -92 -78 -82 C -88 -76 -94 -68 -98 -50 C -102 -30 -106 -8 -120 12 Z';
const RECEDING_LINES = [
  'M -98 -96 C -84 -124 -62 -144 -38 -154',
  'M 98 -96 C 84 -124 62 -144 38 -154',
  'M -22 -148 C -8 -156 8 -156 22 -148',
];

// 'einstein': iconic wild-professor billowing cloud wings with lively stray tufts.
const EINSTEIN_WING_L_D =
  'M -110 28 C -138 34 -158 14 -146 -12 C -180 -16 -192 -52 -166 -74 C -188 -98 -172 -134 -140 -128 C -132 -156 -102 -164 -84 -138 C -74 -120 -78 -98 -88 -82 C -96 -62 -102 -36 -104 -10 C -104 8 -106 20 -110 28 Z';
const EINSTEIN_WING_R_D =
  'M 110 28 C 138 34 158 14 146 -12 C 180 -16 192 -52 166 -74 C 188 -98 172 -134 140 -128 C 132 -156 102 -164 84 -138 C 74 -120 78 -98 88 -82 C 96 -62 102 -36 104 -10 C 104 8 106 20 110 28 Z';
const EINSTEIN_LINES = [
  'M -154 -90 C -138 -104 -116 -96 -110 -76',
  'M -148 -40 C -134 -52 -116 -46 -112 -28',
  'M -128 -122 C -114 -134 -98 -126 -96 -110',
  'M 154 -90 C 138 -104 116 -96 110 -76',
  'M 148 -40 C 134 -52 116 -46 112 -28',
  'M 128 -122 C 114 -134 98 -126 96 -110',
];

// 'buzz': ultra-clean close-cropped male buzz cut hugging the skull silhouette.
const BUZZ_D =
  'M -119 8 C -128 -14 -128 -52 -120 -86 C -110 -120 -82 -140 -42 -145 C -12 -148 12 -148 42 -145 C 82 -140 110 -120 120 -86 C 128 -52 128 -14 119 8 C 108 -12 102 -36 96 -54 C 92 -66 86 -74 74 -80 C 60 -88 44 -92 0 -92 C -44 -92 -60 -88 -74 -80 C -86 -74 -92 -66 -96 -54 C -102 -36 -108 -12 -119 8 Z';
const BUZZ_LINES = [
  'M -52 -116 C -18 -124 18 -124 52 -116',
  'M -80 -100 C -60 -108 -36 -114 -14 -114',
];

// 'sidePart': classic neat men's side-part with crisp notch and swept-over volume.
const SIDE_PART_D =
  'M -119 10 C -132 -16 -134 -56 -124 -96 C -112 -136 -80 -164 -38 -168 C -6 -172 30 -170 64 -160 C 98 -150 122 -122 130 -86 C 136 -52 132 -16 119 10 C 108 -10 102 -34 94 -56 C 88 -72 78 -80 60 -84 C 30 -90 -8 -86 -38 -90 C -46 -91 -49 -96 -52 -104 C -58 -94 -68 -88 -80 -82 C -92 -76 -98 -58 -102 -36 C -106 -16 -111 -2 -119 10 Z';
const SIDE_PART_LINES = [
  'M -52 -104 C -48 -128 -38 -150 -24 -162',
  'M -36 -124 C 8 -138 54 -132 90 -106',
  'M -84 -106 C -74 -124 -62 -138 -48 -148',
];

// 'slickBack': sleek brushed-back men's crop with parallel comb-back flow lines.
const SLICK_BACK_D =
  'M -119 10 C -132 -16 -136 -56 -124 -98 C -112 -138 -80 -166 -40 -172 C -12 -176 12 -176 40 -172 C 80 -166 112 -138 124 -98 C 136 -56 132 -16 119 10 C 106 -10 100 -36 94 -56 C 88 -74 80 -84 64 -92 C 44 -100 22 -104 0 -104 C -22 -104 -44 -100 -64 -92 C -80 -84 -88 -74 -94 -56 C -100 -36 -106 -10 -119 10 Z';
const SLICK_BACK_LINES = [
  'M -62 -104 C -56 -126 -44 -146 -28 -158',
  'M -24 -110 C -20 -132 -16 -150 -10 -164',
  'M 24 -110 C 20 -132 16 -150 10 -164',
  'M 62 -104 C 56 -126 44 -146 28 -158',
];

// 'executive': thick, neat brushed-back dome crop with a clean arched hairline and tapered temples.
const EXECUTIVE_D =
  'M -116 18 C -132 -10 -138 -56 -126 -104 C -114 -148 -80 -180 -36 -188 C -12 -192 12 -192 36 -188 C 80 -180 114 -148 126 -104 C 138 -56 132 -10 116 18 C 108 4 104 -18 98 -44 C 92 -68 84 -86 68 -96 C 48 -108 24 -112 0 -112 C -24 -112 -48 -108 -68 -96 C -84 -86 -92 -68 -98 -44 C -104 -18 -108 4 -116 18 Z';
const EXECUTIVE_LINES = [
  'M -74 -102 C -66 -128 -52 -152 -32 -168',
  'M -38 -114 C -32 -140 -24 -160 -14 -176',
  'M 0 -116 C 0 -142 0 -162 0 -178',
  'M 38 -114 C 32 -140 24 -160 14 -176',
  'M 74 -102 C 66 -128 52 -152 32 -168',
];

// 'longBob': plush shoulder-length bob matching 'bob' silhouette & bangs, extended longer.
const LONG_BOB_FRONT_D =
  'M -114 138 C -144 102 -154 32 -144 -52 C -130 -122 -82 -172 0 -172 C 82 -172 130 -122 144 -52 C 154 32 144 102 114 138 C 106 94 110 14 102 -46 C 96 -74 82 -84 56 -80 C 20 -74 -20 -74 -56 -80 C -82 -84 -96 -74 -102 -46 C -110 14 -106 94 -114 138 Z';
const LONG_BOB_BACK_D =
  'M -134 -24 C -160 44 -158 128 -122 164 C -88 182 -42 178 0 174 C 42 178 88 182 122 164 C 158 128 160 44 134 -24 Z';
const LONG_BOB_LINES = [
  'M -24 -128 C -26 -108 -26 -90 -24 -78',
  'M 24 -128 C 26 -108 26 -90 24 -78',
  'M -124 22 C -126 62 -124 98 -118 124',
  'M 124 22 C 126 62 124 98 118 124',
];

// 'lowBun': graceful middle-parted curtain waves framing the temples + nape bun.
const LOW_BUN_D =
  'M -114 28 C -134 -4 -138 -60 -120 -106 C -100 -150 -56 -170 0 -170 C 56 -170 100 -150 120 -106 C 138 -60 134 -4 114 28 C 106 2 102 -32 94 -64 C 86 -90 70 -100 46 -94 C 24 -88 10 -94 0 -108 C -10 -94 -24 -88 -46 -94 C -70 -100 -86 -90 -94 -64 C -102 -32 -106 2 -114 28 Z';
const LOW_BUN_LINES = [
  'M 0 -164 C 0 -144 0 -126 0 -108',
  'M -6 -144 C -36 -136 -66 -116 -88 -86',
  'M 6 -144 C 36 -136 66 -116 88 -86',
];

// 'friar': tidy flat-rimmed monk tonsure side collar around a smooth bare dome.
const FRIAR_L_D =
  'M -114 26 C -134 16 -142 -10 -136 -38 C -144 -62 -136 -94 -112 -108 C -98 -116 -86 -112 -82 -98 C -84 -82 -92 -66 -98 -48 C -104 -24 -108 0 -114 26 Z';
const FRIAR_R_D =
  'M 114 26 C 134 16 142 -10 136 -38 C 144 -62 136 -94 112 -108 C 98 -116 86 -112 82 -98 C 84 -82 92 -66 98 -48 C 104 -24 108 0 114 26 Z';
const FRIAR_LINES = [
  'M -126 -78 C -114 -72 -104 -60 -104 -46',
  'M -128 -34 C -116 -28 -110 -16 -112 -4',
  'M 126 -78 C 114 -72 104 -60 104 -46',
  'M 128 -34 C 116 -28 110 -16 112 -4',
];

// ── New Unique & Accessorized Styles ─────────────────────────────────────────

// 'spaceBuns': playful center-parted cap flanked by twin upper puff buns tied
// with snug coral-red scrunchies (#C84646).
const SPACE_BUNS_CAP_D = LOW_BUN_D;
const SPACE_BUNS_LINES = LOW_BUN_LINES;

// 'afro': plush high-volume cloud-puff afro crown with C-curl coils and an
// amber/wooden afro pick (#D8A84E) tucked on the character's right side.
const AFRO_FRONT_D =
  'M -122 36 C -152 34 -170 8 -158 -18 C -186 -40 -184 -80 -158 -102 C -172 -136 -148 -174 -112 -176 C -98 -206 -58 -220 -28 -202 C -10 -226 10 -226 28 -202 C 58 -220 98 -206 112 -176 C 148 -174 172 -136 158 -102 C 184 -80 186 -40 158 -18 C 170 8 152 34 122 36 C 114 10 112 -24 104 -54 C 96 -82 82 -98 60 -96 C 42 -82 22 -84 0 -98 C -22 -84 -42 -82 -60 -96 C -82 -98 -96 -82 -104 -54 C -112 -24 -114 10 -122 36 Z';
const AFRO_LINES = [
  'M -112 -138 C -92 -154 -66 -146 -64 -124',
  'M -34 -172 C -12 -186 12 -186 34 -172',
  'M 64 -124 C 66 -146 92 -154 112 -138',
  'M -146 -62 C -126 -78 -102 -68 -100 -46',
  'M 100 -46 C 102 -68 126 -78 146 -62',
  'M -138 -2 C -122 -14 -106 -6 -108 10',
  'M 108 10 C 106 -6 122 -14 138 -2',
];

// 'braids': center-parted sleek cap with twin chunky woven braids draped over
// both shoulders, banded with teal (#3B8C88) & gold (#E8B84B) beads.
const BRAIDS_CAP_D = LOW_BUN_D;
const BRAIDS_LINES = LOW_BUN_LINES;

// 'pompadour': retro rockabilly forward-swept wave roll with crisp side fade
// and a tucked tortoiseshell side comb (#7A4628).
const POMPADOUR_FRONT_D =
  'M -114 12 C -126 -14 -130 -50 -124 -86 C -116 -120 -96 -146 -78 -160 C -72 -188 -42 -212 4 -214 C 50 -216 86 -196 92 -164 C 110 -148 124 -120 128 -84 C 132 -48 126 -14 114 12 C 106 -12 102 -42 96 -70 C 90 -90 78 -100 58 -98 C 28 -94 -28 -94 -58 -98 C -78 -100 -90 -90 -96 -70 C -102 -42 -106 -12 -114 12 Z';
const POMPADOUR_LINES = [
  'M -52 -168 C -20 -196 28 -196 58 -168',
  'M -60 -138 C -22 -164 26 -164 62 -136',
  'M -74 -110 C -26 -128 28 -128 74 -110',
];

// 'sidePony': sleek swept cap with an energetic high side ponytail anchored on
// the character's right side (viewer's LEFT at 6 o'clock front) + coral bow.
const SIDE_PONY_CAP_D =
  'M -116 10 C -134 -20 -136 -70 -118 -114 C -98 -156 -52 -172 0 -172 C 52 -172 98 -156 118 -114 C 136 -70 134 -20 116 10 C 106 -12 102 -40 94 -68 C 86 -92 64 -100 34 -96 C 4 -92 -28 -98 -56 -96 C -80 -94 -92 -76 -98 -50 C -104 -26 -108 -4 -116 10 Z';
const SIDE_PONY_LINES = [
  'M 64 -118 C 32 -140 -10 -150 -52 -142',
  'M 26 -102 C -14 -120 -54 -126 -86 -112',
];

// 'halfUp': cascading shoulder-length locks + sculpted gathered upper crown puff
// finished with a gold-and-pearl barrette clip on the character's right temple.
const HALF_UP_FRONT_D =
  'M -112 72 C -138 50 -148 0 -138 -62 C -126 -124 -80 -172 0 -172 C 80 -172 126 -124 138 -62 C 148 0 138 50 112 72 C 106 34 106 -14 98 -56 C 92 -82 76 -96 50 -94 C 24 -92 10 -98 0 -108 C -10 -98 -24 -92 -50 -94 C -76 -96 -92 -82 -98 -56 C -106 -14 -106 34 -112 72 Z';
const HALF_UP_BACK_D =
  'M -128 -26 C -152 24 -148 92 -116 124 C -84 146 -40 138 0 134 C 40 138 84 146 116 124 C 148 92 152 24 128 -26 Z';
const HALF_UP_LINES = [
  'M -68 -118 C -44 -140 -18 -150 0 -154',
  'M 68 -118 C 44 -140 18 -150 0 -154',
];

// Shared accessory primitives so every view uses identical crisp craft.
const AfroPick: FC<{x: number; y: number; rot: number; ink: string; scale?: number}> = ({
  x,
  y,
  rot,
  ink,
  scale = 1,
}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale.toFixed(2)})`}>
    {/* teeth peeking into afro */}
    <g stroke={ink} strokeWidth={5.5} strokeLinecap="round">
      <line x1={-12} y1={-6} x2={-12} y2={22} />
      <line x1={-4} y1={-6} x2={-4} y2={22} />
      <line x1={4} y1={-6} x2={4} y2={22} />
      <line x1={12} y1={-6} x2={12} y2={22} />
    </g>
    <g stroke="#D8A84E" strokeWidth={2.4} strokeLinecap="round">
      <line x1={-12} y1={-6} x2={-12} y2={22} />
      <line x1={-4} y1={-6} x2={-4} y2={22} />
      <line x1={4} y1={-6} x2={4} y2={22} />
      <line x1={12} y1={-6} x2={12} y2={22} />
    </g>
    {/* sculpted rounded pick handle */}
    <rect x={-18} y={-24} width={36} height={22} rx={7} fill="#D8A84E" stroke={ink} strokeWidth={STROKE.outline * 0.72} />
    <path
      d="M -6 -24 C -10 -46 -12 -64 0 -64 C 12 -64 10 -46 6 -24 Z"
      fill="#D8A84E"
      stroke={ink}
      strokeWidth={STROKE.outline * 0.72}
      strokeLinejoin="round"
    />
    <circle cx={0} cy={-50} r={4} fill={ink} opacity={0.55} />
  </g>
);

const CoralBow: FC<{x: number; y: number; rot: number; ink: string; scale?: number}> = ({
  x,
  y,
  rot,
  ink,
  scale = 1,
}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale.toFixed(2)})`}>
    {/* left & right ribbon loops */}
    <path
      d="M 0 0 C -18 -20 -40 -14 -38 4 C -36 20 -16 20 0 4 Z"
      fill="#E06D7A"
      stroke={ink}
      strokeWidth={STROKE.outline * 0.75}
      strokeLinejoin="round"
    />
    <path
      d="M 0 0 C 18 -20 40 -14 38 4 C 36 20 16 20 0 4 Z"
      fill="#E06D7A"
      stroke={ink}
      strokeWidth={STROKE.outline * 0.75}
      strokeLinejoin="round"
    />
    <path d="M -8 4 L -20 30 L -6 24 L 0 10 Z" fill="#C45360" stroke={ink} strokeWidth={STROKE.detail} strokeLinejoin="round" />
    <path d="M 8 4 L 20 30 L 6 24 L 0 10 Z" fill="#C45360" stroke={ink} strokeWidth={STROKE.detail} strokeLinejoin="round" />
    <circle cx={0} cy={2} r={9.5} fill="#E06D7A" stroke={ink} strokeWidth={STROKE.outline * 0.72} />
  </g>
);

const PearlBarrette: FC<{x: number; y: number; rot: number; ink: string; scale?: number}> = ({
  x,
  y,
  rot,
  ink,
  scale = 1,
}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale.toFixed(2)})`}>
    <rect x={-26} y={-8} width={52} height={16} rx={8} fill="#D8A84E" stroke={ink} strokeWidth={STROKE.outline * 0.65} />
    <circle cx={-14} cy={0} r={6} fill="#F6F0E4" stroke={ink} strokeWidth={STROKE.detail * 0.8} />
    <circle cx={0} cy={0} r={7} fill="#F6F0E4" stroke={ink} strokeWidth={STROKE.detail * 0.8} />
    <circle cx={14} cy={0} r={6} fill="#F6F0E4" stroke={ink} strokeWidth={STROKE.detail * 0.8} />
  </g>
);

const TortoiseComb: FC<{x: number; y: number; rot: number; ink: string; scale?: number}> = ({
  x,
  y,
  rot,
  ink,
  scale = 1,
}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale.toFixed(2)})`}>
    <path
      d="M -22 6 C -22 -12 22 -12 22 6 L 18 14 L -18 14 Z"
      fill="#7A4628"
      stroke={ink}
      strokeWidth={STROKE.outline * 0.65}
      strokeLinejoin="round"
    />
    <path d="M -12 -2 Q 0 -8 12 -2" fill="none" stroke="#C6844E" strokeWidth={3.2} strokeLinecap="round" opacity={0.85} />
  </g>
);

// Woven single braid strand with striped teal/gold beads & rounded tassel.
const BraidStrand: FC<{
  x: number;
  y: number;
  base: string;
  shade: string;
  detailInk: string;
  ink: string;
  scaleX?: number;
  curve?: number;
}> = ({x, y, base, shade, detailInk, ink, scaleX = 1, curve = 0}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scaleX.toFixed(2)} 1)`}>
    <path
      d={`M -16 0 C ${(-24 + curve).toFixed(1)} 42 ${(-22 + curve * 1.4).toFixed(1)} 92 ${(-10 + curve).toFixed(1)} 132 L ${(10 + curve).toFixed(1)} 132 C ${(22 + curve * 1.4).toFixed(1)} 92 ${(24 + curve).toFixed(1)} 42 16 0 Z`}
      fill={base}
    />
    <path
      d={`M 0 0 C ${(12 + curve * 0.8).toFixed(1)} 42 ${(12 + curve * 1.2).toFixed(1)} 92 ${(2 + curve).toFixed(1)} 132 L ${(10 + curve).toFixed(1)} 132 C ${(22 + curve * 1.4).toFixed(1)} 92 ${(24 + curve).toFixed(1)} 42 16 0 Z`}
      fill={shade}
      opacity={0.44}
    />
    {/* chevron weave lines */}
    <g fill="none" stroke={detailInk} strokeWidth={4} strokeLinecap="round" opacity={0.86}>
      <path d={`M -14 22 L ${(curve * 0.4).toFixed(1)} 36 L 14 22`} />
      <path d={`M -16 48 L ${(curve * 0.6).toFixed(1)} 62 L 16 48`} />
      <path d={`M -15 74 L ${(curve * 0.8).toFixed(1)} 88 L 15 74`} />
    </g>
    <path
      d={`M -16 0 C ${(-24 + curve).toFixed(1)} 42 ${(-22 + curve * 1.4).toFixed(1)} 92 ${(-10 + curve).toFixed(1)} 132 L ${(10 + curve).toFixed(1)} 132 C ${(22 + curve * 1.4).toFixed(1)} 92 ${(24 + curve).toFixed(1)} 42 16 0 Z`}
      fill="none"
      stroke={ink}
      strokeWidth={STROKE.outline * 0.86}
      strokeLinejoin="round"
    />
    {/* teal & gold striped hair beads */}
    <rect x={-16 + curve * 0.9} y={102} width={32} height={12} rx={6} fill="#3B8C88" stroke={ink} strokeWidth={STROKE.detail} />
    <rect x={-14 + curve * 0.95} y={115} width={28} height={11} rx={5.5} fill="#E8B84B" stroke={ink} strokeWidth={STROKE.detail} />
    {/* cute rounded tassel */}
    <ellipse cx={curve} cy={142} rx={13} ry={16} fill={base} stroke={ink} strokeWidth={STROKE.outline * 0.82} />
  </g>
);

// Single space-bun puff with coral scrunchie.
const SpaceBunPuff: FC<{
  cx: number;
  cy: number;
  r: number;
  base: string;
  shade: string;
  shine: string;
  detailInk: string;
  ink: string;
  bandRot: number;
}> = ({cx, cy, r, base, shade, shine, detailInk, ink, bandRot}) => (
  <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}>
    <circle cx={0} cy={0} r={r} fill={base} />
    <circle cx={-r * 0.16} cy={r * 0.18} r={r * 0.82} fill={shade} opacity={0.44} />
    <path
      d={`M ${-r * 0.42} ${-r * 0.36} C ${-r * 0.1} ${-r * 0.66} ${r * 0.38} ${-r * 0.56} ${r * 0.46} ${-r * 0.18}`}
      fill="none"
      stroke={shine}
      strokeWidth={7}
      strokeLinecap="round"
      opacity={0.42}
    />
    <path
      d={`M ${-r * 0.3} ${r * 0.08} C ${-r * 0.05} ${-r * 0.18} ${r * 0.25} ${-r * 0.12} ${r * 0.28} ${r * 0.12}`}
      fill="none"
      stroke={detailInk}
      strokeWidth={3.8}
      strokeLinecap="round"
      opacity={0.78}
    />
    <circle cx={0} cy={0} r={r} fill="none" stroke={ink} strokeWidth={STROKE.outline} />
    <g transform={`rotate(${bandRot.toFixed(1)})`}>
      <rect x={-r * 0.68} y={r * 0.56} width={r * 1.36} height={14} rx={7} fill="#C84646" stroke={ink} strokeWidth={STROKE.detail} />
    </g>
  </g>
);

// Shared shiny bald-dome highlight drawn cleanly on balding/combover/einstein/friar.
const BaldCrownShine: FC<{side: 1 | -1}> = ({side}) => (
  <g pointerEvents="none">
    <path
      d={`M ${side * 58} -98 C ${side * 36} -116 ${side * 8} -122 ${-side * 16} -114`}
      fill="none"
      stroke={COLORS.skinLight}
      strokeWidth={11}
      strokeLinecap="round"
      opacity={0.62}
    />
    <circle cx={side * 68} cy={-86} r={5} fill={COLORS.skinLight} opacity={0.55} />
  </g>
);

// Reusable cel-shaded tuft renderer (used by balding/combover/einstein/friar).
const ShadedTuft: FC<{
  d: string;
  clipId: string;
  base: string;
  shade: string;
  shine: string;
  shadeCx: number;
  shadeCy: number;
  shadeRx: number;
  shadeRy: number;
  hasShadow: boolean;
  shadowOpacity: number;
  sheenD?: string;
}> = ({
  d,
  clipId,
  base,
  shade,
  shine,
  shadeCx,
  shadeCy,
  shadeRx,
  shadeRy,
  hasShadow,
  shadowOpacity,
  sheenD,
}) => (
  <>
    <path d={d} fill={base} />
    <clipPath id={clipId}>
      <path d={d} />
    </clipPath>
    <g clipPath={`url(#${clipId})`}>
      {hasShadow ? (
        <ellipse cx={shadeCx} cy={shadeCy} rx={shadeRx} ry={shadeRy} fill={shade} opacity={shadowOpacity} />
      ) : null}
      {sheenD ? (
        <path
          d={sheenD}
          fill="none"
          stroke={shine}
          strokeWidth={9}
          strokeLinecap="round"
          opacity={0.34}
        />
      ) : null}
    </g>
  </>
);

// ─────────────────────────────────────────────────────────────────────────────
// Back mass for 'bob', 'ponytail', and 'lowBun' (rendered behind torso/head).
// ─────────────────────────────────────────────────────────────────────────────
export const HairBack: FC<HairProps> = ({
  style = 'none',
  cx = 0,
  cy = 0,
  r = 100,
  color = COLORS.hair,
  dark,
  ink = COLORS.ink,
  turn = 0,
}) => {
  if (
    style !== 'bob' &&
    style !== 'longBob' &&
    style !== 'ponytail' &&
    style !== 'lowBun' &&
    style !== 'braids' &&
    style !== 'sidePony' &&
    style !== 'halfUp'
  ) {
    return null;
  }
  const pal = deriveHairPalette(color, ink, undefined, dark);
  const t = Math.max(-1, Math.min(1, turn || 0));
  const parallaxX = -t * 14;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${r / 100}) translate(${parallaxX.toFixed(1)} 0)`}>
      {style === 'bob' ? (
        <>
          <path d={BOB_BACK_D} fill={pal.shade} />
          <path d={BOB_BACK_D} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        </>
      ) : style === 'longBob' ? (
        <>
          <path d={LONG_BOB_BACK_D} fill={pal.shade} />
          <path d={LONG_BOB_BACK_D} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        </>
      ) : style === 'halfUp' ? (
        <>
          <path d={HALF_UP_BACK_D} fill={pal.shade} />
          <path d={HALF_UP_BACK_D} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        </>
      ) : style === 'lowBun' ? (
        <ellipse cx={0} cy={98} rx={36} ry={24} fill={pal.shade} stroke={ink} strokeWidth={STROKE.outline} />
      ) : style === 'braids' ? (
        <g>
          {/* twin chunky braids draped symmetrically from behind the jaw */}
          <BraidStrand
            x={-114 + t * 14}
            y={-4}
            base={pal.base}
            shade={pal.shade}
            detailInk={pal.detailInk}
            ink={ink}
            scaleX={Math.max(0.58, 1 - Math.max(0, -t) * 0.25)}
            curve={-6 + t * 8}
          />
          <BraidStrand
            x={114 + t * 14}
            y={-4}
            base={pal.base}
            shade={pal.shade}
            detailInk={pal.detailInk}
            ink={ink}
            scaleX={Math.max(0.58, 1 - Math.max(0, t) * 0.25)}
            curve={6 + t * 8}
          />
        </g>
      ) : style === 'sidePony' ? (
        // High side ponytail anchored on the character's RIGHT side (viewer's LEFT
        // at 6 o'clock front; tucks behind the far edge when turned far left).
        t > -0.7 ? (
          <g transform={`translate(${(t * 20).toFixed(1)} 0)`}>
            <path
              d="M -102 -118 C -152 -146 -208 -114 -214 -48 C -220 12 -194 64 -160 88 C -172 42 -168 -10 -148 -52 C -134 -80 -116 -96 -96 -88 Z"
              fill={pal.base}
            />
            <path
              d="M -102 -118 C -152 -146 -208 -114 -214 -48 C -220 12 -194 64 -160 88 C -172 42 -168 -10 -148 -52 C -134 -80 -116 -96 -96 -88 Z"
              fill={pal.shade}
              opacity={0.34}
            />
            <path
              d="M -102 -118 C -152 -146 -208 -114 -214 -48 C -220 12 -194 64 -160 88 C -172 42 -168 -10 -148 -52 C -134 -80 -116 -96 -96 -88 Z"
              fill="none"
              stroke={ink}
              strokeWidth={STROKE.outline}
              strokeLinejoin="round"
            />
          </g>
        ) : null
      ) : (
        <>
          <path d={PONY_BACK_D} fill={pal.base} />
          <path d={PONY_BACK_D} fill={pal.shade} opacity={0.35} />
          <path d={PONY_BACK_D} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
          <circle cx={110} cy={-124} r={17} fill={COLORS.sweater} stroke={ink} strokeWidth={STROKE.outline} />
        </>
      )}
    </g>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main front / 3/4 hair volume (render AFTER head, BEFORE face).
// ─────────────────────────────────────────────────────────────────────────────
export const Hair: FC<HairProps> = ({
  style = 'none',
  cx = 0,
  cy = 0,
  r = 100,
  color = COLORS.hair,
  dark,
  light,
  ink = COLORS.ink,
  turn = 0,
  turnY = 0,
}) => {
  const uid = useId().replace(/:/g, '');
  if (style === 'none') return null;

  const pal = deriveHairPalette(color, ink, light, dark);
  const t = Math.max(-1, Math.min(1, turn || 0));
  const ty = Math.max(-1, Math.min(1, turnY || 0));
  const absT = Math.abs(t);
  const shadowOnLeft = t > 0;
  const shineSide: 1 | -1 = shadowOnLeft ? 1 : -1;
  const clipId = `hair-${uid}`;

  // Side-tuft / partial-crown styles
  if (style === 'balding' || style === 'combover' || style === 'einstein' || style === 'friar') {
    const leftD =
      style === 'combover'
        ? COMBOVER_TUFT_L_D
        : style === 'einstein'
          ? EINSTEIN_WING_L_D
          : style === 'friar'
            ? FRIAR_L_D
            : BALDING_TUFT_L_D;
    const rightD =
      style === 'combover'
        ? COMBOVER_TUFT_R_D
        : style === 'einstein'
          ? EINSTEIN_WING_R_D
          : style === 'friar'
            ? FRIAR_R_D
            : BALDING_TUFT_R_D;
    const lines =
      style === 'einstein' ? EINSTEIN_LINES : style === 'friar' ? FRIAR_LINES : style === 'balding' ? BALDING_LINES : [];
    const rx = style === 'einstein' ? 54 : 42;
    const ry = style === 'einstein' ? 92 : 76;
    const shadeAlpha = Math.min(0.88, 0.56 + absT * 0.28);

    return (
      <g transform={`translate(${cx} ${cy}) scale(${r / 100})`}>
        <BaldCrownShine side={shineSide} />

        <ShadedTuft
          d={leftD}
          clipId={`${clipId}-l`}
          base={pal.base}
          shade={pal.shade}
          shine={pal.shine}
          shadeCx={style === 'einstein' ? -142 : -124}
          shadeCy={style === 'einstein' ? -36 : -26}
          shadeRx={rx}
          shadeRy={ry}
          hasShadow={shadowOnLeft || absT < 0.12 || style === 'einstein'}
          shadowOpacity={shadowOnLeft ? shadeAlpha : 0.42}
          sheenD={style === 'einstein' ? 'M -154 -94 C -138 -116 -112 -128 -94 -118' : undefined}
        />

        <ShadedTuft
          d={rightD}
          clipId={`${clipId}-r`}
          base={pal.base}
          shade={pal.shade}
          shine={pal.shine}
          shadeCx={style === 'einstein' ? 142 : 124}
          shadeCy={style === 'einstein' ? -36 : -26}
          shadeRx={rx}
          shadeRy={ry}
          hasShadow={!shadowOnLeft || absT < 0.12 || style === 'einstein'}
          shadowOpacity={!shadowOnLeft ? shadeAlpha : 0.42}
          sheenD={style === 'einstein' ? 'M 154 -94 C 138 -116 112 -128 94 -118' : undefined}
        />

        {/* Continuous swept combover strands physically emerging out of left tuft */}
        {style === 'combover' ? (
          <g transform={`translate(${(t * 5).toFixed(1)} ${(ty * 4).toFixed(1)})`} fill="none" strokeLinecap="round">
            {COMBOVER_STRANDS.map((d, i) => (
              <path key={`co-o-${i}`} d={d} stroke={ink} strokeWidth={15} />
            ))}
            {COMBOVER_STRANDS.map((d, i) => (
              <path key={`co-c-${i}`} d={d} stroke={pal.base} strokeWidth={7} />
            ))}
            <path
              d="M -66 -126 C -26 -140 16 -140 52 -124"
              stroke={pal.shine}
              strokeWidth={3.2}
              opacity={0.5}
            />
          </g>
        ) : null}

        {lines.length > 0 ? (
          <g fill="none" stroke={pal.detailInk} strokeWidth={4.2} strokeLinecap="round" opacity={0.85}>
            {lines.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        ) : null}

        {/* Uniform bold ink outlines LAST */}
        <path d={leftD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d={rightD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      </g>
    );
  }

  // Full sculpted cap styles
  const mainD =
    style === 'swoop'
      ? SWOOP_D
      : style === 'curly'
        ? CURLY_D
        : style === 'spiky'
          ? SPIKY_D
          : style === 'short'
            ? SHORT_D
            : style === 'bob'
              ? BOB_FRONT_D
              : style === 'ponytail'
                ? PONY_FRONT_D
                : style === 'receding'
                  ? RECEDING_D
                  : style === 'buzz'
                    ? BUZZ_D
                    : style === 'sidePart'
                      ? SIDE_PART_D
                      : style === 'slickBack'
                        ? SLICK_BACK_D
                        : style === 'executive'
                          ? EXECUTIVE_D
                          : style === 'longBob'
                          ? LONG_BOB_FRONT_D
                          : style === 'lowBun'
                            ? LOW_BUN_D
                            : style === 'spaceBuns'
                              ? SPACE_BUNS_CAP_D
                              : style === 'afro'
                                ? AFRO_FRONT_D
                                : style === 'braids'
                                  ? BRAIDS_CAP_D
                                  : style === 'pompadour'
                                    ? POMPADOUR_FRONT_D
                                    : style === 'sidePony'
                                      ? SIDE_PONY_CAP_D
                                      : style === 'halfUp'
                                        ? HALF_UP_FRONT_D
                                        : BUN_D;

  const lines =
    style === 'swoop'
      ? SWOOP_LINES
      : style === 'curly'
        ? CURLY_LINES
        : style === 'spiky'
          ? SPIKY_LINES
          : style === 'short'
            ? SHORT_LINES
            : style === 'bun'
              ? BUN_LINES
              : style === 'bob'
                ? BOB_LINES
                : style === 'longBob'
                  ? LONG_BOB_LINES
                  : style === 'ponytail'
                    ? PONY_LINES
                    : style === 'receding'
                      ? RECEDING_LINES
                      : style === 'buzz'
                        ? BUZZ_LINES
                        : style === 'sidePart'
                          ? SIDE_PART_LINES
                          : style === 'slickBack'
                            ? SLICK_BACK_LINES
                            : style === 'executive'
                              ? EXECUTIVE_LINES
                              : style === 'lowBun'
                              ? LOW_BUN_LINES
                              : style === 'spaceBuns'
                                ? SPACE_BUNS_LINES
                                : style === 'afro'
                                  ? AFRO_LINES
                                  : style === 'braids'
                                    ? BRAIDS_LINES
                                    : style === 'pompadour'
                                      ? POMPADOUR_LINES
                                      : style === 'sidePony'
                                        ? SIDE_PONY_LINES
                                        : style === 'halfUp'
                                          ? HALF_UP_LINES
                                          : [];

  const sheenD =
    style === 'swoop'
      ? shadowOnLeft
        ? SWOOP_SHEEN_R
        : SWOOP_SHEEN_L
      : shadowOnLeft
        ? 'M 14 -160 C 54 -152 86 -126 104 -92'
        : 'M -14 -160 C -54 -152 -86 -126 -104 -92';

  // Keep hair snug to the circular skull during head turns (no sliding off the edge!).
  const hairShiftX = t * 6.5;
  const hairShiftY = ty * 5;
  const shadowCx = shadowOnLeft ? -114 + absT * 34 : 114 - absT * 34;
  const shadowAlpha = Math.min(0.86, 0.42 + absT * 0.34);

  return (
    <g transform={`translate(${cx} ${cy}) scale(${r / 100}) translate(${hairShiftX.toFixed(1)} ${hairShiftY.toFixed(1)})`}>
      <defs>
        <clipPath id={clipId}>
          <path d={mainD} />
        </clipPath>
      </defs>

      {/* Top bun knot sits behind main cap with strong opposite 3D parallax */}
      {style === 'bun' ? (
        <g transform={`translate(${(-t * 28).toFixed(1)} ${(-ty * 18).toFixed(1)})`}>
          <ellipse cx={0} cy={-194} rx={52} ry={42} fill={pal.base} />
          <ellipse cx={shadowOnLeft ? -16 : 16} cy={-186} rx={36} ry={34} fill={pal.shade} opacity={0.52} />
          <path
            d="M -24 -206 C -6 -220 18 -216 26 -198"
            fill="none"
            stroke={pal.shine}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.44}
          />
          <path
            d="M -18 -188 C -4 -198 14 -192 16 -178"
            fill="none"
            stroke={pal.detailInk}
            strokeWidth={4.2}
            strokeLinecap="round"
            opacity={0.78}
          />
          <ellipse cx={0} cy={-194} rx={52} ry={42} fill="none" stroke={ink} strokeWidth={STROKE.outline} />
          <path d="M -34 -168 Q 0 -154 34 -168" fill="none" stroke={ink} strokeWidth={22} strokeLinecap="round" />
          <path d="M -34 -168 Q 0 -154 34 -168" fill="none" stroke={COLORS.sweater} strokeWidth={11} strokeLinecap="round" />
        </g>
      ) : null}

      {/* Twin space buns sitting cleanly behind crown with accurate 3D parallax */}
      {style === 'spaceBuns' ? (
        <g transform={`translate(${(-t * 22).toFixed(1)} ${(-ty * 14).toFixed(1)})`}>
          <SpaceBunPuff
            cx={-106}
            cy={-166}
            r={Math.max(36, 46 + t * 6)}
            base={pal.base}
            shade={pal.shade}
            shine={pal.shine}
            detailInk={pal.detailInk}
            ink={ink}
            bandRot={34}
          />
          <SpaceBunPuff
            cx={106}
            cy={-166}
            r={Math.max(36, 46 - t * 6)}
            base={pal.base}
            shade={pal.shade}
            shine={pal.shine}
            detailInk={pal.detailInk}
            ink={ink}
            bandRot={-34}
          />
        </g>
      ) : null}

      {/* Half-up crown gather puff behind top cap */}
      {style === 'halfUp' ? (
        <g transform={`translate(${(-t * 20).toFixed(1)} ${(-ty * 12).toFixed(1)})`}>
          <ellipse cx={0} cy={-184} rx={58} ry={34} fill={pal.base} stroke={ink} strokeWidth={STROKE.outline} />
          <path d="M -26 -196 C -6 -208 16 -206 28 -190" fill="none" stroke={pal.shine} strokeWidth={7} strokeLinecap="round" opacity={0.38} />
        </g>
      ) : null}

      {/* Soft recessed shadow cast onto forehead beneath hairline */}
      <path
        d={mainD}
        transform={`translate(${(-t * 2.5).toFixed(1)} ${(5 + ty * 4).toFixed(1)}) scale(0.985 1)`}
        fill="#2B1C18"
        opacity={0.13}
      />

      {/* Crisp flat base hair fill */}
      <path d={mainD} fill={pal.base} />

      {/* Color-shifted two-tone cel shadow + sculpted glossy crown highlight */}
      <g clipPath={`url(#${clipId})`}>
        <ellipse
          cx={shadowCx}
          cy={-84 - ty * 18}
          rx={96}
          ry={156}
          fill={pal.shade}
          opacity={shadowAlpha}
        />
        {/* Soft lower temple ambient shadow for extra plush volume */}
        <ellipse cx={0} cy={36} rx={152} ry={66} fill={pal.deep} opacity={0.18} />
        {/* Crisp curved vinyl sheen capsule on the lit side */}
        <path
          d={sheenD}
          fill="none"
          stroke={pal.shine}
          strokeWidth={13}
          strokeLinecap="round"
          opacity={0.34 + absT * 0.16}
        />
        <circle
          cx={shadowOnLeft ? -22 : 22}
          cy={-162}
          r={5}
          fill={pal.shine}
          opacity={0.32}
        />
      </g>

      {/* Sculpted integrated interior flow/curl/part lines */}
      {lines.length > 0 ? (
        <g
          transform={`translate(${(t * 5).toFixed(1)} ${(ty * 3.5).toFixed(1)})`}
          fill="none"
          stroke={pal.detailInk}
          strokeWidth={style === 'swoop' ? 5.6 : 4.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={style === 'swoop' ? 0.94 : 0.84}
        >
          {lines.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      ) : null}

      {/* Uniform bold ink outline LAST */}
      <path d={mainD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />

      {/* Foreground accessories anchored accurately to the character's right side
          (viewer's LEFT at 6 o'clock front; swinging forward when turning right +t). */}
      {style === 'afro' && t > -0.82 ? (
        <AfroPick x={-114 + t * 52} y={-158} rot={-32 + t * 14} ink={ink} scale={Math.max(0.75, 1 + t * 0.1)} />
      ) : null}
      {style === 'sidePony' && t > -0.7 ? (
        <CoralBow x={-106 + t * 34} y={-122} rot={-28 + t * 12} ink={ink} scale={Math.max(0.78, 1 + t * 0.08)} />
      ) : null}
      {style === 'halfUp' && t > -0.6 ? (
        <PearlBarrette x={-82 + t * 44} y={-108} rot={-22 + t * 10} ink={ink} scale={Math.max(0.76, 1 + t * 0.08)} />
      ) : null}
      {style === 'pompadour' && t > 0.15 ? (
        <TortoiseComb x={-104 + t * 28} y={-76} rot={-14} ink={ink} scale={0.92} />
      ) : null}
    </g>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Back-view hair coverage drawn OVER HEAD_D when backView is true.
// Preserves majority-back shadow invariant with subtle lit-edge rim sheen.
// ─────────────────────────────────────────────────────────────────────────────
export const HairBackView: FC<HairProps> = ({
  style = 'swoop',
  cx = 0,
  cy = 0,
  r = 100,
  color = COLORS.hair,
  dark,
  light,
  ink = COLORS.ink,
  turn = 0,
  shadowBoost = 0,
}) => {
  const clipId = `hair-backview-${useId().replace(/:/g, '')}`;
  if (style === 'none') return null;
  const pal = deriveHairPalette(color, ink, light, dark);
  const t = Math.max(-1, Math.min(1, turn || 0));
  const absT = Math.abs(t);
  const boost = Math.max(0, Math.min(0.2, shadowBoost || 0));
  const shadowOnLeft = t > 0;

  // Horseshoe / wing back fringes exposing the real bare crown dome.
  if (style === 'balding' || style === 'combover' || style === 'einstein') {
    const fringeD =
      style === 'einstein'
        ? 'M -124 -86 C -160 -86 -178 -50 -154 -26 C -180 -4 -170 32 -140 38 C -134 58 -112 66 -88 54 C -58 44 -30 56 0 54 C 30 56 58 44 88 54 C 112 66 134 58 140 38 C 170 32 180 -4 154 -26 C 178 -50 160 -86 124 -86 C 112 -62 96 -28 80 -12 C 56 -2 28 2 0 2 C -28 2 -56 -2 -80 -12 C -96 -28 -112 -62 -124 -86 Z'
        : 'M -118 -24 C -130 8 -124 40 -106 54 C -74 36 -38 48 0 46 C 38 48 74 36 106 54 C 124 40 130 8 118 -24 C 108 -4 96 6 82 2 C 56 12 28 16 0 16 C -28 16 -56 12 -82 2 C -96 6 -108 -4 -118 -24 Z';
    return (
      <g transform={`translate(${cx} ${cy}) scale(${r / 100})`}>
        <path
          d="M -38 -104 C -12 -116 16 -116 40 -104"
          fill="none"
          stroke={COLORS.skinLight}
          strokeWidth={10}
          strokeLinecap="round"
          opacity={0.48}
        />
        <path d={fringeD} fill={pal.base} />
        <path d={fringeD} fill={pal.shade} opacity={Math.min(0.68, 0.42 + boost)} />
        {style === 'einstein' ? (
          <g fill="none" stroke={pal.detailInk} strokeWidth={4.2} strokeLinecap="round" opacity={0.8}>
            <path d="M -144 -42 C -126 -54 -106 -46 -102 -28" />
            <path d="M 144 -42 C 126 -54 106 -46 102 -28" />
            <path d="M -124 12 C -106 2 -88 8 -84 22" />
            <path d="M 124 12 C 106 2 88 8 84 22" />
          </g>
        ) : style === 'combover' ? (
          <g fill="none" strokeLinecap="round">
            <path d="M -112 -22 C -62 -68 24 -70 98 -24" stroke={ink} strokeWidth={13} />
            <path d="M -112 -22 C -62 -68 24 -70 98 -24" stroke={pal.base} strokeWidth={6} />
          </g>
        ) : null}
        <path d={fringeD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      </g>
    );
  }

  // Friar tonsure: full outer hair ring with an oval bald-spot hole cut out
  // using evenodd fill so the character's real skin tone shows straight through.
  if (style === 'friar') {
    const outerD =
      'M -118 28 C -132 -6 -136 -54 -122 -96 C -108 -132 -74 -154 -32 -160 C -2 -164 28 -162 56 -152 C 92 -138 118 -112 126 -76 C 134 -38 130 2 114 34 C 94 42 72 44 52 48 C 32 52 14 60 -2 58 C -18 56 -36 44 -58 44 C -80 44 -102 42 -118 28 Z';
    const holeCx = -t * 14;
    const holeCy = -70;
    const holeRx = 62;
    const holeRy = 44;
    const holeD = `M ${holeCx - holeRx} ${holeCy} A ${holeRx} ${holeRy} 0 1 0 ${holeCx + holeRx} ${holeCy} A ${holeRx} ${holeRy} 0 1 0 ${holeCx - holeRx} ${holeCy} Z`;
    const ringD = `${outerD} ${holeD}`;
    return (
      <g transform={`translate(${cx} ${cy}) scale(${r / 100})`}>
        <path d={ringD} fill={pal.base} fillRule="evenodd" />
        <path d={ringD} fill={pal.shade} fillRule="evenodd" opacity={Math.min(0.68, 0.44 + boost)} />
        <path
          d={`M ${(holeCx - 28).toFixed(1)} ${holeCy - 18} C ${(holeCx - 6).toFixed(1)} ${holeCy - 28} ${(holeCx + 18).toFixed(1)} ${holeCy - 24} ${(holeCx + 30).toFixed(1)} ${holeCy - 12}`}
          fill="none"
          stroke={COLORS.skinLight}
          strokeWidth={8}
          strokeLinecap="round"
          opacity={0.54}
        />
        <path d={outerD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d={holeD} fill="none" stroke={ink} strokeWidth={STROKE.outline * 0.85} />
      </g>
    );
  }

  let capD =
    'M -116 28 C -132 -6 -136 -54 -122 -98 C -108 -134 -74 -156 -32 -162 C -2 -166 28 -164 58 -154 C 94 -140 120 -114 128 -78 C 136 -40 130 2 114 34 C 96 42 74 44 54 48 C 34 52 16 62 0 60 C -18 58 -36 46 -58 46 C -80 46 -102 42 -116 28 Z';
  let strands: string[] = [
    'M -52 -118 C -24 -138 14 -140 48 -124',
    'M 22 -104 C 48 -98 72 -82 88 -58',
    'M -84 -78 C -72 -96 -52 -108 -30 -112',
  ];

  if (style === 'bob') {
    capD =
      'M -128 118 C -146 68 -146 -12 -128 -78 C -112 -134 -68 -160 0 -162 C 68 -160 112 -134 128 -78 C 146 -12 146 68 128 118 C 86 128 -86 128 -128 118 Z';
    strands = ['M -72 -110 C -84 -42 -84 36 -74 96', 'M 72 -110 C 84 -42 84 36 74 96'];
  } else if (style === 'curly') {
    capD =
      'M -112 36 C -138 26 -148 -8 -134 -34 C -154 -60 -144 -100 -116 -112 C -126 -144 -96 -174 -62 -170 C -44 -194 -10 -196 14 -180 C 40 -196 78 -188 88 -160 C 118 -166 142 -138 132 -108 C 154 -90 148 -54 130 -34 C 142 -8 134 26 110 38 C 90 54 66 44 46 58 C 24 44 0 64 -24 48 C -48 64 -70 44 -92 54 C -102 48 -108 42 -112 36 Z';
    strands = [
      'M -72 -130 C -56 -146 -32 -144 -24 -126',
      'M 22 -144 C 42 -156 68 -144 68 -124',
      'M -38 -62 C -20 -78 10 -76 22 -58',
    ];
  } else if (style === 'spiky') {
    capD =
      'M -116 32 C -130 -6 -134 -46 -122 -84 L -146 -104 L -106 -116 C -102 -146 -82 -168 -54 -184 L -40 -150 C -20 -178 4 -194 34 -198 L 30 -154 C 58 -174 86 -180 108 -170 L 84 -132 C 112 -134 132 -120 142 -100 L 116 -82 C 134 -48 132 -4 114 34 C 92 48 64 42 44 52 C 20 44 0 62 -24 48 C -48 56 -78 42 -100 44 C -108 40 -112 36 -116 32 Z';
    strands = ['M -38 -134 C -24 -118 -8 -98 0 -76', 'M 36 -134 C 48 -114 58 -94 64 -72'];
  } else if (style === 'short') {
    capD =
      'M -116 26 C -130 -6 -132 -52 -120 -94 C -106 -130 -74 -152 -32 -158 C -2 -162 28 -160 56 -150 C 92 -138 116 -112 124 -76 C 132 -40 128 0 112 30 C 92 38 68 40 48 44 C 28 48 12 56 -2 54 C -18 52 -34 40 -54 40 C -76 40 -98 38 -116 26 Z';
    strands = ['M -44 -116 C -16 -134 18 -134 48 -120'];
  } else if (style === 'bun' || style === 'ponytail') {
    capD =
      'M -116 28 C -130 -4 -132 -50 -120 -92 C -106 -128 -74 -150 0 -154 C 74 -150 106 -128 120 -92 C 132 -50 130 -4 116 28 C 94 42 66 36 42 46 C 20 38 0 52 -20 40 C -44 48 -72 36 -96 42 C -106 38 -112 34 -116 28 Z';
    strands = ['M -54 -116 C -26 -88 -10 -46 -6 -18', 'M 54 -116 C 26 -88 10 -46 6 -18'];
  } else if (style === 'receding') {
    capD =
      'M -116 22 C -132 -10 -134 -56 -120 -98 C -106 -134 -72 -156 -32 -162 C -2 -166 28 -164 56 -156 C 90 -144 116 -118 126 -80 C 134 -44 132 -6 116 22 C 94 32 70 28 48 34 C 24 40 12 44 0 42 C -14 40 -28 32 -48 32 C -70 32 -94 32 -116 22 Z';
    strands = ['M -68 -112 C -34 -132 10 -134 52 -120', 'M -42 -66 C -14 -78 18 -78 46 -66'];
  } else if (style === 'longBob') {
    capD =
      'M -132 168 C -152 104 -152 0 -132 -78 C -114 -134 -68 -160 0 -162 C 68 -160 114 -134 132 -78 C 152 0 152 104 132 168 C 88 180 -88 180 -132 168 Z';
    strands = ['M -74 -110 C -88 -26 -88 68 -78 144', 'M 74 -110 C 88 -26 88 68 78 144'];
  } else if (style === 'buzz') {
    capD =
      'M -118 24 C -126 -4 -128 -48 -118 -86 C -106 -120 -74 -138 -32 -142 C -2 -145 28 -144 56 -136 C 90 -126 112 -104 120 -72 C 126 -40 124 -4 118 24 C 90 30 56 34 0 34 C -56 34 -90 30 -118 24 Z';
    strands = ['M -52 -108 C -18 -118 18 -118 52 -108'];
  } else if (style === 'sidePart') {
    capD =
      'M -116 28 C -132 -6 -134 -52 -122 -94 C -108 -132 -74 -154 -32 -160 C -2 -164 28 -162 58 -152 C 94 -140 118 -114 126 -78 C 134 -42 130 -2 114 28 C 94 38 70 38 48 44 C 28 48 12 54 -2 52 C -18 50 -36 38 -56 38 C -76 38 -98 36 -116 28 Z';
    strands = [
      'M -50 -150 C -44 -108 -34 -62 -20 -18',
      'M -24 -116 C 14 -128 50 -124 80 -104',
    ];
  } else if (style === 'slickBack') {
    capD =
      'M -116 26 C -132 -6 -134 -54 -122 -96 C -108 -132 -74 -154 -32 -160 C -2 -164 28 -162 58 -152 C 94 -140 118 -114 126 -78 C 134 -42 130 -4 114 26 C 92 36 68 38 46 42 C 24 46 12 52 0 50 C -14 48 -28 40 -48 40 C -70 40 -94 36 -116 26 Z';
    strands = [
      'M -58 -126 C -52 -78 -48 -32 -48 14',
      'M -20 -140 C -16 -90 -14 -38 -14 18',
      'M 20 -140 C 16 -90 14 -38 14 18',
      'M 58 -126 C 52 -78 48 -32 48 14',
    ];
  } else if (style === 'executive') {
    capD =
      'M -114 28 C -132 -4 -138 -56 -126 -104 C -114 -148 -80 -178 -36 -186 C -12 -190 12 -190 36 -186 C 80 -178 114 -148 126 -104 C 138 -56 132 -4 114 28 C 92 38 68 42 44 46 C 22 50 10 54 0 54 C -10 54 -22 50 -44 46 C -68 42 -92 38 -114 28 Z';
    strands = [
      'M -68 -134 C -62 -86 -56 -36 -54 12',
      'M -30 -156 C -26 -104 -22 -48 -20 18',
      'M 0 -162 C 0 -108 0 -52 0 22',
      'M 30 -156 C 26 -104 22 -48 20 18',
      'M 68 -134 C 62 -86 56 -36 54 12',
    ];
  } else if (style === 'lowBun') {
    capD =
      'M -116 34 C -130 -2 -132 -50 -120 -92 C -106 -128 -74 -150 0 -154 C 74 -150 106 -128 120 -92 C 132 -50 130 -2 116 34 C 92 48 64 46 38 52 C 18 56 0 60 -18 56 C -42 50 -74 48 -116 34 Z';
    strands = [
      'M 0 -150 C 0 -98 0 -46 0 -2',
      'M -52 -118 C -30 -84 -16 -38 -12 -6',
      'M 52 -118 C 30 -84 16 -38 12 -6',
    ];
  } else if (style === 'spaceBuns' || style === 'braids' || style === 'sidePony') {
    capD =
      'M -116 30 C -130 -4 -132 -50 -120 -92 C -106 -128 -74 -150 0 -154 C 74 -150 106 -128 120 -92 C 132 -50 130 -4 116 30 C 94 44 66 38 42 48 C 20 40 0 54 -20 42 C -44 50 -72 38 -96 44 C -106 40 -112 36 -116 30 Z';
    strands =
      style === 'braids'
        ? [
            'M 0 -150 L -10 -126 L 10 -102 L -10 -78 L 10 -54 L -8 -28 L 0 0',
            'M -52 -122 C -68 -84 -78 -40 -78 2',
            'M 52 -122 C 68 -84 78 -40 78 2',
          ]
        : style === 'spaceBuns'
          ? ['M 0 -150 C 0 -100 0 -48 0 0', 'M -50 -116 C -28 -86 -16 -46 -12 -14', 'M 50 -116 C 28 -86 16 -46 12 -14']
          : ['M -62 -116 C -10 -96 42 -78 86 -52', 'M -46 -72 C 4 -58 46 -44 82 -26'];
  } else if (style === 'afro') {
    capD =
      'M -126 42 C -156 38 -174 10 -162 -18 C -188 -42 -186 -82 -160 -104 C -174 -138 -150 -174 -112 -176 C -98 -206 -58 -220 -28 -202 C -10 -226 10 -226 28 -202 C 58 -220 98 -206 112 -176 C 150 -174 174 -138 160 -104 C 186 -82 188 -42 162 -18 C 174 10 156 38 126 42 C 102 62 72 50 48 64 C 24 50 0 70 -24 54 C -48 70 -74 50 -98 62 C -110 56 -118 50 -126 42 Z';
    strands = [
      'M -102 -136 C -84 -152 -60 -144 -58 -124',
      'M 22 -156 C 42 -170 68 -160 66 -138',
      'M -38 -68 C -18 -84 12 -82 24 -62',
      'M -124 -28 C -106 -42 -84 -32 -84 -14',
      'M 88 -28 C 106 -42 126 -30 124 -12',
    ];
  } else if (style === 'pompadour') {
    capD =
      'M -112 24 C -126 -8 -132 -52 -120 -98 C -108 -138 -74 -168 -36 -180 C -12 -188 12 -188 36 -180 C 74 -168 108 -138 120 -98 C 132 -52 126 -8 112 24 C 92 34 66 30 42 40 C 20 50 0 60 0 60 C 0 60 -20 50 -42 40 C -66 30 -92 34 -112 24 Z';
    strands = [
      'M -68 -118 C -36 -64 -12 -10 0 42',
      'M 68 -118 C 36 -64 12 -10 0 42',
      'M -38 -144 C -16 -96 -6 -48 0 0',
      'M 38 -144 C 16 -96 6 -48 0 0',
    ];
  } else if (style === 'halfUp') {
    capD =
      'M -128 124 C -148 76 -148 -10 -128 -78 C -112 -134 -68 -160 0 -162 C 68 -160 112 -134 128 -78 C 148 -10 148 76 128 124 C 86 138 -86 138 -128 124 Z';
    strands = [
      'M -68 -102 C -40 -76 -18 -54 -6 -38',
      'M 68 -102 C 40 -76 18 -54 6 -38',
      'M -72 2 C -84 44 -82 86 -72 114',
      'M 72 2 C 84 44 82 86 72 114',
    ];
  }

  return (
    <g transform={`translate(${cx} ${cy}) scale(${r / 100})`}>
      <defs>
        <clipPath id={clipId}>
          <path d={capD} />
        </clipPath>
      </defs>
      {/* Back hemisphere majority-in-shadow base */}
      <path d={capD} fill={pal.base} />
      <g clipPath={`url(#${clipId})`}>
        <path d={capD} fill={pal.shade} opacity={Math.min(0.76, 0.56 + boost * 0.6)} />
        <ellipse
          cx={absT < 0.08 ? 0 : shadowOnLeft ? -34 : 34}
          cy={-26}
          rx={130}
          ry={150}
          fill={pal.deep}
          opacity={Math.min(0.42, 0.24 + boost * 0.5)}
        />
        {/* Subtle wrap-around rim sheen on lit outer edge(s) */}
        {absT < 0.08 ? (
          <>
            <path d="M -28 -144 C -66 -136 -94 -112 -106 -76" fill="none" stroke={pal.shine} strokeWidth={9} strokeLinecap="round" opacity={0.28} />
            <path d="M 28 -144 C 66 -136 94 -112 106 -76" fill="none" stroke={pal.shine} strokeWidth={9} strokeLinecap="round" opacity={0.28} />
          </>
        ) : (
          <path
            d={shadowOnLeft ? 'M 28 -144 C 66 -136 94 -112 106 -76' : 'M -28 -144 C -66 -136 -94 -112 -106 -76'}
            fill="none"
            stroke={pal.shine}
            strokeWidth={11}
            strokeLinecap="round"
            opacity={0.34 + absT * 0.14}
          />
        )}
      </g>
      <g
        transform={`translate(${(-t * 14).toFixed(1)} 0)`}
        fill="none"
        stroke={pal.detailInk}
        strokeWidth={4.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.78}
      >
        {strands.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <path d={capD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />

      {/* Back-mounted hair buns / ponytail */}
      {style === 'bun' ? (
        <g transform={`translate(${(-t * 28).toFixed(1)} 0)`}>
          <circle cx={0} cy={-38} r={42} fill={pal.base} />
          <circle cx={0} cy={-38} r={42} fill={pal.shade} opacity={0.44} />
          <path d="M -20 -58 C -4 -70 16 -64 20 -46" fill="none" stroke={pal.shine} strokeWidth={7} strokeLinecap="round" opacity={0.34} />
          <circle cx={0} cy={-38} r={42} fill="none" stroke={ink} strokeWidth={STROKE.outline} />
          <circle cx={0} cy={-38} r={46} fill="none" stroke={COLORS.sweater} strokeWidth={6} opacity={0.92} />
          <circle cx={0} cy={-38} r={49} fill="none" stroke={ink} strokeWidth={STROKE.detail} />
        </g>
      ) : null}
      {style === 'lowBun' ? (
        <g transform={`translate(${(-t * 28).toFixed(1)} 0)`}>
          <line x1={-56} y1={14} x2={56} y2={62} stroke={ink} strokeWidth={11} strokeLinecap="round" />
          <line x1={-56} y1={14} x2={56} y2={62} stroke="#D8A84E" strokeWidth={5} strokeLinecap="round" />
          <circle cx={-56} cy={14} r={8.5} fill="#D8A84E" stroke={ink} strokeWidth={STROKE.detail} />
          <circle cx={0} cy={40} r={40} fill={pal.base} />
          <circle cx={0} cy={40} r={40} fill={pal.shade} opacity={0.44} />
          <path d="M -22 22 C -6 10 14 14 18 30" fill="none" stroke={pal.detailInk} strokeWidth={4.2} strokeLinecap="round" opacity={0.76} />
          <circle cx={0} cy={40} r={40} fill="none" stroke={ink} strokeWidth={STROKE.outline} />
          <circle cx={0} cy={40} r={44} fill="none" stroke={COLORS.sweater} strokeWidth={5.5} opacity={0.92} />
          <circle cx={0} cy={40} r={47} fill="none" stroke={ink} strokeWidth={STROKE.detail} />
        </g>
      ) : null}
      {style === 'ponytail' ? (
        <g transform={`translate(${(-t * 28).toFixed(1)} 0)`}>
          <path
            d="M -22 -42 C -42 18 -48 86 -20 138 C -6 160 12 156 24 132 C 48 82 42 18 22 -42 Z"
            fill={pal.base}
          />
          <path
            d="M -22 -42 C -42 18 -48 86 -20 138 C -6 160 12 156 24 132 C 48 82 42 18 22 -42 Z"
            fill={pal.shade}
            opacity={0.46}
          />
          <path
            d="M -22 -42 C -42 18 -48 86 -20 138 C -6 160 12 156 24 132 C 48 82 42 18 22 -42 Z"
            fill="none"
            stroke={ink}
            strokeWidth={STROKE.outline}
            strokeLinejoin="round"
          />
          <rect x={-26} y={-52} width={52} height={16} rx={8} fill={COLORS.sweater} stroke={ink} strokeWidth={STROKE.detail} />
        </g>
      ) : null}

      {/* Space buns on back view */}
      {style === 'spaceBuns' ? (
        <g transform={`translate(${(-t * 24).toFixed(1)} 0)`}>
          <SpaceBunPuff
            cx={-106}
            cy={-146}
            r={Math.max(36, 46 - t * 6)}
            base={pal.base}
            shade={pal.shade}
            shine={pal.shine}
            detailInk={pal.detailInk}
            ink={ink}
            bandRot={34}
          />
          <SpaceBunPuff
            cx={106}
            cy={-146}
            r={Math.max(36, 46 + t * 6)}
            base={pal.base}
            shade={pal.shade}
            shine={pal.shine}
            detailInk={pal.detailInk}
            ink={ink}
            bandRot={-34}
          />
        </g>
      ) : null}

      {/* Twin braids on back view */}
      {style === 'braids' ? (
        <g transform={`translate(${(-t * 22).toFixed(1)} 0)`}>
          <BraidStrand x={-96} y={4} base={pal.base} shade={pal.shade} detailInk={pal.detailInk} ink={ink} curve={-8} />
          <BraidStrand x={96} y={4} base={pal.base} shade={pal.shade} detailInk={pal.detailInk} ink={ink} curve={8} />
        </g>
      ) : null}

      {/* Side ponytail flipped to VIEWER'S RIGHT (+X) on 12 o'clock back view! */}
      {style === 'sidePony' ? (
        <g transform={`translate(${(-t * 26).toFixed(1)} 0)`}>
          <path
            d="M 102 -84 C 156 -110 212 -74 218 -6 C 222 52 194 102 158 124 C 170 78 168 24 148 -18 C 134 -46 116 -62 96 -54 Z"
            fill={pal.base}
          />
          <path
            d="M 102 -84 C 156 -110 212 -74 218 -6 C 222 52 194 102 158 124 C 170 78 168 24 148 -18 C 134 -46 116 -62 96 -54 Z"
            fill={pal.shade}
            opacity={0.44}
          />
          <path
            d="M 102 -84 C 156 -110 212 -74 218 -6 C 222 52 194 102 158 124 C 170 78 168 24 148 -18 C 134 -46 116 -62 96 -54 Z"
            fill="none"
            stroke={ink}
            strokeWidth={STROKE.outline}
            strokeLinejoin="round"
          />
          <CoralBow x={108} y={-80} rot={26} ink={ink} scale={1.04} />
        </g>
      ) : null}

      {/* Afro pick flipped to VIEWER'S RIGHT (+X) on 12 o'clock back view! */}
      {style === 'afro' ? (
        <AfroPick x={112 - t * 24} y={-156} rot={32} ink={ink} />
      ) : null}

      {/* Tortoiseshell comb gleaming neatly on back of pompadour */}
      {style === 'pompadour' ? (
        <TortoiseComb x={-t * 20} y={-44} rot={0} ink={ink} scale={1.05} />
      ) : null}

      {/* Half-up back bow/barrette centered on upper back + pearl clip on character's right */}
      {style === 'halfUp' ? (
        <g transform={`translate(${(-t * 24).toFixed(1)} 0)`}>
          <PearlBarrette x={0} y={-36} rot={0} ink={ink} scale={1.12} />
        </g>
      ) : null}
    </g>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Side-profile / rear-3/4 hair view (drawn facing right, mirrored for dir=-1).
// ─────────────────────────────────────────────────────────────────────────────
export const HairProfileView: FC<HairProps & {dir?: -1 | 1; rear?: boolean}> = ({
  style = 'bob',
  dir = 1,
  rear = false,
  cx = 0,
  cy = 0,
  r = 100,
  color = COLORS.hair,
  dark,
  light,
  ink = COLORS.ink,
  shadowBoost = 0,
}) => {
  const clipId = `hair-profile-${useId().replace(/:/g, '')}`;
  if (style === 'none') return null;
  const pal = deriveHairPalette(color, ink, light, dark);
  const mirror = dir < 0 ? ' scale(-1 1)' : '';
  const boost = Math.max(0, Math.min(0.2, shadowBoost || 0));

  // Side-profile partial-crown styles
  if (style === 'balding' || style === 'combover' || style === 'einstein' || style === 'friar') {
    let tuftD: string;
    if (style === 'einstein') {
      tuftD = rear
        ? 'M -124 -86 C -162 -88 -182 -52 -158 -28 C -186 -6 -178 34 -144 42 C -128 66 -88 72 -52 58 C -14 64 26 56 54 44 C 58 20 56 -6 46 -22 C 8 -14 -48 -18 -96 -42 C -112 -52 -120 -70 -124 -86 Z'
        : 'M -124 -88 C -166 -90 -188 -52 -160 -24 C -192 -2 -178 40 -142 46 C -124 72 -78 76 -42 58 C -22 46 -18 20 -18 -8 C -46 -4 -78 -14 -102 -36 C -114 -50 -120 -68 -124 -88 Z';
    } else if (style === 'friar') {
      tuftD = rear
        ? 'M -124 -52 C -140 -14 -138 26 -116 48 C -76 64 -26 60 24 48 C 46 38 56 12 58 -18 C 58 -28 56 -36 52 -42 C 6 -34 -56 -34 -102 -46 C -112 -48 -118 -50 -124 -52 Z'
        : 'M -124 -52 C -140 -14 -138 26 -116 48 C -88 64 -50 62 -22 48 C -14 26 -18 -6 -10 -34 C -44 -28 -84 -32 -108 -44 C -114 -46 -120 -50 -124 -52 Z';
    } else {
      tuftD = rear
        ? 'M -124 -42 C -140 -6 -136 30 -114 50 C -74 64 -26 60 22 48 C 44 40 54 16 56 -12 C 12 -4 -48 -8 -96 -26 C -110 -32 -120 -38 -124 -42 Z'
        : 'M -124 -42 C -140 -10 -138 28 -118 50 C -90 66 -54 64 -26 50 C -18 28 -24 0 -16 -24 C -46 -12 -82 -14 -106 -28 C -114 -34 -120 -38 -124 -42 Z';
    }
    const combStrands =
      style === 'combover'
        ? [
            'M -102 -40 C -46 -116 32 -122 88 -74',
            'M -96 -22 C -42 -98 34 -104 96 -58',
            'M -84 -6 C -32 -78 40 -84 98 -42',
          ]
        : [];
    return (
      <g transform={`translate(${cx} ${cy}) scale(${r / 100})${mirror}`}>
        <path
          d="M 42 -114 C 68 -106 88 -90 98 -68"
          fill="none"
          stroke={COLORS.skinLight}
          strokeWidth={11}
          strokeLinecap="round"
          opacity={0.62}
        />
        <path d={tuftD} fill={pal.base} />
        <clipPath id={clipId}>
          <path d={tuftD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={-124} cy={10} rx={rear ? 76 : 56} ry={78} fill={pal.shade} opacity={Math.min(0.76, 0.48 + boost)} />
        </g>
        {style === 'einstein' ? (
          <g fill="none" stroke={pal.detailInk} strokeWidth={4.2} strokeLinecap="round" opacity={0.82}>
            <path d="M -148 -42 C -126 -54 -104 -46 -98 -28" />
            <path d="M -144 6 C -122 -6 -102 2 -96 18" />
            <path d="M -118 -74 C -100 -82 -84 -70 -84 -54" />
          </g>
        ) : style === 'combover' ? (
          <g fill="none" strokeLinecap="round">
            {combStrands.map((d, i) => (
              <path key={`pco-o-${i}`} d={d} stroke={ink} strokeWidth={13} />
            ))}
            {combStrands.map((d, i) => (
              <path key={`pco-c-${i}`} d={d} stroke={pal.base} strokeWidth={6} />
            ))}
          </g>
        ) : (
          <path d="M -98 -2 C -86 10 -84 26 -90 38" fill="none" stroke={pal.detailInk} strokeWidth={4} strokeLinecap="round" opacity={0.82} />
        )}
        <path d={tuftD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      </g>
    );
  }

  let mainD: string;
  let strands: string[] = [];

  if (rear) {
    // Rear 3/4 (2 & 10 o'clock): hair wraps deep across back of skull.
    mainD =
      'M 52 98 C -8 114 -96 106 -142 68 C -166 30 -168 -36 -146 -90 C -126 -136 -86 -166 -28 -178 C 36 -186 96 -164 124 -120 C 138 -96 138 -74 124 -64 C 102 -66 80 -64 62 -52 C 50 -22 52 24 54 62 C 54 78 54 88 52 98 Z';
    if (style === 'swoop') {
      mainD =
        'M 50 48 C -12 58 -92 50 -134 16 C -158 -22 -158 -82 -134 -126 C -112 -162 -68 -182 -16 -182 C 44 -182 94 -160 120 -122 C 136 -98 136 -74 122 -64 C 100 -68 78 -66 60 -52 C 50 -24 50 14 50 48 Z';
      strands = ['M -56 -118 C -24 -138 14 -140 48 -124', 'M -84 -72 C -64 -92 -38 -104 -14 -108'];
    } else if (style === 'short') {
      mainD =
        'M 48 40 C -14 48 -88 40 -128 8 C -150 -28 -150 -80 -126 -122 C -104 -158 -62 -176 -12 -176 C 44 -176 92 -154 118 -118 C 132 -96 132 -74 118 -64 C 98 -68 76 -66 58 -52 C 48 -24 48 10 48 40 Z';
      strands = ['M -48 -116 C -18 -134 18 -134 48 -120'];
    } else if (style === 'curly') {
      mainD =
        'M 46 54 C 12 68 -36 66 -66 54 C -102 64 -138 48 -150 16 C -172 -10 -168 -52 -144 -76 C -154 -112 -134 -150 -98 -160 C -80 -190 -38 -200 -6 -182 C 26 -200 68 -192 84 -164 C 114 -166 136 -138 128 -106 C 144 -90 140 -66 116 -58 C 96 -66 74 -68 58 -52 C 48 -26 48 16 46 54 Z';
      strands = ['M -88 -126 C -70 -142 -48 -138 -44 -118', 'M -12 -150 C 8 -160 28 -150 28 -132'];
    } else if (style === 'spiky') {
      mainD =
        'M 48 44 C -8 54 -72 48 -114 26 L -156 14 L -126 -16 C -148 -38 -150 -66 -136 -90 L -170 -116 L -118 -126 C -114 -156 -90 -180 -56 -196 L -46 -158 C -22 -186 8 -202 40 -206 L 36 -162 C 66 -180 94 -182 116 -168 L 94 -132 C 122 -128 138 -108 138 -84 C 132 -68 118 -64 102 -64 C 84 -66 68 -64 56 -50 C 48 -22 48 14 48 44 Z';
      strands = ['M -44 -140 C -26 -126 -10 -108 -4 -88'];
    } else if (style === 'bun' || style === 'ponytail' || style === 'lowBun') {
      mainD =
        'M 48 44 C -10 52 -84 44 -124 12 C -146 -22 -146 -78 -122 -122 C -98 -158 -54 -176 -2 -176 C 52 -176 96 -154 120 -116 C 134 -94 134 -74 118 -64 C 98 -68 78 -66 60 -52 C 48 -24 48 12 48 44 Z';
      strands = ['M -54 -114 C -26 -88 -12 -46 -8 -18'];
    } else if (style === 'receding') {
      mainD =
        'M 48 40 C -14 48 -88 40 -128 8 C -150 -28 -150 -80 -126 -122 C -104 -158 -62 -176 -12 -176 C 36 -176 74 -160 94 -132 C 88 -114 70 -104 54 -100 C 42 -96 36 -74 44 -52 C 48 -22 48 12 48 40 Z';
      strands = ['M -62 -118 C -30 -138 10 -138 44 -122'];
    } else if (style === 'longBob') {
      mainD =
        'M 54 158 C -8 176 -98 166 -148 120 C -172 68 -172 -24 -148 -88 C -128 -134 -86 -166 -28 -178 C 36 -186 96 -164 124 -120 C 138 -96 138 -74 124 -64 C 102 -66 80 -64 62 -52 C 50 -16 52 56 54 114 C 54 134 54 148 54 158 Z';
      strands = ['M -74 -106 C -88 -24 -88 64 -76 132'];
    } else if (style === 'buzz') {
      mainD =
        'M 46 34 C -14 40 -86 34 -120 4 C -138 -28 -138 -76 -118 -114 C -98 -144 -60 -158 -14 -158 C 40 -158 84 -140 108 -110 C 122 -92 122 -74 108 -66 C 90 -70 72 -68 56 -56 C 46 -28 46 6 46 34 Z';
      strands = ['M -48 -114 C -18 -128 18 -128 48 -116'];
    } else if (style === 'sidePart') {
      mainD =
        'M 48 42 C -14 50 -88 42 -128 10 C -150 -26 -152 -78 -128 -122 C -106 -158 -62 -176 -12 -176 C 44 -176 92 -154 118 -118 C 134 -96 134 -74 120 -64 C 98 -68 76 -66 58 -52 C 48 -24 48 12 48 42 Z';
      strands = ['M -48 -118 C -14 -134 26 -132 58 -114', 'M -76 -76 C -54 -94 -28 -104 0 -106'];
    } else if (style === 'slickBack') {
      mainD =
        'M 48 40 C -14 48 -88 40 -128 8 C -150 -28 -150 -80 -126 -122 C -104 -158 -62 -176 -12 -176 C 40 -176 84 -158 108 -124 C 118 -108 116 -92 100 -84 C 82 -82 64 -76 50 -60 C 46 -28 48 8 48 40 Z';
      strands = [
        'M -74 -116 C -26 -140 28 -142 74 -120',
        'M -88 -66 C -38 -88 18 -90 66 -74',
      ];
    } else if (style === 'executive') {
      mainD =
        'M 48 42 C -12 52 -88 42 -128 10 C -152 -28 -154 -84 -128 -132 C -104 -172 -60 -192 -8 -192 C 44 -192 90 -170 114 -130 C 124 -112 120 -94 102 -84 C 84 -80 66 -72 52 -54 C 46 -24 48 10 48 42 Z';
      strands = [
        'M -76 -126 C -26 -152 30 -154 78 -130',
        'M -92 -76 C -40 -100 18 -102 68 -84',
        'M -70 -26 C -28 -44 16 -46 46 -38',
      ];
    } else if (style === 'spaceBuns' || style === 'braids' || style === 'sidePony') {
      mainD =
        'M 48 44 C -10 52 -84 44 -124 12 C -146 -22 -146 -78 -122 -122 C -98 -158 -54 -176 -2 -176 C 52 -176 96 -154 120 -116 C 134 -94 134 -74 118 -64 C 98 -68 78 -66 60 -52 C 48 -24 48 12 48 44 Z';
      strands =
        style === 'braids'
          ? ['M -58 -118 C -72 -76 -78 -30 -72 16']
          : ['M -54 -114 C -26 -88 -12 -46 -8 -18'];
    } else if (style === 'afro') {
      mainD =
        'M 52 54 C 14 70 -38 72 -74 58 C -114 70 -154 48 -162 12 C -192 -12 -192 -56 -166 -80 C -186 -116 -168 -160 -130 -170 C -112 -204 -68 -220 -34 -202 C 0 -224 48 -216 70 -186 C 106 -192 138 -164 134 -128 C 156 -108 152 -74 124 -64 C 102 -72 78 -72 60 -54 C 50 -24 52 18 52 54 Z';
      strands = [
        'M -102 -136 C -84 -152 -60 -144 -58 -124',
        'M -16 -168 C 8 -180 32 -168 30 -146',
        'M -132 -44 C -112 -58 -88 -48 -88 -28',
      ];
    } else if (style === 'pompadour') {
      mainD =
        'M 48 42 C -14 50 -88 40 -128 8 C -150 -28 -150 -82 -126 -128 C -104 -168 -60 -196 0 -208 C 66 -218 122 -196 146 -156 C 162 -128 154 -96 130 -84 C 104 -80 76 -72 56 -52 C 46 -22 48 12 48 42 Z';
      strands = [
        'M -48 -152 C 4 -180 64 -180 112 -152',
        'M -64 -116 C -14 -142 46 -144 96 -122',
      ];
    } else if (style === 'halfUp') {
      mainD =
        'M 54 118 C -8 134 -96 126 -142 84 C -168 42 -168 -32 -146 -90 C -126 -136 -86 -166 -28 -178 C 36 -186 96 -164 124 -120 C 138 -96 138 -74 124 -64 C 102 -66 80 -64 62 -52 C 50 -22 52 34 54 80 C 54 96 54 108 54 118 Z';
      strands = ['M -72 -96 C -84 -32 -84 36 -74 96'];
    }
  } else {
    // Full side profile (3 & 9 o'clock)
    mainD =
      'M -34 106 C -76 112 -128 102 -152 64 C -174 26 -178 -36 -156 -90 C -138 -134 -102 -158 -68 -164 C -44 -178 -8 -186 32 -180 C 82 -174 128 -142 138 -100 C 142 -82 134 -72 120 -70 C 110 -80 98 -88 86 -86 C 68 -66 40 -52 14 -50 C -2 -48 -14 -54 -22 -64 C -30 -32 -32 10 -26 52 C -24 72 -26 92 -34 106 Z';
    if (style === 'swoop') {
      mainD =
        'M -42 54 C -84 62 -124 44 -144 10 C -166 -26 -166 -84 -140 -128 C -118 -164 -76 -184 -24 -184 C 34 -184 82 -166 112 -136 C 134 -114 146 -94 142 -78 C 138 -66 126 -62 114 -68 C 102 -80 88 -90 70 -88 C 46 -70 20 -58 -6 -58 C -18 -58 -24 -64 -28 -70 C -34 -34 -36 12 -42 54 Z';
      strands = [
        'M -18 -150 C 4 -158 22 -148 20 -132 C 18 -118 0 -114 -22 -118',
        'M 26 -138 C 50 -142 66 -128 58 -112 C 50 -98 28 -96 -6 -102',
      ];
    } else if (style === 'short') {
      mainD =
        'M -38 42 C -78 48 -116 32 -136 0 C -154 -30 -156 -80 -132 -122 C -110 -160 -68 -178 -16 -178 C 40 -178 88 -158 116 -126 C 132 -106 138 -88 132 -76 C 126 -66 112 -68 100 -76 C 78 -72 48 -58 18 -58 C -2 -58 -16 -62 -24 -68 C -30 -34 -32 8 -38 42 Z';
      strands = ['M -62 -122 C -26 -140 16 -140 54 -124'];
    } else if (style === 'curly') {
      mainD =
        'M -36 58 C -58 76 -92 78 -116 60 C -144 62 -166 36 -160 6 C -180 -18 -176 -58 -150 -80 C -160 -114 -138 -152 -104 -160 C -88 -190 -46 -202 -14 -184 C 16 -204 60 -196 76 -168 C 108 -172 134 -146 130 -114 C 148 -98 144 -72 122 -64 C 104 -74 82 -82 64 -70 C 44 -56 14 -52 -12 -64 C -26 -38 -28 -4 -26 26 C -26 42 -30 52 -36 58 Z';
      strands = [
        'M -92 -124 C -74 -140 -52 -136 -48 -116',
        'M -18 -152 C 2 -162 24 -152 24 -134',
        'M -126 -42 C -114 -62 -92 -62 -86 -44',
      ];
    } else if (style === 'spiky') {
      mainD =
        'M -38 48 C -72 56 -108 44 -130 22 L -166 10 L -136 -18 C -156 -40 -158 -68 -144 -90 L -178 -116 L -126 -126 C -124 -156 -100 -180 -68 -196 L -56 -158 C -34 -186 -4 -204 30 -208 L 26 -164 C 58 -182 88 -186 112 -174 L 88 -138 C 118 -136 140 -118 146 -94 C 142 -78 128 -72 114 -74 C 92 -84 64 -84 38 -70 C 12 -56 -10 -56 -24 -68 C -30 -32 -32 12 -38 48 Z';
      strands = ['M -44 -140 C -26 -126 -10 -108 -4 -88', 'M 32 -140 C 46 -122 58 -104 64 -84'];
    } else if (style === 'bun' || style === 'ponytail' || style === 'lowBun') {
      mainD =
        'M -34 46 C -76 54 -116 38 -136 4 C -154 -30 -154 -84 -128 -126 C -104 -162 -60 -180 -8 -180 C 48 -180 94 -158 120 -124 C 134 -104 136 -86 126 -76 C 114 -70 98 -76 86 -82 C 62 -72 34 -58 6 -58 C -10 -58 -20 -62 -26 -68 C -30 -32 -30 12 -34 46 Z';
      strands = ['M -72 -118 C -38 -104 -16 -86 -8 -66'];
    } else if (style === 'receding') {
      mainD =
        'M -38 42 C -78 48 -116 32 -136 0 C -154 -30 -156 -80 -132 -122 C -110 -160 -68 -178 -16 -178 C 32 -178 72 -162 94 -136 C 82 -118 56 -112 36 -108 C 20 -106 8 -86 6 -66 C -10 -58 -18 -62 -24 -68 C -30 -34 -32 8 -38 42 Z';
      strands = ['M -66 -122 C -32 -140 8 -142 42 -128'];
    } else if (style === 'longBob') {
      mainD =
        'M -28 164 C -78 180 -138 164 -160 112 C -182 54 -180 -32 -156 -90 C -138 -134 -102 -158 -68 -164 C -44 -178 -8 -186 32 -180 C 82 -174 128 -142 138 -100 C 142 -82 134 -72 120 -70 C 110 -80 98 -88 86 -86 C 68 -66 40 -52 14 -50 C -2 -48 -14 -54 -22 -64 C -30 -16 -30 62 -24 122 C -24 140 -24 156 -28 164 Z';
      strands = ['M -74 -102 C -88 -18 -88 68 -76 138'];
    } else if (style === 'buzz') {
      mainD =
        'M -38 34 C -76 40 -112 26 -128 -4 C -142 -32 -142 -76 -122 -114 C -102 -144 -64 -158 -16 -158 C 36 -158 78 -142 104 -116 C 118 -100 120 -86 112 -78 C 102 -74 88 -76 74 -80 C 56 -76 34 -68 12 -68 C -4 -68 -16 -70 -24 -74 C -30 -36 -32 4 -38 34 Z';
      strands = ['M -58 -116 C -24 -130 16 -130 50 -116'];
    } else if (style === 'sidePart') {
      mainD =
        'M -38 44 C -78 50 -116 34 -136 2 C -154 -28 -156 -78 -132 -122 C -110 -160 -68 -178 -16 -178 C 40 -178 88 -158 116 -126 C 134 -106 140 -86 132 -74 C 124 -64 110 -66 96 -74 C 76 -72 46 -58 16 -58 C -4 -58 -16 -62 -24 -68 C -30 -32 -32 10 -38 44 Z';
      strands = ['M -62 -122 C -20 -142 28 -142 68 -122'];
    } else if (style === 'slickBack') {
      mainD =
        'M -38 42 C -78 48 -116 32 -136 0 C -154 -30 -156 -80 -132 -122 C -110 -160 -68 -178 -16 -178 C 36 -178 80 -162 106 -130 C 116 -116 112 -102 96 -96 C 72 -90 42 -78 14 -72 C -4 -68 -16 -66 -24 -70 C -30 -34 -32 8 -38 42 Z';
      strands = [
        'M -72 -120 C -26 -144 26 -146 72 -126',
        'M -84 -78 C -38 -100 14 -102 58 -86',
      ];
    } else if (style === 'executive') {
      mainD =
        'M -38 44 C -78 52 -118 36 -138 2 C -158 -32 -158 -86 -134 -132 C -110 -174 -66 -194 -12 -194 C 42 -194 88 -174 114 -136 C 124 -120 118 -104 100 -96 C 74 -90 44 -80 16 -74 C -4 -70 -16 -68 -24 -72 C -30 -36 -32 10 -38 44 Z';
      strands = [
        'M -76 -128 C -26 -154 28 -156 76 -134',
        'M -88 -82 C -38 -106 16 -108 62 -92',
        'M -72 -28 C -30 -44 10 -46 38 -38',
      ];
    } else if (style === 'spaceBuns' || style === 'braids' || style === 'sidePony') {
      mainD =
        'M -34 46 C -76 54 -116 38 -136 4 C -154 -30 -154 -84 -128 -126 C -104 -162 -60 -180 -8 -180 C 48 -180 94 -158 120 -124 C 134 -104 136 -86 126 -76 C 114 -70 98 -76 86 -82 C 62 -72 34 -58 6 -58 C -10 -58 -20 -62 -26 -68 C -30 -32 -30 12 -34 46 Z';
      strands =
        style === 'braids'
          ? ['M -58 -114 C -42 -66 -32 -12 -34 42']
          : ['M -72 -118 C -38 -104 -16 -86 -8 -66'];
    } else if (style === 'afro') {
      mainD =
        'M -34 60 C -72 78 -118 74 -146 46 C -180 30 -192 -12 -174 -48 C -196 -84 -182 -130 -144 -144 C -132 -184 -90 -212 -46 -200 C -14 -224 38 -220 66 -190 C 108 -196 144 -166 140 -126 C 164 -106 160 -70 130 -60 C 108 -72 82 -76 58 -62 C 36 -50 10 -52 -16 -64 C -28 -32 -28 18 -34 60 Z';
      strands = [
        'M -104 -136 C -84 -152 -60 -144 -58 -124',
        'M -16 -168 C 8 -180 32 -168 30 -146',
        'M -132 -44 C -112 -58 -88 -48 -88 -28',
      ];
    } else if (style === 'pompadour') {
      mainD =
        'M -36 46 C -76 54 -116 36 -136 2 C -156 -36 -152 -96 -122 -140 C -92 -182 -42 -210 26 -218 C 98 -224 162 -192 178 -144 C 190 -108 164 -76 128 -78 C 98 -82 68 -86 38 -74 C 12 -62 -12 -56 -24 -68 C -30 -32 -32 10 -36 46 Z';
      strands = [
        'M -48 -148 C 12 -182 88 -182 146 -144',
        'M -68 -110 C -8 -140 62 -142 120 -114',
      ];
    } else if (style === 'halfUp') {
      mainD =
        'M -28 122 C -76 136 -134 122 -156 76 C -178 30 -178 -36 -156 -90 C -138 -134 -102 -158 -68 -164 C -44 -178 -8 -186 32 -180 C 82 -174 128 -142 138 -100 C 142 -82 134 -72 120 -70 C 110 -80 98 -88 86 -86 C 68 -66 40 -52 14 -50 C -2 -48 -14 -54 -22 -64 C -30 -24 -30 34 -24 84 C -24 100 -24 114 -28 122 Z';
      strands = ['M -72 -96 C -84 -32 -84 36 -74 96'];
    }
  }

  return (
    <g transform={`translate(${cx} ${cy}) scale(${r / 100})${mirror}`}>
      {style === 'bun' ? (
        <g>
          <circle cx={rear ? -112 : -136} cy={rear ? -72 : -94} r={42} fill={pal.base} />
          <circle cx={rear ? -120 : -144} cy={rear ? -66 : -88} r={34} fill={pal.shade} opacity={0.44} />
          <circle cx={rear ? -112 : -136} cy={rear ? -72 : -94} r={42} fill="none" stroke={ink} strokeWidth={STROKE.outline} />
          <path d={rear ? 'M -86 -106 Q -72 -72 -86 -38' : 'M -112 -128 Q -98 -94 -112 -60'} fill="none" stroke={ink} strokeWidth={22} strokeLinecap="round" />
          <path d={rear ? 'M -86 -106 Q -72 -72 -86 -38' : 'M -112 -128 Q -98 -94 -112 -60'} fill="none" stroke={COLORS.sweater} strokeWidth={11} strokeLinecap="round" />
        </g>
      ) : null}
      {style === 'lowBun' ? (
        <g>
          <line x1={rear ? -128 : -162} y1={rear ? 18 : 22} x2={rear ? -84 : -118} y2={rear ? 74 : 78} stroke={ink} strokeWidth={10} strokeLinecap="round" />
          <line x1={rear ? -128 : -162} y1={rear ? 18 : 22} x2={rear ? -84 : -118} y2={rear ? 74 : 78} stroke="#D8A84E" strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={rear ? -128 : -162} cy={rear ? 18 : 22} r={8} fill="#D8A84E" stroke={ink} strokeWidth={STROKE.detail} />
          <circle cx={rear ? -112 : -144} cy={rear ? 44 : 48} r={38} fill={pal.base} />
          <circle cx={rear ? -120 : -152} cy={rear ? 50 : 54} r={30} fill={pal.shade} opacity={0.44} />
          <circle cx={rear ? -112 : -144} cy={rear ? 44 : 48} r={38} fill="none" stroke={ink} strokeWidth={STROKE.outline} />
          <path d={rear ? 'M -86 14 Q -74 44 -86 74' : 'M -118 18 Q -106 48 -118 78'} fill="none" stroke={ink} strokeWidth={20} strokeLinecap="round" />
          <path d={rear ? 'M -86 14 Q -74 44 -86 74' : 'M -118 18 Q -106 48 -118 78'} fill="none" stroke={COLORS.sweater} strokeWidth={9.5} strokeLinecap="round" />
        </g>
      ) : null}
      {style === 'ponytail' ? (
        <g>
          <path
            d={
              rear
                ? 'M -88 -82 C -128 -108 -170 -74 -178 -12 C -186 44 -166 94 -136 118 C -144 78 -140 30 -124 -12 C -110 -46 -94 -60 -78 -50 Z'
                : 'M -112 -118 C -158 -146 -206 -116 -218 -56 C -228 -4 -208 42 -176 68 C -184 26 -178 -20 -160 -56 C -144 -86 -124 -98 -106 -86 Z'
            }
            fill={pal.base}
          />
          <path
            d={
              rear
                ? 'M -88 -82 C -128 -108 -170 -74 -178 -12 C -186 44 -166 94 -136 118 C -144 78 -140 30 -124 -12 C -110 -46 -94 -60 -78 -50 Z'
                : 'M -112 -118 C -158 -146 -206 -116 -218 -56 C -228 -4 -208 42 -176 68 C -184 26 -178 -20 -160 -56 C -144 -86 -124 -98 -106 -86 Z'
            }
            fill={pal.shade}
            opacity={0.44}
          />
          <path
            d={
              rear
                ? 'M -88 -82 C -128 -108 -170 -74 -178 -12 C -186 44 -166 94 -136 118 C -144 78 -140 30 -124 -12 C -110 -46 -94 -60 -78 -50 Z'
                : 'M -112 -118 C -158 -146 -206 -116 -218 -56 C -228 -4 -208 42 -176 68 C -184 26 -178 -20 -160 -56 C -144 -86 -124 -98 -106 -86 Z'
            }
            fill="none"
            stroke={ink}
            strokeWidth={STROKE.outline}
            strokeLinejoin="round"
          />
          <circle cx={rear ? -96 : -122} cy={rear ? -72 : -110} r={17} fill={COLORS.sweater} stroke={ink} strokeWidth={STROKE.outline} />
        </g>
      ) : null}

      <path d={mainD} fill={pal.base} />
      <clipPath id={clipId}>
        <path d={mainD} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <ellipse
          cx={rear ? -56 : -132}
          cy={-24}
          rx={rear ? 136 : 72}
          ry={172}
          fill={pal.shade}
          opacity={Math.min(0.76, (rear ? 0.56 : 0.42) + boost)}
        />
        <path
          d={rear ? 'M 22 -156 C 64 -146 96 -120 112 -84' : 'M -46 -156 C 4 -168 58 -160 98 -134'}
          fill="none"
          stroke={pal.shine}
          strokeWidth={12}
          strokeLinecap="round"
          opacity={0.32 + (rear ? 0.08 : 0)}
        />
      </g>

      {strands.length > 0 ? (
        <g
          fill="none"
          stroke={pal.detailInk}
          strokeWidth={style === 'swoop' ? 5.6 : 4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={style === 'swoop' ? 0.94 : 0.82}
        >
          {strands.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      ) : null}

      <path d={mainD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />

      {/* Profile / rear-3/4 accessories with accurate left/right handedness:
          dir > 0 (2 o'clock) shows the character's RIGHT side in the foreground! */}
      {style === 'spaceBuns' ? (
        <SpaceBunPuff
          cx={rear ? -22 : -44}
          cy={-182}
          r={46}
          base={pal.base}
          shade={pal.shade}
          shine={pal.shine}
          detailInk={pal.detailInk}
          ink={ink}
          bandRot={-8}
        />
      ) : null}

      {style === 'braids' ? (
        <BraidStrand
          x={rear ? -42 : -58}
          y={24}
          base={pal.base}
          shade={pal.shade}
          detailInk={pal.detailInk}
          ink={ink}
          curve={-10}
        />
      ) : null}

      {/* Right-side accessories appear prominently when viewing character's RIGHT side (dir > 0) */}
      {style === 'sidePony' && dir > 0 ? (
        <g>
          <path
            d={
              rear
                ? 'M -62 -92 C -126 -118 -178 -78 -182 -10 C -186 50 -158 102 -124 124 C -134 78 -130 24 -112 -20 C -96 -54 -76 -70 -54 -60 Z'
                : 'M -82 -118 C -144 -144 -198 -108 -204 -42 C -210 18 -182 70 -148 94 C -158 48 -154 -6 -136 -50 C -120 -82 -98 -98 -74 -88 Z'
            }
            fill={pal.base}
          />
          <path
            d={
              rear
                ? 'M -62 -92 C -126 -118 -178 -78 -182 -10 C -186 50 -158 102 -124 124 C -134 78 -130 24 -112 -20 C -96 -54 -76 -70 -54 -60 Z'
                : 'M -82 -118 C -144 -144 -198 -108 -204 -42 C -210 18 -182 70 -148 94 C -158 48 -154 -6 -136 -50 C -120 -82 -98 -98 -74 -88 Z'
            }
            fill={pal.shade}
            opacity={0.42}
          />
          <path
            d={
              rear
                ? 'M -62 -92 C -126 -118 -178 -78 -182 -10 C -186 50 -158 102 -124 124 C -134 78 -130 24 -112 -20 C -96 -54 -76 -70 -54 -60 Z'
                : 'M -82 -118 C -144 -144 -198 -108 -204 -42 C -210 18 -182 70 -148 94 C -158 48 -154 -6 -136 -50 C -120 -82 -98 -98 -74 -88 Z'
            }
            fill="none"
            stroke={ink}
            strokeWidth={STROKE.outline}
            strokeLinejoin="round"
          />
          <CoralBow x={rear ? -56 : -78} y={rear ? -86 : -112} rot={-22} ink={ink} />
        </g>
      ) : null}

      {style === 'afro' && dir > 0 ? (
        <AfroPick x={rear ? -36 : -48} y={-188} rot={-14} ink={ink} />
      ) : null}

      {style === 'halfUp' ? (
        <g>
          <ellipse cx={rear ? -84 : -106} cy={-86} rx={36} ry={26} fill={pal.base} stroke={ink} strokeWidth={STROKE.outline} />
          {dir > 0 ? <PearlBarrette x={rear ? -44 : -56} y={-90} rot={-12} ink={ink} /> : null}
        </g>
      ) : null}

      {style === 'pompadour' ? (
        <TortoiseComb x={rear ? -42 : -62} y={-76} rot={-16} ink={ink} />
      ) : null}
    </g>
  );
};
