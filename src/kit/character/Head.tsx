import {useId, type FC} from 'react';
import {COLORS, STROKE} from '../tokens';

// Head module — symmetrical circular head with no ears, mathematically aligned
// turn-aware cel shadow (symmetric under-jaw crescent at turn = 0; sweeps
// cleanly to the opposite cheek/temple on turn), and bold ink outline LAST.
// Head-local units: origin = head centre, circle centre (0, -12), radius 119
// (preserving the -131..+107 vertical span so hair, hats, beards, and faces stay seated).

const HEAD_CY = -12;
const HEAD_CIRCLE_R = 119;

const circlePath = (cx: number, cy: number, r: number): string =>
  `M ${cx} ${cy - r} A ${r} ${r} 0 1 0 ${cx} ${cy + r} A ${r} ${r} 0 1 0 ${cx} ${cy - r} Z`;

const headPathAt = (dx = 0, dy = 0): string =>
  circlePath(dx, HEAD_CY + dy, HEAD_CIRCLE_R);

export const HEAD_D = headPathAt(0, 0);

export const headClipPath = (r: number): string => {
  const k = r / 100;
  return circlePath(0, HEAD_CY * k, HEAD_CIRCLE_R * k);
};

export type HeadProps = {
  cx?: number;
  cy?: number;
  r?: number;
  skin?: string;
  ink?: string;
  /** Head look direction (-1..1): shadow swings to the opposite side. */
  turn?: number;
  /** Vertical head look direction (-1 = up, +1 = down): shifts cel shadow vertically. */
  turnY?: number;
  /** Extra cel-shadow depth for profile/rear clock angles (0..0.15). */
  shadowBoost?: number;
  /** True on 11, 12, 1 o'clock when only the back of the head/nape is visible. */
  backView?: boolean;
};

export const Head: FC<HeadProps> = ({
  cx = 0,
  cy = 0,
  r = 100,
  skin = COLORS.head,
  ink = COLORS.ink,
  turn = 0,
  turnY = 0,
  shadowBoost = 0,
  backView = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `head-${uid}`;
  const t = Math.max(-1, Math.min(1, turn || 0));
  const ty = Math.max(-1, Math.min(1, turnY || 0));
  const absT = Math.abs(t);
  const absY = Math.abs(ty);
  const boost = Math.max(0, Math.min(0.2, shadowBoost || 0));

  // Previous clean single cel-shadow crescent: symmetric under-jaw crescent at turn = 0,
  // sweeping smoothly to the opposite cheek/temple as the head turns.
  const shadeDx = t * (48 + boost * 140);
  const shadeDy = -26 + absT * 6 + ty * 34 - boost * 22;
  const shadeAlpha = Math.min(0.32, 0.14 + Math.max(absT, absY) * 0.1 + boost * 0.6);

  return (
    <g transform={`translate(${cx} ${cy}) scale(${r / 100})`}>
      <defs>
        <clipPath id={clipId}>
          <path d={HEAD_D} />
        </clipPath>
      </defs>

      {/* base skin fill */}
      <path d={HEAD_D} fill={skin} />

      <g clipPath={`url(#${clipId})`}>
        {backView ? (
          <path d={HEAD_D} fill="#000000" opacity={Math.min(0.3, 0.22 + boost * 0.4)} />
        ) : (
          <path
            d={`${HEAD_D} ${headPathAt(shadeDx, shadeDy)}`}
            fill="#000000"
            fillRule="evenodd"
            opacity={shadeAlpha}
          />
        )}
      </g>

      {/* uniform bold ink outline LAST so shading never eats the contour */}
      <path d={HEAD_D} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
    </g>
  );
};
