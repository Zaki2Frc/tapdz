import { relations } from "drizzle-orm";
import {
  auditLogs,
  cardInquiries,
  cardItems,
  cardMedia,
  organizations,
  permissions,
  profiles,
  rolePermissions,
  roles,
  usageLogs,
  users,
  workspaceMembers,
  workspaces,
} from "./schema";

export const organizationsRelations = relations(organizations, ({ many }) => ({
  workspaces: many(workspaces),
  auditLogs: many(auditLogs),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  organization: one(organizations, { fields: [workspaces.organizationId], references: [organizations.id] }),
  members: many(workspaceMembers),
  profiles: many(profiles),
  roles: many(roles),
  inquiries: many(cardInquiries),
  auditLogs: many(auditLogs),
  usageLogs: many(usageLogs),
}));

export const usersRelations = relations(users, ({ many }) => ({
  workspaceMemberships: many(workspaceMembers),
  createdOrganizations: many(organizations),
  auditLogs: many(auditLogs),
}));

export const workspaceMembersRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, { fields: [workspaceMembers.workspaceId], references: [workspaces.id] }),
  user: one(users, { fields: [workspaceMembers.userId], references: [users.id] }),
}));

export const rolesRelations = relations(roles, ({ one, many }) => ({
  workspace: one(workspaces, { fields: [roles.workspaceId], references: [workspaces.id] }),
  permissions: many(rolePermissions),
}));

export const permissionsRelations = relations(permissions, ({ many }) => ({
  roles: many(rolePermissions),
}));

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, { fields: [rolePermissions.roleId], references: [roles.id] }),
  permission: one(permissions, { fields: [rolePermissions.permissionId], references: [permissions.id] }),
}));

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  workspace: one(workspaces, { fields: [profiles.workspaceId], references: [workspaces.id] }),
  owner: one(users, { fields: [profiles.ownerId], references: [users.id] }),
  items: many(cardItems),
  media: many(cardMedia),
  inquiries: many(cardInquiries),
}));

export const cardItemsRelations = relations(cardItems, ({ one }) => ({
  profile: one(profiles, { fields: [cardItems.profileId], references: [profiles.id] }),
}));

export const cardMediaRelations = relations(cardMedia, ({ one }) => ({
  profile: one(profiles, { fields: [cardMedia.profileId], references: [profiles.id] }),
}));

export const cardInquiriesRelations = relations(cardInquiries, ({ one }) => ({
  workspace: one(workspaces, { fields: [cardInquiries.workspaceId], references: [workspaces.id] }),
  profile: one(profiles, { fields: [cardInquiries.profileId], references: [profiles.id] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  organization: one(organizations, { fields: [auditLogs.organizationId], references: [organizations.id] }),
  workspace: one(workspaces, { fields: [auditLogs.workspaceId], references: [workspaces.id] }),
  user: one(users, { fields: [auditLogs.userId], references: [users.id] }),
}));

export const usageLogsRelations = relations(usageLogs, ({ one }) => ({
  workspace: one(workspaces, { fields: [usageLogs.workspaceId], references: [workspaces.id] }),
  profile: one(profiles, { fields: [usageLogs.profileId], references: [profiles.id] }),
}));
