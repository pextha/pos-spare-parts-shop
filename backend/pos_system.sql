-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Apr 29, 2026 at 10:28 AM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `pos_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` varchar(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `is_active`, `created_at`) VALUES
('007802aa-d08a-4069-bbea-96e4cd64b64f', 'Cooling System', 1, '2026-04-27 15:00:54'),
('0a5aa701-bf62-4c7c-9169-643e93f74b9c', 'string 091', 0, '2026-04-27 15:11:35'),
('2f69b696-a413-4015-9da2-ffb18fa30e1c', 'Brake Parts', 1, '2026-04-27 15:00:54'),
('34277c6c-c005-4186-bab4-43765dda1d7e', 'Engine Parts', 1, '2026-04-27 15:00:54'),
('4452ec3e-6d92-4124-9b35-f144284c1399', 'category name here', 1, '2026-04-27 18:00:20'),
('4d7cc423-2390-42d4-b271-8f36826652fe', 'Filters', 1, '2026-04-27 15:00:54'),
('845b5446-8d56-4df0-b912-b6cb17cdd32e', 'new 012', 0, '2026-04-27 15:10:59'),
('966b68ee-7b33-4141-974a-abdca2257c4a', 'Body Parts', 1, '2026-04-27 15:00:54'),
('a7bcb815-0c8d-4d01-b34e-8fddf6d5bdb1', 'Exhaust', 1, '2026-04-27 15:00:54'),
('bb5e84cf-629b-4ee3-b7b8-e069a14c866e', 'Suspension', 1, '2026-04-27 15:00:54'),
('bc3b9716-c7ba-4083-89aa-5f57d0b3ec72', 'Electrical', 1, '2026-04-27 15:00:54'),
('cbfaea0b-0eda-4a48-b73f-4480654a85ba', 'Transmission', 1, '2026-04-27 15:00:54'),
('e4d81ca8-899d-4b75-963f-31c3fcf48a39', 'Accessories', 1, '2026-04-27 15:00:54');

-- --------------------------------------------------------

--
-- Table structure for table `inventory_alerts`
--

CREATE TABLE `inventory_alerts` (
  `id` int(11) NOT NULL,
  `product_id` varchar(36) NOT NULL,
  `message` text NOT NULL,
  `is_resolved` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `motor_vehicles`
--

CREATE TABLE `motor_vehicles` (
  `id` varchar(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `motor_vehicles`
--

INSERT INTO `motor_vehicles` (`id`, `name`, `is_active`, `created_at`) VALUES
('8676c430-af4a-4ec6-9344-47bc5372a8a2', 'Bajaj Pulser N160 2025', 1, '2026-04-27 17:52:26'),
('ab03ac3e-c2a5-49aa-ac23-1fdd50ad61de', 'New name', 0, '2026-04-27 17:55:05'),
('f191b605-c62c-4dd1-9ec3-06840ca83da9', 'Bajaj CT100', 1, '2026-04-27 17:51:57');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` varchar(36) NOT NULL,
  `category_id` varchar(36) DEFAULT NULL,
  `part_number` varchar(80) NOT NULL,
  `name` varchar(200) NOT NULL,
  `cost_price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `selling_price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `stock_qty` int(11) NOT NULL DEFAULT 0,
  `reorder_level` int(11) NOT NULL DEFAULT 5,
  `barcode` varchar(100) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `supports` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`supports`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `category_id`, `part_number`, `name`, `cost_price`, `selling_price`, `stock_qty`, `reorder_level`, `barcode`, `image_url`, `supports`, `is_active`, `created_at`, `updated_at`) VALUES
('0c33d08e-00d6-47b9-ac1b-0ef2822a6642', '4452ec3e-6d92-4124-9b35-f144284c1399', 'E2-300', 'Discovery Brake Plates', 2300.00, 2500.00, 19, 2, '3019000711', NULL, '[\"f191b605-c62c-4dd1-9ec3-06840ca83da9\", \"8676c430-af4a-4ec6-9344-47bc5372a8a2\"]', 1, '2026-04-27 18:18:12', '2026-04-28 03:43:08'),
('7b6cd5e0-71f4-44d6-9a79-30258eaca559', '4452ec3e-6d92-4124-9b35-f144284c1399', 'CBR-250', 'Honda 250R Clutch Plates', 7100.00, 7400.00, 9, 2, '3019000712', NULL, '[\"f191b605-c62c-4dd1-9ec3-06840ca83da9\", \"8676c430-af4a-4ec6-9344-47bc5372a8a2\"]', 1, '2026-04-28 03:37:56', '2026-04-28 03:43:08'),
('af226829-9cd6-4baf-8e4f-a57aba9efd25', '4452ec3e-6d92-4124-9b35-f144284c1399', 'E2-100', 'Bajaj Discovery Brake Plates', 2300.00, 3400.00, 6, 2, '3019000710', NULL, '[\"f191b605-c62c-4dd1-9ec3-06840ca83da9\"]', 0, '2026-04-27 18:06:51', '2026-04-27 18:14:34');

-- --------------------------------------------------------

--
-- Table structure for table `sales`
--

CREATE TABLE `sales` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` varchar(36) NOT NULL,
  `invoice_no` varchar(30) NOT NULL,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `paid` decimal(12,2) NOT NULL DEFAULT 0.00,
  `change_amt` decimal(12,2) NOT NULL DEFAULT 0.00,
  `payment_method` enum('cash','card') NOT NULL DEFAULT 'cash',
  `note` text DEFAULT NULL,
  `sale_date` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sales`
--

INSERT INTO `sales` (`id`, `user_id`, `invoice_no`, `total`, `paid`, `change_amt`, `payment_method`, `note`, `sale_date`) VALUES
(1, '3bbf131e-91f9-4342-9dbe-65512217a5e3', 'INV-2026-00001', 12400.00, 15000.00, 2600.00, 'cash', 'string', '2026-04-28 03:42:38'),
(2, '3bbf131e-91f9-4342-9dbe-65512217a5e3', 'INV-2026-00002', 27300.00, 30000.00, 2700.00, 'cash', 'string', '2026-04-28 03:43:08');

-- --------------------------------------------------------

--
-- Table structure for table `sale_items`
--

CREATE TABLE `sale_items` (
  `id` int(10) UNSIGNED NOT NULL,
  `sale_id` int(10) UNSIGNED NOT NULL,
  `product_id` varchar(36) NOT NULL,
  `qty` int(11) NOT NULL,
  `unit_price` decimal(12,2) NOT NULL,
  `line_total` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sale_items`
--

INSERT INTO `sale_items` (`id`, `sale_id`, `product_id`, `qty`, `unit_price`, `line_total`) VALUES
(1, 1, '0c33d08e-00d6-47b9-ac1b-0ef2822a6642', 2, 2500.00, 5000.00),
(2, 1, '7b6cd5e0-71f4-44d6-9a79-30258eaca559', 1, 7400.00, 7400.00),
(3, 2, '0c33d08e-00d6-47b9-ac1b-0ef2822a6642', 5, 2500.00, 12500.00),
(4, 2, '7b6cd5e0-71f4-44d6-9a79-30258eaca559', 2, 7400.00, 14800.00);

--
-- Triggers `sale_items`
--
DELIMITER $$
CREATE TRIGGER `after_sale_item_insert` AFTER INSERT ON `sale_items` FOR EACH ROW BEGIN 
        -- Reduce product stock
        UPDATE products SET stock_qty = stock_qty - NEW.qty WHERE id = NEW.product_id;
        -- Check and alert
        IF (SELECT stock_qty FROM products WHERE id = NEW.product_id) <= (SELECT reorder_level FROM products WHERE id = NEW.product_id) THEN
           INSERT INTO inventory_alerts (product_id, message) 
           VALUES (NEW.product_id, CONCAT('Low stock alert triggered after sale. Please reorder.'));
        END IF;
      END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `stock_in`
--

CREATE TABLE `stock_in` (
  `id` varchar(36) NOT NULL,
  `product_id` varchar(36) NOT NULL,
  `supplier_id` varchar(36) DEFAULT NULL,
  `user_id` varchar(36) NOT NULL,
  `qty` int(11) NOT NULL,
  `unit_cost` decimal(12,2) NOT NULL DEFAULT 0.00,
  `note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `stock_in`
--

INSERT INTO `stock_in` (`id`, `product_id`, `supplier_id`, `user_id`, `qty`, `unit_cost`, `note`, `created_at`) VALUES
('6cf72d5e-cd29-4aa9-a029-2f4db2500077', '0c33d08e-00d6-47b9-ac1b-0ef2822a6642', '8c22ed87-73e0-4590-bb37-87fd911387cd', '3bbf131e-91f9-4342-9dbe-65512217a5e3', 4, 2350.00, 'Bill #INV-2024-001', '2026-04-27 18:44:13'),
('78add63f-e506-457d-a62d-90c3cf838a7a', '0c33d08e-00d6-47b9-ac1b-0ef2822a6642', '8c22ed87-73e0-4590-bb37-87fd911387cd', '3bbf131e-91f9-4342-9dbe-65512217a5e3', 4, 2350.00, 'Bill #INV-2024-001', '2026-04-27 18:42:48'),
('81cfc448-1dc1-4f46-83eb-29afee3ddc84', '0c33d08e-00d6-47b9-ac1b-0ef2822a6642', '8c22ed87-73e0-4590-bb37-87fd911387cd', '3bbf131e-91f9-4342-9dbe-65512217a5e3', 4, 2350.00, 'Bill #INV-2024-001', '2026-04-27 18:41:39');

-- --------------------------------------------------------

--
-- Table structure for table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` varchar(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `contact_person` varchar(120) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `suppliers`
--

INSERT INTO `suppliers` (`id`, `name`, `contact_person`, `phone`, `email`, `address`, `is_active`, `created_at`) VALUES
('77c162f8-433c-42ba-a818-518afbc9bcf5', 'TeamDynamo Solutions Private Limited', 'Binod Perera', '0712832957', 'mybperera.dev@gmail.com', 'No 5/A Nawagamugoda Road, Kumbuka, Gonapola Junction', 0, '2026-04-27 18:19:34'),
('8c22ed87-73e0-4590-bb37-87fd911387cd', 'Lanka Auto Parts Ltd', 'Kamal Silva', '0112345678', 'kamal@lankaparts.lk', 'No. 12, Main Street, Colombo 03', 1, '2026-04-27 18:19:45'),
('b33f6a76-5b15-4236-8bba-463fe957597b', 'Lanka Auto Parts Ltd', 'Kamal Silva', '0112345678', 'kamal@lankaparts.lk', 'No. 12, Main Street, Colombo 03', 1, '2026-04-27 17:23:57');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` varchar(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','cashier','storekeeper') NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `last_login` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `username`, `password`, `role`, `is_active`, `last_login`, `created_at`, `updated_at`) VALUES
('3bbf131e-91f9-4342-9dbe-65512217a5e3', 'System Admin', 'admin', '$2b$10$/hs16tudlL2rD8z.HOXvo.xe0RB0OAJfpNnXS2kjej.aR4CvuINY2', 'admin', 1, '2026-04-28 11:45:56', '2026-04-24 11:50:54', '2026-04-28 11:45:55'),
('bfdf43f3-2400-401f-8bc1-cdadc573110c', 'string', 'binod', '$2b$10$oYK0tvDViG0dInFHgv0Ynei5oboXcDUsQshj2DnG2SC8Q0yDNUpRK', 'admin', 0, NULL, '2026-04-27 18:50:01', '2026-04-27 18:51:04');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `inventory_alerts`
--
ALTER TABLE `inventory_alerts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `motor_vehicles`
--
ALTER TABLE `motor_vehicles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `part_number` (`part_number`),
  ADD UNIQUE KEY `barcode` (`barcode`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `idx_part_number` (`part_number`),
  ADD KEY `idx_barcode` (`barcode`);
ALTER TABLE `products` ADD FULLTEXT KEY `idx_search` (`name`,`part_number`);

--
-- Indexes for table `sales`
--
ALTER TABLE `sales`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invoice_no` (`invoice_no`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_sale_date` (`sale_date`),
  ADD KEY `idx_invoice_no` (`invoice_no`);

--
-- Indexes for table `sale_items`
--
ALTER TABLE `sale_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sale_id` (`sale_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `stock_in`
--
ALTER TABLE `stock_in`
  ADD PRIMARY KEY (`id`),
  ADD KEY `supplier_id` (`supplier_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_product` (`product_id`),
  ADD KEY `idx_created` (`created_at`);

--
-- Indexes for table `suppliers`
--
ALTER TABLE `suppliers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `inventory_alerts`
--
ALTER TABLE `inventory_alerts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sales`
--
ALTER TABLE `sales`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `sale_items`
--
ALTER TABLE `sale_items`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `inventory_alerts`
--
ALTER TABLE `inventory_alerts`
  ADD CONSTRAINT `inventory_alerts_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `sales`
--
ALTER TABLE `sales`
  ADD CONSTRAINT `sales_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `sale_items`
--
ALTER TABLE `sale_items`
  ADD CONSTRAINT `sale_items_ibfk_1` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `sale_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

--
-- Constraints for table `stock_in`
--
ALTER TABLE `stock_in`
  ADD CONSTRAINT `fk_stock_in_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  ADD CONSTRAINT `stock_in_ibfk_1` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `stock_in_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
