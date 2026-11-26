export type OfferPack = {
  name: string;
  details: string;
  price?: string;
};
export const formatPackPrice = (price?: string) => {
  const clean = (price ?? "").trim();
  if (!clean) return "";
  return /^[\d\s.,]+$/.test(clean) ? `${clean} DA` : clean;
};

export const MAX_OFFER_PACKS = 5;
export const PACK_FORMAT_MARKER = "[TAPDZ_PACKS_V1]";

export const demoBogotaPacks: OfferPack[] = [
  { name: "Pack 1 · Solo", details: "Choose one approved main item from the Bogota menu." },
  { name: "Pack 2 · Duo", details: "Two approved menu items for sharing or a bigger appetite." },
  { name: "Pack 3 · Crispy", details: "A crispy-menu combination selected by Bogota." },
  { name: "Pack 4 · Shawarma", details: "5 shawarma sandwiches", price: "1000" },
  { name: "Pack 5 · Family", details: "A larger combination for groups; final contents are set by Bogota." },
];

const cleanPack = (pack: OfferPack): OfferPack => ({
  name: pack.name.trim().slice(0, 120),
  details: pack.details.trim().slice(0, 600),
  ...(pack.price?.trim() ? { price: pack.price.trim().slice(0, 30) } : {}),
});

export function serializeOfferDetails(summary: string, packs: OfferPack[]) {
  const validPacks = packs.map(cleanPack).filter(pack => pack.name && pack.details).slice(0, MAX_OFFER_PACKS);
  if (!validPacks.length) return summary.trim();
  return `${summary.trim()}\n\n${PACK_FORMAT_MARKER}\n${JSON.stringify(validPacks)}`;
}

export function parseOfferDetails(value: string): { summary: string; packs: OfferPack[] } {
  const markerIndex = value.indexOf(PACK_FORMAT_MARKER);
  if (markerIndex < 0) return { summary: value, packs: [] };
  const summary = value.slice(0, markerIndex).trim();
  try {
    const parsed: unknown = JSON.parse(value.slice(markerIndex + PACK_FORMAT_MARKER.length).trim());
    if (!Array.isArray(parsed)) return { summary, packs: [] };
    const packs = parsed
      .filter((item): item is OfferPack => Boolean(item && typeof item === "object" && "name" in item && "details" in item))
      .map(item => cleanPack({ name: String(item.name), details: String(item.details), price: "price" in item && item.price != null ? String(item.price) : undefined }))
      .filter(pack => pack.name && pack.details)
      .slice(0, MAX_OFFER_PACKS);
    return { summary, packs };
  } catch {
    return { summary, packs: [] };
  }
}
