// House palette — Option 2: ELEVATED BOBBLEHEAD.
// Flat warm illustration on mint-teal paper: big cream head floating above a
// narrow red sweater, rubber-hose ink arms with cream mitten hands, ink stick
// legs with big oval feet. Colours below are the sampled reference tones.
// Scenes must use these tokens; never hardcode colours/sizes in a scene.

export const COLORS = {
  ink: '#0E0B0D',
  paper: '#B7D6D0',
  head: '#FAF2DC',
  accent: '#4E3432',
  sky: '#B7D6D0',
  cloud: '#FAF2DC',
  sun: '#FAF2DC',
  hill: '#67807D',
  ground: '#AD9987',
  wall: '#AD9987',
  floor: '#5F5753',
  // Character/prop slots (TOOL defaults).
  hair: '#3E2216',
  hairDark: '#22120B',
  hairLight: '#6C4128',
  hairBrown: '#6B4632',
  suit: '#26304D',
  shirt: '#FAF2DC',
  genericHead: '#FFFFFF',
  genericBody: '#8F979B',
  dress: '#E9C46A',
  money: '#43A047',
  moneyDark: '#2E7D32',
  moneyBag: '#C8A165',
  coin: '#E3B341',
  chart: '#27B463',
  curtain: '#822F2F',
  curtainDark: '#5F2121',
  stageFloor: '#4E3432',
  officeWall: '#B9B0A1',
  officeFloor: '#6F6257',
  // Character kit (basic-character defaults; tunable presets, not locked).
  skinShade: '#C8C8C8',
  skinLight: '#FFF9EC',
  blush: '#F4A58F',
  sweater: '#D35230',
  sweaterDark: '#BD4429',
  sweaterLight: '#E46843',
  suitDark: '#182036',
  suitLight: '#3A486E',
  hoodie: '#3E7C74',
  hoodieDark: '#244A45',
  hoodieLight: '#5B978E',
  // Studio backdrop swatches (sheets, Stage defaults).
  backdrop: '#CAE1DC',
  studioFloor: '#A7C5BF',
  medallion: '#CAE1DC',
  // Face detail.
  freckle: '#C68F62',
  mouthDark: '#2A1512',
  pants: '#26304D',
  pantsDark: '#182036',
  shoe: '#3A2A22',
  sole: '#E9DFC9',
  mouth: '#5A221C',
  tongue: '#EF7369',
  sweat: '#9FD3E8',
  // Hand props / accessories (ported system layer; tunable presets).
  phoneScreen: '#8FC7DD',
  mug: '#D9A441',
  mugDark: '#A8792B',
  pointerStick: '#8A5A2B',
  pointerTip: '#D35230',
  lens: '#DCEFF5',
} as const;

export type ColorName = keyof typeof COLORS;

export const TYPE = {
  fontFamily: 'Arial, Helvetica, sans-serif',
  handwriting: "'Caveat', 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive",
  caption: 44,
  title: 72,
} as const;

// In the stick figure's local units (scales with figure height).
// Stroke hierarchy in character-local units (one consistent scale, matched to
// the reference: silhouette ~1/20 of head radius, hose ~1/8):
//   outline 6   — every silhouette: head, ears, hair, torso, hands, eye whites
//   hose 12.5   — ink arm and leg sticks
//   detail 5.5  — collar seam, pocket, props, accessories, mouth outlines
//   strand 3.5  — hair strands, hem ribs, inner ear, small accents
//   face        — eye 7, brow 5.5, nose 4.5, mouth 5.5
//   small 4     — tiny interior stitches / stripes
export const STROKE = {
  // Character-kit strokes (head-local units, headR = 100).
  outline: 7,
  hose: 13.5,
  detail: 5.5,
  strand: 4,
  eye: 7.5,
  brow: 6,
  nose: 4.5,
  mouth: 6,
  small: 4,
} as const;

export const SCENE = {
  width: 1920,
  height: 1080,
  horizon: 760,
} as const;
