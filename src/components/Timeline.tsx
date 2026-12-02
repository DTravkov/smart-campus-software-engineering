import { MINUTES_IN_DAY, toClock, type Booking } from "@/lib/booking";

type TimelineProps = {
  bookings: Booking[];
  requestStart: number | null;
  requestEnd: number | null;
  now: number;
};

const HOUR_TICKS = Array.from({ length: 25 }, (_, i) => (i * MINUTES_IN_DAY) / 24);

export default function Timeline({ bookings, requestStart, requestEnd, now }: TimelineProps) {
  const pct = (min: number) => (min / MINUTES_IN_DAY) * 100;

  return (
    <div className="select-none">
      <div className="relative h-14 rounded-lg bg-slate-100 ring-1 ring-slate-200 overflow-hidden">
        {/* hour gridlines */}
        {HOUR_TICKS.map((t, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 w-px bg-slate-200"
            style={{ left: `${pct(t)}%` }}
          />
        ))}

        {/* now marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-amber-400"
          style={{ left: `${pct(now)}%` }}
          title={`Now: ${toClock(now)}`}
        >
          <span className="absolute -top-0 left-1 text-[9px] font-semibold text-amber-600 whitespace-nowrap">
            now
          </span>
        </div>

        {/* existing bookings */}
        {bookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-1.5 bottom-1.5 rounded bg-slate-400/80 ring-1 ring-slate-500/40 flex items-center justify-center overflow-hidden"
            style={{ left: `${pct(b.start)}%`, width: `${pct(b.end - b.start)}%` }}
            title={`${b.label}: ${toClock(b.start)}–${toClock(b.end)}`}
          >
            <span className="text-[9px] font-medium text-white truncate px-1">{b.label}</span>
          </div>
        ))}

        {/* requested range preview */}
        {requestStart !== null && requestEnd !== null && requestStart < requestEnd && (
          <div
            className="absolute top-1.5 bottom-1.5 rounded border-2 border-blue-500 bg-blue-400/30"
            style={{ left: `${pct(requestStart)}%`, width: `${pct(requestEnd - requestStart)}%` }}
          />
        )}
      </div>

      {/* hour labels */}
      <div className="relative mt-1 h-4 text-[9px] text-slate-400">
        {[0, 6, 12, 18, 24].map((h) => (
          <span
            key={h}
            className="absolute -translate-x-1/2"
            style={{ left: `${pct(h * 60)}%` }}
          >
            {toClock(h * 60)}
          </span>
        ))}
      </div>
    </div>
  );
}
