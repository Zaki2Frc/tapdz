import { useSyncExternalStore } from "react";

// Public read-only API calls the service worker keeps for offline use (sw/sw.js must match).
export const OFFLINE_PUBLIC_QUERIES = new Set(["offers.publicBySlug", "profileImages.bySlug"]);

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
