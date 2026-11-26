import { describe, expect, it } from "vitest";
import { formatAlgerianMobile, normalizeAlgerianMobile, toDialableAlgerian } from "@shared/phone";
import { allowRequest } from "./rateLimit";
describe("Algerian mobile numbers", () => {
  it("normalizes common formats to local form", () => {
    for (const value of ["0556701655", "0556 70 16 55", "+213 556 70 16 55", "00213556701655", "05-56-70-16-55", "٠٥٥٦٧٠١٦٥٥"]) expect(normalizeAlgerianMobile(value)).toBe("0556701655");
  });
  it("rejects landlines, short numbers and text", () => {
    for (const value of ["", "123", "0556", "021 12 34 56", "05567016555", "abcdefghij", "+33612345678"]) expect(normalizeAlgerianMobile(value)).toBeNull();
  });
  it("formats and builds tel: numbers", () => {
    expect(formatAlgerianMobile("0556701655")).toBe("0556 70 16 55");
    expect(toDialableAlgerian("0556701655")).toBe("+213556701655");
  });
});
describe("rate limiter", () => {
  it("blocks after the limit and recovers after the window", () => {
    const key = `t-${Math.random()}`;
    for (let i = 0; i < 3; i++) expect(allowRequest(key, 3, 1000, 1000 + i)).toBe(true);
    expect(allowRequest(key, 3, 1000, 1500)).toBe(false);
    expect(allowRequest(key, 3, 1000, 2600)).toBe(true);
  });
});
