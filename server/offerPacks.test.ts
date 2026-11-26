import { describe, expect, it } from "vitest";
import { formatPackPrice, parseOfferDetails, serializeOfferDetails } from "../client/src/lib/offerPacks";

describe("offer packs", () => {
  it("round-trips up to five packs without changing the summary", () => {
    const packs = Array.from({ length: 7 }, (_, index) => ({ name: `Pack ${index + 1}`, details: `Contents ${index + 1}` }));
    const parsed = parseOfferDetails(serializeOfferDetails("Approved offer summary", packs));
    expect(parsed.summary).toBe("Approved offer summary");
    expect(parsed.packs).toHaveLength(5);
    expect(parsed.packs[4]).toEqual({ name: "Pack 5", details: "Contents 5" });
  });

  it("keeps existing plain offer details compatible", () => {
    expect(parseOfferDetails("One approved offer")).toEqual({ summary: "One approved offer", packs: [] });
  });

  it("does not serialize incomplete pack rows", () => {
    expect(serializeOfferDetails("Summary", [{ name: "Pack 1", details: "" }])).toBe("Summary");
  });
  it("keeps pack contents and price, and formats DA", () => {
    const parsed = parseOfferDetails(serializeOfferDetails("S", [{ name: "Pack 1", details: "5 shawarma sandwiches", price: "1000" }, { name: "Pack 2", details: "x" }]));
    expect(parsed.packs[0]).toEqual({ name: "Pack 1", details: "5 shawarma sandwiches", price: "1000" });
    expect(parsed.packs[1].price).toBeUndefined();
    expect(formatPackPrice("1000")).toBe("1000 DA");
    expect(formatPackPrice("")).toBe("");
  });
});
