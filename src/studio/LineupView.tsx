import {useRef, useState, type FC} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  FlipHorizontal2,
  ImageDown,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {Character} from '../kit/Character';
import {CLOCK_HOURS, getAngleSpec, type ClockHour} from '../kit/character/angle';
import {exportLineupSheetPng, exportLineupSheetSvg} from './export';
import {
  BACKDROP_OPTIONS,
  LOOK_NAMES,
  applyLookDefaults,
  buildCharacterProps,
  formatLabel,
  type BackdropMode,
  type CharacterState,
  type LineupMember,
  type SavedCharacterSlot,
} from './types';
import {makeSlotId, sanitizeCharacterState} from './validation';

type LineupViewProps = {
  state: CharacterState;
  savedSlots: SavedCharacterSlot[];
  members: LineupMember[];
  backdrop: BackdropMode;
  onChangeMembers: (next: LineupMember[]) => void;
  onLoadToStage: (member: LineupMember) => void;
  onNotice?: (message: string) => void;
};

export const LineupView: FC<LineupViewProps> = ({
  state,
  savedSlots,
  members,
  backdrop,
  onChangeMembers,
  onLoadToStage,
  onNotice,
}) => {
  const [spacing, setSpacing] = useState(-36);
  const [showLabels, setShowLabels] = useState(true);
  const [showGround, setShowGround] = useState(true);
  const [pickerVal, setPickerVal] = useState('__current__');
  const svgRefs = useRef<Record<string, SVGSVGElement | null>>({});

  const bgOpt = BACKDROP_OPTIONS.find((b) => b.id === backdrop) ?? BACKDROP_OPTIONS[0];
  const isDark = backdrop === 'dark';
  const canAdd = members.length < 6;

  const surfaceCls = isDark
    ? 'border-[#FAF2DC]/15 bg-[#262228]/80 text-[#FAF2DC]'
    : 'border-[#0E0B0D]/15 bg-[#FAF2DC]/85 text-[#0E0B0D]';

  const handleAddSelected = () => {
    if (!canAdd) {
      onNotice?.('Lineup holds up to 6 characters');
      return;
    }
    let label = formatLabel(state.look);
    let nextState = sanitizeCharacterState(state);
    if (pickerVal.startsWith('slot:')) {
      const slotId = pickerVal.slice(5);
      const found = savedSlots.find((s) => s.id === slotId);
      if (!found) return;
      label = found.name;
      nextState = sanitizeCharacterState(found.state);
    } else if (pickerVal.startsWith('look:')) {
      const lookName = pickerVal.slice(5) as (typeof LOOK_NAMES)[number];
      label = formatLabel(lookName);
      nextState = applyLookDefaults(lookName, {poseKey: 'stand', poseSource: 'pose'});
    } else {
      label = `${formatLabel(state.look)} (Stage)`;
    }
    const next: LineupMember = {
      id: makeSlotId(),
      label,
      state: nextState,
      clockHour: nextState.clockHour ?? 6,
      flip: nextState.flip,
    };
    onChangeMembers([...members, next]);
    onNotice?.(`Added ${label} to lineup`);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= members.length) return;
    const copy = [...members];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChangeMembers(copy);
  };

  const handleRemove = (id: string) => {
    onChangeMembers(members.filter((m) => m.id !== id));
  };

  const handleUpdateMember = (id: string, patch: Partial<LineupMember>) => {
    onChangeMembers(members.map((m) => (m.id === id ? {...m, ...patch} : m)));
  };

  const collectSvgs = () =>
    members
      .map((m) => {
        const svg = svgRefs.current[m.id];
        return svg ? {id: m.id, label: m.label, svg} : null;
      })
      .filter((x): x is {id: string; label: string; svg: SVGSVGElement} => x !== null);

  const sheetBg = backdrop === 'transparent' ? '#FAF2DC' : bgOpt.bg;
  const sheetText = backdrop === 'transparent' ? '#0E0B0D' : bgOpt.text;

  const handleExportSvg = () => {
    const items = collectSvgs();
    if (items.length === 0) {
      onNotice?.('Add at least one character to export');
      return;
    }
    exportLineupSheetSvg(items, {
      filename: 'bobblehead-lineup.svg',
      title: `Character Lineup (${items.length})`,
      backgroundColor: sheetBg,
      floorColor: showGround ? bgOpt.floor : undefined,
      textColor: sheetText,
      spacing,
      showLabels,
    });
    onNotice?.('Downloaded lineup SVG');
  };

  const handleExportPng = async () => {
    const items = collectSvgs();
    if (items.length === 0) {
      onNotice?.('Add at least one character to export');
      return;
    }
    try {
      await exportLineupSheetPng(items, {
        filename: 'bobblehead-lineup.png',
        title: `Character Lineup (${items.length})`,
        backgroundColor: sheetBg,
        floorColor: showGround ? bgOpt.floor : undefined,
        textColor: sheetText,
        spacing,
        showLabels,
        scale: 2,
      });
      onNotice?.('Downloaded lineup PNG');
    } catch (err) {
      onNotice?.(err instanceof Error ? err.message : 'Lineup PNG export failed');
    }
  };

  return (
    <div
      className={`studio-scroll flex h-full w-full flex-col overflow-y-auto ${
        backdrop === 'transparent' ? 'transparent-grid' : ''
      }`}
      style={backdrop !== 'transparent' ? {backgroundColor: bgOpt.bg, color: bgOpt.text} : undefined}
    >
      <div className="mx-auto flex w-full max-w-[1220px] flex-1 flex-col px-6 py-7 lg:px-9">
        {/* Header */}
        <div
          className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b pb-4"
          style={{borderColor: isDark ? 'rgba(250,242,220,0.14)' : 'rgba(14,11,13,0.12)'}}
        >
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold tracking-tight">Cast Lineup</h2>
            <p
              className="mt-0.5 text-xs"
              style={{color: isDark ? 'rgba(250,242,220,0.65)' : 'rgba(14,11,13,0.58)'}}
            >
              Compare 2–6 characters side by side on a shared ground line · Click any figure to edit on Stage
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportSvg}
              disabled={members.length === 0}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[#D35230] disabled:opacity-40 ${surfaceCls}`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Lineup SVG</span>
            </button>
            <button
              type="button"
              onClick={handleExportPng}
              disabled={members.length === 0}
              className="flex items-center gap-1.5 rounded-lg bg-[#D35230] px-3 py-1.5 text-xs font-semibold text-[#FAF2DC] transition-colors hover:bg-[#BD4429] disabled:opacity-40"
            >
              <ImageDown className="h-3.5 w-3.5" />
              <span>Lineup PNG</span>
            </button>
          </div>
        </div>

        {/* Add & layout controls */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Choose character to add to lineup"
              value={pickerVal}
              onChange={(e) => setPickerVal(e.target.value)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium outline-none focus:border-[#D35230] ${surfaceCls}`}
            >
              <option value="__current__">Current Stage ({formatLabel(state.look)})</option>
              {savedSlots.length > 0 ? (
                <optgroup label="Saved Cast">
                  {savedSlots.map((slot) => (
                    <option key={slot.id} value={`slot:${slot.id}`}>
                      {slot.name}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              <optgroup label="House Looks">
                {LOOK_NAMES.map((look) => (
                  <option key={look} value={`look:${look}`}>
                    {formatLabel(look)}
                  </option>
                ))}
              </optgroup>
            </select>
            <button
              type="button"
              onClick={handleAddSelected}
              disabled={!canAdd}
              className="flex items-center gap-1.5 rounded-lg bg-[#0E0B0D] px-3 py-1.5 text-xs font-semibold text-[#FAF2DC] transition-colors hover:bg-[#D35230] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Add ({members.length}/6)</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2">
              <span className="opacity-70">Spacing</span>
              <input
                type="range"
                min={-90}
                max={60}
                step={4}
                value={spacing}
                onChange={(e) => setSpacing(parseInt(e.target.value, 10))}
                className="studio-range w-24"
              />
            </label>
            <label className="flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={showLabels}
                onChange={(e) => setShowLabels(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#D35230]"
              />
              <span>Labels</span>
            </label>
            <label className="flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={showGround}
                onChange={(e) => setShowGround(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#D35230]"
              />
              <span>Floor</span>
            </label>
          </div>
        </div>

        {/* Grounded lineup stage */}
        <div
          className={`relative flex min-h-[380px] flex-1 items-end justify-center overflow-x-auto rounded-2xl border px-6 pb-8 pt-10 ${
            isDark ? 'border-[#FAF2DC]/14 bg-[#231F25]/60' : 'border-[#0E0B0D]/12 bg-[#FAF2DC]/35'
          }`}
        >
          {showGround && bgOpt.floor ? (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[112px]"
              style={{
                backgroundColor: bgOpt.floor,
                borderTop: isDark ? '2px solid rgba(250,242,220,0.14)' : '2px solid rgba(14,11,13,0.08)',
              }}
            />
          ) : null}

          {members.length === 0 ? (
            <div className="relative z-10 flex flex-col items-center gap-2 pb-20 text-center">
              <Plus className="h-7 w-7 opacity-35" />
              <p className="text-sm font-medium opacity-75">No characters in the lineup yet</p>
              <p className="text-xs opacity-55">Add your current stage character, saved cast slots, or house looks above.</p>
            </div>
          ) : (
            <div className="relative z-10 flex items-end justify-center">
              {members.map((m, idx) => {
                const spec = getAngleSpec(m.clockHour);
                const charProps = buildCharacterProps({
                  ...m.state,
                  bust: false,
                  clockHour: m.clockHour,
                  torsoTurn: spec.torsoTurn,
                  backView: spec.backView,
                  flip: m.flip,
                  shadow: showGround,
                });
                return (
                  <div
                    key={m.id}
                    className="group relative flex shrink-0 flex-col items-center"
                    style={{marginLeft: idx === 0 ? 0 : `${spacing * 0.55}px`}}
                  >
                    <button
                      type="button"
                      onClick={() => onLoadToStage(m)}
                      className="cursor-pointer transition-transform duration-150 hover:-translate-y-1"
                      title={`Load ${m.label} onto Stage`}
                    >
                      <Character
                        {...charProps}
                        height={300}
                        svgRef={(node) => {
                          svgRefs.current[m.id] = node;
                        }}
                      />
                    </button>
                    {showLabels ? (
                      <span className="mt-1 max-w-[140px] truncate text-xs font-semibold">
                        {m.label}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Per-character compact strip */}
        {members.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m, idx) => (
              <div
                key={m.id}
                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs ${surfaceCls}`}
              >
                <button
                  type="button"
                  onClick={() => onLoadToStage(m)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left hover:text-[#D35230]"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-[#0E0B0D]/20"
                    style={{backgroundColor: m.state.garment}}
                  />
                  <span className="truncate font-semibold">{m.label}</span>
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  <select
                    aria-label={`Angle for ${m.label}`}
                    value={m.clockHour}
                    onChange={(e) =>
                      handleUpdateMember(m.id, {clockHour: Number(e.target.value) as ClockHour})
                    }
                    className="rounded border border-[#0E0B0D]/15 bg-transparent px-1 py-0.5 font-mono text-[10px] outline-none"
                  >
                    {CLOCK_HOURS.map((h) => (
                      <option key={h} value={h}>
                        {h}h
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleUpdateMember(m.id, {flip: !m.flip})}
                    className={`rounded p-1 transition-colors ${
                      m.flip ? 'bg-[#D35230] text-[#FAF2DC]' : 'opacity-60 hover:opacity-100'
                    }`}
                    title={`Flip ${m.label}`}
                  >
                    <FlipHorizontal2 className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="rounded p-1 opacity-60 hover:opacity-100 disabled:opacity-25"
                    title="Move left"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === members.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="rounded p-1 opacity-60 hover:opacity-100 disabled:opacity-25"
                    title="Move right"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(m.id)}
                    className="rounded p-1 opacity-55 hover:text-[#D35230] hover:opacity-100"
                    title={`Remove ${m.label}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};
