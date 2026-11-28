export type TapDZEdition = "demo" | "complete";

export function normalizeEdition(value: string | undefined): TapDZEdition {
  return value?.trim().toLowerCase() === "demo" ? "demo" : "complete";
}
