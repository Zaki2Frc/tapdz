import { and, count, desc, eq, gte, gt, inArray, isNull, lte, or, sum } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertOffer, InsertProfile, InsertUser, User, auditLogs, cardInquiries, cardItems, cardMedia, demoProfileSettings, editionTrials, inquiries, leads, offerEvents, offers, packRequests, permissions, profileLinks, profiles, rolePermissions, roles, scanEvents, smartCodes, usageLogs, users, workspaceMembers, workspaces, organizations } from "../drizzle/schema";
import { ENV } from './_core/env';
import { createTrialActivation, getTrialSnapshot } from "./trial";
import { normalizeEdition } from "@shared/edition";

const TAPDZ_EDITION = normalizeEdition(process.env.TAPDZ_EDITION);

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

export async function ensureLocalDevelopmentUser(): Promise<User> {
  const openId = "local-developer";
  await upsertUser({
    openId,
    name: "Local Developer",
    email: "developer@localhost",
    loginMethod: "local",
  });

  const user = await getUserByOpenId(openId);
  if (!user) throw new Error("Local development user could not be loaded.");

  let workspace = (await listWorkspacesForUser(user.id))[0];
  if (!workspace) {
    workspace = await createWorkspaceForUser(user.id, "Local Development");
  }

  return user;
}

export async function getPublicProfile(slug: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  if (TAPDZ_EDITION === "demo" && (await getEditionTrial()).trialStatus === "expired") return undefined;
  const profileResult = await db.select().from(profiles).where(eq(profiles.slug, slug)).limit(1);
  const profile = profileResult[0];
  if (!profile || profile.status !== "active") return undefined;
  const links = await db.select().from(profileLinks).where(eq(profileLinks.profileId, profile.id)).orderBy(profileLinks.sortOrder);
  const items = await db.select().from(cardItems).where(eq(cardItems.profileId, profile.id)).orderBy(cardItems.sortOrder);
  const media = await db.select().from(cardMedia).where(eq(cardMedia.profileId, profile.id)).orderBy(cardMedia.sortOrder);
  return { profile, links, items, media };
}

export async function getPublicProfileById(profileId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  if (TAPDZ_EDITION === "demo" && (await getEditionTrial()).trialStatus === "expired") return undefined;
  const result = await db.select().from(profiles).where(and(eq(profiles.id, profileId), eq(profiles.status, "active"))).limit(1);
  return result[0];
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
  const memberships = await db.select({ workspaceId: workspaceMembers.workspaceId }).from(workspaceMembers).where(eq(workspaceMembers.userId, ownerId));
  const workspaceIds = memberships.map(member => member.workspaceId);
  const ownershipFilter = and(eq(profiles.ownerId, ownerId), isNull(profiles.workspaceId));
  const filter = workspaceIds.length ? or(ownershipFilter, inArray(profiles.workspaceId, workspaceIds)) : ownershipFilter;
  return db.select().from(profiles).where(filter).orderBy(desc(profiles.updatedAt));
}

const WORKSPACE_PERMISSIONS = [
  ["workspace.read", "View workspace information"],
  ["members.manage", "Manage workspace members"],
  ["cards.write", "Create and edit business cards"],
  ["cards.publish", "Publish and unpublish business cards"],
  ["inquiries.read", "View contact and order inquiries"],
] as const;

const ROLE_PERMISSION_KEYS: Record<string, readonly string[]> = {
  owner: WORKSPACE_PERMISSIONS.map(([key]) => key),
  admin: WORKSPACE_PERMISSIONS.map(([key]) => key),
  editor: ["workspace.read", "cards.write", "inquiries.read"],
  viewer: ["workspace.read"],
};

export async function listWorkspacesForUser(userId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select({
    id: workspaces.id,
    organizationId: workspaces.organizationId,
    name: workspaces.name,
    slug: workspaces.slug,
    roleKey: workspaceMembers.roleKey,
  }).from(workspaceMembers)
    .innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
    .where(eq(workspaceMembers.userId, userId))
    .orderBy(workspaces.name);
}

export async function getWorkspaceAnalytics(workspaceId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const rows = await db.select({ metric: usageLogs.metric, total: sum(usageLogs.quantity) }).from(usageLogs)
    .where(and(eq(usageLogs.workspaceId, workspaceId), gte(usageLogs.createdAt, since)))
    .groupBy(usageLogs.metric);
  const totals = new Map(rows.map(row => [row.metric, Number(row.total ?? 0)]));
  return {
    views: totals.get("profile.view") ?? 0,
    clicks: totals.get("profile.click") ?? 0,
    inquiries: totals.get("profile.lead") ?? 0,
  };
}

export async function getWorkspaceRole(userId: number, workspaceId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.select({ roleKey: workspaceMembers.roleKey }).from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId))).limit(1);
  return result[0]?.roleKey;
}

export async function getEditionTrial(now = new Date()) {
  if (TAPDZ_EDITION === "complete") {
    return {
      edition: "complete" as const,
      trialStatus: "complete" as const,
      activatedAt: null,
      trialEndsAt: null,
      remainingMs: null,
      serverNow: now,
    };
  }

  const db = await getDb();
  if (!db) throw new Error("Database is not available to load the demo trial.");

  await db.insert(editionTrials).values({ id: 1 }).onDuplicateKeyUpdate({ set: { id: 1 } });
  const result = await db.select({
    trialStatus: editionTrials.trialStatus,
    activatedAt: editionTrials.activatedAt,
    trialEndsAt: editionTrials.trialEndsAt,
  }).from(editionTrials).where(eq(editionTrials.id, 1)).limit(1);

  const trial = result[0];
  if (!trial) throw new Error("Demo edition trial record is unavailable.");
  if (trial.trialStatus === "active" && trial.trialEndsAt && now.getTime() >= trial.trialEndsAt.getTime()) {
    await db.update(editionTrials).set({ trialStatus: "expired" })
      .where(and(eq(editionTrials.id, 1), eq(editionTrials.trialStatus, "active"), lte(editionTrials.trialEndsAt, now)));
    return {
      edition: "demo" as const,
      trialStatus: "expired" as const,
      activatedAt: trial.activatedAt,
      trialEndsAt: trial.trialEndsAt,
      remainingMs: 0,
      serverNow: now,
    };
  }

  if (trial.trialStatus === "active" && trial.activatedAt && trial.trialEndsAt) {
    return {
      edition: "demo" as const,
      trialStatus: "active" as const,
      activatedAt: trial.activatedAt,
      trialEndsAt: trial.trialEndsAt,
      remainingMs: Math.max(0, trial.trialEndsAt.getTime() - now.getTime()),
      serverNow: now,
    };
  }

  return {
    edition: "demo" as const,
    trialStatus: "not_started" as const,
    activatedAt: null,
    trialEndsAt: null,
    remainingMs: null,
    serverNow: now,
  };
}

export async function activateEditionTrial(userId: number) {
  if (TAPDZ_EDITION === "complete") {
    throw new Error("Demo trial activation is unavailable in the complete edition.");
  }
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const activation = createTrialActivation(new Date());
  await db.insert(editionTrials).values({ id: 1 }).onDuplicateKeyUpdate({ set: { id: 1 } });
  const result = await db.update(editionTrials).set({
    trialStatus: activation.trialStatus,
    activatedAt: activation.activatedAt,
    trialEndsAt: activation.trialEndsAt,
    activatedBy: userId,
  }).where(and(eq(editionTrials.id, 1), eq(editionTrials.trialStatus, "not_started")));
  const affected = Array.isArray(result) ? result[0]?.affectedRows : 0;
  if (!affected) {
    const existing = await getEditionTrial();
    if (existing.trialStatus === "expired") throw new Error("The demo trial has already expired.");
    if (existing.trialStatus === "active") return existing;
  }
  return getEditionTrial();
}

export async function requireEditionTrialWritable() {
  if (TAPDZ_EDITION === "complete") return;
  const trial = await getEditionTrial();
  if (trial.trialStatus === "expired") throw new Error("DEMO_TRIAL_EXPIRED");
}

export async function getWorkspaceTrial(workspaceId: number, now = new Date()) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.select({
    workspaceId: workspaces.id,
    trialStatus: workspaces.trialStatus,
    activatedAt: workspaces.activatedAt,
    trialEndsAt: workspaces.trialEndsAt,
    handoverState: workspaces.handoverState,
    handoverAcceptedAt: workspaces.handoverAcceptedAt,
  }).from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1);
  const trial = result[0];
  if (!trial) return undefined;
  const snapshot = getTrialSnapshot(trial, now);
  if (trial.trialStatus === "active" && snapshot.trialStatus === "expired") {
    await db.update(workspaces).set({ trialStatus: "expired", handoverState: "completed" })
      .where(and(eq(workspaces.id, workspaceId), eq(workspaces.trialStatus, "active"), lte(workspaces.trialEndsAt, now)));
  }
  return { ...snapshot, workspaceId: trial.workspaceId };
}

export async function activateWorkspaceTrial(workspaceId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const activation = createTrialActivation(new Date());
  await db.update(workspaces).set(activation)
    .where(and(eq(workspaces.id, workspaceId), eq(workspaces.trialStatus, "not_started")));
  return getWorkspaceTrial(workspaceId);
}

export async function hasWorkspacePermission(userId: number, workspaceId: number, permissionKey: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.select({ id: permissions.id }).from(workspaceMembers)
    .innerJoin(roles, and(eq(roles.workspaceId, workspaceMembers.workspaceId), eq(roles.roleKey, workspaceMembers.roleKey)))
    .innerJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(and(
      eq(workspaceMembers.userId, userId),
      eq(workspaceMembers.workspaceId, workspaceId),
      eq(permissions.permissionKey, permissionKey),
    ))
    .limit(1);
  return Boolean(result[0]);
}

export async function updateWorkspaceForUser(workspaceId: number, userId: number, name: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const result = await tx.select({ organizationId: workspaces.organizationId }).from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1);
    const workspace = result[0];
    if (!workspace) return false;
    await tx.update(workspaces).set({ name }).where(eq(workspaces.id, workspaceId));
    await tx.update(organizations).set({ name }).where(eq(organizations.id, workspace.organizationId));
    await tx.insert(auditLogs).values({ organizationId: workspace.organizationId, workspaceId, userId, action: "workspace.updated", entityType: "workspace", entityId: String(workspaceId) });
    return true;
  });
}

export async function deleteWorkspaceForUser(workspaceId: number, userId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const result = await tx.select({ organizationId: workspaces.organizationId }).from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1);
    const workspace = result[0];
    if (!workspace) return false;
    await tx.insert(auditLogs).values({ organizationId: workspace.organizationId, workspaceId, userId, action: "workspace.deleted", entityType: "workspace", entityId: String(workspaceId) });
    const cardRows = await tx.select({ id: profiles.id }).from(profiles).where(eq(profiles.workspaceId, workspaceId));
    for (const card of cardRows) {
      await tx.delete(leads).where(eq(leads.profileId, card.id));
      await tx.delete(profileLinks).where(eq(profileLinks.profileId, card.id));
      await tx.delete(profiles).where(eq(profiles.id, card.id));
    }
    await tx.delete(workspaces).where(eq(workspaces.id, workspaceId));
    const remaining = await tx.select({ id: workspaces.id }).from(workspaces).where(eq(workspaces.organizationId, workspace.organizationId)).limit(1);
    if (!remaining.length) await tx.delete(organizations).where(eq(organizations.id, workspace.organizationId));
    return true;
  });
}

export async function listWorkspaceMembers(workspaceId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select({
    userId: users.id,
    name: users.name,
    email: users.email,
    roleKey: workspaceMembers.roleKey,
    joinedAt: workspaceMembers.createdAt,
  }).from(workspaceMembers)
    .innerJoin(users, eq(workspaceMembers.userId, users.id))
    .where(eq(workspaceMembers.workspaceId, workspaceId))
    .orderBy(workspaceMembers.createdAt);
}

export async function addWorkspaceMemberByEmail(workspaceId: number, actorId: number, email: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const user = result[0];
  if (!user) return null;
  const memberResult = await db.select({ roleKey: workspaceMembers.roleKey }).from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, user.id))).limit(1);
  if (memberResult[0]) return { userId: user.id, roleKey: memberResult[0].roleKey, duplicate: true as const };
  await db.insert(workspaceMembers).values({ workspaceId, userId: user.id, roleKey: "editor" });
  await db.insert(auditLogs).values({ workspaceId, userId: actorId, action: "workspace.member_added", entityType: "user", entityId: String(user.id) });
  return { userId: user.id, roleKey: "editor" as const, duplicate: false as const };
}

export async function setWorkspaceMemberRole(workspaceId: number, actorId: number, userId: number, roleKey: "admin" | "editor" | "viewer") {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const member = await db.select({ roleKey: workspaceMembers.roleKey }).from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId))).limit(1);
  if (!member[0] || member[0].roleKey === "owner") return false;
  if (member[0].roleKey === roleKey) return true;
  const result = await db.update(workspaceMembers).set({ roleKey }).where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId), inArray(workspaceMembers.roleKey, ["admin", "editor", "viewer"])));
  if (!result[0].affectedRows) return false;
  await db.insert(auditLogs).values({ workspaceId, userId: actorId, action: "workspace.member_role_changed", entityType: "user", entityId: String(userId), metadata: { roleKey } });
  return true;
}

export async function removeWorkspaceMember(workspaceId: number, actorId: number, userId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.delete(workspaceMembers).where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId), inArray(workspaceMembers.roleKey, ["admin", "editor", "viewer"])));
  if (!result[0].affectedRows) return false;
  await db.insert(auditLogs).values({ workspaceId, userId: actorId, action: "workspace.member_removed", entityType: "user", entityId: String(userId) });
  return true;
}

export async function createWorkspaceForUser(userId: number, name: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const baseSlug = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "workspace";
  const slug = `${baseSlug}-${userId}-${Date.now().toString(36)}`;
  return db.transaction(async tx => {
    const orgResult = await tx.insert(organizations).values({ name, slug, createdBy: userId });
    const organizationId = Number(orgResult[0].insertId);
    const workspaceResult = await tx.insert(workspaces).values({ organizationId, name, slug: baseSlug });
    const workspaceId = Number(workspaceResult[0].insertId);
    await tx.insert(workspaceMembers).values({ workspaceId, userId, roleKey: "owner" });
    await tx.insert(roles).values([
      { workspaceId, roleKey: "owner", name: "Owner" },
      { workspaceId, roleKey: "admin", name: "Administrator" },
      { workspaceId, roleKey: "editor", name: "Editor" },
      { workspaceId, roleKey: "viewer", name: "Viewer" },
    ]);
    const workspaceRoles = await tx.select({ id: roles.id, roleKey: roles.roleKey }).from(roles).where(eq(roles.workspaceId, workspaceId));
    const workspacePermissions = await tx.select({ id: permissions.id, permissionKey: permissions.permissionKey }).from(permissions).where(inArray(permissions.permissionKey, WORKSPACE_PERMISSIONS.map(([key]) => key)));
    const permissionIdsByKey = new Map(workspacePermissions.map(permission => [permission.permissionKey, permission.id]));
    const mappings = workspaceRoles.flatMap(role => ROLE_PERMISSION_KEYS[role.roleKey]
      .map(permissionKey => permissionIdsByKey.get(permissionKey))
      .filter((permissionId): permissionId is number => permissionId !== undefined)
      .map(permissionId => ({ roleId: role.id, permissionId })));
    if (mappings.length) await tx.insert(rolePermissions).values(mappings);
    await tx.insert(auditLogs).values({ organizationId, workspaceId, userId, action: "workspace.created", entityType: "workspace", entityId: String(workspaceId) });
    return { id: workspaceId, organizationId, name, slug: baseSlug, roleKey: "owner" };
  });
}

export async function listProfilesInWorkspace(workspaceId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(profiles).where(eq(profiles.workspaceId, workspaceId)).orderBy(desc(profiles.updatedAt));
}

export async function createWorkspaceProfile(ownerId: number, workspaceId: number, input: Omit<InsertProfile, "ownerId" | "workspaceId">) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const result = await tx.insert(profiles).values({ ...input, ownerId, workspaceId });
    const id = Number(result[0].insertId);
    await tx.insert(auditLogs).values({ workspaceId, userId: ownerId, action: "card.created", entityType: "profile", entityId: String(id) });
    return (await tx.select().from(profiles).where(eq(profiles.id, id)).limit(1))[0];
  });
}

export async function getProfileInWorkspace(profileId: number, workspaceId: number) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(profiles).where(and(eq(profiles.id, profileId), eq(profiles.workspaceId, workspaceId))).limit(1);
  return result[0];
}

export async function updateWorkspaceProfile(profileId: number, workspaceId: number, userId: number, input: Partial<Omit<InsertProfile, "id" | "ownerId" | "workspaceId" | "createdAt">>) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  await db.transaction(async tx => {
    await tx.update(profiles).set(input).where(and(eq(profiles.id, profileId), eq(profiles.workspaceId, workspaceId)));
    await tx.insert(auditLogs).values({ workspaceId, userId, action: input.status === "active" ? "card.published" : "card.updated", entityType: "profile", entityId: String(profileId) });
  });
  return getProfileInWorkspace(profileId, workspaceId);
}

export async function deleteWorkspaceProfile(profileId: number, workspaceId: number, userId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const result = await tx.select({ id: profiles.id }).from(profiles).where(and(eq(profiles.id, profileId), eq(profiles.workspaceId, workspaceId))).limit(1);
    if (!result[0]) return false;
    await tx.insert(auditLogs).values({ workspaceId, userId, action: "card.deleted", entityType: "profile", entityId: String(profileId) });
    await tx.delete(leads).where(eq(leads.profileId, profileId));
    await tx.delete(profileLinks).where(eq(profileLinks.profileId, profileId));
    await tx.delete(profiles).where(and(eq(profiles.id, profileId), eq(profiles.workspaceId, workspaceId)));
    return true;
  });
}

export async function listCardItems(profileId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(cardItems).where(eq(cardItems.profileId, profileId)).orderBy(cardItems.sortOrder);
}

export async function listCardMedia(profileId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(cardMedia).where(eq(cardMedia.profileId, profileId)).orderBy(cardMedia.sortOrder);
}

export async function createCardMedia(profileId: number, workspaceId: number, userId: number, input: Omit<typeof cardMedia.$inferInsert, "id" | "profileId" | "createdAt">) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const result = await tx.insert(cardMedia).values({ ...input, profileId });
    const id = Number(result[0].insertId);
    if (input.mediaType === "avatar" || input.mediaType === "cover") {
      await tx.update(profiles).set(input.mediaType === "avatar" ? { avatarUrl: input.url } : { coverUrl: input.url }).where(eq(profiles.id, profileId));
    }
    await tx.insert(auditLogs).values({ workspaceId, userId, action: "card.media_created", entityType: "card_media", entityId: String(id) });
    return (await tx.select().from(cardMedia).where(eq(cardMedia.id, id)).limit(1))[0];
  });
}

export async function updateCardMedia(profileId: number, mediaId: number, workspaceId: number, userId: number, input: Partial<Pick<typeof cardMedia.$inferInsert, "url" | "altText" | "sortOrder">>) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const media = await tx.select().from(cardMedia).where(and(eq(cardMedia.id, mediaId), eq(cardMedia.profileId, profileId))).limit(1);
    if (!media[0]) return false;
    await tx.update(cardMedia).set(input).where(and(eq(cardMedia.id, mediaId), eq(cardMedia.profileId, profileId)));
    if ((media[0].mediaType === "avatar" || media[0].mediaType === "cover") && input.url) {
      await tx.update(profiles).set(media[0].mediaType === "avatar" ? { avatarUrl: input.url } : { coverUrl: input.url }).where(eq(profiles.id, profileId));
    }
    await tx.insert(auditLogs).values({ workspaceId, userId, action: "card.media_updated", entityType: "card_media", entityId: String(mediaId) });
    return true;
  });
}

export async function deleteCardMedia(profileId: number, mediaId: number, workspaceId: number, userId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const media = await tx.select().from(cardMedia).where(and(eq(cardMedia.id, mediaId), eq(cardMedia.profileId, profileId))).limit(1);
    if (!media[0]) return false;
    if (media[0].mediaType === "avatar") await tx.update(profiles).set({ avatarUrl: null }).where(and(eq(profiles.id, profileId), eq(profiles.avatarUrl, media[0].url)));
    if (media[0].mediaType === "cover") await tx.update(profiles).set({ coverUrl: null }).where(and(eq(profiles.id, profileId), eq(profiles.coverUrl, media[0].url)));
    await tx.delete(cardMedia).where(and(eq(cardMedia.id, mediaId), eq(cardMedia.profileId, profileId)));
    await tx.insert(auditLogs).values({ workspaceId, userId, action: "card.media_deleted", entityType: "card_media", entityId: String(mediaId) });
    return true;
  });
}

export async function createCardItem(profileId: number, workspaceId: number, userId: number, input: Omit<typeof cardItems.$inferInsert, "id" | "profileId" | "createdAt" | "updatedAt">) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const result = await tx.insert(cardItems).values({ ...input, profileId });
    const id = Number(result[0].insertId);
    await tx.insert(auditLogs).values({ workspaceId, userId, action: "card.item_created", entityType: "card_item", entityId: String(id) });
    return (await tx.select().from(cardItems).where(eq(cardItems.id, id)).limit(1))[0];
  });
}

export async function updateCardItem(profileId: number, itemId: number, workspaceId: number, userId: number, input: Partial<Pick<typeof cardItems.$inferInsert, "label" | "url" | "description" | "icon" | "sortOrder" | "kind">>) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const item = await tx.select({ id: cardItems.id }).from(cardItems).where(and(eq(cardItems.profileId, profileId), eq(cardItems.id, itemId))).limit(1);
    if (!item[0]) return false;
    await tx.update(cardItems).set(input).where(and(eq(cardItems.profileId, profileId), eq(cardItems.id, itemId)));
    await tx.insert(auditLogs).values({ workspaceId, userId, action: "card.item_updated", entityType: "card_item", entityId: String(itemId) });
    return true;
  });
}

export async function deleteCardItem(profileId: number, itemId: number, workspaceId: number, userId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const item = await tx.select({ id: cardItems.id }).from(cardItems).where(and(eq(cardItems.profileId, profileId), eq(cardItems.id, itemId))).limit(1);
    if (!item[0]) return false;
    await tx.delete(cardItems).where(and(eq(cardItems.profileId, profileId), eq(cardItems.id, itemId)));
    await tx.insert(auditLogs).values({ workspaceId, userId, action: "card.item_deleted", entityType: "card_item", entityId: String(itemId) });
    return true;
  });
}

export async function createCardInquiry(input: { workspaceId: number | null; profileId: number; inquiryType: "contact" | "order"; customerName: string; customerEmail?: string | null; customerPhone?: string | null; message?: string | null; details?: Record<string, string | number | boolean | null> }) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const result = await tx.insert(cardInquiries).values(input);
    const id = Number(result[0].insertId);
    await tx.insert(auditLogs).values({ workspaceId: input.workspaceId, action: "inquiry.created", entityType: input.inquiryType, entityId: String(id) });
    return id;
  });
}

export async function createCustomerInquiry(input: { profileSlug: string; customerName: string; customerPhone: string; message: string }) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const profile = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.slug, input.profileSlug)).limit(1);
  const result = await db.insert(inquiries).values({ ...input, profileId: profile[0]?.id ?? null });
  return Number(result[0].insertId);
}

export async function listCustomerInquiries() {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(200);
}

export async function listInquiriesForWorkspace(workspaceId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(cardInquiries).where(eq(cardInquiries.workspaceId, workspaceId)).orderBy(desc(cardInquiries.createdAt)).limit(200);
}

export async function setCardInquiryStatus(workspaceId: number, inquiryId: number, status: "new" | "in_progress" | "closed" | "cancelled") {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const inquiry = await tx.select({ status: cardInquiries.status }).from(cardInquiries).where(and(eq(cardInquiries.workspaceId, workspaceId), eq(cardInquiries.id, inquiryId))).limit(1);
    if (!inquiry[0]) return false;
    if (inquiry[0].status === status) return true;
    await tx.update(cardInquiries).set({ status }).where(and(eq(cardInquiries.workspaceId, workspaceId), eq(cardInquiries.id, inquiryId)));
    await tx.insert(auditLogs).values({ workspaceId, action: "inquiry.status_changed", entityType: "inquiry", entityId: String(inquiryId), metadata: { status } });
    return true;
  });
}

export async function createLead(input: { profileId: number; name: string; email: string; message: string }) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.insert(leads).values(input);
  return result[0];
}

export async function addScanEvent(input: { profileId: number; eventType: "view" | "nfc" | "qr" | "click" | "lead"; target?: string; userAgent?: string }) {
  const db = await getDb(); if (!db) return;
  await db.transaction(async tx => {
    await tx.insert(scanEvents).values(input);
    const result = await tx.select({ workspaceId: profiles.workspaceId }).from(profiles).where(eq(profiles.id, input.profileId)).limit(1);
    const workspaceId = result[0]?.workspaceId;
    if (workspaceId) await tx.insert(usageLogs).values({ workspaceId, profileId: input.profileId, metric: `profile.${input.eventType}` });
  });
}

export async function getOfferBySlug(slug: string) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(offers).where(eq(offers.slug, slug)).limit(1);
  const offer = result[0];
  if (!offer || offer.status !== "active" || (offer.expiresAt && new Date(offer.expiresAt).getTime() <= Date.now())) return undefined;
  const codes = (await db.select().from(smartCodes).where(eq(smartCodes.offerId, offer.id))).filter(code => code.codeType === "qr");
  return { offer, codes };
}

export async function getActiveOfferById(offerId: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.select({ id: offers.id }).from(offers).where(and(
    eq(offers.id, offerId),
    eq(offers.status, "active"),
    or(isNull(offers.expiresAt), gt(offers.expiresAt, new Date())),
  )).limit(1);
  return result[0];
}

export async function getPublicOfferBySlug(slug: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const result = await db.select().from(offers).where(and(eq(offers.slug, slug), eq(offers.status, "active"))).limit(1);
  const offer = result[0];
  if (!offer) return null;

  if (offer.expiresAt && offer.expiresAt.getTime() <= Date.now()) {
    return {
      status: "expired" as const,
      offer: {
        id: offer.id,
        businessName: offer.businessName,
        title: offer.title,
        expiresAt: offer.expiresAt,
        location: offer.location,
      },
    };
  }

  const codes = (await db.select().from(smartCodes).where(eq(smartCodes.offerId, offer.id))).filter(code => code.codeType === "qr");
  return { status: "active" as const, offer, codes };
}

export async function getOfferAnalytics(ownerId: number) {
  const owned = await getOfferForOwner(ownerId);
  if (!owned) return { views: 0, claims: 0, redemptions: 0, clicks: 0 };
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const rows = await db.select({ eventType: offerEvents.eventType, total: count() })
    .from(offerEvents).where(eq(offerEvents.offerId, owned.offer.id)).groupBy(offerEvents.eventType);
  const totals = new Map(rows.map(row => [row.eventType, Number(row.total)]));
  return {
    views: totals.get("view") ?? 0,
    claims: totals.get("claim") ?? 0,
    redemptions: totals.get("redeem") ?? 0,
    clicks: totals.get("click") ?? 0,
  };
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
    const { slug: _immutableSlug, ...changes } = input;
    await db.update(offers).set(changes).where(eq(offers.id, existing.offer.id));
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
