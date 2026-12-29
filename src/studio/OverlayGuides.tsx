import {useRef, useState, type FC, type PointerEvent as ReactPointerEvent} from 'react';
import {BUST_VIEWBOX, CHARACTER_BOX, computeFigureRig} from '../kit/Character';
import {
  clampTorsoContour,
  getTorsoContourGuides,
  isTorsoContourDefault,
  resolveTorsoContour,
  type TorsoContour,
} from '../kit/character/Torso';
import {clampRigOverrides, isRigDefault, type Pose, type Pt} from '../kit/poses';
import {COLORS} from '../kit/tokens';
import type {CharacterState, GuideOptions} from './types';
import {resolveEffectiveTorsoContour, resolvePose} from './types';

type JointKey =
  | 'head'
  | 'neck'
  | 'shoulderL'
  | 'shoulderR'
  | 'elbowL'
  | 'elbowR'
  | 'handL'
  | 'handR'
  | 'hipL'
  | 'hipR'
  | 'kneeL'
  | 'kneeR'
  | 'footL'
  | 'footR';

type TorsoHandleKey = 'tTop' | 'tShL' | 'tShR' | 'tChL' | 'tChR' | 'tMidL' | 'tMidR' | 'tBot';

type TorsoDragState = {
  handle: TorsoHandleKey;
  startLocal: Pt;
  startContour: Required<TorsoContour>;
  scaleX: number;
  scaleY: number;
};

type DragState = {
  joint: JointKey;
  startLocal: Pt;
  startRig: ReturnType<typeof clampRigOverrides>;
  startPose: Pose;
  startS: ReturnType<typeof computeFigureRig>['s'];
  startSpecShoulderHalf: number;
  startShoulderSpan: number;
  startSpecHipHalf: number;
  startTorsoLen: number;
  startHeadR: number;
  startFlip: boolean;
};

type OverlayGuidesProps = {
  state: CharacterState;
  height: number;
  guides: GuideOptions;
  isDark: boolean;
  gridColor: string;
  actionTime?: number;
  poseOverride?: Pose;
  onChange?: (patch: Partial<CharacterState>) => void;
};

const Bone: FC<{a: Pt; b: Pt; color: string; dashed?: boolean}> = ({a, b, color, dashed}) => (
  <line
    x1={a.x}
    y1={a.y}
    x2={b.x}
    y2={b.y}
    stroke={color}
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeDasharray={dashed ? '5 4' : undefined}
  />
);

const JOINT_LABELS: Record<JointKey, string> = {
  head: 'Head / Neck Lift',
  neck: 'Torso Height',
  shoulderL: 'Shoulder L (W/H)',
  shoulderR: 'Shoulder R (W/H)',
  elbowL: 'Upper Arm L',
  elbowR: 'Upper Arm R',
  handL: 'Arm IK L',
  handR: 'Arm IK R',
  hipL: 'Hip Width',
  hipR: 'Hip Width',
  kneeL: 'Thigh L',
  kneeR: 'Thigh R',
  footL: 'Leg IK L',
  footR: 'Leg IK R',
};

const TORSO_HANDLE_LABELS: Record<TorsoHandleKey, string> = {
  tTop: 'Top Height / Lean',
  tShL: 'Shoulder W / Slope',
  tShR: 'Shoulder W / Slope',
  tChL: 'Chest / Waist (Independent)',
  tChR: 'Chest / Waist (Independent)',
  tMidL: 'Belly / Hip W / H',
  tMidR: 'Belly / Hip W / H',
  tBot: 'Bottom Depth / Sway',
};

const degFromDown = (dx: number, dy: number): number =>
  (Math.atan2(dx, dy) * 180) / Math.PI;

const wrapDeg = (d: number): number => {
  let a = d;
  while (a > 180) a -= 360;
  while (a < -180) a += 360;
  return a;
};

const solveTwoBone = (
  root: Pt,
  target: Pt,
  l1: number,
  l2: number,
  bendSign: number,
): {a1: number; a2: number} => {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const dist = Math.max(4, Math.min(l1 + l2 - 0.5, Math.hypot(dx, dy)));
  const base = degFromDown(dx, dy);
  const cosAlpha = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const alpha = (Math.acos(cosAlpha) * 180) / Math.PI;
  const cosBeta = Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - dist * dist) / (2 * l1 * l2)));
  const bend = 180 - (Math.acos(cosBeta) * 180) / Math.PI;
  const a1 = base + bendSign * alpha;
  const a2 = -bendSign * bend;
  return {a1: Math.round(wrapDeg(a1)), a2: Math.round(wrapDeg(a2))};
};

const Joint: FC<{
  p: Pt;
  color: string;
  fill?: string;
  r?: number;
  label?: string;
  offset?: [number, number];
  flip?: boolean;
  draggable?: boolean;
  active?: boolean;
  onPointerDown?: (e: ReactPointerEvent<SVGGElement>) => void;
}> = ({
  p,
  color,
  fill = '#FAF2DC',
  r = 5.5,
  label,
  offset = [9, 3],
  flip = false,
  draggable = false,
  active = false,
  onPointerDown,
}) => (
  <g
    className={draggable ? (active ? 'cursor-grabbing' : 'cursor-grab') : undefined}
    style={draggable ? {pointerEvents: 'all'} : undefined}
    onPointerDown={onPointerDown}
  >
    {draggable ? (
      <circle
        cx={p.x}
        cy={p.y}
        r={Math.max(14, r + 9)}
        fill={active ? 'rgba(211, 82, 48, 0.22)' : 'transparent'}
        stroke={active ? '#D35230' : 'transparent'}
        strokeWidth={active ? 1.5 : 0}
      />
    ) : null}
    <circle
      cx={p.x}
      cy={p.y}
      r={active ? r + 1.5 : r}
      fill={active ? '#D35230' : fill}
      stroke={active ? '#FAF2DC' : color}
      strokeWidth={active ? 2.5 : 2}
    />
    {label ? (
      <g
        transform={`translate(${p.x} ${p.y}) ${flip ? 'scale(-1 1)' : ''}`}
        style={{pointerEvents: 'none'}}
      >
        <text
          x={offset[0]}
          y={offset[1]}
          fill={color}
          fontSize={11}
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontWeight={500}
        >
          {label}
        </text>
      </g>
    ) : null}
  </g>
);

export const OverlayGuides: FC<OverlayGuidesProps> = ({
  state,
  height,
  guides,
  isDark,
  gridColor,
  actionTime = 0,
  poseOverride,
  onChange,
}) => {
  const rigGroupRef = useRef<SVGGElement | null>(null);
  const torsoGroupRef = useRef<SVGGElement | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverJoint, setHoverJoint] = useState<JointKey | null>(null);
  const [torsoDrag, setTorsoDrag] = useState<TorsoDragState | null>(null);
  const [hoverTorso, setHoverTorso] = useState<TorsoHandleKey | null>(null);

  if (!guides.grid && !guides.safeBox && !guides.skeleton && !guides.torsoShape) return null;

  const pose = poseOverride ?? resolvePose(state, actionTime);
  const effectiveContour = resolveEffectiveTorsoContour(state);
  const rig = computeFigureRig({
    pose,
    proportions: state.proportions,
    build: state.build,
    torsoShape: state.torsoShape,
    tallness: state.tallness,
    clockHour: state.clockHour ?? 6,
    turn: state.turn,
    turnY: state.turnY ?? 0,
    armFront: state.armFront,
    hasProp: state.prop !== 'none',
    rig: state.rig,
    torsoContour: effectiveContour,
  });
  const {s, frontL, frontR, shiftLX, shiftLY, shiftRX, shiftRY, rootOffsetL, rootOffsetR} = rig;
  const lift = pose.lift ?? 0;
  const squash = pose.squash ?? 0;
  const footDrop = rig.groundedDrop;
  const groundY = CHARACTER_BOX.cy + Math.max(s.footL.y, s.footR.y);

  const shLGuide = {
    x: rig.shL.x + shiftLX + (rootOffsetL?.x ?? 0),
    y: rig.shL.y + shiftLY + (frontL ? 0 : 10) + (rootOffsetL?.y ?? 0),
  };
  const elLGuide = {x: rig.elbowL.x + shiftLX, y: rig.elbowL.y + shiftLY};
  const handLGuide = {x: rig.handL.x + shiftLX, y: rig.handL.y + shiftLY};
  const shRGuide = {
    x: rig.shR.x + shiftRX + (rootOffsetR?.x ?? 0),
    y: rig.shR.y + shiftRY + (frontR ? 0 : 10) + (rootOffsetR?.y ?? 0),
  };
  const elRGuide = {x: rig.elbowR.x + shiftRX, y: rig.elbowR.y + shiftRY};
  const handRGuide = {x: rig.handR.x + shiftRX, y: rig.handR.y + shiftRY};

  const interactive = Boolean(onChange && guides.skeleton);
  const torsoInteractive = Boolean(onChange && guides.torsoShape);
  const tGuides = guides.torsoShape
    ? getTorsoContourGuides({
        shape: state.torsoShape,
        build: state.build,
        torsoLen: s.torsoLen,
        torsoWidth: rig.torsoW,
        bt: rig.bt,
        shoulderScale: state.rig?.shoulderWidth ?? 1,
        contour: effectiveContour,
      })
    : null;

  const clientToGroupLocal = (g: SVGGElement | null, clientX: number, clientY: number): Pt | null => {
    if (!g) return null;
    const svg = g.ownerSVGElement;
    if (!svg) return null;
    const ctm = g.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const out = pt.matrixTransform(ctm.inverse());
    return {x: out.x, y: out.y};
  };

  const clientToLocal = (clientX: number, clientY: number): Pt | null =>
    clientToGroupLocal(rigGroupRef.current, clientX, clientY);

  const beginTorsoDrag = (handle: TorsoHandleKey) => (e: ReactPointerEvent<SVGGElement>) => {
    if (!torsoInteractive || !tGuides || !onChange) return;
    e.stopPropagation();
    e.preventDefault();
    const local = clientToGroupLocal(torsoGroupRef.current, e.clientX, e.clientY);
    if (!local) return;
    const startState: TorsoDragState = {
      handle,
      startLocal: local,
      startContour: resolveTorsoContour(state.torsoShape, state.torsoContour),
      scaleX: Math.max(0.4, tGuides.ws),
      scaleY: Math.max(0.4, tGuides.k),
    };
    setTorsoDrag(startState);
    e.currentTarget.setPointerCapture?.(e.pointerId);

    const onMove = (ev: PointerEvent) => {
      const p = clientToGroupLocal(torsoGroupRef.current, ev.clientX, ev.clientY);
      if (!p) return;
      const dx = p.x - startState.startLocal.x;
      const dy = p.y - startState.startLocal.y;
      const asym = Boolean(state.torsoAsym);
      const sc = startState.startContour;
      const patch: Partial<TorsoContour> = {};
      switch (handle) {
        case 'tTop':
          patch.topY = sc.topY + dy / startState.scaleY;
          patch.topShift = sc.topShift + dx / startState.scaleX;
          break;
        case 'tShL': {
          const nextSh = sc.shL - dx / startState.scaleX;
          const nextDrop = sc.upperDropL - dy / (startState.scaleY * 76);
          patch.shL = nextSh;
          patch.upperDropL = nextDrop;
          if (!asym) {
            patch.sh = nextSh;
            patch.upperDrop = nextDrop;
          }
          break;
        }
        case 'tShR': {
          const nextSh = sc.sh + dx / startState.scaleX;
          const nextDrop = sc.upperDrop - dy / (startState.scaleY * 76);
          patch.sh = nextSh;
          patch.upperDrop = nextDrop;
          if (!asym) {
            patch.shL = nextSh;
            patch.upperDropL = nextDrop;
          }
          break;
        }
        case 'tChL': {
          const nextCh = sc.chestL - dx / startState.scaleX;
          const nextChY = sc.chestYL + dy / startState.scaleY;
          patch.chestL = nextCh;
          patch.chestYL = nextChY;
          if (!asym) {
            patch.chest = nextCh;
            patch.chestY = nextChY;
          }
          break;
        }
        case 'tChR': {
          const nextCh = sc.chest + dx / startState.scaleX;
          const nextChY = sc.chestY + dy / startState.scaleY;
          patch.chest = nextCh;
          patch.chestY = nextChY;
          if (!asym) {
            patch.chestL = nextCh;
            patch.chestYL = nextChY;
          }
          break;
        }
        case 'tMidL': {
          const nextMid = sc.midL - dx / startState.scaleX;
          const nextMidY = sc.midYL + dy / startState.scaleY;
          patch.midL = nextMid;
          patch.midYL = nextMidY;
          if (!asym) {
            patch.mid = nextMid;
            patch.midY = nextMidY;
          }
          break;
        }
        case 'tMidR': {
          const nextMid = sc.mid + dx / startState.scaleX;
          const nextMidY = sc.midY + dy / startState.scaleY;
          patch.mid = nextMid;
          patch.midY = nextMidY;
          if (!asym) {
            patch.midL = nextMid;
            patch.midYL = nextMidY;
          }
          break;
        }
        case 'tBot':
          patch.botDepth = sc.botDepth + dy / (startState.scaleY * 0.75);
          patch.botShift = sc.botShift + dx / (startState.scaleX * 0.7);
          break;
      }
      const next = clampTorsoContour({...sc, ...patch});
      onChange({
        torsoContour: next && !isTorsoContourDefault(state.torsoShape, next) ? next : undefined,
      });
    };

    const onUp = () => {
      setTorsoDrag(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const beginDrag = (joint: JointKey) => (e: ReactPointerEvent<SVGGElement>) => {
    if (!interactive) return;
    e.stopPropagation();
    e.preventDefault();
    const local = clientToLocal(e.clientX, e.clientY);
    if (!local) return;
    const curRig = clampRigOverrides(state.rig);
    const startState: DragState = {
      joint,
      startLocal: local,
      startRig: curRig,
      startPose: {...pose},
      startS: s,
      startSpecShoulderHalf: Math.max(12, Math.abs(s.shoulderR.x - s.shoulderL.x) / 2),
      startShoulderSpan: Math.max(0.45, rig.body3D.shoulderSpan),
      startSpecHipHalf: Math.max(10, Math.abs(s.hipR.x - s.hipL.x) / 2),
      startTorsoLen: s.torsoLen,
      startHeadR: s.headR,
      startFlip: Boolean(state.flip),
    };
    setDrag(startState);
    const target = e.currentTarget;
    target.setPointerCapture?.(e.pointerId);

    const onMove = (ev: PointerEvent) => {
      const p = clientToLocal(ev.clientX, ev.clientY);
      if (!p || !onChange) return;
      const dx = p.x - startState.startLocal.x;
      const dy = p.y - startState.startLocal.y;

      const updateRig = (patch: Partial<ReturnType<typeof clampRigOverrides>>) => {
        const next = clampRigOverrides({...startState.startRig, ...patch});
        onChange({rig: isRigDefault(next) ? undefined : next});
      };
      const updatePose = (patch: Partial<Pose>) => {
        onChange({poseSource: 'custom', customPose: {...startState.startPose, ...patch}});
      };

      switch (joint) {
        case 'shoulderL': {
          const half = Math.max(12, startState.startSpecShoulderHalf * startState.startShoulderSpan);
          const nextWidth = startState.startRig.shoulderWidth * (1 + (-dx) / half);
          const nextHeight = startState.startRig.shoulderHeight - dy;
          updateRig({shoulderWidth: nextWidth, shoulderHeight: nextHeight});
          break;
        }
        case 'shoulderR': {
          const half = Math.max(12, startState.startSpecShoulderHalf * startState.startShoulderSpan);
          const nextWidth = startState.startRig.shoulderWidth * (1 + dx / half);
          const nextHeight = startState.startRig.shoulderHeight - dy;
          updateRig({shoulderWidth: nextWidth, shoulderHeight: nextHeight});
          break;
        }
        case 'hipL': {
          const widthRatio = (-p.x) / Math.max(10, startState.startSpecHipHalf);
          updateRig({hipWidth: startState.startRig.hipWidth * widthRatio});
          break;
        }
        case 'hipR': {
          const widthRatio = p.x / Math.max(10, startState.startSpecHipHalf);
          updateRig({hipWidth: startState.startRig.hipWidth * widthRatio});
          break;
        }
        case 'neck': {
          const nextLen = startState.startRig.torsoHeight * ((-p.y) / Math.max(40, startState.startTorsoLen));
          updateRig({torsoHeight: nextLen});
          break;
        }
        case 'head': {
          const nextLift = startState.startRig.neckLift - dy;
          const relX = p.x - startState.startS.neck.x;
          const headTilt = Math.max(-45, Math.min(45, Math.round(relX * 0.25)));
          updateRig({neckLift: nextLift});
          updatePose({head: headTilt});
          break;
        }
        case 'elbowL': {
          const ang = degFromDown(p.x - startState.startS.shoulderL.x, p.y - startState.startS.shoulderL.y);
          updatePose({shoulderL: Math.round(wrapDeg(ang))});
          break;
        }
        case 'elbowR': {
          const ang = degFromDown(p.x - startState.startS.shoulderR.x, p.y - startState.startS.shoulderR.y);
          updatePose({shoulderR: Math.round(wrapDeg(ang))});
          break;
        }
        case 'kneeL': {
          const ang = degFromDown(p.x - startState.startS.hipL.x, p.y - startState.startS.hipL.y);
          updatePose({hipL: Math.round(wrapDeg(ang))});
          break;
        }
        case 'kneeR': {
          const ang = degFromDown(p.x - startState.startS.hipR.x, p.y - startState.startS.hipR.y);
          updatePose({hipR: Math.round(wrapDeg(ang))});
          break;
        }
        case 'handL': {
          const l1 = Math.hypot(
            startState.startS.elbowL.x - startState.startS.shoulderL.x,
            startState.startS.elbowL.y - startState.startS.shoulderL.y,
          );
          const l2 = Math.hypot(
            startState.startS.handL.x - startState.startS.elbowL.x,
            startState.startS.handL.y - startState.startS.elbowL.y,
          );
          const bendSign = startState.startPose.elbowL >= 0 ? -1 : 1;
          const {a1, a2} = solveTwoBone(startState.startS.shoulderL, p, l1, l2, bendSign);
          updatePose({shoulderL: a1, elbowL: a2});
          break;
        }
        case 'handR': {
          const l1 = Math.hypot(
            startState.startS.elbowR.x - startState.startS.shoulderR.x,
            startState.startS.elbowR.y - startState.startS.shoulderR.y,
          );
          const l2 = Math.hypot(
            startState.startS.handR.x - startState.startS.elbowR.x,
            startState.startS.handR.y - startState.startS.elbowR.y,
          );
          const bendSign = startState.startPose.elbowR >= 0 ? -1 : 1;
          const {a1, a2} = solveTwoBone(startState.startS.shoulderR, p, l1, l2, bendSign);
          updatePose({shoulderR: a1, elbowR: a2});
          break;
        }
        case 'footL': {
          const l1 = Math.hypot(
            startState.startS.kneeL.x - startState.startS.hipL.x,
            startState.startS.kneeL.y - startState.startS.hipL.y,
          );
          const l2 = Math.hypot(
            startState.startS.footL.x - startState.startS.kneeL.x,
            startState.startS.footL.y - startState.startS.kneeL.y,
          );
          const bendSign = startState.startPose.kneeL >= 0 ? -1 : 1;
          const {a1, a2} = solveTwoBone(startState.startS.hipL, p, l1, l2, bendSign);
          updatePose({hipL: a1, kneeL: a2});
          break;
        }
        case 'footR': {
          const l1 = Math.hypot(
            startState.startS.kneeR.x - startState.startS.hipR.x,
            startState.startS.kneeR.y - startState.startS.hipR.y,
          );
          const l2 = Math.hypot(
            startState.startS.footR.x - startState.startS.kneeR.x,
            startState.startS.footR.y - startState.startS.kneeR.y,
          );
          const bendSign = startState.startPose.kneeR >= 0 ? -1 : 1;
          const {a1, a2} = solveTwoBone(startState.startS.hipR, p, l1, l2, bendSign);
          updatePose({hipR: a1, kneeR: a2});
          break;
        }
      }
    };

    const onUp = () => {
      setDrag(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const box = state.bust
    ? {x: BUST_VIEWBOX.x, y: BUST_VIEWBOX.y, w: BUST_VIEWBOX.w, h: BUST_VIEWBOX.h}
    : {x: 0, y: 0, w: CHARACTER_BOX.w, h: CHARACTER_BOX.h};

  const renderedW = (height * box.w) / box.h;
  const axisColor = isDark ? 'rgba(250, 242, 220, 0.34)' : 'rgba(14, 11, 13, 0.28)';
  const safeColor = isDark ? '#E46843' : COLORS.sweater;
  const boneColor = isDark ? '#8FC7DD' : '#1E5B70';
  const backBoneColor = isDark ? 'rgba(143, 199, 221, 0.55)' : 'rgba(30, 91, 112, 0.45)';
  const accentJoint = isDark ? '#FAF2DC' : COLORS.sweater;
  const activeJoint = drag?.joint ?? hoverJoint;
  const activeTorsoHandle = torsoDrag?.handle ?? hoverTorso;
  const torsoAccent = isDark ? '#F5B041' : '#C2591A';

  const gridStep = 50;
  const headTop = CHARACTER_BOX.cy + s.head.y - s.headR - 80;
  const minX = Math.floor(Math.min(-200, box.x - 100) / gridStep) * gridStep;
  const maxX = Math.ceil(Math.max(760, box.x + box.w + 100) / gridStep) * gridStep;
  const minY = Math.floor(Math.min(-100, headTop, box.y - 60) / gridStep) * gridStep;
  const maxY = Math.ceil(Math.max(860, groundY + 80, box.y + box.h + 60) / gridStep) * gridStep;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = minX; x <= maxX; x += gridStep) xs.push(x);
  for (let y = minY; y <= maxY; y += gridStep) ys.push(y);

  const jointProps = (key: JointKey) =>
    interactive
      ? {
          draggable: true,
          active: activeJoint === key,
          onPointerDown: beginDrag(key),
        }
      : {};

  return (
    <svg
      width={renderedW}
      height={height}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      className="pointer-events-none absolute inset-0"
      style={{overflow: 'visible'}}
      aria-hidden={!interactive && !torsoInteractive}
    >
      {guides.grid ? (
        <g>
          {xs.map((x) => (
            <line
              key={`gx-${x}`}
              x1={x}
              y1={box.y - 60}
              x2={x}
              y2={box.y + box.h + 60}
              stroke={x === CHARACTER_BOX.cx ? axisColor : gridColor}
              strokeWidth={x === CHARACTER_BOX.cx ? 1.5 : 1}
              strokeDasharray={x === CHARACTER_BOX.cx ? '6 4' : undefined}
            />
          ))}
          {ys.map((y) => (
            <line
              key={`gy-${y}`}
              x1={box.x - 60}
              y1={y}
              x2={box.x + box.w + 60}
              y2={y}
              stroke={y === CHARACTER_BOX.cy ? axisColor : gridColor}
              strokeWidth={y === CHARACTER_BOX.cy ? 1.5 : 1}
              strokeDasharray={y === CHARACTER_BOX.cy ? '6 4' : undefined}
            />
          ))}
        </g>
      ) : null}

      {guides.safeBox ? (
        <g>
          <rect
            x={box.x}
            y={box.y}
            width={box.w}
            height={box.h}
            fill="none"
            stroke={safeColor}
            strokeWidth={1.75}
            strokeDasharray="8 5"
            opacity={0.85}
          />
          {[
            [box.x, box.y, 1, 1],
            [box.x + box.w, box.y, -1, 1],
            [box.x, box.y + box.h, 1, -1],
            [box.x + box.w, box.y + box.h, -1, -1],
          ].map(([cx, cy, dx, dy], i) => (
            <path
              key={i}
              d={`M ${cx + dx * 18} ${cy} H ${cx} V ${cy + dy * 18}`}
              fill="none"
              stroke={safeColor}
              strokeWidth={2.5}
              strokeLinecap="square"
            />
          ))}
          <text
            x={box.x + 8}
            y={box.y - 10}
            fill={safeColor}
            fontSize={12}
            fontFamily="JetBrains Mono, ui-monospace, monospace"
            fontWeight={500}
          >
            {state.bust ? `BUST_VIEWBOX ${box.w}×${box.h}` : `CHARACTER_BOX ${box.w}×${box.h}`}
          </text>
          {!state.bust ? (
            <>
              <line
                x1={box.x - 24}
                y1={groundY}
                x2={box.x + box.w + 24}
                y2={groundY}
                stroke={safeColor}
                strokeWidth={1.5}
                strokeDasharray="4 4"
                opacity={0.75}
              />
              <text
                x={box.x + box.w + 8}
                y={groundY + 4}
                fill={safeColor}
                fontSize={11}
                fontFamily="JetBrains Mono, ui-monospace, monospace"
                fontWeight={500}
              >
                ground y={Math.round(groundY)}
              </text>
            </>
          ) : null}
        </g>
      ) : null}

      {guides.skeleton ? (
        <g
          ref={rigGroupRef}
          transform={`translate(${CHARACTER_BOX.cx} ${CHARACTER_BOX.cy}) ${state.flip ? 'scale(-1 1)' : ''} translate(0 ${-lift}) translate(0 ${footDrop}) scale(${1 + squash} ${1 - squash}) translate(0 ${-footDrop})`}
          opacity={0.96}
        >
          <circle
            cx={s.head.x}
            cy={s.head.y}
            r={s.headR}
            fill="none"
            stroke={boneColor}
            strokeWidth={1.5}
            strokeDasharray="5 4"
            opacity={0.55}
          />
          <Bone a={s.hip} b={s.neck} color={boneColor} />
          <Bone a={s.neck} b={s.head} color={boneColor} dashed />
          {/* 3D foreshortened shoulders & arms (dashed when behind torso) */}
          <Bone a={shLGuide} b={shRGuide} color={boneColor} />
          <Bone a={shLGuide} b={elLGuide} color={frontL ? boneColor : backBoneColor} dashed={!frontL} />
          <Bone a={elLGuide} b={handLGuide} color={frontL ? boneColor : backBoneColor} dashed={!frontL} />
          <Bone a={shRGuide} b={elRGuide} color={frontR ? boneColor : backBoneColor} dashed={!frontR} />
          <Bone a={elRGuide} b={handRGuide} color={frontR ? boneColor : backBoneColor} dashed={!frontR} />
          {/* 3D foreshortened hips & legs */}
          <Bone a={rig.hipL} b={rig.hipR} color={boneColor} />
          <Bone a={rig.hipL} b={rig.kneeL} color={boneColor} />
          <Bone a={rig.kneeL} b={rig.footL} color={boneColor} />
          <Bone a={rig.hipR} b={rig.kneeR} color={boneColor} />
          <Bone a={rig.kneeR} b={rig.footR} color={boneColor} />

          <g onPointerEnter={() => setHoverJoint('head')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={s.head} color={boneColor} fill={accentJoint} r={7} label={activeJoint === 'head' ? JOINT_LABELS.head : `head r=${Math.round(s.headR)}`} offset={[12, -8]} flip={state.flip} {...jointProps('head')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('neck')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={s.neck} color={boneColor} r={5.5} label={activeJoint === 'neck' ? JOINT_LABELS.neck : 'neck'} offset={[11, 4]} flip={state.flip} {...jointProps('neck')} />
          </g>
          <Joint p={s.hip} color={boneColor} fill={accentJoint} r={6} label="hip (0,0)" offset={[12, -8]} flip={state.flip} />
          <g onPointerEnter={() => setHoverJoint('shoulderL')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={shLGuide} color={frontL ? boneColor : backBoneColor} fill="#FAF2DC" r={6.5} label={activeJoint === 'shoulderL' ? JOINT_LABELS.shoulderL : undefined} offset={[-110, -10]} flip={state.flip} {...jointProps('shoulderL')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('shoulderR')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={shRGuide} color={frontR ? boneColor : backBoneColor} fill="#FAF2DC" r={6.5} label={activeJoint === 'shoulderR' ? JOINT_LABELS.shoulderR : undefined} offset={[12, -10]} flip={state.flip} {...jointProps('shoulderR')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('elbowL')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={elLGuide} color={frontL ? boneColor : backBoneColor} r={5.5} label={activeJoint === 'elbowL' ? JOINT_LABELS.elbowL : undefined} offset={[-82, 4]} flip={state.flip} {...jointProps('elbowL')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('elbowR')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={elRGuide} color={frontR ? boneColor : backBoneColor} r={5.5} label={activeJoint === 'elbowR' ? JOINT_LABELS.elbowR : undefined} offset={[12, 4]} flip={state.flip} {...jointProps('elbowR')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('handL')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={handLGuide} color={frontL ? boneColor : backBoneColor} fill={frontL ? boneColor : backBoneColor} r={6} label={activeJoint === 'handL' ? JOINT_LABELS.handL : undefined} offset={[-66, 4]} flip={state.flip} {...jointProps('handL')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('handR')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={handRGuide} color={frontR ? boneColor : backBoneColor} fill={frontR ? boneColor : backBoneColor} r={6} label={activeJoint === 'handR' ? JOINT_LABELS.handR : undefined} offset={[12, 4]} flip={state.flip} {...jointProps('handR')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('hipL')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={rig.hipL} color={boneColor} r={5.5} label={activeJoint === 'hipL' ? JOINT_LABELS.hipL : undefined} offset={[-68, 4]} flip={state.flip} {...jointProps('hipL')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('hipR')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={rig.hipR} color={boneColor} r={5.5} label={activeJoint === 'hipR' ? JOINT_LABELS.hipR : undefined} offset={[12, 4]} flip={state.flip} {...jointProps('hipR')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('kneeL')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={rig.kneeL} color={boneColor} r={5.5} label={activeJoint === 'kneeL' ? JOINT_LABELS.kneeL : undefined} offset={[-58, 4]} flip={state.flip} {...jointProps('kneeL')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('kneeR')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={rig.kneeR} color={boneColor} r={5.5} label={activeJoint === 'kneeR' ? JOINT_LABELS.kneeR : undefined} offset={[12, 4]} flip={state.flip} {...jointProps('kneeR')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('footL')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={rig.footL} color={boneColor} fill={boneColor} r={6} label={activeJoint === 'footL' ? JOINT_LABELS.footL : undefined} offset={[-66, 4]} flip={state.flip} {...jointProps('footL')} />
          </g>
          <g onPointerEnter={() => setHoverJoint('footR')} onPointerLeave={() => setHoverJoint(null)}>
            <Joint p={rig.footR} color={boneColor} fill={boneColor} r={6} label={activeJoint === 'footR' ? JOINT_LABELS.footR : undefined} offset={[12, 4]} flip={state.flip} {...jointProps('footR')} />
          </g>
        </g>
      ) : null}

      {guides.torsoShape && tGuides ? (
        <g
          ref={torsoGroupRef}
          transform={`translate(${CHARACTER_BOX.cx} ${CHARACTER_BOX.cy}) ${state.flip ? 'scale(-1 1)' : ''} translate(0 ${-lift}) translate(0 ${footDrop}) scale(${1 + squash} ${1 - squash}) translate(0 ${-footDrop}) rotate(${pose.torso})`}
          opacity={0.96}
        >
          {/* Dashed Bezier handle guides */}
          <line x1={tGuides.top.x} y1={tGuides.top.y} x2={(tGuides.lSh ?? tGuides.lShCp).x} y2={(tGuides.lSh ?? tGuides.lShCp).y} stroke={torsoAccent} strokeWidth={1.6} strokeDasharray="4 3" />
          <line x1={tGuides.top.x} y1={tGuides.top.y} x2={(tGuides.rSh ?? tGuides.rShCp).x} y2={(tGuides.rSh ?? tGuides.rShCp).y} stroke={torsoAccent} strokeWidth={1.6} strokeDasharray="4 3" />
          <line x1={(tGuides.lSh ?? tGuides.lShCp).x} y1={(tGuides.lSh ?? tGuides.lShCp).y} x2={(tGuides.rSh ?? tGuides.rShCp).x} y2={(tGuides.rSh ?? tGuides.rShCp).y} stroke={torsoAccent} strokeWidth={1.1} strokeDasharray="3 4" opacity={0.42} />
          <line x1={tGuides.lChest.x} y1={tGuides.lChest.y} x2={tGuides.rChest.x} y2={tGuides.rChest.y} stroke={torsoAccent} strokeWidth={1.1} strokeDasharray="3 4" opacity={0.42} />
          <line x1={tGuides.lMid.x} y1={tGuides.lMid.y} x2={tGuides.lMidCp.x} y2={tGuides.lMidCp.y} stroke={torsoAccent} strokeWidth={1.4} strokeDasharray="4 3" opacity={0.65} />
          <line x1={tGuides.rMid.x} y1={tGuides.rMid.y} x2={tGuides.rMidCp.x} y2={tGuides.rMidCp.y} stroke={torsoAccent} strokeWidth={1.4} strokeDasharray="4 3" opacity={0.65} />
          <line x1={tGuides.lMid.x} y1={tGuides.lMid.y} x2={tGuides.lBotCp.x} y2={tGuides.lBotCp.y} stroke={torsoAccent} strokeWidth={1.4} strokeDasharray="4 3" opacity={0.65} />
          <line x1={tGuides.rMid.x} y1={tGuides.rMid.y} x2={tGuides.rBotCp.x} y2={tGuides.rBotCp.y} stroke={torsoAccent} strokeWidth={1.4} strokeDasharray="4 3" opacity={0.65} />
          <line x1={tGuides.lMid.x} y1={tGuides.lMid.y} x2={tGuides.rMid.x} y2={tGuides.rMid.y} stroke={torsoAccent} strokeWidth={1.1} strokeDasharray="3 4" opacity={0.42} />

          {/* Draggable diamond contour handles */}
          {(
            [
              {key: 'tTop', p: tGuides.top, offset: [12, -10] as [number, number]},
              {key: 'tShL', p: tGuides.lSh ?? tGuides.lShCp, offset: [-124, -10] as [number, number]},
              {key: 'tShR', p: tGuides.rSh ?? tGuides.rShCp, offset: [12, -10] as [number, number]},
              {key: 'tChL', p: tGuides.lChest, offset: [-144, 4] as [number, number]},
              {key: 'tChR', p: tGuides.rChest, offset: [12, 4] as [number, number]},
              {key: 'tMidL', p: tGuides.lMid, offset: [-118, 4] as [number, number]},
              {key: 'tMidR', p: tGuides.rMid, offset: [12, 4] as [number, number]},
              {key: 'tBot', p: tGuides.botApex, offset: [12, 16] as [number, number]},
            ] as const
          ).map(({key, p, offset}) => {
            const active = activeTorsoHandle === key;
            const sz = active ? 7.5 : 6;
            return (
              <g
                key={key}
                className={torsoInteractive ? (active ? 'cursor-grabbing' : 'cursor-grab') : undefined}
                style={torsoInteractive ? {pointerEvents: 'all'} : undefined}
                onPointerEnter={() => setHoverTorso(key)}
                onPointerLeave={() => setHoverTorso(null)}
                onPointerDown={beginTorsoDrag(key)}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={15}
                  fill={active ? 'rgba(211, 82, 48, 0.2)' : 'transparent'}
                  stroke={active ? '#D35230' : 'transparent'}
                  strokeWidth={active ? 1.5 : 0}
                />
                <rect
                  x={p.x - sz}
                  y={p.y - sz}
                  width={sz * 2}
                  height={sz * 2}
                  rx={2}
                  transform={`rotate(45 ${p.x} ${p.y})`}
                  fill={active ? '#D35230' : '#FAF2DC'}
                  stroke={active ? '#FAF2DC' : torsoAccent}
                  strokeWidth={2}
                />
                {active ? (
                  <g
                    transform={`translate(${p.x} ${p.y}) ${state.flip ? 'scale(-1 1)' : ''}`}
                    style={{pointerEvents: 'none'}}
                  >
                    <text
                      x={offset[0]}
                      y={offset[1]}
                      fill={torsoAccent}
                      fontSize={11}
                      fontFamily="JetBrains Mono, ui-monospace, monospace"
                      fontWeight={600}
                    >
                      {TORSO_HANDLE_LABELS[key]}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </g>
      ) : null}
    </svg>
  );
};
