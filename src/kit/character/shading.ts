// Shading + colour rules ported from the Claude kit, adapted to our palette.
// turn = where the head looks in the character's own space: -1 left, 0 front,
// +1 right. At turn = 0 every part renders exactly like the approved sheets;
// turning slides the shading toward the far side.

import {COLORS} from '../tokens';

export const clampTurn = (t: number): number => Math.max(-1, Math.min(1, Number.isFinite(t) ? t : 0));

// 8 skin tones (house preset values; tunable like every other colour preset).
export const SKINS = {
  white: '#FFFFFF',
  porcelain: '#FAF2DC',
  peach: '#F6D2AE',
  golden: '#EFB97D',
  tan: '#DFA06A',
  bronze: '#C98452',
  brown: '#A96A45',
  deep: '#855133',
} as const;
export type SkinName = keyof typeof SKINS;

type Rgb = [number, number, number];
const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const clamp255 = (v: number): number => Math.max(0, Math.min(255, Math.round(v)));

export const isValidHex = (color: unknown): color is string =>
  typeof color === 'string' && HEX_RE.test(color.trim());

export const sanitizeHex = (color: unknown, fallback: string): string => {
  if (!isValidHex(color)) return fallback;
  const h = color.trim().replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return `#${full.toUpperCase()}`;
};

const parseHex = (color: string, fallback = COLORS.ink): Rgb => {
  const safe = sanitizeHex(color, sanitizeHex(fallback, '#0E0B0D')).slice(1);
  return [0, 2, 4].map((i) => parseInt(safe.slice(i, i + 2), 16)) as Rgb;
};
const toHex = (c: Rgb): string =>
  '#' + c.map((v) => clamp255(v).toString(16).padStart(2, '0')).join('').toUpperCase();

export const mixHex = (a: string, b: string, t: number): string => {
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  const k = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return toHex([ar + (br - ar) * k, ag + (bg - ag) * k, ab + (bb - ab) * k]);
};

export type ToneSet = {base: string; shade: string; light: string; shine?: string};

/** Shade + highlight derived from any #rrggbb colour, so shadow colours are never picked by hand. */
export const tones = (color: string, darkBelow = 90): ToneSet => {
  const safeBase = sanitizeHex(color, COLORS.sweater);
  const [r, g, b] = parseHex(safeBase);
  const dark = 0.299 * r + 0.587 * g + 0.114 * b < darkBelow;
  return {
    base: safeBase,
    shade: toHex([r * 0.76, g * 0.76, b * 0.76]),
    light: mixHex(safeBase, '#FFFFFF', 0.42),
    shine: dark ? toHex([r + (255 - r) * 0.24, g + (255 - g) * 0.24, b + (255 - b) * 0.24]) : undefined,
  };
};

/** Skin base/shade/light. Porcelain is the house default (exact approved tokens). */
export const skinTones = (skin: SkinName): ToneSet => {
  if (skin === 'porcelain' || !(skin in SKINS)) {
    return {base: COLORS.head, shade: COLORS.skinShade, light: COLORS.skinLight};
  }
  const base = SKINS[skin];
  return {base, shade: tones(base, 140).shade, light: mixHex(base, '#FFFFFF', 0.5)};
};
