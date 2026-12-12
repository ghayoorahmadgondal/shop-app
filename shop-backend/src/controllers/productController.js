import pool from "../config/db.js";
import { PRODUCT_SELECT } from "../utils/pricing.js";

export const getProducts = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`${PRODUCT_SELECT} WHERE p.is_active = 1 ORDER BY p.id DESC`);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// Admin: includes hidden products
export const getAllProductsAdmin = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`${PRODUCT_SELECT} ORDER BY p.id DESC`);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`${PRODUCT_SELECT} WHERE p.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Product not found" });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description = null,
      emoji = null,
      price,
      stock = 0,
      category_id = null,
      subcategory_id = null,
    } = req.body;

    if (!name || price === undefined || Number(price) < 0 || Number(stock) < 0) {
      return res.status(400).json({ message: "A name and a valid price and stock are required" });
    }

    const [result] = await pool.query(
      `INSERT INTO products (name, description, emoji, price, stock, category_id, subcategory_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, description, emoji, price, stock, category_id, subcategory_id]
    );
    res.status(201).json({ id: result.insertId, message: "Product added" });
  } catch (err) {
    next(err);
  }
};

const EDITABLE = ["name", "description", "emoji", "price", "stock", "category_id", "subcategory_id", "is_active"];

export const updateProduct = async (req, res, next) => {
  try {
    const sets = [];
    const values = [];
    for (const key of EDITABLE) {
      if (key in req.body) {
        sets.push(`${key} = ?`);
        values.push(req.body[key] === "" ? null : req.body[key]);
      }
    }
    if (sets.length === 0) return res.status(400).json({ message: "Nothing to update" });

    values.push(req.params.id);
    const [result] = await pool.query(`UPDATE products SET ${sets.join(", ")} WHERE id = ?`, values);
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
    res.json({ message: "Product deleted", archived: false });
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      // The product is part of past orders, so hide it instead of deleting
      await pool.query("UPDATE products SET is_active = 0 WHERE id = ?", [req.params.id]);
      return res.json({
        message: "This product has past orders, so it was hidden from the shop instead of deleted",
        archived: true,
      });
    }
    next(err);
  }
};