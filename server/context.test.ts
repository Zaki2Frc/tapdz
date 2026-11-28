import { afterEach, describe, expect, it, vi } from "vitest";
import * as db from "./db";
import { createContext } from "./_core/context";
import { sdk } from "./_core/sdk";

const requestOptions = {
  req: { headers: {} },
  res: {},
} as never;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("local development authentication", () => {
  it("uses a persisted local developer when OAuth is unavailable outside production", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MANUS_OAUTH_API_URL", "");
    vi.stubEnv("DATABASE_URL", "");
    vi.spyOn(sdk, "authenticateRequest").mockRejectedValue(new Error("No session"));
    const ensureLocalUser = vi.spyOn(db, "ensureLocalDevelopmentUser");

    await expect(createContext(requestOptions)).resolves.toMatchObject({
      user: { openId: "local-developer", name: "Local Developer" },
    });
    expect(ensureLocalUser).not.toHaveBeenCalled();
  });

  it("does not use a local developer identity in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MANUS_OAUTH_API_URL", "");
    vi.stubEnv("DATABASE_URL", "");
    vi.spyOn(sdk, "authenticateRequest").mockRejectedValue(new Error("No session"));
    const ensureLocalUser = vi.spyOn(db, "ensureLocalDevelopmentUser");

    await expect(createContext(requestOptions)).resolves.toMatchObject({ user: null });
    expect(ensureLocalUser).not.toHaveBeenCalled();
  });
});
