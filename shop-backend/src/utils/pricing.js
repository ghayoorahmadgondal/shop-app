// One query used everywhere, so the shop, the cart and checkout agree on prices.
// A sub category discount beats a category discount.
export const PRODUCT_SELECT = `
  SELECT p.id, p.name, p.description, p.emoji, p.price, p.stock, p.is_active,
         p.category_id, p.subcategory_id,
         c.name AS category, s.name AS subcategory,
         COALESCE(ds.percent, dc.percent, 0) AS discount_percent,
         ROUND(p.price * (1 - COALESCE(ds.percent, dc.percent, 0) / 100), 2) AS final_price
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
  LEFT JOIN subcategories s ON s.id = p.subcategory_id
  LEFT JOIN discounts ds ON ds.subcategory_id = p.subcategory_id AND ds.active = 1
  LEFT JOIN discounts dc ON dc.category_id = p.category_id AND dc.active = 1`;