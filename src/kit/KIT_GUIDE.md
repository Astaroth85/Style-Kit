# Bobblehead Character Kit Guide

Compact reference for controlling and animating characters programmatically with `src/kit`.

## Quick Import

```ts
import {
  Character,
  CharacterFigure,
  CHARACTER_BOX,
  BUST_VIEWBOX,
  LOOKS,
  POSES,
  ACTIONS,
  PROPORTIONS,
  FACES,
  SKINS,
  CLOCK_HOURS,
  walkCycle,
  walkPose,
  lerpPose,
  mixPose,
  mixFace,
  reach,
  computeSkeleton,
  computeFigureRig,
  getAngleSpec,
  COLORS,
  STROKE,
  type CharacterProps,
  type FigureProps,
  type Pose,
  type FaceState,
  type ClockHour,
} from './src/kit';
```

## Core Rules

- **Rendering**: `<Character />` renders a standalone `<svg>` (full body using `CHARACTER_BOX` `{ w: 600, h: 820, cx: 300, cy: 605 }`, or bust crop using `BUST_VIEWBOX` `{ x: 76, y: 12, w: 448, h: 432 }` when `bust={true}`). `<CharacterFigure />` renders a `<g>` for placing inside a parent `<svg>` scene (`x`, `y` at feet, `scale`, `facing`).
- **SSR / Headless Export**: Safe to render directly with `renderToStaticMarkup(<Character ... />)` from `react-dom/server` (no DOM required).
- **Independent Face vs. Body**:
  - `clockHour` (`1..12`) controls body turnaround (`6` = front, `12` = back, `3` = right profile, `9` = left profile, `4`/`5`/`7`/`8` = front 3/4 turns, `2`/`10` = rear peek with profile head, `1`/`11` = back turns).
  - `turn` (`-1..1`) and `turnY` (`-1..1`) move the face **independently** of the torso/body on non-profile angles (they do not rotate or shift the torso). On strict profile angles (`clockHour` `2`, `3`, `9`, `10`), horizontal look is fixed to the profile side.
- **Rig Style**: Stick arms and legs with small hand/foot ink blobs (no pants or shoes). Limbs are driven by `pose` angles (`torso`, `head`, `shoulderL/R`, `elbowL/R`, `hipL/R`, `kneeL/R`, plus optional `headY`, `turn`, `lift`, `squash`, `step`).
- **Overrides**: Passing `look="nova"` loads a preset row from `LOOKS`; any explicit prop (`hair`, `outfit`, `garment`, `torsoShape`, `proportions`, `skinTone`, etc.) overrides that look field.
- **Face Precedence**: `face` (preset name or `FaceState` object) takes precedence over `expression`. `mouth` overrides the lip-sync mouth shape on the parametric face.

## Valid Preset & Enum Values

### `look` (6)
`nova`, `nonna`, `prof`, `disco`, `rebel`, `scout`

### `proportions` (4)
`small`, `stick`, `tall`, `athletic`

### `torsoShape` (5)
`egg`, `wedge`, `plank`, `taper`, `capsule`

### `outfit` (12)
`tshirt`, `hoodie`, `buttonUp`, `polo`, `sweater`, `tankTop`, `blazer`, `zipJacket`, `denimJacket`, `flannel`, `turtleneck`, `dress`

### `hair` (24)
`none`, `swoop`, `curly`, `spiky`, `short`, `bun`, `bob`, `longBob`, `ponytail`, `balding`, `combover`, `receding`, `einstein`, `buzz`, `sidePart`, `slickBack`, `lowBun`, `friar`, `spaceBuns`, `afro`, `braids`, `pompadour`, `sidePony`, `halfUp`

### `hat` (14)
`none`, `beanie`, `cap`, `brim`, `straw`, `bucket`, `beret`, `headband`, `crown`, `wizard`, `tophat`, `cowboy`, `chef`, `bandanaCap`

### `eyewear` (9)
`none`, `round`, `square`, `shades`, `visor`, `heart`, `star`, `monocle`, `eyepatch`

### `beard` (5)
`none`, `stubble`, `mustache`, `goatee`, `full`

### `neck` (12)
`none`, `scarf`, `bowtie`, `necktie`, `bandana`, `headphones`, `necklace`, `medal`, `camera`, `lanyard`, `backpack`, `cape`

### `prop` (5)
`none`, `phone`, `mug`, `pointer`, `paper`

### `skinTone` (8)
`white`, `porcelain`, `peach`, `golden`, `tan`, `bronze`, `brown`, `deep`

### `POSES` (24)
`stand`, `wave`, `explain`, `present`, `pointRight`, `pointUp`, `think`, `shrug`, `handsOnHips`, `crossArms`, `facepalm`, `bow`, `surprised`, `celebrate`, `cheer`, `sad`, `angry`, `scared`, `walkMid`, `run`, `jump`, `crouch`, `sit`, `fall`

### `ACTIONS` (20)
`idle`, `talk`, `explain`, `present`, `point`, `pointUp`, `wave`, `shrug`, `think`, `facepalm`, `crossArms`, `handsOnHips`, `thumbsUp`, `hold`, `celebrate`, `dance`, `sad`, `angry`, `surprised`, `scared`

### `FACES` (17)
`neutral`, `happy`, `amused`, `surprised`, `thinking`, `confused`, `angry`, `sad`, `laugh`, `cry`, `scared`, `smug`, `suspicious`, `sleepy`, `wink`, `shy`, `determined`

### `expression` (8, legacy authored face)
`neutral`, `happy`, `amused`, `surprised`, `thinking`, `confused`, `angry`, `sad`

### `faceStyle` (16)
`classic`, `minimal`, `bigEyes`, `tinyEyes`, `cartoon`, `bushy`, `grumpy`, `sharp`, `doomer`, `derp`, `sketch`, `smugMeme`, `unhinged`, `done`, `rage`, `awkward`

### `eyeDesign` (16)
`classic`, `smallDot`, `tinyBead`, `bigSclera`, `giantAnime`, `tallOval`, `sleepy`, `sharp`, `tiredBag`, `derpEye`, `sketchDot`, `squintMeme`, `unhingedEye`, `deadpan`, `rageEye`, `sideShift`

### `browDesign` (17)
`classic`, `thin`, `thick`, `bushy`, `flat`, `highArch`, `angled`, `softRound`, `weary`, `scribble`, `scratch`, `uneven`, `frantic`, `flatSlump`, `crushed`, `worriedWobble`, `none`

### `lipDesign` (15)
`classic`, `small`, `wide`, `fullLips`, `thin`, `bold`, `puckered`, `crooked`, `wobble`, `sketchSmirk`, `trollLine`, `manicGrin`, `flatLine`, `gritTeeth`, `nervousSmile`

### `mouth` (13, lip-sync viseme shapes)
`smile`, `frown`, `flat`, `smirk`, `wavy`, `grin`, `teeth`, `open`, `shout`, `o`, `oo`, `ee`, `fv`

### Key Numeric Meters
- `build`: `-1` (skinny) to `+1` (fat), default `0`
- `tallness`: `-1` (short) to `+1` (tall), default `0`
- `turn`: `-1` (left) to `+1` (right), default `0`
- `turnY`: `-1` (up) to `+1` (down), default `0`
- `faceSqueeze`: `0` to `1.6`, default `1`
- `wrinkled`: `0 | 1 | 2 | 3` (or `boolean`)
- `clockHour`: `1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12`, default `6`
- `armFront`: `'auto' | 'none' | 'both' | 'left' | 'right'`
- `rig` (`RigOverrides`, optional): `{ shoulderWidth, shoulderHeight, torsoWidth, torsoHeight, hipWidth, headSize, neckLift, armLength, legLength, freeArms }`

## Animation & Rendering Examples

### 1. Static Character Pose

```tsx
<Character
  look="nova"
  pose={POSES.wave}
  face={FACES.happy}
  clockHour={5}
  height={520}
  shadow
/>
```

### 2. Walk Cycle (Frame-Driven)

```tsx
// phase: 0..1 loop (e.g. (timeSec * 1.4) % 1)
const pose = walkCycle(POSES.stand, phase, /* holding = */ false);
<Character look="scout" pose={pose} clockHour={4} time={timeSec} />;
```

### 3. Lip-Sync Talking + Expression Blending

```tsx
const face = mixFace(FACES.neutral, FACES.happy, 0.6);
const mouthCycle = ['flat', 'open', 'o', 'ee', 'smile'] as const;
const mouth = mouthCycle[Math.floor(timeSec * 8) % mouthCycle.length];

<Character
  look="prof"
  pose={mixPose(POSES.explain, POSES.present, (Math.sin(timeSec * 2) + 1) / 2)}
  face={face}
  mouth={mouth}
  blink={timeSec % 4 > 3.85}
  time={timeSec}
/>;
```

### 4. Independent Head Look on a Turned Body

```tsx
// Body stays angled at 4 o'clock while the face looks left and slightly up.
<Character
  look="rebel"
  pose={POSES.handsOnHips}
  face={FACES.suspicious}
  clockHour={4}
  turn={-0.65}
  turnY={-0.25}
/>;
```

### 5. Scene Composition (Multiple Characters)

```tsx
<svg viewBox="0 0 1920 1080" width="100%">
  <CharacterFigure look="nonna" x={640} y={920} scale={0.85} pose={POSES.explain} />
  <CharacterFigure look="disco" x={1220} y={920} scale={0.95} facing="left" pose={POSES.wave} />
</svg>
```

### 6. Headless SVG Render (Node / Script)

```tsx
import {renderToStaticMarkup} from 'react-dom/server';
import {Character, POSES, FACES} from './src/kit';

const svg = renderToStaticMarkup(
  <Character look="nova" pose={POSES.wave} face={FACES.happy} />
);
```

## File Map

- `src/kit/index.ts` — Barrel export (import everything from here).
- `src/kit/Character.tsx` — `<Character>`, `<CharacterFigure>`, `computeFigureRig`, viewbox constants.
- `src/kit/looks.ts` — `LOOKS` cast presets.
- `src/kit/poses.ts` — `POSES`, `ACTIONS`, `PROPORTIONS`, `walkCycle`, `walkPose`, `mixPose`/`lerpPose`, `reach`, `computeSkeleton`.
- `src/kit/faces.ts` — `FACES`, face/eye/brow/lip styles & metrics, `mixFace`, `resolveFaceParts`.
- `src/kit/tokens.ts` — `COLORS`, `STROKE`, `TYPE`, `SCENE`.
- `src/kit/character/Torso.tsx` — 11 smooth torso shapes & 12 outfits.
- `src/kit/character/Hair.tsx` — 24 hairstyles (front, back, profile).
- `src/kit/character/Accessories.tsx` — Hats, eyewear, beards, neck/torso accessories.
- `src/kit/character/Face.tsx` & `ParamFace.tsx` — Authored & parametric faces, wrinkles, meme mouths.
- `src/kit/character/Head.tsx` & `Limbs.tsx` — Head silhouette, stick limbs, hand props.
- `src/kit/character/angle.ts` & `shading.ts` — 12-hour turnaround math, skin tones, hex shading helpers.
