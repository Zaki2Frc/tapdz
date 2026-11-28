import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  addOfferEvent: vi.fn(),
  createCustomerInquiry: vi.fn(),
  getOfferForOwner: vi.fn(),
  getPublicOfferBySlug: vi.fn(),
  listCustomerInquiries: vi.fn(),
  saveDemoProfileImage: vi.fn(),
  upsertOffer: vi.fn(),
}));
const notifyOwner = vi.hoisted(() => vi.fn());
const storagePut = vi.hoisted(() => vi.fn());

vi.mock("./db", async importOriginal => ({ ...(await importOriginal<typeof import("./db")>()), ...db }));
vi.mock("./_core/notification", () => ({ notifyOwner }));
vi.mock("./storage", () => ({ storagePut }));

import { appRouter } from "./routers";

const ctx = (user: { id: number; role: "user" | "admin" } | null, ip = "127.0.0.1") => ({
  req: { ip, headers: { "user-agent": "test" }, socket: { remoteAddress: ip } },
  res: {},
  user: user ? { ...user, openId: `user-${user.id}`, name: "Test User" } : null,
}) as never;

const offerInput = {
  slug: "requested-slug",
  businessName: "Bogota",
  title: "Test offer",
  details: "Approved details",
  couponCode: "SAVE10",
  expiresAt: new Date(Date.now() + 86_400_000),
  location: null,
  whatsapp: null,
  status: "draft" as const,
  ownerApproved: false,
};

describe("customer-facing security and persistence", () => {
  beforeEach(() => {
    Object.values(db).forEach(mock => mock.mockReset());
    notifyOwner.mockReset();
    storagePut.mockReset();
    db.addOfferEvent.mockResolvedValue(undefined);
  });

  it("allows an existing owner to edit an offer without changing its slug", async () => {
    db.getOfferForOwner.mockResolvedValue({ offer: { id: 8, slug: "original-slug" }, codes: [] });
    const caller = appRouter.createCaller(ctx({ id: 12, role: "user" }));

    await caller.offers.save(offerInput);

    expect(db.upsertOffer).toHaveBeenCalledWith(12, expect.objectContaining({ slug: "original-slug" }));
  });

  it("requires an admin to create the account's first offer", async () => {
    db.getOfferForOwner.mockResolvedValue(null);
    const caller = appRouter.createCaller(ctx({ id: 13, role: "user" }));

    await expect(caller.offers.save(offerInput)).rejects.toThrow(/admin must create/);
    expect(db.upsertOffer).not.toHaveBeenCalled();
  });

  it("redacts coupon codes from expired public offers", async () => {
    db.getPublicOfferBySlug.mockResolvedValue({
      status: "expired",
      offer: { id: 9, businessName: "Bogota", title: "Expired", expiresAt: new Date(), location: null, couponCode: "SECRET" },
    });

    const result = await appRouter.createCaller(ctx(null)).offers.publicBySlug({ slug: "expired" });

    expect(result).toEqual({ status: "expired", offer: expect.not.objectContaining({ couponCode: "SECRET" }) });
    expect(result?.status === "expired" && "couponCode" in result.offer).toBe(false);
  });

  it("stores customer inquiries and returns an error when owner notification fails", async () => {
    db.createCustomerInquiry.mockResolvedValue(22);
    notifyOwner.mockResolvedValue(false);
    const caller = appRouter.createCaller(ctx(null, "192.0.2.21"));

    await expect(caller.customerInquiries.create({
      profileSlug: "wiam-mini-manage",
      customerName: "Test Customer",
      customerPhone: "0556701655",
      message: "Please contact me.",
    })).rejects.toThrow(/saved, but TapDZ could not notify/);

    expect(db.createCustomerInquiry).toHaveBeenCalledOnce();
    expect(notifyOwner).toHaveBeenCalledOnce();
  });

  it("rejects profile-image writes from signed-in non-admin users", async () => {
    const caller = appRouter.createCaller(ctx({ id: 15, role: "user" }));

    await expect(caller.profileImages.save({
      slug: "wiam-mini-manage",
      imageData: "data:image/png;base64,",
    })).rejects.toThrow();
    expect(storagePut).not.toHaveBeenCalled();
  });
});
