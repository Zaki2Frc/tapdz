CREATE TABLE `inquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`profileId` int,
	`profileSlug` varchar(80) NOT NULL,
	`customerName` varchar(140) NOT NULL,
	`customerPhone` varchar(40) NOT NULL,
	`message` text NOT NULL,
	`status` enum('new','contacted','closed') NOT NULL DEFAULT 'new',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inquiries_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB;
--> statement-breakpoint
ALTER TABLE `inquiries` ADD CONSTRAINT `inquiries_profileId_profiles_id_fk` FOREIGN KEY (`profileId`) REFERENCES `profiles`(`id`) ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX `inquiries_profile_created_idx` ON `inquiries` (`profileSlug`,`createdAt`);
--> statement-breakpoint
CREATE INDEX `inquiries_status_created_idx` ON `inquiries` (`status`,`createdAt`);
