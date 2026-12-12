import pool from "../config/db.js";

export const listDiscounts = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.id, d.percent, d.active, d.created_at, d.category_id, d.subcategory_id,
              COALESCE(c.name, c2.name) AS category, s.name AS subcategory
       FROM discounts d
       LEFT JOIN categories c ON c.id = d.category_id
       LEFT JOIN subcategories s ON s.id = d.subcategory_id
       LEFT JOIN categories c2 ON c2.id = s.category_id
       ORDER BY d.id DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// Body: { category_id, subcategory_id (optional), percent }
export const saveDiscount = async (req, res, next) => {
  try {
    const { category_id, subcategory_id = null } = req.body;
    const percent = Number(req.body.percent);

    if (!(percent > 0 && percent <= 90)) {
      return res.status(400).json({ message: "Discount must be between 1 and 90 percent" });
    }

    if (subcategory_id) {
      const [sub] = await pool.query("SELECT id FROM subcategories WHERE id = ?", [subcategory_id]);
      if (sub.length === 0) return res.status(404).json({ message: "Sub category not found" });

      await pool.query(
        `INSERT INTO discounts (subcategory_id, percent, active) VALUES (?, ?, 1)
         ON DUPLICATE KEY UPDATE percent = VALUES(percent), active = 1`,
        [subcategory_id, percent]
      );
    } else {
      if (!category_id) return res.status(400).json({ message: "Choose a category" });
      await pool.query(
        `INSERT INTO discounts (category_id, percent, active) VALUES (?, ?, 1)
         ON DUPLICATE KEY UPDATE percent = VALUES(percent), active = 1`,
        [category_id, percent]
      );
    }
    res.status(201).json({ message: "Discount saved" });
  } catch (err) {
    next(err);
  }
};

export const toggleDiscount = async (req, res, next) => {
  try {
    const [result] = await pool.query("UPDATE discounts SET active = ? WHERE id = ?", [
      req.body.active ? 1 : 0,
      req.params.id,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Discount not found" });
    res.json({ message: "Discount updated" });
  } catch (err) {
    next(err);
  }
};

export const deleteDiscount = async (req, res, next) => {
  try {
    const [result] = await pool.query("DELETE FROM discounts WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Discount not found" });
    res.json({ message: "Discount removed" });
  } catch (err) {
    next(err);
  }
};