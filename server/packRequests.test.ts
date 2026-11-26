import { beforeEach, describe, expect, it, vi } from "vitest";
import { serializeOfferDetails } from "@shared/offerPacks";

const offer = { id: 7, ownerId: 1, slug: "bogota-offer", businessName: "Bogota", details: serializeOfferDetails("Approved", [
  { name: "Pack 1", details: "Solo", price: "500" },
  { name: "Pack 4", details: "5 shawarma sandwiches", price: "1000" },
]) };
const db = vi.hoisted(() => ({
  getOfferBySlug: vi.fn(), getOfferForOwner: vi.fn(), createPackRequest: vi.fn(), listPackRequestsForOffer: vi.fn(), setPackRequestStatus: vi.fn(), addOfferEvent: vi.fn(),
}));
vi.mock("./db", async importOriginal => ({ ...(await importOriginal<typeof import("./db")>()), ...db }));

import { appRouter } from "./routers";

const ctx = (ip: string, user: unknown = null) => ({ req: { headers: { "x-forwarded-for": ip, "user-agent": "test" }, socket: { remoteAddress: ip } }, res: {}, user }) as never;
const base = { slug: "bogota-offer", packIndex: 1, customerName: "Test Customer", customerPhone: "0556 70 16 55" };

describe("packRequests router", () => {
  beforeEach(() => {
    Object.values(db).forEach(fn => fn.mockReset());
    db.getOfferBySlug.mockResolvedValue({ offer, codes: [] });
    db.createPackRequest.mockResolvedValue({ id: 1, duplicate: false });
  });

  it("stores the pack from the server copy, not from the client, with a normalized phone", async () => {
    const result = await appRouter.createCaller(ctx("10.0.0.1")).packRequests.create({ ...base, customerPhone: "+213 556 70 16 55" });
    expect(result).toEqual({ success: true, phone: "0556701655", packName: "Pack 4" });
    expect(db.createPackRequest).toHaveBeenCalledWith({ offerId: 7, packIndex: 1, packName: "Pack 4", packDetails: "5 shawarma sandwiches", packPrice: "1000", customerName: "Test Customer", customerPhone: "0556701655" });
  });

  it("rejects invalid phones, missing packs and inactive offers without saving", async () => {
    const caller = appRouter.createCaller(ctx("10.0.0.2"));
    await expect(caller.packRequests.create({ ...base, customerPhone: "12345" })).rejects.toThrow();
    await expect(caller.packRequests.create({ ...base, customerPhone: "0212345678" })).rejects.toThrow(/Algerian mobile/);
    await expect(caller.packRequests.create({ ...base, packIndex: 3 })).rejects.toThrow(/not available/);
    db.getOfferBySlug.mockResolvedValue(undefined);
    await expect(caller.packRequests.create(base)).rejects.toThrow(/not active/);
    expect(db.createPackRequest).not.toHaveBeenCalled();
  });

  it("rate limits repeated submissions from the same address", async () => {
    const caller = appRouter.createCaller(ctx("10.0.0.3"));
    for (let i = 0; i < 5; i++) await caller.packRequests.create(base);
    await expect(caller.packRequests.create(base)).rejects.toThrow(/Too many/);
  });

  it("does not log a second claim event for duplicates", async () => {
    db.createPackRequest.mockResolvedValue({ id: 1, duplicate: true });
    await appRouter.createCaller(ctx("10.0.0.4")).packRequests.create(base);
    expect(db.addOfferEvent).not.toHaveBeenCalled();
  });

  it("keeps the list and status changes private to signed-in owners", async () => {
    await expect(appRouter.createCaller(ctx("10.0.0.5")).packRequests.mine()).rejects.toThrow();
    await expect(appRouter.createCaller(ctx("10.0.0.5")).packRequests.setStatus({ id: 1, status: "confirmed" })).rejects.toThrow();
    db.getOfferForOwner.mockResolvedValue({ offer, codes: [] });
    db.listPackRequestsForOffer.mockResolvedValue([{ id: 1 }]);
    const owner = appRouter.createCaller(ctx("10.0.0.6", { id: 1, role: "user", openId: "x", name: "Owner" }));
    expect(await owner.packRequests.mine()).toEqual([{ id: 1 }]);
    await owner.packRequests.setStatus({ id: 1, status: "confirmed" });
    expect(db.setPackRequestStatus).toHaveBeenCalledWith(7, 1, "confirmed");
  });
});
