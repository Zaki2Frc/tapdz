import { z } from "zod";
import { normalizeAlgerianMobile } from "@shared/phone";
import { parseOfferDetails } from "@shared/offerPacks";
import { allowRequest } from "./rateLimit";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { addOfferEvent, addScanEvent, addWorkspaceMemberByEmail, createCardInquiry, createCardItem, createCardMedia, createLead, createPackRequest, createWorkspaceForUser, deleteCardItem, deleteCardMedia, deleteWorkspaceForUser, deleteWorkspaceProfile, getDemoProfileImage, getOfferBySlug, getOfferForOwner, getProfileInWorkspace, getPublicProfile, getPublicProfileById, getWorkspaceAnalytics, getWorkspaceRole, hasWorkspacePermission, listCardItems, listCardMedia, listInquiriesForWorkspace, listPackRequestsForOffer, listProfilesForOwner, listProfilesInWorkspace, listWorkspaceMembers, listWorkspacesForUser, removeWorkspaceMember, removeDemoProfileImage, saveDemoProfileImage, setCardInquiryStatus, setPackRequestStatus, setWorkspaceMemberRole, updateCardItem, updateCardMedia, updateWorkspaceForUser, updateWorkspaceProfile, upsertOffer, createWorkspaceProfile } from "./db";
import { storagePut } from "./storage";
import type { TrpcContext } from "./_core/context";

/** Largest stored offer text: the summary plus up to five packs saved as JSON (see shared/offerPacks.ts). */
export const MAX_OFFER_DETAILS_LENGTH = 8000;

const clientIp = (ctx: TrpcContext) => String(ctx.req.headers["x-forwarded-for"] ?? ctx.req.socket?.remoteAddress ?? "unknown").split(",")[0].trim();
const httpUrl = z.string().url().max(2048).refine(value => /^https?:\/\//i.test(value), "URL must use HTTP or HTTPS.");
const mediaUrl = z.string().url().max(2048).refine(value => /^https:\/\//i.test(value), "Media URL must use HTTPS.").or(z.string().regex(/^\/manus-storage\/(?!.*\.\.)[A-Za-z0-9._/-]+$/));
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** Rejects the call when one visitor sends too many public writes in a short time. */
function limitPublicWrite(ctx: TrpcContext, bucket: string, limit: number, windowMs: number) {
  if (!allowRequest(`${bucket}:${clientIp(ctx)}`, limit, windowMs)) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many requests. Please try again in a few minutes." });
}

async function requireWorkspaceRole(userId: number, workspaceId: number, permission: "read" | "write" | "publish" | "manage" | "inquiries") {
  const role = await getWorkspaceRole(userId, workspaceId);
  if (!role) throw new TRPCError({ code: "FORBIDDEN", message: "You are not a member of this workspace." });
  const permissionKey = {
    read: "workspace.read",
    write: "cards.write",
    publish: "cards.publish",
    manage: "members.manage",
    inquiries: "inquiries.read",
  }[permission];
  if (!await hasWorkspacePermission(userId, workspaceId, permissionKey)) throw new TRPCError({ code: "FORBIDDEN", message: "Your workspace role does not allow this action." });
  return role;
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
  workspaces: router({
    mine: protectedProcedure.query(({ ctx }) => listWorkspacesForUser(ctx.user.id)),
    create: protectedProcedure.input(z.object({ name: z.string().trim().min(2).max(140) })).mutation(({ ctx, input }) => createWorkspaceForUser(ctx.user.id, input.name)),
    analytics: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive() })).query(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "read");
      return getWorkspaceAnalytics(input.workspaceId);
    }),
    update: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), name: z.string().trim().min(2).max(140) })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "manage");
      if (!await updateWorkspaceForUser(input.workspaceId, ctx.user.id, input.name)) throw new TRPCError({ code: "NOT_FOUND", message: "Workspace not found." });
      return { success: true as const };
    }),
    delete: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const role = await requireWorkspaceRole(ctx.user.id, input.workspaceId, "manage");
      if (role !== "owner") throw new TRPCError({ code: "FORBIDDEN", message: "Only the workspace owner can delete it." });
      if (!await deleteWorkspaceForUser(input.workspaceId, ctx.user.id)) throw new TRPCError({ code: "NOT_FOUND", message: "Workspace not found." });
      return { success: true as const };
    }),
  }),
  members: router({
    list: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive() })).query(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "read");
      return listWorkspaceMembers(input.workspaceId);
    }),
    addByEmail: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), email: z.string().email().max(320) })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "manage");
      const member = await addWorkspaceMemberByEmail(input.workspaceId, ctx.user.id, input.email);
      if (!member) throw new TRPCError({ code: "NOT_FOUND", message: "No TapDZ user exists with that email address." });
      if (member.duplicate) throw new TRPCError({ code: "CONFLICT", message: "This user is already a workspace member." });
      return { userId: member.userId, roleKey: member.roleKey };
    }),
    setRole: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), userId: z.number().int().positive(), roleKey: z.enum(["admin", "editor", "viewer"]) })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "manage");
      if (!await setWorkspaceMemberRole(input.workspaceId, ctx.user.id, input.userId, input.roleKey)) throw new TRPCError({ code: "NOT_FOUND", message: "Workspace member not found." });
      return { success: true as const };
    }),
    remove: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), userId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "manage");
      if (ctx.user.id === input.userId) throw new TRPCError({ code: "BAD_REQUEST", message: "Ask another workspace owner to remove your membership." });
      if (!await removeWorkspaceMember(input.workspaceId, ctx.user.id, input.userId)) throw new TRPCError({ code: "NOT_FOUND", message: "Workspace member not found." });
      return { success: true as const };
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
    inWorkspace: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive() })).query(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "read");
      return listProfilesInWorkspace(input.workspaceId);
    }),
    create: protectedProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/).refine(slug => !["karim", "wiam-mini-manage"].includes(slug), "This public card slug is reserved."),
      displayName: z.string().trim().min(1).max(140),
      title: z.string().trim().max(180).nullable().optional(),
      company: z.string().trim().max(140).nullable().optional(),
      bio: z.string().trim().max(4000).nullable().optional(),
      avatarUrl: mediaUrl.nullable().optional(),
      coverUrl: mediaUrl.nullable().optional(),
      phone: z.string().trim().max(40).nullable().optional(),
      email: z.string().email().max(320).nullable().optional(),
      whatsapp: z.string().trim().max(40).nullable().optional(),
      website: httpUrl.nullable().optional(),
      location: z.string().trim().max(160).nullable().optional(),
      language: z.enum(["en", "fr", "ar"]).default("en"),
      theme: z.object({ primaryColor: hexColor.optional(), backgroundColor: hexColor.optional(), accentColor: hexColor.optional() }).optional(),
    })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      const { workspaceId, ...profile } = input;
      return createWorkspaceProfile(ctx.user.id, workspaceId, { ...profile, status: "draft" });
    }),
    update: protectedProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      profileId: z.number().int().positive(),
      displayName: z.string().trim().min(1).max(140).optional(),
      title: z.string().trim().max(180).nullable().optional(),
      company: z.string().trim().max(140).nullable().optional(),
      bio: z.string().trim().max(4000).nullable().optional(),
      avatarUrl: mediaUrl.nullable().optional(),
      coverUrl: mediaUrl.nullable().optional(),
      phone: z.string().trim().max(40).nullable().optional(),
      email: z.string().email().max(320).nullable().optional(),
      whatsapp: z.string().trim().max(40).nullable().optional(),
      website: httpUrl.nullable().optional(),
      location: z.string().trim().max(160).nullable().optional(),
      language: z.enum(["en", "fr", "ar"]).optional(),
      theme: z.object({ primaryColor: hexColor.optional(), backgroundColor: hexColor.optional(), accentColor: hexColor.optional() }).nullable().optional(),
    })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      const { workspaceId, profileId, ...changes } = input;
      return updateWorkspaceProfile(profileId, workspaceId, ctx.user.id, changes);
    }),
    publish: protectedProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      profileId: z.number().int().positive(),
      status: z.enum(["active", "paused", "draft"]),
    })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "publish");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      return updateWorkspaceProfile(input.profileId, input.workspaceId, ctx.user.id, { status: input.status });
    }),
    delete: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), profileId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const role = await requireWorkspaceRole(ctx.user.id, input.workspaceId, "manage");
      if (role !== "owner" && role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Only workspace owners and administrators can delete a card." });
      if (!await deleteWorkspaceProfile(input.profileId, input.workspaceId, ctx.user.id)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      return { success: true as const };
    }),
    items: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), profileId: z.number().int().positive() })).query(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "read");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      return listCardItems(input.profileId);
    }),
    media: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), profileId: z.number().int().positive() })).query(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "read");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      return listCardMedia(input.profileId);
    }),
    createMedia: protectedProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      profileId: z.number().int().positive(),
      mediaType: z.enum(["avatar", "cover", "image", "video"]),
      url: mediaUrl,
      altText: z.string().trim().max(180).nullable().optional(),
      sortOrder: z.number().int().min(0).default(0),
    })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      const { workspaceId, profileId, ...media } = input;
      return createCardMedia(profileId, workspaceId, ctx.user.id, media);
    }),
    updateMedia: protectedProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      profileId: z.number().int().positive(),
      mediaId: z.number().int().positive(),
      url: mediaUrl.optional(),
      altText: z.string().trim().max(180).nullable().optional(),
      sortOrder: z.number().int().min(0).optional(),
    })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      const { workspaceId, profileId, mediaId, ...changes } = input;
      if (!await updateCardMedia(profileId, mediaId, workspaceId, ctx.user.id, changes)) throw new TRPCError({ code: "NOT_FOUND", message: "Card media not found." });
      return { success: true as const };
    }),
    deleteMedia: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), profileId: z.number().int().positive(), mediaId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      if (!await deleteCardMedia(input.profileId, input.mediaId, input.workspaceId, ctx.user.id)) throw new TRPCError({ code: "NOT_FOUND", message: "Card media not found." });
      return { success: true as const };
    }),
    createItem: protectedProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      profileId: z.number().int().positive(),
      kind: z.enum(["section", "link", "contact", "action"]).default("link"),
      label: z.string().trim().min(1).max(120),
      url: httpUrl.nullable().optional(),
      description: z.string().max(2000).nullable().optional(),
      icon: z.string().max(40).nullable().optional(),
      sortOrder: z.number().int().min(0).default(0),
    })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      const { workspaceId: _workspaceId, profileId, ...item } = input;
      return createCardItem(profileId, input.workspaceId, ctx.user.id, item);
    }),
    updateItem: protectedProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      profileId: z.number().int().positive(),
      itemId: z.number().int().positive(),
      kind: z.enum(["section", "link", "contact", "action"]).optional(),
      label: z.string().trim().min(1).max(120).optional(),
      url: httpUrl.nullable().optional(),
      description: z.string().max(2000).nullable().optional(),
      icon: z.string().max(40).nullable().optional(),
      sortOrder: z.number().int().min(0).optional(),
    })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      const { workspaceId: _workspaceId, profileId, itemId, ...changes } = input;
      if (!await updateCardItem(profileId, itemId, input.workspaceId, ctx.user.id, changes)) throw new TRPCError({ code: "NOT_FOUND", message: "Card item not found." });
      return { success: true as const };
    }),
    deleteItem: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive(), profileId: z.number().int().positive(), itemId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      if (!await getProfileInWorkspace(input.profileId, input.workspaceId)) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found in this workspace." });
      if (!await deleteCardItem(input.profileId, input.itemId, input.workspaceId, ctx.user.id)) throw new TRPCError({ code: "NOT_FOUND", message: "Card item not found." });
      return { success: true as const };
    }),
  }),
  cardInquiries: router({
    create: publicProcedure.input(z.object({
      profileId: z.number().int().positive(),
      inquiryType: z.enum(["contact", "order"]).default("contact"),
      customerName: z.string().trim().min(2).max(140),
      customerEmail: z.string().email().max(320).nullable().optional(),
      customerPhone: z.string().trim().max(40).nullable().optional(),
      message: z.string().trim().max(2000).nullable().optional(),
      details: z.record(z.string(), z.union([z.string().max(500), z.number(), z.boolean(), z.null()])).optional(),
    })).mutation(async ({ input, ctx }) => {
      limitPublicWrite(ctx, "card-inquiry", 5, 10 * 60 * 1000);
      const profile = await getPublicProfileById(input.profileId);
      if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "This card is not accepting inquiries." });
      const id = await createCardInquiry({ ...input, workspaceId: profile.workspaceId ?? null });
      void addScanEvent({ profileId: input.profileId, eventType: "lead" });
      return { success: true as const, id };
    }),
    mine: protectedProcedure.input(z.object({ workspaceId: z.number().int().positive() })).query(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "inquiries");
      return listInquiriesForWorkspace(input.workspaceId);
    }),
    setStatus: protectedProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      inquiryId: z.number().int().positive(),
      status: z.enum(["new", "in_progress", "closed", "cancelled"]),
    })).mutation(async ({ ctx, input }) => {
      await requireWorkspaceRole(ctx.user.id, input.workspaceId, "write");
      if (!await setCardInquiryStatus(input.workspaceId, input.inquiryId, input.status)) throw new TRPCError({ code: "NOT_FOUND", message: "Inquiry not found." });
      return { success: true as const };
    }),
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
      if (!await getPublicProfileById(input.profileId)) throw new TRPCError({ code: "NOT_FOUND", message: "This profile is not accepting inquiries." });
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
