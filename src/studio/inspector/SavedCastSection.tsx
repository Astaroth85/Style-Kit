import {useRef, useState, type FC} from 'react';
import {
  BookmarkPlus,
  Check,
  CopyPlus,
  Download,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {formatLabel, type CharacterState, type SavedCharacterSlot} from '../types';
import {Section} from './controls';

type SavedCastSectionProps = {
  state: CharacterState;
  savedSlots: SavedCharacterSlot[];
  onSaveSlot: (name: string) => void;
  onLoadSlot: (slot: SavedCharacterSlot) => void;
  onRenameSlot: (id: string, name: string) => void;
  onOverwriteSlot: (id: string) => void;
  onDuplicateSlot: (slot: SavedCharacterSlot) => void;
  onDeleteSlot: (id: string) => void;
  onExportActiveJson: () => void;
  onExportCastJson: () => void;
  onImportJsonText: (text: string) => void;
};

export const SavedCastSection: FC<SavedCastSectionProps> = ({
  state,
  savedSlots,
  onSaveSlot,
  onLoadSlot,
  onRenameSlot,
  onOverwriteSlot,
  onDuplicateSlot,
  onDeleteSlot,
  onExportActiveJson,
  onExportCastJson,
  onImportJsonText,
}) => {
  const [slotName, setSlotName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const label = slotName.trim() || `${formatLabel(state.look)} ${savedSlots.length + 1}`;
    onSaveSlot(label);
    setSlotName('');
  };

  const commitRename = (id: string) => {
    const clean = editDraft.trim();
    if (clean) onRenameSlot(id, clean);
    setEditingId(null);
    setEditDraft('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      onImportJsonText(text);
    } catch {
      onImportJsonText('');
    }
  };

  return (
    <Section
      title="Saved Cast"
      right={<span className="font-mono text-[10px] opacity-55">{savedSlots.length}</span>}
    >
      <form onSubmit={handleSave} className="flex items-center gap-1.5">
        <input
          type="text"
          value={slotName}
          onChange={(e) => setSlotName(e.target.value)}
          placeholder="Name character..."
          aria-label="Character slot name"
          className="min-w-0 flex-1 rounded-md border border-[#0E0B0D]/15 bg-[#FBF6E8] px-2 py-1.5 text-xs text-[#0E0B0D] outline-none placeholder:text-[#0E0B0D]/40 focus:border-[#D35230]"
        />
        <button
          type="submit"
          className="flex shrink-0 items-center gap-1 rounded-md border border-[#0E0B0D] bg-[#0E0B0D] px-2.5 py-1.5 text-[11px] font-medium text-[#FAF2DC] transition-colors hover:border-[#D35230] hover:bg-[#D35230]"
          title="Save current character"
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
          <span>Save</span>
        </button>
      </form>

      {/* JSON Preset Export / Import controls */}
      <div className="mt-2 grid grid-cols-3 gap-1">
        <button
          type="button"
          onClick={onExportActiveJson}
          className="flex items-center justify-center gap-1 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] px-1.5 py-1 text-[10px] font-medium text-[#0E0B0D]/80 transition-colors hover:border-[#0E0B0D]/35 hover:text-[#0E0B0D]"
          title="Download active character as JSON"
        >
          <Download className="h-3 w-3 shrink-0" />
          <span>Active</span>
        </button>
        <button
          type="button"
          onClick={onExportCastJson}
          disabled={savedSlots.length === 0}
          className="flex items-center justify-center gap-1 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] px-1.5 py-1 text-[10px] font-medium text-[#0E0B0D]/80 transition-colors hover:border-[#0E0B0D]/35 hover:text-[#0E0B0D] disabled:cursor-not-allowed disabled:opacity-40"
          title="Download full saved cast as JSON"
        >
          <Download className="h-3 w-3 shrink-0" />
          <span>Cast</span>
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center justify-center gap-1 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] px-1.5 py-1 text-[10px] font-medium text-[#D35230] transition-colors hover:border-[#D35230]"
          title="Import character or cast JSON file"
        >
          <Upload className="h-3 w-3 shrink-0" />
          <span>Import</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Import preset JSON file"
        />
      </div>

      {savedSlots.length > 0 ? (
        <div className="studio-scroll mt-2.5 max-h-40 space-y-1 overflow-y-auto">
          {savedSlots.map((slot) => {
            const isEditing = editingId === slot.id;
            const isConfirmingDelete = confirmDeleteId === slot.id;
            return (
              <div
                key={slot.id}
                className="flex items-center gap-1 rounded-md border border-[#0E0B0D]/12 bg-[#FBF6E8] px-2 py-1"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#0E0B0D]/20"
                  style={{backgroundColor: slot.state.garment}}
                />
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitRename(slot.id);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-1"
                  >
                    <input
                      type="text"
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      autoFocus
                      aria-label="Rename character"
                      className="min-w-0 flex-1 rounded border border-[#D35230] bg-[#FAF2DC] px-1 py-0.5 text-xs outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Confirm rename"
                      className="rounded p-0.5 text-[#D35230] hover:bg-[#0E0B0D]/10"
                    >
                      <Check className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancel rename"
                      className="rounded p-0.5 text-[#0E0B0D]/55 hover:bg-[#0E0B0D]/10"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onLoadSlot(slot)}
                      className="min-w-0 flex-1 truncate text-left text-xs font-medium text-[#0E0B0D] hover:text-[#D35230]"
                      title={`Load ${slot.name}`}
                    >
                      {slot.name}
                    </button>
                    {isConfirmingDelete ? (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSlot(slot.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded bg-[#D35230] px-1.5 py-0.5 text-[10px] font-semibold text-[#FAF2DC]"
                          aria-label={`Confirm delete ${slot.name}`}
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded p-0.5 text-[#0E0B0D]/55 hover:bg-[#0E0B0D]/10"
                          aria-label="Cancel delete"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onOverwriteSlot(slot.id)}
                          className="rounded p-0.5 text-[#0E0B0D]/45 hover:bg-[#0E0B0D]/10 hover:text-[#0E0B0D]"
                          aria-label={`Update ${slot.name} with current state`}
                          title={`Update ${slot.name}`}
                        >
                          <RefreshCw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(slot.id);
                            setEditDraft(slot.name);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded p-0.5 text-[#0E0B0D]/45 hover:bg-[#0E0B0D]/10 hover:text-[#0E0B0D]"
                          aria-label={`Rename ${slot.name}`}
                          title={`Rename ${slot.name}`}
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateSlot(slot)}
                          className="rounded p-0.5 text-[#0E0B0D]/45 hover:bg-[#0E0B0D]/10 hover:text-[#0E0B0D]"
                          aria-label={`Duplicate ${slot.name}`}
                          title={`Duplicate ${slot.name}`}
                        >
                          <CopyPlus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(slot.id);
                            setEditingId(null);
                          }}
                          className="rounded p-0.5 text-[#0E0B0D]/45 hover:bg-[#0E0B0D]/10 hover:text-[#D35230]"
                          aria-label={`Delete ${slot.name}`}
                          title={`Delete ${slot.name}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-2.5 text-[11px] text-[#4E3432]/65">
          Save characters locally or import a JSON cast file.
        </p>
      )}
    </Section>
  );
};
