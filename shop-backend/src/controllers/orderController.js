import pool from "../config/db.js";
import { PRODUCT_SELECT } from "../utils/pricing.js";

const STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];
const LOW_STOCK = 5;

// Body: { items: [ { product_id, quantity } ] }   (the customer comes from the login token)
export const createOrder = async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty" });
  }

  // merge duplicate products
  const wanted = new Map();
  for (const it of items) {
    const id = Number(it.product_id);
    wanted.set(id, (wanted.get(id) || 0) + Number(it.quantity));
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    const lines = [];

    for (const [productId, qty] of wanted) {
      if (!Number.isInteger(qty) || qty < 1) throw new Error("Invalid quantity");

      const [locked] = await conn.query(
        "SELECT id, name, stock, is_active FROM products WHERE id = ? FOR UPDATE",
        [productId]
      );
      if (!locked.length || !locked[0].is_active) throw new Error("A product in your cart is no longer available");
      if (locked[0].stock < qty) throw new Error(`Not enough stock for ${locked[0].name}`);

      // the price always comes from the database, with discounts applied
      const [priced] = await conn.query(`${PRODUCT_SELECT} WHERE p.id = ?`, [productId]);
      const p = priced[0];
      const unit = Number(p.final_price);
      total += unit * qty;

      lines.push({
        product_id: p.id,
        name: p.name,
        quantity: qty,
        price: unit,
        original_price: Number(p.price),
        discount_percent: Number(p.discount_percent),
        new_stock: locked[0].stock - qty,
      });
    }

    total = Math.round(total * 100) / 100;

    const [orderResult] = await conn.query("INSERT INTO orders (user_id, total) VALUES (?, ?)", [
      req.user.id,
      total,
    ]);
    const orderId = orderResult.insertId;

    for (const l of lines) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price, original_price, discount_percent)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, l.product_id, l.quantity, l.price, l.original_price, l.discount_percent]
      );
      await conn.query("UPDATE products SET stock = stock - ? WHERE id = ?", [l.quantity, l.product_id]);

      if (l.new_stock <= LOW_STOCK) {
        await conn.query(
          "INSERT INTO notifications (type, message, order_id) VALUES ('low_stock', ?, ?)",
          [`Low stock: ${l.name} has ${l.new_stock} left`, orderId]
        );
      }
    }

    await conn.query(
      "INSERT INTO order_status_history (order_id, status, note) VALUES (?, 'pending', 'Order placed')",
      [orderId]
    );
    await conn.query(
      "INSERT INTO notifications (type, message, order_id) VALUES ('new_order', ?, ?)",
      [`New order #${orderId} from ${req.user.name} - Rs ${total.toLocaleString()}`, orderId]
    );

    await conn.commit();
    res.status(201).json({ order_id: orderId, total });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ message: err.message });
  } finally {
    conn.release();
  }
};

// Admin sees every order, a customer sees only their own
export const getOrders = async (req, res, next) => {
  try {
    const where = [];
    const params = [];

    if (req.user.role !== "admin") {
      where.push("o.user_id = ?");
      params.push(req.user.id);
    }
    if (req.query.status) {
      where.push("o.status = ?");
      params.push(req.query.status);
    }

    const [rows] = await pool.query(
      `SELECT o.id, o.total, o.status, o.created_at, u.name AS customer, u.email,
              (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = o.id) AS items_count
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ${where.length ? "WHERE " + where.join(" AND ") : ""}
       ORDER BY o.id DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.*, u.name AS customer, u.email
       FROM orders o JOIN users u ON u.id = o.user_id
       WHERE o.id = ?`,
      [req.params.id]
    );
    if (orders.length === 0) return res.status(404).json({ message: "Order not found" });

    const order = orders[0];
    if (req.user.role !== "admin" && order.user_id !== req.user.id) {
      return res.status(403).json({ message: "This is not your order" });
    }

    const [items] = await pool.query(
      `SELECT oi.product_id, p.name, p.emoji, oi.quantity, oi.price, oi.original_price, oi.discount_percent
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [req.params.id]
    );
    const [history] = await pool.query(
      "SELECT id, status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY id",
      [req.params.id]
    );

    res.json({ ...order, items, history });
  } catch (err) {
    next(err);
  }
};

// Admin only. Body: { status, note }
export const updateOrderStatus = async (req, res, next) => {
  const { status, note = null } = req.body;
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${STATUSES.join(", ")}` });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query("SELECT id, status FROM orders WHERE id = ? FOR UPDATE", [req.params.id]);
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Order not found" });
    }

    const old = rows[0].status;
    if (old === status) {
      await conn.rollback();
      return res.status(400).json({ message: `Order is already ${status}` });
    }
    if (old === "cancelled") {
      await conn.rollback();
      return res.status(400).json({ message: "A cancelled order cannot be reopened" });
    }

    if (status === "cancelled") {
      // put the stock back
      await conn.query(
        `UPDATE products p
         JOIN order_items oi ON oi.product_id = p.id
         SET p.stock = p.stock + oi.quantity
         WHERE oi.order_id = ?`,
        [req.params.id]
      );
    }

    await conn.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    await conn.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)", [
      req.params.id,
      status,
      note || null,
    ]);

    await conn.commit();
    res.json({ message: "Status updated" });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};