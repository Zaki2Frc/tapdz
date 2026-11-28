export {};
declare global {
  interface Window {
    __MANUS_CONFIG__?: {
      projectId: string; oauthPortalUrl: string; oauthEnabled: boolean; apiUrl: string; apiBrowserKey: string; edition: "demo" | "complete";
    };
  }
}
