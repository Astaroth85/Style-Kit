import {COLORS} from '../kit/tokens';
import {normalizeWrinkleLevel} from '../kit/character/Face';
import {LOOKS, type Look} from '../kit/looks';
import {clampRigOverrides, isRigDefault} from '../kit/poses';
import {getBaseTorsoContour, isTorsoContourDefault, resolveTorsoContour} from '../kit/character/Torso';
import {FACE_STYLE_PRESETS, resolveEffectiveTorsoContour, type CharacterState} from './types';

/**
 * Generates a clean, minimal <Character ... /> JSX snippet containing only
 * the props that differ from the selected house look and kit defaults.
 */
export const generateCharacterJsx = (s: CharacterState): string => {
  const lk: Look = LOOKS[s.look] ?? LOOKS.nova;
  const lkHat = lk.hat ?? 'none';
  const lkHatColor = lk.hatColor ?? COLORS.sweater;
  const lkEyewear = lk.eyewear ?? (lk.glasses ? 'round' : 'none');
  const lkBeard = lk.beard ?? 'none';
  const lkNeck = lk.neck ?? 'none';
  const lkNeckColor = lk.neckColor ?? lk.accent;
  const lkProportions = lk.proportions ?? 'stick';
  const lkTorso = lk.torsoShape ?? 'egg';
  const lkBuild = lk.build ?? 0;
  const lkWrinkled = normalizeWrinkleLevel(lk.wrinkled);
  const lkSkin = lk.skinTone ?? 'porcelain';
  const lkFaceStyle = lk.faceStyle ?? 'classic';
  const hour = s.clockHour ?? 6;

  const lines: string[] = [];

  if (s.look !== 'nova') lines.push(`look="${s.look}"`);
  if (s.poseSource === 'custom' && s.customPose) {
    const p = s.customPose;
    lines.push(
      `pose={{ torso: ${p.torso}, head: ${p.head}, shoulderL: ${p.shoulderL}, shoulderR: ${p.shoulderR}, elbowL: ${p.elbowL}, elbowR: ${p.elbowR}, hipL: ${p.hipL}, hipR: ${p.hipR}, kneeL: ${p.kneeL}, kneeR: ${p.kneeR}${p.headY ? `, headY: ${p.headY}` : ''}${p.lift ? `, lift: ${p.lift}` : ''}${p.squash ? `, squash: ${Number(p.squash.toFixed(2))}` : ''} }}`,
    );
  } else if (s.poseSource === 'action') {
    lines.push(`pose={ACTIONS.${s.actionKey}(0)}`);
  } else if (s.poseKey !== 'stand') {
    lines.push(`pose={POSES.${s.poseKey}}`);
  }

  if (s.proportions !== lkProportions) lines.push(`proportions="${s.proportions}"`);

  if (s.faceMode === 'parametric') {
    lines.push(`face="${s.facePreset}"`);
    if (s.mouthOverride !== 'auto') lines.push(`mouth="${s.mouthOverride}"`);
  } else if (s.expression !== 'neutral') {
    lines.push(`expression="${s.expression}"`);
  }

  const fStyle = s.faceStyle ?? 'classic';
  const fPreset = FACE_STYLE_PRESETS[fStyle] ?? FACE_STYLE_PRESETS.classic;
  if (fStyle !== lkFaceStyle) lines.push(`faceStyle="${fStyle}"`);
  if (s.eyeDesign && s.eyeDesign !== fPreset.eyeDesign) lines.push(`eyeDesign="${s.eyeDesign}"`);
  if (s.browDesign && s.browDesign !== fPreset.browDesign) lines.push(`browDesign="${s.browDesign}"`);
  if (s.lipDesign && s.lipDesign !== fPreset.lipDesign) lines.push(`lipDesign="${s.lipDesign}"`);
  if (Math.abs(s.turn) > 0.01) lines.push(`turn={${Number(s.turn.toFixed(2))}}`);
  if (Math.abs(s.turnY ?? 0) > 0.01) lines.push(`turnY={${Number((s.turnY ?? 0).toFixed(2))}}`);
  if (Math.abs((s.faceSqueeze ?? 1) - 1) > 0.01) lines.push(`faceSqueeze={${Number((s.faceSqueeze ?? 1).toFixed(2))}}`);
  if (Math.abs((s.build ?? 0) - lkBuild) > 0.01) lines.push(`build={${Number((s.build ?? 0).toFixed(2))}}`);
  if (Math.abs(s.tallness ?? 0) > 0.01) lines.push(`tallness={${Number((s.tallness ?? 0).toFixed(2))}}`);
  if (s.torsoShape && s.torsoShape !== lkTorso) lines.push(`torsoShape="${s.torsoShape}"`);
  if (hour !== 6) {
    lines.push(`clockHour={${hour}}`);
  } else if (s.torsoTurn && s.torsoTurn !== 'neutral') {
    lines.push(`torsoTurn="${s.torsoTurn}"`);
  }
  if (normalizeWrinkleLevel(s.wrinkled) !== lkWrinkled) lines.push(`wrinkled={${normalizeWrinkleLevel(s.wrinkled)}}`);

  if (s.hair !== lk.hair) lines.push(`hair="${s.hair}"`);
  if (s.hairColor.toUpperCase() !== lk.hairColor.toUpperCase()) {
    lines.push(`hairColor="${s.hairColor}"`);
  }
  const beard = s.beard ?? 'none';
  if (beard !== lkBeard) {
    lines.push(`beard="${beard}"`);
  }
  if (beard !== 'none' && s.beardColor && s.beardColor !== (lk.beardColor ?? 'auto')) {
    lines.push(`beardColor="${s.beardColor}"`);
  }
  if (s.outfit !== lk.outfit) lines.push(`outfit="${s.outfit}"`);
  if (s.garment.toUpperCase() !== lk.garment.toUpperCase()) {
    lines.push(`garment="${s.garment}"`);
    lines.push(`garmentDark="${s.garmentDark}"`);
    lines.push(`garmentLight="${s.garmentLight}"`);
  }
  if (s.accent.toUpperCase() !== lk.accent.toUpperCase()) {
    lines.push(`accent="${s.accent}"`);
  }
  if (s.skinTone !== lkSkin) lines.push(`skinTone="${s.skinTone}"`);
  if (s.hat !== lkHat) lines.push(`hat="${s.hat}"`);
  if (
    s.hat !== 'none' &&
    s.hat !== 'straw' &&
    s.hatColor.toUpperCase() !== lkHatColor.toUpperCase()
  ) {
    lines.push(`hatColor="${s.hatColor}"`);
  }
  if (s.eyewear !== lkEyewear) lines.push(`eyewear="${s.eyewear}"`);
  if (s.neck !== lkNeck) {
    lines.push(`neck="${s.neck}"`);
  }
  if (s.neck !== 'none' && s.neckColor.toUpperCase() !== lkNeckColor.toUpperCase()) {
    lines.push(`neckColor="${s.neckColor}"`);
  }
  if (s.prop !== 'none') lines.push(`prop="${s.prop}"`);
  if (s.armFront !== 'auto') lines.push(`armFront="${s.armFront}"`);
  if (s.bust) lines.push('bust');
  if (s.flip) lines.push('flip');
  if (!s.shadow) lines.push('shadow={false}');
  if (s.rig && !isRigDefault(s.rig)) {
    const r = clampRigOverrides(s.rig);
    const parts: string[] = [];
    if (Math.abs(r.shoulderWidth - 1) > 0.005) parts.push(`shoulderWidth: ${Number(r.shoulderWidth.toFixed(2))}`);
    if (Math.abs(r.shoulderHeight) > 0.1) parts.push(`shoulderHeight: ${Math.round(r.shoulderHeight)}`);
    if (Math.abs(r.torsoWidth - 1) > 0.005) parts.push(`torsoWidth: ${Number(r.torsoWidth.toFixed(2))}`);
    if (Math.abs(r.torsoHeight - 1) > 0.005) parts.push(`torsoHeight: ${Number(r.torsoHeight.toFixed(2))}`);
    if (Math.abs(r.hipWidth - 1) > 0.005) parts.push(`hipWidth: ${Number(r.hipWidth.toFixed(2))}`);
    if (Math.abs(r.headSize - 1) > 0.005) parts.push(`headSize: ${Number(r.headSize.toFixed(2))}`);
    if (Math.abs(r.neckLift) > 0.1) parts.push(`neckLift: ${Math.round(r.neckLift)}`);
    if (Math.abs(r.armLength - 1) > 0.005) parts.push(`armLength: ${Number(r.armLength.toFixed(2))}`);
    if (Math.abs(r.legLength - 1) > 0.005) parts.push(`legLength: ${Number(r.legLength.toFixed(2))}`);
    if (r.freeArms) parts.push('freeArms: true');
    if (parts.length > 0) lines.push(`rig={{ ${parts.join(', ')} }}`);
  }
  const effectiveContour = resolveEffectiveTorsoContour(s);
  if (effectiveContour && !isTorsoContourDefault(s.torsoShape, effectiveContour)) {
    const base = getBaseTorsoContour(s.torsoShape);
    const c = resolveTorsoContour(s.torsoShape, effectiveContour);
    const parts: string[] = [];
    if (Math.abs(c.sh - base.sh) >= 0.25) parts.push(`sh: ${Math.round(c.sh)}`);
    if (Math.abs(c.shL - base.shL) >= 0.25 && Math.abs((c.shL - base.shL) - (c.sh - base.sh)) >= 0.25) parts.push(`shL: ${Math.round(c.shL)}`);
    if (Math.abs(c.chest - base.chest) >= 0.25) parts.push(`chest: ${Math.round(c.chest)}`);
    if (Math.abs(c.chestL - base.chestL) >= 0.25 && Math.abs((c.chestL - base.chestL) - (c.chest - base.chest)) >= 0.25) parts.push(`chestL: ${Math.round(c.chestL)}`);
    if (Math.abs(c.chestY - base.chestY) >= 0.25) parts.push(`chestY: ${Math.round(c.chestY)}`);
    if (Math.abs(c.chestYL - base.chestYL) >= 0.25 && Math.abs(c.chestYL - c.chestY) >= 0.25) parts.push(`chestYL: ${Math.round(c.chestYL)}`);
    if (Math.abs(c.mid - base.mid) >= 0.25) parts.push(`mid: ${Math.round(c.mid)}`);
    if (Math.abs(c.midL - base.midL) >= 0.25 && Math.abs((c.midL - base.midL) - (c.mid - base.mid)) >= 0.25) parts.push(`midL: ${Math.round(c.midL)}`);
    if (Math.abs(c.midY - base.midY) >= 0.25) parts.push(`midY: ${Math.round(c.midY)}`);
    if (Math.abs(c.midYL - base.midYL) >= 0.25 && Math.abs(c.midYL - c.midY) >= 0.25) parts.push(`midYL: ${Math.round(c.midYL)}`);
    if (Math.abs(c.upperDrop - base.upperDrop) >= 0.005) parts.push(`upperDrop: ${Number(c.upperDrop.toFixed(2))}`);
    if (Math.abs(c.upperDropL - base.upperDropL) >= 0.005 && Math.abs(c.upperDropL - c.upperDrop) >= 0.005) parts.push(`upperDropL: ${Number(c.upperDropL.toFixed(2))}`);
    if (Math.abs(c.botDepth - base.botDepth) >= 0.25) parts.push(`botDepth: ${Math.round(c.botDepth)}`);
    if (Math.abs(c.botPinch) >= 0.01) parts.push(`botPinch: ${Number(c.botPinch.toFixed(2))}`);
    if (Math.abs(c.botShift) >= 0.25) parts.push(`botShift: ${Math.round(c.botShift)}`);
    if (Math.abs(c.topY) >= 0.25) parts.push(`topY: ${Math.round(c.topY)}`);
    if (Math.abs(c.topShift) >= 0.25) parts.push(`topShift: ${Math.round(c.topShift)}`);
    if (Math.abs(c.dStrength - base.dStrength) >= 0.01) parts.push(`dStrength: ${Number(c.dStrength.toFixed(2))}`);
    if (parts.length > 0) lines.push(`torsoContour={{ ${parts.join(', ')} }}`);
  }

  if (lines.length === 0) return '<Character />';
  if (lines.length <= 2 && lines.join(' ').length < 52) {
    return `<Character ${lines.join(' ')} />`;
  }
  return `<Character\n${lines.map((l) => `  ${l}`).join('\n')}\n/>`;
};
