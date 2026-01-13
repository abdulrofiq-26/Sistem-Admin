-- Create Database
CREATE DATABASE IF NOT EXISTS admin_shop_db;
USE admin_shop_db;

-- Table: Products
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: Stocks
CREATE TABLE IF NOT EXISTS stocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Table: Purchases
CREATE TABLE IF NOT EXISTS purchases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status ENUM('Pending', 'Completed', 'Cancelled') DEFAULT 'Pending',
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Seed Data: Products
INSERT INTO products (name, price, description) VALUES
('Gaming Laptop', 15000000, 'High performance gaming laptop'),
('Wireless Mouse', 250000, 'Ergonomic wireless mouse'),
('Mechanical Keyboard', 750000, 'RGB mechanical keyboard with red switches'),
('Monitor 24 Inch', 1800000, '1080p IPS Monitor'),
('USB-C Hub', 350000, 'Multi-port USB-C adapter'),
('External SSD 1TB', 1200000, 'Fast portable storage'),
('Bluetooth Headset', 850000, 'Noise cancelling headphones'),
('Smartwatch', 2500000, 'Fitness tracker and smartwatch'),
('Webcam 1080p', 500000, 'Full HD webcam for streaming'),
('Gaming Chair', 2200000, 'Comfortable ergonomic chair');

-- Seed Data: Stocks (Initial stock for each product)
INSERT INTO stocks (product_id, stock_quantity) 
SELECT id, 50 FROM products;
