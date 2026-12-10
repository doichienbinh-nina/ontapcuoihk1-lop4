import { Clock } from 'lucide-react';
import { soundFx } from '../utils/soundFx';

interface InteractiveClockInputProps {
  blankId: string;
  value: string;
  disabled: boolean;
  isSubmitted: boolean;
  isRight: boolean;
  onChange: (nextVal: string) => void;
}

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function parseClockValue(val: string): { hour: number | null; minute: number | null } {
  const match = val.trim().match(/^(\d{1,2})\s*:\s*(\d{2})$/);
  if (!match) return { hour: null, minute: null };
  const h = Number.parseInt(match[1], 10);
  const m = Number.parseInt(match[2], 10);
  if (h < 1 || h > 12 || m < 0 || m > 59) return { hour: null, minute: null };
  return { hour: h, minute: m };
}

function formatClock(hour: number, minute: number): string {
  return `${hour}:${String(minute).padStart(2, '0')}`;
}

export function InteractiveClockInput({
  blankId,
  value,
  disabled,
  isSubmitted,
  isRight,
  onChange,
}: InteractiveClockInputProps) {
  const parsed = parseClockValue(value);
  const hasHands = parsed.hour !== null && parsed.minute !== null;
  const displayHour = parsed.hour ?? 12;
  const displayMinute = parsed.minute ?? 0;

  // Angles in degrees (0 deg = 12 o'clock, clockwise)
  const minuteDeg = displayMinute * 6;
  const hourDeg = ((displayHour % 12) + displayMinute / 60) * 30;

  const setHour = (nextHour: number) => {
    if (disabled) return;
    soundFx.click();
    onChange(formatClock(nextHour, parsed.minute ?? 0));
  };

  const setMinute = (nextMinute: number) => {
    if (disabled) return;
    soundFx.click();
    onChange(formatClock(parsed.hour ?? 12, nextMinute));
  };

  return (
    <div
      className="flex flex-col sm:flex-row items-center gap-3 rounded-xl bg-white border border-[#CBE0F5] p-2.5"
      data-clock-blank-id={blankId}
    >
      {/* Live Drawn Analog Clock Face */}
      <div className="shrink-0 flex flex-col items-center">
        <svg
          width={104}
          height={104}
          viewBox="0 0 126 126"
          aria-label={
            hasHands
              ? `Đồng hồ em vẽ: ${formatClock(displayHour, displayMinute)}`
              : 'Đồng hồ chưa vẽ kim'
          }
          className="select-none"
        >
          <circle
            cx="63"
            cy="63"
            r="58"
            fill="#FFFFFF"
            stroke={
              isSubmitted
                ? isRight
                  ? '#10B981'
                  : '#F43F5E'
                : hasHands
                  ? '#0284C7'
                  : '#94A3B8'
            }
            strokeWidth="3.5"
          />
          {/* 12 hour ticks & numerals */}
          {Array.from({ length: 12 }, (_, idx) => {
            const num = idx === 0 ? 12 : idx;
            const rad = ((idx * 30 - 90) * Math.PI) / 180;
            const tx1 = 63 + Math.cos(rad) * 51;
            const ty1 = 63 + Math.sin(rad) * 51;
            const tx2 = 63 + Math.cos(rad) * 56;
            const ty2 = 63 + Math.sin(rad) * 56;
            const nx = 63 + Math.cos(rad) * 41;
            const ny = 63 + Math.sin(rad) * 41 + 4;
            return (
              <g key={num}>
                <line
                  x1={tx1}
                  y1={ty1}
                  x2={tx2}
                  y2={ty2}
                  stroke="#334155"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <text
                  x={nx}
                  y={ny}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0F2440"
                >
                  {num}
                </text>
              </g>
            );
          })}

          {hasHands ? (
            <>
              {/* Minute hand (long, blue) */}
              <line
                x1="63"
                y1="63"
                x2="63"
                y2="21"
                stroke="#0284C7"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${minuteDeg} 63 63)`}
              />
              {/* Hour hand (short, dark) */}
              <line
                x1="63"
                y1="63"
                x2="63"
                y2="34"
                stroke="#0F2440"
                strokeWidth="4.5"
                strokeLinecap="round"
                transform={`rotate(${hourDeg} 63 63)`}
              />
            </>
          ) : null}

          <circle cx="63" cy="63" r="4" fill="#0F2440" />
        </svg>
        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#0369A1] tabular-nums">
          <Clock className="w-3 h-3" />
          <span>{hasHands ? formatClock(displayHour, displayMinute) : 'Chưa đặt kim'}</span>
        </span>
      </div>

      {/* Hour & Minute Pickers */}
      <div className="flex-1 w-full space-y-2 min-w-0">
        <div>
          <p className="text-[11px] font-bold text-[#0F2440] mb-1">
            Kim ngắn (Giờ)
          </p>
          <div className="grid grid-cols-6 gap-1">
            {HOURS.map((h) => {
              const active = parsed.hour === h;
              return (
                <button
                  key={h}
                  type="button"
                  disabled={disabled}
                  data-clock-hour={h}
                  onClick={() => setHour(h)}
                  className={`py-1 rounded-md font-mono text-[11px] font-bold border transition-colors cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-[#0F2440] text-white border-[#0F2440]'
                      : 'bg-[#F8FBFF] text-[#2A507A] border-[#CBE0F5] hover:bg-[#E0F2FE]'
                  }`}
                >
                  {h}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-[11px] font-bold text-[#0369A1] mb-1">
            Kim dài (Phút)
          </p>
          <div className="grid grid-cols-6 gap-1">
            {MINUTES.map((m) => {
              const active = parsed.minute === m;
              return (
                <button
                  key={m}
                  type="button"
                  disabled={disabled}
                  data-clock-minute={m}
                  onClick={() => setMinute(m)}
                  className={`py-1 rounded-md font-mono text-[11px] font-bold border transition-colors cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-[#0284C7] text-white border-[#0369A1]'
                      : 'bg-[#F8FBFF] text-[#2A507A] border-[#CBE0F5] hover:bg-[#E0F2FE]'
                  }`}
                >
                  {String(m).padStart(2, '0')}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
