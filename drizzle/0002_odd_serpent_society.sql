CREATE TABLE `offer_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`offerId` int NOT NULL,
	`eventType` enum('view','claim','redeem','click') NOT NULL,
	`target` varchar(80),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `offer_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `offers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`slug` varchar(100) NOT NULL,
	`businessName` varchar(140) NOT NULL,
	`title` varchar(180) NOT NULL,
	`details` text NOT NULL,
	`couponCode` varchar(40) NOT NULL,
	`expiresAt` timestamp,
	`location` varchar(160),
	`whatsapp` varchar(40),
	`status` enum('draft','active','paused') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `offers_id` PRIMARY KEY(`id`),
	CONSTRAINT `offers_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `smart_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`offerId` int NOT NULL,
	`codeType` enum('qr','nfc') NOT NULL,
	`token` varchar(80) NOT NULL,
	`active` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `smart_codes_id` PRIMARY KEY(`id`),
	CONSTRAINT `smart_codes_token_unique` UNIQUE(`token`)
);
