import {useRef, useState, type FC, type ReactNode} from 'react';
import {Download, ImageDown, ScanFace, SunMedium, User} from 'lucide-react';
import {Character, type CharacterProps} from '../kit/Character';
import {CLOCK_HOURS, getAngleSpec, type ClockHour} from '../kit/character/angle';
import {LOOKS, type Look, type LookName} from '../kit/looks';
import {ACTIONS, POSES, type ActionName, type PoseName} from '../kit/poses';
import {SKINS} from '../kit/character/shading';
import {exportTurnaroundSheetPng, exportTurnaroundSheetSvg} from './export';
import {
  ACTION_NAMES,
  BACKDROP_OPTIONS,
  BEARD_STYLES,
  BROW_DESIGNS,
  EXPRESSION_NAMES,
  EYE_DESIGNS,
  EYEWEAR_STYLES,
  FACE_NAMES,
  FACE_STYLE_NAMES,
  FACE_STYLE_PRESETS,
  HAIR_STYLES,
  HAT_STYLES,
  LIP_DESIGNS,
  LOOK_NAMES,
  NECK_ACCESSORIES,
  OUTFIT_STYLES,
  POSE_NAMES,
  PROP_NAMES,
  TORSO_SHAPES,
  buildCharacterProps,
  formatLabel,
  type BackdropMode,
  type CharacterState,
} from './types';

type SheetCommonProps = {
  state: CharacterState;
  backdrop: BackdropMode;
  onSelect: (patch: Partial<CharacterState>, switchToStage?: boolean) => void;
  onSelectLook: (look: LookName, switchToStage?: boolean) => void;
  onNotice?: (message: string) => void;
};

/** Single shared prop builder so every model sheet stays synchronized with Stage angle/turn/flip/arm state. */
const buildSheetBaseProps = (state: CharacterState, overrides?: Partial<CharacterProps>): CharacterProps => {
  const base = buildCharacterProps(state, 0);
  return {
    ...base,
    turn: state.turn,
    turnY: state.turnY ?? 0,
    faceSqueeze: state.faceSqueeze ?? 1,
    clockHour: state.clockHour ?? 6,
    torsoTurn: state.torsoTurn ?? 'neutral',
    backView: state.backView ?? false,
    flip: state.flip,
    armFront: state.armFront,
    ...overrides,
  };
};

const SheetFrame: FC<{
  title: string;
  subtitle: string;
  backdrop: BackdropMode;
  actions?: ReactNode;
  children: ReactNode;
}> = ({title, subtitle, backdrop, actions, children}) => {
  const bgOpt = BACKDROP_OPTIONS.find((b) => b.id === backdrop) ?? BACKDROP_OPTIONS[0];
  const isDark = backdrop === 'dark';
  return (
    <div
      className={`studio-scroll h-full w-full overflow-y-auto ${
        backdrop === 'transparent' ? 'transparent-grid' : ''
      }`}
      style={backdrop !== 'transparent' ? {backgroundColor: bgOpt.bg, color: bgOpt.text} : undefined}
    >
      <div className="mx-auto max-w-[1160px] px-6 py-7 lg:px-9">
        <div
          className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b pb-4"
          style={{borderColor: isDark ? 'rgba(250,242,220,0.14)' : 'rgba(14,11,13,0.12)'}}
        >
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
            <p
              className="mt-0.5 text-xs"
              style={{color: isDark ? 'rgba(250,242,220,0.65)' : 'rgba(14,11,13,0.58)'}}
            >
              {subtitle}
            </p>
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div> : null}
        </div>
        {children}
      </div>
    </div>
  );
};

const SheetTile: FC<{
  active?: boolean;
  isDark: boolean;
  label: string;
  meta?: string;
  onClick: () => void;
  swatches?: string[];
  children: ReactNode;
}> = ({active, isDark, label, meta, onClick, swatches, children}) => {
  const borderCls = active
    ? 'border-[#D35230] ring-1 ring-[#D35230]'
    : isDark
      ? 'border-[#FAF2DC]/14 hover:border-[#FAF2DC]/40'
      : 'border-[#0E0B0D]/12 hover:border-[#0E0B0D]/38';
  const surfaceBg = isDark ? 'bg-[#262228]/70' : 'bg-[#FAF2DC]/55 hover:bg-[#FAF2DC]/85';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col items-center rounded-xl border p-3.5 text-left transition-colors ${borderCls} ${surfaceBg}`}
    >
      <div className="flex w-full flex-1 items-end justify-center overflow-hidden py-1 transition-transform duration-150 ease-out group-hover:-translate-y-0.5">
        {children}
      </div>
      <div
        className="mt-2.5 flex w-full items-center justify-between gap-2 border-t pt-2"
        style={{borderColor: isDark ? 'rgba(250,242,220,0.1)' : 'rgba(14,11,13,0.08)'}}
      >
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold">{label}</div>
          {meta ? (
            <div
              className="truncate text-[11px]"
              style={{color: isDark ? 'rgba(250,242,220,0.6)' : 'rgba(14,11,13,0.55)'}}
            >
              {meta}
            </div>
          ) : null}
        </div>
        {swatches && swatches.length > 0 ? (
          <div className="flex shrink-0 items-center gap-1">
            {swatches.map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                className="h-3 w-3 rounded-full border border-[#0E0B0D]/25"
                style={{backgroundColor: hex}}
              />
            ))}
          </div>
        ) : null}
      </div>
    </button>
  );
};

export const TurnaroundSheet: FC<SheetCommonProps> = ({state, backdrop, onSelect, onNotice}) => {
  const [bustMode, setBustMode] = useState(state.bust);
  const [showShadow, setShowShadow] = useState(state.shadow);
  const svgMapRef = useRef<Partial<Record<ClockHour, SVGSVGElement | null>>>({});
  const bgOpt = BACKDROP_OPTIONS.find((b) => b.id === backdrop) ?? BACKDROP_OPTIONS[0];
  const isDark = backdrop === 'dark';
  const baseProps = buildSheetBaseProps(state, {
    bust: bustMode,
    shadow: showShadow && !bustMode,
    flip: false,
  });

  const activePoseName = state.poseSource === 'action' ? state.actionKey : state.poseKey;
  const sheetTitle = `${formatLabel(state.look)} · 12-Angle Turnaround`;
  const sheetBg = backdrop === 'transparent' ? '#FAF2DC' : bgOpt.bg;
  const sheetText = backdrop === 'transparent' ? '#0E0B0D' : bgOpt.text;

  const collectTiles = () =>
    CLOCK_HOURS.map((hour) => {
      const svg = svgMapRef.current[hour];
      if (!svg) return null;
      return {hour, label: getAngleSpec(hour).shortLabel, svg};
    }).filter((t): t is {hour: ClockHour; label: string; svg: SVGSVGElement} => t !== null);

  const handleExportSvg = () => {
    const tiles = collectTiles();
    if (tiles.length === 0) {
      onNotice?.('Turnaround sheet not ready yet');
      return;
    }
    exportTurnaroundSheetSvg(tiles, {
      filename: `${state.look}-${activePoseName}-turnaround${bustMode ? '-bust' : ''}.svg`,
      bust: bustMode,
      title: sheetTitle,
      backgroundColor: sheetBg,
      textColor: sheetText,
    });
    onNotice?.('Downloaded 12-angle turnaround SVG');
  };

  const handleExportPng = async () => {
    const tiles = collectTiles();
    if (tiles.length === 0) {
      onNotice?.('Turnaround sheet not ready yet');
      return;
    }
    try {
      await exportTurnaroundSheetPng(tiles, {
        filename: `${state.look}-${activePoseName}-turnaround${bustMode ? '-bust' : ''}.png`,
        bust: bustMode,
        title: sheetTitle,
        backgroundColor: sheetBg,
        textColor: sheetText,
        scale: 2,
      });
      onNotice?.('Downloaded 12-angle turnaround PNG');
    } catch (err) {
      onNotice?.(err instanceof Error ? err.message : 'Turnaround PNG export failed');
    }
  };

  const surfaceCls = isDark
    ? 'border-[#FAF2DC]/15 bg-[#262228]/80 text-[#FAF2DC]'
    : 'border-[#0E0B0D]/15 bg-[#FAF2DC]/85 text-[#0E0B0D]';
  const activeBtn = isDark ? 'bg-[#D35230] text-[#FAF2DC]' : 'bg-[#0E0B0D] text-[#FAF2DC]';

  return (
    <SheetFrame
      title="12-Angle Turnaround"
      subtitle={`All clock angles (${formatLabel(activePoseName)}) · Click any tile to edit at that angle`}
      backdrop={backdrop}
      actions={
        <>
          <div className={`flex items-center gap-0.5 rounded-lg border p-0.5 ${surfaceCls}`}>
            <button
              type="button"
              onClick={() => setBustMode(false)}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                !bustMode ? activeBtn : 'opacity-70 hover:opacity-100'
              }`}
            >
              <User className="h-3 w-3" />
              <span>Full</span>
            </button>
            <button
              type="button"
              onClick={() => setBustMode(true)}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                bustMode ? activeBtn : 'opacity-70 hover:opacity-100'
              }`}
            >
              <ScanFace className="h-3 w-3" />
              <span>Bust</span>
            </button>
          </div>
          {!bustMode ? (
            <button
              type="button"
              onClick={() => setShowShadow((s) => !s)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                showShadow ? activeBtn : surfaceCls
              }`}
            >
              <SunMedium className="h-3.5 w-3.5" />
              <span>Shadow</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleExportSvg}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[#D35230] ${surfaceCls}`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Sheet SVG</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="flex items-center gap-1.5 rounded-lg bg-[#D35230] px-3 py-1.5 text-xs font-semibold text-[#FAF2DC] transition-colors hover:bg-[#BD4429]"
          >
            <ImageDown className="h-3.5 w-3.5" />
            <span>Sheet PNG</span>
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {CLOCK_HOURS.map((hour) => {
          const spec = getAngleSpec(hour);
          const armHint =
            spec.armMode === 'nearL'
              ? 'L arm front'
              : spec.armMode === 'nearR'
                ? 'R arm front'
                : spec.armMode === 'back'
                  ? 'Arms back'
                  : spec.rearProfile
                    ? 'Half face'
                    : 'Auto layers';
          return (
            <SheetTile
              key={hour}
              active={(state.clockHour ?? 6) === hour}
              isDark={isDark}
              label={`${hour} o'clock · ${spec.shortLabel}`}
              meta={armHint}
              onClick={() =>
                onSelect(
                  {
                    clockHour: hour,
                    torsoTurn: spec.torsoTurn,
                    backView: spec.backView,
                    armFront: 'auto',
                    bust: bustMode,
                  },
                  true,
                )
              }
            >
              <Character
                {...baseProps}
                clockHour={hour}
                torsoTurn={spec.torsoTurn}
                backView={spec.backView}
                armFront={state.armFront}
                height={bustMode ? 175 : 220}
                svgRef={(node) => {
                  svgMapRef.current[hour] = node;
                }}
              />
            </SheetTile>
          );
        })}
      </div>
    </SheetFrame>
  );
};

export const CastSheet: FC<SheetCommonProps> = ({state, backdrop, onSelectLook}) => {
  const isDark = backdrop === 'dark';
  const activeHour = state.clockHour ?? 6;
  const spec = getAngleSpec(activeHour);
  return (
    <SheetFrame
      title="House Cast"
      subtitle={`Six built-in presets at ${activeHour} o'clock (${spec.shortLabel}) · Click any character to load on the stage`}
      backdrop={backdrop}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LOOK_NAMES.map((name) => {
          const lk: Look = LOOKS[name];
          const skinHex = SKINS[lk.skinTone ?? 'porcelain'];
          const metaParts = [formatLabel(lk.hair), formatLabel(lk.outfit)];
          if (lk.beard && lk.beard !== 'none') metaParts.push(formatLabel(lk.beard));
          if (lk.hat && lk.hat !== 'none') metaParts.push(formatLabel(lk.hat));
          const eye = lk.eyewear ?? (lk.glasses ? 'round' : 'none');
          if (eye !== 'none') metaParts.push(formatLabel(eye));
          if (lk.neck && lk.neck !== 'none') metaParts.push(formatLabel(lk.neck));
          return (
            <SheetTile
              key={name}
              active={state.look === name}
              isDark={isDark}
              label={formatLabel(name)}
              meta={metaParts.join(' · ')}
              swatches={[skinHex, lk.hairColor, lk.garment]}
              onClick={() => onSelectLook(name, true)}
            >
              <Character
                look={name}
                pose={POSES.wave}
                expression="happy"
                clockHour={activeHour}
                torsoTurn={spec.torsoTurn}
                backView={spec.backView}
                turn={state.turn}
                turnY={state.turnY ?? 0}
                faceSqueeze={state.faceSqueeze ?? 1}
                armFront={state.armFront}
                flip={state.flip}
                height={265}
              />
            </SheetTile>
          );
        })}
      </div>
    </SheetFrame>
  );
};

export const PoseSheet: FC<SheetCommonProps> = ({state, backdrop, onSelect}) => {
  const isDark = backdrop === 'dark';
  const baseChar = buildSheetBaseProps(state, {bust: false, shadow: state.shadow});

  return (
    <SheetFrame
      title="Poses & Action Snapshots"
      subtitle={`Core static poses and t = 0 action presets at ${state.clockHour ?? 6} o'clock · Click any tile to inspect`}
      backdrop={backdrop}
    >
      <section className="mb-9">
        <div className="mb-3 flex items-baseline gap-2">
          <h3 className="font-display text-base font-semibold">Core Poses</h3>
          <span className="font-mono text-xs opacity-55 tabular-nums">{POSE_NAMES.length}</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {POSE_NAMES.map((key: PoseName) => (
            <SheetTile
              key={key}
              active={state.poseSource === 'pose' && state.poseKey === key}
              isDark={isDark}
              label={formatLabel(key)}
              onClick={() => onSelect({poseSource: 'pose', poseKey: key, bust: false}, true)}
            >
              <Character {...baseChar} pose={POSES[key]} height={195} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-baseline gap-2">
          <h3 className="font-display text-base font-semibold">Action Stills</h3>
          <span className="font-mono text-xs opacity-55 tabular-nums">{ACTION_NAMES.length}</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-5">
          {ACTION_NAMES.map((key: ActionName) => (
            <SheetTile
              key={key}
              active={state.poseSource === 'action' && state.actionKey === key}
              isDark={isDark}
              label={formatLabel(key)}
              meta="t = 0"
              onClick={() => onSelect({poseSource: 'action', actionKey: key, bust: false}, true)}
            >
              <Character
                {...baseChar}
                pose={ACTIONS[key](0, {
                  proportions: state.proportions,
                  build: state.build,
                  torsoShape: state.torsoShape,
                  tallness: state.tallness,
                })}
                height={195}
              />
            </SheetTile>
          ))}
        </div>
      </section>
    </SheetFrame>
  );
};

export const FaceSheet: FC<SheetCommonProps> = ({state, backdrop, onSelect}) => {
  const isDark = backdrop === 'dark';
  const activeHour = state.clockHour ?? 6;
  const spec = getAngleSpec(activeHour);
  const bustBase = buildSheetBaseProps(state, {
    bust: true,
    shadow: false,
    // Keep back-only views facing front on the Expression Sheet so faces stay comparable.
    clockHour: spec.backView ? 6 : activeHour,
    torsoTurn: spec.backView ? 'neutral' : spec.torsoTurn,
    backView: false,
    face: undefined,
  });

  return (
    <SheetFrame
      title="Expression Sheet"
      subtitle={`Compare ${FACE_STYLE_NAMES.length} face style presets, ${EYE_DESIGNS.length} eye styles, ${BROW_DESIGNS.length} eyebrow styles, ${LIP_DESIGNS.length} mouth/lip styles, and all expressions`}
      backdrop={backdrop}
    >
      <section className="mb-10">
        <div className="mb-3 flex items-baseline gap-2">
          <h3 className="font-display text-base font-semibold">Face Style Presets</h3>
          <span className="font-mono text-xs opacity-55 tabular-nums">{FACE_STYLE_NAMES.length}</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {FACE_STYLE_NAMES.map((style) => (
            <SheetTile
              key={style}
              active={(state.faceStyle ?? 'classic') === style}
              isDark={isDark}
              label={formatLabel(style)}
              onClick={() => onSelect({faceStyle: style, ...FACE_STYLE_PRESETS[style], bust: true}, true)}
            >
              <Character
                {...bustBase}
                faceStyle={style}
                {...FACE_STYLE_PRESETS[style]}
                expression="neutral"
                height={140}
              />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <div className="mb-3 flex items-baseline gap-2">
          <h3 className="font-display text-base font-semibold">Eyes</h3>
          <span className="font-mono text-xs opacity-55 tabular-nums">{EYE_DESIGNS.length}</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {EYE_DESIGNS.map((eye) => (
            <SheetTile
              key={eye}
              active={
                (state.eyeDesign ??
                  (FACE_STYLE_PRESETS[state.faceStyle ?? 'classic'] ?? FACE_STYLE_PRESETS.classic).eyeDesign) === eye
              }
              isDark={isDark}
              label={formatLabel(eye)}
              onClick={() => onSelect({eyeDesign: eye, bust: true}, true)}
            >
              <Character {...bustBase} eyeDesign={eye} expression="neutral" height={130} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <div className="mb-3 flex items-baseline gap-2">
          <h3 className="font-display text-base font-semibold">Eyebrows</h3>
          <span className="font-mono text-xs opacity-55 tabular-nums">{BROW_DESIGNS.length}</span>
        </div>
        <div className="grid grid-cols-3 gap-3.5 sm:grid-cols-5 lg:grid-cols-9">
          {BROW_DESIGNS.map((brow) => (
            <SheetTile
              key={brow}
              active={
                (state.browDesign ??
                  (FACE_STYLE_PRESETS[state.faceStyle ?? 'classic'] ?? FACE_STYLE_PRESETS.classic).browDesign) === brow
              }
              isDark={isDark}
              label={formatLabel(brow)}
              onClick={() => onSelect({browDesign: brow, bust: true}, true)}
            >
              <Character {...bustBase} browDesign={brow} expression="neutral" height={115} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <div className="mb-3 flex items-baseline gap-2">
          <h3 className="font-display text-base font-semibold">Lips / Mouth</h3>
          <span className="font-mono text-xs opacity-55 tabular-nums">{LIP_DESIGNS.length}</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7">
          {LIP_DESIGNS.map((lip) => (
            <SheetTile
              key={lip}
              active={
                (state.lipDesign ??
                  (FACE_STYLE_PRESETS[state.faceStyle ?? 'classic'] ?? FACE_STYLE_PRESETS.classic).lipDesign) === lip
              }
              isDark={isDark}
              label={formatLabel(lip)}
              onClick={() => onSelect({lipDesign: lip, bust: true}, true)}
            >
              <Character {...bustBase} lipDesign={lip} expression="neutral" height={125} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <div className="mb-3 flex items-baseline gap-2">
          <h3 className="font-display text-base font-semibold">Authored Expressions</h3>
          <span className="font-mono text-xs opacity-55 tabular-nums">{EXPRESSION_NAMES.length}</span>
          <span className="text-xs opacity-55">· House</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {EXPRESSION_NAMES.map((expr) => (
            <SheetTile
              key={expr}
              active={state.faceMode === 'authored' && state.expression === expr}
              isDark={isDark}
              label={formatLabel(expr)}
              onClick={() => onSelect({faceMode: 'authored', expression: expr, bust: true}, true)}
            >
              <Character {...bustBase} expression={expr} height={150} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-baseline gap-2">
          <h3 className="font-display text-base font-semibold">Parametric Presets</h3>
          <span className="font-mono text-xs opacity-55 tabular-nums">{FACE_NAMES.length}</span>
          <span className="text-xs opacity-55">· Parametric</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {FACE_NAMES.map((faceKey) => (
            <SheetTile
              key={faceKey}
              active={state.faceMode === 'parametric' && state.facePreset === faceKey}
              isDark={isDark}
              label={formatLabel(faceKey)}
              onClick={() =>
                onSelect({faceMode: 'parametric', facePreset: faceKey, mouthOverride: 'auto', bust: true}, true)
              }
            >
              <Character {...bustBase} face={faceKey} height={140} />
            </SheetTile>
          ))}
        </div>
      </section>
    </SheetFrame>
  );
};

export const PartsSheet: FC<SheetCommonProps> = ({state, backdrop, onSelect, onNotice}) => {
  const isDark = backdrop === 'dark';
  const base = buildSheetBaseProps(state);

  return (
    <SheetFrame
      title="Parts Library"
      subtitle={`Torso shapes, outfits, hair, beards, hats, eyewear, accessories, and props at ${state.clockHour ?? 6} o'clock`}
      backdrop={backdrop}
    >
      <section className="mb-9">
        <h3 className="mb-3 font-display text-base font-semibold">Torso Shapes</h3>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {TORSO_SHAPES.map((shape) => (
            <SheetTile
              key={shape}
              active={(state.torsoShape ?? 'egg') === shape}
              isDark={isDark}
              label={formatLabel(shape)}
              onClick={() => onSelect({torsoShape: shape, bust: false}, true)}
            >
              <Character {...base} torsoShape={shape} pose={POSES.stand} height={205} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-9">
        <h3 className="mb-3 font-display text-base font-semibold">Outfits</h3>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {OUTFIT_STYLES.map((outfit) => (
            <SheetTile
              key={outfit}
              active={state.outfit === outfit}
              isDark={isDark}
              label={formatLabel(outfit)}
              onClick={() => onSelect({outfit, bust: false}, true)}
            >
              <Character {...base} outfit={outfit} pose={POSES.stand} height={210} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-9">
        <h3 className="mb-3 font-display text-base font-semibold">Hair Styles</h3>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {HAIR_STYLES.map((hair) => (
            <SheetTile
              key={hair}
              active={state.hair === hair}
              isDark={isDark}
              label={formatLabel(hair)}
              onClick={() => {
                const hadHat = state.hat !== 'none';
                onSelect({hair, hat: 'none', bust: true}, true);
                if (hadHat) onNotice?.(`Set hair to ${formatLabel(hair)} and removed hat`);
              }}
            >
              <Character {...base} hair={hair} hat="none" bust shadow={false} height={150} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-9">
        <h3 className="mb-3 font-display text-base font-semibold">Beards</h3>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {BEARD_STYLES.map((beard) => (
            <SheetTile
              key={beard}
              active={(state.beard ?? 'none') === beard}
              isDark={isDark}
              label={formatLabel(beard)}
              onClick={() => onSelect({beard, bust: true}, true)}
            >
              <Character {...base} beard={beard} bust shadow={false} height={150} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-9">
        <h3 className="mb-3 font-display text-base font-semibold">Hats</h3>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {HAT_STYLES.map((hat) => (
            <SheetTile
              key={hat}
              active={state.hat === hat}
              isDark={isDark}
              label={formatLabel(hat)}
              onClick={() => onSelect({hat, bust: true}, true)}
            >
              <Character {...base} hat={hat} bust shadow={false} height={150} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-9">
        <h3 className="mb-3 font-display text-base font-semibold">Eyewear</h3>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {EYEWEAR_STYLES.map((eyewear) => (
            <SheetTile
              key={eyewear}
              active={state.eyewear === eyewear}
              isDark={isDark}
              label={formatLabel(eyewear)}
              onClick={() => onSelect({eyewear, glasses: eyewear !== 'none', bust: true}, true)}
            >
              <Character {...base} eyewear={eyewear} bust shadow={false} height={150} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section className="mb-9">
        <h3 className="mb-3 font-display text-base font-semibold">Accessories</h3>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {NECK_ACCESSORIES.map((neck) => (
            <SheetTile
              key={neck}
              active={state.neck === neck}
              isDark={isDark}
              label={formatLabel(neck)}
              onClick={() => onSelect({neck, bust: neck === 'headphones'}, true)}
            >
              <Character {...base} neck={neck} pose={POSES.stand} height={200} />
            </SheetTile>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-display text-base font-semibold">Hand Props</h3>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {PROP_NAMES.map((prop) => (
            <SheetTile
              key={prop}
              active={state.prop === prop}
              isDark={isDark}
              label={formatLabel(prop)}
              onClick={() => {
                onSelect(
                  {
                    prop,
                    poseSource: prop === 'pointer' ? 'pose' : prop === 'none' ? state.poseSource : 'action',
                    poseKey: prop === 'pointer' ? 'pointRight' : state.poseKey,
                    actionKey: prop !== 'none' && prop !== 'pointer' ? 'hold' : state.actionKey,
                    bust: false,
                  },
                  true,
                );
                if (prop === 'pointer') {
                  onNotice?.('Switched to Point Right pose for pointer');
                } else if (prop !== 'none') {
                  onNotice?.(`Switched to Hold action for ${formatLabel(prop)}`);
                }
              }}
            >
              <Character
                {...base}
                prop={prop}
                pose={prop === 'pointer' ? POSES.pointRight : prop === 'none' ? POSES.stand : ACTIONS.hold(0)}
                height={200}
              />
            </SheetTile>
          ))}
        </div>
      </section>
    </SheetFrame>
  );
};
