import {useId, type FC, type ReactNode} from 'react';
import {COLORS, STROKE} from '../tokens';
import type {EyeDesign, LipDesign, MouthShape} from '../faces';
import {HEAD_D} from './Head';
import {FACE_BASE_SCALE, computeFaceTurnTransform, computeProfileTiltTransform} from './angle';
import {tones} from './shading';

// Hats, eyewear, beards, and head/neck accessories built NATIVELY for the wide
// earless head (x: -120..+120, y: -131..+107) — zero non-uniform scaling so
// ink stroke weights stay razor-consistent across the whole character.

export type HatStyle =
  | 'none'
  | 'cap'
  | 'beanie'
  | 'brim'
  | 'straw'
  | 'bucket'
  | 'beret'
  | 'headband'
  | 'crown'
  | 'wizard'
  | 'tophat'
  | 'cowboy'
  | 'chef'
  | 'bandanaCap';
export type EyewearStyle =
  | 'none'
  | 'round'
  | 'square'
  | 'shades'
  | 'visor'
  | 'heart'
  | 'star'
  | 'monocle'
  | 'eyepatch';
export type NeckAccessory =
  | 'none'
  | 'scarf'
  | 'bowtie'
  | 'headphones'
  | 'necklace'
  | 'necktie'
  | 'bandana'
  | 'medal'
  | 'camera'
  | 'lanyard'
  | 'backpack'
  | 'cape';
export type BeardStyle = 'none' | 'stubble' | 'mustache' | 'goatee' | 'full';

const hatShadowRect = (turn: number, sideWidth = 100, shadowBoost = 0) => {
  const t = Math.max(-1, Math.min(1, turn || 0));
  const absT = Math.abs(t);
  const boost = Math.max(0, Math.min(0.2, shadowBoost || 0));
  const onLeft = t > 0;
  return {
    cx: onLeft ? -110 + absT * 24 : 110 - absT * 24,
    rx: sideWidth,
    alpha: Math.min(0.32, 0.14 + absT * 0.1 + boost * 0.6),
  };
};

export const Hat: FC<{
  style?: HatStyle;
  color?: string;
  ink?: string;
  turn?: number;
  backView?: boolean;
  shadowBoost?: number;
}> = ({
  style = 'none',
  color = COLORS.sweater,
  ink = COLORS.ink,
  turn = 0,
  backView = false,
  shadowBoost = 0,
}) => {
  const uid = useId().replace(/:/g, '');
  if (style === 'none') return null;

  const tone = tones(color);
  const dark = tone.shade;
  const light = tone.light;
  const sh = hatShadowRect(turn, 96, shadowBoost);
  const rearWashAlpha = backView ? Math.min(0.28, 0.16 + shadowBoost * 0.6) : 0;
  const clipId = `hat-${uid}`;
  const t = Math.max(-1, Math.min(1, turn || 0));

  if (style === 'beanie') {
    // Native enlarged knit beanie clearing SHORT_D (±134, crown -175) with crisp uniform strokes.
    const domeD =
      'M -134 -64 C -144 -144 -90 -184 0 -184 C 90 -184 144 -144 134 -64 Z';
    const cuffD =
      'M -142 -78 C -86 -96 86 -96 142 -78 L 146 -42 C 88 -60 -88 -60 -146 -42 Z';
    return (
      <g>
        {/* pom-pom sitting snugly atop the crown */}
        <circle cx={0} cy={-194} r={24} fill={color} stroke={ink} strokeWidth={STROKE.outline} />
        <path
          d="M -11 -201 C -4 -210 9 -210 13 -201"
          fill="none"
          stroke={light}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.55}
        />

        {/* dome */}
        <path d={domeD} fill={color} />
        <clipPath id={clipId}>
          <path d={domeD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          {rearWashAlpha > 0 ? (
            <path d={domeD} fill="#000000" opacity={rearWashAlpha} />
          ) : null}
          <ellipse cx={sh.cx * 1.12} cy={-122} rx={108} ry={108} fill="#000000" opacity={sh.alpha} />
          <path
            d={
              t > 0
                ? 'M 36 -164 C 78 -156 110 -126 116 -88'
                : 'M -36 -164 C -78 -156 -110 -126 -116 -88'
            }
            fill="none"
            stroke={light}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={backView ? 0.2 : 0.45}
          />
        </g>
        <path d={domeD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />

        {/* snug ribbed fold-up cuff */}
        <path d={cuffD} fill={color} />
        <clipPath id={`${clipId}-cuff`}>
          <path d={cuffD} />
        </clipPath>
        <g clipPath={`url(#${clipId}-cuff)`} fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="butt">
          {[-112, -84, -56, -28, 0, 28, 56, 84, 112].map((x) => (
            <path key={x} d={`M ${x} -102 V -34`} />
          ))}
        </g>
        <path d={cuffD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      </g>
    );
  }

  if (style === 'cap') {
    const visorDir = Math.abs(t) <= 0.25 ? 0 : t < 0 ? -1 : 1;
    const domeD =
      'M -138 -62 C -144 -146 -88 -194 0 -194 C 88 -194 144 -146 138 -62 C 74 -84 -74 -84 -138 -62 Z';
    return (
      <g>
        {/* visor swings cleanly toward look direction and centers near 0 (hidden in back view) */}
        {!backView ? (
          <path
            d={
              visorDir === 0
                ? 'M -104 -68 C -62 -82 62 -82 104 -68 C 94 -40 48 -28 0 -28 C -48 -28 -94 -40 -104 -68 Z'
                : visorDir > 0
                  ? 'M 72 -70 C 158 -78 210 -56 218 -32 C 168 -36 116 -48 68 -54 Z'
                  : 'M -72 -70 C -158 -78 -210 -56 -218 -32 C -168 -36 -116 -48 -68 -54 Z'
            }
            fill={dark}
            stroke={ink}
            strokeWidth={STROKE.outline}
            strokeLinejoin="round"
          />
        ) : null}
        <path d={domeD} fill={color} />
        <clipPath id={clipId}>
          <path d={domeD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          {rearWashAlpha > 0 ? (
            <path d={domeD} fill="#000000" opacity={rearWashAlpha} />
          ) : null}
          <ellipse cx={sh.cx} cy={-124} rx={110} ry={108} fill="#000000" opacity={sh.alpha} />
          <path
            d="M -46 -190 C -28 -150 -24 -108 -26 -74 M 46 -190 C 28 -150 24 -108 26 -74"
            fill="none"
            stroke={dark}
            strokeWidth={4.5}
            opacity={0.45}
          />
          <path
            d={
              t > 0
                ? 'M 34 -176 C 74 -168 106 -138 116 -96'
                : 'M -34 -176 C -74 -168 -106 -138 -116 -96'
            }
            fill="none"
            stroke={light}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={backView ? 0.2 : 0.45}
          />
        </g>
        <path d={domeD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        {backView ? (
          <g>
            <path d="M -32 -74 C -28 -96 28 -96 32 -74 Z" fill={COLORS.head} opacity={0.22} />
            <path d="M -32 -74 C -28 -96 28 -96 32 -74" fill="none" stroke={ink} strokeWidth={STROKE.detail} />
            <rect x={-30} y={-82} width={60} height={10} rx={5} fill={dark} stroke={ink} strokeWidth={4} />
          </g>
        ) : null}
        <circle cx={0} cy={-194} r={10} fill={dark} stroke={ink} strokeWidth={STROKE.detail} />
      </g>
    );
  }

  if (style === 'brim') {
    const crownD =
      'M -126 -70 C -132 -152 -78 -196 0 -196 C 78 -196 132 -152 126 -70 C 66 -90 -66 -90 -126 -70 Z';
    return (
      <g>
        <ellipse cx={0} cy={-64} rx={192} ry={34} fill={color} stroke={ink} strokeWidth={STROKE.outline} />
        <ellipse cx={0} cy={-62} rx={148} ry={19} fill="#000000" opacity={0.18} />
        <path d={crownD} fill={color} />
        <clipPath id={clipId}>
          <path d={crownD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          {rearWashAlpha > 0 ? <path d={crownD} fill="#000000" opacity={rearWashAlpha} /> : null}
          <ellipse cx={sh.cx * 0.9} cy={-130} rx={108} ry={108} fill="#000000" opacity={sh.alpha} />
          <path
            d={
              t > 0
                ? 'M 32 -178 C 68 -170 98 -142 106 -104'
                : 'M -32 -178 C -68 -170 -98 -142 -106 -104'
            }
            fill="none"
            stroke={light}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={backView ? 0.18 : 0.4}
          />
        </g>
        <path d={crownD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path
          d="M -124 -90 C -66 -108 66 -108 124 -90 L 128 -68 C 66 -88 -66 -88 -128 -68 Z"
          fill={dark}
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (style === 'straw') {
    // Luffy-inspired straw hat using `brim` geometry: wide woven golden brim,
    // rounded dome crown, subtle straw weave lines, and permanent red ribbon.
    const straw = '#EBC85A';
    const strawTone = tones(straw);
    const ribbon = '#C83228';
    const crownD =
      'M -126 -70 C -132 -150 -82 -192 0 -192 C 82 -192 132 -150 126 -70 C 66 -90 -66 -90 -126 -70 Z';
    const bandD =
      'M -125 -99 C -66 -117 66 -117 125 -99 L 128 -68 C 66 -88 -66 -88 -128 -68 Z';
    const rimAngles = [20, 40, 60, 80, 100, 120, 140, 160];

    return (
      <g>
        {/* wide circular straw brim */}
        <ellipse cx={0} cy={-64} rx={212} ry={36} fill={straw} stroke={ink} strokeWidth={STROKE.outline} />
        {/* subtle woven brim ring & front rim ticks */}
        <ellipse
          cx={0}
          cy={-64}
          rx={182}
          ry={28}
          fill="none"
          stroke={strawTone.shade}
          strokeWidth={3}
          opacity={0.55}
        />
        <g stroke={strawTone.shade} strokeWidth={2.5} strokeLinecap="round" opacity={0.48}>
          {rimAngles.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={Math.cos(rad) * 182}
                y1={-64 + Math.sin(rad) * 28}
                x2={Math.cos(rad) * 206}
                y2={-64 + Math.sin(rad) * 34.5}
              />
            );
          })}
        </g>
        {/* cast shadow of crown onto brim */}
        <ellipse cx={0} cy={-62} rx={146} ry={20} fill="#000000" opacity={0.16} />

        {/* rounded straw crown */}
        <path d={crownD} fill={straw} />
        <clipPath id={clipId}>
          <path d={crownD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          {/* subtle woven crown bands */}
          <path
            d="M -128 -126 C -64 -144 64 -144 128 -126 M -110 -158 C -50 -174 50 -174 110 -158"
            fill="none"
            stroke={strawTone.shade}
            strokeWidth={2.8}
            opacity={0.35}
          />
          {rearWashAlpha > 0 ? <path d={crownD} fill="#000000" opacity={rearWashAlpha} /> : null}
          <ellipse cx={sh.cx * 0.9} cy={-130} rx={108} ry={108} fill="#000000" opacity={sh.alpha} />
          <path
            d={
              t > 0
                ? 'M 32 -176 C 68 -168 98 -142 106 -108'
                : 'M -32 -176 C -68 -168 -98 -142 -106 -108'
            }
            fill="none"
            stroke={strawTone.light}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={backView ? 0.18 : 0.45}
          />
        </g>
        <path d={crownD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />

        {/* permanent red ribbon band */}
        <path d={bandD} fill={ribbon} />
        <clipPath id={`${clipId}-band`}>
          <path d={bandD} />
        </clipPath>
        <g clipPath={`url(#${clipId}-band)`}>
          {rearWashAlpha > 0 ? <path d={bandD} fill="#000000" opacity={rearWashAlpha} /> : null}
          <ellipse cx={sh.cx * 0.9} cy={-92} rx={108} ry={60} fill="#000000" opacity={sh.alpha} />
        </g>
        <path d={bandD} fill="none" stroke={ink} strokeWidth={STROKE.detail} strokeLinejoin="round" />
      </g>
    );
  }

  if (style === 'bucket') {
    // Native enlarged bucket hat clearing SHORT_D cleanly with uniform ink strokes.
    const domeD =
      'M -128 -76 C -122 -152 -74 -178 0 -178 C 74 -178 122 -152 128 -76 Z';
    return (
      <g>
        <path d={domeD} fill={color} />
        <clipPath id={clipId}>
          <path d={domeD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          {rearWashAlpha > 0 ? <path d={domeD} fill="#000000" opacity={rearWashAlpha} /> : null}
          <ellipse cx={sh.cx * 1.1} cy={-122} rx={100} ry={98} fill="#000000" opacity={sh.alpha} />
        </g>
        <path d={domeD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        {/* sloped downward bucket brim */}
        <path
          d="M -130 -78 C -80 -96 80 -96 130 -78 L 166 -38 C 98 -56 -98 -56 -166 -38 Z"
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinejoin="round"
        />
        <path
          d="M -146 -58 C -82 -74 82 -74 146 -58"
          fill="none"
          stroke={dark}
          strokeWidth={4.2}
          strokeLinecap="round"
          opacity={0.7}
        />
      </g>
    );
  }

  if (style === 'beret') {
    // Native enlarged beret clearing SHORT_D with uniform ink strokes.
    const beretD =
      'M -138 -74 C -168 -126 -108 -182 -12 -182 C 80 -182 166 -156 150 -108 C 138 -72 80 -64 14 -66 C -54 -68 -118 -62 -138 -74 Z';
    return (
      <g>
        {/* little stem on top */}
        <path
          d="M 0 -182 C 2 -200 12 -206 18 -204"
          fill="none"
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinecap="round"
        />
        <path d={beretD} fill={color} />
        <clipPath id={clipId}>
          <path d={beretD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          {rearWashAlpha > 0 ? <path d={beretD} fill="#000000" opacity={rearWashAlpha} /> : null}
          <ellipse cx={sh.cx * 1.12 + 12} cy={-118} rx={118} ry={94} fill="#000000" opacity={sh.alpha} />
          <path
            d="M -98 -134 C -62 -164 -2 -174 50 -166"
            fill="none"
            stroke={light}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={backView ? 0.16 : 0.38}
          />
        </g>
        <path d={beretD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      </g>
    );
  }

  if (style === 'crown') {
    const crownD =
      'M -102 -84 L -116 -166 L -54 -128 L 0 -192 L 54 -128 L 116 -166 L 102 -84 C 66 -98 -66 -98 -102 -84 Z';
    return (
      <g>
        <path d={crownD} fill="#E8B84B" />
        <clipPath id={clipId}>
          <path d={crownD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={sh.cx} cy={-130} rx={82} ry={90} fill="#9A6E18" opacity={Math.min(0.45, sh.alpha + 0.12)} />
          <path d="M -84 -102 C -42 -114 42 -114 84 -102" fill="none" stroke="#FCE59B" strokeWidth={8} strokeLinecap="round" opacity={0.55} />
        </g>
        <path d={crownD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        {!backView ? (
          <>
            <circle cx={0} cy={-122} r={11} fill="#C83228" stroke={ink} strokeWidth={STROKE.detail} />
            <circle cx={-56} cy={-110} r={8.5} fill="#3B8C88" stroke={ink} strokeWidth={STROKE.detail} />
            <circle cx={56} cy={-110} r={8.5} fill="#3B8C88" stroke={ink} strokeWidth={STROKE.detail} />
          </>
        ) : null}
        <circle cx={0} cy={-194} r={9} fill="#FCE59B" stroke={ink} strokeWidth={STROKE.detail} />
        <circle cx={-116} cy={-168} r={8} fill="#FCE59B" stroke={ink} strokeWidth={STROKE.detail} />
        <circle cx={116} cy={-168} r={8} fill="#FCE59B" stroke={ink} strokeWidth={STROKE.detail} />
      </g>
    );
  }

  if (style === 'wizard') {
    const brimD = 'M -184 -68 C -140 -106 140 -106 184 -68 C 148 -36 -148 -36 -184 -68 Z';
    const coneD = 'M -116 -78 C -98 -164 -48 -248 26 -292 C 42 -254 24 -224 44 -204 C 82 -166 106 -122 116 -78 C 58 -96 -58 -96 -116 -78 Z';
    return (
      <g>
        <path d={brimD} fill={dark} stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d={coneD} fill={color} />
        <clipPath id={clipId}>
          <path d={coneD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={sh.cx} cy={-172} rx={88} ry={142} fill="#000000" opacity={Math.min(0.36, sh.alpha + 0.08)} />
          <path d="M -92 -92 C -48 -108 48 -108 92 -92" fill="none" stroke="#E8B84B" strokeWidth={18} />
        </g>
        <path d={coneD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        {!backView ? (
          <path
            d="M -18 -154 L -12 -140 L 4 -140 L -8 -130 L -4 -116 L -18 -124 L -32 -116 L -28 -130 L -40 -140 L -24 -140 Z"
            fill="#E8B84B"
            stroke={ink}
            strokeWidth={STROKE.detail * 0.7}
            strokeLinejoin="round"
          />
        ) : null}
      </g>
    );
  }

  if (style === 'tophat') {
    const brimD = 'M -172 -68 C -132 -98 132 -98 172 -68 C 140 -40 -140 -40 -172 -68 Z';
    const cylD = 'M -104 -74 L -116 -228 C -56 -246 56 -246 116 -228 L 104 -74 C 52 -90 -52 -90 -104 -74 Z';
    return (
      <g>
        <path d={brimD} fill={dark} stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d={cylD} fill={color} />
        <clipPath id={clipId}>
          <path d={cylD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={sh.cx} cy={-152} rx={82} ry={124} fill="#000000" opacity={Math.min(0.38, sh.alpha + 0.08)} />
          <path d="M -112 -98 C -52 -114 52 -114 112 -98 L 112 -74 C 52 -90 -52 -90 -112 -74 Z" fill="#C83228" />
          <path d="M -68 -210 L -60 -122" fill="none" stroke={light} strokeWidth={10} strokeLinecap="round" opacity={0.32} />
        </g>
        <path d={cylD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      </g>
    );
  }

  if (style === 'cowboy') {
    const brimD = 'M -204 -86 C -162 -118 -118 -100 -88 -84 C -40 -70 40 -70 88 -84 C 118 -100 162 -118 204 -86 C 170 -38 118 -34 62 -44 C 20 -52 -20 -52 -62 -44 C -118 -34 -170 -38 -204 -86 Z';
    const crownD = 'M -110 -78 C -118 -146 -84 -198 -40 -198 C -20 -198 -10 -184 0 -184 C 10 -184 20 -198 40 -198 C 84 -198 118 -146 110 -78 C 56 -96 -56 -96 -110 -78 Z';
    return (
      <g>
        <path d={brimD} fill={dark} stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d={crownD} fill={color} />
        <clipPath id={clipId}>
          <path d={crownD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={sh.cx} cy={-136} rx={86} ry={96} fill="#000000" opacity={Math.min(0.32, sh.alpha + 0.06)} />
          <path d="M -114 -98 C -56 -116 56 -116 114 -98 L 114 -78 C 56 -96 -56 -96 -114 -78 Z" fill="#4E3122" />
        </g>
        <path d={crownD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      </g>
    );
  }

  if (style === 'chef') {
    const bandD = 'M -126 -64 C -74 -82 74 -82 126 -64 L 122 -128 C 72 -146 -72 -146 -122 -128 Z';
    const puffD =
      'M -124 -120 C -162 -142 -162 -196 -124 -216 C -114 -258 -68 -282 -26 -268 C -6 -292 6 -292 26 -268 C 68 -282 114 -258 124 -216 C 162 -196 162 -142 124 -120 C 74 -138 -74 -138 -124 -120 Z';
    return (
      <g>
        <path d={puffD} fill="#F8F6F2" />
        <clipPath id={clipId}>
          <path d={puffD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={sh.cx} cy={-196} rx={96} ry={108} fill="#D6D2CA" opacity={0.42 + (backView ? 0.14 : 0)} />
        </g>
        <g fill="none" stroke={ink} strokeWidth={4.2} strokeLinecap="round" opacity={0.42}>
          <path d="M -54 -144 L -62 -206" />
          <path d="M 0 -148 L 0 -216" />
          <path d="M 54 -144 L 62 -206" />
        </g>
        <path d={puffD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d={bandD} fill="#FFFFFF" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
      </g>
    );
  }

  if (style === 'bandanaCap') {
    const capD = 'M -128 -52 C -144 -136 -84 -176 0 -176 C 84 -176 144 -136 128 -52 C 74 -72 -74 -72 -128 -52 Z';
    const knotX = (backView ? 1 : -1) * 114 + (backView ? -t : t) * 16;
    return (
      <g>
        {/* trailing bandana tails */}
        <path
          d={`M ${knotX} -64 L ${knotX + (backView ? 42 : -44)} -16 L ${knotX + (backView ? 20 : -20)} -8 Z`}
          fill={dark}
          stroke={ink}
          strokeWidth={STROKE.outline * 0.85}
          strokeLinejoin="round"
        />
        <path
          d={`M ${knotX} -64 L ${knotX + (backView ? 56 : -58)} -44 L ${knotX + (backView ? 38 : -38)} -24 Z`}
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.outline * 0.85}
          strokeLinejoin="round"
        />
        <path d={capD} fill={color} />
        <clipPath id={clipId}>
          <path d={capD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={sh.cx} cy={-114} rx={sh.rx} ry={96} fill="#000000" opacity={Math.min(0.32, sh.alpha + rearWashAlpha)} />
        </g>
        <path d={capD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d="M -126 -62 C -74 -82 74 -82 126 -62" fill="none" stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" strokeDasharray="10 12" opacity={0.7} />
        <circle cx={knotX} cy={-64} r={14} fill={color} stroke={ink} strokeWidth={STROKE.outline * 0.85} />
      </g>
    );
  }

  // headband — native enlarged fit matching uniform stroke width
  return (
    <g>
      <path
        d="M -130 -64 C -76 -88 76 -88 130 -64 L 132 -38 C 76 -62 -76 -62 -132 -38 Z"
        fill={color}
        stroke={ink}
        strokeWidth={STROKE.outline}
        strokeLinejoin="round"
      />
      <path
        d="M -128 -51 C -76 -75 76 -75 128 -51"
        fill="none"
        stroke={COLORS.head}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.85}
      />
    </g>
  );
};

export const Eyewear: FC<{
  style?: EyewearStyle;
  ink?: string;
  turn?: number;
  turnY?: number;
  faceSqueeze?: number;
  profile?: -1 | 0 | 1;
  eyeXOverride?: number;
  eyeScaleXOverride?: number;
  eyeDesign?: EyeDesign;
}> = ({
  style = 'none',
  ink = COLORS.ink,
  turn = 0,
  turnY = 0,
  faceSqueeze = 1,
  profile = 0,
  eyeXOverride,
  eyeScaleXOverride = 1,
  eyeDesign = 'classic',
}) => {
  const uid = useId().replace(/:/g, '');
  if (style === 'none') return null;
  const ft = computeFaceTurnTransform(turn, turnY, faceSqueeze);
  const isGiant = eyeDesign === 'giantAnime';
  const isBig = eyeDesign === 'bigSclera';
  const framePad = isGiant ? 7 : isBig ? 4 : 0;
  const lensY = isGiant ? -2 : isBig ? -6 : -4;
  const templeEnd = 165;

  // In side/rear profile, show only the near foreshortened lens with a temple arm heading back into the hair.
  if (profile !== 0) {
    const p = profile;
    const cx = p * (eyeXOverride ?? 62);
    const sx = eyeScaleXOverride;
    const clipId = `eye-prof-${uid}`;
    const profTilt = computeProfileTiltTransform(ft);
    return (
      <g>
        <clipPath id={clipId}>
          <path d={HEAD_D} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <g transform={`${profTilt} translate(${cx} 10) scale(${sx * FACE_BASE_SCALE} ${FACE_BASE_SCALE}) translate(${-cx} -10)`}>
          {style === 'round' ? (
            <g>
              <circle cx={cx} cy={lensY} r={27 + framePad} fill={COLORS.lens} fillOpacity={0.28} stroke={ink} strokeWidth={STROKE.outline} />
              <path
                d={`M ${cx - p * (27 + framePad)} ${lensY - 3} L ${-p * 42} -14 M ${cx + p * (27 + framePad)} ${lensY - 2} L ${p * 119} ${lensY - 4}`}
                fill="none"
                stroke={ink}
                strokeWidth={STROKE.detail}
                strokeLinecap="round"
              />
            </g>
          ) : style === 'square' ? (
            <g>
              <rect
                x={cx - (54 + framePad * 1.2) / 2}
                y={-28 - framePad * 0.9}
                width={54 + framePad * 1.2}
                height={46 + framePad * 1.8}
                rx={10}
                fill={COLORS.lens}
                fillOpacity={0.24}
                stroke={ink}
                strokeWidth={STROKE.outline}
              />
              <path
                d={`M ${cx - p * (27 + framePad * 0.6)} -14 L ${-p * 42} -16 M ${cx + p * (27 + framePad * 0.6)} -10 L ${p * 119} -12`}
                fill="none"
                stroke={ink}
                strokeWidth={STROKE.outline}
                strokeLinecap="round"
              />
            </g>
          ) : style === 'shades' ? (
            <g>
              <path
                d={`M ${cx - 32} ${-24 - framePad * 0.9} L ${cx + 32} ${-24 - framePad * 0.9} C ${cx + 32} 10 ${cx + 18} ${24 + framePad * 0.9} ${cx} ${24 + framePad * 0.9} C ${cx - 18} ${24 + framePad * 0.9} ${cx - 32} 10 ${cx - 32} ${-24 - framePad * 0.9} Z`}
                fill={ink}
                stroke={ink}
                strokeWidth={STROKE.outline}
                strokeLinejoin="round"
              />
              <path
                d={`M ${cx - p * 32} -16 L ${-p * 42} -16 M ${cx + p * 32} -14 L ${p * 119} -12`}
                fill="none"
                stroke={ink}
                strokeWidth={STROKE.outline}
                strokeLinecap="round"
              />
              <path
                d={`M ${cx - 14} -12 L ${cx - 2} 8`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={4.5}
                strokeLinecap="round"
                opacity={0.45}
              />
            </g>
          ) : style === 'heart' ? (
            <g>
              <path
                d={`M ${cx} ${lensY + 22} C ${cx - 32} ${lensY + 2} ${cx - 36} ${lensY - 26} ${cx - 14} ${lensY - 28} C ${cx - 4} ${lensY - 29} ${cx} ${lensY - 18} ${cx} ${lensY - 14} C ${cx} ${lensY - 18} ${cx + 4} ${lensY - 29} ${cx + 14} ${lensY - 28} C ${cx + 36} ${lensY - 26} ${cx + 32} ${lensY + 2} ${cx} ${lensY + 22} Z`}
                fill="#D85B7C"
                fillOpacity={0.62}
                stroke={ink}
                strokeWidth={STROKE.outline}
                strokeLinejoin="round"
              />
              <path
                d={`M ${cx - p * 26} ${lensY - 10} L ${-p * 42} -14 M ${cx + p * 28} ${lensY - 8} L ${p * 119} -12`}
                fill="none"
                stroke={ink}
                strokeWidth={STROKE.detail}
                strokeLinecap="round"
              />
            </g>
          ) : style === 'star' ? (
            <g>
              {(() => {
                const outerR = 32 + framePad * 0.9;
                const innerR = outerR * 0.5;
                const pts: string[] = [];
                for (let i = 0; i < 10; i++) {
                  const a = -Math.PI / 2 + (i * Math.PI) / 5;
                  const r = i % 2 === 0 ? outerR : innerR;
                  pts.push(`${(cx + Math.cos(a) * r).toFixed(1)} ${(lensY + Math.sin(a) * r).toFixed(1)}`);
                }
                return (
                  <path
                    d={`M ${pts.join(' L ')} Z`}
                    fill="#E8B84B"
                    fillOpacity={0.78}
                    stroke={ink}
                    strokeWidth={STROKE.outline}
                    strokeLinejoin="round"
                  />
                );
              })()}
              <path
                d={`M ${cx - p * 22} ${lensY - 6} L ${-p * 42} -14 M ${cx + p * 28} ${lensY - 6} L ${p * 119} -12`}
                fill="none"
                stroke={ink}
                strokeWidth={STROKE.detail}
                strokeLinecap="round"
              />
            </g>
          ) : style === 'monocle' ? (
            // Monocle sits on the character's right eye (visible when facing left, p === -1).
            p < 0 ? (
              <g>
                <circle cx={cx} cy={lensY} r={27 + framePad} fill={COLORS.lens} fillOpacity={0.3} stroke="#D8A84E" strokeWidth={STROKE.outline + 1.5} />
                <circle cx={cx} cy={lensY} r={29 + framePad} fill="none" stroke={ink} strokeWidth={STROKE.detail * 0.85} />
                <path
                  d={`M ${cx - 10} ${lensY - 12} Q ${cx - 2} ${lensY - 18} ${cx + 6} ${lensY - 12}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.75}
                />
                <path
                  d={`M ${cx - (27 + framePad)} ${lensY + 6} C ${cx - (44 + framePad)} ${lensY + 34} ${cx - (32 + framePad)} ${lensY + 74} ${cx - (14 + framePad)} ${lensY + 96}`}
                  fill="none"
                  stroke="#D8A84E"
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeDasharray="4 5"
                />
              </g>
            ) : null
          ) : style === 'eyepatch' ? (
            // Eyepatch covers the character's right eye (p < 0 shows patch; p > 0 shows strap only).
            <g>
              <path
                d={`M ${-p * 42} -56 L ${p * 119} -46`}
                fill="none"
                stroke={ink}
                strokeWidth={10}
                strokeLinecap="round"
              />
              {p < 0 ? (
                <path
                  d={`M ${cx - 28} ${lensY - 20} L ${cx + 28} ${lensY - 16} C ${cx + 30} ${lensY + 18} ${cx + 14} ${lensY + 30} ${cx - 2} ${lensY + 30} C ${cx - 20} ${lensY + 30} ${cx - 32} ${lensY + 16} ${cx - 28} ${lensY - 20} Z`}
                  fill={ink}
                  stroke={ink}
                  strokeWidth={STROKE.outline}
                  strokeLinejoin="round"
                />
              ) : null}
            </g>
          ) : (
            <g>
              <rect
                x={p > 0 ? 18 : -124}
                y={-26 - framePad * 0.9}
                width={106}
                height={42 + framePad * 1.9}
                rx={18}
                fill="#3E7C74"
                fillOpacity={0.78}
                stroke={ink}
                strokeWidth={STROKE.outline}
              />
              <path
                d={`M ${p > 0 ? 18 : -18} -8 L ${-p * 42} -14 M ${p > 0 ? 124 : -124} -10 L ${p * 119} -12`}
                fill="none"
                stroke={ink}
                strokeWidth={STROKE.outline}
                strokeLinecap="round"
              />
            </g>
          )}
          </g>
        </g>
      </g>
    );
  }

  const wrapFront = (node: ReactNode) => {
    if (!ft.shouldClip) {
      return <g transform={ft.svgTransform}>{node}</g>;
    }
    const clipId = `eye-front-${uid}`;
    return (
      <g>
        <clipPath id={clipId}>
          <path d={HEAD_D} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <g transform={ft.svgTransform}>{node}</g>
        </g>
      </g>
    );
  };

  if (style === 'round') {
    const r = 27 + framePad;
    const cx = 48 + (isGiant ? 2 : isBig ? -3 : 0);
    return wrapFront(
      <>
        <circle cx={-cx} cy={lensY} r={r} fill={COLORS.lens} fillOpacity={0.28} stroke={ink} strokeWidth={STROKE.outline} />
        <circle cx={cx} cy={lensY} r={r} fill={COLORS.lens} fillOpacity={0.28} stroke={ink} strokeWidth={STROKE.outline} />
        <path
          d={`M ${-(cx - r)} ${lensY - 2} Q 0 ${lensY - 9} ${cx - r} ${lensY - 2} M ${-(cx + r)} ${lensY - 3} L ${-templeEnd} -14 M ${cx + r} ${lensY - 3} L ${templeEnd} -14`}
          fill="none"
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinecap="round"
        />
        <path
          d={`M ${-(cx + 16)} ${lensY - 12} Q ${-(cx + 6)} ${lensY - 18} ${-(cx - 6)} ${lensY - 14} M ${cx - 16} ${lensY - 12} Q ${cx - 6} ${lensY - 18} ${cx + 6} ${lensY - 14}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={4.5}
          strokeLinecap="round"
          opacity={0.8}
        />
      </>,
    );
  }

  if (style === 'square') {
    const w = 58 + framePad * 1.4;
    const h = 46 + framePad * 1.8;
    const inner = isGiant ? 16 : isBig ? 17 : 20;
    const top = -28 - framePad * 0.9;
    return wrapFront(
      <>
        <rect x={-(inner + w)} y={top} width={w} height={h} rx={10} fill={COLORS.lens} fillOpacity={0.24} stroke={ink} strokeWidth={STROKE.outline} />
        <rect x={inner} y={top} width={w} height={h} rx={10} fill={COLORS.lens} fillOpacity={0.24} stroke={ink} strokeWidth={STROKE.outline} />
        <path
          d={`M ${-inner} -10 H ${inner} M ${-(inner + w)} -14 L ${-templeEnd} -16 M ${inner + w} -14 L ${templeEnd} -16`}
          fill="none"
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinecap="round"
        />
      </>,
    );
  }

  if (style === 'shades') {
    const top = -24 - framePad * 0.9;
    const bot = 24 + framePad * 0.9;
    const inner = isGiant ? 12 : 16;
    const outer = 84 + framePad * 1.1;
    const mid = (inner + outer) / 2;
    return wrapFront(
      <>
        <path
          d={`M ${-outer} ${top} L ${-inner} ${top} C ${-inner} ${bot - 16} ${-(mid - 22)} ${bot} ${-mid} ${bot} C ${-(mid + 24)} ${bot} ${-outer} ${bot - 16} ${-outer} ${top} Z`}
          fill={ink}
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinejoin="round"
        />
        <path
          d={`M ${inner} ${top} L ${outer} ${top} C ${outer} ${bot - 16} ${mid + 24} ${bot} ${mid} ${bot} C ${mid - 22} ${bot} ${inner} ${bot - 16} ${inner} ${top} Z`}
          fill={ink}
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinejoin="round"
        />
        <path
          d={`M ${-inner} -16 H ${inner} M ${-outer} -18 L ${-templeEnd} -16 M ${outer} -18 L ${templeEnd} -16`}
          fill="none"
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinecap="round"
        />
        <path
          d={`M ${-(mid + 20)} ${top + 12} L ${-(mid + 6)} ${bot - 16} M ${-(mid + 6)} ${top + 12} L ${-(mid - 2)} ${bot - 25} M ${mid - 20} ${top + 12} L ${mid - 6} ${bot - 16} M ${mid - 6} ${top + 12} L ${mid + 2} ${bot - 25}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={4.5}
          strokeLinecap="round"
          opacity={0.45}
        />
      </>,
    );
  }

  if (style === 'heart') {
    const heartAt = (hx: number, hy: number, sc = 1) =>
      `M ${hx} ${hy + 22 * sc} C ${hx - 32 * sc} ${hy + 2 * sc} ${hx - 36 * sc} ${hy - 26 * sc} ${hx - 14 * sc} ${hy - 28 * sc} C ${hx - 4 * sc} ${hy - 29 * sc} ${hx} ${hy - 18 * sc} ${hx} ${hy - 14 * sc} C ${hx} ${hy - 18 * sc} ${hx + 4 * sc} ${hy - 29 * sc} ${hx + 14 * sc} ${hy - 28 * sc} C ${hx + 36 * sc} ${hy - 26 * sc} ${hx + 32 * sc} ${hy + 2 * sc} ${hx} ${hy + 22 * sc} Z`;
    const cx = 48;
    const sc = 1 + framePad * 0.03;
    return wrapFront(
      <>
        <path d={heartAt(-cx, lensY, sc)} fill="#D85B7C" fillOpacity={0.62} stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d={heartAt(cx, lensY, sc)} fill="#D85B7C" fillOpacity={0.62} stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path
          d={`M ${-cx + 22} ${lensY - 8} Q 0 ${lensY - 14} ${cx - 22} ${lensY - 8} M ${-cx - 30} ${lensY - 10} L ${-templeEnd} -14 M ${cx + 30} ${lensY - 10} L ${templeEnd} -14`}
          fill="none"
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinecap="round"
        />
        <path d={`M ${-cx - 14} ${lensY - 14} Q ${-cx - 4} ${lensY - 18} ${-cx - 2} ${lensY - 8} M ${cx - 14} ${lensY - 14} Q ${cx - 4} ${lensY - 18} ${cx - 2} ${lensY - 8}`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </>,
    );
  }

  if (style === 'star') {
    const starAt = (sx: number, sy: number, outerR: number) => {
      const innerR = outerR * 0.5;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outerR : innerR;
        pts.push(`${(sx + Math.cos(a) * r).toFixed(1)} ${(sy + Math.sin(a) * r).toFixed(1)}`);
      }
      return `M ${pts.join(' L ')} Z`;
    };
    const cx = 48;
    const outerR = 32 + framePad * 0.9;
    return wrapFront(
      <>
        <path d={starAt(-cx, lensY, outerR)} fill="#E8B84B" fillOpacity={0.78} stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path d={starAt(cx, lensY, outerR)} fill="#E8B84B" fillOpacity={0.78} stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        <path
          d={`M ${-cx + 16} ${lensY - 4} H ${cx - 16} M ${-cx - outerR + 4} ${lensY - 8} L ${-templeEnd} -14 M ${cx + outerR - 4} ${lensY - 8} L ${templeEnd} -14`}
          fill="none"
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinecap="round"
        />
      </>,
    );
  }

  if (style === 'monocle') {
    const r = 27 + framePad;
    const cx = -48; // character's right eye
    return wrapFront(
      <>
        <circle cx={cx} cy={lensY} r={r} fill={COLORS.lens} fillOpacity={0.3} stroke="#D8A84E" strokeWidth={STROKE.outline + 1.5} />
        <circle cx={cx} cy={lensY} r={r + 2} fill="none" stroke={ink} strokeWidth={STROKE.detail * 0.85} />
        <path
          d={`M ${cx - 14} ${lensY - 12} Q ${cx - 4} ${lensY - 18} ${cx + 6} ${lensY - 12}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.75}
        />
        <path
          d={`M ${cx - r} ${lensY + 6} C ${cx - r - 20} ${lensY + 34} ${cx - r - 6} ${lensY + 74} ${cx - r + 14} ${lensY + 96}`}
          fill="none"
          stroke="#D8A84E"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray="4 5"
        />
      </>,
    );
  }

  if (style === 'eyepatch') {
    const cx = -48;
    return wrapFront(
      <>
        <path
          d={`M ${-templeEnd} -58 L ${cx + 22} ${lensY + 12} L ${templeEnd} -46`}
          fill="none"
          stroke={ink}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - 28} ${lensY - 20} L ${cx + 28} ${lensY - 16} C ${cx + 30} ${lensY + 18} ${cx + 14} ${lensY + 30} ${cx - 2} ${lensY + 30} C ${cx - 20} ${lensY + 30} ${cx - 32} ${lensY + 16} ${cx - 28} ${lensY - 20} Z`}
          fill={ink}
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinejoin="round"
        />
        <path d={`M ${cx - 14} ${lensY - 8} L ${cx + 4} ${lensY - 6}`} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={0.3} />
      </>,
    );
  }

  // visor
  const visorTop = -26 - framePad * 0.9;
  const visorH = 42 + framePad * 1.9;
  const visorW = 176 + framePad * 2.2;
  return wrapFront(
    <>
      <rect
        x={-visorW / 2}
        y={visorTop}
        width={visorW}
        height={visorH}
        rx={18}
        fill="#3E7C74"
        fillOpacity={0.78}
        stroke={ink}
        strokeWidth={STROKE.outline}
      />
      <path
        d={`M ${-visorW / 2 + 20} -10 L ${-visorW / 2 + 52} -10 M ${-visorW / 2 + 66} -10 L ${-visorW / 2 + 80} -10`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.55}
      />
      <path
        d={`M ${-visorW / 2} -8 L ${-templeEnd} -14 M ${visorW / 2} -8 L ${templeEnd} -14`}
        fill="none"
        stroke={ink}
        strokeWidth={STROKE.outline}
        strokeLinecap="round"
      />
    </>,
  );
};

// Headphones rendered natively enlarged over the head with subtle turn/back parallax.
export const HeadAccessory: FC<{
  style?: NeckAccessory;
  color?: string;
  ink?: string;
  turn?: number;
  backView?: boolean;
}> = ({
  style = 'none',
  color = COLORS.sweater,
  ink = COLORS.ink,
  turn = 0,
  backView = false,
}) => {
  if (style !== 'headphones') return null;
  const dark = tones(color).shade;
  const t = Math.max(-1, Math.min(1, turn || 0));
  const shiftX = (backView ? -t : t) * 8;
  const scaleX = 1 - Math.abs(t) * 0.06;
  return (
    <g transform={`translate(${shiftX.toFixed(1)} 0) scale(${scaleX.toFixed(3)} 1)`}>
      <path
        d="M -142 -14 C -152 -136 -85 -192 0 -192 C 85 -192 152 -136 142 -14"
        fill="none"
        stroke={ink}
        strokeWidth={22}
        strokeLinecap="round"
      />
      <path
        d="M -142 -14 C -152 -136 -85 -192 0 -192 C 85 -192 152 -136 142 -14"
        fill="none"
        stroke={backView ? dark : color}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <rect x={-161} y={-26} width={35} height={76} rx={17} fill={backView ? dark : color} stroke={ink} strokeWidth={STROKE.outline} />
      <rect x={-136} y={-15} width={10} height={54} rx={5} fill={dark} />
      <rect x={126} y={-26} width={35} height={76} rx={17} fill={backView ? dark : color} stroke={ink} strokeWidth={STROKE.outline} />
      <rect x={126} y={-15} width={10} height={54} rx={5} fill={dark} />
    </g>
  );
};

export type TorsoAccessoryProps = {
  style?: NeckAccessory;
  color?: string;
  ink?: string;
  /** Exact local neckline half-width in accessory-uniform units. */
  collarHalfW?: number;
  /** Exact local shoulder half-width in accessory-uniform units. */
  shoulderHalfW?: number;
  /** Exact local chest half-width in accessory-uniform units. */
  chestHalfW?: number;
  /** Exact local belly half-width in accessory-uniform units. */
  bellyHalfW?: number;
  /** Distance from neckline (y=0) down to torso hem (y=+torsoSpanY). */
  torsoSpanY?: number;
  backView?: boolean;
};

// Back layer drawn behind the torso on front/side views (e.g., cape mantle).
export const TorsoAccessoryBack: FC<TorsoAccessoryProps> = ({
  style = 'none',
  color = COLORS.sweater,
  ink = COLORS.ink,
  shoulderHalfW = 54,
  chestHalfW = 68,
  bellyHalfW = 82,
  torsoSpanY = 172,
  backView = false,
}) => {
  if (style !== 'cape' || backView) return null;
  const dark = tones(color).shade;
  const sw = Math.max(36, shoulderHalfW);
  const bw = Math.max(sw + 18, Math.max(chestHalfW, bellyHalfW) + 22);
  const len = Math.max(110, torsoSpanY * 1.12);
  return (
    <path
      d={`M ${-sw - 8} 4 C ${-sw - 22} ${len * 0.45} ${-bw - 10} ${len * 0.8} ${-bw - 14} ${len} Q 0 ${len + 18} ${bw + 14} ${len} C ${bw + 10} ${len * 0.8} ${sw + 22} ${len * 0.45} ${sw + 8} 4 Z`}
      fill={dark}
      stroke={ink}
      strokeWidth={STROKE.outline}
      strokeLinejoin="round"
    />
  );
};

// All torso accessories draw uniformly in neckline-anchored space where (0, 0)
// is the exact center of the character's collar/neckline. Never apply
// non-uniform scaleX !== scaleY from outside — circles, bowties, cameras,
// medals, and badges stay razor-crisp on every body shape and size!
export const TorsoAccessory: FC<TorsoAccessoryProps> = ({
  style = 'none',
  color = COLORS.sweater,
  ink = COLORS.ink,
  collarHalfW = 28,
  shoulderHalfW = 52,
  chestHalfW = 66,
  bellyHalfW = 80,
  torsoSpanY = 172,
  backView = false,
}) => {
  if (style === 'none' || style === 'headphones') return null;
  const dark = tones(color).shade;
  const light = tones(color).light;
  const cw = Math.max(24, Math.min(62, collarHalfW));
  const sw = Math.max(cw + 12, Math.min(110, shoulderHalfW));
  const bw = Math.max(sw + 8, Math.min(130, Math.max(chestHalfW, bellyHalfW)));
  const span = Math.max(76, Math.min(260, torsoSpanY));

  if (style === 'scarf') {
    const sx = cw + 22;
    const tailLen = Math.min(span * 0.62, 92);
    const tailX = cw * 0.85;
    return (
      <g>
        {!backView ? (
          <path
            d={`M ${tailX - 10} 10 L ${tailX + 22} 10 L ${tailX + 28} ${tailLen} L ${tailX + 6} ${tailLen - 10} L ${tailX - 6} ${tailLen + 6} Z`}
            fill={dark}
            stroke={ink}
            strokeWidth={STROKE.detail}
            strokeLinejoin="round"
          />
        ) : (
          <path
            d={`M -16 14 L -28 ${tailLen * 0.68} L -6 ${tailLen * 0.6} L 14 ${tailLen * 0.72} L 22 14 Z`}
            fill={dark}
            stroke={ink}
            strokeWidth={STROKE.detail}
            strokeLinejoin="round"
          />
        )}
        <path
          d={`M ${-sx} -16 C ${-cw * 0.8} 6 ${cw * 0.8} 6 ${sx} -16 C ${sx + 10} 0 ${sx + 2} 24 ${cw + 8} 30 C 12 36 -12 36 ${-(cw + 8)} 30 C ${-(sx + 2)} 24 ${-(sx + 10)} 0 ${-sx} -16 Z`}
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinejoin="round"
        />
        <path
          d={`M ${-(sx - 12)} 10 Q 0 24 ${sx - 12} 10`}
          fill="none"
          stroke={COLORS.head}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.7}
        />
      </g>
    );
  }

  if (style === 'bowtie') {
    if (backView) return null;
    const bx = 30;
    return (
      <g transform="translate(0 12)">
        <path
          d={`M 0 0 L ${-bx} -15 C ${-(bx + 6)} -6 ${-(bx + 6)} 6 ${-bx} 15 Z`}
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinejoin="round"
        />
        <path
          d={`M 0 0 L ${bx} -15 C ${bx + 6} -6 ${bx + 6} 6 ${bx} 15 Z`}
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinejoin="round"
        />
        <circle cx={0} cy={0} r={9} fill={dark} stroke={ink} strokeWidth={STROKE.detail} />
      </g>
    );
  }

  if (style === 'necktie') {
    if (backView) return null;
    const len = Math.max(58, Math.min(118, span * 0.62));
    return (
      <g transform="translate(0 6)">
        <path
          d={`M -9 10 L 9 10 L 16 ${len - 18} L 0 ${len} L -16 ${len - 18} Z`}
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinejoin="round"
        />
        <path
          d={`M -11 -2 L 11 -2 L 8 12 L -8 12 Z`}
          fill={dark}
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinejoin="round"
        />
        <path d={`M -4 26 L 6 ${len - 28}`} fill="none" stroke={light} strokeWidth={3.5} strokeLinecap="round" opacity={0.4} />
      </g>
    );
  }

  if (style === 'bandana') {
    const bx = cw + 20;
    if (backView) {
      return (
        <g>
          <path
            d={`M ${-bx} -6 C -16 14 16 14 ${bx} -6 L ${bx - 2} 14 C 16 32 -16 32 ${-(bx - 2)} 14 Z`}
            fill={color}
            stroke={ink}
            strokeWidth={STROKE.outline}
            strokeLinejoin="round"
          />
          <path d="M -6 16 L -22 46 L -4 40 Z" fill={dark} stroke={ink} strokeWidth={STROKE.detail} strokeLinejoin="round" />
          <path d="M 6 16 L 22 46 L 4 40 Z" fill={dark} stroke={ink} strokeWidth={STROKE.detail} strokeLinejoin="round" />
          <circle cx={0} cy={14} r={8.5} fill={dark} stroke={ink} strokeWidth={STROKE.detail} />
        </g>
      );
    }
    const bibH = Math.min(72, Math.max(46, span * 0.36));
    return (
      <g>
        <path
          d={`M ${-bx} -6 C ${-cw * 0.6} 10 ${cw * 0.6} 10 ${bx} -6 L ${bx * 0.64} 28 L 0 ${bibH} L ${-bx * 0.64} 28 Z`}
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.outline}
          strokeLinejoin="round"
        />
        <path
          d={`M ${-(bx * 0.56)} 18 L 0 ${bibH - 12} L ${bx * 0.56} 18`}
          fill="none"
          stroke={COLORS.head}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray="6 7"
          opacity={0.75}
        />
      </g>
    );
  }

  if (style === 'medal') {
    const drop = Math.max(46, Math.min(82, span * 0.4));
    return (
      <g>
        <path
          d={`M ${-cw * 0.86} -4 L 0 ${drop} L ${cw * 0.86} -4`}
          fill="none"
          stroke={color}
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${-cw * 0.86} -4 L 0 ${drop} L ${cw * 0.86} -4`}
          fill="none"
          stroke={ink}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.18}
        />
        {!backView ? (
          <g transform={`translate(0 ${drop})`}>
            <circle cx={0} cy={12} r={20} fill="#E8B84B" stroke={ink} strokeWidth={STROKE.outline * 0.85} />
            <circle cx={0} cy={12} r={14} fill="none" stroke="#9A6E18" strokeWidth={2.5} />
            <path
              d="M 0 3 L 2.8 8.8 L 9 9.6 L 4.5 13.8 L 5.6 20 L 0 17 L -5.6 20 L -4.5 13.8 L -9 9.6 L -2.8 8.8 Z"
              fill="#FCE59B"
              stroke={ink}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </g>
        ) : null}
      </g>
    );
  }

  if (style === 'camera') {
    const drop = Math.max(44, Math.min(78, span * 0.38));
    return (
      <g>
        <path
          d={`M ${-cw * 0.92} -4 C ${-cw * 0.9} ${drop * 0.72} -24 ${drop} 0 ${drop} C 24 ${drop} ${cw * 0.9} ${drop * 0.72} ${cw * 0.92} -4`}
          fill="none"
          stroke={ink}
          strokeWidth={6}
          strokeLinecap="round"
        />
        {!backView ? (
          <g transform={`translate(0 ${drop})`}>
            <rect x={-12} y={-10} width={24} height={12} rx={3} fill="#C8C4BC" stroke={ink} strokeWidth={STROKE.detail} />
            <rect x={-28} y={-4} width={56} height={36} rx={7} fill="#3A3840" stroke={ink} strokeWidth={STROKE.outline * 0.85} />
            <rect x={-26} y={-2} width={52} height={10} rx={3} fill={color} opacity={0.85} />
            <circle cx={2} cy={16} r={12} fill="#C8C4BC" stroke={ink} strokeWidth={STROKE.detail} />
            <circle cx={2} cy={16} r={7.5} fill="#26304D" stroke={ink} strokeWidth={2} />
            <circle cx={-1} cy={13} r={2.5} fill="#FFFFFF" opacity={0.75} />
            <rect x={-21} y={1} width={10} height={6} rx={2} fill="#FCE59B" stroke={ink} strokeWidth={1.6} />
          </g>
        ) : null}
      </g>
    );
  }

  if (style === 'lanyard') {
    const drop = Math.max(48, Math.min(84, span * 0.42));
    return (
      <g>
        <path
          d={`M ${-cw * 0.86} -4 L 0 ${drop} L ${cw * 0.86} -4`}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!backView ? (
          <g transform={`translate(0 ${drop})`}>
            <rect x={-5} y={-4} width={10} height={12} rx={2} fill="#8F979B" stroke={ink} strokeWidth={2} />
            <rect x={-20} y={8} width={40} height={50} rx={5} fill="#F8F6F2" stroke={ink} strokeWidth={STROKE.outline * 0.8} />
            <rect x={-18} y={10} width={36} height={12} rx={2} fill={color} />
            <circle cx={-8} cy={34} r={6} fill="#C8C4BC" />
            <line x1={2} y1={31} x2={13} y2={31} stroke="#8F979B" strokeWidth={3} strokeLinecap="round" />
            <line x1={2} y1={38} x2={11} y2={38} stroke="#C8C4BC" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={-12} y1={48} x2={12} y2={48} stroke="#C8C4BC" strokeWidth={2.5} strokeLinecap="round" />
          </g>
        ) : null}
      </g>
    );
  }

  if (style === 'backpack') {
    const strapX = Math.max(cw + 10, sw * 0.78);
    if (!backView) {
      return (
        <g>
          <path
            d={`M ${-strapX} 2 C ${-strapX - 6} ${span * 0.3} ${-strapX + 2} ${span * 0.56} ${-bw * 0.78} ${span * 0.7}`}
            fill="none"
            stroke={dark}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d={`M ${-strapX} 2 C ${-strapX - 6} ${span * 0.3} ${-strapX + 2} ${span * 0.56} ${-bw * 0.78} ${span * 0.7}`}
            fill="none"
            stroke={color}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <path
            d={`M ${strapX} 2 C ${strapX + 6} ${span * 0.3} ${strapX - 2} ${span * 0.56} ${bw * 0.78} ${span * 0.7}`}
            fill="none"
            stroke={dark}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d={`M ${strapX} 2 C ${strapX + 6} ${span * 0.3} ${strapX - 2} ${span * 0.56} ${bw * 0.78} ${span * 0.7}`}
            fill="none"
            stroke={color}
            strokeWidth={8}
            strokeLinecap="round"
          />
        </g>
      );
    }
    const pw = Math.min(82, Math.max(54, sw * 1.12));
    const ph = Math.min(138, Math.max(92, span * 0.72));
    return (
      <g transform={`translate(0 ${span * 0.16})`}>
        {/* top grab handle */}
        <path d="M -16 4 C -16 -14 16 -14 16 4" fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" />
        {/* main rounded pack */}
        <rect x={-pw} y={4} width={pw * 2} height={ph} rx={22} fill={color} stroke={ink} strokeWidth={STROKE.outline} />
        {/* top flap */}
        <path
          d={`M ${-pw + 2} 28 Q 0 58 ${pw - 2} 28 L ${pw - 2} 22 C ${pw - 2} 10 ${pw - 12} 6 ${pw - 22} 6 L ${-(pw - 22)} 6 C ${-(pw - 12)} 6 ${-(pw - 2)} 10 ${-(pw - 2)} 22 Z`}
          fill={dark}
          stroke={ink}
          strokeWidth={STROKE.detail}
        />
        {/* front pocket */}
        <rect
          x={-pw * 0.68}
          y={ph * 0.54}
          width={pw * 1.36}
          height={ph * 0.36}
          rx={10}
          fill={light}
          fillOpacity={0.35}
          stroke={ink}
          strokeWidth={STROKE.detail}
        />
        <rect x={-10} y={44} width={20} height={14} rx={3} fill="#E8B84B" stroke={ink} strokeWidth={2} />
      </g>
    );
  }

  if (style === 'cape') {
    if (backView) {
      const len = Math.max(110, span * 1.12);
      return (
        <g>
          <path
            d={`M ${-sw - 8} 2 C ${-sw - 22} ${len * 0.45} ${-bw - 10} ${len * 0.8} ${-bw - 14} ${len} Q 0 ${len + 18} ${bw + 14} ${len} C ${bw + 10} ${len * 0.8} ${sw + 22} ${len * 0.45} ${sw + 8} 2 Z`}
            fill={color}
            stroke={ink}
            strokeWidth={STROKE.outline}
            strokeLinejoin="round"
          />
          <path
            d={`M ${-sw * 0.4} 28 L ${-bw * 0.52} ${len - 18} M ${sw * 0.4} 28 L ${bw * 0.52} ${len - 18}`}
            fill="none"
            stroke={dark}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>
      );
    }
    return (
      <g>
        <path
          d={`M ${-sw} 2 Q 0 24 ${sw} 2`}
          fill="none"
          stroke={color}
          strokeWidth={14}
          strokeLinecap="round"
        />
        <path
          d={`M ${-sw} 2 Q 0 24 ${sw} 2`}
          fill="none"
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinecap="round"
          opacity={0.28}
        />
        <circle cx={-16} cy={12} r={8} fill="#E8B84B" stroke={ink} strokeWidth={STROKE.detail} />
        <circle cx={16} cy={12} r={8} fill="#E8B84B" stroke={ink} strokeWidth={STROKE.detail} />
        <line x1={-8} y1={12} x2={8} y2={12} stroke="#E8B84B" strokeWidth={4} />
      </g>
    );
  }

  // necklace adapts uniformly to collar width with a crisp circular gold pendant
  const nx = cw + 6;
  return (
    <g>
      <path
        d={`M ${-nx} -4 C ${-cw * 0.8} 48 ${cw * 0.8} 48 ${nx} -4`}
        fill="none"
        stroke={ink}
        strokeWidth={STROKE.detail}
        strokeLinecap="round"
      />
      {!backView ? (
        <circle cx={0} cy={38} r={10} fill={COLORS.coin} stroke={ink} strokeWidth={STROKE.detail} />
      ) : null}
    </g>
  );
};

const MUSTACHE_D =
  'M 0 15 C 12 13 26 17 35 25 C 40 30 38 35 32 34 C 22 32 12 28 0 30 C -12 28 -22 32 -32 34 C -38 35 -40 30 -35 25 C -26 17 -12 13 0 15 Z';

const mouthWindowPath = (tx: number, rxScale = 1, ryBoost = 0, ty = 0, ryScale = 1): string => {
  const rx = Math.max(24, Math.min(54, 38 * rxScale));
  const rxInner = rx * 0.63;
  const centerY = 52.5 + ty;
  const halfH = Math.max(12, Math.min(32, ((77 + ryBoost - 28) / 2) * ryScale));
  const top = centerY - halfH;
  const bot = centerY + halfH;
  const mid = (top + bot) / 2;
  return `M ${tx} ${top} C ${tx + rxInner} ${top} ${tx + rx} ${top + 9} ${tx + rx} ${mid} C ${tx + rx} ${bot - 10} ${tx + rxInner} ${bot} ${tx} ${bot} C ${tx - rxInner} ${bot} ${tx - rx} ${bot - 10} ${tx - rx} ${mid} C ${tx - rx} ${top + 9} ${tx - rxInner} ${top} ${tx} ${top} Z`;
};

export const Beard: FC<{
  style?: BeardStyle;
  color?: string;
  ink?: string;
  turn?: number;
  turnY?: number;
  faceSqueeze?: number;
  profile?: -1 | 0 | 1;
  mouthXOverride?: number;
  mouthScaleXOverride?: number;
  floatMouth?: boolean;
  lipDesign?: LipDesign;
  mouthShape?: MouthShape;
}> = ({
  style = 'none',
  color = COLORS.hair,
  ink = COLORS.ink,
  turn = 0,
  turnY = 0,
  faceSqueeze = 1,
  profile = 0,
  mouthXOverride,
  mouthScaleXOverride = 1,
  floatMouth = false,
  lipDesign = 'classic',
  mouthShape,
}) => {
  const uid = useId().replace(/:/g, '');
  if (style === 'none') return null;

  const ft = computeFaceTurnTransform(turn, turnY, faceSqueeze);
  const t = profile !== 0 ? profile : ft.tx;
  const tx = profile !== 0 ? profile * (mouthXOverride ?? 82) : ft.shiftX;
  const mScaleX = profile !== 0 ? mouthScaleXOverride : 1;
  const tone = tones(color);
  const clipId = `beard-${uid}`;

  if (style === 'stubble') {
    const shadeBandD =
      'M -124 12 C -90 42 -58 58 0 58 C 58 58 90 42 124 12 L 128 118 H -128 Z';
    return (
      <g>
        <clipPath id={clipId}>
          <path d={HEAD_D} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          {/* soft low-opacity 5-o'clock jaw tint */}
          <path d={shadeBandD} fill={color} opacity={0.28} />
          {/* subtle upper-lip shadow */}
          <ellipse
            cx={tx}
            cy={profile !== 0 ? 26 + ft.ty * 26 : ft.shiftY + 26 * ft.scaleY}
            rx={29 * (profile !== 0 ? 1 : ft.scaleX)}
            ry={7 * ft.scaleY}
            fill={color}
            opacity={0.22}
          />
        </g>
      </g>
    );
  }

  if (style === 'mustache') {
    const body = (
      <g
        transform={
          profile !== 0
            ? `translate(${tx} ${(10 + ft.ty * 26).toFixed(2)}) scale(${(FACE_BASE_SCALE * mScaleX).toFixed(4)} ${(FACE_BASE_SCALE * ft.squeezeY).toFixed(4)}) translate(0 -10)`
            : ft.svgTransform
        }
      >
        <path
          d={MUSTACHE_D}
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinejoin="round"
        />
        <path
          d="M -22 24 Q -10 20 0 22"
          fill="none"
          stroke={tone.light}
          strokeWidth={3.5}
          strokeLinecap="round"
          opacity={0.42}
        />
      </g>
    );
    if (profile === 0 || floatMouth) return body;
    return (
      <g>
        <clipPath id={`${clipId}-head`}>
          <path d={HEAD_D} />
        </clipPath>
        <g clipPath={`url(#${clipId}-head)`}>{body}</g>
      </g>
    );
  }

  if (style === 'goatee') {
    const chinD =
      'M -34 72 C -14 78 14 78 34 72 C 42 94 26 112 0 113 C -26 112 -42 94 -34 72 Z';
    const body = (
      <g
        transform={
          profile !== 0
            ? `translate(${profile * 62} ${(10 + ft.ty * 26).toFixed(2)}) scale(${(FACE_BASE_SCALE * mScaleX).toFixed(4)} ${(FACE_BASE_SCALE * ft.squeezeY).toFixed(4)}) translate(0 -10)`
            : ft.svgTransform
        }
      >
        {/* sculpted chin beard */}
        <path d={chinD} fill={color} />
        <clipPath id={clipId}>
          <path d={chinD} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse
            cx={t > 0 ? -24 : 24}
            cy={96}
            rx={32}
            ry={32}
            fill="#000000"
            opacity={0.18}
          />
        </g>
        <path d={chinD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
        {/* matching trimmed mustache */}
        <path
          d={MUSTACHE_D}
          fill={color}
          stroke={ink}
          strokeWidth={STROKE.detail}
          strokeLinejoin="round"
        />
      </g>
    );
    if (profile === 0) return body;
    return (
      <g>
        <clipPath id={`${clipId}-head`}>
          <path d={HEAD_D} />
        </clipPath>
        <g clipPath={`url(#${clipId}-head)`}>{body}</g>
      </g>
    );
  }

  // full beard hugging the rounded earless head with a lip- & mouth-aware mouth window
  const lipWide =
    lipDesign === 'wide' ? 1.26 : lipDesign === 'bold' ? 1.14 : lipDesign === 'fullLips' ? 1.1 : 1;
  const mouthWide = mouthShape === 'shout' || mouthShape === 'grin' ? 1.18 : 1;
  const mouthTall = mouthShape === 'shout' ? 7 : mouthShape === 'grin' ? 4 : lipDesign === 'fullLips' ? 4 : 0;
  const fullD =
    'M -114 -14 C -106 8 -88 22 -64 26 C -42 29 -22 18 0 18 C 22 18 42 29 64 26 C 88 22 106 8 114 -14 C 122 16 122 48 106 78 C 86 110 46 124 0 124 C -46 124 -86 110 -106 78 C -122 48 -122 16 -114 -14 Z';
  const windowX = profile !== 0 ? profile * (mouthXOverride ?? 82) : ft.shiftX;
  const windowRxScale =
    Math.max(lipWide, mouthWide) * (profile !== 0 ? FACE_BASE_SCALE * mScaleX : ft.scaleX);
  const windowY = profile !== 0 ? ft.ty * 26 + 44 * (FACE_BASE_SCALE - 1) : ft.shiftY + 44 * (ft.scaleY - 1);
  const windowD = mouthWindowPath(windowX, windowRxScale, mouthTall, windowY, ft.scaleY);
  const beardShiftX = profile !== 0 ? profile * 28 : 0;

  const fullContent = (
    <g transform={beardShiftX ? `translate(${beardShiftX} 0)` : undefined}>
      <path d={`${fullD} ${windowD}`} fill={color} fillRule="evenodd" />
      <clipPath id={clipId}>
        <path d={`${fullD} ${windowD}`} clipRule="evenodd" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {/* turn-aware lower/opposite cheek cel shade */}
        <path
          d={`${fullD} M ${t * 30} -28 C ${74 + t * 30} -28 ${128 + t * 30} 18 ${112 + t * 30} 62 C ${92 + t * 30} 96 ${48 + t * 30} 102 ${t * 30} 102 C ${-48 + t * 30} 102 ${-92 + t * 30} 96 ${-112 + t * 30} 62 C ${-128 + t * 30} 18 ${-74 + t * 30} -28 ${t * 30} -28 Z`}
          fill="#000000"
          fillRule="evenodd"
          opacity={0.18 + Math.abs(t) * 0.1}
        />
        <path
          d="M -78 48 C -72 78 -52 100 -24 108"
          fill="none"
          stroke={tone.light}
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.22}
        />
      </g>
      <path d={windowD} fill="none" stroke={ink} strokeWidth={STROKE.detail} strokeLinejoin="round" />
      <path d={fullD} fill="none" stroke={ink} strokeWidth={STROKE.outline} strokeLinejoin="round" />
    </g>
  );

  if (profile === 0) return fullContent;
  return (
    <g>
      <clipPath id={`${clipId}-head`}>
        <path d={HEAD_D} />
      </clipPath>
      <g clipPath={`url(#${clipId}-head)`}>{fullContent}</g>
    </g>
  );
};


