import {useState, type FC} from 'react';
import {BookmarkCheck, Crosshair, RotateCcw, Trash2} from 'lucide-react';
import {DEFAULT_RIG, clampRigOverrides, isRigDefault, type RigOverrides} from '../../kit/poses';
import {formatLabel, type CharacterState} from '../types';
import {Section} from './controls';

const MARKED_RIG_KEY = 'bobblehead-studio:marked-skeleton-v1';

type MarkedSkeleton = {
  rig: Required<RigOverrides>;
  sourceShape: string;
  markedAt: number;
};

const loadMarkedSkeleton = (): MarkedSkeleton | null => {
  try {
    const raw = localStorage.getItem(MARKED_RIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MarkedSkeleton>;
    if (!parsed || typeof parsed !== 'object' || !parsed.rig) return null;
    return {
      rig: clampRigOverrides(parsed.rig),
      sourceShape: typeof parsed.sourceShape === 'string' ? parsed.sourceShape : 'egg',
      markedAt: typeof parsed.markedAt === 'number' ? parsed.markedAt : Date.now(),
    };
  } catch {
    return null;
  }
};

type SkeletonSectionProps = {
  state: CharacterState;
  onChange: (patch: Partial<CharacterState>) => void;
};

type SliderSpec = {
  key: Exclude<keyof RigOverrides, 'freeArms'>;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultVal: number;
  fmt: (v: number) => string;
};

const RIG_SLIDERS: SliderSpec[] = [
  {key: 'shoulderWidth', label: 'Shoulder Width', min: 0.55, max: 1.65, step: 0.02, unit: '×', defaultVal: 1, fmt: (v) => v.toFixed(2)},
  {key: 'shoulderHeight', label: 'Shoulder Height', min: -30, max: 30, step: 1, unit: 'px', defaultVal: 0, fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}`},
  {key: 'torsoWidth', label: 'Torso Width', min: 0.65, max: 1.55, step: 0.02, unit: '×', defaultVal: 1, fmt: (v) => v.toFixed(2)},
  {key: 'torsoHeight', label: 'Torso Height', min: 0.7, max: 1.45, step: 0.02, unit: '×', defaultVal: 1, fmt: (v) => v.toFixed(2)},
  {key: 'hipWidth', label: 'Hip Width', min: 0.55, max: 1.65, step: 0.02, unit: '×', defaultVal: 1, fmt: (v) => v.toFixed(2)},
  {key: 'headSize', label: 'Head Size', min: 0.65, max: 1.45, step: 0.02, unit: '×', defaultVal: 1, fmt: (v) => v.toFixed(2)},
  {key: 'neckLift', label: 'Neck / Head Lift', min: -25, max: 45, step: 1, unit: 'px', defaultVal: 0, fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}`},
  {key: 'armLength', label: 'Arm Length', min: 0.6, max: 1.5, step: 0.02, unit: '×', defaultVal: 1, fmt: (v) => v.toFixed(2)},
  {key: 'legLength', label: 'Leg Length', min: 0.55, max: 1.6, step: 0.02, unit: '×', defaultVal: 1, fmt: (v) => v.toFixed(2)},
];

export const SkeletonSection: FC<SkeletonSectionProps> = ({state, onChange}) => {
  const [marked, setMarked] = useState<MarkedSkeleton | null>(() => loadMarkedSkeleton());
  const rig = clampRigOverrides(state.rig);
  const modified = !isRigDefault(state.rig);

  const setField = (patch: Partial<RigOverrides>) => {
    const next = clampRigOverrides({...rig, ...patch});
    onChange({rig: isRigDefault(next) ? undefined : next});
  };

  const handleMarkCurrent = () => {
    const entry: MarkedSkeleton = {
      rig: clampRigOverrides({...rig, freeArms: false}),
      sourceShape: state.torsoShape ?? 'egg',
      markedAt: Date.now(),
    };
    setMarked(entry);
    try {
      localStorage.setItem(MARKED_RIG_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage quota errors
    }
    onChange({rig: isRigDefault(entry.rig) ? undefined : entry.rig});
  };

  const handleApplyMarked = () => {
    if (!marked) return;
    const next = clampRigOverrides({...marked.rig, freeArms: false});
    onChange({rig: isRigDefault(next) ? undefined : next});
  };

  const handleClearMarked = () => {
    setMarked(null);
    try {
      localStorage.removeItem(MARKED_RIG_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <Section
      title="Skeleton"
      right={
        modified ? (
          <button
            type="button"
            onClick={() => onChange({rig: undefined})}
            className="flex items-center gap-1 text-[11px] font-medium text-[#D35230] hover:underline"
            title="Reset all skeleton overrides"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        ) : (
          <span className="flex items-center gap-1 text-[10px] font-medium text-[#4E3432]/65">
            <Crosshair className="h-3 w-3" />
            <span>Auto-anchored</span>
          </span>
        )
      }
    >
      {/* Mark & Save Baseline Skeleton */}
      <div className="mb-2.5 space-y-1.5 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] p-2">
        <button
          type="button"
          onClick={handleMarkCurrent}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#0E0B0D] bg-[#0E0B0D] px-2.5 py-1.5 text-[11px] font-medium text-[#FAF2DC] transition-colors hover:border-[#D35230] hover:bg-[#D35230]"
          title="Save the current skeleton position and keep it anchored across every torso shape and clock angle"
        >
          <BookmarkCheck className="h-3.5 w-3.5" />
          <span>Mark Current Skeleton</span>
        </button>
        {marked ? (
          <div className="flex items-center justify-between gap-1.5 pt-0.5 text-[10px]">
            <span className="min-w-0 truncate font-mono text-[#4E3432]">
              {formatLabel(marked.sourceShape)} · {marked.rig.shoulderWidth.toFixed(2)}× W ·{' '}
              {marked.rig.shoulderHeight >= 0 ? '+' : ''}
              {Math.round(marked.rig.shoulderHeight)}px H
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleApplyMarked}
                className="rounded border border-[#0E0B0D]/15 bg-[#FAF2DC] px-1.5 py-0.5 font-medium text-[#0E0B0D] hover:border-[#D35230] hover:text-[#D35230]"
                title="Apply marked skeleton to this character"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={handleClearMarked}
                className="rounded p-0.5 text-[#0E0B0D]/45 hover:bg-[#0E0B0D]/10 hover:text-[#D35230]"
                title="Clear marked skeleton"
                aria-label="Clear marked skeleton"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-[10px] leading-tight text-[#4E3432]/70">
            Adapts shoulder width &amp; height to every torso shape and clock direction automatically.
          </div>
        )}
      </div>

      {/* Follow Torso / Free Arms */}
      <div className="mb-3 flex items-center justify-between gap-2 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] px-2.5 py-2">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[#0E0B0D]">Anchor to Torso</div>
          <div className="text-[10px] leading-tight text-[#4E3432]/70">
            Prevents floating on shapes &amp; clock turns
          </div>
        </div>
        <button
          type="button"
          onClick={() => setField({freeArms: !rig.freeArms})}
          aria-pressed={!rig.freeArms}
          className={`shrink-0 rounded-md border px-2.5 py-1 text-[10px] font-semibold transition-colors ${
            !rig.freeArms
              ? 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
              : 'border-[#D35230] bg-[#D35230] text-[#FAF2DC]'
          }`}
        >
          {rig.freeArms ? 'Free' : 'Locked'}
        </button>
      </div>

      <div className="space-y-2.5">
        {RIG_SLIDERS.map((s) => {
          const val = rig[s.key];
          const isDirty = Math.abs(val - s.defaultVal) > (s.step < 1 ? 0.005 : 0.1);
          return (
            <div key={s.key}>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <label htmlFor={`rig-${s.key}`} className="font-medium text-[#4E3432]">
                  {s.label}
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono tabular-nums text-[#0E0B0D]/75">
                    {s.fmt(val)}
                    {s.unit}
                  </span>
                  {isDirty ? (
                    <button
                      type="button"
                      onClick={() => setField({[s.key]: DEFAULT_RIG[s.key]})}
                      className="text-[10px] text-[#D35230] hover:underline"
                    >
                      Reset
                    </button>
                  ) : null}
                </div>
              </div>
              <input
                id={`rig-${s.key}`}
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={val}
                onChange={(e) => setField({[s.key]: parseFloat(e.target.value)})}
                className="studio-range w-full"
              />
            </div>
          );
        })}
      </div>

      <p className="mt-2.5 text-[10px] leading-snug text-[#4E3432]/70">
        Turn on <span className="font-semibold text-[#0E0B0D]">Skeleton</span> below the canvas to drag joints directly.
      </p>
    </Section>
  );
};
