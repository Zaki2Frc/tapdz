ALTER TABLE `workspaces` ADD `trialStatus` enum('not_started','active','expired') DEFAULT 'not_started' NOT NULL;--> statement-breakpoint
ALTER TABLE `workspaces` ADD `activatedAt` timestamp;--> statement-breakpoint
ALTER TABLE `workspaces` ADD `trialEndsAt` timestamp;--> statement-breakpoint
ALTER TABLE `workspaces` ADD `handoverState` enum('pending','accepted','completed') DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `workspaces` ADD `handoverAcceptedAt` timestamp;