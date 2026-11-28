CREATE TABLE IF NOT EXISTS `edition_trials` (
	`id` int NOT NULL,
	`edition` enum('demo') NOT NULL DEFAULT 'demo',
	`trialStatus` enum('not_started','active','expired') NOT NULL DEFAULT 'not_started',
	`activatedAt` timestamp,
	`trialEndsAt` timestamp,
	`activatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `edition_trials_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB;
--> statement-breakpoint
ALTER TABLE `edition_trials` ADD CONSTRAINT `edition_trials_activatedBy_users_id_fk` FOREIGN KEY (`activatedBy`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
INSERT IGNORE INTO `edition_trials` (`id`, `edition`, `trialStatus`) VALUES (1, 'demo', 'not_started');
