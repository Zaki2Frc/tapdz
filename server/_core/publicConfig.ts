// Only these public values may reach the browser. Never serialize process.env.
export function publicPlatformConfig(env: NodeJS.ProcessEnv = process.env) {
  const edition = env.TAPDZ_EDITION?.trim().toLowerCase() === "demo" ? "demo" : "complete";
  const oauthEnabled = Boolean(
    env.MANUS_PROJECT_ID?.trim() &&
    env.MANUS_OAUTH_PORTAL_URL?.trim() &&
    env.MANUS_OAUTH_API_URL?.trim()
  );
  return {
    projectId: env.MANUS_PROJECT_ID ?? "",
    oauthPortalUrl: env.MANUS_OAUTH_PORTAL_URL ?? "",
    oauthEnabled,
    apiUrl: env.MANUS_API_URL ?? "",
    apiBrowserKey: env.MANUS_API_BROWSER_KEY ?? "",
    edition,
  };
}

export function publicPlatformScript(env: NodeJS.ProcessEnv = process.env): string {
  const json = JSON.stringify(publicPlatformConfig(env)).replaceAll("<", "\\u003c");
  return `window.__MANUS_CONFIG__=${json};`;
}
