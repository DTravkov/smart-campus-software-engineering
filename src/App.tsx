import { useMemo, useState } from "react";
import { Clock, DoorClosed, DoorOpen, Info, Lock, Unlock } from "lucide-react";
import {
  FABRICATED_BOOKINGS,
  MAX_DURATION,
  MINUTES_IN_DAY,
  checkAvailability,
  nowMinutes,
  toClock,
  type CheckResult,
} from "@/lib/booking";
import Timeline from "@/components/Timeline";

function App() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [roomBlocked, setRoomBlocked] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const bookings = FABRICATED_BOOKINGS;
  const now = useMemo(() => nowMinutes(), [submitted]);

  const parsedStart = start.trim() !== "" && /^-?\d+$/.test(start.trim()) ? parseInt(start.trim(), 10) : null;
  const parsedEnd = end.trim() !== "" && /^-?\d+$/.test(end.trim()) ? parseInt(end.trim(), 10) : null;

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    const res = checkAvailability(start, end, bookings, roomBlocked, nowMinutes());
    setResult(res);
    setSubmitted(true);
  }

  function handleReset() {
    setStart("");
    setEnd("");
    setResult(null);
    setSubmitted(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-800">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <DoorClosed size={16} />
            <span className="text-xs font-medium uppercase tracking-wider">Campus Facilities</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Room Availability Checker</h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter a start and end time (in minutes, 0–1440) to see whether Room 101B is available.
            This is a preview tool — no booking is created.
          </p>
        </header>

        {/* Current time + room status */}
        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white ring-1 ring-slate-200 p-3 flex items-center gap-3">
            <Clock size={20} className="text-slate-400 shrink-0" />
            <div>
              <div className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold">Now</div>
              <div className="text-sm font-semibold text-slate-800">{toClock(now)} <span className="text-slate-400 font-normal">({now} min)</span></div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRoomBlocked((b) => !b)}
            className={`rounded-xl ring-1 p-3 flex items-center gap-3 text-left transition ${
              roomBlocked
                ? "bg-red-50 ring-red-200"
                : "bg-white ring-slate-200 hover:ring-slate-300"
            }`}
          >
            {roomBlocked ? <Lock size={20} className="text-red-500 shrink-0" /> : <Unlock size={20} className="text-emerald-500 shrink-0" />}
            <div>
              <div className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold">Room state</div>
              <div className={`text-sm font-semibold ${roomBlocked ? "text-red-600" : "text-emerald-600"}`}>
                {roomBlocked ? "Blocked" : "Open"}
              </div>
            </div>
          </button>
        </div>

        {/* Timeline */}
        <div className="mb-6 rounded-xl bg-white ring-1 ring-slate-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Today's schedule</h2>
            <div className="flex items-center gap-3 text-[10px] text-slate-400">
              <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-slate-400/80" /> booked</span>
              <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm border-2 border-blue-500 bg-blue-400/30" /> your request</span>
            </div>
          </div>
          <Timeline
            bookings={bookings}
            requestStart={parsedStart}
            requestEnd={parsedEnd}
            now={now}
          />
        </div>

        {/* Form */}
        <form onSubmit={handleCheck} className="rounded-xl bg-white ring-1 ring-slate-200 p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Start (min)</span>
              <input
                type="number"
                inputMode="numeric"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                placeholder="e.g. 690"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">End (min)</span>
              <input
                type="number"
                inputMode="numeric"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                placeholder="e.g. 750"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </label>
          </div>

          <p className="mt-3 text-xs text-slate-500 flex items-start gap-1.5">
            <Info size={13} className="mt-0.5 shrink-0 text-slate-400" />
            Times are minutes from midnight (0–1440). Start must be after now, and the duration can't exceed {MAX_DURATION} minutes. Intervals that only touch at an endpoint don't conflict.
          </p>

          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
            >
              Check availability
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Reset
            </button>
          </div>
        </form>

        {/* Result */}
        {result && (
          <div
            className={`mt-5 rounded-xl p-4 ring-1 transition ${
              result.status === "available"
                ? "bg-emerald-50 ring-emerald-200"
                : "bg-red-50 ring-red-200"
            }`}
          >
            <div className="flex items-center gap-3">
              {result.status === "available" ? (
                <DoorOpen size={24} className="text-emerald-600 shrink-0" />
              ) : (
                <DoorClosed size={24} className="text-red-500 shrink-0" />
              )}
              <div>
                <div
                  className={`text-lg font-bold ${
                    result.status === "available" ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {result.status === "available" ? "Available" : "Unavailable"}
                </div>
                {result.status === "unavailable" && (
                  <div className="text-sm text-red-600/90">{result.reason}</div>
                )}
                {result.status === "available" && (
                  <div className="text-sm text-emerald-700/90">
                    Room 101B is free for this time slot. No booking has been created.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
