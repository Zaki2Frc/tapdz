export type TrialCountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function getTrialRemainingMs(trialEndsAt: Date, serverNow: Date, elapsedSinceSyncMs: number) {
  const endTime = trialEndsAt.getTime();
  const serverTime = serverNow.getTime();
  if (!Number.isFinite(endTime) || !Number.isFinite(serverTime) || !Number.isFinite(elapsedSinceSyncMs)) {
    throw new Error("Trial countdown timestamps must be valid.");
  }
  return Math.max(0, endTime - serverTime - Math.max(0, elapsedSinceSyncMs));
}

export function splitTrialCountdown(remainingMs: number): TrialCountdownParts {
  if (!Number.isFinite(remainingMs)) throw new Error("Trial countdown duration must be valid.");
  const totalSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor(totalSeconds % 86_400 / 3_600),
    minutes: Math.floor(totalSeconds % 3_600 / 60),
    seconds: totalSeconds % 60,
  };
}
