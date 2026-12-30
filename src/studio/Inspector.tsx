import {type FC} from 'react';
import {Check, Copy, Glasses as GlassesIcon, RotateCcw} from 'lucide-react';
import {LOOKS, type LookName} from '../kit/looks';
import {SKINS} from '../kit/character/shading';
import {getAngleSpec} from '../kit/character/angle';
import {POSES, type Pose} from '../kit/poses';
import {DEFAULT_TORSO_D_STRENGTH} from '../kit/character/Torso';
import {
  COLOR_PALETTES,
  applyPalettePatch,
  type RandomizeCategory,
  type RandomizeLocks,
} from './features';
import {ClockDialControl, FaceJoystick} from './inspector/AngleControls';
import {ColorSwatchRow, OptionButton, Section, SwatchButton} from './inspector/controls';
import {PoseEditorSection} from './inspector/PoseEditorSection';
import {RandomizeControls} from './inspector/RandomizeControls';
import {SavedCastSection} from './inspector/SavedCastSection';
import {SkeletonSection} from './inspector/SkeletonSection';
import {TorsoShapeSection} from './inspector/TorsoShapeSection';
import {
  ACCENT_SWATCHES,
  ACTION_NAMES,
  BEARD_STYLES,
  BODY_SIZE_NAMES,
  BROW_DESIGNS,
  EXPRESSION_NAMES,
  EYE_DESIGNS,
  EYEWEAR_STYLES,
  FACE_NAMES,
  FACE_STYLE_NAMES,
  FACE_STYLE_PRESETS,
  GARMENT_SWATCHES,
  HAIR_STYLES,
  HAIR_SWATCHES,
  HAT_STYLES,
  HAT_SWATCHES,
  LIP_DESIGNS,
  LOOK_NAMES,
  MOUTH_SHAPES,
  NECK_ACCESSORIES,
  OUTFIT_STYLES,
  POSE_NAMES,
  PROP_NAMES,
  SKIN_NAMES,
  deriveGarmentTones,
  formatLabel,
  resolvePose,
  type ArmFrontMode,
  type CharacterState,
  type SavedCharacterSlot,
  type SavedPoseSlot,
} from './types';

type InspectorProps = {
  state: CharacterState;
  savedSlots: SavedCharacterSlot[];
  savedPoses: SavedPoseSlot[];
  randomizeLocks: RandomizeLocks;
  jsxCode: string;
  copied: boolean;
  onChange: (patch: Partial<CharacterState>) => void;
  onSelectLook: (look: LookName) => void;
  onResetLook: () => void;
  onToggleRandomizeLock: (key: RandomizeCategory) => void;
  onRandomize: () => void;
  onSavePose: (name: string, pose: Pose) => void;
  onLoadPose: (slot: SavedPoseSlot) => void;
  onDeletePose: (id: string) => void;
  onSaveSlot: (name: string) => void;
  onLoadSlot: (slot: SavedCharacterSlot) => void;
  onRenameSlot: (id: string, name: string) => void;
  onOverwriteSlot: (id: string) => void;
  onDuplicateSlot: (slot: SavedCharacterSlot) => void;
  onDeleteSlot: (id: string) => void;
  onExportActiveJson: () => void;
  onExportCastJson: () => void;
  onImportJsonText: (text: string) => void;
  onCopyJsx: () => void;
};

export const Inspector: FC<InspectorProps> = ({
  state,
  savedSlots,
  savedPoses,
  randomizeLocks,
  jsxCode,
  copied,
  onChange,
  onSelectLook,
  onResetLook,
  onToggleRandomizeLock,
  onRandomize,
  onSavePose,
  onLoadPose,
  onDeletePose,
  onSaveSlot,
  onLoadSlot,
  onRenameSlot,
  onOverwriteSlot,
  onDuplicateSlot,
  onDeleteSlot,
  onExportActiveJson,
  onExportCastJson,
  onImportJsonText,
  onCopyJsx,
}) => {
  const showAccent =
    state.outfit === 'blazer' ||
    state.outfit === 'polo' ||
    state.outfit === 'flannel' ||
    state.outfit === 'zipJacket' ||
    state.outfit === 'dress' ||
    state.outfit === 'zhongshan';

  const activeFacePreset =
    FACE_STYLE_PRESETS[state.faceStyle ?? 'classic'] ?? FACE_STYLE_PRESETS.classic;

  const activeAngle = getAngleSpec(state.clockHour ?? 6);
  const isFaceXLocked = activeAngle.profile !== 0;
  const globalDStrength =
    typeof state.torsoDStrength === 'number' && Number.isFinite(state.torsoDStrength)
      ? Math.max(0, Math.min(1.6, state.torsoDStrength))
      : DEFAULT_TORSO_D_STRENGTH;
  const dStrengthDirty = Math.abs(globalDStrength - DEFAULT_TORSO_D_STRENGTH) >= 0.01;

  return (
    <aside className="studio-scroll flex h-full w-full flex-col overflow-y-auto border-l border-[#0E0B0D]/12 bg-[#FAF2DC] lg:w-[312px] lg:shrink-0">
      {/* Saved Characters & JSON Preset I/O */}
      <SavedCastSection
        state={state}
        savedSlots={savedSlots}
        onSaveSlot={onSaveSlot}
        onLoadSlot={onLoadSlot}
        onRenameSlot={onRenameSlot}
        onOverwriteSlot={onOverwriteSlot}
        onDuplicateSlot={onDuplicateSlot}
        onDeleteSlot={onDeleteSlot}
        onExportActiveJson={onExportActiveJson}
        onExportCastJson={onExportCastJson}
        onImportJsonText={onImportJsonText}
      />

      {/* Smart Randomize with Locks */}
      <RandomizeControls
        locks={randomizeLocks}
        onToggleLock={onToggleRandomizeLock}
        onRandomize={onRandomize}
      />

      {/* House Look */}
      <Section
        title="Look Preset"
        right={
          <button
            type="button"
            onClick={onResetLook}
            className="flex items-center gap-1 text-[11px] font-medium text-[#4E3432] transition-colors hover:text-[#D35230]"
            title="Reset part overrides to selected look"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        }
      >
        <div className="grid grid-cols-3 gap-1.5">
          {LOOK_NAMES.map((name) => {
            const lk = LOOKS[name];
            const active = state.look === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => onSelectLook(name)}
                className={`flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
                    : 'border-[#0E0B0D]/12 bg-[#FBF6E8] text-[#0E0B0D]/80 hover:border-[#0E0B0D]/30'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#0E0B0D]/20"
                  style={{backgroundColor: lk.garment}}
                />
                <span className="truncate">{formatLabel(name)}</span>
              </button>
            );
          })}
        </div>
      </Section>

      {/* Body Size & Proportions */}
      <Section title="Body Size">
        <div className="grid grid-cols-4 gap-1.5">
          {BODY_SIZE_NAMES.map((prop) => (
            <OptionButton
              key={prop}
              active={state.proportions === prop}
              onClick={() => onChange({proportions: prop})}
            >
              {formatLabel(prop)}
            </OptionButton>
          ))}
        </div>

        <div className="mt-3.5">
          <ClockDialControl
            clockHour={state.clockHour ?? 6}
            flip={state.flip}
            armFront={state.armFront}
            onChange={onChange}
          />
        </div>
      </Section>

      {/* Standalone Global Turn D-Shape Meter */}
      <Section
        title="Turn D-Shape"
        right={
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] tabular-nums text-[#0E0B0D]/75">
              {globalDStrength.toFixed(2)}×
            </span>
            {dStrengthDirty ? (
              <button
                type="button"
                onClick={() => onChange({torsoDStrength: DEFAULT_TORSO_D_STRENGTH})}
                className="flex items-center gap-1 text-[11px] font-medium text-[#D35230] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>
        }
      >
        <input
          id="torso-dStrength-global"
          aria-label="Turn D-Shape"
          type="range"
          min={0}
          max={1.6}
          step={0.02}
          value={globalDStrength}
          onChange={(e) => onChange({torsoDStrength: parseFloat(e.target.value)})}
          className="studio-range w-full"
        />
        <div className="mt-1.5 flex justify-between text-[10px] text-[#4E3432]/70">
          <span>0.00× Flat</span>
          <span>0.10× Default</span>
          <span>1.60× Strong</span>
        </div>
        <p className="mt-1.5 text-[10px] leading-snug text-[#4E3432]/65">
          Applies to every body shape independently of all other sliders.
        </p>
      </Section>

      {/* Live Torso Shape Controls + Mark & Named Shapes */}
      <TorsoShapeSection state={state} onChange={onChange} />

      {/* Direct Skeleton Rig Controls */}
      <SkeletonSection state={state} onChange={onChange} />

      {/* Pose & Action */}
      <Section
        title="Pose"
        right={
          <div className="flex rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] p-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => onChange({poseSource: 'pose'})}
              className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                state.poseSource === 'pose' ? 'bg-[#0E0B0D] text-[#FAF2DC]' : 'text-[#0E0B0D]/65'
              }`}
            >
              Core
            </button>
            <button
              type="button"
              onClick={() => onChange({poseSource: 'action'})}
              className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                state.poseSource === 'action' ? 'bg-[#0E0B0D] text-[#FAF2DC]' : 'text-[#0E0B0D]/65'
              }`}
            >
              Actions
            </button>
            <button
              type="button"
              onClick={() =>
                onChange({
                  poseSource: 'custom',
                  customPose: state.customPose ?? {...resolvePose(state, 0)},
                })
              }
              className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                state.poseSource === 'custom' ? 'bg-[#D35230] text-[#FAF2DC]' : 'text-[#0E0B0D]/65'
              }`}
            >
              Custom
            </button>
          </div>
        }
      >
        {state.poseSource === 'pose' ? (
          <div className="grid grid-cols-3 gap-1.5">
            {POSE_NAMES.map((key) => (
              <OptionButton
                key={key}
                active={state.poseKey === key}
                onClick={() => onChange({poseSource: 'pose', poseKey: key})}
              >
                {formatLabel(key)}
              </OptionButton>
            ))}
          </div>
        ) : state.poseSource === 'action' ? (
          <select
            aria-label="Action pose snapshot"
            value={state.actionKey}
            onChange={(e) => onChange({poseSource: 'action', actionKey: e.target.value as CharacterState['actionKey']})}
            className="w-full rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2.5 py-2 text-xs font-medium text-[#0E0B0D] outline-none focus:border-[#D35230]"
          >
            {ACTION_NAMES.map((key) => (
              <option key={key} value={key}>
                {formatLabel(key)}
              </option>
            ))}
          </select>
        ) : (
          <PoseEditorSection
            state={state}
            savedPoses={savedPoses}
            onUpdateCustomPose={(pose) => onChange({poseSource: 'custom', customPose: pose})}
            onResetFromPreset={() =>
              onChange({
                poseSource: 'custom',
                customPose: {...(POSES[state.poseKey] ?? POSES.stand)},
              })
            }
            onSavePose={onSavePose}
            onLoadPose={onLoadPose}
            onDeletePose={onDeletePose}
          />
        )}
      </Section>

      {/* Face & Turn */}
      <Section
        title="Face & Head Turn"
        right={
          <div className="flex rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => onChange({faceMode: 'authored'})}
              className={`rounded px-2 py-0.5 font-medium transition-colors ${
                state.faceMode === 'authored' ? 'bg-[#0E0B0D] text-[#FAF2DC]' : 'text-[#0E0B0D]/65'
              }`}
            >
              House
            </button>
            <button
              type="button"
              onClick={() => onChange({faceMode: 'parametric'})}
              className={`rounded px-2 py-0.5 font-medium transition-colors ${
                state.faceMode === 'parametric' ? 'bg-[#0E0B0D] text-[#FAF2DC]' : 'text-[#0E0B0D]/65'
              }`}
            >
              Parametric
            </button>
          </div>
        }
      >
        <div className="mb-3 space-y-2.5">
          <div>
            <div className="mb-1.5 text-[11px] font-medium text-[#4E3432]">Face Style Preset</div>
            <div className="grid grid-cols-5 gap-1">
              {FACE_STYLE_NAMES.map((style) => (
                <OptionButton
                  key={style}
                  active={(state.faceStyle ?? 'classic') === style}
                  onClick={() => onChange({faceStyle: style, ...FACE_STYLE_PRESETS[style]})}
                  className="truncate px-1 text-[10px]"
                >
                  {formatLabel(style)}
                </OptionButton>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <div>
              <label htmlFor="eye-design-select" className="mb-1 block text-[10px] font-medium text-[#4E3432]">
                Eyes
              </label>
              <select
                id="eye-design-select"
                value={state.eyeDesign ?? activeFacePreset.eyeDesign}
                onChange={(e) => onChange({eyeDesign: e.target.value as CharacterState['eyeDesign']})}
                className="w-full rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-1.5 py-1.5 text-[11px] font-medium text-[#0E0B0D] outline-none focus:border-[#D35230]"
              >
                {EYE_DESIGNS.map((opt) => (
                  <option key={opt} value={opt}>
                    {formatLabel(opt)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="brow-design-select" className="mb-1 block text-[10px] font-medium text-[#4E3432]">
                Eyebrows
              </label>
              <select
                id="brow-design-select"
                value={state.browDesign ?? activeFacePreset.browDesign}
                onChange={(e) => onChange({browDesign: e.target.value as CharacterState['browDesign']})}
                className="w-full rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-1.5 py-1.5 text-[11px] font-medium text-[#0E0B0D] outline-none focus:border-[#D35230]"
              >
                {BROW_DESIGNS.map((opt) => (
                  <option key={opt} value={opt}>
                    {formatLabel(opt)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="lip-design-select" className="mb-1 block text-[10px] font-medium text-[#4E3432]">
                Lips
              </label>
              <select
                id="lip-design-select"
                value={state.lipDesign ?? activeFacePreset.lipDesign}
                onChange={(e) => onChange({lipDesign: e.target.value as CharacterState['lipDesign']})}
                className="w-full rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-1.5 py-1.5 text-[11px] font-medium text-[#0E0B0D] outline-none focus:border-[#D35230]"
              >
                {LIP_DESIGNS.map((opt) => (
                  <option key={opt} value={opt}>
                    {formatLabel(opt)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {state.faceMode === 'authored' ? (
          <div className="grid grid-cols-4 gap-1.5">
            {EXPRESSION_NAMES.map((expr) => (
              <OptionButton
                key={expr}
                active={state.expression === expr}
                onClick={() => onChange({faceMode: 'authored', expression: expr})}
                className="truncate px-1.5 text-[11px]"
              >
                {formatLabel(expr)}
              </OptionButton>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            <select
              aria-label="Parametric face preset"
              value={state.facePreset}
              onChange={(e) =>
                onChange({faceMode: 'parametric', facePreset: e.target.value as CharacterState['facePreset']})
              }
              className="w-full rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2.5 py-2 text-xs font-medium text-[#0E0B0D] outline-none focus:border-[#D35230]"
            >
              {FACE_NAMES.map((key) => (
                <option key={key} value={key}>
                  {formatLabel(key)}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <label htmlFor="mouth-override" className="shrink-0 text-[11px] font-medium text-[#4E3432]">
                Mouth
              </label>
              <select
                id="mouth-override"
                value={state.mouthOverride}
                onChange={(e) =>
                  onChange({mouthOverride: e.target.value as CharacterState['mouthOverride']})
                }
                className="flex-1 rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2 py-1.5 text-xs font-medium text-[#0E0B0D] outline-none focus:border-[#D35230]"
              >
                <option value="auto">Preset Default</option>
                {MOUTH_SHAPES.map((m) => (
                  <option key={m} value={m}>
                    {formatLabel(m)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="mt-3.5">
          <FaceJoystick
            x={state.turn}
            y={state.turnY ?? 0}
            squeeze={state.faceSqueeze ?? 1}
            clockHour={state.clockHour ?? 6}
            onMove={(nx, ny) => {
              if (isFaceXLocked) {
                onChange({turnY: ny});
              } else {
                onChange({turn: nx, turnY: ny});
              }
            }}
            onReset={() => (isFaceXLocked ? onChange({turnY: 0}) : onChange({turn: 0, turnY: 0}))}
            onJumpFront={() =>
              onChange({clockHour: 6, torsoTurn: 'neutral', backView: false, turn: 0, turnY: 0})
            }
          />
        </div>

        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <label htmlFor="squeeze-slider" className="font-medium text-[#4E3432]">
              Perspective Squeeze
            </label>
            <div className="flex items-center gap-2">
              <span className="font-mono tabular-nums text-[#0E0B0D]/75">
                {(state.faceSqueeze ?? 1).toFixed(2)}×
              </span>
              {Math.abs((state.faceSqueeze ?? 1) - 1) > 0.01 ? (
                <button
                  type="button"
                  onClick={() => onChange({faceSqueeze: 1})}
                  className="text-[11px] text-[#D35230] hover:underline"
                >
                  Reset
                </button>
              ) : null}
            </div>
          </div>
          <input
            id="squeeze-slider"
            type="range"
            min={0}
            max={1.6}
            step={0.05}
            value={state.faceSqueeze ?? 1}
            onChange={(e) => onChange({faceSqueeze: parseFloat(e.target.value)})}
            className="studio-range w-full"
          />
          <div className="mt-1 flex justify-between text-[10px] text-[#4E3432]/70">
            <span>Flat</span>
            <span>Natural</span>
            <span>Squashy</span>
          </div>
        </div>

        <div className="mt-3.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[#4E3432]">
            <span>Wrinkles (Elder Face)</span>
            <span className="text-[10px] text-[#4E3432]/75">
              {(['None', 'Light', 'Moderate', 'Heavy'] as const)[state.wrinkled ?? 0]}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {([
              {level: 0, label: 'None'},
              {level: 1, label: 'Light'},
              {level: 2, label: 'Moderate'},
              {level: 3, label: 'Heavy'},
            ] as const).map(({level, label}) => (
              <OptionButton
                key={level}
                active={(state.wrinkled ?? 0) === level}
                onClick={() => onChange({wrinkled: level})}
              >
                {label}
              </OptionButton>
            ))}
          </div>
        </div>
      </Section>

      {/* Skin Tone */}
      <Section
        title="Skin Tone"
        right={<span className="text-[11px] text-[#4E3432]">{formatLabel(state.skinTone)}</span>}
      >
        <div className="flex flex-wrap gap-2">
          {SKIN_NAMES.map((skin) => (
            <SwatchButton
              key={skin}
              hex={SKINS[skin]}
              label={formatLabel(skin)}
              active={state.skinTone === skin}
              onClick={() => onChange({skinTone: skin})}
            />
          ))}
        </div>
      </Section>

      {/* Hair */}
      <Section title="Hair">
        <div className="grid grid-cols-3 gap-1.5">
          {HAIR_STYLES.map((hair) => (
            <OptionButton
              key={hair}
              active={state.hair === hair}
              onClick={() => onChange({hair})}
              className="px-1.5 text-[11px]"
            >
              {formatLabel(hair)}
            </OptionButton>
          ))}
        </div>
        {state.hair !== 'none' ? (
          <ColorSwatchRow
            label="Hair"
            value={state.hairColor}
            swatches={HAIR_SWATCHES}
            onSelectSwatch={(sw) => onChange({hairColor: sw.value})}
            onPickHex={(hex) => onChange({hairColor: hex})}
          />
        ) : null}
      </Section>

      {/* Beard */}
      <Section title="Beard">
        <div className="grid grid-cols-5 gap-1">
          {BEARD_STYLES.map((beard) => (
            <OptionButton
              key={beard}
              active={(state.beard ?? 'none') === beard}
              onClick={() => onChange({beard})}
              className="px-1 text-[11px]"
            >
              {formatLabel(beard)}
            </OptionButton>
          ))}
        </div>
        {state.beard !== 'none' ? (
          <div className="mt-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-[#4E3432]">Beard Color</span>
              {state.beardColor !== 'auto' ? (
                <button
                  type="button"
                  onClick={() => onChange({beardColor: 'auto'})}
                  className="text-[10px] font-medium text-[#D35230] hover:underline"
                >
                  Match hair
                </button>
              ) : (
                <span className="text-[10px] text-[#4E3432]/65">Matching hair</span>
              )}
            </div>
            <ColorSwatchRow
              label="Beard"
              value={state.beardColor !== 'auto' ? state.beardColor : state.hairColor}
              swatches={HAIR_SWATCHES}
              onSelectSwatch={(sw) => onChange({beardColor: sw.value})}
              onPickHex={(hex) => onChange({beardColor: hex})}
            />
          </div>
        ) : null}
      </Section>

      {/* Hat & Headgear */}
      <Section title="Hats">
        <div className="grid grid-cols-4 gap-1.5">
          {HAT_STYLES.map((hat) => (
            <OptionButton
              key={hat}
              active={state.hat === hat}
              onClick={() => onChange({hat})}
              className="px-1 text-[11px]"
            >
              {formatLabel(hat)}
            </OptionButton>
          ))}
        </div>
        {state.hat !== 'none' && state.hat !== 'straw' ? (
          <ColorSwatchRow
            label="Hat"
            value={state.hatColor}
            swatches={HAT_SWATCHES}
            onSelectSwatch={(sw) => onChange({hatColor: sw.value})}
            onPickHex={(hex) => onChange({hatColor: hex})}
          />
        ) : null}
      </Section>

      {/* Eyewear */}
      <Section title="Eyewear" right={<GlassesIcon className="h-3.5 w-3.5 text-[#4E3432]" />}>
        <div className="grid grid-cols-5 gap-1">
          {EYEWEAR_STYLES.map((eye) => (
            <OptionButton
              key={eye}
              active={state.eyewear === eye}
              onClick={() => onChange({eyewear: eye, glasses: eye !== 'none'})}
              className="px-1 text-[11px]"
            >
              {formatLabel(eye)}
            </OptionButton>
          ))}
        </div>
      </Section>

      {/* Neck & Head Accessories */}
      <Section title="Accessories">
        <div className="grid grid-cols-3 gap-1.5">
          {NECK_ACCESSORIES.map((acc) => (
            <OptionButton
              key={acc}
              active={state.neck === acc}
              onClick={() => onChange({neck: acc})}
              className="px-1.5 text-[11px]"
            >
              {formatLabel(acc)}
            </OptionButton>
          ))}
        </div>
        {state.neck !== 'none' && state.neck !== 'necklace' ? (
          <ColorSwatchRow
            label="Accessory"
            value={state.neckColor}
            swatches={HAT_SWATCHES}
            onSelectSwatch={(sw) => onChange({neckColor: sw.value})}
            onPickHex={(hex) => onChange({neckColor: hex})}
          />
        ) : null}
      </Section>

      {/* Outfit & Colors */}
      <Section title="Outfit">
        <div className="grid grid-cols-4 gap-1.5">
          {OUTFIT_STYLES.map((outfit) => (
            <OptionButton
              key={outfit}
              active={state.outfit === outfit}
              onClick={() => onChange({outfit})}
            >
              {formatLabel(outfit)}
            </OptionButton>
          ))}
        </div>
        <ColorSwatchRow
          label="Garment"
          value={state.garment}
          swatches={GARMENT_SWATCHES}
          onSelectSwatch={(sw) => {
            if (sw.dark && sw.light) {
              onChange({garment: sw.value, garmentDark: sw.dark, garmentLight: sw.light});
            } else {
              const derived = deriveGarmentTones(sw.value);
              onChange({garment: derived.base, garmentDark: derived.dark, garmentLight: derived.light});
            }
          }}
          onPickHex={(hex) => {
            const derived = deriveGarmentTones(hex);
            onChange({garment: derived.base, garmentDark: derived.dark, garmentLight: derived.light});
          }}
        />

        {showAccent ? (
          <div className="mt-3">
            <div className="text-[11px] font-medium text-[#4E3432]">
              {state.outfit === 'blazer'
                ? 'Pocket Square & Buttons'
                : state.outfit === 'polo'
                  ? 'Collar Trim'
                  : state.outfit === 'flannel'
                    ? 'Plaid Stripe'
                    : state.outfit === 'zipJacket'
                      ? 'Collar Stripe'
                      : state.outfit === 'dress'
                        ? 'Belt Sash'
                        : state.outfit === 'zhongshan'
                          ? 'Buttons & Trim'
                          : 'Accent'}
            </div>
            <ColorSwatchRow
              label="Accent"
              value={state.accent}
              swatches={ACCENT_SWATCHES}
              onSelectSwatch={(sw) => onChange({accent: sw.value})}
              onPickHex={(hex) => onChange({accent: hex})}
            />
          </div>
        ) : null}

        {/* Curated Palette Swaps */}
        <div className="mt-3 border-t border-[#0E0B0D]/8 pt-3">
          <div className="mb-1.5 text-[11px] font-medium text-[#4E3432]">Quick Palettes</div>
          <div className="grid grid-cols-4 gap-1.5">
            {COLOR_PALETTES.map((pal) => (
              <button
                key={pal.id}
                type="button"
                onClick={() => onChange(applyPalettePatch(pal))}
                className="flex flex-col items-center gap-1 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] px-1 py-1.5 transition-colors hover:border-[#D35230]"
                title={`Apply ${pal.label} palette`}
              >
                <span className="flex items-center gap-0.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-[#0E0B0D]/15" style={{backgroundColor: pal.garment}} />
                  <span className="h-2.5 w-2.5 rounded-full border border-[#0E0B0D]/15" style={{backgroundColor: pal.accent}} />
                  <span className="h-2.5 w-2.5 rounded-full border border-[#0E0B0D]/15" style={{backgroundColor: pal.neckColor}} />
                </span>
                <span className="truncate text-[9px] font-medium text-[#4E3432]">{pal.label}</span>
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* Hand Prop & Arm Layering */}
      <Section title="Hand Prop">
        <div className="grid grid-cols-5 gap-1">
          {PROP_NAMES.map((prop) => (
            <OptionButton
              key={prop}
              active={state.prop === prop}
              onClick={() => onChange({prop})}
              className="px-1 text-[11px]"
            >
              {formatLabel(prop)}
            </OptionButton>
          ))}
        </div>
        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-medium text-[#4E3432]">Arm Layering</span>
            {state.armFront !== 'auto' ? (
              <button
                type="button"
                onClick={() => onChange({armFront: 'auto'})}
                className="font-medium text-[#D35230] hover:underline"
              >
                Override ({state.armFront}) · Reset
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              ['auto', 'Auto'],
              ['none', 'Back'],
              ['both', 'Front'],
            ] as [ArmFrontMode, string][]).map(([val, label]) => (
              <OptionButton
                key={val}
                active={state.armFront === val}
                onClick={() => onChange({armFront: val})}
              >
                {label}
              </OptionButton>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            {([
              ['left', 'Left Front'],
              ['right', 'Right Front'],
            ] as [ArmFrontMode, string][]).map(([val, label]) => (
              <OptionButton
                key={val}
                active={state.armFront === val}
                onClick={() => onChange({armFront: val})}
                className="text-[11px]"
              >
                {label}
              </OptionButton>
            ))}
          </div>
        </div>
      </Section>

      {/* Live JSX Config */}
      <div className="px-4 py-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[#0E0B0D]">Character JSX</h3>
          <button
            type="button"
            onClick={onCopyJsx}
            className="flex items-center gap-1 text-[11px] font-medium text-[#D35230] hover:underline"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre className="studio-scroll max-h-40 overflow-x-auto rounded-lg border border-[#0E0B0D]/12 bg-[#0E0B0D] p-3 font-mono text-[11px] leading-relaxed text-[#FAF2DC]">
          <code>{jsxCode}</code>
        </pre>
      </div>
    </aside>
  );
};
