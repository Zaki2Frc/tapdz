CREATE INDEX `profiles_workspace_idx` ON `profiles` (`workspaceId`);--> statement-breakpoint
CREATE INDEX `profiles_owner_idx` ON `profiles` (`ownerId`);--> statement-breakpoint
CREATE INDEX `workspace_members_user_idx` ON `workspace_members` (`userId`);