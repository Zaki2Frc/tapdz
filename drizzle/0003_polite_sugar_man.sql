CREATE TABLE `demo_profile_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(80) NOT NULL,
	`avatarUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `demo_profile_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `demo_profile_settings_slug_unique` UNIQUE(`slug`)
);
