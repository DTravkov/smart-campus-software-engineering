export type Booking = {
  id: number;
  start: number; // minutes from midnight, inclusive
  end: number; // minutes from midnight, exclusive
  label: string;
};

export type CheckResult =
  | { status: "available" }
  | { status: "unavailable"; reason: string };

export const MINUTES_IN_DAY = 1440;
export const MAX_DURATION = 120;

// Fabricated existing bookings for the campus room.
export const FABRICATED_BOOKINGS: Booking[] = [
  { id: 1, start: 480, end: 540, label: "Calculus 101" },
  { id: 2, start: 600, end: 660, label: "Faculty Meeting" },
  { id: 3, start: 780, end: 870, label: "Study Group" },
  { id: 4, start: 1080, end: 1140, label: "Movie Night Setup" },
];

export function nowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function toClock(min: number): string {
  const m = ((Math.round(min) % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h.toString().padStart(2, "0")}:${mm.toString().padStart(2, "0")}`;
}

export function overlaps(a: { start: number; end: number }, b: { start: number; end: number }): boolean {
  return a.start < b.end && b.start < a.end;
}

export function checkAvailability(
  rawStart: string,
  rawEnd: string,
  bookings: Booking[],
  roomBlocked: boolean,
  now: number
): CheckResult {
  const startTrim = rawStart.trim();
  const endTrim = rawEnd.trim();

  if (startTrim === "" || endTrim === "") {
    return { status: "unavailable", reason: "Please enter both a start and end time." };
  }

  if (!/^-?\d+$/.test(startTrim) || !/^-?\d+$/.test(endTrim)) {
    return { status: "unavailable", reason: "Start and end times must be whole numbers (integers)." };
  }

  const start = parseInt(startTrim, 10);
  const end = parseInt(endTrim, 10);

  if (start < 0 || start > MINUTES_IN_DAY) {
    return { status: "unavailable", reason: `Start time must be between 0 and ${MINUTES_IN_DAY} minutes.` };
  }
  if (end < 0 || end > MINUTES_IN_DAY) {
    return { status: "unavailable", reason: `End time must be between 0 and ${MINUTES_IN_DAY} minutes.` };
  }
  if (start >= end) {
    return { status: "unavailable", reason: "Start time must be earlier than end time." };
  }

  if (start <= now) {
    return {
      status: "unavailable",
      reason: `Start time must be strictly later than the current time (${toClock(now)}, ${now} min).`,
    };
  }

  const duration = end - start;
  if (duration > MAX_DURATION) {
    return {
      status: "unavailable",
      reason: `This request is ${duration} minutes long. Please shorten it to ${MAX_DURATION} minutes or less.`,
    };
  }

  if (roomBlocked) {
    return { status: "unavailable", reason: "This room is currently blocked and cannot be booked." };
  }

  const conflict = bookings.find((b) => overlaps({ start, end }, b));
  if (conflict) {
    return {
      status: "unavailable",
      reason: `Overlaps an existing booking: "${conflict.label}" (${toClock(conflict.start)}–${toClock(conflict.end)}).`,
    };
  }

  return { status: "available" };
}
