import {useState, type FC} from 'react';
import {BookmarkCheck, FlipHorizontal2, Plus, RotateCcw, Shapes, Trash2} from 'lucide-react';
import {
  clampTorsoContour,
  getBaseTorsoContour,
  isTorsoContourDefault,
  resolveTorsoContour,
  type TorsoContour,
  type TorsoShape,
} from '../../kit/character/Torso';
import {TORSO_SHAPES, formatLabel, type CharacterState} from '../types';
import {OptionButton, Section} from './controls';

const MARKED_TORSO_KEY = 'bobblehead-studio:marked-torso-v1';
const CUSTOM_TORSO_SHAPES_KEY = 'bobblehead-studio:custom-torso-shapes-v1';

type MarkedTorso = {
  baseShape: TorsoShape;
  contour: Required<TorsoContour>;
  markedAt: number;
};

type CustomTorsoShape = {
  id: string;
  name: string;
  baseShape: TorsoShape;
  contour: Required<TorsoContour>;
  savedAt: number;
};

const isTorsoShape = (v: unknown): v is TorsoShape =>
  typeof v === 'string' && (TORSO_SHAPES as readonly string[]).includes(v);

const loadMarkedTorso = (): MarkedTorso | null => {
  try {
    const raw = localStorage.getItem(MARKED_TORSO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MarkedTorso>;
    if (!parsed || typeof parsed !== 'object' || !parsed.contour) return null;
    const baseShape: TorsoShape = isTorsoShape(parsed.baseShape) ? parsed.baseShape : 'egg';
    return {
      baseShape,
      contour: resolveTorsoContour(baseShape, parsed.contour),
      markedAt: typeof parsed.markedAt === 'number' ? parsed.markedAt : Date.now(),
    };
  } catch {
    return null;
  }
};

const loadCustomTorsoShapes = (): CustomTorsoShape[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_TORSO_SHAPES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Partial<CustomTorsoShape> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => {
        const baseShape: TorsoShape = isTorsoShape(item.baseShape) ? item.baseShape : 'egg';
        const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim().slice(0, 32) : `Shape ${idx + 1}`;
        return {
          id: typeof item.id === 'string' && item.id ? item.id : `shape-${Date.now()}-${idx}`,
          name,
          baseShape,
          contour: resolveTorsoContour(baseShape, item.contour),
          savedAt: typeof item.savedAt === 'number' ? item.savedAt : Date.now(),
        };
      });
  } catch {
    return [];
  }
};

const persistCustomShapes = (list: CustomTorsoShape[]) => {
  try {
    localStorage.setItem(CUSTOM_TORSO_SHAPES_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
};

const contoursMatch = (a: Required<TorsoContour>, b: Required<TorsoContour>): boolean =>
  Math.abs(a.sh - b.sh) < 0.4 &&
  Math.abs(a.shL - b.shL) < 0.4 &&
  Math.abs(a.chest - b.chest) < 0.4 &&
  Math.abs(a.chestL - b.chestL) < 0.4 &&
  Math.abs(a.chestY - b.chestY) < 0.4 &&
  Math.abs(a.chestYL - b.chestYL) < 0.4 &&
  Math.abs(a.mid - b.mid) < 0.4 &&
  Math.abs(a.midL - b.midL) < 0.4 &&
  Math.abs(a.midY - b.midY) < 0.4 &&
  Math.abs(a.midYL - b.midYL) < 0.4 &&
  Math.abs(a.upperDrop - b.upperDrop) < 0.008 &&
  Math.abs(a.upperDropL - b.upperDropL) < 0.008 &&
  Math.abs(a.botDepth - b.botDepth) < 0.4 &&
  Math.abs(a.botPinch - b.botPinch) < 0.015 &&
  Math.abs(a.botShift - b.botShift) < 0.4 &&
  Math.abs(a.topY - b.topY) < 0.4 &&
  Math.abs(a.topShift - b.topShift) < 0.4;

type SliderSpec = {
  key: keyof TorsoContour;
  mirrorKey?: keyof TorsoContour;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  fmt: (v: number) => string;
  group: 'side' | 'global';
};

const SIDE_SLIDERS: SliderSpec[] = [
  {key: 'sh', mirrorKey: 'shL', label: 'Shoulder Width', min: 24, max: 180, step: 1, unit: '', fmt: (v) => `${Math.round(v)}`, group: 'side'},
  {key: 'upperDrop', mirrorKey: 'upperDropL', label: 'Shoulder Height', min: 0.25, max: 0.99, step: 0.01, unit: '', fmt: (v) => v.toFixed(2), group: 'side'},
  {key: 'chest', mirrorKey: 'chestL', label: 'Chest / Waist Width', min: 18, max: 180, step: 1, unit: '', fmt: (v) => `${Math.round(v)}`, group: 'side'},
  {key: 'chestY', mirrorKey: 'chestYL', label: 'Chest / Waist Height', min: -165, max: -50, step: 1, unit: '', fmt: (v) => `${Math.round(v)}`, group: 'side'},
  {key: 'mid', mirrorKey: 'midL', label: 'Bottom / Hip Width', min: 24, max: 180, step: 1, unit: '', fmt: (v) => `${Math.round(v)}`, group: 'side'},
  {key: 'midY', mirrorKey: 'midYL', label: 'Bottom / Hip Height', min: -135, max: -10, step: 1, unit: '', fmt: (v) => `${Math.round(v)}`, group: 'side'},
];

const GLOBAL_SLIDERS: SliderSpec[] = [
  {key: 'topY', label: 'Top Height', min: -28, max: 28, step: 1, unit: 'px', fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}`, group: 'global'},
  {key: 'topShift', label: 'Top Lean', min: -60, max: 60, step: 1, unit: '', fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}`, group: 'global'},
  {key: 'botDepth', label: 'Bottom Depth', min: 20, max: 160, step: 1, unit: '', fmt: (v) => `${Math.round(v)}`, group: 'global'},
  {key: 'botPinch', label: 'Bottom Boxy / Pointy', min: -0.65, max: 0.65, step: 0.02, unit: '', fmt: (v) => `${v > 0 ? '+' : ''}${v.toFixed(2)}`, group: 'global'},
  {key: 'botShift', label: 'Bottom Sway', min: -60, max: 60, step: 1, unit: '', fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}`, group: 'global'},
];

type TorsoShapeSectionProps = {
  state: CharacterState;
  onChange: (patch: Partial<CharacterState>) => void;
};

export const TorsoShapeSection: FC<TorsoShapeSectionProps> = ({state, onChange}) => {
  const [marked, setMarked] = useState<MarkedTorso | null>(() => loadMarkedTorso());
  const [savedShapes, setSavedShapes] = useState<CustomTorsoShape[]>(() => loadCustomTorsoShapes());
  const [newName, setNewName] = useState('');
  const [editSide, setEditSide] = useState<'R' | 'L'>('R');

  const isAsym = Boolean(state.torsoAsym);
  const activeBase: TorsoShape = state.torsoShape ?? 'egg';
  const baseContour = getBaseTorsoContour(activeBase);
  const current = resolveTorsoContour(activeBase, state.torsoContour);
  const modified = !isTorsoContourDefault(activeBase, state.torsoContour);

  const commit = (nextRaw: TorsoContour) => {
    const rest: TorsoContour = {...nextRaw};
    delete rest.dStrength;
    const merged = clampTorsoContour(rest);
    onChange({
      torsoContour: merged && !isTorsoContourDefault(activeBase, merged) ? merged : undefined,
    });
  };

  const setField = (spec: SliderSpec, value: number) => {
    if (spec.group === 'global') {
      commit({...current, [spec.key]: value});
      return;
    }
    if (!isAsym && spec.mirrorKey) {
      commit({...current, [spec.key]: value, [spec.mirrorKey]: value});
    } else if (editSide === 'L' && spec.mirrorKey) {
      commit({...current, [spec.mirrorKey]: value});
    } else {
      commit({...current, [spec.key]: value});
    }
  };

  const handleMirrorCopy = (from: 'R' | 'L') => {
    if (from === 'R') {
      commit({
        ...current,
        shL: current.sh,
        chestL: current.chest,
        chestYL: current.chestY,
        midL: current.mid,
        midYL: current.midY,
        upperDropL: current.upperDrop,
      });
    } else {
      commit({
        ...current,
        sh: current.shL,
        chest: current.chestL,
        chestY: current.chestYL,
        mid: current.midL,
        midY: current.midYL,
        upperDrop: current.upperDropL,
      });
    }
  };

  const handleMarkCurrent = () => {
    const entry: MarkedTorso = {
      baseShape: activeBase,
      contour: {...current},
      markedAt: Date.now(),
    };
    setMarked(entry);
    try {
      localStorage.setItem(MARKED_TORSO_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleApplyMarked = () => {
    if (!marked) return;
    const cleaned = clampTorsoContour(marked.contour);
    onChange({
      torsoShape: marked.baseShape,
      torsoContour: cleaned && !isTorsoContourDefault(marked.baseShape, cleaned) ? cleaned : undefined,
    });
  };

  const handleClearMarked = () => {
    setMarked(null);
    try {
      localStorage.removeItem(MARKED_TORSO_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSaveNewShape = () => {
    const trimmed = newName.trim().slice(0, 32);
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    const existingIdx = savedShapes.findIndex((s) => s.name.toLowerCase() === lower);
    let next: CustomTorsoShape[];
    if (existingIdx >= 0) {
      next = savedShapes.map((s, i) =>
        i === existingIdx
          ? {...s, name: trimmed, baseShape: activeBase, contour: {...current}, savedAt: Date.now()}
          : s,
      );
    } else {
      next = [
        ...savedShapes,
        {
          id: `shape-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: trimmed,
          baseShape: activeBase,
          contour: {...current},
          savedAt: Date.now(),
        },
      ];
    }
    setSavedShapes(next);
    persistCustomShapes(next);
    setNewName('');
  };

  const handleApplySaved = (entry: CustomTorsoShape) => {
    const cleaned = clampTorsoContour(entry.contour);
    const hasAsym =
      Math.abs(entry.contour.sh - entry.contour.shL) > 0.5 ||
      Math.abs(entry.contour.chest - entry.contour.chestL) > 0.5 ||
      Math.abs(entry.contour.mid - entry.contour.midL) > 0.5 ||
      Math.abs(entry.contour.midY - entry.contour.midYL) > 0.5 ||
      Math.abs(entry.contour.upperDrop - entry.contour.upperDropL) > 0.01;
    onChange({
      torsoShape: entry.baseShape,
      torsoContour: cleaned && !isTorsoContourDefault(entry.baseShape, cleaned) ? cleaned : undefined,
      torsoAsym: hasAsym ? true : state.torsoAsym,
    });
  };

  const handleDeleteSaved = (id: string) => {
    const next = savedShapes.filter((s) => s.id !== id);
    setSavedShapes(next);
    persistCustomShapes(next);
  };

  const renderSlider = (s: SliderSpec) => {
    const fieldKey = s.group === 'side' && isAsym && editSide === 'L' && s.mirrorKey ? s.mirrorKey : s.key;
    const val = current[fieldKey];
    const defVal = baseContour[fieldKey];
    const isDirty = Math.abs(val - defVal) > (s.step < 0.1 ? 0.006 : 0.3);
    return (
      <div key={`${s.key}-${fieldKey}`}>
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <label htmlFor={`torso-${fieldKey}`} className="font-medium text-[#4E3432]">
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
                onClick={() => setField(s, defVal)}
                className="text-[10px] text-[#D35230] hover:underline"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>
        <input
          id={`torso-${fieldKey}`}
          type="range"
          min={s.min}
          max={s.max}
          step={s.step}
          value={val}
          onChange={(e) => setField(s, parseFloat(e.target.value))}
          className="studio-range w-full"
        />
      </div>
    );
  };

  return (
    <Section
      title="Torso Shape"
      right={
        modified ? (
          <button
            type="button"
            onClick={() => onChange({torsoContour: undefined})}
            className="flex items-center gap-1 text-[11px] font-medium text-[#D35230] hover:underline"
            title="Reset contour edits to the base shape preset"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        ) : (
          <span className="flex items-center gap-1 text-[10px] font-medium text-[#4E3432]/65">
            <Shapes className="h-3 w-3" />
            <span>{formatLabel(activeBase)}</span>
          </span>
        )
      }
    >
      {/* Built-in shape presets */}
      <div className="grid grid-cols-3 gap-1.5">
        {TORSO_SHAPES.map((shape) => {
          const isActive = activeBase === shape && !modified;
          const isBase = activeBase === shape && modified;
          return (
            <OptionButton
              key={shape}
              active={isActive}
              onClick={() => onChange({torsoShape: shape, torsoContour: undefined})}
              className={`text-[11px] ${isBase ? 'border-[#D35230]/60 text-[#D35230]' : ''}`}
            >
              {formatLabel(shape)}
            </OptionButton>
          );
        })}
      </div>

      {/* Mark current shape baseline */}
      <div className="mt-3 space-y-1.5 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] p-2">
        <button
          type="button"
          onClick={handleMarkCurrent}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#0E0B0D] bg-[#0E0B0D] px-2.5 py-1.5 text-[11px] font-medium text-[#FAF2DC] transition-colors hover:border-[#D35230] hover:bg-[#D35230]"
          title="Bookmark the current torso shape so you can jump back to it anytime"
        >
          <BookmarkCheck className="h-3.5 w-3.5" />
          <span>Mark Current Shape</span>
        </button>
        {marked ? (
          <div className="flex items-center justify-between gap-1.5 pt-0.5 text-[10px]">
            <span className="min-w-0 truncate font-mono text-[#4E3432]">
              {formatLabel(marked.baseShape)} · S{Math.round(marked.contour.sh)} C{Math.round(marked.contour.chest)} M{Math.round(marked.contour.mid)}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleApplyMarked}
                className="rounded border border-[#0E0B0D]/15 bg-[#FAF2DC] px-1.5 py-0.5 font-medium text-[#0E0B0D] hover:border-[#D35230] hover:text-[#D35230]"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={handleClearMarked}
                className="rounded p-0.5 text-[#0E0B0D]/45 hover:bg-[#0E0B0D]/10 hover:text-[#D35230]"
                title="Clear marked shape"
                aria-label="Clear marked shape"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-[10px] leading-tight text-[#4E3432]/70">
            Save a quick reference mark of your current torso contour.
          </div>
        )}
      </div>

      {/* Save new named custom shape */}
      <div className="mt-2.5 space-y-2 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] p-2">
        <div className="text-[11px] font-medium text-[#0E0B0D]">Custom Shapes</div>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSaveNewShape();
              }
            }}
            placeholder="Name new shape…"
            maxLength={32}
            className="min-w-0 flex-1 rounded-md border border-[#0E0B0D]/15 bg-[#FAF2DC] px-2 py-1 text-[11px] text-[#0E0B0D] placeholder:text-[#4E3432]/45 outline-none focus:border-[#D35230]"
          />
          <button
            type="button"
            onClick={handleSaveNewShape}
            disabled={!newName.trim()}
            className="flex shrink-0 items-center gap-1 rounded-md border border-[#0E0B0D] bg-[#0E0B0D] px-2.5 py-1 text-[11px] font-medium text-[#FAF2DC] transition-colors hover:border-[#D35230] hover:bg-[#D35230] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-3 w-3" />
            <span>Save</span>
          </button>
        </div>
        {savedShapes.length > 0 ? (
          <div className="space-y-1">
            {savedShapes.map((entry) => {
              const isMatch =
                entry.baseShape === activeBase && contoursMatch(entry.contour, current);
              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-1.5 rounded-md border px-2 py-1 text-[11px] transition-colors ${
                    isMatch
                      ? 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
                      : 'border-[#0E0B0D]/12 bg-[#FAF2DC] text-[#0E0B0D]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleApplySaved(entry)}
                    className="min-w-0 flex-1 truncate text-left font-medium hover:underline"
                    title={`Apply "${entry.name}"`}
                  >
                    {entry.name}
                    <span className={`ml-1.5 font-mono text-[9px] font-normal ${isMatch ? 'text-[#FAF2DC]/70' : 'text-[#4E3432]/65'}`}>
                      {formatLabel(entry.baseShape)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(entry.id)}
                    className={`shrink-0 rounded p-0.5 transition-colors ${
                      isMatch
                        ? 'text-[#FAF2DC]/70 hover:text-[#FAF2DC]'
                        : 'text-[#0E0B0D]/45 hover:bg-[#0E0B0D]/10 hover:text-[#D35230]'
                    }`}
                    title={`Delete "${entry.name}"`}
                    aria-label={`Delete ${entry.name}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-[10px] leading-tight text-[#4E3432]/65">
            Sculpt freely, then name and save your shape here.
          </div>
        )}
      </div>

      {/* Mirror vs Free independent sides toggle */}
      <div className="mt-3 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] p-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[11px] font-medium text-[#0E0B0D]">
              <FlipHorizontal2 className="h-3 w-3" />
              <span>Side Symmetry</span>
            </div>
            <div className="text-[10px] leading-tight text-[#4E3432]/70">
              {isAsym ? 'Left & right move independently' : 'Mirrors both sides evenly'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange({torsoAsym: !isAsym})}
            aria-pressed={isAsym}
            className={`shrink-0 rounded-md border px-2.5 py-1 text-[10px] font-semibold transition-colors ${
              isAsym
                ? 'border-[#D35230] bg-[#D35230] text-[#FAF2DC]'
                : 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
            }`}
          >
            {isAsym ? 'Free' : 'Mirror'}
          </button>
        </div>
        {isAsym ? (
          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setEditSide('L')}
              className={`flex-1 rounded border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                editSide === 'L'
                  ? 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
                  : 'border-[#0E0B0D]/15 bg-[#FAF2DC] text-[#0E0B0D]/75 hover:border-[#0E0B0D]/35'
              }`}
            >
              Left Side
            </button>
            <button
              type="button"
              onClick={() => setEditSide('R')}
              className={`flex-1 rounded border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                editSide === 'R'
                  ? 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
                  : 'border-[#0E0B0D]/15 bg-[#FAF2DC] text-[#0E0B0D]/75 hover:border-[#0E0B0D]/35'
              }`}
            >
              Right Side
            </button>
            <button
              type="button"
              onClick={() => handleMirrorCopy(editSide)}
              className="rounded border border-[#0E0B0D]/15 bg-[#FAF2DC] px-1.5 py-0.5 text-[10px] font-medium text-[#4E3432] hover:border-[#D35230] hover:text-[#D35230]"
              title={`Copy ${editSide === 'L' ? 'Left' : 'Right'} side to the opposite side`}
            >
              Sync
            </button>
          </div>
        ) : null}
      </div>

      {/* Independent side curve sliders */}
      <div className="mt-3 space-y-2.5">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#4E3432]/65">
          {isAsym ? `${editSide === 'L' ? 'Left' : 'Right'} Side Curve` : 'Sides (Mirrored)'}
        </div>
        {SIDE_SLIDERS.map(renderSlider)}
      </div>

      {/* Top & bottom sculpting sliders */}
      <div className="mt-3.5 space-y-2.5 border-t border-[#0E0B0D]/10 pt-3">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#4E3432]/65">
          Top &amp; Bottom
        </div>
        {GLOBAL_SLIDERS.map(renderSlider)}
      </div>

      <p className="mt-2.5 text-[10px] leading-snug text-[#4E3432]/70">
        Turn on <span className="font-semibold text-[#0E0B0D]">Torso</span> below the canvas to drag every point directly.
      </p>
    </Section>
  );
};
