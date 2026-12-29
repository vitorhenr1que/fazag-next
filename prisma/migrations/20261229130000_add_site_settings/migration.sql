CREATE TABLE `SiteSettings` (
    `id` VARCHAR(32) NOT NULL,
    `maintenanceMode` BOOLEAN NOT NULL,
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `SiteSettings` (`id`, `maintenanceMode`) VALUES ('site', FALSE);
