import {useId, type FC} from 'react';
import {headClipPath} from './Head';
import {
  FACE_BASE_SCALE,
  computeFaceTurnTransform,
  computeProfileTiltTransform,
  sphereSideTransform,
} from './angle';
import {COLORS, STROKE} from '../tokens';
import {
  EYE_DESIGN_METRICS,
  LIP_DESIGN_METRICS,
  resolveFaceParts,
  type BrowDesign,
  type EyeDesign,
  type EyeStyle,
  type FaceState,
  type FaceStyle,
  type LipDesign,
  type MouthShape,
} from '../faces';
import {
  LipUnderlay,
  MemeMouth,
  StyledBrow,
  StyledDotEye,
  Wrinkles,
  isMemeLip,
  normalizeWrinkleLevel,
  type WrinkleLevel,
} from './Face';

// Parametric face renderer using the shared EyeDesign / BrowDesign / LipDesign
// primitives from Face.tsx so every preset and lip-sync mouth matches cleanly.

const EYE_Y = -6;

const Eye: FC<{
  x: number;
  side: -1 | 1;
  style: EyeStyle;
  face: FaceState;
  ink: string;
  turn: number;
  design: EyeDesign;
}> = ({x, side, style, face, ink, turn, design}) => {
  const m = EYE_DESIGN_METRICS[design];
  const squeeze =
    turn > 0 && side < 0 ? 1 - turn * 0.18 : turn < 0 && side > 0 ? 1 + turn * 0.18 : 1;
  const open = Math.max(0, Math.min(1, face.open));
  const gx = face.gazeX * 6;
  const gy = face.gazeY * 5;
  const py = EYE_Y + m.eyeYOffset;
  const line = {fill: 'none', stroke: ink, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;

  if (style === 'happy') {
    const w = m.arcW * squeeze;
    return (
      <path
        d={`M ${x - w} ${py + gy + 4} Q ${x + gx} ${py + gy - 14} ${x + w} ${py + gy + 4}`}
        {...line}
        strokeWidth={m.arcStroke}
      />
    );
  }
  if (style === 'closed') {
    const w = (m.arcW - 1) * squeeze;
    return (
      <path
        d={`M ${x - w} ${py + gy + 2} Q ${x + gx} ${py + gy + 14} ${x + w} ${py + gy + 2}`}
        {...line}
        strokeWidth={m.arcStroke}
      />
    );
  }
  if (open < 0.15) {
    return (
      <path
        d={`M ${x - 11 * squeeze} ${py + gy + 2} H ${x + 11 * squeeze}`}
        {...line}
        strokeWidth={m.arcStroke}
      />
    );
  }
  if (style === 'wide') {
    const rWide = design === 'tinyBead' ? 11 : design === 'smallDot' ? 13 : design === 'giantAnime' ? 20 : 16;
    return (
      <g>
        <ellipse
          cx={x}
          cy={py + gy}
          rx={rWide * squeeze}
          ry={(rWide + 3) * open}
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={STROKE.outline * (design === 'smallDot' || design === 'tinyBead' ? 0.72 : 1)}
        />
        <circle cx={x + gx} cy={py + gy} r={design === 'tinyBead' ? 4.5 : 7} fill={ink} />
        <circle cx={x + gx - 2.5} cy={py + gy - 5} r={2.4} fill="#FFFFFF" />
      </g>
    );
  }
  if (style === 'half') {
    return (
      <StyledDotEye x={x} y={py} look={[gx, gy]} ink={ink} design="sleepy" squeeze={squeeze} open={open} />
    );
  }
  return <StyledDotEye x={x} y={py} look={[gx, gy]} ink={ink} design={design} squeeze={squeeze} open={open} />;
};

const Mouth: FC<{shape: MouthShape; ink: string; strokeW: number; lipDesign: LipDesign}> = ({
  shape,
  ink,
  strokeW,
  lipDesign,
}) => {
  const line = {
    fill: 'none',
    stroke: ink,
    strokeWidth: strokeW,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;
  const hole = {fill: COLORS.mouth, stroke: ink, strokeWidth: strokeW, strokeLinejoin: 'round'} as const;
  const showLipOverlay =
    (lipDesign === 'fullLips' || lipDesign === 'puckered') &&
    (shape === 'smile' || shape === 'frown' || shape === 'flat' || shape === 'smirk' || shape === 'wavy');
  const showMemeMouth =
    isMemeLip(lipDesign) &&
    (shape === 'smile' || shape === 'frown' || shape === 'flat' || shape === 'smirk' || shape === 'wavy');

  if (showMemeMouth) {
    return <MemeMouth design={lipDesign} ink={ink} strokeW={strokeW} />;
  }

  return (
    <g>
      {showLipOverlay ? <LipUnderlay design={lipDesign} ink={ink} /> : null}
      {(() => {
        switch (shape) {
          case 'smile':
            return <path d="M -17 -2 Q 0 12 17 -2" {...line} />;
          case 'frown':
            return <path d="M -15 8 Q 0 -4 15 8" {...line} />;
          case 'flat':
            return <path d="M -13 2 Q 0 4 13 2" {...line} />;
          case 'smirk':
            return (
              <g>
                <path d="M -15 4 Q 4 10 19 -4" {...line} />
                <path d="M 14 -8 Q 19 -6 21 0" {...line} strokeWidth={STROKE.nose} />
              </g>
            );
          case 'wavy':
            return <path d="M -18 2 Q -13 -4 -9 2 Q -4 8 0 2 Q 4 -4 9 2 Q 13 8 18 2" {...line} />;
          case 'grin':
            return (
              <g>
                <path
                  d="M -24 -13 Q 0 -6 24 -13 C 22 8 12 20 0 20 C -12 20 -22 8 -24 -13 Z"
                  fill={ink}
                  strokeLinejoin="round"
                />
                <ellipse cx={0} cy={10.5} rx={10} ry={5.6} fill={COLORS.tongue} />
              </g>
            );
          case 'teeth':
            return (
              <g>
                <rect x={-19} y={-7} width={38} height={19} rx={6} fill="#FFFFFF" stroke={ink} strokeWidth={strokeW} />
                <path
                  d="M -18 3 H 18 M -6 -6 V 11 M 6 -6 V 11"
                  fill="none"
                  stroke={ink}
                  strokeWidth={STROKE.strand}
                  strokeLinecap="round"
                />
              </g>
            );
          case 'open':
            return (
              <g>
                <ellipse cx={0} cy={5} rx={13} ry={12} {...hole} />
                <ellipse cx={0} cy={11} rx={6.5} ry={4} fill={COLORS.tongue} />
              </g>
            );
          case 'shout':
            return (
              <g>
                <ellipse cx={0} cy={7} rx={19} ry={19} {...hole} />
                <ellipse cx={0} cy={18} rx={10} ry={5} fill={COLORS.tongue} />
              </g>
            );
          case 'o':
            return <ellipse cx={0} cy={5} rx={9} ry={11} {...hole} />;
          case 'oo':
            return <ellipse cx={0} cy={4} rx={6.5} ry={7.5} {...hole} />;
          case 'ee':
            return (
              <g>
                <path d="M -15 -2 Q 0 -5 15 -2 Q 12 13 0 13 Q -12 13 -15 -2 Z" {...hole} />
                <path d="M -11 0 H 11" fill="none" stroke="#FFFFFF" strokeWidth={STROKE.small} strokeLinecap="round" />
              </g>
            );
          case 'fv':
            return (
              <g>
                <path d="M -15 5 Q 0 14 15 5" {...line} />
                <rect x={-9} y={-3} width={18} height={9} rx={3} fill="#FFFFFF" stroke={ink} strokeWidth={STROKE.small} />
              </g>
            );
        }
      })()}
    </g>
  );
};

export type ParamFaceProps = {
  face: FaceState;
  faceStyle?: FaceStyle;
  eyeDesign?: EyeDesign;
  browDesign?: BrowDesign;
  lipDesign?: LipDesign;
  mouth?: MouthShape;
  ink?: string;
  headR?: number;
  turn?: number;
  turnY?: number;
  faceSqueeze?: number;
  /** Extreme side-profile mode (-1 = left, 0 = normal, 1 = right). */
  profile?: -1 | 0 | 1;
  eyeXOverride?: number;
  mouthXOverride?: number;
  mouthScaleOverride?: number;
  mouthScaleXOverride?: number;
  eyeScaleXOverride?: number;
  floatMouth?: boolean;
  time?: number;
  wrinkled?: boolean | WrinkleLevel;
  /** Render closed blinking eyelids (for idle animation preview). */
  blink?: boolean;
};

export const ParamFace: FC<ParamFaceProps> = ({
  face,
  faceStyle = 'classic',
  eyeDesign,
  browDesign,
  lipDesign,
  mouth,
  ink = COLORS.ink,
  headR = 100,
  turn = 0,
  turnY = 0,
  faceSqueeze = 1,
  profile = 0,
  eyeXOverride,
  mouthXOverride,
  mouthScaleOverride,
  mouthScaleXOverride,
  eyeScaleXOverride,
  floatMouth = false,
  time = 0,
  wrinkled = 0,
  blink = false,
}) => {
  const clipId = `pface-prof-${useId().replace(/:/g, '')}`;
  const k = headR / 100;
  const ft = computeFaceTurnTransform(turn, turnY, faceSqueeze);
  const t = ft.tx;
  const parts = resolveFaceParts(faceStyle, eyeDesign, browDesign, lipDesign);
  const em = EYE_DESIGN_METRICS[parts.eyeDesign];
  const lm = LIP_DESIGN_METRICS[parts.lipDesign];
  const avgScale = (lm.scaleX + lm.scaleY) / 2;
  const eyes: [EyeStyle, EyeStyle] = blink
    ? ['closed', 'closed']
    : face.eyes === 'wink'
      ? ['dot', 'happy']
      : [face.eyes, face.eyes];

  if (profile !== 0) {
    const p = profile;
    const nearEyeX = p * (eyeXOverride ?? 60);
    const mouthShiftX = p * (mouthXOverride ?? 82);
    const mScale = mouthScaleOverride ?? 1;
    const mScaleX = mouthScaleXOverride ?? mScale;
    const eScaleX = eyeScaleXOverride ?? 1;
    const nearIdx = p > 0 ? 1 : 0;
    const nearBrowAngle = p > 0 ? face.browR : face.browL;
    const mouthNode = (
      <g
        transform={`translate(${mouthShiftX} ${44 + lm.yOffset}) scale(${face.mouthScale * lm.scaleX * mScaleX * FACE_BASE_SCALE} ${face.mouthScale * lm.scaleY * mScale * FACE_BASE_SCALE})`}
      >
        <Mouth
          shape={mouth ?? face.mouth}
          ink={ink}
          strokeW={lm.strokeW / avgScale}
          lipDesign={parts.lipDesign}
        />
      </g>
    );
    const profTilt = computeProfileTiltTransform(ft);
    return (
      <g>
        <clipPath id={clipId}>
          <path d={headClipPath(100)} />
        </clipPath>
        <g transform={`scale(${k})`}>
          <g clipPath={`url(#${clipId})`}>
            <g transform={profTilt}>
              {normalizeWrinkleLevel(wrinkled) > 0 ? (
                <g transform={`translate(${p * 42} 0) scale(${FACE_BASE_SCALE})`}>
                  <Wrinkles ink={ink} eyeDesign={parts.eyeDesign} lipDesign={parts.lipDesign} level={wrinkled} />
                </g>
              ) : null}
              <g transform={`translate(${nearEyeX} 10) scale(${eScaleX * FACE_BASE_SCALE} ${FACE_BASE_SCALE}) translate(${-nearEyeX} -10)`}>
                <Eye
                  x={nearEyeX}
                  side={p}
                  style={eyes[nearIdx]}
                  face={face}
                  ink={ink}
                  turn={0}
                  design={parts.eyeDesign}
                />
                <g transform={`translate(${nearEyeX - p * em.eyeX} ${face.browY})`}>
                  <StyledBrow side={p} design={parts.browDesign} ink={ink} angle={nearBrowAngle} />
                </g>
              </g>
              {!floatMouth ? (
                <g transform={`translate(0 10) scale(1 ${FACE_BASE_SCALE}) translate(0 -10)`}>
                  {mouthNode}
                </g>
              ) : null}
              {face.sweat > 0.5 ? (
                <path
                  d={`M ${p * 62} -60 C ${p * 62 + 8} -46 ${p * 62 + 8} -38 ${p * 62} -36 C ${p * 62 - 8} -38 ${p * 62 - 8} -46 ${p * 62} -60 Z`}
                  fill={COLORS.sweat}
                  stroke={ink}
                  strokeWidth={STROKE.small}
                  strokeLinejoin="round"
                />
              ) : null}
              {face.anger > 0.5 ? (
                <path
                  transform={`translate(${p * 58} -78)`}
                  d="M -7 -16 Q -4 -4 -17 -6 M 7 -16 Q 4 -4 17 -6 M -7 16 Q -4 4 -17 6 M 7 16 Q 4 4 17 6"
                  fill="none"
                  stroke={COLORS.sweater}
                  strokeWidth={STROKE.detail}
                  strokeLinecap="round"
                />
              ) : null}
              {face.tears > 0.5 ? (
                <g>
                  <path
                    d={`M ${nearEyeX} 12 C ${nearEyeX + p * 7} 22 ${nearEyeX + p * 7} 30 ${nearEyeX} 32 C ${nearEyeX - p * 7} 30 ${nearEyeX - p * 7} 22 ${nearEyeX} 12 Z`}
                    fill={COLORS.sweat}
                    stroke={ink}
                    strokeWidth={STROKE.small}
                    strokeLinejoin="round"
                  />
                  {time > 0 ? (
                    <circle
                      cx={nearEyeX + p * 3}
                      cy={36 + ((time * 70) % 24)}
                      r={4}
                      fill={COLORS.sweat}
                    />
                  ) : null}
                </g>
              ) : null}
            </g>
          </g>
          {floatMouth ? (
            <g transform={profTilt}>
              <g transform={`translate(0 10) scale(1 ${FACE_BASE_SCALE}) translate(0 -10)`}>
                {mouthNode}
              </g>
            </g>
          ) : null}
        </g>
      </g>
    );
  }

  const frontContent = (
    <g transform={ft.svgTransform}>
      {normalizeWrinkleLevel(wrinkled) > 0 ? <Wrinkles ink={ink} eyeDesign={parts.eyeDesign} lipDesign={parts.lipDesign} level={wrinkled} /> : null}
      <g transform={sphereSideTransform(-1, em.eyeX, EYE_Y + em.eyeYOffset, ft, faceSqueeze)}>
        <Eye x={-em.eyeX} side={-1} style={eyes[0]} face={face} ink={ink} turn={0} design={parts.eyeDesign} />
      </g>
      <g transform={sphereSideTransform(1, em.eyeX, EYE_Y + em.eyeYOffset, ft, faceSqueeze)}>
        <Eye x={em.eyeX} side={1} style={eyes[1]} face={face} ink={ink} turn={0} design={parts.eyeDesign} />
      </g>
      <g transform={`translate(0 ${face.browY})`}>
        <g transform={sphereSideTransform(-1, em.eyeX, -46, ft, faceSqueeze)}>
          <StyledBrow side={-1} design={parts.browDesign} ink={ink} angle={face.browL} />
        </g>
        <g transform={sphereSideTransform(1, em.eyeX, -46, ft, faceSqueeze)}>
          <StyledBrow side={1} design={parts.browDesign} ink={ink} angle={face.browR} />
        </g>
      </g>
      <g transform={`translate(0 ${44 + lm.yOffset}) scale(${face.mouthScale * lm.scaleX} ${face.mouthScale * lm.scaleY})`}>
        <Mouth
          shape={mouth ?? face.mouth}
          ink={ink}
          strokeW={lm.strokeW / avgScale}
          lipDesign={parts.lipDesign}
        />
      </g>
      {face.tears > 0.5
        ? ([-1, 1] as const).map((s) => {
            const x = s * 44;
            return (
              <g key={s}>
                <path
                  d={`M ${x} 14 C ${x + s * 9} 26 ${x + s * 9} 36 ${x} 38 C ${x - s * 9} 36 ${x - s * 9} 26 ${x} 14 Z`}
                  fill={COLORS.sweat}
                  stroke={ink}
                  strokeWidth={STROKE.small}
                  strokeLinejoin="round"
                />
                {time > 0 ? (
                  <circle
                    cx={x + s * 3}
                    cy={44 + ((time * 70 + (s > 0 ? 18 : 0)) % 28)}
                    r={4.5}
                    fill={COLORS.sweat}
                  />
                ) : null}
              </g>
            );
          })
        : null}
      {face.sweat > 0.5 ? (
        <path
          d="M 82 -64 C 92 -48 92 -38 82 -36 C 72 -38 72 -48 82 -64 Z"
          fill={COLORS.sweat}
          stroke={ink}
          strokeWidth={STROKE.small}
          strokeLinejoin="round"
        />
      ) : null}
      {face.anger > 0.5 ? (
        <path
          transform="translate(80 -82)"
          d="M -8 -18 Q -5 -5 -19 -7 M 8 -18 Q 5 -5 19 -7 M -8 18 Q -5 5 -19 7 M 8 18 Q 5 5 19 7"
          fill="none"
          stroke={COLORS.sweater}
          strokeWidth={STROKE.detail}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );

  return (
    <g>
      {ft.shouldClip ? (
        <clipPath id={clipId}>
          <path d={headClipPath(100)} />
        </clipPath>
      ) : null}
      <g transform={`scale(${k})`}>
        {ft.shouldClip ? (
          <g clipPath={`url(#${clipId})`}>{frontContent}</g>
        ) : (
          frontContent
        )}
      </g>
    </g>
  );
};
