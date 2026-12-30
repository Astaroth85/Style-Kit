import type {FC, ReactNode, Ref} from 'react';
import {COLORS} from './tokens';
import {POSES, PROPORTIONS, computeSkeleton, type Pose, type ProportionName, type RigOverrides} from './poses';
import {Head} from './character/Head';
import {Hair, HairBack, HairBackView, HairProfileView, type HairStyle} from './character/Hair';
import {Face, normalizeWrinkleLevel, type WrinkleLevel} from './character/Face';
import {ParamFace} from './character/ParamFace';
import {Torso, getTorsoHalfWidthsAtY, getTorsoNeckGeometry, type Outfit, type TorsoShape, type TorsoTurn} from './character/Torso';
import {
  computeBody3DMetrics,
  computeBodyTurn,
  getAngleSpec,
  torsoTurnToClockHour,
  type ClockHour,
} from './character/angle';
import {Arm, Leg, type PropName} from './character/Limbs';
import {
  Beard,
  Eyewear,
  Hat,
  HeadAccessory,
  TorsoAccessory,
  TorsoAccessoryBack,
  type BeardStyle,
  type EyewearStyle,
  type HatStyle,
  type NeckAccessory,
} from './character/Accessories';
import {
  FACES,
  type BrowDesign,
  type EyeDesign,
  type FaceName,
  type FaceState,
  type FaceStyle,
  type LipDesign,
  type MouthShape,
} from './faces';
import {LOOKS, type Look, type LookName} from './looks';
import {clampTurn, mixHex, sanitizeHex, skinTones, tones, type SkinName} from './character/shading';
import type {TorsoContour} from './character/Torso';
import type {ExpressionName} from './StickFigureTypes';

export type CharacterProps = {
  pose?: Pose;
  expression?: ExpressionName;
  /** Parametric face preset or state (timeline layer). Takes precedence over `expression`. */
  face?: FaceName | FaceState;
  /** Coordinated eye/brow/mouth visual style preset. */
  faceStyle?: FaceStyle;
  /** Optional override for eye size & shape (see EyeDesign in KIT_GUIDE.md / faces.ts). */
  eyeDesign?: EyeDesign;
  /** Optional override for eyebrow shape & thickness. */
  browDesign?: BrowDesign;
  /** Optional override for lip/mouth styling. */
  lipDesign?: LipDesign;
  /** Lip-sync mouth override for the parametric face. */
  mouth?: MouthShape;
  /** Head look direction (-1..1, local space). Defaults to pose.turn or 0. */
  turn?: number;
  /** Vertical head look direction (-1 = up, +1 = down). */
  turnY?: number;
  /** Perspective squeeze multiplier when moving the face toward edges (0..1.6, default 1). */
  faceSqueeze?: number;
  /** Wrinkle intensity level (0 = none, 1 = light, 2 = moderate, 3 = heavy, or boolean). */
  wrinkled?: boolean | WrinkleLevel;
  /** Render closed blinking eyelids (for idle life preview). */
  blink?: boolean;
  /** Skinny (-1) to Fat (+1) body build meter (default 0). */
  build?: number;
  /** Torso silhouette preset (egg, wedge, plank, taper, capsule). */
  torsoShape?: TorsoShape;
  /** Optional custom contour overrides for the torso silhouette (synced with shoulder anchors). */
  torsoContour?: TorsoContour;
  /** 12-hour clock turnaround direction (6 = front, 12 = back, 3 = right, 9 = left, etc.). */
  clockHour?: ClockHour;
  /** Independent torso facing mode ('left' | 'neutral' | 'right' | 'extremeLeft' | 'extremeRight'). */
  torsoTurn?: TorsoTurn;
  /** Shot from the character's back (back hair, back of outfit, no face/beard/eyewear). */
  backView?: boolean;
  /** Short (-1) to Tall (+1) height meter scaling torso, legs, and arms (default 0). */
  tallness?: number;
  /** Seconds, for animated details (tears, mug steam). */
  time?: number;
  /** In-hand prop (right hand, drawn in front so it stays visible). */
  prop?: PropName;
  /** Named house look (looks.ts); individual props below still override it. */
  look?: LookName | Look;
  skinTone?: SkinName;
  hat?: HatStyle;
  hatColor?: string;
  glasses?: boolean;
  eyewear?: EyewearStyle;
  neck?: NeckAccessory;
  neckColor?: string;
  height?: number; // rendered height in px (full figure, 16:9 scene use)
  flip?: boolean;
  hair?: HairStyle;
  hairColor?: string;
  beard?: BeardStyle;
  /** Optional beard color override (defaults to hairColor). */
  beardColor?: string;
  outfit?: Outfit;
  garment?: string;
  garmentDark?: string;
  garmentLight?: string;
  accent?: string;
  proportions?: ProportionName;
  ink?: string;
  skin?: string;
  /** Which arms draw in front of the head/torso: 'auto' detects hands/turn, or force 'left' / 'right' for one-arm-front / one-arm-back. */
  armFront?: 'auto' | 'none' | 'both' | 'left' | 'right';
  /** Bust crop (head + shoulders) for expression sheets / close-ups. */
  bust?: boolean;
  /** Ground contact shadow under the feet (full figure only). */
  shadow?: boolean;
  /** Optional manual skeleton dimension overrides (shoulder width/height, hip width, head size, limb lengths, freeArms). */
  rig?: RigOverrides;
  /** Optional SVG ref for clean snapshot export in the studio. */
  svgRef?: Ref<SVGSVGElement>;
};

export type FigureProps = CharacterProps & {
  /** Feet position in the parent SVG (scene coordinates). */
  x?: number;
  y?: number;
  scale?: number;
  facing?: 'left' | 'right';
};

export const CHARACTER_BOX = {w: 600, h: 820, cx: 300, cy: 605};
export const BUST_VIEWBOX = {x: 76, y: 12, w: 448, h: 432};

type Resolved = {
  pose: Pose;
  proportions: ProportionName;
  expression: ExpressionName;
  face?: FaceName | FaceState;
  faceStyle: FaceStyle;
  eyeDesign?: EyeDesign;
  browDesign?: BrowDesign;
  lipDesign?: LipDesign;
  mouth?: MouthShape;
  time: number;
  turn: number;
  turnY: number;
  faceSqueeze: number;
  wrinkled: WrinkleLevel;
  blink: boolean;
  build: number;
  torsoShape: TorsoShape;
  clockHour: ClockHour;
  torsoTurn: TorsoTurn;
  backView: boolean;
  tallness: number;
  prop: PropName;
  hair: HairStyle;
  hairColor: string;
  beard: BeardStyle;
  beardColor: string;
  hat: HatStyle;
  hatColor: string;
  eyewear: EyewearStyle;
  neck: NeckAccessory;
  neckColor: string;
  outfit: Outfit;
  garment: string;
  dark: string;
  light: string;
  accent: string;
  ink: string;
  skin: string;
  skinShade: string;
  skinLight: string;
  armFront: 'auto' | 'none' | 'both' | 'left' | 'right';
  rig?: RigOverrides;
  torsoContour?: TorsoContour;
};

const resolveLook = (look: LookName | Look | undefined): Look | undefined => {
  if (look === undefined) return undefined;
  if (typeof look === 'string') return LOOKS[look] ?? LOOKS.nova;
  return {...LOOKS.nova, ...look};
};

const resolve = (p: CharacterProps): Resolved => {
  const pose = p.pose ?? POSES.stand;
  const lk = resolveLook(p.look);
  const proportions: ProportionName =
    p.proportions && p.proportions in PROPORTIONS
      ? p.proportions
      : lk?.proportions && lk.proportions in PROPORTIONS
        ? lk.proportions
        : 'stick';
  const outfit = p.outfit ?? lk?.outfit ?? 'tshirt';
  const garment = sanitizeHex(
    p.garment ??
      lk?.garment ??
      (outfit === 'blazer' ? COLORS.suit : outfit === 'hoodie' ? COLORS.hoodie : COLORS.sweater),
    COLORS.sweater,
  );
  const dark = sanitizeHex(
    p.garmentDark ??
      lk?.garmentDark ??
      (outfit === 'blazer' ? COLORS.suitDark : outfit === 'hoodie' ? COLORS.hoodieDark : COLORS.sweaterDark),
    COLORS.sweaterDark,
  );
  const light = sanitizeHex(
    p.garmentLight ??
      lk?.garmentLight ??
      (outfit === 'blazer' ? COLORS.suitLight : outfit === 'hoodie' ? COLORS.hoodieLight : COLORS.sweaterLight),
    COLORS.sweaterLight,
  );
  const skinSet = p.skin
    ? {
        base: sanitizeHex(p.skin, COLORS.head),
        shade: tones(sanitizeHex(p.skin, COLORS.head), 140).shade,
        light: mixHex(sanitizeHex(p.skin, COLORS.head), '#FFFFFF', 0.5),
      }
    : skinTones(p.skinTone ?? lk?.skinTone ?? 'porcelain');
  const safeFace =
    typeof p.face === 'string' ? (p.face in FACES ? p.face : 'neutral') : p.face;
  const accent = sanitizeHex(p.accent ?? lk?.accent ?? COLORS.sweater, COLORS.sweater);
  const lkEyewear = lk?.eyewear ?? (lk?.glasses ? 'round' : 'none');
  return {
    pose,
    proportions,
    expression: p.expression ?? 'neutral',
    face: safeFace,
    faceStyle: p.faceStyle ?? lk?.faceStyle ?? 'classic',
    eyeDesign: p.eyeDesign,
    browDesign: p.browDesign,
    lipDesign: p.lipDesign,
    mouth: p.mouth,
    time: Number.isFinite(p.time) ? (p.time ?? 0) : 0,
    turn: clampTurn(p.turn ?? pose.turn ?? 0),
    turnY: clampTurn(p.turnY ?? 0),
    faceSqueeze: Math.max(0, Math.min(1.6, Number.isFinite(p.faceSqueeze) ? (p.faceSqueeze ?? 1) : 1)),
    wrinkled: normalizeWrinkleLevel(p.wrinkled ?? lk?.wrinkled),
    blink: Boolean(p.blink),
    build: Math.max(-1, Math.min(1, Number.isFinite(p.build ?? lk?.build) ? (p.build ?? lk?.build ?? 0) : 0)),
    torsoShape: p.torsoShape ?? lk?.torsoShape ?? 'egg',
    clockHour: p.clockHour ?? torsoTurnToClockHour(p.torsoTurn ?? 'neutral', Boolean(p.backView)),
    torsoTurn: p.torsoTurn ?? 'neutral',
    backView: Boolean(p.backView),
    tallness: Math.max(-1, Math.min(1, Number.isFinite(p.tallness) ? (p.tallness ?? 0) : 0)),
    prop: p.prop ?? 'none',
    hair: p.hair ?? lk?.hair ?? 'swoop',
    hairColor: sanitizeHex(p.hairColor ?? lk?.hairColor ?? COLORS.hair, COLORS.hair),
    beard: p.beard ?? lk?.beard ?? 'none',
    beardColor: sanitizeHex(p.beardColor ?? lk?.beardColor ?? p.hairColor ?? lk?.hairColor ?? COLORS.hair, COLORS.hair),
    hat: p.hat ?? lk?.hat ?? 'none',
    hatColor: sanitizeHex(p.hatColor ?? lk?.hatColor ?? COLORS.sweater, COLORS.sweater),
    eyewear: p.eyewear ?? (p.glasses ? 'round' : lkEyewear),
    neck: p.neck ?? lk?.neck ?? 'none',
    neckColor: sanitizeHex(p.neckColor ?? lk?.neckColor ?? accent, accent),
    outfit,
    garment,
    dark,
    light,
    accent,
    ink: sanitizeHex(p.ink ?? COLORS.ink, COLORS.ink),
    skin: skinSet.base,
    skinShade: skinSet.shade,
    skinLight: skinSet.light,
    armFront: p.armFront ?? 'auto',
    rig: p.rig,
    torsoContour: p.torsoContour,
  };
};

/**
 * Shared 3D rig computation used by both FigureBody and OverlayGuides so skeleton
 * guides stay 1:1 locked to foreshortened limbs, shoulder offsets, and arm roots.
 */
export const computeFigureRig = (params: {
  pose: Pose;
  proportions: ProportionName;
  build: number;
  torsoShape: TorsoShape;
  tallness: number;
  clockHour: ClockHour;
  turn: number;
  turnY: number;
  armFront?: 'auto' | 'none' | 'both' | 'left' | 'right';
  hasProp?: boolean;
  rig?: RigOverrides;
  torsoContour?: TorsoContour;
}) => {
  const s = computeSkeleton(
    params.pose,
    params.proportions,
    params.build,
    params.torsoShape,
    params.tallness,
    params.rig,
  );
  const spec = PROPORTIONS[params.proportions] ?? PROPORTIONS.stick;
  const angle = getAngleSpec(params.clockHour);
  const turn = angle.profile === 0 ? clampTurn(params.turn) : angle.turn;
  const turnY = clampTurn(params.turnY);
  const bt = computeBodyTurn(angle);
  const body3D = computeBody3DMetrics(bt, 0);
  const drop = Math.max(s.footL.y, s.footR.y);
  const torsoW = (spec.torsoWidth ?? 1) * (params.rig?.torsoWidth ?? 1);
  const rawShoulderCX = (s.shoulderL.x + s.shoulderR.x) / 2;
  const rawShoulderCY = (s.shoulderL.y + s.shoulderR.y) / 2;
  // On rear 3/4 views (10, 11, 1, 2), the camera-facing near shoulder is opposite the front-view side.
  const shDepthSign = angle.torsoBack ? -1 : 1;
  const shDepthYL = body3D.shoulderDepthYL * shDepthSign;
  const shDepthYR = body3D.shoulderDepthYR * shDepthSign;
  const shL = {
    x: rawShoulderCX + (s.shoulderL.x - rawShoulderCX) * body3D.shoulderSpan,
    y: s.shoulderL.y + shDepthYL,
  };
  const shR = {
    x: rawShoulderCX + (s.shoulderR.x - rawShoulderCX) * body3D.shoulderSpan,
    y: s.shoulderR.y + shDepthYR,
  };
  const elbowL = {
    x: s.elbowL.x + (shL.x - s.shoulderL.x) * 0.85,
    y: s.elbowL.y + shDepthYL * 0.75,
  };
  const handL = {
    x: s.handL.x + (shL.x - s.shoulderL.x) * 0.7,
    y: s.handL.y + shDepthYL * 0.6,
  };
  const elbowR = {
    x: s.elbowR.x + (shR.x - s.shoulderR.x) * 0.85,
    y: s.elbowR.y + shDepthYR * 0.75,
  };
  const handR = {
    x: s.handR.x + (shR.x - s.shoulderR.x) * 0.7,
    y: s.handR.y + shDepthYR * 0.6,
  };

  const hipCX = (s.hipL.x + s.hipR.x) / 2;
  const hipL = {x: hipCX + (s.hipL.x - hipCX) * body3D.hipSpan, y: s.hipL.y};
  const hipR = {x: hipCX + (s.hipR.x - hipCX) * body3D.hipSpan, y: s.hipR.y};
  const kneeL = {
    x: hipCX + (s.kneeL.x - hipCX) * body3D.hipSpan,
    y: s.kneeL.y + body3D.footDepthYL * 0.28,
  };
  const kneeR = {
    x: hipCX + (s.kneeR.x - hipCX) * body3D.hipSpan,
    y: s.kneeR.y + body3D.footDepthYR * 0.28,
  };
  const footL = {
    x: hipCX + (s.footL.x - hipCX) * body3D.hipSpan,
    y: s.footL.y + body3D.footDepthYL * 0.55,
  };
  const footR = {
    x: hipCX + (s.footR.x - hipCX) * body3D.hipSpan,
    y: s.footR.y + body3D.footDepthYR * 0.55,
  };
  const groundedDrop = Math.max(drop, footL.y, footR.y);

  const reachBoxX = Math.max(s.headR * 1.15, Math.abs(s.shoulderR.x - s.shoulderL.x) * 0.85);
  const reachBoxY = -s.torsoLen * 0.24;
  const nearBody = (h: {x: number; y: number}) => {
    const dx = h.x - s.neck.x * 0.4;
    return Math.abs(dx) < reachBoxX && h.y < reachBoxY;
  };
  const turnedLeft = angle.dir === -1 || (angle.view === 'front' && bt < -0.25);
  const turnedRight = angle.dir === 1 || (angle.view === 'front' && bt > 0.25);
  const isNeutralFront = angle.view === 'front' && Math.abs(bt) <= 0.25;
  const armFront = params.armFront ?? 'auto';
  const frontL =
    armFront === 'both'
      ? true
      : armFront === 'none'
        ? false
        : armFront === 'left'
          ? true
          : armFront === 'right'
            ? false
            : angle.armMode === 'back'
              ? false
              : angle.armMode === 'nearL'
                ? true
                : angle.armMode === 'nearR'
                  ? false
                  : isNeutralFront || nearBody(handL) || turnedRight;
  const frontR =
    armFront === 'both'
      ? true
      : armFront === 'none'
        ? false
        : armFront === 'right'
          ? true
          : armFront === 'left'
            ? false
            : angle.armMode === 'back'
              ? false
              : angle.armMode === 'nearR'
                ? true
                : angle.armMode === 'nearL'
                  ? false
                  : isNeutralFront || nearBody(handR) || Boolean(params.hasProp) || turnedLeft;

  const shoulderScale = params.rig?.shoulderWidth ?? 1;
  const kTorso = s.torsoLen / 186;
  const maxTopLocalY = -176;
  const shoulderLocalY = Math.max(maxTopLocalY, Math.min(-110, rawShoulderCY / kTorso));
  const torsoBounds = getTorsoHalfWidthsAtY(
    params.torsoShape,
    angle.torsoTurn,
    params.build,
    shoulderLocalY,
    bt,
    shoulderScale,
    params.torsoContour,
  );
  const edgeLeft = torsoBounds.left * torsoW;
  const edgeRight = torsoBounds.right * torsoW;
  // Center arm shift on the actual turned D-shape torso outline so shoulders
  // always track the body cleanly across all 12 clock angles without floating.
  const armShiftX = Math.abs(bt) > 0.01 ? (edgeLeft + edgeRight) * 0.5 : 0;
  const shiftLX = armShiftX;
  const shiftLY = 0;
  const shiftRX = armShiftX;
  const shiftRY = 0;

  const torsoRad = (params.pose.torso * Math.PI) / 180;
  const perpX = Math.cos(torsoRad);
  const perpY = Math.sin(torsoRad);
  const latL = (shL.x - rawShoulderCX) * perpX + (shL.y - rawShoulderCY) * perpY;
  const latR = (shR.x - rawShoulderCX) * perpX + (shR.y - rawShoulderCY) * perpY;
  const freeArms = Boolean(params.rig?.freeArms);

  // Ensure hanging arms on front / front-3/4 views bow cleanly around wide bellies
  // so hands are never hidden behind the torso outline. Skipped when freeArms is enabled.
  if (!freeArms && !angle.torsoBack && angle.profile === 0) {
    const handClearPad = 14 * Math.max(0.8, torsoW * 0.65);
    const bellyY = Math.max(-130, Math.min(-35, -80));
    const bellyBounds = getTorsoHalfWidthsAtY(
      params.torsoShape,
      angle.torsoTurn,
      params.build,
      bellyY,
      bt,
      shoulderScale,
      params.torsoContour,
    );
    const bellyLeft = bellyBounds.left * torsoW;
    const bellyRight = bellyBounds.right * torsoW;
    if (!frontL && handL.y > -s.torsoLen * 0.42 && handL.x < rawShoulderCX + 12) {
      const targetHandL = bellyLeft - handClearPad;
      const dx = Math.min(0, targetHandL - (handL.x + shiftLX));
      if (dx < 0) {
        handL.x += dx;
        elbowL.x += dx * 0.88;
      }
    }
    if (!frontR && handR.y > -s.torsoLen * 0.42 && handR.x > rawShoulderCX - 12) {
      const targetHandR = bellyRight + handClearPad;
      const dx = Math.max(0, targetHandR - (handR.x + shiftRX));
      if (dx > 0) {
        handR.x += dx;
        elbowR.x += dx * 0.88;
      }
    }
  }

  const isTurnedArmLayer = !freeArms && (angle.armMode === 'nearL' || angle.armMode === 'nearR');
  const clampSocketY = (yPos: number, isFront: boolean, extraDown: number) => {
    const baseLocalY = (yPos + (isFront ? 0 : 10) + extraDown) / kTorso;
    const minDrop = !freeArms && baseLocalY < maxTopLocalY ? (maxTopLocalY - baseLocalY) * kTorso : 0;
    const localY = Math.max(maxTopLocalY, Math.min(-40, baseLocalY + minDrop / kTorso));
    return {dropY: extraDown + minDrop, localY};
  };

  const extraDownL = frontL && isTurnedArmLayer ? 12 : 0;
  const extraDownR = frontR && isTurnedArmLayer ? 12 : 0;
  const yInfoL = clampSocketY(shL.y + shiftLY, frontL, extraDownL);
  const yInfoR = clampSocketY(shR.y + shiftRY, frontR, extraDownR);

  const boundsL = getTorsoHalfWidthsAtY(
    params.torsoShape,
    angle.torsoTurn,
    params.build,
    yInfoL.localY,
    bt,
    shoulderScale,
    params.torsoContour,
  );
  const boundsR = getTorsoHalfWidthsAtY(
    params.torsoShape,
    angle.torsoTurn,
    params.build,
    yInfoR.localY,
    bt,
    shoulderScale,
    params.torsoContour,
  );
  const edgeLLeft = boundsL.left * torsoW;
  const edgeLRight = boundsL.right * torsoW;
  const edgeRLeft = boundsR.left * torsoW;
  const edgeRRight = boundsR.right * torsoW;

  const insetL = Math.min(8, Math.max(0, (edgeLRight - edgeLLeft) * 0.35));
  const insetR = Math.min(8, Math.max(0, (edgeRRight - edgeRLeft) * 0.35));
  const safeLLeft = edgeLLeft + insetL;
  const safeLRight = edgeLRight - insetL;
  const safeRLeft = edgeRLeft + insetR;
  const safeRRight = edgeRRight - insetR;

  // Always keep sockets clamped inside the real torso outline at each shoulder's
  // own rendered Y (never floating above or outside the contour) unless freeArms is on.
  const pushL = freeArms
    ? 0
    : latL + armShiftX < safeLLeft
      ? safeLLeft - (latL + armShiftX)
      : latL + armShiftX > safeLRight
        ? safeLRight - (latL + armShiftX)
        : 0;
  const pushR = freeArms
    ? 0
    : latR + armShiftX > safeRRight
      ? safeRRight - (latR + armShiftX)
      : latR + armShiftX < safeRLeft
        ? safeRLeft - (latR + armShiftX)
        : 0;

  const halfSpanL = Math.max(12, (edgeLRight - edgeLLeft) / 2);
  const halfSpanR = Math.max(12, (edgeRRight - edgeRLeft) / 2);
  const topAnchorInsetL = Math.min(28, Math.max(insetL, halfSpanL * 0.38));
  const topAnchorInsetR = Math.min(28, Math.max(insetR, halfSpanR * 0.38));
  const topLeftAnchorX = edgeLLeft + topAnchorInsetL;
  const topRightAnchorX = edgeRRight - topAnchorInsetR;

  const baseRootLX = pushL * perpX;
  const baseRootLY = pushL * perpY;
  const baseRootRX = pushR * perpX;
  const baseRootRY = pushR * perpY;

  const clampFinalX = (rawX: number, lo: number, hi: number) =>
    freeArms ? rawX : Math.max(lo, Math.min(hi, rawX));

  let rootOffsetL: {x: number; y: number} | undefined;
  if (frontL && isTurnedArmLayer) {
    const desired = Math.max(baseRootLX, topLeftAnchorX - (shL.x - rawShoulderCX + shiftLX));
    const finalX = clampFinalX(desired, edgeLLeft + insetL - (shL.x - rawShoulderCX + shiftLX), edgeLRight - insetL - (shL.x - rawShoulderCX + shiftLX));
    rootOffsetL = {x: finalX, y: yInfoL.dropY};
  } else if (pushL !== 0 || yInfoL.dropY !== 0) {
    rootOffsetL = {x: baseRootLX, y: baseRootLY + yInfoL.dropY};
  }

  let rootOffsetR: {x: number; y: number} | undefined;
  if (frontR && isTurnedArmLayer) {
    const desired = Math.min(baseRootRX, topRightAnchorX - (shR.x - rawShoulderCX + shiftRX));
    const finalX = clampFinalX(desired, edgeRLeft + insetR - (shR.x - rawShoulderCX + shiftRX), edgeRRight - insetR - (shR.x - rawShoulderCX + shiftRX));
    rootOffsetR = {x: finalX, y: yInfoR.dropY};
  } else if (pushR !== 0 || yInfoR.dropY !== 0) {
    rootOffsetR = {x: baseRootRX, y: baseRootRY + yInfoR.dropY};
  }

  return {
    s,
    spec,
    angle,
    turn,
    turnY,
    bt,
    body3D,
    torsoW,
    shL,
    shR,
    elbowL,
    handL,
    elbowR,
    handR,
    hipL,
    hipR,
    kneeL,
    kneeR,
    footL,
    footR,
    groundedDrop,
    frontL,
    frontR,
    shiftLX,
    shiftLY,
    shiftRX,
    shiftRY,
    rootOffsetL,
    rootOffsetR,
  };
};

const computeGroundShadow = (r: Resolved, mirrored: boolean) => {
  const groundS = computeSkeleton(r.pose, r.proportions, r.build, r.torsoShape, r.tallness, r.rig);
  const footDrop = Math.max(groundS.footL.y, groundS.footR.y);
  const gAngle = getAngleSpec(r.clockHour);
  const gBt = computeBodyTurn(gAngle);
  const g3D = computeBody3DMetrics(gBt, 0);
  return {
    footDrop,
    shShift: (mirrored ? -1 : 1) * g3D.groundShadowShiftX,
    shScaleX: Math.max(0.84, 1 - Math.abs(gBt) * 0.14),
  };
};

// Draws the figure in hip-local coordinates (hip = 0,0; y down), including
// lift/squash. Ground placement (drop / x / y / facing) is done by the caller.
const FigureBody: FC<{r: Resolved}> = ({r}) => {
  const rig = computeFigureRig({
    pose: r.pose,
    proportions: r.proportions,
    build: r.build,
    torsoShape: r.torsoShape,
    tallness: r.tallness,
    clockHour: r.clockHour,
    turn: r.turn,
    turnY: r.turnY,
    armFront: r.armFront,
    hasProp: r.prop !== 'none',
    rig: r.rig,
    torsoContour: r.torsoContour,
  });
  const {
    s,
    spec,
    angle,
    turn,
    turnY,
    bt,
    torsoW,
    shL,
    shR,
    elbowL,
    handL,
    elbowR,
    handR,
    hipL,
    hipR,
    kneeL,
    kneeR,
    footL,
    footR,
    groundedDrop,
    frontL,
    frontR,
    shiftLX,
    shiftLY,
    shiftRX,
    shiftRY,
    rootOffsetL,
    rootOffsetR,
  } = rig;
  const faceTilt = r.pose.torso + r.pose.head;
  const faceSqueeze = Math.max(0, Math.min(1.6, r.faceSqueeze ?? 1));
  const lift = r.pose.lift ?? 0;
  const squash = r.pose.squash ?? 0;
  const headK = s.headR / 100;
  const limbW = (spec.limbWidth ?? 1) * (1 + r.build * 0.16);
  const profile = angle.profile;

  const armL = (
    <g transform={`translate(${shiftLX.toFixed(1)} ${shiftLY.toFixed(1)})`}>
      <Arm
        shoulder={shL}
        elbow={elbowL}
        hand={handL}
        ink={r.ink}
        skin={r.skin}
        side={-1}
        tuck={!frontL}
        rootOffset={rootOffsetL}
        widthScale={limbW}
        headScale={headK}
      />
    </g>
  );
  const armR = (
    <g transform={`translate(${shiftRX.toFixed(1)} ${shiftRY.toFixed(1)})`}>
      <Arm
        shoulder={shR}
        elbow={elbowR}
        hand={handR}
        ink={r.ink}
        skin={r.skin}
        side={1}
        prop={r.prop}
        time={r.time}
        tuck={!frontR}
        rootOffset={rootOffsetR}
        widthScale={limbW}
        headScale={headK}
      />
    </g>
  );

  // Full hats collapse tall hair so buns/spiky crowns don't poke through;
  // headbands, crowns, and balding side tufts stay visible cleanly.
  const collapsesHair = r.hat !== 'none' && r.hat !== 'headband' && r.hat !== 'crown';
  const effectiveHair: HairStyle =
    collapsesHair &&
    (r.hair === 'swoop' ||
      r.hair === 'bun' ||
      r.hair === 'curly' ||
      r.hair === 'spiky' ||
      r.hair === 'ponytail' ||
      r.hair === 'einstein' ||
      r.hair === 'spaceBuns' ||
      r.hair === 'afro' ||
      r.hair === 'pompadour' ||
      r.hair === 'sidePony')
      ? 'short'
      : r.hair;

  const faceNode: ReactNode =
    r.face !== undefined ? (
      <ParamFace
        face={typeof r.face === 'string' ? FACES[r.face] : r.face}
        faceStyle={r.faceStyle}
        eyeDesign={r.eyeDesign}
        browDesign={r.browDesign}
        lipDesign={r.lipDesign}
        mouth={r.mouth}
        ink={r.ink}
        headR={s.headR}
        turn={turn}
        turnY={turnY}
        faceSqueeze={faceSqueeze}
        profile={profile}
        eyeXOverride={profile !== 0 ? angle.eyeX : undefined}
        mouthXOverride={profile !== 0 ? angle.mouthX : undefined}
        mouthScaleOverride={profile !== 0 ? angle.mouthScale : undefined}
        mouthScaleXOverride={profile !== 0 ? angle.mouthScaleX : undefined}
        eyeScaleXOverride={profile !== 0 ? angle.eyeScaleX : undefined}
        floatMouth={angle.floatMouth}
        time={r.time}
        wrinkled={r.wrinkled}
        blink={r.blink}
      />
    ) : (
      <Face
        expression={r.expression}
        faceStyle={r.faceStyle}
        eyeDesign={r.eyeDesign}
        browDesign={r.browDesign}
        lipDesign={r.lipDesign}
        ink={r.ink}
        headR={s.headR}
        turn={turn}
        turnY={turnY}
        faceSqueeze={faceSqueeze}
        profile={profile}
        eyeXOverride={profile !== 0 ? angle.eyeX : undefined}
        mouthXOverride={profile !== 0 ? angle.mouthX : undefined}
        mouthScaleOverride={profile !== 0 ? angle.mouthScale : undefined}
        mouthScaleXOverride={profile !== 0 ? angle.mouthScaleX : undefined}
        eyeScaleXOverride={profile !== 0 ? angle.eyeScaleX : undefined}
        floatMouth={angle.floatMouth}
        wrinkled={r.wrinkled}
        blink={r.blink}
      />
    );

  return (
    <g transform={`translate(0 ${-lift})`}>
      <g transform={`translate(0 ${groundedDrop}) scale(${1 + squash} ${1 - squash}) translate(0 ${-groundedDrop})`}>
        {!angle.backView && profile === 0 ? (
          <HairBack style={effectiveHair} cx={s.head.x} cy={s.head.y} r={s.headR} color={r.hairColor} ink={r.ink} turn={turn} />
        ) : null}
        {/* Draw far leg behind near leg for crisp grounded 3D overlap */}
        {bt >= 0 ? (
          <>
            <Leg hip={hipR} knee={kneeR} foot={footR} side={1} ink={r.ink} widthScale={limbW} headScale={headK} />
            <Leg hip={hipL} knee={kneeL} foot={footL} side={-1} ink={r.ink} widthScale={limbW} headScale={headK} />
          </>
        ) : (
          <>
            <Leg hip={hipL} knee={kneeL} foot={footL} side={-1} ink={r.ink} widthScale={limbW} headScale={headK} />
            <Leg hip={hipR} knee={kneeR} foot={footR} side={1} ink={r.ink} widthScale={limbW} headScale={headK} />
          </>
        )}
        {frontL ? null : armL}
        {frontR ? null : armR}
        <g transform={`rotate(${r.pose.torso})`}>
          {(() => {
            const neckGeom = getTorsoNeckGeometry(r.torsoShape, r.build);
            const torsoLenScale = s.torsoLen / 186;
            const neckWorldY = neckGeom.shoulderY * torsoLenScale;
            const neckWorldX = (angle.torsoBack ? -bt : bt) * 24 * torsoW;
            const accScale = Math.max(0.76, Math.min(1.16, torsoW * 0.48 + headK * 0.52));
            const accTransform = `translate(${neckWorldX.toFixed(1)} ${neckWorldY.toFixed(1)}) scale(${accScale.toFixed(3)})`;
            const accProps = {
              style: r.neck,
              color: r.neckColor,
              ink: r.ink,
              backView: angle.torsoBack,
              collarHalfW: (neckGeom.collarX * torsoW) / accScale,
              shoulderHalfW: (neckGeom.shoulderX * torsoW) / accScale,
              chestHalfW: (neckGeom.upperChestX * torsoW) / accScale,
              bellyHalfW: (neckGeom.midBellyX * torsoW) / accScale,
              torsoSpanY: Math.max(60, (Math.abs(neckGeom.shoulderY) * torsoLenScale) / accScale),
            };
            return (
              <>
                <g transform={accTransform}>
                  <TorsoAccessoryBack {...accProps} />
                </g>
                <Torso
                  torsoLen={s.torsoLen}
                  torsoWidth={torsoW}
                  shape={r.torsoShape}
                  build={r.build}
                  outfit={r.outfit}
                  color={r.garment}
                  dark={r.dark}
                  light={r.light}
                  accent={r.accent}
                  skin={r.skin}
                  ink={r.ink}
                  turn={bt}
                  turnY={0}
                  bodyTurn={angle.torsoTurn}
                  turnAmount={bt}
                  shadowBoost={angle.shadowBoost}
                  headScale={headK}
                  shoulderScale={r.rig?.shoulderWidth ?? 1}
                  contour={r.torsoContour}
                  backView={angle.torsoBack}
                />
                <g transform={accTransform}>
                  <TorsoAccessory {...accProps} />
                </g>
              </>
            );
          })()}
        </g>
        <g transform={`translate(${s.head.x} ${s.head.y}) rotate(${faceTilt})`}>
          <Head
            cx={0}
            cy={0}
            r={s.headR}
            skin={r.skin}
            ink={r.ink}
            turn={turn}
            turnY={turnY}
            shadowBoost={angle.shadowBoost}
            backView={angle.backView}
          />
          {angle.backView ? (
            <HairBackView
              style={effectiveHair}
              cx={0}
              cy={0}
              r={s.headR}
              color={r.hairColor}
              ink={r.ink}
              turn={turn}
              shadowBoost={angle.shadowBoost}
            />
          ) : profile !== 0 ? (
            <>
              <HairProfileView
                style={effectiveHair}
                dir={profile}
                rear={angle.rearProfile}
                cx={0}
                cy={0}
                r={s.headR}
                color={r.hairColor}
                ink={r.ink}
                shadowBoost={angle.shadowBoost}
              />
              {r.beard !== 'none' ? (
                <g transform={`scale(${headK})`}>
                  <Beard
                    style={r.beard}
                    color={r.beardColor}
                    ink={r.ink}
                    turn={profile}
                    turnY={turnY}
                    faceSqueeze={faceSqueeze}
                    profile={profile}
                    mouthXOverride={angle.mouthX}
                    mouthScaleXOverride={angle.mouthScaleX}
                    floatMouth={angle.floatMouth}
                    lipDesign={r.lipDesign}
                    mouthShape={
                      r.face !== undefined
                        ? r.mouth ?? (typeof r.face === 'string' ? FACES[r.face].mouth : r.face.mouth)
                        : undefined
                    }
                  />
                </g>
              ) : null}
            </>
          ) : (
            <>
              <Hair style={effectiveHair} cx={0} cy={0} r={s.headR} color={r.hairColor} ink={r.ink} turn={turn} turnY={turnY} />
              {r.beard !== 'none' ? (
                <g transform={`scale(${headK})`}>
                  <Beard
                    style={r.beard}
                    color={r.beardColor}
                    ink={r.ink}
                    turn={turn}
                    turnY={turnY}
                    faceSqueeze={faceSqueeze}
                    lipDesign={r.lipDesign}
                    mouthShape={
                      r.face !== undefined
                        ? r.mouth ?? (typeof r.face === 'string' ? FACES[r.face].mouth : r.face.mouth)
                        : undefined
                    }
                  />
                </g>
              ) : null}
            </>
          )}
          <g transform={`scale(${headK})`}>
            <Hat
              style={r.hat}
              color={r.hatColor}
              ink={r.ink}
              turn={turn}
              backView={angle.backView}
              shadowBoost={angle.shadowBoost}
            />
          </g>
          {!angle.backView ? faceNode : null}
          {!angle.backView && r.eyewear !== 'none' ? (
            <g transform={`scale(${headK})`}>
              <Eyewear
                style={r.eyewear}
                ink={r.ink}
                turn={turn}
                turnY={turnY}
                faceSqueeze={faceSqueeze}
                profile={profile}
                eyeXOverride={profile !== 0 ? angle.eyeX : undefined}
                eyeScaleXOverride={profile !== 0 ? angle.eyeScaleX : 1}
                eyeDesign={r.eyeDesign}
              />
            </g>
          ) : null}
          {r.neck === 'headphones' ? (
            <g transform={`scale(${headK})`}>
              <HeadAccessory
                style={r.neck}
                color={r.neckColor}
                ink={r.ink}
                turn={turn}
                backView={angle.backView}
              />
            </g>
          ) : null}
        </g>
        {frontL ? armL : null}
        {frontR ? armR : null}
      </g>
    </g>
  );
};

// Standalone SVG character (sheet / close-up / hand-built scene use).
// Composer assembled from the modular parts (Head / Face / Hair / Torso /
// Limbs / poses) with swappable hair, outfit, look, face, prop and turn.
export const Character: FC<CharacterProps> = (props) => {
  const {height = 560, flip = false, bust = false, shadow = true, svgRef} = props;
  const r = resolve(props);
  const svgProps = bust
    ? {
        width: (height * BUST_VIEWBOX.w) / BUST_VIEWBOX.h,
        height,
        viewBox: `${BUST_VIEWBOX.x} ${BUST_VIEWBOX.y} ${BUST_VIEWBOX.w} ${BUST_VIEWBOX.h}`,
      }
    : {width: (height * CHARACTER_BOX.w) / CHARACTER_BOX.h, height, viewBox: `0 0 ${CHARACTER_BOX.w} ${CHARACTER_BOX.h}`};
  const showShadow = shadow && !bust;
  const ground = showShadow ? computeGroundShadow(r, flip) : null;
  const shrink = showShadow ? Math.max(0.55, 1 - (r.pose.lift ?? 0) / 160) : 1;

  return (
    <svg ref={svgRef} {...svgProps} style={{display: 'block', overflow: 'visible'}}>
      {ground ? (
        <g>
          {/* soft ambient ground shadow offset opposite the turned body direction */}
          <ellipse
            cx={CHARACTER_BOX.cx + ground.shShift}
            cy={CHARACTER_BOX.cy + ground.footDrop + 18}
            rx={178 * shrink * ground.shScaleX}
            ry={27 * shrink}
            fill="#000000"
            opacity={0.1}
          />
          {/* tighter grounded contact core shadow */}
          <ellipse
            cx={CHARACTER_BOX.cx + ground.shShift * 0.45}
            cy={CHARACTER_BOX.cy + ground.footDrop + 20}
            rx={114 * shrink * ground.shScaleX}
            ry={16 * shrink}
            fill="#000000"
            opacity={0.14}
          />
        </g>
      ) : null}
      <g transform={`translate(${CHARACTER_BOX.cx} ${CHARACTER_BOX.cy}) ${flip ? 'scale(-1 1)' : ''}`}>
        <FigureBody r={r} />
      </g>
    </svg>
  );
};

// Scene-space figure for parent SVGs (Stage, timeline, pose sheets): feet
// stand at (x, y), `scale` scales the whole figure, `facing` mirrors it.
export const CharacterFigure: FC<FigureProps> = (props) => {
  const {x = 0, y = 0, scale = 1, facing = 'right', shadow = true} = props;
  const r = resolve(props);
  const s = computeSkeleton(r.pose, r.proportions, r.build, r.torsoShape, r.tallness, r.rig);
  const drop = Math.max(s.footL.y, s.footR.y);
  const sx = facing === 'left' ? -scale : scale;
  const ground = shadow ? computeGroundShadow(r, facing === 'left') : null;
  const shrink = shadow ? Math.max(0.55, 1 - (r.pose.lift ?? 0) / 160) : 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      {ground ? (
        <g transform={`scale(${scale})`} fill="#000000">
          <ellipse cx={ground.shShift} cy={9} rx={172 * shrink * ground.shScaleX} ry={26 * shrink} opacity={0.1} />
          <ellipse cx={ground.shShift * 0.45} cy={11} rx={108 * shrink * ground.shScaleX} ry={15 * shrink} opacity={0.14} />
        </g>
      ) : null}
      <g transform={`scale(${sx} ${scale}) translate(0 ${-drop})`}>
        <FigureBody r={r} />
      </g>
    </g>
  );
};
