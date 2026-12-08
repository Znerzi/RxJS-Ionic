CREATE DATABASE IF NOT EXISTS ionic_crud
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ionic_crud;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10, 2) UNSIGNED NOT NULL DEFAULT 0.00,
  quantity INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_products_name (name)
) ENGINE=InnoDB;

INSERT INTO products (name, description, price, quantity) VALUES
('Wireless Mouse', 'Comfortable mouse for everyday work.', 799.00, 15),
('USB-C Cable', 'One-meter charging and data cable.', 249.50, 40),
('Laptop Stand', 'Aluminum adjustable desk stand.', 1299.00, 8);
