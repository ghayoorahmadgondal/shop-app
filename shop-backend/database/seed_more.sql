USE shop_db;
SET NAMES utf8mb4;

-- 1) Make sure emoji can be stored
ALTER TABLE products CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2) Add the description column only if it is missing
SET @has_desc = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'shop_db' AND TABLE_NAME = 'products' AND COLUMN_NAME = 'description'
);
SET @sql = IF(@has_desc = 0,
  'ALTER TABLE products ADD COLUMN description VARCHAR(255) NULL AFTER name',
  'SELECT "description column already exists"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 3) Add the emoji column only if it is missing
SET @has_emoji = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'shop_db' AND TABLE_NAME = 'products' AND COLUMN_NAME = 'emoji'
);
SET @sql = IF(@has_emoji = 0,
  'ALTER TABLE products ADD COLUMN emoji VARCHAR(10) NULL AFTER description',
  'SELECT "emoji column already exists"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 4) Categories (IGNORE skips ones that already exist)
INSERT IGNORE INTO categories (name) VALUES
  ('Electronics'),
  ('Fashion'),
  ('Home & Kitchen'),
  ('Books'),
  ('Sports & Fitness'),
  ('Beauty & Personal Care'),
  ('Groceries');

-- 5) Products go into a temporary table first
DROP TEMPORARY TABLE IF EXISTS new_products;
CREATE TEMPORARY TABLE new_products (
  name          VARCHAR(150),
  description   VARCHAR(255),
  emoji         VARCHAR(10),
  price         DECIMAL(10,2),
  stock         INT,
  category_name VARCHAR(100)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO new_products (name, description, emoji, price, stock, category_name) VALUES
-- Electronics
('Wireless Headphones', 'Bluetooth 5.3, noise isolation, 30-hour battery life.', '🎧', 4500, 25, 'Electronics'),
('Smart Watch', 'Heart rate, step counter and notifications on your wrist.', '⌚', 7800, 15, 'Electronics'),
('Power Bank 20000mAh', 'Dual USB output with fast charging support.', '🔋', 3200, 40, 'Electronics'),
('Bluetooth Speaker', 'Portable, waterproof speaker with deep bass.', '🔊', 3600, 20, 'Electronics'),
('Wireless Mouse', 'Silent clicks, 2.4GHz receiver, long battery life.', '🖱️', 1400, 55, 'Electronics'),
('USB-C Fast Charger', '33W wall charger with USB-C cable included.', '🔌', 1900, 60, 'Electronics'),

-- Fashion
('Cotton T-Shirt', 'Soft, breathable everyday t-shirt.', '👕', 1200, 60, 'Fashion'),
('Denim Jeans', 'Slim fit stretch denim, durable and comfortable.', '👖', 3500, 35, 'Fashion'),
('Running Sneakers', 'Lightweight shoes with cushioned soles.', '👟', 5900, 22, 'Fashion'),
('Leather Backpack', 'Spacious backpack with laptop compartment.', '🎒', 4200, 18, 'Fashion'),
('Winter Jacket', 'Warm padded jacket with water-resistant shell.', '🧥', 6800, 14, 'Fashion'),
('Sunglasses', 'UV400 protection with lightweight frame.', '🕶️', 1700, 40, 'Fashion'),

-- Home & Kitchen
('Non-Stick Frying Pan', '28 cm pan with heat-resistant handle.', '🍳', 1800, 30, 'Home & Kitchen'),
('Electric Kettle', '1.7 litre stainless steel kettle with auto shut-off.', '☕', 2600, 28, 'Home & Kitchen'),
('Table Lamp', 'Modern LED lamp with adjustable brightness.', '💡', 1500, 45, 'Home & Kitchen'),
('Bed Sheet Set', 'Double bed cotton sheet with two pillow covers.', '🛏️', 2900, 25, 'Home & Kitchen'),
('Water Bottle 1L', 'Insulated steel bottle, keeps drinks cold for 24 hours.', '🍶', 1300, 65, 'Home & Kitchen'),
('Knife Set', '6-piece stainless steel kitchen knife set with block.', '🔪', 3100, 16, 'Home & Kitchen'),

-- Books
('Atomic Habits', 'Build good habits and break bad ones, step by step.', '📘', 1900, 50, 'Books'),
('The Alchemist', 'A classic novel about following your dreams.', '📖', 1100, 40, 'Books'),
('JavaScript: The Good Parts', 'Practical guide to writing better JavaScript.', '💻', 2300, 20, 'Books'),
('Urdu Poetry Collection', 'A collection of timeless Urdu ghazals and nazms.', '📜', 1400, 30, 'Books'),
('Rich Dad Poor Dad', 'Lessons about money, investing and financial freedom.', '💰', 1600, 35, 'Books'),

-- Sports & Fitness
('Yoga Mat', 'Anti-slip 6mm mat with carry strap.', '🧘', 1600, 35, 'Sports & Fitness'),
('Dumbbell Set 10kg', 'Pair of adjustable dumbbells for home workouts.', '🏋️', 4800, 12, 'Sports & Fitness'),
('Football', 'Size 5 stitched football for match play.', '⚽', 2100, 30, 'Sports & Fitness'),
('Cricket Bat', 'Kashmir willow bat, balanced and strong.', '🏏', 5500, 10, 'Sports & Fitness'),
('Skipping Rope', 'Adjustable speed rope with foam handles.', '🪢', 450, 80, 'Sports & Fitness'),
('Badminton Racket Set', 'Two rackets, three shuttlecocks and a carry bag.', '🏸', 2800, 20, 'Sports & Fitness'),

-- Beauty & Personal Care
('Face Wash', 'Gentle daily cleanser for all skin types.', '🧴', 650, 70, 'Beauty & Personal Care'),
('Perfume 100ml', 'Long-lasting fresh and woody fragrance.', '🌸', 3800, 20, 'Beauty & Personal Care'),
('Electric Trimmer', 'Cordless trimmer with 4 guard combs.', '✂️', 2700, 24, 'Beauty & Personal Care'),
('Sunscreen SPF 50', 'Lightweight, non-greasy sun protection.', '☀️', 1250, 45, 'Beauty & Personal Care'),
('Hair Dryer', '1800W dryer with cool shot and two speed settings.', '💨', 2400, 18, 'Beauty & Personal Care'),

-- Groceries
('Basmati Rice 5kg', 'Premium long grain aged basmati rice.', '🍚', 2200, 50, 'Groceries'),
('Olive Oil 500ml', 'Extra virgin cold-pressed olive oil.', '🫒', 1750, 30, 'Groceries'),
('Green Tea Box', '100 tea bags, light and refreshing.', '🍵', 850, 55, 'Groceries'),
('Mixed Dry Fruits 500g', 'Almonds, cashews, raisins and pistachios.', '🥜', 2400, 33, 'Groceries'),
('Honey 500g', 'Pure natural honey, no added sugar.', '🍯', 1500, 42, 'Groceries'),
('Instant Coffee 200g', 'Rich and smooth instant coffee granules.', '☕', 1850, 38, 'Groceries');

-- 6) Copy into products, skipping any product name that already exists
INSERT INTO products (name, description, emoji, price, stock, category_id)
SELECT n.name, n.description, n.emoji, n.price, n.stock, c.id
FROM new_products n
JOIN categories c ON c.name = n.category_name
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.name = n.name);

-- 7) Fill in description and emoji for older products that share a name but have none
UPDATE products p
JOIN new_products n ON n.name = p.name
SET p.description = COALESCE(p.description, n.description),
    p.emoji       = COALESCE(p.emoji, n.emoji);

DROP TEMPORARY TABLE new_products;

-- 8) Check the result
SELECT COUNT(*) AS total_products FROM products;
SELECT c.name AS category, COUNT(p.id) AS products
FROM categories c
LEFT JOIN products p ON p.category_id = c.id
GROUP BY c.name
ORDER BY c.name;