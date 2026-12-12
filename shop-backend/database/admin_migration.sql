USE shop_db;
SET NAMES utf8mb4;

DROP PROCEDURE IF EXISTS add_col;
DELIMITER $$
CREATE PROCEDURE add_col(IN tbl VARCHAR(64), IN col VARCHAR(64), IN ddl VARCHAR(255))
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl AND COLUMN_NAME = col
  ) THEN
    SET @s = CONCAT('ALTER TABLE `', tbl, '` ADD COLUMN `', col, '` ', ddl);
    PREPARE st FROM @s;
    EXECUTE st;
    DEALLOCATE PREPARE st;
  END IF;
END$$
DELIMITER ;

-- New tables
CREATE TABLE IF NOT EXISTS subcategories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  UNIQUE KEY uq_sub (category_id, name),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS discounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NULL,
  subcategory_id INT NULL,
  percent DECIMAL(5,2) NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_disc_cat (category_id),
  UNIQUE KEY uq_disc_sub (subcategory_id),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(30) NOT NULL,
  message VARCHAR(255) NOT NULL,
  order_id INT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  note VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- New columns on existing tables
CALL add_col('users', 'role', "ENUM('customer','admin') NOT NULL DEFAULT 'customer'");
CALL add_col('products', 'subcategory_id', 'INT NULL');
CALL add_col('products', 'is_active', 'TINYINT(1) NOT NULL DEFAULT 1');
CALL add_col('order_items', 'original_price', 'DECIMAL(10,2) NULL');
CALL add_col('order_items', 'discount_percent', 'DECIMAL(5,2) NOT NULL DEFAULT 0');

-- Foreign key for products.subcategory_id (only once)
SET @has_fk = (
  SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'products'
    AND CONSTRAINT_NAME = 'fk_products_subcategory'
);
SET @sql = IF(@has_fk = 0,
  'ALTER TABLE products ADD CONSTRAINT fk_products_subcategory FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE SET NULL',
  'SELECT "fk already exists"');
PREPARE st FROM @sql;
EXECUTE st;
DEALLOCATE PREPARE st;

DROP PROCEDURE add_col;

-- History for orders that already exist
INSERT INTO order_status_history (order_id, status, note)
SELECT o.id, o.status, 'Order placed'
FROM orders o
WHERE NOT EXISTS (SELECT 1 FROM order_status_history h WHERE h.order_id = o.id);

-- Sample sub categories and product mapping
DROP TEMPORARY TABLE IF EXISTS sub_map;
CREATE TEMPORARY TABLE sub_map (
  product_name  VARCHAR(150),
  category_name VARCHAR(100),
  sub_name      VARCHAR(100)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO sub_map (product_name, category_name, sub_name) VALUES
('Wireless Headphones', 'Electronics', 'Audio'),
('Bluetooth Speaker', 'Electronics', 'Audio'),
('Smart Watch', 'Electronics', 'Wearables'),
('Power Bank 20000mAh', 'Electronics', 'Accessories'),
('Wireless Mouse', 'Electronics', 'Accessories'),
('USB-C Fast Charger', 'Electronics', 'Accessories'),
('Cotton T-Shirt', 'Fashion', 'Clothing'),
('Denim Jeans', 'Fashion', 'Clothing'),
('Winter Jacket', 'Fashion', 'Clothing'),
('Running Sneakers', 'Fashion', 'Footwear'),
('Leather Backpack', 'Fashion', 'Accessories'),
('Sunglasses', 'Fashion', 'Accessories'),
('Non-Stick Frying Pan', 'Home & Kitchen', 'Cookware'),
('Knife Set', 'Home & Kitchen', 'Cookware'),
('Water Bottle 1L', 'Home & Kitchen', 'Cookware'),
('Electric Kettle', 'Home & Kitchen', 'Appliances'),
('Table Lamp', 'Home & Kitchen', 'Home Decor'),
('Bed Sheet Set', 'Home & Kitchen', 'Home Decor'),
('Atomic Habits', 'Books', 'Self-Help'),
('Rich Dad Poor Dad', 'Books', 'Self-Help'),
('The Alchemist', 'Books', 'Fiction'),
('JavaScript: The Good Parts', 'Books', 'Technology'),
('Urdu Poetry Collection', 'Books', 'Poetry'),
('Yoga Mat', 'Sports & Fitness', 'Gym'),
('Dumbbell Set 10kg', 'Sports & Fitness', 'Gym'),
('Skipping Rope', 'Sports & Fitness', 'Gym'),
('Football', 'Sports & Fitness', 'Outdoor Games'),
('Cricket Bat', 'Sports & Fitness', 'Outdoor Games'),
('Badminton Racket Set', 'Sports & Fitness', 'Outdoor Games'),
('Face Wash', 'Beauty & Personal Care', 'Skin Care'),
('Sunscreen SPF 50', 'Beauty & Personal Care', 'Skin Care'),
('Electric Trimmer', 'Beauty & Personal Care', 'Grooming'),
('Hair Dryer', 'Beauty & Personal Care', 'Grooming'),
('Perfume 100ml', 'Beauty & Personal Care', 'Fragrance'),
('Basmati Rice 5kg', 'Groceries', 'Staples'),
('Olive Oil 500ml', 'Groceries', 'Staples'),
('Honey 500g', 'Groceries', 'Staples'),
('Green Tea Box', 'Groceries', 'Beverages'),
('Instant Coffee 200g', 'Groceries', 'Beverages'),
('Mixed Dry Fruits 500g', 'Groceries', 'Snacks');

INSERT IGNORE INTO subcategories (category_id, name)
SELECT DISTINCT c.id, m.sub_name
FROM sub_map m
JOIN categories c ON c.name = m.category_name;

UPDATE products p
JOIN sub_map m ON m.product_name = p.name
JOIN categories c ON c.name = m.category_name
JOIN subcategories s ON s.category_id = c.id AND s.name = m.sub_name
SET p.subcategory_id = s.id
WHERE p.subcategory_id IS NULL;

DROP TEMPORARY TABLE sub_map;

SELECT c.name AS category, s.name AS sub_category, COUNT(p.id) AS products
FROM subcategories s
JOIN categories c ON c.id = s.category_id
LEFT JOIN products p ON p.subcategory_id = s.id
GROUP BY c.name, s.name
ORDER BY c.name, s.name;