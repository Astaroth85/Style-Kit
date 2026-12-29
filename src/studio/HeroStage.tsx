import {useEffect, useMemo, useRef, useState, type FC, type RefObject} from 'react';
import {
  Columns2,
  Crosshair,
  Eye,
  FlipHorizontal2,
  Footprints,
  Grid3x3,
  Maximize2,
  MessageSquareText,
  Minus,
  Pause,
  Pin,
  PinOff,
  Play,
  Plus,
  Repeat2,
  RotateCcw,
  ScanFace,
  Shapes,
  SquareDashed,
  SunMedium,
  User,
} from 'lucide-react';
import {BUST_VIEWBOX, CHARACTER_BOX, Character} from '../kit/Character';
import {POSES, computeSkeleton, walkCycle} from '../kit/poses';
import {getAngleSpec} from '../kit/character/angle';
import {computeIdleFrame, getVisemeAt, textToVisemes} from './features';
import {
  BACKDROP_OPTIONS,
  buildCharacterProps,
  formatLabel,
  type BackdropMode,
  type CharacterState,
  type GuideOptions,
} from './types';
import {OverlayGuides} from './OverlayGuides';

type HeroStageProps = {
  state: CharacterState;
  pinnedSnapshot: CharacterState | null;
  onPinSnapshot: () => void;
  onUnpinSnapshot: () => void;
  onRestorePinned: () => void;
  onChange: (patch: Partial<CharacterState>) => void;
  backdrop: BackdropMode;
  onBackdropChange: (b: BackdropMode) => void;
  guides: GuideOptions;
  onToggleGuide: (k: keyof GuideOptions) => void;
  svgRef: RefObject<SVGSVGElement | null>;
};

export const HeroStage: FC<HeroStageProps> = ({
  state,
  pinnedSnapshot,
  onPinSnapshot,
  onUnpinSnapshot,
  onRestorePinned,
  onChange,
  backdrop,
  onBackdropChange,
  guides,
  onToggleGuide,
  svgRef,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({x: 0, y: 0});
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({x: 0, y: 0, px: 0, py: 0});
  const [playing, setPlaying] = useState(false);
  const [walkPreview, setWalkPreview] = useState(false);
  const [idleLife, setIdleLife] = useState(false);
  const [lipOpen, setLipOpen] = useState(false);
  const [lipText, setLipText] = useState('Hello! Welcome to Bobblehead Studio.');
  const [lipPlaying, setLipPlaying] = useState(false);
  const [lipTime, setLipTime] = useState(0);
  const [idleTime, setIdleTime] = useState(0);
  const [actionTime, setActionTime] = useState(0);
  const [compareMode, setCompareMode] = useState(false);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [canvasH, setCanvasH] = useState(540);

  const LOOP_DURATION = 2;

  const visemeData = useMemo(() => textToVisemes(lipText), [lipText]);
  const activeViseme = useMemo(
    () => getVisemeAt(visemeData.frames, lipTime),
    [visemeData.frames, lipTime],
  );

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const update = () => setCanvasH(el.clientHeight || 540);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setZoom(1);
    setPan({x: 0, y: 0});
  }, [state.bust]);

  useEffect(() => {
    if (!pinnedSnapshot) setCompareMode(false);
  }, [pinnedSnapshot]);

  // Action / walk animation loop
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setActionTime((t) => (t + dt) % LOOP_DURATION);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing]);

  // Idle blink + breathing loop
  useEffect(() => {
    if (!idleLife) {
      setIdleTime(0);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setIdleTime((t) => t + dt);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [idleLife]);

  // Lip-sync playback loop
  useEffect(() => {
    if (!lipPlaying) return;
    let raf = 0;
    let last = performance.now();
    const dur = Math.max(0.4, visemeData.totalDuration);
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setLipTime((t) => (t + dt) % dur);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [lipPlaying, visemeData.totalDuration]);

  useEffect(() => {
    if (state.poseSource !== 'action' && !walkPreview) {
      setPlaying(false);
      setActionTime(0);
    }
  }, [state.poseSource, walkPreview]);

  useEffect(() => {
    if (lipTime > visemeData.totalDuration) {
      setLipTime(0);
    }
  }, [lipTime, visemeData.totalDuration]);

  const bgOpt = BACKDROP_OPTIONS.find((b) => b.id === backdrop) ?? BACKDROP_OPTIONS[0];
  const isDark = backdrop === 'dark';
  const showCompare = compareMode && Boolean(pinnedSnapshot);
  const baseHeight = showCompare ? (state.bust ? 300 : 380) : state.bust ? 420 : 540;

  const charProps = buildCharacterProps(state, actionTime);
  if (walkPreview) {
    charProps.pose = walkCycle(POSES.stand, actionTime * Math.PI * 2, state.prop !== 'none');
  }

  // Apply live idle life (blink + subtle breath)
  if (idleLife) {
    const idle = computeIdleFrame(idleTime);
    charProps.blink = idle.blink;
    const basePose = charProps.pose ?? POSES.stand;
    charProps.pose = {
      ...basePose,
      lift: (basePose.lift ?? 0) + idle.breathLift,
      squash: (basePose.squash ?? 0) + idle.breathSquash,
      head: basePose.head + idle.headTilt,
    };
  }

  // Apply live lip-sync mouth shape preview when lip-sync bar is open
  if (lipOpen) {
    charProps.expression = undefined;
    charProps.face = state.faceMode === 'parametric' ? state.facePreset : 'neutral';
    charProps.mouth = activeViseme.shape;
  }

  const pinnedProps = pinnedSnapshot
    ? buildCharacterProps({...pinnedSnapshot, bust: state.bust}, 0)
    : null;

  // Center the actual rendered figure (head/hat through feet) inside the canvas
  const centerPose = walkPreview ? POSES.stand : (charProps.pose ?? POSES.stand);
  const skel = computeSkeleton(centerPose, state.proportions, state.build, state.torsoShape, state.tallness, state.rig);
  const lift = centerPose.lift ?? 0;
  const footDrop = Math.max(skel.footL.y, skel.footR.y);
  const hatHeadroom = state.hat !== 'none' ? 1.4 : 1.2;
  const headTop = CHARACTER_BOX.cy + skel.head.y - skel.headR * hatHeadroom - lift;
  const footBottom = CHARACTER_BOX.cy + footDrop - lift;
  const figureMidY = (headTop + footBottom) / 2;
  const boxH = state.bust ? BUST_VIEWBOX.h : CHARACTER_BOX.h;
  const boxMidY = state.bust ? BUST_VIEWBOX.y + BUST_VIEWBOX.h / 2 : CHARACTER_BOX.h / 2;
  const pxPerUnit = baseHeight / boxH;
  const rawShiftScreen = (boxMidY - figureMidY) * pxPerUnit * zoom;
  const headTopScreenRel = (headTop - boxMidY) * pxPerUnit * zoom;
  const minTopMargin = 40;
  const maxUpShiftScreen = -(canvasH / 2 - minTopMargin) - headTopScreenRel;
  const shiftYScreen =
    rawShiftScreen < 0
      ? Math.min(0, Math.max(rawShiftScreen, maxUpShiftScreen))
      : rawShiftScreen;

  const clampZoom = (v: number) => Math.max(0.5, Math.min(2.5, Math.round(v * 100) / 100));
  const resetView = () => {
    setZoom(1);
    setPan({x: 0, y: 0});
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom((z) => clampZoom(z + 0.25));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setZoom((z) => clampZoom(z - 0.25));
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
        setPan({x: 0, y: 0});
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 && pan.x === 0 && pan.y === 0) return;
    setDragging(true);
    setDragStart({x: e.clientX, y: e.clientY, px: pan.x, py: pan.y});
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setPan({
      x: dragStart.px + (e.clientX - dragStart.x),
      y: dragStart.py + (e.clientY - dragStart.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const controlSurface = isDark
    ? 'bg-[#28242A]/90 border-[#FAF2DC]/15 text-[#FAF2DC]'
    : 'bg-[#FAF2DC]/92 border-[#0E0B0D]/12 text-[#0E0B0D]';

  const activeBtn = isDark
    ? 'bg-[#D35230] text-[#FAF2DC]'
    : 'bg-[#0E0B0D] text-[#FAF2DC]';

  const idleBtn = isDark
    ? 'text-[#FAF2DC]/75 hover:bg-[#FAF2DC]/10 hover:text-[#FAF2DC]'
    : 'text-[#0E0B0D]/70 hover:bg-[#0E0B0D]/8 hover:text-[#0E0B0D]';

  const activePoseName =
    state.poseSource === 'custom'
      ? 'Custom Pose'
      : state.poseSource === 'action'
        ? state.actionKey
        : state.poseKey;
  const activeFaceName = state.faceMode === 'parametric' ? state.facePreset : state.expression;

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden ${
        backdrop === 'transparent' ? 'transparent-grid' : ''
      }`}
      style={backdrop !== 'transparent' ? {backgroundColor: bgOpt.bg} : undefined}
    >
      {/* Subtle studio floor horizon behind the full figure */}
      {!state.bust && bgOpt.floor ? (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 transition-opacity duration-200"
          style={{
            height: '20%',
            backgroundColor: bgOpt.floor,
            borderTop: '2px solid rgba(14, 11, 13, 0.08)',
          }}
        />
      ) : null}

      {/* Subtle soft oval medallion behind the character on studio paper */}
      {!state.bust && !showCompare && (backdrop === 'backdrop' || backdrop === 'paper') ? (
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[48%] rounded-full"
          style={{
            width: '410px',
            height: '530px',
            backgroundColor: 'rgba(250, 242, 220, 0.28)',
          }}
        />
      ) : null}

      {/* Quiet metadata line in top-left of canvas (zero pills) */}
      <div
        className="pointer-events-none absolute left-5 top-4 z-10 flex flex-wrap items-center gap-x-2 text-xs font-medium"
        style={{color: isDark ? 'rgba(250,242,220,0.68)' : 'rgba(14,11,13,0.58)'}}
      >
        <span className="font-semibold" style={{color: bgOpt.text}}>
          {formatLabel(state.look)}
        </span>
        <span aria-hidden="true">·</span>
        <span>{formatLabel(activePoseName)}</span>
        <span aria-hidden="true">·</span>
        <span>{formatLabel(activeFaceName)}</span>
        <span aria-hidden="true">·</span>
        <span>{formatLabel(state.proportions)}</span>
        {(state.clockHour ?? 6) !== 6 ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {state.clockHour} o&apos;clock ({getAngleSpec(state.clockHour).shortLabel})
            </span>
          </>
        ) : null}
        {(Math.abs(state.turn) > 0.01 || Math.abs(state.turnY ?? 0) > 0.01) &&
        !getAngleSpec(state.clockHour ?? 6).backView ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              face {state.turn.toFixed(2)}, {(state.turnY ?? 0).toFixed(2)}
            </span>
          </>
        ) : null}
        {state.armFront !== 'auto' ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#D35230]">arms: {state.armFront}</span>
          </>
        ) : null}
        {state.flip ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#D35230]">flipped</span>
          </>
        ) : null}
      </div>

      {/* A/B Pin & Compare controls (top-right of stage) */}
      <div className="absolute right-4 top-3.5 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            onPinSnapshot();
            setCompareMode(true);
          }}
          className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium backdrop-blur-sm transition-colors hover:border-[#D35230] ${controlSurface}`}
          title="Pin current look as Snapshot A for comparison"
        >
          <Pin className="h-3 w-3" />
          <span className="hidden sm:inline">{pinnedSnapshot ? 'Re-pin A' : 'Pin A'}</span>
        </button>
        {pinnedSnapshot ? (
          <>
            <button
              type="button"
              onClick={() => setCompareMode((c) => !c)}
              className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium backdrop-blur-sm transition-colors ${
                compareMode ? activeBtn : controlSurface
              }`}
              title="Toggle side-by-side A/B comparison"
            >
              <Columns2 className="h-3 w-3" />
              <span className="hidden sm:inline">Compare</span>
            </button>
            <button
              type="button"
              onClick={onRestorePinned}
              className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium backdrop-blur-sm transition-colors hover:border-[#D35230] ${controlSurface}`}
              title="Restore pinned Snapshot A"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden md:inline">Restore</span>
            </button>
            <button
              type="button"
              onClick={onUnpinSnapshot}
              className={`rounded-lg border p-1 backdrop-blur-sm transition-colors hover:text-[#D35230] ${controlSurface}`}
              title="Clear pinned snapshot"
              aria-label="Clear pinned snapshot"
            >
              <PinOff className="h-3 w-3" />
            </button>
          </>
        ) : null}
      </div>

      {/* Main interactive character canvas */}
      <div
        ref={canvasRef}
        className={`relative flex flex-1 items-center justify-center overflow-hidden select-none ${
          zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={resetView}
        onWheel={(e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setZoom((z) => clampZoom(z - e.deltaY * 0.002));
          }
        }}
        title="Ctrl/⌘ + scroll to zoom · Double-click to reset"
      >
        {showCompare && pinnedProps ? (
          <div
            className="relative flex items-end justify-center gap-6 px-4 transition-transform duration-150 ease-out sm:gap-10"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transitionProperty: dragging ? 'none' : 'transform',
            }}
          >
            <div className="flex flex-col items-center gap-2">
              <span
                className="font-mono text-[11px] font-semibold uppercase tracking-wide opacity-70"
                style={{color: bgOpt.text}}
              >
                Snapshot A
              </span>
              <div className="opacity-90">
                <Character {...pinnedProps} height={baseHeight} />
              </div>
            </div>
            <div
              className="h-64 w-px shrink-0 self-center"
              style={{backgroundColor: isDark ? 'rgba(250,242,220,0.18)' : 'rgba(14,11,13,0.14)'}}
            />
            <div className="flex flex-col items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#D35230]">
                Current B
              </span>
              <div className="relative flex items-center justify-center">
                <Character {...charProps} height={baseHeight} svgRef={svgRef} />
                <OverlayGuides
                  state={state}
                  height={baseHeight}
                  guides={guides}
                  isDark={isDark}
                  gridColor={bgOpt.gridLine}
                  actionTime={actionTime}
                  poseOverride={charProps.pose}
                  onChange={onChange}
                />
              </div>
            </div>
          </div>
        ) : (
          <div
            className="relative flex items-center justify-center transition-transform duration-150 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y + shiftYScreen}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transitionProperty: dragging || playing || idleLife || lipPlaying ? 'none' : 'transform',
            }}
          >
            <Character {...charProps} height={baseHeight} svgRef={svgRef} />
            <OverlayGuides
              state={state}
              height={baseHeight}
              guides={guides}
              isDark={isDark}
              gridColor={bgOpt.gridLine}
              actionTime={actionTime}
              poseOverride={charProps.pose}
              onChange={onChange}
            />
          </div>
        )}
      </div>

      {/* Lip-sync preview bar */}
      {lipOpen ? (
        <div className="relative z-10 flex items-center justify-center px-4 pb-1">
          <div className={`flex flex-wrap items-center gap-2 rounded-lg border px-2.5 py-1.5 backdrop-blur-sm ${controlSurface}`}>
            <button
              type="button"
              onClick={() => setLipPlaying((p) => !p)}
              className={`rounded-md p-1 transition-colors ${lipPlaying ? activeBtn : idleBtn}`}
              title={lipPlaying ? 'Pause lip-sync' : 'Play lip-sync'}
              aria-label={lipPlaying ? 'Pause lip-sync' : 'Play lip-sync'}
            >
              {lipPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <input
              type="text"
              value={lipText}
              onChange={(e) => {
                setLipText(e.target.value);
                setLipTime(0);
              }}
              placeholder="Type a line to preview mouths..."
              aria-label="Lip-sync phrase"
              className="w-44 rounded border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2 py-1 text-xs text-[#0E0B0D] outline-none focus:border-[#D35230] sm:w-56"
            />
            <input
              type="range"
              min={0}
              max={Math.max(0.4, visemeData.totalDuration)}
              step={0.02}
              value={Math.min(lipTime, visemeData.totalDuration)}
              onChange={(e) => {
                setLipPlaying(false);
                setLipTime(parseFloat(e.target.value));
              }}
              aria-label="Scrub lip-sync time"
              className="studio-range w-24"
            />
            <span className="min-w-[52px] text-center font-mono text-[11px] font-semibold text-[#D35230]">
              {activeViseme.shape}
            </span>
          </div>
        </div>
      ) : null}

      {/* Compact playback preview bar for timed actions & walk cycle */}
      {(state.poseSource === 'action' || walkPreview) && !state.bust ? (
        <div className="relative z-10 flex items-center justify-center px-4 pb-1">
          <div className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 backdrop-blur-sm ${controlSurface}`}>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className={`rounded-md p-1 transition-colors ${playing ? activeBtn : idleBtn}`}
              title={playing ? 'Pause preview' : 'Play preview'}
              aria-label={playing ? 'Pause preview' : 'Play preview'}
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <input
              type="range"
              min={0}
              max={LOOP_DURATION}
              step={0.02}
              value={actionTime}
              onChange={(e) => {
                setPlaying(false);
                setActionTime(parseFloat(e.target.value));
              }}
              aria-label="Scrub animation time"
              className="studio-range w-32 sm:w-44"
            />
            <span className="min-w-[38px] text-right font-mono text-[11px] tabular-nums opacity-75">
              {actionTime.toFixed(2)}s
            </span>
          </div>
        </div>
      ) : null}

      {/* Bottom stage bar: zoom, framing, idle/lip-sync, overlays, and backdrop */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pb-4 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className={`flex items-center gap-0.5 rounded-lg border p-1 backdrop-blur-sm ${controlSurface}`}>
            <button
              type="button"
              onClick={() => setZoom((z) => clampZoom(z - 0.25))}
              className={`rounded-md p-1.5 transition-colors ${idleBtn}`}
              title="Zoom out"
              aria-label="Zoom out"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-xs tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => clampZoom(z + 0.25))}
              className={`rounded-md p-1.5 transition-colors ${idleBtn}`}
              title="Zoom in"
              aria-label="Zoom in"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              className={`rounded-md p-1.5 transition-colors ${idleBtn}`}
              title={zoom === 1 && pan.x === 0 && pan.y === 0 ? 'Fit view' : 'Reset zoom and pan'}
              aria-label="Reset view"
            >
              {zoom === 1 && pan.x === 0 && pan.y === 0 ? (
                <Maximize2 className="h-3.5 w-3.5" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <div className={`flex items-center gap-1 rounded-lg border p-1 backdrop-blur-sm ${controlSurface}`}>
            <button
              type="button"
              onClick={() => onChange({bust: false})}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                !state.bust ? activeBtn : idleBtn
              }`}
              title="Full figure view"
            >
              <User className="h-3.5 w-3.5" />
              <span>Full</span>
            </button>
            <button
              type="button"
              onClick={() => onChange({bust: true})}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                state.bust ? activeBtn : idleBtn
              }`}
              title="Bust crop view"
            >
              <ScanFace className="h-3.5 w-3.5" />
              <span>Bust</span>
            </button>
            <div className={`mx-1 h-4 w-px ${isDark ? 'bg-[#FAF2DC]/15' : 'bg-[#0E0B0D]/12'}`} />
            <button
              type="button"
              onClick={() => {
                const isBack = (state.clockHour ?? 6) === 12;
                onChange({clockHour: isBack ? 6 : 12, backView: !isBack, armFront: 'auto'});
              }}
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                (state.clockHour ?? 6) === 12 ? activeBtn : idleBtn
              }`}
              title="Toggle straight back view (12 o'clock)"
            >
              <Repeat2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <button
              type="button"
              onClick={() => onChange({flip: !state.flip})}
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                state.flip ? activeBtn : idleBtn
              }`}
              title="Mirror character horizontally"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Flip</span>
            </button>
            <button
              type="button"
              onClick={() => onChange({shadow: !state.shadow})}
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                state.shadow ? activeBtn : idleBtn
              }`}
              title="Toggle ground contact shadow"
            >
              <SunMedium className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Shadow</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setWalkPreview((w) => {
                  const next = !w;
                  setPlaying(next);
                  if (next && state.bust) onChange({bust: false});
                  if (!next) setActionTime(0);
                  return next;
                })
              }
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                walkPreview ? activeBtn : idleBtn
              }`}
              title="Preview looping walk cycle"
            >
              <Footprints className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Walk</span>
            </button>
            <button
              type="button"
              onClick={() => setIdleLife((v) => !v)}
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                idleLife ? activeBtn : idleBtn
              }`}
              title="Toggle natural blink and breathing"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Idle</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setLipOpen((open) => {
                  const next = !open;
                  setLipPlaying(next);
                  if (!next) setLipTime(0);
                  return next;
                })
              }
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                lipOpen ? activeBtn : idleBtn
              }`}
              title="Preview typed text lip-sync mouths"
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Speak</span>
            </button>
          </div>
        </div>

        {/* Guide overlays */}
        <div className={`flex items-center gap-1 rounded-lg border p-1 backdrop-blur-sm ${controlSurface}`}>
          <button
            type="button"
            onClick={() => onToggleGuide('skeleton')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              guides.skeleton ? activeBtn : idleBtn
            }`}
            title="Toggle skeleton & joint pivots"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Skeleton</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleGuide('torsoShape')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              guides.torsoShape ? activeBtn : idleBtn
            }`}
            title="Toggle draggable torso contour handles"
          >
            <Shapes className="h-3.5 w-3.5" />
            <span>Torso</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleGuide('grid')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              guides.grid ? activeBtn : idleBtn
            }`}
            title="Toggle drafting grid"
          >
            <Grid3x3 className="h-3.5 w-3.5" />
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleGuide('safeBox')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              guides.safeBox ? activeBtn : idleBtn
            }`}
            title="Toggle viewBox safe frame & ground baseline"
          >
            <SquareDashed className="h-3.5 w-3.5" />
            <span>Safe Box</span>
          </button>
        </div>

        {/* Backdrop */}
        <div
          className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 backdrop-blur-sm ${controlSurface}`}
          role="group"
          aria-label="Stage backdrop"
        >
          {BACKDROP_OPTIONS.map((b) => {
            const selected = b.id === backdrop;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onBackdropChange(b.id)}
                title={`${b.label} backdrop`}
                aria-label={`${b.label} backdrop`}
                className={`h-5 w-5 rounded-full border transition-transform ${
                  b.id === 'transparent' ? 'transparent-grid' : ''
                } ${
                  selected
                    ? 'scale-110 border-[#D35230] ring-2 ring-[#D35230]/40'
                    : isDark
                      ? 'border-[#FAF2DC]/30 hover:scale-105'
                      : 'border-[#0E0B0D]/25 hover:scale-105'
                }`}
                style={b.id !== 'transparent' ? {backgroundColor: b.bg} : undefined}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
