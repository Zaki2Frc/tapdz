import { and, desc, eq, gte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertOffer, InsertUser, User, demoProfileSettings, leads, offerEvents, offers, packRequests, profileLinks, profiles, scanEvents, smartCodes, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); }
    catch (error) { console.warn("[Database] Failed to connect:", error); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  }
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (!Object.keys(updateSet).length) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string): Promise<User | undefined> {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function getPublicProfile(slug: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const profileResult = await db.select().from(profiles).where(eq(profiles.slug, slug)).limit(1);
  const profile = profileResult[0];
  if (!profile || profile.status !== "active") return undefined;
  const links = await db.select().from(profileLinks).where(eq(profileLinks.profileId, profile.id)).orderBy(profileLinks.sortOrder);
  return { profile, links };
}

export async function getDemoProfileImage(slug: string) {
  const db = await getDb(); if (!db) return null;
  const result = await db.select({ avatarUrl: demoProfileSettings.avatarUrl }).from(demoProfileSettings).where(eq(demoProfileSettings.slug, slug)).limit(1);
  return result[0]?.avatarUrl ?? null;
}

export async function saveDemoProfileImage(slug: string, avatarUrl: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  await db.insert(demoProfileSettings).values({ slug, avatarUrl }).onDuplicateKeyUpdate({ set: { avatarUrl } });
  return avatarUrl;
}

export async function removeDemoProfileImage(slug: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  await db.insert(demoProfileSettings).values({ slug, avatarUrl: null }).onDuplicateKeyUpdate({ set: { avatarUrl: null } });
}

export async function listProfilesForOwner(ownerId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(profiles).where(eq(profiles.ownerId, ownerId)).orderBy(desc(profiles.updatedAt));
}

export async function createLead(input: { profileId: number; name: string; email: string; message: string }) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.insert(leads).values(input);
  return result[0];
}

export async function addScanEvent(input: { profileId: number; eventType: "view" | "nfc" | "qr" | "click" | "lead"; target?: string; userAgent?: string }) {
  const db = await getDb(); if (!db) return;
  await db.insert(scanEvents).values(input);
}

export async function getOfferBySlug(slug: string) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(offers).where(eq(offers.slug, slug)).limit(1);
  const offer = result[0];
  if (!offer || offer.status !== "active" || (offer.expiresAt && new Date(offer.expiresAt).getTime() <= Date.now())) return undefined;
  const codes = (await db.select().from(smartCodes).where(eq(smartCodes.offerId, offer.id))).filter(code => code.codeType === "qr");
  return { offer, codes };
}

export async function getOfferForOwner(ownerId: number) {
  const db = await getDb(); if (!db) return null;
  const result = await db.select().from(offers).where(eq(offers.ownerId, ownerId)).orderBy(desc(offers.updatedAt)).limit(1);
  const offer = result[0];
  if (!offer) return null;
  const codes = (await db.select().from(smartCodes).where(eq(smartCodes.offerId, offer.id))).filter(code => code.codeType === "qr");
  return { offer, codes };
}

export async function upsertOffer(ownerId: number, input: Omit<InsertOffer, "ownerId" | "id" | "createdAt" | "updatedAt">) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const existing = await getOfferForOwner(ownerId);
  if (existing) {
    await db.update(offers).set(input).where(eq(offers.id, existing.offer.id));
    return (await getOfferForOwner(ownerId))!;
  }
  const result = await db.insert(offers).values({ ...input, ownerId });
  const offerId = Number(result[0].insertId);
  await db.insert(smartCodes).values({ offerId, codeType: "qr", token: `${input.slug}-qr` });
  return (await getOfferForOwner(ownerId))!;
}

export async function addOfferEvent(input: { offerId: number; eventType: "view" | "claim" | "redeem" | "click"; target?: string; userAgent?: string }) {
  const db = await getDb(); if (!db) return;
  await db.insert(offerEvents).values(input);
}

export async function createPackRequest(input: { offerId: number; packIndex: number; packName: string; packDetails: string; packPrice: string | null; customerName: string; customerPhone: string }) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const since = new Date(Date.now() - 10 * 60 * 1000);
  const recent = await db.select().from(packRequests).where(and(eq(packRequests.offerId, input.offerId), eq(packRequests.customerPhone, input.customerPhone), eq(packRequests.packIndex, input.packIndex), eq(packRequests.status, "new"), gte(packRequests.createdAt, since))).limit(1);
  if (recent[0]) return { id: recent[0].id, duplicate: true as const };
  const result = await db.insert(packRequests).values(input);
  return { id: Number(result[0].insertId), duplicate: false as const };
}

export async function listPackRequestsForOffer(offerId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(packRequests).where(eq(packRequests.offerId, offerId)).orderBy(desc(packRequests.createdAt)).limit(100);
}

export async function setPackRequestStatus(offerId: number, requestId: number, status: "new" | "confirmed" | "cancelled") {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  await db.update(packRequests).set({ status }).where(and(eq(packRequests.id, requestId), eq(packRequests.offerId, offerId)));
}
