import type { User } from "../../drizzle/schema";

export const LOCAL_DEVELOPMENT_OPEN_ID = "local-developer";
export const LOCAL_DEVELOPMENT_WORKSPACE_ID = 2_147_483_647;

export function isLocalDevelopmentAuthEnabled(env: NodeJS.ProcessEnv = process.env) {
  return env.NODE_ENV !== "production" && !env.MANUS_OAUTH_API_URL?.trim();
}

const startedAt = new Date();

export function getLocalDevelopmentUser(): User {
  return {
    id: LOCAL_DEVELOPMENT_WORKSPACE_ID,
    openId: LOCAL_DEVELOPMENT_OPEN_ID,
    name: "Local Developer",
    email: "developer@localhost",
    loginMethod: "local",
    role: "user",
    createdAt: startedAt,
    updatedAt: startedAt,
    lastSignedIn: startedAt,
  };
}

export function isLocalDevelopmentFallback(user: User | null | undefined) {
  return Boolean(
    user?.openId === LOCAL_DEVELOPMENT_OPEN_ID &&
    isLocalDevelopmentAuthEnabled() &&
    !process.env.DATABASE_URL?.trim()
  );
}

export function getLocalDevelopmentWorkspace() {
  return {
    id: LOCAL_DEVELOPMENT_WORKSPACE_ID,
    organizationId: LOCAL_DEVELOPMENT_WORKSPACE_ID,
    name: "Local Development",
    slug: "local-development",
    roleKey: "owner" as const,
  };
}

export function getLocalDevelopmentTrial(workspaceId: number) {
  if (workspaceId !== LOCAL_DEVELOPMENT_WORKSPACE_ID) return undefined;
  return {
    edition: "demo" as const,
    trialStatus: "not_started" as const,
    activatedAt: null,
    trialEndsAt: null,
    handoverState: "pending" as const,
    handoverAcceptedAt: null,
    remainingMs: null,
    serverNow: new Date(),
    workspaceId,
  };
}
