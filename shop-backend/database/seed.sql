USE shop_db;
SET NAMES utf8mb4;

INSERT INTO categories (name) VALUES
  ('Electronics'),
  ('Fashion'),
  ('Home & Kitchen'),
  ('Books'),
  ('Sports & Fitness'),
  ('Beauty & Personal Care'),
  ('Groceries');

INSERT INTO products (name, description, emoji, price, stock, category_id) VALUES
-- Electronics
('Wireless Headphones', 'Bluetooth 5.3, noise isolation, 30-hour battery life.', '🎧', 4500, 25, (SELECT id FROM categories WHERE name = 'Electronics')),
('Smart Watch', 'Heart rate, step counter and notifications on your wrist.', '⌚', 7800, 15, (SELECT id FROM categories WHERE name = 'Electronics')),
('Power Bank 20000mAh', 'Dual USB output with fast charging support.', '🔋', 3200, 40, (SELECT id FROM categories WHERE name = 'Electronics')),
('Bluetooth Speaker', 'Portable, waterproof speaker with deep bass.', '🔊', 3600, 20, (SELECT id FROM categories WHERE name = 'Electronics')),
-- Fashion
('Cotton T-Shirt', 'Soft, breathable everyday t-shirt.', '👕', 1200, 60, (SELECT id FROM categories WHERE name = 'Fashion')),
('Denim Jeans', 'Slim fit stretch denim, durable and comfortable.', '👖', 3500, 35, (SELECT id FROM categories WHERE name = 'Fashion')),
('Running Sneakers', 'Lightweight shoes with cushioned soles.', '👟', 5900, 22, (SELECT id FROM categories WHERE name = 'Fashion')),
('Leather Backpack', 'Spacious backpack with laptop compartment.', '🎒', 4200, 18, (SELECT id FROM categories WHERE name = 'Fashion')),
-- Home & Kitchen
('Non-Stick Frying Pan', '28 cm pan with heat-resistant handle.', '🍳', 1800, 30, (SELECT id FROM categories WHERE name = 'Home & Kitchen')),
('Electric Kettle', '1.7 litre stainless steel kettle with auto shut-off.', '☕', 2600, 28, (SELECT id FROM categories WHERE name = 'Home & Kitchen')),
('Table Lamp', 'Modern LED lamp with adjustable brightness.', '💡', 1500, 45, (SELECT id FROM categories WHERE name = 'Home & Kitchen')),
('Bed Sheet Set', 'Double bed cotton sheet with two pillow covers.', '🛏️', 2900, 25, (SELECT id FROM categories WHERE name = 'Home & Kitchen')),
-- Books
('Atomic Habits', 'Build good habits and break bad ones, step by step.', '📘', 1900, 50, (SELECT id FROM categories WHERE name = 'Books')),
('The Alchemist', 'A classic novel about following your dreams.', '📖', 1100, 40, (SELECT id FROM categories WHERE name = 'Books')),
('JavaScript: The Good Parts', 'Practical guide to writing better JavaScript.', '💻', 2300, 20, (SELECT id FROM categories WHERE name = 'Books')),
('Urdu Poetry Collection', 'A collection of timeless Urdu ghazals and nazms.', '📜', 1400, 30, (SELECT id FROM categories WHERE name = 'Books')),
-- Sports & Fitness
('Yoga Mat', 'Anti-slip 6mm mat with carry strap.', '🧘', 1600, 35, (SELECT id FROM categories WHERE name = 'Sports & Fitness')),
('Dumbbell Set 10kg', 'Pair of adjustable dumbbells for home workouts.', '🏋️', 4800, 12, (SELECT id FROM categories WHERE name = 'Sports & Fitness')),
('Football', 'Size 5 stitched football for match play.', '⚽', 2100, 30, (SELECT id FROM categories WHERE name = 'Sports & Fitness')),
('Cricket Bat', 'Kashmir willow bat, balanced and strong.', '🏏', 5500, 10, (SELECT id FROM categories WHERE name = 'Sports & Fitness')),
-- Beauty & Personal Care
('Face Wash', 'Gentle daily cleanser for all skin types.', '🧴', 650, 70, (SELECT id FROM categories WHERE name = 'Beauty & Personal Care')),
('Perfume 100ml', 'Long-lasting fresh and woody fragrance.', '🌸', 3800, 20, (SELECT id FROM categories WHERE name = 'Beauty & Personal Care')),
('Electric Trimmer', 'Cordless trimmer with 4 guard combs.', '✂️', 2700, 24, (SELECT id FROM categories WHERE name = 'Beauty & Personal Care')),
('Sunscreen SPF 50', 'Lightweight, non-greasy sun protection.', '☀️', 1250, 45, (SELECT id FROM categories WHERE name = 'Beauty & Personal Care')),
-- Groceries
('Basmati Rice 5kg', 'Premium long grain aged basmati rice.', '🍚', 2200, 50, (SELECT id FROM categories WHERE name = 'Groceries')),
('Olive Oil 500ml', 'Extra virgin cold-pressed olive oil.', '🫒', 1750, 30, (SELECT id FROM categories WHERE name = 'Groceries')),
('Green Tea Box', '100 tea bags, light and refreshing.', '🍵', 850, 55, (SELECT id FROM categories WHERE name = 'Groceries')),
('Mixed Dry Fruits 500g', 'Almonds, cashews, raisins and pistachios.', '🥜', 2400, 33, (SELECT id FROM categories WHERE name = 'Groceries'));