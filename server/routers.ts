import { z } from "zod";
import { normalizeAlgerianMobile } from "@shared/phone";
import { parseOfferDetails } from "@shared/offerPacks";
import { allowRequest } from "./rateLimit";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { addOfferEvent, addScanEvent, createLead, createPackRequest, listPackRequestsForOffer, setPackRequestStatus, getDemoProfileImage, getOfferBySlug, getOfferForOwner, getPublicProfile, listProfilesForOwner, removeDemoProfileImage, saveDemoProfileImage, upsertOffer } from "./db";
import { storagePut } from "./storage";
import type { TrpcContext } from "./_core/context";

/** Largest stored offer text: the summary plus up to five packs saved as JSON (see shared/offerPacks.ts). */
export const MAX_OFFER_DETAILS_LENGTH = 8000;

const clientIp = (ctx: TrpcContext) => String(ctx.req.headers["x-forwarded-for"] ?? ctx.req.socket?.remoteAddress ?? "unknown").split(",")[0].trim();

/** Rejects the call when one visitor sends too many public writes in a short time. */
function limitPublicWrite(ctx: TrpcContext, bucket: string, limit: number, windowMs: number) {
  if (!allowRequest(`${bucket}:${clientIp(ctx)}`, limit, windowMs)) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many requests. Please try again in a few minutes." });
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  profiles: router({
    publicBySlug: publicProcedure.input(z.object({ slug: z.string().min(1).max(80) })).query(async ({ input }) => {
      const result = await getPublicProfile(input.slug);
      if (!result) return null;
      void addScanEvent({ profileId: result.profile.id, eventType: "view" });
      return result;
    }),
    track: publicProcedure.input(z.object({ profileId: z.number().int().positive(), eventType: z.enum(["nfc", "qr", "click"]), target: z.string().max(80).optional() })).mutation(async ({ input, ctx }) => {
      limitPublicWrite(ctx, "profile-track", 60, 60 * 1000);
      await addScanEvent({ ...input, userAgent: ctx.req.headers["user-agent"] });
      return { success: true } as const;
    }),
    mine: protectedProcedure.query(async ({ ctx }) => listProfilesForOwner(ctx.user.id)),
  }),
  profileImages: router({
    bySlug: publicProcedure.input(z.object({ slug: z.string().min(1).max(80) })).query(async ({ input }) => ({ avatarUrl: await getDemoProfileImage(input.slug) })),
    // Only the TapDZ owner account may change Bogota's public picture.
    save: adminProcedure.input(z.object({ slug: z.literal("wiam-mini-manage"), imageData: z.string().max(7_000_000) })).mutation(async ({ input }) => {
      const match = input.imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) throw new Error("Please choose a PNG, JPEG, or WebP image.");
      const [, contentType, encoded] = match;
      const extension = contentType === "image/jpeg" ? "jpg" : contentType.slice("image/".length);
      const { url } = await storagePut(`profiles/${input.slug}/avatar.${extension}`, Buffer.from(encoded, "base64"), contentType);
      await saveDemoProfileImage(input.slug, url);
      return { avatarUrl: url };
    }),
    remove: adminProcedure.input(z.object({ slug: z.literal("wiam-mini-manage") })).mutation(async ({ input }) => {
      await removeDemoProfileImage(input.slug);
      return { success: true as const };
    }),
  }),
  leads: router({
    create: publicProcedure.input(z.object({ profileId: z.number().int().positive(), name: z.string().trim().min(2).max(140), email: z.string().email().max(320), message: z.string().trim().min(3).max(2000) })).mutation(async ({ input, ctx }) => {
      limitPublicWrite(ctx, "lead", 5, 10 * 60 * 1000);
      const lead = await createLead(input);
      void addScanEvent({ profileId: input.profileId, eventType: "lead" });
      return { success: true, id: lead.insertId } as const;
    }),
  }),
  packRequests: router({
    create: publicProcedure.input(z.object({ slug: z.string().min(1).max(100), packIndex: z.number().int().min(0).max(4), customerName: z.string().trim().min(2).max(140), customerPhone: z.string().trim().min(8).max(30) })).mutation(async ({ input, ctx }) => {
      limitPublicWrite(ctx, "pack", 5, 10 * 60 * 1000);
      const phone = normalizeAlgerianMobile(input.customerPhone);
      if (!phone) throw new TRPCError({ code: "BAD_REQUEST", message: "Enter a valid Algerian mobile number, for example 0556 70 16 55." });
      const result = await getOfferBySlug(input.slug);
      if (!result) throw new TRPCError({ code: "NOT_FOUND", message: "This offer is not active." });
      const pack = parseOfferDetails(result.offer.details).packs[input.packIndex];
      if (!pack) throw new TRPCError({ code: "BAD_REQUEST", message: "This pack is not available." });
      const saved = await createPackRequest({ offerId: result.offer.id, packIndex: input.packIndex, packName: pack.name, packDetails: pack.details, packPrice: pack.price ?? null, customerName: input.customerName, customerPhone: phone });
      if (!saved.duplicate) void addOfferEvent({ offerId: result.offer.id, eventType: "claim", target: `pack-${input.packIndex + 1}`, userAgent: ctx.req.headers["user-agent"] });
      return { success: true as const, phone, packName: pack.name };
    }),
    mine: protectedProcedure.query(async ({ ctx }) => {
      const owned = await getOfferForOwner(ctx.user.id);
      return owned ? listPackRequestsForOffer(owned.offer.id) : [];
    }),
    setStatus: protectedProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["new", "confirmed", "cancelled"]) })).mutation(async ({ ctx, input }) => {
      const owned = await getOfferForOwner(ctx.user.id);
      if (!owned) throw new TRPCError({ code: "NOT_FOUND", message: "No offer found for this account." });
      await setPackRequestStatus(owned.offer.id, input.id, input.status);
      return { success: true as const };
    }),
  }),
  offers: router({
    publicBySlug: publicProcedure.input(z.object({ slug: z.string().min(1).max(100) })).query(async ({ input, ctx }) => {
      const result = await getOfferBySlug(input.slug);
      if (result) void addOfferEvent({ offerId: result.offer.id, eventType: "view", userAgent: ctx.req.headers["user-agent"] });
      return result ?? null;
    }),
    track: publicProcedure.input(z.object({ offerId: z.number().int().positive(), eventType: z.enum(["claim", "redeem", "click"]), target: z.string().max(80).optional() })).mutation(async ({ input, ctx }) => {
      limitPublicWrite(ctx, "offer-track", 60, 60 * 1000);
      await addOfferEvent({ ...input, userAgent: ctx.req.headers["user-agent"] });
      return { success: true } as const;
    }),
    mine: protectedProcedure.query(async ({ ctx }) => getOfferForOwner(ctx.user.id)),
    // Publishing public offers on the TapDZ domain is limited to the TapDZ owner account,
    // so a random signed-in visitor cannot post offers or take the "bogota-offer" link.
    save: adminProcedure.input(z.object({ slug: z.string().min(3).max(100).regex(/^[a-z0-9-]+$/), businessName: z.string().trim().min(2).max(140), title: z.string().trim().min(2).max(180), details: z.string().trim().min(2).max(MAX_OFFER_DETAILS_LENGTH), couponCode: z.string().trim().min(2).max(40), expiresAt: z.coerce.date().nullable(), location: z.string().trim().max(160).nullable(), whatsapp: z.string().trim().max(40).nullable(), status: z.enum(["draft", "active", "paused"]), ownerApproved: z.boolean().default(false) })).mutation(async ({ ctx, input }) => {
      const { ownerApproved, ...offerInput } = input;
      if (offerInput.status === "active" && !ownerApproved) throw new TRPCError({ code: "BAD_REQUEST", message: "Owner approval is required before publishing an active offer." });
      if (offerInput.status === "active" && (!offerInput.expiresAt || offerInput.expiresAt.getTime() <= Date.now())) throw new TRPCError({ code: "BAD_REQUEST", message: "Choose an expiry date in the future before publishing." });
      return upsertOffer(ctx.user.id, offerInput);
    }),
  }),
});

export type AppRouter = typeof appRouter;
