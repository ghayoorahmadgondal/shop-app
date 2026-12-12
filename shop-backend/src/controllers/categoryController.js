import pool from "../config/db.js";

/* ---------- Categories ---------- */
export const getCategories = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.name, COUNT(p.id) AS products
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id, c.name
       ORDER BY c.name`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "name is required" });
    const [result] = await pool.query("INSERT INTO categories (name) VALUES (?)", [name]);
    res.status(201).json({ id: result.insertId, name });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Category already exists" });
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "name is required" });
    const [result] = await pool.query("UPDATE categories SET name = ? WHERE id = ?", [name, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category updated" });
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const [result] = await pool.query("DELETE FROM categories WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category deleted" });
  } catch (err) {
    next(err);
  }
};

/* ---------- Sub categories ---------- */
export const getSubcategories = async (req, res, next) => {
  try {
    const params = [];
    let where = "";
    if (req.query.category_id) {
      where = "WHERE s.category_id = ?";
      params.push(req.query.category_id);
    }
    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.category_id, c.name AS category,
              (SELECT COUNT(*) FROM products p WHERE p.subcategory_id = s.id) AS products
       FROM subcategories s
       JOIN categories c ON c.id = s.category_id
       ${where}
       ORDER BY c.name, s.name`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

export const createSubcategory = async (req, res, next) => {
  try {
    const { category_id, name } = req.body;
    if (!category_id || !name) {
      return res.status(400).json({ message: "category_id and name are required" });
    }
    const [result] = await pool.query(
      "INSERT INTO subcategories (category_id, name) VALUES (?, ?)",
      [category_id, name]
    );
    res.status(201).json({ id: result.insertId, category_id, name });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Sub category already exists in this category" });
    next(err);
  }
};

export const deleteSubcategory = async (req, res, next) => {
  try {
    const [result] = await pool.query("DELETE FROM subcategories WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Sub category not found" });
    res.json({ message: "Sub category deleted" });
  } catch (err) {
    next(err);
  }
};