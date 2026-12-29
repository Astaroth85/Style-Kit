import {useRef, type FC} from 'react';
import {
  CLOCK_HOURS,
  computeFaceTurnTransform,
  getAngleSpec,
  type ClockHour,
} from '../../kit/character/angle';
import type {CharacterState} from '../types';

export const ClockDialControl: FC<{
  clockHour: ClockHour;
  flip: boolean;
  armFront: CharacterState['armFront'];
  onChange: (patch: Partial<CharacterState>) => void;
}> = ({clockHour, flip, armFront, onChange}) => {
  const activeHour: ClockHour = clockHour ?? 6;
  const activeSpec = getAngleSpec(activeHour);
  const needleDeg = (activeHour % 12) * 30;
  const cx = 92;
  const cy = 92;
  const ringR = 70;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#4E3432]">Clock Direction</span>
        <div className="flex items-center gap-2">
          {flip ? (
            <button
              type="button"
              onClick={() => onChange({flip: false})}
              className="font-medium text-[#D35230] underline underline-offset-2"
              title="Disable horizontal Flip so directions match the dial"
            >
              Unflip
            </button>
          ) : null}
          <span className="font-mono text-[11px] font-semibold text-[#D35230]">
            {activeHour} · {activeSpec.shortLabel}
          </span>
        </div>
      </div>
      {flip ? (
        <p className="mb-2 text-center text-[10px] font-medium text-[#D35230]">
          Flip is mirroring this character horizontally.
        </p>
      ) : null}
      <div className="flex justify-center">
        <div className="relative h-[184px] w-[184px] rounded-full border border-[#0E0B0D]/15 bg-[#FBF6E8] shadow-inner">
          <svg
            viewBox="0 0 184 184"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx={cx}
              cy={cy}
              r={ringR}
              fill="none"
              stroke="rgba(14,11,13,0.08)"
              strokeWidth={1.2}
              strokeDasharray="3 4"
            />
            <line x1={cx} y1={24} x2={cx} y2={160} stroke="rgba(14,11,13,0.06)" strokeWidth={1} />
            <line x1={24} y1={cy} x2={160} y2={cy} stroke="rgba(14,11,13,0.06)" strokeWidth={1} />
            <g transform={`rotate(${needleDeg} ${cx} ${cy})`}>
              <line
                x1={cx}
                y1={cy}
                x2={cx}
                y2={cy - ringR + 14}
                stroke="#D35230"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </g>
            <circle cx={cx} cy={cy} r={4.5} fill="#0E0B0D" />
          </svg>
          {CLOCK_HOURS.map((hour) => {
            const rad = ((hour % 12) * 30 - 90) * (Math.PI / 180);
            const x = cx + Math.cos(rad) * ringR;
            const y = cy + Math.sin(rad) * ringR;
            const isActive = activeHour === hour;
            const isCardinal = hour === 12 || hour === 3 || hour === 6 || hour === 9;
            const spec = getAngleSpec(hour);
            return (
              <button
                key={hour}
                type="button"
                onClick={() =>
                  onChange({
                    clockHour: hour,
                    torsoTurn: spec.torsoTurn,
                    backView: spec.backView,
                    armFront: 'auto',
                    flip: false,
                  })
                }
                title={`${hour} o'clock — ${spec.shortLabel}`}
                style={{left: `${x}px`, top: `${y}px`}}
                className={`absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-[11px] transition-all ${
                  isActive
                    ? 'scale-110 bg-[#D35230] font-bold text-[#FAF2DC] shadow-sm'
                    : isCardinal
                      ? 'border border-[#0E0B0D]/20 bg-[#FAF2DC] font-semibold text-[#0E0B0D] hover:border-[#D35230]/60'
                      : 'border border-transparent bg-transparent font-medium text-[#4E3432]/85 hover:border-[#0E0B0D]/20 hover:bg-[#FAF2DC]'
                }`}
              >
                {hour}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-[#4E3432]/70">
        <span>12 Back</span>
        <span>6 Front</span>
        <span>2 / 10 Peek</span>
      </div>
      {armFront !== 'auto' ? (
        <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[10px] text-[#D35230]">
          <span className="font-medium">Arm override: {armFront}</span>
          <button
            type="button"
            onClick={() => onChange({armFront: 'auto'})}
            className="font-semibold underline underline-offset-2"
          >
            Reset
          </button>
        </div>
      ) : null}
    </div>
  );
};

export const FaceJoystick: FC<{
  x: number;
  y: number;
  squeeze: number;
  clockHour: ClockHour;
  onMove: (x: number, y: number) => void;
  onReset: () => void;
  onJumpFront: () => void;
}> = ({x, y, squeeze, clockHour, onMove, onReset, onJumpFront}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const angleSpec = getAngleSpec(clockHour);
  // Lock horizontal X drag only on rear peek profiles (2/10 o'clock); otherwise face moves independently of body angle.
  const isHorizontalLocked = angleSpec.profile !== 0;
  const isBackOnly = angleSpec.backView;
  const displayX = isHorizontalLocked ? angleSpec.turn : x;
  const ft = computeFaceTurnTransform(displayX, y, squeeze);

  const size = 156;
  const half = size / 2;
  const maxR = 60;

  const updateFromClientPoint = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let nx = (clientX - (rect.left + rect.width / 2)) / (maxR * (rect.width / size));
    let ny = (clientY - (rect.top + rect.height / 2)) / (maxR * (rect.height / size));
    const d = Math.hypot(nx, ny);
    if (d > 1) {
      nx /= d;
      ny /= d;
    }
    const rx = Math.round(nx * 100) / 100;
    const ry = Math.round(ny * 100) / 100;
    onMove(isHorizontalLocked ? x : rx, ry);
  };

  const knobX = half + (isHorizontalLocked ? 0 : ft.tx) * maxR;
  const knobY = half + ft.ty * maxR;
  const isOffCenter = isHorizontalLocked ? Math.abs(y) > 0.01 : Math.abs(x) > 0.01 || Math.abs(y) > 0.01;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#4E3432]">Face Joystick</span>
        <div className="flex items-center gap-2">
          <span className="font-mono tabular-nums text-[#0E0B0D]/75">
            {isHorizontalLocked ? `Y ${y.toFixed(2)}` : `${x.toFixed(2)}, ${y.toFixed(2)}`}
          </span>
          {isOffCenter ? (
            <button
              type="button"
              onClick={onReset}
              className="text-[11px] font-medium text-[#D35230] hover:underline"
            >
              Center
            </button>
          ) : null}
        </div>
      </div>

      {isHorizontalLocked ? (
        <div className="mb-2 flex items-center justify-between text-[10px] text-[#4E3432]/85">
          <span>
            {angleSpec.rearProfile
              ? 'X locked on rear peek · Y tilts'
              : `X locked at ${clockHour} o'clock · Y tilts`}
          </span>
          <button
            type="button"
            onClick={onJumpFront}
            className="font-medium text-[#D35230] hover:underline"
          >
            Full 2D (6)
          </button>
        </div>
      ) : null}

      <div className="flex justify-center">
        <div
          ref={padRef}
          role="application"
          aria-label="Face direction joystick"
          title={
            isHorizontalLocked
              ? 'Drag up/down to tilt face · Double-click to center'
              : 'Drag to turn face in 2D · Double-click to center'
          }
          onDoubleClick={onReset}
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateFromClientPoint(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateFromClientPoint(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
          className={`relative h-[156px] w-[156px] touch-none select-none rounded-full border border-[#0E0B0D]/15 bg-[#FBF6E8] shadow-inner ${
            isHorizontalLocked ? 'cursor-ns-resize' : 'cursor-crosshair'
          }`}
        >
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle cx={half} cy={half} r={maxR} fill="none" stroke="rgba(14,11,13,0.10)" strokeWidth={1.2} />
            <circle
              cx={half}
              cy={half}
              r={maxR * 0.66}
              fill="none"
              stroke="rgba(14,11,13,0.07)"
              strokeWidth={1}
              strokeDasharray="3 4"
            />
            <circle
              cx={half}
              cy={half}
              r={maxR * 0.33}
              fill="none"
              stroke="rgba(14,11,13,0.06)"
              strokeWidth={1}
              strokeDasharray="2 3"
            />
            <line
              x1={half}
              y1={16}
              x2={half}
              y2={size - 16}
              stroke={isHorizontalLocked ? 'rgba(211,82,48,0.32)' : 'rgba(14,11,13,0.08)'}
              strokeWidth={isHorizontalLocked ? 2 : 1}
            />
            {!isHorizontalLocked ? (
              <line x1={16} y1={half} x2={size - 16} y2={half} stroke="rgba(14,11,13,0.08)" strokeWidth={1} />
            ) : null}
            <line
              x1={half}
              y1={half}
              x2={knobX}
              y2={knobY}
              stroke="#D35230"
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.75}
            />
            <circle cx={half} cy={half} r={3.5} fill="#0E0B0D" opacity={0.45} />
            <ellipse
              cx={knobX}
              cy={knobY}
              rx={16 * ft.squeezeX}
              ry={16 * ft.squeezeY}
              fill="rgba(211, 82, 48, 0.14)"
              stroke="rgba(211, 82, 48, 0.35)"
              strokeWidth={1}
            />
            <circle cx={knobX} cy={knobY} r={11.5} fill="#D35230" stroke="#0E0B0D" strokeWidth={1.8} />
            <circle cx={knobX - 3} cy={knobY - 3} r={2.4} fill="#FAF2DC" opacity={0.6} />
          </svg>
          <span className="pointer-events-none absolute left-1/2 top-1.5 -translate-x-1/2 text-[9px] font-medium text-[#4E3432]/60">
            Up
          </span>
          <span className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[9px] font-medium text-[#4E3432]/60">
            Down
          </span>
          {!isHorizontalLocked ? (
            <>
              <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[9px] font-medium text-[#4E3432]/60">
                L
              </span>
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-medium text-[#4E3432]/60">
                R
              </span>
            </>
          ) : null}
        </div>
      </div>

      <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-[#4E3432]/70">
        <span>{isBackOnly ? 'Body facing back (use dial for front)' : 'Double-click to center'}</span>
        <span className="font-mono tabular-nums">
          squeeze {Math.round(ft.squeezeX * 100)}% × {Math.round(ft.squeezeY * 100)}%
        </span>
      </div>
    </div>
  );
};
