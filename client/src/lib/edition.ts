export type TapDZEdition = "demo" | "complete";

export function getTapDZEdition(): TapDZEdition {
  return import.meta.env.VITE_TAPDZ_EDITION === "demo" ? "demo" : "complete";
}
