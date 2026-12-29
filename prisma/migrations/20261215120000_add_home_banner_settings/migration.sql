CREATE TABLE `HomeBannerSettings` (
    `id` VARCHAR(32) NOT NULL,
    `banners` JSON NOT NULL,
    `version` INTEGER NOT NULL,
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
