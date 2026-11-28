import { describe, expect, it } from "vitest";
import { getTrialRemainingMs, splitTrialCountdown } from "./trialCountdown";

describe("trial countdown", () => {
  it("uses the server timestamps and elapsed monotonic time", () => {
    const serverNow = new Date("2026-11-27T12:00:00.000Z");
    const trialEndsAt = new Date("2026-12-02T12:00:00.000Z");

    expect(getTrialRemainingMs(trialEndsAt, serverNow, 1_500)).toBe(5 * 86_400_000 - 1_500);
    expect(getTrialRemainingMs(trialEndsAt, serverNow, 5 * 86_400_000)).toBe(0);
  });

  it("splits remaining time into days, hours, minutes, and seconds", () => {
    expect(splitTrialCountdown(5 * 86_400_000)).toEqual({ days: 5, hours: 0, minutes: 0, seconds: 0 });
    expect(splitTrialCountdown(90_001)).toEqual({ days: 0, hours: 0, minutes: 1, seconds: 31 });
    expect(splitTrialCountdown(-1)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
