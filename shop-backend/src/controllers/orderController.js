import pool from "../config/db.js";

// Body: { "user_id": 1, "items": [ { "product_id": 1, "quantity": 2 } ] }
export const createOrder = async (req, res, next) => {
  const { user_id, items } = req.body;

  if (!user_id || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "user_id and a non-empty items array are required" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    const lines = [];

    for (const item of items) {
      const [rows] = await conn.query(
        "SELECT id, price, stock FROM products WHERE id = ? FOR UPDATE",
        [item.product_id]
      );
      if (rows.length === 0) throw new Error(`Product ${item.product_id} not found`);

      const product = rows[0];
      if (product.stock < item.quantity) {
        throw new Error(`Not enough stock for product ${item.product_id}`);
      }

      total += Number(product.price) * item.quantity;
      lines.push({ product_id: product.id, quantity: item.quantity, price: product.price });
    }

    const [orderResult] = await conn.query(
      "INSERT INTO orders (user_id, total) VALUES (?, ?)",
      [user_id, total]
    );
    const orderId = orderResult.insertId;

    for (const line of lines) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
        [orderId, line.product_id, line.quantity, line.price]
      );
      await conn.query("UPDATE products SET stock = stock - ? WHERE id = ?", [
        line.quantity,
        line.product_id,
      ]);
    }

    await conn.commit();
    res.status(201).json({ order_id: orderId, total, items: lines });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ message: err.message });
  } finally {
    conn.release();
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.id, o.total, o.status, o.created_at, u.name AS customer
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.id DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const [orders] = await pool.query("SELECT * FROM orders WHERE id = ?", [req.params.id]);
    if (orders.length === 0) return res.status(404).json({ message: "Order not found" });

    const [items] = await pool.query(
      `SELECT oi.product_id, p.name, oi.quantity, oi.price
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [req.params.id]
    );
    res.json({ ...orders[0], items });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "paid", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${allowed.join(", ")}` });
    }
    const [result] = await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Order not found" });
    res.json({ message: "Status updated" });
  } catch (err) {
    next(err);
  }
};