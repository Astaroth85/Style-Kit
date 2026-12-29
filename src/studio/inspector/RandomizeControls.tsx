import {type FC} from 'react';
import {Lock, LockOpen, Shuffle} from 'lucide-react';
import {
  RANDOMIZE_CATEGORY_META,
  type RandomizeCategory,
  type RandomizeLocks,
} from '../features';
import {Section} from './controls';

type RandomizeControlsProps = {
  locks: RandomizeLocks;
  onToggleLock: (key: RandomizeCategory) => void;
  onRandomize: () => void;
};

export const RandomizeControls: FC<RandomizeControlsProps> = ({
  locks,
  onToggleLock,
  onRandomize,
}) => {
  const allLocked = RANDOMIZE_CATEGORY_META.every((c) => locks[c.id]);

  return (
    <Section
      title="Shuffle"
      right={
        <button
          type="button"
          onClick={onRandomize}
          disabled={allLocked}
          className="flex items-center gap-1 rounded-md bg-[#D35230] px-2.5 py-1 text-[11px] font-semibold text-[#FAF2DC] transition-colors hover:bg-[#BD4429] disabled:cursor-not-allowed disabled:opacity-40"
          title="Randomize unlocked categories"
        >
          <Shuffle className="h-3 w-3" />
          <span>Randomize</span>
        </button>
      }
    >
      <div className="grid grid-cols-3 gap-1">
        {RANDOMIZE_CATEGORY_META.map((cat) => {
          const locked = locks[cat.id];
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onToggleLock(cat.id)}
              className={`flex items-center justify-center gap-1 rounded-md border px-1.5 py-1 text-[10px] font-medium transition-colors ${
                locked
                  ? 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
                  : 'border-[#0E0B0D]/12 bg-[#FBF6E8] text-[#0E0B0D]/75 hover:border-[#0E0B0D]/30 hover:text-[#0E0B0D]'
              }`}
              title={locked ? `Unlock ${cat.label}` : `Lock ${cat.label}`}
            >
              {locked ? <Lock className="h-2.5 w-2.5 shrink-0" /> : <LockOpen className="h-2.5 w-2.5 shrink-0 opacity-55" />}
              <span className="truncate">{cat.label}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-[10px] text-[#4E3432]/70">
        Lock categories you want to keep before randomizing.
      </p>
    </Section>
  );
};
