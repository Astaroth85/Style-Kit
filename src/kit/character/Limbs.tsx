import type {FC} from 'react';
import {COLORS, STROKE} from '../tokens';
import type {Pt} from '../poses';

// Limb modules — rubber-hose ink arms (single smooth bow through the elbow
// joint) ending in small oval hands, and straight ink-stick legs ending in
// small ink oval foot blobs. Hand props anchor to the palm centre.

export type PropName = 'none' | 'phone' | 'mug' | 'pointer' | 'paper';

const chain = (pts: Pt[]): string =>
  pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

// Hand geometry in hand-local units: +x = along the forearm (away from the wrist).
const PALM = {cx: 9, cy: 0, rx: 11, ry: 8.5};
const PALM_CENTER = 9;

const HandProp: FC<{name: PropName; at: Pt; angle: number; ink: string; time: number}> = ({
  name,
  at,
  angle,
  ink,
  time,
}) => {
  if (name === 'none') return null;
  if (name === 'pointer') {
    const r = (angle * Math.PI) / 180;
    const tip = {x: at.x + Math.cos(r) * 150, y: at.y + Math.sin(r) * 150};
    return (
      <g>
        <path
          d={`M ${at.x.toFixed(1)} ${at.y.toFixed(1)} L ${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`}
          stroke={COLORS.pointerStick}
          strokeWidth={STROKE.detail}
          strokeLinecap="round"
        />
        <circle cx={tip.x} cy={tip.y} r={9} fill={COLORS.pointerTip} stroke={ink} strokeWidth={STROKE.small} />
      </g>
    );
  }
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      {name === 'phone' ? (
        <g>
          <rect x={-19} y={-58} width={38} height={66} rx={9} fill={ink} />
          <rect x={-13} y={-50} width={26} height={48} rx={4} fill={COLORS.phoneScreen} />
          <circle cx={0} cy={-6} r={2.8} fill={COLORS.shirt} opacity={0.55} />
        </g>
      ) : null}
      {name === 'mug' ? (
        <g>
          <path
            d="M 19 -32 H 25 A 11 11 0 0 1 25 -10 H 19"
            fill="none"
            stroke={ink}
            strokeWidth={STROKE.detail}
            strokeLinecap="round"
          />
          <rect
            x={-20}
            y={-42}
            width={40}
            height={44}
            rx={7}
            fill={COLORS.mug}
            stroke={ink}
            strokeWidth={STROKE.detail}
            strokeLinejoin="round"
          />
          <rect x={4} y={-38} width={11} height={36} rx={4} fill={COLORS.mugDark} opacity={0.8} />
          {[-10, 8].map((x, i) => (
            <path
              key={x}
              d={`M ${x} -54 q ${Math.sin(time * 4 + i * 2) * 9} -12 0 -24`}
              fill="none"
              stroke="#9AA5B1"
              strokeWidth={STROKE.strand}
              strokeLinecap="round"
            />
          ))}
        </g>
      ) : null}
      {name === 'paper' ? (
        <g transform="rotate(8)">
          <rect
            x={-30}
            y={-78}
            width={60}
            height={76}
            rx={5}
            fill={COLORS.shirt}
            stroke={ink}
            strokeWidth={STROKE.detail}
            strokeLinejoin="round"
          />
          <path
            d="M -18 -60 H 18 M -18 -46 H 18 M -18 -32 H 6"
            fill="none"
            stroke="#9AA5B1"
            strokeWidth={STROKE.strand}
            strokeLinecap="round"
          />
        </g>
      ) : null}
    </g>
  );
};

export const Arm: FC<{
  shoulder: Pt;
  elbow: Pt;
  hand: Pt;
  ink?: string;
  skin?: string;
  /** Viewer-side of the arm: -1 = screen-left arm, +1 = screen-right arm. */
  side?: -1 | 1;
  /** In-hand prop drawn at the palm centre (default none). */
  prop?: PropName;
  time?: number;
  /** Arm renders behind the torso: tuck the hose root inside the body so its cap never pokes out. */
  tuck?: boolean;
  /** Optional shoulder-root offset in local units (seats top-layer shoulder visibly on the torso). */
  rootOffset?: Pt;
  /** Limb thickness scale for small/big body sizes (default 1). */
  widthScale?: number;
  /** Head scale (headR / 100) so limb and hand strokes match the head/torso outline exactly. */
  headScale?: number;
}> = ({
  shoulder,
  elbow,
  hand,
  ink = COLORS.ink,
  skin = COLORS.head,
  side = 1,
  prop = 'none',
  time = 0,
  tuck = false,
  rootOffset,
  widthScale = 1,
  headScale = 1,
}) => {
  // Smooth rubber-hose bow: the elbow joint steers a single quadratic curve.
  // When drawn behind the torso the root slides inward/down under the body fill.
  const sx = shoulder.x - side * (tuck ? 6 : 0) + (rootOffset?.x ?? 0);
  const sy = shoulder.y + (tuck ? 10 : 0) + (rootOffset?.y ?? 0);
  const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${elbow.x.toFixed(1)} ${elbow.y.toFixed(1)} ${hand.x.toFixed(1)} ${hand.y.toFixed(1)}`;
  let fx = hand.x - elbow.x;
  let fy = hand.y - elbow.y;
  const fl = Math.hypot(fx, fy) || 1;
  fx /= fl;
  fy /= fl;
  const angle = (Math.atan2(fy, fx) * 180) / Math.PI;
  const handScale = 0.85 + 0.15 * widthScale;
  const strokeW = STROKE.outline * 1.3 * headScale;
  const handStrokeW = STROKE.outline * headScale;
  const palm = {x: hand.x + fx * PALM_CENTER * handScale, y: hand.y + fy * PALM_CENTER * handScale};
  return (
    <g>
      <path d={d} fill="none" stroke={ink} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" />
      <HandProp name={prop} at={palm} angle={angle} ink={ink} time={time} />
      {/* simple smaller oval hand */}
      <g transform={`translate(${hand.x.toFixed(1)} ${hand.y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${handScale})`}>
        <ellipse
          cx={PALM.cx}
          cy={PALM.cy}
          rx={PALM.rx}
          ry={PALM.ry}
          fill={skin}
          stroke={ink}
          strokeWidth={handStrokeW / handScale}
        />
      </g>
    </g>
  );
};

// Stick leg: ink stick through hip/knee to foot + small ankle-aligned ink oval foot blob.
export const Leg: FC<{
  hip: Pt;
  knee: Pt;
  foot: Pt;
  side?: -1 | 1;
  ink?: string;
  widthScale?: number;
  headScale?: number;
}> = ({
  hip,
  knee,
  foot,
  side = 1,
  ink = COLORS.ink,
  widthScale = 1,
  headScale = 1,
}) => {
  const d = chain([hip, knee, foot]);
  const footScale = 0.85 + 0.15 * widthScale;
  const strokeW = STROKE.outline * 1.3 * headScale;
  const shinAngleDeg = (Math.atan2(foot.x - knee.x, foot.y - knee.y) * 180) / Math.PI;
  const footRot = Math.max(-38, Math.min(38, -shinAngleDeg * 0.55 * side));
  return (
    <g>
      <path d={d} fill="none" stroke={ink} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${foot.x.toFixed(1)} ${(foot.y + 2.5 * footScale).toFixed(1)}) rotate(${footRot.toFixed(1)})`}>
        <ellipse
          cx={side * 6 * footScale}
          cy={0}
          rx={14 * footScale}
          ry={6.5 * footScale}
          fill={ink}
        />
      </g>
    </g>
  );
};
