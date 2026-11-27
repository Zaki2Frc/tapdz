import { useSyncExternalStore } from "react";

// Public read-only API calls the service worker keeps for offline use (sw/sw.js must match).
export const OFFLINE_PUBLIC_QUERIES = new Set(["offers.publicBySlug", "profiles.publicBySlug", "profileImages.bySlug"]);

export async function cacheOfflinePublicResponse(
  input: RequestInfo | URL,
  init: RequestInit,
  response: Response
) {
  if (!response.ok || typeof caches === "undefined") return;

  const request = input instanceof Request
    ? new Request(input, init)
    : new Request(new URL(input.toString(), window.location.origin), init);
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const apiPrefix = "/api/trpc/";
  if (url.origin !== window.location.origin || !url.pathname.startsWith(apiPrefix)) return;

  const procedures = decodeURIComponent(url.pathname.slice(apiPrefix.length)).split(",");
  if (!procedures.length || !procedures.every(procedure => OFFLINE_PUBLIC_QUERIES.has(procedure))) return;

  try {
    const cache = await caches.open("tapdz-public-data-v1");
    await cache.put(request, response.clone());
  } catch (error) {
    console.error("[Offline Cache] Could not save public response", error);
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** True when the phone has a connection. Updates when the connection is lost or comes back. */
export function useOnline() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true
  );
}

/** True for failures caused by the connection itself (no network, dropped Wi-Fi, timeout). */
export function isNetworkError(error: unknown) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  if (error instanceof TypeError) return true;
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /failed to fetch|network ?error|load failed|networkerror|timeout/i.test(message);
}
