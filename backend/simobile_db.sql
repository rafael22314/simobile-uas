-- Database SQL untuk SIMOBILE Toko Makmur Jaya (UAS HMP)
-- Import file ini ke phpMyAdmin (ubaya.cloud/phpmyadmin atau http://localhost/phpmyadmin)

CREATE TABLE IF NOT EXISTS `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `buy_price` int NOT NULL,
  `sell_price` int NOT NULL,
  `stock` int NOT NULL DEFAULT 0,
  `image_url` varchar(500) DEFAULT '',
  `sold_count` int NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
);

INSERT INTO `products` (`id`, `name`, `category`, `buy_price`, `sell_price`, `stock`, `image_url`, `sold_count`) VALUES
(1, 'Beras Ramos 5kg', 'Sembako', 65000, 72000, 15, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300', 12),
(2, 'Minyak Goreng 2L', 'Sembako', 32000, 36000, 20, '', 25),
(3, 'Gula Pasir 1kg', 'Sembako', 15000, 17500, 0, '', 30),
(4, 'Kopi Kapal Api 165g', 'Minuman', 12000, 14500, 18, '', 8),
(5, 'Teh Celup Sariwangi', 'Minuman', 7000, 9000, 4, '', 14),
(6, 'Indomie Goreng', 'Makanan', 2800, 3500, 100, '', 85),
(7, 'Telur Ayam 1kg', 'Sembako', 26000, 29000, 8, '', 19),
(8, 'Kecap Manis Bango 550ml', 'Bumbu', 21000, 24500, 12, '', 6),
(9, 'Sabun Cuci Piring 750ml', 'Kebersihan', 13000, 15500, 0, '', 11),
(10, 'Susu Kental Manis Frisian Flag', 'Minuman', 11000, 13000, 22, '', 16);

CREATE TABLE IF NOT EXISTS `customers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `address` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
);

INSERT INTO `customers` (`id`, `name`, `phone`, `address`) VALUES
(1, 'Pak Budi Santoso', '081234567890', 'Jl. Kaliwaron No. 14, Surabaya'),
(2, 'Bu Siti Aminah', '085611223344', 'Jl. Raya Tenggilis No. 88, Surabaya');

CREATE TABLE IF NOT EXISTS `transactions` (
  `id` varchar(20) NOT NULL,
  `date` datetime NOT NULL,
  `customer_id` int NOT NULL,
  `total_amount` int NOT NULL,
  `total_profit` int NOT NULL,
  PRIMARY KEY (`id`)
);

INSERT INTO `transactions` (`id`, `date`, `customer_id`, `total_amount`, `total_profit`) VALUES
('TRX-1001', NOW(), 1, 89500, 10500),
('TRX-1002', NOW(), 2, 50500, 6500);

CREATE TABLE IF NOT EXISTS `transaction_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `transaction_id` varchar(20) NOT NULL,
  `product_id` int NOT NULL,
  `product_name` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `buy_price` int NOT NULL,
  `sell_price` int NOT NULL,
  `qty` int NOT NULL,
  `subtotal` int NOT NULL,
  PRIMARY KEY (`id`)
);

INSERT INTO `transaction_items` (`transaction_id`, `product_id`, `product_name`, `category`, `buy_price`, `sell_price`, `qty`, `subtotal`) VALUES
('TRX-1001', 1, 'Beras Ramos 5kg', 'Sembako', 65000, 72000, 1, 72000),
('TRX-1001', 6, 'Indomie Goreng', 'Makanan', 2800, 3500, 5, 17500),
('TRX-1002', 2, 'Minyak Goreng 2L', 'Sembako', 32000, 36000, 1, 36000),
('TRX-1002', 4, 'Kopi Kapal Api 165g', 'Minuman', 12000, 14500, 1, 14500);

CREATE TABLE IF NOT EXISTS `branches` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `address` varchar(255) NOT NULL,
  `open_hours` varchar(100) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `lat` double NOT NULL,
  `lon` double NOT NULL,
  PRIMARY KEY (`id`)
);

INSERT INTO `branches` (`id`, `name`, `address`, `open_hours`, `phone`, `lat`, `lon`) VALUES
(1, 'Toko Makmur Jaya - Pusat Rungkut', 'Jl. Raya Kalirungkut No. 45, Surabaya (Dekat UBAYA)', '07:00 - 21:00 WIB', '031-8431122', -7.3205, 112.7675),
(2, 'Toko Makmur Jaya - Cabang Wonokromo', 'Jl. Diponegoro No. 120, Wonokromo, Surabaya', '08:00 - 21:00 WIB', '031-5678899', -7.2975, 112.7368),
(3, 'Toko Makmur Jaya - Cabang Gubeng', 'Jl. Airlangga No. 28, Gubeng, Surabaya', '07:30 - 20:30 WIB', '031-5024455', -7.2725, 112.7556);
