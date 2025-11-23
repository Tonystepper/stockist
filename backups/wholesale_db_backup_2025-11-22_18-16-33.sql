-- Database Backup
-- Generated: 2025-11-22T15:16:33.823Z
-- Database: wholesale_db

SET FOREIGN_KEY_CHECKS=0;

-- Table: announcements
DROP TABLE IF EXISTS `announcements`;
CREATE TABLE `announcements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'general',
  `priority` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'normal',
  `target_audience` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'distributors',
  `region_id` int DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `starts_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `created_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_type` (`type`),
  KEY `idx_region_id` (`region_id`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_starts_at` (`starts_at`),
  KEY `idx_expires_at` (`expires_at`),
  CONSTRAINT `announcements_ibfk_1` FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`) ON DELETE SET NULL,
  CONSTRAINT `announcements_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: announcements
INSERT INTO `announcements` (`id`, `title`, `content`, `type`, `priority`, `target_audience`, `region_id`, `is_active`, `starts_at`, `expires_at`, `created_by`, `created_at`, `updated_at`) VALUES (1, 'Price drop', '<p>Price of armyfall 1L has been dropped by ksh 500</p>', 'general', 'medium', 'distributors', NULL, 1, NULL, NULL, 1, '2025-11-07 19:43:41', '2025-11-08 08:34:54');

-- Table: backup_clients
DROP TABLE IF EXISTS `backup_clients`;
CREATE TABLE `backup_clients` (
  `id` int NOT NULL AUTO_INCREMENT,
  `client_id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `backup_folder` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `last_sync` datetime DEFAULT NULL,
  `sync_count` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `client_id` (`client_id`),
  KEY `idx_client_id` (`client_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: backup_clients
INSERT INTO `backup_clients` (`id`, `client_id`, `name`, `backup_folder`, `is_active`, `last_sync`, `sync_count`, `created_at`, `updated_at`) VALUES (1, 'admin_client_1762859711865', 'Admin Client', 'C:\B2B_Backups\', 0, '2025-11-16 06:40:15', 64, '2025-11-11 11:15:12', '2025-11-16 06:40:55');
INSERT INTO `backup_clients` (`id`, `client_id`, `name`, `backup_folder`, `is_active`, `last_sync`, `sync_count`, `created_at`, `updated_at`) VALUES (2, 'admin_client_1763036421332', 'jojemi east africa', 'D:\BACK-UP\MEGA\', 0, NULL, 0, '2025-11-13 12:20:22', '2025-11-16 06:40:55');
INSERT INTO `backup_clients` (`id`, `client_id`, `name`, `backup_folder`, `is_active`, `last_sync`, `sync_count`, `created_at`, `updated_at`) VALUES (3, 'admin_client_1763037592390', 'jojemi east africa', 'D:\BACK-UP\MEGA\', 0, NULL, 0, '2025-11-13 12:39:53', '2025-11-16 06:40:55');
INSERT INTO `backup_clients` (`id`, `client_id`, `name`, `backup_folder`, `is_active`, `last_sync`, `sync_count`, `created_at`, `updated_at`) VALUES (4, 'admin_client_1763037984758', 'jojemi east africa', 'C:\B2B_Backups\', 0, '2025-11-16 06:40:15', 53, '2025-11-13 12:46:24', '2025-11-16 06:40:55');
INSERT INTO `backup_clients` (`id`, `client_id`, `name`, `backup_folder`, `is_active`, `last_sync`, `sync_count`, `created_at`, `updated_at`) VALUES (5, 'admin_client_1763273952492', 'jojemi east africa', 'C:\B2B_Backups\', 0, '2025-11-16 06:40:15', 21, '2025-11-16 06:19:13', '2025-11-16 06:40:55');

-- Table: backup_logs
DROP TABLE IF EXISTS `backup_logs`;
CREATE TABLE `backup_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `backup_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_size` bigint DEFAULT NULL,
  `backup_path` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duration_ms` int DEFAULT NULL,
  `tables_count` int DEFAULT NULL,
  `records_count` int DEFAULT NULL,
  `error_message` text COLLATE utf8mb4_unicode_ci,
  `cloud_uploaded` tinyint(1) DEFAULT '0',
  `client_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_backup_type` (`backup_type`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_client_id` (`client_id`)
) ENGINE=InnoDB AUTO_INCREMENT=696 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: backup_logs
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (594, 'automatic', 'completed', 'wholesale_db_backup_2025-11-19_10-54-17.sql', 135932, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-19_10-54-17.sql', 21218, NULL, NULL, NULL, 1, NULL, '2025-11-19 07:54:17');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (595, 'automatic', 'completed', 'wholesale_db_backup_2025-11-19_10-58-08.sql', 135495, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-19_10-58-08.sql', 8586, NULL, NULL, NULL, 1, NULL, '2025-11-19 07:58:08');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (596, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-20_21-46-59.sql', 134445, 'D:\ANIIRA PROJECTS\Wholesale online web\backups\wholesale_db_backup_2025-11-20_21-46-59.sql', 7189, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\Wholesale online web\backups\wholesale_db_backup_2025-11-20_21-46-59.sql', 0, NULL, '2025-11-20 18:46:59');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (597, 'automatic', 'in_progress', 'pending', NULL, '', NULL, NULL, NULL, NULL, 0, NULL, '2025-11-20 18:47:03');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (598, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-20_02-23-10.sql', 134445, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-20_02-23-10.sql', 8339, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-20_02-23-10.sql', 0, NULL, '2025-11-20 23:23:10');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (599, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-20_02-23-16.sql', 134214, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-20_02-23-16.sql', 4076, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-20_02-23-16.sql', 0, NULL, '2025-11-20 23:23:16');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (600, 'automatic', 'completed', 'wholesale_db_backup_2025-11-20_02-23-19.sql', 134324, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-20_02-23-19.sql', 4773, NULL, NULL, NULL, 1, NULL, '2025-11-20 23:23:19');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (601, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_13-55-05.sql', 134555, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_13-55-05.sql', 6499, NULL, NULL, NULL, 1, NULL, '2025-11-21 10:55:05');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (602, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_13-55-22.sql', 134555, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_13-55-22.sql', 4013, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_13-55-22.sql', 0, NULL, '2025-11-21 10:55:22');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (603, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_13-55-23.sql', 134324, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_13-55-23.sql', 5469, NULL, NULL, NULL, 1, NULL, '2025-11-21 10:55:23');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (604, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-00-12.sql', 134555, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-00-12.sql', 8555, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:00:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (605, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_14-00-26.sql', 134555, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-00-26.sql', 7391, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-00-26.sql', 0, NULL, '2025-11-21 11:00:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (606, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-00-29.sql', 134433, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-00-29.sql', 10470, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:00:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (607, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-05-12.sql', 134555, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-05-12.sql', 6131, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:05:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (608, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-05-26.sql', 134555, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-05-26.sql', 7341, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:05:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (609, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-05-29.sql', 134433, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-05-29.sql', 6411, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:05:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (610, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-10-12.sql', 134553, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-10-12.sql', 5585, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:10:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (611, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-10-26.sql', 134443, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-10-26.sql', 7578, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:10:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (612, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-10-29.sql', 134212, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-10-29.sql', 6575, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:10:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (613, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-15-12.sql', 134333, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-15-12.sql', 9379, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:15:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (614, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-15-26.sql', 134332, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-15-26.sql', 7012, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:15:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (615, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-15-29.sql', 134101, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-15-29.sql', 5843, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:15:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (616, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_14-20-12.sql', 134112, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-20-12.sql', 960, NULL, NULL, 'MEGA connection failed: fetch failed', 0, NULL, '2025-11-21 11:20:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (617, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_14-20-26.sql', 134046, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-20-26.sql', 3684, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-20-26.sql', 0, NULL, '2025-11-21 11:20:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (618, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-20-29.sql', 133924, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-20-29.sql', 5869, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:20:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (619, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-25-12.sql', 134045, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-25-12.sql', 5937, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:25:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (620, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-25-26.sql', 133935, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-25-26.sql', 5143, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:25:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (621, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-25-29.sql', 133704, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-25-29.sql', 5458, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:25:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (622, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-30-12.sql', 133824, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-30-12.sql', 7090, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:30:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (623, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-30-26.sql', 133714, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-30-26.sql', 6324, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:30:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (624, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-30-29.sql', 133593, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-30-29.sql', 14603, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:30:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (625, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-35-12.sql', 133714, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-35-12.sql', 8233, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:35:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (626, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-35-26.sql', 133714, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-35-26.sql', 5390, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:35:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (627, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-35-29.sql', 133483, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-35-29.sql', 10434, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:35:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (628, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-40-12.sql', 133604, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-40-12.sql', 10667, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:40:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (629, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_14-40-26.sql', 133605, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-40-26.sql', 5097, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-40-26.sql', 0, NULL, '2025-11-21 11:40:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (630, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-40-29.sql', 133484, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-40-29.sql', 5905, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:40:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (631, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-45-12.sql', 133605, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-45-12.sql', 11731, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:45:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (632, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-45-26.sql', 133496, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-45-26.sql', 5797, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:45:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (633, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-45-29.sql', 133374, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-45-29.sql', 5066, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:45:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (634, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-50-12.sql', 133494, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-50-12.sql', 27293, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:50:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (635, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_14-50-26.sql', 133263, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-50-26.sql', 3880, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-50-26.sql', 0, NULL, '2025-11-21 11:50:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (636, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-50-29.sql', 133032, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-50-29.sql', 10542, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:50:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (637, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-55-12.sql', 133386, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-55-12.sql', 6842, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:55:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (638, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-55-26.sql', 133386, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-55-26.sql', 5274, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:55:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (639, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_14-55-29.sql', 133155, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_14-55-29.sql', 12538, NULL, NULL, NULL, 1, NULL, '2025-11-21 11:55:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (640, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-00-12.sql', 133166, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-00-12.sql', 6845, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:00:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (641, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-00-26.sql', 133165, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-00-26.sql', 17796, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:00:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (642, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-00-29.sql', 133044, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-00-29.sql', 14156, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:00:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (643, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-03-20.sql', 133057, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-03-20.sql', 12172, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:03:20');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (644, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-05-12.sql', 133057, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-05-12.sql', 5910, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:05:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (645, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-05-26.sql', 133056, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-05-26.sql', 7150, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:05:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (646, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-05-29.sql', 132934, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-05-29.sql', 22745, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:05:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (647, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-08-32.sql', 132946, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-08-32.sql', 8194, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:08:32');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (648, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-10-12.sql', 132946, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-10-12.sql', 6576, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:10:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (649, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-10-26.sql', 132946, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-10-26.sql', 11242, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:10:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (650, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-10-29.sql', 132825, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-10-29.sql', 11620, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:10:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (651, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-13-32.sql', 132948, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-13-32.sql', 9728, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:13:32');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (652, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_15-15-12.sql', 132948, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-15-12.sql', 15863, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-15-12.sql', 0, NULL, '2025-11-21 12:15:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (653, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_15-15-26.sql', 132827, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-15-26.sql', 5533, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-15-26.sql', 0, NULL, '2025-11-21 12:15:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (654, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-15-29.sql', 132938, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-15-29.sql', 5332, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:15:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (655, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-18-32.sql', 133124, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-18-32.sql', 13207, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:18:32');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (656, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-20-12.sql', 133080, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-20-12.sql', 8059, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:20:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (657, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-20-26.sql', 133080, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-20-26.sql', 11677, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:20:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (658, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-20-29.sql', 132959, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-20-29.sql', 9348, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:20:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (659, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-23-32.sql', 133081, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-23-32.sql', 9763, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:23:32');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (660, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-25-12.sql', 133081, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-25-12.sql', 6892, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:25:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (661, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-25-26.sql', 133080, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-25-26.sql', 4482, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:25:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (662, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-25-29.sql', 132959, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-25-29.sql', 22675, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:25:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (663, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-28-32.sql', 133081, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-28-32.sql', 12537, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:28:32');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (664, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-30-12.sql', 133082, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-30-12.sql', 15052, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:30:12');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (665, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-30-26.sql', 132960, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-30-26.sql', 7740, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:30:26');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (666, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-30-29.sql', 132961, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-30-29.sql', 27835, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:30:29');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (667, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_15-33-32.sql', 133083, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_15-33-32.sql', 14631, NULL, NULL, NULL, 1, NULL, '2025-11-21 12:33:32');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (668, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_19-51-56.sql', 134068, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_19-51-56.sql', 14120, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_19-51-56.sql', 0, NULL, '2025-11-21 16:51:56');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (669, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_19-52-02.sql', 134068, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_19-52-02.sql', 7726, NULL, NULL, NULL, 1, NULL, '2025-11-21 16:51:56');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (670, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_19-52-02.sql', 134068, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_19-52-02.sql', 14258, NULL, NULL, NULL, 1, NULL, '2025-11-21 16:51:56');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (671, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_19-52-02.sql', 134068, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_19-52-02.sql', 10237, NULL, NULL, NULL, 1, NULL, '2025-11-21 16:51:56');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (672, 'automatic', 'completed_local_only', 'wholesale_db_backup_2025-11-21_21-25-34.sql', 134178, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-25-34.sql', 12889, NULL, NULL, 'File not found: D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-25-34.sql', 0, NULL, '2025-11-21 18:25:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (673, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-25-39.sql', 134178, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-25-39.sql', 17240, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:25:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (674, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-25-39.sql', 134178, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-25-39.sql', 15404, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:25:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (675, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-25-39.sql', 134178, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-25-39.sql', 9636, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:25:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (676, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-30-34.sql', 134290, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-30-34.sql', 11960, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:30:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (677, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-30-34.sql', 134290, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-30-34.sql', 15304, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:30:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (678, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-30-34.sql', 134290, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-30-34.sql', 8862, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:30:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (679, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-30-34.sql', 134290, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-30-34.sql', 10565, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:30:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (680, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-35-34.sql', 134291, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-35-34.sql', 10907, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:35:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (681, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-35-34.sql', 134291, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-35-34.sql', 28623, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:35:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (682, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-35-34.sql', 134291, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-35-34.sql', 10925, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:35:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (683, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_21-35-34.sql', 134291, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_21-35-34.sql', 14761, NULL, NULL, NULL, 1, NULL, '2025-11-21 18:35:34');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (684, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_00-10-43.sql', 133308, 'D:\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_00-10-43.sql', 7183, NULL, NULL, NULL, 1, NULL, '2025-11-21 21:10:43');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (685, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_00-15-50.sql', 133292, 'D:\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_00-15-50.sql', 6447, NULL, NULL, NULL, 1, NULL, '2025-11-21 21:15:50');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (686, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_00-20-50.sql', 133275, 'D:\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_00-20-50.sql', 8068, NULL, NULL, NULL, 1, NULL, '2025-11-21 21:20:50');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (687, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_00-25-50.sql', 133258, 'D:\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_00-25-50.sql', 6127, NULL, NULL, NULL, 1, NULL, '2025-11-21 21:25:50');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (688, 'automatic', 'completed', 'wholesale_db_backup_2025-11-21_00-30-50.sql', 133242, 'D:\stokiestwebapp\backups\wholesale_db_backup_2025-11-21_00-30-50.sql', 5221, NULL, NULL, NULL, 1, NULL, '2025-11-21 21:30:50');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (689, 'automatic', 'completed', 'wholesale_db_backup_2025-11-22_18-11-37.sql', 133226, 'D:\ANIIRA PROJECTS\Wholesale online web\backups\wholesale_db_backup_2025-11-22_18-11-37.sql', 7625, NULL, NULL, NULL, 1, NULL, '2025-11-22 15:11:37');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (690, 'automatic', 'completed', 'wholesale_db_backup_2025-11-22_18-11-42.sql', 133105, 'D:\ANIIRA PROJECTS\Wholesale online web\backups\wholesale_db_backup_2025-11-22_18-11-42.sql', 4878, NULL, NULL, NULL, 1, NULL, '2025-11-22 15:11:42');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (691, 'automatic', 'completed', 'wholesale_db_backup_2025-11-22_18-12-14.sql', 133588, 'D:\ANIIRA PROJECTS\Wholesale online web\backups\wholesale_db_backup_2025-11-22_18-12-14.sql', 7518, NULL, NULL, NULL, 1, NULL, '2025-11-22 15:12:14');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (692, 'automatic', 'completed', 'wholesale_db_backup_2025-11-22_18-12-24.sql', 133594, 'D:\ANIIRA PROJECTS\Wholesale online web\backups\wholesale_db_backup_2025-11-22_18-12-24.sql', 7415, NULL, NULL, NULL, 1, NULL, '2025-11-22 15:12:24');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (693, 'automatic', 'completed', 'wholesale_db_backup_2025-11-22_18-15-53.sql', 133600, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-22_18-15-53.sql', 9100, NULL, NULL, NULL, 1, NULL, '2025-11-22 15:15:53');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (694, 'automatic', 'completed', 'wholesale_db_backup_2025-11-22_18-15-59.sql', 133479, 'D:\ANIIRA PROJECTS\stokiestwebapp\backups\wholesale_db_backup_2025-11-22_18-15-59.sql', 5772, NULL, NULL, NULL, 1, NULL, '2025-11-22 15:15:59');
INSERT INTO `backup_logs` (`id`, `backup_type`, `status`, `file_name`, `file_size`, `backup_path`, `duration_ms`, `tables_count`, `records_count`, `error_message`, `cloud_uploaded`, `client_id`, `created_at`) VALUES (695, 'automatic', 'in_progress', 'pending', NULL, '', NULL, NULL, NULL, NULL, 0, NULL, '2025-11-22 15:16:33');

-- Table: backup_scheduler_config
DROP TABLE IF EXISTS `backup_scheduler_config`;
CREATE TABLE `backup_scheduler_config` (
  `id` int NOT NULL,
  `is_enabled` tinyint(1) DEFAULT '0',
  `interval_minutes` int DEFAULT '5',
  `last_started` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data for table: backup_scheduler_config
INSERT INTO `backup_scheduler_config` (`id`, `is_enabled`, `interval_minutes`, `last_started`, `created_at`, `updated_at`) VALUES (1, 1, 5, '2025-11-22 15:16:33', '2025-11-11 17:26:31', '2025-11-22 15:16:33');

-- Table: carts
DROP TABLE IF EXISTS `carts`;
CREATE TABLE `carts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `items` json NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `carts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: carts
INSERT INTO `carts` (`id`, `user_id`, `items`, `created_at`, `updated_at`) VALUES (1, 4, , '2025-11-08 07:43:49', '2025-11-08 07:59:04');

-- Table: categories
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `idx_name` (`name`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_is_active` (`is_active`),
  CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: categories
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (1, 'Herbicide', 'herbicide', 'Weed control solutions', NULL, NULL, 0, 1, '2025-11-07 18:12:32', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (2, 'Home & Garden', 'home-&-garden', 'Home improvement and garden supplies', NULL, NULL, 4, 1, '2025-11-07 18:12:32', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (3, 'Insecticides', 'insecticides', 'Pest control products', NULL, NULL, 1, 1, '2025-11-07 18:12:32', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (4, 'Fungicide', 'fungicide', 'Fungal disease prevention', NULL, NULL, 1, 1, '2025-11-07 18:12:32', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (5, 'Foliar fertilizer', 'foliar-fertilizer', 'processed manure', NULL, NULL, 1, 1, '2025-11-07 18:12:32', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (14, 'Fertilizers', 'fertilizers', 'Crop nutrition products', NULL, NULL, 0, 1, '2025-11-07 18:42:03', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (15, 'Growth Enhancers', 'growth-enhancers', 'Yield improvement products', NULL, NULL, 0, 1, '2025-11-07 18:42:03', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (16, 'Soil Management', 'soil-management', 'Soil treatment products', NULL, NULL, 0, 1, '2025-11-07 18:42:03', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (17, 'Tools', 'tools', 'Agricultural tools and equipment', NULL, NULL, 0, 1, '2025-11-07 18:42:03', '2025-11-11 07:30:07');
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (18, 'Software', 'software', 'Digital solutions', NULL, NULL, 0, 1, '2025-11-07 18:42:03', '2025-11-11 07:30:07');

-- Table: cloud_backup_config
DROP TABLE IF EXISTS `cloud_backup_config`;
CREATE TABLE `cloud_backup_config` (
  `id` int NOT NULL AUTO_INCREMENT,
  `provider` varchar(50) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `folder_path` varchar(500) DEFAULT '/B2B_Backups',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_provider` (`provider`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data for table: cloud_backup_config
INSERT INTO `cloud_backup_config` (`id`, `provider`, `email`, `password`, `folder_path`, `is_active`, `created_at`, `updated_at`) VALUES (2, 'mega', 'aniirasystems@gmail.com', 'Mutembei90!', '/B2B_Backups', 1, '2025-11-11 17:21:52', '2025-11-11 17:21:52');

-- Table: companies
DROP TABLE IF EXISTS `companies`;
CREATE TABLE `companies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `business_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `registration_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tax_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `business_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `industry` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `website` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sales_rep_id` int DEFAULT NULL,
  `approval_status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `approved_by` int DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) DEFAULT '1',
  `credit_limit` decimal(12,2) DEFAULT '0.00',
  `payment_terms` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `approved_by` (`approved_by`),
  KEY `idx_business_name` (`business_name`),
  KEY `idx_approval_status` (`approval_status`),
  KEY `idx_sales_rep_id` (`sales_rep_id`),
  KEY `idx_is_active` (`is_active`),
  CONSTRAINT `companies_ibfk_1` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `companies_ibfk_2` FOREIGN KEY (`sales_rep_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: companies
INSERT INTO `companies` (`id`, `business_name`, `registration_number`, `tax_id`, `business_type`, `industry`, `phone`, `email`, `website`, `country`, `sales_rep_id`, `approval_status`, `approved_by`, `approved_at`, `rejection_reason`, `is_active`, `credit_limit`, `payment_terms`, `notes`, `created_at`, `updated_at`) VALUES (1, 'Aniira limited', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'approved', NULL, '2025-10-18 10:38:28', NULL, 1, '0.00', NULL, NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `companies` (`id`, `business_name`, `registration_number`, `tax_id`, `business_type`, `industry`, `phone`, `email`, `website`, `country`, `sales_rep_id`, `approval_status`, `approved_by`, `approved_at`, `rejection_reason`, `is_active`, `credit_limit`, `payment_terms`, `notes`, `created_at`, `updated_at`) VALUES (2, 'Test Company Ltd', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'approved', NULL, '2025-10-18 11:49:41', NULL, 1, '0.00', NULL, NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `companies` (`id`, `business_name`, `registration_number`, `tax_id`, `business_type`, `industry`, `phone`, `email`, `website`, `country`, `sales_rep_id`, `approval_status`, `approved_by`, `approved_at`, `rejection_reason`, `is_active`, `credit_limit`, `payment_terms`, `notes`, `created_at`, `updated_at`) VALUES (3, 'Goshawk', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'approved', NULL, '2025-10-22 09:22:08', NULL, 1, '0.00', NULL, NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `companies` (`id`, `business_name`, `registration_number`, `tax_id`, `business_type`, `industry`, `phone`, `email`, `website`, `country`, `sales_rep_id`, `approval_status`, `approved_by`, `approved_at`, `rejection_reason`, `is_active`, `credit_limit`, `payment_terms`, `notes`, `created_at`, `updated_at`) VALUES (4, 'Wholesale Solutions Ltd', NULL, NULL, NULL, 'Wholesale Distribution', NULL, NULL, 'https://wholesale-solutions.co.ke', NULL, NULL, 'approved', NULL, '2025-10-22 10:49:25', NULL, 1, '0.00', NULL, NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');

-- Table: company_addresses
DROP TABLE IF EXISTS `company_addresses`;
CREATE TABLE `company_addresses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_id` int NOT NULL,
  `address_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `street_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `state_province` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_default` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_company_id` (`company_id`),
  KEY `idx_address_type` (`address_type`),
  CONSTRAINT `company_addresses_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: company_documents
DROP TABLE IF EXISTS `company_documents`;
CREATE TABLE `company_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_id` int NOT NULL,
  `document_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `document_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` int DEFAULT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `uploaded_by` int DEFAULT NULL,
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `uploaded_by` (`uploaded_by`),
  KEY `idx_company_id` (`company_id`),
  KEY `idx_document_type` (`document_type`),
  CONSTRAINT `company_documents_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `company_documents_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: company_settings
DROP TABLE IF EXISTS `company_settings`;
CREATE TABLE `company_settings` (
  `id` int NOT NULL DEFAULT '1',
  `company_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `logo_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `primary_color` varchar(7) COLLATE utf8mb4_unicode_ci DEFAULT '#3B82F6',
  `secondary_color` varchar(7) COLLATE utf8mb4_unicode_ci DEFAULT '#1F2937',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_single_row` CHECK ((`id` = 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: company_settings
INSERT INTO `company_settings` (`id`, `company_name`, `logo_url`, `primary_color`, `secondary_color`, `created_at`, `updated_at`) VALUES (1, '', NULL, '#508a0a', '#5c5c5c', '2025-11-16 10:01:13', '2025-11-16 13:21:57');

-- Table: leave_balances
DROP TABLE IF EXISTS `leave_balances`;
CREATE TABLE `leave_balances` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sales_rep_id` int NOT NULL,
  `leave_type_id` int NOT NULL,
  `year` int NOT NULL,
  `total_days` decimal(5,2) DEFAULT '0.00',
  `used_days` decimal(5,2) DEFAULT '0.00',
  `remaining_days` decimal(5,2) DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_rep_type_year` (`sales_rep_id`,`leave_type_id`,`year`),
  KEY `leave_type_id` (`leave_type_id`),
  KEY `idx_sales_rep_id` (`sales_rep_id`),
  KEY `idx_year` (`year`),
  CONSTRAINT `leave_balances_ibfk_1` FOREIGN KEY (`sales_rep_id`) REFERENCES `sales_reps` (`id`) ON DELETE CASCADE,
  CONSTRAINT `leave_balances_ibfk_2` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: leave_notifications
DROP TABLE IF EXISTS `leave_notifications`;
CREATE TABLE `leave_notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `leave_request_id` int NOT NULL,
  `recipient_id` int NOT NULL,
  `type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_leave_request_id` (`leave_request_id`),
  KEY `idx_recipient_id` (`recipient_id`),
  KEY `idx_is_read` (`is_read`),
  CONSTRAINT `leave_notifications_ibfk_1` FOREIGN KEY (`leave_request_id`) REFERENCES `leave_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `leave_notifications_ibfk_2` FOREIGN KEY (`recipient_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: leave_requests
DROP TABLE IF EXISTS `leave_requests`;
CREATE TABLE `leave_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sales_rep_id` int NOT NULL,
  `leave_type_id` int NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `days_count` int NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci,
  `status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `approved_by` int DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `approved_by` (`approved_by`),
  KEY `idx_sales_rep_id` (`sales_rep_id`),
  KEY `idx_leave_type_id` (`leave_type_id`),
  KEY `idx_status` (`status`),
  KEY `idx_start_date` (`start_date`),
  KEY `idx_end_date` (`end_date`),
  CONSTRAINT `leave_requests_ibfk_1` FOREIGN KEY (`sales_rep_id`) REFERENCES `sales_reps` (`id`) ON DELETE CASCADE,
  CONSTRAINT `leave_requests_ibfk_2` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `leave_requests_ibfk_3` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: leave_requests
INSERT INTO `leave_requests` (`id`, `sales_rep_id`, `leave_type_id`, `start_date`, `end_date`, `days_count`, `reason`, `status`, `approved_by`, `approved_at`, `rejection_reason`, `created_at`, `updated_at`) VALUES (1, 4, 1, '2025-11-14 21:00:00', '2025-11-19 21:00:00', 6, 'Family vacation', 'approved', 1, '2025-11-10 14:56:35', 'Approved. Enjoy your vacation!', '2025-11-10 08:27:52', '2025-11-10 14:56:35');
INSERT INTO `leave_requests` (`id`, `sales_rep_id`, `leave_type_id`, `start_date`, `end_date`, `days_count`, `reason`, `status`, `approved_by`, `approved_at`, `rejection_reason`, `created_at`, `updated_at`) VALUES (2, 4, 2, '2025-11-30 21:00:00', '2025-12-02 21:00:00', 3, 'Medical appointment', 'approved', 1, '2025-11-10 15:03:20', 'Test approval', '2025-11-10 14:57:36', '2025-11-10 15:03:20');
INSERT INTO `leave_requests` (`id`, `sales_rep_id`, `leave_type_id`, `start_date`, `end_date`, `days_count`, `reason`, `status`, `approved_by`, `approved_at`, `rejection_reason`, `created_at`, `updated_at`) VALUES (3, 4, 3, '2025-12-21 21:00:00', '2026-01-01 21:00:00', 12, 'going for christmass', 'approved', 1, '2025-11-10 15:25:35', NULL, '2025-11-10 15:01:28', '2025-11-10 15:25:35');

-- Table: leave_types
DROP TABLE IF EXISTS `leave_types`;
CREATE TABLE `leave_types` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `days_allowed` int DEFAULT '0',
  `requires_approval` tinyint(1) DEFAULT '1',
  `is_paid` tinyint(1) DEFAULT '1',
  `color` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: leave_types
INSERT INTO `leave_types` (`id`, `name`, `description`, `days_allowed`, `requires_approval`, `is_paid`, `color`, `is_active`, `created_at`) VALUES (1, 'Annual Leave', 'Regular annual vacation leave', 21, 1, 1, '#4CAF50', 1, '2025-11-07 18:10:03');
INSERT INTO `leave_types` (`id`, `name`, `description`, `days_allowed`, `requires_approval`, `is_paid`, `color`, `is_active`, `created_at`) VALUES (2, 'Sick Leave', 'Medical leave for illness', 10, 1, 1, '#F44336', 1, '2025-11-07 18:10:03');
INSERT INTO `leave_types` (`id`, `name`, `description`, `days_allowed`, `requires_approval`, `is_paid`, `color`, `is_active`, `created_at`) VALUES (3, 'Personal Leave', 'Personal time off', 5, 1, 0, '#FF9800', 1, '2025-11-07 18:10:03');
INSERT INTO `leave_types` (`id`, `name`, `description`, `days_allowed`, `requires_approval`, `is_paid`, `color`, `is_active`, `created_at`) VALUES (4, 'Emergency Leave', 'Urgent family or personal emergency', 3, 1, 1, '#E91E63', 1, '2025-11-07 18:10:03');

-- Table: notifications
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `company_id` int DEFAULT NULL,
  `type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `action_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `read_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_company_id` (`company_id`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: order_items
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `product_id` int DEFAULT NULL,
  `product_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_sku` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quantity` int NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `discount_amount` decimal(12,2) DEFAULT '0.00',
  `tax_amount` decimal(12,2) DEFAULT '0.00',
  `total_amount` decimal(12,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_product_id` (`product_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: order_items
INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_sku`, `quantity`, `unit_price`, `subtotal`, `discount_amount`, `tax_amount`, `total_amount`, `created_at`) VALUES (1, 6, 15, 'Basic Starter Kit', NULL, 2000, '79.99', '159980.00', '0.00', '0.00', '159980.00', '2025-11-07 23:54:42');
INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_sku`, `quantity`, `unit_price`, `subtotal`, `discount_amount`, `tax_amount`, `total_amount`, `created_at`) VALUES (2, 7, 13, 'Crop Growth Enhancer', NULL, 800, '67.50', '54000.00', '0.00', '0.00', '54000.00', '2025-11-08 07:59:04');
INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_sku`, `quantity`, `unit_price`, `subtotal`, `discount_amount`, `tax_amount`, `total_amount`, `created_at`) VALUES (3, 7, 11, 'Advanced Fungicide Treatment', NULL, 100, '55.00', '5500.00', '0.00', '0.00', '5500.00', '2025-11-08 07:59:04');

-- Table: order_statuses
DROP TABLE IF EXISTS `order_statuses`;
CREATE TABLE `order_statuses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `color` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: order_statuses
INSERT INTO `order_statuses` (`id`, `name`, `description`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (1, 'pending', 'Order received and awaiting processing', '#FFA500', 1, 1, '2025-11-07 18:10:03');
INSERT INTO `order_statuses` (`id`, `name`, `description`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (2, 'confirmed', 'Order confirmed and being prepared', '#4169E1', 2, 1, '2025-11-07 18:10:03');
INSERT INTO `order_statuses` (`id`, `name`, `description`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (3, 'processing', 'Order is being processed', '#1E90FF', 3, 1, '2025-11-07 18:10:03');
INSERT INTO `order_statuses` (`id`, `name`, `description`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (4, 'shipped', 'Order has been shipped', '#32CD32', 4, 1, '2025-11-07 18:10:03');
INSERT INTO `order_statuses` (`id`, `name`, `description`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (5, 'delivered', 'Order has been delivered', '#228B22', 5, 1, '2025-11-07 18:10:03');
INSERT INTO `order_statuses` (`id`, `name`, `description`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (6, 'cancelled', 'Order has been cancelled', '#DC143C', 6, 1, '2025-11-07 18:10:03');
INSERT INTO `order_statuses` (`id`, `name`, `description`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (7, 'refunded', 'Order has been refunded', '#8B4513', 7, 1, '2025-11-07 18:10:03');

-- Table: orders
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int NOT NULL,
  `company_id` int DEFAULT NULL,
  `status` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `subtotal` decimal(12,2) NOT NULL,
  `tax_amount` decimal(12,2) DEFAULT '0.00',
  `shipping_amount` decimal(12,2) DEFAULT '0.00',
  `discount_amount` decimal(12,2) DEFAULT '0.00',
  `total_amount` decimal(12,2) NOT NULL,
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 'KES',
  `payment_method` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `shipping_address` json DEFAULT NULL,
  `billing_address` json DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `internal_notes` text COLLATE utf8mb4_unicode_ci,
  `tracking_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shipped_at` datetime DEFAULT NULL,
  `delivered_at` datetime DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `cancellation_reason` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_number` (`order_number`),
  KEY `idx_order_number` (`order_number`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_company_id` (`company_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: orders
INSERT INTO `orders` (`id`, `order_number`, `user_id`, `company_id`, `status`, `subtotal`, `tax_amount`, `shipping_amount`, `discount_amount`, `total_amount`, `currency`, `payment_method`, `payment_status`, `shipping_address`, `billing_address`, `notes`, `internal_notes`, `tracking_number`, `shipped_at`, `delivered_at`, `cancelled_at`, `cancellation_reason`, `created_at`, `updated_at`) VALUES (6, 'WO-1762559682474-JT26T6EAI', 4, NULL, 'Delivered', '159980.00', '0.00', '0.00', '0.00', '159980.00', 'KES', 'On Account', 'pending', [object Object], NULL, 'Customer notes here', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-07 23:54:42', '2025-11-08 00:29:58');
INSERT INTO `orders` (`id`, `order_number`, `user_id`, `company_id`, `status`, `subtotal`, `tax_amount`, `shipping_amount`, `discount_amount`, `total_amount`, `currency`, `payment_method`, `payment_status`, `shipping_address`, `billing_address`, `notes`, `internal_notes`, `tracking_number`, `shipped_at`, `delivered_at`, `cancelled_at`, `cancellation_reason`, `created_at`, `updated_at`) VALUES (7, 'WO-1762588744821-BR3ZYFW2T', 4, NULL, 'Delivered', '59500.00', '0.00', '0.00', '0.00', '59500.00', 'KES', 'On Account', 'pending', [object Object], NULL, 'Customer notes here', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-08 07:59:04', '2025-11-08 08:30:00');

-- Table: pricing_tiers
DROP TABLE IF EXISTS `pricing_tiers`;
CREATE TABLE `pricing_tiers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `tier_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `min_quantity` int NOT NULL,
  `max_quantity` int DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `discount_percentage` decimal(5,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_quantity` (`min_quantity`,`max_quantity`),
  CONSTRAINT `pricing_tiers_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: products
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `short_description` text COLLATE utf8mb4_unicode_ci,
  `full_description` text COLLATE utf8mb4_unicode_ci,
  `key_features` json DEFAULT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subcategory` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image_urls` json DEFAULT NULL,
  `image_order` json DEFAULT NULL,
  `video_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `downloadable_assets` json DEFAULT NULL,
  `visible_to_groups` json DEFAULT NULL,
  `tiered_pricing` json DEFAULT NULL,
  `sku` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `barcode` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `base_price` decimal(10,2) NOT NULL,
  `base_cost` decimal(10,2) DEFAULT '0.00',
  `stock_quantity` int DEFAULT '0',
  `min_order_quantity` int DEFAULT '1',
  `moq` int DEFAULT '1',
  `max_order_quantity` int DEFAULT NULL,
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `weight` decimal(10,2) DEFAULT NULL,
  `dimensions` json DEFAULT NULL,
  `manufacturer` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `brand` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `is_featured` tinyint(1) DEFAULT '0',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `tags` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku` (`sku`),
  KEY `idx_name` (`name`),
  KEY `idx_category` (`category`),
  KEY `idx_sku` (`sku`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_is_featured` (`is_featured`),
  FULLTEXT KEY `idx_search` (`name`,`description`,`short_description`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: products
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (1, 'Noma sana ise', 'Central control hub for all your smart home devices with IoT platform compatibility.', 'Central control hub for all your smart home devices with IoT platform compatibility.', 'Transform your home into a smart home with this central control hub. Compatible with major IoT platforms including Alexa, Google Home, and Apple HomeKit. Control lighting, temperature, security, and more from one convenient location.', Multi-platform compatibility,Easy setup,Voice control support,Mobile app control,Secure connection, '8', 'smart-home', '/api/placeholder/400/300', , , NULL, NULL, NULL, NULL, 'SH-HUB-002', NULL, '135.99', '0.00', 250, 5, 1, NULL, NULL, '0.80', [object Object], NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:12:32', '2025-11-07 18:12:32');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (2, 'Ultra-wide Monitor 34"', 'Professional ultra-wide monitor with 4K resolution. Ideal for productivity and creative work.', 'Professional 34" ultra-wide monitor with 4K resolution for productivity and creative work.', 'Boost your productivity with this professional-grade 34" ultra-wide monitor featuring stunning 4K resolution. Perfect for creative professionals, developers, and anyone who needs maximum screen real estate for their work.', 34" ultra-wide display,4K resolution,Professional color accuracy,Multiple connectivity options,Adjustable stand, 'computer-hardware', 'monitors', '/api/placeholder/300/300', /api/placeholder/300/300,/api/placeholder/300/300, 0,1, NULL, NULL, NULL, NULL, 'MON-UW-004', NULL, '599.99', '0.00', 100, 2, 1, NULL, NULL, '8.50', [object Object], NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:12:32', '2025-11-07 18:12:32');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (3, 'Wireless Gaming Mouse', 'High-precision wireless gaming mouse with customizable buttons and RGB lighting.', 'High-precision wireless gaming mouse with customizable buttons and RGB lighting.', 'Take your gaming to the next level with this high-precision wireless gaming mouse. Features customizable buttons, stunning RGB lighting, and ultra-responsive sensors for competitive gaming performance.', High-precision sensor,Customizable buttons,RGB lighting,Wireless connectivity,Ergonomic design, 'computer-hardware', 'mice', '/api/placeholder/300/300', /api/placeholder/300/300,/api/placeholder/300/300, 0,1, NULL, NULL, NULL, NULL, 'MSE-GM-005', NULL, '79.99', '0.00', 400, 12, 1, NULL, NULL, '0.15', [object Object], NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:12:32', '2025-11-07 18:12:32');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (4, 'Professional Wireless Headphones', 'High-quality wireless headphones with noise cancellation and premium sound quality.', 'High-quality wireless headphones with noise cancellation and premium sound quality.', 'Premium wireless headphones featuring advanced noise cancellation technology, superior sound quality, and all-day comfort. These headphones are designed for professionals who demand the best audio experience whether in the office, traveling, or working from home.', Active noise cancellation,Premium sound quality,30-hour battery life,Comfortable fit,Professional design, '7', NULL, '/api/placeholder/400/300', , , NULL, NULL, NULL, NULL, 'WH-PRO-001', NULL, '75.99', '0.00', 500, 10, 1, NULL, NULL, '0.00', [object Object], NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:12:32', '2025-11-07 18:12:32');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (9, 'Premium Herbicide 500ml', 'Professional grade herbicide for agricultural use', 'Professional herbicide for crops', NULL, NULL, 'Herbicide', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'HERB-500-001', NULL, '45.99', '0.00', 500, 10, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 'active', NULL, '2025-11-07 18:42:03', '2025-11-11 07:35:49');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (10, 'Super Insecticide Spray', 'Fast-acting insecticide for pest control', 'Effective pest control solution', 'Fast-acting insecticide for pest control', , 'Insecticides', NULL, NULL, [object Object], , '', , , [object Object], 'INSECT-SPRAY-001', NULL, '32.50', '0.00', 300, 5, 5, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:42:03', '2025-11-16 12:22:27');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (11, 'Advanced Fungicide Treatment', 'Broad-spectrum fungicide for crop protection', 'Complete fungal protection', NULL, NULL, 'Fungicide', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'FUNG-ADV-001', NULL, '55.00', '0.00', 200, 8, 1, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (12, 'Organic Fertilizer 25kg', 'Natural organic fertilizer for healthy crop growth', 'Natural crop nutrition', NULL, NULL, 'Fertilizers', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'FERT-ORG-25', NULL, '28.75', '0.00', 450, 20, 1, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (13, 'Crop Growth Enhancer', 'Specialized formula to boost crop yields', 'Maximize your harvest', NULL, NULL, 'Growth Enhancers', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GROW-ENH-001', NULL, '67.50', '0.00', 150, 5, 1, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (14, 'Soil pH Stabilizer', 'Balance soil pH for optimal plant growth', 'Soil pH management solution', NULL, NULL, 'Soil Management', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'SOIL-PH-001', NULL, '41.25', '0.00', 275, 10, 1, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (15, 'Basic Starter Kit', 'Essential tools for beginners', 'Starter toolkit for new users', NULL, NULL, 'Tools', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'BSK-001', NULL, '79.99', '0.00', 100, 10, 1, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (16, 'Premium Software License', 'Annual software license with premium features', 'Full-featured software license', NULL, NULL, 'Software', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'PSL-2024-001', NULL, '499.99', '0.00', 25, 1, 1, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 'active', NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (17, 'Updated Test Product', 'Test description', 'Short test description', 'Full test description', Feature 1,Feature 2, 'Electronics', 'Test Subcategory', '/test-image.jpg', NULL, NULL, 'https://youtube.com/test', NULL, group1,group2, [object Object], NULL, NULL, '99.99', '60.00', 0, 1, 15, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 'inactive', NULL, '2025-11-11 07:30:52', '2025-11-11 07:32:31');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (18, 'Updated Test Product', 'Test description', 'Short test description', 'Full test description', Feature 1,Feature 2, 'Electronics', 'Test Subcategory', '/test-image.jpg', NULL, NULL, 'https://youtube.com/test', NULL, group1,group2, [object Object], NULL, NULL, '99.99', '60.00', 0, 1, 15, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 'inactive', NULL, '2025-11-11 07:31:54', '2025-11-11 07:32:31');
INSERT INTO `products` (`id`, `name`, `description`, `short_description`, `full_description`, `key_features`, `category`, `subcategory`, `image_url`, `image_urls`, `image_order`, `video_url`, `downloadable_assets`, `visible_to_groups`, `tiered_pricing`, `sku`, `barcode`, `base_price`, `base_cost`, `stock_quantity`, `min_order_quantity`, `moq`, `max_order_quantity`, `unit`, `weight`, `dimensions`, `manufacturer`, `brand`, `is_active`, `is_featured`, `status`, `tags`, `created_at`, `updated_at`) VALUES (19, 'Updated Test Product', 'Test description', 'Short test description', 'Full test description', Feature 1,Feature 2, 'Electronics', 'Test Subcategory', '/test-image.jpg', NULL, NULL, 'https://youtube.com/test', NULL, group1,group2, [object Object], NULL, NULL, '99.99', '60.00', 0, 1, 15, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 'inactive', NULL, '2025-11-11 07:32:31', '2025-11-11 07:32:31');

-- Table: regions
DROP TABLE IF EXISTS `regions`;
CREATE TABLE `regions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `country` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Kenya',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `code` (`code`),
  KEY `idx_name` (`name`),
  KEY `idx_code` (`code`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: regions
INSERT INTO `regions` (`id`, `name`, `code`, `description`, `country`, `is_active`, `created_at`, `updated_at`) VALUES (1, 'Nairobi', 'NRB', NULL, 'Kenya', 1, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `regions` (`id`, `name`, `code`, `description`, `country`, `is_active`, `created_at`, `updated_at`) VALUES (2, 'Mombasa', 'MBA', NULL, 'Kenya', 1, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `regions` (`id`, `name`, `code`, `description`, `country`, `is_active`, `created_at`, `updated_at`) VALUES (3, 'Kisumu', 'KSM', NULL, 'Kenya', 1, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `regions` (`id`, `name`, `code`, `description`, `country`, `is_active`, `created_at`, `updated_at`) VALUES (4, 'Nakuru', 'NKR', NULL, 'Kenya', 1, '2025-11-07 18:42:03', '2025-11-10 06:55:45');
INSERT INTO `regions` (`id`, `name`, `code`, `description`, `country`, `is_active`, `created_at`, `updated_at`) VALUES (5, 'Eldoret', 'ELD', NULL, 'Kenya', 1, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `regions` (`id`, `name`, `code`, `description`, `country`, `is_active`, `created_at`, `updated_at`) VALUES (6, 'Meru', 'MR', 'miraa', 'Kenya', 1, '2025-11-10 06:38:25', '2025-11-10 06:54:52');

-- Table: sales_announcements
DROP TABLE IF EXISTS `sales_announcements`;
CREATE TABLE `sales_announcements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'general',
  `priority` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'normal',
  `target_sales_rep_id` int DEFAULT NULL,
  `region_id` int DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `starts_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `created_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_type` (`type`),
  KEY `idx_target_sales_rep_id` (`target_sales_rep_id`),
  KEY `idx_region_id` (`region_id`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_starts_at` (`starts_at`),
  KEY `idx_expires_at` (`expires_at`),
  CONSTRAINT `sales_announcements_ibfk_1` FOREIGN KEY (`target_sales_rep_id`) REFERENCES `sales_reps` (`id`) ON DELETE SET NULL,
  CONSTRAINT `sales_announcements_ibfk_2` FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`) ON DELETE SET NULL,
  CONSTRAINT `sales_announcements_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: sales_announcements
INSERT INTO `sales_announcements` (`id`, `title`, `content`, `type`, `priority`, `target_sales_rep_id`, `region_id`, `is_active`, `starts_at`, `expires_at`, `created_by`, `created_at`, `updated_at`) VALUES (1, 'Hired', 'all of you are hired', 'general', 'normal', NULL, NULL, 0, NULL, '2025-11-15 21:00:00', 1, '2025-11-08 09:25:12', '2025-11-08 09:37:08');
INSERT INTO `sales_announcements` (`id`, `title`, `content`, `type`, `priority`, `target_sales_rep_id`, `region_id`, `is_active`, `starts_at`, `expires_at`, `created_by`, `created_at`, `updated_at`) VALUES (2, 'hired', 'qfwfwf', 'general', 'normal', NULL, NULL, 1, NULL, NULL, 1, '2025-11-08 09:37:27', '2025-11-08 09:53:40');
INSERT INTO `sales_announcements` (`id`, `title`, `content`, `type`, `priority`, `target_sales_rep_id`, `region_id`, `is_active`, `starts_at`, `expires_at`, `created_by`, `created_at`, `updated_at`) VALUES (3, 'sgyg', 'ygeegsf4', 'general', 'normal', NULL, NULL, 1, NULL, NULL, 1, '2025-11-08 10:13:58', '2025-11-08 10:13:58');
INSERT INTO `sales_announcements` (`id`, `title`, `content`, `type`, `priority`, `target_sales_rep_id`, `region_id`, `is_active`, `starts_at`, `expires_at`, `created_by`, `created_at`, `updated_at`) VALUES (4, 'Test Announcement', 'This is a test announcement for sales reps', 'general', 'normal', NULL, NULL, 1, NULL, NULL, 1, '2025-11-08 10:19:32', '2025-11-08 10:19:32');

-- Table: sales_report_attachments
DROP TABLE IF EXISTS `sales_report_attachments`;
CREATE TABLE `sales_report_attachments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `report_id` int NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` int DEFAULT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_report_id` (`report_id`),
  CONSTRAINT `sales_report_attachments_ibfk_1` FOREIGN KEY (`report_id`) REFERENCES `sales_reports` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: sales_report_attachments
INSERT INTO `sales_report_attachments` (`id`, `report_id`, `file_name`, `file_url`, `file_size`, `mime_type`, `uploaded_at`) VALUES (1, 5, '250ml Deltik.pdf', '/uploads/sales-reports/1762805078379_250ml_Deltik.pdf', 1117483, 'application/pdf', '2025-11-10 20:04:38');

-- Table: sales_report_config
DROP TABLE IF EXISTS `sales_report_config`;
CREATE TABLE `sales_report_config` (
  `id` int NOT NULL AUTO_INCREMENT,
  `report_frequency` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `due_day` int DEFAULT NULL,
  `reminder_days_before` int DEFAULT '3',
  `auto_reminder` tinyint(1) DEFAULT '1',
  `required_fields` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: sales_report_config
INSERT INTO `sales_report_config` (`id`, `report_frequency`, `due_day`, `reminder_days_before`, `auto_reminder`, `required_fields`, `created_at`, `updated_at`) VALUES (1, 'daily', NULL, 3, 1, NULL, '2025-11-10 06:35:32', '2025-11-10 20:02:20');

-- Table: sales_reports
DROP TABLE IF EXISTS `sales_reports`;
CREATE TABLE `sales_reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sales_rep_id` int NOT NULL,
  `report_period_start` date NOT NULL,
  `report_period_end` date NOT NULL,
  `status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'draft',
  `admin_rating` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `total_sales` decimal(12,2) DEFAULT '0.00',
  `new_customers` int DEFAULT '0',
  `activities_count` int DEFAULT '0',
  `challenges` text COLLATE utf8mb4_unicode_ci,
  `achievements` text COLLATE utf8mb4_unicode_ci,
  `next_period_plans` text COLLATE utf8mb4_unicode_ci,
  `submitted_at` datetime DEFAULT NULL,
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `review_comments` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `reviewed_by` (`reviewed_by`),
  KEY `idx_sales_rep_id` (`sales_rep_id`),
  KEY `idx_status` (`status`),
  KEY `idx_period` (`report_period_start`,`report_period_end`),
  CONSTRAINT `sales_reports_ibfk_1` FOREIGN KEY (`sales_rep_id`) REFERENCES `sales_reps` (`id`) ON DELETE CASCADE,
  CONSTRAINT `sales_reports_ibfk_2` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: sales_reports
INSERT INTO `sales_reports` (`id`, `sales_rep_id`, `report_period_start`, `report_period_end`, `status`, `admin_rating`, `total_sales`, `new_customers`, `activities_count`, `challenges`, `achievements`, `next_period_plans`, `submitted_at`, `reviewed_by`, `reviewed_at`, `review_comments`, `created_at`, `updated_at`) VALUES (1, 4, '2025-10-31 21:00:00', '2025-11-06 21:00:00', 'submitted', NULL, '25000.00', 5, 12, 'Supply chain delays affecting delivery times', 'Closed 3 major deals this week', 'Focus on new client acquisition in retail sector', '2025-11-10 03:21:49', NULL, NULL, NULL, '2025-11-10 06:21:49', '2025-11-10 06:21:49');
INSERT INTO `sales_reports` (`id`, `sales_rep_id`, `report_period_start`, `report_period_end`, `status`, `admin_rating`, `total_sales`, `new_customers`, `activities_count`, `challenges`, `achievements`, `next_period_plans`, `submitted_at`, `reviewed_by`, `reviewed_at`, `review_comments`, `created_at`, `updated_at`) VALUES (2, 4, '2025-11-09 21:00:00', '2025-11-09 21:00:00', 'submitted', NULL, '250000.00', 10, 1, 'sdgfe', 'great', 'sfs', '2025-11-10 04:39:12', NULL, NULL, NULL, '2025-11-10 07:39:12', '2025-11-10 07:39:12');
INSERT INTO `sales_reports` (`id`, `sales_rep_id`, `report_period_start`, `report_period_end`, `status`, `admin_rating`, `total_sales`, `new_customers`, `activities_count`, `challenges`, `achievements`, `next_period_plans`, `submitted_at`, `reviewed_by`, `reviewed_at`, `review_comments`, `created_at`, `updated_at`) VALUES (3, 4, '2025-11-09 21:00:00', '2025-11-09 21:00:00', 'submitted', 'well-done', '100000.00', 5, 4, 'ykcfdjyftfjk', 'fhkigiuykgyfi', 'kh', '2025-11-10 05:08:07', NULL, '2025-11-10 18:29:01', NULL, '2025-11-10 08:08:07', '2025-11-10 18:29:01');
INSERT INTO `sales_reports` (`id`, `sales_rep_id`, `report_period_start`, `report_period_end`, `status`, `admin_rating`, `total_sales`, `new_customers`, `activities_count`, `challenges`, `achievements`, `next_period_plans`, `submitted_at`, `reviewed_by`, `reviewed_at`, `review_comments`, `created_at`, `updated_at`) VALUES (4, 3, '2025-11-09 21:00:00', '2025-11-09 21:00:00', 'submitted', NULL, '50000.00', 2, 1, 'its very hard', 'done for today ', 'weee', '2025-11-10 15:49:08', NULL, NULL, NULL, '2025-11-10 18:49:08', '2025-11-10 18:49:08');
INSERT INTO `sales_reports` (`id`, `sales_rep_id`, `report_period_start`, `report_period_end`, `status`, `admin_rating`, `total_sales`, `new_customers`, `activities_count`, `challenges`, `achievements`, `next_period_plans`, `submitted_at`, `reviewed_by`, `reviewed_at`, `review_comments`, `created_at`, `updated_at`) VALUES (5, 3, '2025-11-09 21:00:00', '2025-11-09 21:00:00', 'submitted', 'satisfied', '4000.00', 1, 1, 'jtsdjyfvtgiyyfvikyvigvtfcuf', 'dgfxjcfjfkugbuygolojii', 'rfrsujtvib67f67o8g', '2025-11-10 17:04:34', NULL, '2025-11-10 20:22:08', NULL, '2025-11-10 20:04:34', '2025-11-10 20:22:08');

-- Table: sales_reps
DROP TABLE IF EXISTS `sales_reps`;
CREATE TABLE `sales_reps` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `employee_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `region_id` int DEFAULT NULL,
  `manager_id` int DEFAULT NULL,
  `commission_rate` decimal(5,2) DEFAULT '0.00',
  `monthly_target` decimal(12,2) DEFAULT '0.00',
  `quarterly_target` decimal(12,2) DEFAULT '0.00',
  `annual_target` decimal(12,2) DEFAULT '0.00',
  `is_active` tinyint(1) DEFAULT '1',
  `hire_date` date DEFAULT NULL,
  `termination_date` date DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `employee_id` (`employee_id`),
  KEY `manager_id` (`manager_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_employee_id` (`employee_id`),
  KEY `idx_region_id` (`region_id`),
  KEY `idx_is_active` (`is_active`),
  CONSTRAINT `sales_reps_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `sales_reps_ibfk_2` FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`) ON DELETE SET NULL,
  CONSTRAINT `sales_reps_ibfk_3` FOREIGN KEY (`manager_id`) REFERENCES `sales_reps` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: sales_reps
INSERT INTO `sales_reps` (`id`, `user_id`, `employee_id`, `region_id`, `manager_id`, `commission_rate`, `monthly_target`, `quarterly_target`, `annual_target`, `is_active`, `hire_date`, `termination_date`, `notes`, `created_at`, `updated_at`) VALUES (3, 10, NULL, 2, NULL, '0.00', '0.00', '0.00', '0.00', 1, '2025-11-07 21:00:00', NULL, NULL, '2025-11-08 09:44:08', '2025-11-10 07:03:25');
INSERT INTO `sales_reps` (`id`, `user_id`, `employee_id`, `region_id`, `manager_id`, `commission_rate`, `monthly_target`, `quarterly_target`, `annual_target`, `is_active`, `hire_date`, `termination_date`, `notes`, `created_at`, `updated_at`) VALUES (4, 11, NULL, 6, NULL, '0.00', '0.00', '0.00', '0.00', 1, '2025-11-07 21:00:00', NULL, NULL, '2025-11-08 09:51:24', '2025-11-10 07:02:58');

-- Table: sales_targets
DROP TABLE IF EXISTS `sales_targets`;
CREATE TABLE `sales_targets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sales_rep_id` int NOT NULL,
  `period_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `period_start` date NOT NULL,
  `period_end` date NOT NULL,
  `target_amount` decimal(12,2) NOT NULL,
  `achieved_amount` decimal(12,2) DEFAULT '0.00',
  `achievement_percentage` decimal(5,2) DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sales_rep_id` (`sales_rep_id`),
  KEY `idx_period` (`period_start`,`period_end`),
  CONSTRAINT `sales_targets_ibfk_1` FOREIGN KEY (`sales_rep_id`) REFERENCES `sales_reps` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: sales_transactions
DROP TABLE IF EXISTS `sales_transactions`;
CREATE TABLE `sales_transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `sales_rep_id` int NOT NULL,
  `company_id` int NOT NULL,
  `transaction_date` date NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `commission_amount` decimal(12,2) DEFAULT '0.00',
  `commission_rate` decimal(5,2) DEFAULT '0.00',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_sales_rep_id` (`sales_rep_id`),
  KEY `idx_company_id` (`company_id`),
  KEY `idx_transaction_date` (`transaction_date`),
  KEY `idx_status` (`status`),
  CONSTRAINT `sales_transactions_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `sales_transactions_ibfk_2` FOREIGN KEY (`sales_rep_id`) REFERENCES `sales_reps` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `sales_transactions_ibfk_3` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: saved_carts
DROP TABLE IF EXISTS `saved_carts`;
CREATE TABLE `saved_carts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cart_data` json NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `saved_carts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: sessions
DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `token` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `idx_token` (`token`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_expires_at` (`expires_at`),
  CONSTRAINT `sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=131 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: sessions
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (107, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjczMjAxLCJleHAiOjE3NjM4NzgwMDF9.ohgKC7en9Iy3XLPXbvx9UZVAo11b2dsS6RgftDO-sZA', '2025-11-23 06:06:42', '2025-11-16 06:06:41');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (108, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjczMjA5LCJleHAiOjE3NjM4NzgwMDl9.51zSJ-RCahWSZR0SJl2o80KRKO7Uon1vroGuN5Lt24E', '2025-11-23 06:06:49', '2025-11-16 06:06:49');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (109, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjczODM3LCJleHAiOjE3NjM4Nzg2Mzd9.wENwzOB4PGdPjxRU2wRTz2Nsx7vtpS5GriNYsKQI6BQ', '2025-11-23 06:17:18', '2025-11-16 06:17:17');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (110, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjczODQ1LCJleHAiOjE3NjM4Nzg2NDV9.F8AG5lv-aZgQ96W70-452mbrOQQVGlY5qkEWpD-rirI', '2025-11-23 06:17:26', '2025-11-16 06:17:25');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (111, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjc2NDI3LCJleHAiOjE3NjM4ODEyMjd9.z4xcD_d01MxqfNKt3g5ZON1baGSEIIiUFqQtUBQiSoA', '2025-11-23 07:00:28', '2025-11-16 07:00:27');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (112, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjc3NjA4LCJleHAiOjE3NjM4ODI0MDh9.dlhu72jX01aoWWveHuvAdvD3wRMs0F9McSWZkwD7UbE', '2025-11-23 07:20:09', '2025-11-16 07:20:08');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (113, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjc4MjQ2LCJleHAiOjE3NjM4ODMwNDZ9.5RkK1zeBPolBN2KMFAsQzuMhnQoogYNbvXjDgnUBQEU', '2025-11-23 07:30:46', '2025-11-16 07:30:46');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (114, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjgwMTEwLCJleHAiOjE3NjM4ODQ5MTB9.E4Tp4h3QP8rkFUoBtH34xpAPtGFIBPKeZI1r-otuV9Q', '2025-11-23 08:01:51', '2025-11-16 08:01:50');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (115, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjgxNDAzLCJleHAiOjE3NjM4ODYyMDN9.oLEXna2raZnlckV0oPiNPcbyJ_Yc50o3rtpl5CHTHZY', '2025-11-23 08:23:23', '2025-11-16 08:23:23');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (116, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjg2ODc0LCJleHAiOjE3NjM4OTE2NzR9.2yJ7VOc8m1z32IiQlwM9hueYxbE1AqAosVIeEA09hCM', '2025-11-23 09:54:35', '2025-11-16 09:54:34');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (117, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjg3NTU3LCJleHAiOjE3NjM4OTIzNTd9.tcRDMZXPEBekO3ncwlT08FtLHO1G0ZHugcR7WyI5hMM', '2025-11-23 10:05:58', '2025-11-16 10:05:57');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (118, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjg5MDA1LCJleHAiOjE3NjM4OTM4MDV9.q23ASnZvhsN1QX0Zo_MvMjV_CmPItG4Rw3iYrWhyu5M', '2025-11-23 10:30:06', '2025-11-16 10:30:05');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (119, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjkzMjgzLCJleHAiOjE3NjM4OTgwODN9.KJhRcz6WnKV0iuZI0AyaflIFObJ7_kpGh9CyRsb8oz8', '2025-11-23 11:41:23', '2025-11-16 11:41:23');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (120, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjk0MzI1LCJleHAiOjE3NjM4OTkxMjV9.UoqZIMUAT8icO1eMfqoELrdK3QLGYEUcEribzP-U3lE', '2025-11-23 11:58:46', '2025-11-16 11:58:45');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (121, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjk1NTUwLCJleHAiOjE3NjM5MDAzNTB9.25Vt-4JfL-9evL08zmaoClQ6jx8RFZZtQKvgXx88biU', '2025-11-23 12:19:10', '2025-11-16 12:19:10');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (122, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjk2MzA2LCJleHAiOjE3NjM5MDExMDZ9.nLJ8OcmM1fwcUb7i2m6QkXzFeAUgDNIHcNgxnHVP188', '2025-11-23 12:31:47', '2025-11-16 12:31:46');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (123, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjk2ODU4LCJleHAiOjE3NjM5MDE2NTh9.7wBpacFwL8Y8OtLPY93pbL30_5vNiN4Z_r8I308KJMA', '2025-11-23 12:40:58', '2025-11-16 12:40:58');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (124, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMjk5MjQyLCJleHAiOjE3NjM5MDQwNDJ9.5XsS5mLPiRSIbTjumXkfmDAwP2gURWsHZqXI_uZreN4', '2025-11-23 13:20:43', '2025-11-16 13:20:42');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (125, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMzAyNTI3LCJleHAiOjE3NjM5MDczMjd9.DH9pQ0XEzdlE64MF86Gx4fgPsPGdfLk616-xU_A8FgY', '2025-11-23 14:15:27', '2025-11-16 14:15:27');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (126, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMzAyNjAwLCJleHAiOjE3NjM5MDc0MDB9.0rhrzv14By29-R_uov8ouC7ZNy4-NegXo82kcp4zYNo', '2025-11-23 14:16:40', '2025-11-16 14:16:40');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (127, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzMzAzMDgwLCJleHAiOjE3NjM5MDc4ODB9.oQKXfH6BnVTbJQBf1-GpmABf_GCUmwsnDltSw9eaLg0', '2025-11-23 14:24:41', '2025-11-16 14:24:40');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (128, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzNDYxNTY0LCJleHAiOjE3NjQwNjYzNjR9.C0VeDkrw1X_97L9CYkw7ZsskhxDCoLOYsP-ltQEtAKg', '2025-11-25 10:26:05', '2025-11-18 10:26:04');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (129, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzODI0MzMwLCJleHAiOjE3NjQ0MjkxMzB9.4WkRj_NpXP607HRNL62Mpdba7Jxi38Xdqo9niuM2xV0', '2025-11-29 15:12:10', '2025-11-22 15:12:10');
INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES (130, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5Ad2hvbGVzYWxlLmNvLmtlIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYzODI0NTg5LCJleHAiOjE3NjQ0MjkzODl9.Y0Cp6_hyHInyhAR7rYm7k9R2xLOatsbnOMixHmxVEPA', '2025-11-29 15:16:29', '2025-11-22 15:16:29');

-- Table: shopping_lists
DROP TABLE IF EXISTS `shopping_lists`;
CREATE TABLE `shopping_lists` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_public` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `shopping_lists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: suggestion_categories
DROP TABLE IF EXISTS `suggestion_categories`;
CREATE TABLE `suggestion_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `icon` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `color` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: suggestion_categories
INSERT INTO `suggestion_categories` (`id`, `name`, `description`, `icon`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (1, 'Product', 'Product-related suggestions', 'shopping_bag', '#2196F3', 1, 1, '2025-11-07 18:10:03');
INSERT INTO `suggestion_categories` (`id`, `name`, `description`, `icon`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (2, 'Process', 'Process improvement suggestions', 'settings', '#4CAF50', 2, 1, '2025-11-07 18:10:03');
INSERT INTO `suggestion_categories` (`id`, `name`, `description`, `icon`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (3, 'Training', 'Training and development needs', 'school', '#FF9800', 3, 1, '2025-11-07 18:10:03');
INSERT INTO `suggestion_categories` (`id`, `name`, `description`, `icon`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (4, 'Customer Service', 'Customer service improvements', 'support_agent', '#9C27B0', 4, 1, '2025-11-07 18:10:03');
INSERT INTO `suggestion_categories` (`id`, `name`, `description`, `icon`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (5, 'Technology', 'Technology and tools suggestions', 'computer', '#00BCD4', 5, 1, '2025-11-07 18:10:03');
INSERT INTO `suggestion_categories` (`id`, `name`, `description`, `icon`, `color`, `sort_order`, `is_active`, `created_at`) VALUES (6, 'Other', 'Other suggestions', 'lightbulb', '#607D8B', 6, 1, '2025-11-07 18:10:03');

-- Table: suggestions
DROP TABLE IF EXISTS `suggestions`;
CREATE TABLE `suggestions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sales_rep_id` int NOT NULL,
  `is_anonymous` tinyint(1) DEFAULT '0',
  `category_id` int DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `priority` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'medium',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `response` text COLLATE utf8mb4_unicode_ci,
  `responded_by` int DEFAULT NULL,
  `responded_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `responded_by` (`responded_by`),
  KEY `idx_sales_rep_id` (`sales_rep_id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `suggestions_ibfk_1` FOREIGN KEY (`sales_rep_id`) REFERENCES `sales_reps` (`id`) ON DELETE CASCADE,
  CONSTRAINT `suggestions_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `suggestion_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `suggestions_ibfk_3` FOREIGN KEY (`responded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: suggestions
INSERT INTO `suggestions` (`id`, `sales_rep_id`, `is_anonymous`, `category_id`, `title`, `description`, `priority`, `status`, `response`, `responded_by`, `responded_at`, `created_at`, `updated_at`) VALUES (1, 4, 0, 3, 'ground soldiers', 'muache kutuzoea', 'medium', 'pending', NULL, NULL, NULL, '2025-11-10 15:43:01', '2025-11-10 15:43:01');
INSERT INTO `suggestions` (`id`, `sales_rep_id`, `is_anonymous`, `category_id`, `title`, `description`, `priority`, `status`, `response`, `responded_by`, `responded_at`, `created_at`, `updated_at`) VALUES (2, 4, 1, 6, 'ongeza mshahara', 'lazima mtuchunge', 'high', 'reviewed', 'Thank you for your suggestion. We will consider this for future improvements.', 1, '2025-11-10 17:04:15', '2025-11-10 15:44:06', '2025-11-10 17:04:15');

-- Table: user_companies
DROP TABLE IF EXISTS `user_companies`;
CREATE TABLE `user_companies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `company_id` int NOT NULL,
  `role` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'member',
  `is_primary` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_company` (`user_id`,`company_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_company_id` (`company_id`),
  CONSTRAINT `user_companies_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_companies_ibfk_2` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: users
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'distributor',
  `is_active` tinyint(1) DEFAULT '1',
  `email_confirmed` tinyint(1) DEFAULT '0',
  `email_confirmation_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_reset_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_reset_expires` datetime DEFAULT NULL,
  `last_login` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_email` (`email`),
  KEY `idx_role` (`role`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data for table: users
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (1, 'admin@wholesale.co.ke', '$2b$10$aYprRpxnKnBzqMOASCNTt.tvfhd3y3YGllcnT4E3Uie5yMVZiyswS', 'Admin User', NULL, 'admin', 1, 1, NULL, NULL, NULL, '2025-11-22 15:16:29', '2025-11-07 18:10:03', '2025-11-22 15:16:29');
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (4, 'antonymuriira001@gmail.com', '$2b$10$BJ0c1G2JnXdtsQrAP1b3mO3RmqElOEzNPNc1m1ig17OZRyRW6wyWi', 'Tony Administrator', '+254726996284', 'distributor', 1, 1, NULL, NULL, NULL, '2025-11-08 07:58:27', '2025-11-07 18:42:03', '2025-11-08 07:58:27');
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (5, 'stepperm8@gmail.com', '$2b$10$MFJlp/VcTSc.19/jF0jGe..ReTJNuSaefnQs2Odp5cYhWRq9Wsr9G', 'Antony Muriira', '+254726996284', 'distributor', 1, 1, NULL, NULL, NULL, NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (6, 'john.doe.test@example.com', '$2b$10$2wGmdrW097VWmP47jakDi.2X.MXcL9WEk4we92mK4SD79/KoaPc5O', 'John Doe', '+254700123456', 'distributor', 1, 1, NULL, NULL, NULL, NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (7, 'tony@wholesale.co.ke', '$2b$10$MEj63.n7kZCrd7YOAvb2ne5LXkiYCuEg3WEZN6.2ew2y10W/lEsue', 'Tony Administrator', '+254700000000', 'admin', 1, 1, NULL, NULL, NULL, NULL, '2025-11-07 18:42:03', '2025-11-07 18:42:03');
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (8, 'sales@wholesale.com', '$2b$10$iiyKSQN3MC.JWcRO4mIhTeIaXVLW1n3gt8sUWcAmSIGdAbYsMiqMS', 'Jose Mutwiri', '0734567765', 'sales_rep', 0, 1, NULL, NULL, NULL, NULL, '2025-11-07 22:10:31', '2025-11-07 22:31:41');
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (9, 'sales1@wholesale.com', '$2b$10$y2KAJjhT/4OTMdsBppj1suxZLjqsI6wpzPcGx8joWhCkKkRnYmWPi', 'jose mutwiri', '0734567876', 'sales_rep', 0, 1, NULL, NULL, NULL, '2025-11-07 22:33:57', '2025-11-07 22:33:08', '2025-11-08 09:43:06');
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (10, 'sales@wholesale.co.ke', '$2b$10$ddsxf1QzpdITSFujr0acIeDRsd5h1fY.W.jaAohOJhBsfHNwtTK3u', 'kelvin muthomi', '', 'sales_rep', 1, 1, NULL, NULL, NULL, '2025-11-10 20:03:08', '2025-11-08 09:44:08', '2025-11-10 20:03:07');
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_confirmed`, `email_confirmation_token`, `password_reset_token`, `password_reset_expires`, `last_login`, `created_at`, `updated_at`) VALUES (11, 'sales1@wholesale.co.ke', '$2b$10$69XaiNBmpga1gX1VY1ClwOANjniS8QmrIA77lD7cCypyECkqTWmSW', 'colleen mbatia', '', 'sales_rep', 1, 1, NULL, NULL, NULL, '2025-11-10 18:41:49', '2025-11-08 09:51:24', '2025-11-10 18:41:49');

SET FOREIGN_KEY_CHECKS=1;
