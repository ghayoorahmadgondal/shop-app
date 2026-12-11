import pool from "../config/db.js";

export const getProducts = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.name, p.description, p.emoji, p.price, p.stock, p.category_id,
              c.name AS category
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ORDER BY p.id DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Product not found" });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, description = null, emoji = null, price, stock = 0, category_id = null } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: "name and price are required" });
    }
    const [result] = await pool.query(
      "INSERT INTO products (name, description, emoji, price, stock, category_id) VALUES (?, ?, ?, ?, ?, ?)",
      [name, description, emoji, price, stock, category_id]
    );
    res.status(201).json({ id: result.insertId, name, description, emoji, price, stock, category_id });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { name, description, emoji, price, stock, category_id } = req.body;
    const [result] = await pool.query(
      `UPDATE products
       SET name = COALESCE(?, name),
           description = COALESCE(?, description),
           emoji = COALESCE(?, emoji),
           price = COALESCE(?, price),
           stock = COALESCE(?, stock),
           category_id = COALESCE(?, category_id)
       WHERE id = ?`,
      [
        name ?? null,
        description ?? null,
        emoji ?? null,
        price ?? null,
        stock ?? null,
        category_id ?? null,
        req.params.id,
      ]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product updated" });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    next(err);
  }
};