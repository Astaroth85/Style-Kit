import {getAngleSpec, isClockHour, torsoTurnToClockHour} from '../kit/character/angle';
import {normalizeWrinkleLevel} from '../kit/character/Face';
import {isValidHex, sanitizeHex} from '../kit/character/shading';
import {LOOKS, type Look} from '../kit/looks';
import {POSES, clampRigOverrides, isRigDefault, type RigOverrides} from '../kit/poses';
import {DEFAULT_TORSO_D_STRENGTH, clampTorsoContour, isTorsoContourDefault, type TorsoContour} from '../kit/character/Torso';
import {sanitizePose} from './features';
import {
  ACTION_NAMES,
  BEARD_STYLES,
  BROW_DESIGNS,
  EXPRESSION_NAMES,
  EYE_DESIGNS,
  EYEWEAR_STYLES,
  FACE_NAMES,
  HAIR_STYLES,
  HAT_STYLES,
  INITIAL_STATE,
  LIP_DESIGNS,
  LOOK_NAMES,
  MOUTH_SHAPES,
  NECK_ACCESSORIES,
  OUTFIT_STYLES,
  POSE_NAMES,
  PROP_NAMES,
  PROPORTION_NAMES,
  SKIN_NAMES,
  TORSO_SHAPES,
  TORSO_TURNS,
  deriveGarmentTones,
  normalizeFaceStyle,
  type ArmFrontMode,
  type CharacterState,
  type SavedCharacterSlot,
} from './types';

export const PRESET_SCHEMA_VERSION = 1;

export type PresetEnvelope = {
  schemaVersion: typeof PRESET_SCHEMA_VERSION;
  kind: 'character' | 'cast';
  exportedAt: string;
  items: SavedCharacterSlot[];
};

const ARM_FRONT_MODES: readonly ArmFrontMode[] = ['auto', 'none', 'both', 'left', 'right'];

const pickEnum = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;

const clampNum = (value: unknown, min: number, max: number, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;

/**
 * Exhaustive state sanitizer used on localStorage load AND JSON preset import.
 * Guarantees every preset key, enum, numeric range, and hex color is safe to render,
 * and keeps derived legacy fields (torsoTurn, backView, glasses) aligned with clockHour/eyewear.
 */
export const sanitizeCharacterState = (raw: unknown): CharacterState => {
  const p = raw && typeof raw === 'object' ? (raw as Partial<Record<keyof CharacterState, unknown>>) : {};

  const look = pickEnum(p.look, LOOK_NAMES, INITIAL_STATE.look);
  const lk: Look = LOOKS[look] ?? LOOKS.nova;
  const fallbackHatColor = lk.hatColor ?? INITIAL_STATE.hatColor;

  const clockHour = isClockHour(p.clockHour)
    ? p.clockHour
    : torsoTurnToClockHour(pickEnum(p.torsoTurn, TORSO_TURNS, INITIAL_STATE.torsoTurn), Boolean(p.backView));
  const angle = getAngleSpec(clockHour);

  // Authoritative eyewear style; keep legacy `glasses` boolean synced.
  const eyewear =
    p.eyewear !== undefined
      ? pickEnum(p.eyewear, EYEWEAR_STYLES, 'none')
      : p.glasses === true
        ? 'round'
        : INITIAL_STATE.eyewear;

  const garment = sanitizeHex(p.garment, lk.garment);
  const derivedGarment = deriveGarmentTones(garment);
  const accent = sanitizeHex(p.accent, lk.accent);

  const mouthOverride =
    p.mouthOverride === 'auto'
      ? 'auto'
      : pickEnum(p.mouthOverride, MOUTH_SHAPES, 'auto');

  const sanitizeOptionalHex = (val: unknown): string =>
    typeof val === 'string' && val !== 'auto' && isValidHex(val)
      ? sanitizeHex(val, '#0E0B0D')
      : 'auto';

  const customPose = p.customPose ? sanitizePose(p.customPose, POSES.stand) : null;
  const poseSource =
    p.poseSource === 'custom' && customPose
      ? 'custom'
      : p.poseSource === 'action'
        ? 'action'
        : 'pose';

  return {
    look,
    proportions: pickEnum(p.proportions, PROPORTION_NAMES, INITIAL_STATE.proportions),
    poseSource,
    poseKey: pickEnum(p.poseKey, POSE_NAMES, INITIAL_STATE.poseKey),
    actionKey: pickEnum(p.actionKey, ACTION_NAMES, INITIAL_STATE.actionKey),
    customPose,
    faceMode: p.faceMode === 'parametric' ? 'parametric' : 'authored',
    faceStyle: normalizeFaceStyle(typeof p.faceStyle === 'string' ? p.faceStyle : undefined),
    eyeDesign: pickEnum(p.eyeDesign, EYE_DESIGNS, INITIAL_STATE.eyeDesign),
    browDesign: pickEnum(p.browDesign, BROW_DESIGNS, INITIAL_STATE.browDesign),
    lipDesign: pickEnum(p.lipDesign, LIP_DESIGNS, INITIAL_STATE.lipDesign),
    expression: pickEnum(p.expression, EXPRESSION_NAMES, INITIAL_STATE.expression),
    facePreset: pickEnum(p.facePreset, FACE_NAMES, INITIAL_STATE.facePreset),
    mouthOverride,
    turn: clampNum(p.turn, -1, 1, 0),
    turnY: clampNum(p.turnY, -1, 1, 0),
    faceSqueeze: clampNum(p.faceSqueeze, 0, 1.6, 1),
    wrinkled: normalizeWrinkleLevel(
      typeof p.wrinkled === 'boolean' || typeof p.wrinkled === 'number' ? p.wrinkled : undefined,
    ),
    build: clampNum(p.build, -1, 1, 0),
    torsoShape: pickEnum(p.torsoShape, TORSO_SHAPES, INITIAL_STATE.torsoShape),
    clockHour,
    torsoTurn:
      clockHour === 6
        ? pickEnum(p.torsoTurn, TORSO_TURNS, 'neutral')
        : angle.torsoTurn,
    tallness: clampNum(p.tallness, -1, 1, 0),
    hair: pickEnum(p.hair, HAIR_STYLES, lk.hair),
    hairColor: sanitizeHex(p.hairColor, lk.hairColor),
    beard: pickEnum(p.beard, BEARD_STYLES, 'none'),
    beardColor: sanitizeOptionalHex(p.beardColor),
    hat: pickEnum(p.hat, HAT_STYLES, 'hat' in lk && lk.hat ? lk.hat : 'none'),
    hatColor: sanitizeHex(p.hatColor, fallbackHatColor),
    glasses: eyewear !== 'none',
    eyewear,
    neck: pickEnum(p.neck, NECK_ACCESSORIES, 'none'),
    neckColor: sanitizeHex(p.neckColor, accent),
    outfit: pickEnum(p.outfit, OUTFIT_STYLES, lk.outfit),
    garment,
    garmentDark: sanitizeHex(p.garmentDark, derivedGarment.dark),
    garmentLight: sanitizeHex(p.garmentLight, derivedGarment.light),
    accent,
    skinTone: pickEnum(p.skinTone, SKIN_NAMES, lk.skinTone ?? 'porcelain'),
    prop: pickEnum(p.prop, PROP_NAMES, 'none'),
    armFront: pickEnum(p.armFront, ARM_FRONT_MODES, 'auto'),
    bust: Boolean(p.bust),
    backView: clockHour === 6 ? Boolean(p.backView) : angle.backView,
    flip: Boolean(p.flip),
    shadow: p.shadow === undefined ? true : Boolean(p.shadow),
    rig:
      p.rig && typeof p.rig === 'object'
        ? (() => {
            const cleaned = clampRigOverrides(p.rig as RigOverrides);
            return isRigDefault(cleaned) ? undefined : cleaned;
          })()
        : undefined,
    torsoContour: (() => {
      const shape = pickEnum(p.torsoShape, TORSO_SHAPES, INITIAL_STATE.torsoShape);
      const cleaned = clampTorsoContour(p.torsoContour as TorsoContour | undefined);
      return cleaned && !isTorsoContourDefault(shape, cleaned) ? cleaned : undefined;
    })(),
    torsoDStrength: clampNum(p.torsoDStrength, 0, 1.6, DEFAULT_TORSO_D_STRENGTH),
  };
};

export const makeSlotId = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const buildPresetEnvelope = (
  kind: 'character' | 'cast',
  items: SavedCharacterSlot[],
): PresetEnvelope => ({
  schemaVersion: PRESET_SCHEMA_VERSION,
  kind,
  exportedAt: new Date().toISOString(),
  items: items.map((s) => ({
    id: s.id,
    name: s.name.trim() || 'Character',
    updatedAt: typeof s.updatedAt === 'number' && Number.isFinite(s.updatedAt) ? s.updatedAt : Date.now(),
    state: sanitizeCharacterState(s.state),
  })),
});

export type ImportParseResult =
  | {ok: true; items: SavedCharacterSlot[]; kind: 'character' | 'cast'}
  | {ok: false; error: string};

/**
 * Validates and sanitizes an imported JSON string representing either:
 * - A versioned PresetEnvelope (`{ schemaVersion: 1, kind, items: [...] }`)
 * - A raw array of SavedCharacterSlot items
 * - A single `{ name, state }` slot object or raw CharacterState object
 */
export const parsePresetJson = (text: string, existingIds: Set<string>): ImportParseResult => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {ok: false, error: 'File is not valid JSON.'};
  }

  if (!parsed || typeof parsed !== 'object') {
    return {ok: false, error: 'JSON file does not contain a character preset.'};
  }

  const ensureUniqueId = (candidate: unknown): string => {
    const base = typeof candidate === 'string' && candidate.trim() ? candidate.trim() : makeSlotId();
    if (!existingIds.has(base)) {
      existingIds.add(base);
      return base;
    }
    const fresh = makeSlotId();
    existingIds.add(fresh);
    return fresh;
  };

  const toSlot = (entry: unknown, idx: number): SavedCharacterSlot | null => {
    if (!entry || typeof entry !== 'object') return null;
    const obj = entry as Record<string, unknown>;
    if (obj.state && typeof obj.state === 'object') {
      const name =
        typeof obj.name === 'string' && obj.name.trim()
          ? obj.name.trim().slice(0, 60)
          : `Imported ${idx + 1}`;
      return {
        id: ensureUniqueId(obj.id),
        name,
        updatedAt:
          typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt)
            ? obj.updatedAt
            : Date.now(),
        state: sanitizeCharacterState(obj.state),
      };
    }
    return null;
  };

  // 1) Versioned envelope
  if ('schemaVersion' in parsed && 'items' in parsed) {
    const env = parsed as Record<string, unknown>;
    if (env.schemaVersion !== PRESET_SCHEMA_VERSION) {
      return {ok: false, error: `Unsupported preset schema version (${String(env.schemaVersion)}).`};
    }
    if (!Array.isArray(env.items) || env.items.length === 0) {
      return {ok: false, error: 'Preset file contains no characters.'};
    }
    const items = env.items.map(toSlot).filter((x): x is SavedCharacterSlot => x !== null);
    if (items.length === 0) {
      return {ok: false, error: 'No valid character entries found in preset file.'};
    }
    return {
      ok: true,
      kind: env.kind === 'character' ? 'character' : 'cast',
      items,
    };
  }

  // 2) Array of saved slots
  if (Array.isArray(parsed)) {
    const items = parsed.map(toSlot).filter((x): x is SavedCharacterSlot => x !== null);
    if (items.length === 0) {
      return {ok: false, error: 'No valid character slots found in JSON array.'};
    }
    return {ok: true, kind: 'cast', items};
  }

  // 3) Single slot object
  const singleSlot = toSlot(parsed, 0);
  if (singleSlot) {
    return {ok: true, kind: 'character', items: [singleSlot]};
  }

  // 4) Raw CharacterState fallback if it contains at least look/outfit/hair
  const obj = parsed as Record<string, unknown>;
  if ('look' in obj || 'outfit' in obj || 'hair' in obj) {
    return {
      ok: true,
      kind: 'character',
      items: [
        {
          id: ensureUniqueId(undefined),
          name: typeof obj.look === 'string' ? `Imported ${obj.look}` : 'Imported Character',
          updatedAt: Date.now(),
          state: sanitizeCharacterState(obj),
        },
      ],
    };
  }

  return {ok: false, error: 'Unrecognized JSON preset format.'};
};
