import {useState, type FC} from 'react';
import {BookmarkPlus, FlipHorizontal2, RotateCcw, Trash2} from 'lucide-react';
import {POSES, type Pose} from '../../kit/poses';
import {POSE_JOINT_FIELDS, mirrorPose, type PoseJointKey} from '../features';
import {formatLabel, type CharacterState, type SavedPoseSlot} from '../types';

type PoseEditorSectionProps = {
  state: CharacterState;
  savedPoses: SavedPoseSlot[];
  onUpdateCustomPose: (pose: Pose) => void;
  onResetFromPreset: () => void;
  onSavePose: (name: string, pose: Pose) => void;
  onLoadPose: (slot: SavedPoseSlot) => void;
  onDeletePose: (id: string) => void;
};

const GROUPS: readonly {id: 'core' | 'arms' | 'legs' | 'feel'; label: string}[] = [
  {id: 'core', label: 'Torso / Head'},
  {id: 'arms', label: 'Arms'},
  {id: 'legs', label: 'Legs'},
  {id: 'feel', label: 'Bounce'},
];

export const PoseEditorSection: FC<PoseEditorSectionProps> = ({
  state,
  savedPoses,
  onUpdateCustomPose,
  onResetFromPreset,
  onSavePose,
  onLoadPose,
  onDeletePose,
}) => {
  const [group, setGroup] = useState<'core' | 'arms' | 'legs' | 'feel'>('arms');
  const [poseName, setPoseName] = useState('');

  const activePose: Pose = state.customPose ?? POSES[state.poseKey] ?? POSES.stand;
  const visibleFields = POSE_JOINT_FIELDS.filter((f) => f.group === group);

  const handleField = (key: PoseJointKey, value: number) => {
    onUpdateCustomPose({...activePose, [key]: value});
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const label = poseName.trim() || `Pose ${savedPoses.length + 1}`;
    onSavePose(label, activePose);
    setPoseName('');
  };

  return (
    <div className="space-y-3">
      {/* Quick actions */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onUpdateCustomPose(mirrorPose(activePose))}
          className="flex flex-1 items-center justify-center gap-1 rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2 py-1.5 text-[11px] font-medium text-[#0E0B0D] transition-colors hover:border-[#D35230] hover:text-[#D35230]"
          title="Mirror left and right joint angles"
        >
          <FlipHorizontal2 className="h-3.5 w-3.5" />
          <span>Mirror L/R</span>
        </button>
        <button
          type="button"
          onClick={onResetFromPreset}
          className="flex flex-1 items-center justify-center gap-1 rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2 py-1.5 text-[11px] font-medium text-[#0E0B0D] transition-colors hover:border-[#0E0B0D]"
          title={`Copy joint angles from ${formatLabel(state.poseKey)}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>From {formatLabel(state.poseKey)}</span>
        </button>
      </div>

      {/* Group selector */}
      <div className="grid grid-cols-4 gap-1 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] p-0.5 text-[10px]">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGroup(g.id)}
            className={`rounded px-1 py-1 font-medium whitespace-nowrap transition-colors ${
              group === g.id ? 'bg-[#0E0B0D] text-[#FAF2DC]' : 'text-[#0E0B0D]/65 hover:text-[#0E0B0D]'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Joint sliders */}
      <div className="space-y-2.5">
        {visibleFields.map((field) => {
          const val = Number(activePose[field.key] ?? 0);
          return (
            <div key={field.key}>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <label htmlFor={`joint-${field.key}`} className="font-medium text-[#4E3432]">
                  {field.label}
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono tabular-nums text-[#0E0B0D]/75">
                    {field.step < 1 ? val.toFixed(2) : Math.round(val)}
                    {field.unit}
                  </span>
                  {Math.abs(val) > 0.001 ? (
                    <button
                      type="button"
                      onClick={() => handleField(field.key, 0)}
                      className="text-[10px] text-[#D35230] hover:underline"
                    >
                      0
                    </button>
                  ) : null}
                </div>
              </div>
              <input
                id={`joint-${field.key}`}
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={val}
                onChange={(e) => handleField(field.key, parseFloat(e.target.value))}
                className="studio-range w-full"
              />
            </div>
          );
        })}
      </div>

      {/* Save custom pose */}
      <form onSubmit={handleSave} className="flex items-center gap-1.5 border-t border-[#0E0B0D]/10 pt-2.5">
        <input
          type="text"
          value={poseName}
          onChange={(e) => setPoseName(e.target.value)}
          placeholder="Save pose name..."
          aria-label="Custom pose name"
          className="min-w-0 flex-1 rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2 py-1 text-[11px] text-[#0E0B0D] outline-none placeholder:text-[#0E0B0D]/40 focus:border-[#D35230]"
        />
        <button
          type="submit"
          className="flex shrink-0 items-center gap-1 rounded-md border border-[#0E0B0D] bg-[#0E0B0D] px-2 py-1 text-[11px] font-medium text-[#FAF2DC] transition-colors hover:border-[#D35230] hover:bg-[#D35230]"
          title="Save custom pose locally"
        >
          <BookmarkPlus className="h-3 w-3" />
          <span>Save</span>
        </button>
      </form>

      {savedPoses.length > 0 ? (
        <div className="studio-scroll max-h-28 space-y-1 overflow-y-auto">
          {savedPoses.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center gap-1 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] px-2 py-1"
            >
              <button
                type="button"
                onClick={() => onLoadPose(slot)}
                className="min-w-0 flex-1 truncate text-left text-[11px] font-medium text-[#0E0B0D] hover:text-[#D35230]"
                title={`Apply ${slot.name}`}
              >
                {slot.name}
              </button>
              <button
                type="button"
                onClick={() => onDeletePose(slot.id)}
                className="rounded p-0.5 text-[#0E0B0D]/45 hover:bg-[#0E0B0D]/10 hover:text-[#D35230]"
                aria-label={`Delete pose ${slot.name}`}
                title={`Delete ${slot.name}`}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
