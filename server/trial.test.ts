import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTrialActivation, getTrialSnapshot, TRIAL_DURATION_MS } from "./trial";
import { LOCAL_DEVELOPMENT_OPEN_ID, LOCAL_DEVELOPMENT_WORKSPACE_ID } from "./_core/localDevelopment";

const db = vi.hoisted(() => ({
  activateEditionTrial: vi.fn(),
  activateWorkspaceTrial: vi.fn(),
  createWorkspaceForUser: vi.fn(),
  getWorkspaceRole: vi.fn(),
  getWorkspaceTrial: vi.fn(),
  getEditionTrial: vi.fn(),
  hasWorkspacePermission: vi.fn(),
}));

vi.mock("./db", async importOriginal => ({ ...(await importOriginal<typeof import("./db")>()), ...db }));

import { appRouter } from "./routers";

const ownerContext = (id = 4) => ({
  req: { headers: {}, socket: { remoteAddress: "127.0.0.1" } },
  res: {},
  user: { id, role: "user", openId: `user-${id}` },
}) as never;

const workspaceId = 42;
const activationTime = new Date("2026-11-27T12:00:00.000Z");
const initialTrial = {
  trialStatus: "not_started" as const,
  activatedAt: null,
  trialEndsAt: null,
  handoverState: "pending" as const,
  handoverAcceptedAt: null,
};

describe("workspace trial timing", () => {
  afterEach(() => vi.unstubAllEnvs());

  beforeEach(() => {
    Object.values(db).forEach(fn => fn.mockReset());
    vi.stubEnv("TAPDZ_EDITION", "demo");
    db.getWorkspaceRole.mockResolvedValue("owner");
    db.hasWorkspacePermission.mockResolvedValue(true);
    db.createWorkspaceForUser.mockResolvedValue({ id: workspaceId, ...initialTrial });
  });

  it("does not start a trial during workspace creation in development, test, or production", async () => {
    const caller = appRouter.createCaller(ownerContext());
    for (const environment of ["development", "test", "production"]) {
      vi.stubEnv("NODE_ENV", environment);
      await caller.workspaces.create({ name: "Client workspace" });
    }

    expect(db.createWorkspaceForUser).toHaveBeenCalledTimes(3);
    expect(db.activateWorkspaceTrial).not.toHaveBeenCalled();
    expect(db.getWorkspaceTrial).not.toHaveBeenCalled();
  });

  it("starts exactly five days only when the owner explicitly accepts the handover in every runtime", async () => {
    const activation = createTrialActivation(activationTime);
    db.activateEditionTrial.mockResolvedValue({
      edition: "demo",
      ...activation,
      remainingMs: TRIAL_DURATION_MS,
      serverNow: activationTime,
    });

    const caller = appRouter.createCaller(ownerContext());
    for (const environment of ["development", "test", "production"]) {
      vi.stubEnv("NODE_ENV", environment);
      const result = await caller.workspaces.activateTrial({ workspaceId });
      expect(result.activatedAt).toEqual(activationTime);
      expect(result.trialEndsAt.getTime() - result.activatedAt.getTime()).toBe(5 * 24 * 60 * 60 * 1000);
      expect(result.handoverState).toBe("accepted");
    }

    expect(db.activateEditionTrial).toHaveBeenCalledTimes(3);
    expect(db.activateEditionTrial).toHaveBeenCalledWith(ownerContext().user.id);
  });

  it("does not activate for another tenant or an administrator", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const caller = appRouter.createCaller(ownerContext());
    db.getWorkspaceRole.mockResolvedValue(undefined);
    await expect(caller.workspaces.activateTrial({ workspaceId })).rejects.toThrow(/not a member/);
    expect(db.activateWorkspaceTrial).not.toHaveBeenCalled();

    db.getWorkspaceRole.mockResolvedValue("admin");
    await expect(caller.workspaces.activateTrial({ workspaceId })).rejects.toThrow(/Only the workspace owner/);
    expect(db.activateWorkspaceTrial).not.toHaveBeenCalled();
  });

  it("keeps an unactivated trial timeless and expires at the exact server boundary", () => {
    const beforeActivation = getTrialSnapshot(initialTrial, new Date(activationTime.getTime() + 10 * TRIAL_DURATION_MS));
    expect(beforeActivation.trialStatus).toBe("not_started");
    expect(beforeActivation.remainingMs).toBeNull();
    expect(beforeActivation.activatedAt).toBeNull();

    const activation = createTrialActivation(activationTime);
    const active = getTrialSnapshot(activation, new Date(activationTime.getTime() + TRIAL_DURATION_MS - 1));
    const expired = getTrialSnapshot(activation, new Date(activationTime.getTime() + TRIAL_DURATION_MS));
    expect(active.trialStatus).toBe("active");
    expect(active.remainingMs).toBe(1);
    expect(expired.trialStatus).toBe("expired");
    expect(expired.remainingMs).toBe(0);
    expect(expired.handoverState).toBe("completed");
  });

  it("requires workspace membership to read tenant trial state", async () => {
    db.getWorkspaceRole.mockResolvedValue(undefined);
    await expect(appRouter.createCaller(ownerContext()).workspaces.trial({ workspaceId })).rejects.toThrow(/not a member/);
    expect(db.getWorkspaceTrial).not.toHaveBeenCalled();
  });

  it("never exposes countdown or activation in the complete edition", async () => {
    vi.stubEnv("TAPDZ_EDITION", "complete");
    db.getEditionTrial.mockResolvedValue({
      edition: "complete",
      trialStatus: "complete",
      activatedAt: null,
      trialEndsAt: null,
      remainingMs: null,
      serverNow: activationTime,
    });
    const caller = appRouter.createCaller(ownerContext());
    await expect(caller.edition.activate()).rejects.toThrow(/not available/);
    expect(db.activateEditionTrial).not.toHaveBeenCalled();
  });

  it("keeps a local demo trial inactive until explicitly activated", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MANUS_OAUTH_API_URL", "");
    vi.stubEnv("DATABASE_URL", "");
    const caller = appRouter.createCaller({
      req: { headers: {} },
      res: {},
      user: { id: LOCAL_DEVELOPMENT_WORKSPACE_ID, role: "user", openId: LOCAL_DEVELOPMENT_OPEN_ID },
    } as never);

    const [workspaces, trial, refreshedTrial] = await Promise.all([
      caller.workspaces.mine(),
      caller.workspaces.trial({ workspaceId: LOCAL_DEVELOPMENT_WORKSPACE_ID }),
      caller.workspaces.trial({ workspaceId: LOCAL_DEVELOPMENT_WORKSPACE_ID }),
    ]);

    expect(workspaces).toHaveLength(1);
    expect(workspaces[0]).toMatchObject({ id: LOCAL_DEVELOPMENT_WORKSPACE_ID, roleKey: "owner" });
    expect(trial.trialStatus).toBe("not_started");
    expect(trial.remainingMs).toBeNull();
    expect(trial.activatedAt).toBeNull();
    expect(trial.trialEndsAt).toBeNull();
    expect(refreshedTrial.trialStatus).toBe("not_started");
  });
});
