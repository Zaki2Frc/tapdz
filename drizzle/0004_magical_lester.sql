CREATE TABLE `pack_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`offerId` int NOT NULL,
	`packIndex` int NOT NULL,
	`packName` varchar(120) NOT NULL,
	`packDetails` text NOT NULL,
	`packPrice` varchar(30),
	`customerName` varchar(140) NOT NULL,
	`customerPhone` varchar(20) NOT NULL,
	`status` enum('new','confirmed','cancelled') NOT NULL DEFAULT 'new',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pack_requests_id` PRIMARY KEY(`id`)
);
