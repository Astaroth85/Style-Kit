import {useEffect, useState, type FC, type ReactNode} from 'react';
import {isValidHex, sanitizeHex} from '../../kit/character/shading';

export const Section: FC<{title: string; right?: ReactNode; children: ReactNode}> = ({
  title,
  right,
  children,
}) => (
  <div className="border-b border-[#0E0B0D]/10 px-4 py-4">
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <h3 className="text-xs font-semibold text-[#0E0B0D]">{title}</h3>
      {right}
    </div>
    {children}
  </div>
);

export const OptionButton: FC<{
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}> = ({active, onClick, children, className = ''}) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-md border px-2 py-1.5 text-center text-xs font-medium whitespace-nowrap transition-colors ${
      active
        ? 'border-[#0E0B0D] bg-[#0E0B0D] text-[#FAF2DC]'
        : 'border-[#0E0B0D]/12 bg-[#FBF6E8] text-[#0E0B0D]/80 hover:border-[#0E0B0D]/30 hover:text-[#0E0B0D]'
    } ${className}`}
  >
    {children}
  </button>
);

export const SwatchButton: FC<{
  hex: string;
  label: string;
  active: boolean;
  onClick: () => void;
}> = ({hex, label, active, onClick}) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className={`h-6 w-6 rounded-full border transition-transform ${
      active
        ? 'scale-110 border-[#D35230] ring-2 ring-[#D35230]/40'
        : 'border-[#0E0B0D]/20 hover:scale-105'
    }`}
    style={{backgroundColor: hex}}
  />
);

export type ColorSwatch = {label: string; value: string; dark?: string; light?: string};

/** Shared swatch row + native color picker + validated hex input (replaces 5 duplicated blocks). */
export const ColorSwatchRow: FC<{
  label: string;
  value: string;
  swatches: readonly ColorSwatch[];
  onSelectSwatch: (sw: ColorSwatch) => void;
  onPickHex: (hex: string) => void;
}> = ({label, value, swatches, onSelectSwatch, onPickHex}) => {
  const safeVal = sanitizeHex(value, '#D35230');
  const [hexDraft, setHexDraft] = useState(safeVal);

  useEffect(() => {
    setHexDraft(safeVal);
  }, [safeVal]);

  const commitHex = (raw: string) => {
    setHexDraft(raw);
    if (isValidHex(raw)) {
      const normalized = sanitizeHex(raw, safeVal);
      if (normalized.length === 7) onPickHex(normalized);
    }
  };

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {swatches.map((sw) => (
          <SwatchButton
            key={sw.value}
            hex={sw.value}
            label={sw.label}
            active={safeVal.toUpperCase() === sw.value.toUpperCase()}
            onClick={() => onSelectSwatch(sw)}
          />
        ))}
        <label
          title={`Custom ${label.toLowerCase()} color`}
          className="relative flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-[#0E0B0D]/35 bg-[#FBF6E8] text-[10px] font-semibold text-[#0E0B0D]/70 hover:border-[#0E0B0D]"
        >
          +
          <input
            type="color"
            aria-label={`Custom ${label.toLowerCase()} color`}
            value={safeVal}
            onChange={(e) => onPickHex(e.target.value.toUpperCase())}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
        <input
          type="text"
          aria-label={`${label} hex code`}
          value={hexDraft}
          onChange={(e) => commitHex(e.target.value)}
          onBlur={() => setHexDraft(safeVal)}
          spellCheck={false}
          maxLength={7}
          className={`w-[68px] rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase outline-none ${
            isValidHex(hexDraft)
              ? 'border-[#0E0B0D]/15 bg-[#FBF6E8] text-[#0E0B0D]/80 focus:border-[#D35230]'
              : 'border-[#D35230] bg-[#FAF2DC] text-[#D35230]'
          }`}
        />
      </div>
    </div>
  );
};
