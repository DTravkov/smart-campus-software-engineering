// Regression tests for issue #2: 121-minute duration (AC2) and neighbour rules.
// Fixed "now" so tests do not depend on the real clock. Only fabricated bookings are used.
import { describe, it, expect } from "vitest";
import { FABRICATED_BOOKINGS, MAX_DURATION, checkAvailability } from "@/lib/booking";

const NOW = 420; // 07:00, earlier than every test slot

function check(start: number, end: number, roomBlocked = false) {
  return checkAvailability(String(start), String(end), FABRICATED_BOOKINGS, roomBlocked, NOW);
}

describe("AC2: duration limit", () => {
  it("limit is still 120 minutes", () => {
    expect(MAX_DURATION).toBe(120);
  });

  it("0 minutes (start = end) is unavailable", () => {
    expect(check(900, 900)).toEqual({
      status: "unavailable",
      reason: "Start time must be earlier than end time.",
    });
  });

  it("120 minutes (15:00-17:00) is available", () => {
    expect(check(900, 1020)).toEqual({ status: "available" });
  });

  it("121 minutes (15:00-17:01) is unavailable", () => {
    expect(check(900, 1021).status).toBe("unavailable");
  });

  // Message text from issue #1 (PR #4).
  it("121-minute message is the new message from #1", () => {
    expect(check(900, 1021)).toEqual({
      status: "unavailable",
      reason: "Duration is 121. Maximum is 120 minutes, please shorten it.",
    });
  });

  it("121-minute message has the entered duration, the 120 limit and asks to shorten", () => {
    const result = check(900, 1021);
    if (result.status !== "unavailable") throw new Error("expected unavailable");
    expect(result.reason).toMatch(/\b121\b/);
    expect(result.reason).toMatch(/\b120 minutes\b/);
    expect(result.reason).toMatch(/shorten/i);
  });
});

describe("Other rules still work", () => {
  it("AC3: overlap with Faculty Meeting (10:00-11:00) is unavailable", () => {
    const result = check(620, 700);
    expect(result.status).toBe("unavailable");
    if (result.status === "unavailable") expect(result.reason).toContain("Faculty Meeting");
  });

  it("AC4: blocked room is unavailable", () => {
    expect(check(900, 960, true)).toEqual({
      status: "unavailable",
      reason: "This room is currently blocked and cannot be booked.",
    });
  });

  it("adjacent interval 09:00-10:00 (touches two bookings) is available", () => {
    expect(check(540, 600)).toEqual({ status: "available" });
  });
});

describe("AC5: bookings remain unchanged", () => {
  it("FABRICATED_BOOKINGS is the same after all checks", () => {
    const before = structuredClone(FABRICATED_BOOKINGS);
    check(900, 900);
    check(900, 1020);
    check(900, 1021);
    check(620, 700);
    check(900, 960, true);
    check(540, 600);
    expect(FABRICATED_BOOKINGS).toEqual(before);
  });
});
