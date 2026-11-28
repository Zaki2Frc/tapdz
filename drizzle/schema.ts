import { int, index, json, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const profiles = mysqlTable("profiles", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  workspaceId: int("workspaceId").references(() => workspaces.id, { onDelete: "set null" }),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  displayName: varchar("displayName", { length: 140 }).notNull(),
  title: varchar("title", { length: 180 }),
  company: varchar("company", { length: 140 }),
  bio: text("bio"),
  avatarUrl: text("avatarUrl"),
  coverUrl: text("coverUrl"),
  phone: varchar("phone", { length: 40 }),
  email: varchar("email", { length: 320 }),
  whatsapp: varchar("whatsapp", { length: 40 }),
  website: text("website"),
  location: varchar("location", { length: 160 }),
  language: mysqlEnum("language", ["en", "fr", "ar"]).default("en").notNull(),
  theme: json("theme").$type<{ primaryColor?: string; backgroundColor?: string; accentColor?: string }>(),
  status: mysqlEnum("status", ["draft", "active", "paused"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [
  index("profiles_workspace_idx").on(table.workspaceId),
  index("profiles_owner_idx").on(table.ownerId),
]);

export const demoProfileSettings = mysqlTable("demo_profile_settings", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  avatarUrl: text("avatarUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const profileLinks = mysqlTable("profile_links", {
  id: int("id").autoincrement().primaryKey(),
  profileId: int("profileId").notNull(),
  label: varchar("label", { length: 120 }).notNull(),
  url: text("url").notNull(),
  icon: varchar("icon", { length: 40 }),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const organizations = mysqlTable("organizations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 140 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  createdBy: int("createdBy").notNull().references(() => users.id, { onDelete: "restrict" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const workspaces = mysqlTable("workspaces", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 140 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull(),
  trialStatus: mysqlEnum("trialStatus", ["not_started", "active", "expired"]).default("not_started").notNull(),
  activatedAt: timestamp("activatedAt"),
  trialEndsAt: timestamp("trialEndsAt"),
  handoverState: mysqlEnum("handoverState", ["pending", "accepted", "completed"]).default("pending").notNull(),
  handoverAcceptedAt: timestamp("handoverAcceptedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [uniqueIndex("workspaces_organization_slug_unique").on(table.organizationId, table.slug)]);

export const editionTrials = mysqlTable("edition_trials", {
  id: int("id").primaryKey(),
  edition: mysqlEnum("edition", ["demo"]).default("demo").notNull(),
  trialStatus: mysqlEnum("trialStatus", ["not_started", "active", "expired"]).default("not_started").notNull(),
  activatedAt: timestamp("activatedAt"),
  trialEndsAt: timestamp("trialEndsAt"),
  activatedBy: int("activatedBy").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const workspaceMembers = mysqlTable("workspace_members", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  roleKey: varchar("roleKey", { length: 40 }).notNull().default("editor"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  uniqueIndex("workspace_members_workspace_user_unique").on(table.workspaceId, table.userId),
  index("workspace_members_user_idx").on(table.userId),
]);

export const roles = mysqlTable("roles", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  roleKey: varchar("roleKey", { length: 40 }).notNull(),
  name: varchar("name", { length: 80 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [uniqueIndex("roles_workspace_key_unique").on(table.workspaceId, table.roleKey)]);

export const permissions = mysqlTable("permissions", {
  id: int("id").autoincrement().primaryKey(),
  permissionKey: varchar("permissionKey", { length: 80 }).notNull().unique(),
  description: varchar("description", { length: 180 }).notNull(),
});

export const rolePermissions = mysqlTable("role_permissions", {
  id: int("id").autoincrement().primaryKey(),
  roleId: int("roleId").notNull().references(() => roles.id, { onDelete: "cascade" }),
  permissionId: int("permissionId").notNull().references(() => permissions.id, { onDelete: "cascade" }),
}, table => [uniqueIndex("role_permissions_role_permission_unique").on(table.roleId, table.permissionId)]);

export const cardItems = mysqlTable("card_items", {
  id: int("id").autoincrement().primaryKey(),
  profileId: int("profileId").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  kind: mysqlEnum("kind", ["section", "link", "contact", "action"]).notNull().default("link"),
  label: varchar("label", { length: 120 }).notNull(),
  url: text("url"),
  description: text("description"),
  icon: varchar("icon", { length: 40 }),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("card_items_profile_sort_idx").on(table.profileId, table.sortOrder)]);

export const cardMedia = mysqlTable("card_media", {
  id: int("id").autoincrement().primaryKey(),
  profileId: int("profileId").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  mediaType: mysqlEnum("mediaType", ["avatar", "cover", "image", "video"]).notNull(),
  url: text("url").notNull(),
  altText: varchar("altText", { length: 180 }),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [index("card_media_profile_sort_idx").on(table.profileId, table.sortOrder)]);

export const cardInquiries = mysqlTable("card_inquiries", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").references(() => workspaces.id, { onDelete: "set null" }),
  profileId: int("profileId").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  inquiryType: mysqlEnum("inquiryType", ["contact", "order"]).notNull().default("contact"),
  customerName: varchar("customerName", { length: 140 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }),
  customerPhone: varchar("customerPhone", { length: 40 }),
  message: text("message"),
  details: json("details").$type<Record<string, string | number | boolean | null>>(),
  status: mysqlEnum("status", ["new", "in_progress", "closed", "cancelled"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("card_inquiries_workspace_created_idx").on(table.workspaceId, table.createdAt)]);

export const inquiries = mysqlTable("inquiries", {
  id: int("id").autoincrement().primaryKey(),
  profileId: int("profileId").references(() => profiles.id, { onDelete: "set null" }),
  profileSlug: varchar("profileSlug", { length: 80 }).notNull(),
  customerName: varchar("customerName", { length: 140 }).notNull(),
  customerPhone: varchar("customerPhone", { length: 40 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["new", "contacted", "closed"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  index("inquiries_profile_created_idx").on(table.profileSlug, table.createdAt),
  index("inquiries_status_created_idx").on(table.status, table.createdAt),
]);

export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").references(() => organizations.id, { onDelete: "set null" }),
  workspaceId: int("workspaceId").references(() => workspaces.id, { onDelete: "set null" }),
  userId: int("userId").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 80 }).notNull(),
  entityId: varchar("entityId", { length: 80 }),
  metadata: json("metadata").$type<Record<string, string | number | boolean | null>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [index("audit_logs_workspace_created_idx").on(table.workspaceId, table.createdAt)]);

export const usageLogs = mysqlTable("usage_logs", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  profileId: int("profileId").references(() => profiles.id, { onDelete: "set null" }),
  metric: varchar("metric", { length: 80 }).notNull(),
  quantity: int("quantity").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [index("usage_logs_workspace_created_idx").on(table.workspaceId, table.createdAt)]);

export const teams = mysqlTable("teams", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  name: varchar("name", { length: 140 }).notNull(),
  logoUrl: text("logoUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const teamMembers = mysqlTable("team_members", {
  id: int("id").autoincrement().primaryKey(),
  teamId: int("teamId").notNull(),
  profileId: int("profileId").notNull(),
  role: varchar("role", { length: 80 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  profileId: int("profileId").notNull(),
  name: varchar("name", { length: 140 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["new", "contacted", "closed"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const scanEvents = mysqlTable("scan_events", {
  id: int("id").autoincrement().primaryKey(),
  profileId: int("profileId").notNull(),
  eventType: mysqlEnum("eventType", ["view", "nfc", "qr", "click", "lead"]).notNull(),
  target: varchar("target", { length: 80 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const offers = mysqlTable("offers", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  businessName: varchar("businessName", { length: 140 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  details: text("details").notNull(),
  couponCode: varchar("couponCode", { length: 40 }).notNull(),
  expiresAt: timestamp("expiresAt"),
  location: varchar("location", { length: 160 }),
  whatsapp: varchar("whatsapp", { length: 40 }),
  status: mysqlEnum("status", ["draft", "active", "paused"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const smartCodes = mysqlTable("smart_codes", {
  id: int("id").autoincrement().primaryKey(),
  offerId: int("offerId").notNull(),
  codeType: mysqlEnum("codeType", ["qr", "nfc"]).notNull(),
  token: varchar("token", { length: 80 }).notNull().unique(),
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const offerEvents = mysqlTable("offer_events", {
  id: int("id").autoincrement().primaryKey(),
  offerId: int("offerId").notNull(),
  eventType: mysqlEnum("eventType", ["view", "claim", "redeem", "click"]).notNull(),
  target: varchar("target", { length: 80 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const packRequests = mysqlTable("pack_requests", {
  id: int("id").autoincrement().primaryKey(),
  offerId: int("offerId").notNull(),
  packIndex: int("packIndex").notNull(),
  packName: varchar("packName", { length: 120 }).notNull(),
  packDetails: text("packDetails").notNull(),
  packPrice: varchar("packPrice", { length: 30 }),
  customerName: varchar("customerName", { length: 140 }).notNull(),
  customerPhone: varchar("customerPhone", { length: 20 }).notNull(),
  status: mysqlEnum("status", ["new", "confirmed", "cancelled"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type PackRequest = typeof packRequests.$inferSelect;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;
export type Organization = typeof organizations.$inferSelect;
export type Workspace = typeof workspaces.$inferSelect;
export type WorkspaceMember = typeof workspaceMembers.$inferSelect;
export type CardItem = typeof cardItems.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type Offer = typeof offers.$inferSelect;
export type InsertOffer = typeof offers.$inferInsert;
