CREATE TABLE `agents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`slug` varchar(160) NOT NULL,
	`description` text NOT NULL,
	`endpointUrl` varchar(512) NOT NULL,
	`category` varchar(80) NOT NULL,
	`priceUsdc` decimal(10,2) NOT NULL,
	`status` enum('active','pending') NOT NULL DEFAULT 'active',
	`ownerId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agents_id` PRIMARY KEY(`id`),
	CONSTRAINT `agents_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `demoSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ticker` varchar(16) NOT NULL,
	`stage` varchar(32) NOT NULL DEFAULT 'requested',
	`txId` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `demoSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agentId` int,
	`ticker` varchar(16) NOT NULL,
	`amountUsdc` decimal(10,2) NOT NULL,
	`txId` varchar(128) NOT NULL,
	`network` varchar(64) NOT NULL DEFAULT 'algorand-testnet',
	`status` enum('settled','simulated','pending') NOT NULL DEFAULT 'settled',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `transactions_txId_unique` UNIQUE(`txId`)
);
