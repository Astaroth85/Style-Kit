/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Check, Copy, Download, ImageDown, Redo2, SlidersHorizontal, Undo2, X} from 'lucide-react';
import type {LookName} from './kit/looks';
import {POSES, type Pose} from './kit/poses';
import {HeroStage} from './studio/HeroStage';
import {Inspector} from './studio/Inspector';
import {LineupView} from './studio/LineupView';
import {CastSheet, FaceSheet, PartsSheet, PoseSheet, TurnaroundSheet} from './studio/ModelSheets';
import {generateCharacterJsx} from './studio/configCode';
import {downloadTextFile, exportCharacterPng, exportCharacterSvg, sanitizeFilename} from './studio/export';
import {
  randomizeCharacter,
  sanitizePose,
  type RandomizeCategory,
  type RandomizeLocks,
} from './studio/features';
import {
  BACKDROP_OPTIONS,
  INITIAL_STATE,
  applyLookDefaults,
  formatLabel,
  type BackdropMode,
  type CharacterState,
  type GuideOptions,
  type LineupMember,
  type SavedCharacterSlot,
  type SavedPoseSlot,
  type StudioView,
} from './studio/types';
import {
  buildPresetEnvelope,
  makeSlotId,
  parsePresetJson,
  sanitizeCharacterState,
} from './studio/validation';

export const STORAGE_KEY = 'bobblehead-studio-state-v1';
export const SLOTS_KEY = 'bobblehead-studio-slots-v1';
export const POSES_KEY = 'bobblehead-studio-poses-v1';
export const LINEUP_KEY = 'bobblehead-studio-lineup-v1';

const MAX_HISTORY = 40;

const NAV_VIEWS: {id: StudioView; label: string}[] = [
  {id: 'stage', label: 'Stage'},
  {id: 'turnaround', label: 'Turnaround'},
  {id: 'lineup', label: 'Lineup'},
  {id: 'cast', label: 'Cast'},
  {id: 'poses', label: 'Poses'},
  {id: 'faces', label: 'Faces'},
  {id: 'parts', label: 'Parts'},
];

const DEFAULT_LOCKS: RandomizeLocks = {
  face: false,
  body: false,
  angle: true,
  outfit: false,
  hairHat: false,
  colors: false,
};

const loadInitialState = (): CharacterState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    return sanitizeCharacterState(JSON.parse(raw));
  } catch {
    return INITIAL_STATE;
  }
};

const loadSavedSlots = (): SavedCharacterSlot[] => {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (s): s is SavedCharacterSlot =>
          Boolean(s) &&
          typeof s === 'object' &&
          typeof (s as SavedCharacterSlot).id === 'string' &&
          typeof (s as SavedCharacterSlot).name === 'string' &&
          Boolean((s as SavedCharacterSlot).state),
      )
      .map((s) => ({
        id: s.id,
        name: s.name.trim().slice(0, 60) || 'Character',
        updatedAt: typeof s.updatedAt === 'number' && Number.isFinite(s.updatedAt) ? s.updatedAt : Date.now(),
        state: sanitizeCharacterState(s.state),
      }));
  } catch {
    return [];
  }
};

const loadSavedPoses = (): SavedPoseSlot[] => {
  try {
    const raw = localStorage.getItem(POSES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (s): s is SavedPoseSlot =>
          Boolean(s) &&
          typeof s === 'object' &&
          typeof (s as SavedPoseSlot).id === 'string' &&
          typeof (s as SavedPoseSlot).name === 'string' &&
          Boolean((s as SavedPoseSlot).pose),
      )
      .map((s) => ({
        id: s.id,
        name: s.name.trim().slice(0, 48) || 'Pose',
        updatedAt: typeof s.updatedAt === 'number' && Number.isFinite(s.updatedAt) ? s.updatedAt : Date.now(),
        pose: sanitizePose(s.pose, POSES.stand),
      }));
  } catch {
    return [];
  }
};

const loadLineup = (): LineupMember[] => {
  try {
    const raw = localStorage.getItem(LINEUP_KEY);
    if (!raw) {
      return [
        {
          id: 'default-nova',
          label: 'Nova',
          state: applyLookDefaults('nova', {poseKey: 'wave', poseSource: 'pose'}),
          clockHour: 5,
          flip: false,
        },
        {
          id: 'default-disco',
          label: 'Disco',
          state: applyLookDefaults('disco', {poseKey: 'stand', poseSource: 'pose'}),
          clockHour: 7,
          flip: false,
        },
      ];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 6).map((m) => {
      const obj = m as Partial<LineupMember>;
      const safeState = sanitizeCharacterState(obj.state);
      return {
        id: typeof obj.id === 'string' && obj.id ? obj.id : makeSlotId(),
        label: typeof obj.label === 'string' && obj.label.trim() ? obj.label.trim().slice(0, 40) : 'Character',
        state: safeState,
        clockHour: safeState.clockHour,
        flip: Boolean(obj.flip),
      };
    });
  } catch {
    return [];
  }
};

type ToastState = {
  message: string;
  action?: {label: string; onClick: () => void};
};

export default function App() {
  const [view, setView] = useState<StudioView>('stage');
  const [state, setState] = useState<CharacterState>(loadInitialState);
  const [savedSlots, setSavedSlots] = useState<SavedCharacterSlot[]>(loadSavedSlots);
  const [savedPoses, setSavedPoses] = useState<SavedPoseSlot[]>(loadSavedPoses);
  const [lineupMembers, setLineupMembers] = useState<LineupMember[]>(loadLineup);
  const [pinnedSnapshot, setPinnedSnapshot] = useState<CharacterState | null>(null);
  const [randomizeLocks, setRandomizeLocks] = useState<RandomizeLocks>(DEFAULT_LOCKS);
  const [backdrop, setBackdrop] = useState<BackdropMode>('backdrop');
  const [guides, setGuides] = useState<GuideOptions>({
    skeleton: false,
    torsoShape: false,
    grid: false,
    safeBox: false,
  });
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [historyMeta, setHistoryMeta] = useState({canUndo: false, canRedo: false});

  const pastRef = useRef<CharacterState[]>([]);
  const futureRef = useRef<CharacterState[]>([]);
  const lastPushAtRef = useRef(0);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  const syncHistoryMeta = useCallback(() => {
    setHistoryMeta({
      canUndo: pastRef.current.length > 0,
      canRedo: futureRef.current.length > 0,
    });
  }, []);

  const commitState = useCallback(
    (updater: (prev: CharacterState) => CharacterState, coalesce = false) => {
      setState((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        const now = Date.now();
        if (!coalesce || now - lastPushAtRef.current > 450 || pastRef.current.length === 0) {
          pastRef.current.push(prev);
          if (pastRef.current.length > MAX_HISTORY) pastRef.current.shift();
          lastPushAtRef.current = now;
        }
        futureRef.current = [];
        syncHistoryMeta();
        return next;
      });
    },
    [syncHistoryMeta],
  );

  const showToast = useCallback((message: string, action?: ToastState['action']) => {
    setToast({message, action});
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), action ? 4500 : 2400);
  }, []);

  const handleUndo = useCallback(() => {
    const prev = pastRef.current.pop();
    if (!prev) return;
    setState((curr) => {
      futureRef.current.push(curr);
      if (futureRef.current.length > MAX_HISTORY) futureRef.current.shift();
      return prev;
    });
    lastPushAtRef.current = 0;
    syncHistoryMeta();
    showToast('Undid last change');
  }, [showToast, syncHistoryMeta]);

  const handleRedo = useCallback(() => {
    const next = futureRef.current.pop();
    if (!next) return;
    setState((curr) => {
      pastRef.current.push(curr);
      if (pastRef.current.length > MAX_HISTORY) pastRef.current.shift();
      return next;
    });
    lastPushAtRef.current = 0;
    syncHistoryMeta();
    showToast('Redid change');
  }, [showToast, syncHistoryMeta]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(SLOTS_KEY, JSON.stringify(savedSlots));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [savedSlots]);

  useEffect(() => {
    try {
      localStorage.setItem(POSES_KEY, JSON.stringify(savedPoses));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [savedPoses]);

  useEffect(() => {
    try {
      localStorage.setItem(LINEUP_KEY, JSON.stringify(lineupMembers));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [lineupMembers]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inspectorOpen && window.innerWidth < 768) {
        setInspectorOpen(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRedo, handleUndo, inspectorOpen]);

  const updateState = (patch: Partial<CharacterState>, switchToStage = false) => {
    // Coalesce continuous numeric tweaks (sliders/joystick/pose joints) into one undo step
    const keys = Object.keys(patch);
    const isContinuous =
      keys.length <= 2 &&
      keys.every((k) =>
        ['build', 'tallness', 'turn', 'turnY', 'faceSqueeze', 'customPose'].includes(k),
      );
    commitState((prev) => ({...prev, ...patch}), isContinuous);
    if (switchToStage) setView('stage');
  };

  const selectLook = (look: LookName, switchToStage = false) => {
    commitState((prev) => applyLookDefaults(look, prev));
    if (switchToStage) setView('stage');
  };

  const resetToLook = () => {
    const label = formatLabel(state.look);
    commitState((prev) => applyLookDefaults(prev.look, {bust: prev.bust}));
    showToast(`Reset to ${label} defaults`, {
      label: 'Undo',
      onClick: () => {
        handleUndo();
        setToast(null);
      },
    });
  };

  const handleToggleRandomizeLock = (key: RandomizeCategory) => {
    setRandomizeLocks((prev) => ({...prev, [key]: !prev[key]}));
  };

  const handleRandomize = () => {
    commitState((prev) => ({...prev, ...randomizeCharacter(prev, randomizeLocks)}));
    showToast('Randomized unlocked traits', {
      label: 'Undo',
      onClick: () => {
        handleUndo();
        setToast(null);
      },
    });
  };

  const handleSavePose = (name: string, pose: Pose) => {
    const clean = name.trim().slice(0, 48) || `Pose ${savedPoses.length + 1}`;
    const slot: SavedPoseSlot = {
      id: makeSlotId(),
      name: clean,
      pose: sanitizePose(pose, POSES.stand),
      updatedAt: Date.now(),
    };
    setSavedPoses((prev) => [slot, ...prev]);
    showToast(`Saved pose "${clean}"`);
  };

  const handleLoadPose = (slot: SavedPoseSlot) => {
    commitState((prev) => ({
      ...prev,
      poseSource: 'custom',
      customPose: sanitizePose(slot.pose, POSES.stand),
    }));
    showToast(`Applied pose "${slot.name}"`);
  };

  const handleDeletePose = (id: string) => {
    setSavedPoses((prev) => prev.filter((s) => s.id !== id));
    showToast('Removed saved pose');
  };

  const handleSaveSlot = (name: string) => {
    const clean = name.trim().slice(0, 60) || `${formatLabel(state.look)} ${savedSlots.length + 1}`;
    const slot: SavedCharacterSlot = {
      id: makeSlotId(),
      name: clean,
      state: sanitizeCharacterState(state),
      updatedAt: Date.now(),
    };
    setSavedSlots((prev) => [slot, ...prev]);
    showToast(`Saved "${clean}"`);
  };

  const handleLoadSlot = (slot: SavedCharacterSlot) => {
    commitState(() => sanitizeCharacterState(slot.state));
    setView('stage');
    showToast(`Loaded "${slot.name}"`);
  };

  const handleRenameSlot = (id: string, name: string) => {
    const clean = name.trim().slice(0, 60);
    if (!clean) return;
    setSavedSlots((prev) =>
      prev.map((s) => (s.id === id ? {...s, name: clean, updatedAt: Date.now()} : s)),
    );
    showToast(`Renamed to "${clean}"`);
  };

  const handleOverwriteSlot = (id: string) => {
    let label = 'character';
    setSavedSlots((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        label = s.name;
        return {...s, state: sanitizeCharacterState(state), updatedAt: Date.now()};
      }),
    );
    showToast(`Updated "${label}"`);
  };

  const handleDuplicateSlot = (slot: SavedCharacterSlot) => {
    const copyName = `${slot.name} Copy`.slice(0, 60);
    const dup: SavedCharacterSlot = {
      id: makeSlotId(),
      name: copyName,
      state: sanitizeCharacterState(slot.state),
      updatedAt: Date.now(),
    };
    setSavedSlots((prev) => [dup, ...prev]);
    showToast(`Duplicated "${slot.name}"`);
  };

  const handleDeleteSlot = (id: string) => {
    setSavedSlots((prev) => prev.filter((s) => s.id !== id));
    showToast('Removed saved character');
  };

  const handleExportActiveJson = () => {
    const posePart = state.poseSource === 'custom' ? 'custom' : state.poseSource === 'action' ? state.actionKey : state.poseKey;
    const slot: SavedCharacterSlot = {
      id: makeSlotId(),
      name: `${formatLabel(state.look)} (${formatLabel(posePart)})`,
      state: sanitizeCharacterState(state),
      updatedAt: Date.now(),
    };
    const envelope = buildPresetEnvelope('character', [slot]);
    const filename = `${sanitizeFilename(`${state.look}-${posePart}-h${state.clockHour ?? 6}`)}.json`;
    downloadTextFile(JSON.stringify(envelope, null, 2), filename, 'application/json;charset=utf-8');
    showToast('Exported active character JSON');
  };

  const handleExportCastJson = () => {
    if (savedSlots.length === 0) {
      showToast('No saved characters to export');
      return;
    }
    const envelope = buildPresetEnvelope('cast', savedSlots);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      JSON.stringify(envelope, null, 2),
      `bobblehead-cast-${stamp}.json`,
      'application/json;charset=utf-8',
    );
    showToast(`Exported ${savedSlots.length} cast preset${savedSlots.length === 1 ? '' : 's'}`);
  };

  const handleImportJsonText = (text: string) => {
    if (!text.trim()) {
      showToast('Could not read JSON file');
      return;
    }
    const existingIds = new Set(savedSlots.map((s) => s.id));
    const result = parsePresetJson(text, existingIds);
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    setSavedSlots((prev) => [...result.items, ...prev]);
    if (result.kind === 'character' && result.items.length === 1) {
      commitState(() => result.items[0].state);
      setView('stage');
      showToast(`Imported & loaded "${result.items[0].name}"`);
    } else {
      showToast(`Imported ${result.items.length} character${result.items.length === 1 ? '' : 's'}`);
    }
  };

  const handleLoadLineupMember = (member: LineupMember) => {
    commitState(() => ({
      ...sanitizeCharacterState(member.state),
      clockHour: member.clockHour,
      flip: member.flip,
      bust: false,
    }));
    setView('stage');
    showToast(`Loaded "${member.label}" onto Stage`);
  };

  const toggleGuide = (key: keyof GuideOptions) => {
    setGuides((prev) => ({...prev, [key]: !prev[key]}));
  };

  const jsxCode = useMemo(() => generateCharacterJsx(state), [state]);

  const handleCopyJsx = async () => {
    try {
      await navigator.clipboard.writeText(jsxCode);
      setCopied(true);
      showToast('Copied JSX config');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Select the JSX box to copy');
    }
  };

  const getExportBaseName = () => {
    const posePart = state.poseSource === 'custom' ? 'custom' : state.poseSource === 'action' ? state.actionKey : state.poseKey;
    const facePart = state.faceMode === 'parametric' ? state.facePreset : state.expression;
    const hour = state.clockHour ?? 6;
    const anglePart = hour !== 6 ? `-h${hour}` : '';
    return `${state.look}-${posePart}-${facePart}${anglePart}${state.bust ? '-bust' : ''}`;
  };

  const getExportBackground = (): string | null => {
    if (backdrop === 'transparent') return null;
    const opt = BACKDROP_OPTIONS.find((b) => b.id === backdrop);
    return opt?.bg ?? null;
  };

  const handleExportSvg = () => {
    if (!svgRef.current) {
      setView('stage');
      showToast('Switch to Stage to export SVG');
      return;
    }
    exportCharacterSvg(svgRef.current, {
      filename: `${getExportBaseName()}.svg`,
      bust: state.bust,
      backgroundColor: getExportBackground(),
    });
    showToast('Downloaded SVG snapshot');
  };

  const handleExportPng = async () => {
    if (!svgRef.current) {
      setView('stage');
      showToast('Switch to Stage to export PNG');
      return;
    }
    try {
      await exportCharacterPng(svgRef.current, {
        filename: `${getExportBaseName()}.png`,
        bust: state.bust,
        backgroundColor: getExportBackground(),
        scale: 2,
      });
      showToast('Downloaded 2x PNG snapshot');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'PNG export failed');
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#B7D6D0] text-[#0E0B0D]">
      {/* Top Bar: Wordmark — View Tabs — History & Export Actions */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#0E0B0D]/12 bg-[#FAF2DC] px-4 lg:gap-6 lg:px-6">
        <a
          href="#stage"
          onClick={(e) => {
            e.preventDefault();
            setView('stage');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#0E0B0D] whitespace-nowrap shrink-0"
        >
          Bobblehead Studio
        </a>

        <nav className="flex items-center gap-3.5 overflow-x-auto lg:gap-6" aria-label="Studio views">
          {NAV_VIEWS.map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'text-[#0E0B0D]' : 'text-[#0E0B0D]/55 hover:text-[#0E0B0D]'
                }`}
              >
                <span>{tab.label}</span>
                {active ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#D35230]" />
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden items-center rounded-lg border border-[#0E0B0D]/15 bg-[#FBF6E8] p-0.5 sm:flex">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!historyMeta.canUndo}
              className="rounded p-1 text-[#0E0B0D]/80 transition-colors hover:bg-[#0E0B0D]/8 hover:text-[#0E0B0D] disabled:opacity-30"
              title="Undo (Ctrl/⌘+Z)"
              aria-label="Undo"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!historyMeta.canRedo}
              className="rounded p-1 text-[#0E0B0D]/80 transition-colors hover:bg-[#0E0B0D]/8 hover:text-[#0E0B0D] disabled:opacity-30"
              title="Redo (Ctrl/⌘+Shift+Z)"
              aria-label="Redo"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleCopyJsx}
            className="hidden items-center gap-1.5 rounded-lg border border-[#0E0B0D]/15 bg-[#FBF6E8] px-3 py-1.5 text-xs font-medium text-[#0E0B0D] whitespace-nowrap transition-colors hover:border-[#0E0B0D]/35 lg:flex"
            title="Copy <Character /> JSX"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#D35230]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy JSX'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportSvg}
            className="flex items-center gap-1.5 rounded-lg border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2.5 py-1.5 text-xs font-medium text-[#0E0B0D] whitespace-nowrap transition-colors hover:border-[#0E0B0D]/35 sm:px-3"
            title="Download clean vector SVG"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">SVG</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="flex items-center gap-1.5 rounded-lg bg-[#D35230] px-3.5 py-1.5 text-xs font-semibold text-[#FAF2DC] whitespace-nowrap transition-colors hover:bg-[#BD4429]"
            title="Download 2x PNG snapshot"
          >
            <ImageDown className="h-3.5 w-3.5" />
            <span>Export PNG</span>
          </button>
          <button
            type="button"
            onClick={() => setInspectorOpen((o) => !o)}
            className={`flex items-center justify-center rounded-lg border p-1.5 transition-colors md:hidden ${
              inspectorOpen
                ? 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
                : 'border-[#0E0B0D]/15 bg-[#FBF6E8] text-[#0E0B0D]'
            }`}
            aria-label={inspectorOpen ? 'Close inspector' : 'Open inspector'}
          >
            {inspectorOpen ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Drafting Workspace */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <main className="min-w-0 flex-1 overflow-hidden">
          {view === 'stage' ? (
            <HeroStage
              state={state}
              pinnedSnapshot={pinnedSnapshot}
              onPinSnapshot={() => {
                setPinnedSnapshot(sanitizeCharacterState(state));
                showToast('Pinned Snapshot A');
              }}
              onUnpinSnapshot={() => {
                setPinnedSnapshot(null);
                showToast('Cleared Snapshot A');
              }}
              onRestorePinned={() => {
                if (!pinnedSnapshot) return;
                commitState(() => sanitizeCharacterState(pinnedSnapshot));
                showToast('Restored Snapshot A');
              }}
              onChange={(patch) => updateState(patch)}
              backdrop={backdrop}
              onBackdropChange={setBackdrop}
              guides={guides}
              onToggleGuide={toggleGuide}
              svgRef={svgRef}
            />
          ) : view === 'turnaround' ? (
            <TurnaroundSheet
              state={state}
              backdrop={backdrop}
              onSelect={updateState}
              onSelectLook={selectLook}
              onNotice={showToast}
            />
          ) : view === 'lineup' ? (
            <LineupView
              state={state}
              savedSlots={savedSlots}
              members={lineupMembers}
              backdrop={backdrop}
              onChangeMembers={setLineupMembers}
              onLoadToStage={handleLoadLineupMember}
              onNotice={showToast}
            />
          ) : view === 'cast' ? (
            <CastSheet
              state={state}
              backdrop={backdrop}
              onSelect={updateState}
              onSelectLook={selectLook}
            />
          ) : view === 'poses' ? (
            <PoseSheet
              state={state}
              backdrop={backdrop}
              onSelect={updateState}
              onSelectLook={selectLook}
            />
          ) : view === 'faces' ? (
            <FaceSheet
              state={state}
              backdrop={backdrop}
              onSelect={updateState}
              onSelectLook={selectLook}
            />
          ) : (
            <PartsSheet
              state={state}
              backdrop={backdrop}
              onSelect={updateState}
              onSelectLook={selectLook}
              onNotice={showToast}
            />
          )}
        </main>

        {/* Mobile drawer backdrop */}
        {inspectorOpen ? (
          <button
            type="button"
            aria-label="Close inspector backdrop"
            onClick={() => setInspectorOpen(false)}
            className="absolute inset-0 z-10 bg-[#0E0B0D]/25 md:hidden"
          />
        ) : null}

        {/* Inspector Sidebar */}
        <div
          className={`${
            inspectorOpen ? 'flex' : 'hidden'
          } absolute inset-y-0 right-0 z-20 w-[280px] max-w-[90vw] shadow-lg md:static md:flex md:w-[276px] md:shadow-none lg:w-[300px] xl:w-[312px]`}
        >
          <Inspector
            state={state}
            savedSlots={savedSlots}
            savedPoses={savedPoses}
            randomizeLocks={randomizeLocks}
            jsxCode={jsxCode}
            copied={copied}
            onChange={(patch) => updateState(patch)}
            onSelectLook={(look) => selectLook(look)}
            onResetLook={resetToLook}
            onToggleRandomizeLock={handleToggleRandomizeLock}
            onRandomize={handleRandomize}
            onSavePose={handleSavePose}
            onLoadPose={handleLoadPose}
            onDeletePose={handleDeletePose}
            onSaveSlot={handleSaveSlot}
            onLoadSlot={handleLoadSlot}
            onRenameSlot={handleRenameSlot}
            onOverwriteSlot={handleOverwriteSlot}
            onDuplicateSlot={handleDuplicateSlot}
            onDeleteSlot={handleDeleteSlot}
            onExportActiveJson={handleExportActiveJson}
            onExportCastJson={handleExportCastJson}
            onImportJsonText={handleImportJsonText}
            onCopyJsx={handleCopyJsx}
          />
        </div>
      </div>

      {/* Inline confirmation toast */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-[#0E0B0D] px-3.5 py-2 text-xs font-medium text-[#FAF2DC] shadow-md transition-opacity ${
            toast.action ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <span>{toast.message}</span>
          {toast.action ? (
            <button
              type="button"
              onClick={toast.action.onClick}
              className="rounded bg-[#D35230] px-2 py-0.5 text-[11px] font-semibold text-[#FAF2DC] transition-colors hover:bg-[#BD4429]"
            >
              {toast.action.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
