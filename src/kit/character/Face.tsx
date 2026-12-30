import {useId, type FC, type ReactNode} from 'react';
import {headClipPath} from './Head';
import {
  FACE_BASE_SCALE,
  computeFaceTurnTransform,
  computeProfileTiltTransform,
  sphereSideTransform,
} from './angle';
import {COLORS, STROKE} from '../tokens';
import type {ExpressionName} from '../StickFigureTypes';
import {
  EYE_DESIGN_METRICS,
  LIP_DESIGN_METRICS,
  resolveFaceParts,
  type BrowDesign,
  type EyeDesign,
  type FaceStyle,
  type LipDesign,
} from '../faces';

// Face module — features in head-local units (head radius 100), scaled by k.
// Supports coordinated FaceStyle presets AND independent EyeDesign, BrowDesign,
// and LipDesign selection across both authored and parametric faces.

const EYE_Y = -6;
const MOUTH_Y = 44;

export const StyledDotEye: FC<{
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  look?: [number, number];
  ink: string;
  design: EyeDesign;
  squeeze?: number;
  open?: number;
}> = ({x, y, rx = 9.5, ry = 12.5, look = [0, 0], ink, design, squeeze = 1, open = 1}) => {
  const gx = look[0];
  const gy = look[1];
  const sRx = (rx / 9.5) * squeeze;
  const sRy = (ry / 12.5) * open;

  if (design === 'tinyBead') {
    return <ellipse cx={x + gx * 0.5} cy={y + gy * 0.5} rx={4.2 * sRx} ry={4.6 * sRy} fill={ink} />;
  }
  if (design === 'smallDot') {
    return <ellipse cx={x + gx * 0.7} cy={y + gy * 0.7} rx={6.4 * sRx} ry={7.2 * sRy} fill={ink} />;
  }
  if (design === 'bigSclera') {
    return (
      <g>
        <ellipse
          cx={x}
          cy={y}
          rx={18.5 * sRx}
          ry={21.5 * sRy}
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={STROKE.outline * 0.8}
        />
        <ellipse cx={x + gx * 1.1} cy={y + gy * 1.1} rx={7.8 * sRx} ry={9.2 * sRy} fill={ink} />
        <circle cx={x - 3.4 + gx} cy={y - 4.8 * sRy + gy} r={3} fill="#FFFFFF" />
      </g>
    );
  }
  if (design === 'giantAnime') {
    return (
      <g>
        <ellipse
          cx={x}
          cy={y + 2}
          rx={18 * sRx}
          ry={22.5 * sRy}
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={STROKE.outline * 0.7}
        />
        <ellipse cx={x + gx * 0.9} cy={y + 3 + gy * 0.9} rx={13.5 * sRx} ry={17 * sRy} fill={ink} />
        {/* big upper sparkle + lower crescent shine */}
        <circle cx={x - 5 + gx * 0.8} cy={y - 4 * sRy + gy * 0.8} r={5.4} fill="#FFFFFF" />
        <circle cx={x + 5.5 + gx * 0.8} cy={y + 9 * sRy + gy * 0.8} r={2.8} fill="#FFFFFF" />
        {/* crisp thick upper lash arc */}
        <path
          d={`M ${x - 19 * sRx} ${y - 6 * sRy} Q ${x} ${y - 25 * sRy} ${x + 19 * sRx} ${y - 6 * sRy}`}
          fill="none"
          stroke={ink}
          strokeWidth={7.5}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (design === 'tallOval') {
    return (
      <g>
        <ellipse cx={x + gx * 0.6} cy={y + gy * 0.6} rx={7.5 * sRx} ry={18 * sRy} fill={ink} />
        <circle cx={x - 2 + gx * 0.6} cy={y - 7 * sRy + gy * 0.6} r={2.8} fill="#FFFFFF" />
      </g>
    );
  }
  if (design === 'sleepy') {
    return (
      <g>
        <ellipse cx={x + gx * 0.6} cy={y + 4 + gy * 0.5} rx={rx * 0.98 * squeeze} ry={ry * 0.76 * open} fill={ink} />
        <circle cx={x - 2.4 + gx * 0.6} cy={y + 1 + gy * 0.5} r={2.4} fill="#FFFFFF" />
        <path
          d={`M ${x - 16 * sRx} ${y - 4} Q ${x} ${y - 1} ${x + 16 * sRx} ${y - 4}`}
          fill="none"
          stroke={ink}
          strokeWidth={7}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (design === 'sharp') {
    const dir = x < 0 ? 1 : -1;
    return (
      <g>
        <path
          d={`M ${x - 14 * sRx} ${y - dir * 3} Q ${x} ${y + 9 * sRy} ${x + 14 * sRx} ${y + dir * 3} Q ${x} ${y - 8 * sRy} ${x - 14 * sRx} ${y - dir * 3} Z`}
          fill={ink}
        />
        <circle cx={x - 2.8 + gx * 0.6} cy={y - 1 + gy * 0.6} r={2.3} fill="#FFFFFF" />
      </g>
    );
  }
  if (design === 'calmAlmond') {
    const dir = x < 0 ? 1 : -1;
    const w = 15 * sRx;
    const h = 6.2 * sRy * Math.max(0.7, open);
    return (
      <g>
        <path
          d={`M ${x - w} ${y + 1} Q ${x} ${y - h * 1.15} ${x + w} ${y + 1} Q ${x} ${y + h * 1.05} ${x - w} ${y + 1} Z`}
          fill={ink}
        />
        <path
          d={`M ${x - w - 1.5} ${y + (dir > 0 ? 0.5 : -0.5)} Q ${x} ${y - h * 1.45} ${x + w + 1.5} ${y + (dir > 0 ? -0.5 : 0.5)}`}
          fill="none"
          stroke={ink}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        <circle cx={x - 2.4 + gx * 0.5} cy={y - 1 + gy * 0.4} r={2.0} fill="#FFFFFF" opacity={0.9} />
      </g>
    );
  }
  if (design === 'tiredBag') {
    // Exhausted Wojak/doomer eyes: lumpy half-lidded sclera, tiny tired pupil,
    // double sketchy under-eye bag lines (slightly asymmetric left vs right).
    const isL = x < 0;
    const dy = isL ? 1 : 3;
    const w = 18 * sRx;
    const h = 11 * sRy;
    return (
      <g>
        <path
          d={`M ${x - w} ${y + dy - 1} C ${x - w * 0.5} ${y + dy - h * 0.85} ${x + w * 0.6} ${y + dy - h * 0.6} ${x + w} ${y + dy} C ${x + w * 0.9} ${y + dy + h} ${x - w * 0.8} ${y + dy + h * 1.15} ${x - w} ${y + dy - 1} Z`}
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        {/* heavy flat uneven upper lid */}
        <path
          d={`M ${x - w - 2} ${y + dy - 2} Q ${x + (isL ? 2 : -2)} ${y + dy - 6} ${x + w + 2} ${y + dy + (isL ? -1 : 1)}`}
          fill="none"
          stroke={ink}
          strokeWidth={5.2}
          strokeLinecap="round"
        />
        <circle cx={x + (isL ? -1 : 1) + gx * 0.7} cy={y + dy + 2 + gy * 0.6} r={3.4 * sRx} fill={ink} />
        {/* double sketchy eye bags */}
        <path
          d={`M ${x - w * 0.85} ${y + dy + h + 4} Q ${x + (isL ? -2 : 2)} ${y + dy + h + 11} ${x + w * 0.8} ${y + dy + h + (isL ? 3 : 5)}`}
          fill="none"
          stroke={ink}
          strokeWidth={2.8}
          strokeLinecap="round"
          opacity={0.78}
        />
        <path
          d={`M ${x - w * 0.5} ${y + dy + h + 11} Q ${x + (isL ? 1 : -1)} ${y + dy + h + 15.5} ${x + w * 0.55} ${y + dy + h + 10.5}`}
          fill="none"
          stroke={ink}
          strokeWidth={2.1}
          strokeLinecap="round"
          opacity={0.55}
        />
      </g>
    );
  }
  if (design === 'derpEye') {
    // Classic MS-Paint goofy meme eyes: mismatched lumpy sclera ovals at uneven
    // heights with tiny off-center wandering pupils.
    const isL = x < 0;
    const oy = isL ? -4 : 5;
    const rxW = (isL ? 20 : 14) * sRx;
    const ryH = (isL ? 21 : 14.5) * sRy;
    const px = isL ? -5 : 4;
    const py = isL ? -4 : 3;
    const blobD = isL
      ? `M ${x - rxW} ${y + oy - 2} C ${x - rxW * 0.9} ${y + oy - ryH * 1.05} ${x + rxW * 0.7} ${y + oy - ryH * 0.92} ${x + rxW} ${y + oy - 1} C ${x + rxW * 0.95} ${y + oy + ryH * 0.88} ${x - rxW * 0.4} ${y + oy + ryH * 1.08} ${x - rxW} ${y + oy - 2} Z`
      : `M ${x - rxW} ${y + oy + 2} C ${x - rxW * 0.8} ${y + oy - ryH} ${x + rxW * 0.85} ${y + oy - ryH * 0.85} ${x + rxW} ${y + oy + 1} C ${x + rxW * 0.9} ${y + oy + ryH * 1.05} ${x - rxW * 0.75} ${y + oy + ryH * 0.95} ${x - rxW} ${y + oy + 2} Z`;
    return (
      <g>
        <path d={blobD} fill="#FFFFFF" stroke={ink} strokeWidth={4.2} strokeLinejoin="round" />
        <ellipse
          cx={x + px + gx * 0.7}
          cy={y + oy + py + gy * 0.7}
          rx={isL ? 4.2 : 3.5}
          ry={isL ? 4.6 : 3.2}
          fill={ink}
        />
      </g>
    );
  }
  if (design === 'sketchDot') {
    // Raw hand-inked uneven ink blob + loose sketchy outer crease loop.
    const isL = x < 0;
    const rX = (isL ? 10 : 8.5) * sRx;
    const rY = (isL ? 11.5 : 13) * sRy;
    const blobD = `M ${x - rX} ${y + 1} C ${x - rX * 0.9} ${y - rY} ${x + rX * 0.8} ${y - rY * 1.08} ${x + rX} ${y - 2} C ${x + rX * 1.08} ${y + rY * 0.9} ${x - rX * 0.7} ${y + rY * 1.05} ${x - rX} ${y + 1} Z`;
    return (
      <g>
        <path
          d={`M ${x - rX - 5} ${y - 2} C ${x - rX - 3} ${y - rY - 6} ${x + rX + 6} ${y - rY - 4} ${x + rX + 5} ${y + 2}`}
          fill="none"
          stroke={ink}
          strokeWidth={2.6}
          strokeLinecap="round"
          opacity={0.55}
        />
        <path d={blobD} fill={ink} />
        <path
          d={`M ${x - rX * 0.65} ${y + rY + 5} Q ${x + (isL ? 2 : -2)} ${y + rY + 9} ${x + rX * 0.8} ${y + rY + 4}`}
          fill="none"
          stroke={ink}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.45}
        />
        <circle cx={x - 3 + gx * 0.5} cy={y - 3 * sRy + gy * 0.5} r={2.2} fill="#FFFFFF" />
      </g>
    );
  }
  if (design === 'squintMeme') {
    // Cocky side-eye / "bruh" meme squint: heavy flat upper lid, tiny sharp side-eye pupil.
    const isL = x < 0;
    const w = 18 * sRx;
    const h = (isL ? 6.5 : 8.5) * sRy;
    const dy = isL ? 2 : 0;
    return (
      <g>
        <path
          d={`M ${x - w} ${y + dy} Q ${x} ${y + dy - 2} ${x + w} ${y + dy + (isL ? 1 : -1)} Q ${x + w * 0.7} ${y + dy + h + 3} ${x} ${y + dy + h + 2} Q ${x - w * 0.8} ${y + dy + h + 2} ${x - w} ${y + dy} Z`}
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <ellipse
          cx={x + (isL ? 6 : 7) + gx * 0.6}
          cy={y + dy + h * 0.45 + gy * 0.3}
          rx={4.5}
          ry={4}
          fill={ink}
        />
        <path
          d={`M ${x - w - 3} ${y + dy - 1} L ${x + w + 3} ${y + dy + (isL ? 2 : -2)}`}
          fill="none"
          stroke={ink}
          strokeWidth={5.8}
          strokeLinecap="round"
        />
        <path
          d={`M ${x - w * 0.6} ${y + dy + h + 7} Q ${x} ${y + dy + h + 9} ${x + w * 0.75} ${y + dy + h + 5.5}`}
          fill="none"
          stroke={ink}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.5}
        />
      </g>
    );
  }
  if (design === 'unhingedEye') {
    // Bulging stressed meme eyes: shaky large sclera, pinpoint manic pupils,
    // stress veins/hatch marks around the edges.
    const isL = x < 0;
    const rxW = (isL ? 21 : 19) * sRx;
    const ryH = (isL ? 23 : 20.5) * sRy;
    const dy = isL ? -2 : 1;
    const blobD = `M ${x - rxW} ${y + dy} C ${x - rxW * 0.92} ${y + dy - ryH * 1.02} ${x + rxW * 0.78} ${y + dy - ryH * 0.94} ${x + rxW} ${y + dy + 1} C ${x + rxW * 0.94} ${y + dy + ryH * 0.92} ${x - rxW * 0.76} ${y + dy + ryH * 1.04} ${x - rxW} ${y + dy} Z`;
    return (
      <g>
        <path d={blobD} fill="#FFFFFF" stroke={ink} strokeWidth={4.2} strokeLinejoin="round" />
        {/* tiny manic bloodshot/stress corner squiggles */}
        <path
          d={
            isL
              ? `M ${x - rxW + 2} ${y + dy - 2} L ${x - rxW + 9} ${y + dy + 2} L ${x - rxW + 5} ${y + dy + 7}`
              : `M ${x + rxW - 2} ${y + dy - 3} L ${x + rxW - 9} ${y + dy + 1} L ${x + rxW - 6} ${y + dy + 6}`
          }
          fill="none"
          stroke="#C83228"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
        />
        <circle cx={x + (isL ? 1 : -2) + gx * 0.8} cy={y + dy + gy * 0.8} r={isL ? 3.0 : 2.3} fill={ink} />
        {/* tense outer ring crease */}
        <path
          d={`M ${x - rxW * 0.65} ${y + dy + ryH + 6} Q ${x} ${y + dy + ryH + 11} ${x + rxW * 0.72} ${y + dy + ryH + 5}`}
          fill="none"
          stroke={ink}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={0.65}
        />
      </g>
    );
  }
  if (design === 'deadpan') {
    // Soulless flat-lid "done with life" meme eyes.
    const isL = x < 0;
    const w = 18 * sRx;
    const dy = isL ? 2 : 3;
    return (
      <g>
        {/* half-circle flat pupil under heavy flat horizontal lid */}
        <path
          d={`M ${x - 7.5 * sRx} ${y + dy} A ${7.5 * sRx} ${7 * sRy} 0 0 0 ${x + 7.5 * sRx} ${y + dy} Z`}
          fill={ink}
        />
        <path
          d={`M ${x - w} ${y + dy + (isL ? -0.5 : 0.5)} Q ${x} ${y + dy + 1.5} ${x + w} ${y + dy + (isL ? 0.5 : -0.5)}`}
          fill="none"
          stroke={ink}
          strokeWidth={5.6}
          strokeLinecap="round"
        />
        <path
          d={`M ${x - w * 0.55} ${y + dy + 12} Q ${x + (isL ? -1 : 1)} ${y + dy + 15} ${x + w * 0.55} ${y + dy + 11.5}`}
          fill="none"
          stroke={ink}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.45}
        />
      </g>
    );
  }
  if (design === 'rageEye') {
    // Boiling rage-comic slashed sclera eyes angled inward with stress ticks.
    const isL = x < 0;
    const innerY = y + 6;
    const outerY = y - 6;
    const w = 19 * sRx;
    const eyeD = isL
      ? `M ${x - w} ${outerY} L ${x + w} ${innerY} Q ${x + w * 0.55} ${y + 16} ${x - w * 0.25} ${y + 15} Q ${x - w * 0.9} ${y + 12} ${x - w} ${outerY} Z`
      : `M ${x + w} ${outerY} L ${x - w} ${innerY} Q ${x - w * 0.55} ${y + 16} ${x + w * 0.25} ${y + 15} Q ${x + w * 0.9} ${y + 12} ${x + w} ${outerY} Z`;
    return (
      <g>
        <path d={eyeD} fill="#FFFFFF" stroke={ink} strokeWidth={4.2} strokeLinejoin="round" />
        <circle cx={x + (isL ? 4 : -4) + gx * 0.4} cy={y + 6 + gy * 0.3} r={3.6} fill={ink} />
        <path
          d={
            isL
              ? `M ${x - w - 5} ${outerY + 8} L ${x - w - 1} ${outerY + 13}`
              : `M ${x + w + 5} ${outerY + 8} L ${x + w + 1} ${outerY + 13}`
          }
          fill="none"
          stroke={ink}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={0.65}
        />
      </g>
    );
  }
  if (design === 'sideShift') {
    // Nervous awkward side-eye meme: tall hand-drawn ovals with pupils jammed right.
    const isL = x < 0;
    const rxW = (isL ? 15 : 14) * sRx;
    const ryH = (isL ? 19 : 18) * sRy;
    const dy = isL ? -1 : 1;
    const blobD = `M ${x - rxW} ${y + dy} C ${x - rxW * 0.9} ${y + dy - ryH} ${x + rxW * 0.85} ${y + dy - ryH * 1.06} ${x + rxW} ${y + dy + 1} C ${x + rxW * 0.95} ${y + dy + ryH * 0.95} ${x - rxW * 0.85} ${y + dy + ryH * 1.04} ${x - rxW} ${y + dy} Z`;
    return (
      <g>
        <path d={blobD} fill="#FFFFFF" stroke={ink} strokeWidth={3.8} strokeLinejoin="round" />
        <ellipse cx={x + rxW * 0.46 + gx * 0.3} cy={y + dy + 1 + gy * 0.3} rx={4.2} ry={5.4} fill={ink} />
        <path
          d={`M ${x - rxW * 0.5} ${y + dy + ryH + 4.5} Q ${x} ${y + dy + ryH + 7} ${x + rxW * 0.5} ${y + dy + ryH + 4}`}
          fill="none"
          stroke={ink}
          strokeWidth={2}
          strokeLinecap="round"
          opacity={0.45}
        />
      </g>
    );
  }
  // classic
  return (
    <g>
      <ellipse cx={x + gx * 0.7} cy={y + gy * 0.7} rx={rx * squeeze} ry={ry * open} fill={ink} />
      <circle cx={x - 3 + gx * 0.7} cy={y - 4 * sRy + gy * 0.7} r={3.2} fill="#FFFFFF" />
    </g>
  );
};

export const StyledBrow: FC<{
  side: -1 | 1;
  design: BrowDesign;
  ink: string;
  mood?: 'neutral' | 'happy' | 'amused' | 'surprised' | 'thinking' | 'confused' | 'angry' | 'sad';
  angle?: number;
}> = ({side, design, ink, mood = 'neutral', angle}) => {
  if (design === 'none') return null;

  const isL = side === -1;
  const cx = side * 49;
  const baseY = mood === 'surprised' ? -55 : mood === 'angry' ? -45 : mood === 'sad' ? -44 : -46;
  const yOff =
    design === 'highArch' ? -8 : design === 'thick' || design === 'bushy' ? 2 : design === 'flat' ? 4 : 0;
  const y = baseY + yOff;

  // Mood tilt in degrees (+ = inner end lower / angry, - = inner end higher / sad)
  let rot = 0;
  if (angle !== undefined) {
    rot = isL ? angle : -angle;
  } else if (mood === 'angry') {
    rot = isL ? 22 : -22;
  } else if (mood === 'sad') {
    rot = isL ? -18 : 18;
  } else if (mood === 'amused') {
    rot = isL ? -4 : -14;
  } else if (mood === 'thinking') {
    rot = isL ? 0 : -15;
  } else if (mood === 'confused') {
    rot = isL ? -14 : 12;
  }

  const transform = `translate(${cx} ${y}) rotate(${rot})`;

  if (design === 'bushy') {
    return (
      <g transform={transform}>
        <path
          d="M -21 3 C -23 -8 -11 -12 0 -10 C 11 -12 23 -8 21 3 C 14 7 6 6 0 4 C -6 6 -14 7 -21 3 Z"
          fill={ink}
          stroke={ink}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (design === 'thick') {
    return (
      <g transform={transform}>
        <rect x={-18} y={-5.5} width={36} height={11} rx={5.5} fill={ink} />
      </g>
    );
  }
  if (design === 'thin') {
    return (
      <g transform={transform}>
        <path d="M -17 1 Q 0 -7 17 1" fill="none" stroke={ink} strokeWidth={3.2} strokeLinecap="round" />
      </g>
    );
  }
  if (design === 'flat') {
    return (
      <g transform={transform}>
        <path d="M -18 0 H 18" fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" />
      </g>
    );
  }
  if (design === 'composed') {
    const d = isL
      ? 'M -19 2 C -9 -5 6 -6 19 -1'
      : 'M -19 -1 C -6 -6 9 -5 19 2';
    return (
      <g transform={transform}>
        <path d={d} fill="none" stroke={ink} strokeWidth={6.4} strokeLinecap="round" />
      </g>
    );
  }
  if (design === 'highArch') {
    return (
      <g transform={transform}>
        <path d="M -17 6 Q 0 -12 17 6" fill="none" stroke={ink} strokeWidth={5.2} strokeLinecap="round" />
      </g>
    );
  }
  if (design === 'angled') {
    return (
      <g transform={transform}>
        <path
          d="M -18 4 L -2 -6 L 18 2"
          fill="none"
          stroke={ink}
          strokeWidth={6.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (design === 'softRound') {
    return (
      <g transform={transform}>
        <path d="M -13 2 Q 0 -6 13 2" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }
  if (design === 'weary') {
    const d = isL ? 'M -20 5 Q -6 2 16 -6' : 'M -16 -6 Q 6 0 21 7';
    return (
      <g transform={transform}>
        <path d={d} fill="none" stroke={ink} strokeWidth={4.4} strokeLinecap="round" />
        <path
          d={isL ? 'M -17 10 Q -4 7 9 2' : 'M -10 1 Q 6 6 18 11'}
          fill="none"
          stroke={ink}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.45}
        />
      </g>
    );
  }
  if (design === 'scribble') {
    return (
      <g transform={`translate(${cx} ${y + (isL ? -6 : 5)}) rotate(${rot + (isL ? -12 : 10)})`}>
        <path
          d={isL ? 'M -20 2 L -9 -4 L -1 1 L 11 -5 L 20 0' : 'M -15 3 L -4 -2 L 7 4 L 16 -3'}
          fill="none"
          stroke={ink}
          strokeWidth={4.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (design === 'scratch') {
    return (
      <g transform={transform}>
        <path
          d={isL ? 'M -21 4 L 17 -4' : 'M -17 -3 L 22 4'}
          fill="none"
          stroke={ink}
          strokeWidth={5.2}
          strokeLinecap="round"
        />
        <path
          d={isL ? 'M -15 -2 L 21 -7' : 'M -21 -8 L 15 -2'}
          fill="none"
          stroke={ink}
          strokeWidth={2.5}
          strokeLinecap="round"
          opacity={0.6}
        />
      </g>
    );
  }
  if (design === 'uneven') {
    // Classic meme cocked brow: left slammed low and thick, right arched dramatically high.
    return (
      <g transform={`translate(${cx} ${y + (isL ? 10 : -11)}) rotate(${rot + (isL ? 10 : -12)})`}>
        <path
          d={isL ? 'M -21 -2 Q -2 6 20 1' : 'M -18 7 L -2 -9 L 19 4'}
          fill="none"
          stroke={ink}
          strokeWidth={isL ? 7.2 : 5.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (design === 'frantic') {
    // Wild stressed meme brows: jagged crooked spikes hovering high with tension ticks.
    return (
      <g transform={`translate(${cx} ${y - (isL ? 12 : 9)}) rotate(${rot + (isL ? -14 : 16)})`}>
        <path
          d={isL ? 'M -21 4 L -10 -7 L -2 -1 L 9 -9 L 20 2' : 'M -20 3 L -8 -8 L 1 0 L 12 -6 L 21 5'}
          fill="none"
          stroke={ink}
          strokeWidth={4.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (design === 'flatSlump') {
    // Heavy lifeless slumped flat bars sitting close to the eyes.
    return (
      <g transform={`translate(${cx} ${y + 13}) rotate(${rot})`}>
        <path
          d={isL ? 'M -21 -1 Q 0 2 20 -2' : 'M -20 -2 Q 0 2 21 -1'}
          fill="none"
          stroke={ink}
          strokeWidth={6.4}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (design === 'crushed') {
    // Furious jagged V-brows slamming hard toward the nose bridge.
    return (
      <g transform={`translate(${cx} ${y + 8}) rotate(${rot + (isL ? 20 : -20)})`}>
        <path
          d={isL ? 'M -22 -5 L -2 -2 L 22 4' : 'M -22 4 L 2 -2 L 22 -5'}
          fill="none"
          stroke={ink}
          strokeWidth={7.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={isL ? 'M 20 -6 L 25 2' : 'M -20 -6 L -25 2'}
          fill="none"
          stroke={ink}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (design === 'worriedWobble') {
    // Thin trembling asymmetric nervous brows lifted at the inner corners.
    return (
      <g transform={`translate(${cx} ${y - (isL ? 6 : 2)}) rotate(${rot + (isL ? -16 : 14)})`}>
        <path
          d={isL ? 'M -19 4 Q -7 -5 5 -1 Q 13 3 20 -3' : 'M -20 -2 Q -10 3 -1 -2 Q 10 -6 19 4'}
          fill="none"
          stroke={ink}
          strokeWidth={3.8}
          strokeLinecap="round"
        />
      </g>
    );
  }
  // classic
  return (
    <g transform={transform}>
      <path d="M -17 2 Q 0 -8 17 1" fill="none" stroke={ink} strokeWidth={STROKE.brow} strokeLinecap="round" />
    </g>
  );
};

// Soft lip cushion rendered behind the mouth shape when lipDesign === 'fullLips' or 'puckered'.
export const LipUnderlay: FC<{design: LipDesign; ink: string}> = ({design, ink}) => {
  if (design === 'fullLips') {
    return (
      <g>
        {/* upper cupid's bow lip + plump lower lip */}
        <path
          d="M -22 0 Q -10 -11 0 -5 Q 10 -11 22 0 Q 12 15 0 15 Q -12 15 -22 0 Z"
          fill="#E58982"
          stroke={ink}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M -8 9 Q 0 12 8 9" fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
      </g>
    );
  }
  if (design === 'puckered') {
    return (
      <g>
        <path
          d="M -15 0 C -11 -10 -3 -9 0 -4 C 3 -9 11 -10 15 0 C 12 11 -12 11 -15 0 Z"
          fill="#E58982"
          stroke={ink}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
      </g>
    );
  }
  return null;
};

export const isMemeLip = (d: LipDesign): boolean =>
  d === 'crooked' ||
  d === 'wobble' ||
  d === 'sketchSmirk' ||
  d === 'trollLine' ||
  d === 'manicGrin' ||
  d === 'flatLine' ||
  d === 'gritTeeth' ||
  d === 'nervousSmile' ||
  d === 'gentleSmile';

export const MemeMouth: FC<{design: LipDesign; ink: string; strokeW?: number}> = ({
  design,
  ink,
  strokeW = 4.4,
}) => {
  const line = {
    fill: 'none',
    stroke: ink,
    strokeWidth: strokeW,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;
  if (design === 'crooked') {
    // Slumped doomer mouth: imperfect drooping flat line + tiny corner & chin ticks.
    return (
      <g>
        <path d="M -21 4 C -9 1 6 4 20 9" {...line} />
        <path d="M -23 2 L -19 8 M 18 11 L 23 6" {...line} strokeWidth={strokeW * 0.65} opacity={0.75} />
        <path d="M -6 14 Q 2 12 9 15" {...line} strokeWidth={strokeW * 0.55} opacity={0.45} />
      </g>
    );
  }
  if (design === 'wobble') {
    // Goofy MS-Paint squiggly lopsided meme mouth.
    return (
      <g>
        <path
          d="M -22 -1 C -15 8 -8 -6 -1 4 C 6 14 13 -5 22 6"
          {...line}
        />
        <path d="M -24 -4 L -19 2" {...line} strokeWidth={strokeW * 0.65} opacity={0.7} />
      </g>
    );
  }
  if (design === 'sketchSmirk') {
    // Rough hand-inked crooked smirk with loose over-drawn second stroke.
    return (
      <g>
        <path d="M -18 5 Q 2 4 21 -7" {...line} />
        <path d="M -12 8 Q 4 8 18 -2" {...line} strokeWidth={strokeW * 0.52} opacity={0.5} />
        <path d="M 19 -11 L 24 -4" {...line} strokeWidth={strokeW * 0.65} opacity={0.75} />
      </g>
    );
  }
  if (design === 'manicGrin') {
    // Wide strained hand-drawn clenched-tooth grin (unhinged meme energy).
    return (
      <g>
        <path
          d="M -28 -5 Q -2 1 28 -8 C 29 7 18 18 0 17 C -19 18 -29 8 -28 -5 Z"
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
        <path
          d="M -27 4 Q 0 9 27 3 M -18 -5 L -16 14 M -7 -4 L -8 16 M 4 -5 L 5 16 M 16 -6 L 15 14"
          fill="none"
          stroke={ink}
          strokeWidth={strokeW * 0.58}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (design === 'flatLine') {
    // Completely lifeless straight line with a tiny tired corner tick.
    return (
      <g>
        <path d="M -19 3 L 20 2" {...line} />
        <path d="M 18 0 L 21 6" {...line} strokeWidth={strokeW * 0.65} opacity={0.75} />
      </g>
    );
  }
  if (design === 'gritTeeth') {
    // Angry snarling rage-comic teeth box with sharp crooked dividers.
    return (
      <g>
        <path
          d="M -26 5 L -23 -8 Q 0 -13 24 -7 L 26 7 Q 0 12 -26 5 Z"
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
        <path
          d="M -24 -1 Q 0 -4 24 -1 M -14 -9 L -15 7 M -4 -10 L -3 9 M 7 -10 L 6 9 M 16 -8 L 17 7"
          fill="none"
          stroke={ink}
          strokeWidth={strokeW * 0.58}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (design === 'nervousSmile') {
    // Awkward trembling tight "haha..." mouth line with corner dashes.
    return (
      <g>
        <path d="M -23 5 Q -14 0 -6 4 Q 4 8 13 2 Q 20 -1 24 -4" {...line} />
        <path d="M -26 2 L -21 9 M 22 -7 L 27 -1" {...line} strokeWidth={strokeW * 0.62} opacity={0.72} />
      </g>
    );
  }
  if (design === 'gentleSmile') {
    // Poised, warm closed smile with soft outer corner ticks and subtle lower-lip hint.
    return (
      <g>
        <path d="M -22 -1 Q 0 11 22 -1" {...line} />
        <path
          d="M -24 -4 C -23 -1 -22 1 -20 2 M 24 -4 C 23 -1 22 1 20 2"
          {...line}
          strokeWidth={strokeW * 0.56}
          opacity={0.7}
        />
        <path
          d="M -7 11 Q 0 14 7 11"
          {...line}
          strokeWidth={strokeW * 0.45}
          opacity={0.35}
        />
      </g>
    );
  }
  // trollLine — wide crooked smug grin line with sharp upturned corner ticks.
  return (
    <g>
      <path d="M -27 2 C -12 9 8 12 28 -7" {...line} />
      <path d="M -29 -2 C -26 4 -24 7 -22 9 M 23 -11 L 31 -3" {...line} strokeWidth={strokeW * 0.68} />
      <path d="M -8 14 Q 4 15 14 10" {...line} strokeWidth={strokeW * 0.5} opacity={0.45} />
    </g>
  );
};

const ArcEye: FC<{x: number; y: number; ink: string; w?: number; strokeW?: number}> = ({
  x,
  y,
  ink,
  w = 16,
  strokeW = STROKE.eye,
}) => (
  <path
    d={`M ${x - w} ${y + 4} Q ${x} ${y - 14} ${x + w} ${y + 4}`}
    fill="none"
    stroke={ink}
    strokeWidth={strokeW}
    strokeLinecap="round"
  />
);

const RoundEye: FC<{x: number; y: number; r?: number; look?: [number, number]; ink: string}> = ({
  x,
  y,
  r = 16,
  look = [0, 0],
  ink,
}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#FFFFFF" stroke={ink} strokeWidth={STROKE.outline} />
    <circle cx={x + look[0]} cy={y + look[1]} r={r * 0.46} fill={ink} />
    <circle cx={x - 4 + look[0]} cy={y - 4 + look[1]} r={3} fill="#FFFFFF" />
  </g>
);

const mouthLine = (ink: string, w: number = STROKE.mouth) =>
  ({fill: 'none', stroke: ink, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round'}) as const;

export type WrinkleLevel = 0 | 1 | 2 | 3;

export const normalizeWrinkleLevel = (v?: boolean | number): WrinkleLevel => {
  if (v === true) return 2;
  if (!v || !Number.isFinite(v) || v <= 0) return 0;
  if (v >= 3) return 3;
  return Math.round(v) as WrinkleLevel;
};

// Aged/elder face lines in house ink tier with 3 intensity levels:
// 1 = light, 2 = moderate (classic default), 3 = heavy.
export const Wrinkles: FC<{
  ink?: string;
  eyeDesign?: EyeDesign;
  lipDesign?: LipDesign;
  level?: boolean | WrinkleLevel;
}> = ({
  ink = COLORS.ink,
  eyeDesign = 'classic',
  lipDesign = 'classic',
  level = 2,
}) => {
  const lv = normalizeWrinkleLevel(level);
  if (lv === 0) return null;

  const crowX = eyeDesign === 'giantAnime' ? 84 : eyeDesign === 'bigSclera' ? 80 : 72;
  const bagY = eyeDesign === 'giantAnime' ? 26 : eyeDesign === 'bigSclera' ? 22 : 16;
  const bagX = eyeDesign === 'giantAnime' ? 50 : eyeDesign === 'bigSclera' ? 45 : 48;
  const foldTopX = lipDesign === 'wide' ? 46 : lipDesign === 'fullLips' || lipDesign === 'bold' ? 42 : 38;
  const foldTopY = eyeDesign === 'giantAnime' || eyeDesign === 'bigSclera' ? 32 : 26;
  const chinY = lipDesign === 'fullLips' || lipDesign === 'bold' ? 79 : 74;

  if (lv === 1) {
    return (
      <g fill="none" stroke={ink} strokeWidth={2.9} strokeLinecap="round" opacity={0.34}>
        {/* single soft forehead crease */}
        <path d="M -22 -74 Q 0 -79 22 -74" />
        {/* subtle single crow's foot per outer eye */}
        <path d={`M ${-crowX} -8 L ${-(crowX + 10)} -11`} />
        <path d={`M ${crowX} -8 L ${crowX + 10} -11`} />
        {/* light smile/laugh lines */}
        <path d={`M ${-foldTopX} ${foldTopY + 4} Q ${-(foldTopX + 7)} 42 ${-(foldTopX + 3)} 52`} />
        <path d={`M ${foldTopX} ${foldTopY + 4} Q ${foldTopX + 7} 42 ${foldTopX + 3} 52`} />
      </g>
    );
  }

  if (lv === 3) {
    return (
      <g fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" opacity={0.52}>
        {/* triple forehead creases + subtle glabella brow lines */}
        <path d="M -30 -68 Q 0 -75 30 -68" />
        <path d="M -24 -79 Q 0 -85 24 -79" />
        <path d="M -16 -90 Q 0 -94 16 -90" />
        <path d="M -8 -56 L -6 -46 M 8 -56 L 6 -46" />
        {/* triple crow's feet beside outer eye corners */}
        <path d={`M ${-crowX} -15 L ${-(crowX + 14)} -21 M ${-crowX} -6 L ${-(crowX + 14)} -5 M ${-crowX} 2 L ${-(crowX + 12)} 8`} />
        <path d={`M ${crowX} -15 L ${crowX + 14} -21 M ${crowX} -6 L ${crowX + 14} -5 M ${crowX} 2 L ${crowX + 12} 8`} />
        {/* double under-eye bags / creases */}
        <path d={`M ${-(bagX + 12)} ${bagY} Q ${-bagX} ${bagY + 7} ${-(bagX - 12)} ${bagY}`} />
        <path d={`M ${bagX - 12} ${bagY} Q ${bagX} ${bagY + 7} ${bagX + 12} ${bagY}`} />
        <path d={`M ${-(bagX + 8)} ${bagY + 9} Q ${-bagX} ${bagY + 13} ${-(bagX - 8)} ${bagY + 9}`} opacity={0.68} />
        <path d={`M ${bagX - 8} ${bagY + 9} Q ${bagX} ${bagY + 13} ${bagX + 8} ${bagY + 9}`} opacity={0.68} />
        {/* deep extended nasolabial folds + marionette corner lines */}
        <path d={`M ${-(foldTopX - 2)} ${foldTopY - 2} Q ${-(foldTopX + 13)} 44 ${-(foldTopX + 6)} 66`} />
        <path d={`M ${foldTopX - 2} ${foldTopY - 2} Q ${foldTopX + 13} 44 ${foldTopX + 6} 66`} />
        <path d={`M ${-(foldTopX + 12)} 34 Q ${-(foldTopX + 17)} 48 ${-(foldTopX + 11)} 60`} opacity={0.55} />
        <path d={`M ${foldTopX + 12} 34 Q ${foldTopX + 17} 48 ${foldTopX + 11} 60`} opacity={0.55} />
        <path d={`M ${-(foldTopX - 10)} 62 Q ${-(foldTopX - 14)} 70 ${-(foldTopX - 12)} 76`} opacity={0.7} />
        <path d={`M ${foldTopX - 10} 62 Q ${foldTopX - 14} 70 ${foldTopX - 12} 76`} opacity={0.7} />
        {/* chin crease + subtle lower line */}
        <path d={`M -14 ${chinY - 1} Q 0 ${chinY + 5} 14 ${chinY - 1}`} />
        <path d={`M -9 ${chinY + 8} Q 0 ${chinY + 11} 9 ${chinY + 8}`} opacity={0.6} />
      </g>
    );
  }

  // Level 2: moderate (matches the original wrinkled look exactly).
  return (
    <g fill="none" stroke={ink} strokeWidth={3.2} strokeLinecap="round" opacity={0.42}>
      {/* forehead creases */}
      <path d="M -26 -72 Q 0 -78 26 -72" />
      <path d="M -18 -84 Q 0 -88 18 -84" />
      {/* crow's feet beside outer corners */}
      <path d={`M ${-crowX} -12 L ${-(crowX + 12)} -16 M ${-crowX} -3 L ${-(crowX + 11)} 1`} />
      <path d={`M ${crowX} -12 L ${crowX + 12} -16 M ${crowX} -3 L ${crowX + 11} 1`} />
      {/* under-eye bags */}
      <path d={`M ${-(bagX + 11)} ${bagY} Q ${-bagX} ${bagY + 6} ${-(bagX - 11)} ${bagY}`} />
      <path d={`M ${bagX - 11} ${bagY} Q ${bagX} ${bagY + 6} ${bagX + 11} ${bagY}`} />
      {/* nasolabial smile folds */}
      <path d={`M ${-foldTopX} ${foldTopY} Q ${-(foldTopX + 10)} 44 ${-(foldTopX + 4)} 60`} />
      <path d={`M ${foldTopX} ${foldTopY} Q ${foldTopX + 10} 44 ${foldTopX + 4} 60`} />
      {/* subtle chin crease */}
      <path d={`M -10 ${chinY} Q 0 ${chinY + 4} 10 ${chinY}`} />
    </g>
  );
};

export const Face: FC<{
  expression?: ExpressionName;
  faceStyle?: FaceStyle;
  eyeDesign?: EyeDesign;
  browDesign?: BrowDesign;
  lipDesign?: LipDesign;
  ink?: string;
  headR?: number;
  /** Head look direction (-1..1): slides the features for a 3/4 look. */
  turn?: number;
  /** Vertical head look direction (-1 = up, +1 = down). */
  turnY?: number;
  /** Multiplier for spherical perspective squeeze when turning (0..1.6, default 1). */
  faceSqueeze?: number;
  /** Extreme side-profile mode (-1 = left, 0 = normal, 1 = right). */
  profile?: -1 | 0 | 1;
  /** Override near eye X distance for profile/rearProfile angles. */
  eyeXOverride?: number;
  /** Override mouth X distance for profile/rearProfile angles. */
  mouthXOverride?: number;
  /** Scale factor for profile/rearProfile mouth. */
  mouthScaleOverride?: number;
  /** Optional horizontal squeeze multiplier for profile/rearProfile mouth. */
  mouthScaleXOverride?: number;
  /** Horizontal foreshortening scale for profile/rearProfile eye & brow. */
  eyeScaleXOverride?: number;
  /** When true, mouth renders outside the head circle clip (3D vibe on 2 & 10 o'clock). */
  floatMouth?: boolean;
  /** Wrinkle level (0 = none, 1 = light, 2 = moderate, 3 = heavy, or boolean). */
  wrinkled?: boolean | WrinkleLevel;
  /** Render closed blinking eyelids (for idle animation preview). */
  blink?: boolean;
}> = ({
  expression = 'neutral',
  faceStyle = 'classic',
  eyeDesign,
  browDesign,
  lipDesign,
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
  wrinkled = 0,
  blink = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const k = headR / 100;
  const ft = computeFaceTurnTransform(turn, turnY, faceSqueeze);
  const parts = resolveFaceParts(faceStyle, eyeDesign, browDesign, lipDesign);
  const em = EYE_DESIGN_METRICS[parts.eyeDesign];
  const lm = LIP_DESIGN_METRICS[parts.lipDesign];
  const ex = em.eyeX;
  const ey = EYE_Y + em.eyeYOffset;
  const my = MOUTH_Y + lm.yOffset;
  const avgScale = (lm.scaleX + lm.scaleY) / 2;
  const mw = lm.strokeW / avgScale;
  const hasFullLipOverlay =
    (parts.lipDesign === 'fullLips' || parts.lipDesign === 'puckered') &&
    expression !== 'happy' &&
    expression !== 'surprised';
  const useMemeMouth =
    isMemeLip(parts.lipDesign) &&
    expression !== 'happy' &&
    expression !== 'surprised';

  let eyeL: ReactNode;
  let eyeR: ReactNode;
  let mouth: ReactNode;

  switch (expression) {
    case 'happy':
      eyeL = <ArcEye x={-ex} y={ey} ink={ink} w={em.arcW} strokeW={em.arcStroke} />;
      eyeR = <ArcEye x={ex} y={ey} ink={ink} w={em.arcW} strokeW={em.arcStroke} />;
      mouth = (
        <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
          <path
            d="M -30 -8 Q 0 -14 30 -8 C 30 16 16 27 0 27 C -16 27 -30 16 -30 -8 Z"
            fill={COLORS.mouthDark}
            stroke={ink}
            strokeWidth={STROKE.outline / avgScale}
            strokeLinejoin="round"
          />
          <path d="M -17 17 C -10 8 10 8 17 17 C 11 24 -11 24 -17 17 Z" fill={COLORS.tongue} />
          <path
            d="M -17 17 C -10 8 10 8 17 17"
            fill="none"
            stroke={ink}
            strokeWidth={STROKE.small}
            strokeLinecap="round"
          />
        </g>
      );
      break;
    case 'amused':
      eyeL = <ArcEye x={-ex} y={ey + 2} ink={ink} w={em.arcW} strokeW={em.arcStroke} />;
      eyeR = <ArcEye x={ex} y={ey + 2} ink={ink} w={em.arcW} strokeW={em.arcStroke} />;
      mouth = (
        <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
          {hasFullLipOverlay ? <LipUnderlay design={parts.lipDesign} ink={ink} /> : null}
          <path d="M -18 2 Q 0 12 20 -2" {...mouthLine(ink, mw)} />
          <path
            d="M 15 -7 Q 20 -4 22 2"
            fill="none"
            stroke={ink}
            strokeWidth={STROKE.nose}
            strokeLinecap="round"
          />
        </g>
      );
      break;
    case 'surprised': {
      const sr = parts.eyeDesign === 'tinyBead' ? 11 : parts.eyeDesign === 'smallDot' ? 13 : parts.eyeDesign === 'giantAnime' ? 21 : 17;
      eyeL = <RoundEye x={-ex} y={ey} r={sr} ink={ink} />;
      eyeR = <RoundEye x={ex} y={ey} r={sr} ink={ink} />;
      mouth = (
        <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
          <ellipse
            cx={0}
            cy={5}
            rx={11.5}
            ry={15.5}
            fill={COLORS.mouthDark}
            stroke={ink}
            strokeWidth={mw}
          />
        </g>
      );
      break;
    }
    case 'thinking':
      eyeL = <StyledDotEye x={-ex} y={ey} look={[3, -3]} ink={ink} design={parts.eyeDesign} />;
      eyeR = <StyledDotEye x={ex} y={ey - 1} rx={8.5} ry={11} look={[3, -3]} ink={ink} design={parts.eyeDesign} />;
      mouth = (
        <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
          {hasFullLipOverlay ? <LipUnderlay design={parts.lipDesign} ink={ink} /> : null}
          <path d="M -6 2 Q 6 6 16 0" {...mouthLine(ink, mw)} />
        </g>
      );
      break;
    case 'confused':
      eyeL = <StyledDotEye x={-ex} y={ey} rx={9.5} ry={12.5} look={[2, -2]} ink={ink} design={parts.eyeDesign} />;
      eyeR = <StyledDotEye x={ex} y={ey + 2} rx={8.5} ry={10.5} look={[-2, -1]} ink={ink} design={parts.eyeDesign} />;
      mouth = (
        <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
          {hasFullLipOverlay ? <LipUnderlay design={parts.lipDesign} ink={ink} /> : null}
          <path d="M -17 4 Q -9 -3 0 3 Q 8 9 17 1" {...mouthLine(ink, mw)} />
        </g>
      );
      break;
    case 'angry':
      eyeL = <StyledDotEye x={-ex} y={ey + 2} rx={10} ry={9} ink={ink} design={parts.eyeDesign} />;
      eyeR = <StyledDotEye x={ex} y={ey + 2} rx={10} ry={9} ink={ink} design={parts.eyeDesign} />;
      mouth = (
        <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
          {hasFullLipOverlay ? <LipUnderlay design={parts.lipDesign} ink={ink} /> : null}
          <path d="M -17 7 Q 0 -3 17 7" {...mouthLine(ink, mw)} />
        </g>
      );
      break;
    case 'sad':
      eyeL = <StyledDotEye x={-ex} y={ey + 2} rx={9.5} ry={12} look={[0, 2]} ink={ink} design={parts.eyeDesign} />;
      eyeR = <StyledDotEye x={ex} y={ey + 2} rx={9.5} ry={12} look={[0, 2]} ink={ink} design={parts.eyeDesign} />;
      mouth = (
        <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
          {hasFullLipOverlay ? <LipUnderlay design={parts.lipDesign} ink={ink} /> : null}
          <path d="M -14 7 Q 0 -2 14 7" {...mouthLine(ink, mw)} />
        </g>
      );
      break;
    default:
      // neutral
      eyeL = <StyledDotEye x={-ex} y={ey} ink={ink} design={parts.eyeDesign} />;
      eyeR = <StyledDotEye x={ex} y={ey} ink={ink} design={parts.eyeDesign} />;
      mouth = (
        <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
          {hasFullLipOverlay ? <LipUnderlay design={parts.lipDesign} ink={ink} /> : null}
          <path d="M -16 -1 Q 0 8 16 -1" {...mouthLine(ink, mw)} />
        </g>
      );
  }

  if (useMemeMouth) {
    mouth = (
      <g transform={`translate(0 ${my}) scale(${lm.scaleX} ${lm.scaleY})`}>
        <MemeMouth design={parts.lipDesign} ink={ink} strokeW={mw} />
      </g>
    );
  }

  if (blink) {
    const bw = Math.max(8, em.arcW * 0.78);
    const bs = Math.max(3, em.arcStroke * 0.85);
    eyeL = (
      <path
        d={`M ${-ex - bw} ${ey + 1} Q ${-ex} ${ey + 4} ${-ex + bw} ${ey + 1}`}
        fill="none"
        stroke={ink}
        strokeWidth={bs}
        strokeLinecap="round"
      />
    );
    eyeR = (
      <path
        d={`M ${ex - bw} ${ey + 1} Q ${ex} ${ey + 4} ${ex + bw} ${ey + 1}`}
        fill="none"
        stroke={ink}
        strokeWidth={bs}
        strokeLinecap="round"
      />
    );
  }

  const showSweat = expression === 'confused';
  const showTear = expression === 'sad';

  if (profile !== 0) {
    const p = profile;
    const eyeTargetX = p * (eyeXOverride ?? 60);
    const mouthTargetX = p * (mouthXOverride ?? 82);
    const mScale = mouthScaleOverride ?? 1;
    const mScaleX = mouthScaleXOverride ?? mScale;
    const eScaleX = eyeScaleXOverride ?? 1;
    const eyeShiftX = eyeTargetX - p * ex;
    const headClipId = `face-head-${uid}`;
    const mouthNode = (
      <g
        transform={`translate(${mouthTargetX} ${my}) scale(${(mScaleX * FACE_BASE_SCALE).toFixed(4)} ${(mScale * FACE_BASE_SCALE).toFixed(4)}) translate(0 ${-my})`}
      >
        {mouth}
      </g>
    );
    const profTilt = computeProfileTiltTransform(ft);
    return (
      <g>
        <clipPath id={headClipId}>
          <path d={headClipPath(100)} />
        </clipPath>
        <g transform={`scale(${k})`}>
          <g clipPath={`url(#${headClipId})`}>
            <g transform={profTilt}>
              {normalizeWrinkleLevel(wrinkled) > 0 ? (
                <g transform={`translate(${p * 42} 0) scale(${FACE_BASE_SCALE})`}>
                  <Wrinkles ink={ink} eyeDesign={parts.eyeDesign} lipDesign={parts.lipDesign} level={wrinkled} />
                </g>
              ) : null}
              <g
                transform={`translate(${eyeTargetX} 10) scale(${eScaleX * FACE_BASE_SCALE} ${FACE_BASE_SCALE}) translate(${-eyeTargetX} -10) translate(${eyeShiftX} 0)`}
              >
                <StyledBrow side={p} design={parts.browDesign} ink={ink} mood={expression} />
                {p > 0 ? eyeR : eyeL}
              </g>
              {!floatMouth ? (
                <g transform={`translate(0 10) scale(1 ${FACE_BASE_SCALE}) translate(0 -10)`}>
                  {mouthNode}
                </g>
              ) : null}
              {showSweat ? (
                <path
                  d={`M ${p * 62} -60 C ${p * 62 + 8} -46 ${p * 62 + 8} -38 ${p * 62} -36 C ${p * 62 - 8} -38 ${p * 62 - 8} -46 ${p * 62} -60 Z`}
                  fill={COLORS.sweat}
                  stroke={ink}
                  strokeWidth={STROKE.small}
                  strokeLinejoin="round"
                />
              ) : null}
              {showTear ? (
                <path
                  d={`M ${eyeTargetX} 18 C ${eyeTargetX + 6.5} 28 ${eyeTargetX + 6.5} 34 ${eyeTargetX} 36 C ${eyeTargetX - 6.5} 34 ${eyeTargetX - 6.5} 28 ${eyeTargetX} 18 Z`}
                  fill={COLORS.sweat}
                  stroke={ink}
                  strokeWidth={STROKE.small}
                  strokeLinejoin="round"
                />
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

  const frontClipId = `face-front-${uid}`;
  const frontContent = (
    <g transform={ft.svgTransform}>
      {normalizeWrinkleLevel(wrinkled) > 0 ? <Wrinkles ink={ink} eyeDesign={parts.eyeDesign} lipDesign={parts.lipDesign} level={wrinkled} /> : null}
      <g transform={sphereSideTransform(-1, ex, -46, ft, faceSqueeze)}>
        <StyledBrow side={-1} design={parts.browDesign} ink={ink} mood={expression} />
      </g>
      <g transform={sphereSideTransform(1, ex, -46, ft, faceSqueeze)}>
        <StyledBrow side={1} design={parts.browDesign} ink={ink} mood={expression} />
      </g>
      <g transform={sphereSideTransform(-1, ex, ey, ft, faceSqueeze)}>{eyeL}</g>
      <g transform={sphereSideTransform(1, ex, ey, ft, faceSqueeze)}>{eyeR}</g>
      {mouth}
      {showSweat ? (
        <path
          d="M 84 -64 C 94 -48 94 -38 84 -36 C 74 -38 74 -48 84 -64 Z"
          fill={COLORS.sweat}
          stroke={ink}
          strokeWidth={STROKE.small}
          strokeLinejoin="round"
        />
      ) : null}
      {showTear ? (
        <path
          d="M -58 20 C -50 32 -50 40 -58 42 C -66 40 -66 32 -58 20 Z"
          fill={COLORS.sweat}
          stroke={ink}
          strokeWidth={STROKE.small}
          strokeLinejoin="round"
        />
      ) : null}
    </g>
  );

  return (
    <g>
      {ft.shouldClip ? (
        <clipPath id={frontClipId}>
          <path d={headClipPath(100)} />
        </clipPath>
      ) : null}
      <g transform={`scale(${k})`}>
        {ft.shouldClip ? (
          <g clipPath={`url(#${frontClipId})`}>{frontContent}</g>
        ) : (
          frontContent
        )}
      </g>
    </g>
  );
};
