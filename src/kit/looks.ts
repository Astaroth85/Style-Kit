// House cast presets. Each look is a row of our kit's swappable parts
// (hair, beard, outfit, colours, skin tone, proportions, body shape, optional
// hat/eyewear/neckwear) — copy a row, change the fields, and it works
// everywhere: Character, CharacterFigure, Stage actor configs and
// `<Character look="...">`.

import type {HairStyle} from './character/Hair';
import type {BeardStyle, EyewearStyle, HatStyle, NeckAccessory} from './character/Accessories';
import type {Outfit, TorsoShape} from './character/Torso';
import type {SkinName} from './character/shading';
import type {ProportionName} from './poses';

import type {WrinkleLevel} from './character/Face';
import type {FaceStyle} from './faces';

export type Look = {
  hair: HairStyle;
  hairColor: string;
  beard?: BeardStyle;
  beardColor?: string;
  outfit: Outfit;
  garment: string;
  garmentDark: string;
  garmentLight: string;
  accent: string;
  skinTone?: SkinName;
  hat?: HatStyle;
  hatColor?: string;
  glasses?: boolean;
  eyewear?: EyewearStyle;
  neck?: NeckAccessory;
  neckColor?: string;
  proportions?: ProportionName;
  torsoShape?: TorsoShape;
  build?: number;
  wrinkled?: boolean | WrinkleLevel;
  faceStyle?: FaceStyle;
};

export const LOOKS = {
  nova: {
    hair: 'spaceBuns', hairColor: '#7A3A28', outfit: 'zipJacket',
    garment: '#7A3F6E', garmentDark: '#4E2446', garmentLight: '#9E5E91',
    accent: '#E8B84B',
    skinTone: 'tan', eyewear: 'shades', neck: 'headphones', neckColor: '#3B8C88',
    proportions: 'stick', torsoShape: 'taper', build: 0,
  },
  nonna: {
    hair: 'lowBun', hairColor: '#D8DADF', outfit: 'sweater',
    garment: '#5E8068', garmentDark: '#3E5947', garmentLight: '#83A68D',
    accent: '#C85C4E',
    skinTone: 'peach', glasses: true, eyewear: 'round', neck: 'scarf', neckColor: '#C85C4E',
    proportions: 'small', torsoShape: 'egg', build: 0.25, wrinkled: 2,
  },
  prof: {
    hair: 'einstein', hairColor: '#8F979B', beard: 'mustache', beardColor: '#8F979B',
    outfit: 'blazer',
    garment: '#4E3E35', garmentDark: '#31251E', garmentLight: '#725C4F',
    accent: '#C83228', skinTone: 'porcelain', glasses: true, eyewear: 'round',
    neck: 'bowtie', neckColor: '#C83228',
    proportions: 'stick', torsoShape: 'egg', build: 0.15, wrinkled: 3,
  },
  disco: {
    hair: 'afro', hairColor: '#2B2622', beard: 'goatee', beardColor: '#2B2622',
    outfit: 'buttonUp',
    garment: '#D49B2A', garmentDark: '#9A6E18', garmentLight: '#EBC05E',
    accent: '#7A3A28',
    skinTone: 'deep', eyewear: 'visor', neck: 'necklace', neckColor: '#E8B84B',
    proportions: 'tall', torsoShape: 'wedge', build: 0,
  },
  rebel: {
    hair: 'pompadour', hairColor: '#2C2A33', beard: 'stubble', beardColor: '#2C2A33',
    outfit: 'flannel',
    garment: '#A63838', garmentDark: '#6E2222', garmentLight: '#C95B5B',
    accent: '#2C2A33',
    skinTone: 'golden', eyewear: 'square',
    proportions: 'athletic', torsoShape: 'capsule', build: 0.2,
  },
  scout: {
    hair: 'braids', hairColor: '#B86438', outfit: 'polo',
    garment: '#2F6F69', garmentDark: '#1D4743', garmentLight: '#52968F',
    accent: '#E8B84B',
    skinTone: 'bronze', neck: 'scarf', neckColor: '#E8B84B',
    proportions: 'tall', torsoShape: 'wedge', build: 0,
  },
  xiJinping: {
    hair: 'executive', hairColor: '#232126', outfit: 'zhongshan',
    garment: '#2E3440', garmentDark: '#1C2029', garmentLight: '#434C5E',
    accent: '#C9B382',
    skinTone: 'peach',
    faceStyle: 'statesman',
    proportions: 'stick', torsoShape: 'capsule', build: 0, wrinkled: 1,
  },
} satisfies Record<string, Look>;

export type LookName = keyof typeof LOOKS;
