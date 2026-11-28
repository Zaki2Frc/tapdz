export const TRIAL_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

export type TrialStatus = "not_started" | "active" | "expired";
export type HandoverState = "pending" | "accepted" | "completed";

export type PersistedTrial = {
  trialStatus: TrialStatus;
  activatedAt: Date | null;
  trialEndsAt: Date | null;
  handoverState: HandoverState;
  handoverAcceptedAt: Date | null;
};

export type TrialSnapshot = PersistedTrial & {
  remainingMs: number | null;
  serverNow: Date;
};

export function createTrialActivation(activatedAt: Date) {
  if (!Number.isFinite(activatedAt.getTime())) throw new Error("Trial activation time must be valid.");
  return {
    trialStatus: "active" as const,
    activatedAt,
    trialEndsAt: new Date(activatedAt.getTime() + TRIAL_DURATION_MS),
    handoverState: "accepted" as const,
    handoverAcceptedAt: activatedAt,
  };
}

export function getTrialSnapshot(trial: PersistedTrial, now: Date): TrialSnapshot {
  if (trial.trialStatus === "not_started") {
    if (trial.activatedAt || trial.trialEndsAt || trial.handoverAcceptedAt || trial.handoverState !== "pending") {
      throw new Error("Unstarted trial contains activation data.");
    }
    return { ...trial, remainingMs: null, serverNow: now };
  }

  if (!trial.activatedAt || !trial.trialEndsAt) {
    throw new Error("Activated trial is missing its timestamps.");
  }
  if (trial.trialEndsAt.getTime() !== trial.activatedAt.getTime() + TRIAL_DURATION_MS) {
    throw new Error("Trial expiry timestamp does not match the five-day duration.");
  }

  const isExpired = trial.trialStatus === "expired" || now.getTime() >= trial.trialEndsAt.getTime();
  if (!trial.handoverAcceptedAt || trial.handoverState === "pending") {
    throw new Error("Activated trial is missing its handover acceptance state.");
  }
  if (!isExpired && trial.handoverState !== "accepted") {
    throw new Error("Active trial has an invalid handover state.");
  }

  return {
    ...trial,
    trialStatus: isExpired ? "expired" : "active",
    handoverState: isExpired ? "completed" : "accepted",
    handoverAcceptedAt: trial.handoverAcceptedAt,
    remainingMs: isExpired ? 0 : trial.trialEndsAt.getTime() - now.getTime(),
    serverNow: now,
  };
}
