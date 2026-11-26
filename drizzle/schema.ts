import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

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
  status: mysqlEnum("status", ["draft", "active", "paused"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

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
export type Lead = typeof leads.$inferSelect;
export type Offer = typeof offers.$inferSelect;
export type InsertOffer = typeof offers.$inferInsert;
